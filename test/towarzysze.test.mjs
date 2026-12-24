import { test } from "node:test";
import assert from "node:assert/strict";
import {
  uuidSwiata, aktorSwiata, dodajTowarzysza, usunTowarzysza, wlascicieleTowarzysza, stronyWiezi, bezWlasnosci, kosztWiezi,
  policzAtakKomendy, pozycjePrzeczucia, kluczWiezi, odnowicSmierc, partnerzyWiezi, efektyOdWlascicieli, efektyRzutu,
  osieroceniWlasciciele, maCeche, CECHA_SMIERCI, TYGODNIE_BEZ_TOWARZYSZA
} from "../module/rules/towarzysze.mjs";
import { dlaTowarzysza } from "../module/config.mjs";

const postac = (id, towarzysze = [], reszta = {}) => ({ id, uuid: `Actor.${id}`, name: id, system: { towarzysze, ...reszta } });
const bestia = id => ({ id, uuid: `Actor.${id}`, name: id, system: {} });
/** Atrapa game.actors: get po id i contents. */
const kolekcja = aktorzy => ({ get: id => aktorzy.find(a => a.id === id), contents: aktorzy });

test("uuid aktora świata: żeton powiązany to ten sam aktor, niepowiązany to osobna bestia, kompendium przy swoim", () => {
  // Aktor żetonu powiązanego jest aktorem świata (isToken: false).
  assert.equal(uuidSwiata({ id: "w1", uuid: "Actor.w1" }), "Actor.w1");
  // Żeton niepowiązany (np. wrogi Wilk z tego samego wzoru) nie jest aktorem świata.
  assert.equal(uuidSwiata({ id: "w1", uuid: "Scene.s.Token.t.Actor.w1", isToken: true }), "Scene.s.Token.t.Actor.w1");
  const swiat = bestia("w1");
  const zeton = { id: "w1", uuid: "Scene.s.Token.t.Actor.w1", isToken: true };
  assert.equal(aktorSwiata(zeton, kolekcja([swiat])), zeton);
  assert.equal(aktorSwiata({ id: "w1" }, kolekcja([swiat])), swiat);
  assert.equal(uuidSwiata({ id: "w1", uuid: "Compendium.x.y.Actor.w1", pack: "x.y" }), "Compendium.x.y.Actor.w1");
});

test("lista towarzyszy: bez powtórzeń, usuwanie jednego", () => {
  assert.deepEqual(dodajTowarzysza([], "Actor.a"), ["Actor.a"]);
  assert.deepEqual(dodajTowarzysza(["Actor.a"], "Actor.a"), ["Actor.a"]);
  assert.deepEqual(dodajTowarzysza(["Actor.a"], ""), ["Actor.a"]);
  assert.deepEqual(dodajTowarzysza(undefined, "Actor.b"), ["Actor.b"]);
  assert.deepEqual(usunTowarzysza(["Actor.a", "Actor.b"], "Actor.a"), ["Actor.b"]);
});

test("więź: postać widzi swoich towarzyszy, bestia swoich właścicieli; towarzysze jednego pana nie są połączeni", () => {
  const p = postac("p", ["Actor.w1", "Actor.w2"]);
  const q = postac("q", ["Actor.w1"]);
  const aktorzy = [p, q, bestia("w1"), bestia("w2")];
  assert.deepEqual(wlascicieleTowarzysza("Actor.w1", aktorzy).map(a => a.id), ["p", "q"]);
  assert.deepEqual(stronyWiezi(p, aktorzy), ["Actor.w1", "Actor.w2"]);
  assert.deepEqual(stronyWiezi(aktorzy[2], aktorzy), ["Actor.p", "Actor.q"]);
  assert.deepEqual(stronyWiezi(aktorzy[3], aktorzy), ["Actor.p"]);
  assert.deepEqual(stronyWiezi(postac("x"), aktorzy), []);
});

