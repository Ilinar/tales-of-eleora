/**
 * Magia: Moc, Koncentracja, Trudność zaklęcia, stan Inkantacji, Zerwanie i jego skutki według formy magii
 * (docs/MAGIA-PROJEKT.md, części 3 i 4), a także Poziom Alchemii i efekt okrzyku z karty Roll20.
 * Liczby i tryby bierze z MAGIA w config.mjs. Bez globali Foundry (testy w Node).
 */
import { MAGIA, FORMY_MAGII, EMOCJE_PODSTAWOWE } from "../config.mjs";
import { wylecz } from "./obrazenia.mjs";

const n = v => Number(v) || 0;
const suma = lista => (lista ?? []).reduce((s, x) => s + n(typeof x === "object" ? x.wartosc : x), 0);
const pula = (s, k) => n(s.atrybuty?.[k]?.pula);
const poziomUmiejetnosci = (s, k) => (s.umiejetnosci?.[k] ? n(s.umiejetnosci[k].poziom) + n(s.umiejetnosci[k].bonus) : 0);

/**
 * Ile Koncentracji wchodzi do Mocy: cała, ze znakiem (strona zasad), albo tylko kara przy Koncentracji poniżej 0
 * (zapowiedź autora). Tryb z MAGIA.koncentracjaWMocy.
 * @param {number} koncentracja
 * @param {"cala"|"ujemna"} [tryb]
 */
export function koncentracjaDoMocy(koncentracja, tryb = MAGIA.koncentracjaWMocy) {
  const k = n(koncentracja);
  return tryb === "ujemna" ? Math.min(0, k) : k;
}

/**
 * Dopisuje do `s.magia`: `koncentracja`, `koncentracjaWMocy`, `umiejetnoscPoziom`, `moc`. Pule atrybutów muszą
 * być już policzone.
 * - Koncentracja = atrybut Koncentracji (zwykle Wola) + bonusy + premia z atutów i efektów (`statystyka: koncentracja`)
 *   + premia Instrumentu Barda (Muzyka Duszy, rules/bard.mjs → premiaInstrumentu)
 *   + `koncentracjaMod` (spada przy Inkantacji, wraca do 0 po końcu albo Zerwaniu zaklęcia);
 * - Moc = atrybut magii + umiejętność magii (poziom + bonus) + atrybuty dodatkowe + bonusy Mocy + `mocMod`
 *   + Koncentracja według MAGIA.koncentracjaWMocy (koncentracjaDoMocy).
 * @param {object} s  system aktora
 * @param {{premiaKoncentracji?: number, premiaInstrumentu?: number}} [o]  premia z efektów `statystyka: koncentracja`
 *   (rules/pochodne.mjs) i premia Instrumentu Barda (zapisana też w `premiaInstrumentu`, do pokazania na karcie)
 */
export function policzMagie(s, { premiaKoncentracji = 0, premiaInstrumentu = 0 } = {}) {
  const m = s.magia;
  if (!m) return null;
  m.premiaInstrumentu = n(premiaInstrumentu);
  m.koncentracja = pula(s, m.atrybutKoncentracji) + suma(m.bonusyKoncentracji) + n(premiaKoncentracji) + m.premiaInstrumentu
    + n(m.koncentracjaMod);
  m.koncentracjaWMocy = koncentracjaDoMocy(m.koncentracja);
  m.umiejetnoscPoziom = poziomUmiejetnosci(s, m.umiejetnosc);
  m.moc = pula(s, m.atrybut) + m.umiejetnoscPoziom + (m.atrybuty ?? []).reduce((a, k) => a + pula(s, k), 0)
    + suma(m.bonusyMocy) + n(m.mocMod) + m.koncentracjaWMocy;
  return m;
}

/**
 * Trudność Inkantacji = Trudność zaklęcia + dodatek za każde Wzmocnienie: Poziom zaklęcia (tryb „poziom”, strona
 * zasad) albo stała liczba (tryb „stala”, zapowiedź autora). Tryb i liczba z MAGIA.
 * Poza Granice (Wolni Magowie 10, `pozaGranice`: co ile Wzmocnień): Poziom niższy o 1 za każde tyle Wzmocnień, najniżej
 * 1; od niego liczy się dodatek za Wzmocnienia, a przy `zPoziomu` (zaklęcie bez własnej Trudności) także Trudność.
 * @param {{trudnosc?: number, poziom?: number, pozaGranice?: number, zPoziomu?: boolean}} zaklecie
 * @param {number} wzmocnienia
 * @param {{tryb?: "poziom"|"stala", stala?: number}} [o]
 */
