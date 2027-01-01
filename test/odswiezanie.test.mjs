import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import {
  porownaj, wybierzWpis, wpisCechyPlemiennej, wpisZBestii, roznicaPoczatku, dodaneRecznie, zmienionePoziomy, polaTresci, znanePochodzenie, bezCzesci, maWpis, STAN_GRACZA, FLAGA_SKROTY
} from "../module/rules/odswiezanie.mjs";

/* Schemat Foundry w skrócie: tyle, ile potrzebuje porównanie. */
class Pole { constructor(o = {}) { this.o = o; } getInitialValue() { return typeof this.o.initial === "function" ? this.o.initial() : this.o.initial ?? (this.zero ?? null); } }
class Tekst extends Pole { zero = ""; }
class Liczba extends Pole { zero = 0; }
class TakNie extends Pole { zero = false; }
class Dowolne extends Pole { zero = {}; }
class Obiekt { constructor(pola) { this.fields = pola; } getInitialValue(d = {}) { return Object.fromEntries(Object.entries(this.fields).map(([k, p]) => [k, d[k] ?? p.getInitialValue()])); } }
class Lista extends Pole { constructor(element, o) { super(o); this.element = element; } getInitialValue() { return this.o.initial?.() ?? []; } }
globalThis.foundry = {
  abstract: { TypeDataModel: class {} },
  data: { fields: { NumberField: Liczba, StringField: Tekst, HTMLField: Tekst, BooleanField: TakNie, SchemaField: Obiekt, ArrayField: Lista, ObjectField: Dowolne } }
};
const m = await import("../module/data/items.mjs");
const MODELE = { bron: m.BronData, pancerz: m.PancerzData, tarcza: m.TarczaData, przedmiot: m.PrzedmiotData, cecha: m.CechaData, archetyp: m.ArchetypData, typ: m.TypData, plemie: m.PlemieData,
  stan: m.StanData, zaklecie: m.ZaklecieData, receptura: m.RecepturaData, okrzyk: m.OkrzykData, emanacja: m.EmanacjaData };
const schemat = typ => new Obiekt(MODELE[typ].defineSchema());

const TRESC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const wpis = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, sciezka), "utf8")));
const kopia = x => structuredClone(x);
const pola = r => r.roznice.map(x => `${x.pole}:${x.stan}`);
const por = (karta, wzor) => porownaj(karta, wzor, schemat(wzor.type));
const zeSkrotami = w => { const k = kopia(w); k.flags = { "tales-of-eleora": { [FLAGA_SKROTY]: por(k, w).skroty } }; return k; };
const PROPORZEC = "atuty/szkoly-fechtunku/szkola-proporca.md";

test("notatki MG: ma je każda rzecz, a odświeżanie ich nie rusza", () => {
  for (const typ of Object.keys(MODELE)) {
    assert.ok("notatkaMG" in schemat(typ).fields, typ);
    assert.ok(!polaTresci({ type: typ }, schemat(typ)).includes("notatkaMG"), typ);
  }
  const w = wpis(PROPORZEC), k = kopia(w);
  k.system.notatkaMG = "<p>Przeklęty</p>";
  assert.deepEqual(pola(por(k, w)), []);
});

test("odświeżanie nie opróżnia własnego pakietu", () => {
  const w = wpis("przedmioty/plecak.md"), k = kopia(w);
  k.system.pakiet = [{ name: "Lina", type: "przedmiot", img: "", system: {}, zrodlo: "" }];
  assert.deepEqual(pola(por(k, w)), []);
});

test("pola gracza istnieją w modelach", () => {
  for (const [typ, lista] of Object.entries(STAN_GRACZA)) for (const p of lista) assert.ok(schemat(typ).fields[p], `${typ}.${p}`);
});

test("ta sama rzecz nie ma różnic, także gdy wpis pomija wartości domyślne", () => {
  const w = wpis(PROPORZEC), pelna = kopia(w);
  pelna.system = { ...schemat("cecha").getInitialValue(), ...w.system };
  assert.deepEqual(por(pelna, w).roznice, []);
  assert.deepEqual(por(w, pelna).skroty, por(pelna, w).skroty);
});

