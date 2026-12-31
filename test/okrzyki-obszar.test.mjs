import { test } from "node:test";
import assert from "node:assert/strict";
import { SKRYPTY_ATUTOW } from "../module/config.mjs";
import {
  PIESN, metryPiesni, poziomTypuZeSkryptu, nakladanieSilySymbolu, celeZZetonow, poczatekWlasnejTury, dopiszOkrzykSztandaru, okrzykiSztandaru
} from "../module/rules/okrzyki-obszar.mjs";
import { metryNaPoziom } from "../module/rules/obszary.mjs";
import { zdolnosciPostaci, grupujZdolnosci, WYWOLANIA_ZDOLNOSCI } from "../module/rules/zdolnosci.mjs";

test("Pieśń: test Występów o trudności 3, promień 1 m i 1 m więcej za każde 3 sukcesy", () => {
  assert.equal(PIESN.umiejetnosc, "wystepy");
  assert.equal(PIESN.trudnosc, 3);
  assert.equal(metryPiesni(3), 2);
  assert.equal(metryPiesni(5), 2);
  assert.equal(metryPiesni(6), 3);
  assert.equal(metryPiesni(2), 1);
  assert.equal(metryPiesni(-1), 1);
});

test("Sztandar: poziom typu z najwyższej zdolności tego samego typu daje promień 1, 2 albo 3 m", () => {
  const z = (poziom, skrypt = "", zrodlo = "typ1") => ({ type: "zdolnosc", system: { poziom, skrypt, zrodlo } });
  const items = [z(1, "sztandar"), z(2), z(5, "silaSymbolu"), z(7), z(9, "", "inny"), { type: "bron", system: { poziom: 10 } }];
  assert.equal(poziomTypuZeSkryptu(items, "sztandar"), 7);
  assert.equal(metryNaPoziom("sztandar", poziomTypuZeSkryptu(items, "sztandar")), 2);
  assert.equal(metryNaPoziom("sztandar", poziomTypuZeSkryptu([...items, z(10)], "sztandar")), 3);
  assert.equal(metryNaPoziom("sztandar", poziomTypuZeSkryptu([z(1, "sztandar"), z(5)], "sztandar")), 1);
  assert.equal(poziomTypuZeSkryptu(items, "celowaPiesn"), 0);
  // Zdolność bez typu (wpisana ręcznie): jej własny poziom.
  assert.equal(poziomTypuZeSkryptu([z(6, "sztandar", "")], "sztandar"), 6);
});

test("Siła Symbolu: dwa przyciski (Atak, Obrona) po 1 kości, czas jak w Okrzyku, bez Okrzyku z efektem jedna runda", () => {
  const o = { nazwa: "Siła Symbolu", klucz: "Item.x", aktor: "Actor.a", zrodlo: "Ala: Siła Symbolu", etykiety: { atak: "Atak", obrona: "Obrona" } };
  const [atak, obrona] = nakladanieSilySymbolu({ tury: 2, koniec: "turaCelu", liczy: "Actor.a" }, o);
  assert.equal(atak.nazwa, "Siła Symbolu: Atak");
  assert.deepEqual(atak.efekty, [{ rodzaj: "pula", cel: "atak", wartosc: 1, zawsze: true }]);
  assert.deepEqual(obrona.efekty[0].cel, "obrona");
  assert.equal(atak.tury, 2);
  assert.equal(atak.koniec, "turaCelu");
  assert.notEqual(atak.klucz, obrona.klucz);
  const bez = nakladanieSilySymbolu(null, o);
  assert.equal(bez[0].tury, 1);
  assert.equal(bez[0].koniec, "nastepnaTuraUzywajacego");
  assert.equal(bez[0].liczy, "Actor.a");
});

test("cele z żetonów w obszarze: bez powtórzeń i bez wskazanej postaci (Pieśń: bez Minstrela)", () => {
  const zetony = [{ aktor: "A", nazwa: "Ala" }, { aktor: "B", nazwa: "Bolek" }, { aktor: "A", nazwa: "Ala 2" }, { aktor: "", nazwa: "pusty" }];
  assert.deepEqual(celeZZetonow(zetony), [{ aktor: "A", nazwa: "Ala" }, { aktor: "B", nazwa: "Bolek" }]);
  assert.deepEqual(celeZZetonow(zetony, { bez: ["A"] }), [{ aktor: "B", nazwa: "Bolek" }]);
});

