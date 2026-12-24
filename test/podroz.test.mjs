// Podróż i Zmęczenie z wierzchowcem i pojazdem (partia 6.2 w docs/PODRECZNIK-STAN.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { przedmiotNaPlik, doPorownania } from "../tools/import-tresci.mjs";
import { daneEksportu } from "../module/rules/eksport.mjs";
import { PODROZ } from "../module/config.mjs";
import {
  zmeczeniePodrozy, trudnoscTempa, dystans, naliczeniaCiezaru, ciezarWPodrozy, zmeczenieZTempa, sposobyPodrozy,
  podsumowaniePodrozy, zmeczenieKarty
} from "../module/rules/podroz.mjs";

const TRESC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const tresc = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, sciezka), "utf8")));
const przedmiot = (id, name, system = {}) => ({ id, name, type: "przedmiot", system: { podroz: 0, podrozWoznica: 0, ...system } });

test("Zmęczenie z drogi: 1 punkt za każde rozpoczęte 4 godziny ponad godziny bez Zmęczenia", () => {
  assert.equal(zmeczeniePodrozy({ godziny: 0 }), 0);
  assert.equal(zmeczeniePodrozy({ godziny: 1 }), 1);
  assert.equal(zmeczeniePodrozy({ godziny: 4 }), 1);
  assert.equal(zmeczeniePodrozy({ godziny: 8 }), 2);
  assert.equal(zmeczeniePodrozy({ godziny: 9 }), 3);
  // Wierzchowiec: pierwsze 4 godziny bez Zmęczenia; pojazd: pierwsze 8.
  assert.equal(zmeczeniePodrozy({ godziny: 4, bezZmeczenia: 4 }), 0);
  assert.equal(zmeczeniePodrozy({ godziny: 9, bezZmeczenia: 4 }), 2);
  assert.equal(zmeczeniePodrozy({ godziny: 8, bezZmeczenia: 8 }), 0);
  assert.equal(zmeczeniePodrozy({ godziny: 9, bezZmeczenia: 8 }), 1);
  assert.equal(zmeczeniePodrozy({ godziny: -3 }), 0);
  assert.equal(zmeczeniePodrozy({ godziny: "x" }), 0);
});

test("tempo: Trudność testu Krzepy z tabeli i dystans (5 km na godzinę, szybsze tempo więcej)", () => {
  assert.equal(trudnoscTempa("zwykle"), 0);
  assert.equal(trudnoscTempa("forsowny"), 2);
  assert.equal(trudnoscTempa("trucht"), 3);
  assert.equal(trudnoscTempa("bieg"), 4);
  assert.equal(trudnoscTempa("nieznane"), 0);
  assert.equal(dystans(8), 40);
  // Forsowny Marsz: odcinek czterogodzinny w 3 godziny, Trucht w 2, Bieg w 1.
  assert.equal(dystans(3, "forsowny"), 20);
  assert.equal(dystans(2, "trucht"), 20);
  assert.equal(dystans(1, "bieg"), 20);
  assert.equal(dystans(1, "forsowny"), 6.5);
  assert.equal(PODROZ.kmNaGodzine, 5);
});

test("zasada alternatywna: Ciężar po 8 godzinach i po każdych kolejnych rozpoczętych 4", () => {
  assert.equal(naliczeniaCiezaru(7), 0);
  assert.equal(naliczeniaCiezaru(8), 1);
  assert.equal(naliczeniaCiezaru(9), 2);
  assert.equal(naliczeniaCiezaru(12), 2);
  assert.equal(naliczeniaCiezaru(13), 3);
  assert.equal(ciezarWPodrozy({ godziny: 12, nadwyzka: 2 }), 4);
  // Każdy rozpoczęty nadmiarowy punkt Ciężaru się liczy; bez nadwyżki nic.
  assert.equal(ciezarWPodrozy({ godziny: 8, nadwyzka: 1.5 }), 2);
  assert.equal(ciezarWPodrozy({ godziny: 8, nadwyzka: 1 }), 1);
  assert.equal(ciezarWPodrozy({ godziny: 16, nadwyzka: 0 }), 0);
  assert.equal(ciezarWPodrozy({ godziny: 6, nadwyzka: 3 }), 0);
});

