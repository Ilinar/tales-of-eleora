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
import { jedenZGrupy } from "../module/rules/atuty.mjs";
import { rozstrzygnijZamiany, scalWariantyRzutu, tylkoWybranyAtak, wybranoRzut, sumaPuli } from "../module/rules/pule.mjs";
import { bronRzutu } from "../module/rules/rzut.mjs";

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