test("zmiana w kompendium, zmiana gracza i stara karta bez skrótów", () => {
  const nowy = wpis(PROPORZEC), dawny = kopia(nowy);
  assert.equal(nowy.system.koszt, 30);
  dawny.system.koszt = 20;
  assert.deepEqual(pola(por(zeSkrotami(dawny), nowy)), ["koszt:kompendium"]);
  assert.deepEqual(pola(por(dawny, nowy)), ["koszt:nieznane"]);
  const reczna = zeSkrotami(dawny);
  reczna.system.koszt = 5;
  reczna.system.opis += "<p>Moje</p>";
  assert.deepEqual(pola(por(reczna, nowy)), ["opis:reczne", "koszt:reczne"]);
});

test("koszt 0 na starej karcie wpisał gracz, a koszt darmowego atutu nie jest porównywany", () => {
  const w = wpis("atuty/czytanie-i-pisanie.md"), k = kopia(w);
  k.system.koszt = 0;
  assert.deepEqual(pola(por(k, w)), ["koszt:reczne"]);
  k.flags = { "tales-of-eleora": { odPoczatku: { zrodlo: "s", wybor: "atut:Czytanie i Pisanie", opcja: "" } } };
  assert.deepEqual(por(k, w).roznice, []);
});

test("stan gracza i pole początku gry nie są treścią", () => {
  const w = wpis("przedmioty/kolczan.md"), k = kopia(w);
  Object.assign(k.system, { ilosc: 7, miejsce: "schowek", aktywna: false });
  assert.deepEqual(por(k, w).roznice, []);
  assert.ok(!polaTresci({ type: "cecha" }, schemat("cecha")).includes("poczatek"));
  assert.ok(!polaTresci({ type: "stan" }, schemat("stan")).includes("atuty"));
});

test("dopisek w nazwie i własna ikona zostają; nieruszona nazwa zmienia się z kompendium", () => {
  const w = wpis(PROPORZEC), k = zeSkrotami(w);
  const zDopiskiem = { ...kopia(k), name: `${w.name} (moja)`, img: "moja.png" };
  assert.deepEqual(por(zDopiskiem, w).roznice, []);
  assert.deepEqual(pola(por(k, { ...w, name: "Szkoła Chorągwi" })), ["nazwa:kompendium"]);
  assert.deepEqual(por(kopia(w), { ...w, name: "Szkoła Chorągwi" }).roznice, []);
});

test("nowe pole w systemie nie wygląda jak zmiana gracza", () => {
  const w = wpis("stany/szlachta.md"), s = schemat("stan"), dawny = kopia(w);
  dawny.system.atuty = undefined;
  const flags = porownaj(dawny, dawny, s, { pola: ["opis"] }).skroty;
  dawny.flags = { "tales-of-eleora": { skroty: flags } };
  assert.deepEqual(pola(porownaj(dawny, w, s, { pola: ["atuty"] })), ["atuty:kompendium"]);
  // Pole dodane w elemencie listy z niepustą wartością domyślną nie zmienia skrótu.
  const lista = new Obiekt({ efekty: new Lista(new Obiekt({ cel: new Tekst() })) }), zNowym = new Obiekt({ efekty: new Lista(new Obiekt({ cel: new Tekst(), coIle: new Liczba({ initial: 1 }) })) });
  const a = porownaj({ type: "x", system: { efekty: [{ cel: "atak" }] } }, { type: "x", system: { efekty: [{ cel: "atak" }] } }, lista).skroty;
  const b = porownaj({ type: "x", system: { efekty: [{ cel: "atak", coIle: 1 }] } }, { type: "x", system: { efekty: [{ cel: "atak" }] } }, zNowym).skroty;
  assert.equal(a.efekty, b.efekty);
});

test("zdolność poprawiona na karcie: archetyp jest zmieniony ręcznie i widać który poziom", () => {
  const w = wpis("archetypy/herold/chorazy.md"), k = zeSkrotami(w);
  k.system.poziomy[2].opis = "<p>Po mojemu</p>";
  k.system.poziom = 6;
  assert.deepEqual(pola(por(k, w)), ["poziomy:reczne"]);
  assert.deepEqual(zmienionePoziomy(k.system.poziomy, w.system.poziomy, schemat("typ").fields.poziomy), [3]);
});

