import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parsujBudowe, nastepneMiejsca, czyKoniec, moznaZakonczyc, ocenSlowo, kartaWyzwolenia, wyzwalaZBudowy,
  trudnoscSlowa, obrazeniaZaPorazke, odchylenieSlowa, pasuje, rodzajSlowa, opisWolnychSlow, obszarKarty
} from "../module/rules/arkana.mjs";

const M = (rodzaj, o = {}) => ({ rodzaj, grupa: "", slowo: "", wiele: false, ...o });

/** Dziesięć budów ze strony zasad (Postać, typy Maga). */
const BUDOWY = {
  podstawowa: ["Intencja > Projekcja > Alokacja", [M("intencja"), M("projekcja"), M("alokacja")]],
  wolna: ["Intencja (+) > Projekcja > Alokacja (+)", [M("intencja", { wiele: true }), M("projekcja"), M("alokacja", { wiele: true })]],
  mokoszy: ["Intencja > Alokacja > Projekcja (+) > Zamknięcie", [M("intencja"), M("alokacja"), M("projekcja", { wiele: true }), M("wolne", { slowo: "Zamknięcie" })]],
  rarogona: ["Intencja (+) > Projekcja > Alokacja", [M("intencja", { wiele: true }), M("projekcja"), M("alokacja")]],
  welesa: ["Alokacja > Przemiana > Słowo Transformacji (+) > Słowo Zamknięcia",
    [M("alokacja"), M("intencja", { slowo: "Przemiana" }), M("projekcja", { grupa: "projekcje-transformacji", wiele: true }), M("wolne", { slowo: "Zamknięcie" })]],
  zaklinajaca: ["Intencja > Alokacja Na Dłoń", [M("intencja"), M("alokacja", { slowo: "Na Dłoń" })]],
  bryzara: ["Projekcja > Intencja > Alokacja (+) > Zamknięcie", [M("projekcja"), M("intencja"), M("alokacja", { wiele: true }), M("wolne", { slowo: "Zamknięcie" })]],
  petajaca: ["Projekcja > Alokacja > Intencja (+) > Zamknięcie", [M("projekcja"), M("alokacja"), M("intencja", { wiele: true }), M("wolne", { slowo: "Zamknięcie" })]],
  pusta: ["Projekcja > Alokacja", [M("projekcja"), M("alokacja")]],
  dziewanny: ["Alokacja > Nasycenie > Wzrost (+) > Zamknięcie",
    [M("alokacja"), M("intencja", { slowo: "Nasycenie" }), M("projekcja", { grupa: "slowa-wzrostu", wiele: true }), M("wolne", { slowo: "Zamknięcie" })]]
};
const formula = (k, o = {}) => ({ miejsca: parsujBudowe(BUDOWY[k][0]).miejsca, ...o });

/** Słowa do testów: nazwa i grupa (rodzaj wynika z grupy). */
const S = {
  uderzenie: { nazwa: "Uderzenie", grupa: "intencje-destrukcji" },
  odrzucenie: { nazwa: "Odrzucenie", grupa: "intencje-kinetyczne" },
  pocisk: { nazwa: "Pocisk", grupa: "projekcje-formy" },
  naSiebie: { nazwa: "Na Siebie", grupa: "slowa-alokacji" },
  naDlon: { nazwa: "Na Dłoń", grupa: "slowa-alokacji" },
  zamkniecie: { nazwa: "Zamknięcie", grupa: "slowa-formuly" },
  ogien: { nazwa: "Ogień", grupa: "slowa-zywiolow" },
  stoj: { nazwa: "Stój!", grupa: "slowa-rozkazu", pozaFormula: true },
  przemiana: { nazwa: "Przemiana", grupa: "intencje-bractw" },
  ksztalt: { nazwa: "Kształt Bestii", grupa: "projekcje-transformacji" },
  konar: { nazwa: "Konar", grupa: "slowa-wzrostu" }
};
/** Krok po słowie, tak jak zapisuje go walka/arkana.mjs. */
const krok = (slowo, miejsce) => ({ nazwa: slowo.nazwa, rodzaj: rodzajSlowa(slowo), miejsce });

test("parsujBudowe: wszystkie dziesięć zapisów ze strony", () => {
  for (const [k, [tekst, oczekiwane]] of Object.entries(BUDOWY)) {
    const { miejsca, bledy } = parsujBudowe(tekst);
    assert.deepEqual(bledy, [], k);
    assert.deepEqual(miejsca, oczekiwane, k);
  }
  // Odstępy i znak „›” jak na karcie.
  assert.deepEqual(parsujBudowe("Alokacja >Przemiana › Słowo Transformacji (+)").miejsca.length, 3);
});