test("brakujące sukcesy testu tempa dają Zmęczenie; karta liczy je razem ze Zmęczeniem z drogi", () => {
  assert.equal(zmeczenieZTempa(0, 2), 2);
  assert.equal(zmeczenieZTempa(1, 3), 2);
  assert.equal(zmeczenieZTempa(4, 3), 0);
  assert.equal(zmeczenieKarty({ zmeczenie: 2 }, { sukcesy: 1, trudnosc: 3 }), 4);
  // Kość Heroizmu po rzucie: więcej sukcesów, mniej Zmęczenia.
  assert.equal(zmeczenieKarty({ zmeczenie: 2 }, { sukcesy: 3, trudnosc: 3 }), 2);
  assert.equal(zmeczenieKarty(null, { sukcesy: 0, trudnosc: 0 }), 0);
});

test("sposoby podróży: pozycje ogólne oraz wierzchowce i pojazdy postaci pod własną nazwą", () => {
  const lista = sposobyPodrozy([
    przedmiot("k", "Kolaska", { podroz: 8, podrozWoznica: 4 }),
    przedmiot("p", "Koń Panorski", { podroz: 4 }),
    przedmiot("l", "Lina"),
    { id: "b", name: "Miecz", type: "bron", system: { podroz: 4 } }
  ]);
  assert.deepEqual(lista, [
    { klucz: "pieszo", sposob: "pieszo", bezZmeczenia: 0 },
    { klucz: "k", sposob: "pasazer", bezZmeczenia: 8, nazwa: "Kolaska" },
    { klucz: "k:woznica", sposob: "woznica", bezZmeczenia: 4, nazwa: "Kolaska" },
    { klucz: "p", sposob: "wierzchem", bezZmeczenia: 4, nazwa: "Koń Panorski" },
    { klucz: "wierzchem", sposob: "wierzchem", bezZmeczenia: 4 },
    { klucz: "pasazer", sposob: "pasazer", bezZmeczenia: 8 },
    { klucz: "woznica", sposob: "woznica", bezZmeczenia: 4 }
  ]);
  assert.equal(sposobyPodrozy().length, 4);
});

test("podsumowanie podróży: droga, Ciężar tylko z zasadą alternatywną, Trudność i dystans", () => {
  assert.deepEqual(podsumowaniePodrozy({ godziny: 9 }), { godziny: 9, droga: 3, ciezar: 0, zmeczenie: 3, trudnosc: 0, dystans: 45 });
  assert.deepEqual(podsumowaniePodrozy({ godziny: 12, bezZmeczenia: 4, tempo: "forsowny", nadwyzka: 1, liczCiezar: true }),
    { godziny: 12, droga: 2, ciezar: 2, zmeczenie: 4, trudnosc: 2, dystans: 80 });
  assert.equal(podsumowaniePodrozy({ godziny: 12, nadwyzka: 1, liczCiezar: false }).ciezar, 0);
});

test("wierzchowce i pojazdy w treści mają godziny bez Zmęczenia ze strony; pola wracają z Foundry bez zmian", () => {
  const folder = f => fs.readdirSync(path.join(TRESC, "przedmioty", f)).filter(p => p.endsWith(".md")).map(p => `przedmioty/${f}/${p}`);
  const wierzchowce = folder("wierzchowce"), pojazdy = folder("pojazdy");
  assert.equal(wierzchowce.length, 8);
  assert.equal(pojazdy.length, 8);
  for (const s of wierzchowce) {
    const d = tresc(s);
    assert.equal(d.system.podroz, 4, s);
    assert.equal(d.system.podrozWoznica, undefined, s);
  }
  for (const s of pojazdy) {
    const d = tresc(s);
    assert.equal(d.system.podroz, 8, s);
    assert.equal(d.system.podrozWoznica, 4, s);
    // Plik → wpis z Foundry → plik: te same pola.
    const p = przedmiotNaPlik(daneEksportu([d]).wpisy[0]);
    assert.match(p.tresc, /podroz: 8\npodrozWoznica: 4\n/);
    assert.deepEqual(doPorownania(dokument(s, rozbierz(p.tresc))), doPorownania(d), s);
  }
  assert.throws(() => dokument("przedmioty/x.md", { naglowek: { typ: "przedmiot", nazwa: "X", podroz: "dużo" }, opis: "" }), /podroz/);
});
