// Premie dla sojuszników, kary u przeciwnika i Ataki Okazyjne innych postaci (partie 2.3–2.5 w docs/PODRECZNIK-STAN.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { wartosciUzywajacego, koniecPrzyUzyciu, ktoOdlicza } from "../module/rules/efekty-czasowe.mjs";
import {
  koniecZeSkryptow, zaslonaPrzyZdolnosci, poZaslonie, celowanieOdInnych, wierszeObronyPrzeciw, okazjeObroncy, atakiOkazyjne,
  PREMIA_POJEDYNKU
} from "../module/rules/skrypty.mjs";
import { sasiedniCzlonkowie } from "../module/rules/towarzysze.mjs";
import { wynikCelu } from "../module/czat/karty.mjs";

const TRESC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const tresc = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, sciezka), "utf8")));
const skrypt = (s, zrodlo = s) => ({ skrypt: s, zrodlo, id: "" });

test("skrypty i efekty nakładane z partii 2.3–2.5 są na właściwych poziomach treści", () => {
  const poziom = (plik, n) => tresc(plik).system.poziomy[n - 1];
  const obronca = n => poziom("archetypy/wojownik/obronca.md", n);
  assert.equal(obronca(1).czasowy.efekty[0].naPoziom, "parowanie");
  assert.equal(obronca(1).czasowy.koniec, "turaBiezaca");
  assert.equal(obronca(8).czasowy.efekty[0].naPoziom, "zaslonaPolowa");
  assert.equal(obronca(8).skrypt, "poZaslonie");
  assert.equal(obronca(10).skrypt, "mistrzowskaObrona");
  assert.equal(poziom("archetypy/kawalerzysta/elear.md", 4).skrypt, "poZaslonie");
  assert.equal(poziom("archetypy/kawalerzysta/elear.md", 4).czasowy.efekty[0].naPoziom, "zaslona");
  assert.equal(poziom("archetypy/strzelec/zwiadowca.md", 2).skrypt, "wspolneOznaczenie");
  assert.equal(poziom("archetypy/wladca-bestii/sokolnik.md", 1).skrypt, "celowanieTowarzysza");
  assert.equal(poziom("archetypy/wladca-bestii/mistrz-stada.md", 4).skrypt, "taktykaObronna");
  assert.equal(poziom("archetypy/wladca-bestii/mistrz-stada.md", 8).skrypt, "kontratak");
  assert.equal(poziom("archetypy/wladca-bestii/treser.md", 9).skrypt, "treningTowarzysza");
  assert.equal(poziom("archetypy/wojownik/fechmistrz.md", 8).skrypt, "pojedynek");
  assert.equal(poziom("archetypy/wojownik/zbrojny.md", 6).skrypt, "bezpieczneRozbicie");
  assert.equal(poziom("archetypy/wojownik/zbrojny.md", 4).czasowy.efekty[0].naPoziom, "zaslona");
  assert.equal(poziom("archetypy/lotr/zabojca.md", 10).skrypt, "niewyczuwalnaObecnosc");
  assert.equal(poziom("archetypy/lotr/rzezimieszek.md", 9).skrypt, "wystawienie");
  const medyk = n => poziom("archetypy/alchemik/medyk-bojowy.md", n);
  assert.equal(medyk(4).czasowy.efekty[0].rosnie, true);
  assert.equal(medyk(7).czasowy.efekty[0].naPoziom, "intelekt");
  assert.equal(tresc("atuty/bezpieczny-splot.md").system.skrypt, "bezpiecznySplot");
  const przeczucie = tresc("atuty/pomocne-przeczucie.md").system;
  assert.equal(przeczucie.skrypt, "pomocnePrzeczucie");
  assert.equal(przeczucie.czasowy.efekty[0].naPoziom, "intuicja");
});

test("Parowanie i Zasłona używającego tylko w efekcie nakładanym", () => {
  const typ = efekty => dokument("archetypy/x/y.md", { naglowek: { typ: "typ", nazwa: "Y", archetyp: "X", efekty }, opis: "## Poziom 1 – A\n\nA." });
  assert.throws(() => typ([{ odPoziomu: 1, pula: "obrona", wartosc: 1, naPoziom: "parowanie" }]), /naPoziom/);
  const atut = c => dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X", czasowy: c }, opis: "" });
  assert.equal(atut({ efekty: [{ statystyka: "obrona", wartosc: 1, naPoziom: "zaslona" }] }).system.czasowy.efekty[0].naPoziom, "zaslona");
  assert.throws(() => atut({ efekty: [{ bron: "obrazenia", wartosc: 1, naPoziom: "parowanie" }] }), /naPoziom/);
});

