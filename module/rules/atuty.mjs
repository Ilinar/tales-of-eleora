/**
 * Atuty: punkty zaczepienia. Atut to Item „cecha” z listą efektów; tu są czyste funkcje, które zamieniają efekty
 * wszystkich aktywnych atutów postaci na premie do puli, statystyk, limitów akcji i obrażeń. Bez globali Foundry.
 * Te same efekty mogą mieć zdolność z archetypu albo typu (Item „zdolnosc”) i plemię; funkcje nie rozróżniają źródeł.
 *
 * Efekt: { rodzaj, cel, wartosc, naPoziom, typ, zawsze, nazwa, opis, atrybut, atak, zaKazde, coIle }
 * (rodzaje w config.EFEKTY_ATUTOW, sprawdzanie plików treści w tools/pola.mjs → sprawdzEfekty).
 */
import { ATRYBUTY, UMIEJETNOSCI, UMIEJETNOSCI_BOJOWE, RODZAJE_STALE, CELE_OBRONY_PULI, LICZNIKI_ZDARZEN, efektStaly } from "../config.mjs";
import { akcjaZAtakiem as akcjaBestiiZAtakiem } from "./zdolnosci.mjs";

const n = v => Number(v) || 0;

/**
 * Czy cecha to Akcja Dodatkowa bestii, której przycisk otwiera okno ataku (koszt „akcja Ataku” albo skrypt ataku,
 * rules/zdolnosci.mjs → akcjaZAtakiem): jej efekty działają tylko w ataku z tego przycisku (efektyAtaku).
 */
const akcjaZAtakiem = c => akcjaBestiiZAtakiem(c.system);

/**
 * Efekty ze wszystkich aktywnych atutów, zdolności i plemienia.
 * @param {{id?: string, name:string, system:{aktywna?:boolean, efekty?:object[]}}[]} cechy
 * @returns {object[]} efekty z polem `zrodlo` (nazwa atutu albo zdolności); efekty Akcji Dodatkowej bestii z atakiem
 *   mają też `akcjaAtaku` (id przedmiotu, a bez niego nazwa)
 */
export function efektyAtutow(cechy = []) {
  return cechy.filter(c => c.system?.aktywna !== false)
    .flatMap(c => (c.system?.efekty ?? []).map(e => ({ ...e, zrodlo: c.name,
      ...(akcjaZAtakiem(c) ? { akcjaAtaku: c.id ?? c._id ?? c.name } : {}),
      // Przełącznik sytuacji na karcie (np. „pod działaniem maści”): efekty z `zawsze: false` działają wtedy jak zawsze.
      ...(c.system?.sytuacja && e.zawsze === false && maSytuacje(c) ? { zawsze: true } : {}) })));
}

/**
 * Efekty w oknie ataku: efekty Akcji Dodatkowej bestii (`akcjaAtaku`) tylko w ataku z jej przycisku i wtedy działają
 * same (Atak Dziobem: przebicie 1 punktu Pancerza); w zwykłym ataku i w ataku z innej akcji ich nie ma.
 * @param {object[]} efekty  efektyAtutow
 * @param {{itemId?: string, nazwa?: string}|null} zdolnosc  zdolność, z której idzie atak
 */
export const efektyAtaku = (efekty = [], zdolnosc = null) => efekty
  .filter(e => !e.akcjaAtaku || (zdolnosc && [zdolnosc.itemId, zdolnosc.nazwa].includes(e.akcjaAtaku)))
  .map(e => e.akcjaAtaku && e.zawsze === false ? { ...e, zawsze: true } : e);

/**
 * Kara za Ciemność (pozycja „Ciemność” w oknie ataku i testu Percepcji) po efektach `ciemnosc`: `bezKary` daje 0
 * (Nocny Łowca), `mniejszaKara` zmniejsza karę o `wartosc`, najwyżej do 0 (Srebrnooki).
 * @param {object[]} efekty
 * @param {number} kara  kara z ustawień (ujemna, zwykle −2)
 * @returns {{wartosc: number, zrodlo: string}}  `zrodlo`: nazwy atutów, które zmieniły karę
 */
export function karaCiemnosci(efekty = [], kara = 0) {
  const ciemnosc = efekty.filter(e => e.rodzaj === "ciemnosc");
  const zrodlo = [...new Set(ciemnosc.map(e => e.zrodlo).filter(Boolean))].join(", ");
  if (kara >= 0 || !ciemnosc.length) return { wartosc: kara, zrodlo: "" };
  if (ciemnosc.some(e => e.cel === "bezKary")) return { wartosc: 0, zrodlo };
  const ulga = ciemnosc.filter(e => e.cel === "mniejszaKara").reduce((a, e) => a + n(e.wartosc), 0);
  return { wartosc: Math.min(0, kara + Math.max(0, ulga)), zrodlo };
}

export { RODZAJE_STALE };

/**
 * Automatyczne warunki (pole `gdy`, config.WARUNKI_GDY): efekt z `zawsze: false`, którego warunek jest spełniony,
 * działa jak zawsze. Pozostałe zostają bez zmian (do zaznaczenia). Ulgę kosztu z warunkiem pamięci sprawdza okno
 * działania (rules/ulgi.mjs), bo zależy też od samego działania.
 * @param {object[]} efekty  efektyAtutow
 * @param {Record<string, boolean>} spelnione  np. { szal: true } albo { celPowalony: true }
 */
export const wlaczWarunki = (efekty = [], spelnione = {}) =>
  efekty.map(e => e.zawsze === false && e.gdy && e.rodzaj !== "ulga" && spelnione[e.gdy] ? { ...e, zawsze: true } : e);

/**
 * Czy karta postaci pokazuje przy atucie przełącznik sytuacji: atut ma nazwaną sytuację (`warunek`) albo stałą premię
 * z `zawsze: false`. Atut z samymi pozycjami do zaznaczenia w oknie rzutu go nie ma, żeby nie zaśmiecać karty.
 */
export const maSytuacje = c => !!c.system?.warunek
  || (c.system?.efekty ?? []).some(e => e.zawsze === false && efektStaly(e));

/**
 * Atuty z zaznaczonym polem przygotowania, których premia za pierwsze trafienie (efekt `pierwszeTrafienie` z `cel`)
 * właśnie się zużyła: po trafieniu pole się odznacza i trzeba je zaznaczyć znowu po kolejnym przygotowaniu (odpowiedzi
 * graczy, gracze 28, docs/ODPOWIEDZI-GRACZY.md).
 * @param {{id: string, type: string, system: object}[]} przedmioty  przedmioty postaci
 * @param {"pancerz"|"obrazenia"} cel
 * @returns {string[]}  id przedmiotów do odznaczenia
 */
