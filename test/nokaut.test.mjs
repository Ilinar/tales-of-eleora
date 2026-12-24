// Celowanie na wszystkich przeciwnikach i wiadomość po nokaucie (partia 4.10h w docs/PODRECZNIK-STAN.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { SKRYPTY_ATUTOW } from "../module/config.mjs";
import { wrogowie, stronaNastawienia } from "../module/rules/polozenie.mjs";
import { wrodzyUczestnicy, dzialaniaPoNokaucie, reakcjePoNokaucie, celowanieDoZrobienia } from "../module/rules/nokaut.mjs";

const TRESC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const tresc = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, sciezka), "utf8")));
const poziom = (plik, n) => tresc(plik).system.poziomy[n - 1];
const skrypt = (s, zrodlo = s) => ({ skrypt: s, zrodlo, id: "" });

test("strona z nastawienia: ukryty liczy się jak wrogi, neutralny nie ma wrogów", () => {
  assert.equal(stronaNastawienia(1), 1);
  assert.equal(stronaNastawienia(-1), -1);
  assert.equal(stronaNastawienia(-2), -1);
  assert.equal(stronaNastawienia(0), 0);
  assert.equal(stronaNastawienia(undefined), 0);
  const inni = [{ n: "wrog", disposition: -1 }, { n: "ukryty", disposition: -2 }, { n: "neutralny", disposition: 0 }, { n: "sojusznik", disposition: 1 }];
  assert.deepEqual(wrogowie(1, inni).map(x => x.n), ["wrog", "ukryty"]);
  assert.deepEqual(wrogowie(-1, inni).map(x => x.n), ["sojusznik"]);
  assert.deepEqual(wrogowie(0, inni), []);
  assert.deepEqual(wrogowie(1, [{ d: -1 }], x => x.d), [{ d: -1 }]);
});

test("Mistrzowska Szermierka: wrodzy uczestnicy bez ukrytych, pokonanych i powtórzonego żetonu", () => {
  const u = (token, nastawienie, o = {}) => ({ token, aktor: `A.${token}`, nazwa: token, img: "", nastawienie, ...o });
  const lista = [u("wilk", -1), u("wilk", -1), u("ukryty", -1, { ukryty: true }), u("trup", -1, { pokonany: true }),
    u("kupiec", 0), u("druh", 1), u("cien", -2)];
  assert.deepEqual(wrodzyUczestnicy(1, lista).map(c => c.token), ["wilk", "cien"]);
  assert.deepEqual(Object.keys(wrodzyUczestnicy(1, lista)[0]).sort(), ["aktor", "img", "nazwa", "token"]);
  assert.deepEqual(wrodzyUczestnicy(-1, lista).map(c => c.token), ["druh"]);
  assert.deepEqual(wrodzyUczestnicy(0, lista), []);
  // Bez żetonu (gra bez mapy): jeden wpis na aktora.
  assert.equal(wrodzyUczestnicy(1, [u("", -1), u("", -1)]).length, 1);
});

test("działania po nokaucie: własny atak daje wszystkie, atak towarzysza tylko Znikające", () => {
  const skrypty = [skrypt("znikajace", "Znikające"), skrypt("zmyslZabojcy", "Zmysł Zabójcy"), skrypt("postrachBitwy", "Postrach Bitwy"), skrypt("kleszcze")];
  const wlasne = dzialaniaPoNokaucie(skrypty);
  assert.deepEqual(wlasne.map(d => d.skrypt), ["postrachBitwy", "zmyslZabojcy", "znikajace"]);
  assert.deepEqual(wlasne.map(d => d.przycisk), ["okazyjny", "celowanie", ""]);
  assert.equal(wlasne[0].zrodlo, "Postrach Bitwy");
  assert.equal(reakcjePoNokaucie(wlasne), 1);
  const odTowarzysza = dzialaniaPoNokaucie(skrypty, { towarzysz: true });
  assert.deepEqual(odTowarzysza.map(d => d.skrypt), ["znikajace"]);
  assert.equal(reakcjePoNokaucie(odTowarzysza), 0);
  assert.deepEqual(dzialaniaPoNokaucie([skrypt("kleszcze")]), []);
  assert.deepEqual(dzialaniaPoNokaucie(undefined), []);
});

test("skrypty partii 4.10h są w config i na właściwych poziomach treści", () => {
  for (const s of ["mistrzowskaSzermierka", "postrachBitwy", "zmyslZabojcy", "znikajace"]) assert.ok(SKRYPTY_ATUTOW[s]?.etykieta, s);
  assert.equal(poziom("archetypy/wojownik/fechmistrz.md", 10).skrypt, "mistrzowskaSzermierka");
  assert.equal(poziom("archetypy/wojownik/berserker.md", 10).skrypt, "postrachBitwy");
  assert.equal(poziom("archetypy/wladca-bestii/pan-kotow.md", 6).skrypt, "znikajace");
  const zabojca = poziom("archetypy/lotr/zabojca.md", 9);
  assert.equal(zabojca.skrypt, "zmyslZabojcy");
  // Przycisk „Celowanie na wszystkich” zastępuje darmowe Celowanie na jeden cel.
  assert.ok(!(zabojca.efekty ?? []).some(e => e.rodzaj === "darmowe"));
});

test("Celowanie na wszystkich po nokaucie działa raz: drugi raz znacznik „zrobione” je blokuje", () => {
  const dane = { aktor: "Actor.z", przyciski: [{ przycisk: "okazyjny", zrodlo: "Postrach Bitwy" }, { przycisk: "celowanie", zrodlo: "Zmysł Zabójcy" }] };
  assert.deepEqual(celowanieDoZrobienia(dane, []), { zrodlo: "Zmysł Zabójcy" });
  assert.equal(celowanieDoZrobienia(dane, ["celowanie"]), null);
  assert.equal(celowanieDoZrobienia({ przyciski: [{ przycisk: "okazyjny" }] }, []), null, "wiadomość bez tego przycisku");
  assert.equal(celowanieDoZrobienia(null), null);
});

test("Mistrzowska Szermierka: nieprzytomny wróg nie dostaje Celowania", () => {
  const u = (token, reszta = {}) => ({ token, aktor: `Actor.${token}`, nazwa: token, nastawienie: -1, ...reszta });
  assert.deepEqual(wrodzyUczestnicy(1, [u("a"), u("b", { nieprzytomny: true }), u("c", { pokonany: true })]).map(w => w.token), ["a"]);
});
