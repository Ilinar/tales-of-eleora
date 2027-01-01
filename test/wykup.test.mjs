// Wykup poziomu za PD: cena zgodna z wydanymi PD na karcie, zniżka z Treningu, ostrzeżenia i cofanie.
import { test } from "node:test";
import assert from "node:assert/strict";
import { opcjeWykupu, zebraneZnizki, wpisZakupu, cofniecieZakupu, poprawZakup, kosztZakupu, zmienKoszt, sumaKorekt } from "../module/rules/wykup.mjs";
import { kosztPostaci } from "../module/rules/rozwoj.mjs";

const postac = () => ({
  atrybuty: { krzepa: { wartosc: 2 }, wola: { wartosc: 2 }, sila: { wartosc: 2 } },
  umiejetnosci: { atletyka: { poziom: 3 }, plywanie: { poziom: 0 } },
  treningi: [{ rodzaj: "umiejetnosc", klucz: "atletyka", poziom: 4, pd: 5 }, { rodzaj: "atrybut", klucz: "krzepa", poziom: 3, pd: 40 }],
  efekty: [{ rodzaj: "kosztRozwoju", cel: "krzepa", wartosc: 5 }, { rodzaj: "kosztRozwoju", cel: "nowaUmiejetnosc", wartosc: 5 }]
});
const typ = poziom => ({ type: "typ", name: "Elear", system: { archetyp: "Kawalerzysta", poziom } });
const znajdz = (o, klucz) => o.find(x => x.klucz === klucz);

test("cena to dokładnie tyle, o ile rosną wydane PD: umiejętność i atrybut ze zniżką, zmiany z atutów, typ ×10 i ×5", () => {
  for (const mnoznik of [10, 5]) {
    const p = postac();
    const opcje = opcjeWykupu({ ...p, typy: [{ id: "t1", nazwa: "Elear", poziom: 3 }], mnoznik });
    const przed = kosztPostaci({ ...p, przedmioty: [typ(3)], mnoznik }).razem;
    for (const o of opcje) {
      const q = postac();
      if (o.rodzaj === "atrybut") q.atrybuty[o.klucz].wartosc = o.poziom;
      if (o.rodzaj === "umiejetnosc") q.umiejetnosci[o.klucz].poziom = o.poziom;
      const po = kosztPostaci({ ...q, przedmioty: [typ(o.rodzaj === "typ" ? o.poziom : 3)], mnoznik }).razem;
      assert.equal(po - przed, o.cena, `${o.klucz} ×${mnoznik}`);
    }
    assert.equal(znajdz(opcje, "t1").cena, 4 * mnoznik);
  }
  const o = opcjeWykupu(postac());
  assert.equal(znajdz(o, "atletyka").cena, 15);
  assert.deepEqual([znajdz(o, "krzepa").koszt, znajdz(o, "krzepa").znizka, znajdz(o, "krzepa").cena], [35, 17, 18], "zniżka najwyżej połowa");
  assert.equal(znajdz(o, "plywanie").cena, 10);
});

test("ostrzeżenia: brakujące PD i limit 2 × atrybut; typ na 10 poziomie odpada", () => {
  const o = opcjeWykupu({ ...postac(), wolne: 12, atrybuty: { sila: { wartosc: 1 }, krzepa: { wartosc: 1 }, zrecznosc: { wartosc: 1 } },
    typy: [{ id: "t", nazwa: "Elear", poziom: 10 }] });
  assert.equal(znajdz(o, "atletyka").brakuje, 3);
  assert.equal(znajdz(o, "atletyka").ponad, 2);
  assert.equal(znajdz(o, "plywanie").ponad, 0);
  assert.equal(znajdz(o, "t"), undefined);
});

test("zebrane zniżki: tylko na następny poziom i tylko te, które są", () => {
  assert.deepEqual(zebraneZnizki(opcjeWykupu(postac())).map(o => [o.klucz, o.obecny, o.poziom, o.znizka, o.limit]).sort(),
    [["atletyka", 3, 4, 5, 10], ["krzepa", 2, 3, 17, 17]]);
});

test("wpis zakupu i cofanie: obniża tylko dokładnie kupiony poziom", () => {
  const w = wpisZakupu(znajdz(opcjeWykupu(postac()), "atletyka"), { id: "z1", nazwa: "Atletyka" });
  assert.deepEqual(w, { id: "z1", rodzaj: "umiejetnosc", klucz: "atletyka", nazwa: "Atletyka", poziom: 4, cena: 15, znizka: 5 });
  assert.equal(cofniecieZakupu(w, 4), "obniz");
  assert.equal(cofniecieZakupu(w, 5), "wyzszy");
  assert.equal(cofniecieZakupu(w, 3), "wpis");
  assert.equal(cofniecieZakupu(w, undefined), "wpis");
});

test("zniżka zapisana albo cofnięta po zakupie zmienia cenę tylko tego poziomu", () => {
  const cel = { rodzaj: "umiejetnosc", klucz: "atletyka", poziom: 4 };
  const zakupy = [{ id: "a", ...cel, cena: 20, znizka: 0 }, { id: "b", ...cel, poziom: 5, cena: 25, znizka: 0 }];
  const po = poprawZakup(zakupy, cel, 5);
  assert.deepEqual(po.map(z => [z.cena, z.znizka]), [[15, 5], [25, 0]]);
  assert.deepEqual(poprawZakup(po, cel, -5), zakupy);
  assert.equal(poprawZakup(zakupy, { ...cel, klucz: "blef" }, 5), null);
});

test("ręcznie zmieniony koszt: do wydanych PD dochodzi tylko różnica, dopóki postać ma ten poziom", () => {
  const w = { id: "z1", rodzaj: "umiejetnosc", klucz: "atletyka", poziom: 4, cena: 20, znizka: 0 };
  assert.equal(kosztZakupu(w), 20, "stary wpis bez korekty");
  const taniej = zmienKoszt(w, 12), drozej = zmienKoszt(w, 25);
  assert.deepEqual([taniej.korekta, kosztZakupu(taniej), drozej.korekta, kosztZakupu(drozej)], [-8, 12, 5, 25]);
  assert.equal(sumaKorekt([taniej], () => 4), -8);
  assert.equal(sumaKorekt([taniej], () => 6), -8, "wyższy poziom zawiera ten kupiony");
  assert.equal(sumaKorekt([taniej], () => 3), 0, "poziom stracony");
  assert.equal(sumaKorekt([taniej], () => undefined), 0, "typu już nie ma");
  assert.equal(sumaKorekt([taniej, drozej], () => 4), 5, "ten sam poziom kupiony drugi raz: ostatni wpis");
  assert.equal(sumaKorekt(undefined, () => 4), 0);
});

test("zniżka z Treningu po ręcznej zmianie kosztu zostawia korektę, a koszt nie schodzi poniżej 0", () => {
  const darmo = zmienKoszt({ id: "z1", rodzaj: "umiejetnosc", klucz: "atletyka", poziom: 4, cena: 20, znizka: 0 }, 0);
  const [po] = poprawZakup([darmo], darmo, 5);
  assert.equal(po.korekta, -20);
  assert.equal(kosztZakupu(po), 0);
  assert.equal(sumaKorekt([po], () => 4), -15, "wyliczone 15 PD mniej 15 daje 0");
});
