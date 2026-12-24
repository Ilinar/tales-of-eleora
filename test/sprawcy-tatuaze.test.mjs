import { test } from "node:test";
import assert from "node:assert/strict";
import {
  dodajSprawce, poziomyOd, nalozylKtos, limitUsciskuRaka, zdarzeniePowalenia, zdarzeniePowalonego, seriaPoAtaku, seriaPoPowaleniu, liczbaSerii
} from "../module/rules/sprawcy.mjs";
import {
  drogaZNazwy, tatuazePostaci, aktywowaneTatuaze, liczbaAktywnychTatuazy, atakUstami, ugryzienieZmii, wezDoUst, zuzyjZUst, pelneUsta,
  zdarzeniaTatuazy, mniejZatruciaTatuazu, obrazeniaPoTatuazu
} from "../module/rules/tatuaze.mjs";
import { poUzyciuPreparatu, wierszePreparatow } from "../module/rules/skrypty.mjs";
import { liczbaZPamieci, potrzebujePamieci } from "../module/rules/pamiec.mjs";
import { ZDOLNOSCI_Z_OBSZAREM } from "../module/rules/obszary-zdolnosci.mjs";

test("sprawcy stanu: kto ile poziomów nałożył i limit Uścisku Raka", () => {
  let s = dodajSprawce({}, "A", 2);
  s = dodajSprawce(s, "B", 1);
  s = dodajSprawce(s, "A", 1);
  assert.deepEqual(s, { A: 3, B: 1 });
  assert.deepEqual(dodajSprawce(s, "", 2), s);
  assert.deepEqual(dodajSprawce(s, "C", 0), s);
  // Stan mógł zmaleć: liczy się najwyżej tyle, ile poziomów stan ma teraz.
  assert.equal(poziomyOd(s, "A", 2), 2);
  assert.equal(poziomyOd(s, "B", 3), 1);
  assert.equal(poziomyOd(s, "X", 3), 0);
  assert.equal(nalozylKtos(s, ["X", "B"]), true);
  assert.equal(nalozylKtos(s, ["X"]), false);
  assert.equal(nalozylKtos({}, ["A"]), false);
  assert.equal(limitUsciskuRaka([{ sprawcy: s, poziom: 2 }, { sprawcy: { A: 1 }, poziom: 1 }, { sprawcy: { B: 2 }, poziom: 2 }], "A"), 3);
  assert.equal(limitUsciskuRaka([], "A"), 0);
  assert.equal(zdarzeniePowalenia("Actor.x"), "powalenie@Actor.x");
  assert.equal(zdarzeniePowalonego("Actor.x"), "powalony@Actor.x");
});

test("Seria Snajpera: Powalenie z ostatniego ataku przedłuża Serię, atak bez Powalenia ją przerywa", () => {
  let seria = seriaPoAtaku(null, "m1");
  assert.equal(liczbaSerii(seria), 0);
  seria = seriaPoPowaleniu(seria, "m1");
  seria = seriaPoPowaleniu(seria, "m1");
  assert.equal(liczbaSerii(seria), 2);
  // Powalenie z innego (starszego) ataku nic nie zmienia.
  assert.deepEqual(seriaPoPowaleniu(seria, "m0"), seria);
  assert.equal(seriaPoPowaleniu(null, "m1"), null);
  // Następny atak: Seria trwa (bonus 2) do jego wyniku.
  seria = seriaPoAtaku(seria, "m2");
  assert.equal(seria.liczba, 2);
  assert.equal(liczbaSerii(seria), 0);
  seria = seriaPoPowaleniu(seria, "m2");
  assert.equal(liczbaSerii(seria), 3);
  // Atak bez Powalenia: kolejny atak zaczyna od zera.
  seria = seriaPoAtaku(seria, "m3");
  seria = seriaPoAtaku(seria, "m4");
  assert.equal(seria.liczba, 0);
});

