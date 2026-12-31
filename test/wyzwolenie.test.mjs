// Zaskoczenie bez Reakcji, Ruch przy Zmrożeniu i Powaleniu, Wyzwolenie z osobną Trudnością każdego źródła i cofanie.
import { test } from "node:test";
import assert from "node:assert/strict";
import { premiaZaskoczenia } from "../module/rules/starcie.mjs";
import { ruchZeStanami } from "../module/rules/pochodne.mjs";
import { zmienListeStanow } from "../module/rules/efekty-czasowe.mjs";
import { zapisZmian, odwrocenie, opisCofniecia } from "../module/rules/cofanie.mjs";
import { wynikCelu } from "../module/czat/karty.mjs";
import {
  dodajZrodlo, przytnijZrodla, zrodlaZFlag, sprawcyZeZrodel, grupyStanu, planZdjecia, planTrudnosci, nazwaIluzji, ramkiWyzwolenia, NIEZNANY_SPRAWCA
} from "../module/rules/wyzwolenie.mjs";

const U = "unieruchomienie";
const efekt = (id, sprawca, sila, dane = {}) => ({ id, sprawca, system: { aktywna: true, stany: [{ stan: U, poziom: 1, sila, ...dane }] } });

test("Zaskoczony dostaje +1 obrażenie tylko bez wolnej Reakcji; karta sprzed tej zasady zostaje bez zmian", () => {
  assert.equal(premiaZaskoczenia({ zaskoczony: true, bezReakcji: true }), 1);
  assert.equal(premiaZaskoczenia({ zaskoczony: true, bezReakcji: false }), 0);
  assert.equal(premiaZaskoczenia({ zaskoczony: true }), 1);
  assert.equal(premiaZaskoczenia({ zaskoczony: false, bezReakcji: true }), 0);
  assert.equal(premiaZaskoczenia(null), 0);
  const wynik = o => {
    const cel = { obrona: { sukcesy: 1, pancerz: 0, odpornosc: 0, ochrona: {}, reakcja: "obrona", zaskoczony: true, ...o } };
    return wynikCelu({ atak: { bron: { obrazenia: 3, typ: "fizyczne", rodzaje: [] }, efekty: {}, cele: [cel] } }, cel, { sukcesy: 2 });
  };
  assert.equal(wynik({ bezReakcji: true }).obrazenia[0].surowe - wynik({ bezReakcji: false }).obrazenia[0].surowe, 1);
  assert.equal(wynik({ bezReakcji: false }).skladniki.some(s => s.klucz === "zaskoczony"), false);
});

test("Ruch: Zmrożenie odejmuje 1 m za każde, Powalenie zostawia najwyżej 1 m", () => {
  assert.equal(ruchZeStanami(5), 5);
  assert.equal(ruchZeStanami(5, { zmrozenie: 1 }), 4);
  assert.equal(ruchZeStanami(5, { zmrozenie: 3 }), 2);
  assert.equal(ruchZeStanami(2, { zmrozenie: 3 }), 0);
  assert.equal(ruchZeStanami(5, { powalenie: 1 }), 1);
  assert.equal(ruchZeStanami(5, { powalenie: 1, zmrozenie: 1 }), 1);
  assert.equal(ruchZeStanami(3, { powalenie: 1, zmrozenie: 3 }), 0);
  assert.equal(ruchZeStanami(0, { powalenie: 1 }), 0);
});

test("źródła: ten sam sprawca ma Siłę od nowa, spadek poziomu zabiera najpierw nieznane", () => {
  let z = dodajZrodlo([], { sprawca: "Actor.A", ile: 1, sila: 4 });
  z = dodajZrodlo(z, { sprawca: "Actor.B", ile: 1, sila: 2 });
  z = dodajZrodlo(z, { sprawca: "Actor.A", ile: 1, sila: 3 });
  assert.deepEqual(z, [{ sprawca: "Actor.A", ile: 2, sila: 3 }, { sprawca: "Actor.B", ile: 1, sila: 2 }]);
  assert.deepEqual(sprawcyZeZrodel(z), { "Actor.A": 2, "Actor.B": 1 });
  assert.deepEqual(przytnijZrodla([...z, { sprawca: "", ile: 1, sila: 0 }], 2), [{ sprawca: "Actor.A", ile: 2, sila: 3 }]);
  assert.deepEqual(przytnijZrodla(z, 0), []);
});