test("partnerzy więzi: żeton niepowiązany nie ma więzi, usunięty towarzysz odpada", () => {
  const p = postac("p", ["Actor.w1", "Actor.usuniety"]);
  const w1 = bestia("w1");
  const aktorzy = kolekcja([p, w1]);
  assert.deepEqual(partnerzyWiezi(p, aktorzy), [{ uuid: "Actor.w1", nazwa: "w1" }]);
  // Żeton niepowiązany z tym samym id (wrogi Wilk z wzoru towarzysza): bez więzi.
  assert.deepEqual(partnerzyWiezi({ id: "w1", uuid: "Scene.s.Token.t.Actor.w1", isToken: true, system: {} }, aktorzy), []);
  assert.deepEqual(partnerzyWiezi(null, aktorzy), []);
});

test("prawa do towarzysza: gracze postaci bez praw właściciela bestii, MG pominięty", () => {
  const uzytkownicy = [{ id: "g1", isGM: false }, { id: "g2", isGM: false }, { id: "mg", isGM: true }];
  assert.deepEqual(bezWlasnosci({ g1: 3, mg: 3 }, {}, uzytkownicy), ["g1"]);
  assert.deepEqual(bezWlasnosci({ g1: 3 }, { g1: 3 }, uzytkownicy), []);
  // „default”: wszyscy gracze są właścicielami bestii.
  assert.deepEqual(bezWlasnosci({ g1: 3, g2: 3 }, { default: 3 }, uzytkownicy), []);
  assert.deepEqual(bezWlasnosci({ default: 3 }, { g2: 3 }, uzytkownicy), ["g1"]);
  // Obserwator postaci nie potrzebuje praw do bestii.
  assert.deepEqual(bezWlasnosci({ g1: 2 }, {}, uzytkownicy), []);
});

test("koszt więzi: Trudność × 5 PD, za mało Zwierząt to tylko ostrzeżenie", () => {
  assert.deepEqual(kosztWiezi(3, 3), { pd: 15, zaMaloZwierzat: false });
  assert.deepEqual(kosztWiezi(4, 2), { pd: 20, zaMaloZwierzat: true });
  assert.deepEqual(kosztWiezi(undefined, 0), { pd: 0, zaMaloZwierzat: false });
});

test("Atakuj: jeden atak z Komendy na turę, nowa tura liczy od zera, poza walką nic", () => {
  let r = policzAtakKomendy(null, "c:1:0", "Atakuj");
  assert.equal(r.ile, 1);
  r = policzAtakKomendy(r.zapis, "c:1:0", "Atakuj");
  assert.equal(r.ile, 2);
  assert.equal(policzAtakKomendy(r.zapis, "c:1:0", "Psi Atak").ile, 1);
  assert.equal(policzAtakKomendy(r.zapis, "c:1:1", "Atakuj").ile, 1);
  assert.deepEqual(policzAtakKomendy(r.zapis, "", "Atakuj"), { ile: 0, zapis: null });
});

test("Przeczucie w oknie obrony: Intuicja każdego właściciela, który zna tę Komendę", () => {
  const wlasciciel = (name, intuicja, atuty) => ({ name, system: { atuty, atrybuty: { intuicja: { pula: intuicja } } } });
  const przeczucie = { rodzaj: "komenda", cel: "przeczucie", nazwa: "Przeczucie", zrodlo: "Władca Bestii" };
  assert.deepEqual(pozycjePrzeczucia([
    wlasciciel("A", 3, [przeczucie, przeczucie]),
    wlasciciel("B", 2, [{ rodzaj: "komenda", cel: "atak", nazwa: "Atakuj" }]),
    wlasciciel("C", 0, [przeczucie])
  ]), [{ nazwa: "Przeczucie", wlasciciel: "A", wartosc: 3 }]);
});

