// Rzucona broń: zasięg rzutu z pola `zasieg`, kiedy pozycja „Rzut” zaznacza się sama, przełączanie rzutu i ciosu
// w oknie ataku i trafienie dystansowe w pamięci walki.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { zasiegRzutu, mozliwyRzut, domyslnyRzut, trafienieDystansowe, PIESCI } from "../module/rules/bron.mjs";
import { zasiegBroni, wZasiegu } from "../module/rules/polozenie.mjs";
import { jedenZGrupy, policzWiersz } from "../module/rules/atuty.mjs";
import { rozstrzygnijZamiany, scalWariantyRzutu, tylkoWybranyAtak, wybranoRzut, sumaPuli } from "../module/rules/pule.mjs";
import { wierszeWynikuAtaku, daneKolejnejBroni, kolejneBronie } from "../module/rules/skrypty.mjs";
import { wynikCelu } from "../module/czat/karty.mjs";
import { SKRYPTY_ATUTOW } from "../module/config.mjs";
import { bronRzutu } from "../module/rules/rzut.mjs";
import { stanRzuconej, rzuconaZKarty, kartyRzutu, kluczNapisu, skadBron, obrazeniaWyrwania, PUSTY_RZUT, zuzywaSztuke, poZuzyciuSztuk } from "../module/rules/rzucona.mjs";

const TRESC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const tresc = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, sciezka), "utf8")));

test("zasięg rzutu: liczba po słowie „rzut”, a zasięg ciosu zostaje pierwszą liczbą", () => {
  assert.deepEqual([zasiegBroni("1 (rzut 10 m)"), zasiegRzutu("1 (rzut 10 m)")], [1, 10]);
  assert.deepEqual([zasiegBroni("2 (rzut 10 m)"), zasiegRzutu("2 (rzut 10 m)")], [2, 10]);
  assert.equal(zasiegRzutu("1, Rzut do 7,5 m"), 7.5);
});

test("zasięg rzutu bez słowa „rzut”: 10 m z zasad albo więcej, gdy tak pisze pole", () => {
  for (const t of ["1", "2 m", "", null, undefined]) assert.equal(zasiegRzutu(t), 10);
  assert.equal(zasiegRzutu("15"), 15);
  // Broń tylko do rzucania: liczba w polu to zasięg rzutu.
  assert.equal(zasiegRzutu("5", { tylkoRzut: true }), 5);
  assert.equal(zasiegRzutu("1", { tylkoRzut: true }), 10);
});

test("rzut do wyboru tylko przy broni miotanej, którą można też zadać cios", () => {
  for (const p of ["bron/sztylet.md", "bron/noz.md", "bron/oszczep.md", "bron/toporek.md", "bron/bola.md"]) {
    const s = tresc(p).system;
    assert.equal(mozliwyRzut(s), "wybor", p);
    assert.equal(zasiegRzutu(s.zasieg), 10, p);
  }
  assert.equal(mozliwyRzut({ kategoria: "dystansowa", rodzaje: ["miotana"] }), "zawsze");
  assert.equal(mozliwyRzut({ kategoria: "lekka", rodzaje: ["sieczna"] }), "");
  assert.equal(mozliwyRzut({ kategoria: "dystansowa", rodzaje: ["dystansowa"] }), "");
  assert.equal(mozliwyRzut({ ...PIESCI.system, rodzaje: ["miotana"] }), "");
  assert.equal(mozliwyRzut(bronRzutu({ rodzaj: "petarda" })), "", "rzut preparatem to nie rzut bronią");
  assert.equal(mozliwyRzut(null), "");
});

test("„Rzut” zaznacza się sam, gdy według mapy cel stoi poza zasięgiem ciosu", () => {
  const pole = x => ({ x, y: 0, w: 1, h: 1 });
  const naMapie = (x, zasieg) => domyslnyRzut({ wZasiegu: wZasiegu(pole(0), pole(x), zasieg, { typ: "kwadrat" }) });
  assert.equal(naMapie(5, 1), true);
  assert.equal(naMapie(1, 1), false);
  assert.equal(naMapie(3, 1), true);
  assert.equal(naMapie(3, 3), false, "Wypad i Daleki Zasięg: cel nadal w zasięgu ciosu");
  assert.equal(domyslnyRzut({ wZasiegu: null }), false, "bez mapy cios");
  assert.equal(domyslnyRzut(), false);
});

