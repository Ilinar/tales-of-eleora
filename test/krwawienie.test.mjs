import { test } from "node:test";
import assert from "node:assert/strict";
import { daneKrwawienia, moznaNalozyc, obrazeniaKrwawienia, trudnoscTamowania, odejmijPoziom, krwawieniePoTurze } from "../module/rules/krwawienie.mjs";

const k = (id, poziom, tury) => ({ id, poziom, tury });

test("każde Krwawienie odlicza własny czas, a razem zadają najwyżej 3 obrażenia", () => {
  const lista = [k("a", 2, 1), k("b", 2, 3)];
  assert.deepEqual(krwawieniePoTurze(lista), { obrazenia: 3, minely: ["a"], zmiany: [{ id: "b", tury: 2 }] });
  assert.equal(obrazeniaKrwawienia([k("a", 1, 1), k("b", 1, 3)]), 2);
  assert.equal(obrazeniaKrwawienia([]), 0);
});

test("u umierającego czas stoi, ale obrażenia są", () => {
  assert.deepEqual(krwawieniePoTurze([k("a", 1, 1)], { umiera: true }), { obrazenia: 1, minely: [], zmiany: [] });
});

test("najwyżej 3 Krwawienia, każde podnosi trudność tamowania o 1", () => {
  const trzy = [k("a", 1, 3), k("b", 1, 3), k("c", 1, 3)];
  assert.deepEqual([0, 1, 2, 3].map(n => trudnoscTamowania(trzy.slice(0, n))), [0, 2, 3, 4]);
  assert.equal(moznaNalozyc(trzy.slice(0, 2)), true);
  assert.equal(moznaNalozyc(trzy), false);
});

test("poziom schodzi z tego Krwawienia, które skończy się najwcześniej", () => {
  assert.deepEqual(odejmijPoziom([k("a", 3, 3), k("b", 1, 2)]), { id: "b", poziom: 0 });
  assert.equal(odejmijPoziom([]), null);
});

test("braki i wartości spoza zakresu: poziom 1–3, domyślnie 3 tury", () => {
  assert.deepEqual(daneKrwawienia(), { poziom: 1, tury: 3 });
  assert.deepEqual(daneKrwawienia({ poziom: 7, tury: 5 }), { poziom: 3, tury: 5 });
  assert.deepEqual(daneKrwawienia({ poziom: 2, tury: undefined }), { poziom: 2, tury: 3 });
});
