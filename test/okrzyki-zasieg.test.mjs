// Okno Okrzyku: zasięg, liczba celów i umiejętność (partia 4.10e w docs/PODRECZNIK-STAN.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { zasiegICeleOkrzyku, uwagiOkrzyku } from "../module/rules/okrzyki.mjs";
import { zamianyUmiejetnosciZAtutow } from "../module/rules/atuty.mjs";

const TRESC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const tresc = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, sciezka), "utf8")));
/** Efekty poziomów do `poziom` włącznie, jak na karcie postaci. */
const efektyDo = (sciezka, poziom) => tresc(sciezka).system.poziomy.slice(0, poziom).flatMap(p => p.efekty ?? []).map(e => ({ ...e, zrodlo: "X" }));

test("zasięg i cele Okrzyku: zwykle 3 m i 1 cel; zasięg się sumuje, limit celów bierze najwyższy", () => {
  assert.deepEqual(zasiegICeleOkrzyku([]), { zasieg: 3, cele: 1 });
  const herold8 = efektyDo("archetypy/herold/_archetyp.md", 8);
  assert.deepEqual(zasiegICeleOkrzyku(herold8), { zasieg: 6, cele: 2 });
  assert.deepEqual(zasiegICeleOkrzyku(efektyDo("archetypy/herold/_archetyp.md", 7)), { zasieg: 6, cele: 1 });
  const dowodca10 = efektyDo("archetypy/herold/dowodca.md", 10);
  assert.deepEqual(zasiegICeleOkrzyku([...herold8, ...dowodca10]), { zasieg: 6, cele: 3 });
  assert.deepEqual(zasiegICeleOkrzyku(dowodca10), { zasieg: 3, cele: 3 });
  // Efekt do zaznaczenia (zawsze: false) się nie liczy.
  assert.deepEqual(zasiegICeleOkrzyku([{ rodzaj: "limit", cel: "celeOkrzyku", wartosc: 1, zawsze: false }]), { zasieg: 3, cele: 1 });
});

test("ostrzeżenia okna Okrzyku: za dużo celów i cele poza zasięgiem", () => {
  assert.deepEqual(uwagiOkrzyku({ wskazane: 1, zasieg: 3, cele: 1 }), []);
  assert.deepEqual(uwagiOkrzyku({ wskazane: 3, daleko: ["Ork", "Gob"], zasieg: 6, cele: 2 }), [
    { klucz: "EL.Okrzyk.zaDuzoCelow", dane: { ile: 3, limit: 2 } },
    { klucz: "EL.Okrzyk.pozaZasiegiem", dane: { cele: "Ork, Gob", zasieg: 6 } }]);
});

test("Prawdziwy Muzyk i Rozdwojony Język: zamiana tylko w oknie Okrzyku", () => {
  const pula = (atr, um) => ({ perswazja: 2, blef: 1, zastraszanie: 3, wystepy: 4 })[um] ?? 0;
  const muzyk = efektyDo("archetypy/herold/minstrel.md", 1);
  assert.ok(muzyk.every(e => e.wOkrzyku === true));
  assert.deepEqual(zamianyUmiejetnosciZAtutow(muzyk, { umiejetnosc: "perswazja", atrybut: "charyzma", pula }), []);
  const [w] = zamianyUmiejetnosciZAtutow(muzyk, { umiejetnosc: "perswazja", atrybut: "charyzma", pula, wOkrzyku: true });
  assert.deepEqual([w.umiejetnosc, w.wartosc, w.aktywne], ["wystepy", 2, false]);
  const jezyk = efektyDo("archetypy/herold/wichrzyciel.md", 1);
  assert.deepEqual(zamianyUmiejetnosciZAtutow(jezyk, { umiejetnosc: "blef", atrybut: "charyzma", pula, wOkrzyku: true }).map(z => [z.umiejetnosc, z.wartosc]), [["zastraszanie", 2]]);
  // Zwykła zamiana (bez wOkrzyku) nie wraca drugi raz w oknie Okrzyku.
  const zwykla = [{ rodzaj: "zamianaUmiejetnosci", cel: "blef", umiejetnosc: "wystepy", zrodlo: "Z" }];
  assert.equal(zamianyUmiejetnosciZAtutow(zwykla, { umiejetnosc: "blef", atrybut: "charyzma", pula }).length, 1);
  assert.equal(zamianyUmiejetnosciZAtutow(zwykla, { umiejetnosc: "blef", atrybut: "charyzma", pula, wOkrzyku: true }).length, 0);
});
