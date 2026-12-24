// Czas wolny (Okna): licznik akcji, Odpoczynek według strony, Opieka Medyczna i cechy plemion (partia 6.3).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { efektyAtutow, wierszePuliZAtutow } from "../module/rules/atuty.mjs";
import { skutekOdpoczynku } from "../module/rules/odpoczynek.mjs";
import {
  AKCJE_OKNA, POSZUKIWANIA, poAkcjiOkna, poOdpoczynku, nowyTydzien, noweOkno, bezPowtorzen, celeOkna, rozdzielLeczenie
} from "../module/rules/okno.mjs";
import { EFEKTY_ATUTOW, UMIEJETNOSCI } from "../module/config.mjs";

const plik = s => dokument(s, rozbierz(fs.readFileSync(new URL(`../content/${s}`, import.meta.url), "utf8")));
const lang = JSON.parse(fs.readFileSync(new URL("../lang/pl.json", import.meta.url), "utf8"));

test("akcja Okna: licznik, lista akcji i ostrzeżenie ponad limit", () => {
  const a = poAkcjiOkna(undefined, "relacje", 1);
  assert.deepEqual(a, { okno: { akcje: 1, odpoczynek: false, historia: ["relacje"] }, przekroczone: false });
  const b = poAkcjiOkna(a.okno, "poszukiwania", 1);
  assert.equal(b.okno.akcje, 2);
  assert.deepEqual(b.okno.historia, ["relacje", "poszukiwania"]);
  assert.equal(b.przekroczone, true);
  assert.equal(poAkcjiOkna(a.okno, "poszukiwania", 2).przekroczone, false);
  // Akcja, która się nie liczy (MG pozwolił, A co u ciebie?): nic się nie zmienia.
  assert.deepEqual(poAkcjiOkna(a.okno, "poszukiwania", 1, { liczy: false }), { okno: a.okno, przekroczone: false });
  // Stare albo zepsute dane.
  assert.deepEqual(poAkcjiOkna({ akcje: "x", historia: [null, "praca"] }, "praca").okno, { akcje: 1, odpoczynek: false, historia: ["praca", "praca"] });
});

test("Odpoczynek w tygodniu, nowy tydzień i nowe Okno", () => {
  const p = poOdpoczynku({ akcje: 1, historia: ["relacje"] });
  assert.deepEqual(p, { okno: { akcje: 1, odpoczynek: true, historia: ["relacje"] }, kolejny: false });
  assert.equal(poOdpoczynku(p.okno).kolejny, true);
  assert.deepEqual(nowyTydzien(p.okno), { akcje: 0, odpoczynek: false, historia: ["relacje"] });
  assert.deepEqual(noweOkno(), { akcje: 0, odpoczynek: false, historia: [] });
});

test("cele testu akcji Okna: Niespokojna dusza tylko bez powtórzeń, Plotkowanie osobno", () => {
  assert.equal(bezPowtorzen([], "relacje"), true);
  assert.equal(bezPowtorzen(["relacje", "praca"], "poszukiwania"), true);
  assert.equal(bezPowtorzen(["relacje", "praca"], "praca"), false);
  assert.deepEqual(celeOkna({ historia: ["relacje"] }, "poszukiwania"), ["okno", "oknoBezPowtorzen"]);
  assert.deepEqual(celeOkna({ historia: ["poszukiwania"] }, "poszukiwania", { plotkowanie: true }), ["okno", "plotkowanie"]);
  assert.deepEqual(celeOkna({ historia: ["poszukiwania"] }, "odpoczynek"), ["odpoczynek"]);
  // Każdy cel Okna jest celem efektu `pula` i ma etykietę w okienku atutu.
  for (const c of ["okno", "oknoBezPowtorzen", "odpoczynek", "plotkowanie"]) {
    assert.ok(EFEKTY_ATUTOW.pula.cele.includes(c), c);
    assert.ok(lang.EL.Atut.cel[c], c);
  }
  for (const k of AKCJE_OKNA) assert.ok(lang.EL.Okno.akcje[k], k);
  for (const [k, u] of Object.entries(POSZUKIWANIA)) {
    assert.ok(UMIEJETNOSCI[u], u);
    assert.ok(lang.EL.Okno.poszukiwania[k] && lang.EL.Okno.poszukiwaniaTrudnosc[k], k);
  }
});

