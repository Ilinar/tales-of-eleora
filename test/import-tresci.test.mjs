import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { POLA, dokument, rozbierz } from "../tools/pola.mjs";
import { oczyscHtml } from "../tools/html.mjs";
import { importuj, przedmiotNaPlik, nazwaPliku, doPorownania, POLA_ZAWSZE } from "../tools/import-tresci.mjs";
import { daneEksportu } from "../module/rules/eksport.mjs";

const TRESC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "content");

const efekt = e => ({ rodzaj: "pula", cel: "atak", wartosc: 1, naPoziom: "", typ: "", zawsze: true, nazwa: "", opis: "", atrybut: "", atak: "", ...e });
const czasowy = c => ({ nazwa: "", tury: 1, koniec: "turaCelu", efekty: [], stany: [], ...c });
const okrzyk = (name, system = {}) => ({
  name, type: "okrzyk", img: "icons/svg/item-bag.svg",
  system: { opis: "<p>Opis.</p>", atrybut: "charyzma", umiejetnosc: "blef", wymagane: 3, auto: 0, przeciw: "", czasowy: czasowy(), ...system }
});

/** Pusty katalog treści na czas testu. */
function katalog(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "eleora-import-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}
const czytaj = (dir, sciezka) => dokument(sciezka, rozbierz(fs.readFileSync(path.join(dir, sciezka), "utf8")));
const eksport = (...wpisy) => daneEksportu(wpisy);

test("cała treść projektu: plik → wpis → plik daje te same dane", () => {
  let ile = 0;
  for (const w of fs.readdirSync(TRESC, { recursive: true }).filter(w => w.endsWith(".md"))) {
    const sciezka = w.replace(/\\/g, "/");
    const d = dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, w), "utf8")));
    if (d.pages || d.results) continue; // strony zasad i tabele losowania to nie przedmioty
    const p = przedmiotNaPlik(daneEksportu([d]).wpisy[0]);
    const po = dokument(sciezka, rozbierz(p.tresc));
    assert.deepEqual(doPorownania(po), doPorownania(d), sciezka);
    assert.deepEqual(p.ostrzezenia.filter(o => !/z chwili zapisu|z karty postaci/.test(o)), [], sciezka);
    // Typ, atut z podfolderu (Szkoły Fechtunku), bestia z folderu grupy oraz broń i przedmiot z podfolderu (Artefakty,
    // Wierzchowce…): import trafia do istniejącego pliku po nazwie, nie po folderze.
    const poNazwie = d.type === "typ" || sciezka.startsWith("atuty/szkoly-fechtunku/") || sciezka.startsWith("bestiariusz/")
      || /^(bron|przedmioty)\/[^/]+\//.test(sciezka);
    if (!poNazwie) assert.equal(p.folder, path.posix.dirname(sciezka), sciezka);
    ile++;
  }
  assert.ok(ile > 300);
});

test("broń i przedmiot z podfolderu: import poprawia plik w jego podfolderze, a nowy wpis trafia do folderu głównego", t => {
  const dir = katalog(t);
  const zrodla = ["bron/artefakty/krwiopijca.md", "przedmioty/wierzchowce/kuc-cyntianski.md"];
  for (const s of zrodla) {
    fs.mkdirSync(path.join(dir, path.dirname(s)), { recursive: true });
    fs.copyFileSync(path.join(TRESC, s), path.join(dir, s));
  }
  const wpisy = zrodla.map(s => dokument(s, rozbierz(fs.readFileSync(path.join(TRESC, s), "utf8"))));
  const r = importuj(eksport(...wpisy), { tresc: dir });
  assert.deepEqual(r.bledy, []);
  assert.deepEqual(r.bezZmian.sort(), [...zrodla].sort());
  const nowy = { ...wpisy[0], name: "Krwiopijca Druga" };
  const r2 = importuj(eksport(nowy), { tresc: dir });
  assert.deepEqual(r2.zapisane, ["bron/krwiopijca-druga.md"]);
});

test("plik dla Podręcznika nie ma notatek MG, także w cechach bestii", () => {
  const rzecz = { name: "Miecz", type: "bron", img: "", system: { opis: "Ostry", notatkaMG: "Przeklęty" } };
  const { wpisy } = eksport(rzecz, { name: "Wilk", type: "bestia", img: "", system: {}, items: [{ ...rzecz, type: "cecha" }] });
  assert.ok(!JSON.stringify(wpisy).includes("Przeklęty"));
  assert.equal(wpisy[0].system.opis, "Ostry");
});

test("własny pakiet: ostrzeżenie zamiast pola w pliku, notatki rzeczy z pakietu też zostają w świecie", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "eleora-"));
  const skrzynia = { name: "Skrzynia Zbója", type: "przedmiot", img: "", system: { opis: "", ilosc: 1,
    pakiet: [{ name: "Sztylet Zbója", type: "bron", img: "", system: { notatkaMG: "Przeklęty" }, zrodlo: "" }] } };
  const plik = eksport(skrzynia);
  assert.ok(!JSON.stringify(plik).includes("Przeklęty"));
  const r = importuj(plik, { tresc: dir });
  assert.ok(JSON.stringify(r).includes("Sztylet Zbója"));
});

test("POLA_ZAWSZE zgadza się z wartościami domyślnymi modeli danych", async () => {
  class Pole { constructor(a = {}) { this.o = a; } }
  class Schemat {
    constructor(pola) { this.pola = pola; }
    getInitialValue() { return Object.fromEntries(Object.entries(this.pola).map(([k, p]) => [k, p.getInitialValue?.() ?? null])); }
  }
  class Lista { constructor(_, o = {}) { this.o = o; } }
  globalThis.foundry = {
    abstract: { TypeDataModel: class {} },
    data: { fields: { NumberField: Pole, StringField: Pole, HTMLField: Pole, BooleanField: Pole, SchemaField: Schemat, ArrayField: Lista, ObjectField: Pole } }
  };
  const m = await import("../module/data/items.mjs");
  const modele = {
    bron: m.BronData, pancerz: m.PancerzData, tarcza: m.TarczaData, przedmiot: m.PrzedmiotData, cecha: m.CechaData, archetyp: m.ArchetypData,
    typ: m.TypData, plemie: m.PlemieData, stan: m.StanData, zaklecie: m.ZaklecieData, receptura: m.RecepturaData, okrzyk: m.OkrzykData, akcja: m.AkcjaData,
    slowo: m.SlowoData, formula: m.FormulaData, modlitwa: m.ModlitwaData, litania: m.LitaniaData,
    emanacja: m.EmanacjaData, piesn: m.PiesnData
  };
  // Własny archetyp i typ: każdy z 10 pustych poziomów ma wszystkie pola efektu, inaczej Foundry odrzuca wpis.
  const polaEfektu = Object.keys(m.OkrzykData.defineSchema().czasowy.pola).sort();
  for (const M of [m.ArchetypData, m.TypData]) {
    const puste = M.defineSchema().poziomy.o.initial();
    assert.equal(puste.length, 10);
    for (const p of puste) assert.deepEqual(Object.keys(p.czasowy).sort(), polaEfektu);
  }
  for (const [typ, M] of Object.entries(modele)) {
    const schemat = M.defineSchema();
    const niepuste = Object.entries(POLA[typ]).filter(([k, def]) => schemat[def.pole ?? k]?.o?.initial).map(([k]) => k);
    const zawsze = (POLA_ZAWSZE[typ] ?? []).filter(k => k !== "archetyp");
    assert.deepEqual(zawsze.sort(), niepuste.sort(), typ);
    // Archetyp i typ mają „czasowy” przy każdym poziomie (system.poziomy), a w pliku jako listę z „odPoziomu”.
    const poziomy = typ === "archetyp" || typ === "typ";
    assert.equal("czasowy" in POLA[typ], "czasowy" in schemat || poziomy, `${typ}: czasowy`);
  }
});

test("efekt czasowy ze stanami i efektami wraca bez zmian", t => {
  const dir = katalog(t);
  const c = czasowy({
    nazwa: "Złamany duch: kara", tury: 0,
    efekty: [efekt({ rodzaj: "statystyka", cel: "obrona", wartosc: -2, naPoziom: "charyzma" }), efekt({ rodzaj: "obrazenia", cel: "wrecz", typ: "obuchowe", zawsze: false }),
      efekt({ rodzaj: "bron", cel: "obrazenia", atak: "dystans" }), efekt({ rodzaj: "zamiana", cel: "walkaWrecz", atrybut: "zrecznosc" })],
    stany: [{ stan: "przerazenie", poziom: 1, tury: 3 }, { stan: "krwawienie", poziom: 2, tury: 5 }]
  });
  const r = importuj(eksport(okrzyk("Źdźbło Żaru", { czasowy: c, wymagane: 0, umiejetnosc: "" })), { tresc: dir });
  assert.deepEqual(r.bledy, []);
  assert.deepEqual(r.zapisane, ["okrzyki/zdzblo-zaru.md"]);
  const d = czytaj(dir, r.zapisane[0]);
  assert.equal(d.name, "Źdźbło Żaru");
  assert.deepEqual(d.system.czasowy, c);
  assert.equal(d.system.wymagane, 0);
  assert.equal(d.system.umiejetnosc, "");
});

test("obrażenia i leczenie w efekcie nakładanym wracają z Foundry bez zmian", t => {
  const dir = katalog(t);
  const zFoundry = [
    { typ: "obuchowe", wartosc: 2, rosnie: false, nieuniknione: false },
    { typ: "obuchowe", wartosc: 1, rosnie: true, nieuniknione: false },
    { typ: "fizyczne", wartosc: 3, rosnie: false, nieuniknione: true },
    { typ: "leczenie", wartosc: 2, rosnie: false, nieuniknione: false }
  ];
  const zaklecie = { name: "Uderzenie", type: "zaklecie", system: { opis: "", typMagii: "Arkana", poziom: 1, trudnosc: 1, wzmocnienia: 0, mod: 0,
    czasowy: czasowy({ obrazenia: zFoundry }) } };
  const r = importuj(eksport(zaklecie), { tresc: dir });
  assert.deepEqual(r.bledy, []);
  assert.deepEqual(czytaj(dir, r.zapisane[0]).system.czasowy, czasowy({
    obrazenia: [{ typ: "obuchowe", wartosc: 2 }, { typ: "obuchowe", wartosc: 1, rosnie: true }, { typ: "fizyczne", wartosc: 3, nieuniknione: true }, { typ: "leczenie", wartosc: 2 }]
  }));
  const plik = c => dokument("zaklecia/x.md", { naglowek: { typ: "zaklecie", nazwa: "X", czasowy: c }, opis: "" });
  assert.throws(() => plik({ obrazenia: [{ typ: "ogien", wartosc: 1 }] }), /nieznany typ „ogien”/);
  assert.throws(() => plik({ obrazenia: [{ typ: "leczenie", wartosc: 1, nieuniknione: true }] }), /tylko przy obrażeniach/);
  assert.throws(() => plik({ obrazenia: [{ typ: "fizyczne", ile: 1 }] }), /nieznane pole „ile”/);
  assert.throws(() => plik({ obrazenia: { typ: "fizyczne" } }), /muszą być listą/);
});

test("atut z pieniędzmi i rzeczami wraca z Foundry bez zmian, a pusty nie zostawia pola w pliku", t => {
  const dir = katalog(t);
  const pusty = { sakiewka: "", gryfy: 0, grosze: 0, zakupy: "", limitGryfow: 0, umiejetnosci: [], daje: [], zabiera: [], bezEkwipunku: false };
  const atut = (name, poczatek) => ({ name, type: "cecha", system: { opis: "", rodzaj: "pozytywna", koszt: 10, efekty: [], czasowy: czasowy(), poczatek: { ...pusty, ...poczatek } } });
  const pola = { sakiewka: "dodaj", gryfy: -1, grosze: 0, zakupy: "ustaw", limitGryfow: 0, umiejetnosci: [{ umiejetnosc: "bronLekka", poziom: 2 }], daje: ["Szabla"], zabiera: ["Nóż"], bezEkwipunku: true };
  const r = importuj(eksport(atut("Pełny", { ...pola, daje: ["Szabla", ""] }), atut("Pusty", {})), { tresc: dir });
  assert.deepEqual(r.bledy, []);
  assert.deepEqual(czytaj(dir, "atuty/pelny.md").system.poczatek, pola);
  assert.equal("poczatek" in czytaj(dir, "atuty/pusty.md").system, false);
});

test("darmowe atuty, atrybuty i zaklęcia z atutu i stanu wracają z Foundry bez zmian", t => {
  const dir = katalog(t);
  const poczatek = { atuty: ["Czytanie i Pisanie"], zabieraAtuty: ["Specjalizacja w Broni"], atrybuty: [{ atrybut: "intuicja", poziom: 2 }], slowa: ["Ogień"],
    zaklecia: 3, rodzajeZaklec: ["slowo", "wezwanie"], drugiWybor: "Pochodzenie", bezOpcji: ["Ławica (Starorzeczny)"] };
  const atut = { name: "Darmowy", type: "cecha", system: { opis: "", rodzaj: "pozytywna", koszt: 10, efekty: [], czasowy: czasowy(), poczatek: { ...poczatek, atuty: ["Czytanie i Pisanie", ""] } } };
  const stan = { name: "Próbny Stan", type: "stan", system: { opis: "", koszt: 10, umiejetnosci: [], ekwipunek: [], atuty: ["Rzemiosło", ""] } };
  const r = importuj(eksport(atut, stan), { tresc: dir });
  assert.deepEqual(r.bledy, []);
  assert.deepEqual(czytaj(dir, "atuty/darmowy.md").system.poczatek, poczatek);
  assert.deepEqual(czytaj(dir, r.zapisane.find(s => s.includes("stany"))).system.atuty, ["Rzemiosło"]);
});

test("pole czasowy w pliku: błędy po polsku", () => {
  const plik = c => dokument("okrzyki/x.md", { naglowek: { typ: "okrzyk", nazwa: "X", czasowy: c }, opis: "" });
  // Okrzyk bez „koniec” trwa do końca rundy: do początku następnej tury krzyczącego.
  assert.deepEqual(plik({ stany: [{ stan: "szal" }] }).system.czasowy,
    czasowy({ koniec: "nastepnaTuraUzywajacego", stany: [{ stan: "szal", poziom: 1, tury: 3 }] }));
  assert.equal(plik({ koniec: "turaCelu", stany: [{ stan: "szal" }] }).system.czasowy.koniec, "turaCelu");
  assert.throws(() => plik({ koniec: "rundy", stany: [{ stan: "szal" }] }), /nieznana wartość „koniec: rundy”/);
  assert.throws(() => plik({ stany: [{ stan: "szał" }] }), /nieznany stan „szał”/);
  assert.throws(() => plik({ stany: [{ stan: "szal", poziom: 2 }] }), /najwyżej poziom 1/);
  assert.throws(() => plik({ stany: [{ stan: "szal", tury: 2 }] }), /ma tylko krwawienie/);
  assert.throws(() => plik({ efekty: [{ pula: "ataki" }] }), /czasowy: efekty, pozycja 1/);
  assert.throws(() => plik({ tury: -1, stany: [{ stan: "szal" }] }), /tury/);
  assert.throws(() => plik({ tury: 2 }), /podaj „efekty”, „stany”, „obrazenia”, „zdejmij”, „podnies” albo „skrypty”/);
  assert.throws(() => plik({ czas: 2 }), /nieznane pole „czas”/);
});