test("źródła ze starszej flagi, także rozbitej przez Foundry na zagnieżdżone pola", () => {
  const oczekiwane = [{ sprawca: "Actor.abc", ile: 2, sila: 0 }];
  assert.deepEqual(zrodlaZFlag(undefined, { "Actor.abc": 2 }), oczekiwane);
  assert.deepEqual(zrodlaZFlag(undefined, { Actor: { abc: 2 } }), oczekiwane);
  assert.deepEqual(zrodlaZFlag([], { "Actor.abc": 2 }), []);
  assert.deepEqual(zrodlaZFlag(), []);
});

test("grupy: każda trzymająca postać osobno, stan z menu żetonu jako nieznane źródło", () => {
  const dane = { osobny: { poziom: 2, zrodla: [{ sprawca: "A", ile: 1, sila: 3 }] },
    efekty: [efekt("x", "B", 6), efekt("y", "zastepca", 5, { sprawca: "A" }), { ...efekt("z", "C", 9), system: { aktywna: false, stany: [{ stan: U, poziom: 1, sila: 9 }] } }] };
  assert.deepEqual(grupyStanu(U, dane), [{ sprawca: "B", sila: 6 }, { sprawca: "A", sila: 5 }, { sprawca: "", sila: 0 }]);
  assert.deepEqual(grupyStanu(U, {}), []);
});

test("udane Wyzwolenie zdejmuje wszystko od jednej postaci, a resztę zostawia", () => {
  const dane = { osobny: { poziom: 2, zrodla: [{ sprawca: "A", ile: 1, sila: 3 }, { sprawca: "B", ile: 1, sila: 2 }] }, efekty: [efekt("x", "A", 6), efekt("y", "B", 4)] };
  const plan = planZdjecia(U, dane, "A");
  assert.deepEqual(plan.osobny, { poziom: 1, zrodla: [{ sprawca: "B", ile: 1, sila: 2 }] });
  assert.deepEqual(plan.efekty, [{ id: "x", stany: [] }]);
  assert.deepEqual(planZdjecia(U, dane, "C"), { osobny: null, efekty: [] });
  // Dwie postacie dołożyły więcej poziomów, niż mieści stan: zostaje tyle, ile dała druga.
  const pelny = { osobny: { poziom: 3, zrodla: [{ sprawca: "A", ile: 2, sila: 1 }, { sprawca: "B", ile: 2, sila: 1 }] } };
  assert.equal(planZdjecia(U, pelny, "A").osobny.poziom, 2);
});

test("nieudane Wyzwolenie obniża Trudność tylko tej postaci", () => {
  const dane = { osobny: { poziom: 1, zrodla: [{ sprawca: "A", ile: 1, sila: 3 }] }, efekty: [efekt("x", "A", 5, { bezPoziomu: true }), efekt("y", "B", 4)] };
  const plan = planTrudnosci(U, dane, "A", { ile: 2 });
  assert.deepEqual([plan.przed, plan.po], [5, 3]);
  assert.equal(plan.osobny.zrodla[0].sila, 3);
  assert.deepEqual(plan.efekty.map(e => [e.id, e.stany[0].sila, e.stany[0].bezPoziomu]), [["x", 3, true]]);
  assert.equal(planTrudnosci(U, dane, "A", { ile: 9 }).po, 0);
  assert.equal(planTrudnosci(U, dane, "C", { ile: 1 }), null);
  // Siła nieznana: dopiero liczba z okna testu.
  const nieznana = { osobny: { poziom: 1, zrodla: [] } };
  assert.equal(planTrudnosci(U, nieznana, "", { ile: 1 }), null);
  assert.deepEqual(planTrudnosci(U, nieznana, "", { ile: 1, trudnosc: 4 }).osobny, { poziom: 1, zrodla: [{ sprawca: "", ile: 1, sila: 3 }] });
});

