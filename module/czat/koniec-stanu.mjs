/**
 * Koniec stanu słowami do czatu: „do Wyzwolenia, Siła Unieruchomienia 3 (Siła unieruchamiającego)” albo „dopóki postać
 * go nie usunie” (rules/koniec-stanu.mjs; odpowiedzi graczy, gracze 9, docs/ODPOWIEDZI-GRACZY.md).
 */
import { koniecStanu } from "../rules/koniec-stanu.mjs";

/** Siła postaci (pula z modyfikatorami) z uuid albo null, gdy postaci nie ma. */
export function silaPostaci(uuid) {
  const s = uuid ? fromUuidSync(uuid, { strict: false })?.system?.atrybuty?.sila : null;
  return s ? (s.pula ?? s.wartosc ?? null) : null;
}

/**
 * @param {string} id  klucz stanu
 * @param {{silaUnieruchomienia?: string, przebicie?: number|null, silaAtakujacego?: number|null}} [o]
 * @returns {string}  pusty, gdy opis stanu sam mówi, kiedy znika
 */
export function opisKoncaStanu(id, o = {}) {
  const { koniec, sila } = koniecStanu(id, o);
  const czesci = [];
  if (koniec) czesci.push(game.i18n.localize(`EL.KoniecStanu.${koniec}`));
  if (sila) {
    const klucz = sila.skad === "opis" || sila.skad === "liczba" ? sila.skad : `${sila.skad}${sila.wartosc === null ? "Bez" : ""}`;
    czesci.push(game.i18n.format(`EL.KoniecStanu.sila.${klucz}`, { ile: sila.wartosc }));
  }
  return czesci.join(", ");
}
