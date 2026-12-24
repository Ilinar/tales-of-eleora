// Atak Okazyjny z karty po ataku i obronie (partia 4.10i w docs/PODRECZNIK-STAN.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { SKRYPTY_ATUTOW } from "../module/config.mjs";
import { okazjeObroncy, okazjeAtakujacego, atakiOkazyjne, PROG_FINTY } from "../module/rules/skrypty.mjs";
import { wynikCelu } from "../module/czat/karty.mjs";

const TRESC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const tresc = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, sciezka), "utf8")));
const poziom = (plik, n) => tresc(plik).system.poziomy[n - 1];
const skrypt = (s, zrodlo = s) => ({ skrypt: s, zrodlo, id: "" });

test("okazje atakującego: Wściekły Atak i Mistrz Wojny tylko po akcji Ataku, Przygotowany Atak po Przygotowaniu właściciela", () => {
  const skrypty = [skrypt("wscieklyAtak", "Wściekły Atak"), skrypt("finta", "Finta"), skrypt("mistrzWojny", "Mistrz Wojny")];
  assert.deepEqual(okazjeAtakujacego(skrypty, { aktor: "A", akcjaAtaku: true }), [
    { skrypt: "wscieklyAtak", zrodlo: "Wściekły Atak", kto: "A" },
    { skrypt: "finta", zrodlo: "Finta", kto: "A" },
    { skrypt: "mistrzWojny", zrodlo: "Mistrz Wojny", kto: "A" }]);
  // Atak Okazyjny albo atak za Reakcję: tylko Finta.
  assert.deepEqual(okazjeAtakujacego(skrypty, { aktor: "A" }).map(o => o.skrypt), ["finta"]);
  const wl = (uuid, przygotowanie) => ({ uuid, przygotowanie, skrypty: [skrypt("przygotowanyAtak", "Przygotowany Atak")] });
  assert.deepEqual(okazjeAtakujacego([], { aktor: "Pies", wlasciciele: [wl("Pan", true), wl("Inny", false)] }),
    [{ skrypt: "przygotowanyAtak", zrodlo: "Przygotowany Atak", kto: "Pan" }]);
  assert.deepEqual(okazjeAtakujacego([], { aktor: "A", akcjaAtaku: true }), []);
});

test("okazje obrońcy: Riposta, Odpowiedź po Zasłonie i Karcenie przy Komendzie Broń się", () => {
  const obronca = [skrypt("riposta", "Riposta"), skrypt("odpowiedz", "Odpowiedź")];
  assert.deepEqual(okazjeObroncy(obronca, [], { obronca: "O" }), [{ skrypt: "riposta", zrodlo: "Riposta", kto: "O" }]);
  assert.deepEqual(okazjeObroncy(obronca, [], { obronca: "O", zaslona: true }).map(o => o.skrypt), ["riposta", "odpowiedz"]);
  // Bez uuid obrońcy (stary zapis) nikt nie atakuje.
  assert.deepEqual(okazjeObroncy(obronca, []), []);
  const wlasciciele = [[skrypt("karcenie", "Karcenie")], [skrypt("karcenie", "Karcenie")]];
  assert.deepEqual(okazjeObroncy([], wlasciciele, { obronca: "Pies", wlasciciele: ["P1", "P2"], bronSie: ["P2"] }),
    [{ skrypt: "karcenie", zrodlo: "Karcenie", kto: "P2" }]);
  assert.deepEqual(okazjeObroncy([], wlasciciele, { obronca: "Pies", wlasciciele: ["P1", "P2"] }), []);
});

