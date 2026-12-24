// Liczenie przez system: stan celu i własny stan, wynik ataku (partie 2.2 i 2.3 w docs/LICZENIE-STAN.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import { WARUNKI_GDY } from "../module/config.mjs";
import { pelneZatrucie } from "../module/rules/rany.mjs";
import { wlaczWarunki } from "../module/rules/atuty.mjs";

test("Gawędziarz: pełny poziom Zatrucia zaznacza pozycję w oknie testu", () => {
  assert.equal(pelneZatrucie({ wartosc: 6, max: 6 }), true);
  assert.equal(pelneZatrucie({ wartosc: 5, max: 6 }), false);
  assert.equal(pelneZatrucie({ wartosc: 0, max: 0 }), false);
  assert.equal(pelneZatrucie(undefined), false);
  assert.ok(WARUNKI_GDY.pelneZatrucie.postac);
  const e = [{ rodzaj: "pula", cel: "blef", wartosc: 2, zawsze: false, gdy: "pelneZatrucie" }];
  assert.equal(wlaczWarunki(e, { pelneZatrucie: true })[0].zawsze, true);
  assert.equal(wlaczWarunki(e, { pelneZatrucie: false })[0].zawsze, false);
});

import { LICZNIKI_ZDARZEN } from "../module/config.mjs";
import { dodajLiczbyPolozenia } from "../module/rules/polozenie.mjs";

test("Litania Palącego Wrogów: okno ataku wpisuje poziom Podpalenia celu", () => {
  assert.ok(LICZNIKI_ZDARZEN.podpalenieCelu.okno && LICZNIKI_ZDARZEN.podpalenieCelu.cel);
  const e = [{ rodzaj: "bron", cel: "obrazenia", wartosc: 1, zaKazde: "podpalenieCelu" }];
  assert.equal(dodajLiczbyPolozenia(e, { podpalenieCelu: 2 })[0].ile, 2);
  assert.equal(dodajLiczbyPolozenia(e, {})[0].ile, undefined);
});

import { spelniaWymaganie } from "../module/rules/wymagania-celu.mjs";

test("wymagaCelu: stan z poziomem i brak reakcji obronnej; bez danych „nie wiadomo”", () => {
  assert.equal(spelniaWymaganie("", 0, { stany: {} }), null);
  assert.equal(spelniaWymaganie("unieruchomienie", 0, { stany: { unieruchomienie: 1 } }), true);
  assert.equal(spelniaWymaganie("unieruchomienie", 0, { stany: {} }), false);
  assert.equal(spelniaWymaganie("unieruchomienie", 3, { stany: { unieruchomienie: 2 } }), false);
  assert.equal(spelniaWymaganie("unieruchomienie", 3, { stany: { unieruchomienie: 3 } }), true);
  assert.equal(spelniaWymaganie("unieruchomienie", 0, { stany: null }), null);
  assert.equal(spelniaWymaganie("bezReakcjiObronnej", 0, { obronyWTurze: 0 }), true);
  assert.equal(spelniaWymaganie("bezReakcjiObronnej", 0, { obronyWTurze: 1 }), false);
  assert.equal(spelniaWymaganie("bezReakcjiObronnej", 0, { obronyWTurze: null }), null);
});

import { warunkiCelowania } from "../module/rules/wymagania-celu.mjs";

test("lista akcji: 3 znaczniki Celowania i wskazany Zaskoczony albo bez Reakcji", () => {
  assert.deepEqual(warunkiCelowania([{ poziom: 2 }]), { przeciwnikZTrzemaCelowaniami: false });
  assert.equal(warunkiCelowania([{ poziom: 3 }]).przeciwnikZTrzemaCelowaniami, true);
  assert.equal(warunkiCelowania([], { stany: { zaskoczenie: 1 }, reakcje: 1 }).wskazanyZaskoczonyLubBezReakcji, true);
  assert.equal(warunkiCelowania([], { stany: {}, reakcje: 0 }).wskazanyZaskoczonyLubBezReakcji, true);
  assert.equal(warunkiCelowania([], { stany: {}, reakcje: 1 }).wskazanyZaskoczonyLubBezReakcji, false);
});

// Partia 2.3: wynik ataku.
import { wierszeStanowZAtutow } from "../module/rules/atuty.mjs";
import { poUdanymParowaniu, nakladaniePoTrafieniu, okazjeZeSceny, atakiOkazyjne, obrazeniaKietlicza } from "../module/rules/skrypty.mjs";