test("wpis: źródło, potem nazwa; własny wariant nie ma wpisu; przy kilku o tej nazwie decyduje grupa", () => {
  const pusty = { type: "cecha", name: "Rzemiosło", system: { warianty: "Rzemiosło" } };
  const bednarz = { type: "cecha", name: "Rzemiosło: Bednarz", system: { warianty: "" } };
  assert.equal(wybierzWpis(bednarz, pusty, []), null);
  const a = { type: "slowo", name: "Dłoń", system: { grupa: "a" } }, b = { type: "slowo", name: "Dłoń", system: { grupa: "b" } };
  assert.equal(wybierzWpis({ type: "slowo", name: "dłoń", system: { grupa: "b" } }, null, [a, b]), b);
  assert.equal(wybierzWpis({ type: "slowo", name: "Dłoń", system: { grupa: "c" } }, null, [a, b]), null);
  assert.equal(wybierzWpis({ type: "slowo", name: "Moja Dłoń", system: {} }, a, [b]), a);
  assert.equal(maWpis({ type: "zdolnosc" }), false);
  assert.equal(znanePochodzenie({ type: "bron", system: {} }, { _id: "a" }), false);
  assert.equal(znanePochodzenie({ type: "bron", system: {}, _stats: { compendiumSource: "Compendium.x.bron.Item.a" } }, { _id: "a" }), true);
  // „Rzemiosło: Bednarz” wpisany przez gracza pamięta pusty atut, a wpis o tej nazwie doszedł później.
  assert.equal(znanePochodzenie({ ...bednarz, _stats: { compendiumSource: "Compendium.x.atuty.Item.pusty" } }, { _id: "nowy" }), false);
});

test("cecha plemienna porównuje się z plemieniem, a cecha bestii z jej wpisem", () => {
  const plemie = { system: { cechy: [{ nazwa: "Upór", opis: "<p>u</p>" }], wybory: [{ opcje: [{ nazwa: "Napad (Khar)", opis: "<p>n</p>", efekty: [{ rodzaj: "pula" }] }] }] } };
  const cecha = { type: "cecha", name: "Napad", img: "i", system: {}, flags: { "tales-of-eleora": { odPoczatku: { zrodlo: "p", wybor: "cecha:Pochodzenie", opcja: "Napad (Khar)" } } } };
  assert.equal(wpisCechyPlemiennej(cecha, plemie).system.efekty.length, 1);
  assert.equal(wpisCechyPlemiennej({ ...cecha, flags: {}, name: "Obca" }, plemie), null);
  const gryf = { items: [{ _id: "1", type: "cecha", name: "Krzyk" }, { _id: "2", type: "cecha", name: "Szpony" }] };
  assert.equal(wpisZBestii({ _id: "2", type: "cecha", name: "Pazury" }, gryf).name, "Szpony");
  assert.equal(wpisZBestii({ _id: "9", type: "cecha", name: "krzyk" }, gryf).name, "Krzyk");
  assert.equal(wpisZBestii({ _id: "9", type: "cecha", name: "Inna" }, gryf), null);
});

test("początek gry: Trening Magiczny dokłada tylko nowe rzeczy i nie rusza pieniędzy", () => {
  const nowy = wpis("atuty/trening-magiczny.md").system.poczatek;
  const { zabieraAtuty, atuty, zaklecia, ...dawny } = nowy;
  const { dodaj, odpada } = roznicaPoczatku(dawny, nowy);
  assert.deepEqual([dodaj.atuty, dodaj.zabieraAtuty, dodaj.zaklecia, dodaj.sakiewka, dodaj.bezUmiejetnosciStanu], [["Specjalizacja Magiczna"], ["Specjalizacja w Broni"], 3, "", false]);
  assert.deepEqual([odpada.atuty, odpada.umiejetnosci, odpada.zaklecia], [[], [], 0]);
  assert.equal(roznicaPoczatku(null, nowy).dodaj.bezUmiejetnosciStanu, true);
});