test("zdolność, która wymaga ataku wręcz albo dystansowego, ustawia „Rzut” bez względu na mapę", () => {
  assert.equal(domyslnyRzut({ wymagany: "wrecz", wZasiegu: false }), false);
  assert.equal(domyslnyRzut({ wymagany: "dystans", wZasiegu: true }), true);
  assert.equal(domyslnyRzut({ wymagany: "dystans", wZasiegu: null }), true);
});

test("trafienie dystansowe: rzut tak, cios nie, stara karta bez pola po staremu", () => {
  const noz = { rodzaje: ["krotka", "miotana"] };
  assert.equal(trafienieDystansowe({ bron: noz, rzutBronia: true }), true);
  assert.equal(trafienieDystansowe({ bron: noz, rzutBronia: false }), false);
  assert.equal(trafienieDystansowe({ bron: noz }), true);
  for (const r of ["dystansowa", "palna"]) assert.equal(trafienieDystansowe({ bron: { rodzaje: [r] } }), true, r);
  assert.equal(trafienieDystansowe({ bron: { rodzaje: ["sieczna"] } }), false);
  assert.equal(trafienieDystansowe({}), false);
});

/* ---------- Przełączanie w oknie ataku ---------- */

const przelacznik = aktywne => ({ etykieta: "Rzut", wartosc: 0, rzutBronia: true, aktywne });
const sila = { etykieta: "Siła", wartosc: 4 };
const flanki = (pol, pelna) => [{ etykieta: "Półflanka", wartosc: 1, aktywne: pol, wyklucza: "flanka" },
  { etykieta: "Flanka", wartosc: 2, aktywne: pelna, wyklucza: "flanka" }];
const dystans = { etykieta: "Dystans", wartosc: -1, aktywne: false };
const zaskoczenie = { etykieta: "Z Zaskoczenia", wartosc: 0, aktywne: true };
const tylkoRzut = { etykieta: "Tylko dystans", wartosc: 3 };
const CIOS = [sila, ...flanki(false, true), dystans, zaskoczenie];
const RZUT = [sila, ...flanki(false, false), dystans, tylkoRzut];
/** Pozycje, które widać w oknie, razem z tym, co jest zaznaczone (jak apps/okno-testu.mjs). */
const okno = lista => rozstrzygnijZamiany(jedenZGrupy(lista).map(w => ({ ...w, aktywne: w.aktywne !== false })));
const widac = lista => okno(lista).filter(w => !w.ukryty).map(w => `${w.etykieta}${w.aktywne ? "+" : ""}`);

test("okno: wspólne pozycje są raz, a różne tylko przy swoim ataku", () => {
  const cios = scalWariantyRzutu(przelacznik(false), CIOS, RZUT), rzut = scalWariantyRzutu(przelacznik(true), CIOS, RZUT);
  assert.deepEqual(widac(cios), ["Rzut", "Siła+", "Półflanka", "Flanka+", "Dystans", "Z Zaskoczenia+"]);
  assert.deepEqual(widac(rzut), ["Rzut+", "Siła+", "Półflanka", "Flanka", "Dystans", "Tylko dystans+"]);
  assert.equal(cios.filter(w => w.etykieta === "Siła").length, 1);
  assert.equal(cios.filter(w => w.etykieta === "Dystans").length, 1);
  assert.equal(sumaPuli(okno(cios)), 6);
  assert.equal(sumaPuli(okno(rzut)), 7);
});

test("okno: grupa wykluczających się pozycji ma osobną nazwę przy rzucie i przy ciosie", () => {
  const w = scalWariantyRzutu(przelacznik(false), [...flanki(true, false)], [...flanki(false, true)]);
  assert.deepEqual(widac(w), ["Rzut", "Półflanka+", "Flanka"]);
  assert.deepEqual(widac(w.map(x => x.rzutBronia ? { ...x, aktywne: true } : x)), ["Rzut+", "Półflanka", "Flanka+"]);
  assert.deepEqual([...new Set(w.map(x => x.wyklucza).filter(Boolean))].sort(), ["flanka:cios", "flanka:rzut"]);
});

