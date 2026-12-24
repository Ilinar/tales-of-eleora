// Karty skutków obszarów w czacie: kto w obszarze co dostaje i jakie przyciski ma karta.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import {
  MOMENTY_SKUTKOW, rodzajSkutku, skutkiDoFlagi, maSkutki, skutkiZFlagi, maSkutkiRuchu, dotknieciPo, ruchWzgledemObszaru,
  punktyNaDrodze, SKUTKI_ZDOLNOSCI, skutkiZdolnosci, rodzajTestu, przyciskiSkutkow, OBSZARY_ZAKLEC
} from "../module/rules/obszary-skutki.mjs";
import { flagaObszaru } from "../module/rules/obszary.mjs";
import { SKRYPTY_ATUTOW, OBSZARY, STANY } from "../module/config.mjs";
import { TURY_KRWAWIENIA } from "../module/rules/krwawienie.mjs";

const TRESC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const wczytaj = plik => dokument(plik, rozbierz(fs.readFileSync(path.join(TRESC, plik), "utf8"))).system;
const lang = JSON.parse(fs.readFileSync(path.resolve(TRESC, "..", "lang", "pl.json"), "utf8"));

test("rodzaj skutku z jego pól", () => {
  assert.equal(rodzajSkutku({ efekt: true }), "efekt");
  assert.equal(rodzajSkutku({ zdejmij: "oslepienie" }), "zdejmij");
  assert.equal(rodzajSkutku({ stan: "zmrozenie", poziom: 1 }), "stan");
  assert.equal(rodzajSkutku({ obrazenia: 2, typ: "zatrucie" }), "obrazenia");
  assert.equal(rodzajSkutku({ test: "wola", trudnosc: 3 }), "test");
  assert.equal(rodzajSkutku({ opis: "Przypomnienie" }), "opis");
  // Pełny wpis z formularza (wszystkie pola puste) to brak skutku.
  assert.equal(rodzajSkutku({ efekt: false, stan: "", poziom: 1, tury: 0, obrazenia: 0, typ: "", test: "", trudnosc: 0, zdejmij: "", opis: " " }), null);
  assert.equal(rodzajSkutku(null), null);
});

test("skutki do flagi: puste wpisy i listy odpadają, raz zostaje tylko przy skutkach", () => {
  const pusty = { efekt: false, stan: "", poziom: 1, tury: 0, obrazenia: 0, typ: "", nieuniknione: false, test: "", trudnosc: 0, zdejmij: "", opis: "" };
  const zrodlo = Object.fromEntries(MOMENTY_SKUTKOW.map(m => [m, []]));
  assert.equal(skutkiDoFlagi(null), null);
  assert.equal(skutkiDoFlagi({ ...zrodlo, raz: true }), null);
  assert.equal(maSkutki({ ...zrodlo, wejscie: [pusty] }), false);
  assert.deepEqual(skutkiDoFlagi({ ...zrodlo, raz: true, wejscie: [{ ...pusty, efekt: true }, pusty],
    wyjscie: [{ ...pusty, zdejmij: "oslepienie" }], poczatekTuryEfektu: [{ ...pusty, stan: "unieruchomienie", opis: "Siła 5" }, { ...pusty, obrazenia: 3, typ: "zatrucie" }] }), {
    raz: true,
    wejscie: [{ efekt: true }],
    wyjscie: [{ zdejmij: "oslepienie" }],
    poczatekTuryEfektu: [{ stan: "unieruchomienie", poziom: 1, opis: "Siła 5" }, { obrazenia: 3, typ: "zatrucie" }]
  });
  assert.deepEqual(skutkiDoFlagi({ ruch: [{ test: "wola", trudnosc: 3, opis: "przed ruchem" }] }), { ruch: [{ test: "wola", trudnosc: 3, opis: "przed ruchem" }] });
});

test("flaga obszaru niesie skutki tylko, gdy są", () => {
  assert.equal("skutki" in flagaObszaru({ aktor: "Actor.a", rodzaj: "pyl" }), false);
  assert.equal("skutki" in flagaObszaru({ aktor: "Actor.a", rodzaj: "pyl", skutki: { wejscie: [] } }), false);
  assert.deepEqual(flagaObszaru({ aktor: "Actor.a", rodzaj: "pyl", skutki: { poczatekTury: [{ efekt: true }] } }).skutki, { poczatekTury: [{ efekt: true }] });
});