export function trudnoscZaklecia({ trudnosc = 0, poziom = 0, pozaGranice = 0, zPoziomu = false } = {}, wzmocnienia = 0, { tryb = MAGIA.wzmocnienie, stala = MAGIA.wzmocnienieStale } = {}) {
  const w = Math.max(0, n(wzmocnienia));
  const p = n(pozaGranice) > 0 ? poziomPozaGranicami(poziom, w, pozaGranice) : n(poziom);
  const baza = n(pozaGranice) > 0 && zPoziomu ? p : n(trudnosc);
  const zaKazde = tryb === "stala" ? n(stala) : p;
  return Math.max(0, baza + zaKazde * w);
}

/** Poza Granice: Poziom zaklęcia niższy o 1 za każde `coIle` Wzmocnień, najniżej 1 (Poziom 1 i niższy bez zmian). */
export function poziomPozaGranicami(poziom, wzmocnienia, coIle) {
  const p = n(poziom), co = n(coIle);
  if (p <= 1 || co <= 0) return p;
  return Math.max(1, p - Math.floor(Math.max(0, n(wzmocnienia)) / co));
}

/* ---------- Inkantacja, koniec i Zerwanie zaklęcia ---------- */

/** Stan „nic nie trwa” (pole `system.magia.inkantacja`). */
export const pustaInkantacja = () => ({ forma: "", zrodlo: "", nazwa: "", kroki: [], wTurze: false, karta: 0 });

/**
 * Koniec tury postaci (walka/magia.mjs → koniecTuryMagii): gdy zaklęcie trwa, a w tej turze nie było Inkantacji,
 * Koncentracja spada; gdy po spadku jest poniżej 0, zaklęcie jest zerwane. Przy Koncentracji 0 najpierw spada do −1,
 * potem zerwanie (pytanie do autora nr 5 w docs/MAGIA-PROJEKT.md).
 * @param {{aktywna?: boolean, wTurze?: boolean, koncentracja?: number}} stan  czy zaklęcie trwa, czy w turze była
 *   Inkantacja, obecna Koncentracja
 * @param {number} [spadek]  MAGIA.spadekBezInkantacji
 * @returns {{spadek: number, zerwanie: boolean}}
 */
export function poTurzeMagii({ aktywna = false, wTurze = false, koncentracja = 0 } = {}, spadek = MAGIA.spadekBezInkantacji) {
  if (!aktywna || wTurze) return { spadek: 0, zerwanie: false };
  return { spadek: n(spadek), zerwanie: n(koncentracja) - n(spadek) < 0 };
}

/**
 * Stan Inkantacji po rzucie: krok dopisany do trwającego zaklęcia albo nowe zaklęcie. Inkantacja innego zaklęcia,
 * gdy coś trwa, zrywa poprzednie (`zerwij`), a nowe zaczyna się od pierwszego kroku.
 * @param {object} inkantacja  obecny stan (`system.magia.inkantacja`)
 * @param {{forma: string, zrodlo: string, nazwa: string, krok: object}} nowa  forma magii, id źródła (zaklęcie,
 *   formuła, Inwokacja), nazwa i krok (przedmiot, nazwa, rodzaj, wzmocnienia, sukcesy, trudnosc, udany, wiadomosc)
 * @returns {{zerwij: boolean, inkantacja: object}}
 */
export function poInkantacji(inkantacja, { forma, zrodlo = "", nazwa = "", krok }) {
  const trwa = !!inkantacja?.forma;
  const toSamo = trwa && inkantacja.forma === forma && inkantacja.zrodlo === zrodlo;
  const baza = toSamo ? inkantacja : pustaInkantacja();
  return {
    zerwij: trwa && !toSamo,
    inkantacja: { ...baza, forma, zrodlo, nazwa, kroki: [...(baza.kroki ?? []), krok].filter(Boolean), wTurze: true }
  };
}

/**
 * Zmiany danych aktora po końcu albo Zerwaniu zaklęcia: stan Inkantacji czyszczony, Koncentracja wraca do wyjściowej
 * (`koncentracjaMod` = 0), a przy Dzikiej Magii Moc wszystkich emocji wraca do 0.
 * @param {string} forma  forma zaklęcia, które się kończy
 */