test("pole czasowy: zdejmowanie stanów, trwanie, leczenie rodzajów i wybór atrybutu", () => {
  const plik = c => dokument("receptury/x.md", { naglowek: { typ: "receptura", nazwa: "X", czasowy: c }, opis: "" });
  const z = plik({ zdejmij: [{ stan: "zmeczenie" }, { stan: "zmrozenie", poziom: 1, rosnie: true }, { stan: "mikstury" }] }).system.czasowy;
  assert.deepEqual(z.zdejmij, [{ stan: "zmeczenie", poziom: 0 }, { stan: "zmrozenie", poziom: 1, rosnie: true }, { stan: "mikstury", poziom: 0 }]);
  assert.throws(() => plik({ zdejmij: [{ stan: "nic" }] }), /zdejmij, pozycja 1: nieznany stan „nic”/);
  assert.throws(() => plik({ zdejmij: [{ stan: "zmeczenie", rosnie: true }] }), /„rosnie” działa tylko z „poziom”/);
  assert.throws(() => plik({ zdejmij: [{ stan: "mikstury", poziom: 1 }] }), /bez „poziom” i „rosnie”/);
  const t = plik({ tury: 0, trwaDo: "zaklecie", trwaZeStanem: "podpalenie", stany: [{ stan: "podpalenie" }] }).system.czasowy;
  assert.equal(t.trwaDo, "zaklecie");
  assert.equal(t.trwaZeStanem, "podpalenie");
  assert.throws(() => plik({ trwaDo: "rundy", stany: [{ stan: "szal" }] }), /trwaDo/);
  assert.equal(plik({ obrazenia: [{ typ: "odtrucie", wartosc: 4 }] }).system.czasowy.obrazenia[0].typ, "odtrucie");
  assert.throws(() => plik({ obrazenia: [{ typ: "leczenieZwykle", wartosc: 1, nieuniknione: true }] }), /tylko przy obrażeniach/);
  assert.equal(plik({ efekty: [{ poziomAtrybutu: "wybrany", wartosc: 2 }] }).system.czasowy.efekty[0].cel, "wybrany");
  assert.equal(plik({ efekty: [{ atrybutRowny: "fizyczneLiczby" }] }).system.czasowy.efekty[0].rodzaj, "atrybutRowny");
  const atut = n => dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X", efekty: n }, opis: "" });
  assert.throws(() => atut([{ poziomAtrybutu: "wybrany" }]), /działa tylko w efekcie nakładanym/);
  assert.throws(() => atut([{ atrybutRowny: "sila", wartosc: 3 }]), /działa tylko w efekcie nakładanym/);
  // Plik → wpis → plik: nowe pola wracają do pliku.
  const p = przedmiotNaPlik(daneEksportu([plik({ tury: 0, trwaDo: "walka", trwaZeStanem: "podpalenie", stany: [{ stan: "podpalenie" }],
    zdejmij: [{ stan: "krwawienie" }, { stan: "zmrozenie", poziom: 2 }] })]).wpisy[0]);
  assert.match(p.tresc, /trwaDo: walka/);
  assert.match(p.tresc, /trwaZeStanem: podpalenie/);
  assert.match(p.tresc, /zdejmij:\n {4}- stan: krwawienie\n {4}- stan: zmrozenie\n {6}poziom: 2\n/);
  // Siła Unieruchomienia w stanie i podnoszenie stanów: plik → wpis → plik bez zmian; złe użycie daje błąd po polsku.
  const sila = plik({ tury: 0, stany: [{ stan: "unieruchomienie", sila: 2, silaRosnie: 2, silaDodaj: true }],
    podnies: [{ stan: "posiadane" }, { stan: "posiadane", poziom: 1, rosnie: true }] });
  assert.deepEqual(sila.system.czasowy.podnies, [{ stan: "posiadane", poziom: 1 }, { stan: "posiadane", poziom: 1, rosnie: true }]);
  const ps = przedmiotNaPlik(daneEksportu([sila]).wpisy[0]);
  assert.deepEqual(doPorownania(dokument("receptury/x.md", rozbierz(ps.tresc))), doPorownania(sila));
  assert.throws(() => plik({ stany: [{ stan: "oslabienie", sila: 2 }] }), /„sila” działa tylko przy stanach unieruchomienie, przerazenie i szal/);
  assert.throws(() => plik({ stany: [{ stan: "szal", sila: 2, silaDodaj: true }] }), /„silaDodaj” działa tylko przy stanie unieruchomienie/);
  const szal = plik({ tury: 0, stany: [{ stan: "szal", sila: 1, silaRosnie: 1 }] });
  assert.deepEqual(doPorownania(dokument("receptury/x.md", rozbierz(przedmiotNaPlik(daneEksportu([szal]).wpisy[0]).tresc))), doPorownania(szal));
  assert.throws(() => plik({ stany: [{ stan: "unieruchomienie", sila: 2, silaUnieruchomienia: "opis" }] }), /nie oba/);
  assert.throws(() => plik({ podnies: [{ stan: "wszystkie" }] }), /podnies, pozycja 1: nieznany stan/);
  assert.equal(plik({ obrazenia: [{ typ: "utrataKoncentracji", wartosc: 1 }] }).system.czasowy.obrazenia[0].typ, "utrataKoncentracji");
});

test("efekt nakładany na cel na poziomie archetypu i typu: z pliku do zdolności i z powrotem", () => {
  const opis = "## Poziom 1 – Pierwsza\n\nA.\n\n## Poziom 2 – Druga\n\nB.";
  const plik = (c, o = opis) => dokument("archetypy/x/y.md", { naglowek: { typ: "typ", nazwa: "Y", archetyp: "X", czasowy: c }, opis: o });
  const d = plik([{ odPoziomu: 2, nazwa: "Druga", koniec: "nastepnaTuraUzywajacego", efekty: [{ pula: "obrona", wartosc: 1 }], stany: [{ stan: "zmeczenie" }] }]);
  assert.deepEqual(d.system.poziomy[1].czasowy, czasowy({ nazwa: "Druga", koniec: "nastepnaTuraUzywajacego",
    efekty: [efekt({ cel: "obrona" })], stany: [{ stan: "zmeczenie", poziom: 1, tury: 3 }] }));
  assert.equal(d.system.poziomy[0].czasowy, undefined);
  assert.equal("czasowy" in d.system, false);
  // Plik → wpis → plik: ten sam efekt na tym samym poziomie, bez ostrzeżeń.
  const p = przedmiotNaPlik(daneEksportu([d]).wpisy[0]);
  assert.deepEqual(p.ostrzezenia, []);
  assert.match(p.tresc, /czasowy:\n {2}- odPoziomu: 2\n/);
  assert.deepEqual(doPorownania(dokument("archetypy/x/y.md", rozbierz(p.tresc))), doPorownania(d));

  assert.throws(() => plik({ odPoziomu: 2, tury: 1, stany: [{ stan: "zmeczenie" }] }), /musi być listą/);
  assert.throws(() => plik([{ tury: 1, stany: [{ stan: "zmeczenie" }] }]), /czasowy, pozycja 1: „odPoziomu” musi być/);
  assert.throws(() => plik([{ odPoziomu: 11, stany: [{ stan: "zmeczenie" }] }]), /od 1 do 10/);
  assert.throws(() => plik([{ odPoziomu: 1, stany: [{ stan: "zmeczenie" }] }, { odPoziomu: 1, efekty: [{ pula: "atak" }] }]), /pozycja 2: poziom 1 ma już/);
  assert.throws(() => plik([{ odPoziomu: 1, coIle: 2, stany: [{ stan: "zmeczenie" }] }]), /„coIle” działa tylko/);
  assert.throws(() => plik([{ odPoziomu: 1, efekty: [{ hartPrzeciwnika: "test" }] }]), /pozycja 1: czasowy: efekty, pozycja 1/);
  assert.throws(() => plik([{ odPoziomu: 3, stany: [{ stan: "zmeczenie" }] }]), /efekt na poziomie 3, ale w treści nie ma zdolności/);
});

test("efekty, efekt nakładany na cel i skrypt na poziomie drogi i typu: z pliku do zdolności i z powrotem", () => {
  const opis = "## Poziom 1 – Droga Mazari\n\nA.\n\n## Poziom 2 – Druga\n\nB.\n\n## Droga – Żaba\n\nOpis drogi.\n\n### Poziom 1 – Tatuaż\n\nC.\n\n### Poziom 3 – Oplucie\n\nD.";
  const plik = (naglowek, o = opis) => dokument("archetypy/x/y.md", { naglowek: { typ: "typ", nazwa: "Y", archetyp: "X", ...naglowek }, opis: o });
  const d = plik({
    efekty: [{ pula: "obrona", wartosc: 1, zawsze: false, droga: "Żaba", odPoziomu: 1 }, { pula: "atak", odPoziomu: 2 }],
    czasowy: [{ odPoziomu: 3, droga: "Żaba", nazwa: "Oplucie", stany: [{ stan: "oslepienie" }] }],
    skrypty: [{ skrypt: "dwaSztychy", odPoziomu: 3, droga: "Żaba" }, { skrypt: "zamaszystyAtakBestii", odPoziomu: 2 }]
  });
  const [tatuaz, oplucie] = d.system.drogi[0].poziomy;
  assert.deepEqual(tatuaz.efekty, [efekt({ cel: "obrona", wartosc: 1, zawsze: false })]);
  assert.equal(oplucie.skrypt, "dwaSztychy");
  assert.equal(oplucie.czasowy.nazwa, "Oplucie");
  assert.equal(d.system.poziomy[1].skrypt, "zamaszystyAtakBestii");
  assert.deepEqual(d.system.poziomy[1].efekty, [efekt()]);
  assert.equal(d.system.poziomy[0].efekty.length, 0);
  for (const k of ["efekty", "czasowy", "skrypty"]) assert.equal(k in d.system, false);
  // Plik → wpis → plik: te same wpisy w tych samych poziomach, bez ostrzeżeń.
  const p = przedmiotNaPlik(daneEksportu([d]).wpisy[0]);
  assert.deepEqual(p.ostrzezenia, []);
  assert.match(p.tresc, /czasowy:\n {2}- odPoziomu: 3\n {4}droga: Żaba\n/);
  assert.match(p.tresc, /skrypty:\n {2}- skrypt: zamaszystyAtakBestii\n {4}odPoziomu: 2\n/);
  assert.deepEqual(doPorownania(dokument("archetypy/x/y.md", rozbierz(p.tresc))), doPorownania(d));

  assert.throws(() => plik({ efekty: [{ pula: "atak", droga: "Rak", odPoziomu: 1 }] }), /nie ma drogi „Rak”/);
  assert.throws(() => plik({ skrypty: [{ skrypt: "dwaSztychy", droga: "Żaba", odPoziomu: 5 }] }), /droga „Żaba” nie ma w treści poziomu 5/);
  assert.throws(() => plik({ skrypty: [{ skrypt: "dwaSztychy", odPoziomu: 2 }, { skrypt: "salamandra", odPoziomu: 2 }] }), /pozycja 2: poziom 2 ma już skrypt/);
  assert.throws(() => plik({ skrypty: [{ skrypt: "nieznany", odPoziomu: 2 }] }), /skrypty, pozycja 1: skrypt/);
  assert.throws(() => plik({ skrypty: [{ odPoziomu: 2 }] }), /podaj „skrypt”/);
  assert.throws(() => plik({ skrypty: [{ skrypt: "dwaSztychy", odPoziomu: 2, poziom: 1 }] }), /nieznane pole „poziom”/);
  assert.throws(() => plik({ skrypty: [{ skrypt: "dwaSztychy", odPoziomu: 4 }] }), /efekt na poziomie 4, ale w treści nie ma zdolności/);
  assert.throws(() => dokument("archetypy/x/_archetyp.md", { naglowek: { typ: "archetyp", nazwa: "X",
    skrypty: [{ skrypt: "dwaSztychy", odPoziomu: 1, droga: "Żaba" }] }, opis: "## Poziom 1 – A\n\nA." }), /działa tylko w typie z drogami/);
});

test("stała premia z sytuacją i nazwa sytuacji na poziomie typu i drogi: z pliku do zdolności i z powrotem", () => {
  const opis = "## Poziom 6 – Taniec\n\nA.\n\n## Droga – Rak\n\n### Poziom 1 – Tatuaż\n\nB.";
  const plik = naglowek => dokument("archetypy/x/y.md", { naglowek: { typ: "typ", nazwa: "Y", archetyp: "X", ...naglowek }, opis });
  const d = plik({
    efekty: [{ statystyka: "obrona", wartosc: 1, zawsze: false, odPoziomu: 6 }, { statystyka: "zaslona", wartosc: 2, zawsze: false, droga: "Rak", odPoziomu: 1 }],
    warunki: [{ warunek: "po Ruchu w tej turze", odPoziomu: 6 }, { warunek: "pod działaniem maści", droga: "Rak", odPoziomu: 1 }]
  });
  assert.equal(d.system.poziomy[5].warunek, "po Ruchu w tej turze");
  assert.equal(d.system.poziomy[5].efekty[0].zawsze, false);
  assert.equal(d.system.drogi[0].poziomy[0].warunek, "pod działaniem maści");
  assert.equal("warunki" in d.system, false);
  const p = przedmiotNaPlik(daneEksportu([d]).wpisy[0]);
  assert.deepEqual(p.ostrzezenia, []);
  assert.match(p.tresc, /warunki:\n {2}- warunek: po Ruchu w tej turze\n {4}odPoziomu: 6\n/);
  assert.deepEqual(doPorownania(dokument("archetypy/x/y.md", rozbierz(p.tresc))), doPorownania(d));

  assert.throws(() => plik({ warunki: [{ odPoziomu: 6 }] }), /warunki, pozycja 1: podaj „warunek”/);
  assert.throws(() => plik({ warunki: [{ warunek: 3, odPoziomu: 6 }] }), /„warunek” to tekst/);
  assert.throws(() => plik({ warunki: [{ warunek: "a", odPoziomu: 6 }, { warunek: "b", odPoziomu: 6 }] }), /poziom 6 ma już warunek/);
  // Przedmiot nie ma przełącznika sytuacji: tam stała premia z „zawsze: false” to nadal błąd.
  assert.throws(() => dokument("przedmioty/p.md", { naglowek: { typ: "przedmiot", nazwa: "P", efekty: [{ statystyka: "obrona", zawsze: false }] }, opis: "" }), /działa tylko w atucie i w zdolności/);
});

