// Test ciągły w oknie testu (partia 6.4 w docs/PODRECZNIK-STAN.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { postepCiaglego, doliczPoZmianie, testyCiagleNa, stanKartyCiaglego } from "../module/rules/ciagly.mjs";
import { przedmiotNaPlik } from "../tools/import-tresci.mjs";
import { IKONY_PRZEDMIOTOW } from "../module/config.mjs";

const czytaj = s => fs.readFileSync(new URL(`../${s}`, import.meta.url), "utf8");

test("postęp testu ciągłego: suma rośnie o sukcesy, cel osiągnięty od sumy równej celowi", () => {
  assert.deepEqual(postepCiaglego({ suma: 7, cel: 15 }, 4), { suma: 11, dodane: 4, osiagniety: false });
  assert.deepEqual(postepCiaglego({ suma: 11, cel: 15 }, 4), { suma: 15, dodane: 4, osiagniety: true });
  // Krytyczna porażka (0 sukcesów) i ujemne liczby nic nie zabierają.
  assert.deepEqual(postepCiaglego({ suma: 3, cel: 15 }, 0), { suma: 3, dodane: 0, osiagniety: false });
  assert.deepEqual(postepCiaglego({ suma: 3, cel: 15 }, -2), { suma: 3, dodane: 0, osiagniety: false });
  assert.equal(postepCiaglego({ suma: 0, cel: 0 }, 5).osiagniety, false);
});

test("sukcesy zmienione po rzucie: karta dopisuje tylko różnicę", () => {
  assert.deepEqual(doliczPoZmianie(4, 6), { doliczone: 6, roznica: 2 });
  assert.deepEqual(doliczPoZmianie(6, 6), { doliczone: 6, roznica: 0 });
  assert.deepEqual(doliczPoZmianie(0, -1), { doliczone: 0, roznica: 0 });
  assert.deepEqual(doliczPoZmianie(3, 1), { doliczone: 1, roznica: -2 });
});

test("stan karty próby: cofnięta i zaczęta od nowa nic nie dopisują", () => {
  const c = { sumaPrzed: 7, doliczone: 4, cel: 11 };
  assert.deepEqual(stanKartyCiaglego(c), { dodane: 4, razem: 11, osiagniety: true });
  assert.deepEqual(stanKartyCiaglego({ ...c, cofniete: true }), { dodane: 0, razem: 7, osiagniety: false });
  assert.deepEqual(stanKartyCiaglego({ ...c, odNowa: true }), { dodane: 0, razem: 0, osiagniety: false });
});

test("pole „Dolicz do testu ciągłego”: tylko testy ciągłe na ten sam test", () => {
  const przedmioty = [
    { id: "a", type: "ciagly", system: { test: "u:wiedza" } },
    { id: "b", type: "ciagly", system: { test: "a:sila" } },
    { id: "c", type: "przedmiot", system: { test: "u:wiedza" } }
  ];
  assert.deepEqual(testyCiagleNa(przedmioty, "u:wiedza").map(i => i.id), ["a"]);
  assert.deepEqual(testyCiagleNa(przedmioty, "u:blef"), []);
});

test("nowy rodzaj przedmiotu jest we wszystkich listach rodzajów", () => {
  const system = JSON.parse(czytaj("system.json"));
  const lang = JSON.parse(czytaj("lang/pl.json"));
  const wejscie = czytaj("module/tales-of-eleora.mjs");
  const modele = wejscie.slice(wejscie.indexOf("CONFIG.Item.dataModels"), wejscie.indexOf("};", wejscie.indexOf("CONFIG.Item.dataModels")));
  for (const typ of Object.keys(system.documentTypes.Item)) {
    assert.match(modele, new RegExp(`\\b${typ}: [A-Z]\\w+Data\\b`), `model danych: ${typ}`);
    assert.ok(lang.TYPES.Item[typ], `nazwa w lang: ${typ}`);
    // Import treści zna każdy rodzaj: zapisuje go do content/ albo pomija z wyjaśnieniem.
    try {
      const w = przedmiotNaPlik({ name: "X", type: typ, system: {} });
      assert.ok(!w.pominiety?.includes("nie ma w Podręczniku"), `import treści: ${typ}`);
    } catch (e) {
      assert.doesNotMatch(e.message, /nie ma w Podręczniku/, `import treści: ${typ}`);
    }
  }
  assert.equal(system.documentTypes.Item.ciagly.htmlFields[0], "opis");
  assert.ok(IKONY_PRZEDMIOTOW.ciagly);
  // Ramka na zakładce Postać tworzy test ciągły, a karta bestii go nie pokazuje.
  assert.match(czytaj("templates/actor/postac.hbs"), /data-action="itemUtworz" data-typ="ciagly"/);
  assert.doesNotMatch(czytaj("templates/actor/bestia.hbs"), /ciagly/);
});

test("import treści pomija test ciągły z wyjaśnieniem", () => {
  const w = przedmiotNaPlik({ name: "Szukanie w bibliotece", type: "ciagly", system: { test: "u:wiedza", cel: 15 } });
  assert.match(w.pominiety, /test ciągły/);
});
