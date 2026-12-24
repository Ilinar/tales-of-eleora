// Atak z Zaskoczenia, flanka i Oznaczenie z przebiegu walki (partia 4.10j w docs/PODRECZNIK-STAN.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { SKRYPTY_ATUTOW } from "../module/config.mjs";
import { zapiszZdarzenia, warunekPamieci, ileZdarzen, potrzebujePamieci, zdarzenieUzycia, kluczTury, kluczRundy } from "../module/rules/pamiec.mjs";
import { zrodlaZPrzebiegu, skryptyPrzebiegu, pozycjaZaskoczenia, pamiecTowarzysza, zdarzeniaAtakuNaCele, zdarzenieAtakuNa,
  kluczCelu, oznaczenieZKrwawienia } from "../module/rules/zaskoczenie.mjs";
import { poAtaku, dodajCelowanie } from "../module/rules/celowanie.mjs";
import { naTymPolu } from "../module/rules/polozenie.mjs";

const TRESC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const tura = (turn, round = 1) => { const w = { id: "w", round, turn, started: true }; return { tura: kluczTury(w), runda: kluczRundy(w) }; };
/** Funkcje warunku i licznika pamięci dla klucza tury (jak actor.warunekZdarzen i actor.licznikZdarzen). */
const zPamieci = (pamiec, k) => ({ warunek: w => warunekPamieci(pamiec, k, w), licznik: (z, okres) => ileZdarzen(pamiec, z, okres, k) });
const s = (skrypt, zrodlo = skrypt) => ({ skrypt, zrodlo });
const A = { aktor: "Actor.a", token: "Scene.s.Token.a", nazwa: "A" };
const B = { aktor: "Actor.b", token: "Scene.s.Token.b", nazwa: "B" };

test("Cios znikąd: pierwszy atak w każdej turze; drugi już nie; poza walką nie wiadomo", () => {
  const k1 = tura(1);
  let p = { walka: "w" };
  const ocena = (pamiec, k) => zrodlaZPrzebiegu([s("ciosZnikad", "Cios znikąd")], { ...zPamieci(pamiec, k), cele: [A] });
  assert.deepEqual(ocena(p, k1), [{ zrodlo: "Cios znikąd", cele: [true] }]);
  p = zapiszZdarzenia(p, ["atak"], k1);
  assert.deepEqual(ocena(p, k1)[0].cele, [false]);
  assert.deepEqual(ocena(p, tura(2))[0].cele, [true], "następna tura (także cudza): znowu pierwszy atak");
  assert.deepEqual(zrodlaZPrzebiegu([s("ciosZnikad")], { cele: [A] })[0].cele, [null]);
  assert.equal(potrzebujePamieci([], [s("ciosZnikad")]), true, "postać z Ciosem znikąd zapisuje zdarzenia");
});

test("Zaskakujący Cios: tylko atak z ramki Grad Ciosów, bez pamięci", () => {
  const zbir = [s("zaskakujacyCios", "Zaskakujący Cios")];
  assert.deepEqual(zrodlaZPrzebiegu(zbir, { zdolnosc: "Grad Ciosów ", cele: [A, B] }), [{ zrodlo: "Zaskakujący Cios", cele: [true, true] }]);
  assert.deepEqual(zrodlaZPrzebiegu(zbir, { zdolnosc: "Brudne Sztuczki", cele: [A] }), []);
  assert.deepEqual(zrodlaZPrzebiegu(zbir, { cele: [A] }), [], "zwykły atak");
});

