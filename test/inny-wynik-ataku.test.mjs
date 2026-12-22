// Inny wynik ataku (partia 2.2 w docs/PODRECZNIK-STAN.md): obrażenia z obrony dla atakującego, przekierowanie,
// Przebicia zamiast obrażeń, podwójne Przebicia i kilka broni miotanych.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { kontraObroncy, obrazeniaKontry, przekierowanieObroncy, wierszeWynikuAtaku, KARA_SKRZYDEL } from "../module/rules/skrypty.mjs";
import { policzWiersz } from "../module/rules/atuty.mjs";
import { wynikCelu } from "../module/czat/karty.mjs";

const TRESC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const tresc = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, sciezka), "utf8")));
const skrypt = (s, zrodlo = s) => ({ skrypt: s, zrodlo, id: "" });

/** Karta ataku z jednym celem: broń 4 Fizyczne, sukcesy ataku podaje `ocena`. */
const karta = (efekty = {}, bron = {}) => ({ atak: { bron: { obrazenia: 4, typ: "fizyczne", rodzaje: [], ...bron }, efekty, cele: [] } });
const obrona = (o = {}) => ({ sukcesy: 1, pancerz: 2, odpornosc: 0, ochrona: {}, reakcja: "obrona", ...o });

test("skrypty zdolności z partii 2.2 są na właściwych poziomach treści", () => {
  const poziom = (plik, n) => tresc(plik).system.poziomy[n - 1].skrypt;
  assert.equal(poziom("archetypy/wojownik/obronca.md", 5), "walniecieTarcza");
  assert.equal(poziom("archetypy/wojownik/obronca.md", 9), "potezneWalniecie");
  assert.equal(poziom("archetypy/lotr/awanturnik.md", 4), "przekierowanie");
  assert.equal(poziom("archetypy/strzelec/strzelec-wyborowy.md", 4), "odrzucenie");
  const drogi = tresc("archetypy/alchemik/mazari.md").system.drogi;
  const wDrodze = (d, n) => drogi.find(x => x.nazwa === d).poziomy.find(p => p.poziom === n).skrypt;
  assert.equal(wDrodze("Czapla", 5), "jednoKlucie");
  assert.equal(wDrodze("Sokół", 10), "skrzydla");
  assert.equal(wDrodze("Żółw", 10), "zolwiaPrzewaga");
});

test("Walnięcie Tarczą: po udanym Parowaniu Obuchowe równe Parowaniu; Potężne Walnięcie +1 za każde 2 Przebicia", () => {
  const sam = kontraObroncy([skrypt("walniecieTarcza", "Walnięcie Tarczą")], { parowanie: 3 });
  assert.deepEqual(obrazeniaKontry(sam, { reakcja: "parowanie", sukcesyAtaku: 1, sukcesyObrony: 6 }),
    [{ zrodlo: "Walnięcie Tarczą", typ: "obuchowe", bazowe: 3 }]);
  // Tylko po Parowaniu i tylko przy chybieniu.
  assert.deepEqual(obrazeniaKontry(sam, { reakcja: "unik", sukcesyAtaku: 1, sukcesyObrony: 6 }), []);
  assert.deepEqual(obrazeniaKontry(sam, { reakcja: "parowanie", sukcesyAtaku: 3, sukcesyObrony: 2, trafienie: true }), []);
  const z9 = kontraObroncy([skrypt("walniecieTarcza", "Walnięcie Tarczą"), skrypt("potezneWalniecie", "Potężne Walnięcie")], { parowanie: 3 });
  // 6 − 1 = 5 Przebić → +2.
  assert.deepEqual(obrazeniaKontry(z9, { reakcja: "parowanie", sukcesyAtaku: 1, sukcesyObrony: 6 }),
    [{ zrodlo: "Walnięcie Tarczą, Potężne Walnięcie", typ: "obuchowe", bazowe: 5 }]);
  // Samo Potężne Walnięcie bez Walnięcia Tarczą nic nie daje.
  assert.deepEqual(kontraObroncy([skrypt("potezneWalniecie")], { parowanie: 3 }), []);
});

test("Żółwia Przewaga: po chybionym ataku Fizyczne równe Przebiciom obrony, po każdej reakcji obronnej", () => {
  const k = kontraObroncy([skrypt("zolwiaPrzewaga", "Żółwia Przewaga")]);
  for (const reakcja of ["obrona", "unik", "parowanie"]) {
    assert.deepEqual(obrazeniaKontry(k, { reakcja, sukcesyAtaku: 2, sukcesyObrony: 5 }), [{ zrodlo: "Żółwia Przewaga", typ: "fizyczne", bazowe: 3 }], reakcja);
  }
  // Bez obrony i bez Przebić nic.
  assert.deepEqual(obrazeniaKontry(k, { reakcja: "brak", sukcesyAtaku: 0, sukcesyObrony: 0 }), []);
  assert.deepEqual(obrazeniaKontry(k, { reakcja: "obrona", sukcesyAtaku: 0, sukcesyObrony: 0 }), []);
});

