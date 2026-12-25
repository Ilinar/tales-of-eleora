/**
 * Dzika Magia (docs/MAGIA-PROJEKT.md, część 2 „Dzika Magia i Emanacje”): Skupienie Mocy w emocjach, pasujące
 * Emanacje, Wyładowanie, Wzmocnienia i Przesycenia, Wybuch Mocy po Zerwaniu i Rozładowanie. Czyste funkcje bez
 * globali Foundry (testy w Node).
 *
 * Moc postać skupia w czterech emocjach podstawowych (`system.magia.emocje`: gniew, smutek, strach, radosc).
 * Emanacja emocji podstawowej pasuje, gdy Moc tej emocji równa się poziomowi, do którego Emanację przypisano.
 * Emanacja emocji złożonej (config.EMOCJE, pole `z`) pasuje, gdy suma Mocy obu jej emocji równa się przypisanemu
 * poziomowi, a każda z nich ma co najmniej tyle, ile podaje `wymaganaMoc` (pytanie 13 do autora).
 */
import { MAGIA, EMOCJE, EMOCJE_PODSTAWOWE, ZDOLNOSCI_EMOCJI } from "../config.mjs";

const n = v => Math.max(0, Math.trunc(Number(v) || 0));

/** Emocje podstawowe, z których bierze Moc Emanacja tej emocji: złożona dwie, podstawowa jedną. */
export const skladniki = emocja => EMOCJE[emocja]?.z ?? (EMOCJE_PODSTAWOWE.includes(emocja) ? [emocja] : []);

/** Czy emocja jest złożona (Wstręt, Zwątpienie, Oddanie, Entuzjazm). */
export const czyZlozona = emocja => !!EMOCJE[emocja]?.z;

/** Moc wszystkich emocji podstawowych jako liczby (brakujące = 0). */
export const mocEmocji = (emocje = {}) => Object.fromEntries(EMOCJE_PODSTAWOWE.map(k => [k, n(emocje[k])]));

/** Czy jakakolwiek emocja ma Moc: dopóki tak, zaklęcie Dzikiej Magii trwa. */
export const czySkupiona = (emocje = {}) => EMOCJE_PODSTAWOWE.some(k => n(emocje[k]) > 0);

/**
 * Skupienie: test Magii bez Trudności, „za każdy sukces w tym teście skupiasz 1 punkt Mocy”. Brak sukcesów nic nie
 * skupia i nie wywołuje Wybuchu (pytanie 12 do autora).
 * @param {object} emocje  Moc emocji przed testem
 * @param {string} emocja  emocja podstawowa
 * @param {number} sukcesy
 * @returns {{emocje: object, dodane: number, razem: number}}
 */
export function skupienie(emocje, emocja, sukcesy) {
  const wynik = mocEmocji(emocje);
  const dodane = n(sukcesy);
  if (!EMOCJE_PODSTAWOWE.includes(emocja)) return { emocje: wynik, dodane: 0, razem: 0 };
  wynik[emocja] += dodane;
  return { emocje: wynik, dodane, razem: wynik[emocja] };
}

/**
 * Inne emocje ze skupioną Mocą. Bez Mieszanki Emocji (Czarownik 2) postać skupia jedną emocję naraz, więc okno
 * Skupienia ostrzega, gdy ta lista nie jest pusta.
 */
export const inneSkupione = (emocje = {}, emocja = "") => EMOCJE_PODSTAWOWE.filter(k => k !== emocja && n(emocje[k]) > 0);

/** Pary emocji przeciwnych z atutu Wykluczenie (Gniew i Strach, Smutek i Radość; w obie strony). */
export const PRZECIWNE_EMOCJE = { gniew: "strach", strach: "gniew", smutek: "radosc", radosc: "smutek" };

/** Emocja przeciwna do skupianej, jeśli ma już Moc (Wykluczenie: nie wolno ich kumulować naraz), albo "". */
export const przeciwnaSkupiona = (emocje = {}, emocja = "") => {
  const p = PRZECIWNE_EMOCJE[emocja];
  return p && n(emocje?.[p]) > 0 ? p : "";
};