test("skutki z flagi: raz działa na wejście i ruch, nie na turę", () => {
  const f = { skutki: { raz: true, ruch: [{ efekt: true }], poczatekTury: [{ efekt: true }] }, dotknieci: ["Actor.b"] };
  assert.equal(skutkiZFlagi(f, "ruch", "Actor.a").length, 1);
  assert.equal(skutkiZFlagi(f, "ruch", "Actor.b").length, 0, "Żar: druga karta tej samej postaci nie przychodzi");
  assert.equal(skutkiZFlagi(f, "poczatekTury", "Actor.b").length, 1);
  assert.deepEqual(skutkiZFlagi(f, "wyjscie", "Actor.a"), []);
  assert.deepEqual(skutkiZFlagi({}, "wejscie"), []);
  assert.equal(maSkutkiRuchu(f), true);
  assert.equal(maSkutkiRuchu({ skutki: { poczatekTury: [{ efekt: true }] } }), false);
  assert.deepEqual(dotknieciPo(f, "Actor.a", ["wejscie", "ruch"]), ["Actor.b", "Actor.a"]);
  assert.equal(dotknieciPo(f, "Actor.b", ["ruch"]), null, "już zapisana");
  assert.equal(dotknieciPo(f, "Actor.a", ["wyjscie"]), null);
  assert.equal(dotknieciPo({ skutki: { ruch: [{ efekt: true }] } }, "Actor.a", ["ruch"]), null, "bez raz nic nie zapisuje");
});

test("ruch względem obszaru: wejście, ruch w środku, wyjście, przejście i powrót", () => {
  assert.deepEqual(ruchWzgledemObszaru([1], true), { wejscie: true, ruch: true, wyjscie: false });
  assert.deepEqual(ruchWzgledemObszaru([0], true), { wejscie: false, ruch: true, wyjscie: false });
  assert.deepEqual(ruchWzgledemObszaru([-1], false), { wejscie: false, ruch: false, wyjscie: true });
  assert.deepEqual(ruchWzgledemObszaru([1, 0, -1], false), { wejscie: true, ruch: true, wyjscie: true }, "przejście przez obszar");
  assert.deepEqual(ruchWzgledemObszaru([-1, 1], true), { wejscie: true, ruch: true, wyjscie: false }, "wyjście i powrót: nie ma czego zdejmować");
  assert.deepEqual(ruchWzgledemObszaru([], false), { wejscie: false, ruch: false, wyjscie: false });
});

test("punkty na drodze co krok, z końcami odcinków", () => {
  assert.deepEqual(punktyNaDrodze([{ x: 0, y: 0 }, { x: 200, y: 0 }], 50).map(p => p.x), [0, 50, 100, 150, 200]);
  assert.deepEqual(punktyNaDrodze([{ x: 0, y: 0 }, { x: 0, y: 0 }], 50), [{ x: 0, y: 0 }, { x: 0, y: 0 }]);
  const p = punktyNaDrodze([{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 75 }], 50);
  assert.deepEqual(p.at(-1), { x: 100, y: 75 });
  assert.ok(p.some(q => q.x === 100 && q.y === 0));
});

