import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { rozbierz } from "../tools/pola.mjs";
import { odczytajWymagania, sprawdzWymagania, postacDoWymagan, znaneNazwy, podobneNazwy, normalizuj, adresyNazw, czesciWymagan } from "../module/rules/wymagania.mjs";
import { UMIEJETNOSCI, ATRYBUTY } from "../module/config.mjs";

const TRESC = new URL("../content/", import.meta.url);
const wpisy = folder => {
  const dir = new URL(`${folder}/`, TRESC);
  return fs.readdirSync(dir, { recursive: true }).filter(f => f.endsWith(".md"))
    .map(f => rozbierz(fs.readFileSync(path.join(dir.pathname.replace(/^\/(\w:)/, "$1"), f), "utf8")));
};
const wszystko = [...wpisy("atuty"), ...wpisy("archetypy"), ...wpisy("plemiona"), ...wpisy("stany")];
// Zdolności z poziomów archetypów i typów („## Poziom 2 – Pieśń barda”), tak jak w kompendium.
const poziomy = e => [...e.opis.matchAll(/^#{2,4} Poziom \d+ – (.+)$/gm)].map(m => ({ nazwa: m[1].trim() }));
const lista = typ => wszystko.filter(e => e.naglowek.typ === typ).map(e => ({ nazwa: e.naglowek.nazwa, system: { poziomy: poziomy(e) } }));
const znane = znaneNazwy({
  atuty: lista("cecha"), typy: lista("typ"), archetypy: lista("archetyp"), plemiona: lista("plemie"), stany: lista("stan"),
  umiejetnosci: Object.keys(UMIEJETNOSCI), atrybuty: Object.keys(ATRYBUTY)
});
const teksty = wpisy("atuty").map(e => e.naglowek.wymagania).filter(Boolean);

const item = (type, name, system = {}) => ({ type, name, system });
const postac = (przedmioty, system = {}) => postacDoWymagan(przedmioty, system);
const wynik = (tekst, p) => sprawdzWymagania(tekst, p, znane);

test("wymagania z content/atuty: system rozumie prawie wszystkie, a reszta nie daje ostrzeżenia", () => {
  const pusta = postac([]);
  const wyniki = teksty.map(t => [t, wynik(t, pusta).wynik]);
  const nieznane = wyniki.filter(([, w]) => w === "nieznane").map(([t]) => t);
  // Pusta postać nie spełnia żadnego rozpoznanego wymagania.
  assert.ok(wyniki.every(([, w]) => w === "niespelnione" || w === "nieznane"));
  assert.equal(teksty.length, 248);
  assert.equal(teksty.length - nieznane.length, 240);
  assert.deepEqual([...new Set(nieznane)].sort(), [
    "Akcja – Wypad", "Archetyp – Mag, Czarownik", "Cecha – Dotknięty Mgłą – 5 poziomów Mutacji",
    "Specjalizacja w broni Dystansowej lub Palnej", "Specjalizacja w broni Półtoraręcznej i Tarczy",
    "Typ: Mazari Drogi Skorpiona bądź Tygrysa", "Zdolność: Wolność od emocji, Spokojne Skupienie",
    "Zwierzęcy Towarzysz – Jadowity Wąż"
  ].sort());
});

test("wymagania z content/atuty: postać, która ma wszystko, spełnia każde rozpoznane wymaganie", () => {
  // Każdy warunek z treści dostaje pasujący przedmiot postaci o nazwie z kompendium.
  const przedmioty = [], atrybuty = {}, umiejetnosci = {};
  const wKompendium = (rodzaj, nazwa) => znane[rodzaj].find(n => normalizuj(n) === normalizuj(nazwa)) ?? znane[rodzaj].find(n => podobneNazwy(n, nazwa));
  for (const t of teksty) {
    for (const g of odczytajWymagania(t) ?? []) {
      for (const w of g.warunki) {
        if (w.rodzaj === "umiejetnosc") umiejetnosci[Object.keys(UMIEJETNOSCI).find(k => k === w.nazwa.toLowerCase())] = { poziom: 10 };
        else if (w.rodzaj === "atrybut") atrybuty[w.nazwa.toLowerCase()] = { wartosc: 10 };
        else if (wKompendium(w.rodzaj, w.nazwa)) {
          const typ = { plemie: "plemie", stan: "stan", typ: "typ", archetyp: "archetyp", atut: "cecha" }[w.rodzaj];
          przedmioty.push(item(typ, wKompendium(w.rodzaj, w.nazwa), { poziom: 10 }));
        }
      }
    }
  }
  const pelna = postac(przedmioty, { atrybuty, umiejetnosci });
  for (const t of teksty) assert.notEqual(wynik(t, pelna).wynik, "niespelnione", t);
});

test("odczyt: rodzaje, poziomy, „i” oraz „albo”", () => {
  assert.deepEqual(odczytajWymagania("Plemię – Khar"), [{ tekst: "Plemię – Khar", warunki: [{ rodzaj: "plemie", nazwa: "Khar" }] }]);
  assert.deepEqual(odczytajWymagania("Umiejętność – Alchemia na 3 poziomie")[0].warunki, [{ rodzaj: "umiejetnosc", nazwa: "Alchemia", poziom: 3 }]);
  assert.deepEqual(odczytajWymagania("Typ – Kapelan, poziom 1")[0].warunki, [{ rodzaj: "typ", nazwa: "Kapelan", poziom: 1 }]);
  assert.deepEqual(odczytajWymagania("Plemię Mazar albo Typ Mazari")[0].warunki.map(w => w.rodzaj), ["plemie", "typ"]);
  assert.deepEqual(odczytajWymagania("Stan – Kmieć lub Mieszczanin; Cecha – Bez grosza przy duszy").map(g => g.warunki.map(w => `${w.rodzaj}:${w.nazwa}`)),
    [["stan:Kmieć", "stan:Mieszczanin"], ["atut:Bez grosza przy duszy"]]);
  assert.deepEqual(odczytajWymagania("Zdolności – Półmiecz, Specjalizacja w Broni Dwuręcznej").map(g => g.tekst), ["Półmiecz", "Specjalizacja w Broni Dwuręcznej"]);
  assert.equal(odczytajWymagania("Archetyp – Mag, Czarownik"), null);
  assert.deepEqual(odczytajWymagania(""), []);
});

test("nazwy mimo odmiany: plemiona, typy magów, warianty atutów", () => {
  assert.ok(podobneNazwy("Khar", "Kharowie"));
  assert.ok(podobneNazwy("Mazar", "Mazowie"));
  assert.ok(podobneNazwy("Panoria", "Panorianie"));
  assert.ok(podobneNazwy("Rzeczniak", "Rzeczniacy"));
  assert.ok(podobneNazwy("Brązowy Mag", "Brązowi Magowie"));
  assert.ok(podobneNazwy("Mieszczaństwo", "Mieszczanin"));
  assert.ok(podobneNazwy("Specjalizacja w broni Miotanej", "Specjalizacja w Broni: Miotana"));
  assert.ok(podobneNazwy("Kalectwo – Ślepota", "Kalectwo: Ślepota"));
  assert.ok(!podobneNazwy("Leorianie", "Luborianie"));
  assert.ok(!podobneNazwy("Szkoła Żmii", "Szkoła Łabędzia"));
});

test("sprawdzenie: spełnione, niespełnione z powodem, nieznane i brak wymagań", () => {
  const khar = postac([item("plemie", "Kharowie"), item("stan", "Kmieć"), item("cecha", "Bez grosza przy duszy"),
    item("typ", "Brązowi Magowie", { archetyp: "Mag", poziom: 2 }), item("cecha", "Specjalizacja w Broni: Sieczna")],
  { umiejetnosci: { alchemia: { poziom: 2 } }, atrybuty: { sila: { wartosc: 4 } } });
  assert.deepEqual(wynik("Plemię – Khar", khar), { wynik: "spelnione", braki: [] });
  assert.deepEqual(wynik("Plemię – Leorianie", khar), { wynik: "niespelnione", braki: ["Plemię – Leorianie"] });
  assert.equal(wynik("Stan – Kmieć; Cecha – Bez grosza przy duszy", khar).wynik, "spelnione");
  assert.deepEqual(wynik("Stan – Szlachta bądź Mieszczaństwo; Cecha – Bez grosza przy duszy", khar).braki, ["Stan – Szlachta bądź Mieszczaństwo"]);
  assert.equal(wynik("Typ – Brązowy Mag", khar).wynik, "spelnione");
  assert.equal(wynik("Archetyp: Mag", khar).wynik, "spelnione");
  assert.equal(wynik("Archetyp – Wolny Mag", khar).wynik, "niespelnione");
  assert.equal(wynik("Typ – Brązowy Mag, poziom 3", khar).wynik, "niespelnione");
  assert.equal(wynik("Zdolności – Specjalizacja w Broni", khar).wynik, "spelnione");
  assert.equal(wynik("Specjalizacja w broni Miotanej", khar).wynik, "niespelnione");
  assert.deepEqual(wynik("Umiejętność – Alchemia na 3 poziomie", khar).braki, ["Umiejętność – Alchemia na 3 poziomie"]);
  assert.equal(wynik("Umiejętność – Alchemia na 2 poziomie", khar).wynik, "spelnione");
  assert.equal(wynik("Siła na poziomie 4", khar).wynik, "spelnione");
  assert.equal(wynik("Atrybut – Siła na 5 poziomie", khar).wynik, "niespelnione");
  assert.equal(wynik("Akcja – Wypad", khar).wynik, "nieznane");
  assert.equal(wynik("", khar).wynik, "brak");
});

test("nazwa z kompendium musi się zgadzać dokładnie, odmiana tylko przy nazwie, której w kompendium nie ma", () => {
  const z = (...nazwy) => postac(nazwy.map(n => item("cecha", n)));
  assert.equal(wynik("Zdolność – Szpon", z("Szpieg", "Szpetny", "Szpica")).wynik, "niespelnione");
  assert.equal(wynik("Zdolność – Szpon", z("Szpon")).wynik, "spelnione");
  assert.equal(wynik("Specjalizacja w broni Miotanej", z("Specjalizacja w Broni: Miotana")).wynik, "spelnione");
  assert.equal(wynik("Zdolności – Specjalizacja w Broni", z("Specjalizacja w Broni: Sieczna")).wynik, "spelnione");
});

test("zdolności z osiągniętych poziomów typu i archetypu spełniają wymaganie", () => {
  const poziomyTypu = Array.from({ length: 10 }, (_, i) => ({ nazwa: i === 1 ? "Pieśń barda" : "" }));
  const poziomyArchetypu = Array.from({ length: 10 }, (_, i) => ({ nazwa: i === 2 ? "Wzrost Mocy" : "" }));
  const bard = poziom => postac([item("typ", "Bard", { archetyp: "Czarownik", poziom, poziomy: poziomyTypu }),
    item("archetyp", "Czarownik", { poziomy: poziomyArchetypu })]);
  assert.equal(wynik("Zdolność: Pieśń Barda", bard(1)).wynik, "niespelnione");
  assert.equal(wynik("Zdolność: Pieśń Barda", bard(2)).wynik, "spelnione");
  assert.equal(sprawdzWymagania("Zdolność – Wzrost Mocy", bard(2), { ...znane, atut: [...znane.atut, "Wzrost Mocy"] }).wynik, "niespelnione");
  assert.equal(sprawdzWymagania("Zdolność – Wzrost Mocy", bard(3), { ...znane, atut: [...znane.atut, "Wzrost Mocy"] }).wynik, "spelnione");
});

const zAdresem = typ => lista(typ).map(x => ({ ...x, uuid: `${typ}:${x.nazwa}` }));
const adresy = adresyNazw({ atuty: zAdresem("cecha"), typy: zAdresem("typ"), archetypy: zAdresem("archetyp"), plemiona: zAdresem("plemie"), stany: zAdresem("stan") });
const odnosniki = tekst => czesciWymagan(tekst, adresy).filter(c => c.uuid).map(c => [c.tekst, c.uuid]);

test("odnośniki w wymaganiach: części razem dają ten sam tekst", () => {
  for (const t of [...teksty, "", "Nic z tego", "; ,", " Plemię – Khar "]) assert.equal(czesciWymagan(t, adresy).map(c => c.tekst).join(""), t);
});

test("odnośniki w wymaganiach: nazwy prowadzą do swoich wpisów", () => {
  assert.deepEqual(odnosniki("Plemię – Khar"), [["Khar", "plemie:Kharowie"]]);
  assert.deepEqual(odnosniki("Typ – Zieloni Magowie, poziom 1"), [["Zieloni Magowie", "typ:Zieloni Magowie"]]);
  assert.deepEqual(odnosniki("Archetyp – Mag, Czarownik").map(x => x[0]), ["Mag", "Czarownik"]);
  assert.deepEqual(odnosniki("Typ: Mazari Drogi Skorpiona bądź Tygrysa").map(x => x[0]), ["Mazari"]);
  assert.deepEqual(odnosniki("Cecha – Dotknięty Mgłą – 5 poziomów Mutacji").map(x => x[0]), ["Dotknięty Mgłą"]);
  assert.deepEqual(odnosniki("Plemię – Mazar lub Typ – Mazari"), [["Mazar", "plemie:Mazowie"], ["Mazari", "typ:Mazari"]]);
  // Umiejętności nie mają opisu, a „Akcja” to nie rodzaj wpisu.
  assert.deepEqual(odnosniki("Umiejętność – Alchemia na 3 poziomie"), []);
  assert.deepEqual(odnosniki("Akcja – Wypad"), []);
});
