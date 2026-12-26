/** Poprawki gotowej karty czatu: wynik wpisany ręcznie i podmiana celu. */
import test from "node:test";
import assert from "node:assert/strict";
import { doDokonczenia, ocenTest, zmienLiczbeKosci } from "../module/rules/wynik.mjs";
import { mozliwePodmiany, podmienCel } from "../module/rules/podmiana-celu.mjs";
import { ocenKarte } from "../module/czat/karty.mjs";

test("mniej kości zabiera ostatnie, więcej dorzuca brakujące", () => {
  assert.deepEqual(zmienLiczbeKosci([6, 1, 5], 2), { wyniki: [6, 1], zCelowania: 0 });
  assert.deepEqual(zmienLiczbeKosci([6, 1], 4, [3, 4]), { wyniki: [6, 1, 3, 4], zCelowania: 0 });
  assert.deepEqual(zmienLiczbeKosci([6, 1], 2), { wyniki: [6, 1], zCelowania: 0 });
  assert.deepEqual(zmienLiczbeKosci([6, 1], 0), { wyniki: [], zCelowania: 0 });
});

test("kości z Celowania zostają na końcu puli", () => {
  assert.deepEqual(zmienLiczbeKosci([1, 2, 6, 6], 5, [4], 2), { wyniki: [1, 2, 4, 6, 6], zCelowania: 2 });
  assert.deepEqual(zmienLiczbeKosci([1, 2, 6, 6], 3, [], 2), { wyniki: [1, 2, 6], zCelowania: 1 });
  assert.deepEqual(zmienLiczbeKosci([1, 2, 6, 6], 1, [], 2), { wyniki: [1], zCelowania: 0 });
});

test("sukcesy wpisane ręcznie: korekta działa razem z Kością Heroizmu, a sukcesów nie bywa mniej niż 0", () => {
  const karta = { wyniki: [6, 6], trudnosc: 0, krytycznySukces: true };
  assert.equal(ocenKarte(karta).krytycznySukces, true);
  const zero = ocenKarte({ ...karta, korekta: -2 });
  assert.equal(zero.sukcesy, 0);
  assert.equal(zero.krytycznySukces, false);
  assert.equal(zero.krytycznaPorazka, true);
  assert.equal(ocenKarte({ ...karta, korekta: 3, dodatkowe: 2 }).sukcesy, 7);
  assert.equal(ocenTest({ wyniki: [1], dodatkowe: -4 }).sukcesy, 0);
});

const cel = (aktor, o = {}) => ({ aktor, nazwa: aktor.toUpperCase(), obrona: null, zastosowano: {}, ...o });

test("podmiana celu: nowy cel bez obrony, podtytuł i „Nałóż” wskazują nowego", () => {
  const karta = { podtytul: "A, B", wyniki: [6], atak: { cele: [cel("a", { obrona: { sukcesy: 1 } }), cel("b")] },
    nakladanie: [{ cele: [{ aktor: "a", nazwa: "A" }, { aktor: "b", nazwa: "B" }] }, { cele: [{ aktor: "x", nazwa: "X" }] }] };
  assert.equal(podmienCel(karta, 0, cel("c")), true);
  assert.equal(karta.atak.cele[0].aktor, "c");
  assert.equal(karta.atak.cele[0].obrona, null);
  assert.equal(karta.podtytul, "C, B");
  assert.deepEqual(karta.nakladanie[0].cele.map(c => c.aktor), ["c", "b"]);
  assert.deepEqual(karta.nakladanie[1].cele.map(c => c.aktor), ["x"]);
});

test("podmiana celu: nie po obrażeniach ani stanie, nie na linii strzału i nie na cel, który już jest na karcie", () => {
  const karta = { atak: { cele: [cel("a", { zastosowano: { obrazenia: true } }), cel("b", { zastosowano: { obrazenia: false } }), cel("d", { linia: "wylot" })] } };
  assert.deepEqual(mozliwePodmiany(karta), [1]);
  assert.equal(podmienCel(karta, 0, cel("c")), false);
  assert.equal(podmienCel(karta, 1, cel("a")), false);
  assert.equal(karta.atak.cele[1].aktor, "b");
});

test("podmiana celu testu spornego zostawia inny podtytuł", () => {
  const karta = { podtytul: "Siła", spor: { cele: [{ aktor: "a", nazwa: "A", odpowiedz: { sukcesy: 2 } }] } };
  assert.equal(podmienCel(karta, 0, { aktor: "c", nazwa: "C", odpowiedz: null }), true);
  assert.equal(karta.podtytul, "Siła");
  assert.equal(karta.spor.cele[0].odpowiedz, null);
});

test("podmiana celu: nie po „Nałóż” z tej wiadomości", () => {
  const karta = () => ({ spor: { cele: [{ aktor: "Actor.a", nazwa: "A" }, { aktor: "Actor.b", nazwa: "B" }] } });
  assert.deepEqual(mozliwePodmiany(karta(), []), [0, 1]);
  for (const klucz of ["Actor.a", "Actor.a#2", "1|Actor.a", "1|Actor.a#3", "Actor.a@1"]) assert.deepEqual(mozliwePodmiany(karta(), [klucz]), [1], klucz);
  assert.equal(podmienCel(karta(), 0, { aktor: "Actor.c", nazwa: "C" }, ["Actor.a"]), false);
});

test("poprawiona Inkantacja: skutki liczą się od najlepszego dotychczasowego wyniku", () => {
  const o = (sukcesy, zdany) => ({ sukcesy, trudnosc: 3, zdany });
  // 2 → 5: dolicza 3; 5 → 2: nic; 2 → 5: nic; 2 → 6: tylko 1.
  const a = doDokonczenia(undefined, o(2, false), o(5, true));
  assert.deepEqual([a.lepszy, a.od.sukcesy, a.najlepsza.sukcesy], [true, 2, 5]);
  const b = doDokonczenia(a.najlepsza, o(5, true), o(2, false));
  assert.deepEqual([b.lepszy, b.najlepsza.sukcesy], [false, 5]);
  assert.equal(doDokonczenia(b.najlepsza, o(2, false), o(5, true)).lepszy, false);
  const c = doDokonczenia(b.najlepsza, o(2, false), o(6, true));
  assert.deepEqual([c.lepszy, c.od.sukcesy, c.od.zdany], [true, 5, true]);
  // Pierwsza zmiana w dół też zapamiętuje wynik wyjściowy.
  assert.equal(doDokonczenia(undefined, o(2, false), o(0, false)).najlepsza.sukcesy, 2);
});
