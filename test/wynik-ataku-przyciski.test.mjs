// Przyciski na karcie ataku z partii 2.3 „Wynik ataku” (docs/LICZENIE-STAN.md): pozycje listy akcji z karty, Ataki
// Okazyjne z efektów Litanii, stany przy chybieniu, Zatrucie za Obrażenia Fizyczne, Kopia i Nałożenie Dłoni.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { SKRYPTY_ATUTOW } from "../module/config.mjs";
import {
  okazjeObroncy, okazjeAtakujacego, atakiOkazyjne, okazjeZeSceny, pozycjaZKarty, stanyPrzyPudle, zatrucieZaFizyczne,
  kopiaPeka, PROG_KOPII, PROG_KOPIEJNIKA
} from "../module/rules/skrypty.mjs";
import { nakladanieDlaPozycji } from "../module/rules/efekty-czasowe.mjs";
import { razyNalozeniaDloni } from "../module/rules/wiara.mjs";

const TRESC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const tresc = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, sciezka), "utf8")));
const poziom = (plik, n) => tresc(plik).system.poziomy[n - 1];
const skrypt = (s, zrodlo = s) => ({ skrypt: s, zrodlo, id: "" });

test("Żabie Wycofanie tylko przy ataku Żabim Skokiem, Wyzwanie i Natarcie po trafieniu", () => {
  const zaba = [skrypt("zabieWycofanie", "Żabie Wycofanie")];
  assert.deepEqual(okazjeAtakujacego(zaba, { aktor: "M" }), []);
  const o = okazjeAtakujacego(zaba, { aktor: "M", skryptZdolnosci: "zabiSkok" });
  assert.equal(o.length, 1);
  assert.equal(pozycjaZKarty(o[0]), "Oplucie");
  // Oplucie na cel także przy chybieniu.
  assert.equal(atakiOkazyjne({ okazjeAtakujacego: o }, [], false)[0]?.pozycja, "Oplucie");

  const wyzwanie = okazjeAtakujacego([skrypt("wyzwanie", "Wyzwanie")], { aktor: "O" });
  assert.equal(atakiOkazyjne({ okazjeAtakujacego: wyzwanie }, [], true)[0]?.przeciw, "cel");
  assert.deepEqual(atakiOkazyjne({ okazjeAtakujacego: wyzwanie }, [], false), []);

  const koty = [skrypt("natarcie", "Natarcie"), skrypt("przygotowaneNatarcie", "Przygotowane Natarcie")];
  const bez = okazjeAtakujacego(koty, { aktor: "K" });
  assert.deepEqual(atakiOkazyjne({ okazjeAtakujacego: bez }, [], false), [], "bez Przygotowania tylko po trafieniu");
  const po = okazjeAtakujacego(koty, { aktor: "K", przygotowanie: true });
  assert.equal(atakiOkazyjne({ okazjeAtakujacego: po }, [], false)[0]?.pozycja, "Natarcie");
});

test("Drwina, Okazja! i darmowy Atak Okazyjny z Litanii po chybieniu ataku na postać", () => {
  const drwina = okazjeObroncy([skrypt("drwina", "Drwina")], [], { obronca: "P" });
  assert.equal(atakiOkazyjne({}, drwina, false)[0]?.pozycja, "Drwina");
  assert.deepEqual(atakiOkazyjne({}, drwina, true), []);

  const wl = [[skrypt("okazjaTresera", "Okazja!")]];
  assert.deepEqual(okazjeObroncy([], wl, { obronca: "Pies", wlasciciele: ["T"] }), [], "bez Komendy Broń się");
  const tr = okazjeObroncy([], wl, { obronca: "Pies", wlasciciele: ["T"], bronSie: ["T"] });
  const p = atakiOkazyjne({}, tr, false);
  assert.equal(p[0]?.pozycja, "Okazja!");
  assert.equal(p[0]?.kto, "T");

  const olbrzymy = okazjeObroncy([skrypt("okazjaPoChybieniu", "Litania Walki z Olbrzymami")], [], { obronca: "D" });
  const d = atakiOkazyjne({}, olbrzymy, false);
  assert.equal(d[0]?.przeciw, "atakujacy");
  assert.equal(d[0]?.darmowy, true);
  assert.deepEqual(atakiOkazyjne({}, olbrzymy, true), []);
});

test("Litania Nieudolnych: chybienie dotkniętego daje Atak Okazyjny na niego dla każdego", () => {
  const o = okazjeAtakujacego([skrypt("chybienieProwokuje", "Litania Nieudolnych")], { aktor: "D" });
  const p = atakiOkazyjne({ okazjeAtakujacego: o }, [], false);
  assert.equal(p[0]?.przeciw, "atakujacy");
  assert.ok(!p[0]?.kto);
  assert.deepEqual(atakiOkazyjne({ okazjeAtakujacego: o }, [], true), []);
});

test("Okazja (Rzezimieszek): sojusznik trafia cel, który flankuje razem z postacią", () => {
  const r = { kto: "Actor.r", skrypty: [skrypt("okazjaFlanki", "Okazja")], sojusznikAtakujacego: true, celem: [false, false],
    flankaZAtakujacym: [true, false] };
  const w = okazjeZeSceny([r], { akcjaAtaku: true, ileCelow: 2 });
  assert.equal(w[0][0]?.skrypt, "okazjaFlanki");
  assert.deepEqual(w[1], []);
  assert.deepEqual(okazjeZeSceny([{ ...r, sojusznikAtakujacego: false }], { ileCelow: 2 }), [[], []]);
  assert.deepEqual(okazjeZeSceny([{ ...r, flankaZAtakujacym: [null, null] }], { ileCelow: 2 }), [[], []], "bez mapy nie wiadomo");
});

