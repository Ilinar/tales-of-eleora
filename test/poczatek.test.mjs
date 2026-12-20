/** Atuty, które na początku gry dają albo zabierają pieniądze, rzeczy i umiejętności (module/rules/poczatek.mjs). */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { SYSTEM_ID } from "../module/config.mjs";
import { maPoczatek, sakiewkaPoczatkowa, limitZakupow, naSakiewke, zabieraRzecz, doPrzywrocenia } from "../module/rules/poczatek.mjs";
import { zakupy } from "../module/rules/zakupy.mjs";
import { poziomyStartowe, cofnijStartowe, kosztPostaci } from "../module/rules/rozwoj.mjs";
import { flagaPoczatku } from "../module/rules/plemie.mjs";
import { dokument, rozbierz } from "../tools/pola.mjs";

const p = (zmiany = {}) => ({ sakiewka: "", gryfy: 0, grosze: 0, zakupy: "", limitGryfow: 0, umiejetnosci: [], daje: [], zabiera: [], bezEkwipunku: false, ...zmiany });
const plik = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(new URL(`../content/${sciezka}`, import.meta.url), "utf8")));
const atut = nazwa => plik(`atuty/${nazwa}.md`).system.poczatek;
const naliczony = { [SYSTEM_ID]: { naliczone: true } };
const kmiec = { gryfy: 0, grosze: 20, limitGryfow: 5 };

test("sakiewka: ustaw przed dodaj w dowolnej kolejności, najniższe ustaw, nigdy poniżej zera", () => {
  const ustaw = p({ sakiewka: "ustaw", gryfy: 1 }), nizej = p({ sakiewka: "ustaw", grosze: 30 }), dodaj = p({ sakiewka: "dodaj", gryfy: 2 });
  assert.equal(sakiewkaPoczatkowa(kmiec, []), 20);
  assert.equal(sakiewkaPoczatkowa(null, [dodaj]), 200);
  assert.equal(sakiewkaPoczatkowa(kmiec, [ustaw, dodaj]), 300);
  assert.equal(sakiewkaPoczatkowa(kmiec, [dodaj, ustaw]), 300);
  assert.equal(sakiewkaPoczatkowa(kmiec, [ustaw, nizej]), 30);
  assert.equal(sakiewkaPoczatkowa(kmiec, [p({ sakiewka: "dodaj", gryfy: -1 })]), 0);
  assert.deepEqual(naSakiewke(350), { gryfy: 3, grosze: 50 });
});

test("kwota na zakupy: zero to nie to samo, co brak limitu", () => {
  assert.equal(limitZakupow(null, []), null);
  assert.equal(limitZakupow({ limitGryfow: 0 }, [p({ zakupy: "dodaj", limitGryfow: 20 })]), null);
  assert.equal(limitZakupow(kmiec, [p()]), 500);
  assert.equal(limitZakupow(kmiec, [p({ zakupy: "dodaj", limitGryfow: -10 })]), 0);
  const rzecz = { id: "a", name: "A", type: "przedmiot", system: { cena: "1 g", ilosc: 1 } };
  const bezGrosza = { id: "c", name: "Bez grosza", type: "cecha", system: { poczatek: atut("bez-grosza-przy-duszy") } };
  assert.deepEqual([zakupy([bezGrosza]).limit, zakupy([bezGrosza]).przekroczony, zakupy([bezGrosza, rzecz]).przekroczony], [0, false, true]);
  assert.equal(zakupy([rzecz]).przekroczony, false);
});

test("rzecz od atutu jest za darmo, a po utracie ekwipunku stanu kupiony nóż kosztuje", () => {
  const nazwa = "Nóż", system = { cena: "50 g", ilosc: 1 };
  const cecha = { id: "c", name: "Bękart", type: "cecha", system: { poczatek: p({ bezEkwipunku: true }) } };
  const stan = { id: "s", name: "Szlachta", type: "stan", system: { ekwipunek: [nazwa] }, flags: naliczony };
  assert.equal(zakupy([cecha, { id: "n", name: nazwa, type: "przedmiot", system, flags: flagaPoczatku("c") }]).suma, 0);
  assert.equal(zakupy([cecha, stan, { id: "n", name: nazwa, type: "przedmiot", system }]).suma, 50);
});