test("Przewaga: Bronią Improwizowaną po Zgarnięciu w tej turze", () => {
  const k = tura(1);
  const awanturnik = [s("przewaga", "Przewaga")];
  let p = { walka: "w" };
  assert.deepEqual(zrodlaZPrzebiegu(awanturnik, { ...zPamieci(p, k), improwizowana: true, cele: [A] })[0].cele, [false]);
  p = zapiszZdarzenia(p, [zdarzenieUzycia("Zgarnięcie")], k);
  assert.deepEqual(zrodlaZPrzebiegu(awanturnik, { ...zPamieci(p, k), improwizowana: true, cele: [A] })[0].cele, [true]);
  assert.deepEqual(zrodlaZPrzebiegu(awanturnik, { ...zPamieci(p, k), improwizowana: false, cele: [A] }), [], "inna broń: bez pozycji");
  assert.deepEqual(zrodlaZPrzebiegu(awanturnik, { ...zPamieci(p, tura(2)), improwizowana: true, cele: [A] })[0].cele, [false], "w następnej turze już nie");
});

test("Niespodziewany Strzał: cele jeszcze nie atakowane w tej walce; zapis atak@<cel>", () => {
  const k = tura(1);
  assert.equal(kluczCelu({ token: "T" }), "T");
  assert.deepEqual(zdarzeniaAtakuNaCele([A, B, A, { nazwa: "bez celu" }]), [zdarzenieAtakuNa("Actor.a"), zdarzenieAtakuNa("Actor.b")]);
  let p = zapiszZdarzenia({ walka: "w" }, ["atak", ...zdarzeniaAtakuNaCele([A])], k);
  const snajper = [s("niespodziewanyStrzal", "Niespodziewany Strzał")];
  assert.deepEqual(zrodlaZPrzebiegu(snajper, { ...zPamieci(p, tura(5, 3)), cele: [A, B] })[0].cele, [false, true], "cała walka, nie tura");
  assert.deepEqual(zrodlaZPrzebiegu(snajper, { cele: [A] })[0].cele, [null], "poza walką");
  const poz = pozycjaZaskoczenia(zrodlaZPrzebiegu(snajper, { ...zPamieci(p, k), cele: [A, B] }));
  assert.deepEqual([poz.aktywne, [...poz.bez]], [true, [0]], "A broni się zwykle, B jak Zaskoczony");
});

test("Błyskawiczne Natarcie: pierwszy atak po akcji, także w następnej turze; drugi już nie", () => {
  const k = tura(1);
  const turak = [s("blyskawiczneNatarcie", "Błyskawiczne Natarcie")];
  const ocena = (p, kk = k) => zrodlaZPrzebiegu(turak, { ...zPamieci(p, kk), cele: [A] })[0].cele[0];
  let p = zapiszZdarzenia({ walka: "w" }, ["atak"], k);
  assert.equal(ocena(p), false);
  p = zapiszZdarzenia(p, [zdarzenieUzycia("Błyskawiczne Natarcie")], k);
  assert.equal(ocena(p), true);
  assert.equal(ocena(p, tura(2)), true, "okres: walka");
  p = zapiszZdarzenia(p, ["atak"], k);
  assert.equal(ocena(p), false);
});

test("Lot śmierci i Skrycie: skrypty właściciela w ataku towarzysza, warunek z pamięci towarzysza", () => {
  const wlasciciel = { nazwa: "Ola", skrypty: [s("lotSmierci", "Lot śmierci"), s("skrycie", "Skrycie"), s("ciosZnikad", "Cios znikąd")] };
  const skrypty = skryptyPrzebiegu([s("lotSmierci", "własny")], [wlasciciel]);
  assert.deepEqual(skrypty.map(x => x.zrodlo), ["Lot śmierci (Ola)", "Skrycie (Ola)"], "własny skrypt „dla towarzysza” i Cios znikąd właściciela się nie liczą");
  assert.equal(pamiecTowarzysza(wlasciciel.skrypty), true);
  assert.equal(pamiecTowarzysza([s("ciosZnikad")]), false);
  const k = tura(1);
  let p = zapiszZdarzenia({ walka: "w" }, [zdarzenieUzycia("Pikuj"), zdarzenieUzycia("Broń się")], k);
  const ocena = (pp, kk) => zrodlaZPrzebiegu(skrypty, { ...zPamieci(pp, kk), cele: [A] }).map(x => x.cele[0]);
  assert.deepEqual(ocena(p, k), [true, true]);
  assert.deepEqual(ocena(p, tura(2)), [true, false], "Skrycie tylko w tej samej turze, Lot śmierci do następnego ataku");
  p = zapiszZdarzenia(p, ["atak"], k);
  assert.deepEqual(ocena(p, k), [false, false], "po ataku towarzysza");
});

