// Zapis akcji Okna na karcie: limit trzech tygodni, wynik po rzucie, poprzednie Okna.
import { test } from "node:test";
import assert from "node:assert/strict";
import { limitDziennika, dopiszAkcje, zmienWynikAkcji, poprzednieOkna, dziennikNaKarte } from "../module/rules/dziennik-okna.mjs";

const wpis = (id, zmiany = {}) => ({ id, akcja: "praca", nazwa: "Praca", wynik: "1 sukces", poprzednie: false, liczy: true, wybor: { rodzaj: "walki" }, ...zmiany });

test("limit: trzy tygodnie akcji i trzy darmowe Odpoczynki", () => {
  assert.equal(limitDziennika(1), 6);
  assert.equal(limitDziennika(2), 9);
  assert.equal(limitDziennika(undefined), 6);
});

test("dopisanie: najstarsze ponad limit odpadają, także z poprzednich Okien", () => {
  let d = [];
  for (let i = 1; i <= 8; i++) d = dopiszAkcje(d, wpis(`w${i}`), 1);
  assert.deepEqual(d.map(w => w.id), ["w3", "w4", "w5", "w6", "w7", "w8"]);
  assert.equal(dopiszAkcje(undefined, wpis("a"), 1).length, 1);
});

test("zmiana wyniku: tylko wskazany wpis, bez zmian null", () => {
  const d = [wpis("a"), wpis("b")];
  assert.deepEqual(zmienWynikAkcji(d, "b", "4 sukcesy").map(w => w.wynik), ["1 sukces", "4 sukcesy"]);
  assert.equal(zmienWynikAkcji(d, "b", "1 sukces"), null);
  assert.equal(zmienWynikAkcji(d, "x", "4 sukcesy"), null);
  assert.equal(zmienWynikAkcji(undefined, undefined, ""), null);
});

test("Nowe Okno i widok karty: od najnowszych, „Powtórz” tylko z zapamiętanym wyborem", () => {
  const d = [...poprzednieOkna([wpis("a")]), wpis("b", { wybor: {} }), wpis("c")];
  const k = dziennikNaKarte(d);
  assert.deepEqual(k.teraz.map(w => [w.id, w.powtorz]), [["c", true], ["b", false]]);
  assert.deepEqual(k.poprzednie.map(w => w.id), ["a"]);
});
