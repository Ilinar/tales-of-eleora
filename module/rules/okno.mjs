/**
 * Czas wolny, czyli Okna (zasady, „Okna”; czysta logika, bez Foundry). Na karcie: licznik akcji Okna w tym tygodniu,
 * znacznik Odpoczynku w tym tygodniu i lista akcji w tym Oknie (`system.okno`). Licznik śledzi, nie blokuje: akcja
 * ponad limit tylko ostrzega. Odpoczynek liczy się osobno (raz w tygodniu darmowy) i nie zużywa akcji Okna.
 *
 * Kości do testów akcji Okna dają efekty `pula` z celami Okna (config.EFEKTY_ATUTOW): `okno` (każda akcja Okna poza
 * Odpoczynkiem, np. Współpraca), `oknoBezPowtorzen` (tylko gdy żadna akcja w tym Oknie się nie powtarza, Niespokojna
 * dusza), `odpoczynek` (test Odpoczynku) i `plotkowanie` (test Plotkowania).
 *
 * Praca (zasady, „Praca”): Praca Zarobkowa, Walki, Kradzież i Alchemia liczą zarobek do sakiewki, obrażenia i kary.
 * Liczby są w config.mjs (ZAROBEK_OKNA, MIEJSCA_KRADZIEZY, NARZEDZIA_ALCHEMII), a zdolności plemion i archetypów
 * działają przez efekty `okno` (config.EFEKTY_ATUTOW).
 */
import { ZAROBEK_OKNA, MIEJSCA_KRADZIEZY, NARZEDZIA_ALCHEMII, UMIEJETNOSCI, UMIEJETNOSCI_BOJOWE } from "../config.mjs";

/** Akcje Okna, które liczy karta (Trening dochodzi w kolejnej partii). */
export const AKCJE_OKNA = ["relacje", "poszukiwania", "opieka", "praca", "trening"];

/** Rodzaje Poszukiwań: umiejętność testu (zasady: Handlowanie, Wiedza, Blef). */
export const POSZUKIWANIA = { szukanie: "handel", szperanie: "wiedza", plotkowanie: "blef" };

const n = v => Math.max(0, Math.floor(Number(v) || 0));
const lista = v => Array.isArray(v) ? v.filter(x => typeof x === "string" && x) : [];

/** Okno z domyślnymi wartościami (stare dane, brak pola). */
const okno = o => ({ akcje: n(o?.akcje), odpoczynek: !!o?.odpoczynek, historia: lista(o?.historia) });

/**
 * Okno po akcji Okna. `liczy: false`: akcja nie zużywa akcji Okna (MG pozwolił, Plotkowanie w czasie Odpoczynku
 * z „A co u ciebie?”), więc licznik i lista akcji zostają bez zmian.
 * @param {object} stare  system.okno
 * @param {string} akcja  klucz z AKCJE_OKNA
 * @param {number} limit  akcje Okna w tygodniu (ustawienie świata)
 * @returns {{okno: {akcje: number, odpoczynek: boolean, historia: string[]}, przekroczone: boolean}}
 */
export function poAkcjiOkna(stare, akcja, limit = 1, { liczy = true } = {}) {
  const o = okno(stare);
  if (!liczy) return { okno: o, przekroczone: false };
  const akcje = o.akcje + 1;
  return { okno: { ...o, akcje, historia: [...o.historia, akcja] }, przekroczone: akcje > n(limit) };
}

/** Okno po Odpoczynku; `kolejny`: w tym tygodniu był już Odpoczynek (ten nie jest darmowy). */
export function poOdpoczynku(stare) {
  const o = okno(stare);
  return { okno: { ...o, odpoczynek: true }, kolejny: o.odpoczynek };
}

/** Nowy tydzień: licznik akcji od zera i znów darmowy Odpoczynek. Lista akcji Okna zostaje (Okno może trwać tygodnie). */
export const nowyTydzien = stare => ({ ...okno(stare), akcje: 0, odpoczynek: false });

/** Nowe Okno: jak nowy tydzień, a do tego pusta lista akcji w tym Oknie. */
export const noweOkno = () => ({ akcje: 0, odpoczynek: false, historia: [] });

/** Czy po tej akcji żadna akcja w tym Oknie się nie powtarza (Niespokojna dusza). */
export function bezPowtorzen(historia, akcja) {
  const wszystkie = [...lista(historia), akcja];
  return new Set(wszystkie).size === wszystkie.length;
}

/**
 * Cele efektów `pula` w teście akcji Okna (dochodzą do zwykłych celów testu).
 * @param {object} stare  system.okno
 * @param {string} akcja  klucz z AKCJE_OKNA albo „odpoczynek”
 * @param {{plotkowanie?: boolean}} [o]  test Plotkowania (Poszukiwania)
 */