test("pozycja „Atak z Zaskoczenia”: cel broni się zwykle, gdy wszystkie źródła mówią „nie”; bez wiedzy zostaje", () => {
  assert.equal(pozycjaZaskoczenia([]), null);
  const cios = c => ({ zrodlo: "Cios w Plecy", cele: c });
  const znikad = c => ({ zrodlo: "Cios znikąd", cele: c });
  let p = pozycjaZaskoczenia([cios([false, true])]);
  assert.deepEqual([p.aktywne, [...p.bez], p.zrodlo], [true, [0], "Cios w Plecy"]);
  p = pozycjaZaskoczenia([cios([false, false]), znikad([true, true])]);
  assert.deepEqual([p.aktywne, [...p.bez], p.zrodlo], [true, [], "Cios znikąd"], "pierwszy atak w turze bez flanki");
  p = pozycjaZaskoczenia([cios([null]), znikad([false])]);
  assert.deepEqual([p.aktywne, [...p.bez], p.zrodlo], [false, [], "Cios w Plecy, Cios znikąd"], "bez mapy: do zaznaczenia na wszystkich");
  p = pozycjaZaskoczenia([cios([false]), znikad([false])]);
  assert.deepEqual([p.aktywne, [...p.bez]], [false, [0]]);
});

test("Mordercze strzały: Krwawiący cel liczy się jako Oznaczony, a po ataku zostaje mu 1 Celowanie", () => {
  const skrypty = [s("morderczeStrzaly", "Mordercze strzały")];
  assert.equal(oznaczenieZKrwawienia(skrypty, true)?.zrodlo, "Mordercze strzały");
  assert.equal(oznaczenieZKrwawienia(skrypty, false), null);
  assert.equal(oznaczenieZKrwawienia([], true), null);
  const lista = dodajCelowanie([], A, { ile: 3 });
  assert.equal(poAtaku(lista, A, { oznaczony: true })[0].poziom, 1);
  assert.equal(poAtaku(lista, A).length, 0, "bez Krwawienia wpis znika");
  assert.equal(poAtaku(poAtaku(lista, A, { oznaczony: true }), A, { oznaczony: true })[0].poziom, 1);
});

test("Wężowa Flanka: żeton towarzysza na polu właściciela", () => {
  const t = (x, y, w = 1) => ({ x, y, w, h: w });
  const kwadrat = { typ: "kwadrat" };
  assert.equal(naTymPolu(t(2, 2), t(2, 2), kwadrat), true);
  assert.equal(naTymPolu(t(2, 2), t(1, 1, 2), kwadrat), true, "duży żeton zakrywa pole");
  assert.equal(naTymPolu(t(2, 2), t(3, 2), kwadrat), false, "obok to nie to samo pole");
  assert.equal(naTymPolu(t(2, 2), t(2.2, 2), { typ: "brak" }), true);
  assert.equal(naTymPolu(t(2, 2), t(3, 2), { typ: "brak" }), false);
});