export const atutyPierwszegoTrafienia = (przedmioty = [], cel) => [...przedmioty]
  .filter(i => ["cecha", "zdolnosc"].includes(i.type) && i.system?.aktywna !== false && i.system?.sytuacja && maSytuacje(i)
    && (i.system.efekty ?? []).some(e => e.rodzaj === "pierwszeTrafienie" && e.cel === cel && e.zawsze === false))
  .map(i => i.id);

/**
 * Czy przedmiot działa (efekty, Splendor, reakcje z opisu): noszony i nie w schowku albo działający zawsze.
 * `wSchowku`: rzecz z plecaka, który sam leży w schowku (wylicza data/actor.mjs).
 */
export const dzialaPrzedmiot = s => !!s.stale || (s.aktywna !== false && s.miejsce !== "schowek" && !s.wSchowku);

/** Pule atrybutów postaci (wartość + poprawka) z `system` aktora: { sila: 3, … }. */
export function puleAtrybutow(system) {
  return Object.fromEntries(Object.entries(system?.atrybuty ?? {}).map(([k, a]) => [k, n(a?.pula ?? n(a?.wartosc) + n(a?.mod))]));
}

/** Pule atrybutów i poziomy umiejętności (bez bonusów) w jednej mapie, dla `naPoziom` z umiejętnością. */
export function puleIPoziomy(system) {
  const poziomy = Object.fromEntries(Object.entries(system?.umiejetnosci ?? {}).map(([k, u]) => [k, n(u?.poziom)]));
  return { ...poziomy, ...puleAtrybutow(system) };
}

/** Pola wiersza okna rzutu, które premia zależna od liczby mnoży (kości i działanie broni). */
const POLA_LICZBY = ["wartosc", "premiaObrazen", "premiaPenetracji", "nadwyzka", "ulgaZaciecia"];

/**
 * Premia zależna od liczby (pole `zaKazde`, np. Tygrysie Pasy: +1 kość za każdą Maść): wiersz z polem `liczba`,
 * w którym gracz wpisuje w oknie rzutu, ile tego jest. `baza` to premia za każde `coIle` (np. co 2 metry), a sam
 * wiersz zaczyna od 0. Efekt bez `zaKazde` zwraca wiersz bez zmian. Liczba z pamięci walki (pole `ile`, gdy `zaKazde` to
 * klucz LICZNIKI_ZDARZEN, rules/pamiec.mjs → dodajLiczby) jest wpisana od razu; gracz może ją poprawić. W opisie wiersza
 * stoi wtedy nazwa licznika.
 */
export function wierszZaLiczbe(w, e) {
  if (!e.zaKazde) return w;
  const baza = Object.fromEntries(POLA_LICZBY.filter(k => w[k]).map(k => [k, n(w[k])]));
  const licznik = LICZNIKI_ZDARZEN[e.zaKazde];
  // Liczba z pamięci zostawia „zawsze: false” do zaznaczenia (Impet: tylko na Wierzchowcu); liczbę wpisaną ręcznie gracz już wybrał.
  const wiersz = { ...w, ...Object.fromEntries(Object.keys(baza).map(k => [k, 0])), aktywne: licznik ? w.aktywne !== false : true,
    // W drzazgi!: zaznaczona pozycja niszczy broń improwizowaną (przypomnienie w czacie po rzucie).
    ...(licznik?.rozpad ? { rozpadImprowizowanej: true } : {}),
    liczba: { co: licznik ? licznik.etykieta : e.zaKazde, coIle: Math.max(1, n(e.coIle) || 1), ile: 0, baza } };
  return licznik && e.ile !== undefined ? policzWiersz(wiersz, e.ile) : wiersz;
}

/** Wiersz z polem `liczba` po wpisaniu liczby `ile`: premia razy pełne `coIle` (7 metrów co 2 = 3 razy). */
export function policzWiersz(w, ile) {
  if (!w.liczba) return w;
  // `maks`: najwyższa liczba (Skrzydła: tyle sztuk, ile zostało).
  const ileNieujemne = Math.min(w.liczba.maks ?? Infinity, Math.max(0, Math.floor(n(ile))));
  const razy = Math.floor(ileNieujemne / w.liczba.coIle);
  const premie = Object.fromEntries(Object.entries(w.liczba.baza).map(([k, v]) => [k, v * razy]));
  // `od`: wartość przed wpisaniem liczby (Wyślizg: sukcesy zamiast Zręczności, czyli od −Zręczność).
  if (w.liczba.od) premie.wartosc = n(premie.wartosc) + n(w.liczba.od);
  return { ...w, ...premie, liczba: { ...w.liczba, ile: ileNieujemne } };
}

/**
 * Wiersze puli z efektów `pula` pasujących do któregoś z celów (np. ["test", "sila", "atletyka"]).
 * `zawsze: false` daje wiersz odznaczony, do zaznaczenia w oknie testu. `naPoziom: sila` mnoży wartość przez pulę
 * atrybutu (Argument Siły: „dodaj Siłę do testów Zastraszania”).
 * @param {object[]} efekty
 * @param {string[]} cele
 * @param {Record<string, number>} [pule]  pule atrybutów (puleAtrybutow), a przy `naPoziom` z umiejętnością także
 *   poziomy umiejętności (puleIPoziomy); potrzebne tylko przy `naPoziom`
 * @param {{rodzaje?:string[], bezBroni?:boolean, wrecz?:boolean, okazyjny?:boolean, celowanie?:number}|null} [atak]
 *   rodzaj ataku i broni; w obronie same `rodzaje` założonych broni. Efekt z `atak` albo `rodzajBroni` jest tylko
 *   przy pasującym ataku i broni (Orle Oko: `atak: celowanie` z `prog: 3`, Zaplanowana Reakcja: broń Szermiercza).
 * Wiersze o wartości 0 (np. Siła 0 przy `naPoziom`) są pomijane. `zaKazde`: premia zależna od liczby (wierszZaLiczbe).
 * Etykieta to nazwa atutu, a z `nazwa` w efekcie „atut: nazwa” (cecha plemienia: „Leorianie: Współpraca”).
 */
