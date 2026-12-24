/**
 * Jednorazowe znaczniki, powtórne „Nałóż”, Moc po zdarzeniu i zapamiętane wybory (docs/LICZENIE-STAN.md, partie 1.5
 * i 1.6). Bez globali Foundry: zapis robią walka/efekty-czasowe.mjs, walka/zdolnosci.mjs, walka/testy.mjs,
 * walka/atak.mjs, walka/emocje.mjs i walka/walka.mjs.
 *
 * Znacznik jednorazowy (pole `czasowy.jednorazowy`, potem `jednorazowy` efektu na postaci):
 * - `uzycie`: efekt daje pozycję na liście akcji (efekt „darmowe”) i znika po jej użyciu (Boska Moc, Wieczny Stróż);
 * - `test`: znika po następnym teście postaci (także Ataku i Obronie), okno testu ma pozycję „zużyj”, którą gracz może
 *   odznaczyć (Wiekuista Obecność);
 * - `obrona`: znika przy następnej obronie przed Atakiem, a czat o nim przypomina (Litania Uświęcenia 5).
 */
import { EMOCJE_PODSTAWOWE } from "../config.mjs";
import { stronaNastawienia } from "./polozenie.mjs";

export const JEDNORAZOWE = ["uzycie", "test", "obrona"];

/** Rodzaje znaczników, które działają bez efektów (sama nazwa na postaci przypomina, co ma się stać). */
export const JEDNORAZOWE_BEZ_EFEKTOW = ["test", "obrona"];

/**
 * Efekty na postaci z jednorazowym znacznikiem danego rodzaju (tylko aktywne).
 * @param {{type: string, system?: {jednorazowy?: string, aktywna?: boolean}}[]} items
 * @param {"uzycie"|"test"|"obrona"} rodzaj
 */
export const znacznikiJednorazowe = (items = [], rodzaj) =>
  [...items].filter(i => i.type === "efekt" && i.system?.aktywna !== false && i.system?.jednorazowy === rodzaj);

/**
 * Pozycja okna testu „zużyj znacznik testu” (Wiekuista Obecność): zaznaczona, gracz może ją odznaczyć, gdy ten rzut
 * nie ma zużyć znacznika. Działa w każdym rzucie przez okno testu, także w ataku i obronie (Atak to test sporny).
 * @param {{name: string}[]} znaczniki  efekty z `znacznikiJednorazowe(…, "test")`
 * @param {{etykieta: string, opis?: string}} napisy  przetłumaczone napisy pozycji
 * @returns {object|null}
 */
export function wierszZnacznikaTestu(znaczniki = [], { etykieta, opis = "" } = {}) {
  if (!znaczniki.length) return null;
  return { etykieta, opis, wartosc: 0, aktywne: true, bezLiczby: true, bezWarunku: true, znacznikTestu: true };
}

/** Czy wybór z okna testu zużywa znacznik testu: tylko z zaznaczoną pozycją `wierszZnacznikaTestu`. */
export const zuzywaZnacznikTestu = (wiersze = []) => {
  const w = (wiersze ?? []).find(x => x.znacznikTestu);
  return !!w && w.aktywne !== false;
};

/**
 * Czy użycie pozycji listy akcji zdejmuje jednorazowy znacznik: pozycja pochodzi z efektu z `jednorazowy: uzycie`,
 * a działanie się odbyło (null albo false to zamknięte okno). Wyzwolenie bez przycisku Hart albo Zwinność tylko
 * pokazuje opis, więc znacznika nie zdejmuje.
 * @param {{type?: string, system?: {jednorazowy?: string}}|null} item  przedmiot pozycji
 * @param {*} wynik     wynik działania
 * @param {{wywolanie?: string|null, wariant?: string|null}} [o]
 */
export function zdejmujePoUzyciu(item, wynik, { wywolanie = null, wariant = null } = {}) {
  if (item?.type !== "efekt" || item.system?.jednorazowy !== "uzycie") return false;
  if (wynik === null || wynik === false || wynik === undefined) return false;
  if (wywolanie === "wyzwolenie" && !["hart", "zwinnosc"].includes(wariant)) return false;
  return true;
}

/**
 * Klucz powtórnego „Nałóż” (pole `czasowy.wielokrotny`): kolejne nałożenie na ten sam cel z tej samej wiadomości
 * dostaje swój numer („klucz@2”), więc przycisk zostaje, a prawy klik cofa ostatnie nałożenie.
 * @param {string[]} nalozono  zapisy „już nałożono” z wiadomości
 * @param {string} klucz       klucz celu (kluczNalozenia)
 */