test("treść: skrypty 4.10j stoją na swoich poziomach i są znane", () => {
  const skryptyPoziomu = (plik, nr) => {
    const p = dokument(plik, rozbierz(fs.readFileSync(path.join(TRESC, plik), "utf8"))).system.poziomy[nr - 1];
    return [...(p.skrypty ?? []).map(x => x.skrypt), p.skrypt].filter(Boolean);
  };
  const oczekiwane = [["lotr/_archetyp.md", 10, "ciosZnikad"], ["lotr/awanturnik.md", 8, "przewaga"], ["lotr/zbir.md", 8, "zaskakujacyCios"],
    ["strzelec/snajper.md", 10, "niespodziewanyStrzal"], ["kawalerzysta/turak.md", 5, "blyskawiczneNatarcie"],
    ["wladca-bestii/sokolnik.md", 8, "lotSmierci"], ["wladca-bestii/zmijolap.md", 4, "skrycie"], ["wladca-bestii/zmijolap.md", 7, "wezowaFlanka"],
    ["strzelec/stalomiot.md", 10, "morderczeStrzaly"]];
  for (const [plik, nr, skrypt] of oczekiwane) {
    assert.ok(skryptyPoziomu(`archetypy/${plik}`, nr).includes(skrypt), `${plik}: ${skrypt}`);
    assert.ok(SKRYPTY_ATUTOW[skrypt], skrypt);
  }
  // Nazwy zdarzeń w warunkach muszą pasować do nazw ramek i Komend w treści (zdarzenieUzycia).
  assert.equal(SKRYPTY_ATUTOW.przewaga.zaskoczenie.pamiec.po, zdarzenieUzycia("Zgarnięcie"));
  assert.equal(SKRYPTY_ATUTOW.blyskawiczneNatarcie.zaskoczenie.pamiec.po, zdarzenieUzycia("Błyskawiczne Natarcie"));
  assert.equal(SKRYPTY_ATUTOW.lotSmierci.zaskoczenie.pamiec.po, zdarzenieUzycia("Pikuj"));
  assert.equal(SKRYPTY_ATUTOW.skrycie.zaskoczenie.pamiec.po, zdarzenieUzycia("Broń się"));
});

test("Zaskoczenie z warunku celu: Nagły Atak, Rozwiązanie, Sowia Pułapka, Srebrny Księżyc", () => {
  const s = (skrypt, zrodlo = skrypt) => ({ skrypt, zrodlo });
  // Nagły Atak: tylko Atak Okazyjny.
  assert.deepEqual(zrodlaZPrzebiegu([s("naglyAtak")]), []);
  assert.deepEqual(zrodlaZPrzebiegu([s("naglyAtak")], { okazyjny: true }).map(z => z.cele), [[true]]);
  // Rozwiązanie: cel Unieruchomiony; bez aktora „nie wiadomo”.
  const cele = [{ aktor: "a", stany: { unieruchomienie: 1 } }, { aktor: "b", stany: {} }, { token: "t", stany: null }];
  assert.deepEqual(zrodlaZPrzebiegu([s("rozwiazanie")], { cele })[0].cele, [true, false, null]);
  // Sowia Pułapka: po Zasłonie w twojej ostatniej turze i cel obok; bez pamięci walki albo mapy „nie wiadomo”.
  const obok = [{ aktor: "a", obok: true }, { aktor: "b", obok: false }, { aktor: "c", obok: null }];
  assert.deepEqual(zrodlaZPrzebiegu([s("sowiaPulapka")], { warunek: () => true, cele: obok })[0].cele, [true, false, null]);
  assert.deepEqual(zrodlaZPrzebiegu([s("sowiaPulapka")], { warunek: () => false, cele: obok })[0].cele, [false, false, false]);
  assert.deepEqual(zrodlaZPrzebiegu([s("sowiaPulapka")], { cele: obok })[0].cele, [null, false, null]);
  assert.equal(SKRYPTY_ATUTOW.sowiaPulapka.zaskoczenie.pamiec.okres, "wlasnaTura");
  // Srebrny Księżyc (skrypt broni): cel użył Zasłony.
  assert.deepEqual(zrodlaZPrzebiegu([s("srebrnyKsiezyc")], { cele: [{ aktor: "a", zaslania: true }, { aktor: "b", zaslania: false }] })[0].cele, [true, false]);
  // Taniec Śmierci: pierwszy atak po tej akcji w walce.
  assert.equal(SKRYPTY_ATUTOW.taniecSmierci.zaskoczenie.pamiec.po, zdarzenieUzycia("Taniec Śmierci"));
  assert.equal(pozycjaZaskoczenia(zrodlaZPrzebiegu([s("rozwiazanie", "Rozwiązanie")], { cele })).aktywne, true);
});
