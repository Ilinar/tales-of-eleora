import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  pasujeZawezenie, efektyZaklecia, wierszeInkantacji, darmoweZWierszy, zachowujeKoncentracje, obnizkaPoziomu, poziomPoObnizce, obszarZaklecia, obszarZKopii, kluczObszaru
} from "../module/rules/magia-zdolnosci.mjs";
import { limitRozladowania } from "../module/rules/emocje.mjs";
import { przedmiotyPoziomow, naprawDanePrzedmiotow } from "../module/rules/rozwoj.mjs";
import { maZawsze, maNaPoziom, maZawezenieZaklec, efektStaly, MAGIA } from "../module/config.mjs";
import { maSytuacje } from "../module/rules/atuty.mjs";
import { bezLiczby } from "../module/rules/efekty-czasowe.mjs";
import { dokument, rozbierz } from "../tools/pola.mjs";

const ink = (cel, e = {}) => ({ rodzaj: "inkantacja", cel, wartosc: 1, zawsze: true, zrodlo: "Atut", ...e });

test("zawężenie: forma, grupa (bez względu na wielkość liter), rodzaj i nazwa zaklęcia muszą pasować razem", () => {
  const slowo = { forma: "arkana", nazwa: "Wyłączenie", grupy: ["wolne", "intencja"], rodzajZaklecia: "kinetyczne" };
  assert.equal(pasujeZawezenie({}, slowo), true);
  assert.equal(pasujeZawezenie({ forma: "arkana", grupa: "Wolne" }, slowo), true);
  assert.equal(pasujeZawezenie({ forma: "wiara" }, slowo), false);
  assert.equal(pasujeZawezenie({ grupa: "projekcja" }, slowo), false);
  assert.equal(pasujeZawezenie({ rodzajZaklecia: "iluzji" }, slowo), false);
  assert.equal(pasujeZawezenie({ zaklecie: "wyłączenie" }, slowo), true);
  assert.equal(pasujeZawezenie({ forma: "arkana", zaklecie: "Inne" }, slowo), false);
});

test("efekty zaklęcia: niepasujące zawężenie odpada, a naPoziom w inkantacji i Trudności liczy się przed oknem", () => {
  const efekty = [
    ink("wzmocnienie", { forma: "wiara", grupa: "inwokacja" }),
    ink("poziom", { rodzajZaklecia: "iluzji" }),
    ink("wzmocnienie", { naPoziom: "intuicja" }),
    { rodzaj: "trudnosc", cel: "magia", wartosc: 1, naPoziom: "intuicja" },
    { rodzaj: "pula", cel: "magia", wartosc: 1, naPoziom: "intuicja" },
    { rodzaj: "pula", cel: "atak", wartosc: 2 }
  ];
  const w = efektyZaklecia(efekty, { forma: "wiara", grupy: ["inwokacja"], rodzajZaklecia: "ognia" }, { intuicja: 3 });
  assert.equal(w.length, 5);
  assert.equal(w[0].wartosc, 1);
  assert.deepEqual([w[1].wartosc, w[1].naPoziom], [3, ""]);
  assert.deepEqual([w[2].wartosc, w[2].naPoziom], [3, ""]);
  // Kości do puli liczą naPoziom same (rules/atuty.mjs), więc tu zostają bez zmian.
  assert.deepEqual([w[3].wartosc, w[3].naPoziom], [1, "intuicja"]);
});

