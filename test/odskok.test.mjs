import { test } from "node:test";
import assert from "node:assert/strict";
import { atakObszarowy, postacieOdskoku, metryOdskoku, zadajeObrazenia } from "../module/rules/odskok.mjs";

const wilk = { aktor: "Actor.wilk", nazwa: "Wilk" }, dzik = { aktor: "Actor.dzik", nazwa: "Dzik" }, mag = { aktor: "Actor.mag", nazwa: "Mag" };
const rani = (cele = []) => ({ obrazenia: [{ typ: "obuchowe", wartosc: 4 }], cele });
const leczy = (cele = []) => ({ obrazenia: [{ typ: "leczenie", wartosc: 2 }], cele });
const nazwy = lista => lista.map(c => c.nazwa);

test("Odskok: karta oznaczona wprost (Rozładowanie Gniewu, wybuch Petardy i Miny)", () => {
  assert.deepEqual(atakObszarowy({ odskok: { cele: [wilk] } }), { cele: [wilk], pomin: "" }, "wybuch: rzucający też może odskoczyć");
  const gniew = atakObszarowy({ odskok: { pomin: mag.aktor, cele: [] } });
  assert.deepEqual(nazwy(postacieOdskoku(gniew, [mag, wilk])), ["Wilk"], "Rozładowanie nie obejmuje samego Czarownika");
});

test("Odskok: atak bronią obszarową i Wzbicie, bez postaci na linii strzału", () => {
  const cele = [{ ...wilk, token: "x" }, { ...dzik, linia: "wylot" }];
  assert.deepEqual(atakObszarowy({ atak: { bron: { obszarowy: true }, cele } })?.cele, [wilk]);
  assert.deepEqual(atakObszarowy({ atak: { bron: {}, obszarowy: true, cele } })?.cele, [wilk]);
  assert.equal(atakObszarowy({ atak: { bron: {}, cele } }), null);
});

test("Odskok: czar z obszarem tylko wtedy, gdy zadaje obrażenia", () => {
  const obszar = d => ({ rodzaj: "zaklecieKolo", aktor: mag.aktor, nakladanie: [d] });
  assert.deepEqual(atakObszarowy({ obszar: obszar(rani()), nakladanie: [rani([wilk])] })?.cele, [wilk]);
  assert.equal(atakObszarowy({ obszar: obszar(leczy()), nakladanie: [leczy([wilk])] }), null);
  assert.equal(atakObszarowy({ obszar: obszar({ efekty: [{}] }), nakladanie: [{ efekty: [{}], cele: [wilk] }] }), null, "Pieśń bez obrażeń");
  assert.equal(atakObszarowy({ nakladanie: [rani([wilk])] }), null, "czar bez obszaru");
  assert.equal(atakObszarowy({}), null);
  assert.equal(zadajeObrazenia(rani()), true);
  assert.equal(zadajeObrazenia({ obrazenia: [{ typ: "utrataKoncentracji" }] }), false);
});

test("Odskok: po nieudanym czarze liczą się tylko żetony w położonym obszarze", () => {
  const a = atakObszarowy({ obszar: { rodzaj: "zaklecieKolo", nakladanie: [rani()] }, nakladanie: [rani([wilk])], udany: false });
  assert.deepEqual(nazwy(postacieOdskoku(a)), []);
  assert.deepEqual(nazwy(postacieOdskoku(a, [dzik])), ["Dzik"]);
});

test("Odskok: Zionięcie, Język Płomieni i Oliwa zawsze, Pył tylko z rzutu, Petarda dopiero na karcie wybuchu", () => {
  for (const rodzaj of ["stozek", "linia", "oliwa"]) assert.ok(atakObszarowy({ obszar: { rodzaj, nakladanie: [] } }), rodzaj);
  assert.ok(atakObszarowy({ obszar: { rodzaj: "pyl", rzut: true, nakladanie: [] } }));
  assert.equal(atakObszarowy({ obszar: { rodzaj: "pyl", nakladanie: [rani()] } }), null, "Prószenie");
  for (const rodzaj of ["petarda", "mina"]) assert.equal(atakObszarowy({ obszar: { rodzaj, rzut: true, nakladanie: [rani()] }, nakladanie: [rani([wilk])] }), null, rodzaj);
});

test("Odskok: preparat rzucony w przeciwnika — cel ma Obronę, Odskok mają stojący w obszarze", () => {
  const a = atakObszarowy({ atak: { bron: {}, cele: [wilk] }, obszar: { rodzaj: "oliwa", rzut: true, nakladanie: [rani()] }, nakladanie: [rani([wilk])] });
  assert.deepEqual(a.cele, []);
  assert.deepEqual(nazwy(postacieOdskoku(a, [dzik])), ["Dzik"]);
});

test("Odskok: aura pomija rzucającego, bez powtórzeń, wynik zostaje po wyjściu z obszaru", () => {
  const a = atakObszarowy({ obszar: { rodzaj: "zaklecieAura", aktor: mag.aktor, przypnij: true, nakladanie: [rani()] }, nakladanie: [rani([wilk])] });
  assert.equal(a.pomin, mag.aktor);
  assert.deepEqual(nazwy(postacieOdskoku(a, [mag, wilk, dzik])), ["Wilk", "Dzik"]);
  assert.deepEqual(postacieOdskoku(a, [], [{ ...dzik, metry: 2 }]), [{ ...wilk, metry: null }, { ...dzik, metry: 2 }]);
  assert.deepEqual(postacieOdskoku(a, [], [{ ...wilk, metry: 0 }]), [{ ...wilk, metry: 0 }]);
  assert.deepEqual(postacieOdskoku(null, [wilk]), []);
});

test("Odskok: metry to sukcesy", () => {
  assert.equal(metryOdskoku(3), 3);
  assert.equal(metryOdskoku(-1), 0);
  assert.equal(metryOdskoku("x"), 0);
});
