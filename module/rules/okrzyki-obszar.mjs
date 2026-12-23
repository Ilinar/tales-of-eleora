/**
 * Okrzyki na obszar (Chorąży: Sztandar, Minstrel: Pieśń): liczby i pamięć bez globali Foundry, żeby dało się je testować
 * w Node. Klej z mapą i oknami jest w walka/obszary-okrzyki.mjs.
 *
 * Pamięć Okrzyków rzuconych na Sztandar (Obdarowanie) leży w pamięci walki aktora (rules/pamiec.mjs), w polu `sztandar`:
 * lista `{wiadomosc, nazwa, runda, tura}`. Poza walką pamięci nie ma, więc i tej listy.
 */

const n = v => Number(v) || 0;

/** Pieśń (Minstrel 2): test Występów o trudności 3, obszar 1 m i 1 m więcej za każde 3 sukcesy. */
export const PIESN = { umiejetnosc: "wystepy", trudnosc: 3, metry: 1, coIle: 3 };

/** Promień Pieśni w metrach po teście z tyloma sukcesami. */
export const metryPiesni = (sukcesy, p = PIESN) => n(p.metry) + Math.floor(Math.max(0, n(sukcesy)) / Math.max(1, n(p.coIle)));

/** Siła Symbolu (Chorąży 5): 1 kość premii do Ataku albo do Obrony. */
export const SILA_SYMBOLU = { wartosc: 1, cele: ["atak", "obrona"] };

/** Czas efektu Okrzyku bez własnego efektu nakładanego (Do Sztandaru): jedna runda, jak Okrzyk. */
const CZAS_OKRZYKU = { tury: 1, koniec: "nastepnaTuraUzywajacego" };

/**
 * Poziom typu, z którego jest zdolność ze skryptem (Sztandar: rozmiar obszaru według Wielkiego Sztandaru i Potęgi Wpływu):
 * najwyższy poziom zdolności postaci z tego samego typu. 0, gdy postać nie ma takiej zdolności.
 * @param {{type: string, system: {skrypt?: string, zrodlo?: string, poziom?: number}}[]} items  przedmioty aktora
 * @param {string} skrypt  klucz config.SKRYPTY_ATUTOW
 */
export function poziomTypuZeSkryptu(items = [], skrypt = "") {
  const zdolnosci = items.filter(i => i?.type === "zdolnosc");
  const z = zdolnosci.find(i => i.system?.skrypt === skrypt);
  if (!z) return 0;
  if (!z.system.zrodlo) return n(z.system.poziom);
  return Math.max(n(z.system.poziom), ...zdolnosci.filter(i => i.system?.zrodlo === z.system.zrodlo).map(i => n(i.system.poziom)));
}

/**
 * Dane przycisków „Nałóż: Siła Symbolu” (jeden do Ataku, jeden do Obrony) z czasem Okrzyku.
 * @param {object|null} okrzyk  dane „Nałóż” Okrzyku (efekty-czasowe.mjs → daneNakladania) albo null
 * @param {{nazwa: string, img?: string, klucz: string, aktor: string, zrodlo: string, etykiety: Record<string, string>}} o
 *   `etykiety`: nazwa celu słowami („Atak”, „Obrona”)
 */
export function nakladanieSilySymbolu(okrzyk, { nazwa, img = "", klucz, aktor, zrodlo, etykiety = {} }) {
  const tury = okrzyk ? okrzyk.tury : CZAS_OKRZYKU.tury;
  const koniec = okrzyk ? okrzyk.koniec : CZAS_OKRZYKU.koniec;
  const liczy = okrzyk ? okrzyk.liczy ?? aktor : aktor;
  return SILA_SYMBOLU.cele.map(cel => ({
    nazwa: `${nazwa}: ${etykiety[cel] ?? cel}`, img, klucz: `${klucz}#${cel}`, aktor, zrodlo, tury, koniec, liczy, coIle: 1,
    efekty: [{ rodzaj: "pula", cel, wartosc: SILA_SYMBOLU.wartosc, zawsze: true }], stany: [], obrazenia: [], cele: []
  }));
}

/** Cele „Nałóż” z żetonów (`{aktor: uuid, nazwa}`): bez powtórzeń tej samej postaci i bez postaci z `bez`. */
export function celeZZetonow(zetony = [], { bez = [] } = {}) {
  const wynik = [];
  for (const z of zetony) {
    if (!z?.aktor || bez.includes(z.aktor) || wynik.some(c => c.aktor === z.aktor)) continue;
    wynik.push({ aktor: z.aktor, nazwa: z.nazwa ?? "" });
  }
  return wynik;
}

/** Czy chwila a (runda, tura) jest nie wcześniejsza niż b. */
const nieWczesniej = (a, b) => n(a.runda) > n(b.runda) || (n(a.runda) === n(b.runda) && n(a.tura) >= n(b.tura));

/**
 * Początek ostatniej własnej tury postaci: w tej rundzie, gdy jej miejsce w kolejce już było, inaczej w poprzedniej.
 * @param {{runda: number, tura: number}} teraz  bieżąca runda i numer tury w walce
 * @param {number} wlasna  numer tury postaci w kolejce (-1: postaci nie ma w walce, wtedy liczy się bieżąca tura)
 */
export function poczatekWlasnejTury({ runda, tura }, wlasna) {
  const w = wlasna === null || wlasna === undefined || wlasna === "" ? NaN : Number(wlasna);
  if (!Number.isInteger(w) || w < 0) return { runda: n(runda), tura: n(tura) };
  return w <= n(tura) ? { runda: n(runda), tura: w } : { runda: n(runda) - 1, tura: w };
}

/** Najwięcej zapamiętanych Okrzyków na Sztandar (starsze i tak przestają się liczyć). */
const LIMIT_WPISOW = 20;

/**
 * Pamięć po Okrzyku rzuconym na Sztandar.
 * @param {object|null} pamiec  pamięć walki (null poza walką: bez zmian)
 * @param {{wiadomosc: string, nazwa: string}} wpis  karta Okrzyku w czacie
 * @param {{runda: number, tura: number}} kiedy
 */
export function dopiszOkrzykSztandaru(pamiec, wpis, { runda, tura }) {
  if (!pamiec || !wpis?.wiadomosc) return pamiec;
  const lista = [...(pamiec.sztandar ?? []), { wiadomosc: wpis.wiadomosc, nazwa: wpis.nazwa ?? "", runda: n(runda), tura: n(tura) }];
  return { ...pamiec, sztandar: lista.slice(-LIMIT_WPISOW) };
}

/**
 * Okrzyki na Sztandar rzucone od danej chwili (Obdarowanie: od początku ostatniej własnej tury Chorążego), od najstarszego.
 * @param {object|null} pamiec
 * @param {{runda: number, tura: number}} od
 */
export function okrzykiSztandaru(pamiec, od) {
  return (pamiec?.sztandar ?? []).filter(w => nieWczesniej(w, od));
}