/**
 * Najniższy poziom, do którego da się przypisać Emanację: jej poziom, a przy złożonej co najmniej suma wymaganej Mocy
 * obu emocji. Na stronie część Emanacji złożonych ma poziom niższy niż suma wymagań (Igły Zgorszenia: poziom 2,
 * wymagania 5; pytanie 69 do autora); bez tego różnica liczyłaby się jako darmowe Wzmocnienia.
 */
export function poziomBazowy({ poziom = 1, wymaganaMoc = {} } = {}) {
  const suma = Object.values(wymaganaMoc ?? {}).reduce((s, v) => s + n(v), 0);
  return Math.max(n(poziom), suma);
}

/**
 * Poziom, do którego przypisano Emanację: przypisany (nie niższy niż poziom bazowy) albo bazowy (0 = nie wybrano).
 * Wzmocnienia to różnica tych poziomów.
 */
export function poziomPrzypisany(emanacja = {}) {
  const baza = poziomBazowy(emanacja);
  return Math.max(baza, n(emanacja.przypisanyPoziom) || baza);
}

/**
 * Poziomy, do których gracz może przypisać Emanację: od jej poziomu do Intuicji („tylko do poziomu równemu jej
 * Intuicji”), najwyżej do 6, bo tyle jest poziomów Mocy. Gdy Intuicja jest niższa niż poziom, tylko jej własny.
 */
export function poziomyPrzypisania(poziom = 1, intuicja = 0, max = 6) {
  const od = Math.max(1, n(poziom));
  const lista = [];
  for (let p = od; p <= Math.max(od, Math.min(n(intuicja), max)); p++) lista.push(p);
  return lista;
}

/** Moc, którą Emanacja wyładowuje: Moc jej emocji, a przy złożonej suma obu emocji. */
export function mocEmanacji(emocje = {}, { emocja = "" } = {}) {
  const m = mocEmocji(emocje);
  return skladniki(emocja).reduce((s, k) => s + m[k], 0);
}

/** Czy Emanacja złożona ma tyle Mocy każdej emocji, ile podaje `wymaganaMoc` (podstawowa zawsze tak). */
export function spelniaWymagania(emocje = {}, { emocja = "", wymaganaMoc = {} } = {}) {
  const m = mocEmocji(emocje);
  return skladniki(emocja).every(k => m[k] >= n(wymaganaMoc?.[k]));
}

/**
 * Czy Emanacja pasuje do skupionej Mocy: Moc (przy złożonej suma obu emocji) równa przypisanemu poziomowi, każda
 * emocja złożonej co najmniej tyle, ile w `wymaganaMoc`, i Moc większa od zera.
 * @param {object} emocje
 * @param {{emocja: string, poziom: number, przypisanyPoziom?: number, wymaganaMoc?: object}} emanacja
 */
export function pasujeEmanacja(emocje, emanacja = {}) {
  const moc = mocEmanacji(emocje, emanacja);
  if (moc <= 0 || !skladniki(emanacja.emocja).length) return false;
  return moc === poziomPrzypisany(emanacja) && spelniaWymagania(emocje, emanacja);
}

/** Emanacje, które pasują do skupionej Mocy (do wyboru w oknie Wyładowania). */
export const pasujaceEmanacje = (emocje, emanacje = []) => emanacje.filter(e => pasujeEmanacja(emocje, e));

/** Trudność Wyładowania: „jest równa Poziomowi skupionej Mocy”, czyli Mocy, którą Emanacja wyładowuje. */
export const trudnoscWyladowania = (emocje, emanacja) => mocEmanacji(emocje, emanacja);

/**
 * Wynik Wyładowania. Udane, gdy jest Emanacja i sukcesów co najmniej tyle, co Trudność; każde przebicie to
 * Przesycenie. Porażka albo brak pasującej Emanacji: Wybuch Mocy.
 * @param {{sukcesy: number, trudnosc: number, emanacja?: object|null}} o
 * @returns {{udane: boolean, przesycenia: number, wybuch: boolean}}
 */
export function wyladowanie({ sukcesy = 0, trudnosc = 0, emanacja = null } = {}) {
  const udane = !!emanacja && n(sukcesy) >= n(trudnosc) && n(sukcesy) > 0;
  return { udane, przesycenia: udane ? n(sukcesy) - n(trudnosc) : 0, wybuch: !udane };
}

