/**
 * Zasady broni z okna ataku (talesofeleora.com, „Rodzaje broni” i „Walka”). Bez globali Foundry.
 */

import { MODYFIKATORY_DOMYSLNE, RODZAJE_BRONI } from "../config.mjs";

/**
 * Walka dwiema broniami: kara do ataku drugą bronią (z zasad: 3 ciężka, 2 lekka, 1 z cechą Krótka).
 * @param {Record<string, number>} [mody]  wartości postaci (system.modDomyslne); brak = z zasad
 */
export function karaDrugiejBroni(kategoria = "lekka", rodzaje = [], mody = {}) {
  const klucz = rodzaje.includes("krotka") ? "drugaBronKrotka" : kategoria === "ciezka" ? "drugaBronCiezka" : "drugaBronLekka";
  return mody[klucz] ?? MODYFIKATORY_DOMYSLNE[klucz].wartosc;
}

/** Dystans: `za20m` kości (z zasad −1) za każde pełne 20 m między postacią a celem. */
export const karaDystansu = (metry, za20m = MODYFIKATORY_DOMYSLNE.dystans.wartosc) =>
  Math.floor(Math.max(0, Number(metry) || 0) / 20) * za20m;

/**
 * Cechy broni do pokazania z opisem w dymku: klucze tekstów i liczby tej broni (0 = wartość z rodzaju).
 * @param {{rodzaje?: string[], progStanu?: number, zaciecie?: number}} bron
 * @returns {{etykieta: string, opis: string, dane: {prog: number, zaciecie: number}}[]}
 */
export function cechyBroni({ rodzaje = [], progStanu = 0, zaciecie = 0 } = {}) {
  return rodzaje.filter(r => Object.hasOwn(RODZAJE_BRONI, r)).map(r => {
    const def = RODZAJE_BRONI[r];
    return {
      etykieta: def.etykieta, opis: `EL.RodzajOpis.${r}`,
      dane: { prog: progStanu || def.prog || 0, zaciecie: zaciecie || def.zaciecie || 0 }
    };
  });
}

/** Broń improwizowana rozpada się po 3 atakach. */
export const ATAKI_IMPROWIZOWANEJ = 3;

/**
 * Wiersze zamiany umiejętności (do zaznaczenia w oknie ataku): Uniwersalna = jako broń Lekka albo Ciężka,
 * Krótka = test Walki Wręcz. Wartość to różnica poziomów umiejętności (nowa − obecna).
 * @param {string} um                 umiejętność broni
 * @param {string[]} rodzaje
 * @param {Record<string, number>} poziomy  poziom (z bonusem) umiejętności postaci
 * @returns {{zamiana: string, etykieta: string, wartosc: number}[]}
 */
export function zamianyUmiejetnosci(um, rodzaje = [], poziomy = {}) {
  const w = [];
  const roznica = nowa => (poziomy[nowa] ?? 0) - (poziomy[um] ?? 0);
  if (rodzaje.includes("uniwersalna") && (um === "bronLekka" || um === "bronCiezka")) {
    const nowa = um === "bronLekka" ? "bronCiezka" : "bronLekka";
    w.push({ zamiana: nowa, etykieta: `EL.Walka.uniwersalna.${nowa}`, wartosc: roznica(nowa) });
  }
  if (rodzaje.includes("krotka") && um && um !== "walkaWrecz") {
    w.push({ zamiana: "walkaWrecz", etykieta: "EL.Walka.krotkaWrecz", wartosc: roznica("walkaWrecz") });
  }
  return w;
}

/**
 * Ładowanie broni dystansowej (Przeładowanie: N akcji). Zacięta broń palna potrzebuje dodatkowego, pełnego
 * Przeładowania (zasady: „potrzebne dodatkowe przeładowanie”), czyli 2×N akcji.
 * @param {{przeladowanie?: number, naladowanie?: number, zacieta?: boolean}} s  pola broni
 * @returns {{laduje: boolean, potrzeba: number, ile: number, naladowana: boolean, zacieta: boolean}}
 *   `laduje` = broń w ogóle wymaga ładowania; `ile`/`potrzeba` = wykonane/potrzebne akcje ładowania
 */
export function stanLadowania({ przeladowanie = 0, naladowanie = 0, zacieta = false } = {}) {
  const laduje = przeladowanie > 0;
  const zablokowana = laduje && !!zacieta;
  const potrzeba = laduje ? przeladowanie * (zablokowana ? 2 : 1) : 0;
  const ile = Math.max(0, Math.min(naladowanie, potrzeba));
  return { laduje, potrzeba, ile, naladowana: ile >= potrzeba, zacieta: zablokowana };
}

/**
 * Pola broni po strzale: broń ładowana się rozładowuje, palna zacina się przy mniej niż `progZaciecia` sukcesach.
 * Strzał z zaciętej broni (karta nie blokuje) zacięcia nie zdejmuje.
 * @returns {{naladowanie: number, zacieta: boolean}|null}  null = broń bez ładowania (nic się nie zmienia)
 */
export function poStrzale(s, sukcesy, progZaciecia = 0) {
  if (!stanLadowania(s).laduje) return null;
  return { naladowanie: 0, zacieta: !!s.zacieta || (progZaciecia > 0 && sukcesy < progZaciecia) };
}

/**
 * Pola broni po akcji ładowania (`zmiana` = +1) albo ręcznej poprawce na karcie (−1). Pełne naładowanie
 * zaciętej broni ją oczyszcza (zostaje naładowana, bez zacięcia).
 * @returns {{naladowanie: number, zacieta: boolean}}
 */
export function poPrzeladowaniu(s, zmiana = 1) {
  const st = stanLadowania(s);
  const ile = Math.max(0, Math.min(st.potrzeba, st.ile + zmiana));
  if (st.zacieta && ile >= st.potrzeba) return { naladowanie: s.przeladowanie, zacieta: false };
  return { naladowanie: ile, zacieta: st.zacieta };
}
