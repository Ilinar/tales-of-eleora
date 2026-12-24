import { test } from "node:test";
import assert from "node:assert/strict";
import { obrazeniaRzucajacego, obrazeniaDlaCelu, celeNakladania, obrazeniaNakladane } from "../module/rules/efekty-czasowe.mjs";
import { obrazeniaZPremia, oddajePremie, zaczepienieBezZnaku } from "../module/rules/efekty-rodzaje.mjs";
import { podniesienieKrwawienia } from "../module/rules/krwawienie.mjs";
import { warunekPamieci } from "../module/rules/pamiec.mjs";
import { nakladaniePoTrafieniu } from "../module/rules/skrypty.mjs";
import { wlaczWarunki } from "../module/rules/atuty.mjs";
import { WARUNKI_GDY, SKRYPTY_ATUTOW } from "../module/config.mjs";
import { dokument } from "../tools/pola.mjs";

test("Rozerwanie: obrażenia razy atrybut używającego (naPoziom)", () => {
  assert.deepEqual(obrazeniaRzucajacego([{ typ: "fizyczne", wartosc: 1, naPoziom: "sila", nieuniknione: true }], { sila: 4 }),
    [{ typ: "fizyczne", wartosc: 4, nieuniknione: true }]);
  assert.deepEqual(obrazeniaRzucajacego([{ typ: "obuchowe", wartosc: 2 }], { sila: 4 }), [{ typ: "obuchowe", wartosc: 2 }]);
});

test("Litania Świętego Ognia i Krwawe Gusła: obrażenia razy poziom stanu celu sprzed nałożenia", () => {
  const ogien = [{ typ: "fizyczne", wartosc: 1, zaStanCelu: "podpalenie", nieuniknione: true }];
  assert.deepEqual(obrazeniaDlaCelu(ogien, { podpalenie: 3 }), [{ typ: "fizyczne", wartosc: 3, nieuniknione: true }]);
  // Cel bez Podpalenia nic nie dostaje (pozycja z 0 odpada przy liczeniu).
  assert.deepEqual(obrazeniaNakladane(obrazeniaDlaCelu(ogien, {})).obrazenia, []);
  // Premia do obrażeń zaklęć (Animusz) dochodzi raz, a nie mnoży się przez poziom; bez stanu też nic.
  const zPremia = obrazeniaZPremia(ogien, 1);
  assert.equal(zPremia[0].wartosc, 1);
  assert.equal(zPremia[0].dodatek, 1);
  assert.equal(obrazeniaDlaCelu(zPremia, { podpalenie: 2 })[0].wartosc, 3);
  assert.equal(obrazeniaDlaCelu(zPremia, {})[0].wartosc, 0);
});

test("Rozszarpanie wilka: 3 obrażenia tylko przy celu z 3 poziomami Krwawienia", () => {
  const lista = [{ typ: "fizyczne", wartosc: 3, gdyStanCelu: "krwawienie", gdyPoziomCelu: 3 }];
  assert.deepEqual(obrazeniaDlaCelu(lista, { krwawienie: 2 }), []);
  assert.deepEqual(obrazeniaDlaCelu(lista, { krwawienie: 3 }), [{ typ: "fizyczne", wartosc: 3 }]);
});

test("Rozszarpanie wilka: Krwawienie rośnie zamiast nowego, przy 3 poziomach nic", () => {
  assert.equal(podniesienieKrwawienia([], 1), null);
  assert.deepEqual(podniesienieKrwawienia([{ id: "a", poziom: 1, tury: 2 }, { id: "b", poziom: 1, tury: 3 }], 1), { id: "b", poziom: 2 });
  assert.deepEqual(podniesienieKrwawienia([{ id: "a", poziom: 2, tury: 3 }], 1), { id: "a", poziom: 3 });
  assert.deepEqual(podniesienieKrwawienia([{ id: "a", poziom: 3, tury: 3 }], 1), { pelne: true });
  assert.deepEqual(podniesienieKrwawienia([{ id: "a", poziom: 2, tury: 3 }, { id: "b", poziom: 1, tury: 1 }], 1), { pelne: true });
});

test("Trofeum z Rysia: warunek pamięci „max” (mniej niż 3 użycia w walce)", () => {
  const w = WARUNKI_GDY.trofeumRysia.pamiec;
  const pamiec = ile => ({ zdarzenia: { walka: { ile: { "uzycie:trofeum z rysia": ile }, kolejnosc: { "uzycie:trofeum z rysia": ile } } } });
  assert.equal(warunekPamieci(null, {}, w), true);
  assert.equal(warunekPamieci(pamiec(2), {}, w), true);
  assert.equal(warunekPamieci(pamiec(3), {}, w), false);
});