test("karta ataku: obrażenia dla atakującego i przekierowanie po chybieniu, nic po trafieniu", () => {
  const kontra = kontraObroncy([skrypt("walniecieTarcza", "Walnięcie Tarczą")], { parowanie: 2 });
  const o = obrona({ sukcesy: 4, reakcja: "parowanie", kontra });
  assert.deepEqual(wynikCelu(karta(), { obrona: o }, { sukcesy: 2 }).kontra, [{ zrodlo: "Walnięcie Tarczą", typ: "obuchowe", bazowe: 2 }]);
  assert.equal(wynikCelu(karta(), { obrona: o }, { sukcesy: 5 }).kontra, undefined);
  // Przy chybieniu z Przytłaczającą Siłą też.
  assert.equal(wynikCelu(karta({ pudlo: 2 }), { obrona: o }, { sukcesy: 2 }).kontra.length, 1);
  const unik = obrona({ sukcesy: 4, reakcja: "unik", przekierowanie: "Przekierowanie" });
  assert.equal(wynikCelu(karta(), { obrona: unik }, { sukcesy: 2 }).przekierowanie, "Przekierowanie");
  assert.equal(wynikCelu(karta(), { obrona: { ...unik, reakcja: "parowanie" } }, { sukcesy: 2 }).przekierowanie, undefined);
  assert.equal(wynikCelu(karta(), { obrona: unik }, { sukcesy: 5 }).przekierowanie, undefined);
  assert.equal(przekierowanieObroncy([skrypt("przekierowanie", "Przekierowanie")]), "Przekierowanie");
  assert.equal(przekierowanieObroncy([]), "");
});

test("Odrzucenie: pozycja do zaznaczenia; Przebicia nie zwiększają obrażeń, karta podaje metry", () => {
  const [w] = wierszeWynikuAtaku([skrypt("odrzucenie", "Odrzucenie")], null);
  assert.deepEqual([w.odrzucenie, w.aktywne], [true, false]);
  // 4 sukcesy na 1 obrony: 3 Przebicia. Bez Odrzucenia 4 + 3 − 2 = 5, z nim 4 − 2 = 2.
  assert.equal(wynikCelu(karta(), { obrona: obrona() }, { sukcesy: 4 }).obrazenia[0].wynik, 5);
  const r = wynikCelu(karta({ odrzucenie: true }), { obrona: obrona() }, { sukcesy: 4 });
  assert.deepEqual([r.przebicie, r.obrazenia[0].wynik, r.odrzucenie], [3, 2, 3]);
});

test("Jedno Kłucie: bez obrażeń broni, Przebicia podwójnie tylko gdy atak omija cały Pancerz", () => {
  const [w] = wierszeWynikuAtaku([], { skrypt: "jednoKlucie", nazwa: "Jedno Kłucie" }, { obrazeniaBroni: 4 });
  assert.deepEqual([w.etykieta, w.premiaBroni, w.zerujBron, w.podwojnePrzebicia], ["Jedno Kłucie", -4, true, true]);
  const efekty = { premiaBroni: -4, zerujBron: true, podwojnePrzebicia: true };
  // Pancerz 2, przebicie Pancerza 0: 3 Przebicia − 2 = 1.
  const zwykle = wynikCelu(karta(efekty), { obrona: obrona() }, { sukcesy: 4 });
  assert.deepEqual([zwykle.obrazenia[0].wynik, zwykle.podwojnePrzebicia], [1, undefined]);
  // Przebicie Pancerza 2 (np. Kolna + Precyzja): Pancerz znika, 3 Przebicia × 2 = 6.
  const omija = wynikCelu(karta({ ...efekty, premiaPenetracji: 1 }, { penetracja: 1 }), { obrona: obrona() }, { sukcesy: 4 });
  assert.deepEqual([omija.obrazenia[0].wynik, omija.podwojnePrzebicia], [6, true]);
  // Cel bez Pancerza: atak i tak go omija.
  assert.equal(wynikCelu(karta(efekty), { obrona: obrona({ pancerz: 0 }) }, { sukcesy: 4 }).obrazenia[0].wynik, 6);
});

test("Skrzydła: przy broni miotanej liczba dodatkowych broni, 2 kości kary i obrażenia każdej broni osobno", () => {
  assert.deepEqual(wierszeWynikuAtaku([skrypt("skrzydla", "Skrzydła")], null, { miotana: false }), []);
  const [w] = wierszeWynikuAtaku([skrypt("skrzydla", "Skrzydła")], null, { miotana: true });
  const dwie = policzWiersz(w, 2);
  assert.deepEqual([dwie.wartosc, dwie.liczba.ile, KARA_SKRZYDEL], [-4, 2, -2]);
  // Trafienie 4 na 1: główna 4 + 3 − 2 = 5, dwie kolejne bronie po 4 − 2 = 2.
  const r = wynikCelu(karta({ skrzydla: 2 }), { obrona: obrona() }, { sukcesy: 4 });
  assert.deepEqual(r.obrazenia.map(o => [o.zrodlo ?? "", o.wynik]), [["", 5], ["skrzydla", 2], ["skrzydla", 2]]);
});
