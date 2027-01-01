/**
 * Pamięć walki: co postać już zrobiła albo otrzymała w tej walce (pierwszy poziom stanu,
 * trafienia od jednego atakującego w turze, trafienia Tysiącem Cięć). Zapis jest we fladze aktora razem z id walki,
 * więc w nowej walce zaczyna się od zera, a poza trwającą walką pamięci nie ma (atuty z pamięcią wtedy nie działają).
 * Bez globali Foundry; odczyt i zapis robi aktor (documents/actor.mjs).
 *
 * We fladze jako tekst JSON (zapis jednym update zastępuje całość, zamiast scalać ze starą pamięcią).
 * Kształt: { walka, stany: {krwawienie: 1}, tura: {klucz, od: {uuid: 2, "uuid:palna": 1}},
 *   runda: {klucz, od}, tysiacCiec: {uuid: 1}, zdarzenia: {tura: {klucz, ile, kolejnosc, nr, odAtaku}, runda: {…}, walka: {ile, kolejnosc, nr, odAtaku}},
 *   ostatnie: {klucz: wartość} }
 * Trafienia (`tura`, `tysiacCiec`) zapisuje trafiony, z uuid atakującego: zapisuje je ten, kto zadaje obrażenia
 * z karty ataku, a on ma prawo zmieniać trafionego.
 */

import { ZDARZENIE_BOJOWE } from "./reakcje-bojowe.mjs";
import { WARUNKI_GDY, LICZNIKI_ZDARZEN, SKRYPTY_ATUTOW, ZDARZENIA_POCHODNE } from "../config.mjs";

const n = v => Number(v) || 0;

/** Flaga pamięci (tekst JSON) jako obiekt; zepsuty albo pusty zapis = brak pamięci. */
export function odczytajPamiec(flaga) {
  if (!flaga) return null;
  if (typeof flaga === "object") return flaga;
  try { return JSON.parse(flaga); } catch { return null; }
}

/** Zdarzenie zapisane na początku własnej tury (Zasiek): tura bez innych zdarzeń też ma swój wpis `wlasnaTura`. */
export const ZDARZENIE_POCZATKU_TURY = "poczatekTury";

/** Pamięć dla tej walki: zapis z innej walki się nie liczy. `walka`: id trwającej walki; poza walką null. */
export const pamiecWalki = (flaga, walka = "") => !walka ? null : flaga?.walka === walka ? flaga : { walka };

/** Klucz tury do liczenia trafień w jednej turze; null poza trwającą walką. */
export const kluczTury = walka => walka?.started ? `${walka.id}|${walka.round}|${walka.turn}` : null;

/** Klucz rundy (wszystkie tury jednej rundy); null poza trwającą walką. */
export const kluczRundy = walka => walka?.started ? `${walka.id}|${walka.round}` : null;

/**
 * Zdarzenia własne postaci w tej turze, rundzie i całej walce (np. „atak”, „okrzyk”, „okrzyk:do ataku!”, „uzycie:ruch”,
 * „trafienie@<uuid>”): ile razy zaszły i które zaszło ostatnie (`kolejnosc`: numer ostatniego wystąpienia, do warunków
 * „pierwszy Atak po Przygotowaniu”). Licznik z innej tury albo rundy się nie liczy. Poza walką (bez pamięci) nic się
 * nie zapisuje. To samo zdarzenie podane kilka razy liczy się kilka razy (sojusznicy dotknięci Okrzykiem).
 * @param {object|null} pamiec
 * @param {string[]} zdarzenia  klucze zdarzeń
 * @param {{tura: string|null, runda: string|null, wlasna?: string|null}} klucze  kluczTury i kluczRundy; `wlasna`: klucz tury,
 *   gdy to tura tej postaci (null w cudzej turze)
 * @returns {object|null}  nowa pamięć
 */