export function wierszePuliZAtutow(efekty, cele, pule = {}, atak = null) {
  return efekty.filter(e => e.rodzaj === "pula" && cele.includes(e.cel))
    // Obrona nie zna ataku: warunek `atak` przy kościach do obrony się pomija (okno atutu go tam nie pokazuje).
    .filter(e => !e.atak || CELE_OBRONY_PULI.includes(e.cel) || (atak && pasujeDoAtaku(e.atak, atak) && !(e.atak === "celowanie" && n(e.prog) > n(atak.celowanie))))
    .filter(e => !e.rodzajBroni || (atak?.rodzaje ?? []).includes(e.rodzajBroni))
    // `zCelowania`: kości zależne od Celowania na celu (Orle Oko, Perfekcyjna Celność); w ataku jednym testem na kilka
    // celów liczą się tylko wobec pierwszego (rules/celowanie.mjs → kosciCelowaniaPuli).
    .map(e => wierszZaLiczbe({ etykieta: e.nazwa ? `${e.zrodlo}: ${e.nazwa}` : e.zrodlo, wartosc: n(e.wartosc) * (e.naPoziom ? n(pule[e.naPoziom]) : 1), aktywne: e.zawsze !== false, atut: true,
      ...(e.atak === "celowanie" || e.gdy === "celCelowanie" ? { zCelowania: true } : {}) }, e))
    .filter(w => w.wartosc || w.liczba);
}

/**
 * Cele efektów `pula` przy ataku: „atak”, atrybut i umiejętność ataku. Naturalny atak bestii to Siła + Zręczność,
 * więc premia do Zręczności z cechy bestii też trafia do jej ataku.
 * @param {{atrybut:string, umiejetnosc?:string|null, bestia?:boolean}} atak
 * @returns {string[]}
 */
export function celePuliAtaku({ atrybut, umiejetnosc = null, bestia = false }) {
  return [...new Set(["atak", atrybut, bestia ? "zrecznosc" : null, umiejetnosc].filter(Boolean))];
}

/**
 * Zamiana atrybutu testu (efekt `zamiana`, np. Zręczny Pięściarz: Walka Wręcz Zręcznością zamiast Siłą).
 * Okno rzutu ma jedną listę kości, więc zamianę pokazujemy jako wiersz z różnicą pul (nowy − stary atrybut), tak jak
 * Uniwersalną i Krótką broń (rules/bron.mjs → zamianyUmiejetnosci). `zawsze: false` = do zaznaczenia w oknie.
 * @param {object[]} efekty
 * @param {{umiejetnosc:string, atrybut:string, pule:Record<string, number>}} test  umiejętność, jej atrybut w tym teście
 * @returns {{etykieta:string, wartosc:number, aktywne:boolean, atut:true, atrybut:string, zamiast:string}[]}
 */
export function zamianyAtrybutu(efekty, { umiejetnosc, atrybut, pule = {} }) {
  return efekty.filter(e => e.rodzaj === "zamiana" && e.cel === umiejetnosc && e.atrybut && e.atrybut !== atrybut)
    .map(e => ({
      etykieta: e.zrodlo, wartosc: n(pule[e.atrybut]) - n(pule[atrybut]), aktywne: e.zawsze !== false, atut: true,
      wyklucza: "zamiana", atrybut: e.atrybut, zamiast: atrybut
    }));
}

/** Reakcje obronne, których atrybut albo premię może zastąpić efekt `zamiana` (Wykalkulowany Unik, Zastawa, Wyślizg). */
export const ZAMIANY_OBRONY = ["unik", "parowanie"];

/**
 * Atrybut Uniku z atutu (`zamiana: unik` z `atrybut`, działa zawsze), np. Wykalkulowany Unik: Intelekt zamiast
 * Zręczności. Liczy go karta (rules/pochodne.mjs); null = zwykły atrybut Uniku.
 * @returns {{atrybut:string, zrodlo:string}|null}
 */
export function atrybutUnikuZAtutow(efekty) {
  const e = efekty.find(x => x.rodzaj === "zamiana" && x.cel === "unik" && x.atrybut && x.zawsze !== false);
  return e ? { atrybut: e.atrybut, zrodlo: e.zrodlo ?? "" } : null;
}

/**
 * Inny atrybut albo osobny test w reakcji obronnej (efekt `zamiana` z celem `unik` albo `parowanie`) jako wiersze
 * okna obrony, do zaznaczenia. Unik: zastępuje atrybut Uniku, Parowanie: całą premię Parowania. Z `atrybut` wiersz
 * ma różnicę puli (Zastawa: Siła zamiast Parowania); z `umiejetnosc` gracz wpisuje sukcesy z osobnego testu tej
 * umiejętności (Wyślizg: sukcesy Akrobatyki zamiast Zręczności). Unik z `atrybut` bez `zawsze: false` liczy karta
 * (atrybutUnikuZAtutow), więc tu go nie ma.
 * @param {object[]} efekty
 * @param {{reakcja:string, pule:Record<string, number>, atrybutUniku?:string, parowanie?:number}} obrona
 *   `atrybutUniku`: atrybut, którym liczy się Unik; `parowanie`: premia Parowania z karty
 */
export function zamianyObrony(efekty, { reakcja, pule = {}, atrybutUniku = "zrecznosc", parowanie = 0 }) {
  if (!ZAMIANY_OBRONY.includes(reakcja)) return [];
  const baza = reakcja === "unik" ? n(pule[atrybutUniku]) : n(parowanie);
  const zamiast = reakcja === "unik" ? atrybutUniku : "parowanie";
  return efekty.filter(e => e.rodzaj === "zamiana" && e.cel === reakcja && (e.atrybut || e.umiejetnosc))
    .filter(e => !(reakcja === "unik" && e.atrybut && e.zawsze !== false))
    .map(e => e.umiejetnosc
      ? { etykieta: e.zrodlo, wartosc: -baza, aktywne: false, atut: true, wyklucza: "zamiana", umiejetnosc: e.umiejetnosc, zamiast,
          liczba: { co: e.umiejetnosc, coIle: 1, ile: 0, baza: { wartosc: 1 }, od: -baza } }
      : { etykieta: e.zrodlo, wartosc: n(pule[e.atrybut]) - baza, aktywne: e.zawsze !== false && n(pule[e.atrybut]) > baza, atut: true,
          wyklucza: "zamiana", atrybut: e.atrybut, zamiast });
}

/**
 * Atrybut zamiast premii Tarczy w Zasłonie (efekt `zamiana: zaslona` z `atrybut`, Charyzmatyczna Obrona) jako wiersz
 * okna obrony: różnica między pulą atrybutu a częścią Zasłony „1 lub bonus z Tarczy” (z tarczą jej premia, bez tarczy
 * podstawa). Tylko gdy postać użyła Zasłony. Zaznaczony sam tylko wtedy, gdy atrybut daje więcej niż zastępowana część
 * („możesz”: zamiana nie może zabrać kości).
 * @param {object[]} efekty
 * @param {{pule:Record<string, number>, tarcza?:number}} zaslona  `tarcza`: zastępowana część Zasłony (pochodne: `zaslona.zastepowana`)
 * @returns {{etykieta:string, wartosc:number, aktywne:boolean, atut:true, wyklucza:string, atrybut:string, zamiast:string}[]}
 */
