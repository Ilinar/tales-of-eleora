// Zasłona przeciw jednej postaci (partia 4.10c w docs/PODRECZNIK-STAN.md): Przyjęcie Gwardzisty.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { zaslonaPrzeciwWObronie } from "../module/rules/pochodne.mjs";
import { pozycjaDarmowa } from "../module/rules/zdolnosci.mjs";

const TRESC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const tresc = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, sciezka), "utf8")));

const zaslona = (z = {}) => ({ przeciw: "Actor.a", ile: 0, wartosc: 3, podstawa: 1, reszta: 0, ...z });

test("Zasłona przeciw postaci: zaznaczona przy jej ataku, do zaznaczenia bez atakującego, brak przy innej postaci", () => {
  assert.deepEqual(zaslonaPrzeciwWObronie(zaslona(), "Actor.a"), { wartosc: 3, aktywne: true });
  assert.deepEqual(zaslonaPrzeciwWObronie(zaslona(), null), { wartosc: 3, aktywne: false });
  assert.equal(zaslonaPrzeciwWObronie(zaslona(), "Actor.b"), null);
  // Bez Przyjęcia w tej turze nic.
  assert.equal(zaslonaPrzeciwWObronie(zaslona({ przeciw: "" }), "Actor.a"), null);
  assert.equal(zaslonaPrzeciwWObronie(undefined, null), null);
});

test("Zasłona przeciw postaci po zwykłej Zasłonie liczy się jak kolejna: podstawa + reszta, bez premii Tarczy", () => {
  assert.deepEqual(zaslonaPrzeciwWObronie(zaslona({ ile: 1, wartosc: 3, reszta: 1 }), "Actor.a"), { wartosc: 2, aktywne: true });
});

test("Przyjęcie: darmowe działanie Zasłony przeciw wskazanej postaci", () => {
  const efekty = tresc("archetypy/wojownik/gwardzista.md").system.poziomy[3].efekty;
  assert.deepEqual(efekty.map(e => [e.rodzaj, e.cel]), [["darmowe", "zaslonaPrzeciw"]]);
  const p = pozycjaDarmowa(efekty[0], "Przyjęcie");
  assert.deepEqual([p.nazwa, p.koszt.rodzaj, p.wywolanie], ["Przyjęcie", "darmowa", "zaslonaPrzeciw"]);
});