test("po oknie zostają tylko pozycje wybranego ataku; zmiana wspólnej pozycji działa w obu", () => {
  const lista = scalWariantyRzutu(przelacznik(false), CIOS, RZUT).map(w => w.etykieta === "Dystans" ? { ...w, aktywne: true } : w);
  const przelaczone = lista.map(w => w.rzutBronia ? { ...w, aktywne: true } : w);
  const wybrane = tylkoWybranyAtak(okno(przelaczone));
  assert.equal(wybranoRzut(wybrane), true);
  assert.deepEqual(wybrane.map(w => w.etykieta), ["Rzut", "Siła", "Półflanka", "Flanka", "Dystans", "Tylko dystans"]);
  assert.equal(wybrane.some(w => "przyRzucie" in w || w.ukryty), false);
  assert.equal(sumaPuli(wybrane), sumaPuli(okno(przelaczone)));
  assert.equal(sumaPuli(wybrane), 6);
  // Inna broń nie ma pozycji „Rzut”: lista bez zmian.
  assert.equal(tylkoWybranyAtak(CIOS), CIOS);
});

test("zamiana umiejętności, która działa tylko wręcz, nie wyłącza zwykłych pozycji przy rzucie", () => {
  const zwykla = { etykieta: "Broń Lekka", wartosc: 3, zastepowany: true };
  const cios = [zwykla, { etykieta: "Taniec", wartosc: 0, zastepuje: "k" }, { etykieta: "Występy", wartosc: 5, tylkoPrzy: "k" }];
  const w = rzut => scalWariantyRzutu(przelacznik(rzut), cios, [zwykla]);
  assert.deepEqual(widac(w(false)), ["Rzut", "Taniec+", "Występy+"]);
  assert.deepEqual(widac(w(true)), ["Rzut+", "Broń Lekka+"]);
});

/* ---------- Broń po rzucie ---------- */

const cel = (nazwa, trafienie, reszta = {}) => ({ aktor: `Actor.${nazwa}`, token: `Token.${nazwa}`, nazwa, trafienie, ...reszta });
const stan = (...cele) => { const s = stanRzuconej(cele); return [s.stan, s.nazwa]; };

test("pole `rzut` broni nie robi z niej rzutu preparatem", () => {
  const s = tresc("bron/sztylet.md").system;
  assert.equal(mozliwyRzut({ ...s, rzut: { ...PUSTY_RZUT } }), "wybor");
  assert.equal(mozliwyRzut({ ...s, rzut: { karta: "k1", stan: "lezy" } }), "wybor");
});

test("stan broni z karty: trafienie, pudło, czekanie na obronę", () => {
  assert.deepEqual(stanRzuconej([cel("Wilk", true)]), { cel: "Actor.Wilk", token: "Token.Wilk", nazwa: "Wilk", stan: "utkwila" });
  assert.deepEqual(stan(cel("Wilk", false)), ["lezy", "Wilk"]);
  assert.deepEqual(stan(cel("Wilk", null)), ["czeka", "Wilk"]);
});

test("stan broni przy kilku celach: pierwszy trafiony, a bez trafienia pierwszy wskazany", () => {
  assert.deepEqual(stan(cel("A", false), cel("B", true), cel("C", true)), ["utkwila", "B"]);
  assert.deepEqual(stan(cel("A", null), cel("B", true)), ["utkwila", "B"]);
  assert.deepEqual(stan(cel("A", false), cel("B", null)), ["czeka", "A"]);
  assert.deepEqual(stan(cel("A", false), cel("B", false)), ["lezy", "A"]);
});

test("postać na linii strzału nie zatrzymuje broni", () => {
  const naLinii = (nazwa, trafienie) => cel(nazwa, trafienie, { linia: "przestrzal" });
  assert.deepEqual(stan(naLinii("X", true), cel("A", false)), ["lezy", "A"]);
  assert.deepEqual(stan(naLinii("X", null), cel("A", false)), ["lezy", "A"]);
  assert.deepEqual(stan(naLinii("X", true), cel("A", null)), ["czeka", "A"]);
});

