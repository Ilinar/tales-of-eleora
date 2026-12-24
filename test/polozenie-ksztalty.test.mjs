import { test } from "node:test";
import assert from "node:assert/strict";
import { naLiniiMiedzy, wStozku, mijaneNaDrodze, polaDrogiObok, poSzarzy, ruchWZasiegu, wyjscieZZasiegu, wyborZNazwy,
  pasujeWybor } from "../module/rules/polozenie.mjs";

const p = (x, y) => ({ x, y, w: 1, h: 1 });
const siatka = { typ: "kwadrat", metryNaPole: 1 };

test("linia strzału: postacie między atakującym a celem, nie za celem", () => {
  const inne = [p(2, 0), p(5, 0), p(2, 2)];
  assert.deepEqual(naLiniiMiedzy(p(0, 0), p(4, 0), inne), [p(2, 0)]);
});

test("stożek: w stronę celu, w zasięgu metrów", () => {
  assert.equal(wStozku(p(0, 0), p(1, 0), p(2, 0), 2, siatka), true);
  assert.equal(wStozku(p(0, 0), p(1, 0), p(3, 0), 2, siatka), false);
  assert.equal(wStozku(p(0, 0), p(1, 0), p(-1, 0), 2, siatka), false);
});

test("droga: mijane postacie i pola obok", () => {
  const droga = [p(0, 0), p(1, 0), p(2, 0)];
  assert.deepEqual(mijaneNaDrodze(droga, [p(2, 1), p(5, 5)], siatka), [0]);
  assert.equal(polaDrogiObok(droga, p(1, 1), siatka), 2);
});

test("Szarża: 5 m, z Trofeum z Dzika 3 m", () => {
  assert.equal(poSzarzy(5), true);
  assert.equal(poSzarzy(4), false);
  assert.equal(poSzarzy(3, { krotka: true }), true);
});

test("ruch w zasięgu i wyjście z zasięgu", () => {
  assert.equal(ruchWZasiegu([false, true]), true);
  assert.equal(ruchWZasiegu([true]), false);
  assert.equal(wyjscieZZasiegu([true, true, false]), true);
  assert.equal(wyjscieZZasiegu([false, true]), false);
});

test("wybór z nazwy atutu i dopasowanie (Lęk przed rodzajem broni)", () => {
  assert.equal(wyborZNazwy("Lęk przed rodzajem broni (Topory)"), "topory");
  assert.equal(wyborZNazwy("Lęk przed Magią"), "");
  assert.equal(pasujeWybor("topory", ["Topór bojowy"]), true);
  assert.equal(pasujeWybor("łuki", ["Łuk"]), true);
  assert.equal(pasujeWybor("miecze", ["Topór"]), false);
});
