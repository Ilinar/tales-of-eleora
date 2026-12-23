// Petardy i Miny na mapie (partia 8.2): strefy wybuchu, Pełna Moc, Opóźniony zapłon, Akademia w Żagwi, treść Sapera.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { przedmiotNaPlik } from "../tools/import-tresci.mjs";
import {
  liczbaStrefy, obrazeniaWStrefie, pozycjeWybuchu, obrazeniaPozycji, nakladanieStref, kluczWybuchu, maWybuch, PREMIA_MINY
} from "../module/rules/wybuch.mjs";
import { strefyObszaru } from "../module/rules/obszary.mjs";
import { efektyAtutow } from "../module/rules/atuty.mjs";
import { zdolnosciZHtml, WYWOLANIA_ZDOLNOSCI } from "../module/rules/zdolnosci.mjs";
import { zarejestrujRodzajObszaru, hakiObszaru } from "../module/walka/obszary-haki.mjs";
import { SKRYPTY_ATUTOW } from "../module/config.mjs";

const TRESC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const plik = p => dokument(p, rozbierz(fs.readFileSync(path.join(TRESC, p), "utf8")));

test("liczba strefy: jedna liczba w każdej strefie, lista po kolei, brak to null", () => {
  assert.equal(liczbaStrefy(3, 2), 3);
  assert.equal(liczbaStrefy([3], 3), 3);
  assert.deepEqual([1, 2, 3].map(s => liczbaStrefy([6, 5, 4], s)), [6, 5, 4]);
  assert.equal(liczbaStrefy([6, 5], 3), null);
  assert.equal(liczbaStrefy([], 1), null);
  assert.equal(liczbaStrefy(undefined, 1), null);
  assert.equal(liczbaStrefy([6, 5, 4], 0), null, "poza strefami");
  assert.ok(maWybuch({ obrazenia: [], razy: [3, 2, 1], tury: [] }));
  assert.ok(!maWybuch({ obrazenia: [], razy: [], tury: [], typ: "fizyczne", penetracja: 0 }));
});

test("obrażenia strefy: Pełna Moc przebija 1 punkt Pancerza, Mina z Opóźnionym zapłonem +2 w strefie 1", () => {
  const w = { obrazenia: [6, 5, 4], typ: "fizyczne", penetracja: 0 };
  assert.deepEqual(obrazeniaWStrefie(w, 2), { wartosc: 5, typ: "fizyczne", penetracja: 0 });
  assert.equal(obrazeniaWStrefie(w, 1, { pelnaMoc: true }).penetracja, 1);
  assert.equal(obrazeniaWStrefie({ ...w, penetracja: 5 }, 1, { pelnaMoc: true }).penetracja, 6, "Bomba Rozrywająca i Pełna Moc");
  assert.equal(obrazeniaWStrefie(w, 1, { mina: true }).wartosc, 6 + PREMIA_MINY);
  assert.equal(obrazeniaWStrefie(w, 2, { mina: true }).wartosc, 5, "premia tylko w strefie 1");
  assert.deepEqual(obrazeniaWStrefie(null, 1, { mina: true }), { wartosc: PREMIA_MINY, typ: "fizyczne", penetracja: 0 }, "Mina bez obrażeń receptury");
  assert.equal(obrazeniaWStrefie(null, 2, { mina: true }), null);
  assert.equal(obrazeniaWStrefie({ obrazenia: [5, 4, 3], typ: "obuchowe" }, 1, { pelnaMoc: true }).penetracja, 0, "Pancerz nie liczy się przy Ogłuszających");
});

test("przyciski wybuchu: obrażenia strefy i punkt Akademii; żeton poza strefami odpada", () => {
  const cele = [{ aktor: "A", nazwa: "Ork", strefa: 1 }, { aktor: "B", nazwa: "Gob", strefa: 3 }, { aktor: "C", nazwa: "Daleko", strefa: 0 }];
  const p = pozycjeWybuchu({ wybuch: { obrazenia: [6, 5, 4] }, cele, akademia: true });
  assert.deepEqual(p.map(c => c.aktor), ["A", "B"]);
  assert.deepEqual(p[1].pozycje.map(x => [x.klucz, x.wartosc, x.bezPancerza]), [["wybuch", 4, false], ["akademia", 1, true]]);
  assert.deepEqual(pozycjeWybuchu({ wybuch: null, cele }), [], "bez obrażeń i Akademii nie ma przycisków");
  assert.deepEqual(pozycjeWybuchu({ cele, akademia: true })[0].pozycje.map(x => x.klucz), ["akademia"], "Oliwa i Pył: sam punkt Akademii");
  assert.equal(kluczWybuchu("A", "akademia"), "A#akademia");
});