test("efekty cechy do wyboru plemienia (pole „opcja”): z pliku do opcji i z powrotem", () => {
  const opis = "Opis.\n\n## Cecha – Stała\n\nA.\n\n## Wybór – Pochodzenie\n\nWybierz.\n\n### Lwia Brawura (Leorianin)\n\nB.\n\n### Krwią i Blizną (Panorianin)\n\nC.";
  const plik = efekty => dokument("plemiona/x.md", { naglowek: { typ: "plemie", nazwa: "X", efekty }, opis });
  const d = plik([{ statystyka: "ruch", wartosc: 1 }, { statystyka: "brawura", wartosc: 3, opcja: "Lwia Brawura (Leorianin)" },
    { pula: "atak", zaKazde: "stracony punkt życia", coIle: 4, opcja: "Krwią i Blizną (Panorianin)" },
    { statystyka: "obrona", zawsze: false, opcja: "Krwią i Blizną (Panorianin)" }]);
  assert.deepEqual(d.system.efekty.map(e => e.cel), ["ruch"]);
  const [lwia, krwia] = d.system.wybory[0].opcje;
  assert.deepEqual(lwia.efekty.map(e => [e.cel, e.wartosc]), [["brawura", 3]]);
  assert.deepEqual(krwia.efekty.map(e => [e.rodzaj, e.cel, e.zaKazde, e.coIle, e.zawsze]), [["pula", "atak", "stracony punkt życia", 4, true], ["statystyka", "obrona", undefined, undefined, false]]);
  const p = przedmiotNaPlik(daneEksportu([d]).wpisy[0]);
  assert.match(p.tresc, /opcja: Lwia Brawura \(Leorianin\)/);
  assert.deepEqual(doPorownania(dokument("plemiona/x.md", rozbierz(p.tresc))), doPorownania(d));

  assert.throws(() => plik([{ statystyka: "ruch", opcja: "Nie ma" }]), /nie ma takiej cechy do wyboru/);
  assert.throws(() => plik([{ statystyka: "ruch", zawsze: false }]), /działa tylko w atucie/);
  assert.throws(() => dokument("atuty/a.md", { naglowek: { typ: "cecha", nazwa: "A", efekty: [{ statystyka: "ruch", opcja: "X" }] }, opis: "" }), /„opcja” działa tylko w plemieniu/);
});

test("taki wpis już jest: bez zmian, pominięty, a z --nadpisz w tym samym pliku", t => {
  const dir = katalog(t);
  fs.mkdirSync(path.join(dir, "okrzyki"));
  fs.writeFileSync(path.join(dir, "okrzyki", "stara-nazwa-pliku.md"), "---\ntyp: okrzyk\nnazwa: Obelga\natrybut: charyzma\numiejetnosc: blef\nwymagane: 3\n---\nOpis.\n");
  const importuje = (w, o) => importuj(eksport(w), { tresc: dir, ...o });
  assert.deepEqual(importuje(okrzyk("obelga ", { opis: "<p>Inny.</p>" })).zapisane, []);
  assert.deepEqual(importuje(okrzyk("Obelga"), { nadpisz: true }).bezZmian, ["okrzyki/stara-nazwa-pliku.md"]);
  const r = importuje(okrzyk("Obelga", { auto: 1 }), { nadpisz: true });
  assert.deepEqual(r.zapisane, ["okrzyki/stara-nazwa-pliku.md"]);
  assert.equal(czytaj(dir, r.zapisane[0]).system.auto, 1);
  // Dwa wpisy o tej samej nazwie w jednym pliku: pierwszy wygrywa, także z --nadpisz.
  const dwa = importuj(eksport(okrzyk("Nowy"), okrzyk("Nowy", { auto: 2 })), { tresc: dir, nadpisz: true });
  assert.equal(dwa.zapisane.length, 1);
  assert.equal(dwa.pominiete.length, 1);
  // Różne nazwy dające ten sam plik nie zastępują się.
  assert.deepEqual(importuj(eksport(okrzyk("Hej!"), okrzyk("Hej?")), { tresc: dir }).zapisane, ["okrzyki/hej.md", "okrzyki/hej-2.md"]);
});

test("zdolność: kopia z archetypu pominięta, dopisana luzem staje się atutem; efekt i postać pominięte", t => {
  const dir = katalog(t);
  const zdolnosc = (name, zrodlo) => ({ name, type: "zdolnosc", img: "icons/svg/upgrade.svg", system: { opis: "", efekty: [efekt()], czasowy: czasowy(), zrodlo, poziom: 1 } });
  const r = importuj(eksport(zdolnosc("Kopia", "abc"), zdolnosc("Własna", ""), { name: "E", type: "efekt", system: {} }, { name: "P", type: "postac", system: {} },
    { name: "Z", type: "constructor", system: {} }), { tresc: dir });
  assert.deepEqual(r.zapisane, ["atuty/wlasna.md"]);
  assert.equal(r.pominiete.length, 4);
  assert.deepEqual(r.bledy, []);
  const d = czytaj(dir, r.zapisane[0]);
  assert.equal(d.system.rodzaj, "uzytkowa");
  assert.deepEqual(d.system.efekty, [efekt()]);
  assert.ok(r.ostrzezenia.some(o => o.includes("koszt")));
});

test("atut magiczny: rodzaj „magiczna” i cele „magia” i „zaslona” przechodzą przez zapis i odczyt", t => {
  const dir = katalog(t);
  const efekty = [efekt({ rodzaj: "pula", cel: "magia", wartosc: 2, zawsze: false }),
    efekt({ rodzaj: "trudnosc", cel: "magia", wartosc: -1, zawsze: false }),
    efekt({ rodzaj: "zamiana", cel: "zaslona", atrybut: "charyzma" })];
  const atut = { name: "Lewitacja", type: "cecha", system: { opis: "<p>Unosisz się.</p>", rodzaj: "magiczna", koszt: 20, efekty, czasowy: czasowy() } };
  const r = importuj(eksport(atut), { tresc: dir });
  assert.deepEqual(r.zapisane, ["atuty/lewitacja.md"]);
  assert.match(fs.readFileSync(path.join(dir, "atuty/lewitacja.md"), "utf8"), /- pula: magia\n {4}wartosc: 2\n {4}zawsze: false\n/);
  const d = czytaj(dir, "atuty/lewitacja.md");
  assert.equal(d.system.rodzaj, "magiczna");
  assert.equal(d.system.koszt, 20);
  assert.deepEqual(d.system.efekty.map(e => [e.rodzaj, e.cel, e.wartosc, e.zawsze, e.atrybut]),
    [["pula", "magia", 2, false, ""], ["trudnosc", "magia", -1, false, ""], ["zamiana", "zaslona", 1, true, "charyzma"]]);
});

test("archetyp i typ z jednego pliku trafiają do wspólnego folderu; typ bez archetypu to błąd", t => {
  const dir = katalog(t);
  const poziomy = Array.from({ length: 10 }, () => ({ nazwa: "", opis: "", efekty: [], czasowy: czasowy() }));
  poziomy[2] = { nazwa: "Łowy", opis: "Bez znaczników\n\n## Poziom 4 – Podstęp", efekty: [efekt({ rodzaj: "limit", cel: "akcje" })], czasowy: czasowy() };
  const typ = archetyp => ({ name: "Tropiciel", type: "typ", system: { opis: "", archetyp, wymagania: "", poziomy, drogi: [{ nazwa: "Wilk", opis: "", poziomy: [{ poziom: 3, nazwa: "Kły", opis: "<p>x</p>", efekty: [] }] }] } });
  const r = importuj(eksport(typ("Łowca"), typ("Nikt"), { name: "Łowca", type: "archetyp", system: { opis: "", wymagania: "", poziomy } }), { tresc: dir });
  assert.deepEqual(r.zapisane, ["archetypy/lowca/_archetyp.md", "archetypy/lowca/tropiciel.md"]);
  assert.match(r.bledy[0], /nie ma archetypu „Nikt”/);
  const d = czytaj(dir, r.zapisane[1]);
  assert.equal(d.system.poziomy[2].nazwa, "Łowy");
  assert.deepEqual(d.system.poziomy[2].efekty, [efekt({ rodzaj: "limit", cel: "akcje" })]);
  assert.equal(d.system.poziomy[3].nazwa, "");
  assert.equal(d.system.drogi[0].poziomy[0].nazwa, "Kły");
});

test("opis z obcego pliku: skrypty, zdarzenia i podejrzane adresy znikają, treść zostaje", () => {
  assert.equal(oczyscHtml('<p onclick="x()">A &amp; B <strong>c</strong></p>'), "<p>A &amp; B <strong>c</strong></p>");
  for (const zly of ['<script>alert(1)</script>', '<scr<script></script>ipt>alert(1)</script>', '<img src=x onerror=alert(1)>', '<svg/onload=alert(1)>', '<a href="java&#115;cript:alert(1)">a</a>',
    '<a href="javascript&colon;alert(1)">a</a>', "<a href='java\nscript:alert(1)'>a</a>", '<p title=">"onmouseover="alert(1)">', '<iframe src="https://x.pl"></iframe>', '<img src="x" onerror="alert(1)"', '<p/onclick=alert(1)>']) {
    const html = oczyscHtml(zly);
    assert.doesNotMatch(html, /<(script|svg|iframe)|<[^>]*\son\w+=|javascript|java&|java\n/i, zly);
  }
  assert.equal(oczyscHtml("1 < 2 i @UUID[Compendium.x]{y}"), "1 &lt; 2 i @UUID[Compendium.x]{y}");
});

test("obcy plik nie wyjdzie poza content/, a zła wartość nie zatrzymuje reszty", t => {
  const dir = katalog(t);
  const r = importuj(eksport(okrzyk("../../x"), okrzyk("Zły", { atrybut: "moc" }), { ...okrzyk("Obrazek"), img: "worlds/moj/o.png" }), { tresc: dir });
  assert.deepEqual(r.zapisane, ["okrzyki/x.md", "okrzyki/obrazek.md"]);
  assert.match(r.bledy[0], /„Zły”: pole „atrybut”/);
  assert.ok(r.ostrzezenia.some(o => o.includes("worlds/moj/o.png")));
  assert.throws(() => importuj({ wpisy: [] }, { tresc: dir }), /nie jest plik/);
  assert.equal(nazwaPliku("Nul"), "wpis-nul");
  assert.equal(nazwaPliku("!!!"), "wpis");
});

test("opis: formatowanie z edytora Foundry zostaje, a o usuniętym jest ostrzeżenie", () => {
  const html = '<p style="text-align: center;">A <span style="text-decoration: underline;">b</span></p><details><summary>T</summary><p>c</p></details>';
  assert.equal(oczyscHtml(html), html);
  const p = przedmiotNaPlik(okrzyk("A", { opis: '<p><span style="color: red">a</span></p><iframe src="https://x.pl"></iframe>' }));
  assert.ok(p.ostrzezenia.some(o => o.includes("<iframe>") && o.includes("styl")));
  assert.equal(oczyscHtml('<p style="text-align: center; background: url(x)">a</p>'), "<p>a</p>");
  assert.throws(() => oczyscHtml("<a".repeat(60000)), /Skróć/);
});

test("--nadpisz nie psuje atutu zdolnością ani archetypu zmianą pisowni; pierwszy z dwóch wygrywa", t => {
  const dir = katalog(t);
  const cecha = { name: "Dowódca", type: "cecha", system: { opis: "", rodzaj: "bojowa", koszt: 50, efekty: [], czasowy: czasowy() } };
  const archetyp = name => ({ name, type: "archetyp", system: { opis: "", poziomy: [] } });
  importuj(eksport(cecha, archetyp("Mag"), okrzyk("X")), { tresc: dir });
  const r = importuj(eksport({ name: "Dowódca", type: "zdolnosc", system: { zrodlo: "" } }, archetyp("MAG"), okrzyk("X"), okrzyk("X", { auto: 3 })), { tresc: dir, nadpisz: true });
  assert.deepEqual(r.zapisane, []);
  assert.deepEqual(r.bezZmian, ["okrzyki/x.md"]);
  assert.equal(r.pominiete.length, 2);
  assert.match(r.bledy[0], /popraw pisownię/);
  assert.equal(czytaj(dir, "atuty/dowodca.md").system.koszt, 50);
});

test("bestia i liczby z gry: ostrzeżenia o tym, czego plik nie przenosi", () => {
  const b = daneEksportu([{ name: "Smok", type: "bestia", img: "icons/a.webp", prototypeToken: { width: 3, height: 3, texture: { src: "icons/b.webp" } },
    system: { walka: { biegMod: 4 } }, items: [{ name: "Kły", type: "cecha", system: { koszt: 5 } }] }]).wpisy[0];
  const o = przedmiotNaPlik(b).ostrzezenia.join("\n");
  for (const x of ["3×3", "obraz żetonu", "Biegu", "koszt i wymagania"]) assert.ok(o.includes(x), x);
  assert.match(przedmiotNaPlik({ name: "B", type: "przedmiot", system: { miejsce: "schowek", ilosc: 7 } }).ostrzezenia[0], /ilość 7/);
  const r = przedmiotNaPlik({ name: "R", type: "receptura", system: { rodzaj: "oliwa", poziom: 1, ilosc: 4 } });
  assert.doesNotMatch(r.tresc, /ilosc/);
  const ikona = dokument("receptury/x.md", { naglowek: { typ: "receptura", nazwa: "X", rodzaj: "oliwa" }, opis: "" }).img;
  assert.match(ikona, /^icons\/consumables\/.+yellow\.webp$/, "receptura bez img ma ikonę swojego rodzaju");
  assert.doesNotMatch(przedmiotNaPlik({ name: "R", type: "receptura", img: ikona, system: { rodzaj: "oliwa", poziom: 1 } }).tresc, /img:/);
  const p = przedmiotNaPlik({ name: "P", type: "plemie", system: { umiejetnosci: [{ umiejetnosc: "atletyka", poziom: 2 }, { umiejetnosc: "atletyka", poziom: 1 }] } });
  assert.match(p.tresc, /atletyka: 2/);
});

test("plik z Foundry nie zawiera danych świata", () => {
  const d = { _id: "a", ownership: { gracz: 3 }, flags: {}, _stats: {}, folder: "f", ...okrzyk("A") };
  assert.deepEqual(Object.keys(daneEksportu([d]).wpisy[0]), ["name", "type", "img", "system"]);
});

