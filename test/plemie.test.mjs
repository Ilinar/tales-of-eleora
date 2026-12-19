import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { czekajaceWybory, flagaPoczatku, kluczWyboru } from "../module/rules/plemie.mjs";
import { parsujCene, formatCeny, zakupy } from "../module/rules/zakupy.mjs";
import { uwagiTworzenia, TWORZENIE_DOMYSLNE } from "../module/rules/tworzenie.mjs";
import { dzialaPrzedmiot } from "../module/rules/atuty.mjs";
import { zdolnosciPostaci } from "../module/rules/zdolnosci.mjs";
import { podzielPlemie } from "../tools/markdown.mjs";
import { dokument, rozbierz } from "../tools/pola.mjs";

const plik = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(new URL(`../content/${sciezka}`, import.meta.url), "utf8")));
const plemie = nazwa => ({ id: "p1", name: nazwa, type: "plemie", system: plik(`plemiona/${nazwa}.md`).system });
const wybrane = (w, opcja) => ({ id: opcja, name: opcja, type: w.rodzaj, system: {}, flags: flagaPoczatku("p1", kluczWyboru(w), opcja) });

test("treść plemienia: cechy, cechy do wyboru i błędy po polsku", () => {
  const p = podzielPlemie("Opis\n\n## Cecha – A\n\nx\n\n> **R** (reakcja)\n> y\n\n## Wybór – W\n\nwstęp\n\n### B (C)\n\nz\n");
  assert.equal(p.opis, "<p>Opis</p>");
  assert.equal(p.cechy[0].nazwa, "A");
  assert.match(p.cechy[0].opis, /<blockquote>/);
  assert.deepEqual(p.wybory, [{ nazwa: "W", opis: "<p>wstęp</p>", opcje: [{ nazwa: "B (C)", opis: "<p>z</p>" }] }]);
  assert.throws(() => podzielPlemie("## Coś\n"), /„## Cecha – Nazwa”/);
  assert.throws(() => podzielPlemie("## Wybór – W\n\nx"), /nie ma opcji/);
  assert.throws(() => podzielPlemie("## Cecha – A\n\n## Cecha – A\n"), /dwa razy/);
  assert.throws(() => dokument("plemiona/x.md", { naglowek: { typ: "plemie", nazwa: "X", wyborEkwipunku: [{ nazwa: "T", gdy: "Brak", opcje: ["Nóż"] }] }, opis: "" }), /nie ma cechy do wyboru „Brak”/);
});

test("Luborianin wybiera łuk i trofeum; Rzeczniak trofeum dopiero po luborskim pochodzeniu", () => {
  const l = plemie("luborianie");
  const [luk, trofeum] = czekajaceWybory(l, []);
  assert.deepEqual([luk.nazwa, trofeum.nazwa, trofeum.opcje.length], ["Łuk", "Trofeum Przewodnika", 6]);
  assert.deepEqual(czekajaceWybory(l, [wybrane(luk, "Łuk Długi")]).map(w => w.nazwa), ["Trofeum Przewodnika"]);
  assert.deepEqual(czekajaceWybory(l, [wybrane(luk, "Łuk Długi"), wybrane(trofeum, "Trofeum z Wilka")]), []);

  const r = plemie("rzeczniacy");
  const [pochodzenie, ...reszta] = czekajaceWybory(r, []);
  assert.deepEqual([pochodzenie.rodzaj, pochodzenie.opcje.length, reszta.length], ["cecha", 9, 0]);
  assert.deepEqual(czekajaceWybory(r, [wybrane(pochodzenie, "Napad (Khar)")]), []);
  assert.deepEqual(czekajaceWybory(r, [wybrane(pochodzenie, "Trofeum Przewodnika (Luborianin)")]).map(w => w.rodzaj), ["przedmiot"]);
  // Wybór z innego plemienia się nie liczy.
  assert.equal(czekajaceWybory({ ...r, id: "p2" }, [wybrane(pochodzenie, "Napad (Khar)")]).length, 1);
});

test("każde plemię ma cechy, a reakcja z ramki jest tylko w cesze", () => {
  for (const f of fs.readdirSync(new URL("../content/plemiona/", import.meta.url))) assert.ok(plik(`plemiona/${f}`).system.cechy.length >= 3, f);
  const b = plemie("beregowie");
  const cechy = b.system.cechy.map((c, i) => ({ id: `c${i}`, name: c.nazwa, type: "cecha", system: { opis: c.opis } }));
  assert.deepEqual(zdolnosciPostaci({ items: [b, ...cechy] }).filter(z => z.nazwa === "Gniew Morza").map(z => z.zrodlo), ["Gniew Morza"]);
});

test("cena: Gryfy i grosze, pusta, nieczytelna", () => {
  for (const [t, ile] of [["1 G 50 g", 150], ["5 G", 500], ["50 g", 50], ["1G", 100], ["0,5 G", 50], ["5 Gryfów", 500], ["20 groszy", 20], ["", 0], [" ", 0], [undefined, 0]]) assert.equal(parsujCene(t), ile, t);
  for (const t of ["drogo", "5", "50 g 1 G", "1 G za sztukę"]) assert.equal(parsujCene(t), null, t);
  assert.deepEqual([0, 50, 100, 150].map(formatCeny), ["0 G", "50 g", "1 G", "1 G 50 g"]);
});

const rzecz = (name, cena, reszta = {}) => ({ id: name, name, type: "przedmiot", system: { cena, ilosc: 1, ...reszta.system }, flags: reszta.flags });
const stan = { id: "s1", name: "Kmieć", type: "stan", system: { koszt: 0, limitGryfow: 5, ekwipunek: ["Nóż"] } };

test("zakupy: rzeczy od stanu i plemienia za darmo, druga sztuka płatna, ilość mnoży cenę", () => {
  const nozOdStanu = rzecz("Nóż", "50 g", { flags: flagaPoczatku("s1") });
  assert.equal(zakupy([stan, nozOdStanu, rzecz("Nóż", "50 g")]).suma, 50);
  assert.equal(zakupy([stan, rzecz("Nóż", "50 g"), rzecz("Nóż", "50 g")]).suma, 50); // postać sprzed znaczników
  assert.equal(zakupy([stan, rzecz("Nóż", "50 g", { flags: flagaPoczatku("s1"), system: { ilosc: 3 } })]).suma, 100);
  assert.equal(zakupy([stan, rzecz("Szabla", "5 G", { flags: flagaPoczatku("dawny") })]).suma, 500); // od stanu, którego już nie ma
  assert.equal(zakupy([stan, rzecz("Lina", "1 G", { system: { ilosc: 4 } })]).suma, 400);
  assert.deepEqual(zakupy([stan, { id: "r", name: "R", type: "receptura", system: { cena: "1 G", ilosc: 0 } }]).pozycje, []);
  // Plemię daje znajomość receptury, a nie gotową miksturę.
  const p = { id: "p1", name: "Mazowie", type: "plemie", system: {} };
  assert.equal(zakupy([p, { id: "r", name: "R", type: "receptura", system: { cena: "1 G", ilosc: 1 }, flags: flagaPoczatku("p1") }]).suma, 100);
  const [zla, brak] = zakupy([stan, rzecz("A", "drogo"), rzecz("B", "")]).pozycje;
  assert.deepEqual([zla.nieczytelna, brak.bezCeny], [true, true]);
});

test("zakupy: równo z limitem dobrze, ponad limit uwaga w podsumowaniu, bez limitu nic", () => {
  const uwagi = przedmioty => uwagiTworzenia({ pd: { wartosc: 0, koszty: [] }, limity: TWORZENIE_DOMYSLNE, atrybuty: {}, umiejetnosci: {}, definicje: {}, przedmioty })
    .filter(u => u.klucz !== "brak");
  assert.deepEqual(uwagi([stan, rzecz("A", "5 G")]), []);
  assert.deepEqual(uwagi([stan, rzecz("A", "5 G"), rzecz("B", "10 g")]), [{ klucz: "zakupy", suma: 510, limit: 500 }]);
  assert.deepEqual(uwagi([rzecz("A", "50 G")]), []);
  assert.deepEqual(uwagi([plemie("luborianie")]).map(u => [u.klucz, u.nazwa]), [["wyborPlemienia", "Łuk"], ["wyborPlemienia", "Trofeum Przewodnika"]]);
});

test("przedmiot działa, gdy jest noszony; trofeum z narodzin zawsze", () => {
  assert.equal(dzialaPrzedmiot({ aktywna: true, miejsce: "ozdoba" }), true);
  assert.equal(dzialaPrzedmiot({ aktywna: false, miejsce: "ozdoba" }), false);
  assert.equal(dzialaPrzedmiot({ aktywna: true, miejsce: "schowek" }), false);
  const zubr = plik("przedmioty/trofeum-z-zubra.md").system;
  assert.equal(dzialaPrzedmiot({ ...zubr, stale: true, aktywna: false, miejsce: "schowek" }), true);
  assert.deepEqual(zubr.efekty.map(e => [e.cel, e.wartosc]), [["udzwig", 1]]);
  const items = aktywna => [{ id: "t", name: "T", type: "przedmiot", system: { opis: "<p><strong>Skok</strong> (reakcja)<br>x</p>", efekty: [], aktywna, miejsce: "ozdoba" } }];
  assert.equal(zdolnosciPostaci({ items: items(true) }).length, 1);
  assert.equal(zdolnosciPostaci({ items: items(false) }).length, 0);
});