export function zamianyZaslony(efekty, { pule = {}, tarcza = 0 }) {
  return efekty.filter(e => e.rodzaj === "zamiana" && e.cel === "zaslona" && e.atrybut)
    .map(e => {
      const wartosc = n(pule[e.atrybut]) - n(tarcza);
      return { etykieta: e.zrodlo, wartosc, aktywne: e.zawsze !== false && wartosc > 0, atut: true,
        wyklucza: "zamianaZaslony", atrybut: e.atrybut, zamiast: "tarcza" };
    });
}

/**
 * Wiersze, które się wykluczają (to samo pole `wyklucza`, np. różne zamiany atrybutu albo umiejętności jednego
 * rzutu): zaznaczony zostaje tylko pierwszy, reszta jest odznaczona, bo razem dałyby złą pulę.
 */
export function jedenZGrupy(wiersze) {
  const zajete = new Set();
  return wiersze.map(w => {
    if (!w.wyklucza || w.aktywne === false) return w;
    if (zajete.has(w.wyklucza)) return { ...w, aktywne: false };
    zajete.add(w.wyklucza);
    return w;
  });
}

/**
 * Inna umiejętność zamiast zwykłej (efekt `zamianaUmiejetnosci`, np. Taniec Ostrzy: atak Bronią Lekką Występami).
 * Wiersz okna to różnica puli: nowa umiejętność ze swoim atrybutem minus zwykła, także bojowa w miejsce bojowej
 * (Szkoła Dębu: szabla Bronią Ciężką to Siła + Broń Ciężka). Pole `atrybut` efektu: atrybut podany wprost w opisie
 * atutu („Atrybut+Umiejętność”) zamiast atrybutu umiejętności. Cel „atak” pasuje do każdego ataku bronią.
 * Pola zawężające: `rodzajBroni` (Alchemiczny Strzelec: palna), `nazwaBroni` (fragment nazwy, Szkoła Dębu: Szabla);
 * efekt z nimi działa tylko w oknie ataku. Pole `wOkrzyku` (Prawdziwy Muzyk): zamiana tylko w oknie Okrzyku; zwykły test
 * jej nie pokazuje, a okno Okrzyku dokłada ją osobno (`wOkrzyku: true` w teście zwraca tylko takie zamiany).
 * Wiersz jest zaznaczony, gdy daje więcej kości (`zawsze: false`: nigdy).
 * @param {object[]} efekty
 * @param {{umiejetnosc:string, atrybut:string, bron?:{nazwa?:string, rodzaje?:string[]}|null,
 *   pula:(atrybut:string, umiejetnosc:string)=>number, wOkrzyku?:boolean}} test  `bron` tylko przy ataku; `pula` liczy kości testu
 * @returns {{etykieta:string, wartosc:number, aktywne:boolean, atut:true, umiejetnosc:string, atrybut:string, zamiast:string}[]}
 */
export function zamianyUmiejetnosciZAtutow(efekty, { umiejetnosc, atrybut, bron = null, pula, wOkrzyku = false }) {
  if (!umiejetnosc || !UMIEJETNOSCI[umiejetnosc]) return [];
  const nazwa = String(bron?.nazwa ?? "").toLowerCase();
  return efekty.filter(e => e.rodzaj === "zamianaUmiejetnosci" && UMIEJETNOSCI[e.umiejetnosc] && e.umiejetnosc !== umiejetnosc)
    .filter(e => e.cel === umiejetnosc || (e.cel === "atak" && bron))
    .filter(e => !!e.wOkrzyku === wOkrzyku)
    .filter(e => !e.rodzajBroni || (bron?.rodzaje ?? []).includes(e.rodzajBroni))
    .filter(e => !e.nazwaBroni || (bron && nazwa.includes(String(e.nazwaBroni).toLowerCase())))
    .map(e => {
      const nowyAtrybut = ATRYBUTY[e.atrybut] ? e.atrybut : UMIEJETNOSCI[e.umiejetnosc].atrybut;
      const wartosc = n(pula(nowyAtrybut, e.umiejetnosc)) - n(pula(atrybut, umiejetnosc));
      return { etykieta: e.zrodlo, wartosc, aktywne: e.zawsze !== false && wartosc > 0, atut: true, wyklucza: "zamiana",
        umiejetnosc: e.umiejetnosc, atrybut: nowyAtrybut, zamiast: umiejetnosc };
    });
}

/**
 * Premie do statystyk. `naPoziom` mnoży wartość przez pulę atrybutu (np. 2 Zdrowia za poziom Krzepy).
 * @param {object[]} efekty
 * @param {Record<string, number>} pule   pule atrybutów
 * @returns {Record<string, number>}
 */
export function premieStatystyk(efekty, pule = {}) {
  const w = {};
  for (const e of efekty) {
    // `zawsze: false`: tylko gdy na karcie włączono sytuację atutu (efektyAtutow).
    if (e.rodzaj !== "statystyka" || e.zawsze === false) continue;
    // `zaKazde` z licznikiem pamięci (Zasłona ciałem: +1 Pancerza za każdy Atak w tej turze): liczba z pamięci walki.
    const mnoznik = e.zaKazde ? (LICZNIKI_ZDARZEN[e.zaKazde] ? Math.floor(n(e.ile) / Math.max(1, n(e.coIle) || 1)) : 0)
      : e.naPoziom ? n(pule[e.naPoziom]) : 1;
    w[e.cel] = (w[e.cel] ?? 0) + n(e.wartosc) * mnoznik;
  }
  return w;
}

/**
 * Pancerz zamiast zbroi (efekt `zamiastZbroi`, Postawa Róży): najwyższa taka wartość; zastępuje Pancerz z założonych
 * pancerzy, gdy jest od niego wyższa (nie sumuje się z nim). 0 = brak efektu.
 */
export function pancerzZamiastZbroi(efekty, pule = {}) {
  return efekty.filter(e => e.rodzaj === "zamiastZbroi" && e.cel === "pancerz")
    .reduce((m, e) => Math.max(m, n(e.wartosc) * (e.naPoziom ? n(pule[e.naPoziom]) : 1)), 0);
}