test("efekt rosnący z wynikiem: pola wracają bez zmian, złe użycie daje błąd po polsku", t => {
  const dir = katalog(t);
  const c = czasowy({
    coIle: 2,
    efekty: [efekt({ rodzaj: "pula", cel: "atak", wartosc: 1, rosnie: true }), efekt({ rodzaj: "statystyka", cel: "ruch", wartosc: -1 })],
    stany: [{ stan: "szal", poziom: 1, tury: 3 }, { stan: "oslabienie", poziom: 1, tury: 3, rosnie: true }]
  });
  const atut = { name: "Cios Próbny", type: "cecha", img: "icons/svg/item-bag.svg", system: { opis: "", rodzaj: "bojowa", koszt: 10, efekty: [], czasowy: c } };
  const r = importuj(eksport(atut), { tresc: dir });
  assert.deepEqual(r.bledy, []);
  assert.deepEqual(czytaj(dir, r.zapisane[0]).system.czasowy, c);
  const bezCoIle = czasowy({ efekty: c.efekty, stany: c.stany });
  const r2 = importuj(eksport(okrzyk("Obelga Próbna", { czasowy: bezCoIle })), { tresc: dir });
  assert.deepEqual(czytaj(dir, r2.zapisane[0]).system.czasowy, bezCoIle);

  const plik = (typ, naglowek) => dokument(`x/${typ}.md`, { naglowek: { typ, nazwa: "X", ...naglowek }, opis: "" });
  assert.throws(() => plik("cecha", { efekty: [{ pula: "atak", rosnie: true }] }), /„rosnie” działa tylko w efekcie nakładanym/);
  assert.throws(() => plik("okrzyk", { czasowy: { efekty: [{ obrazenia: "wrecz", typ: "obuchowe", rosnie: true }] } }), /tylko przy efekcie z liczbą/);
  assert.throws(() => plik("bron", { czasowy: { coIle: 0, stany: [{ stan: "szal" }] } }), /coIle/);
  assert.throws(() => plik("okrzyk", { czasowy: { coIle: 2, stany: [{ stan: "szal" }] } }), /„coIle” działa tylko w broni i atucie/);
  assert.throws(() => plik("okrzyk", { czasowy: { stany: [{ stan: "szal", rosnie: "tak" }] } }), /rosnie/);
});

test("koniec efektu: w pliku tylko, gdy różni się od domyślnego dla typu", t => {
  const dir = katalog(t);
  const stany = [{ stan: "szal", poziom: 1, tury: 3 }];
  const domyslny = czasowy({ koniec: "nastepnaTuraUzywajacego", stany });
  const r = importuj(eksport(okrzyk("Okrzyk Rundy", { czasowy: domyslny })), { tresc: dir });
  assert.doesNotMatch(fs.readFileSync(path.join(dir, r.zapisane[0]), "utf8"), /koniec/);
  assert.deepEqual(czytaj(dir, r.zapisane[0]).system.czasowy, domyslny);
  const atut = czasowy({ koniec: "turaUzywajacego", stany });
  const r2 = importuj(eksport({ name: "Petarda Próbna", type: "cecha", img: "icons/svg/item-bag.svg",
    system: { opis: "", rodzaj: "bojowa", koszt: 0, efekty: [], czasowy: atut } }), { tresc: dir });
  assert.match(fs.readFileSync(path.join(dir, r2.zapisane[0]), "utf8"), /koniec: turaUzywajacego/);
  assert.deepEqual(czytaj(dir, r2.zapisane[0]).system.czasowy, atut);
});

test("atut z darmowym działaniem wraca z Foundry bez zmian; złe pola dają błąd po polsku", t => {
  const dir = katalog(t);
  const darmowe = e => efekt({ rodzaj: "darmowe", cel: "inne", wartosc: 1, ...e });
  const efekty = [darmowe({ cel: "atakOkazyjny", opis: "Po trafieniu." }), darmowe({ nazwa: "Miecznik: Zamach" })];
  const atut = { name: "Miecznik", type: "cecha", system: { opis: "", rodzaj: "bojowa", koszt: 20, efekty, czasowy: czasowy() } };
  const r = importuj(eksport(atut), { tresc: dir });
  assert.deepEqual(r.bledy, []);
  const tresc = fs.readFileSync(path.join(dir, "atuty/miecznik.md"), "utf8");
  assert.doesNotMatch(tresc, /wartosc/);
  assert.match(tresc, /- darmowe: inne\n\s+nazwa: "?Miecznik: Zamach"?/);
  assert.deepEqual(czytaj(dir, "atuty/miecznik.md").system.efekty, efekty);

  const plik = (e, typ = "cecha") => dokument(`x/${typ}.md`, { naglowek: { typ, nazwa: "X", efekty: [e] }, opis: "" });
  assert.throws(() => plik({ darmowe: "dobycie" }), /nieznany cel. Dozwolone: atak, atakOkazyjny/);
  assert.throws(() => plik({ darmowe: "inne", wartosc: 2 }), /„darmowe” nie ma liczby/);
  assert.throws(() => plik({ stan: "krwawienie", nazwa: "X" }), /„nazwa” działa tylko przy „darmowe”/);
  // Nazwa przy `pula` dopisuje się do etykiety wiersza (cecha plemienia: „Leorianie: Współpraca”) i wraca z Foundry.
  assert.equal(plik({ pula: "okno", wartosc: 1, nazwa: "Współpraca" }, "plemie").system.efekty[0].nazwa, "Współpraca");
  // Darmowe działanie plemienia trafia na listę akcji (Dziki Ruch).
  assert.equal(plik({ darmowe: "akcjaZaReakcje", nazwa: "Dziki Ruch" }, "plemie").system.efekty[0].cel, "akcjaZaReakcje");
  assert.throws(() => plik({ pula: "atak", zasob: "brawura" }), /„zasob” działa tylko przy „darmowe”/);
  assert.throws(() => plik({ darmowe: "inne", zasob: "zloto" }), /nieznany zasób. Dozwolone: brawura, lza/);
});

test("darmowe działanie z zasobem (Kość Brawury, Łza Svara) wraca z Foundry bez zmian", t => {
  const dir = katalog(t);
  const efekty = [efekt({ rodzaj: "darmowe", cel: "leczenie", wartosc: 1, nazwa: "Łza Życia", zasob: "lza" })];
  const atut = { name: "Łza Próbna", type: "cecha", system: { opis: "", rodzaj: "plemienna", koszt: 10, efekty, czasowy: czasowy() } };
  const r = importuj(eksport(atut), { tresc: dir });
  assert.deepEqual(r.bledy, []);
  const tresc = fs.readFileSync(path.join(dir, r.zapisane[0]), "utf8");
  assert.match(tresc, /- darmowe: leczenie\n\s+nazwa: "?Łza Życia"?\n\s+zasob: lza/);
  assert.equal(czytaj(dir, r.zapisane[0]).system.efekty[0].zasob, "lza");
});

test("premia zależna od liczby wraca z Foundry bez zmian; złe pola dają błąd po polsku", t => {
  const dir = katalog(t);
  const efekty = [efekt({ cel: "obrona", zaKazde: "przebyte metry", coIle: 2 }), efekt({ rodzaj: "bron", cel: "obrazenia", zaKazde: "trafiony przeciwnik", coIle: 1 })];
  const atut = { name: "Dzika Ucieczka", type: "cecha", system: { opis: "", rodzaj: "bojowa", koszt: 20, efekty, czasowy: czasowy() } };
  const r = importuj(eksport(atut), { tresc: dir });
  assert.deepEqual(r.bledy, []);
  const tresc = fs.readFileSync(path.join(dir, "atuty/dzika-ucieczka.md"), "utf8");
  assert.match(tresc, /zaKazde: przebyte metry\n\s+coIle: 2/);
  assert.doesNotMatch(tresc, /coIle: 1/);
  const d = czytaj(dir, "atuty/dzika-ucieczka.md").system.efekty;
  assert.deepEqual(d.map(e => [e.zaKazde, e.coIle ?? 1]), [["przebyte metry", 2], ["trafiony przeciwnik", 1]]);

  const plik = e => dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X", efekty: [e] }, opis: "" });
  // Stała premia rośnie tylko z liczbą z pamięci walki (licznik), bez pola do wpisania.
  assert.throws(() => plik({ statystyka: "pancerz", zaKazde: "Maść" }), /przy „statystyka” w „zaKazde” podaj liczbę, którą system liczy sam/);
  assert.equal(plik({ statystyka: "pancerz", zaKazde: "atakWlasnaTura" }).system.efekty[0].zaKazde, "atakWlasnaTura");
  assert.throws(() => plik({ limit: "akcje", zaKazde: "atakTura" }), /„zaKazde” działa tylko/);
  assert.throws(() => plik({ bron: "krwawienie", zaKazde: "Maść" }), /„zaKazde” działa tylko/);
  assert.throws(() => plik({ pula: "atak", coIle: 2 }), /podaj też „zaKazde”/);
  assert.throws(() => plik({ pula: "atak", zaKazde: "metry", coIle: 0 }), /„coIle” musi być liczbą całkowitą od 1/);
  assert.throws(() => plik({ pula: "atak", zaKazde: "metry", naPoziom: "sila" }), /nie działają razem/);
});

test("stan po trafieniu wraca z Foundry bez zmian; złe pola dają błąd po polsku", t => {
  const dir = katalog(t);
  const stan = e => efekt({ rodzaj: "stan", wartosc: 1, prog: 0, rodzajBroni: "", coIlePrzebic: 0, ...e });
  const efekty = [
    stan({ cel: "powalenie", prog: 5, typ: "fizyczne" }),
    stan({ cel: "unieruchomienie", coIlePrzebic: 2, zawsze: false }),
    stan({ cel: "krwawienie", rodzajBroni: "sieczna", atak: "okazyjny", wartosc: 2 })
  ];
  const atut = { name: "Rębacz", type: "cecha", system: { opis: "", rodzaj: "bojowa", koszt: 40, efekty, czasowy: czasowy() } };
  const r = importuj(eksport(atut), { tresc: dir });
  assert.deepEqual(r.bledy, []);
  const tresc = fs.readFileSync(path.join(dir, "atuty/rebacz.md"), "utf8");
  assert.match(tresc, /- stan: powalenie\n\s+typ: fizyczne\n\s+prog: 5/);
  assert.doesNotMatch(tresc, /coIlePrzebic: 0|prog: 0|wartosc: 1/);
  const d = czytaj(dir, "atuty/rebacz.md").system.efekty;
  assert.deepEqual(d.map(e => [e.cel, e.wartosc, e.prog ?? 0, e.typ, e.rodzajBroni ?? "", e.coIlePrzebic ?? 0, e.atak, e.zawsze]), [
    ["powalenie", 1, 5, "fizyczne", "", 0, "", true],
    ["unieruchomienie", 1, 0, "", "", 2, "", false],
    ["krwawienie", 2, 0, "", "sieczna", 0, "okazyjny", true]
  ]);

  const plik = e => dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X", efekty: [e] }, opis: "" });
  assert.throws(() => plik({ stan: "smok" }), /nieznany cel/);
  assert.throws(() => plik({ stan: "powalenie", wartosc: 2 }), /najwyżej 1 poziom/);
  assert.throws(() => plik({ stan: "krwawienie", prog: -1 }), /„prog” musi być liczbą całkowitą od 0/);
  assert.throws(() => plik({ stan: "krwawienie", rodzajBroni: "miecz" }), /rodzajBroni/);
  assert.throws(() => plik({ pula: "atak", prog: 3 }), /„prog” działa tylko przy „stan”/);
  assert.throws(() => plik({ statystyka: "pancerz", atak: "wrecz" }), /„atak” działa tylko przy „bron”, „stan”, „pula”, „celowanie” i „reakcja”/);
  assert.throws(() => plik({ pula: "atak", typ: "fizyczne" }), /„typ” działa tylko przy „obrazenia” i „stan”/);
});

test("Celowanie z atutów wraca z Foundry bez zmian; złe pola dają błąd po polsku", t => {
  const dir = katalog(t);
  const efekty = [efekt({ rodzaj: "limit", cel: "celowanie", wartosc: -1 }), efekt({ rodzaj: "celowanie", cel: "oznaczenie" }),
    efekt({ rodzaj: "celowanie", cel: "obrazenia", zawsze: false }), efekt({ rodzaj: "celowanie", cel: "precyzja" })];
  const atut = { name: "Orle Celowanie", type: "cecha", system: { opis: "", rodzaj: "bojowa", koszt: 20, efekty, czasowy: czasowy() } };
  const r = importuj(eksport(atut), { tresc: dir });
  assert.deepEqual(r.bledy, []);
  const tresc = fs.readFileSync(path.join(dir, "atuty/orle-celowanie.md"), "utf8");
  assert.match(tresc, /- celowanie: precyzja\n---/);
  assert.deepEqual(czytaj(dir, "atuty/orle-celowanie.md").system.efekty.map(e => [e.rodzaj, e.cel, e.wartosc, e.zawsze]),
    [["limit", "celowanie", -1, true], ["celowanie", "oznaczenie", 1, true], ["celowanie", "obrazenia", 1, false], ["celowanie", "precyzja", 1, true]]);

  const plik = (e, naglowek = {}) => dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X", efekty: [e], ...naglowek }, opis: "" });
  assert.throws(() => plik({ celowanie: "precyzja", wartosc: 2 }), /nie ma liczby/);
  assert.throws(() => plik({ celowanie: "trafienie" }), /nieznany cel/);
  assert.throws(() => plik({ pula: "atak" }, { czasowy: { tury: 1, efekty: [{ celowanie: "oznaczenie" }] } }), /nie działa w efekcie nakładanym/);
});

test("koszt rozwoju wraca z Foundry bez zmian; złe pola dają błąd po polsku", t => {
  const dir = katalog(t);
  const efekty = [efekt({ rodzaj: "kosztRozwoju", cel: "krzepa", wartosc: 5 }), efekt({ rodzaj: "kosztRozwoju", cel: "intuicja", wartosc: 0, mnoznik: 5 }),
    efekt({ rodzaj: "kosztRozwoju", cel: "nowaUmiejetnosc", wartosc: 5 })];
  const atut = { name: "Drogi Rozwój", type: "cecha", system: { opis: "", rodzaj: "negatywna", koszt: 20, efekty, czasowy: czasowy() } };
  const r = importuj(eksport(atut), { tresc: dir });
  assert.deepEqual(r.bledy, []);
  const tresc = fs.readFileSync(path.join(dir, "atuty/drogi-rozwoj.md"), "utf8");
  assert.match(tresc, /- kosztRozwoju: intuicja\n\s+mnoznik: 5\n/);
  assert.deepEqual(czytaj(dir, "atuty/drogi-rozwoj.md").system.efekty.map(e => [e.cel, e.wartosc, e.mnoznik ?? 0]),
    [["krzepa", 5, 0], ["intuicja", 0, 5], ["nowaUmiejetnosc", 5, 0]]);

  const plik = e => dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X", efekty: [e] }, opis: "" });
  assert.throws(() => plik({ kosztRozwoju: "atletyka" }), /nieznany cel/);
  assert.throws(() => plik({ kosztRozwoju: "nowaUmiejetnosc", mnoznik: 5 }), /„mnoznik” działa tylko przy „kosztRozwoju” z atrybutem/);
  assert.throws(() => plik({ pula: "atak", mnoznik: 2 }), /„mnoznik” działa tylko/);
  assert.throws(() => plik({ kosztRozwoju: "krzepa", zawsze: false }), /działa zawsze/);
});

