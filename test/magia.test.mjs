import { test } from "node:test";
import assert from "node:assert/strict";
import {
  koncentracjaDoMocy, policzMagie, trudnoscZaklecia, pustaInkantacja, poTurzeMagii, poInkantacji, zmianyKoncaZaklecia,
  formaZTypuMagii, skutekZerwania, skutekNieudanej, leczenieMagiczne
} from "../module/rules/magia.mjs";
import { MAGIA } from "../module/config.mjs";

test("Trudność Inkantacji: Poziom zaklęcia za Wzmocnienie albo stała liczba", () => {
  const z = { trudnosc: 2, poziom: 3 };
  assert.equal(trudnoscZaklecia(z, 2, { tryb: "poziom" }), 8);
  assert.equal(trudnoscZaklecia(z, 2, { tryb: "stala", stala: 2 }), 6);
  assert.equal(trudnoscZaklecia(z, 0, { tryb: "stala", stala: 2 }), 2);
  assert.equal(trudnoscZaklecia(z, 2), 8, "domyślnie tryb ze strony zasad (MAGIA.wzmocnienie)");
  assert.equal(MAGIA.wzmocnienie, "poziom");
});

test("Koncentracja w Mocy: cała albo tylko kara poniżej 0", () => {
  assert.equal(koncentracjaDoMocy(3, "cala"), 3);
  assert.equal(koncentracjaDoMocy(-2, "cala"), -2);
  assert.equal(koncentracjaDoMocy(3, "ujemna"), 0);
  assert.equal(koncentracjaDoMocy(-2, "ujemna"), -2);
  assert.equal(koncentracjaDoMocy(2), 2, "domyślnie cała (strona zasad)");
});

test("policzMagie: premia Koncentracji z efektów wchodzi do Koncentracji i Mocy", () => {
  const s = {
    atrybuty: { wola: { pula: 3 }, intelekt: { pula: 2 } },
    umiejetnosci: { arkana: { poziom: 1, bonus: 0 } },
    magia: { atrybut: "intelekt", umiejetnosc: "arkana", atrybuty: [], bonusyMocy: [], mocMod: 0,
      atrybutKoncentracji: "wola", bonusyKoncentracji: [], koncentracjaMod: -1 }
  };
  policzMagie(s, { premiaKoncentracji: 2 });
  assert.equal(s.magia.koncentracja, 3 + 2 - 1);
  assert.equal(s.magia.koncentracjaWMocy, 4);
  assert.equal(s.magia.moc, 2 + 1 + 4);
});

test("koniec tury: bez zaklęcia albo po Inkantacji nic się nie dzieje", () => {
  assert.deepEqual(poTurzeMagii({ aktywna: false, koncentracja: 0 }), { spadek: 0, zerwanie: false });
  assert.deepEqual(poTurzeMagii({ aktywna: true, wTurze: true, koncentracja: 0 }), { spadek: 0, zerwanie: false });
});

test("koniec tury bez Inkantacji: Koncentracja spada, poniżej 0 zaklęcie jest zerwane", () => {
  assert.deepEqual(poTurzeMagii({ aktywna: true, wTurze: false, koncentracja: 1 }, 1), { spadek: 1, zerwanie: false });
  assert.deepEqual(poTurzeMagii({ aktywna: true, wTurze: false, koncentracja: 0 }, 1), { spadek: 1, zerwanie: true });
  assert.deepEqual(poTurzeMagii({ aktywna: true, koncentracja: -1 }, 1), { spadek: 1, zerwanie: true });
});

test("Inkantacja: kolejny krok tego samego zaklęcia, inne zaklęcie zrywa poprzednie", () => {
  const krok = n => ({ nazwa: n, sukcesy: 2 });
  const p1 = poInkantacji(pustaInkantacja(), { forma: "arkana", zrodlo: "f1", nazwa: "Kula", krok: krok("a") });
  assert.equal(p1.zerwij, false);
  assert.equal(p1.inkantacja.kroki.length, 1);
  assert.equal(p1.inkantacja.wTurze, true);
  const p2 = poInkantacji({ ...p1.inkantacja, wTurze: false, karta: 5 }, { forma: "arkana", zrodlo: "f1", nazwa: "Kula", krok: krok("b") });
  assert.equal(p2.zerwij, false);
  assert.deepEqual(p2.inkantacja.kroki.map(k => k.nazwa), ["a", "b"]);
  assert.equal(p2.inkantacja.karta, 5, "dane trwającego zaklęcia zostają");
  assert.equal(p2.inkantacja.wTurze, true);
  const p3 = poInkantacji(p2.inkantacja, { forma: "wiara", zrodlo: "m1", nazwa: "Modlitwa", krok: krok("c") });
  assert.equal(p3.zerwij, true);
  assert.deepEqual(p3.inkantacja.kroki.map(k => k.nazwa), ["c"]);
  assert.equal(p3.inkantacja.karta, 0);
});

