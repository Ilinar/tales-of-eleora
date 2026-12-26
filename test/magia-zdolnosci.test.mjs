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
  // Żar: pas rośnie na długość i na szerokość, po jednym polu z każdego boku. Koło i aura nie mają szerokości.
  const zar = { ksztalt: "linia", metry: 2, szerokosc: 3, zaPrzesycenie: 1, szerokoscZaPrzesycenie: 2 };
  assert.deepEqual([0, 1, 2].map(p => { const o = obszarZaklecia(zar, 4, p); return [o.metry, o.szerokosc]; }), [[2, 3], [3, 5], [4, 7]]);
  assert.equal(obszarZaklecia({ ksztalt: "linia", metry: 3, szerokoscZaPrzesycenie: 2 }, 0, 1).szerokosc, 3, "bez „szerokosc” linia zaczyna od 1 m");
  assert.equal(obszarZaklecia({ ksztalt: "kolo", metry: 1, szerokoscZaPrzesycenie: 2 }, 0, 1).szerokosc, null);
  // Zawahanie: bez Przesyceń jedna postać, więc nie ma czego kłaść.
  for (const ksztalt of ["kolo", "aura"]) {
    const jedna = { ksztalt, metry: 0, zaPrzesycenie: 1 };
    assert.equal(obszarZaklecia(jedna), null);
    assert.equal(obszarZaklecia(jedna, 3), null);
    assert.equal(obszarZaklecia(jedna, 0, 2).metry, 2);
  }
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

test("zaklęcia, które działają dopiero przy ruchu, na początku tury albo po reakcji, nie nakładają się same po położeniu", () => {
  const katalog = new URL("../content/dzika-magia/", import.meta.url);
  const czekaja = fs.readdirSync(katalog, { recursive: true }).filter(f => f.endsWith(".md"))
    .map(f => fs.readFileSync(new URL(String(f).replaceAll("\\", "/"), katalog), "utf8")).filter(t => /^obszar:.*\bczeka: true/m.test(t))
    .map(t => /^nazwa: (.+?)\s*$/m.exec(t)[1]).sort((a, b) => a.localeCompare(b, "pl"));
  assert.deepEqual(czekaja, ["Grzęzawisko Osłabienia", "Senność", "Żar"]);
  assert.equal(obszarZaklecia({ ksztalt: "linia", metry: 2, czeka: true }).czeka, true);
  assert.equal("czeka" in obszarZaklecia({ ksztalt: "linia", metry: 2 }), false);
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
  // Żar sprzed pola `czeka`: dawny rozmiar zostaje, a „działa później” przychodzi z kompendium.
  const zar = { name: "Żar", type: "emanacja", system: { obszar: { ksztalt: "kolo", metry: 1, dla: "", czeka: false } } };
  assert.deepEqual(obszarZKopii(zar, new Map([[kluczObszaru("Żar"), { ksztalt: "linia", metry: 2, dla: "", czeka: true }]])),
    { ksztalt: "kolo", metry: 1, dla: "", czeka: true });
  assert.equal(obszarZKopii(zar, new Map()), zar.system.obszar);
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
  assert.deepEqual(slowo({ ksztalt: "linia", metry: 2, szerokosc: 3, zaPrzesycenie: 1, szerokoscZaPrzesycenie: 2 }).system.obszar,
    { ksztalt: "linia", metry: 2, zaWzmocnienie: 0, szerokosc: 3, zaPrzesycenie: 1, szerokoscZaPrzesycenie: 2 });
  assert.throws(() => slowo({ ksztalt: "kolo", szerokoscZaPrzesycenie: 2 }), /„szerokoscZaPrzesycenie” działa tylko przy „ksztalt: linia”/);
  assert.throws(() => slowo({ ksztalt: "linia", szerokoscZaPrzesycenie: -1 }), /szerokoscZaPrzesycenie musi być liczbą/);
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
    // Senność: „na odległość dodatkowego metra”.
    const m = /(?:obszar|zasięg|długość lotu).* o (\d+|jeden|dwa)(?: metr\S*)?\.?$|na odległość (dodatkowego) metra/.exec(zdanie.trim());
    const metry = m?.[2] ? 1 : m ? LICZBY[m[1]] ?? Number(m[1]) : 0;
    // Cięcie rośnie z obu końców, więc „o 2 metry” to po jednym na każdy koniec.
    const { ksztalt, zaPrzesycenie = 0 } = naglowek.obszar;
    assert.equal(ksztalt === "ciecie" ? zaPrzesycenie * 2 : zaPrzesycenie, metry, `${f}: ${zdanie}`);
    if (metry) ile++;
  }
  assert.equal(ile, 67);
});