test("zdolności właścicieli obszarów: Dusząca Mieszanka w dwóch Pyłach, Topienie i Uchwyt Wody tylko na przeciwnika", () => {
  for (const [k, z] of Object.entries(SKUTKI_ZDOLNOSCI)) {
    assert.ok(SKRYPTY_ATUTOW[k], `${k}: skrypt`);
    assert.ok(MOMENTY_SKUTKOW.includes(z.moment), k);
    for (const r of z.rodzaje) assert.ok(OBSZARY[r], `${k}: ${r}`);
    if (z.warunek) assert.ok(lang.EL.Obszar.Skutki.warunek[k], `${k}: tekst warunku`);
    assert.ok(skutkiDoFlagi({ [z.moment]: z.skutki }), k);
  }
  for (const k of OBSZARY_ZAKLEC) assert.ok(OBSZARY[k], k);
  const pyl = (id, aktor = "Actor.cien") => ({ id, flaga: { aktor, rodzaj: "pyl", nazwa: `Pył ${id}` } });
  const cien = { "Actor.cien": { skrypty: [{ skrypt: "duszacaMieszanka", zrodlo: "Dusząca Mieszanka" }], wrog: true } };
  assert.deepEqual(skutkiZdolnosci([pyl("a")], cien, "poczatekTury"), [], "jeden Pył to za mało");
  const w = skutkiZdolnosci([pyl("a"), pyl("b"), pyl("c", "Actor.inny")], cien, "poczatekTury");
  assert.equal(w.length, 1);
  assert.deepEqual(w[0].obszary, ["Pył a", "Pył b"]);
  assert.deepEqual(w[0].skutki, [{ obrazenia: 3, typ: "obuchowe" }]);
  assert.deepEqual(skutkiZdolnosci([pyl("a"), pyl("b")], { "Actor.cien": { ...cien["Actor.cien"], wrog: false } }, "poczatekTury"), [], "sojusznik");
  assert.deepEqual(skutkiZdolnosci([pyl("a"), pyl("b")], cien, "koniecTury"), [], "inna chwila");
  const projekcja = { id: "p", flaga: { aktor: "Actor.mag", rodzaj: "zaklecieKolo", nazwa: "Fala" } };
  const mag = { "Actor.mag": { skrypty: [{ skrypt: "topienie" }, { skrypt: "uchwytWody" }], wrog: true } };
  assert.deepEqual(skutkiZdolnosci([projekcja], mag, "koniecTury").map(z => [z.skrypt, z.warunek]), [["topienie", true]]);
  assert.deepEqual(skutkiZdolnosci([projekcja], mag, "poczatekTury").map(z => z.skrypt), ["uchwytWody"]);
});

test("przyciski karty: efekt obszaru, stan, obrażenia, test, zdejmij i przypomnienie", () => {
  assert.equal(rodzajTestu("wola"), "atrybut");
  assert.equal(rodzajTestu("atletyka"), "umiejetnosc");
  assert.equal(rodzajTestu("nieMa"), null);
  const cel = { aktor: "Actor.b", nazwa: "Bandyta" };
  const nakladanie = [{ nazwa: "Pył z Szamury", klucz: "Item.pyl", aktor: "Actor.a", stany: [{ stan: "oslepienie", poziom: 1 }], cele: [] }];
  const p = przyciskiSkutkow([
    { efekt: true }, { stan: "unieruchomienie", poziom: 1, opis: "Siła 5" }, { obrazenia: 3, typ: "zatrucie" },
    { test: "wola", trudnosc: 3, opis: "przed ruchem" }, { zdejmij: "oslepienie" }, { opis: "Uwaga" }, { stan: "nieMa" }
  ], { cel, nazwa: "Pył z Szamury", aktor: "Actor.a", klucz: "obszar:r1", nakladanie });
  assert.equal(p.nakladanie.length, 3);
  assert.deepEqual(p.nakladanie[0].cele, [cel]);
  assert.equal(p.nakladanie[0].klucz, "Item.pyl", "efekt źródła: ten sam klucz, więc drugie nałożenie wymienia efekt");
  assert.ok(p.nakladanie.every(d => d.tylkoCele), "bez „Nałóż na siebie”");
  assert.equal(nakladanie[0].cele.length, 0, "dane obszaru zostają bez celu");
  const stan = p.nakladanie[1];
  assert.equal(stan.klucz, "obszar:r1:stan:unieruchomienie");
  assert.deepEqual(stan.stany, [{ stan: "unieruchomienie", poziom: 1, tury: TURY_KRWAWIENIA, silaUnieruchomienia: "opis" }]);
  assert.deepEqual(p.nakladanie[2].obrazenia, [{ typ: "zatrucie", wartosc: 3, nieuniknione: false, rosnie: false }]);
  assert.equal(p.nakladanie[2].klucz, "obszar:r1:obrazenia:2");
  assert.deepEqual(p.testy, [{ test: "wola", trudnosc: 3, opis: "przed ruchem", zrodlo: "Pył z Szamury" }]);
  assert.deepEqual(p.zdejmij, [{ stan: "oslepienie", klucze: ["Item.pyl"], zrodlo: "Pył z Szamury" }]);
  assert.deepEqual(p.opisy, ["Siła 5", "Uwaga"]);
  assert.deepEqual(przyciskiSkutkow([{ efekt: true }], { cel, nazwa: "X" }).nakladanie, [], "efekt bez danych obszaru: brak przycisku");
});