test("parsujBudowe: nieznane miejsce i pusta budowa to błąd", () => {
  assert.match(parsujBudowe("Intencja > Kula").bledy[0], /nieznane miejsce „Kula”/);
  assert.match(parsujBudowe("").bledy[0], /pusta/);
});

test("pasuje: rodzaj, grupa i jedno słowo", () => {
  const w = formula("welesa").miejsca;
  assert.ok(pasuje(w[0], S.naSiebie));
  assert.ok(pasuje(w[1], S.przemiana));
  assert.ok(!pasuje(w[1], S.uderzenie));
  assert.ok(pasuje(w[2], S.ksztalt));
  assert.ok(!pasuje(w[2], S.pocisk), "Pocisk to Projekcja, ale nie Słowo Transformacji");
  assert.ok(pasuje(formula("zaklinajaca").miejsca[1], S.naDlon));
  assert.ok(!pasuje(formula("zaklinajaca").miejsca[1], S.naSiebie));
});

test("nastepneMiejsca: początek, zwykłe miejsce, miejsce z (+) i koniec budowy", () => {
  const p = formula("podstawowa").miejsca;
  assert.deepEqual(nastepneMiejsca(p, []), [1]);
  assert.deepEqual(nastepneMiejsca(p, [krok(S.uderzenie, 1)]), [2]);
  assert.deepEqual(nastepneMiejsca(p, [krok(S.uderzenie, 1), krok(S.pocisk, 2), krok(S.naSiebie, 3)]), []);
  const w = formula("wolna").miejsca;
  assert.deepEqual(nastepneMiejsca(w, [krok(S.uderzenie, 1)]), [1, 2]);
  // Wolne Słowo (miejsce 0) nie zmienia kolejności.
  assert.deepEqual(nastepneMiejsca(w, [krok(S.uderzenie, 1), krok(S.ogien, 0)]), [1, 2]);
  assert.deepEqual(nastepneMiejsca(w, [krok(S.uderzenie, 1), krok(S.pocisk, 2), krok(S.naSiebie, 3)]), [3]);
});

test("czyKoniec i moznaZakonczyc", () => {
  const p = formula("podstawowa");
  const pelna = [krok(S.uderzenie, 1), krok(S.pocisk, 2), krok(S.naSiebie, 3)];
  assert.equal(czyKoniec(p.miejsca, pelna.slice(0, 2)), false);
  assert.equal(czyKoniec(p.miejsca, pelna), true);
  // Wolna Formuła po Alokacji się nie kończy (Alokacja ma „(+)”), ale wolno ją zakończyć.
  const w = formula("wolna");
  assert.equal(czyKoniec(w.miejsca, pelna), false);
  assert.equal(moznaZakonczyc(w, pelna), true);
  assert.equal(moznaZakonczyc(w, pelna.slice(0, 2)), false);
  // Pusta Formuła z przerwaniem: wolno skończyć po pierwszym słowie.
  assert.equal(moznaZakonczyc(formula("pusta", { przerwanie: true }), [krok(S.pocisk, 1)]), true);
  assert.equal(moznaZakonczyc(formula("pusta", { przerwanie: true }), []), false);
});

test("ocenSlowo: pasuje, koniec po ostatnim miejscu", () => {
  const p = formula("podstawowa");
  assert.deepEqual(ocenSlowo(p, [], S.uderzenie), { wynik: "pasuje", miejsce: 1, rodzaj: "intencja", koniec: false });
  assert.deepEqual(ocenSlowo(p, [krok(S.uderzenie, 1)], S.pocisk), { wynik: "pasuje", miejsce: 2, rodzaj: "projekcja", koniec: false });
  assert.deepEqual(ocenSlowo(p, [krok(S.uderzenie, 1), krok(S.pocisk, 2)], S.naSiebie), { wynik: "pasuje", miejsce: 3, rodzaj: "alokacja", koniec: true });
  // Miejsce z (+): to samo albo następne.
  const w = formula("wolna");
  assert.equal(ocenSlowo(w, [krok(S.uderzenie, 1)], S.odrzucenie).miejsce, 1);
  assert.equal(ocenSlowo(w, [krok(S.uderzenie, 1)], S.pocisk).miejsce, 2);
});

