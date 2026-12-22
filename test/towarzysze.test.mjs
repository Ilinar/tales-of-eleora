import { test } from "node:test";
import assert from "node:assert/strict";
import {
  uuidSwiata, dodajTowarzysza, usunTowarzysza, wlascicieleTowarzysza, stronyWiezi, bezWlasnosci, kosztWiezi,
  policzAtakKomendy, pozycjePrzeczucia, partnerzyWiezi, efektyOdWlascicieli, efektyRzutu
} from "../module/rules/towarzysze.mjs";

const postac = (id, towarzysze = [], reszta = {}) => ({ id, uuid: `Actor.${id}`, name: id, system: { towarzysze, ...reszta } });
const bestia = id => ({ id, uuid: `Actor.${id}`, name: id, system: {} });
/** Atrapa game.actors: get po id i contents. */
const kolekcja = aktorzy => ({ get: id => aktorzy.find(a => a.id === id), contents: aktorzy });

test("uuid aktora świata: żeton niepowiązany to ta sama bestia, kompendium zostaje przy swoim", () => {
  assert.equal(uuidSwiata({ id: "w1", uuid: "Scene.s.Token.t.Actor.w1" }), "Actor.w1");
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

test("partnerzy więzi: żeton niepowiązany liczy się jak aktor świata, usunięty towarzysz odpada", () => {
  const p = postac("p", ["Actor.w1", "Actor.usuniety"]);
  const w1 = bestia("w1");
  const aktorzy = kolekcja([p, w1]);
  assert.deepEqual(partnerzyWiezi(p, aktorzy), [{ uuid: "Actor.w1", nazwa: "w1" }]);
  // Aktor żetonu: inny uuid, ten sam id.
  assert.deepEqual(partnerzyWiezi({ id: "w1", uuid: "Scene.s.Token.t.Actor.w1", system: {} }, aktorzy), [{ uuid: "Actor.p", nazwa: "p" }]);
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
  // Żeton niepowiązany: ten sam id. Postać i bestia bez właściciela mają tylko własne efekty.
  assert.equal(efektyRzutu({ ...w, uuid: "Scene.s.Token.t.Actor.w" }, aktorzy).length, 3);
  assert.deepEqual(efektyRzutu(p, aktorzy), []);
  assert.equal(efektyRzutu({ ...w, id: "x" }, aktorzy).length, 1);
  assert.equal(efektyRzutu(w, null).length, 1);
});