test("Odpoczynek według strony: najpierw Wyleczone magicznie, Zatrucie o sukcesy", () => {
  assert.deepEqual(skutekOdpoczynku({ fizyczne: 5, magia: 2, zatrucie: 3 }, { sukcesy: 3, premia: 0 }),
    { fizyczne: 4, magia: 0, zatrucie: 0, zMagii: 2, zFizycznych: 1, zZatrucia: 3 });
  // Premia maści dochodzi do leczenia Zdrowia, nie Zatrucia.
  assert.deepEqual(skutekOdpoczynku({ fizyczne: 5, magia: 0, zatrucie: 4 }, { sukcesy: 1, premia: 2 }),
    { fizyczne: 2, magia: 0, zatrucie: 3, zMagii: 0, zFizycznych: 3, zZatrucia: 1 });
  assert.deepEqual(skutekOdpoczynku({ fizyczne: 1, magia: 0, zatrucie: 0 }, { sukcesy: 4, premia: 0 }),
    { fizyczne: 0, magia: 0, zatrucie: 0, zMagii: 0, zFizycznych: 1, zZatrucia: 0 });
});

test("Opieka Medyczna: sukcesy do rozdzielenia między pacjentów", () => {
  assert.deepEqual(rozdzielLeczenie(3, []), { rozdane: 0, zostalo: 3 });
  assert.deepEqual(rozdzielLeczenie(3, [1, 1]), { rozdane: 2, zostalo: 1 });
  assert.deepEqual(rozdzielLeczenie(2, [2, 1]), { rozdane: 3, zostalo: 0 });
  assert.deepEqual(rozdzielLeczenie(-1, [0]), { rozdane: 0, zostalo: 0 });
});

test("cechy plemion w testach akcji Okna: Współpraca, Niespokojna dusza, A co u ciebie?", () => {
  const efekty = nazwa => efektyAtutow([{ name: nazwa, system: plik(`plemiona/${nazwa.toLowerCase()}.md`).system }]).filter(e => !e.opcja);
  const leo = wierszePuliZAtutow(efekty("Leorianie"), ["test", "okno"]);
  assert.deepEqual(leo.map(w => [w.etykieta, w.wartosc, w.aktywne]), [["Leorianie: Współpraca", 1, false]]);
  assert.deepEqual(wierszePuliZAtutow(efekty("Leorianie"), ["odpoczynek"]), []);
  const tur = efekty("Turianie");
  assert.deepEqual(wierszePuliZAtutow(tur, ["okno", "oknoBezPowtorzen"]).map(w => [w.etykieta, w.wartosc]), [["Turianie: Niespokojna dusza", 1]]);
  assert.deepEqual(wierszePuliZAtutow(tur, ["okno"]), []);
  const rz = efekty("Rzeczniacy");
  assert.deepEqual(wierszePuliZAtutow(rz, ["test", "odpoczynek"]).map(w => [w.etykieta, w.wartosc, w.aktywne]), [["Rzeczniacy: A co u ciebie?", -2, false]]);
  assert.deepEqual(wierszePuliZAtutow(rz, ["test", "okno", "plotkowanie"]).map(w => w.wartosc), [-2]);
});

test("teksty cech plemion ze strony: Kości Brawury i Trochę boli", () => {
  const leo = fs.readFileSync(new URL("../content/plemiona/leorianie.md", import.meta.url), "utf8");
  assert.match(leo, /Postać może mieć maksymalnie trzy Kości Brawury, które odnawiają się po każdej akcji Odpoczynku\./);
  const pan = fs.readFileSync(new URL("../content/plemiona/panorianie.md", import.meta.url), "utf8");
  assert.match(pan, /Raz na okno w czasie Odpoczynku możesz wykonać okno Pracy\./);
});
