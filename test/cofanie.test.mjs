import { test } from "node:test";
import assert from "node:assert/strict";
import { zapisZmian, pustyZapis, odwrocenie, mozeCofnac, wpisZastosowania, dopiszWpis, bezWpisu, opisCofniecia } from "../module/rules/cofanie.mjs";

const migawka = (o = {}) => ({ fizyczne: 0, obuchowe: 0, zatrucie: 0, magia: 0, osobne: {}, krwawienia: [], efekty: {},
  umierajacy: false, martwy: false, pamiec: null, cele: null, ...o });

test("cofanie: zapis obrażeń to różnice pul, dodane stany i Krwawienia, początek Nieprzytomności i umierania", () => {
  const przed = migawka({ fizyczne: 2, osobne: { oslabienie: 1 }, krwawienia: ["k1"] });
  const po = migawka({ fizyczne: 7, obuchowe: 1, zatrucie: 2, osobne: { oslabienie: 1, oszolomienie: 1, nieprzytomnosc: 1 },
    krwawienia: ["k1", "k2"], umierajacy: true });
  assert.deepEqual(zapisZmian(przed, po), {
    pule: { fizyczne: 5, obuchowe: 1, zatrucie: 2 }, stany: { oszolomienie: 1, nieprzytomnosc: 1 }, krwawienia: ["k2"], umieranie: true
  });
});

test("cofanie: umieranie i śmierć, które trwały już wcześniej, nie trafiają do zapisu; stan w dół też nie", () => {
  const przed = migawka({ umierajacy: true, martwy: true, osobne: { zmeczenie: 3 } });
  const po = migawka({ umierajacy: true, martwy: true, osobne: { zmeczenie: 2 } });
  assert.deepEqual(zapisZmian(przed, po), {});
  assert.equal(pustyZapis(zapisZmian(przed, po)), true);
  assert.deepEqual(zapisZmian(migawka(), migawka({ martwy: true })), { martwy: true });
});

test("cofanie: leczenie to ujemna różnica; cofnięcie oddaje obrażenia", () => {
  const zapis = zapisZmian(migawka({ fizyczne: 6 }), migawka({ fizyczne: 2 }));
  assert.deepEqual(zapis, { pule: { fizyczne: -4 } });
  assert.deepEqual(odwrocenie(zapis, migawka({ fizyczne: 3 })).pule, { fizyczne: 7 });
});

test("cofanie: efekt czasowy nowy i zastąpiony; pamięć i Celowanie zapisane w całości", () => {
  const stary = { _id: "e1", name: "Błogosławieństwo", system: { tury: 1 } };
  const przed = migawka({ efekty: { e1: stary }, pamiec: "{\"a\":1}", cele: null });
  const po = migawka({ efekty: { e2: { _id: "e2", name: "Błogosławieństwo" } }, pamiec: "{\"a\":2}", cele: "[{\"poziom\":1}]" });
  assert.deepEqual(zapisZmian(przed, po), {
    noweEfekty: [{ id: "e2", nazwa: "Błogosławieństwo" }], usunieteEfekty: [stary],
    pamiec: { przed: "{\"a\":1}", po: "{\"a\":2}" }, cele: { przed: null, po: "[{\"poziom\":1}]" }
  });
});

test("cofanie: odwrócenie liczy od obecnego stanu postaci", () => {
  const zapis = { pule: { fizyczne: 5, obuchowe: 1, zatrucie: 2 }, stany: { oszolomienie: 1, zmeczenie: 2, nieprzytomnosc: 1 },
    krwawienia: ["k2", "k3"], noweEfekty: [{ id: "e2", nazwa: "X" }], usunieteEfekty: [{ _id: "e1" }], umieranie: true, martwy: true,
    pamiec: { przed: null, po: "P" }, cele: { przed: "[]", po: "C" } };
  const obecna = migawka({ fizyczne: 3, obuchowe: 4, zatrucie: 2, osobne: { zmeczenie: 3, oszolomienie: 1 }, krwawienia: ["k2"],
    efekty: { e2: {} }, umierajacy: true, martwy: false, pamiec: "P", cele: "inne" });
  assert.deepEqual(odwrocenie(zapis, obecna), {
    // Fizyczne nie spadają poniżej 0, gdy ktoś w międzyczasie leczył.
    pule: { fizyczne: 0, obuchowe: 3, zatrucie: 0 },
    // Nieprzytomność zdjęta ręcznie: nie ma czego cofać.
    stany: { oszolomienie: 0, zmeczenie: 1 },
    usunKrwawienia: ["k2"], usunEfekty: ["e2"], przywrocEfekty: [{ _id: "e1" }],
    zdejmijUmieranie: true, zdejmijMartwy: false,
    // Pamięć bez zmian od kliknięcia wraca (tu do „brak pamięci”); Celowanie ktoś zmienił, więc zostaje.
    pamiec: { wartosc: null }
  });
});

test("cofanie: zastąpiony efekt nie wraca drugi raz, gdy już jest na postaci", () => {
  const o = odwrocenie({ usunieteEfekty: [{ _id: "e1" }, { name: "bez id" }] }, migawka({ efekty: { e1: {} } }));
  assert.deepEqual(o.przywrocEfekty, []);
});

test("cofanie: cofnąć może MG i ten, kto kliknął; samoczynne nałożenie (bez klikającego) tylko MG", () => {
  const wpis = { klucz: "atak:0:obrazenia", kto: "u1" };
  assert.equal(mozeCofnac(wpis, { uzytkownik: "u1", mg: false }), true);
  assert.equal(mozeCofnac(wpis, { uzytkownik: "u2", mg: false }), false);
  assert.equal(mozeCofnac(wpis, { uzytkownik: "u2", mg: true }), true);
  assert.equal(mozeCofnac({ klucz: "x", kto: "" }, { uzytkownik: "", mg: false }), false);
  assert.equal(mozeCofnac({ klucz: "x", kto: "" }, { uzytkownik: "u3", mg: true }), true);
  assert.equal(mozeCofnac(null, { uzytkownik: "u1", mg: true }), false);
});

test("cofanie: lista wpisów na wiadomości: dopisanie zastępuje ten sam klucz, usunięcie zostawia resztę", () => {
  let lista = dopiszWpis([], { klucz: "a", kto: "u1" });
  lista = dopiszWpis(lista, { klucz: "b", kto: "u1" });
  lista = dopiszWpis(lista, { klucz: "a", kto: "u2" });
  assert.deepEqual(lista, [{ klucz: "b", kto: "u1" }, { klucz: "a", kto: "u2" }]);
  assert.deepEqual(wpisZastosowania(lista, "a"), { klucz: "a", kto: "u2" });
  assert.equal(wpisZastosowania(lista, "c"), null);
  assert.deepEqual(bezWpisu(lista, "a"), [{ klucz: "b", kto: "u1" }]);
  assert.deepEqual(bezWpisu(undefined, "a"), []);
});

test("cofanie: opis do czatu podaje kierunek zmiany po cofnięciu", () => {
  assert.deepEqual(opisCofniecia({ pule: { fizyczne: 3, magia: -2 }, stany: { oszolomienie: 1 }, krwawienia: ["k"],
    noweEfekty: [{ id: "e", nazwa: "Tarcza" }], umieranie: true }), {
    pule: [{ typ: "fizyczne", zmiana: -3 }, { typ: "magia", zmiana: 2 }], stany: ["oszolomienie"], krwawienia: 1, efekty: ["Tarcza"],
    umieranie: true, martwy: false
  });
});