test("atut zabiera rzeczy po nazwie albo cały ekwipunek stanu, a po usunięciu wraca tylko to, co zabrał sam", () => {
  const noz = p({ zabiera: ["nóż", ""] }), wszystko = p({ bezEkwipunku: true });
  assert.equal(zabieraRzecz([noz], "Nóż", false), true);
  assert.equal(zabieraRzecz([noz], "Szabla", true), false);
  assert.equal(zabieraRzecz([wszystko], "Nóż", true), true);
  assert.equal(zabieraRzecz([wszystko], "Nóż", false), false, "rzeczy plemienia zostają");
  assert.deepEqual(doPrzywrocenia(["Nóż", "Szabla"], [], wszystko, [], true), ["Nóż", "Szabla"]);
  assert.deepEqual(doPrzywrocenia(["Nóż", "Szabla"], [], wszystko, [noz], true), ["Szabla"]);
  assert.deepEqual(doPrzywrocenia(["Nóż", "Nóż"], ["Nóż"], wszystko, [], true), ["Nóż"]);
  assert.deepEqual(doPrzywrocenia(["Nóż"], [], p({ daje: ["Nóż"] }), [], true), []);
});

test("umiejętność startowa z atutu jest darmowa dopiero, gdy atut jest naliczony", () => {
  const szabla = flags => ({ id: "c", name: "Szabla po dziadku", type: "cecha", system: { rodzaj: "pozytywna", koszt: 10, poczatek: atut("szabla-po-dziadku") }, flags });
  assert.deepEqual(poziomyStartowe([szabla(naliczony)]), { bronLekka: 2 });
  assert.deepEqual(poziomyStartowe([szabla()]), {});
  const umiejetnosci = { bronLekka: { poziom: 2 } };
  assert.equal(kosztPostaci({ umiejetnosci, przedmioty: [szabla(naliczony)] }).razem, 10);
  assert.ok(kosztPostaci({ umiejetnosci, przedmioty: [szabla()] }).razem > 10);
});

test("po usunięciu atutu wraca poziom umiejętności kupiony wcześniej za PD", () => {
  const um = { bronLekka: { poziom: 2 } }, zAtutu = [{ umiejetnosc: "bronLekka", poziom: 2 }];
  assert.deepEqual(cofnijStartowe(um, zAtutu, {}, { bronLekka: 1 }), { bronLekka: 1 });
  assert.deepEqual(cofnijStartowe(um, zAtutu, {}, { bronLekka: 2 }), {});
  assert.deepEqual(cofnijStartowe(um, zAtutu, {}, { bronLekka: 0 }), { bronLekka: 0 });
});

test("atuty z treści: majątek kmiecia, Siódmego Syna i Wydziedziczonego", () => {
  const szlachta = plik("stany/szlachta.md").system, stanKmiec = plik("stany/kmiec.md").system;
  const bekart = atut("bekart"), wydziedziczony = atut("wydziedziczony");
  assert.equal(sakiewkaPoczatkowa(szlachta, [bekart]), sakiewkaPoczatkowa(stanKmiec, []));
  assert.equal(limitZakupow(szlachta, [bekart]), limitZakupow(stanKmiec, []));
  assert.deepEqual(bekart.daje, stanKmiec.ekwipunek);
  assert.deepEqual(wydziedziczony.daje, [...stanKmiec.ekwipunek, "Szabla"]);
  assert.equal(limitZakupow(szlachta, [atut("siodmy-syn")]), 1000);
  assert.equal(limitZakupow(stanKmiec, [atut("bogaty")]), 2500);
  assert.equal(maPoczatek(p()), false);
  assert.equal(maPoczatek(undefined), false);
});

test("plik atutu: błędy w polu „poczatek” są po polsku", () => {
  const blad = (pola, wzor) => assert.throws(() => dokument("atuty/a.md", rozbierz(`---\ntyp: cecha\nnazwa: A\npoczatek:\n${pola}\n---\n`)), wzor);
  blad("  zloto: 5", /nieznane pole „zloto”/);
  blad("  gryfy: 5", /podaj też „sakiewka: dodaj”/);
  blad("  zakupy: dodaj", /podaj kwotę \(limitGryfow\)/);
  blad("  sakiewka: odejmij\n  gryfy: 1", /nieznana wartość „odejmij”/);
  blad("  daje: Szabla", /musi być listą/);
  blad("  daje:", /jest puste/);
});
