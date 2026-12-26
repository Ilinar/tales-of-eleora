/** Taniec Ostrzy i inne zamiany umiejętności w oknie testu; kości z Pocisku. */
import test from "node:test";
import assert from "node:assert/strict";
import { rozpiszZamiane, rozstrzygnijZamiany, sumaPuli, zamianyNaPoczatek } from "../module/rules/pule.mjs";
import { kosciPocisku } from "../module/rules/arkana.mjs";

const zamiana = (aktywne, wartosc = 3) => rozpiszZamiane({ etykieta: "Taniec Ostrzy", wartosc, aktywne, wyklucza: "zamiana" }, {
  klucz: "a", zwykla: 5, atrybut: { etykieta: "Intuicja", wartosc: 4 }, umiejetnosc: { etykieta: "Występy", wartosc: 3 },
  bonus: { etykieta: "Bonus", wartosc: 0 }, reszta: "Reszta" });
const okno = (aktywne, wartosc) => [{ etykieta: "Zręczność", wartosc: 3, zastepowany: true }, { etykieta: "Broń Lekka", wartosc: 2, zastepowany: true },
  { etykieta: "Celowanie", wartosc: 1 }, ...zamiana(aktywne, wartosc)];
const widoczne = w => rozstrzygnijZamiany(w).filter(x => !x.ukryty).map(x => x.etykieta);

test("zaznaczony Taniec Ostrzy: Intuicja i Występy zamiast Zręczności i Broni Lekkiej, ta sama liczba kości co z różnicą", () => {
  assert.deepEqual(widoczne(okno(true)), ["Celowanie", "Taniec Ostrzy", "Intuicja", "Występy", "Reszta"]);
  assert.equal(sumaPuli(okno(true)), 5 + 1 + 3);
  // Bez innych różnic nie ma wiersza „Reszta”.
  assert.deepEqual(widoczne(okno(true, 2)), ["Celowanie", "Taniec Ostrzy", "Intuicja", "Występy"]);
  assert.equal(sumaPuli(okno(true, 2)), 5 + 1 + 2);
});

test("odznaczony Taniec Ostrzy: zwykły atak", () => {
  assert.deepEqual(widoczne(okno(false)), ["Zręczność", "Broń Lekka", "Celowanie", "Taniec Ostrzy"]);
  assert.equal(sumaPuli(okno(false)), 6);
});

test("wiersze zamiany stoją zaraz za zwykłym atrybutem i umiejętnością", () => {
  assert.deepEqual(zamianyNaPoczatek(okno(true, 2)).map(w => w.etykieta), ["Zręczność", "Broń Lekka", "Taniec Ostrzy", "Intuicja", "Występy", "Celowanie"]);
  const bez = [{ etykieta: "Siła", wartosc: 1 }];
  assert.equal(zamianyNaPoczatek(bez), bez);
});

test("Pocisk: kość za każde jego Wzmocnienie, także z nieudanego słowa i z kilku Pocisków", () => {
  assert.equal(kosciPocisku([{ nazwa: "Ogień", wzmocnienia: 3 }, { nazwa: "Pocisk", wzmocnienia: 2 }]), 2);
  assert.equal(kosciPocisku([{ nazwa: "pocisk", wzmocnienia: 1, udany: false }, { nazwa: "Pocisk", wzmocnienia: 2 }]), 3);
  assert.equal(kosciPocisku([{ nazwa: "Pocisk" }]), 0);
  assert.equal(kosciPocisku(), 0);
});

test("Okrzyk: dwie zamiany Blefu z różnych źródeł nie sumują się", () => {
  // Klucze jak w walka/testy.mjs → wierszeZamianyUmiejetnosci: osobne dla zwykłej zamiany i zamiany w Okrzyku.
  const z = (klucz, etykieta, aktywne) => rozpiszZamiane({ etykieta, wartosc: 1, aktywne, wyklucza: "zamiana" }, {
    klucz, zwykla: 5, atrybut: { etykieta: "Intuicja", wartosc: 3 }, umiejetnosc: { etykieta: "Występy", wartosc: 3 }, bonus: { etykieta: "Bonus", wartosc: 0 }, reszta: "Reszta" });
  const w = [{ etykieta: "Charyzma", wartosc: 3, zastepowany: true }, { etykieta: "Blef", wartosc: 2, zastepowany: true },
    ...z("blef:test:0", "Sobowtór", false), ...z("blef:okrzyk:0", "Minstrel", true)];
  assert.equal(sumaPuli(w), 6);
});
