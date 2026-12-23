import { test } from "node:test";
import assert from "node:assert/strict";
import { zapisZmian, pustyZapis, odwrocenie, mozeCofnac, wpisZastosowania, dopiszWpis, bezWpisu, opisCofniecia, cofnijCelowanie,
  kluczZapisu, dopiszZapis, zapisDoCofniecia, LIMIT_ZAPISOW } from "../module/rules/cofanie.mjs";

const migawka = (o = {}) => ({ max: 10, fizyczne: 0, obuchowe: 0, zatrucie: 0, magia: 0, osobne: {}, zmeczenie: 0, krwawienia: [],
  efekty: {}, umierajacy: false, krwawienieUmierania: null, martwy: false, pamiec: null, ...o });

test("cofanie: zapis obrażeń to różnice pul, dodane stany i Krwawienia, początek Nieprzytomności i umierania", () => {
  const przed = migawka({ fizyczne: 2, osobne: { oslabienie: 1 }, krwawienia: ["k1"] });
  const po = migawka({ fizyczne: 7, obuchowe: 1, zatrucie: 2, osobne: { oslabienie: 1, oszolomienie: 1, nieprzytomnosc: 1 },
    krwawienia: ["k1", "k2"], umierajacy: true, krwawienieUmierania: "k2" });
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
  const o = odwrocenie(zapis, migawka({ fizyczne: 3 }));
  assert.deepEqual(o.pule, { fizyczne: 7 });
  assert.equal(o.zdrowie, 3);
  assert.equal(o.przypomnij, false);
});

test("cofanie: efekt czasowy nowy i zastąpiony; pamięć walki zapisana w całości", () => {
  const stary = { _id: "e1", name: "Błogosławieństwo", system: { tury: 1 } };
  const przed = migawka({ efekty: { e1: stary }, pamiec: "{\"a\":1}" });
  const po = migawka({ efekty: { e2: { _id: "e2", name: "Błogosławieństwo" } }, pamiec: "{\"a\":2}" });
  assert.deepEqual(zapisZmian(przed, po), {
    noweEfekty: [{ id: "e2", nazwa: "Błogosławieństwo" }], usunieteEfekty: [stary], pamiec: { przed: "{\"a\":1}", po: "{\"a\":2}" }
  });
});

test("cofanie: odwrócenie liczy od obecnego stanu postaci", () => {
  const zapis = { pule: { obuchowe: 1, zatrucie: 2 }, stany: { oszolomienie: 1, zmeczenie: 2 },
    krwawienia: ["k2", "k3"], noweEfekty: [{ id: "e2", nazwa: "X" }], usunieteEfekty: [{ _id: "e1" }], pamiec: { przed: null, po: "P" } };
  const obecna = migawka({ fizyczne: 3, obuchowe: 4, zatrucie: 1, osobne: { zmeczenie: 3, oszolomienie: 1 }, krwawienia: ["k2"],
    efekty: { e2: {} }, pamiec: "P" });
  const o = odwrocenie(zapis, obecna);
  // Zatrucie nie spada poniżej 0, gdy ktoś w międzyczasie leczył.
  assert.deepEqual(o.pule, { obuchowe: 3, zatrucie: 0 });
  assert.deepEqual(o.stany, { oszolomienie: 0, zmeczenie: 1 });
  assert.deepEqual(o.usunKrwawienia, ["k2"]);
  assert.deepEqual(o.usunEfekty, ["e2"]);
  assert.deepEqual(o.przywrocEfekty, [{ _id: "e1" }]);
  // Pamięć bez zmian od kliknięcia wraca (tu do „brak pamięci”).
  assert.deepEqual(o.pamiec, { wartosc: null });
  assert.equal(odwrocenie(zapis, { ...obecna, pamiec: "inna" }).pamiec, undefined);
});

test("cofanie, przykład A: dwa trafienia, cofnięte pierwsze, Zdrowie dalej poniżej 0: przytomność i umieranie zostają", () => {
  // 10 Zdrowia: trafienie 12 (traci przytomność i zaczyna umierać, Krwawienie k1), potem trafienie 15.
  const start = migawka();
  const poPierwszym = migawka({ fizyczne: 12, osobne: { nieprzytomnosc: 1 }, krwawienia: ["k1"], umierajacy: true, krwawienieUmierania: "k1" });
  const zapis = zapisZmian(start, poPierwszym);
  const teraz = { ...poPierwszym, fizyczne: 27 };
  const o = odwrocenie(zapis, teraz);
  assert.equal(o.zdrowie, -5);
  assert.deepEqual(o.pule, { fizyczne: 15 });
  assert.equal(o.zdejmijNieprzytomnosc, false);
  assert.equal(o.zdejmijUmieranie, false);
  // Krwawienie umierającego zostaje, bo postać dalej umiera.
  assert.deepEqual(o.usunKrwawienia, []);
  assert.equal(o.przypomnij, false);
});