test("liczniki 1.3 i 1.4: różni Powaleni przeciwnicy w rundzie, Seria i tatuaże z wartości postaci", () => {
  const klucze = { runda: "c:1", tura: "c:1:0" };
  const pamiec = { zdarzenia: { runda: { klucz: "c:1", ile: { "powalony@A": 2, "powalony@B": 1, "powalenie@C": 1 } } } };
  assert.equal(liczbaZPamieci(pamiec, klucze, "powaleniPrzeciwnicyRunda"), 2);
  assert.equal(liczbaZPamieci(pamiec, klucze, "powaleniaSeria", { powaleniaSeria: 3 }), 3);
  assert.equal(liczbaZPamieci(null, {}, "tatuazeMazari", { tatuazeMazari: 2 }), 2);
  assert.equal(liczbaZPamieci(null, {}, "tatuazeAktywne", { tatuazeAktywne: 1 }), 1);
  // Seria potrzebuje pamięci walki (wartość z niej), liczba tatuaży nie.
  assert.equal(potrzebujePamieci([{ rodzaj: "pula", zaKazde: "powaleniaSeria" }]), true);
  assert.equal(potrzebujePamieci([{ rodzaj: "statystyka", zaKazde: "tatuazeMazari" }]), false);
  assert.equal(potrzebujePamieci([], [{ skrypt: "wyostrzoneZmysly" }]), true);
  assert.equal(potrzebujePamieci([], [{ skrypt: "usciskRaka" }]), true);
});

test("Tatuaże Mazari: drogi z typu i atutów, aktywacja i działające tatuaże", () => {
  assert.equal(drogaZNazwy("Tatuaż Mazari: Żaba"), "Żaba");
  assert.equal(drogaZNazwy("Tatuaż Mazari: żmija"), "Żmija");
  assert.equal(drogaZNazwy("Tatuaż Skorpiona"), "Skorpion");
  assert.equal(drogaZNazwy("Tatuaż Mazari: Smok"), "");
  assert.equal(drogaZNazwy("Alfa"), "");
  const items = [{ type: "typ", name: "Mazari", system: { droga: "Rak" } }, { type: "cecha", name: "Tatuaż Mazari: Żaba" },
    { type: "cecha", name: "Tatuaż Mazari: Rak" }, { type: "typ", name: "Medyk", system: { droga: "Wąż" } }, { type: "bron", name: "Tatuaż Mazari: Wąż" }];
  assert.deepEqual(tatuazePostaci(items), ["Rak", "Żaba"]);
  const drogi = ["Baran", "Wąż", "Czapla", "Salamandra", "Skorpion", "Żaba", "Żmija", "Motyl"];
  assert.deepEqual(aktywowaneTatuaze(drogi, { rodzaj: "masc", naSobie: true }), ["Baran", "Czapla"]);
  assert.deepEqual(aktywowaneTatuaze(drogi, { rodzaj: "masc", naSobie: false }), ["Wąż", "Czapla"]);
  assert.deepEqual(aktywowaneTatuaze(drogi, { rodzaj: "masc" }), ["Baran", "Wąż", "Czapla"]);
  assert.deepEqual(aktywowaneTatuaze(drogi, { rodzaj: "oliwa", naSobie: true }), ["Czapla"]);
  assert.deepEqual(aktywowaneTatuaze(drogi, { preparat: "salamandra" }), ["Salamandra"]);
  assert.deepEqual(aktywowaneTatuaze(drogi, { trucizna: "prawa" }), ["Skorpion", "Żmija"]);
  assert.deepEqual(aktywowaneTatuaze(drogi, { trucizna: "usta" }), ["Żaba", "Żmija"]);
  assert.deepEqual(aktywowaneTatuaze(drogi, { trucizna: "bron" }), ["Żmija"]);
  assert.deepEqual(aktywowaneTatuaze(drogi, {}), []);
  assert.equal(liczbaAktywnychTatuazy(drogi, {}), 0);
  assert.equal(liczbaAktywnychTatuazy(drogi, { rodzajeEfektow: ["mikstura"], preparaty: ["salamandra"], miejscaTrucizny: ["usta"] }), 5);
  assert.deepEqual(zdarzeniaTatuazy(["Żaba"]), ["tatuaz", "tatuaz:Żaba"]);
  assert.deepEqual(zdarzeniaTatuazy([]), []);
});