test("treść: rozmiar obszaru każdej Emanacji i Pieśni bez Przesyceń i z jednym, zgodny z obrazkami i tekstem strony", () => {
  // Kształt, metry (przy linii: długość x szerokość) bez Przesyceń > z jednym, a po przecinku na kogo działa zaklęcie.
  // Zmieniasz `obszar` w pliku zaklęcia? Przenieś je tutaj do właściwego wiersza i popraw docs/OBSZARY-DZIKIEJ-MAGII.md.
  const oczekiwane = {
    "aura 1 > aura 2": "gniew/krag-plomieni gniew/miecz-gniewu radosc/gotowosc radosc/inspiracja-poziom-3 "
      + "radosc/uskrzydlona-szarza smutek/roztargnienie",
    "aura 1 > aura 2, inni": "oddanie/poswiecenie-5 strach/bezpieczna-przystan",
    "aura 1 > aura 2, przeciwnicy": "oddanie/poswiecenie-3",
    "aura 2 > aura 2": "strach/macki-strachu strach/zywa-woda",
    "aura 2 > aura 3": "entuzjazm/precyzja oddanie/pociag oddanie/przyjaciele oddanie/ukochani radosc/okazja smutek/rozrzewnienie "
      + "strach/plaszcz-wody",
    "aura 2 > aura 3, inni": "wstret/goraczka",
    "aura 2 > aura 4": "smutek/trzesienie-ziemi strach/kraken",
    "aura 3 > aura 3": "piesni-barda/piesn-o-spaleniu-silacza",
    "aura 3 > aura 3, przeciwnicy": "piesni-barda/piesn-o-lzach-leli piesni-barda/piesn-o-srebrnym-jeleniu "
      + "piesni-barda/piesn-o-zlamanej-tarczy",
    "aura 3 > aura 3, sojusznicy": "piesni-barda/piesn-o-przygodach-damira piesni-barda/piesn-o-szarzy-racislawa "
      + "piesni-barda/piesn-o-wedrowce-braci piesni-barda/piesn-skrzydlatych-jezdzcow",
    "aura 5 > aura 5": "strach/wir",
    "brak > aura 1": "entuzjazm/wyostrzenie-zmyslow",
    "brak > kolo 1": "entuzjazm/dzialaj oddanie/wywyzszenie radosc/szept zwatpienie/sennosc zwatpienie/zawahanie",
    "ciecie 1 > ciecie 2": "gniew/dzikie-ciecie",
    "ciecie 1 2 części > ciecie 1 2 części": "zwatpienie/moczary",
    "kolo 1 > kolo 1": "gniew/rarog",
    "kolo 2 > kolo 3": "oddanie/mgla",
    "kolo 2 > kolo 4": "oddanie/chmury wstret/popiol wstret/wulkan zwatpienie/bagno-zatracenia",
    "linia 1x3 > linia 1x3": "strach/miazdzaca-fala",
    "linia 2x1 3 części > linia 3x1 3 części, przeciwnicy": "smutek/pekniecie",
    "linia 2x1 3 części > linia 4x1 3 części": "gniew/szpony-smierci",
    "linia 2x3 > linia 3x5": "smutek/przygniatajacy-presja wstret/zar",
    "linia 3x1 > linia 4x3": "smutek/mogila",
    "linia 3x1 > linia 5x1": "gniew/lanca-gniewu",
    "linia 3x1 2 części > linia 4x1 2 części": "wstret/odpady",
    "linia 3x3 > linia 3x3": "zwatpienie/ruchomy-piaski",
    "linia 3x3 > linia 4x3": "smutek/ociezalosc smutek/uscisk strach/slizg zwatpienie/trema",
    "linia 3x3 > linia 4x5": "entuzjazm/trans oddanie/lojalnosc oddanie/zauroczenie radosc/upojenie strach/wola-przezycia "
      + "zwatpienie/lawina-blotna zwatpienie/trujace-blota",
    "linia 3x3 > linia 5x3": "smutek/kolczaste-okowy",
    "linia 4x1 > linia 6x1": "gniew/plomienna-szarza",
    "linia 4x3 > linia 6x3": "gniew/fala-mocy",
    "linia 5x5 > linia 5x5": "zwatpienie/grzezawisko-oslabienia",
    "linia 6x5 > linia 9x5": "gniew/rzeka-ognia",
    "stozek 1 > stozek 1": "zwatpienie/obojetnosc",
    "stozek 1 > stozek 2": "entuzjazm/ekscytacja entuzjazm/zerwanie-barier radosc/inspiracja-poziom-1 smutek/ostateczny-krok "
      + "strach/fala strach/woda strach/zmrozenie zwatpienie/watpliwosci",
    "stozek 1 > stozek 2, przeciwnicy": "wstret/obrzydzenie",
    "stozek 3 > stozek 3": "zwatpienie/odretwienie",
    "stozek 3 > stozek 4": "oddanie/fascynacja radosc/orzezwiajaca-bryza strach/ryk-narwii",
    "stozek 3 > stozek 5": "smutek/kurz-piach-w-oczy wstret/zgniecenie"
  };
  const katalog = new URL("../content/dzika-magia/", import.meta.url), jest = {}, ma = {};
  for (const [opis, pliki] of Object.entries(oczekiwane)) for (const plik of pliki.split(" ")) ma[plik] = opis;
  for (const f of fs.readdirSync(katalog, { recursive: true }).filter(x => x.endsWith(".md"))) {
    const plik = f.replaceAll("\\", "/"), { naglowek } = rozbierz(fs.readFileSync(new URL(plik, katalog), "utf8"));
    if (!naglowek.obszar) continue;
    // Ta sama kontrola, co przy budowaniu kompendiów: zły kształt, liczba albo nieznane pole dają błąd z nazwą pliku.
    dokument(`dzika-magia/${plik}`, { naglowek, opis: "" });
    const rozmiar = przesycenia => {
      const o = obszarZaklecia(naglowek.obszar, 0, przesycenia);
      return o ? `${naglowek.obszar.ksztalt} ${o.metry}${o.szerokosc ? `x${o.szerokosc}` : ""}${o.czesci ? ` ${o.czesci} części` : ""}` : "brak";
    };
    jest[plik.slice(0, -3)] = `${rozmiar(0)} > ${rozmiar(1)}${naglowek.obszar.dla ? `, ${naglowek.obszar.dla}` : ""}`;
  }
  assert.deepEqual(jest, ma);
});