export function kluczPowtorzenia(nalozono = [], klucz) {
  const ile = nalozono.filter(k => k.startsWith(`${klucz}@`)).length;
  return `${klucz}@${ile + 1}`;
}

/** Ile razy efekt wielokrotny trafił już ten cel (zapisy „klucz@n”). */
export const ilePowtorzen = (nalozono = [], klucz) => nalozono.filter(k => k.startsWith(`${klucz}@`)).length;

/* ---------- Moc po zdarzeniu ---------- */

/** Atuty Empatycznego Skupienia: nazwa atutu → emocja, której Moc dochodzi. */
export const EMPATYCZNE_SKUPIENIE = {
  "Empatyczne Skupienie: Gniew": "gniew", "Empatyczne Skupienie: Radość": "radosc",
  "Empatyczne Skupienie: Smutek": "smutek", "Empatyczne Skupienie: Strach": "strach"
};

/** Emocje z atutów Empatycznego Skupienia postaci (po nazwach jej atutów i zdolności). */
export function emocjeEmpatyczne(nazwy = []) {
  const znormalizuj = t => String(t ?? "").trim().toLocaleLowerCase("pl").replace(/\s+/g, " ");
  const mam = new Set(nazwy.map(znormalizuj));
  return Object.entries(EMPATYCZNE_SKUPIENIE).filter(([n]) => mam.has(znormalizuj(n))).map(([, e]) => e);
}

/**
 * Emocje, których 1 punkt Mocy skupia obserwator po rozstrzygniętym Ataku (Empatyczne Skupienie):
 * - Strach: obserwator sam został trafiony;
 * - Gniew: sąsiadujący z nim przeciwnik nie został trafiony;
 * - Radość: sąsiadujący z nim sojusznik nie został trafiony;
 * - Smutek: sąsiadujący z nim sojusznik został trafiony.
 * @param {object} o
 * @param {string[]} o.emocje      emocje z atutów obserwatora (emocjeEmpatyczne)
 * @param {boolean} o.trafiony     czy Atak trafił cel
 * @param {boolean} o.ja           czy obserwator jest celem Ataku
 * @param {boolean} [o.obok]       czy cel stoi obok obserwatora
 * @param {"sojusznik"|"przeciwnik"|""} [o.strona]  kim jest cel dla obserwatora (relacjaZetonow)
 * @returns {string[]}
 */
export function emocjeZAtaku({ emocje = [], trafiony, ja, obok = false, strona = "" }) {
  const sojusznik = strona === "sojusznik";
  const wynik = [];
  if (ja) {
    if (trafiony && emocje.includes("strach")) wynik.push("strach");
    return wynik;
  }
  if (!obok) return wynik;
  if (strona === "przeciwnik" && !trafiony && emocje.includes("gniew")) wynik.push("gniew");
  if (sojusznik && !trafiony && emocje.includes("radosc")) wynik.push("radosc");
  if (sojusznik && trafiony && emocje.includes("smutek")) wynik.push("smutek");
  return wynik;
}

/** Nazwy atutów, które na końcu tury dają 2 punkty Mocy wybranej emocji, i działanie, które je wyklucza. */
export const MOC_NA_KONIEC_TURY = {
  "Spokojne Skupienie": { bez: "emocje:skupienie" },
  "Wolność od Emocji": { bez: "emocje:wyladowanie" }
};
export const MOC_ZA_SPOKOJ = 2;

/**
 * Moc na końcu tury (Spokojne Skupienie, Wolność od Emocji): postać bez skupionej emocji, która w tej turze nie
 * wykonała wykluczonego działania (Skupienia albo Wyładowania), skupia 2 punkty Mocy emocji wybranej na karcie.
 * @param {object} o
 * @param {string[]} o.atuty       nazwy atutów postaci, które działają tu (klucze MOC_NA_KONIEC_TURY)
 * @param {boolean} o.skupiona     czy któraś emocja ma Moc
 * @param {(zdarzenie: string) => number} o.licznik  ile razy było zdarzenie w tej turze
 * @param {string} [o.wybor]       emocja wybrana na karcie („” = nie wybrano)
 * @returns {null|{zrodlo: string, emocja: string, ile: number}}  null: atut nie działa; `emocja` „” = brak wyboru
 */
export function mocNaKoniecTury({ atuty = [], skupiona, licznik, wybor = "" }) {
  if (skupiona) return null;
  const zrodlo = atuty.find(a => MOC_NA_KONIEC_TURY[a] && !(licznik(MOC_NA_KONIEC_TURY[a].bez) > 0));
  if (!zrodlo) return null;
  return { zrodlo, emocja: EMOCJE_PODSTAWOWE.includes(wybor) ? wybor : "", ile: MOC_ZA_SPOKOJ };
}

