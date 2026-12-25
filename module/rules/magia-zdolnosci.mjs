/**
 * Zdolności i atuty magiczne w oknie zaklęcia (docs/MAGIA-PROJEKT.md, część 5): efekt `inkantacja` (bez utraty
 * Koncentracji, darmowe Wzmocnienia, niższy poziom zaklęcia), zawężenie efektów do zaklęć (forma, grupa, rodzaj
 * zaklęcia, nazwa) i obszar zaklęcia na mapie. Czyste funkcje: okna i karty składa walka/magia.mjs i formy magii.
 * Plik nie korzysta z globali Foundry, więc testują go testy w Node.
 */
import { ZAWEZENIA_ZAKLEC, KSZTALTY_ZAKLEC } from "../config.mjs";

const n = v => Number(v) || 0;
const norm = t => String(t ?? "").trim().toLocaleLowerCase("pl");

/** Czy efekt ma zawężenie do zaklęć (którekolwiek z pól ZAWEZENIA_ZAKLEC). */
export const maZawezenie = e => ZAWEZENIA_ZAKLEC.some(k => !!e?.[k]);

/**
 * Czy efekt pasuje do zaklęcia. Puste pole pasuje do każdego; kilka pól musi pasować razem.
 * @param {object} e  efekt
 * @param {{forma?: string, nazwa?: string, grupy?: string[], rodzajZaklecia?: string}} kontekst  inkantowane zaklęcie:
 *   forma magii (FORMY_MAGII), nazwa, grupy (rodzaj i grupa słowa, rodzaj modlitwy, „doksologia”, emocja…) i rodzaj zaklęcia
 */
export function pasujeZawezenie(e, kontekst = {}) {
  if (e.forma && e.forma !== kontekst.forma) return false;
  if (e.grupa && !(kontekst.grupy ?? []).map(norm).includes(norm(e.grupa))) return false;
  if (e.rodzajZaklecia && e.rodzajZaklecia !== kontekst.rodzajZaklecia) return false;
  if (e.zaklecie && norm(e.zaklecie) !== norm(kontekst.nazwa)) return false;
  return true;
}

/** Rodzaje efektów, w których `naPoziom` system rozlicza tu, przed oknem (pula liczy go sama). */
const NA_POZIOM_TUTAJ = ["inkantacja", "trudnosc"];

/**
 * Efekty postaci w oknie tego zaklęcia: bez efektów, których zawężenie nie pasuje, a w `inkantacja` i `trudnosc`
 * z `naPoziom` wartość razy atrybut (Intuicyjna Przemiana: Trudność niższa o Intuicję).
 * @param {object[]} efekty  efekty atutów i zdolności (system.atuty)
 * @param {object} kontekst  jak w pasujeZawezenie
 * @param {Record<string, number>} [pule]  pule atrybutów i poziomy umiejętności (rules/atuty.mjs → puleIPoziomy)
 */
export function efektyZaklecia(efekty = [], kontekst = {}, pule = {}) {
  return efekty.filter(e => !maZawezenie(e) || pasujeZawezenie(e, kontekst))
    .map(e => (e.naPoziom && NA_POZIOM_TUTAJ.includes(e.rodzaj) ? { ...e, wartosc: n(e.wartosc) * n(pule[e.naPoziom]), naPoziom: "" } : e));
}

/**
 * Pozycje okna zaklęcia z efektów `inkantacja`: `bezKoncentracji` (pozycja z `zachowaj`, jak ręczne „Zachowaj
 * Koncentrację”) i `wzmocnienie` (pozycja z `darmoweWzmocnienia`). `zawsze: false`: do zaznaczenia.
 * @param {object[]} efekty  po efektyZaklecia
 * @param {{gesty?: boolean, tekst?: (klucz: string, dane?: object) => string}} [o]  `gesty`: przygotowane Magiczne
 *   Gesty (Koncentracja i tak nie spada, więc bez pozycji `bezKoncentracji`); `tekst`: opis pozycji (game.i18n.format)
 */
