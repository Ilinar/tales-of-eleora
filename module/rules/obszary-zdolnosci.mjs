/**
 * Zdolności z obszarem na mapie (Cień, Piroman, Mazari: Motyl, Salamandra, Żaba): czyste funkcje bez globali Foundry.
 * Klej z mapą i oknami jest w walka/obszary-zdolnosci.mjs, a samo kładzenie obszaru w walka/obszary.mjs.
 */
import { PREPARATY_RZUCANE } from "../config.mjs";
import { wZasiegu } from "./polozenie.mjs";

const n = v => Number(v) || 0;

/**
 * Zdolności, których akcja to test, a po nim gracz kładzie stożek albo linię (skrypt zdolności → ustawienia):
 * - `obszar`: rodzaj z config.OBSZARY; `umiejetnosc`: umiejętność testu;
 * - `sukcesyNaMetr`: ile sukcesów daje metr długości (Zionięcie: 1, Język Płomieni: 2);
 * - `receptura`: rodzaj receptury, z której jest efekt (wybór, gdy postać zna kilka); `zuzywa`: test zużywa sztukę;
 * - `usta`: trucizna z ust postaci (pole `usta`, rules/tatuaze.mjs), które test opróżnia;
 * - `preparat`: efekt z preparatu na postaci (config.PREPARATY_ATUTOW) zamiast receptury (Język Płomieni: Oliwa,
 *   którą postać jest natarta).
 */
export const ZDOLNOSCI_Z_OBSZAREM = {
  // Zionięcie (Piroman, Połykacz Ognia): Oliwa w ustach, stożek 1 m za każdy sukces testu Alchemii.
  zioniecie: { obszar: "stozek", umiejetnosc: "alchemia", sukcesyNaMetr: 1, receptura: "oliwa", zuzywa: true },
  // Trujący Rzyg (Mazari, Droga Żaba): trucizna wzięta wcześniej do ust, więc sztuka nie ubywa.
  trujacyRzyg: { obszar: "stozek", umiejetnosc: "alchemia", sukcesyNaMetr: 1, receptura: "trucizna", zuzywa: false, usta: true },
  // Język Płomieni (Mazari, Droga Salamandra): linia 1 m za każde 2 sukcesy testu Walki Wręcz.
  jezykPlomieni: { obszar: "linia", umiejetnosc: "walkaWrecz", sukcesyNaMetr: 2, preparat: "salamandra" }
};

/** Długość stożka albo linii w metrach z sukcesów testu: pełne metry, nie mniej niż 0. */
export function metryZSukcesow(sukcesy, sukcesyNaMetr = 1) {
  return Math.max(0, Math.floor(n(sukcesy) / (n(sukcesyNaMetr) || 1)));
}

/**
 * Receptury do wyboru w reakcji Zawsze pod ręką: bez rzucanych (config.PREPARATY_RZUCANE, wymagają Ataku), a z Bombą
 * Dymną (Cień) także Pyły, które idą wtedy do rzutu preparatem w ramach tej reakcji.
 * @param {{system: {rodzaj: string}}[]} receptury
 * @param {{pyl?: boolean}} [o]
 */
export function recepturyPodReka(receptury = [], { pyl = false } = {}) {
  return receptury.filter(r => !PREPARATY_RZUCANE.includes(r.system?.rodzaj) || (pyl && r.system?.rodzaj === "pyl"));
}

/**
 * Cele Tańca Motyla: żetony stojące w obszarze Pyłu (`wPyle`: uuid żetonów) w zasięgu broni białej atakującego, bez
 * sojuszników (to samo nastawienie co atakujący, gdy nie jest neutralny).
 * @param {{token: string, P: object, strona?: number}[]} zetony  inne żetony sceny z prostokątami w polach
 * @param {{A: object, siatka: object, zasieg: number, wPyle: Set<string>, strona?: number}} o  `A`: prostokąt atakującego
 * @returns {string[]}  uuid żetonów
 */
export function celeTanca(zetony = [], { A, siatka = {}, zasieg = 1, wPyle = new Set(), strona = 0 } = {}) {
  return zetony.filter(z => wPyle.has(z.token) && !(strona && z.strona === strona) && wZasiegu(A, z.P, zasieg, siatka)).map(z => z.token);
}
