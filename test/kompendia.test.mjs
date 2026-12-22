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

test("folder atutu w kompendium: rodzaj z nazwą z lang/pl.json, podfolder Szkół Fechtunku", async () => {
  const { folderAtutu } = await import("../tools/build-packs.mjs");
  assert.deepEqual(folderAtutu("pozytywna"), { klucz: "atuty/rodzaj/pozytywna", nazwa: "Cechy pozytywne" });
  assert.deepEqual(folderAtutu("bojowa"), { klucz: "atuty/rodzaj/bojowa", nazwa: "Zdolności bojowe" });
  assert.deepEqual(folderAtutu("magiczna"), { klucz: "atuty/rodzaj/magiczna", nazwa: "Zdolności magiczne" });
  assert.deepEqual(folderAtutu("bojowa", "szkoly-fechtunku"), { klucz: "atuty/szkoly-fechtunku", nazwa: "Szkoły Fechtunku" });
  assert.equal(folderAtutu("nieznany").nazwa, "nieznany");
});

test("folder bestii: grupa z podfolderu, a plik w bestiariusz/ według typu bestii", async () => {
  const { folderBestii } = await import("../tools/build-packs.mjs");
  assert.deepEqual(folderBestii("odmience"), { klucz: "bestiariusz/odmience", nazwa: "Odmieńce" });
  assert.deepEqual(folderBestii("", "Psowate"), { klucz: "bestiariusz/psowate", nazwa: "Psowate" });
  assert.equal(folderBestii("", "Smoki"), null);
  assert.deepEqual(folderBestii("smoki"), { klucz: "bestiariusz/smoki", nazwa: "smoki" });
});
