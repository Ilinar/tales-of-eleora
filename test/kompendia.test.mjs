import { test } from "node:test";
import assert from "node:assert/strict";
import { kompendium } from "../module/kompendia.mjs";

test("kompendium: najpierw system, potem moduł z treścią, brak → null", () => {
  const packs = new Map([
    ["tales-of-eleora.akcje", "akcje systemu"],
    ["tales-of-eleora-core.bron", "broń z modułu"],
    ["inny-modul.bron", "obca broń"]
  ]);
  assert.equal(kompendium("akcje", packs), "akcje systemu");
  assert.equal(kompendium("bron", packs), "broń z modułu");
  assert.equal(kompendium("atuty", packs), null);
});