test("efekty dla towarzysza: okno rzutu bestii dostaje efekty właścicieli, „× poziom” z puli właściciela", () => {
  const umiejetnosci = { sterowanie: { poziom: 3 } };
  const atrybuty = { intuicja: { pula: 4 } };
  const pazury = { rodzaj: "bron", cel: "penetracja", wartosc: 2, zawsze: false, towarzysz: "rzut", zrodlo: "Pazury" };
  const sterowanie = { rodzaj: "pula", cel: "bieganie", wartosc: 1, naPoziom: "sterowanie", towarzysz: "rzut", zrodlo: "Wyczucie Sterowania" };
  const napiecie = { rodzaj: "statystyka", cel: "pancerz", wartosc: 2, towarzysz: "bronSie", zrodlo: "Napięcie" };
  const p = { id: "p", uuid: "Actor.p", name: "Ala", type: "postac", system: { towarzysze: ["Actor.w"], umiejetnosci, atrybuty,
    atuty: [], atutyTowarzysza: [pazury, sterowanie, napiecie] } };
  const w = { id: "w", uuid: "Actor.w", name: "Kot", type: "bestia", system: { atuty: [{ rodzaj: "pula", cel: "atak", wartosc: 1, zrodlo: "Własna" }] } };
  const aktorzy = kolekcja([p, w]);
  assert.deepEqual(efektyOdWlascicieli([p], "rzut"), [
    { rodzaj: "bron", cel: "penetracja", wartosc: 2, zawsze: false, zrodlo: "Pazury (Ala)" },
    { rodzaj: "pula", cel: "bieganie", wartosc: 3, naPoziom: "", zrodlo: "Wyczucie Sterowania (Ala)" }]);
  assert.deepEqual(efektyOdWlascicieli([p], "bronSie").map(e => [e.cel, e.wartosc]), [["pancerz", 2]]);
  assert.deepEqual(efektyRzutu(w, aktorzy).map(e => e.zrodlo), ["Własna", "Pazury (Ala)", "Wyczucie Sterowania (Ala)"]);
  // Żeton niepowiązany z tym samym id: tylko własne efekty. Postać i bestia bez właściciela też.
  assert.equal(efektyRzutu({ ...w, uuid: "Scene.s.Token.t.Actor.w", isToken: true }, aktorzy).length, 1);
  assert.deepEqual(efektyRzutu(p, aktorzy), []);
  assert.equal(efektyRzutu({ ...w, id: "x" }, aktorzy).length, 1);
  assert.equal(efektyRzutu(w, null).length, 1);
});

test("więź: klucz przycisku liczy się z uuid i rodzaju; ogłoszona śmierć wraca dopiero po uleczeniu", () => {
  assert.equal(kluczWiezi("Actor.p", false), "Actor.p:wiez");
  assert.equal(kluczWiezi("Actor.p", true), "Actor.p:smierc");
  // Zdjęcie stanu „martwy” przy Zdrowiu ≤ 0 (przełączanie wiersza karty rany): śmierć zostaje ogłoszona.
  assert.equal(odnowicSmierc({ ogloszona: true, martwy: false, zdrowie: 0 }), false);
  assert.equal(odnowicSmierc({ ogloszona: true, martwy: true, zdrowie: 5 }), false);
  assert.equal(odnowicSmierc({ ogloszona: true, martwy: false, zdrowie: 3 }), true);
  assert.equal(odnowicSmierc({ ogloszona: false, martwy: false, zdrowie: 3 }), false);
});