test("cofanie, przykład B: drugie trafienie zaczęło umieranie, cofnięte pierwsze, Zdrowie powyżej 0: umieranie znika", () => {
  // 10 Zdrowia: trafienie 6, potem trafienie 8 (Zdrowie −4, umieranie z Krwawieniem k1).
  const zapis = zapisZmian(migawka(), migawka({ fizyczne: 6 }));
  const teraz = migawka({ fizyczne: 14, osobne: { nieprzytomnosc: 1 }, krwawienia: ["k1"], umierajacy: true, krwawienieUmierania: "k1" });
  const o = odwrocenie(zapis, teraz);
  assert.equal(o.zdrowie, 2);
  assert.equal(o.zdejmijNieprzytomnosc, true);
  assert.equal(o.zdejmijUmieranie, true);
  assert.deepEqual(o.usunKrwawienia, ["k1"]);
  // Nieprzytomność ze Zmęczenia (5 poziomów) zostaje.
  assert.equal(odwrocenie(zapis, { ...teraz, zmeczenie: 5 }).zdejmijNieprzytomnosc, false);
});

test("cofanie: stan bez obrażeń nie rusza przytomności ani umierania; śmierć znika tylko z tego kliknięcia", () => {
  const teraz = migawka({ fizyczne: 3, osobne: { nieprzytomnosc: 1, oszolomienie: 1 }, umierajacy: true });
  const o = odwrocenie({ stany: { oszolomienie: 1 } }, teraz);
  assert.equal(o.zdejmijNieprzytomnosc, false);
  assert.equal(o.zdejmijUmieranie, false);
  const bezTabeli = odwrocenie({ pule: { fizyczne: 12 }, martwy: true }, migawka({ fizyczne: 12, martwy: true }));
  assert.equal(bezTabeli.zdejmijMartwy, true);
  assert.equal(odwrocenie({ pule: { fizyczne: 2 } }, migawka({ fizyczne: 12, martwy: true })).zdejmijMartwy, false);
});

test("cofanie: cofnięte leczenie zbija Zdrowie do 0: nic samo się nie zaczyna, MG dostaje przypomnienie", () => {
  const o = odwrocenie({ pule: { fizyczne: -4 } }, migawka({ fizyczne: 7 }));
  assert.equal(o.zdrowie, -1);
  assert.equal(o.przypomnij, true);
  assert.equal(o.zdejmijUmieranie, false);
});

test("cofanie: zastąpiony efekt wraca tylko wtedy, gdy efekt z kliknięcia nadal był na postaci", () => {
  const zapis = { noweEfekty: [{ id: "e2", nazwa: "X" }], usunieteEfekty: [{ _id: "e1" }] };
  assert.deepEqual(odwrocenie(zapis, migawka({ efekty: { e2: {} } })).przywrocEfekty, [{ _id: "e1" }]);
  // Nowy efekt sam minął: stary nie wraca.
  assert.deepEqual(odwrocenie(zapis, migawka()).przywrocEfekty, []);
  // Stary już jest na postaci: nie wraca drugi raz.
  assert.deepEqual(odwrocenie(zapis, migawka({ efekty: { e1: {}, e2: {} } })).przywrocEfekty, []);
});

