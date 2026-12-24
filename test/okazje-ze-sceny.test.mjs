// Ataki Okazyjne postaci spoza ataku: Zawiązanie Walką, Odpowiedz strzałem!, Dobijający strzał (partia 4.10k w docs/PODRECZNIK-STAN.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { SKRYPTY_ATUTOW } from "../module/config.mjs";
import { okazjeZeSceny, bronPrzeladowana, atakiOkazyjne, DOBIJAJACY_STRZAL_METRY, SKRYPTY_OKAZJI_ZE_SCENY } from "../module/rules/skrypty.mjs";

const TRESC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const tresc = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, sciezka), "utf8")));
const s = (skrypt, zrodlo = skrypt) => ({ skrypt, zrodlo });

test("Zawiązanie Walką: tylko Akcja ataku, postać obok atakującego, z Zasłoną i nie jest celem", () => {
  const p = { kto: "Actor.o", skrypty: [s("zawiazanieWalka", "Zawiązanie Walką")], obokAtakujacego: true, zaslona: true, celem: [false, false] };
  assert.deepEqual(okazjeZeSceny([p], { akcjaAtaku: true, ileCelow: 2 }),
    [[{ skrypt: "zawiazanieWalka", zrodlo: "Zawiązanie Walką", kto: "Actor.o" }], [{ skrypt: "zawiazanieWalka", zrodlo: "Zawiązanie Walką", kto: "Actor.o" }]]);
  assert.deepEqual(okazjeZeSceny([p], { akcjaAtaku: false, ileCelow: 1 }), [[]], "Atak Okazyjny to nie Akcja");
  assert.deepEqual(okazjeZeSceny([{ ...p, zaslona: false }], { akcjaAtaku: true, ileCelow: 1 }), [[]]);
  assert.deepEqual(okazjeZeSceny([{ ...p, obokAtakujacego: null }], { akcjaAtaku: true, ileCelow: 1 }), [[]], "bez mapy nie wiadomo");
  assert.deepEqual(okazjeZeSceny([{ ...p, celem: [true, false] }], { akcjaAtaku: true, ileCelow: 2 }), [[], []], "atakują ją samą");
});

test("Odpowiedz strzałem!: atakujący Oznaczony przez postać z przeładowaną bronią, także gdy atakuje ją samą", () => {
  const p = { kto: "Actor.s", skrypty: [s("odpowiedzStrzalem")], oznaczylAtakujacego: true, przeladowana: true, celem: [true] };
  assert.equal(okazjeZeSceny([p], { ileCelow: 1 })[0][0].skrypt, "odpowiedzStrzalem");
  assert.deepEqual(okazjeZeSceny([{ ...p, przeladowana: false }], { ileCelow: 1 }), [[]]);
  assert.deepEqual(okazjeZeSceny([{ ...p, oznaczylAtakujacego: false }], { ileCelow: 1 }), [[]]);
});

test("Dobijający strzał: cel w promieniu 10 m od postaci z przeładowaną bronią, poza nią samą", () => {
  const p = { kto: "Actor.z", skrypty: [s("dobijajacyStrzal")], przeladowana: true, celem: [false, true, false, false],
    metryDoCelow: [DOBIJAJACY_STRZAL_METRY, 2, 11, null] };
  const w = okazjeZeSceny([p], { ileCelow: 4 });
  assert.deepEqual(w.map(x => x.length), [1, 0, 0, 0]);
  assert.deepEqual(okazjeZeSceny([{ ...p, kto: "" }], { ileCelow: 1 }), [[]], "bez postaci nic");
});

test("Przeładowana broń: bez Przeładowania albo naładowana", () => {
  assert.equal(bronPrzeladowana([]), false);
  assert.equal(bronPrzeladowana([{ przeladowanie: 0 }]), true);
  assert.equal(bronPrzeladowana([{ przeladowanie: 1, naladowana: false }]), false);
  assert.equal(bronPrzeladowana([{ przeladowanie: 1, naladowana: false }, { przeladowanie: 2, naladowana: true }]), true);
});

