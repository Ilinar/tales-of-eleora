import { test } from "node:test";
import assert from "node:assert/strict";
import { sumyAtutow, sumaNegatywnych, uwagiTworzenia, niewydanePd, dopiszNiewydane, brakiPoziomow, liczbaArchetypow, TWORZENIE_DOMYSLNE, USTAWIENIA_TWORZENIA } from "../module/rules/tworzenie.mjs";
import { kosztPostaci } from "../module/rules/rozwoj.mjs";
import { UMIEJETNOSCI } from "../module/config.mjs";

const cecha = (rodzaj, koszt) => ({ type: "cecha", name: `${rodzaj} ${koszt}`, system: { rodzaj, koszt } });
const komplet = [
  { type: "plemie", name: "P", system: {} }, { type: "stan", name: "S", system: { koszt: 0 } },
  { type: "typ", name: "T", system: { archetyp: "A", poziom: 1 } }
];
const uwagi = ({ atrybuty = {}, umiejetnosci = {}, przedmioty = komplet, wartosc = 0, limity = TWORZENIE_DOMYSLNE, znane = null } = {}) => uwagiTworzenia({
  pd: { wartosc, koszty: kosztPostaci({ atrybuty, umiejetnosci, przedmioty }).grupy },
  limity, atrybuty, umiejetnosci, definicje: UMIEJETNOSCI, przedmioty, znane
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

test("limit w sztukach liczy tylko atuty z kosztem, 0 to zero, a „brak” niczego nie ogranicza", () => {
  const przedmioty = [cecha("pozytywna", 30), cecha("pozytywna", 60), cecha("pozytywna", 0), cecha("bojowa", 10)];
  const { grupy } = kosztPostaci({ przedmioty });
  const l = zmiany => sumyAtutow(grupy, { ...TWORZENIE_DOMYSLNE, ...zmiany }).map(x => x.przekroczony);
  assert.deepEqual(l({}), [true, false, true]);
  assert.deepEqual(l({ trybCech: "sztuki", limitCech: 2, trybAtutow: "brak" }), [false, false, false]);
  assert.deepEqual(l({ trybCech: "sztuki", limitCech: 1, trybZdolnosci: "sztuki", limitZdolnosci: 0, trybAtutow: "sztuki", limitAtutow: 3 }), [true, true, false]);
  assert.deepEqual(l({ limitCech: 0, limitZdolnosci: 0, limitAtutow: 0 }), [true, true, true]);
  assert.deepEqual(uwagi({ przedmioty: [...komplet, ...przedmioty], limity: { ...TWORZENIE_DOMYSLNE, trybCech: "sztuki", limitCech: 1, trybAtutow: "brak" } }),
    [{ klucz: "limitSztuk", grupa: "cechy", suma: 2, limit: 1 }]);
});

test("cechy negatywne: PD ponad limit przepadają, w sztukach i bez limitu wszystkie dają PD", () => {
  const przedmioty = [cecha("negatywna", 20), cecha("negatywna", 40), cecha("negatywna", 0)];
  const licz = zmiany => {
    const limity = { ...TWORZENIE_DOMYSLNE, ...zmiany };
    const pd = kosztPostaci({ przedmioty, limitNegatywnych: limity.limitNegatywnych, trybNegatywnych: limity.trybNegatywnych });
    return [pd.negatywne, pd.przepada, sumaNegatywnych(pd, limity).przekroczony];
  };
  assert.deepEqual(licz({}), [50, 10, true]);
  assert.deepEqual(licz({ limitNegatywnych: 60 }), [60, 0, false]);
  assert.deepEqual(licz({ limitNegatywnych: 0 }), [0, 60, true]);
  assert.deepEqual(licz({ trybNegatywnych: "sztuki", limitNegatywnych: 2 }), [60, 0, false]);
  assert.deepEqual(licz({ trybNegatywnych: "sztuki", limitNegatywnych: 1 }), [60, 0, true]);
  assert.deepEqual(licz({ trybNegatywnych: "brak", limitNegatywnych: 0 }), [60, 0, false]);
  const pd = { wartosc: 0, ...kosztPostaci({ przedmioty }) };
  assert.deepEqual(uwagiTworzenia({ pd: { ...pd, koszty: pd.grupy }, limity: TWORZENIE_DOMYSLNE, atrybuty: {}, umiejetnosci: {}, definicje: UMIEJETNOSCI, przedmioty: komplet }),
    [{ klucz: "przepada", suma: 60, limit: 50, ile: 10 }]);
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

test("braki poziomów: atrybut ponad limit, atrybut bez umiejętności, umiejętność ponad 2 × atrybut", () => {
  const b = brakiPoziomow({
    atrybuty: { sila: { wartosc: 4 }, zrecznosc: { wartosc: 2 }, wola: { wartosc: 3 }, intelekt: { wartosc: 1 } },
    umiejetnosci: { atletyka: { poziom: 6 }, akrobatyka: { poziom: 1 }, alchemia: { poziom: 3 } },
    definicje: UMIEJETNOSCI, maxAtrybut: 3
  });
  assert.deepEqual(b.atrybuty.sila, [{ klucz: "atrybut", atrybut: "sila", poziom: 4, limit: 3 }]);
  assert.deepEqual(b.atrybuty.zrecznosc, [{ klucz: "podniesienie", atrybut: "zrecznosc", poziom: 2, potrzebny: 2 }]);
  assert.deepEqual(b.atrybuty.wola, [], "Wola 3 mieści się w limicie i nie ma umiejętności");
  assert.deepEqual(b.umiejetnosci.alchemia, [{ klucz: "umiejetnosc", umiejetnosc: "alchemia", poziom: 3, limit: 2 }]);
  assert.deepEqual(b.umiejetnosci.atletyka, []);
  // Po zakończeniu tworzenia (limit null) zostają tylko zasady rozwoju.
  const poTworzeniu = brakiPoziomow({ atrybuty: { sila: { wartosc: 4 } }, umiejetnosci: { atletyka: { poziom: 6 } }, definicje: UMIEJETNOSCI });
  assert.deepEqual(poTworzeniu.atrybuty.sila, []);
});

test("limity z postaci: najwyższy atrybut, poziom typu i liczba archetypów", () => {
  assert.deepEqual(Object.values(USTAWIENIA_TWORZENIA).filter(k => !(k in TWORZENIE_DOMYSLNE)), []);
  const limity = { ...TWORZENIE_DOMYSLNE, maxAtrybut: 4, maxPoziomTypu: 2, maxArchetypow: 1 };
  assert.deepEqual(uwagi({ atrybuty: { wola: { wartosc: 4 } }, limity }), []);
  assert.deepEqual(uwagi({ atrybuty: { wola: { wartosc: 5 } }, limity }).map(u => [u.klucz, u.limit]), [["atrybut", 4]]);
  const typ2 = komplet.map(i => i.type === "typ" ? { ...i, system: { ...i.system, poziom: 2 } } : i);
  assert.deepEqual(uwagi({ przedmioty: typ2, limity }), []);
  const dwa = [...komplet, { type: "archetyp", name: "B", system: {} }, { type: "typ", name: "T2", system: { archetyp: "B", poziom: 1 } }];
  assert.equal(liczbaArchetypow(dwa), 2);
  assert.deepEqual(uwagi({ przedmioty: dwa }), []);
  assert.deepEqual(uwagi({ przedmioty: dwa, limity }), [{ klucz: "archetypy", ile: 2, limit: 1 }]);
});

test("uwaga o niespełnionych wymaganiach atutu, tylko z listą znanych nazw", () => {
  const znane = { plemie: ["Kharowie", "P"], stan: [], archetyp: [], typ: [], atut: [], umiejetnosci: Object.keys(UMIEJETNOSCI), atrybuty: [] };
  const atut = { type: "cecha", name: "Napad", system: { rodzaj: "plemienna", koszt: 0, wymagania: "Plemię – Khar" } };
  assert.deepEqual(uwagi({ przedmioty: [...komplet, atut] }), []);
  assert.deepEqual(uwagi({ przedmioty: [...komplet, atut], znane }), [{ klucz: "wymagania", nazwa: "Napad", braki: "Plemię – Khar" }]);
  const khar = komplet.map(i => i.type === "plemie" ? { ...i, name: "Kharowie" } : i);
  assert.deepEqual(uwagi({ przedmioty: [...khar, atut], znane }), []);
});
