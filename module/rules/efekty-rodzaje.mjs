/**
 * Rodzaje efektu nakładanego (pole `czasowy`) ponad efekty, stany i obrażenia: wybór atrybutu przy „Nałóż”,
 * zdejmowanie stanów, leczenie wybranego rodzaju obrażeń i Zatrucia, trwanie do końca walki albo zaklęcia i efekt,
 * który znika razem ze swoim stanem. Każdy rodzaj ma listę w config.mjs (WYBORY_ATRYBUTU, ZDEJMOWANIE, LECZENIA,
 * TRWANIE_EFEKTU), więc kolejny wariant dopisuje się tam. Czyste funkcje bez Foundry (testy w Node).
 */
import { STANY, WYBORY_ATRYBUTU, RODZAJE_Z_WYBOREM, LECZENIA, ZDEJMOWANIE, STANY_POZYTYWNE, SKRYPTY_ATUTOW } from "../config.mjs";

const n = v => Number(v) || 0;

/* ---------- Wybór atrybutu ---------- */

/** Klucz wyboru: wszystkie pozycje z tym samym rodzajem i celem (np. stała część i część z Wzmocnień) dostają ten sam wybór. */
export const kluczWyboru = e => `${e.rodzaj}:${e.cel}`;

/** Definicja wyboru pozycji efektu (WYBORY_ATRYBUTU) albo null, gdy cel to zwykły atrybut. */
const wyborPozycji = e => (RODZAJE_Z_WYBOREM.includes(e?.rodzaj) ? WYBORY_ATRYBUTU[e.cel] ?? null : null);

/**
 * Wybory, o które „Nałóż” pyta klikającego: jeden na klucz, z sumą wartości pozycji (podpowiedź w oknie).
 * @param {object[]} efekty  efekty po pomnożeniu (pomnozEfekt)
 * @returns {{klucz: string, rodzaj: string, cel: string, tryb: "jeden"|"liczby", atrybuty: string[], wartosc: number}[]}
 */
export function wyboryEfektu(efekty = []) {
  const wynik = [];
  for (const e of efekty ?? []) {
    const def = wyborPozycji(e);
    if (!def) continue;
    const klucz = kluczWyboru(e);
    const jest = wynik.find(w => w.klucz === klucz);
    if (jest) jest.wartosc += n(e.wartosc);
    else wynik.push({ klucz, rodzaj: e.rodzaj, cel: e.cel, tryb: def.tryb, atrybuty: [...def.atrybuty], wartosc: n(e.wartosc) });
  }
  return wynik;
}

/**
 * Efekty po wyborze klikającego. Tryb `jeden`: pozycja dostaje wybrany atrybut (bez wyboru odpada). Tryb `liczby`:
 * pierwsza pozycja klucza zamienia się w pozycję na każdy atrybut z wpisaną liczbą (znak z pozycji; 0 znaczy „bez
 * zmiany”, więc odpada), kolejne pozycje tego klucza odpadają, bo liczby już je obejmują.
 * @param {object[]} efekty
 * @param {Record<string, string|Record<string, number>>} [wybor]  klucz → atrybut albo { atrybut: liczba }
 */
export function zastosujWyborAtrybutow(efekty = [], wybor = {}) {
  const uzyte = new Set();
  return (efekty ?? []).flatMap(e => {
    const def = wyborPozycji(e);
    if (!def) return [e];
    const klucz = kluczWyboru(e);
    const w = wybor?.[klucz];
    if (def.tryb === "jeden") return def.atrybuty.includes(w) ? [{ ...e, cel: w }] : [];
    if (uzyte.has(klucz)) return [];
    uzyte.add(klucz);
    const znak = n(e.wartosc) < 0 ? -1 : 1;
    const { rosnie, ...reszta } = e;
    return def.atrybuty.filter(a => Number.isFinite(w?.[a]) && Math.trunc(w[a]) !== 0)
      .map(a => ({ ...reszta, cel: a, wartosc: znak * Math.abs(Math.trunc(w[a])) }));
  });
}

/* ---------- Zdejmowanie stanów ---------- */