test("treść: Pyły, Oliwy i Żar mają skutki obszaru, archetypy mają skrypty", () => {
  const sniezny = wczytaj("receptury/pyly/pyl-sniezny.md");
  assert.deepEqual(skutkiDoFlagi(sniezny.skutkiObszaru), { poczatekTury: [{ efekt: true }] });
  const szamura = skutkiDoFlagi(wczytaj("receptury/oliwy/oliwa-z-szamury.md").skutkiObszaru);
  assert.deepEqual(szamura.wyjscie, [{ zdejmij: "oslepienie" }]);
  assert.deepEqual(szamura.wejscie, [{ efekt: true }]);
  assert.deepEqual(skutkiDoFlagi(wczytaj("receptury/pyly/pyl-z-szamury.md").skutkiObszaru).wyjscie, [{ zdejmij: "oslepienie" }]);
  const cykuta = skutkiDoFlagi(wczytaj("receptury/oliwy/oliwa-z-cykuty.md").skutkiObszaru);
  assert.deepEqual(cykuta.poczatekTuryEfektu, [{ stan: "unieruchomienie", poziom: 1, opis: "Siła 5" }, { obrazenia: 3, typ: "zatrucie" }]);
  const rusalka = skutkiDoFlagi(wczytaj("receptury/pyly/pyl-z-rusalki.md").skutkiObszaru);
  assert.equal(rusalka.wejscie.find(s => s.test)?.trudnosc, 3);
  assert.equal(skutkiDoFlagi(wczytaj("receptury/oliwy/oleum.md").skutkiObszaru), null, "Oleum podpala tylko trafione pole");
  for (const plik of fs.readdirSync(path.join(TRESC, "receptury/oliwy"))) {
    if (plik === "oleum.md") continue;
    const s = skutkiDoFlagi(wczytaj(`receptury/oliwy/${plik}`).skutkiObszaru);
    assert.deepEqual(s?.wejscie?.[0], { efekt: true }, plik);
    assert.deepEqual(s?.poczatekTury?.[0], { efekt: true }, plik);
  }
  const zar = wczytaj("dzika-magia/wstret/zar.md");
  assert.equal(zar.obszar.ksztalt, "kolo");
  assert.deepEqual(skutkiDoFlagi(zar.skutkiObszaru), { raz: true, ruch: [{ efekt: true }] });
  const cien = wczytaj("archetypy/alchemik/cien.md").poziomy;
  assert.equal(cien[6].skrypt, "duszacaMieszanka");
  assert.equal(cien[7].skrypt, "wysokieStezenie");
  const bc = wczytaj("archetypy/mag/blekitne-czarodziejki.md").poziomy;
  assert.equal(bc[3].skrypt, "topienie");
  assert.equal(bc[8].skrypt, "uchwytWody");
  for (const k of ["duszacaMieszanka", "wysokieStezenie", "topienie", "uchwytWody"]) assert.ok(lang.EL.Atut.skrypty[k], k);
  for (const k of Object.keys(STANY)) assert.ok(lang.EL.Stan[k]?.nazwa, k);
});

test("pola treści: zły zapis skutków zatrzymuje budowę z czytelnym błędem", () => {
  const blad = (yaml, wzor) => assert.throws(() => dokument("x.md", rozbierz(`---\ntyp: receptura\nnazwa: X\nrodzaj: pyl\n${yaml}\n---\n`)), wzor);
  blad("skutkiObszaru:\n  wejscie:\n    - stan: nieMa", /nieznany stan/);
  blad("skutkiObszaru:\n  wejscie:\n    - zdejmij: oslepienie", /tylko w liście „wyjscie”/);
  blad("skutkiObszaru:\n  potem:\n    - efekt: true", /nieznane pole „potem”/);
  blad("skutkiObszaru:\n  wejscie:\n    - test: nieMa", /atrybut albo umiejętność/);
  blad("skutkiObszaru:\n  raz: true", /choć jedną listę/);
});