export function zapiszZdarzenia(pamiec, zdarzenia, { tura, runda, wlasna = null } = {}) {
  if (!pamiec || !zdarzenia?.length) return pamiec;
  const dodaj = (okres, klucz) => {
    const stary = pamiec.zdarzenia?.[okres];
    if (okres !== "walka" && !klucz) return stary;
    const ten = !!stary && (okres === "walka" || stary.klucz === klucz);
    const ile = { ...(ten ? stary.ile : {}) };
    const kolejnosc = { ...(ten ? stary.kolejnosc : {}) };
    let nr = ten ? n(stary.nr) : 0;
    // Reakcje Bojowe od ostatniego ataku („następny atak” wzmacnia każda z nich): atak zeruje licznik.
    let odAtaku = { ...(ten ? stary.odAtaku : {}) };
    for (const z of zdarzenia) {
      ile[z] = n(ile[z]) + 1;
      kolejnosc[z] = ++nr;
      if (z === "atak") odAtaku = {};
      else if (z.startsWith(ZDARZENIE_BOJOWE)) odAtaku[z] = n(odAtaku[z]) + 1;
    }
    return { ...(okres === "walka" ? {} : { klucz }), ile, kolejnosc, nr, ...(Object.keys(odAtaku).length ? { odAtaku } : {}) };
  };
  // Poprzednia własna tura (Zasiek): wpis ostatniej własnej tury zostaje, gdy pierwsze zdarzenie zaczyna nową.
  const stara = pamiec.zdarzenia?.wlasnaTura;
  const poprzednia = wlasna && stara && stara.klucz !== wlasna ? stara : pamiec.zdarzenia?.poprzedniaWlasnaTura;
  return { ...pamiec, zdarzenia: { ...pamiec.zdarzenia, tura: dodaj("tura", tura), runda: dodaj("runda", runda),
    wlasnaTura: dodaj("wlasnaTura", wlasna), walka: dodaj("walka"), ...(poprzednia ? { poprzedniaWlasnaTura: poprzednia } : {}) } };
}

/**
 * Cofnięcie zdarzeń zapisanych przy ruchu żetonu (Ctrl+Z: Postawa Czapli, Zasiek, Zamęt, Zniknięcie): każde zdarzenie
 * odejmuje się raz we wpisach tury, rundy, własnej tury i walki, ale tylko we wpisach z kluczami z chwili zapisu
 * (późniejsza tura zostaje bez zmian). Zdarzenie, którego licznik spadł do zera, znika też z kolejności.
 * @param {object|null} pamiec
 * @param {string[]} zdarzenia
 * @param {{tura?: string|null, runda?: string|null, wlasna?: string|null}} klucze  klucze z chwili zapisu
 * @returns {object|null}  nowa pamięć
 */
export function cofnijZdarzenia(pamiec, zdarzenia = [], klucze = {}) {
  if (!pamiec?.zdarzenia || !zdarzenia.length) return pamiec;
  const kluczOkresu = { tura: klucze.tura, runda: klucze.runda, wlasnaTura: klucze.wlasna };
  const nowe = { ...pamiec.zdarzenia };
  for (const okres of ["tura", "runda", "wlasnaTura", "walka"]) {
    const wpis = nowe[okres];
    if (!wpis || (okres !== "walka" && (!kluczOkresu[okres] || wpis.klucz !== kluczOkresu[okres]))) continue;
    const ile = { ...wpis.ile }, kolejnosc = { ...wpis.kolejnosc };
    for (const z of zdarzenia) {
      if (!n(ile[z])) continue;
      ile[z] = n(ile[z]) - 1;
      if (!ile[z]) { delete ile[z]; delete kolejnosc[z]; }
    }
    nowe[okres] = { ...wpis, ile, kolejnosc };
  }
  return { ...pamiec, zdarzenia: nowe };
}

/**
 * Wpis zdarzeń z bieżącej tury, rundy albo walki; null, gdy jest z innej tury lub rundy albo go nie ma. `wlasnaTura`:
 * zdarzenia z ostatniej własnej tury postaci; trwają w cudzych turach (Zasłona działa do twojej następnej tury) i znikają,
 * gdy zaczyna się następna tura postaci.
 */
function wpisOkresu(pamiec, okres, klucze) {
  // Poprzednia własna tura: w nowej własnej turze to ostatni wpis `wlasnaTura` (zanim zastąpi go pierwsze zdarzenie),
  // a gdy nowa tura ma już zdarzenia, zapisany wpis `poprzedniaWlasnaTura`.
  if (okres === "poprzedniaWlasnaTura") {
    const w = pamiec?.zdarzenia?.wlasnaTura;
    if (!klucze?.wlasna) return w ?? null;
    return w && w.klucz !== klucze.wlasna ? w : pamiec?.zdarzenia?.poprzedniaWlasnaTura ?? null;
  }
  const wpis = pamiec?.zdarzenia?.[okres];
  if (!wpis) return null;
  if (okres === "walka") return wpis;
  if (okres === "wlasnaTura") return !klucze?.wlasna || wpis.klucz === klucze.wlasna ? wpis : null;
  return klucze?.[okres] && wpis.klucz === klucze[okres] ? wpis : null;
}