test("stan po trafieniu z efektu nakładanego: części z jednego źródła sumują poziomy (Płomienny Zamach)", () => {
  const efekty = [
    { rodzaj: "stan", cel: "podpalenie", wartosc: 1, zrodlo: "Płomienny Zamach", atak: "okazyjny" },
    { rodzaj: "stan", cel: "podpalenie", wartosc: 2, zrodlo: "Płomienny Zamach", atak: "okazyjny" },
    { rodzaj: "stan", cel: "powalenie", wartosc: 1, zrodlo: "Litania Łamacza Światów" }
  ];
  const okazyjny = wierszeStanowZAtutow(efekty, { okazyjny: true });
  assert.equal(okazyjny.length, 2);
  assert.equal(okazyjny.find(w => w.stanAtutu.id === "podpalenie").stanAtutu.poziom, 3);
  // Zwykły atak: bez pozycji z `atak: okazyjny`.
  assert.deepEqual(wierszeStanowZAtutow(efekty, {}).map(w => w.stanAtutu.id), ["powalenie"]);
  // Inny próg to osobna pozycja.
  const progi = wierszeStanowZAtutow([{ rodzaj: "stan", cel: "oszolomienie", zrodlo: "A", prog: 4 }, { rodzaj: "stan", cel: "oszolomienie", zrodlo: "A" }]);
  assert.equal(progi.length, 2);
});

test("Wyczucie Momentu: efekt na atakującego po każdym chybieniu, Wybicie tylko po Parowaniu", () => {
  const skrypty = [{ skrypt: "poChybieniu", zrodlo: "Wyczucie Momentu", id: "a" }, { skrypt: "poUdanymParowaniu", zrodlo: "Wybicie", id: "b" }];
  assert.deepEqual(poUdanymParowaniu(skrypty, { reakcja: "unik", trafienie: false }).map(s => s.id), ["a"]);
  assert.deepEqual(poUdanymParowaniu(skrypty, { reakcja: "parowanie", trafienie: false }).map(s => s.id), ["a", "b"]);
  assert.deepEqual(poUdanymParowaniu(skrypty, { reakcja: "unik", trafienie: true }), []);
});

test("Trucizna Kikimory i Bezpośrednie Trafienie: efekt cechy na karcie ataku", () => {
  const skrypty = [{ skrypt: "nalozPoZranieniu", zrodlo: "Trucizna Kikimory", id: "k" }, { skrypt: "nalozPoTrafieniuPreparatem", zrodlo: "Bezpośrednie Trafienie", id: "b" }];
  assert.deepEqual(nakladaniePoTrafieniu(skrypty), [{ skrypt: "nalozPoZranieniu", zrodlo: "Trucizna Kikimory", id: "k", fizyczne: true }]);
  assert.deepEqual(nakladaniePoTrafieniu(skrypty, { rzut: true }).map(s => s.id), ["k", "b"]);
});

test("Szansa i Karniak: Ataki Okazyjne postaci spoza ataku", () => {
  const szansa = { kto: "W", skrypty: [{ skrypt: "szansa", zrodlo: "Szansa" }], sojusznikAtakujacego: true, sojusznicyCelow: [false, true] };
  const karniak = { kto: "P", skrypty: [{ skrypt: "karniak", zrodlo: "Karniak" }], okrzykNaAtakujacym: true, sojusznikAtakujacego: false };
  const lista = okazjeZeSceny([szansa, karniak], { ileCelow: 2 });
  assert.deepEqual(lista[0].map(o => o.skrypt), ["szansa", "karniak"]);
  // Sojusznik Wichrzyciela jako cel: bez Szansy.
  assert.deepEqual(lista[1].map(o => o.skrypt), ["karniak"]);
  // Bez sojusznika atakującego i bez Okrzyku na atakującym: nic.
  assert.deepEqual(okazjeZeSceny([{ ...szansa, sojusznikAtakujacego: false }, { ...karniak, okrzykNaAtakujacym: false }], { ileCelow: 1 }), [[]]);
  // Szansa po trafieniu na cel, Karniak po chybieniu na atakującego.
  assert.deepEqual(atakiOkazyjne({}, [], true, { zeSceny: lista[0] }), [{ przeciw: "cel", zrodlo: "Szansa", kto: "W" }]);
  assert.deepEqual(atakiOkazyjne({}, [], false, { zeSceny: lista[0] }), [{ przeciw: "atakujacy", zrodlo: "Karniak", kto: "P" }]);
});

test("Kietlicz: 2 obrażenia za Przebicie, najwyżej 3 bijaki", () => {
  assert.equal(obrazeniaKietlicza(0), 0);
  assert.equal(obrazeniaKietlicza(2), 4);
  assert.equal(obrazeniaKietlicza(5), 6);
});