/** Moc odzyskana przez Nieustającą Radość (Mnich 10), gdy Emanacja wpłynie na sojusznika. */
export const MOC_NIEUSTAJACEJ_RADOSCI = 2;

/**
 * Emocja, której Moc wraca po Emanacji na sojuszniku (Nieustająca Radość): emocja Emanacji, a przy złożonej pierwsza
 * z jej składników (`skladniki`: config.EMOCJE[emocja].z).
 */
export function emocjaOdzyskana(emocja, skladniki = []) {
  if (EMOCJE_PODSTAWOWE.includes(emocja)) return emocja;
  return skladniki.find(e => EMOCJE_PODSTAWOWE.includes(e)) ?? "";
}

/**
 * Kim jest drugi żeton dla pierwszego, z nastawienia żetonów (przyjazny 1, neutralny 0, wrogi −1, ukryty −2 jak wrogi):
 * to samo niezerowe nastawienie to sojusznik, przeciwne to przeciwnik, inaczej „”.
 * @returns {"sojusznik"|"przeciwnik"|""}
 */
export function relacjaZetonow(a, b) {
  if (a === null || a === undefined || b === null || b === undefined) return "";
  const x = stronaNastawienia(a), y = stronaNastawienia(b);
  if (!x || !y) return "";
  return x === y ? "sojusznik" : "przeciwnik";
}

/* ---------- Zapamiętane wybory (pole `wybory` postaci) ---------- */

/** Klucz zapamiętanego Okrzyku pozycji listy akcji (Wybrany Okrzyk) w `wybory.okrzyki`: nazwa pozycji bez kropek. */
export const kluczOkrzyku = nazwa => String(nazwa ?? "").trim().replace(/\./g, "") || "okrzyk";

/**
 * Analiza (Alchemik 4): nowy wybrany przeciwnik trafia na koniec listy. Ten sam drugi raz: lista bez zmian
 * i `powtorka` (zasada zabrania, system tylko ostrzega).
 * @returns {{lista: string[], powtorka: boolean}}
 */
export function dodajAnalize(lista = [], uuid) {
  if (!uuid) return { lista: [...lista], powtorka: false };
  if (lista.includes(uuid)) return { lista: [...lista.filter(u => u !== uuid), uuid], powtorka: true };
  return { lista: [...lista, uuid], powtorka: false };
}

/** Przeciwnik bieżącej Analizy: ostatni wybrany. */
export const celAnalizy = (lista = []) => lista.at(-1) ?? "";

/** Najwyższa premia Łaknienia Krwi (Krwiopijca). */
export const LAKNIENIE_MAX = 10;
/** Od tej premii chybienie budzi Głód Krwi: sztylet atakuje właściciela. */
export const LAKNIENIE_GLOD = 5;

/**
 * Łaknienie Krwi po rozstrzygniętym ataku Krwiopijcą: trafienie z obrażeniami Fizycznymi dodaje 1 (najwyżej 10),
 * chybienie zeruje premię, a przy premii co najmniej 5 sztylet atakuje właściciela pulą równą tej premii.
 * @param {number} premia
 * @param {{trafienie: boolean}} o
 * @returns {{premia: number, glod: number}}  `glod`: pula ataku sztyletu na właściciela (0 = nie atakuje)
 */
export function laknieniePoAtaku(premia, { trafienie }) {
  const p = Math.max(0, Math.floor(Number(premia) || 0));
  if (trafienie) return { premia: Math.min(LAKNIENIE_MAX, p + 1), glod: 0 };
  return { premia: 0, glod: p >= LAKNIENIE_GLOD ? p : 0 };
}

/**
 * Łaska (Kapłan 2) na celu Wezwania: Święty Pasterz (Kapelan 10) i Podwójnie Błogosławiony (Żerca 6) dają postaci
 * z Łaską rzucającego jedno darmowe Wzmocnienie, czyli „Ile razy” większe o 1.
 * @param {string[]} kluczeLaski   uuid przedmiotów Łaski rzucającego (klucz efektu Łaski na celu)
 * @param {{system?: {klucz?: string, aktywna?: boolean}, type?: string}[]} efektyCelu  przedmioty celu
 */
export const maLaske = (kluczeLaski = [], efektyCelu = []) =>
  kluczeLaski.length > 0 && [...efektyCelu].some(i => i.type === "efekt" && i.system?.aktywna !== false && kluczeLaski.includes(i.system?.klucz));