test("koniec zaklęcia czyści Inkantację i Koncentrację, przy Dzikiej Magii także emocje", () => {
  const a = zmianyKoncaZaklecia("arkana");
  assert.deepEqual(a, { "system.magia.inkantacja": pustaInkantacja(), "system.magia.koncentracjaMod": 0 });
  const e = zmianyKoncaZaklecia("emocje");
  assert.deepEqual(e["system.magia.emocje"], { gniew: 0, smutek: 0, strach: 0, radosc: 0 });
});

test("forma prostego zaklęcia z pola „Typ magii”", () => {
  assert.equal(formaZTypuMagii("Arkana"), "arkana");
  assert.equal(formaZTypuMagii("Wiara"), "wiara");
  assert.equal(formaZTypuMagii("Dzika Magia"), "emocje");
  assert.equal(formaZTypuMagii("Nekromancja"), "");
  assert.equal(formaZTypuMagii(""), "");
});

test("skutek Zerwania według formy", () => {
  assert.deepEqual(skutekZerwania("arkana"), { obrazenia: { wartosc: 3, typ: "fizyczne", nieuniknione: true }, stan: null, wybuch: false });
  assert.deepEqual(skutekZerwania("wiara"), { obrazenia: null, stan: { stan: "zmeczenie", poziom: 1 }, wybuch: false });
  assert.deepEqual(skutekZerwania("emocje"), { obrazenia: null, stan: null, wybuch: true });
  assert.equal(skutekZerwania("proste"), null);
  assert.equal(skutekZerwania(""), null);
});

test("nieudana Inkantacja: Arkana daje obrażenia za brakujące sukcesy, Wiara i emocje zrywają", () => {
  assert.deepEqual(skutekNieudanej("arkana", 2), { zerwanie: false, obrazenia: 2 * MAGIA.arkana.obrazeniaZaBrak });
  assert.deepEqual(skutekNieudanej("wiara", 2), { zerwanie: true, obrazenia: 0 });
  assert.deepEqual(skutekNieudanej("emocje", 1), { zerwanie: true, obrazenia: 0 });
  assert.deepEqual(skutekNieudanej("", 3), { zerwanie: false, obrazenia: 0 });
});

test("Magiczne Leczenie: najpierw Fizyczne, limit sumy równy Zdrowiu", () => {
  assert.deepEqual(leczenieMagiczne({ max: 10, magia: 0, fizyczne: 2, obuchowe: 3 }, 4), { fizyczne: 0, obuchowe: 1, magia: 4, wyleczone: 4 });
  assert.deepEqual(leczenieMagiczne({ max: 10, magia: 8, fizyczne: 5, obuchowe: 0 }, 4), { fizyczne: 3, obuchowe: 0, magia: 10, wyleczone: 2 });
  assert.deepEqual(leczenieMagiczne({ max: 10, magia: 10, fizyczne: 5, obuchowe: 0 }, 4).wyleczone, 0);
  assert.deepEqual(leczenieMagiczne({ max: 10, magia: 0, fizyczne: 1, obuchowe: 0 }, 4), { fizyczne: 0, obuchowe: 0, magia: 1, wyleczone: 1 },
    "suma rośnie tylko o to, co naprawdę wyleczono");
});

test("Ofiarowanie z ramki Kapłana dostaje własne działanie (spacja w pogrubieniu nie przeszkadza)", async () => {
  const { zdolnosciZHtml, WYWOLANIA_ZDOLNOSCI } = await import("../module/rules/zdolnosci.mjs");
  const [z] = zdolnosciZHtml("<blockquote><p><strong>Ofiarowanie </strong>(akcja Interakcji)<br>Koncentracja rośnie o 2.</p></blockquote>");
  assert.equal(z.nazwa, "Ofiarowanie");
  assert.equal(z.koszt.rodzaj, "akcja");
  assert.equal(WYWOLANIA_ZDOLNOSCI[z.nazwa], "ofiarowanie");
});