test("Obdarowanie: Okrzyki na Sztandar od początku ostatniej własnej tury Chorążego", () => {
  // Chorąży ma turę nr 1 w kolejce; teraz runda 3, tura 2 (po nim): jego tura zaczęła się w rundzie 3, turze 1.
  assert.deepEqual(poczatekWlasnejTury({ runda: 3, tura: 2 }, 1), { runda: 3, tura: 1 });
  // Teraz runda 3, tura 0 (przed nim): jego ostatnia tura była w rundzie 2.
  assert.deepEqual(poczatekWlasnejTury({ runda: 3, tura: 0 }, 1), { runda: 2, tura: 1 });
  // Postaci nie ma w kolejce: od bieżącej tury.
  assert.deepEqual(poczatekWlasnejTury({ runda: 3, tura: 0 }, -1), { runda: 3, tura: 0 });

  let p = { walka: "w1" };
  p = dopiszOkrzykSztandaru(p, { wiadomosc: "m1", nazwa: "Do Ataku" }, { runda: 2, tura: 1 });
  p = dopiszOkrzykSztandaru(p, { wiadomosc: "m2", nazwa: "Do Obrony" }, { runda: 2, tura: 3 });
  p = dopiszOkrzykSztandaru(p, { wiadomosc: "m3", nazwa: "Otucha" }, { runda: 3, tura: 1 });
  assert.deepEqual(okrzykiSztandaru(p, { runda: 2, tura: 1 }).map(w => w.wiadomosc), ["m1", "m2", "m3"]);
  assert.deepEqual(okrzykiSztandaru(p, { runda: 3, tura: 1 }).map(w => w.wiadomosc), ["m3"]);
  // Poza walką (bez pamięci) nic się nie zapisuje.
  assert.equal(dopiszOkrzykSztandaru(null, { wiadomosc: "m4" }, { runda: 1, tura: 0 }), null);
  assert.deepEqual(okrzykiSztandaru(null, { runda: 1, tura: 0 }), []);
  // Lista ma limit: najstarsze wpisy odpadają.
  let q = { walka: "w1" };
  for (let i = 0; i < 30; i++) q = dopiszOkrzykSztandaru(q, { wiadomosc: `m${i}`, nazwa: "" }, { runda: i, tura: 0 });
  assert.equal(q.sztandar.length, 20);
  assert.equal(q.sztandar[0].wiadomosc, "m10");
});

test("lista akcji: Sztandar daje pozycję „Wbij albo podnieś Sztandar” (akcja Interakcji), Pieśń i Obdarowanie to reakcje z działaniem", () => {
  for (const s of ["sztandar", "silaSymbolu", "celowaPiesn", "wiecznySztandar"]) assert.ok(SKRYPTY_ATUTOW[s], s);
  assert.equal(WYWOLANIA_ZDOLNOSCI["Pieśń"], "piesn");
  assert.equal(WYWOLANIA_ZDOLNOSCI["Obdarowanie"], "obdarowanie");
  const typ = { id: "t1", name: "Chorąży", type: "typ", system: { opis: "" } };
  const items = [
    typ,
    { id: "z1", name: "Sztandar", type: "zdolnosc", system: { poziom: 1, zrodlo: "t1", skrypt: "sztandar", opis: "<p>Otrzymujesz Sztandar.</p>", efekty: [] } },
    { id: "z9", name: "Obdarowanie", type: "zdolnosc", system: { poziom: 9, zrodlo: "t1", skrypt: "",
      opis: "<blockquote><p><strong>Obdarowanie</strong> (reakcja)<br>W ramach reakcji możesz nałożyć efekty.</p></blockquote>", efekty: [] } }
  ];
  const lista = zdolnosciPostaci({ archetypy: [{ archetyp: null, typ, poziom: 9 }], items });
  const wbij = lista.find(z => z.nazwa === "Wbij albo podnieś Sztandar");
  assert.ok(wbij);
  assert.equal(wbij.wywolanie, "sztandar");
  assert.equal(wbij.koszt.rodzaj, "akcja");
  assert.equal(wbij.koszt.nazwa, "Interakcji");
  const { reakcje } = grupujZdolnosci(lista);
  assert.equal(reakcje.find(z => z.nazwa === "Obdarowanie")?.wywolanie, "obdarowanie");
});
