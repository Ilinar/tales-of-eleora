/**
 * Efekty czasowe: Item „efekt” na postaci, który działa przez kilka tur i sam znika (np. zaklęcie: −4 Obrony na 2 tury).
 * Zaklęcie, okrzyk, receptura, atut, zdolność i broń opisują go w polu `czasowy` { nazwa, tury, efekty, stany }.
 * Bez globali Foundry (testy w Node).
 */

/** Czy przedmiot ma co nałożyć na cel (efekty albo stany). */
export const maCzasowy = czasowy => !!(czasowy?.efekty?.length || czasowy?.stany?.length);

/**
 * Efekty z mnożnikiem `naPoziom` przeliczone na stałą wartość: liczy się atrybut rzucającego, nie celu.
 * Efekt, który wychodzi 0 (atrybut 0), odpada.
 * @param {object[]} efekty
 * @param {Record<string, number>} pule  pule atrybutów rzucającego (rules/atuty.mjs → puleAtrybutow)
 */
export function efektyRzucajacego(efekty = [], pule = {}) {
  return efekty.map(e => e.naPoziom ? { ...e, wartosc: e.wartosc * (Number(pule[e.naPoziom]) || 0), naPoziom: "", przeliczony: true } : e)
    .filter(e => !e.przeliczony || e.wartosc).map(({ przeliczony, ...e }) => e);
}

/**
 * Efekt po zakończonej turze postaci, która go ma. `tury: 0` to efekt bez limitu. `swiezy`: nałożony w trakcie
 * tury tej postaci, więc ta tura się jeszcze nie liczy (inaczej premia „na 1 turę” rzucona na siebie od razu by znikła).
 * @returns {"bezZmian"|"minal"|{tury: number, swiezy: boolean}}
 */
export function poTurze({ tury = 0, swiezy = false } = {}) {
  if (swiezy) return { tury, swiezy: false };
  if (!(tury > 0)) return "bezZmian";
  return tury === 1 ? "minal" : { tury: tury - 1, swiezy: false };
}

/**
 * Na kogo wolno nałożyć efekt z karty testu: oblany test na nikogo, przegrany test sporny i chybiony atak nie na ten cel.
 * `prog`: atak musi zadać co najmniej tyle obrażeń (0 = wystarczy trafienie).
 * `sporZMenu`: spór dołączony po rzucie (czat/menu-sporu.mjs) dotyczy tylko tych, którzy odpowiedzieli.
 * @param {{zdany: boolean, spor?: {aktor: string, wygrany: boolean}[]|null, sporZMenu?: boolean,
 *   atak?: {aktor: string, trafiony: boolean, obrazenia?: number}[]|null, prog?: number}} o
 * @param {{aktor: string, nazwa: string}[]} cele  cele zaznaczone przy użyciu
 */
export function celeNakladania({ zdany, spor = null, sporZMenu = false, atak = null, prog = 0 }, cele = []) {
  if (atak) return cele.filter(c => atak.some(a => a.aktor === c.aktor && a.trafiony && (a.obrazenia ?? 0) >= prog));
  if (spor) return cele.filter(c => spor.find(s => s.aktor === c.aktor)?.wygrany ?? (sporZMenu && zdany));
  return zdany ? cele : [];
}

/** Efekty z karty czatu jako lista. Atak może nieść dwa (zdolności i broni), starsze wiadomości mają jeden obiekt. */
export const listaNakladania = nakladanie => [nakladanie ?? []].flat().filter(Boolean);

/** Zapis „już nałożono” na wiadomości. Pierwszy efekt ma sam uuid celu, tak jak w starszych wiadomościach. */
export const kluczNalozenia = (cel, nr = 0) => nr ? `${nr}|${cel}` : cel;

/* ---------- Stany z efektów ---------- */

/**
 * Stany, które daje efekt: id → poziom. Wyłączony nie daje żadnych, a Krwawienie liczy własne tury (rules/krwawienie.mjs).
 * @param {{aktywna?: boolean, stany?: {stan: string, poziom: number}[]}} system
 * @param {Record<string, {max: number}>} definicje  config.STANY
 */
export function stanyEfektu(system, definicje) {
  const wynik = {};
  if (system?.aktywna === false) return wynik;
  for (const { stan, poziom } of system?.stany ?? []) {
    if (stan === "krwawienie" || !definicje[stan] || !(poziom > 0)) continue;
    wynik[stan] = Math.min(definicje[stan].max, (wynik[stan] ?? 0) + poziom);
  }
  return wynik;
}

/** Lista stanów efektu po ustawieniu jednego z nich na podany poziom (0 = bez tego stanu). */
export function zmienListeStanow(stany = [], stan, poziom) {
  const reszta = stany.filter(s => s.stan !== stan);
  return poziom > 0 ? [...reszta, { stan, poziom }] : reszta;
}

/**
 * Jak dojść do poziomu `cel`, gdy ten sam stan ma kilka źródeł. Wyższy poziom: rośnie stan nałożony ręcznie.
 * Niższy: najpierw maleje ręczny, potem te z efektów, które skończą się najwcześniej (bez limitu tur na końcu).
 * @param {{reczny: number, zEfektow: {id: string, poziom: number, tury: number}[]}} zrodla
 * @returns {{reczny: number, zEfektow: {id: string, poziom: number}[]}}  nowe poziomy; efekty tylko zmienione
 */
export function rozlozPoziom({ reczny = 0, zEfektow = [] }, cel) {
  let nadmiar = zEfektow.reduce((s, e) => s + e.poziom, reczny) - cel;
  if (nadmiar <= 0) return { reczny: reczny - nadmiar, zEfektow: [] };
  const odjete = Math.min(reczny, nadmiar);
  nadmiar -= odjete;
  const zmiany = [];
  for (const e of [...zEfektow].sort((a, b) => (a.tury || 1e9) - (b.tury || 1e9))) {
    if (!nadmiar) break;
    const ile = Math.min(e.poziom, nadmiar);
    nadmiar -= ile;
    zmiany.push({ id: e.id, poziom: e.poziom - ile });
  }
  return { reczny: reczny - odjete, zEfektow: zmiany };
}