test("obrażenia przycisku: Pancerz mniejszy o Przebicie, punkt Akademii omija Pancerz", () => {
  const cel = { pancerz: 3, odpornosc: 2 };
  assert.equal(obrazeniaPozycji({ wartosc: 6, typ: "fizyczne", penetracja: 1 }, cel).wynik, 4);
  assert.equal(obrazeniaPozycji({ wartosc: 6, typ: "fizyczne", penetracja: 0 }, cel).wynik, 3);
  assert.equal(obrazeniaPozycji({ wartosc: 1, typ: "fizyczne", penetracja: 0, bezPancerza: true }, cel).wynik, 1);
  assert.equal(obrazeniaPozycji({ wartosc: 5, typ: "obuchowe", penetracja: 0 }, cel).wynik, 3, "Ogłuszające: Odporność");
});

test("„Nałóż” wybuchu: osobna ramka na strefę z liczbą razy i czasem, bez liczb stref jedna ramka", () => {
  const d = { nazwa: "Petarda Ogniowa", tury: 0, efekty: [], stany: [{ stan: "podpalenie", poziom: 1, rosnie: true }], cele: [] };
  const cele = [{ aktor: "A", nazwa: "Ork", strefa: 2 }, { aktor: "B", nazwa: "Gob", strefa: 1 }, { aktor: "C", nazwa: "Kot", strefa: 2 }];
  const r = nakladanieStref([d], { razy: [4, 3, 2] }, cele, s => `strefa ${s}`);
  assert.deepEqual(r.map(x => [x.nazwa, x.razy, x.cele.map(c => c.aktor)]), [["Petarda Ogniowa (strefa 1)", 4, ["B"]], ["Petarda Ogniowa (strefa 2)", 3, ["A", "C"]]]);
  const t = nakladanieStref([d], { tury: [3, 2, 1] }, cele, s => `${s}`);
  assert.deepEqual(t.map(x => x.tury), [3, 2]);
  assert.ok(t.every(x => x.razy === undefined));
  const jedna = nakladanieStref([d], { obrazenia: [6, 5, 4] }, cele);
  assert.equal(jedna.length, 1);
  assert.equal(jedna[0].cele.length, 3);
  assert.deepEqual(nakladanieStref([], { razy: [1] }, cele), []);
});

test("receptury Petard: liczby stref z tekstu w polu „wybuch”, plik ↔ Foundry bez zmian", () => {
  const w = p => plik(`receptury/petardy/${p}.md`).system.wybuch;
  assert.deepEqual(w("petarda-wybuchowa").obrazenia, [6, 5, 4]);
  assert.deepEqual([w("bomba-rozrywajaca").obrazenia, w("bomba-rozrywajaca").penetracja], [[8, 7, 6], 5]);
  assert.equal(w("petarda-ogluszajaca").typ, "obuchowe");
  assert.deepEqual([w("rarog").obrazenia, w("rarog").razy], [[5], [10, 8, 6]]);
  assert.deepEqual(w("bomba-blyskowa").tury, [3, 2, 1]);
  assert.equal(w("petarda-odpychajaca"), undefined, "Odpychanie przesuwa gracz");
  // Każda receptura z „Zadaj” w dopisku ma obrażenia w polu „wybuch”.
  const dir = path.join(TRESC, "receptury/petardy");
  for (const f of fs.readdirSync(dir)) {
    const d = plik(`receptury/petardy/${f}`);
    if (/„Zadaj/.test(d.system.opis)) assert.ok(d.system.wybuch?.obrazenia?.length, f);
    if (/obrażenia zadaj ręcznie według obszaru/.test(d.system.opis)) assert.fail(`${f}: stary dopisek`);
  }
  const r = przedmiotNaPlik({ name: "P", type: "receptura", system: { rodzaj: "petarda", poziom: 1, wybuch: { obrazenia: [3], typ: "fizyczne", penetracja: 0, razy: [3, 2, 1], tury: [] } } });
  assert.match(r.tresc, /wybuch:\n {2}obrazenia: 3\n {2}razy:/);
  assert.doesNotMatch(r.tresc, /penetracja|typ: fizyczne|tury/);
  const bez = przedmiotNaPlik({ name: "P", type: "receptura", system: { rodzaj: "petarda", poziom: 1, wybuch: { obrazenia: [], typ: "fizyczne", penetracja: 0, razy: [], tury: [] } } });
  assert.doesNotMatch(bez.tresc, /wybuch/);
});