/** Dodatkowe Akcje i Reakcje na turę oraz zmiana limitu Celowania na jednym przeciwniku (limit Rozładowania: rules/emocje.mjs). */
export function premieLimitow(efekty) {
  const w = { akcje: 0, reakcje: 0, celowanie: 0 };
  for (const e of efekty) if (e.rodzaj === "limit" && e.cel in w && e.zawsze !== false) w[e.cel] += n(e.wartosc);
  return w;
}

/** Zmniejszenie otrzymywanych obrażeń wg typu (np. Mocna Głowa: obuchowe 1). */
export function ochronaZAtutow(efekty) {
  const w = {};
  for (const e of efekty) if (e.rodzaj === "ochrona" && e.zawsze !== false) w[e.cel] = (w[e.cel] ?? 0) + n(e.wartosc);
  return w;
}

/**
 * Zmiany typu obrażeń dla danego ataku, jako wiersze okna ataku (wartość 0 kości, `efekt: "typObrazen"`).
 * @param {object[]} efekty
 * @param {{bezBroni:boolean, wrecz:boolean}} atak
 */
export function zmianyObrazen(efekty, { bezBroni = false, wrecz = false } = {}) {
  const pasuje = { bezBroni, wrecz: wrecz || bezBroni, wszystkie: true };
  return efekty.filter(e => e.rodzaj === "obrazenia" && pasuje[e.cel] && e.typ)
    .map(e => ({ etykieta: e.zrodlo, wartosc: 0, aktywne: e.zawsze !== false, efekt: "typObrazen", typ: e.typ, atut: true }));
}

/** Nowe reakcje z atutów: [{nazwa, opis, zrodlo}]. */
export function reakcjeAtutow(efekty) {
  return efekty.filter(e => e.rodzaj === "reakcja").map(e => ({ nazwa: e.nazwa || e.zrodlo, opis: e.opis ?? "", zrodlo: e.zrodlo }));
}

/**
 * Czy efekt z polem `atak` (config.WARUNKI_ATAKU) pasuje do ataku. Pusty `atak` pasuje do każdego.
 * Atak bez broni liczy się też jako wręcz.
 * @param {string} warunek  „”, „bezBroni”, „bezBroniBialej” (pięści albo część ciała z mutacji), „wrecz”, „dystans”,
 *   „okazyjny” (Atak Okazyjny) albo „celowanie” (atak zużywa Celowanie)
 * @param {{bezBroni?:boolean, naturalna?:boolean, wrecz?:boolean, okazyjny?:boolean, celowanie?:number}} atak
 *   naturalna: broń to część ciała z mutacji (Kły, Szczypce, Niedźwiedzia Łapa); celowanie: poziomy Celowania zużyte w ataku
 */
export function pasujeDoAtaku(warunek, { bezBroni = false, naturalna = false, wrecz = false, okazyjny = false, celowanie = 0 } = {}) {
  if (!warunek) return true;
  if (warunek === "okazyjny") return okazyjny;
  if (warunek === "celowanie") return celowanie > 0;
  if (warunek === "bezBroni") return bezBroni;
  if (warunek === "bezBroniBialej") return bezBroni || naturalna;
  if (warunek === "wrecz") return wrecz || bezBroni;
  if (warunek === "dystans") return !wrecz && !bezBroni;
  return false;
}

/**
 * Czy efekt z `nazwaBroni` (fragment nazwy, bez wielkości liter) pasuje do broni ataku (`atak.nazwa`); bez pola zawsze.
 * Działanie broni i stan po trafieniu tylko przy tej broni (Dotknięty Mgłą: Rogi).
 */
export const pasujeNazwaBroni = (e, atak) => !e.nazwaBroni
  || String(atak?.nazwa ?? "").toLowerCase().includes(String(e.nazwaBroni).toLowerCase());

/**
 * Stany po trafieniu z atutów (efekt `stan`) jako wiersze okna ataku (0 kości) z polem `stanAtutu`; karta ataku liczy
 * je po trafieniu (rules/obrazenia.mjs → stanyZAtutow). Wiersz jest tylko przy pasującym ataku (`atak`) i broni
 * (`rodzajBroni`), żeby nie zaśmiecać innych okien. `zawsze: false` = do zaznaczenia.
 * @param {object[]} efekty
 * @param {{bezBroni?:boolean, wrecz?:boolean, okazyjny?:boolean, rodzaje?:string[]}} [atak]  rodzaj ataku i rodzaje broni
 */
export function wierszeStanowZAtutow(efekty, atak = {}) {
  const wiersze = efekty.filter(e => e.rodzaj === "stan" && e.cel)
    .filter(e => pasujeDoAtaku(e.atak, atak) && (!e.rodzajBroni || (atak.rodzaje ?? []).includes(e.rodzajBroni)) && pasujeNazwaBroni(e, atak))
    .map(e => ({
      etykieta: e.zrodlo, wartosc: 0, aktywne: e.zawsze !== false, atut: true,
      stanAtutu: { id: e.cel, poziom: Math.max(1, n(e.wartosc)), prog: n(e.prog), typ: e.typ ?? "", coIlePrzebic: n(e.coIlePrzebic),
        ...(e.cel === "unieruchomienie" && e.silaUnieruchomienia ? { silaUnieruchomienia: e.silaUnieruchomienia } : {}) }
    }));
  // Ten sam stan z tego samego źródła to jedna pozycja z sumą poziomów: stała część i część rosnąca z Wzmocnień
  // efektu nakładanego (Płomienny Zamach: Podpalenie 1 i 1 więcej za każde Wzmocnienie), także kilka nałożeń.
  const wynik = [];
  for (const w of wiersze) {
    const jest = wynik.find(x => x.etykieta === w.etykieta && x.stanAtutu.id === w.stanAtutu.id && x.aktywne === w.aktywne
      && x.stanAtutu.prog === w.stanAtutu.prog && x.stanAtutu.typ === w.stanAtutu.typ);
    if (jest) jest.stanAtutu = { ...jest.stanAtutu, poziom: jest.stanAtutu.poziom + w.stanAtutu.poziom };
    else wynik.push(w);
  }
  return wynik;
}