export function wierszeInkantacji(efekty = [], { gesty = false, tekst = k => k } = {}) {
  const wiersze = [];
  for (const e of efekty.filter(x => x.rodzaj === "inkantacja")) {
    const baza = { etykieta: e.zrodlo ?? "", wartosc: 0, bezLiczby: true, aktywne: e.zawsze !== false, atut: true };
    if (e.cel === "bezKoncentracji" && !gesty) wiersze.push({ ...baza, zachowaj: true, opis: tekst("EL.Magia.bezKoncentracjiOpis") });
    if (e.cel === "wzmocnienie" && n(e.wartosc) > 0) {
      wiersze.push({ ...baza, darmoweWzmocnienia: n(e.wartosc), opis: tekst("EL.Magia.darmoweOpis", { ile: n(e.wartosc) }) });
    }
  }
  return wiersze;
}

/** Darmowe Wzmocnienia z zaznaczonych pozycji okna. */
export const darmoweZWierszy = (wiersze = []) => wiersze.filter(w => w.aktywne !== false).reduce((a, w) => a + n(w.darmoweWzmocnienia), 0);

/** Czy w oknie zaznaczono pozycję, która zachowuje Koncentrację (ręczną albo z efektu `bezKoncentracji`). */
export const zachowujeKoncentracje = (wiersze = []) => wiersze.some(w => w.zachowaj && w.aktywne);

/** O ile poziomów niższe jest zaklęcie: suma działających efektów `inkantacja: poziom` (po efektyZaklecia). */
export const obnizkaPoziomu = (efekty = []) => efekty
  .filter(e => e.rodzaj === "inkantacja" && e.cel === "poziom" && e.zawsze !== false)
  .reduce((a, e) => a + n(e.wartosc), 0);

/** Poziom zaklęcia po obniżce, najniżej 1 (zaklęcie bez poziomu zostaje bez niego). */
export const poziomPoObnizce = (poziom, obnizka = 0) => (n(poziom) > 0 ? Math.max(1, n(poziom) - n(obnizka)) : n(poziom));

/**
 * Obszar zaklęcia na mapie z pola `obszar` (config.KSZTALTY_ZAKLEC): rozmiar rośnie o `zaWzmocnienie` za każde
 * Wzmocnienie (także darmowe) i o `zaPrzesycenie` za każde Przesycenie (Emanacje). Null: zaklęcie bez obszaru.
 * `pola` (tylko gdy więcej niż 1): tyle osobnych obszarów kładzie gracz z jednej karty, `pola` z treści
 * i `polaZaWzmocnienie` więcej za każde Wzmocnienie (Deszcz: 10 pól 1 × 1 m i 10 więcej za Wzmocnienie).
 * @param {{ksztalt?: string, metry?: number, zaWzmocnienie?: number, zaPrzesycenie?: number, szerokosc?: number, pola?: number, polaZaWzmocnienie?: number}} obszar
 * @param {number} [wzmocnienia]
 * @param {number} [przesycenia]  Przesycenia z Wyładowania
 * @returns {{rodzaj: string, metry: number, szerokosc: number|null, przypnij: boolean, pola?: number}|null}
 */
export function obszarZaklecia(obszar, wzmocnienia = 0, przesycenia = 0) {
  const rodzaj = KSZTALTY_ZAKLEC[obszar?.ksztalt];
  if (!rodzaj) return null;
  const pola = Math.floor(n(obszar.pola) + n(obszar.polaZaWzmocnienie) * Math.max(0, n(wzmocnienia)));
  return {
    rodzaj,
    metry: n(obszar.metry) + n(obszar.zaWzmocnienie) * Math.max(0, n(wzmocnienia)) + n(obszar.zaPrzesycenie) * Math.max(0, n(przesycenia)),
    szerokosc: obszar.ksztalt === "linia" ? n(obszar.szerokosc) || 1 : null,
    przypnij: obszar.ksztalt === "aura",
    ...(pola > 1 ? { pola } : {})
  };
}
