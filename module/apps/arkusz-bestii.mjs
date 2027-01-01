/**
 * Karta bestii: jedna strona ułożona jak blok statystyk z Bestiariusza (Księga Bestii).
 * Dziedziczy po karcie postaci wszystkie akcje (testy, atak, stany, przedmioty, Nowa tura…),
 * ma tylko własny szablon i kontekst.
 */
import { SYSTEM_ID, ATRYBUTY, DZIALANIA_BESTII, STATYSTYKI_TESTU } from "../config.mjs";
import { ArkuszPostaci } from "./arkusz-postaci.mjs";
import { grupujZdolnosci, podzielAkcjeBestii } from "../rules/zdolnosci.mjs";
import { wlascicieleTowarzysza, uuidSwiata, aktorSwiata } from "../rules/towarzysze.mjs";

const T = `systems/${SYSTEM_ID}/templates/actor`;

/** Podstawowa reakcja (content/akcje/brudne-sztuczki.md), która ma na karcie bestii własny przycisk. */
const BRUDNE_SZTUCZKI = "Brudne Sztuczki";

export class ArkuszBestii extends ArkuszPostaci {
  static DEFAULT_OPTIONS = {
    classes: ["eleora", "themed", "theme-light", "arkusz-postaci", "arkusz-bestii"],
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

    const umiejetnosci = ctx.atrybuty.flatMap(a => a.umiejetnosci.map(u => ({ ...u, atrybut: a.nazwa })))
      .sort((a, b) => a.nazwa.localeCompare(b.nazwa, "pl"));
    // Pozycje listy akcji (rules/zdolnosci.mjs) według przedmiotu: Akcja dodatkowa z kosztem dostaje przycisk, który
    // zużywa Akcję albo Reakcję bestii (atak otwiera okno ataku), tak jak lista na zakładce Bitwa postaci.
    const pozycje = new Map();
    for (const z of [...ctx.zdolnosciUlubione, ...ctx.zdolnosci, ...ctx.zdolnosciPodstawowe].flatMap(k => k.lista)) {
      if (z.itemId && !pozycje.get(z.itemId)?.some(x => x.indeks === z.indeks)) {
        pozycje.set(z.itemId, [...(pozycje.get(z.itemId) ?? []), z]);
      }
    }
    // Pozycja z podstawowych akcji (kompendium „akcje”); przypięta gwiazdką jest w ulubionych.
    const podstawowe = [...ctx.zdolnosciUlubione, ...ctx.zdolnosciPodstawowe].flatMap(k => k.lista).filter(z => z.grupa === "podstawowe");
    const brudneSztuczki = podstawowe.find(z => z.nazwa === BRUDNE_SZTUCZKI) ?? null;
    const wyzwolenie = podstawowe.find(z => z.wywolanie === "wyzwolenie") ?? null;
    // Ramka „Akcje i reakcje”: podstawowe akcje według Intelektu; przypięte stoją pierwsze w swojej kolumnie.
    const zWlasnymPrzyciskiem = [brudneSztuczki, wyzwolenie].filter(Boolean).map(z => z.indeks);
    const podzial = podzielAkcjeBestii([...new Map(podstawowe.map(z => [z.indeks, z])).values()].filter(z => !zWlasnymPrzyciskiem.includes(z.indeks)), s.bestia.dzialaniaPoziom);
    const kolumny = lista => Object.entries(grupujZdolnosci(lista)).filter(([, l]) => l.length).map(([klucz, l]) => ({ klucz, nazwa: L(`EL.Zdolnosc.grupa.${klucz}`), lista: l }));
    const wszystkieCechy = ctx.cechy.flatMap(c => c.lista).map(i => ({
      ...i, zdolnosci: (pozycje.get(i.id) ?? []).map(z => ({ ...z, wlasnaNazwa: z.nazwa !== i.name }))
    }));

    // Zwierzęcy Towarzysz: czyj (postacie, które mają tę bestię na liście „Towarzysze”).
    const swiat = aktorSwiata(this.document, game.actors);
    const wlasciciele = wlascicieleTowarzysza(uuidSwiata(swiat), game.actors.contents).map(a => a.name).join(", ");

    return Object.assign(ctx, {
      towarzyszOd: wlasciciele ? game.i18n.format("EL.Towarzysz.wlasciciel", { nazwa: wlasciciele }) : "",
      atrybutyBestii: ctx.atrybuty,
      umiejetnosciBestii: umiejetnosci,
      rzutyStatystyk: ["hart", "zwinnosc", "odskok"].map(klucz => {
        const etykieta = STATYSTYKI_TESTU[klucz].etykieta;
        return { klucz, etykieta, opis: etykieta.replace(/nazwa$/, "opis"), wartosc: s[klucz].wartosc, mod: s[klucz].mod };
      }),
      cechyBestii: wszystkieCechy.filter(i => i.system.rodzaj !== "akcja"),
      akcjeBestii: wszystkieCechy.filter(i => i.system.rodzaj === "akcja"),
      brudneSztuczki, wyzwolenie,
      akcjePodstawowe: kolumny(podzial.dostepne), akcjePonadIntelekt: kolumny(podzial.ponad),
      dzialania: L(DZIALANIA_BESTII[s.bestia.dzialaniaPoziom]),
      wzorAtaku: `${L(ATRYBUTY.sila.etykieta)} + ${L(ATRYBUTY.zrecznosc.etykieta)}`
    });
  }
}