/** Wszystkie liczniki zdarzeń z tej tury, rundy albo walki ({zdarzenie: ile}); pusto poza walką (Wstrząs: różne trucizny na celu). */
export const zdarzeniaOkresu = (pamiec, okres, klucze) => ({ ...(wpisOkresu(pamiec, okres, klucze)?.ile ?? {}) });

/** Ile razy zdarzenie zaszło w tej turze („tura”), rundzie („runda”) albo walce („walka”); 0 poza walką. */
export function ileZdarzen(pamiec, zdarzenie, okres, klucze) {
  return n(wpisOkresu(pamiec, okres, klucze)?.ile?.[zdarzenie]);
}

/**
 * Czy warunek pamięci jest spełniony (config.WARUNKI_GDY, pole `pamiec`).
 * `po` to jedno zdarzenie albo lista (dowolne z nich; przy `ile` i `min` liczą się razem). `min`: zaszło co najmniej
 * tyle razy (Postawa Róży użyta drugi raz). `powtorzenie`: któreś zdarzenie z tym początkiem zaszło co najmniej `min`
 * razy (dwie takie same reakcje w turze: „reakcja:”), a `przed` liczy się od ostatniego z nich. `max`: zaszło mniej niż
 * tyle razy, także wcale (Trofeum z Rysia: najwyżej 3 użycia w walce). `bez`: lista zdarzeń, z których żadne (ani samo użycie
 * pozycji „darmowe” z `dodatkowePrzed`) nie zaszło w okresie; pusta lista z samym użyciem to „raz na turę” (Atak Żmii);
 * `teraz`: okres, w którym liczy się samo użycie (Zasiek). `rozne`: co najmniej `min` różnych zdarzeń z tym początkiem.
 * Okres `poprzedniaWlasnaTura`: zdarzenia z własnej tury przed obecną (albo z ostatniej, gdy trwa cudza tura).
 * @param {{po?: string|string[], okres: string, przed?: string[], wczesniej?: string, ile?: number, min?: number, max?: number, powtorzenie?: string, bez?: string[], teraz?: string, rozne?: string}} w
 * @param {string[]} [dodatkowePrzed]  zdarzenia, które też kończą warunek (ulga: samo tańsze działanie)
 */
export function warunekPamieci(pamiec, klucze, w, dodatkowePrzed = []) {
  const wpis = wpisOkresu(pamiec, w.okres, klucze);
  // `bez`: żadne z tych zdarzeń (ani `dodatkowePrzed`: samo użycie pozycji) nie zaszło w okresie (raz na turę).
  // `teraz`: samo użycie liczy się w innym okresie niż `bez` (Zasiek: bez Ruchu w poprzedniej turze, raz w tej).
  if (w.bez) {
    const wpisUzycia = w.teraz ? wpisOkresu(pamiec, w.teraz, klucze) : wpis;
    return !!pamiec && w.bez.every(z => !n(wpis?.ile?.[z])) && dodatkowePrzed.every(z => !n(wpisUzycia?.ile?.[z]));
  }
  // `rozne`: tyle różnych zdarzeń z tym początkiem (Krwawy Zew: Krwawe Skoki na różnych przeciwników). Samo użycie
  // pozycji (`dodatkowePrzed`) po ostatnim z nich kończy warunek (Kołowrót: raz po ataku Szablą i Puklerzem).
  if (w.rozne) {
    const zgodne = Object.entries(wpis?.ile ?? {}).filter(([k, v]) => k.startsWith(w.rozne) && n(v) > 0).map(([k]) => k);
    if (zgodne.length < Math.max(1, n(w.min))) return false;
    const k = wpis?.kolejnosc ?? {};
    const po = Math.max(0, ...zgodne.map(z => n(k[z])));
    return dodatkowePrzed.every(z => n(k[z]) < po);
  }
  const lista = w.powtorzenie
    ? Object.keys(wpis?.ile ?? {}).filter(z => z.startsWith(w.powtorzenie) && n(wpis.ile[z]) >= Math.max(2, n(w.min)))
    : [w.po].flat().filter(Boolean);
  const suma = lista.reduce((a, z) => a + n(wpis?.ile?.[z]), 0);
  if (w.ile !== undefined) return suma === n(w.ile);
  if (w.max !== undefined) return suma < n(w.max);
  if (w.min !== undefined && !w.powtorzenie && suma < n(w.min)) return false;
  const k = wpis?.kolejnosc ?? {};
  const po = Math.max(0, ...lista.map(z => n(k[z])));
  if (!po) return false;
  if (w.wczesniej && !(n(k[w.wczesniej]) > 0 && n(k[w.wczesniej]) < po)) return false;
  return [...(w.przed ?? []), ...dodatkowePrzed].every(z => n(k[z]) < po);
}