test("Wybicie z rytmu: „Nałóż” tylko na trafionego Oznaczonego", () => {
  assert.deepEqual(nakladaniePoTrafieniu([{ skrypt: "nalozNaOznaczonym", id: "x", zrodlo: "Wybicie z rytmu" }]),
    [{ skrypt: "nalozNaOznaczonym", id: "x", zrodlo: "Wybicie z rytmu", oznaczony: true }]);
  assert.ok(SKRYPTY_ATUTOW.nalozNaOznaczonym);
  const cele = [{ aktor: "A" }, { aktor: "B" }];
  const atak = [{ aktor: "A", trafiony: true, oznaczony: true }, { aktor: "B", trafiony: true, oznaczony: false }];
  assert.deepEqual(celeNakladania({ zdany: true, atak, oznaczony: true }, cele), [{ aktor: "A" }]);
  assert.deepEqual(celeNakladania({ zdany: true, atak }, cele), cele);
});

test("Analiza Bitewna: pozycja odznaczona, gdy premia jest u sojusznika", () => {
  const efekt = { rodzaj: "pula", cel: "obrona", wartosc: 2, zawsze: false, gdy: "premiaNieOddana", zrodlo: "Analiza Bitewna" };
  assert.equal(wlaczWarunki([efekt], { premiaNieOddana: true })[0].zawsze, true);
  assert.equal(wlaczWarunki([efekt], { premiaNieOddana: false })[0].zawsze, false);
  assert.equal(oddajePremie([efekt], "Analiza Bitewna"), true);
  assert.equal(oddajePremie([efekt], "Chirurgiczna Precyzja"), false);
  assert.ok(WARUNKI_GDY.premiaNieOddana);
});

test("Zaczepienie w Znaku: ostrzeżenie tylko przy Alokacji Na Siebie i celu bez Znaku", () => {
  const kroki = [{ nazwa: "Ognisty Pocisk" }, { nazwa: "Na Siebie" }];
  assert.equal(zaczepienieBezZnaku(kroki, false), true);
  assert.equal(zaczepienieBezZnaku(kroki, true), false);
  assert.equal(zaczepienieBezZnaku([{ nazwa: "Ognisty Pocisk" }], false), false);
});

test("Pola obrażeń efektu nakładanego: naPoziom, zaStanCelu, gdyStanCelu i podnosi przy Krwawieniu", () => {
  const plik = czasowy => dokument("atuty/proba.md", { naglowek: { typ: "cecha", nazwa: "Próba", czasowy }, opis: "" });
  const d = plik({ obrazenia: [{ typ: "fizyczne", wartosc: 3, gdyStanCelu: "krwawienie", gdyPoziomCelu: 3 },
    { typ: "fizyczne", wartosc: 1, zaStanCelu: "podpalenie" }, { typ: "fizyczne", wartosc: 1, naPoziom: "sila" }],
  stany: [{ stan: "krwawienie", podnosi: true }] });
  const c = d.system.czasowy;
  assert.equal(c.obrazenia[0].gdyPoziomCelu, 3);
  assert.equal(c.obrazenia[1].zaStanCelu, "podpalenie");
  assert.equal(c.obrazenia[2].naPoziom, "sila");
  assert.equal(c.stany[0].podnosi, true);
  assert.throws(() => plik({ obrazenia: [{ typ: "fizyczne", naPoziom: "sila", zaStanCelu: "podpalenie" }] }), /naPoziom.*zaStanCelu/);
  assert.throws(() => plik({ stany: [{ stan: "powalenie", podnosi: true }] }), /podnosi/);
});

test("Prowadzący do Celu: darmowe Celowanie kładzie 1 znacznik i 1 więcej za każde Wzmocnienie", async () => {
  const { pomnozEfekt, rosnie } = await import("../module/rules/efekty-czasowe.mjs");
  const { pozycjaDarmowa } = await import("../module/rules/zdolnosci.mjs");
  const d = { efekty: [{ rodzaj: "darmowe", cel: "celowanie", wartosc: 1, rosnie: true }] };
  assert.equal(rosnie(d), true);
  assert.equal(pomnozEfekt(d, 0).efekty[0].wartosc, 1);
  assert.equal(pomnozEfekt(d, 2).efekty[0].wartosc, 3);
  assert.equal(pomnozEfekt(d, 2).efekty[0].rosnie, undefined);
  assert.equal(pozycjaDarmowa({ cel: "celowanie", wartosc: 3 }, "Prowadzący do Celu").ile, 3);
  assert.equal(pozycjaDarmowa({ cel: "celowanie", wartosc: 1 }, "X").ile, undefined);
  assert.equal(pozycjaDarmowa({ cel: "atak", wartosc: 3 }, "X").ile, undefined);
  const plik = dokument("wiara/blogoslawienstwa/proba.md", { naglowek: { typ: "modlitwa", nazwa: "Próba", rodzajZaklecia: "swiatla", poziom: 3,
    czasowy: { tury: 1, efekty: [{ darmowe: "celowanie", rosnie: true }] } }, opis: "" });
  assert.equal(plik.system.czasowy.efekty[0].rosnie, true);
  assert.throws(() => dokument("wiara/blogoslawienstwa/proba.md", { naglowek: { typ: "modlitwa", nazwa: "Próba", rodzajZaklecia: "swiatla", poziom: 3,
    czasowy: { tury: 1, efekty: [{ darmowe: "atak", rosnie: true }] } }, opis: "" }), /rosnie/);
});
