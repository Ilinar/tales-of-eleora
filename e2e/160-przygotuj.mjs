// Shared setup for the magic suites 160–163: actors "T17 …" built from real compendium entries and the scene "T17 Magia".
import { P, SCENA, zKompendiow, nowyAktor, dodajPrzedmioty, scena, az, czekaj, zeruj, st } from "./pomoc-160.mjs";

export const A = {
  MAG: P + "Mag", GRA: P + "Granatowy", SZA: P + "Szary", KAP: P + "Kapłan", GUS: P + "Guślarz",
  CZA: P + "Czarownik", CZ1: P + "Czarownik 1", BARD: P + "Bard", W: P + "Wróg", WB: P + "Wróg B", STARY: P + "Stary"
};
export const POSTACIE = [A.MAG, A.GRA, A.SZA, A.KAP, A.GUS, A.CZA, A.CZ1, A.BARD, A.STARY];
export const ZETONY = [[A.MAG, 2, 2], [A.GRA, 2, 4], [A.SZA, 2, 6], [A.KAP, 4, 2], [A.GUS, 4, 4], [A.CZA, 4, 6], [A.CZ1, 4, 8], [A.BARD, 6, 8], [A.STARY, 2, 8], [A.W, 8, 2], [A.WB, 8, 4]];
const WEZWANIA = ["Ukazujący Prawdę", "Pokonujący Przeszkody", "Bieżący Wśród Błękitu", "Płynący Powoli"];
const LITANIE = ["Litania Niepowstrzymanego Wędrowca", "Litania Przynoszącego Zmianę"];

/** Build everything (when missing or NOWE=1). Returns the list of entries missing in compendia. */
export async function przygotuj(mg, gr, R) {
  const jest = await mg.evaluate(([n, S]) => n.every(x => game.actors.getName(x)) && !!game.scenes.getName(S), [[...POSTACIE, A.W, A.WB], SCENA]);
  let brak = [];
  if (process.env.NOWE || !jest) {
    const z = async (lista) => { const r = await zKompendiow(mg, lista); brak.push(...r.brak); return r.wynik; };
    const mk = async (nazwa, lista, atr = {}) => { await nowyAktor(mg, nazwa, "postac", true, atr); await dodajPrzedmioty(mg, nazwa, await z(lista)); };
    const ark = n => ["arkana", n], wia = n => ["wiara", n], dm = n => ["dzika-magia", n];
    await mk(A.MAG, [["archetypy", "Mag", {}, "archetyp"], ["archetypy", "Wolni Magowie", { system: { poziom: 2 } }, "typ"],
      ...["Uderzenie", "Pocisk", "Na Kogoś", "Na Siebie", "Zamknięcie", "Wiązka", "Poszerzenie", "Na Dłoń", "Pusta Formuła"].map(ark)]);
    await mk(A.GRA, [["archetypy", "Mag", {}, "archetyp"], ["archetypy", "Granatowi Magowie", { system: { poziom: 2 } }, "typ"], ...["Wystrzał", "Pocisk", "Na Siebie"].map(ark)]);
    await mk(A.SZA, [["archetypy", "Mag", {}, "archetyp"], ["archetypy", "Szarzy Magowie", { system: { poziom: 4 } }, "typ"], ...["Niebezpieczeństwo", "Przedmiot", "Uderzenie"].map(ark)]);
    await mk(A.KAP, [["archetypy", "Kapłan", {}, "archetyp"], ["archetypy", "Kapelan", { system: { poziom: 1 } }, "typ"], ...WEZWANIA.map(wia), ...LITANIE.map(wia)]);
    await mk(A.GUS, [["archetypy", "Guślarz", {}, "archetyp"], ["archetypy", "Szeptun", { system: { poziom: 1 } }, "typ"], ...WEZWANIA.map(wia), ...LITANIE.map(wia)]);
    await mk(A.CZA, [["archetypy", "Czarownik", {}, "archetyp"], ["archetypy", "Dziki Mag", { system: { poziom: 5 } }, "typ"],
      ...["Ogień", "Lanca Gniewu", "Izolacja", "Igły Zgorszenia"].map(dm)], { intuicja: 6 });
    await mk(A.CZ1, [["archetypy", "Czarownik", {}, "archetyp"], ["archetypy", "Dziki Mag", { system: { poziom: 1 } }, "typ"], dm("Ogień")]);
    await mk(A.BARD, [["archetypy", "Czarownik", {}, "archetyp"], ["archetypy", "Bard", { system: { poziom: 6 } }, "typ"],
      ...["Pieśń o Wędrówce Braci", "Pieśń o Upadku Uzny"].map(dm)]);
    // Old data: a simple spell (`zaklecie`) without any magic archetype, like characters from before stage 5.
    await nowyAktor(mg, A.STARY, "postac", true);
    await dodajPrzedmioty(mg, A.STARY, [{ name: P + "Iskra", type: "zaklecie", system: { typMagii: "Arkana", poziom: 1, trudnosc: 1,
      czasowy: { tury: 0, obrazenia: [{ typ: "fizyczne", wartosc: 2 }, { typ: "fizyczne", wartosc: 1, rosnie: true }] } } }]);
    for (const n of [A.W, A.WB]) await nowyAktor(mg, n, "bn", false);
    // Level items (Podstawowa Formuła, Podstawowa Inwokacja, …) come from the createItem hook; wait for them.
    await az(() => mg.evaluate(([m, k, g]) => !!game.actors.getName(m).items.getName("Podstawowa Formuła") && !!game.actors.getName(k).items.getName("Podstawowa Inwokacja")
      && !!game.actors.getName(g).items.getName("Podstawowa Inwokacja"), [A.MAG, A.KAP, A.GUS]), 20000);
    await czekaj(1500);
  }
  // Magic settings: Intelekt + modifier 4 + Koncentracja (Wola 3) = 10 dice, so every pool is large enough.
  await mg.evaluate(async l => { for (const n of l) await game.actors.getName(n).update({ "system.magia.atrybut": "intelekt", "system.magia.mocMod": 4, "system.magia.umiejetnosc": "" }); }, POSTACIE);
  const nakladanie = await mg.evaluate(async () => { const v = game.settings.get("tales-of-eleora", "nakladanieEfektow"); if (v !== "recznie") await game.settings.set("tales-of-eleora", "nakladanieEfektow", "recznie"); return v; });
  await scena(mg, gr, ZETONY);
  await zeruj(mg, ...POSTACIE, A.W, A.WB);
  return { brak, nakladanie };
}
