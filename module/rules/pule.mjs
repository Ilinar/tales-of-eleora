/**
 * Budowa puli kości. Pula to lista źródeł {etykieta|nazwa, wartosc}; okno testu pokazuje każde z nazwą,
 * a gracz może je odznaczać. Bez globali Foundry (testy w Node).
 */
import { STANY } from "../config.mjs";

/** Suma aktywnych źródeł, nigdy poniżej 0. */
export function sumaPuli(zrodla) {
  return Math.max(0, zrodla.filter(z => z.aktywne !== false).reduce((s, z) => s + (Number(z.wartosc) || 0), 0));
}

/**
 * Źródła puli testu atrybutu lub umiejętności (wzór z karty Roll20).
 * - sam atrybut: (wartość + mod) × 2, plus modyfikator grupy;
 * - umiejętność: wartość + mod atrybutu + modyfikator grupy + poziom + Bonus.
 * @param {object} a
 * @param {{etykieta:string, wartosc:number, mod:number}} a.atrybut
 * @param {{etykieta:string, poziom:number, bonus:number}} [a.umiejetnosc]
 * @param {{etykieta:string, wartosc:number}} a.modGrupy   Modyfikator Fizyczny albo Psychiczny
 * @param {number} [a.globalny]                           Modyfikator Globalny z karty
 */
export function zrodlaTestu({ atrybut, umiejetnosc, modGrupy, globalny = 0 }) {
  const z = [];
  const pulaAtr = (Number(atrybut.wartosc) || 0) + (Number(atrybut.mod) || 0);
  if (umiejetnosc) {
    z.push({ etykieta: atrybut.etykieta, wartosc: pulaAtr });
    z.push({ etykieta: umiejetnosc.etykieta, wartosc: Number(umiejetnosc.poziom) || 0 });
    if (umiejetnosc.bonus) z.push({ etykieta: "EL.Test.bonusUmiejetnosci", wartosc: Number(umiejetnosc.bonus) });
  } else {
    z.push({ etykieta: atrybut.etykieta, wartosc: pulaAtr * 2, opis: "×2" });
  }
  if (modGrupy?.wartosc) z.push({ etykieta: modGrupy.etykieta, wartosc: Number(modGrupy.wartosc) });
  if (globalny) z.push({ etykieta: "EL.Mod.globalny", wartosc: Number(globalny) });
  return z;
}

/**
 * Kary i premie ze stanów dla danego testu.
 * @param {Record<string, number>} stany   id stanu → poziom
 * @param {string[]} zakresy               np. ["wszystkie", "fizyczne"] albo ["wszystkie", "atak"]
 * @param {Record<string, Record<string, number>>} [wartosci]  kości postaci: stan → zakres → wartość (brak = z zasad)
 * @returns {{etykieta:string, wartosc:number, stan:string, zuzywa?:boolean}[]}
 */
export function zrodlaZeStanow(stany, zakresy, wartosci = {}) {
  const z = [];
  for (const [id, poziom] of Object.entries(stany ?? {})) {
    const def = STANY[id];
    if (!def?.kosci || !(poziom > 0)) continue;
    for (const k of def.kosci) {
      if (!zakresy.includes(k.zakres)) continue;
      // Stany zużywane (Inspiracja, Osłabienie) działają jednym znacznikiem na test, reszta mnoży się przez poziom.
      const kosci = wartosci[id]?.[k.zakres] ?? k.wartosc;
      const wartosc = k.zuzywa ? kosci : kosci * poziom;
      z.push({ etykieta: `EL.Stan.${id}.nazwa`, wartosc, stan: id, zuzywa: !!k.zuzywa });
    }
  }
  return z;
}

/** Zakresy stanów dla testu: zawsze „wszystkie”, do tego grupa atrybutu i ewentualnie percepcja. */
export function zakresyTestu(grupa, umiejetnosc) {
  const z = ["wszystkie", grupa === "fizyczny" ? "fizyczne" : "psychiczne"];
  if (umiejetnosc === "percepcja") z.push("percepcja");
  return z;
}