test("wartości używającego: Parowanie, Zasłona, połowa Zasłony w górę, Pancerz i Odporność", () => {
  assert.deepEqual(wartosciUzywajacego({ parowanie: { wartosc: 3 }, zaslona: { wartosc: 5 }, pancerz: { wartosc: 2 } }), { parowanie: 3, zaslona: 5, zaslonaPolowa: 3, pancerz: 2, odpornosc: 0 });
  assert.deepEqual(wartosciUzywajacego({}), { parowanie: 0, zaslona: 0, zaslonaPolowa: 0, pancerz: 0, odpornosc: 0 });
});

test("koniec bieżącej tury liczy postać, która ma turę; inne końce bez zmian", () => {
  assert.deepEqual(koniecPrzyUzyciu("turaBiezaca", "A", "B"), { koniec: "turaUzywajacego", liczy: "B" });
  assert.deepEqual(koniecPrzyUzyciu("turaBiezaca", "A", ""), { koniec: "turaUzywajacego", liczy: "A" });
  assert.deepEqual(koniecPrzyUzyciu("nastepnaTuraUzywajacego", "A", "B"), { koniec: "nastepnaTuraUzywajacego", liczy: "A" });
  assert.deepEqual(ktoOdlicza({ koniec: "turaBiezaca", uzywajacy: "B" }, ["A", "B"]), { kto: "B", moment: "koniec" });
});

test("Mistrzowska Obrona i Bezpieczne Rozbicie działają tylko przy swojej zdolności", () => {
  const s = [skrypt("mistrzowskaObrona", "Mistrzowska Obrona"), skrypt("bezpieczneRozbicie", "Bezpieczne Rozbicie"), skrypt("poZaslonie", "Bezpieczeństwo")];
  assert.equal(koniecZeSkryptow(s, "Obrona"), "nastepnaTuraUzywajacego");
  assert.equal(koniecZeSkryptow(s, "Rozbicie"), null);
  assert.equal(zaslonaPrzyZdolnosci(s, "Rozbicie").zrodlo, "Bezpieczne Rozbicie");
  assert.equal(zaslonaPrzyZdolnosci(s, "Obrona"), null);
  assert.deepEqual(poZaslonie(s).map(x => x.zrodlo), ["Bezpieczeństwo"]);
});

test("Wspólny Cel: Celowanie właściciela dla towarzysza (z limitem), Oznaczenie Zwiadowcy jako 1 Celowanie", () => {
  const sokolnik = { nazwa: "Ala", skrypty: [skrypt("celowanieTowarzysza", "Wspólny Cel")], wpis: { poziom: 3 }, wlasciciel: true };
  assert.deepEqual(celowanieOdInnych([sokolnik], { wlasne: 1, limit: 3 }), [{ zrodlo: "Wspólny Cel", kto: "Ala", poziom: 2 }]);
  assert.deepEqual(celowanieOdInnych([sokolnik], { wlasne: 3, limit: 3 }), []);
  assert.deepEqual(celowanieOdInnych([{ ...sokolnik, wlasciciel: false }]), []);
  const zwiadowca = { nazwa: "Ola", skrypty: [skrypt("wspolneOznaczenie", "Wspólny Cel")], wpis: { poziom: 1, oznaczenie: true } };
  assert.deepEqual(celowanieOdInnych([zwiadowca, { ...zwiadowca, nazwa: "Ewa" }]), [{ zrodlo: "Wspólny Cel", kto: "Ola", poziom: 1 }]);
  assert.deepEqual(celowanieOdInnych([zwiadowca], { wlasne: 1 }), []);
  assert.deepEqual(celowanieOdInnych([{ ...zwiadowca, wpis: { poziom: 1 } }]), []);
});