test("śmierć towarzysza: Osowiały dostają tylko właściciele, śmierć właściciela nie daje nic", () => {
  const ala = postac("ala", ["Actor.wilk", "Actor.kot"]);
  const ola = postac("ola", ["Actor.wilk"]);
  const wilk = bestia("wilk"), kot = bestia("kot");
  const aktorzy = kolekcja([ala, ola, wilk, kot]);
  assert.deepEqual(osieroceniWlasciciele(wilk, aktorzy), [{ uuid: "Actor.ala", nazwa: "ala" }, { uuid: "Actor.ola", nazwa: "ola" }]);
  assert.deepEqual(osieroceniWlasciciele(ala, aktorzy), [], "właściciel nie jest niczyim towarzyszem");
  // Żeton niepowiązany z tego samego wzoru (wrogi Wilk) nie jest towarzyszem.
  assert.deepEqual(osieroceniWlasciciele({ id: "wilk", uuid: "Scene.s.Token.t.Actor.wilk", isToken: true }, aktorzy), []);
  // Żeton powiązany to ten sam aktor świata.
  assert.deepEqual(osieroceniWlasciciele({ id: "kot", uuid: "Actor.kot" }, aktorzy).map(p => p.uuid), ["Actor.ala"]);
  assert.deepEqual(osieroceniWlasciciele(null, aktorzy), []);
  assert.equal(CECHA_SMIERCI, "Osowiały");
  assert.equal(TYGODNIE_BEZ_TOWARZYSZA, 2);
});

test("cecha Osowiały nie dochodzi drugi raz", () => {
  assert.equal(maCeche([{ type: "cecha", name: "Osowiały" }]), true);
  assert.equal(maCeche([{ type: "efekt", name: "Osowiały" }, { type: "cecha", name: "Lęk" }]), false);
  assert.equal(maCeche(), false);
});

test("efekt dla towarzysza tylko przy pasującym rodzaju: stare pole po zmianie rodzaju działa u właściciela", () => {
  assert.equal(dlaTowarzysza({ rodzaj: "pula", towarzysz: "rzut" }), true);
  assert.equal(dlaTowarzysza({ rodzaj: "statystyka", towarzysz: "bronSie" }), true);
  assert.equal(dlaTowarzysza({ rodzaj: "limit", towarzysz: "rzut" }), false);
  assert.equal(dlaTowarzysza({ rodzaj: "statystyka", towarzysz: "rzut" }), false);
  assert.equal(dlaTowarzysza({ rodzaj: "pula", towarzysz: "" }), false);
});

test("Władca Bestii według strony: Szybkie Komendy od 1, Trening Obronny od 2, Wyraźna Komenda od 4; Osowiały obniża Intuicję", async () => {
  const fs = await import("node:fs");
  const { dokument, rozbierz } = await import("../tools/pola.mjs");
  const tresc = p => dokument(p, rozbierz(fs.readFileSync(new URL(`../content/${p}`, import.meta.url), "utf8")));
  const wb = tresc("archetypy/wladca-bestii/_archetyp.md").system;
  const nazwy = wb.poziomy.map(p => p.nazwa);
  assert.deepEqual(nazwy.slice(0, 4), ["Zwierzęcy Towarzysz", "Trening Obronny", "Trening Towarzysza", "Wyraźna Komenda"]);
  const naPoziomie = n => wb.poziomy[n - 1].efekty;
  assert.deepEqual(naPoziomie(1).filter(e => e.rodzaj === "komenda").map(e => e.nazwa), ["Atakuj", "Ruszaj", "Broń się", "Przeczucie", "Teraz", "Znikaj"]);
  assert.ok(naPoziomie(2).some(e => e.rodzaj === "ulga" && e.cel === "szybkaKomenda"));
  assert.deepEqual(naPoziomie(4).map(e => [e.rodzaj, e.cel, e.wartosc, e.zawsze, e.towarzysz]),
    [["pula", "atak", 1, false, "rzut"], ["pula", "test", 1, false, "rzut"]]);
  const os = tresc("atuty/osowialy.md");
  assert.equal(os.name, CECHA_SMIERCI);
  assert.equal(os.system.rodzaj, "negatywna");
  assert.deepEqual(os.system.efekty.map(e => [e.rodzaj, e.cel, e.wartosc]), [["poziomAtrybutu", "intuicja", -1]]);
});
