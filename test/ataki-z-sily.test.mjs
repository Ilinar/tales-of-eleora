// Ataki z obrażeniami z Siły: Rogi i Uścisk raka (partia 4.10o w docs/PODRECZNIK-STAN.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { SKRYPTY_ATUTOW } from "../module/config.mjs";
import { wierszeWynikuAtaku, obrazeniaRogow } from "../module/rules/skrypty.mjs";
import { ileRazy, pomnozEfekt } from "../module/rules/efekty-czasowe.mjs";
import { zdolnosciPostaci, WYWOLANIA_ZDOLNOSCI } from "../module/rules/zdolnosci.mjs";
import { oczekiwaneZdolnosci } from "../module/rules/rozwoj.mjs";
import { STANY } from "../module/config.mjs";

const TRESC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const tresc = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, sciezka), "utf8")));

/** Zdolności Mazari z drogą na danym poziomie, jak na karcie (zdolności z poziomów jako przedmioty). */
function mazari(droga, poziom) {
  const typ = { id: "t", ...tresc("archetypy/alchemik/mazari.md") };
  typ.system.droga = droga;
  const archetypy = [{ archetyp: null, typ, poziom }];
  const zdolnosci = oczekiwaneZdolnosci(archetypy).map((o, i) => ({ id: `z${i}`, name: o.nazwa, type: "zdolnosc", system: { ...o, aktywna: true } }));
  return { zdolnosci, lista: zdolnosciPostaci({ archetypy, items: [typ, ...zdolnosci] }) };
}

test("Rogi: w ataku bez broni pozycja do zaznaczenia, obrażenia równe podwojonej Sile zamiast obrażeń broni", () => {
  const sk = [{ skrypt: "rogi", zrodlo: "Rogi" }];
  const [w] = wierszeWynikuAtaku(sk, null, { sila: 3, obrazeniaBroni: 1, bezBroni: true });
  assert.equal(w.aktywne, false);
  assert.equal(w.premiaBroni, 5, "1 + 5 = 6 = 2 × Siła 3");
  assert.equal(obrazeniaRogow(3), 6);
  assert.deepEqual(wierszeWynikuAtaku(sk, null, { sila: 3, obrazeniaBroni: 4, bezBroni: false }), [], "z bronią nie");
  assert.ok(SKRYPTY_ATUTOW.rogi);
  const { zdolnosci } = mazari("Baran", 7);
  assert.ok(zdolnosci.some(z => z.name === "Rogi (Baran)" && z.system.skrypt === "rogi"));
});

test("Uścisk raka: pozycja z testem Siły, a „Nałóż” mnoży 1 obrażenie Obuchowe przez sukcesy", () => {
  assert.equal(WYWOLANIA_ZDOLNOSCI["Uścisk raka"], "atakAtrybutem");
  const { zdolnosci, lista } = mazari("Rak", 5);
  const z = lista.find(x => x.nazwa === "Uścisk raka");
  assert.equal(z.wywolanie, "atakAtrybutem");
  assert.equal(z.koszt.rodzaj, "akcja");
  const item = zdolnosci.find(i => i.id === z.itemId);
  assert.deepEqual(item.system.czasowy.obrazenia.map(o => [o.typ, o.wartosc, o.rosnie]), [["obuchowe", 1, true]]);
  const karta = { atakAtrybutem: true };
  assert.equal(ileRazy(karta, { sukcesy: 4 }), 4);
  assert.equal(ileRazy(karta, { sukcesy: 0 }), 0);
  const d = { efekty: [], stany: [], obrazenia: item.system.czasowy.obrazenia };
  assert.equal(pomnozEfekt(d, 3, STANY).obrazenia[0].wartosc, 3);
});
