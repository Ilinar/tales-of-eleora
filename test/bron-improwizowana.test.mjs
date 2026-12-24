// Broń improwizowana (partia 4.10d w docs/PODRECZNIK-STAN.md): Przedłużenie Pięści i W drzazgi! Awanturnika.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { zamianyUmiejetnosci, obrazeniaImprowizowanej } from "../module/rules/bron.mjs";
import { wierszePuliZAtutow, wierszeBroniZAtutow } from "../module/rules/atuty.mjs";
import { liczbaZPamieci, dodajLiczby } from "../module/rules/pamiec.mjs";

const TRESC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const tresc = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, sciezka), "utf8")));

const bron = (s = {}) => ({ type: "bron", system: { improwizowana: true, zalozona: true, obrazenia: 2, ...s } });

test("Przedłużenie Pięści: pozycja Walki Wręcz przy broni improwizowanej, zaznaczona, gdy nie jest gorsza", () => {
  const [lepsza] = zamianyUmiejetnosci("bronCiezka", [], { bronCiezka: 1, walkaWrecz: 3 }, { improwizowana: true });
  assert.deepEqual([lepsza.etykieta, lepsza.wartosc, lepsza.aktywne], ["EL.Walka.improwizowanaWrecz", 2, true]);
  const [gorsza] = zamianyUmiejetnosci("bronCiezka", [], { bronCiezka: 3, walkaWrecz: 1 }, { improwizowana: true });
  assert.deepEqual([gorsza.wartosc, gorsza.aktywne], [-2, false]);
  // Bez skryptu, przy samej Walce Wręcz i przy broni Krótkiej (ma własną pozycję) nic nowego.
  assert.deepEqual(zamianyUmiejetnosci("bronCiezka", [], { walkaWrecz: 3 }), []);
  assert.deepEqual(zamianyUmiejetnosci("walkaWrecz", [], { walkaWrecz: 3 }, { improwizowana: true }), []);
  assert.deepEqual(zamianyUmiejetnosci("bronLekka", ["krotka"], { walkaWrecz: 3 }, { improwizowana: true }).map(z => z.etykieta), ["EL.Walka.krotkaWrecz"]);
});

test("W drzazgi!: licznik bierze najwyższe obrażenia założonej broni improwizowanej", () => {
  assert.equal(obrazeniaImprowizowanej([bron(), bron({ obrazenia: 4 }), bron({ obrazenia: 9, zalozona: false }),
    { type: "bron", system: { obrazenia: 7, zalozona: true } }, { type: "pancerz", system: { improwizowana: true, obrazenia: 8 } }]), 4);
  assert.equal(obrazeniaImprowizowanej([]), 0);
  assert.equal(liczbaZPamieci(null, {}, "obrazeniaImprowizowanej", { obrazeniaImprowizowanej: 3 }), 3);
});

test("W drzazgi!: pozycje do zaznaczenia z liczbą z karty i przypomnieniem o rozpadzie", () => {
  const dok = tresc("archetypy/lotr/awanturnik.md");
  const efekty = dok.system.poziomy[2].efekty.map(e => ({ ...e, zrodlo: "W drzazgi!" }));
  assert.deepEqual(efekty.map(e => [e.rodzaj, e.cel, e.zaKazde, e.zawsze]),
    [["bron", "obrazenia", "obrazeniaImprowizowanej", false], ["pula", "obrona", "obrazeniaImprowizowanej", false]]);
  const z = dodajLiczby(efekty, { obrazeniaImprowizowanej: 3 });
  const [obrazenia] = wierszeBroniZAtutow(z);
  assert.deepEqual([obrazenia.premiaObrazen, obrazenia.aktywne, obrazenia.rozpadImprowizowanej], [3, false, true]);
  const [obrona] = wierszePuliZAtutow(z, ["obrona"]);
  assert.deepEqual([obrona.wartosc, obrona.aktywne, obrona.rozpadImprowizowanej], [3, false, true]);
  assert.deepEqual([dok.system.poziomy[0].skrypt, dok.system.poziomy[3].skrypt], ["przedluzeniePiesci", "przekierowanie"]);
});