/**
 * Liczba dla `zaKazde` z klucza LICZNIKI_ZDARZEN (bez liczb ze stanu postaci: te podaje `postac`).
 * @param {{metry?: number, straconeZdrowie?: number, celowanie?: number, obrazeniaImprowizowanej?: number}} [postac]
 */
export function liczbaZPamieci(pamiec, klucze, klucz, postac = {}) {
  const d = LICZNIKI_ZDARZEN[klucz];
  if (!d) return 0;
  // Liczby z położenia żetonów i z Okrzyków na postaciach wpisuje dopiero okno rzutu (rules/polozenie.mjs → dodajLiczbyPolozenia).
  if (d.polozenie || d.okno) return 0;
  if (d.postac) return Math.max(0, Math.floor(n(postac[d.postac])));
  if (d.zaplatanie) {
    const tura = wpisOkresu(pamiec, "tura", klucze)?.ile ?? {};
    return (zPamieci(pamiec, "zaplatanie") ?? []).filter(k => !n(tura[`okrzyk:${k}`])).length;
  }
  if (d.odAtaku) return Object.entries(wpisOkresu(pamiec, d.okres, klucze)?.odAtaku ?? {}).reduce((a, [k, v]) => k.startsWith(d.odAtaku) ? a + n(v) : a, 0);
  if (d.rozne) return Object.entries(wpisOkresu(pamiec, d.okres, klucze)?.ile ?? {}).filter(([k, v]) => k.startsWith(d.rozne) && n(v) > 0).length;
  const ile = d.zdarzenia.reduce((a, z) => a + ileZdarzen(pamiec, z, d.okres, klucze), 0);
  // Ruch: akcja Ruchu z listy albo przesunięty żeton (metry w tej turze), gdy gracz nie kliknął akcji.
  return d.ruch && !ile && n(postac.metry) > 0 ? 1 : ile;
}

/**
 * Warunki i liczby z pamięci dla efektów postaci (data/actor.mjs przy liczeniu karty).
 * @returns {{spelnione: Record<string, boolean>, liczby: Record<string, number>}}
 */
export function stanPamieci(pamiec, klucze, postac = {}) {
  const spelnione = Object.fromEntries(Object.entries(WARUNKI_GDY).filter(([, w]) => w.pamiec)
    .map(([k, w]) => [k, warunekPamieci(pamiec, klucze, w.pamiec)]));
  const liczby = Object.fromEntries(Object.keys(LICZNIKI_ZDARZEN).map(k => [k, liczbaZPamieci(pamiec, klucze, k, postac)]));
  return { spelnione, liczby };
}

/** Efekty z liczbą z pamięci: pole `ile` przy `zaKazde` z LICZNIKI_ZDARZEN (rules/atuty.mjs liczy z niego premię). */
export const dodajLiczby = (efekty = [], liczby = {}) =>
  efekty.map(e => LICZNIKI_ZDARZEN[e.zaKazde] ? { ...e, ile: n(liczby[e.zaKazde]) } : e);

/**
 * Czy postać potrzebuje zapisu własnych zdarzeń: ma ulgę kosztu, warunek albo liczbę z pamięci albo skrypt, który
 * z niej korzysta. Inne postacie zapisują tylko ataki, bo limity ataków jedną
 * bronią dotyczą wszystkich (mniej zapisów w świecie).
 */