test("rzut bez celu: broń leży na ziemi", () => {
  assert.deepEqual(stanRzuconej([]), { cel: "", token: "", nazwa: "", stan: "lezy" });
  assert.equal(kluczNapisu(stanRzuconej([])), "lezy");
});

test("napis przy broni; rzucona ręcznie na arkuszu leży na ziemi", () => {
  assert.deepEqual(["czeka", "utkwila", "lezy", ""].map(s => kluczNapisu({ nazwa: "Wilk", stan: s })), ["czeka", "utkwila", "lezyPrzy", "lezy"]);
  for (const r of [undefined, null, PUSTY_RZUT]) assert.equal(kluczNapisu(r), "lezy");
});

test("zmiana karty dotyczy tylko broni nadal rzuconej z tej karty", () => {
  const rzut = { ...PUSTY_RZUT, karta: "k1", dalsze: ["k2"] };
  assert.deepEqual(kartyRzutu({ rzut }), ["k1", "k2"]);
  assert.equal(rzuconaZKarty({ miejsce: "rzucona", rzut }, "k1"), true);
  assert.equal(rzuconaZKarty({ miejsce: "rzucona", rzut }, "k2"), true, "Nacięcie: kolejna karta tego samego rzutu");
  assert.equal(rzuconaZKarty({ miejsce: "rzucona", rzut }, "k0"), false);
  assert.equal(rzuconaZKarty({ miejsce: "uzbrojenie", rzut }, "k1"), false, "już podniesiona");
  assert.equal(rzuconaZKarty({ miejsce: "rzucona", rzut: PUSTY_RZUT }, ""), false);
  assert.equal(rzuconaZKarty(undefined, "k1"), false);
});

test("skąd wraca broń: wyrwana tylko wtedy, gdy utkwiła", () => {
  const item = s => ({ id: "b", name: "Nóż", system: { rzut: { cel: "Actor.Wilk", token: "Token.Wilk", nazwa: "Wilk", stan: s } } });
  assert.deepEqual(skadBron(item("utkwila")), { id: "b", bron: "Nóż", wyrwana: true, cel: "Actor.Wilk", token: "Token.Wilk", nazwa: "Wilk" });
  for (const s of ["czeka", "lezy", ""]) assert.equal(skadBron(item(s)).wyrwana, false, s);
  assert.equal(skadBron({ id: "t", name: "Tarcza", system: {} }).wyrwana, false);
});

test("rzucona broń nic nie waży i nie daje swoich efektów", async () => {
  class Pole { constructor(o = {}) { this.o = o; } }
  globalThis.foundry = { abstract: { TypeDataModel: class {} },
    data: { fields: Object.fromEntries(["NumberField", "StringField", "HTMLField", "BooleanField", "SchemaField", "ArrayField", "ObjectField", "TypedObjectField"].map(k => [k, Pole])) } };
  const { PostacData } = await import("../module/data/actor.mjs");
  const policz = miejsce => {
    const system = { miejsce, zalozona: true, ciezar: 2, rodzaje: ["miotana"], efektyWRece: false, efekty: [{ rodzaj: "statystyka", cel: "ruch", wartosc: 3, zawsze: true }] };
    const dane = Object.create(PostacData.prototype);
    let w;
    Object.assign(dane, { parent: { type: "bn", items: [{ id: "b", name: "Oszczep", type: "bron", system }] }, _tatuaze: () => ({}), _policz: x => { w = x; } });
    dane.prepareDerivedData();
    return [w.ciezar, w.atuty.length, system.zalozona];
  };
  assert.deepEqual(policz("uzbrojenie"), [2, 1, true]);
  assert.deepEqual(policz("rzucona"), [0, 0, false]);
});

/* ---------- Wyrwanie broni i Skrzydła ---------- */