test("Hart: zwykła Trudność 2 i 3, spadek 2 → 1 → stan znika, zaklęcie z własną Trudnością", () => {
  const reczne = { osobny: { poziom: 1, zrodla: [] } };
  assert.deepEqual(grupyStanu("przerazenie", reczne), [{ sprawca: "", sila: 2 }]);
  assert.deepEqual(grupyStanu("szal", reczne), [{ sprawca: "", sila: 3 }]);
  const po = planTrudnosci("przerazenie", reczne, "", { ile: 1 });
  assert.equal(po.po, 1);
  assert.deepEqual(grupyStanu("przerazenie", { osobny: po.osobny }), [{ sprawca: "", sila: 1 }]);
  assert.equal(planTrudnosci("przerazenie", { osobny: po.osobny }, "", { ile: 1 }).po, 0);
  // Dwa źródła to jedna Trudność i jedno zdjęcie.
  const szal = (id, sila) => ({ id, sprawca: id, system: { stany: [{ stan: "szal", poziom: 1, sila }] } });
  const dwa = { efekty: [szal("a", 1), szal("b", 5)] };
  assert.deepEqual(grupyStanu("szal", dwa), [{ sprawca: "", sila: 5 }]);
  assert.equal(planZdjecia("szal", dwa, "").efekty.length, 2);
});

test("zmiana poziomu w efekcie zostawia Siłę, sprawcę i znacznik", () => {
  assert.deepEqual(zmienListeStanow([{ stan: U, poziom: 2, sila: 4, sprawca: "A", bezPoziomu: true }], U, 1),
    [{ stan: U, poziom: 1, sila: 4, sprawca: "A", bezPoziomu: true }]);
});

test("cofnięcie przywraca poziom, sprawcę i Trudność, ale nie nadpisuje późniejszej zmiany", () => {
  const A = { sprawca: "A", ile: 1, sila: 3 }, B = { sprawca: "B", ile: 1, sila: 2 };
  const przed = { osobne: { [U]: 2 }, osobneZrodla: { [U]: [A, B] } };
  // Udane Wyzwolenie od A.
  const po = { osobne: { [U]: 1 }, osobneZrodla: { [U]: [B] } };
  const zapis = zapisZmian(przed, po, { zdjecie: true });
  const o = odwrocenie(zapis, po);
  assert.equal(o.stany[U], 2);
  assert.deepEqual(o.zrodla[U], [A, B]);
  assert.deepEqual(odwrocenie(zapis, { osobne: { [U]: 2 }, osobneZrodla: { [U]: [B, A] } }).zrodla, {});
  // Nieudane: zmienia się sama Trudność.
  const nizsza = { osobne: { [U]: 2 }, osobneZrodla: { [U]: [{ ...A, sila: 1 }, B] } };
  const z2 = zapisZmian(przed, nizsza, { zdjecie: true });
  const o2 = odwrocenie(z2, nizsza);
  assert.deepEqual(o2.stany, {});
  assert.deepEqual(o2.zrodla[U], [A, B]);
  assert.deepEqual(opisCofniecia(o2, nizsza, z2).trudnosci, [U]);
  assert.equal(opisCofniecia(o, po, zapis).trudnosci, undefined);
});

test("nieudana próba nie podnosi Trudności słabszego źródła tej samej postaci", () => {
  const dwa = { efekty: [efekt("x", "A", 6), efekt("y", "A", 2)] };
  assert.deepEqual(planTrudnosci(U, dwa, "A", { ile: 1 }).efekty.map(e => e.stany[0].sila), [5, 2]);
  assert.deepEqual(planTrudnosci(U, dwa, "A", { ile: 5 }).efekty.map(e => e.stany[0].sila), [1, 1]);
  // Większa liczba z okna dotyczy najsilniejszego źródła.
  assert.deepEqual(planTrudnosci(U, dwa, "A", { ile: 1, trudnosc: 9 }).efekty.map(e => e.stany[0].sila), [8, 2]);
  const lek = { osobny: { poziom: 1, zrodla: [] }, efekty: [{ id: "z", sprawca: "M", system: { stany: [{ stan: "przerazenie", poziom: 1, sila: 6 }] } }] };
  const plan = planTrudnosci("przerazenie", lek, "", { ile: 1 });
  assert.deepEqual([plan.osobny.zrodla[0].sila, plan.efekty[0].stany[0].sila], [2, 5]);
});