test("Komenda Zwierzęcego Towarzysza wraca z Foundry bez zmian; złe pola dają błąd po polsku", t => {
  const dir = katalog(t);
  const komenda = e => efekt({ rodzaj: "komenda", cel: "atak", wartosc: 1, ...e });
  const efekty = [komenda({ nazwa: "Psi Atak", koszt: "reakcja" }), komenda({ cel: "obrona", opis: "Obrona + Intuicja." }), komenda({ cel: "opis", koszt: "akcja" })];
  const atut = { name: "Psia Sfora", type: "cecha", system: { opis: "", rodzaj: "pozytywna", koszt: 10, efekty, czasowy: czasowy() } };
  assert.deepEqual(importuj(eksport(atut), { tresc: dir }).bledy, []);
  const tresc = fs.readFileSync(path.join(dir, "atuty/psia-sfora.md"), "utf8");
  assert.match(tresc, /- komenda: atak\n\s+nazwa: Psi Atak\n\s+koszt: reakcja/);
  assert.doesNotMatch(tresc, /wartosc/);
  assert.deepEqual(czytaj(dir, "atuty/psia-sfora.md").system.efekty.map(e => [e.cel, e.nazwa, e.koszt ?? "", e.opis]),
    [["atak", "Psi Atak", "reakcja", ""], ["obrona", "", "", "Obrona + Intuicja."], ["opis", "", "akcja", ""]]);
  const plik = (naglowek, typ = "cecha") => dokument(`x/${typ}.md`, { naglowek: { typ, nazwa: "X", ...naglowek }, opis: "" });
  assert.throws(() => plik({ efekty: [{ komenda: "skok" }] }), /nieznany cel/);
  assert.throws(() => plik({ efekty: [{ komenda: "atak", wartosc: 2 }] }), /„komenda” nie ma liczby/);
  assert.throws(() => plik({ efekty: [{ komenda: "atak", koszt: "ruch" }] }), /koszt/);
  assert.throws(() => plik({ efekty: [{ pula: "atak", koszt: "akcja" }] }), /„koszt” działa tylko przy „komenda” i „ulga”/);
  assert.throws(() => plik({ efekty: [{ komenda: "atak", zawsze: false }] }), /działa zawsze/);
  assert.throws(() => plik({ efekty: [{ komenda: "atak" }] }, "plemie"), /nie działa w plemieniu/);
  assert.throws(() => plik({ czasowy: { tury: 1, efekty: [{ komenda: "atak" }] } }), /nie działa w efekcie nakładanym/);
});

test("inny koszt działania (ulga) i darmowy Okrzyk wracają z Foundry bez zmian; złe pola dają błąd po polsku", t => {
  const dir = katalog(t);
  const ulga = e => efekt({ rodzaj: "ulga", cel: "okrzyk", wartosc: 1, koszt: "darmowa", okres: "", coIle: 1, ...e });
  const efekty = [ulga({ okres: "tura", coIle: 3 }), ulga({ cel: "zdolnosc", nazwa: "Pieśń", zawsze: false, opis: "Po Przygotowaniu.", gdy: "flanka" }),
    ulga({ cel: "komenda", koszt: "bezReakcji", okres: "runda" }),
    efekt({ rodzaj: "darmowe", cel: "okrzykReakcja", wartosc: 1, umiejetnosc: "perswazja" }),
    ulga({ cel: "akcja", nazwa: "Ruch", koszt: "bezAkcji", okres: "walka" }),
    ulga({ cel: "akcja", nazwa: "Ruch", koszt: "bezAkcji", zawsze: false, gdy: "poNokaucie" })];
  const atut = { name: "Melodia", type: "cecha", system: { opis: "", rodzaj: "bojowa", koszt: 10, efekty, czasowy: czasowy() } };
  assert.deepEqual(importuj(eksport(atut), { tresc: dir }).bledy, []);
  const tresc = fs.readFileSync(path.join(dir, "atuty/melodia.md"), "utf8");
  assert.match(tresc, /- ulga: okrzyk\n\s+koszt: darmowa\n\s+okres: tura\n\s+coIle: 3/);
  assert.doesNotMatch(tresc, /wartosc|gdy: flanka/);
  assert.deepEqual(czytaj(dir, "atuty/melodia.md").system.efekty.map(e => [e.rodzaj, e.cel, e.nazwa, e.koszt ?? "", e.okres ?? "", e.coIle ?? 1, e.zawsze, e.umiejetnosc ?? ""]),
    [["ulga", "okrzyk", "", "darmowa", "tura", 3, true, ""], ["ulga", "zdolnosc", "Pieśń", "darmowa", "", 1, false, ""],
      ["ulga", "komenda", "", "bezReakcji", "runda", 1, true, ""], ["darmowe", "okrzykReakcja", "", "", "", 1, true, "perswazja"],
      ["ulga", "akcja", "Ruch", "bezAkcji", "walka", 1, true, ""], ["ulga", "akcja", "Ruch", "bezAkcji", "", 1, false, ""]]);
  assert.equal(czytaj(dir, "atuty/melodia.md").system.efekty[5].gdy, "poNokaucie");
  const plik = e => dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X", efekty: [e] }, opis: "" });
  assert.throws(() => plik({ ulga: "okrzyk" }), /podaj „koszt”/);
  assert.throws(() => plik({ ulga: "okrzyk", koszt: "akcja" }), /koszt/);
  assert.throws(() => plik({ ulga: "zdolnosc", koszt: "darmowa" }), /podaj „nazwa”/);
  assert.throws(() => plik({ ulga: "unik", koszt: "darmowa", nazwa: "X" }), /„nazwa” działa tylko/);
  assert.throws(() => plik({ ulga: "okrzyk", koszt: "darmowa", wartosc: 1 }), /„ulga” nie ma liczby/);
  assert.throws(() => plik({ ulga: "okrzyk", koszt: "darmowa", coIle: 3 }), /„coIle” przy „ulga” działa tylko z „okres”/);
  assert.throws(() => plik({ ulga: "okrzyk", koszt: "darmowa", okres: "dzien" }), /okres/);
  assert.throws(() => plik({ ulga: "akcja", koszt: "bezAkcji" }), /przy „ulga: akcja” podaj „nazwa”/);
  assert.throws(() => plik({ ulga: "okrzyk", koszt: "darmowa", zawsze: false, gdy: "szal" }), /przy „ulga” działa tylko warunek pamięci walki/);
  assert.equal(plik({ ulga: "okrzyk", koszt: "darmowa", zawsze: false, gdy: "poPrzygotowaniu" }).system.efekty[0].gdy, "poPrzygotowaniu");
  assert.throws(() => plik({ pula: "atak", okres: "tura" }), /„okres” działa tylko przy „ulga”/);
  assert.throws(() => plik({ darmowe: "atak", umiejetnosc: "blef" }), /„umiejetnosc” przy „darmowe”/);
});

test("efekt dla Zwierzęcego Towarzysza wraca z Foundry bez zmian; złe użycie daje błąd po polsku", t => {
  const dir = katalog(t);
  const efekty = [efekt({ rodzaj: "bron", cel: "penetracja", wartosc: 2, zawsze: false, towarzysz: "rzut" }),
    efekt({ rodzaj: "statystyka", cel: "pancerz", wartosc: 2, towarzysz: "bronSie" })];
  const atut = { name: "Kocie Pazury", type: "cecha", system: { opis: "", rodzaj: "bojowa", koszt: 10, efekty, czasowy: czasowy() } };
  assert.deepEqual(importuj(eksport(atut), { tresc: dir }).bledy, []);
  assert.match(fs.readFileSync(path.join(dir, "atuty/kocie-pazury.md"), "utf8"), /towarzysz: bronSie/);
  assert.deepEqual(czytaj(dir, "atuty/kocie-pazury.md").system.efekty.map(e => [e.rodzaj, e.towarzysz]), [["bron", "rzut"], ["statystyka", "bronSie"]]);
  const plik = (naglowek, typ = "cecha") => dokument(`x/${typ}.md`, { naglowek: { typ, nazwa: "X", ...naglowek }, opis: "" });
  assert.throws(() => plik({ efekty: [{ pula: "atak", towarzysz: "zawsze" }] }), /towarzysz/);
  assert.throws(() => plik({ efekty: [{ statystyka: "pancerz", towarzysz: "rzut" }] }), /„towarzysz: rzut” działa tylko przy „pula”, „bron”, „stan”/);
  assert.throws(() => plik({ efekty: [{ pula: "atak", towarzysz: "rzut" }] }, "plemie"), /tylko w atucie, przedmiocie, archetypie i typie/);
  assert.throws(() => plik({ czasowy: { tury: 1, efekty: [{ pula: "atak", towarzysz: "rzut" }] } }), /nie w plemieniu ani w efekcie czasowym/);
});

test("Hart przeciwnika wraca z Foundry bez zmian; w efekcie nakładanym to błąd", t => {
  const dir = katalog(t);
  const efekty = [efekt({ rodzaj: "hartPrzeciwnika", cel: "blef" }), efekt({ rodzaj: "hartPrzeciwnika", cel: "test", zawsze: false })];
  const atut = { name: "Kłamca", type: "cecha", system: { opis: "", rodzaj: "pozytywna", koszt: 10, efekty, czasowy: czasowy() } };
  assert.deepEqual(importuj(eksport(atut), { tresc: dir }).bledy, []);
  assert.deepEqual(czytaj(dir, "atuty/klamca.md").system.efekty.map(e => [e.rodzaj, e.cel, e.wartosc, e.zawsze]),
    [["hartPrzeciwnika", "blef", 1, true], ["hartPrzeciwnika", "test", 1, false]]);
  const plik = naglowek => dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X", ...naglowek }, opis: "" });
  assert.throws(() => plik({ efekty: [{ hartPrzeciwnika: "smok" }] }), /nieznany cel/);
  assert.throws(() => plik({ czasowy: { tury: 1, efekty: [{ hartPrzeciwnika: "blef" }] } }), /nie działa w efekcie nakładanym/);
});

test("inna umiejętność zamiast zwykłej wraca z Foundry bez zmian; błędy w pliku", t => {
  const dir = katalog(t);
  const efekty = [efekt({ rodzaj: "zamianaUmiejetnosci", cel: "bronLekka", umiejetnosc: "bronCiezka", nazwaBroni: "Szabla", rodzajBroni: "" }),
    efekt({ rodzaj: "zamianaUmiejetnosci", cel: "atak", umiejetnosc: "alchemia", rodzajBroni: "palna", nazwaBroni: "" }),
    efekt({ rodzaj: "zamianaUmiejetnosci", cel: "blef", umiejetnosc: "wystepy", zawsze: false, rodzajBroni: "", nazwaBroni: "" }),
    efekt({ rodzaj: "zamianaUmiejetnosci", cel: "perswazja", umiejetnosc: "wystepy", rodzajBroni: "", nazwaBroni: "", wOkrzyku: true })];
  const atut = { name: "Fechmistrz", type: "cecha", system: { opis: "", rodzaj: "bojowa", koszt: 30, efekty, czasowy: czasowy() } };
  assert.deepEqual(importuj(eksport(atut), { tresc: dir }).bledy, []);
  assert.deepEqual(czytaj(dir, "atuty/fechmistrz.md").system.efekty.map(e => [e.cel, e.umiejetnosc, e.rodzajBroni ?? "", e.nazwaBroni ?? "", e.zawsze]),
    [["bronLekka", "bronCiezka", "", "Szabla", true], ["atak", "alchemia", "palna", "", true], ["blef", "wystepy", "", "", false], ["perswazja", "wystepy", "", "", true]]);
  assert.deepEqual(czytaj(dir, "atuty/fechmistrz.md").system.efekty.map(e => !!e.wOkrzyku), [false, false, false, true]);
  const plik = e => dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X", efekty: [e] }, opis: "" });
  assert.throws(() => plik({ zamianaUmiejetnosci: "blef" }), /podaj „umiejetnosc”/);
  assert.throws(() => plik({ zamianaUmiejetnosci: "blef", umiejetnosc: "blef" }), /musi być inna/);
  assert.throws(() => plik({ zamianaUmiejetnosci: "blef", umiejetnosc: "smok" }), /umiejetnosc/);
  assert.throws(() => plik({ zamianaUmiejetnosci: "atak", umiejetnosc: "alchemia" }), /podaj „rodzajBroni” albo „nazwaBroni”/);
  assert.throws(() => plik({ zamianaUmiejetnosci: "blef", umiejetnosc: "wystepy", wartosc: 2 }), /nie ma liczby/);
  assert.throws(() => plik({ pula: "atak", umiejetnosc: "blef" }), /„umiejetnosc” działa tylko przy „zamianaUmiejetnosci”/);
  assert.throws(() => plik({ pula: "atak", wOkrzyku: true }), /„wOkrzyku” działa tylko przy „zamianaUmiejetnosci”/);
  assert.throws(() => plik({ zamianaUmiejetnosci: "bronLekka", umiejetnosc: "wystepy", rodzajBroni: "palna", wOkrzyku: true }), /nie łączy się z bronią/);
  assert.throws(() => plik({ statystyka: "pancerz", rodzajBroni: "palna" }), /„rodzajBroni” działa tylko przy „stan”, „pula”/);
});

test("inny atrybut albo osobny test w Obronie wraca z Foundry bez zmian; błędy w pliku", t => {
  const dir = katalog(t);
  const efekty = [efekt({ rodzaj: "zamiana", cel: "unik", atrybut: "intelekt" }),
    efekt({ rodzaj: "zamiana", cel: "parowanie", atrybut: "sila", zawsze: false }),
    efekt({ rodzaj: "zamiana", cel: "unik", atrybut: "", umiejetnosc: "akrobatyka", zawsze: false })];
  const atut = { name: "Obrońca", type: "cecha", system: { opis: "", rodzaj: "bojowa", koszt: 30, efekty, czasowy: czasowy() } };
  assert.deepEqual(importuj(eksport(atut), { tresc: dir }).bledy, []);
  assert.deepEqual(czytaj(dir, "atuty/obronca.md").system.efekty.map(e => [e.cel, e.atrybut ?? "", e.umiejetnosc ?? "", e.zawsze]),
    [["unik", "intelekt", "", true], ["parowanie", "sila", "", false], ["unik", "", "akrobatyka", false]]);
  const plik = e => dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X", efekty: [e] }, opis: "" });
  assert.throws(() => plik({ zamiana: "unik" }), /„atrybut” .* albo „umiejetnosc”/);
  assert.throws(() => plik({ zamiana: "unik", atrybut: "sila", umiejetnosc: "akrobatyka" }), /jedno z nich/);
  assert.throws(() => plik({ zamiana: "blef", umiejetnosc: "wystepy" }), /„umiejetnosc” działa tylko/);
});