export function potrzebujePamieci(efekty = [], skrypty = []) {
  return efekty.some(e => e?.rodzaj === "ulga" || WARUNKI_GDY[e?.gdy]?.pamiec || LICZNIKI_ZDARZEN[e?.zaKazde]?.pamiec || (LICZNIKI_ZDARZEN[e?.zaKazde] && !LICZNIKI_ZDARZEN[e.zaKazde].postac && !LICZNIKI_ZDARZEN[e.zaKazde].polozenie && !LICZNIKI_ZDARZEN[e.zaKazde].okno))
    || skrypty.some(s => SKRYPTY_ATUTOW[s.skrypt]?.przygotowanie || SKRYPTY_ATUTOW[s.skrypt]?.pamiec);
}

/** Czy karta postaci liczy coś z pamięci walki (warunek albo liczba `zaKazde`): przelicza się po zmianie tury i ruchu. */
export const zaleznyOdPamieci = (efekty = []) =>
  efekty.some(e => WARUNKI_GDY[e?.gdy]?.pamiec || LICZNIKI_ZDARZEN[e?.zaKazde]);

/**
 * „Jesteś traktowany tak, jakbyś wykonał Przygotowanie” (skrypty z polem `przygotowanie`): które skrypty działają po
 * zapisaniu tych zdarzeń. Wtedy pamięć dostaje jeszcze „przygotowanie” (bez zmiany Akcji i Reakcji).
 * @param {object[]} skrypty
 * @param {string[]} nowe  właśnie zapisane zdarzenia
 * @param {object} pamiec  pamięć po zapisie
 * @param {Record<string, number>} [poziomy]  poziomy archetypów postaci po nazwie (pole `archetyp` w `przygotowanie`)
 * @returns {{skrypt: string, zrodlo: string}[]}
 */
export function przygotowaniaZeSkryptow(skrypty = [], nowe = [], pamiec = null, klucze = {}, poziomy = {}) {
  return skrypty.filter(s => {
    const p = SKRYPTY_ATUTOW[s.skrypt]?.przygotowanie;
    if (!p || !nowe.includes(p.zdarzenie)) return false;
    if (p.nr && ileZdarzen(pamiec, p.zdarzenie, p.okres, klucze) !== p.nr) return false;
    // `archetyp`: działa dopiero od tego poziomu archetypu (Szkolenie Bojowe: od 7 poziomu Maga).
    if (p.archetyp && n(poziomy[p.archetyp.nazwa]) < n(p.archetyp.poziom)) return false;
    return !p.jesli || ileZdarzen(pamiec, p.jesli, "tura", klucze) > 0;
  }).map(s => ({ skrypt: s.skrypt, zrodlo: s.zrodlo }));
}

/**
 * Zapamiętane wartości w pamięci walki (pole `ostatnie`): ostatnie Wezwanie (Echo), ostatnie słowo (Wodne Oko), cele
 * ostatniej Intencji (Powalenie), trwające Iluzje (Podtrzymanie Złudzeń) i podobne. Wartość null usuwa klucz. Poza
 * walką (bez pamięci) nic się nie zapisuje.
 * @param {object|null} pamiec
 * @param {Record<string, any>} zmiany
 */
export function ustawWPamieci(pamiec, zmiany = {}) {
  if (!pamiec || !Object.keys(zmiany ?? {}).length) return pamiec;
  const ostatnie = { ...pamiec.ostatnie };
  for (const [k, v] of Object.entries(zmiany)) {
    if (v === null || v === undefined) delete ostatnie[k];
    else ostatnie[k] = v;
  }
  return { ...pamiec, ostatnie };
}

/** Zapamiętana wartość z pamięci walki (ustawWPamieci); undefined, gdy jej nie ma albo poza walką. */
export const zPamieci = (pamiec, klucz) => pamiec?.ostatnie?.[klucz];

const norm = s => String(s ?? "").replace(/\s+/g, " ").trim().toLocaleLowerCase("pl");

/** Zdarzenie użycia pozycji z listy akcji o tej nazwie (Ruch, Sterowanie, Rozbicie, Miraż): „uzycie:ruch”. */
/**
 * Trafienie przeciwnika, na którym atakujący miał przed atakiem co najmniej tyle Celowania (Płynne ładowanie, Atak
 * i Obrona; walka/pamiec.mjs → poTrafieniu, warunek `poTrafieniuZCelowaniem`).
 */
export const PROG_TRAFIENIA_Z_CELOWANIEM = 3;
export const ZDARZENIE_TRAFIENIA_Z_CELOWANIEM = "trafienie:celowanie3";