test("pozycje okna: bez Koncentracji (pominięta przy Magicznych Gestach) i darmowe Wzmocnienia, zaznaczane przy zawsze: false", () => {
  const efekty = [ink("bezKoncentracji", { zawsze: false }), ink("wzmocnienie", { wartosc: 2 }), ink("poziom"), { rodzaj: "pula", cel: "magia", wartosc: 1 }];
  const wiersze = wierszeInkantacji(efekty, { tekst: (k, d) => `${k}${d ? ` ${d.ile}` : ""}` });
  assert.equal(wiersze.length, 2);
  assert.deepEqual({ ...wiersze[0], opis: undefined }, { etykieta: "Atut", wartosc: 0, bezLiczby: true, aktywne: false, atut: true, zachowaj: true, opis: undefined });
  assert.equal(wiersze[1].darmoweWzmocnienia, 2);
  assert.equal(wiersze[1].opis, "EL.Magia.darmoweOpis 2");
  assert.equal(wierszeInkantacji(efekty, { gesty: true }).length, 1);
  assert.equal(darmoweZWierszy(wiersze), 2);
  assert.equal(darmoweZWierszy([{ ...wiersze[1], aktywne: false }]), 0);
  assert.equal(zachowujeKoncentracje(wiersze), false);
  assert.equal(zachowujeKoncentracje([{ ...wiersze[0], aktywne: true }]), true);
});

test("niższy poziom zaklęcia: suma działających efektów, najniżej 1, zaklęcie bez poziomu zostaje bez niego", () => {
  assert.equal(obnizkaPoziomu([ink("poziom"), ink("poziom", { wartosc: 2 }), ink("poziom", { zawsze: false }), ink("wzmocnienie")]), 3);
  assert.equal(poziomPoObnizce(4, 1), 3);
  assert.equal(poziomPoObnizce(2, 5), 1);
  assert.equal(poziomPoObnizce(0, 1), 0);
});

test("obszar zaklęcia: rozmiar rośnie za Wzmocnienie, linia ma szerokość, aura idzie z żetonem", () => {
  assert.equal(obszarZaklecia(null), null);
  assert.equal(obszarZaklecia({ ksztalt: "" }), null);
  assert.deepEqual(obszarZaklecia({ ksztalt: "linia", metry: 1, zaWzmocnienie: 1 }, 3), { rodzaj: "zaklecieLinia", metry: 4, szerokosc: 1, przypnij: false });
  assert.deepEqual(obszarZaklecia({ ksztalt: "linia", metry: 3, zaWzmocnienie: 3, szerokosc: 5 }, 1), { rodzaj: "zaklecieLinia", metry: 6, szerokosc: 5, przypnij: false });
  assert.deepEqual(obszarZaklecia({ ksztalt: "aura", metry: 2 }, 2), { rodzaj: "zaklecieAura", metry: 2, szerokosc: null, przypnij: true });
  assert.equal(obszarZaklecia({ ksztalt: "stozek", metry: 0, zaWzmocnienie: 2 }, -1).metry, 0);
  // Emanacja rośnie za Przesycenia, a Wzmocnienia jej nie powiększają; bez pola Przesycenia nic nie zmieniają.
  assert.equal(obszarZaklecia({ ksztalt: "linia", metry: 4, zaPrzesycenie: 2, szerokosc: 3 }, 5, 3).metry, 10);
  assert.equal(obszarZaklecia({ ksztalt: "linia", metry: 4, zaPrzesycenie: 2, szerokosc: 3 }, 5).metry, 4);
  assert.equal(obszarZaklecia({ ksztalt: "aura", metry: 1, zaPrzesycenie: 1 }, 0, -2).metry, 1);
  assert.equal(obszarZaklecia({ ksztalt: "aura", metry: 1 }, 0, 4).metry, 1);
  // Deszcz: 10 pól 1 × 1 m i 10 więcej za Wzmocnienie; jedno pole to zwykły obszar bez liczby pól.
  const deszcz = { ksztalt: "linia", metry: 1, szerokosc: 1, pola: 10, polaZaWzmocnienie: 10 };
  assert.deepEqual(obszarZaklecia(deszcz), { rodzaj: "zaklecieLinia", metry: 1, szerokosc: 1, przypnij: false, pola: 10 });
  assert.equal(obszarZaklecia(deszcz, 2).pola, 30);
  assert.equal(obszarZaklecia({ ...deszcz, pola: 1, polaZaWzmocnienie: 0 }, 3).pola, undefined);
  assert.equal(obszarZaklecia({ ...deszcz, pola: 0 }, -2).pola, undefined);
});