test("Nowy Tatuaż (poziom 8): mniej Zatrucia z preparatu, który aktywuje tatuaż", () => {
  const efekty = [{ rodzaj: "statystyka", cel: "zatrucieTatuazu", wartosc: 1 }, { rodzaj: "statystyka", cel: "zatrucieTatuazu", wartosc: 1, zawsze: false },
    { rodzaj: "statystyka", cel: "zatrucieMikstur", wartosc: 1 }];
  assert.equal(mniejZatruciaTatuazu(efekty), 1);
  const ob = [{ typ: "zatrucie", wartosc: 2 }, { typ: "obuchowe", wartosc: 1 }];
  assert.deepEqual(obrazeniaPoTatuazu(ob, 1), [{ typ: "zatrucie", wartosc: 1 }, { typ: "obuchowe", wartosc: 1 }]);
  assert.deepEqual(obrazeniaPoTatuazu(ob, 3), [{ typ: "obuchowe", wartosc: 1 }]);
  assert.equal(obrazeniaPoTatuazu(ob, 0), ob);
});

test("trucizna w ustach (Żaba), Ugryzienie Żmii i Trujący Rzyg", () => {
  assert.equal(atakUstami({ bron: { naturalna: true, nazwa: "Kły" } }), true);
  assert.equal(atakUstami({ bron: { naturalna: false, nazwa: "Kły" } }), false);
  assert.equal(atakUstami({ bron: { naturalna: true, nazwa: "Szczypce" } }), false);
  assert.equal(atakUstami({ zdolnosc: "Oplucie" }), true);
  assert.equal(ugryzienieZmii("Ugryzienie"), true);
  assert.equal(ugryzienieZmii("Żmija: ukąszenie"), true);
  assert.equal(ugryzienieZmii("Atak"), false);
  const t = { receptura: "r1", nazwa: "Głupik" };
  let usta = wezDoUst(null, t, 3);
  assert.deepEqual(usta, { receptura: "r1", nazwa: "Głupik", dawki: 3, wziete: 3 });
  assert.equal(pelneUsta(usta), true);
  // Ta sama trucizna dochodzi, inna zastępuje starą.
  assert.equal(wezDoUst(usta, t, 2).dawki, 5);
  assert.deepEqual(wezDoUst(usta, { receptura: "r2", nazwa: "Jad" }, 1), { receptura: "r2", nazwa: "Jad", dawki: 1, wziete: 1 });
  usta = zuzyjZUst(usta);
  assert.deepEqual(usta, { receptura: "r1", nazwa: "Głupik", dawki: 2, wziete: 3 });
  assert.equal(pelneUsta(usta), false);
  assert.deepEqual(zuzyjZUst(usta, 5), { receptura: "", nazwa: "", dawki: 0, wziete: 0 });
  assert.equal(pelneUsta({ dawki: 0, wziete: 0 }), false);
  assert.equal(ZDOLNOSCI_Z_OBSZAREM.trujacyRzyg.usta, true);
});

test("Podpalona Broń: oliwa na 3 ataki, potem efekt znika", () => {
  assert.deepEqual(poUzyciuPreparatu(0, 3), { uzycia: 1, koniec: false });
  assert.deepEqual(poUzyciuPreparatu(2, 3), { uzycia: 3, koniec: true });
  assert.deepEqual(poUzyciuPreparatu(undefined, 0), { uzycia: 1, koniec: false });
  const [w] = wierszePreparatow([{ skrypt: "podpalonaBron", nazwa: "Oliwa", efekt: "e1", receptura: "r" }], { wrecz: true });
  assert.equal(w.preparat.efekt, "e1");
  assert.equal(w.preparat.uzycia, 3);
  const [s] = wierszePreparatow([{ skrypt: "salamandra", nazwa: "Oliwa", efekt: "e2", receptura: "r" }], { wrecz: true });
  assert.equal(s.preparat.uzycia, 0);
});
