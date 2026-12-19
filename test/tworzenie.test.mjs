import { test } from "node:test";
import assert from "node:assert/strict";
import { sumyAtutow, uwagiTworzenia, niewydanePd, dopiszNiewydane, TWORZENIE_DOMYSLNE } from "../module/rules/tworzenie.mjs";
import { kosztPostaci } from "../module/rules/rozwoj.mjs";
import { UMIEJETNOSCI } from "../module/config.mjs";

const cecha = (rodzaj, koszt) => ({ type: "cecha", name: `${rodzaj} ${koszt}`, system: { rodzaj, koszt } });
const komplet = [
  { type: "plemie", name: "P", system: {} }, { type: "stan", name: "S", system: { koszt: 0 } },
  { type: "typ", name: "T", system: { archetyp: "A", poziom: 1 } }
];
const uwagi = ({ atrybuty = {}, umiejetnosci = {}, przedmioty = komplet, wartosc = 0, limity = TWORZENIE_DOMYSLNE } = {}) => uwagiTworzenia({
  pd: { wartosc, koszty: kosztPostaci({ atrybuty, umiejetnosci, przedmioty }).grupy },
  limity, atrybuty, umiejetnosci, definicje: UMIEJETNOSCI, przedmioty
});
const limity = (...cechy) => uwagi({ przedmioty: [...komplet, ...cechy] }).map(u => [u.klucz, u.grupa, u.suma]);

test("poprawna postać nie ma uwag", () => {
  assert.deepEqual(uwagi({ atrybuty: { sila: { wartosc: 2 }, wola: { wartosc: 3 } }, umiejetnosci: { atletyka: { poziom: 2 } } }), []);
});

test("limity: pod limitem i równo nie ma uwagi, ponad nim każdy limit liczy się osobno", () => {
  assert.deepEqual(limity(cecha("pozytywna", 40)), []);
  assert.deepEqual(limity(cecha("pozytywna", 20), cecha("plemienna", 30)), []);
  assert.deepEqual(limity(cecha("pozytywna", 30), cecha("bojowa", 30)), [["limit", "atuty", 60]]);
  assert.deepEqual(limity(cecha("pozytywna", 51)), [["limit", "cechy", 51], ["limit", "atuty", 51]]);
  assert.deepEqual(limity(cecha("bojowa", 30), cecha("uzytkowa", 30)), [["limit", "zdolnosci", 60], ["limit", "atuty", 60]]);
  assert.deepEqual(limity(cecha("negatywna", 99), cecha("akcja", 99)), []);
});

test("uwaga, gdy umiejętność do wyboru ze stanu nie jest wybrana", () => {
  const stan = wyborPoziom => komplet.map(i => i.type === "stan" ? { ...i, system: { koszt: 0, wyborPoziom } } : i);
  assert.deepEqual(uwagi({ przedmioty: stan(2) }), [{ klucz: "wybor", nazwa: "S", poziom: 2 }]);
  assert.deepEqual(uwagi({ przedmioty: stan(0) }), []);
});

test("limity zmienione na postaci", () => {
  const koszty = kosztPostaci({ przedmioty: [cecha("pozytywna", 30), cecha("bojowa", 30)] }).grupy;
  assert.deepEqual(sumyAtutow(koszty, { limitCech: 20, limitZdolnosci: 30, limitAtutow: 100 }).map(x => [x.suma, x.przekroczony]),
    [[30, true], [30, false], [60, false]]);
});

test("uwagi: braki, PD, atrybuty, umiejętności, poziom typu", () => {
  assert.deepEqual(uwagi({ przedmioty: [] }).map(u => u.typ), ["plemie", "stan", "typ"]);
  assert.deepEqual(uwagi({ wartosc: -5 }), [{ klucz: "pd", ile: 5 }]);
  assert.deepEqual(uwagi({ atrybuty: { wola: { wartosc: 4 } } }).map(u => u.klucz), ["atrybut"]);
  assert.deepEqual(uwagi({ atrybuty: { sila: { wartosc: 3 } }, umiejetnosci: { atletyka: { poziom: 3 } } }),
    [{ klucz: "podniesienie", atrybut: "sila", poziom: 3, potrzebny: 4 }]);
  assert.deepEqual(uwagi({ atrybuty: { sila: { wartosc: 1 } }, umiejetnosci: { atletyka: { poziom: 3 } } }),
    [{ klucz: "umiejetnosc", umiejetnosc: "atletyka", poziom: 3, limit: 2 }]);
  const typ2 = komplet.map(i => i.type === "typ" ? { ...i, system: { ...i.system, poziom: 2 } } : i);
  assert.deepEqual(uwagi({ przedmioty: typ2 }).map(u => u.klucz), ["typ"]);
});

test("niewydane PD: bez zdobytych na sesjach, powtórne zakończenie w tym samym wpisie", () => {
  assert.equal(niewydanePd({ wartosc: 30, zdobyte: 0 }), 30);
  assert.equal(niewydanePd({ wartosc: 70, zdobyte: 50 }), 20);
  assert.equal(niewydanePd({ wartosc: 30, zdobyte: 50 }), 0);
  assert.equal(niewydanePd({ wartosc: -10, zdobyte: 0 }), 0);
  const trening = { nazwa: "Trening", wartosc: -20, opis: "" };
  assert.deepEqual(dopiszNiewydane([trening], "N", 0), [trening]);
  const raz = dopiszNiewydane([trening], "N", 30);
  assert.deepEqual(raz, [trening, { nazwa: "N", wartosc: 30, opis: "" }]);
  assert.equal(dopiszNiewydane(raz, "N", 5)[1].wartosc, 35);
});
