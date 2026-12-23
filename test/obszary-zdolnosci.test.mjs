// Zdolności z obszarem na mapie (etap 8.3 i 8.5): Pył i Oliwy Cienia, Piromana i Mazari, stożki i linie.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { ZDOLNOSCI_Z_OBSZAREM, metryZSukcesow, recepturyPodReka, celeTanca } from "../module/rules/obszary-zdolnosci.mjs";
import { limitCelowAtaku } from "../module/rules/atuty.mjs";
import { SKRYPTY_ATUTOW, OBSZARY, CELE_OBSZAROW } from "../module/config.mjs";

const TRESC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const wczytaj = plik => dokument(plik, rozbierz(fs.readFileSync(path.join(TRESC, plik), "utf8"))).system;
const t = (x, y) => ({ x, y, w: 1, h: 1 });
const kwadrat = { typ: "kwadrat", metryNaPole: 1 };

test("długość stożka i linii z sukcesów", () => {
  assert.equal(metryZSukcesow(3), 3);
  assert.equal(metryZSukcesow(0), 0);
  assert.equal(metryZSukcesow(-2), 0);
  assert.equal(metryZSukcesow(5, 2), 2, "Język Płomieni: 1 m za każde 2 sukcesy");
  assert.equal(metryZSukcesow(1, 2), 0);
  assert.equal(metryZSukcesow("4", 0), 4, "zero sukcesów na metr liczy się jak 1");
});

test("zdolności ze stożkiem i linią mają obszar, umiejętność i źródło efektu", () => {
  for (const [klucz, z] of Object.entries(ZDOLNOSCI_Z_OBSZAREM)) {
    assert.ok(OBSZARY[z.obszar], `${klucz}: obszar`);
    assert.ok(z.umiejetnosc, `${klucz}: umiejętność`);
    assert.ok(z.receptura || z.preparat, `${klucz}: receptura albo preparat`);
    assert.ok(SKRYPTY_ATUTOW[klucz], `${klucz}: skrypt w config`);
  }
  assert.equal(ZDOLNOSCI_Z_OBSZAREM.zioniecie.obszar, "stozek");
  assert.equal(ZDOLNOSCI_Z_OBSZAREM.jezykPlomieni.obszar, "linia");
});

test("Zawsze pod ręką: bez rzucanych preparatów, z Bombą Dymną także Pył", () => {
  const r = rodzaj => ({ name: rodzaj, system: { rodzaj } });
  const lista = [r("pyl"), r("raca"), r("petarda"), r("oliwa")];
  const bez = recepturyPodReka(lista).map(x => x.name);
  assert.ok(!bez.includes("pyl") && !bez.includes("raca") && !bez.includes("petarda"));
  assert.ok(bez.includes("oliwa"), "Oliwa nie jest rzucana");
  const z = recepturyPodReka(lista, { pyl: true }).map(x => x.name);
  assert.ok(z.includes("pyl"), "Bomba Dymna dodaje Pył");
  assert.ok(!z.includes("raca") && !z.includes("petarda"), "inne rzucane dalej wymagają Ataku");
});

test("cele Tańca Motyla: w Pyle, w zasięgu broni, bez sojuszników", () => {
  const zetony = [
    { token: "a", P: t(1, 0), strona: -1 },
    { token: "b", P: t(0, 1), strona: 1 },
    { token: "c", P: t(3, 0), strona: -1 },
    { token: "d", P: t(1, 1), strona: -1 }
  ];
  const wPyle = new Set(["a", "b", "c"]);
  assert.deepEqual(celeTanca(zetony, { A: t(0, 0), siatka: kwadrat, zasieg: 1, wPyle, strona: 1 }), ["a"]);
  assert.deepEqual(celeTanca(zetony, { A: t(0, 0), siatka: kwadrat, zasieg: 3, wPyle, strona: 1 }), ["a", "c"], "dłuższy zasięg");
  assert.deepEqual(celeTanca(zetony, { A: t(0, 0), siatka: kwadrat, zasieg: 1, wPyle, strona: 0 }), ["a", "b"], "neutralny atakuje wszystkich");
  assert.equal(limitCelowAtaku({ skrypt: "taniecMotyla" }), Infinity);
});

test("nowe skrypty są w config", () => {
  for (const k of ["bombaDymna", "ostrzePylu", "proszenie", "taniecMotyla", "zioniecie", "trujacyRzyg", "jezykPlomieni", "wybuchSalamandry"])
    assert.ok(SKRYPTY_ATUTOW[k]?.etykieta, k);
  for (const c of ["obszarOliwy", "czasOliwy", "czasPylu"]) assert.ok(CELE_OBSZAROW.includes(c), c);
});

test("treść: Cień, Piroman i Mazari mają skrypty i premie obszarów na właściwych poziomach", () => {
  const cien = wczytaj("archetypy/alchemik/cien.md").poziomy;
  assert.equal(cien[1].skrypt, "bombaDymna");
  assert.equal(cien[4].skrypt, "ostrzePylu");
  assert.equal(cien[6].czasowy?.nazwa, "Dusząca Mieszanka");
  assert.deepEqual(cien[6].czasowy.obrazenia.map(o => [o.typ, o.wartosc]), [["obuchowe", 3]]);

  const piro = wczytaj("archetypy/alchemik/piroman.md").poziomy;
  const premia = (p, cel) => p.efekty?.find(e => e.rodzaj === "statystyka" && e.cel === cel)?.wartosc;
  assert.equal(premia(piro[2], "obszarOliwy"), 1, "Rozlanie");
  assert.equal(piro[4].skrypt, "zioniecie");
  assert.equal(premia(piro[7], "czasOliwy"), 1, "Niegasnące Płomienie");
  assert.equal(premia(piro[8], "obszarOliwy"), 1, "Pożar");

  const drogi = Object.fromEntries(wczytaj("archetypy/alchemik/mazari.md").drogi.map(d => [d.nazwa, d.poziomy]));
  const poziom = (droga, nr) => drogi[droga].find(p => p.poziom === nr) ?? {};
  assert.equal(premia(poziom("Motyl", 1), "czasPylu"), 1, "Tatuaż Motyla");
  assert.equal(poziom("Motyl", 3).skrypt, "proszenie");
  assert.equal(poziom("Motyl", 7).skrypt, "taniecMotyla");
  assert.equal(poziom("Salamandra", 5).skrypt, "jezykPlomieni");
  assert.equal(poziom("Salamandra", 10).skrypt, "wybuchSalamandry");
  assert.equal(poziom("Żaba", 10).skrypt, "trujacyRzyg");
});