test("premia równa atrybutowi i Potężny Atak wracają z Foundry bez zmian; błędy w pliku", t => {
  const dir = katalog(t);
  const efekty = [efekt({ rodzaj: "pula", cel: "atak", naPoziom: "intuicja", atak: "celowanie", prog: 3, rodzajBroni: "" }),
    efekt({ rodzaj: "pula", cel: "bronLekka", naPoziom: "sila", rodzajBroni: "uniwersalna", prog: 0 }),
    efekt({ rodzaj: "bron", cel: "penetracja", naPoziom: "intelekt", zawsze: false }),
    efekt({ rodzaj: "zamiana", cel: "szermiercza", atrybut: "intuicja" }),
    efekt({ rodzaj: "poteznyAtak", cel: "pelnaSila", rodzajBroni: "dwureczna" }),
    efekt({ rodzaj: "poteznyAtak", cel: "naTure", rodzajBroni: "" })];
  const atut = { name: "Mistrz", type: "cecha", system: { opis: "", rodzaj: "bojowa", koszt: 30, efekty, czasowy: czasowy() } };
  assert.deepEqual(importuj(eksport(atut), { tresc: dir }).bledy, []);
  assert.deepEqual(czytaj(dir, "atuty/mistrz.md").system.efekty.map(e => [e.rodzaj, e.cel, e.naPoziom ?? "", e.atak ?? "", e.prog ?? 0, e.rodzajBroni ?? "", e.atrybut ?? ""]),
    [["pula", "atak", "intuicja", "celowanie", 3, "", ""], ["pula", "bronLekka", "sila", "", 0, "uniwersalna", ""],
      ["bron", "penetracja", "intelekt", "", 0, "", ""], ["zamiana", "szermiercza", "", "", 0, "", "intuicja"],
      ["poteznyAtak", "pelnaSila", "", "", 0, "dwureczna", ""], ["poteznyAtak", "naTure", "", "", 0, "", ""]]);
  const plik = e => dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X", efekty: [e] }, opis: "" });
  assert.throws(() => plik({ statystyka: "pancerz", naPoziom: "bronCiezka" }), /naPoziom/);
  assert.throws(() => plik({ bron: "krwawienie", naPoziom: "sila" }), /„naPoziom” działa tylko/);
  assert.throws(() => plik({ pula: "atak", prog: 3 }), /„prog” działa tylko/);
  assert.throws(() => plik({ poteznyAtak: "naTure", rodzajBroni: "dwureczna" }), /„rodzajBroni” działa tylko/);
  assert.throws(() => plik({ poteznyAtak: "naTure", wartosc: 1 }), /nie ma liczby/);
  assert.throws(() => plik({ zamiana: "szermiercza" }), /podaj „atrybut”/);
  assert.throws(() => dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X", czasowy: { tury: 1, efekty: [{ poteznyAtak: "naTure" }] } }, opis: "" }),
    /nie działa w efekcie nakładanym/);
});

test("stała premia włączana sytuacją wraca z Foundry bez zmian; stan przełącznika nie trafia do pliku", t => {
  const dir = katalog(t);
  const efekty = [efekt({ rodzaj: "statystyka", cel: "zaslona", wartosc: 2, zawsze: false }), efekt({ rodzaj: "ochrona", cel: "fizyczne", zawsze: false }),
    efekt({ rodzaj: "statystyka", cel: "pancerz" })];
  const atut = { name: "Rak", type: "cecha",
    system: { opis: "", rodzaj: "plemienna", koszt: 30, warunek: "pod działaniem maści", sytuacja: true, efekty, czasowy: czasowy() } };
  assert.deepEqual(importuj(eksport(atut), { tresc: dir }).bledy, []);
  const tresc = fs.readFileSync(path.join(dir, "atuty/rak.md"), "utf8");
  assert.match(tresc, /warunek: pod działaniem maści/);
  assert.doesNotMatch(tresc, /sytuacja/);
  const d = czytaj(dir, "atuty/rak.md").system;
  assert.equal(d.warunek, "pod działaniem maści");
  assert.deepEqual(d.efekty.map(e => [e.rodzaj, e.cel, e.wartosc, e.zawsze]),
    [["statystyka", "zaslona", 2, false], ["ochrona", "fizyczne", 1, false], ["statystyka", "pancerz", 1, true]]);
});

test("próg Zacięcia, łatwiejszy test, obrażenia ze stanów i kości na sesję wracają z Foundry bez zmian; błędy w pliku", t => {
  const dir = katalog(t);
  const efekty = [efekt({ rodzaj: "bron", cel: "zaciecie", zawsze: false }), efekt({ rodzaj: "trudnosc", cel: "medycyna", zawsze: false }),
    efekt({ rodzaj: "trudnosc", cel: "okrzyk", wartosc: 2 }), efekt({ rodzaj: "ochrona", cel: "krwawienie", wartosc: -1 }),
    efekt({ rodzaj: "statystyka", cel: "heroizmSesji" })];
  const atut = { name: "Rzemieślnik", type: "cecha", system: { opis: "", rodzaj: "pozytywna", koszt: 20, efekty, czasowy: czasowy() } };
  assert.deepEqual(importuj(eksport(atut), { tresc: dir }).bledy, []);
  assert.deepEqual(czytaj(dir, "atuty/rzemieslnik.md").system.efekty.map(e => [e.rodzaj, e.cel, e.wartosc, e.zawsze]),
    [["bron", "zaciecie", 1, false], ["trudnosc", "medycyna", 1, false], ["trudnosc", "okrzyk", 2, true],
      ["ochrona", "krwawienie", -1, true], ["statystyka", "heroizmSesji", 1, true]]);
  const plik = e => dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X", efekty: [e] }, opis: "" });
  assert.throws(() => plik({ trudnosc: "atak" }), /nieznany cel/);
  assert.throws(() => plik({ bron: "zaciecie", naPoziom: "intelekt" }), /naPoziom/);
  assert.throws(() => dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X", czasowy: { tury: 1, efekty: [{ trudnosc: "test" }] } }, opis: "" }),
    /nie działa w efekcie nakładanym/);
});