test("ocenSlowo: poza kolejnością, nowa formuła, Wolne Słowo, Zamknięcie i słowo poza formułą", () => {
  const p = formula("podstawowa");
  // Projekcja na początek Podstawowej Formuły: zła kolejność.
  assert.equal(ocenSlowo(p, [], S.pocisk).wynik, "poza");
  // Druga Intencja po Intencji: poprzednia formuła zerwana, nowa zaczyna się od tej Intencji (strona zasad).
  assert.deepEqual(ocenSlowo(p, [krok(S.uderzenie, 1)], S.odrzucenie), { wynik: "nowa", miejsce: 1, rodzaj: "intencja", koniec: false });
  // Alokacja zamiast Projekcji: zła kolejność.
  assert.equal(ocenSlowo(p, [krok(S.uderzenie, 1)], S.naSiebie).wynik, "poza");
  // Wolne Słowo nie zajmuje miejsca.
  assert.deepEqual(ocenSlowo(p, [krok(S.uderzenie, 1)], S.ogien), { wynik: "wolne", miejsce: 0, rodzaj: "wolne", koniec: false });
  // Zamknięcie kończy w dowolnym miejscu; w Mokoszy zajmuje też ostatnie miejsce budowy.
  assert.deepEqual(ocenSlowo(p, [krok(S.uderzenie, 1)], S.zamkniecie), { wynik: "zamkniecie", miejsce: 0, rodzaj: "zamkniecie", koniec: true });
  const m = formula("mokoszy");
  const kroki = [krok(S.uderzenie, 1), krok(S.naSiebie, 2), krok(S.pocisk, 3)];
  assert.deepEqual(ocenSlowo(m, kroki, S.zamkniecie), { wynik: "zamkniecie", miejsce: 4, rodzaj: "zamkniecie", koniec: true });
  // Słowo Rozkazu idzie bez formuły.
  assert.equal(ocenSlowo(p, [krok(S.uderzenie, 1)], S.stoj).wynik, "pozaFormula");
});

test("wyzwalaZBudowy: zgadza się z formułami ze strony", () => {
  const oczekiwane = { podstawowa: "alokacja", wolna: "alokacja", mokoszy: "projekcja", rarogona: "alokacja", welesa: "projekcja",
    zaklinajaca: "alokacja", bryzara: "alokacja", petajaca: "intencja", pusta: "alokacja", dziewanny: "projekcja" };
  for (const [k, v] of Object.entries(oczekiwane)) assert.equal(wyzwalaZBudowy(formula(k).miejsca), v, k);
});

test("kartaWyzwolenia: które słowa i które nowe", () => {
  const p = formula("podstawowa");
  const kroki = [krok(S.uderzenie, 1), krok(S.pocisk, 2)];
  assert.equal(kartaWyzwolenia(p, kroki), null, "bez Alokacji nie ma karty");
  const pelna = [...kroki, krok(S.naSiebie, 3)];
  assert.deepEqual(kartaWyzwolenia(p, pelna), { slowa: pelna, nowe: 0 });
  // Mokoszy: karta po każdej Projekcji, nowe słowa od poprzedniej karty.
  const m = formula("mokoszy");
  const k1 = [krok(S.uderzenie, 1), krok(S.naSiebie, 2)];
  assert.equal(kartaWyzwolenia(m, k1), null, "Alokacja w Mokoszy nie wyzwala");
  const k2 = [...k1, krok(S.pocisk, 3)];
  assert.deepEqual(kartaWyzwolenia(m, k2), { slowa: k2, nowe: 0 });
  const k3 = [...k2, krok(S.ogien, 0), krok(S.pocisk, 3)];
  assert.deepEqual(kartaWyzwolenia(m, k3, { karta: 3 }), { slowa: k3, nowe: 3 });
  // Zamknięcie na końcu: bez nowych słów nie ma drugiej karty.
  assert.equal(kartaWyzwolenia(m, [...k3, krok(S.zamkniecie, 4)], { karta: 5, koniec: true }), null);
  // Koniec formuły z nowym Wolnym Słowem po karcie: karta na końcu.
  const wolna = formula("wolna");
  const kw = [krok(S.uderzenie, 1), krok(S.pocisk, 2), krok(S.naSiebie, 3), krok(S.ogien, 0), krok(S.zamkniecie, 0)];
  assert.deepEqual(kartaWyzwolenia(wolna, kw, { karta: 3, koniec: true }), { slowa: kw, nowe: 3 });
  // Zamknięcie przed Alokacją: bez efektów.
  assert.equal(kartaWyzwolenia(p, [krok(S.uderzenie, 1), krok(S.zamkniecie, 0)], { koniec: true }), null);
  // Pole „wyzwala” formuły ma pierwszeństwo przed budową.
  assert.equal(kartaWyzwolenia({ ...m, wyzwala: "alokacja" }, k1)?.nowe, 0);
});

