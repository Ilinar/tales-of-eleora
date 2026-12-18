import { test } from "node:test";
import assert from "node:assert/strict";
import { PIESCI, bronieDoAtaku } from "../module/rules/bron.mjs";

const bron = (name, system = {}) => ({ name, system: { zalozona: true, bezBroni: false, ...system } });
const piesci = bron("Pięści", PIESCI.system);
const kopniak = bron("Kopniak", { bezBroni: true });
const miecz = bron("Miecz"), noz = bron("Nóż"), luk = bron("Łuk", { zalozona: false });
const wynik = lista => { const w = bronieDoAtaku(lista); return [w.bronie.map(b => b.name), w.pytaj, w.wbudowane]; };

test("Pięści mają wartości ataku bez broni z zasad", () => {
  assert.deepEqual(PIESCI.system, { bezBroni: true, atrybut: "sila", umiejetnosc: "walkaWrecz", obrazenia: 0, typ: "obuchowe", zasieg: "1" });
});

test("bez własnych Pięści zostaje wbudowany atak bez broni", () => {
  assert.deepEqual(wynik([]), [[], false, true]);
  assert.deepEqual(wynik([miecz, luk]), [["Miecz"], false, true]);
  assert.deepEqual(wynik([miecz, noz]), [["Miecz", "Nóż"], true, true]);
});

test("Pięści idą po zwykłej broni i przy jednej broni nie powodują pytania", () => {
  assert.deepEqual(wynik([piesci, miecz]), [["Miecz", "Pięści"], false, false]);
  assert.deepEqual(wynik([piesci, miecz, noz]), [["Miecz", "Nóż", "Pięści"], true, false]);
});

test("bez zwykłej broni w ręku atakują Pięści, a przy kilku atakach bez broni jest wybór", () => {
  assert.deepEqual(wynik([luk, piesci]), [["Pięści"], false, false]);
  assert.deepEqual(wynik([piesci, kopniak]), [["Pięści", "Kopniak"], true, false]);
});
