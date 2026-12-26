/**
 * Zdolności i atuty magiczne w oknie zaklęcia (docs/MAGIA-PROJEKT.md, część 5): efekt `inkantacja` (bez utraty
 * Koncentracji, darmowe Wzmocnienia, niższy poziom zaklęcia), zawężenie efektów do zaklęć (forma, grupa, rodzaj
 * zaklęcia, nazwa) i obszar zaklęcia na mapie. Czyste funkcje: okna i karty składa walka/magia.mjs i formy magii.
 * Plik nie korzysta z globali Foundry, więc testują go testy w Node.
 */
import { ZAWEZENIA_ZAKLEC, KSZTALTY_ZAKLEC, DLA_KOGO_OBSZAR } from "../config.mjs";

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

/** Klucz zaklęcia w spisie obszarów z kompendiów: nazwa i grupa słowa, bo są dwa słowa „Cięcie”. */
export const kluczObszaru = (nazwa, grupa = "") => `${String(nazwa ?? "").trim().toLocaleLowerCase("pl")}|${grupa ?? ""}`;

/**
 * Pole `obszar` zaklęcia z karty postaci. Postać ma kopię zaklęcia, więc kopia sprzed dodania obszaru go nie ma:
 * Słowo Mocy bez kształtu bierze cały obszar z kompendium (po wpisie, z którego powstało, a gdy go nie ma, po nazwie
 * i grupie). Zaklęcie z kształtem, ale bez pól `dla` i `czeka`, bierze z kompendium same te pola.
 * @param {{name: string, type: string, system: object, _stats?: {compendiumSource?: string|null}}|null} item
 * @param {Map<string, object>} spis  uuid wpisu i kluczObszaru → obszar
 */
export function obszarZKopii(item, spis = new Map()) {
  const swoj = item?.system?.obszar;
  if (!swoj || (swoj.ksztalt && swoj.dla && swoj.czeka)) return swoj;
  const zKompendium = spis.get(item._stats?.compendiumSource) ?? spis.get(kluczObszaru(item.name, item.system.grupa));
  if (swoj.ksztalt) {
    const dla = swoj.dla || zKompendium?.dla, czeka = swoj.czeka || zKompendium?.czeka;
    return dla !== swoj.dla && dla || czeka && !swoj.czeka ? { ...swoj, ...(dla ? { dla } : {}), ...(czeka ? { czeka: true } : {}) } : swoj;
  }
  return item.type === "slowo" ? zKompendium ?? swoj : swoj;
}

/** Najwięcej części jednego obszaru (rules/obszary.mjs → MAKS_KSZTALTOW to granica dla kształtów Regionu). */
const MAKS_CZESCI = 63;

/**
 * Obszar zaklęcia na mapie z pola `obszar` (config.KSZTALTY_ZAKLEC): rozmiar rośnie o `zaWzmocnienie` za każde
 * Wzmocnienie (także darmowe) i o `zaPrzesycenie` za każde Przesycenie (Emanacje). Null: zaklęcie bez obszaru.
 * Linia rośnie też na szerokość o `szerokoscZaPrzesycenie` za każde Przesycenie, po połowie z każdego boku (Żar).
 * Koło albo aura o promieniu 0, które rośnie za Przesycenia, bez nich nie jest obszarem: zaklęcie działa na jedną postać (Szept).
 * `pola` (tylko gdy więcej niż 1): tyle osobnych obszarów kładzie gracz z jednej karty, `pola` z treści
 * i `polaZaWzmocnienie` więcej za każde Wzmocnienie (Deszcz: 10 pól 1 × 1 m i 10 więcej za Wzmocnienie).
 * `czesci` (tylko gdy więcej niż 1): z ilu kształtów składa się jeden obszar, w którym postać liczy się raz. Za każde
 * Wzmocnienie dochodzi `czesciZaWzmocnienie` (Szlak: 5 i 5 więcej), a z `czesciPodwaja` każda końcowa część rozdwaja
 * się (Błyskawica: 3, 7, 15…). Najwyżej MAKS_CZESCI.
 * `wybor`: po położeniu mag wskazuje, na kogo z obszaru zaklęcie działa; `dla`: DLA_KOGO_OBSZAR; `czeka`: efekt działa
 * dopiero później (ruch w obszarze, początek tury), więc system nie nakłada go od razu po położeniu.
 * @param {{ksztalt?: string, metry?: number, zaWzmocnienie?: number, zaPrzesycenie?: number, szerokosc?: number,
 *   szerokoscZaPrzesycenie?: number, pola?: number,
 *   polaZaWzmocnienie?: number, czesci?: number, czesciZaWzmocnienie?: number, czesciPodwaja?: boolean, wybor?: boolean, czeka?: boolean, dla?: string}} obszar
 * @param {number} [wzmocnienia]
 * @param {number} [przesycenia]  Przesycenia z Wyładowania
 * @returns {{rodzaj: string, metry: number, szerokosc: number|null, przypnij: boolean, pola?: number, czesci?: number,
 *   wybor?: boolean, czeka?: boolean, dla?: string}|null}
 */
export function obszarZaklecia(obszar, wzmocnienia = 0, przesycenia = 0) {
  const rodzaj = KSZTALTY_ZAKLEC[obszar?.ksztalt];
  if (!rodzaj) return null;
  const w = Math.max(0, n(wzmocnienia)), p = Math.max(0, n(przesycenia));
  const metry = n(obszar.metry) + n(obszar.zaWzmocnienie) * w + n(obszar.zaPrzesycenie) * p;
  if (metry <= 0 && ["kolo", "aura"].includes(obszar.ksztalt) && n(obszar.zaPrzesycenie) > 0) return null;
  const pola = Math.floor(n(obszar.pola) + n(obszar.polaZaWzmocnienie) * w);
  const podstawa = Math.max(1, Math.floor(n(obszar.czesci)));
  const czesci = Math.min(MAKS_CZESCI, obszar.czesciPodwaja ? (podstawa + 1) * 2 ** w - 1 : Math.floor(podstawa + n(obszar.czesciZaWzmocnienie) * w));
  return {
    rodzaj,
    metry,
    szerokosc: obszar.ksztalt === "linia" ? (n(obszar.szerokosc) || 1) + n(obszar.szerokoscZaPrzesycenie) * p : null,
    przypnij: obszar.ksztalt === "aura",
    ...(pola > 1 ? { pola } : {}), ...(czesci > 1 ? { czesci } : {}),
    ...(obszar.wybor ? { wybor: true } : {}), ...(obszar.czeka ? { czeka: true } : {}), ...(DLA_KOGO_OBSZAR.includes(obszar.dla) ? { dla: obszar.dla } : {})
  };
}