test("pole „wybuch”: błędy po polsku", () => {
  const zly = (wybuch, wzor) => assert.throws(() => dokument("receptury/petardy/x.md", { naglowek: { typ: "receptura", nazwa: "X", rodzaj: "petarda", wybuch }, opis: "" }), wzor);
  zly({ obrazenia: [6, 5, 4, 3] }, /do trzech/);
  zly({ obrazenia: [6], typ: "podpalenie" }, /nieznany typ/);
  zly({ obrazenia: [6], zasieg: 3 }, /nieznane pole „zasieg”/);
  zly({ typ: "obuchowe" }, /podaj „obrazenia”/);
  zly({ obrazenia: 2.5 }, /liczba całkowita/);
});

test("Saper: Mina (2) i Opóźniony zapłon (5) jako skrypty, Potężny Wybuch (8) powiększa strefy, Boom! na liście reakcji", () => {
  const s = plik("archetypy/alchemik/saper.md").system;
  const skrypt = nr => s.poziomy[nr - 1].skrypty?.[0]?.skrypt ?? s.poziomy[nr - 1].skrypt;
  assert.deepEqual([skrypt(2), skrypt(5)], ["mina", "opoznionyZaplon"]);
  for (const k of ["mina", "opoznionyZaplon"]) assert.ok(SKRYPTY_ATUTOW[k], k);
  const efekty = efektyAtutow([{ type: "zdolnosc", name: "Potężny Wybuch", system: { efekty: s.poziomy[7].efekty, aktywna: true } }]);
  // Strefy 0/1/2 m (podręcznik, Receptury alchemiczne) i +1 m każdej z Potężnego Wybuchu.
  assert.deepEqual(strefyObszaru("petarda", { efekty }), [1, 2, 3]);
  assert.deepEqual(strefyObszaru("mina", { efekty }), [1, 2, 3]);
  const [boom] = zdolnosciZHtml(s.poziomy[4].opis);
  assert.equal(boom.nazwa, "Boom!");
  assert.equal(boom.koszt.rodzaj, "reakcja");
  assert.equal(WYWOLANIA_ZDOLNOSCI[boom.nazwa], "boom");
  for (const nr of [2, 4, 5, 8]) assert.match(s.poziomy[nr - 1].opis, /W Foundry:/, `poziom ${nr}`);
});

test("Saper: ramka Zmyłki (7) to pozycja listy akcji z kosztem akcji Ataku i skryptem rzutu Petardą", () => {
  const p = plik("archetypy/alchemik/saper.md").system.poziomy[6];
  const [zmylka, ...reszta] = zdolnosciZHtml(p.opis);
  assert.equal(reszta.length, 0);
  assert.equal(zmylka.nazwa, "Zmyłka");
  assert.deepEqual([zmylka.koszt.rodzaj, zmylka.koszt.nazwa], ["akcja", "Ataku"]);
  assert.equal(zmylka.opis, "<p>W ramach tej akcji Ataku rzucasz Petardą – wszyscy trafieni nią przeciwnicy są do końca twojej tury traktowani jako Zaskoczeni.</p>");
  // walka/zdolnosci.mjs → uzyjZdolnosci: skrypt zdolności „zmylka” prowadzi do rzutu Petardą.
  assert.equal(p.skrypty?.[0]?.skrypt ?? p.skrypt, "zmylka");
  assert.equal(WYWOLANIA_ZDOLNOSCI[zmylka.nazwa], undefined, "bez wywołania, które przejęłoby pozycję przed skryptem");
});

test("haki obszarów: kilka „poPolozeniu” dla jednego rodzaju działa po kolei, inne haki zastępuje ostatni", async () => {
  const slad = [];
  zarejestrujRodzajObszaru("test-rodzaj", { poPolozeniu: async () => { slad.push("rodzaj"); }, naKoniec: () => "pierwszy" });
  zarejestrujRodzajObszaru("test-rodzaj", { poPolozeniu: async () => { slad.push("akademia"); }, naKoniec: () => "drugi" });
  await hakiObszaru("test-rodzaj").poPolozeniu({}, {}, null);
  assert.deepEqual(slad, ["rodzaj", "akademia"]);
  assert.equal(hakiObszaru("test-rodzaj").naKoniec(), "drugi");
});