/**
 * Ile Przypadłości klikający wybiera przy „Nałóż” (pozycje z `wybor` w ZDEJMOWANIE) i z których stanów celu.
 * Wybór „negatywnych” pomija Przypadłości z STANY_POZYTYWNE; jedna pozycja „wybrany” pozwala wybrać każdą.
 * @param {{stan: string, poziom?: number}[]} zdejmij  pozycje po pomnożeniu
 * @param {Record<string, number>} stany  stany celu (id → poziom)
 * @returns {{ile: number, dostepne: string[]}}
 */
export function wyborStanow(zdejmij = [], stany = {}) {
  let ile = 0, tylkoNegatywne = true;
  for (const z of zdejmij ?? []) {
    const def = ZDEJMOWANIE[z?.stan];
    if (!def?.wybor) continue;
    ile += Math.max(1, n(z.poziom));
    if (def.wybor === "wszystkie") tylkoNegatywne = false;
  }
  const dostepne = Object.keys(stany ?? {}).filter(id => id in STANY && n(stany[id]) > 0 && (!tylkoNegatywne || !STANY_POZYTYWNE.includes(id)));
  return { ile, dostepne: ile ? dostepne : [] };
}

/**
 * Co zdjąć z celu: nowe poziomy stanów (0 = stan znika w całości, ze wszystkich źródeł) i rodzaje receptur, których
 * efekty znikają. `poziom: 0` w pozycji zdejmuje cały stan, liczba zdejmuje tyle poziomów (Krwawienie: od tych, które
 * skończą się najwcześniej, robi to actor.ustawStan). Stan, którego cel nie ma, nie trafia do planu.
 * @param {{stan: string, poziom?: number}[]} zdejmij  pozycje po pomnożeniu
 * @param {Record<string, number>} stany  stany celu (id → poziom)
 * @param {string[]} [wybrane]  Przypadłości wybrane przez klikającego (najwyżej tyle, ile mówi wyborStanow)
 * @returns {{stany: Record<string, number>, efekty: string[]}}
 */
export function planZdejmowania(zdejmij = [], stany = {}, wybrane = []) {
  const ile = {};
  const efekty = new Set();
  let doWyboru = 0;
  for (const z of zdejmij ?? []) {
    const def = ZDEJMOWANIE[z?.stan];
    if (def?.efekty) { efekty.add(def.efekty); continue; }
    if (def?.wybor) { doWyboru += Math.max(1, n(z.poziom)); continue; }
    if (!(z?.stan in STANY)) continue;
    ile[z.stan] = n(z.poziom) > 0 && ile[z.stan] !== Infinity ? (ile[z.stan] ?? 0) + n(z.poziom) : Infinity;
  }
  for (const id of [...new Set(wybrane ?? [])].slice(0, doWyboru)) if (id in STANY) ile[id] = Infinity;
  const wynik = {};
  for (const [id, p] of Object.entries(ile)) {
    const jest = n(stany?.[id]);
    if (jest > 0) wynik[id] = p === Infinity ? 0 : Math.max(0, jest - p);
  }
  return { stany: wynik, efekty: [...efekty] };
}

/* ---------- Leczenie ---------- */

/**
 * Leczenie jednego rodzaju z LECZENIA na liczbach postaci. Magiczne dolicza się do Magicznego Leczenia i nie leczy
 * ponad jego limit (Zdrowie maksymalne); `tylko: "obuchowe"` leczy same Obrażenia Ogłuszające, inne najpierw Fizyczne;
 * `zatrucie` zmniejsza Zatrucie. Nie leczy więcej, niż postać ma obrażeń albo Zatrucia.
 * @param {{max?: number, magia?: number, fizyczne?: number, obuchowe?: number, zatrucie?: number}} z
 * @param {string} typ  klucz LECZENIA
 * @param {number} ile
 * @returns {{fizyczne: number, obuchowe: number, magia: number, zatrucie: number, wyleczone: number}}
 */
