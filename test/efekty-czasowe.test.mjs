import { test } from "node:test";
import assert from "node:assert/strict";
import { maCzasowy, poTurze, celeNakladania, efektyRzucajacego } from "../module/rules/efekty-czasowe.mjs";
import { efektyAtutow, premieStatystyk } from "../module/rules/atuty.mjs";

test("efekt na 2 tury: znika po drugiej turze celu", () => {
  const po1 = poTurze({ tury: 2 });
  assert.deepEqual(po1, { tury: 1, swiezy: false });
  assert.equal(poTurze(po1), "minal");
  assert.equal(poTurze({ tury: 0 }), "bezZmian", "0 = bez limitu");
});

test("efekt nałożony w swojej turze nie traci tej tury", () => {
  const po1 = poTurze({ tury: 1, swiezy: true });
  assert.deepEqual(po1, { tury: 1, swiezy: false });
  assert.equal(poTurze(po1), "minal");
});

test("cele: tylko po udanym teście, wygranym sporze albo trafieniu", () => {
  const cele = [{ aktor: "A", nazwa: "A" }, { aktor: "B", nazwa: "B" }];
  assert.equal(celeNakladania({ zdany: true }, cele).length, 2);
  assert.equal(celeNakladania({ zdany: false }, cele).length, 0);
  assert.deepEqual(celeNakladania({ zdany: true, spor: [{ aktor: "A", wygrany: false }, { aktor: "B", wygrany: true }] }, cele).map(c => c.aktor), ["B"]);
  assert.deepEqual(celeNakladania({ zdany: true, atak: [{ aktor: "A", trafiony: true }] }, cele).map(c => c.aktor), ["A"]);
});

test("efekt −4 Obrony liczy się jak atut, wyłączony nie działa", () => {
  const efekt = aktywna => ({ name: "Klątwa", type: "efekt", system: { aktywna, efekty: [{ rodzaj: "statystyka", cel: "obrona", wartosc: -4 }] } });
  assert.deepEqual(premieStatystyk(efektyAtutow([efekt(true), efekt(false)])), { obrona: -4 });
  assert.equal(maCzasowy({ efekty: [], stany: [] }), false);
  assert.equal(maCzasowy({ efekty: [], stany: [{ stan: "krwawienie", poziom: 1 }] }), true);
  assert.equal(maCzasowy(undefined), false);
});

test("mnożnik atrybutu liczy się z rzucającego i zapisuje jako stała wartość", () => {
  const e = (wartosc, naPoziom = "") => ({ rodzaj: "statystyka", cel: "obrona", wartosc, naPoziom });
  assert.deepEqual(efektyRzucajacego([e(-1, "charyzma"), e(-4), e(2, "sila")], { charyzma: 3, sila: 0 }), [e(-3), e(-4)]);
});
