// Skutki Okrzyków po nałożeniu i po trafieniu: Zagubienie, Rozbrojenie, Dorżnięcie, Podtrzymanie.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { SKRYPTY_ATUTOW } from "../module/config.mjs";
import { skutkiOkrzyku, podtrzymaneEfekty, zdarzenieOkrzykuNa, okrzykiNaCeluWTurze, ZAGUBIENIE_MAX, ROZBROJENIE_OKRZYKI } from "../module/rules/okrzyki.mjs";
import { zapiszZdarzenia, ileZdarzen, kluczTury, kluczRundy, potrzebujePamieci } from "../module/rules/pamiec.mjs";

const TRESC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const tresc = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, sciezka), "utf8")));
const s = (skrypt, zrodlo = skrypt) => ({ skrypt, zrodlo });

test("Zagubienie: Osłabienie równe liczbie twoich Okrzyków, najwyżej 3, i tylko rośnie", () => {
  const sk = [s("zagubienie", "Zagubienie")];
  assert.deepEqual(skutkiOkrzyku(sk, { twoje: 2 }).oslabienie, { zrodlo: "Zagubienie", ile: 2, poziom: 2 });
  assert.deepEqual(skutkiOkrzyku(sk, { twoje: 2, oslabienie: 1 }).oslabienie, { zrodlo: "Zagubienie", ile: 1, poziom: 2 });
  assert.equal(skutkiOkrzyku(sk, { twoje: 5 }).oslabienie.poziom, ZAGUBIENIE_MAX);
  assert.equal(skutkiOkrzyku(sk, { twoje: 1, oslabienie: 2 }).oslabienie, null, "nie zmniejsza");
  assert.equal(skutkiOkrzyku([], { twoje: 3 }).oslabienie, null);
});

test("Rozbrojenie: 4 różne Okrzyki dają Oszołomienie, gdy go jeszcze nie ma", () => {
  const sk = [s("rozbrojenie", "Rozbrojenie")];
  assert.deepEqual(skutkiOkrzyku(sk, { rozne: ROZBROJENIE_OKRZYKI }).oszolomienie, { zrodlo: "Rozbrojenie" });
  assert.equal(skutkiOkrzyku(sk, { rozne: 3 }).oszolomienie, null);
  assert.equal(skutkiOkrzyku(sk, { rozne: 4, oszolomiony: true }).oszolomienie, null);
});

test("Dorżnięcie: dwa różne twoje Okrzyki w tej turze na tej postaci, raz na turę", () => {
  const sk = [s("dorzniecie", "Dorżnięcie")];
  const w = { id: "w", round: 1, turn: 0, started: true };
  const k = { tura: kluczTury(w), runda: kluczRundy(w) };
  let p = { walka: "w" };
  const licznik = (z, okres) => ileZdarzen(p, z, okres, k);
  const nazwy = ["Groźba", "Obelga!"];
  p = zapiszZdarzenia(p, [zdarzenieOkrzykuNa("Actor.c", "Groźba"), zdarzenieOkrzykuNa("Actor.c", "groźba")], k);
  assert.equal(okrzykiNaCeluWTurze(nazwy, licznik, "Actor.c"), 1, "ten sam Okrzyk dwa razy to jeden");
  p = zapiszZdarzenia(p, [zdarzenieOkrzykuNa("Actor.c", "Obelga")], k);
  assert.equal(okrzykiNaCeluWTurze(nazwy, licznik, "Actor.c"), 2);
  assert.equal(okrzykiNaCeluWTurze(nazwy, licznik, "Actor.d"), 0, "inna postać");
  assert.equal(okrzykiNaCeluWTurze(nazwy, (z, o) => ileZdarzen(p, z, o, { tura: "inna" }), "Actor.c"), 0, "następna tura");
  assert.deepEqual(skutkiOkrzyku(sk, { wTurze: 2 }).dorzniecie, { zrodlo: "Dorżnięcie" });
  assert.equal(skutkiOkrzyku(sk, { wTurze: 2, bylo: true }).dorzniecie, null);
  assert.equal(skutkiOkrzyku(sk, { wTurze: 1 }).dorzniecie, null);
});

test("Sojusznik nie dostaje żadnego skutku", () => {
  const sk = [s("zagubienie"), s("rozbrojenie"), s("dorzniecie"), s("pognebienie")];
  assert.deepEqual(skutkiOkrzyku(sk, { twoje: 3, rozne: 4, wTurze: 2, sojusznik: true }), { oslabienie: null, oszolomienie: null, dorzniecie: null, pognebienie: null });
  assert.deepEqual(skutkiOkrzyku([s("pognebienie", "Pognębienie")], { twoje: 1 }).pognebienie, { zrodlo: "Pognębienie" });
});

test("Podtrzymanie: twoje aktywne efekty z liczbą tur trwają o turę dłużej", () => {
  const twoje = ["Actor.h.Item.a"];
  const efekty = [{ id: "1", klucz: "Actor.h.Item.a", tury: 1 }, { id: "2", klucz: "Actor.x.Item.a", tury: 1 },
    { id: "3", klucz: "Actor.h.Item.a", tury: 0 }, { id: "4", klucz: "Actor.h.Item.a", tury: 2, aktywna: false }];
  assert.deepEqual(podtrzymaneEfekty(efekty, twoje), [{ _id: "1", "system.tury": 2 }]);
});

test("Skrypty w konfiguracji i w treści; Dorżnięcie i Podtrzymanie zapisują pamięć walki", () => {
  for (const k of ["zagubienie", "rozbrojenie", "dorzniecie", "podtrzymanie"]) assert.ok(SKRYPTY_ATUTOW[k], k);
  assert.equal(potrzebujePamieci([], [s("dorzniecie")]), true);
  assert.equal(potrzebujePamieci([], [s("podtrzymanie")]), true);
  const w = tresc("archetypy/herold/wichrzyciel.md").system.poziomy;
  assert.deepEqual([w[3].skrypt, w[4].skrypt, w[9].skrypt], ["zagubienie", "podtrzymanie", "rozbrojenie"]);
  assert.equal(tresc("archetypy/herold/oprawca.md").system.poziomy[8].skrypt, "dorzniecie");
});