test("Litania Nieuniknionego Ognia: Podpalenie przy chybieniu; Wypalona Ziemia: Zatrucie za Fizyczne po Pancerzu", () => {
  assert.deepEqual(stanyPrzyPudle({ podpaleniePrzyPudle: "Litania" }), [{ id: "podpalenie", poziom: 1 }]);
  assert.deepEqual(stanyPrzyPudle({}), []);
  const obrazenia = [{ typ: "fizyczne", typDocelowy: "fizyczne", wynik: 3 }, { typ: "fizyczne", typDocelowy: "obuchowe", wynik: 2 },
    { typ: "podpalenie", typDocelowy: "podpalenie", wynik: 4 }];
  assert.equal(zatrucieZaFizyczne({ zatruciePoFizycznych: "Litania" }, obrazenia), 3);
  assert.equal(zatrucieZaFizyczne({}, obrazenia), 0);
});

test("Duszenie i Ugryzienie: obrażenia pozycji tylko przy jej karcie", () => {
  const d = { nazwa: "Komenda", obrazenia: [{ typ: "obuchowe", wartosc: 2, pozycja: "Duszenie" }, { typ: "fizyczne", wartosc: 1, pozycja: "Ugryzienie" }] };
  const duszenie = nakladanieDlaPozycji(d, "Duszenie");
  assert.equal(duszenie.nazwa, "Duszenie");
  assert.deepEqual(duszenie.obrazenia.map(o => o.typ), ["obuchowe"]);
  assert.ok(!("pozycja" in duszenie.obrazenia[0]));
  assert.deepEqual(nakladanieDlaPozycji(d, "Ugryzienie").obrazenia.map(o => o.typ), ["fizyczne"]);
});

test("Kopia łamie się przy 1–3, z Kopiejnikiem przy 1–2; Nałożenie Dłoni leczy za każde 3 sukcesy", () => {
  assert.ok(kopiaPeka(3, PROG_KOPII));
  assert.ok(!kopiaPeka(4, PROG_KOPII));
  assert.ok(!kopiaPeka(3, PROG_KOPIEJNIKA));
  assert.ok(kopiaPeka(2, PROG_KOPIEJNIKA));
  assert.deepEqual([0, 2, 3, 5, 6, 8, 9].map(razyNalozeniaDloni), [0, 0, 1, 1, 2, 2, 3]);
});

test("skrypty partii 2.3 są w config i na właściwych poziomach treści", () => {
  for (const s of ["zabieWycofanie", "wyzwanie", "drwina", "natarcie", "przygotowaneNatarcie", "okazjaTresera", "okazjaFlanki",
    "okazjaPoChybieniu", "chybienieProwokuje", "podpaleniePrzyPudle", "zatruciePoFizycznych", "trzecieOko", "kopia", "kopiejnik",
    "powrotDoZdrowia", "nalozenieDloni"]) assert.ok(SKRYPTY_ATUTOW[s]?.etykieta, s);
  assert.equal(poziom("archetypy/herold/oprawca.md", 1).skrypt, "wyzwanie");
  assert.equal(poziom("archetypy/herold/prowokator.md", 10).skrypt, "drwina");
  assert.equal(poziom("archetypy/wladca-bestii/pan-kotow.md", 5).skrypt, "natarcie");
  assert.equal(poziom("archetypy/wladca-bestii/pan-kotow.md", 8).skrypt, "przygotowaneNatarcie");
  assert.equal(poziom("archetypy/wladca-bestii/treser.md", 4).skrypt, "okazjaTresera");
  assert.equal(poziom("archetypy/lotr/rzezimieszek.md", 3).skrypt, "okazjaFlanki");
  assert.equal(poziom("archetypy/kawalerzysta/elear.md", 2).skrypt, "kopiejnik");
  assert.equal(poziom("archetypy/mag/brazowi-magowie.md", 9).skrypt, "powrotDoZdrowia");
  assert.equal(poziom("archetypy/mag/brazowi-magowie.md", 9).czasowy.obrazenia[0].typ, "leczenieZwykle");
  assert.equal(poziom("archetypy/kaplan/kapelan.md", 5).skrypt, "nalozenieDloni");
  assert.equal(tresc("bron/kopia.md").system.skrypt, "kopia");
  assert.equal(tresc("bestiariusz/ptaki/strzyga.md").items.find(i => i.name === "Trzecie Oko")?.system?.skrypt, "trzecieOko");
  assert.deepEqual(tresc("wiara/litanie-uswiecenia/litania-walki-z-olbrzymami.md").system.czasowy.skrypty, ["okazjaPoChybieniu"]);
  assert.deepEqual(tresc("wiara/litanie-klatwy/litania-nieudolnych.md").system.czasowy.skrypty, ["chybienieProwokuje"]);
  assert.deepEqual(tresc("wiara/litanie-klatwy/litania-wypalonej-ziemi.md").system.czasowy.skrypty, ["zatruciePoFizycznych"]);
  assert.deepEqual(tresc("wiara/litanie-uswiecenia/litania-nieuniknionego-ognia.md").system.czasowy.skrypty, ["podpaleniePrzyPudle"]);
});