test("obrażenia przy wyrwaniu omijają Pancerz, a Odporność i ochrona działają", () => {
  const wynik = (o, c) => obrazeniaWyrwania(o, c).map(x => [x.typDocelowy, x.wynik]);
  // Pancerza funkcja nie przyjmuje: podany nic nie zmienia.
  assert.deepEqual(wynik([{ typ: "fizyczne", bazowe: 3 }], { pancerz: 5, odpornosc: 4 }), [["fizyczne", 3]]);
  assert.deepEqual(wynik([{ typ: "obuchowe", bazowe: 3 }], { odpornosc: 2 }), [["obuchowe", 1]]);
  assert.deepEqual(wynik([{ typ: "obuchowe", bazowe: 3 }], { odpornosc: 1, oszolomiony: true }), [["fizyczne", 2]]);
  assert.deepEqual(wynik([{ typ: "fizyczne", bazowe: 3 }, { typ: "podpalenie", bazowe: 2 }], { ochrona: { fizyczne: 1 } }), [["fizyczne", 2], ["podpalenie", 2]]);
  assert.deepEqual(wynik(undefined, undefined), []);
});

test("cechy przy podnoszeniu mają w treści swoje skrypty", () => {
  for (const [plik, skrypt] of [["specjalizacja-w-broni-miotana", "wyrwanieMiotanej"], ["krwawe-wyrwanie", "krwaweWyrwanie"], ["odebranie", "odebranie"], ["odruch-obronny", "odruchObronny"]]) {
    assert.equal(tresc(`atuty/${plik}.md`).system.skrypt, skrypt, plik);
    assert.ok(SKRYPTY_ATUTOW[skrypt], skrypt);
  }
});

const SKRZYDLA = [{ skrypt: "skrzydla", zrodlo: "Skrzydła" }];
const bron = (id, nazwa, reszta = {}, sztuki = 0) => daneKolejnejBroni({ id, nazwa, obrazenia: 3, typ: "fizyczne", ...reszta }, sztuki);

test("Skrzydła: pozycja na każdą inną broń miotaną w ręku, odznaczona, po 2 kości kary", () => {
  assert.deepEqual(wierszeWynikuAtaku(SKRZYDLA, null, {}), [], "cios");
  assert.deepEqual(wierszeWynikuAtaku(SKRZYDLA, null, { rzucane: { atakujaca: bron("a", "Nóż"), kolejne: [] } }), [], "nie ma czym rzucić");
  const w = wierszeWynikuAtaku(SKRZYDLA, null, { rzucane: { atakujaca: bron("a", "Nóż"), kolejne: [bron("b", "Oszczep"), bron("c", "Toporek")] } });
  assert.deepEqual(w.map(x => [x.etykieta, x.wartosc, x.aktywne, !!x.liczba]), [["Oszczep", -2, false, false], ["Toporek", -2, false, false]]);
  assert.deepEqual(kolejneBronie(w), []);
  assert.deepEqual(kolejneBronie(w.map(x => ({ ...x, aktywne: x.etykieta === "Toporek" }))).map(b => [b.id, b.ile]), [["c", 1]]);
  // Pozycje rzutu nie zostają przy ciosie.
  const okna = scalWariantyRzutu(przelacznik(false), [sila], [sila, ...w]);
  assert.deepEqual(tylkoWybranyAtak(okna).map(x => x.etykieta), ["Rzut", "Siła"]);
});

test("Skrzydła: wpis z kilkoma sztukami ma liczbę, najwyżej tyle, ile zostało", () => {
  const [ta, inna] = wierszeWynikuAtaku(SKRZYDLA, null, { rzucane: { atakujaca: bron("a", "Nóż", {}, 3), kolejne: [bron("b", "Sztylet", {}, 2)] } });
  assert.deepEqual([ta.liczba.ile, ta.liczba.maks, ta.wartosc], [0, 2, 0]);
  assert.deepEqual([inna.liczba.ile, inna.liczba.maks, inna.wartosc, inna.aktywne], [1, 2, -2, false]);
  const duzo = policzWiersz(ta, 9);
  assert.deepEqual([duzo.liczba.ile, duzo.wartosc], [2, -4]);
  assert.deepEqual(kolejneBronie([duzo, { ...policzWiersz(inna, 0), aktywne: true }]).map(b => [b.id, b.ile]), [["a", 2]]);
  assert.deepEqual(wierszeWynikuAtaku(SKRZYDLA, null, { rzucane: { atakujaca: bron("a", "Nóż", {}, 1), kolejne: [] } }), [], "ostatnia sztuka");
});

