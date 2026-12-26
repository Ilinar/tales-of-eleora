import test from "node:test";
import assert from "node:assert/strict";
import { numerujNazwy, rozbijNazwe } from "../module/rules/numery.mjs";

test("kolejna bestia z kompendium dostaje następny numer, nie znowu (1)", () => {
  assert.deepEqual(numerujNazwy([], ["Wilk (1)"]), ["Wilk (1)"]);
  assert.deepEqual(numerujNazwy(["Wilk (1)"], ["Wilk (1)"]), ["Wilk (2)"]);
  assert.deepEqual(numerujNazwy(["Wilk (1)", "Wilk (2)"], ["Wilk (1)"]), ["Wilk (3)"]);
});

test("numer uzupełnia lukę, a wolny numer zostaje", () => {
  assert.deepEqual(numerujNazwy(["Wilk (1)", "Wilk (3)"], ["Wilk (1)"]), ["Wilk (2)"]);
  assert.deepEqual(numerujNazwy(["Wilk (1)"], ["Wilk (4)"]), ["Wilk (4)"]);
});

test("kilka żetonów wklejonych naraz ma różne numery, inne nazwy liczą się osobno", () => {
  assert.deepEqual(numerujNazwy(["Wilk (1)", "Wilk (2)"], ["Wilk (1)", "Wilk (2)", "Gryf (1)"]), ["Wilk (3)", "Wilk (4)", "Gryf (1)"]);
});

test("nazwa bez numeru i nazwa z nawiasem bez liczby zostają", () => {
  assert.deepEqual(numerujNazwy(["Strażnik"], ["Strażnik", "Wilk (stary)"]), ["Strażnik", "Wilk (stary)"]);
  assert.deepEqual(rozbijNazwe("Wilk (stary) (2)"), { nazwa: "Wilk (stary)", numer: 2 });
});