/**
 * Celowanie z atutów (efekt `celowanie`) jako wiersze okna ataku, tylko gdy pasują: `oznaczenie` (kości) przy ataku
 * na Oznaczony cel, `obrazenia` i `penetracja` (wartość × poziomy Celowania) przy ataku, który zużywa Celowanie,
 * `odpornosc` (Odporność celu niższa o wartość × poziomy; dopisana do pozycji `penetracja` tego samego źródła),
 * `wyrwanie` (Wyrwanie): osobne obrażenia Fizyczne, wartość × poziomy Celowania, które Pancerz zmniejsza osobno.
 * `jedenZnacznik` (Wybrana Ofiara): pozycja bez kości; zaznaczona sprawia, że atak zużywa tylko ostatni znacznik
 * (walka/atak.mjs → poAtaku). Pole `atak` efektu: tylko przy takim ataku (Okazja do Strzału: okazyjny).
 * @param {object[]} efekty
 * @param {{celowanie?: number, oznaczony?: boolean}} [atak]  poziomy Celowania zużyte w ataku i czy cel jest Oznaczony,
 *   a także rodzaj ataku dla pasujeDoAtaku (bezBroni, wrecz, okazyjny…)
 */
export function wierszeCelowaniaZAtutow(efekty, atak = {}) {
  const { celowanie = 0, oznaczony = false } = atak;
  const w = [];
  for (const e of efekty) {
    if (e.rodzaj !== "celowanie" || !pasujeDoAtaku(e.atak, atak)) continue;
    // `zCelowania`: pozycja zależna od Celowania na pierwszym celu (rules/celowanie.mjs → kosciCelowaniaPuli, wierszeDlaCelu).
    const wiersz = { etykieta: e.zrodlo, wartosc: 0, aktywne: e.zawsze !== false, atut: true, zCelowania: true };
    if (e.cel === "oznaczenie" && oznaczony) w.push({ ...wiersz, wartosc: n(e.wartosc) });
    else if (e.cel === "obrazenia" && celowanie > 0) w.push({ ...wiersz, premiaObrazen: n(e.wartosc) * celowanie });
    else if (e.cel === "penetracja" && celowanie > 0) w.push({ ...wiersz, premiaPenetracji: n(e.wartosc) * celowanie });
    else if (e.cel === "odpornosc" && celowanie > 0) {
      // Mordercza Celność: Pancerz i Odporność z jednego źródła to jedna pozycja okna.
      const ile = n(e.wartosc) * celowanie;
      const para = w.find(x => x.etykieta === e.zrodlo && x.premiaPenetracji && !x.minusOdpornosci && x.aktywne === wiersz.aktywne);
      if (para) para.minusOdpornosci = ile;
      else w.push({ ...wiersz, minusOdpornosci: ile });
    }
    else if (e.cel === "wyrwanie" && celowanie > 0) w.push({ ...wiersz, wyrwanie: n(e.wartosc) * celowanie });
    else if (e.cel === "jedenZnacznik" && celowanie > 1) w.push({ ...wiersz, jedenZnacznik: true });
  }
  return w;
}

/**
 * Celna Obrona (efekt `celowanie: obrona`): kości Obrony za każdy poziom Celowania, które obrońca ma na atakującym.
 * Wiersze okna obrony; bez Celowania na atakującym nie ma wiersza.
 */
export function wierszeObronyZCelowania(efekty, poziom = 0) {
  if (!(poziom > 0)) return [];
  return efekty.filter(e => e.rodzaj === "celowanie" && e.cel === "obrona")
    .map(e => ({ etykieta: e.zrodlo, wartosc: n(e.wartosc) * poziom, aktywne: e.zawsze !== false, atut: true }));
}

/** Polowanie, Widzę was (efekt `celowanie: wieleOznaczen`): czy nowe Oznaczenie zostawia poprzednie. */
export const wieleOznaczen = efekty => efekty.some(e => e.rodzaj === "celowanie" && e.cel === "wieleOznaczen");

/** Na ilu przeciwnikach jedna akcja Celowania kładzie znacznik: 1, z efektem `celowanie: drugiCel` 2 (Podzielność Uwagi). */
export const celeAkcjiCelowania = efekty => efekty.some(e => e.rodzaj === "celowanie" && e.cel === "drugiCel") ? 2 : 1;

/** Wieczna Precyzja (efekt `celowanie: precyzja`): czy Celowanie działa jak Precyzja (przy broni z Precyzją). */
export const celowanieJakPrecyzja = efekty => efekty.some(e => e.rodzaj === "celowanie" && e.cel === "precyzja");

/**
 * Obniżenie Hartu przeciwnika (efekt `hartPrzeciwnika`) jako wiersze okna testu (0 kości, pole `hartPrzeciwnika`):
 * tylko przy teście tą umiejętnością (cel) albo każdym (cel „test”). Zaznaczone trafiają na kartę testu spornego
 * i odejmują kości przeciwnikowi, który odpowiada Hartem.
 * @param {object[]} efekty
 * @param {string|null} umiejetnosc  umiejętność testującego (null: sam atrybut albo statystyka)
 */
export function wierszeHartuZAtutow(efekty, umiejetnosc = null) {
  return efekty.filter(e => e.rodzaj === "hartPrzeciwnika" && (e.cel === "test" || (umiejetnosc && e.cel === umiejetnosc)))
    .map(e => ({ etykieta: e.zrodlo, wartosc: 0, aktywne: e.zawsze !== false, atut: true, hartPrzeciwnika: n(e.wartosc) }));
}

/** Kara do Hartu z zaznaczonych wierszy okna testu: [{nazwa, wartosc}] do zapisania na karcie testu spornego. */
export const karaHartu = wiersze => wiersze.filter(w => w.aktywne && w.hartPrzeciwnika)
  .map(w => ({ nazwa: w.nazwa ?? w.etykieta, wartosc: w.hartPrzeciwnika }));

/**
 * Działanie broni z atutów (efekt `bron`) jako wiersze okna ataku (0 kości): dodatkowe przebicie Pancerza, poziomy
 * Krwawienia/Oszołomienia z broni, obrażenia za przebicie ponad Pancerz, dodatkowe obrażenia (`premiaObrazen`).
 * `zawsze: false` = do zaznaczenia w oknie. Efekt z polem `atak` pojawia się tylko przy pasującym ataku.
 * @param {object[]} efekty
 * @param {{bezBroni?:boolean, wrecz?:boolean}} [atak]  rodzaj ataku; bez niego pomija tylko efekty z warunkiem
 */