/**
 * Wzmocnienia Emanacji: przypisany poziom minus poziom bazowy (poziomBazowy), a z Dziką Emanacją (Dziki Mag 3) jeszcze po jednym za
 * każde MAGIA.emocje.przesyceniaNaWzmocnienie wymienionych Przesyceń.
 * @param {{poziom: number, przypisanyPoziom?: number}} emanacja
 * @param {number} przesycenia  Przesycenia z Wyładowania
 * @param {{zamien?: number, coIle?: number}} [o]  zamien: ile Przesyceń gracz wymienia (najwyżej wszystkie)
 * @returns {{wzmocnienia: number, przesycenia: number, zaPrzesycenia: number, mozliwe: number}}  przesycenia: te, które
 *   zostały; mozliwe: najwięcej Wzmocnień, które dałaby wymiana wszystkich Przesyceń
 */
export function wzmocnieniaEmanacji(emanacja = {}, przesycenia = 0, { zamien = 0, coIle = MAGIA.emocje.przesyceniaNaWzmocnienie } = {}) {
  const zPoziomu = poziomPrzypisany(emanacja) - poziomBazowy(emanacja);
  const co = Math.max(1, n(coIle));
  const p = n(przesycenia);
  const zaPrzesycenia = Math.floor(Math.min(n(zamien), p) / co);
  return { wzmocnienia: zPoziomu + zaPrzesycenia, przesycenia: p - zaPrzesycenia * co, zaPrzesycenia, mozliwe: Math.floor(p / co) };
}

/** Moc po udanym Wyładowaniu: wyładowane emocje (obie przy złożonej) wracają do 0. */
export function emocjePoWyladowaniu(emocje, { emocja = "" } = {}) {
  const wynik = mocEmocji(emocje);
  for (const k of skladniki(emocja)) wynik[k] = 0;
  return wynik;
}

/**
 * Wybuchy Mocy po Zerwaniu: „zawsze gdy twoje zaklęcie zostaje zerwane … następuje Wybuch Mocy”. Każda skupiona
 * emocja ma osobny Wybuch ze swoją Mocą; po nieudanej Emanacji złożonej jej dwie emocje dają jeden Wybuch z sumą Mocy,
 * a gracz wybiera tabelę jednej z nich (pytanie 14 do autora).
 * @param {object} emocje  Moc przed wyzerowaniem
 * @param {{emanacja?: {emocja: string}|null}} [o]  Emanacja z nieudanego Wyładowania
 * @returns {{emocja: string, tabele: string[], moc: number}[]}  `emocja`: nazwa na karcie, `tabele`: emocje podstawowe
 *   do wyboru tabeli
 */
export function wybuchyPoZerwaniu(emocje = {}, { emanacja = null } = {}) {
  const m = mocEmocji(emocje);
  const wynik = [];
  const zlozona = czyZlozona(emanacja?.emocja) ? skladniki(emanacja.emocja) : [];
  const moc = zlozona.reduce((s, k) => s + m[k], 0);
  if (moc > 0) wynik.push({ emocja: emanacja.emocja, tabele: zlozona.filter(k => m[k] > 0), moc });
  for (const k of EMOCJE_PODSTAWOWE) {
    if (m[k] > 0 && !zlozona.includes(k)) wynik.push({ emocja: k, tabele: [k], moc: m[k] });
  }
  return wynik;
}

/**
 * Najwięcej punktów jednego Rozładowania: MAGIA.emocje.rozladowanie i suma efektów `limit: rozladowanie` (Upust
 * Emocji +2, Potężne Rozładowanie +2). Postać bez takich efektów (zdolności sprzed tych efektów): po nazwach zdolności
 * (ZDOLNOSCI_EMOCJI.limitRozladowania; liczy się największy).
 * @param {string[]} zdolnosci  nazwy zdolności postaci
 * @param {object[]} [efekty]  efekty atutów i zdolności postaci (system.atuty)
 */
