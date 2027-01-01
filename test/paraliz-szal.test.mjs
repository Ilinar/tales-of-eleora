// Paraliż zabiera Akcje i Reakcje, a Szał chroni przed Przerażeniem (zasady walki, „Stany”).
import { test } from "node:test";
import assert from "node:assert/strict";
import { pulaTury, zuzywaDzialanie } from "../module/rules/pochodne.mjs";
import { stanyOdporne } from "../module/rules/efekty-rodzaje.mjs";

test("pulaTury: zwykła tura, Oszołomienie, Tura Zaskoczenia i Paraliż", () => {
  assert.deepEqual(pulaTury(), { akcje: 2, reakcje: 1 });
  assert.deepEqual(pulaTury({ akcje: 3, reakcje: 2 }), { akcje: 3, reakcje: 2 }, "limity bestii i atutów");
  assert.deepEqual(pulaTury({ oszolomienie: true }), { akcje: 1, reakcje: 1 });
  assert.deepEqual(pulaTury({ limitAkcji: 1, limitReakcji: 1, reakcje: 2 }), { akcje: 1, reakcje: 1 });
  assert.deepEqual(pulaTury({ limitAkcji: 0, limitReakcji: 0, oszolomienie: true }), { akcje: 0, reakcje: 0 });
  assert.deepEqual(pulaTury({ akcje: 3, paraliz: true, oszolomienie: true }), { akcje: 0, reakcje: 0 });
});

test("zuzywaDzialanie: tylko spadek licznika", () => {
  const s = { akcje: { wartosc: 2 }, reakcje: { wartosc: 1 } };
  assert.equal(zuzywaDzialanie(s, { akcje: 1 }), true);
  assert.equal(zuzywaDzialanie(s, { reakcje: 0 }), true);
  assert.equal(zuzywaDzialanie(s, { akcje: 2, reakcje: 2 }), false);
  assert.equal(zuzywaDzialanie(s, {}), false);
});

test("Szał chroni przed Przerażeniem, a przed innymi stanami nie", () => {
  assert.deepEqual(stanyOdporne({ szal: 1 }, "przerazenie"), ["szal"]);
  assert.deepEqual(stanyOdporne({ szal: 1 }, "paraliz"), []);
  assert.deepEqual(stanyOdporne({ szal: 0, paraliz: 1 }, "przerazenie"), []);
});