export function celeOkna(stare, akcja, { plotkowanie = false } = {}) {
  if (akcja === "odpoczynek") return ["odpoczynek"];
  return ["okno", ...(bezPowtorzen(okno(stare).historia, akcja) ? ["oknoBezPowtorzen"] : []), ...(plotkowanie ? ["plotkowanie"] : [])];
}

/**
 * Opieka Medyczna: ile punktów zostało do rozdania. Pula to sukcesy testu Medycyny; `rozdane` to wyleczone punkty
 * każdego pacjenta.
 * @param {number} pula
 * @param {number[]} rozdane
 * @returns {{rozdane: number, zostalo: number}}
 */
export function rozdzielLeczenie(pula, rozdane = []) {
  const suma = (Array.isArray(rozdane) ? rozdane : []).reduce((s, x) => s + n(x), 0);
  return { rozdane: suma, zostalo: Math.max(0, n(pula) - suma) };
}

/* ---------- Praca ---------- */

/** Rodzaje Pracy w oknie wyboru; Polowanie tylko z efektem `okno: polowanie` (Opieka Medyczna ma własny przycisk). */
export const RODZAJE_PRACY = ["zarobkowa", "polowanie", "walki", "kradziez", "alchemia"];

/** Grosze za sukces, gdy postać ma Rzemiosło z tą umiejętnością (zasady: zarobek razy dwa). */
const MNOZNIK_RZEMIOSLA = 2;

/** Efekty `okno` o tym celu (rules/atuty.mjs → efektyAtutow, czyli system.atuty postaci). */
export const efektyOkna = (efekty, cel) => (Array.isArray(efekty) ? efekty : []).filter(e => e?.rodzaj === "okno" && e.cel === cel);

/** Czy postać ma efekt `okno` o tym celu. */
export const maEfektOkna = (efekty, cel) => efektyOkna(efekty, cel).length > 0;

/** Rodzaje Pracy dostępne dla postaci (Polowanie tylko z efektem). */
export const rodzajePracy = efekty => RODZAJE_PRACY.filter(r => r !== "polowanie" || maEfektOkna(efekty, "polowanie"));

/**
 * Umiejętności do wyboru w danym rodzaju Pracy. Praca Zarobkowa: każda niebojowa. Polowanie: Percepcja albo Zwierzęta.
 * Walki: bojowe. Kradzież: Kradzież, a z Tołhajem (`kradziezBojowa`) także bojowe i Alchemia. Alchemia: Alchemia.
 * @param {string} rodzaj  z RODZAJE_PRACY
 * @param {object[]} [efekty]  system.atuty
 * @returns {string[]}
 */
export function umiejetnosciPracy(rodzaj, efekty = []) {
  switch (rodzaj) {
    case "zarobkowa": return Object.keys(UMIEJETNOSCI).filter(u => !UMIEJETNOSCI_BOJOWE.includes(u));
    case "polowanie": return ["percepcja", "zwierzeta"];
    case "walki": return [...UMIEJETNOSCI_BOJOWE];
    case "kradziez": return ["kradziez", ...(maEfektOkna(efekty, "kradziezBojowa") ? [...UMIEJETNOSCI_BOJOWE, "alchemia"] : [])];
    case "alchemia": return ["alchemia"];
    default: return [];
  }
}

/**
 * Atut Rzemiosło z tą umiejętnością w umiejętnościach startowych (`poczatek.umiejetnosci`, np. Rzemiosło: Kowal).
 * @param {string} umiejetnosc
 * @param {{name: string, type?: string, system?: object}[]} przedmioty  przedmioty postaci
 * @returns {string}  nazwa atutu albo „”
 */
export function rzemiosloDla(umiejetnosc, przedmioty = []) {
  const atut = [...(przedmioty ?? [])].find(i => (i.type ?? "cecha") === "cecha" && /^Rzemiosło\b/i.test(i.name ?? "")
    && (i.system?.poczatek?.umiejetnosci ?? []).some(u => u?.umiejetnosc === umiejetnosc));
  return atut?.name ?? "";
}

/**
 * Zarobek z Pracy Zarobkowej (i Polowania): grosze za każdy sukces, z Rzemiosłem razy dwa.
 * @returns {{sukcesy: number, zaSukces: number, grosze: number}}
 */
export function zarobekPracy(sukcesy, rzemioslo = false) {
  const s = n(sukcesy);
  const zaSukces = ZAROBEK_OKNA.praca * (rzemioslo ? MNOZNIK_RZEMIOSLA : 1);
  return { sukcesy: s, zaSukces, grosze: s * zaSukces };
}

/**
 * Walki: grosze za każdy sukces i 1 obrażenie Fizyczne za każdą rzuconą kość bez sukcesu (kości ze Wsparcia się nie
 * liczą). Sukcesy z Kości Heroizmu zwiększają zarobek, ale obrażeń nie zmniejszają.
 * @param {number[]} wyniki  kości testu
 * @param {number} prog      najniższy wynik z sukcesem
 * @param {number} sukcesy   sukcesy testu (z Heroizmem)
 * @returns {{sukcesy: number, zaSukces: number, grosze: number, obrazenia: number}}
 */