export function zastosujLeczenie(z = {}, typ = "", ile = 0) {
  const def = LECZENIA[typ];
  const w = { fizyczne: n(z.fizyczne), obuchowe: n(z.obuchowe), magia: n(z.magia), zatrucie: n(z.zatrucie), wyleczone: 0 };
  const chce = Math.max(0, Math.floor(n(ile)));
  if (!def || !chce) return w;
  if (def.zatrucie) {
    const x = Math.min(chce, w.zatrucie);
    return { ...w, zatrucie: w.zatrucie - x, wyleczone: x };
  }
  const limit = def.magiczne ? Math.max(0, n(z.max) - w.magia) : Infinity;
  const rany = def.tylko === "obuchowe" ? w.obuchowe : w.fizyczne + w.obuchowe;
  const x = Math.min(chce, limit, rany);
  if (def.tylko === "obuchowe") w.obuchowe -= x;
  else {
    const zFizycznych = Math.min(x, w.fizyczne);
    w.fizyczne -= zFizycznych;
    w.obuchowe -= x - zFizycznych;
  }
  if (def.magiczne) w.magia += x;
  return { ...w, wyleczone: x };
}

/* ---------- Trwanie ---------- */

/**
 * Przedłużenia efektu zdolności o nazwie `nazwa` ze skryptów postaci (pole `przedluzenie` w SKRYPTY_ATUTOW), np.
 * Pomazaniec Boży: Łaska na sobie do końca walki.
 * @param {{skrypt: string}[]} skrypty  skrypty postaci (system.skrypty)
 * @returns {{gdy: string, trwaDo: string}[]}
 */
export function przedluzeniaZeSkryptow(skrypty = [], nazwa = "") {
  return (skrypty ?? []).map(s => SKRYPTY_ATUTOW[s?.skrypt]).filter(d => d?.przedluzenie && d.zdolnosc === nazwa)
    .map(d => ({ gdy: d.przedluzenie.gdy ?? "", trwaDo: d.przedluzenie.trwaDo }));
}

/**
 * Jak długo trwa efekt na celu w chwili „Nałóż”: pierwsze pasujące przedłużenie ze skryptu (`gdy: "naSiebie"`: tylko
 * na postaci, która użyła), potem `trwaDo` z pola „czasowy”. Trwanie działa tylko wtedy, gdy jest czego się trzymać
 * (zaklęcie używającego albo walka trwa); wtedy efekt nie liczy tur. Inaczej zwykłe tury.
 * @param {{tury?: number, trwaDo?: string, przedluzenia?: {gdy: string, trwaDo: string}[]}} d
 * @param {{naSiebie?: boolean, zaklecie?: boolean, walka?: boolean}} warunki
 * @returns {{tury: number, trwaDo: string}}
 */
export function trwanieEfektu(d = {}, { naSiebie = false, zaklecie = false, walka = false } = {}) {
  const trwa = { zaklecie, walka };
  const p = (d.przedluzenia ?? []).find(x => (x.gdy !== "naSiebie" || naSiebie) && trwa[x.trwaDo]);
  const trwaDo = p?.trwaDo ?? (d.trwaDo && trwa[d.trwaDo] ? d.trwaDo : "");
  return trwaDo ? { tury: 0, trwaDo } : { tury: n(d.tury), trwaDo: "" };
}

/**
 * Efekty postaci, które kończą się razem z zaklęciem albo walką: `trwaDo` się zgadza, a przy zaklęciu także ten, kto
 * użył (jego zaklęcie się skończyło).
 * @param {{id: string, system: {trwaDo?: string, uzywajacy?: string}}[]} efekty
 * @param {{trwaDo: string, uzywajacy?: string}} koniec
 * @returns {string[]} id efektów
 */
export function efektyKonczace(efekty = [], { trwaDo, uzywajacy = "" } = {}) {
  return (efekty ?? []).filter(i => i?.system?.trwaDo === trwaDo && (trwaDo !== "zaklecie" || i.system.uzywajacy === uzywajacy))
    .map(i => i.id);
}

/**
 * Czy efekt kończy się razem ze stanem (pole `trwaZeStanem`, Oliwy: „do momentu ugaszenia”): stan zszedł do 0.
 * @param {{trwaZeStanem?: string}} system  dane efektu
 * @param {string} stan  stan, który się zmienił
 * @param {number} poziom  jego nowy poziom w tym efekcie
 */
export const konczySieZeStanem = (system = {}, stan = "", poziom = 0) => !!system?.trwaZeStanem && system.trwaZeStanem === stan && !(n(poziom) > 0);