test("wzmocnienie Unieruchomienia z nieznanego źródła zostaje w tej samej grupie", () => {
  const dane = { osobny: { poziom: 1, zrodla: [{ sprawca: "", ile: 1, sila: 3 }] }, efekty: [efekt("p", "B", 5, { sprawca: NIEZNANY_SPRAWCA, bezPoziomu: true })] };
  assert.deepEqual(grupyStanu(U, dane), [{ sprawca: "", sila: 5 }]);
  const plan = planZdjecia(U, dane, "");
  assert.deepEqual([plan.osobny.poziom, plan.efekty[0].stany], [0, []]);
});

test("cofnięcie starszej z dwóch nieudanych prób oddaje tylko jej sukcesy", () => {
  const stan = sila => ({ osobne: { [U]: 1 }, osobneZrodla: { [U]: [{ sprawca: "A", ile: 1, sila }] } });
  const pierwsza = zapisZmian(stan(6), stan(4), { zdjecie: true });
  assert.equal(odwrocenie(pierwsza, stan(1)).zrodla[U][0].sila, 3);
  const lek = sila => ({ osobne: { przerazenie: 1 }, osobneZrodla: { przerazenie: [{ sprawca: "", ile: 1, sila }] } });
  assert.equal(odwrocenie(zapisZmian(lek(0), lek(1)), lek(1)).zrodla.przerazenie[0].sila, 0);
  // Iluzja: ten sam wpis z nową liczbą.
  const iluzja = t => ({ efekty: { i: { _id: "i", name: "Iluzja", flags: { "tales-of-eleora": { trudnoscIluzji: t } } } } });
  const zapis = zapisZmian(iluzja(5), iluzja(3), { zdjecie: true });
  assert.deepEqual(odwrocenie(zapis, iluzja(3)).iluzje, { i: 5 });
  const o = odwrocenie(zapis, iluzja(1));
  assert.deepEqual([o.iluzje, o.przywrocEfekty], [{ i: 3 }, []]);
  assert.deepEqual(opisCofniecia(o, iluzja(1), zapis).trudnosci, ["iluzja"]);
  assert.deepEqual(odwrocenie(zapis, { efekty: {} }).iluzje, {});
});

test("przyciski pod testem: zdjęcie po udanym, niższa Trudność po nieudanym", () => {
  const o = { uuid: "A", nazwa: "Ola", tytul: "W", przycisk: "Zdejmij", napis: "Zdjęto", tytulPorazki: "P", przyciskPorazki: "Obniż", napisPorazki: "Obniżono" };
  const [udany, porazka] = ramkiWyzwolenia({ ...o, stan: U, sprawca: "B" });
  assert.deepEqual(udany.cele, [{ aktor: "A", nazwa: "Ola" }]);
  assert.deepEqual(udany.wyzwolenie, { stan: U, sprawca: "B", wpis: "", trudnosc: 0 });
  assert.equal(udany.poPorazce, undefined);
  assert.deepEqual([porazka.poPorazce, porazka.zmianaSily, porazka.przycisk, porazka.napis], [true, "sukcesy", "Obniż", "Obniżono"]);
  assert.notEqual(udany.klucz, porazka.klucz);

  assert.equal(ramkiWyzwolenia({ ...o, stan: "iluzja", wpis: "x" }).length, 2);
  assert.equal(nazwaIluzji("Iluzja (Trudność 4)", 2), "Iluzja (Trudność 2)");
  assert.equal(nazwaIluzji("Smok z mgły", 3), "Smok z mgły (Trudność 3)");
});