export function walki(wyniki, prog = 4, sukcesy = 0) {
  const s = n(sukcesy);
  const obrazenia = (Array.isArray(wyniki) ? wyniki : []).filter(w => Number(w) < prog).length;
  return { sukcesy: s, zaSukces: ZAROBEK_OKNA.walki, grosze: s * ZAROBEK_OKNA.walki, obrazenia };
}

/**
 * Kradzież: zdany test daje nagrodę z tabeli za każdy sukces (przykład ze strony: 4 sukcesy w miasteczku to 40 groszy),
 * a niezdany karę z tabeli.
 * @param {string} miejsce  klucz MIEJSCA_KRADZIEZY
 * @param {number} sukcesy
 * @param {{trudnosc?: number, zdrowieMax?: number}} [o]  Trudność z okna testu (domyślnie z tabeli), Zdrowie maksymalne
 * @returns {{udana: boolean, grosze: number, brakuje: number, kara: string|null, obrazenia: number, okien: number}}
 */
export function kradziez(miejsce, sukcesy, { trudnosc, zdrowieMax = 0 } = {}) {
  const m = MIEJSCA_KRADZIEZY[miejsce] ?? MIEJSCA_KRADZIEZY.wies;
  const s = n(sukcesy);
  const t = Math.max(1, n(trudnosc ?? m.trudnosc));
  if (s >= t) return { udana: true, grosze: s * m.nagroda, brakuje: 0, kara: null, obrazenia: 0, okien: 0 };
  const brakuje = t - s;
  return {
    udana: false, grosze: 0, brakuje, kara: m.kara,
    obrazenia: m.kara === "chlosta" ? Math.floor(n(zdrowieMax) / 2) : 0,
    okien: m.kara === "wiezienie" ? brakuje * n(m.okien) : 0
  };
}

/**
 * Narzędzia Alchemiczne w oknie testu Alchemii: pozycja dla każdego przedmiotu o nazwie z NARZEDZIA_ALCHEMII (także
 * ze schowka), zaznaczona. Gdy przedmiot już daje swoją pozycję efektem `pula: alchemia` (Zestaw jako przedmiot
 * podręczny), okno jej nie dubluje, tylko ją zaznacza.
 * @param {string[]} nazwy  nazwy przedmiotów postaci
 * @param {{etykieta: string, aktywne?: boolean}[]} wiersze  pozycje okna testu
 * @returns {{wiersze: object[], nowe: {etykieta: string, wartosc: number, aktywne: boolean}[]}}
 */
export function narzedziaAlchemii(nazwy = [], wiersze = []) {
  const ma = new Set((nazwy ?? []).map(x => String(x ?? "").trim().toLowerCase()));
  const zEfektu = (w, nazwa) => String(w.etykieta ?? "").trim().toLowerCase().startsWith(nazwa.toLowerCase());
  const obecne = NARZEDZIA_ALCHEMII.filter(x => ma.has(x.nazwa.toLowerCase()));
  return {
    wiersze: wiersze.map(w => obecne.some(x => zEfektu(w, x.nazwa)) ? { ...w, aktywne: true } : w),
    nowe: obecne.filter(x => !wiersze.some(w => zEfektu(w, x.nazwa))).map(x => ({ etykieta: x.nazwa, wartosc: x.kosci, aktywne: true }))
  };
}

/** Darmowe sukcesy w Alchemii w Oknie (Bagienna Alchemia: efekt `okno: sukcesAlchemii`). */
export const sukcesyAlchemii = efekty => efektyOkna(efekty, "sukcesAlchemii").reduce((s, e) => s + n(e.wartosc), 0);

/** Grosze z groszy na Gryfy (100 groszy to 1 Gryf). */
const GROSZE_W_GRYFIE = 100;

/**
 * Sakiewka po dodaniu zarobku; grosze ponad 100 zamieniają się w Gryfy. Odjęcie (ujemne grosze) zabiera najpierw
 * grosze, potem rozmienia Gryfy; sakiewka nie spada poniżej zera.
 * @param {{gryfy?: number, grosze?: number}} sakiewka
 * @param {number} grosze
 * @returns {{gryfy: number, grosze: number}}
 */
export function dodajDoSakiewki(sakiewka, grosze) {
  const razem = Math.max(0, n(sakiewka?.gryfy) * GROSZE_W_GRYFIE + n(sakiewka?.grosze) + (Math.floor(Number(grosze) || 0)));
  return { gryfy: Math.floor(razem / GROSZE_W_GRYFIE), grosze: razem % GROSZE_W_GRYFIE };
}