test("cofanie: Celowanie cofa tylko poziomy z kliknięcia na tym celu", () => {
  const lista = [{ token: "t1", aktor: "a1", poziom: 2, oznaczenie: false }, { token: "t2", aktor: "a2", poziom: 1, oznaczenie: false }];
  assert.deepEqual(cofnijCelowanie(lista, { token: "t1", aktor: "a1" }, 1),
    { lista: [{ token: "t1", aktor: "a1", poziom: 1, oznaczenie: false }, lista[1]], cofniete: 1 });
  // Wpis z 0 bez Oznaczenia znika, Oznaczony zostaje z poziomem 0.
  assert.deepEqual(cofnijCelowanie(lista, { token: "t2", aktor: "a2" }, 1).lista, [lista[0]]);
  assert.deepEqual(cofnijCelowanie([{ ...lista[1], oznaczenie: true }], { token: "t2", aktor: "a2" }, 1).lista,
    [{ token: "t2", aktor: "a2", poziom: 0, oznaczenie: true }]);
  // Atak zużył Celowanie: nic do cofnięcia.
  assert.deepEqual(cofnijCelowanie([], { token: "t1" }, 1), { lista: [], cofniete: 0 });
  assert.equal(lista[0].poziom, 2);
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

test("cofanie: lista znaczników na wiadomości: dopisanie zastępuje ten sam klucz, usunięcie zostawia resztę", () => {
  let lista = dopiszWpis([], { klucz: "a", kto: "u1" });
  lista = dopiszWpis(lista, { klucz: "b", kto: "u1" });
  lista = dopiszWpis(lista, { klucz: "a", kto: "u2" });
  assert.deepEqual(lista, [{ klucz: "b", kto: "u1" }, { klucz: "a", kto: "u2" }]);
  assert.deepEqual(wpisZastosowania(lista, "a"), { klucz: "a", kto: "u2" });
  assert.equal(wpisZastosowania(lista, "c"), null);
  assert.deepEqual(bezWpisu(lista, "a"), [{ klucz: "b", kto: "u1" }]);
  assert.deepEqual(bezWpisu(undefined, "a"), []);
});

test("cofanie: zapisy na postaci: wiadomość i przycisk muszą się zgadzać, usunięte wiadomości i nadmiar odpadają", () => {
  const z = (w, p, kto = "u1") => ({ klucz: kluczZapisu(w, p), wiadomosc: w, przycisk: p, kto });
  let lista = dopiszZapis([z("m1", "a"), z("m2", "a")], z("m3", "b"), id => id !== "m2");
  assert.deepEqual(lista.map(x => x.klucz), ["m1|a", "m3|b"]);
  assert.equal(zapisDoCofniecia(lista, { wiadomosc: "m3", klucz: "b", uzytkownik: "u1" })?.klucz, "m3|b");
  assert.equal(zapisDoCofniecia(lista, { wiadomosc: "m3", klucz: "b", uzytkownik: "u2" }), null);
  assert.equal(zapisDoCofniecia(lista, { wiadomosc: "m3", klucz: "b", uzytkownik: "u2", mg: true })?.klucz, "m3|b");
  assert.equal(zapisDoCofniecia(lista, { wiadomosc: "m1", klucz: "b", uzytkownik: "u1" }), null);
  // Podrobiony klucz z innej wiadomości nie pasuje.
  assert.equal(zapisDoCofniecia([{ ...z("m1", "a"), wiadomosc: "m9" }], { wiadomosc: "m1", klucz: "a", uzytkownik: "u1" }), null);
  for (let i = 0; i < LIMIT_ZAPISOW + 5; i++) lista = dopiszZapis(lista, z(`n${i}`, "a"));
  assert.equal(lista.length, LIMIT_ZAPISOW);
  assert.equal(lista.at(-1).wiadomosc, `n${LIMIT_ZAPISOW + 4}`);
});

test("cofanie: opis do czatu mówi, co naprawdę cofnięto", () => {
  const zapis = { pule: { fizyczne: 3, magia: -2 }, stany: { oszolomienie: 1 }, krwawienia: ["k"],
    noweEfekty: [{ id: "e", nazwa: "Tarcza" }], pamiec: { przed: null, po: "P" } };
  const obecna = migawka({ fizyczne: 2, magia: 1, osobne: { oszolomienie: 1 }, krwawienia: [], efekty: { e: {} }, pamiec: "inna" });
  const o = odwrocenie(zapis, obecna);
  assert.deepEqual(opisCofniecia(o, obecna, zapis, { celowanie: 1 }), {
    // Fizyczne: tylko 2 do zdjęcia (ktoś w międzyczasie leczył). Krwawienie już minęło.
    pule: [{ typ: "fizyczne", zmiana: -2 }, { typ: "magia", zmiana: 2 }], stany: ["oszolomienie"], krwawienia: 0, efekty: ["Tarcza"],
    umieranie: false, martwy: false, celowanie: 1, pamiecZostala: true, przypomnij: false
  });
});