test("limit Rozładowań z efektów „limit: rozladowanie” zastępuje tabelę nazw; zawsze: false nie liczy się bez sytuacji", () => {
  const baza = MAGIA.emocje.rozladowanie;
  assert.equal(limitRozladowania([], []), baza);
  const efekty = [{ rodzaj: "limit", cel: "rozladowanie", wartosc: 2 }, { rodzaj: "limit", cel: "rozladowanie", wartosc: 2, zawsze: false }];
  assert.equal(limitRozladowania(["Potężne Rozładowanie"], efekty), baza + 2);
  assert.equal(limitRozladowania([], [{ rodzaj: "limit", cel: "rozladowanie", wartosc: -10 }]), 1);
});

test("inkantacja: zawsze, naPoziom i zawężenie tylko tam, gdzie działają; bez Koncentracji nie ma liczby", () => {
  assert.equal(maZawsze(ink("wzmocnienie")), true);
  assert.equal(maZawsze(ink("bezKoncentracji")), true);
  // Niższy poziom liczy się przed oknem, więc jest stałą premią: odznaczony tylko z przełącznikiem sytuacji na karcie.
  assert.equal(efektStaly(ink("poziom")), true);
  assert.equal(maZawsze(ink("poziom")), false);
  assert.equal(maZawsze(ink("poziom"), { cecha: true }), true);
  assert.equal(maSytuacje({ system: { efekty: [ink("poziom", { zawsze: false })] } }), true);
  assert.equal(maNaPoziom(ink("wzmocnienie")), true);
  assert.equal(maNaPoziom(ink("bezKoncentracji")), false);
  assert.equal(maNaPoziom({ rodzaj: "trudnosc", cel: "magia" }), true);
  assert.equal(maZawezenieZaklec({ rodzaj: "pula", cel: "magia" }), true);
  assert.equal(maZawezenieZaklec({ rodzaj: "pula", cel: "atak" }), false);
  assert.equal(bezLiczby(ink("bezKoncentracji")), true);
  assert.equal(bezLiczby(ink("wzmocnienie")), false);
});

test("przedmioty z poziomu: tylko z osiągniętych poziomów, raz na klucz, z informacją, czy postać już je ma", () => {
  const mag = { name: "Mag", system: { poziomy: [{ nazwa: "Formuła", przedmioty: ["Podstawowa Formuła"] }, { nazwa: "Druga" }, { nazwa: "Trzecia", przedmioty: ["Coś"] }] } };
  const typ = { name: "Wolni Magowie", system: { poziomy: [{ nazwa: "A", przedmioty: ["Podstawowa Formuła"] }] } };
  const wynik = przedmiotyPoziomow([{ archetyp: mag, typ, poziom: 2 }], { posiadane: ["podstawowa formuła"] });
  assert.deepEqual(wynik, [
    { klucz: "Mag:1:Podstawowa Formuła", nazwa: "Podstawowa Formuła", posiada: true },
    { klucz: "Wolni Magowie:1:Podstawowa Formuła", nazwa: "Podstawowa Formuła", posiada: true }
  ]);
  assert.deepEqual(przedmiotyPoziomow([{ archetyp: mag, typ: null, poziom: 3 }], { dane: ["Mag:1:Podstawowa Formuła"] }).map(p => p.nazwa), ["Coś"]);
});

test("naprawa flagi: zdejmuje klucz przedmiotu, który zastąpiła zdolność o tej samej nazwie", () => {
  const dane = ["Granatowy Mag:2:Formuła Bryzara", "Mag:1:Podstawowa Formuła", "Mag:3:Usunięta"];
  const przedmioty = [
    { type: "zdolnosc", name: "Formuła Bryzara" },
    { type: "zdolnosc", name: "Podstawowa Formuła" }, { type: "formula", name: "Podstawowa Formuła" }
  ];
  assert.deepEqual(naprawDanePrzedmiotow(dane, przedmioty), ["Mag:1:Podstawowa Formuła", "Mag:3:Usunięta"]);
});