test("przyciski Ataku Okazyjnego zależą od wyniku ataku i obrony", () => {
  const A = { okazjeAtakujacego: [{ skrypt: "wscieklyAtak", zrodlo: "Wściekły Atak", kto: "A" }, { skrypt: "finta", zrodlo: "Finta", kto: "A" },
    { skrypt: "mistrzWojny", zrodlo: "Mistrz Wojny", kto: "A" }] };
  // Trafienie: Wściekły Atak na cel, Mistrz Wojny na wskazanego.
  assert.deepEqual(atakiOkazyjne(A, [], true, { celowaniePrzed: 3 }), [
    { przeciw: "cel", zrodlo: "Wściekły Atak", kto: "A" }, { przeciw: "dowolny", zrodlo: "Mistrz Wojny", kto: "A" }]);
  // Chybienie z 2 Celowania: Wściekły Atak i Finta razem w jednym przycisku.
  assert.deepEqual(atakiOkazyjne(A, [], false, { celowaniePrzed: PROG_FINTY }), [{ przeciw: "cel", zrodlo: "Wściekły Atak, Finta", kto: "A" }]);
  assert.deepEqual(atakiOkazyjne(A, [], false, { celowaniePrzed: 1 }), [{ przeciw: "cel", zrodlo: "Wściekły Atak", kto: "A" }]);
  const pies = { okazjeAtakujacego: [{ skrypt: "przygotowanyAtak", zrodlo: "Przygotowany Atak", kto: "Pan" }] };
  assert.deepEqual(atakiOkazyjne(pies, [], true), [{ przeciw: "cel", zrodlo: "Przygotowany Atak", kto: "Pan" }]);
  assert.deepEqual(atakiOkazyjne(pies, [], false), []);

  const okazje = [{ skrypt: "riposta", zrodlo: "Riposta", kto: "O" }, { skrypt: "odpowiedz", zrodlo: "Odpowiedź", kto: "O" },
    { skrypt: "kontratak", zrodlo: "Kontratak" }, { skrypt: "karcenie", zrodlo: "Karcenie", kto: "P" }];
  assert.deepEqual(atakiOkazyjne({}, okazje, false, { reakcja: "unik" }), [
    { przeciw: "atakujacy", zrodlo: "Riposta, Odpowiedź", kto: "O" }, { przeciw: "atakujacy", zrodlo: "Kontratak" },
    { przeciw: "atakujacy", zrodlo: "Karcenie", kto: "P" }]);
  // Riposta tylko po udanym Uniku; Odpowiedź i Karcenie zawsze.
  assert.deepEqual(atakiOkazyjne({}, okazje, true, { reakcja: "unik" }).map(o => o.zrodlo), ["Odpowiedź", "Kontratak", "Karcenie"]);
  assert.deepEqual(atakiOkazyjne({}, okazje, false, { reakcja: "parowanie" }).map(o => o.zrodlo), ["Odpowiedź", "Kontratak", "Karcenie"]);
});

test("karta ataku: Finta z Celowania zapisanego przy celu, Riposta z reakcji obrońcy", () => {
  const atak = { bron: { obrazenia: 4, typ: "fizyczne", rodzaje: [] }, efekty: { okazjeAtakujacego: [{ skrypt: "finta", zrodlo: "Finta", kto: "A" }] }, cele: [] };
  const obrona = { sukcesy: 5, pancerz: 0, odpornosc: 0, ochrona: {}, reakcja: "unik", okazje: [{ skrypt: "riposta", zrodlo: "Riposta", kto: "O" }] };
  assert.deepEqual(wynikCelu({ atak }, { obrona, celowaniePrzed: 2 }, { sukcesy: 1 }).okazje, [
    { przeciw: "cel", zrodlo: "Finta", kto: "A" }, { przeciw: "atakujacy", zrodlo: "Riposta", kto: "O" }]);
  assert.deepEqual(wynikCelu({ atak }, { obrona: { ...obrona, reakcja: "obrona" } }, { sukcesy: 1 }).okazje, undefined);
});

test("skrypty partii 4.10i są w config i na właściwych poziomach treści", () => {
  for (const s of ["wscieklyAtak", "finta", "mistrzWojny", "riposta", "odpowiedz", "karcenie", "przygotowanyAtak"]) assert.ok(SKRYPTY_ATUTOW[s]?.etykieta, s);
  assert.equal(poziom("archetypy/wojownik/berserker.md", 3).skrypt, "wscieklyAtak");
  assert.equal(poziom("archetypy/wojownik/fechmistrz.md", 3).skrypt, "finta");
  assert.equal(poziom("archetypy/wojownik/_archetyp.md", 10).skrypt, "mistrzWojny");
  assert.equal(poziom("archetypy/lotr/zawadiaka.md", 3).skrypt, "riposta");
  assert.equal(poziom("archetypy/wojownik/zbrojny.md", 3).skrypt, "odpowiedz");
  assert.equal(poziom("archetypy/wladca-bestii/psubrat.md", 4).skrypt, "karcenie");
  assert.equal(poziom("archetypy/wladca-bestii/psubrat.md", 8).skrypt, "przygotowanyAtak");
});