test("Przyciski na karcie: Zawiązanie i Odpowiedz na atakującego zawsze, Dobijający na cel po trafieniu", () => {
  const zeSceny = [{ skrypt: "zawiazanieWalka", zrodlo: "Zawiązanie Walką", kto: "Actor.o" },
    { skrypt: "odpowiedzStrzalem", zrodlo: "Odpowiedz strzałem!", kto: "Actor.s" },
    { skrypt: "dobijajacyStrzal", zrodlo: "Dobijający strzał", kto: "Actor.z" }];
  assert.deepEqual(atakiOkazyjne({}, [], false, { zeSceny }), [
    { przeciw: "atakujacy", zrodlo: "Zawiązanie Walką", kto: "Actor.o" },
    { przeciw: "atakujacy", zrodlo: "Odpowiedz strzałem!", kto: "Actor.s" }]);
  assert.deepEqual(atakiOkazyjne({}, [], true, { zeSceny }).at(-1), { przeciw: "cel", zrodlo: "Dobijający strzał", kto: "Actor.z" });
  assert.deepEqual(atakiOkazyjne({}, [], true), [], "bez okazji ze sceny bez zmian");
});

test("Skrypty są w konfiguracji i w treści na właściwych poziomach", () => {
  for (const k of SKRYPTY_OKAZJI_ZE_SCENY) assert.ok(SKRYPTY_ATUTOW[k], k);
  assert.equal(tresc("archetypy/wojownik/obronca.md").system.poziomy[2].skrypt, "zawiazanieWalka");
  assert.equal(tresc("archetypy/strzelec/strzelec-wyborowy.md").system.poziomy[1].skrypt, "odpowiedzStrzalem");
  assert.equal(tresc("archetypy/strzelec/zwiadowca.md").system.poziomy[2].skrypt, "dobijajacyStrzal");
});

test("Zawiązanie i Dobijający nie dają przycisku przeciw sojusznikowi", () => {
  const skrypty = [{ skrypt: "zawiazanieWalka", zrodlo: "Zawiązanie Walką" }, { skrypt: "dobijajacyStrzal", zrodlo: "Dobijający strzał" }];
  const p = { kto: "Actor.o", skrypty, celem: [false], obokAtakujacego: true, zaslona: true, przeladowana: true, metryDoCelow: [5] };
  assert.equal(okazjeZeSceny([p], { akcjaAtaku: true, ileCelow: 1 })[0].length, 2, "przeciwnik atakuje przeciwnika");
  assert.deepEqual(okazjeZeSceny([{ ...p, sojusznikAtakujacego: true }], { akcjaAtaku: true, ileCelow: 1 })[0].map(x => x.skrypt),
    ["dobijajacyStrzal"], "atakuje sojusznik: bez Zawiązania");
  assert.deepEqual(okazjeZeSceny([{ ...p, sojusznicyCelow: [true] }], { akcjaAtaku: true, ileCelow: 1 })[0].map(x => x.skrypt),
    ["zawiazanieWalka"], "trafiony sojusznik: bez Dobijającego");
});

test("Zasięg broni z mapy: Odpowiedz strzałem! i Dobijający strzał tylko w zasięgu, bez mapy jak dotąd", () => {
  const odp = { kto: "Actor.s", skrypty: [s("odpowiedzStrzalem")], oznaczylAtakujacego: true, przeladowana: true, celem: [false], zasieg: 20 };
  assert.equal(okazjeZeSceny([{ ...odp, metryDoAtakujacego: 20 }], { ileCelow: 1 })[0].length, 1, "na granicy zasięgu");
  assert.deepEqual(okazjeZeSceny([{ ...odp, metryDoAtakujacego: 21 }], { ileCelow: 1 }), [[]], "atakujący dalej niż zasięg");
  assert.equal(okazjeZeSceny([{ ...odp, metryDoAtakujacego: null }], { ileCelow: 1 })[0].length, 1, "bez mapy przycisk jest");
  assert.equal(okazjeZeSceny([{ ...odp, zasieg: null, metryDoAtakujacego: 99 }], { ileCelow: 1 })[0].length, 1, "broń bez liczby zasięgu");
  const dob = { kto: "Actor.z", skrypty: [s("dobijajacyStrzal")], przeladowana: true, celem: [false, false], zasieg: 5, metryDoCelow: [5, 8] };
  assert.deepEqual(okazjeZeSceny([dob], { ileCelow: 2 }).map(x => x.length), [1, 0], "trafiony w 10 m, ale poza zasięgiem broni");
});

test("Wystawienie po trafieniu Atakiem Okazyjnym: przycisk dla postaci obok trafionego", () => {
  assert.deepEqual(atakiOkazyjne({ okazyjny: true, wystawienie: "Wystawienie" }, [], true),
    [{ przeciw: "cel", zrodlo: "Wystawienie", obok: true }]);
  assert.deepEqual(atakiOkazyjne({ okazyjny: true, wystawienie: "Wystawienie" }, [], false), [], "chybienie bez przycisku");
});
