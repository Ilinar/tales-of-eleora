// Darmowe działania z plemienia: Dziki Ruch (partia 4.10g w docs/PODRECZNIK-STAN.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { zdolnosciPostaci, grupujZdolnosci } from "../module/rules/zdolnosci.mjs";
import { WYCZERPANIE, wyczerpaniePoUzyciu } from "../module/rules/wyczerpanie.mjs";
import { poTurze } from "../module/rules/efekty-czasowe.mjs";

const TRESC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const tresc = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, sciezka), "utf8")));

test("Wyczerpanie: każde użycie dodaje poziom Zmęczenia i odnawia czas do końca następnej tury", () => {
  const pierwsze = wyczerpaniePoUzyciu(null);
  assert.deepEqual(pierwsze, { stany: [{ stan: "zmeczenie", poziom: 1 }], tury: 1, swiezy: true, koniec: "turaCelu" });
  const drugie = wyczerpaniePoUzyciu({ stany: [{ stan: "zmeczenie", poziom: 1 }], tury: 1, swiezy: false });
  assert.equal(drugie.stany[0].poziom, 2);
  assert.equal(drugie.swiezy, true);
  // Poza swoją turą (śledzi, nie blokuje): koniec z końcem najbliższej tury postaci.
  assert.equal(wyczerpaniePoUzyciu(null, { wTurze: false }).swiezy, false);
  // Użyte w swojej turze: ta tura się nie liczy, efekt mija z końcem następnej.
  const poPierwszej = poTurze(pierwsze);
  assert.deepEqual(poPierwszej, { tury: 1, swiezy: false });
  assert.equal(poTurze(poPierwszej), "minal");
  assert.equal(WYCZERPANIE.klucz, "wyczerpanie");
});

test("Dziki Ruch z plemienia jest na liście reakcji, także z cechy do wyboru", () => {
  const turianie = tresc("plemiona/turianie.md");
  const plemie = { id: "p", name: turianie.name, type: "plemie", system: turianie.system };
  const { reakcje } = grupujZdolnosci(zdolnosciPostaci({ items: [plemie] }));
  const dziki = reakcje.find(z => z.nazwa === "Dziki Ruch");
  assert.ok(dziki);
  assert.equal(dziki.wywolanie, "akcjaZaReakcje");
  assert.equal(dziki.koszt.rodzaj, "reakcja");
  assert.equal(dziki.zrodlo, "Turianie");

  const rzeczniacy = tresc("plemiona/rzeczniacy.md");
  const opcja = rzeczniacy.system.wybory[0].opcje.find(o => o.nazwa === "Dziki Ruch (Turianin)");
  assert.deepEqual(opcja.efekty.map(e => [e.rodzaj, e.cel, e.nazwa]), [["darmowe", "akcjaZaReakcje", "Dziki Ruch"]]);
  // Cechy do wyboru nie ma w samym plemieniu: bez niej plemię nie daje tej pozycji.
  const bezOpcji = zdolnosciPostaci({ items: [{ id: "r", name: "Rzeczniacy", type: "plemie", system: rzeczniacy.system }] });
  assert.ok(!bezOpcji.some(z => z.nazwa === "Dziki Ruch"));
  const cecha = { id: "c", name: opcja.nazwa, type: "cecha", system: { opis: opcja.opis, efekty: opcja.efekty } };
  assert.ok(grupujZdolnosci(zdolnosciPostaci({ items: [cecha] })).reakcje.some(z => z.nazwa === "Dziki Ruch" && z.wywolanie === "akcjaZaReakcje"));
});