test("części jednego obszaru: Szlak rośnie o 5, Błyskawica się rozdwaja, granica 63; wybór i „dla” przechodzą dalej", () => {
  const szlak = { ksztalt: "kwadrat", metry: 1, czesci: 5, czesciZaWzmocnienie: 5 };
  assert.deepEqual([0, 1, 2].map(w => obszarZaklecia(szlak, w).czesci), [5, 10, 15]);
  const blyskawica = { ksztalt: "linia", metry: 3, czesci: 3, czesciPodwaja: true };
  assert.deepEqual([0, 1, 2, 3, 9].map(w => obszarZaklecia(blyskawica, w).czesci), [3, 7, 15, 31, 63]);
  assert.equal(obszarZaklecia(szlak, 40).czesci, 63);
  assert.equal(obszarZaklecia(blyskawica, 1).metry, 3);
  assert.equal(obszarZaklecia({ ksztalt: "kolo", metry: 1, czesci: 1 }).czesci, undefined);
  const o = obszarZaklecia({ ksztalt: "kolo", metry: 1, zaWzmocnienie: 2, wybor: true, dla: "inni" }, 1);
  assert.deepEqual([o.metry, o.wybor, o.dla], [3, true, "inni"]);
  assert.equal(obszarZaklecia({ ksztalt: "kolo", dla: "nieznane" }).dla, undefined);
});

test("stara kopia słowa na karcie postaci: obszar z kompendium po wpisie, potem po nazwie i grupie", () => {
  const sfera = { ksztalt: "kolo", metry: 1 }, ciecie = { ksztalt: "ciecie", metry: 1 }, aura = { ksztalt: "aura", metry: 1, dla: "sojusznicy" };
  const spis = new Map([["Compendium.x.arkana.Item.s", sfera], [kluczObszaru("Sfera", "projekcje-formy"), sfera],
    [kluczObszaru("Cięcie", "projekcje-formy"), ciecie], [kluczObszaru("Inwokacja Obronna"), aura]]);
  const item = (name, grupa, o = {}) => ({ name, type: "slowo", system: { grupa, obszar: { ksztalt: "" } }, ...o });
  assert.equal(obszarZKopii(item("Moja Sfera", "", { _stats: { compendiumSource: "Compendium.x.arkana.Item.s" } }), spis), sfera, "zmieniona nazwa");
  assert.equal(obszarZKopii(item(" sfera ", "projekcje-formy"), spis), sfera);
  assert.equal(obszarZKopii(item("Cięcie", "projekcje-formy"), spis), ciecie);
  assert.equal(obszarZKopii(item("Cięcie", "intencje-destrukcji"), spis).ksztalt, "", "drugie „Cięcie” to Intencja bez obszaru");
  const wlasny = { ksztalt: "linia", metry: 9 };
  assert.deepEqual(obszarZKopii(item("Sfera", "projekcje-formy", { system: { grupa: "projekcje-formy", obszar: wlasny } }), spis), wlasny, "własny kształt zostaje");
  const inwokacja = { name: "Inwokacja Obronna", type: "modlitwa", system: { obszar: { ksztalt: "aura", metry: 4, dla: "" } } };
  assert.deepEqual(obszarZKopii(inwokacja, spis), { ksztalt: "aura", metry: 4, dla: "sojusznicy" }, "z kompendium tylko „dla”");
  assert.equal(obszarZKopii({ ...inwokacja, system: { obszar: { ksztalt: "" } } }, spis).ksztalt, "", "tylko Słowa Mocy biorą kształt");
  assert.equal(obszarZKopii(null, spis), undefined);
});