const kartaAtaku = (efekty, b = {}) => ({ wynik: [6, 6, 6, 6], atak: { bron: { obrazenia: 4, typ: "fizyczne", rodzaje: [], penetracja: 0, ...b }, efekty, cele: [] } });
const obrona = { sukcesy: 1, reakcja: "obrona", pancerz: 2, odpornosc: 1, oszolomiony: false, ochrona: {} };
const trafienie = (efekty, b) => wynikCelu(kartaAtaku(efekty, b), { obrona }, { sukcesy: 4 }).obrazenia.map(o => [o.bron ?? o.zrodlo ?? "", o.typ, o.wynik]);

test("Skrzydła: dwie różne bronie liczą się osobno, każda ze swoimi danymi", () => {
  const kolejne = [{ ...bron("b", "Oszczep", { penetracja: 1 }), ile: 1 }, { ...bron("c", "Bola", { obrazenia: 2, typ: "obuchowe", drugiTyp: "fizyczne", drugieObrazenia: 3 }), ile: 2 }];
  // Główna: 4 + 3 Przebicia − (2 − 2) = 7; Oszczep: 3 − (2 − 1) = 2; Bola: 2 − 1 Odporności i 3 − 2 Pancerza, dwie sztuki.
  assert.deepEqual(trafienie({ kolejneBronie: kolejne }, { penetracja: 2 }), [["", "fizyczne", 7], ["Oszczep", "fizyczne", 2],
    ["Bola", "obuchowe", 1], ["Bola", "fizyczne", 1], ["Bola", "obuchowe", 1], ["Bola", "fizyczne", 1]]);
  // Premia do przebicia Pancerza działa na każdą broń, a Oburącz tylko na główną. Atak bez obrażeń broni nie daje żadnej.
  assert.deepEqual(trafienie({ kolejneBronie: kolejne.slice(0, 1), premiaBroni: 1, premiaPenetracji: 1 }), [["", "fizyczne", 7], ["Oszczep", "fizyczne", 3]]);
  assert.equal(trafienie({ kolejneBronie: kolejne, zerujBron: true }).length, 1);
});

test("Skrzydła: stara karta z samą liczbą liczy się jak dotąd", () => {
  assert.deepEqual(trafienie({ skrzydla: 2 }), [["", "fizyczne", 5], ["skrzydla", "fizyczne", 2], ["skrzydla", "fizyczne", 2]]);
});

test("kilka broni z jednej karty: każda pamięta tę samą kartę i ten sam stan", () => {
  const rzut = { ...PUSTY_RZUT, karta: "k1", ...stanRzuconej([cel("Wilk", true)]) };
  const bronie = [{ miejsce: "rzucona", rzut }, { miejsce: "rzucona", rzut }, { miejsce: "uzbrojenie", rzut }, { miejsce: "rzucona", rzut: { ...rzut, karta: "k2" } }];
  assert.deepEqual(bronie.map(s => rzuconaZKarty(s, "k1")), [true, true, false, false]);
});

/* ---------- Broń z kilkoma sztukami w jednym wpisie ---------- */

test("sztukę zabiera rzut, a cios nie; łuk i bestia po staremu", () => {
  assert.equal(zuzywaSztuke({ amunicja: 5 }, true), true);
  assert.equal(zuzywaSztuke({ amunicja: 5 }, false), false);
  assert.equal(zuzywaSztuke({ amunicja: 5 }), true);
  assert.equal(zuzywaSztuke({ amunicja: 0 }, true), false);
  assert.equal(zuzywaSztuke(undefined), false);
});

test("po rzucie ostatniej sztuki broń wychodzi z ręki, a łuk bez strzał zostaje", () => {
  assert.deepEqual(poZuzyciuSztuk({ amunicja: 5 }, 2, true), { "system.amunicja": 3 });
  assert.deepEqual(poZuzyciuSztuk({ amunicja: 2 }, 3, true), { "system.amunicja": 0, "system.zalozona": false });
  assert.deepEqual(poZuzyciuSztuk({ amunicja: 1 }, 1), { "system.amunicja": 0 });
});