export function limitRozladowania(zdolnosci = [], efekty = []) {
  const zEfektow = efekty.filter(e => e.rodzaj === "limit" && e.cel === "rozladowanie");
  if (zEfektow.length) {
    const suma = zEfektow.filter(e => e.zawsze !== false).reduce((a, e) => a + (Number(e.wartosc) || 0), 0);
    return Math.max(1, MAGIA.emocje.rozladowanie + suma);
  }
  const nazwy = new Set(zdolnosci.map(z => String(z).trim().toLowerCase()));
  return Object.entries(ZDOLNOSCI_EMOCJI.limitRozladowania)
    .filter(([nazwa]) => nazwy.has(nazwa.toLowerCase()))
    .reduce((max, [, limit]) => Math.max(max, limit), MAGIA.emocje.rozladowanie);
}

/**
 * Rozładowanie: zdejmuje punkty Mocy jednej emocji (najwyżej limit i tyle, ile jest).
 * @returns {{emocje: object, zdjete: number}}
 */
export function rozladuj(emocje, emocja, ile, limit = MAGIA.emocje.rozladowanie) {
  const wynik = mocEmocji(emocje);
  if (!EMOCJE_PODSTAWOWE.includes(emocja)) return { emocje: wynik, zdjete: 0 };
  const zdjete = Math.min(n(ile), n(limit), wynik[emocja]);
  wynik[emocja] -= zdjete;
  return { emocje: wynik, zdjete };
}

/**
 * Skutek Rozładowania do przycisku „Nałóż” (zdolność Rozładowanie Mocy). Gniew: 2 obrażenia Ogłuszające (w systemie typ
 * `obuchowe`) za punkt. Smutek: Unieruchomienie z Siłą równą punktom, do Wyzwolenia. Strach: kość Obrony za punkt do
 * końca tury, która właśnie trwa. Radość: null, ruch wykonuje gracz.
 * @param {string} emocja
 * @param {number} ile  rozładowane punkty Mocy
 * @returns {{tury: number, koniec: string, efekty: object[], stany: object[], obrazenia: object[]}|null}
 */
export function skutekRozladowania(emocja, ile) {
  const punkty = n(ile);
  if (!punkty) return null;
  const pusty = { tury: 0, koniec: "turaCelu", efekty: [], stany: [], obrazenia: [] };
  switch (emocja) {
    case "gniew": return { ...pusty, obrazenia: [{ typ: "obuchowe", wartosc: 2 * punkty, nieuniknione: false, rosnie: false }] };
    case "smutek": return { ...pusty, stany: [{ stan: "unieruchomienie", poziom: 1, sila: punkty }] };
    case "strach": return { ...pusty, tury: 1, koniec: "turaBiezaca", efekty: [{ rodzaj: "pula", cel: "obrona", wartosc: punkty, zawsze: true }] };
    default: return null;
  }
}

/**
 * Rozładowanie z pozycji listy akcji (skrypt z polem `rozladowanie`, config.SKRYPTY_ATUTOW: Radosna Pomoc, Oczyszczenie
 * i Uzdrowienie Mnicha). Stała liczba punktów (`ile` > 0) zdejmuje tyle, ile jest, a `brakuje` mówi, ilu zabrakło
 * (śledzi, nie blokuje). `ile: 0`: liczba wybrana przez gracza (`wybrane`), najwyżej limit Rozładowania i Moc emocji.
 * @param {Record<string, number>} emocje
 * @param {{emocja: string, ile?: number}} rozladowanie
 * @param {{wybrane?: number, limit?: number}} [o]
 * @returns {{emocje: Record<string, number>, zdjete: number, brakuje: number}}
 */
export function rozladowaniePozycji(emocje, { emocja, ile = 0 } = {}, { wybrane = 0, limit = MAGIA.emocje.rozladowanie } = {}) {
  const stala = n(ile) > 0;
  const r = rozladuj(emocje, emocja, stala ? n(ile) : n(wybrane), stala ? n(ile) : n(limit));
  return { ...r, brakuje: stala ? n(ile) - r.zdjete : 0 };
}

/** Najwięcej punktów do wyboru przy Rozładowaniu z pozycji (`ile: 0`): limit Rozładowania i Moc emocji. */
export const najwiecejZPozycji = (emocje, emocja, limit = MAGIA.emocje.rozladowanie) =>
  Math.max(0, Math.min(n(limit), mocEmocji(emocje)[emocja] ?? 0));
