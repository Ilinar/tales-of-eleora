import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pasujeDoFrazy } from "../module/rules/lista.mjs";
import { KOMPENDIA_DO_WYBORU } from "../module/config.mjs";

const czytaj = plik => JSON.parse(readFileSync(new URL(`../${plik}`, import.meta.url), "utf8"));

test("pasujeDoFrazy: wielkość liter i polskie znaki nie mają znaczenia", () => {
  assert.ok(pasujeDoFrazy("Groźba", "groz"));
  assert.ok(pasujeDoFrazy("Łuk Długi", "luk dlugi"));
  assert.ok(pasujeDoFrazy("Luk", "Łuk"));
  assert.ok(!pasujeDoFrazy("Groźba", "obelga"));
});

test("pasujeDoFrazy: słowa w dowolnej kolejności, pusta fraza pasuje zawsze", () => {
  assert.ok(pasujeDoFrazy("Antidotum Mikstury · Poziom 1 mikstura", "mikstura anti"));
  assert.ok(!pasujeDoFrazy("Antidotum Mikstury · Poziom 1 mikstura", "mikstura maść"));
  assert.ok(pasujeDoFrazy("Szabla", ""));
  assert.ok(pasujeDoFrazy("Szabla", "  "));
});

test("KOMPENDIA_DO_WYBORU: każde kompendium jest w module z treścią, a okno ma tytuł", () => {
  const packs = czytaj("core/module.json").packs.map(p => p.name);
  const tytuly = czytaj("lang/pl.json").EL.Rozwoj.wybierz;
  for (const [typ, { pack }] of Object.entries(KOMPENDIA_DO_WYBORU)) {
    assert.ok(packs.includes(pack), pack);
    assert.ok(tytuly[typ], typ);
  }
});
