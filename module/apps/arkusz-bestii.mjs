/**
 * Karta bestii: jedna strona ułożona jak blok statystyk z Bestiariusza (Księga Bestii).
 * Dziedziczy po karcie postaci wszystkie akcje (testy, atak, stany, przedmioty, Nowa tura…),
 * ma tylko własny szablon i kontekst.
 */
import { SYSTEM_ID, ATRYBUTY, DZIALANIA_BESTII } from "../config.mjs";
import { ArkuszPostaci } from "./arkusz-postaci.mjs";

const T = `systems/${SYSTEM_ID}/templates/actor`;

export class ArkuszBestii extends ArkuszPostaci {
  static DEFAULT_OPTIONS = {
    classes: ["eleora", "arkusz-postaci", "arkusz-bestii"],
    position: { width: 640, height: 780 }
  };

  static PARTS = {
    bestia: { template: `${T}/bestia.hbs`, scrollable: [""] }
  };

  /** Karta bestii nie ma zakładek: wszystko jest widoczne. */
  zakladka = "wszystko";

  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const s = ctx.s;
    const L = k => game.i18n.localize(k);

    // Atrybuty: Woli i Charyzmy zwykle nie ma w bloku bestii – pokazujemy je tylko, gdy MG coś wpisał.
    const atrybuty = ctx.atrybuty.filter(a => a.wartosc > 0 || a.mod || !["wola", "charyzma"].includes(a.klucz));
    const umiejetnosci = ctx.atrybuty.flatMap(a => a.umiejetnosci.map(u => ({ ...u, atrybut: a.nazwa })))
      .sort((a, b) => a.nazwa.localeCompare(b.nazwa, "pl"));
    const wszystkieCechy = ctx.cechy.flatMap(c => c.lista);

    return Object.assign(ctx, {
      atrybutyBestii: atrybuty,
      umiejetnosciBestii: umiejetnosci,
      cechyBestii: wszystkieCechy.filter(i => i.system.rodzaj !== "akcja"),
      akcjeBestii: wszystkieCechy.filter(i => i.system.rodzaj === "akcja"),
      dzialania: L(DZIALANIA_BESTII[s.bestia.dzialaniaPoziom]),
      wzorAtaku: `${L(ATRYBUTY.sila.etykieta)} + ${L(ATRYBUTY.zrecznosc.etykieta)}`
    });
  }
}