test("Pojedynek przy Parowaniu i Niewyczuwalna obecność w oknie obrony", () => {
  const poj = { skryptyObroncy: [skrypt("pojedynek", "Pojedynek")], celowanie: 2 };
  assert.deepEqual(wierszeObronyPrzeciw({ ...poj, reakcja: "parowanie" }),
    [{ etykieta: "Pojedynek", wartosc: 2 * PREMIA_POJEDYNKU, atut: true, pojedynek: 2 }]);
  assert.deepEqual(wierszeObronyPrzeciw({ ...poj, reakcja: "unik" }), []);
  const niew = { skryptyAtakujacego: [skrypt("niewyczuwalnaObecnosc", "Niewyczuwalna obecność")], reakcja: "obrona", intuicja: 3, atakujacy: "Cień" };
  assert.deepEqual(wierszeObronyPrzeciw({ ...niew, zaskoczony: true }),
    [{ etykieta: "Niewyczuwalna obecność (Cień)", wartosc: -3, atut: true, aktywne: true, bezIntuicji: true }]);
  assert.equal(wierszeObronyPrzeciw(niew)[0].aktywne, false);
  assert.deepEqual(wierszeObronyPrzeciw({ ...niew, intuicja: 0 }), []);
});

test("Ataki Okazyjne innych: Wystawienie, Kontratak i Trening Towarzysza", () => {
  const okazje = okazjeObroncy([skrypt("kontratak", "Kontratak")], [[skrypt("kontratak", "Kontratak"), skrypt("treningTowarzysza", "Trening")]]);
  assert.deepEqual(okazje, [{ skrypt: "kontratak", zrodlo: "Kontratak" }, { skrypt: "treningTowarzysza", zrodlo: "Trening" }]);
  assert.deepEqual(okazjeObroncy([skrypt("treningTowarzysza")]), []);
  assert.deepEqual(atakiOkazyjne({}, okazje, true), [{ przeciw: "atakujacy", zrodlo: "Kontratak" }]);
  // Trening Towarzysza osobno: jego przycisk sprawdza, czy klikający stoi obok towarzysza (`obok`).
  assert.deepEqual(atakiOkazyjne({ okazyjny: true }, okazje, false), [{ przeciw: "atakujacy", zrodlo: "Kontratak" }, { przeciw: "atakujacy", zrodlo: "Trening", obok: true }]);
  assert.deepEqual(atakiOkazyjne({ okazyjny: true, wystawienie: "Wystawienie" }, [], true), [{ przeciw: "cel", zrodlo: "Wystawienie", obok: true }]);
  assert.deepEqual(atakiOkazyjne({ okazyjny: true, wystawienie: "Wystawienie" }, [], false), []);
  assert.deepEqual(atakiOkazyjne({ wystawienie: "Wystawienie" }, [], true), []);
});

test("karta ataku podaje Ataki Okazyjne po obronie", () => {
  const karta = { atak: { bron: { obrazenia: 4, typ: "fizyczne", rodzaje: [] }, efekty: { okazyjny: true, wystawienie: "Wystawienie" }, cele: [] } };
  const obrona = { sukcesy: 0, pancerz: 0, odpornosc: 0, ochrona: {}, reakcja: "obrona", okazje: [{ skrypt: "kontratak", zrodlo: "Kontratak" }] };
  assert.deepEqual(wynikCelu(karta, { obrona }, { sukcesy: 3 }).okazje,
    [{ przeciw: "cel", zrodlo: "Wystawienie", obok: true }, { przeciw: "atakujacy", zrodlo: "Kontratak" }]);
  assert.equal(wynikCelu({ atak: { ...karta.atak, efekty: {} } }, { obrona: { ...obrona, okazje: [] } }, { sukcesy: 3 }).okazje, undefined);
});

test("Taktyka Obronna: towarzysze z żetonem obok wybranego", () => {
  const pole = (x, y) => ({ x, y, w: 1, h: 1 });
  const inni = [{ uuid: "a", pola: [pole(1, 0)] }, { uuid: "b", pola: [pole(3, 0)] }, { uuid: "c", pola: [pole(1, 1)] }];
  assert.deepEqual(sasiedniCzlonkowie([pole(0, 0)], inni), ["a", "c"]);
  assert.deepEqual(sasiedniCzlonkowie([], inni), []);
});