test("treść: obszary Projekcji ze strony i z obrazków", () => {
  const obszar = (plik, w = 0) => {
    const { naglowek } = rozbierz(fs.readFileSync(new URL(`../content/arkana/${plik}.md`, import.meta.url), "utf8"));
    return obszarZaklecia(naglowek.obszar, w);
  };
  const F = "projekcje-formy/", I = "projekcje-iluzji/";
  const oczekiwane = { [`${F}sfera`]: ["zaklecieKolo", 1, 2], [`${F}kontrolowana-sfera`]: ["zaklecieKolo", 1, 3], [`${F}stozek`]: ["zaklecieStozek", 2, 4],
    [`${F}ciecie`]: ["zaklecieCiecie", 1, 2], [`${F}dlon-bryzara`]: ["zaklecieKwadrat", 1, 2], [`${F}trojzab`]: ["zaklecieTrojzab", 3, 6],
    [`${F}gwiazda`]: ["zaklecieGwiazda", 3, 6], [`${I}baldachim-cieni`]: ["zaklecieKwadrat", 3, 6], [`${I}sceneria`]: ["zaklecieKwadrat", 3, 6],
    [`${I}budowla`]: ["zaklecieKwadrat", 5, 10], [`${I}tlum`]: ["zaklecieKolo", 3, 3], [`${I}niebezpieczenstwo`]: ["zaklecieKolo", 1, 1] };
  for (const [plik, [rodzaj, bez, zJednym]] of Object.entries(oczekiwane)) {
    assert.deepEqual([obszar(plik).rodzaj, obszar(plik).metry, obszar(plik, 1).metry], [rodzaj, bez, zJednym], plik);
  }
  assert.deepEqual([obszar(`${F}szlak`).czesci, obszar(`${F}szlak`, 1).czesci], [5, 10]);
  assert.deepEqual([obszar(`${F}blyskawica`).czesci, obszar(`${F}blyskawica`, 2).czesci], [3, 15]);
  assert.ok(obszar(`${F}kontrolowana-sfera`).wybor && obszar("projekcje-petajace/zywe-lancuchy").wybor);
  assert.equal(obszar(`${F}sfera`).wybor, undefined);
});

