// Ulga dla akcji podstawowych (partia 4.10f w docs/PODRECZNIK-STAN.md): Napad, Odruch, Zawsze w Ruchu, Brudne Sztuczki,
// Barania Szarża, Szybka Zasłona, Czmychnięcie i Trofeum z Jelenia.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { ulgiKosztu, zdarzeniaDzialania } from "../module/rules/ulgi.mjs";
import { zapiszZdarzenia, ileZdarzen, warunekPamieci, kluczTury, kluczRundy } from "../module/rules/pamiec.mjs";

const TRESC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const tresc = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, sciezka), "utf8")));
const zZrodlem = (efekty, zrodlo) => efekty.map(e => ({ ...e, zrodlo }));
const ruch = [{ cel: "zdolnosc", nazwa: "Ruch", grupa: "podstawowe" }, { cel: "akcja", nazwa: "Ruch" }];
const walka = { id: "w", round: 1, turn: 0, started: true };
const klucze = { tura: kluczTury(walka), runda: kluczRundy(walka) };

/** Ulgi Ruchu przy danej pamięci walki (jak actor.licznikZdarzen i actor.warunekZdarzen). */
const ulgiRuchu = (efekty, pamiec, co = ruch, koszt = "akcja") => ulgiKosztu(efekty, co, koszt,
  (z, okres) => ileZdarzen(pamiec, z, okres, klucze), (w, przed) => warunekPamieci(pamiec, klucze, w, przed));

test("podstawowa akcja to „akcja” o swojej nazwie: zapis w pamięci i dopasowanie tylko po nazwie", () => {
  assert.deepEqual(zdarzeniaDzialania([{ cel: "akcja", nazwa: "Ruch" }]), ["akcja", "akcja:ruch"]);
  const ulga = { rodzaj: "ulga", cel: "akcja", nazwa: "Ruch", koszt: "bezAkcji", zrodlo: "Z" };
  assert.equal(ulgiKosztu([ulga], [{ cel: "akcja", nazwa: "Interakcja" }]).length, 0);
  assert.equal(ulgiKosztu([{ ...ulga, nazwa: "" }], ruch).length, 0);
  // Ulga „zdolnosc” o nazwie Ruch nie dotyczy podstawowej akcji (tylko zdolności archetypów i typów).
  assert.equal(ulgiKosztu([{ ...ulga, cel: "zdolnosc" }], ruch).length, 0);
  assert.equal(ulgiKosztu([ulga], ruch)[0].auto, true);
});

test("Napad: pierwszy Ruch w walce sam, potem po każdym nokaucie z pytaniem o koszt", () => {
  const efekty = zZrodlem(tresc("plemiona/kharowie.md").system.efekty.filter(e => e.rodzaj === "ulga"), "Kharowie");
  assert.deepEqual(efekty.map(e => [e.cel, e.nazwa, e.koszt, e.okres ?? "", e.gdy ?? ""]),
    [["akcja", "Ruch", "bezAkcji", "walka", ""], ["akcja", "Ruch", "bezAkcji", "", "poNokaucie"]]);
  let p = { walka: "w" };
  // Pierwszy Ruch w walce: darmowy bez pytania; ulgi po nokaucie jeszcze nie ma.
  let u = ulgiRuchu(efekty, p);
  assert.deepEqual(u.map(x => [x.auto, x.pytaj, x.wykorzystana]), [[true, false, false]]);
  p = zapiszZdarzenia(p, zdarzeniaDzialania(ruch), klucze);
  u = ulgiRuchu(efekty, p);
  assert.deepEqual(u.map(x => [x.auto, x.wykorzystana]), [[false, true]]);
  // Nokaut: następny Ruch darmowy, z pytaniem; po tym Ruchu znowu zwykły.
  p = zapiszZdarzenia(p, ["nokaut"], klucze);
  u = ulgiRuchu(efekty, p);
  assert.deepEqual(u.find(x => x.auto)?.pytaj, true);
  p = zapiszZdarzenia(p, zdarzeniaDzialania(ruch), klucze);
  assert.equal(ulgiRuchu(efekty, p).some(x => x.auto), false);
});

test("Odruch, Napad i Odruch z pochodzenia Rzeczniaków: Interakcja i Ruch z opcją", () => {
  assert.deepEqual(tresc("plemiona/mazowie.md").system.efekty.filter(e => e.rodzaj === "ulga").map(e => [e.nazwa, e.okres ?? "", e.gdy ?? ""]),
    [["Interakcja", "walka", ""], ["Interakcja", "", "poNokaucie"]]);
  const opcje = tresc("plemiona/rzeczniacy.md").system.wybory[0].opcje;
  const ulgiOpcji = nazwa => opcje.find(o => o.nazwa === nazwa).efekty.filter(e => e.rodzaj === "ulga").map(e => [e.nazwa, e.okres ?? "", e.gdy ?? ""]);
  assert.deepEqual(ulgiOpcji("Napad (Khar)"), [["Ruch", "walka", ""], ["Ruch", "", "poNokaucie"]]);
  assert.deepEqual(ulgiOpcji("Odruch (Mazar)"), [["Interakcja", "walka", ""], ["Interakcja", "", "poNokaucie"]]);
});

test("zdolności z ulgą akcji: Zawsze w Ruchu, Brudne Sztuczki, Barania Szarża, Szybka Zasłona, Czmychnięcie, Trofeum", () => {
  const poziom = (sciezka, nr) => tresc(sciezka).system.poziomy[nr - 1].efekty.filter(e => e.rodzaj === "ulga");
  const opis = e => [e.cel, e.nazwa, e.koszt, e.okres ?? "", e.zawsze];
  assert.deepEqual(poziom("archetypy/herold/wichrzyciel.md", 9).map(opis), [["akcja", "Ruch", "bezAkcji", "tura", true]]);
  assert.deepEqual(poziom("archetypy/lotr/zbir.md", 3).map(opis), [["akcja", "Brudne Sztuczki", "bezReakcji", "", true]]);
  assert.deepEqual(poziom("archetypy/lotr/rzezimieszek.md", 4).map(opis), [["akcja", "Odskok", "bezReakcji", "", false]]);
  const zbrojny = tresc("archetypy/wojownik/zbrojny.md").system.poziomy[6].efekty;
  assert.deepEqual(zbrojny.map(opis), [["akcja", "Zasłona", "reakcja", "", true]]);
  // Zasłona za Reakcję to wybór: pytanie o koszt, bez zaznaczenia.
  const [szybka] = ulgiKosztu(zZrodlem(zbrojny, "Szybka Zasłona"), [{ cel: "akcja", nazwa: "Zasłona" }], "akcja");
  assert.deepEqual([szybka.koszt, szybka.warunkowa, szybka.auto], ["reakcja", true, false]);
  const baran = tresc("archetypy/alchemik/mazari.md").system.drogi.find(d => d.nazwa === "Baran").poziomy.find(p => p.poziom === 3).efekty;
  assert.deepEqual(baran.map(opis), [["akcja", "Brudne Sztuczki", "bezReakcji", "", false]]);
  const trofeum = tresc("przedmioty/trofeum-z-jelenia.md").system.efekty;
  assert.deepEqual(trofeum.map(opis), [["akcja", "Odskok", "bezReakcji", "walka", true]]);
  const odskok = [{ cel: "akcja", nazwa: "Odskok" }];
  assert.equal(ulgiKosztu(zZrodlem(trofeum, "T"), odskok, "reakcja")[0].auto, true);
  assert.equal(ulgiKosztu(zZrodlem(trofeum, "T"), odskok, "reakcja", () => 1)[0].wykorzystana, true);
});