/** Zdarzenie: postać użyła preparatu alchemicznego (rzut, natarcie, podanie, trucizna, Mina; Wycofanie). */
export const ZDARZENIE_PREPARATU = "preparat";

export const zdarzenieUzycia = nazwa => `uzycie:${norm(nazwa)}`;

/**
 * Zdarzenia dopisywane do zapisu (config.ZDARZENIA_POCHODNE): `{przygotowanie: [{jesli, okres, zapisz}]}` dopisuje
 * `zapisz`, gdy w okresie zaszło już `jesli` (Ofensywna Analiza: Przygotowanie po Analizie w tej rundzie); bez `jesli`
 * zawsze (Szybkie sterowanie liczy się jak Sterowanie).
 * @param {string[]} nowe  zapisywane zdarzenia
 */
export function zdarzeniaPochodne(nowe = [], pamiec = null, klucze = {}) {
  return nowe.flatMap(z => (ZDARZENIA_POCHODNE[z] ?? []).filter(p => !p.jesli || ileZdarzen(pamiec, p.jesli, p.okres, klucze) > 0).map(p => p.zapisz));
}

/** Ostatnie zdarzenie z tym początkiem w okresie (Wolność Artystyczna: poprzedni Okrzyk); null, gdy go nie było. */
export function ostatnieZdarzenie(pamiec, poczatek, okres = "walka", klucze = {}) {
  const k = wpisOkresu(pamiec, okres, klucze)?.kolejnosc ?? {};
  let wynik = null;
  for (const [z, nr] of Object.entries(k)) if (z.startsWith(poczatek) && (!wynik || n(nr) > n(k[wynik]))) wynik = z;
  return wynik;
}

/**
 * Okrzyki od ostatniego powtórzenia (Improwizacja: Zaplatanie Melodii liczy się aż do powtórzenia Okrzyku): lista
 * nazw w pamięci (`ostatnie.zaplatanie`) po tym Okrzyku. Powtórzony Okrzyk zaczyna listę od nowa.
 */
export function okrzykiDoPowtorzenia(lista = [], nazwa = "") {
  const k = norm(nazwa);
  return lista.includes(k) ? [k] : [...lista, k];
}

/** Zdarzenie Okrzyku o tej nazwie (różne Okrzyki w turze, Zaplatanie Melodii): „okrzyk:do ataku!”. */
export const zdarzenieOkrzyku = nazwa => `okrzyk:${norm(nazwa)}`;

/**
 * Pierwsze poziomy stanu w walce, których postać nie dostaje (efekt `pierwszyStan`, Zaszczytne Blizny).
 * @param {object[]} efekty  efekty atutów postaci
 * @param {object|null} pamiec  pamiecWalki (null poza walką: nic nie znika)
 * @param {string} stan
 * @param {number} poziom    ile poziomów ma się nałożyć
 * @returns {{poziom: number, zignorowane: number, zrodlo: string, pamiec: object|null}}  `poziom`: ile się nakłada
 */
export function pierwszyStan(efekty, pamiec, stan, poziom) {
  const bez = { poziom: n(poziom), zignorowane: 0, zrodlo: "", pamiec };
  if (!pamiec) return bez;
  const lista = efekty.filter(e => e.rodzaj === "pierwszyStan" && e.cel === stan);
  const limit = lista.reduce((a, e) => a + Math.max(0, n(e.wartosc)), 0);
  const juz = n(pamiec.stany?.[stan]);
  const zignorowane = Math.min(Math.max(0, n(poziom)), Math.max(0, limit - juz));
  if (!zignorowane) return bez;
  return {
    poziom: n(poziom) - zignorowane, zignorowane, zrodlo: lista.map(e => e.zrodlo).filter(Boolean).join(", "),
    pamiec: { ...pamiec, stany: { ...pamiec.stany, [stan]: juz + zignorowane } }
  };
}

/**
 * Premia przy pierwszym trafieniu po przygotowaniu zbroi albo broni (efekt `pierwszeTrafienie`, Garbarz, Płatnerz,
 * Miecznik): `pancerz` przy otrzymanym, `obrazenia` przy zadanym. Działa, póki przy atucie jest zaznaczone pole
 * przygotowania (sytuacja, efekt z `zawsze: false`), także poza walką w trackerze. Po pierwszym trafieniu pole odznacza
 * się samo (rules/atuty.mjs → atutyPierwszegoTrafienia, walka/pamiec.mjs); premia raz po przygotowaniu, nie raz na walkę
 * (odpowiedzi graczy, gracze 28, docs/ODPOWIEDZI-GRACZY.md).
 * @returns {{wartosc: number, zrodlo: string}}
 */