test("skrypt atutu wraca z Foundry bez zmian; nieznany skrypt to błąd", t => {
  const dir = katalog(t);
  const atut = { name: "Wybicie", type: "cecha", system: { opis: "", rodzaj: "bojowa", koszt: 30, skrypt: "poUdanymParowaniu", efekty: [],
    czasowy: czasowy({ koniec: "nastepnaTuraUzywajacego", efekty: [efekt({ rodzaj: "pula", cel: "obrona", wartosc: -2 })] }) } };
  assert.deepEqual(importuj(eksport(atut), { tresc: dir }).bledy, []);
  assert.match(fs.readFileSync(path.join(dir, "atuty/wybicie.md"), "utf8"), /skrypt: poUdanymParowaniu/);
  const d = czytaj(dir, "atuty/wybicie.md").system;
  assert.equal(d.skrypt, "poUdanymParowaniu");
  assert.deepEqual(d.czasowy.efekty.map(e => [e.rodzaj, e.cel, e.wartosc]), [["pula", "obrona", -2]]);
  assert.throws(() => dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X", skrypt: "nieMa" }, opis: "" }), /skrypt/);
});

test("pamięć walki: pierwszy stan i pierwsze trafienie wracają z Foundry; w efekcie nakładanym to błąd", t => {
  const dir = katalog(t);
  const atut = { name: "Garbarz", type: "cecha", system: { opis: "", rodzaj: "bojowa", koszt: 30, skrypt: "rozpruwanie", warunek: "przygotowana zbroja",
    efekty: [efekt({ rodzaj: "pierwszeTrafienie", cel: "pancerz", wartosc: 1, zawsze: false }), efekt({ rodzaj: "pierwszyStan", cel: "krwawienie", wartosc: 1 })] } };
  assert.deepEqual(importuj(eksport(atut), { tresc: dir }).bledy, []);
  const d = czytaj(dir, "atuty/garbarz.md").system;
  assert.equal(d.skrypt, "rozpruwanie");
  assert.deepEqual(d.efekty.map(e => [e.rodzaj, e.cel, e.wartosc, e.zawsze]), [["pierwszeTrafienie", "pancerz", 1, false], ["pierwszyStan", "krwawienie", 1, true]]);
  assert.throws(() => dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X", czasowy: { tury: 1, efekty: [{ pierwszyStan: "krwawienie" }] } }, opis: "" }),
    /nie działa w efekcie nakładanym/);
  assert.throws(() => dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X", efekty: [{ pierwszyStan: "zatrucie" }] }, opis: "" }), /zatrucie/);
});

test("import: „zawsze: false” tylko tam, gdzie działa; „za każde” bez „× poziom”; poziom stanu do maksimum", t => {
  const dir = katalog(t);
  const atut = { name: "Atut Próbny", type: "cecha", system: { opis: "", rodzaj: "bojowa", koszt: 10, efekty: [
    efekt({ rodzaj: "statystyka", cel: "pancerz", zawsze: false }),
    efekt({ rodzaj: "zamiana", cel: "szermiercza", atrybut: "intuicja", zawsze: false }),
    efekt({ rodzaj: "pula", cel: "atak", naPoziom: "sila", zaKazde: "metry Szarży" }),
    efekt({ rodzaj: "stan", cel: "krwawienie", wartosc: 5 })] } };
  const przedmiot = { name: "Maść Próbna", type: "przedmiot", system: { opis: "", efekty: [efekt({ rodzaj: "statystyka", cel: "pancerz", zawsze: false })] } };
  assert.deepEqual(importuj(eksport(atut, przedmiot), { tresc: dir }).bledy, []);
  const a = czytaj(dir, "atuty/atut-probny.md").system.efekty;
  assert.deepEqual(a.map(e => [e.rodzaj, e.zawsze]), [["statystyka", false], ["zamiana", true], ["pula", true], ["stan", true]]);
  assert.equal(a[2].naPoziom, "");
  assert.equal(a[3].wartosc, 3);
  const plik = fs.readdirSync(path.join(dir, "przedmioty"), { recursive: true }).find(f => String(f).endsWith(".md"));
  assert.equal(czytaj(dir, path.join("przedmioty", String(plik))).system.efekty[0].zawsze, true);
  assert.throws(() => dokument("przedmioty/x.md", { naglowek: { typ: "przedmiot", nazwa: "X", efekty: [{ statystyka: "pancerz", zawsze: false }] }, opis: "" }),
    /tylko w atucie/);
});

test("„atak” przy kościach do obrony to błąd", () => {
  assert.throws(() => dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X", efekty: [{ pula: "obrona", atak: "dystans" }] }, opis: "" }),
    /kościach do obrony/);
  // Test, okrzyk i test Magii nie są atakiem: „atak” i „rodzajBroni” wyłączyłyby efekt, więc to błąd.
  for (const cel of ["test", "okrzyk", "magia"]) {
    assert.throws(() => dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X", efekty: [{ pula: cel, atak: "wrecz" }] }, opis: "" }),
      /nie jest atakiem/, cel);
    assert.throws(() => dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X", efekty: [{ pula: cel, rodzajBroni: "sieczna" }] }, opis: "" }),
      /nie jest atakiem ani obroną/, cel);
  }
  // Wpis z Foundry z takimi polami zapisuje się bez nich.
  const w = przedmiotNaPlik({ name: "Y", type: "cecha", system: { opis: "", rodzaj: "magiczna", koszt: 10,
    efekty: [efekt({ cel: "magia", atak: "celowanie", prog: 2, rodzajBroni: "sieczna" })] } });
  assert.doesNotMatch(w.tresc, /atak:|prog:|rodzajBroni:/);
});

test("Pancerz zamiast zbroi z „× poziom” w efekcie nakładanym wraca z Foundry bez zmian", t => {
  const dir = katalog(t);
  const atut = { name: "Postawa Róży", type: "cecha", system: { opis: "", rodzaj: "bojowa", koszt: 40, skrypt: "dwaSztychy", efekty: [],
    czasowy: czasowy({ koniec: "nastepnaTuraUzywajacego", efekty: [efekt({ rodzaj: "zamiastZbroi", cel: "pancerz", naPoziom: "krzepa" })] }) } };
  assert.deepEqual(importuj(eksport(atut), { tresc: dir }).bledy, []);
  const d = czytaj(dir, "atuty/postawa-rozy.md").system;
  assert.equal(d.skrypt, "dwaSztychy");
  assert.deepEqual(d.czasowy.efekty.map(e => [e.rodzaj, e.cel, e.naPoziom]), [["zamiastZbroi", "pancerz", "krzepa"]]);
});

test("„rodzajBroni” przy „bron” wraca z Foundry bez zmian, a przy „limit” to błąd", t => {
  const dir = katalog(t);
  const atut = { name: "Kryg", type: "cecha", system: { opis: "", rodzaj: "pozytywna", koszt: 20, skrypt: "",
    efekty: [efekt({ rodzaj: "bron", cel: "obrazenia", wartosc: 1, rodzajBroni: "palna", zawsze: false })] } };
  assert.deepEqual(importuj(eksport(atut), { tresc: dir }).bledy, []);
  const [e] = czytaj(dir, "atuty/kryg.md").system.efekty;
  assert.deepEqual([e.rodzaj, e.cel, e.rodzajBroni, e.zawsze], ["bron", "obrazenia", "palna", false]);
  assert.throws(() => dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X", efekty: [{ limit: "akcje", rodzajBroni: "palna" }] }, opis: "" }),
    /rodzajBroni/);
});

test("pole „gdy”: wraca z Foundry, wymaga „zawsze: false”, a warunek celu działa tylko przy efektach okna ataku", t => {
  const dir = katalog(t);
  const atut = { name: "Nieruchomy Cel", type: "cecha", system: { opis: "", rodzaj: "bojowa", koszt: 20, skrypt: "",
    efekty: [efekt({ rodzaj: "bron", cel: "obrazenia", wartosc: 1, zawsze: false, gdy: "celUnieruchomiony" }),
      efekt({ rodzaj: "statystyka", cel: "pancerz", wartosc: 1, zawsze: true, gdy: "szal" })] } };
  assert.deepEqual(importuj(eksport(atut), { tresc: dir }).bledy, []);
  const [a, b] = czytaj(dir, "atuty/nieruchomy-cel.md").system.efekty;
  assert.equal(a.gdy, "celUnieruchomiony");
  assert.ok(!b.gdy);
  const dok = efekty => () => dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X", efekty }, opis: "" });
  assert.throws(dok([{ pula: "obrona", zawsze: false, gdy: "celPowalony" }]), /okna ataku/);
  assert.throws(dok([{ pula: "obrona", gdy: "szal" }]), /zawsze: false/);
  assert.throws(dok([{ pula: "obrona", zawsze: false, gdy: "nocą" }]), /nieznany warunek/);
  assert.doesNotThrow(dok([{ pula: "obrona", zawsze: false, gdy: "szal" }]));
});

test("bestia: cecha z efektami, warunkiem, skryptem, czasowym i kosztem akcji wraca bez zmian", t => {
  const dir = katalog(t);
  const c = czasowy({ efekty: [efekt({ rodzaj: "statystyka", cel: "ruch", wartosc: -1 })], stany: [{ stan: "szal", poziom: 1, tury: 3 }] });
  const cecha = (name, system) => ({ name, type: "cecha", img: "icons/svg/combat.svg", system: { opis: "<p>Opis.</p>", rodzaj: "bojowa", ...system } });
  const b = {
    name: "Bestia Próbna", type: "bestia", img: "icons/svg/mystery-man.svg",
    system: { atrybuty: { sila: { wartosc: 3 }, zrecznosc: { wartosc: 2 } }, bestia: { typ: "Psowate", trudnosc: 2 } },
    items: [
      cecha("Łuski", { efekty: [efekt({ rodzaj: "statystyka", cel: "obrona", wartosc: 2 })], warunek: "na bagnach", sytuacja: false }),
      cecha("Szał", { skrypt: "zamaszystyAtak", czasowy: c }),
      cecha("Ugryzienie", { rodzaj: "akcja", kosztAkcji: "akcja Ataku" }),
      cecha("Ryk", { kosztAkcji: "reakcja" })
    ]
  };
  const r = importuj(eksport(b), { tresc: dir });
  assert.deepEqual(r.bledy, []);
  assert.match(r.ostrzezenia.join("\n"), /„Ryk”.*koszt akcji/);
  const d = czytaj(dir, r.zapisane[0]);
  const item = nazwa => d.items.find(i => i.name === nazwa).system;
  assert.deepEqual(item("Łuski").efekty, [efekt({ rodzaj: "statystyka", cel: "obrona", wartosc: 2 })]);
  assert.equal(item("Łuski").warunek, "na bagnach");
  assert.equal(item("Szał").skrypt, "zamaszystyAtak");
  assert.deepEqual(item("Szał").czasowy, c);
  assert.equal(item("Ugryzienie").kosztAkcji, "akcja Ataku");
  assert.ok(!item("Ryk").kosztAkcji);

  const plik = cecha => dokument("bestiariusz/x.md", { naglowek: { typ: "bestia", nazwa: "X", cechy: [{ nazwa: "C", rodzaj: "bojowa", ...cecha }] }, opis: "" });
  assert.throws(() => plik({ koszt: 5 }), /koszt/);
  assert.throws(() => plik({ kosztAkcji: "reakcja" }), /kosztAkcji/);
  assert.throws(() => plik({ rodzaj: "akcja", kosztAkcji: "dwie akcje" }), /kosztAkcji/);
  assert.equal(plik({ rodzaj: "akcja", kosztAkcji: "Akcja Ruchu" }).items[0].system.kosztAkcji, "Akcja Ruchu");
});

test("bestia: „sprawdz” liczy z efektami cech", () => {
  const plik = (cechy, sprawdz) => dokument("bestiariusz/x.md", { naglowek: {
    typ: "bestia", nazwa: "X", atrybuty: { zrecznosc: 3, intuicja: 2 }, pancerz: 1, cechy, sprawdz }, opis: "" });
  const luski = [{ nazwa: "Łuski", rodzaj: "bojowa", efekty: [{ statystyka: "obrona", wartosc: 2 }] }];
  assert.doesNotThrow(() => plik([], { obrona: 5, pancerz: 1 }));
  assert.doesNotThrow(() => plik(luski, { obrona: 7 }));
  // Blok z podręcznika bez premii cechy: błąd wskazuje efekty cech.
  assert.throws(() => plik(luski, { obrona: 5 }), /sprawdz\.obrona: w podręczniku 5, a z atrybutów i efektów cech wychodzi 7/);
  assert.throws(() => plik(luski, [5]), /sprawdz/);
});

test("kara za Ciemność i warunki celu bestii wracają z Foundry bez zmian; złe pola dają błąd po polsku", t => {
  const dir = katalog(t);
  const efekty = [efekt({ rodzaj: "ciemnosc", cel: "bezKary" }), efekt({ rodzaj: "ciemnosc", cel: "mniejszaKara", wartosc: 1 }),
    efekt({ rodzaj: "pula", cel: "atak", zawsze: false, gdy: "celKrwawi" }), efekt({ rodzaj: "bron", cel: "obrazenia", zawsze: false, gdy: "celCelowanie" })];
  const atut = { name: "Nocny Łowca", type: "cecha", system: { opis: "", rodzaj: "bojowa", koszt: 0, efekty, czasowy: czasowy() } };
  const r = importuj(eksport(atut), { tresc: dir });
  assert.deepEqual(r.bledy, []);
  const tresc = fs.readFileSync(path.join(dir, "atuty/nocny-lowca.md"), "utf8");
  assert.match(tresc, /- ciemnosc: bezKary\n {2}- ciemnosc: mniejszaKara\n {4}wartosc: 1\n/);
  assert.deepEqual(czytaj(dir, "atuty/nocny-lowca.md").system.efekty.map(e => [e.rodzaj, e.cel, e.gdy ?? ""]),
    [["ciemnosc", "bezKary", ""], ["ciemnosc", "mniejszaKara", ""], ["pula", "atak", "celKrwawi"], ["bron", "obrazenia", "celCelowanie"]]);

  const plik = e => dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X", efekty: [e] }, opis: "" });
  assert.throws(() => plik({ ciemnosc: "bezKary", wartosc: 2 }), /nie ma liczby/);
  assert.throws(() => plik({ ciemnosc: "widzenie" }), /nieznany cel/);
  assert.throws(() => plik({ statystyka: "obrona", zawsze: false, gdy: "celBestia" }), /gdy/);
});

test("premie broni do zaznaczenia w oknie ataku („modyfikatory”): plik → wpis → plik bez zmian; złe pozycje dają błąd", () => {
  const naglowek = { typ: "bron", nazwa: "Próbna", kategoria: "lekka", umiejetnosc: "bronLekka", atrybut: "zrecznosc", obrazenia: 1,
    modyfikatory: [{ nazwa: "Rzut", wartosc: 1 }, { nazwa: "Łaknienie", wartosc: 3 }, { nazwa: "Bez liczby" }] };
  const d = dokument("bron/probna.md", { naglowek, opis: "" });
  assert.deepEqual(d.system.modyfikatory, [{ nazwa: "Rzut", wartosc: 1 }, { nazwa: "Łaknienie", wartosc: 3 }, { nazwa: "Bez liczby", wartosc: 1 }]);
  const p = przedmiotNaPlik(daneEksportu([d]).wpisy[0]);
  assert.deepEqual(p.ostrzezenia, []);
  assert.deepEqual(doPorownania(dokument("bron/probna.md", rozbierz(p.tresc))), doPorownania(d));
  assert.match(p.tresc, /modyfikatory:\n {2}- nazwa: Rzut\n {4}wartosc: 1/);
  const zle = modyfikatory => () => dokument("bron/x.md", { naglowek: { ...naglowek, modyfikatory }, opis: "" });
  assert.throws(zle([{ wartosc: 1 }]), /brak „nazwa”/);
  assert.throws(zle([{ nazwa: "A", kosci: 1 }]), /nieznane pole „kosci”/);
  assert.throws(zle([{ nazwa: "A", wartosc: "dwie" }]), /liczbą/);
  assert.throws(zle({ nazwa: "A" }), /listą/);
  // Pozycja bez nazwy z Foundry nie trafia do pliku, a import o tym ostrzega.
  const bezNazwy = przedmiotNaPlik(daneEksportu([{ ...d, system: { ...d.system, modyfikatory: [{ nazwa: "", wartosc: 2 }] } }]).wpisy[0]);
  assert.doesNotMatch(bezNazwy.tresc, /modyfikatory/);
  assert.match(bezNazwy.ostrzezenia.join(" "), /bez nazwy/);
});

test("Celowanie: nowe cele bez liczby i pole „atak” przy celach okna ataku wracają z Foundry; złe zapisy dają błąd", t => {
  const dir = katalog(t);
  const atut = { name: "Łowy Próbne", type: "cecha", system: { opis: "", rodzaj: "bojowa", koszt: 20, skrypt: "",
    efekty: [efekt({ rodzaj: "celowanie", cel: "wieleOznaczen" }), efekt({ rodzaj: "celowanie", cel: "drugiCel" }),
      efekt({ rodzaj: "celowanie", cel: "jedenZnacznik", zawsze: false, gdy: "celZaskoczony" }),
      efekt({ rodzaj: "celowanie", cel: "penetracja", wartosc: 1, atak: "okazyjny" })] } };
  assert.deepEqual(importuj(eksport(atut), { tresc: dir }).bledy, []);
  const plik = fs.readFileSync(path.join(dir, "atuty/lowy-probne.md"), "utf8");
  assert.doesNotMatch(plik.split("celowanie: penetracja")[0], /wartosc/);
  const e = czytaj(dir, "atuty/lowy-probne.md").system.efekty;
  assert.deepEqual(e.map(x => [x.cel, x.zawsze, x.gdy ?? "", x.atak]),
    [["wieleOznaczen", true, "", ""], ["drugiCel", true, "", ""], ["jedenZnacznik", false, "celZaskoczony", ""], ["penetracja", true, "", "okazyjny"]]);
  const dok = efekty => () => dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X", efekty }, opis: "" });
  assert.throws(dok([{ celowanie: "wieleOznaczen", wartosc: 1 }]), /nie ma liczby/);
  assert.throws(dok([{ celowanie: "drugiCel", zawsze: false }]), /działa zawsze/);
  assert.throws(dok([{ celowanie: "obrona", wartosc: 1, atak: "okazyjny" }]), /celach okna ataku/);
  assert.throws(dok([{ celowanie: "wieleOznaczen", zawsze: false, gdy: "celZaskoczony" }]), /działa zawsze/);
  assert.doesNotThrow(dok([{ celowanie: "jedenZnacznik" }]));
  assert.doesNotThrow(dok([{ darmowe: "oznaczenieReakcja" }, { darmowe: "oznaczenieWszystkich", nazwa: "Widzę was" }]));
});

test("efekt nakładany z wartością używającego i końcem bieżącej tury wraca bez zmian", t => {
  const dir = katalog(t);
  const c = czasowy({ koniec: "turaBiezaca", efekty: [efekt({ cel: "obrona", naPoziom: "parowanie" }),
    efekt({ rodzaj: "statystyka", cel: "obrona", naPoziom: "zaslonaPolowa" })] });
  const r = importuj(eksport(okrzyk("Osłona", { czasowy: c })), { tresc: dir });
  assert.deepEqual(r.bledy, []);
  assert.deepEqual(czytaj(dir, r.zapisane[0]).system.czasowy, c);
});

const slowo = (name, grupa, system = {}) => ({
  name, type: "slowo", img: "icons/svg/sun.svg",
  system: { opis: "<p>Opis.</p>", grupa, rodzajZaklecia: "", wymagania: "", poziom: 1, trudnosc: 0, spor: "", odchylenie: false, pozaFormula: false,
    czasowy: czasowy(), ...system }
});

test("Arkana: słowo trafia do folderu grupy, formuła do folderu formuł", t => {
  const dir = katalog(t);
  const formula = { name: "Formuła Mokoszy", type: "formula", system: { opis: "", wymagania: "Typ – Błękitne Czarodziejki, poziom 3",
    budowa: "Intencja > Alokacja > Projekcja (+) > Zamknięcie", wyzwala: "", przerwanie: false } };
  const r = importuj(eksport(slowo("Na Kogoś", "slowa-alokacji", { poziom: 3, spor: "obrona", odchylenie: true }), formula), { tresc: dir });
  assert.deepEqual(r.bledy, []);
  assert.deepEqual(r.zapisane.sort(), ["arkana/formuly/formula-mokoszy.md", "arkana/slowa-alokacji/na-kogos.md"]);
  const s = czytaj(dir, "arkana/slowa-alokacji/na-kogos.md").system;
  assert.deepEqual([s.grupa, s.poziom, s.spor, s.odchylenie], ["slowa-alokacji", 3, "obrona", true]);
  const tekst = fs.readFileSync(path.join(dir, "arkana/slowa-alokacji/na-kogos.md"), "utf8");
  assert.doesNotMatch(tekst, /grupa:/, "grupę daje folder, więc nie ma jej w nagłówku");
  assert.equal(czytaj(dir, "arkana/formuly/formula-mokoszy.md").system.budowa, "Intencja > Alokacja > Projekcja (+) > Zamknięcie");
});

test("Arkana: ta sama nazwa w dwóch grupach to dwa pliki, a słowo bez grupy to błąd", t => {
  const dir = katalog(t);
  const r = importuj(eksport(slowo("Wygaszenie", "intencje-destrukcji", { poziom: 6 }), slowo("Wygaszenie", "slowa-formuly", { poziom: 2 })), { tresc: dir });
  assert.deepEqual(r.bledy, []);
  assert.deepEqual(r.zapisane.sort(), ["arkana/intencje-destrukcji/wygaszenie.md", "arkana/slowa-formuly/wygaszenie.md"]);
  // Drugi import tych samych słów: bez zmian, każde w swoim pliku.
  const r2 = importuj(eksport(slowo("Wygaszenie", "slowa-formuly", { poziom: 2 })), { tresc: dir });
  assert.deepEqual(r2.bezZmian, ["arkana/slowa-formuly/wygaszenie.md"]);
  const r3 = importuj(eksport(slowo("Nowe", "")), { tresc: dir });
  assert.match(r3.bledy[0], /nie ma grupy/);
});

test("Arkana: plik w złym folderze i zła budowa formuły to błąd budowania", () => {
  const plik = (sciezka, naglowek) => dokument(sciezka, { naglowek, opis: "" });
  assert.throws(() => plik("arkana/uderzenie.md", { typ: "slowo", nazwa: "Uderzenie", poziom: 1 }), /folderze grupy/);
  assert.throws(() => plik("arkana/kule/uderzenie.md", { typ: "slowo", nazwa: "Uderzenie", poziom: 1 }), /folderze grupy/);
  assert.equal(plik("arkana/intencje-destrukcji/uderzenie.md", { typ: "slowo", nazwa: "Uderzenie", poziom: 1 }).system.grupa, "intencje-destrukcji");
  assert.throws(() => plik("arkana/slowa-formuly/x.md", { typ: "formula", nazwa: "X", budowa: "Intencja > Alokacja" }), /content\/arkana\/formuly/);
  assert.throws(() => plik("arkana/formuly/x.md", { typ: "formula", nazwa: "X", budowa: "Intencja > Kula" }), /budowa.*nieznane miejsce „Kula”/);
  assert.throws(() => plik("arkana/formuly/x.md", { typ: "formula", nazwa: "X" }), /brak pola „budowa”/);
  assert.throws(() => plik("arkana/formuly/x.md", { typ: "formula", nazwa: "X", budowa: "Intencja > Alokacja", wyzwala: "zamkniecie" }), /wyzwala/);
});

const modlitwa = (name, rodzajModlitwy, system = {}) => ({
  name, type: "modlitwa", img: "icons/svg/angel.svg",
  system: { opis: "<p>Opis.</p>", rodzajModlitwy, rodzajZaklecia: "", wymagania: "", poziom: 1, trudnosc: 0, czasowy: czasowy(), ...system }
});
const litania = (name, rodzajLitanii, system = {}) => ({
  name, type: "litania", img: "icons/svg/holy-shield.svg",
  system: { opis: "<p>Doksologia.</p>", rodzajLitanii, poziom: 1, wezwania: ["Ukazujący Prawdę", "Pokonujący Przeszkody", "Bieżący Wśród Błękitu"],
    czasowy: czasowy(), ...system }
});

test("Wiara: modlitwa trafia do folderu swojego rodzaju, Litania do folderu Uświęceń albo Klątw", t => {
  const dir = katalog(t);
  const r = importuj(eksport(modlitwa("Podstawowa Inwokacja", "inwokacja", { poziom: 2 }), modlitwa("Płynący Powoli", "przeklenstwo", { rodzajZaklecia: "swiatla" }),
    litania("Litania Niepowstrzymanego Wędrowca", "uswiecenie")), { tresc: dir });
  assert.deepEqual(r.bledy, []);
  assert.deepEqual(r.zapisane.sort(), ["wiara/inwokacje/podstawowa-inwokacja.md", "wiara/litanie-uswiecenia/litania-niepowstrzymanego-wedrowca.md",
    "wiara/przeklenstwa/plynacy-powoli.md"]);
  const m = czytaj(dir, "wiara/przeklenstwa/plynacy-powoli.md").system;
  assert.deepEqual([m.rodzajModlitwy, m.rodzajZaklecia, m.poziom], ["przeklenstwo", "swiatla", 1]);
  const l = czytaj(dir, "wiara/litanie-uswiecenia/litania-niepowstrzymanego-wedrowca.md").system;
  assert.deepEqual([l.rodzajLitanii, l.wezwania], ["uswiecenie", ["Ukazujący Prawdę", "Pokonujący Przeszkody", "Bieżący Wśród Błękitu"]]);
  const tekst = fs.readFileSync(path.join(dir, "wiara/inwokacje/podstawowa-inwokacja.md"), "utf8");
  assert.doesNotMatch(tekst, /rodzajModlitwy:/, "rodzaj daje folder, więc nie ma go w nagłówku");
  // Drugi import: bez zmian.
  const r2 = importuj(eksport(modlitwa("Podstawowa Inwokacja", "inwokacja", { poziom: 2 })), { tresc: dir });
  assert.deepEqual(r2.bezZmian, ["wiara/inwokacje/podstawowa-inwokacja.md"]);
  // Bez rodzaju nie wiadomo, do którego folderu.
  assert.match(importuj(eksport(modlitwa("Nowa", "")), { tresc: dir }).bledy[0], /nie ma rodzaju/);
  assert.match(importuj(eksport(litania("Nowa Litania", "")), { tresc: dir }).bledy[0], /nie ma rodzaju/);
});

test("Wiara: plik w złym folderze i Litania bez Wezwań to błąd budowania", () => {
  const plik = (sciezka, naglowek) => dokument(sciezka, { naglowek, opis: "" });
  assert.throws(() => plik("wiara/x.md", { typ: "modlitwa", nazwa: "X", poziom: 1 }), /content\/wiara\/inwokacje/);
  assert.throws(() => plik("wiara/litanie-klatwy/x.md", { typ: "modlitwa", nazwa: "X", poziom: 1 }), /content\/wiara\/inwokacje/);
  assert.throws(() => plik("wiara/inwokacje/x.md", { typ: "litania", nazwa: "X", wezwania: ["A"] }), /litanie-uswiecenia/);
  assert.equal(plik("wiara/blogoslawienstwa/x.md", { typ: "modlitwa", nazwa: "X", poziom: 1 }).system.rodzajModlitwy, "blogoslawienstwo");
  assert.equal(plik("wiara/litanie-klatwy/x.md", { typ: "litania", nazwa: "X", wezwania: ["A", "B", "C"] }).system.rodzajLitanii, "klatwa");
  assert.throws(() => plik("wiara/litanie-klatwy/x.md", { typ: "litania", nazwa: "X" }), /wezwania/);
  assert.throws(() => plik("wiara/litanie-klatwy/x.md", { typ: "litania", nazwa: "X", wezwania: [] }), /wezwania/);
});

const emanacja = (name, emocja, system = {}) => ({
  name, type: "emanacja", img: "icons/svg/fire.svg",
  system: { opis: "<p>Opis.</p>", emocja, rodzajZaklecia: "", wymagania: "", wymaganaMoc: { gniew: 0, smutek: 0, strach: 0, radosc: 0 },
    poziom: 1, przypisanyPoziom: 0, czasowy: czasowy({ koniec: "nastepnaTuraUzywajacego" }), ...system }
});

test("Dzika Magia: Emanacja trafia do folderu swojej emocji, złożona zachowuje wymaganą Moc", t => {
  const dir = katalog(t);
  const izolacja = emanacja("Izolacja", "wstret", { poziom: 2, rodzajZaklecia: "umyslu", wymaganaMoc: { gniew: 1, smutek: 1, strach: 0, radosc: 0 } });
  const r = importuj(eksport(emanacja("Ogień", "gniew", { przypisanyPoziom: 3 }), izolacja), { tresc: dir });
  assert.deepEqual(r.bledy, []);
  assert.deepEqual(r.zapisane.sort(), ["dzika-magia/gniew/ogien.md", "dzika-magia/wstret/izolacja.md"]);
  const tekst = fs.readFileSync(path.join(dir, "dzika-magia/wstret/izolacja.md"), "utf8");
  assert.match(tekst, /wymaganaMoc:\n {2}gniew: 1\n {2}smutek: 1\n/);
  assert.doesNotMatch(tekst, /emocja:|strach:|przypisanyPoziom:/);
  assert.deepEqual(czytaj(dir, "dzika-magia/wstret/izolacja.md").system.wymaganaMoc, { gniew: 1, smutek: 1, strach: 0, radosc: 0 });
  // Przypisany poziom to wybór gracza na karcie, nie treść zasad.
  assert.equal("przypisanyPoziom" in czytaj(dir, "dzika-magia/gniew/ogien.md").system, false);
  assert.doesNotMatch(fs.readFileSync(path.join(dir, "dzika-magia/gniew/ogien.md"), "utf8"), /wymaganaMoc/);
  assert.match(importuj(eksport(emanacja("Nowa", "")), { tresc: dir }).bledy[0], /emocj/i);
});

const piesn = (name, system = {}) => ({
  name, type: "piesn", img: "icons/svg/sound.svg",
  system: { opis: "<p>Opis.</p>", wymagania: "", trudnosc: 2, skupia: { gniew: 0, smutek: 0, strach: 0, radosc: 2 },
    zaWzmocnienie: { gniew: 1, smutek: 0, strach: 0, radosc: 0 }, czasowy: czasowy({ koniec: "turaBiezaca" }), ...system }
});

test("Dzika Magia: Pieśń Barda trafia do folderu Pieśni, zera w punktach emocji znikają", t => {
  const dir = katalog(t);
  const r = importuj(eksport(piesn("Pieśń o Powrocie Rawity")), { tresc: dir });
  assert.deepEqual(r.bledy, []);
  assert.deepEqual(r.zapisane, ["dzika-magia/piesni-barda/piesn-o-powrocie-rawity.md"]);
  const tekst = fs.readFileSync(path.join(dir, r.zapisane[0]), "utf8");
  assert.match(tekst, /trudnosc: 2\n/);
  assert.match(tekst, /skupia:\n {2}radosc: 2\n/);
  assert.match(tekst, /zaWzmocnienie:\n {2}gniew: 1\n/);
  assert.doesNotMatch(tekst, /smutek|strach/);
  const s = czytaj(dir, r.zapisane[0]).system;
  assert.deepEqual(s.skupia, { gniew: 0, smutek: 0, strach: 0, radosc: 2 });
  assert.deepEqual(s.zaWzmocnienie, { gniew: 1, smutek: 0, strach: 0, radosc: 0 });
  // Pusty efekt czasowy (koniec domyślny dla Pieśni) nie trafia do pliku.
  assert.doesNotMatch(tekst, /czasowy/);
});

test("premie obszarów na mapie (Pył, Oliwa, strefy Petardy) wracają z Foundry bez zmian; w efekcie nakładanym to błąd", t => {
  const dir = katalog(t);
  const efekty = ["obszarPylu", "obszarOliwy", "strefyPetardy", "czasPylu", "czasOliwy"].map(cel => efekt({ rodzaj: "statystyka", cel }));
  const atut = { name: "Pirotechnik", type: "cecha", system: { opis: "", rodzaj: "pozytywna", koszt: 20, efekty, czasowy: czasowy() } };
  assert.deepEqual(importuj(eksport(atut), { tresc: dir }).bledy, []);
  assert.deepEqual(czytaj(dir, "atuty/pirotechnik.md").system.efekty.map(e => [e.rodzaj, e.cel, e.wartosc]),
    [["statystyka", "obszarPylu", 1], ["statystyka", "obszarOliwy", 1], ["statystyka", "strefyPetardy", 1], ["statystyka", "czasPylu", 1], ["statystyka", "czasOliwy", 1]]);
  assert.throws(() => dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X", czasowy: { tury: 1, efekty: [{ statystyka: "czasOliwy" }] } }, opis: "" }),
    /kładzie obszar/);
});

test("magia: inkantacja z zawężeniem, przedmioty z poziomu i obszar zaklęcia wracają z Foundry bez zmian", () => {
  const opis = "## Poziom 1 – Formuła\n\nA.\n\n## Poziom 2 – Wolne Słowa\n\nB.";
  const d = dokument("archetypy/mag/x.md", { naglowek: { typ: "typ", nazwa: "X", archetyp: "Mag",
    efekty: [{ inkantacja: "bezKoncentracji", forma: "arkana", grupa: "wolne", zawsze: false, odPoziomu: 2 },
      { pula: "magia", wartosc: 2, zaklecie: "Wyłączenie", odPoziomu: 2 }],
    przedmioty: [{ przedmioty: ["Podstawowa Formuła"], odPoziomu: 1 }] }, opis });
  const p = przedmiotNaPlik(daneEksportu([d]).wpisy[0]);
  assert.deepEqual(p.ostrzezenia, []);
  assert.match(p.tresc, /przedmioty:\n {2}- przedmioty:\n {6}- Podstawowa Formuła\n {4}odPoziomu: 1\n/);
  assert.match(p.tresc, /- inkantacja: bezKoncentracji\n\s+zawsze: false\n\s+forma: arkana\n\s+grupa: wolne/);
  assert.deepEqual(doPorownania(dokument("archetypy/mag/x.md", rozbierz(p.tresc))), doPorownania(d));

  const slowo = dokument("arkana/projekcje-formy/wiazka.md", { naglowek: { typ: "slowo", nazwa: "Wiązka", obszar: { ksztalt: "linia", metry: 1, zaWzmocnienie: 1 } }, opis: "" });
  const ps = przedmiotNaPlik(daneEksportu([slowo]).wpisy[0]);
  assert.match(ps.tresc, /obszar:\n {2}ksztalt: linia\n {2}metry: 1\n {2}zaWzmocnienie: 1\n/);
  assert.deepEqual(doPorownania(dokument("arkana/projekcje-formy/wiazka.md", rozbierz(ps.tresc))), doPorownania(slowo));
  const ryk = dokument("dzika-magia/strach/ryk-narwii.md", rozbierz(fs.readFileSync(new URL("../content/dzika-magia/strach/ryk-narwii.md", import.meta.url), "utf8")));
  assert.match(przedmiotNaPlik(daneEksportu([ryk]).wpisy[0]).tresc, /obszar:\n {2}ksztalt: stozek\n {2}metry: 3\n {2}zaPrzesycenie: 1\n/);
  // Deszcz: liczby pól wracają z Foundry, a zero w polach nie trafia do pliku.
  const deszcz = dokument("arkana/projekcje-formy/deszcz.md", { naglowek: { typ: "slowo", nazwa: "Deszcz", obszar: { ksztalt: "linia", metry: 1, szerokosc: 1, pola: 10, polaZaWzmocnienie: 10 } }, opis: "" });
  const pd = przedmiotNaPlik(daneEksportu([deszcz]).wpisy[0]);
  assert.match(pd.tresc, /obszar:\n {2}ksztalt: linia\n {2}metry: 1\n {2}szerokosc: 1\n {2}pola: 10\n {2}polaZaWzmocnienie: 10\n/);
  assert.deepEqual(doPorownania(dokument("arkana/projekcje-formy/deszcz.md", rozbierz(pd.tresc))), doPorownania(deszcz));
  assert.doesNotMatch(ps.tresc, /pola/);
  // Części jednego obszaru, wybór i „dla”: wracają, gdy są ustawione.
  const blyskawica = dokument("arkana/projekcje-formy/blyskawica.md", { naglowek: { typ: "slowo", nazwa: "Błyskawica", obszar: { ksztalt: "linia", metry: 3, czesci: 3, czesciPodwaja: true, wybor: true, dla: "inni" } }, opis: "" });
  const pb = przedmiotNaPlik(daneEksportu([blyskawica]).wpisy[0]);
  assert.match(pb.tresc, /obszar:\n {2}ksztalt: linia\n {2}metry: 3\n {2}czesci: 3\n {2}czesciPodwaja: true\n {2}wybor: true\n {2}dla: inni\n/);
  assert.deepEqual(doPorownania(dokument("arkana/projekcje-formy/blyskawica.md", rozbierz(pb.tresc))), doPorownania(blyskawica));
  assert.doesNotMatch(ps.tresc, /czesci|wybor|dla:/);
  // Żar: poszerzanie pasa za Przesycenie wraca, a przy innych liniach nie zostawia śladu.
  const zar = dokument("dzika-magia/wstret/zar.md", rozbierz(fs.readFileSync(new URL("../content/dzika-magia/wstret/zar.md", import.meta.url), "utf8")));
  const pz = przedmiotNaPlik(daneEksportu([zar]).wpisy[0]);
  assert.match(pz.tresc, /obszar:\n {2}ksztalt: linia\n {2}metry: 2\n(?: {2}\w+: \S+\n)* {2}szerokoscZaPrzesycenie: 2\n/);
  assert.deepEqual(doPorownania(dokument("dzika-magia/wstret/zar.md", rozbierz(pz.tresc))), doPorownania(zar));
  assert.doesNotMatch(ps.tresc, /szerokoscZaPrzesycenie/);
  // Bez kształtu pole „obszar” nie trafia do pliku.
  const bez = dokument("arkana/projekcje-formy/x.md", { naglowek: { typ: "slowo", nazwa: "X" }, opis: "" });
  assert.doesNotMatch(przedmiotNaPlik(daneEksportu([bez]).wpisy[0]).tresc, /obszar/);
});