test("plik: inkantacja z zawężeniem, przedmioty z poziomu i obszar zaklęcia; złe pola dają błąd po polsku", () => {
  const opis = "## Poziom 1 – Formuła\n\nA.\n\n## Poziom 2 – Wolne Słowa\n\nB.";
  const plik = naglowek => dokument("archetypy/mag/x.md", { naglowek: { typ: "typ", nazwa: "X", archetyp: "Mag", ...naglowek }, opis });
  const d = plik({
    efekty: [{ inkantacja: "bezKoncentracji", forma: "arkana", grupa: "wolne", odPoziomu: 2 }, { inkantacja: "wzmocnienie", wartosc: 2, rodzajZaklecia: "kinetyczne", odPoziomu: 2 }],
    przedmioty: [{ przedmioty: ["Podstawowa Formuła"], odPoziomu: 1 }]
  });
  const [bez, wzm] = d.system.poziomy[1].efekty;
  assert.deepEqual([bez.rodzaj, bez.cel, bez.forma, bez.grupa], ["inkantacja", "bezKoncentracji", "arkana", "wolne"]);
  assert.deepEqual([wzm.cel, wzm.wartosc, wzm.rodzajZaklecia], ["wzmocnienie", 2, "kinetyczne"]);
  assert.deepEqual(d.system.poziomy[0].przedmioty, ["Podstawowa Formuła"]);
  assert.throws(() => plik({ efekty: [{ inkantacja: "bezKoncentracji", wartosc: 1, odPoziomu: 2 }] }), /nie ma liczby/);
  assert.throws(() => plik({ efekty: [{ pula: "atak", grupa: "wolne", odPoziomu: 2 }] }), /„grupa” działa tylko przy „inkantacja”/);
  assert.throws(() => plik({ efekty: [{ inkantacja: "wzmocnienie", grupa: "nieznana", odPoziomu: 2 }] }), /grupa/);
  assert.throws(() => plik({ efekty: [{ inkantacja: "wzmocnienie", forma: "runy", odPoziomu: 2 }] }), /forma/);

  const slowo = o => dokument("arkana/projekcje-formy/x.md", { naglowek: { typ: "slowo", nazwa: "X", obszar: o }, opis: "" });
  assert.deepEqual(slowo({ ksztalt: "linia", metry: 3, zaWzmocnienie: 3, szerokosc: 5 }).system.obszar, { ksztalt: "linia", metry: 3, zaWzmocnienie: 3, szerokosc: 5 });
  assert.throws(() => slowo({ ksztalt: "kolo", szerokosc: 2 }), /„szerokosc” działa tylko przy „ksztalt: linia”/);
  assert.throws(() => slowo({ ksztalt: "trojkat" }), /ksztalt/);
  assert.deepEqual(slowo({ ksztalt: "kwadrat", metry: 1, czesci: 5, czesciZaWzmocnienie: 5 }).system.obszar,
    { ksztalt: "kwadrat", metry: 1, zaWzmocnienie: 0, szerokosc: 0, czesci: 5, czesciZaWzmocnienie: 5 });
  assert.deepEqual(slowo({ ksztalt: "linia", metry: 3, czesci: 3, czesciPodwaja: true, wybor: true, dla: "sojusznicy" }).system.obszar,
    { ksztalt: "linia", metry: 3, zaWzmocnienie: 0, szerokosc: 0, czesci: 3, czesciPodwaja: true, wybor: true, dla: "sojusznicy" });
  assert.throws(() => slowo({ ksztalt: "kolo", czesci: 1.5 }), /czesci musi być liczbą całkowitą/);
  assert.throws(() => slowo({ ksztalt: "aura", czesci: 3 }), /aura leży wokół rzucającego/);
  assert.throws(() => slowo({ ksztalt: "linia", pola: 10, czesci: 3 }), /nie oba/);
  assert.throws(() => slowo({ ksztalt: "linia", czesci: 3, czesciPodwaja: true, czesciZaWzmocnienie: 1 }), /nie podawaj „czesciZaWzmocnienie”/);
  assert.throws(() => slowo({ ksztalt: "kolo", wybor: "tak" }), /wybor to „true” albo „false”/);
  assert.throws(() => slowo({ ksztalt: "kolo", dla: "wrogowie" }), /dla: „wrogowie”/);
  assert.throws(() => slowo({ ksztalt: "kolo", promien: 2 }), /nieznane pole „promien”/);
  assert.deepEqual(slowo({ ksztalt: "linia", metry: 1, szerokosc: 1, pola: 10, polaZaWzmocnienie: 10 }).system.obszar,
    { ksztalt: "linia", metry: 1, zaWzmocnienie: 0, szerokosc: 1, pola: 10, polaZaWzmocnienie: 10 });
  assert.throws(() => slowo({ ksztalt: "linia", pola: 2.5 }), /pola musi być liczbą całkowitą/);
  assert.deepEqual(slowo({ ksztalt: "stozek", metry: 3, zaPrzesycenie: 1 }).system.obszar, { ksztalt: "stozek", metry: 3, zaWzmocnienie: 0, szerokosc: 0, zaPrzesycenie: 1 });
  assert.throws(() => slowo({ ksztalt: "stozek", zaPrzesycenie: -1 }), /zaPrzesycenie musi być liczbą/);
  assert.throws(() => slowo({ ksztalt: "linia", polaZaWzmocnienie: -1 }), /polaZaWzmocnienie musi być liczbą całkowitą/);
});

test("treść: Emanacja z obszarem, który według opisu rośnie za Przesycenie, ma zgodne pole zaPrzesycenie", () => {
  const katalog = new URL("../content/dzika-magia/", import.meta.url);
  const LICZBY = { jeden: 1, dwa: 2 };
  let ile = 0;
  for (const f of fs.readdirSync(katalog, { recursive: true }).filter(x => x.endsWith(".md"))) {
    const { naglowek, opis } = rozbierz(fs.readFileSync(new URL(f.replaceAll("\\", "/"), katalog), "utf8"));
    if (!naglowek.obszar) continue;
    const zdanie = /^\*\*(?:Przesycenie|Podniesienie):\*\* (.*)$/m.exec(opis)?.[1] ?? "";
    const m = /(?:obszar|zasięg).* o (\d+|jeden|dwa)(?: metr\S*)?\.$/.exec(zdanie.trim());
    const metry = m ? LICZBY[m[1]] ?? Number(m[1]) : 0;
    assert.equal(naglowek.obszar.zaPrzesycenie ?? 0, metry, `${f}: ${zdanie}`);
    if (metry) ile++;
  }
  assert.equal(ile, 20);
});