export function wierszeBroniZAtutow(efekty, atak = null, pule = {}) {
  return zlaczObrazenia(efekty.filter(e => e.rodzaj === "bron" && n(e.wartosc))
    .filter(e => !e.atak || (atak && pasujeDoAtaku(e.atak, atak)))
    // `rodzajBroni`: tylko przy ataku bronią tego rodzaju (Akademia Techniczna w Krygu: palna).
    .filter(e => !e.rodzajBroni || (atak?.rodzaje ?? []).includes(e.rodzajBroni))
    .filter(e => pasujeNazwaBroni(e, atak))
    // Próg Zacięcia tylko przy broni, która może się zaciąć (atak.zaciecie: jej próg, 0 = nie zacina się).
    .filter(e => e.cel !== "zaciecie" || n(atak?.zaciecie) > 0)
    .map(e => {
      // `naPoziom`: wartość razy pula atrybutu (Tatuaż Mazari: Czapla, przebicie równe Intelektowi).
      const ile = n(e.wartosc) * (e.naPoziom ? n(pule[e.naPoziom]) : 1);
      const w = { etykieta: e.zrodlo, wartosc: 0, aktywne: e.zawsze !== false, atut: true };
      if (e.cel === "penetracja") w.premiaPenetracji = ile;
      // Czyste Cięcia: przebicie za Przebicia, liczone na karcie ataku po obronie (rules/obrazenia.mjs → penetracjaZPrzebic).
      else if (e.cel === "penetracjaPrzebic") w.penetracjaPrzebic = { wartosc: ile, coIle: Math.max(1, n(e.coIlePrzebic) || 1) };
      else if (e.cel === "nadwyzka") w.nadwyzka = ile;
      else if (e.cel === "obrazenia") w.premiaObrazen = ile;
      else if (e.cel === "zaciecie") w.ulgaZaciecia = ile;
      // Litania Niepowstrzymanego Gniewu: atak pomija Pancerz i Odporność celu (czat/karty.mjs → wynikCelu).
      else if (e.cel === "nieuniknione") w.bezOchrony = true;
      else w.poziomStanu = { [e.cel]: ile };
      return wierszZaLiczbe(w, e);
    })
    .filter(w => w.liczba || w.premiaPenetracji || w.penetracjaPrzebic || w.nadwyzka || w.premiaObrazen || w.ulgaZaciecia || w.bezOchrony
      || Object.values(w.poziomStanu ?? {}).some(Boolean)));
}

/**
 * Dodatkowe obrażenia z tego samego źródła to jedna pozycja z sumą: stała część i część rosnąca z Wzmocnień efektu
 * nakładanego (Grzmot, Święty Młot). Pozycje do zaznaczenia i z polem liczby zostają osobno, bo gracz wybiera każdą z nich.
 */
function zlaczObrazenia(wiersze) {
  const same = w => w.premiaObrazen && !w.liczba && w.aktywne;
  const wynik = [];
  for (const w of wiersze) {
    const i = same(w) ? wynik.findIndex(x => same(x) && x.etykieta === w.etykieta) : -1;
    if (i >= 0) wynik[i] = { ...wynik[i], premiaObrazen: wynik[i].premiaObrazen + w.premiaObrazen };
    else wynik.push(w);
  }
  return wynik.filter(w => !same(w) || w.premiaObrazen);
}

/** Suma pola liczbowego z zaznaczonych wierszy okna. */
const zZaznaczonych = (wiersze, pole) => wiersze.filter(w => w.aktywne !== false).reduce((a, w) => a + n(w[pole]), 0);

/**
 * Próg Zacięcia broni palnej po atutach z zaznaczonych wierszy okna ataku (`bron: zaciecie`, Rusznikarz: o 1 niższy).
 * 0 = broń się nie zacina.
 */
export const progZacieciaPoAtutach = (prog, wiersze = []) => n(prog) > 0 ? Math.max(0, n(prog) - zZaznaczonych(wiersze, "ulgaZaciecia")) : 0;

/**
 * Wiersze okna z atutów, które ułatwiają test (rodzaj `trudnosc`): `ulgaTrudnosci` przy celu `test` albo umiejętności,
 * `ulgaOkrzyku` przy celu `okrzyk` (mniej sukcesów na wzmocnienie). Pula kości się nie zmienia.
 * @param {object[]} efekty
 * @param {string[]} cele  np. ["test", "medycyna"] albo ["okrzyk"]
 */
export function wierszeTrudnosciZAtutow(efekty, cele) {
  return efekty.filter(e => e.rodzaj === "trudnosc" && n(e.wartosc) && cele.includes(e.cel))
    .map(e => ({ etykieta: e.zrodlo, wartosc: 0, aktywne: e.zawsze !== false, atut: true,
      [e.cel === "okrzyk" ? "ulgaOkrzyku" : "ulgaTrudnosci"]: n(e.wartosc),
      // Ulga do testu umiejętności (Cyrulik, Dorożkarz) może zbić Trudność do 0 (trudnoscPoAtutach).
      ...(UMIEJETNOSCI[e.cel] ? { doZera: true } : {}) }));
}

/**
 * Trudność testu po zaznaczonych atutach. Obniżenie (dodatnia ulga) schodzi najwyżej do 1, a ulga do testu umiejętności
 * (`doZera`: Cyrulik, Dorożkarz, „o 1 łatwiejsze”) do 0: wtedy test nie jest potrzebny (odpowiedzi graczy, gracze 27,
 * docs/ODPOWIEDZI-GRACZY.md). Test bez Trudności zostaje bez niej; wzrost (ujemna ulga, Nieokiełznana Emocja) działa
 * zawsze, także od Trudności 0.
 */
export function trudnoscPoAtutach(trudnosc, wiersze = []) {
  const zaznaczone = wiersze.filter(w => w.aktywne !== false).map(w => n(w.ulgaTrudnosci));
  const ulga = zaznaczone.filter(x => x > 0).reduce((a, x) => a + x, 0);
  const wzrost = -zaznaczone.filter(x => x < 0).reduce((a, x) => a + x, 0);
  const t = n(trudnosc);
  const dno = wiersze.some(w => w.aktywne !== false && n(w.ulgaTrudnosci) > 0 && w.doZera) ? 0 : 1;
  return (t > 0 ? Math.max(dno, t - ulga) : t) + wzrost;
}

/**
 * Czy test przestał być potrzebny: miał Trudność, a zaznaczone atuty obniżyły ją do 0 (okno testu o tym pisze).
 */
export const testNiepotrzebny = (trudnosc, wiersze = []) => n(trudnosc) > 0 && trudnoscPoAtutach(trudnosc, wiersze) <= 0;

/** Klucz napisu wiersza Trudności z atutu: „Trudność −N” albo przy ujemnej uldze „Trudność +N” (z {ile} = Math.abs). */
export const napisTrudnosci = ulga => n(ulga) < 0 ? "EL.Test.wzrostTrudnosci" : "EL.Test.ulgaTrudnosci";