export function zmianyKoncaZaklecia(forma) {
  const zmiany = { "system.magia.inkantacja": pustaInkantacja(), "system.magia.koncentracjaMod": 0 };
  if (forma === "emocje") zmiany["system.magia.emocje"] = Object.fromEntries(EMOCJE_PODSTAWOWE.map(k => [k, 0]));
  return zmiany;
}

/**
 * Forma prostego zaklęcia (`zaklecie`) z pola „Typ magii”, po fragmentach z FORMY_MAGII (`slowa`). Pusty tekst:
 * forma nieznana, więc Zerwanie nie ma skutku dla rzucającego.
 */
export function formaZTypuMagii(typMagii = "") {
  const t = String(typMagii ?? "").toLowerCase();
  if (!t) return "";
  return Object.entries(FORMY_MAGII).find(([, f]) => (f.slowa ?? []).some(x => t.includes(x)))?.[0] ?? "";
}

/**
 * Skutek Zerwania dla rzucającego według formy (MAGIA.<forma>.zerwanie): Arkana: nieuniknione obrażenia Fizyczne,
 * Wiara (Świętokradztwo): poziom Zmęczenia, Dzika Magia: Wybuch Mocy. Null: forma bez skutku (proste zaklęcie
 * o nieznanej formie). Skutek nakłada przycisk na karcie czatu (walka/magia.mjs).
 * @param {string} forma
 * @returns {{obrazenia: {wartosc: number, typ: string, nieuniknione: boolean}|null, stan: {stan: string, poziom: number}|null, wybuch: boolean}|null}
 */
export function skutekZerwania(forma) {
  const z = MAGIA[forma]?.zerwanie;
  if (!z) return null;
  return {
    obrazenia: z.obrazenia ? { wartosc: n(z.obrazenia), typ: z.typ ?? "fizyczne", nieuniknione: !!z.nieuniknione } : null,
    stan: z.stan ? { stan: z.stan, poziom: n(z.poziom) || 1 } : null,
    wybuch: !!z.wybuch
  };
}

/**
 * Skutek nieudanej Inkantacji według formy: Arkana nie zrywa zaklęcia, tylko daje obrażenia za każdy brakujący sukces
 * (MAGIA.arkana.obrazeniaZaBrak), a słowo i tak działa; Wiara i Dzika Magia zrywają zaklęcie (skutekZerwania).
 * Forma nieznana: nic.
 * @param {string} forma
 * @param {number} brakujace  ile sukcesów zabrakło
 * @returns {{zerwanie: boolean, obrazenia: number}}
 */
export function skutekNieudanej(forma, brakujace = 0) {
  if (forma === "arkana") return { zerwanie: false, obrazenia: Math.max(0, n(brakujace)) * n(MAGIA.arkana.obrazeniaZaBrak) };
  return { zerwanie: forma === "wiara" || forma === "emocje", obrazenia: 0 };
}

/**
 * Magiczne Leczenie: zdrowie leczone magią dolicza się do sumy (`zdrowie.magia`); gdy suma osiągnie Zdrowie (`max`),
 * magia już nie leczy. Leczy najpierw Fizyczne, potem Obuchowe (rules/obrazenia.mjs → wylecz).
 * @param {{max: number, magia: number, fizyczne: number, obuchowe: number}} zdrowie
 * @param {number} ile  ile chce wyleczyć zaklęcie
 * @returns {{fizyczne: number, obuchowe: number, magia: number, wyleczone: number}}
 */
export function leczenieMagiczne({ max = 0, magia = 0, fizyczne = 0, obuchowe = 0 } = {}, ile = 0) {
  const zostalo = Math.max(0, n(max) - n(magia));
  const wyleczone = Math.min(Math.max(0, n(ile)), zostalo, n(fizyczne) + n(obuchowe));
  const w = wylecz({ fizyczne: n(fizyczne), obuchowe: n(obuchowe) }, wyleczone);
  return { ...w, magia: n(magia) + wyleczone, wyleczone };
}

/** Poziom Alchemii = Intelekt (pula) + Alchemia (poziom + bonus) + modyfikator. */
export function poziomAlchemii(s) {
  return pula(s, "intelekt") + poziomUmiejetnosci(s, "alchemia") + n(s.alchemia?.mod);
}

/** Efekt okrzyku: „za każde N sukcesów” → ⌊sukcesy / N⌋ (N ≤ 0: bez liczenia). */
export function efektOkrzyku(sukcesy, wymagane) {
  return n(wymagane) > 0 ? Math.floor(Math.max(0, n(sukcesy)) / n(wymagane)) : 0;
}