test("początek gry: wyższy poziom umiejętności to jedna rzecz mniej i jedna więcej", () => {
  const { dodaj, odpada } = roznicaPoczatku({ umiejetnosci: [{ umiejetnosc: "wiedza", poziom: 1 }], daje: ["Nóż"] }, { umiejetnosci: [{ umiejetnosc: "wiedza", poziom: 2 }], daje: ["Nóż", "Nóż"] });
  assert.deepEqual([dodaj.umiejetnosci[0].poziom, odpada.umiejetnosci[0].poziom, dodaj.daje, odpada.daje], [2, 1, ["Nóż"], []]);
});

test("atut dodany ręcznie z wariantem albo dopiskiem", () => {
  const p = ["Specjalizacja w Broni: Kolna", "Specjalizacja Magiczna (Iluzje)", "Rzemiosło"].map(name => ({ type: "cecha", name }));
  assert.deepEqual(dodaneRecznie(["Specjalizacja w Broni", "Specjalizacja Magiczna", "Rzemiosło"], p), ["Specjalizacja w Broni: Kolna", "Specjalizacja Magiczna (Iluzje)"]);
});

/** Karta po zapisaniu flagi, tak jak robi to system po odświeżeniu i po dodaniu rzeczy. */
const poZapisie = (karta, wzor, opcje) => {
  const k = kopia(karta);
  k.flags = { "tales-of-eleora": { ...k.flags?.["tales-of-eleora"], [FLAGA_SKROTY]: porownaj(k, wzor, schemat(wzor.type), opcje).skroty } };
  return k;
};

test("druga lista mówi to samo co pierwsza: koszt 0 i wyczyszczone pola nie stają się zmianą kompendium", () => {
  const w = wpis("atuty/czytanie-i-pisanie.md"), k = kopia(w);
  Object.assign(k.system, { koszt: 0, opis: "" });
  assert.deepEqual(pola(por(k, w)), ["opis:nieznane", "koszt:reczne"]);
  const po = poZapisie(k, w);
  assert.deepEqual(pola(por(po, w)), ["opis:nieznane", "koszt:reczne"]);
  po.system.opis = "<p>Mój</p>";
  assert.deepEqual(pola(por(po, w)), ["opis:reczne", "koszt:reczne"]);
});

test("rzecz przerobiona przed dodaniem na kartę jest zmieniona ręcznie", () => {
  const w = wpis(PROPORZEC), k = kopia(w);
  Object.assign(k.system, { koszt: 5, opis: "" });
  assert.deepEqual(pola(por(poZapisie(k, w, { swieza: true }), w)), ["opis:reczne", "koszt:reczne"]);
});

test("początek gry ma skrót: zmiana gracza i zmiana kompendium", () => {
  const w = wpis("stany/szlachta.md"), o = { pola: ["atuty"] }, p = (a, b) => pola(porownaj(a, b, schemat("stan"), o));
  const k = poZapisie(w, w, o), wyczyszczone = kopia(k), nowy = kopia(w);
  wyczyszczone.system.atuty = [];
  nowy.system.atuty = [...w.system.atuty, "Nowy"];
  assert.deepEqual(p(wyczyszczone, w), ["atuty:reczne"]);
  assert.deepEqual(p(k, nowy), ["atuty:kompendium"]);
});

test("początek gry bez części, która odpada", () => {
  const p = { umiejetnosci: [{ umiejetnosc: "wiedza", poziom: 1 }, { umiejetnosc: "jezdziectwo", poziom: 2 }], atuty: ["A", "B"], zaklecia: 3, bezUmiejetnosciStanu: true, sakiewka: "dodaj", gryfy: 4 };
  const { odpada } = roznicaPoczatku(p, { ...p, umiejetnosci: [p.umiejetnosci[1]], atuty: ["B"], zaklecia: 1 });
  const w = bezCzesci(p, odpada);
  assert.deepEqual([w.umiejetnosci, w.atuty, w.zaklecia, w.bezUmiejetnosciStanu, w.gryfy], [[p.umiejetnosci[1]], ["B"], 1, true, 4]);
});