/** Sukcesy na jedno wzmocnienie okrzyku po zaznaczonych atutach: mniej o ich sumę, najmniej 1 (0 = okrzyk bez wzmocnień). */
export const wymaganePoAtutach = (wymagane, wiersze = []) => n(wymagane) > 0 ? Math.max(1, n(wymagane) - zZaznaczonych(wiersze, "ulgaOkrzyku")) : 0;

/**
 * Premia broni Szermierczej z atutu: atrybut zamiast zwykłej premii (`zamiana: szermiercza`, Łabędzie Skrzydła).
 * @returns {{wartosc:number, atrybut:string, zrodlo:string}|null}  null = zwykła premia
 */
export function premiaSzermierczej(efekty, pule = {}) {
  const e = efekty.find(x => x.rodzaj === "zamiana" && x.cel === "szermiercza" && x.atrybut);
  return e ? { wartosc: n(pule[e.atrybut]), atrybut: e.atrybut, zrodlo: e.zrodlo ?? "" } : null;
}

/**
 * Premia do obrażeń z przygotowanego Potężnego Ataku. Zwykle połowa Siły zapisana przy reakcji; atut
 * `poteznyAtak: pelnaSila` (z `rodzajBroni`: tylko taką bronią) daje całą Siłę (Specjalizacja w Broni: Dwuręczna).
 * @param {object[]} efekty
 * @param {{zapisana:number, sila:number, rodzaje?:string[]}} atak  premia zapisana przy reakcji, pula Siły, rodzaje broni
 * @returns {{premia:number, zrodlo:string}}  `zrodlo`: atut, który podniósł premię („” = zwykła)
 */
export function premiaPoteznegoAtaku(efekty, { zapisana = 0, sila = 0, rodzaje = [] }) {
  if (!n(zapisana)) return { premia: 0, zrodlo: "" };
  const e = efekty.find(x => x.rodzaj === "poteznyAtak" && x.cel === "pelnaSila" && (!x.rodzajBroni || rodzaje.includes(x.rodzajBroni)));
  return e && n(sila) > n(zapisana) ? { premia: n(sila), zrodlo: e.zrodlo ?? "" } : { premia: n(zapisana), zrodlo: "" };
}

/** Ile celów obejmuje Zamach: 2 i o tyle więcej, ile dają atuty (`zamach: dodatkowyCel`, Długie Cięcie). */
export const celeZamachu = efekty => 2 + efekty.filter(e => e.rodzaj === "zamach" && e.cel === "dodatkowyCel").reduce((a, e) => a + n(e.wartosc), 0);

/** Obrażenia więcej dla drugiego celu Zamachu (`zamach: drugiCel`, Rosnąca Siła). */
export const premiaDrugiegoCelu = efekty => efekty.filter(e => e.rodzaj === "zamach" && e.cel === "drugiCel").reduce((a, e) => a + n(e.wartosc), 0);

/**
 * Najwięcej celów jednego ataku: zwykle 1; atak z akcji Młyna 2, Zamaszystego Ataku 3, Macek bez limitu; po reakcji
 * Zamach `celeZamachu`.
 * Więcej zaznaczonych celów system nie blokuje, tylko ostrzega w oknie ataku.
 * @param {{zamach?: boolean, efekty?: object[], skrypt?: string}} o
 */
export function limitCelowAtaku({ zamach = false, efekty = [], skrypt = "" } = {}) {
  const zSkryptu = CELE_SKRYPTOW[skrypt] ?? 1;
  return Math.max(zSkryptu, zamach ? celeZamachu(efekty) : 1);
}
/**
 * Czy atak z akcji atutu o tym skrypcie to osobny test Ataku na każdy cel (jedno okno i jedna Akcja, osobny rzut i karta
 * na każdy cel): Nacięcie, „Wykonaj test Ataku na każdego z przeciwników” (odpowiedzi graczy, gracze 3,
 * docs/ODPOWIEDZI-GRACZY.md). Inne ataki na kilka celów to jeden test porównywany z Obroną każdego celu.
 */
export const osobnyTestNaCel = skrypt => skrypt === "naciecie";
/** Ile celów obejmuje atak z akcji atutu o tym skrypcie. */
const CELE_SKRYPTOW = { mlyn: 2, zamaszystyAtak: 3, zamaszystyAtakBestii: 3, chlust: 3, macki: Infinity,
  mlyniec: Infinity, szpica: Infinity, przeszywajacePchniecie: Infinity, naciecie: Infinity,
  taniecMotyla: Infinity, atakObszarowyZAkcji: Infinity };

/**
 * Mutacje z atutów (`mutacja: poziom`, Dotknięty Mgłą): suma poziomów, utrata Zdrowia (2 za poziom, chyba że
 * `mutacja: bezKarZdrowia`, Odmieniony) i Splendoru (1 za każde pełne 2 poziomy).
 * @returns {{poziomy: number, zdrowie: number, splendor: number}}
 */
export function mutacjeZAtutow(efekty = []) {
  const poziomy = efekty.filter(e => e.rodzaj === "mutacja" && e.cel === "poziom").reduce((a, e) => a + n(e.wartosc), 0);
  const bezKar = efekty.some(e => e.rodzaj === "mutacja" && e.cel === "bezKarZdrowia");
  return { poziomy, zdrowie: bezKar ? 0 : 2 * poziomy, splendor: Math.floor(Math.max(0, poziomy) / 2) };
}

/** Poziomy atrybutów z atutów (`poziomAtrybutu: sila` z `wartosc`, Olbrzym). */
export function premieAtrybutow(efekty = []) {
  const w = {};
  for (const e of efekty) if (e.rodzaj === "poziomAtrybutu" && e.zawsze !== false) w[e.cel] = (w[e.cel] ?? 0) + n(e.wartosc);
  return w;
}

/**
 * Atrybuty ustawione na liczbę przez efekt (`atrybutRowny`, Kształt Bestii: atrybuty fizyczne bestii). Przy kilku
 * takich efektach na ten sam atrybut liczy się najwyższa liczba.
 */
export function atrybutyRowne(efekty = []) {
  const w = {};
  for (const e of efekty) if (e.rodzaj === "atrybutRowny" && e.zawsze !== false) w[e.cel] = Math.max(w[e.cel] ?? -Infinity, n(e.wartosc));
  return w;
}

/** Czy premia z Potężnego Ataku zostaje po ataku do końca tury (`poteznyAtak: naTure`, Niegasnąca Potęga). */
export const poteznyAtakNaTure = efekty => efekty.some(e => e.rodzaj === "poteznyAtak" && e.cel === "naTure");