export function premiaPierwszegoTrafienia(efekty, cel) {
  const lista = (efekty ?? []).filter(e => e.rodzaj === "pierwszeTrafienie" && e.cel === cel && e.zawsze !== false);
  return { wartosc: lista.reduce((a, e) => a + n(e.wartosc), 0), zrodlo: lista.map(e => e.zrodlo).filter(Boolean).join(", ") };
}

/**
 * Trafienie otrzymane przez postać (obrażenia zadane z karty ataku).
 * @param {object|null} pamiec  pamięć trafionego
 * @param {{od: string, tura: string|null, tysiacCiec?: boolean}} t  uuid atakującego, klucz tury (kluczTury)
 * @returns {{pamiec: object|null, wTurze: number}}  `wTurze`: które to trafienie od tego atakującego w tej turze
 */
export function zapiszTrafienie(pamiec, { od, tura, runda = null, tysiacCiec = false, palna = false, petarda = false, przestrzal = false }) {
  if (!pamiec || !od) return { pamiec, wTurze: 0, wRundzie: 0 };
  let p = pamiec, wTurze = 0, wRundzie = 0;
  const dopisz = (okres, klucz) => {
    const odKogo = p[okres]?.klucz === klucz ? p[okres].od ?? {} : {};
    const nowe = { ...odKogo, [od]: n(odKogo[od]) + 1 };
    // Rozerwanie: trafienia z broni palnej od tego atakującego osobno.
    if (palna) nowe[`${od}:palna`] = n(odKogo[`${od}:palna`]) + 1;
    // Bombardowanie: trafienia Petardą od tego atakującego osobno.
    if (petarda) nowe[`${od}:petarda`] = n(odKogo[`${od}:petarda`]) + 1;
    // Krwawe Dziury: trafienia Na Przestrzał od tego atakującego osobno.
    if (przestrzal) nowe[`${od}:przestrzal`] = n(odKogo[`${od}:przestrzal`]) + 1;
    p = { ...p, [okres]: { klucz, od: nowe } };
    return nowe[od];
  };
  if (tura) wTurze = dopisz("tura", tura);
  if (runda) wRundzie = dopisz("runda", runda);
  if (tysiacCiec) p = { ...p, tysiacCiec: { ...p.tysiacCiec, [od]: n(p.tysiacCiec?.[od]) + 1 } };
  return { pamiec: p, wTurze, wRundzie };
}

/**
 * Wcześniejsze trafienia postaci od tego atakującego (z pamięci trafionego, w migawce obrony): w tej turze, rundzie
 * z broni palnej i Na Przestrzał w tej turze, Petardą w tej rundzie. Krwawe Rany, W Punkt, Rozerwanie, Bombardowanie
 * i Krwawe Dziury liczą z tego skutek następnego trafienia.
 */
export function trafieniaOd(pamiec, od, { tura = null, runda = null } = {}) {
  const z = (okres, klucz, k) => klucz && pamiec?.[okres]?.klucz === klucz ? n(pamiec[okres].od?.[k]) : 0;
  return { tura: z("tura", tura, od), runda: z("runda", runda, od), palnaTura: z("tura", tura, `${od}:palna`),
    petardaRunda: z("runda", runda, `${od}:petarda`), przestrzalTura: z("tura", tura, `${od}:przestrzal`) };
}

/** Czy w tej turze trafionego trafili już wszyscy z listy (Kleszcze: ty i twój towarzysz). */
export const trafiliWTurze = (pamiec, tura, uuidy = []) =>
  !!tura && pamiec?.tura?.klucz === tura && uuidy.every(u => n(pamiec.tura.od?.[u]) > 0);

/** Wcześniejsze trafienia postaci Tysiącem Cięć od tego atakującego w tej walce (tyle obrażeń więcej). */
export const trafieniaTysiacaCiec = (pamiec, od) => n(pamiec?.tysiacCiec?.[od]);

/** Rozpruwanie: krwawienie po drugim trafieniu od tego samego atakującego w jednej turze. */
export const ROZPRUWANIE = { trafien: 2, poziom: 1, tury: 3 };