test("obszarKarty: kolejna Alokacja bierze kształt ostatniej Projekcji, kolejna Projekcja niesie wcześniejsze Intencje", () => {
  const z = (slowo, maObszar = false) => ({ nazwa: slowo.nazwa, rodzaj: rodzajSlowa(slowo), grupa: slowo.grupa, maObszar });
  const sfera = z({ nazwa: "Sfera", grupa: "projekcje-formy" }, true), wiazka = z({ nazwa: "Wiązka", grupa: "projekcje-formy" }, true);
  const uderzenie = z(S.uderzenie), odrzucenie = z(S.odrzucenie), pocisk = z(S.pocisk), naSiebie = z(S.naSiebie), naDlon = z(S.naDlon), ogien = z(S.ogien);
  // Podstawowa: Projekcja i Intencja trafiają w obszar, Alokacja (Na Dłoń działa na maga) nie.
  assert.deepEqual(obszarKarty([uderzenie, sfera, naDlon], 0), { zrodlo: 1, wObszarze: [0, 1] });
  assert.deepEqual(obszarKarty([uderzenie, pocisk, naSiebie], 0), { zrodlo: -1, wObszarze: [] }, "Pocisk nie ma obszaru");
  // Bryzara: druga Alokacja.
  const b = [sfera, uderzenie, naSiebie, naSiebie];
  assert.deepEqual(obszarKarty(b, 0), { zrodlo: 0, wObszarze: [0, 1] });
  assert.deepEqual(obszarKarty(b, 3), { zrodlo: 0, wObszarze: [0, 1] });
  assert.deepEqual(obszarKarty([pocisk, uderzenie, naSiebie, naSiebie], 3).zrodlo, -1);
  // Mokoszy: druga Projekcja niesie Intencję i Żywioł, ale nie efekt poprzedniej Projekcji.
  assert.deepEqual(obszarKarty([uderzenie, naSiebie, sfera, ogien, wiazka], 3), { zrodlo: 4, wObszarze: [0, 3, 4] });
  assert.deepEqual(obszarKarty([uderzenie, naSiebie, sfera, pocisk], 3), { zrodlo: -1, wObszarze: [] }, "nowa Projekcja bez obszaru");
  assert.deepEqual(obszarKarty([ogien, uderzenie, naSiebie, sfera, wiazka], 4).wObszarze, [0, 1, 4]);
  // Pętająca: sama nowa Intencja nie dostaje obszaru.
  assert.equal(obszarKarty([sfera, naSiebie, uderzenie, odrzucenie], 3).zrodlo, -1);
  assert.deepEqual(obszarKarty([], 0), { zrodlo: -1, wObszarze: [] });
});

test("trudnoscSlowa: Poziom, własna Trudność i Wzmocnienia", () => {
  assert.equal(trudnoscSlowa({ poziom: 3, trudnosc: 0 }, 0), 3);
  assert.equal(trudnoscSlowa({ poziom: 3, trudnosc: 0 }, 2, { tryb: "poziom" }), 9);
  assert.equal(trudnoscSlowa({ poziom: 2, trudnosc: 6 }, 1, { tryb: "poziom" }), 8, "Chwyt: Trudność 6, Poziom 2");
  assert.equal(trudnoscSlowa({ poziom: 3, trudnosc: 0 }, 2, { tryb: "stala", stala: 2 }), 7);
});

test("obrazeniaZaPorazke: 1 za każdy brakujący sukces", () => {
  assert.equal(obrazeniaZaPorazke(1, 4), 3);
  assert.equal(obrazeniaZaPorazke(5, 4), 0);
  assert.equal(obrazeniaZaPorazke(0, 3, 2), 6);
});

test("odchylenieSlowa: metr za brakujący sukces, kierunek z 1k8 (1 = północ)", () => {
  assert.deepEqual(odchylenieSlowa(1, 4, 1), { brak: 3, metry: 3, kierunek: "n" });
  assert.deepEqual(odchylenieSlowa(2, 4, 3), { brak: 2, metry: 2, kierunek: "e" });
  assert.deepEqual(odchylenieSlowa(2, 4, 8), { brak: 2, metry: 2, kierunek: "nw" });
  assert.deepEqual(odchylenieSlowa(4, 4, 5), { brak: 0, metry: 0, kierunek: null });
});

test("Wolne Słowa trwającej formuły mają liczbę Wzmocnień", () => {
  const kroki = [{ nazwa: "Pocisk", miejsce: 1, wzmocnienia: 3 }, { nazwa: "Ogień", miejsce: 0, wzmocnienia: 2 }, { nazwa: "Wiatr", miejsce: 0, wzmocnienia: 0 }];
  assert.equal(opisWolnychSlow(kroki), "Ogień +2, Wiatr");
  assert.equal(opisWolnychSlow([]), "");
});
