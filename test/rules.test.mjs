import { test } from "node:test";
import assert from "node:assert/strict";
import { ATRYBUTY } from "../module/config.mjs";
import { zrodlaTestu, zrodlaZeStanow, sumaPuli, zakresyTestu } from "../module/rules/pule.mjs";
import { ocenTest, policzSukcesy, odmianaSukcesow } from "../module/rules/wynik.mjs";
import { rozstrzygnijAtak, progObrony, rozstrzygnijSpor, moznaRozpoczacSpor, moznaBronicSie, sasiedniePola, zaskoczonyWObronie } from "../module/rules/starcie.mjs";
import { celeNakladania } from "../module/rules/efekty-czasowe.mjs";
import { policzObrazenia, penetracjaBroni, zastosujObrazenia, rozdzielZatrucie, stanyZBroni, wylecz } from "../module/rules/obrazenia.mjs";
import { policzPochodne, policzPochodneBestii } from "../module/rules/pochodne.mjs";
import { UMIEJETNOSCI } from "../module/config.mjs";
import { zamianyZaslony, wierszePuliZAtutow as puleZAtutow, wierszeTrudnosciZAtutow as trudnosciZAtutow, trudnoscPoAtutach as trudnoscPo, napisTrudnosci } from "../module/rules/atuty.mjs";
import { FORMULY_INICJATYWY, MIEJSCA_INICJATYWY, kosciInicjatywy, losRemisu, porownajInicjatywe, czyZaskoczony, turyBestii, inicjatywaDrugiejTury, idsDoRzutuInicjatywy, pierwszaRundaPostaci } from "../module/rules/inicjatywa.mjs";

/** Minimalny `system` postaci, jak z DataModelu. */
function postac(atr = {}) {
  const atrybuty = {};
  for (const k of Object.keys(ATRYBUTY)) atrybuty[k] = { wartosc: atr[k] ?? 1, mod: 0 };
  return {
    atrybuty,
    zdrowie: { fizyczne: 0, obuchowe: 0, sposob: "czlowiek", atrybuty: [], bonusy: [], mutacje1: 0, mutacje2: 0 },
    zatrucie: { atrybuty: [], bonusy: [] },
    pancerz: { mod: 0 }, odpornosc: { mod: 0 }, obrona: { mod: 0 },
    zaslona: { podstawa: 1, mod: 0, atrybuty: [], bonusy: [] },
    parowanie: { podstawa: 1, mod: 0, atrybuty: [], bonusy: [] },
    unik: { atrybut: "zrecznosc", mod: 0, atrybuty: [], bonusy: [] },
    ruch: { sposob: "podstawowy", atrybut: "", bonusy: [] },
    ciezar: { wlasny: 0, mod: 0 }, splendor: { bazowy: 0 }, heroizm: { wartosc: 0 },
    pd: { start: 0, bonus: 0, przychody: [], rozchody: [] }
  };
}

test("pula: sam atrybut ×2, umiejętność bez mnożenia, mod grupy i globalny", () => {
  const atrybut = { etykieta: "Siła", wartosc: 3, mod: 1 };
  assert.equal(sumaPuli(zrodlaTestu({ atrybut, modGrupy: { etykieta: "Fiz", wartosc: 1 } })), 9);
  const z = zrodlaTestu({ atrybut, umiejetnosc: { etykieta: "Atletyka", poziom: 2, bonus: 1 },
    modGrupy: { etykieta: "Fiz", wartosc: -1 }, globalny: -1 });
  assert.equal(sumaPuli(z), 4 + 2 + 1 - 1 - 1);
});

test("pula nie spada poniżej 0, odznaczone źródło się nie liczy", () => {
  assert.equal(sumaPuli([{ wartosc: 2 }, { wartosc: -5 }]), 0);
  assert.equal(sumaPuli([{ wartosc: 2 }, { wartosc: 3, aktywne: false }]), 2);
});

test("stany: Zmęczenie × poziom, Osłabienie jednym znacznikiem, zakresy", () => {
  const z = zrodlaZeStanow({ zmeczenie: 2, oslabienie: 3, powalenie: 1, rozkojarzenie: 1 }, zakresyTestu("fizyczny", "atletyka"));
  const w = Object.fromEntries(z.map(x => [x.stan, x.wartosc]));
  assert.deepEqual(w, { zmeczenie: -2, oslabienie: -2, powalenie: -2 });
  assert.ok(zakresyTestu("psychiczny", "percepcja").includes("percepcja"));
});

test("odmiana słowa „sukces” po liczbie", () => {
  const formy = [0, 1, 2, 4, 5, 12, 22].map(odmianaSukcesow);
  assert.deepEqual(formy, ["many", "one", "few", "few", "many", "many", "few"]);
});

test("wynik: sukces od 4, Przebicie ponad Trudność, krytyki", () => {
  assert.equal(policzSukcesy([1, 3, 4, 6]), 2);
  const w = ocenTest({ wyniki: [4, 5, 6, 1], trudnosc: 2 });
  assert.equal(w.sukcesy, 3); assert.equal(w.przebicie, 1); assert.ok(w.zdany);
  assert.ok(ocenTest({ wyniki: [1, 2, 3] }).krytycznaPorazka);
  assert.ok(ocenTest({ wyniki: [4, 6] }).krytycznySukces);
  assert.ok(!ocenTest({ wyniki: [4, 6] , krytycznySukces: false }).krytycznySukces);
  const h = ocenTest({ wyniki: [1, 1], trudnosc: 2, dodatkowe: 3 });
  assert.equal(h.sukcesy, 3); assert.ok(h.zdany);
});

test("atak: remis wygrywa atakujący (ale 0:0 chybia), Przebicie to nadwyżka", () => {
  assert.deepEqual(rozstrzygnijAtak({ sukcesyAtaku: 3, obrona: 3 }), { trafienie: true, przebicie: 0 });
  assert.deepEqual(rozstrzygnijAtak({ sukcesyAtaku: 0, obrona: 0 }), { trafienie: false, przebicie: 0 });
  assert.deepEqual(rozstrzygnijAtak({ sukcesyAtaku: 2, obrona: 3 }), { trafienie: false, przebicie: 0 });
  assert.deepEqual(rozstrzygnijAtak({ sukcesyAtaku: 5, obrona: 2 }), { trafienie: true, przebicie: 3 });
  assert.deepEqual(rozstrzygnijAtak({ sukcesyAtaku: 2, obrona: 9, automatyczneTrafienie: true }), { trafienie: true, przebicie: 2 });
  assert.equal(progObrony({ obrona: 4, zaslona: 2, reakcja: 3 }), 9);
  assert.equal(progObrony({ obrona: 0, minimum: 2 }), 2);
});

test("obrażenia: Pancerz z penetracją, Odporność, konwersja u Oszołomionego", () => {
  assert.equal(penetracjaBroni(["kolna", "sieczna"]), 1);
  assert.equal(penetracjaBroni(["palna"], 1), 3);
  const f = policzObrazenia({ typ: "fizyczne", bazowe: 2, przebicie: 3, pancerz: 3, penetracja: 1 });
  assert.equal(f.wynik, 3);
  assert.equal(policzObrazenia({ typ: "fizyczne", bazowe: 1, pancerz: 5 }).wynik, 0);
  const o = policzObrazenia({ typ: "obuchowe", bazowe: 2, przebicie: 1, odpornosc: 1, oszolomiony: true });
  assert.equal(o.wynik, 2); assert.equal(o.typDocelowy, "fizyczne");
  assert.equal(policzObrazenia({ typ: "fizyczne", bazowe: 3, pancerz: 3, nieuniknione: true }).wynik, 3);
});

test("zastosowanie obrażeń, stany z broni, leczenie", () => {
  const w = zastosujObrazenia({ fizyczne: 1, obuchowe: 0, zatrucie: 0 }, [
    { typDocelowy: "fizyczne", wynik: 3 }, { typDocelowy: "krwawienie", wynik: 1 }, { typDocelowy: "zatrucie", wynik: 2 }]);
  assert.deepEqual(w, { fizyczne: 4, obuchowe: 0, zatrucie: 2, stany: { krwawienie: 1 } });
  assert.deepEqual(stanyZBroni(["sieczna", "obuchowa"], 4), [{ id: "krwawienie", poziom: 1 }, { id: "oszolomienie", poziom: 1 }]);
  assert.deepEqual(stanyZBroni(["obuchowa"], 4, 5), []);
  assert.deepEqual(wylecz({ fizyczne: 2, obuchowe: 3 }, 4), { fizyczne: 0, obuchowe: 1 });
});

test("Zdrowie = 9 + Krzepa² (Krzepa 2 → 13, Krzepa 3 → 18), aktualne minus obrażenia", () => {
  assert.equal(policzPochodne(postac({ krzepa: 2 })).zdrowie.max, 13);
  const s = postac({ krzepa: 3 }); s.zdrowie.fizyczne = 2; s.zdrowie.obuchowe = 1;
  policzPochodne(s);
  assert.equal(s.zdrowie.max, 18); assert.equal(s.zdrowie.value, 15);
  const b = postac({ krzepa: 2, sila: 2, wola: 3 }); b.zdrowie.sposob = "czlowiekSowa"; b.zdrowie.mutacje2 = 1;
  assert.equal(policzPochodne(b).zdrowie.max, 4 + 9 + 2 + 3 - 2);
});

test("Obrona, Zasłona, Parowanie, Unik, Pancerz z przedmiotów", () => {
  const s = postac({ zrecznosc: 3, intuicja: 2 });
  policzPochodne(s, { pancerze: [{ obrona: 2, pancerz: 2, odpornosc: 0 }], tarcze: [{ zaslona: 3, parowanie: 3 }] });
  assert.equal(s.obrona.wartosc, 7);
  assert.equal(s.pancerz.wartosc, 2);
  // Premia tarczy zastępuje podstawę 1 (rules/pochodne.mjs).
  assert.equal(s.zaslona.wartosc, 3);
  assert.equal(s.parowanie.wartosc, 3);
  assert.equal(s.unik.wartosc, 3);
  assert.equal(s.ruch.wartosc, 3);
});

test("PD i poziom doświadczenia (1 poziom za każde pełne 50 PD powyżej 250)", () => {
  const s = postac(); s.pd.start = 200; s.pd.przychody = [{ wartosc: 120 }]; s.pd.rozchody = [{ wartosc: 50 }];
  policzPochodne(s);
  assert.equal(s.pd.max, 320); assert.equal(s.pd.wartosc, 270); assert.equal(s.pd.poziom, 1);
  // Koszt z karty + poprawka −20 („trening z mistrzem”), cechy negatywne powiększają pulę.
  s.pd.rozchody = [{ wartosc: -20 }];
  policzPochodne(s, { rozwoj: { grupy: [], razem: 100, negatywne: 30 } });
  assert.equal(s.pd.wydane, 80); assert.equal(s.pd.max, 350); assert.equal(s.pd.wartosc, 270);
});

/** Minimalny `system` bestii: jak postać, ale z ustawieniami bestii (Życie = Krzepa², Ruch = Krzepa). */
function bestia(atr, { pancerz = 0, akcje = 2, reakcje = 1 } = {}) {
  const s = postac({ wola: 0, charyzma: 0, ...atr });
  s.zdrowie.sposob = "bestia";
  s.ruch.sposob = "krzepa";
  s.pancerz.mod = pancerz;
  s.akcje = { wartosc: 0 }; s.reakcje = { wartosc: 0 };
  s.umiejetnosci = Object.fromEntries(Object.keys(UMIEJETNOSCI).map(k => [k, { poziom: 0, bonus: 0, bonusy: [] }]));
  s.bestia = { akcje, reakcje, modAtaku: 0, modObrazen: 0 };
  return policzPochodneBestii(s);
}

// Bloki z Księgi Bestii, sekcja Psowate: atrybuty → Atak, Obrażenia, Obrona, Ruch, Życie, Pancerz, Poziom Umiejętności.
const PSOWATE = [
  ["Pies",      { sila: 2, zrecznosc: 1, krzepa: 2, intelekt: 1, intuicja: 2 }, 0, { atak: 3, obr: 2, obrona: 3, ruch: 2, zycie: 4,  pu: 1 }],
  ["Wilk",      { sila: 3, zrecznosc: 3, krzepa: 3, intelekt: 1, intuicja: 2 }, 0, { atak: 6, obr: 3, obrona: 5, ruch: 3, zycie: 9,  pu: 1 }],
  ["Wilk Alfa", { sila: 3, zrecznosc: 4, krzepa: 4, intelekt: 2, intuicja: 2 }, 0, { atak: 7, obr: 3, obrona: 6, ruch: 4, zycie: 16, pu: 2 }],
  ["Hiena",     { sila: 4, zrecznosc: 2, krzepa: 4, intelekt: 1, intuicja: 2 }, 1, { atak: 6, obr: 4, obrona: 4, ruch: 4, zycie: 16, pu: 1 }],
  ["Warg",      { sila: 5, zrecznosc: 4, krzepa: 6, wola: 2, intelekt: 3, intuicja: 2 }, 2, { atak: 9, obr: 5, obrona: 6, ruch: 6, zycie: 36, pu: 3 }]
];

for (const [nazwa, atr, pancerz, w] of PSOWATE) {
  test(`bestia: ${nazwa} zgadza się z Bestiariuszem`, () => {
    const s = bestia(atr, { pancerz });
    assert.equal(s.bestia.atak, w.atak, "Atak");
    assert.equal(s.bestia.obrazenia, w.obr, "Obrażenia");
    assert.equal(s.obrona.wartosc, w.obrona, "Obrona");
    assert.equal(s.ruch.wartosc, w.ruch, "Ruch");
    assert.equal(s.zdrowie.max, w.zycie, "Życie");
    assert.equal(s.pancerz.wartosc, pancerz, "Pancerz");
    assert.equal(s.bestia.poziomUmiejetnosci, w.pu, "Poziom Umiejętności");
  });
}

test("bestia: pula umiejętności = atrybut + Intelekt, limity akcji z bloku, poprawki MG", () => {
  const s = bestia({ sila: 3, zrecznosc: 3, krzepa: 3, intelekt: 1, intuicja: 2 }, { akcje: 2, reakcje: 1 });
  // Bieganie (Krzepa 3) + Intelekt 1 = 4; w podręczniku: Krzepa 3 i Intelekt 2 dają 5.
  assert.equal(s.atrybuty.krzepa.pula + s.umiejetnosci.bieganie.poziom, 4);
  assert.equal(s.akcje.max, 2); assert.equal(s.reakcje.max, 1);
  assert.equal(s.bestia.dzialaniaPoziom, 1);
  const p = bestia({ sila: 3, zrecznosc: 3, krzepa: 3, intelekt: 2, intuicja: 2 });
  assert.equal(p.atrybuty.krzepa.pula + p.umiejetnosci.bieganie.poziom, 5);
  const m = postac({ sila: 3, zrecznosc: 3 });
  m.zdrowie.sposob = "bestia"; m.ruch.sposob = "krzepa"; m.akcje = {}; m.reakcje = {}; m.umiejetnosci = {};
  m.bestia = { akcje: 2, reakcje: 1, modAtaku: 1, modObrazen: -1 };
  policzPochodneBestii(m);
  assert.equal(m.bestia.atak, 7); assert.equal(m.bestia.obrazenia, 2);
});

test("postać liczy się po staremu (Zdrowie 9 + Krzepa², Ruch 3 m)", () => {
  const s = policzPochodne(postac({ krzepa: 3 }));
  assert.equal(s.zdrowie.max, 18);
  assert.equal(s.ruch.wartosc, 3);
  assert.equal(s.bestia, undefined);
});

// Inicjatywa (talesofeleora.com, „Walka / Rozpoczęcie Walki”): suma (Intuicja)k6, remis: Intuicja, Zręczność, los.
const kolejnosc = lista => [...lista].sort(porownajInicjatywe).map(x => x.n);

test("inicjatywa: liczba kości = Intuicja, nigdy poniżej 0", () => {
  assert.equal(kosciInicjatywy(3), 3);
  assert.equal(kosciInicjatywy(0), 0);
  assert.equal(kosciInicjatywy(-1), 0);
  assert.equal(kosciInicjatywy(undefined), 0);
  const s = postac({ intuicja: 2 });
  s.atrybuty.intuicja.mod = -4;
  assert.equal(policzPochodne(s).inicjatywa.kosci, 0);
  assert.equal(policzPochodne(postac({ intuicja: 3 })).inicjatywa.kosci, 3);
  assert.equal(bestia({ sila: 2, zrecznosc: 1, krzepa: 2, intelekt: 1, intuicja: 2 }).inicjatywa.kosci, 2);
});

test("inicjatywa: obie formuły rzucają kości z inicjatywa.kosci i dodają bonus", () => {
  for (const tryb of ["podrecznik", "roll20"]) {
    assert.match(FORMULY_INICJATYWY[tryb], /^\(@inicjatywa\.kosci\)d6 \+ @walka\.inicjatywaBonus/);
    assert.ok(tryb in MIEJSCA_INICJATYWY);
  }
  assert.equal(MIEJSCA_INICJATYWY.podrecznik, 0);
  assert.equal(FORMULY_INICJATYWY.podrecznik.includes("/"), false);
});

test("inicjatywa: wyższy wynik pierwszy, remis rozstrzyga Intuicja, potem Zręczność, potem los", () => {
  assert.deepEqual(kolejnosc([
    { n: "a", inicjatywa: 8, intuicja: 3, zrecznosc: 3, los: 1 },
    { n: "b", inicjatywa: 11, intuicja: 1, zrecznosc: 1, los: 2 }
  ]), ["b", "a"]);
  assert.deepEqual(kolejnosc([
    { n: "a", inicjatywa: 10, intuicja: 2, zrecznosc: 5, los: 1 },
    { n: "b", inicjatywa: 10, intuicja: 3, zrecznosc: 1, los: 2 }
  ]), ["b", "a"]);
  assert.deepEqual(kolejnosc([
    { n: "a", inicjatywa: 10, intuicja: 3, zrecznosc: 2, los: 1 },
    { n: "b", inicjatywa: 10, intuicja: 3, zrecznosc: 4, los: 2 }
  ]), ["b", "a"]);
  assert.deepEqual(kolejnosc([
    { n: "a", inicjatywa: 10, intuicja: 3, zrecznosc: 3, los: 9 },
    { n: "b", inicjatywa: 10, intuicja: 3, zrecznosc: 3, los: 4 }
  ]), ["b", "a"]);
});

test("inicjatywa: remisy działają też przy pulach od 10 w górę (tryb Roll20 by się tu mylił)", () => {
  assert.deepEqual(kolejnosc([
    { n: "a", inicjatywa: 30, intuicja: 9, zrecznosc: 12, los: 1 },
    { n: "b", inicjatywa: 30, intuicja: 10, zrecznosc: 1, los: 2 }
  ]), ["b", "a"]);
});

test("inicjatywa: uczestnicy bez rzutu idą na koniec", () => {
  assert.deepEqual(kolejnosc([
    { n: "a", inicjatywa: null, intuicja: 6, zrecznosc: 6, los: 1 },
    { n: "b", inicjatywa: 2, intuicja: 1, zrecznosc: 1, los: 2 },
    { n: "c", inicjatywa: undefined, intuicja: 1, zrecznosc: 1, los: 3 }
  ]), ["b", "a", "c"]);
  assert.deepEqual(kolejnosc([
    { n: "a", inicjatywa: 0, intuicja: 1, zrecznosc: 1, los: 1 },
    { n: "b", inicjatywa: null, intuicja: 6, zrecznosc: 6, los: 2 }
  ]), ["a", "b"]);
});

test("inicjatywa: los remisu stały dla id, różny dla różnych id", () => {
  assert.equal(losRemisu("abcDEF1234567890"), losRemisu("abcDEF1234567890"));
  const ids = ["Xk3mP0aQ9rT2vB7c", "a1b2c3d4e5f6g7h8", "ZZZZZZZZZZZZZZZZ", "0000000000000001"];
  assert.equal(new Set(ids.map(losRemisu)).size, ids.length);
});

/* ---------- Atuty ---------- */
import { efektyAtutow, maSytuacje, wierszePuliZAtutow, premieStatystyk, premieLimitow, ochronaZAtutow, zmianyObrazen, reakcjeAtutow, wierszeBroniZAtutow } from "../module/rules/atuty.mjs";

const atut = (name, efekty, aktywna = true) => ({ name, system: { aktywna, efekty } });
const efekt = (rodzaj, cel, inne = {}) => ({ rodzaj, cel, wartosc: 1, naPoziom: "", typ: "", zawsze: true, nazwa: "", opis: "", ...inne });

test("atuty: efekty tylko z aktywnych atutów, z nazwą źródła", () => {
  const e = efektyAtutow([atut("Gruba Skóra", [efekt("statystyka", "pancerz")]), atut("Wyłączony", [efekt("statystyka", "pancerz")], false)]);
  assert.equal(e.length, 1);
  assert.equal(e[0].zrodlo, "Gruba Skóra");
});

test("atuty: wiersze puli pasują do celów, „zawsze: false” daje wiersz odznaczony", () => {
  const e = efektyAtutow([atut("A", [efekt("pula", "atak", { wartosc: 2 }), efekt("pula", "atletyka", { zawsze: false }), efekt("pula", "obrona")])]);
  assert.deepEqual(wierszePuliZAtutow(e, ["atak", "sila"]).map(w => [w.wartosc, w.aktywne]), [[2, true]]);
  assert.deepEqual(wierszePuliZAtutow(e, ["test", "sila", "atletyka"]).map(w => [w.wartosc, w.aktywne]), [[1, false]]);
  assert.equal(wierszePuliZAtutow(e, ["obrona"]).length, 1);
});

test("atuty: statystyki z mnożnikiem atrybutu, limity, ochrona", () => {
  const e = efektyAtutow([atut("Z Innej Gliny", [efekt("statystyka", "zdrowie", { wartosc: 2, naPoziom: "krzepa" })]),
    atut("X", [efekt("statystyka", "pancerz"), efekt("limit", "reakcje"), efekt("ochrona", "obuchowe")])]);
  assert.deepEqual(premieStatystyk(e, { krzepa: 3 }), { zdrowie: 6, pancerz: 1 });
  assert.deepEqual(premieLimitow(e), { akcje: 0, reakcje: 1, celowanie: 0 });
  assert.deepEqual(ochronaZAtutow(e), { obuchowe: 1 });
});

test("atuty: stała premia z „zawsze: false” działa tylko przy włączonej sytuacji atutu", () => {
  const zolw = (sytuacja) => ({ name: "Żółw", system: { aktywna: true, sytuacja, warunek: "pod działaniem maści", efekty: [
    efekt("statystyka", "obrona", { zawsze: false }), efekt("ochrona", "fizyczne", { zawsze: false }), efekt("limit", "reakcje", { zawsze: false }),
    efekt("pula", "atak", { zawsze: false })] } });
  const wyl = efektyAtutow([zolw(false)]);
  assert.deepEqual(premieStatystyk(wyl), {});
  assert.deepEqual(ochronaZAtutow(wyl), {});
  assert.deepEqual(premieLimitow(wyl), { akcje: 0, reakcje: 0, celowanie: 0 });
  assert.deepEqual(wierszePuliZAtutow(wyl, ["atak"]).map(w => w.aktywne), [false]);
  const wl = efektyAtutow([zolw(true)]);
  assert.deepEqual(premieStatystyk(wl), { obrona: 1 });
  assert.deepEqual(ochronaZAtutow(wl), { fizyczne: 1 });
  assert.deepEqual(premieLimitow(wl), { akcje: 0, reakcje: 1, celowanie: 0 });
  assert.deepEqual(wierszePuliZAtutow(wl, ["atak"]).map(w => w.aktywne), [true]);
  const s = policzPochodne(postac({}), { atuty: wl });
  assert.equal(s.obrona.wartosc, policzPochodne(postac({}), { atuty: wyl }).obrona.wartosc + 1);
  // Wyłączony atut nie działa mimo włączonej sytuacji.
  assert.deepEqual(premieStatystyk(efektyAtutow([{ ...zolw(true), system: { ...zolw(true).system, aktywna: false } }])), {});
});

test("atuty: przełącznik sytuacji działa też na zdolności z poziomu archetypu (Droga Mazari), nie tylko na atucie", () => {
  const droga = sytuacja => ({ type: "zdolnosc", name: "Pancerz Żółwia (Żółw)", system: { zrodlo: "t1", poziom: 1, aktywna: true, sytuacja,
    warunek: "pod działaniem maści", efekty: [efekt("statystyka", "pancerz", { zawsze: false })] } });
  assert.deepEqual(premieStatystyk(efektyAtutow([droga(false)])), {});
  const wl = efektyAtutow([droga(true)]);
  assert.deepEqual(premieStatystyk(wl), { pancerz: 1 });
  assert.equal(wl[0].zrodlo, "Pancerz Żółwia (Żółw)");
});

test("atuty: przełącznik sytuacji na karcie tylko przy nazwanej sytuacji albo stałej premii warunkowej", () => {
  assert.equal(maSytuacje({ system: { efekty: [efekt("statystyka", "zaslona", { zawsze: false })] } }), true);
  assert.equal(maSytuacje({ system: { warunek: "w Szale", efekty: [efekt("pula", "atak", { zawsze: false })] } }), true);
  assert.equal(maSytuacje({ system: { efekty: [efekt("pula", "atak", { zawsze: false })] } }), false);
  assert.equal(maSytuacje({ system: { efekty: [efekt("statystyka", "pancerz")] } }), false);
  // Bez przełącznika na karcie zapamiętana sytuacja niczego nie włącza.
  const e = efektyAtutow([{ name: "A", system: { sytuacja: true, efekty: [efekt("pula", "atak", { zawsze: false })] } }]);
  assert.equal(e[0].zawsze, false);
});

test("Pancerny: ciężar każdego założonego pancerza o 1 mniejszy, nie poniżej 0", () => {
  const pancerz = ciezar => ({ obrona: 0, pancerz: 1, odpornosc: 0, ciezar });
  const pancerze = [pancerz(3), pancerz(0.5), pancerz(0)];
  const bez = policzPochodne(postac({}), { pancerze, ciezar: 3.5 }).ciezar.wartosc;
  const atuty = efektyAtutow([atut("Pancerny", [efekt("statystyka", "ciezarPancerza", { wartosc: -1 })])]);
  assert.equal(bez, 3.5);
  assert.equal(policzPochodne(postac({}), { pancerze, ciezar: 3.5, atuty }).ciezar.wartosc, 2);
  // Bez założonych pancerzy nic nie zmienia (inny ekwipunek zostaje).
  assert.equal(policzPochodne(postac({}), { ciezar: 4, atuty }).ciezar.wartosc, 4);
});

test("atuty: Zdrowie, Pancerz i limity akcji w wyliczeniach postaci", () => {
  const e = efektyAtutow([atut("Z Innej Gliny", [efekt("statystyka", "zdrowie", { wartosc: 2, naPoziom: "krzepa" })]),
    atut("Gruba Skóra", [efekt("statystyka", "pancerz")]), atut("L", [efekt("limit", "akcje")])]);
  const s = policzPochodne(postac({ krzepa: 3 }), { atuty: e });
  assert.equal(s.zdrowie.max, 18 + 6);
  assert.equal(s.pancerz.wartosc, 1);
  assert.equal(s.akcje.max, 3);
  assert.equal(s.reakcje.max, 1);
});

test("atuty: zmiana typu obrażeń tylko dla pasującego ataku, nowe reakcje", () => {
  const e = efektyAtutow([atut("Skorpion", [efekt("obrazenia", "bezBroni", { typ: "fizyczne", zawsze: false })]),
    atut("Dowódca", [efekt("reakcja", "", { nazwa: "Okrzyk", opis: "x" })])]);
  assert.equal(zmianyObrazen(e, { bezBroni: true }).length, 1);
  assert.equal(zmianyObrazen(e, { wrecz: true }).length, 0);
  assert.equal(zmianyObrazen(e, { bezBroni: true })[0].typ, "fizyczne");
  assert.deepEqual(reakcjeAtutow(e), [{ nazwa: "Okrzyk", opis: "x", zrodlo: "Dowódca" }]);
});

test("obrażenia: ochrona z atutu zmniejsza tylko swój typ, nieuniknione bez redukcji", () => {
  assert.equal(policzObrazenia({ typ: "obuchowe", bazowe: 3, odpornosc: 1, ochrona: { obuchowe: 1 } }).wynik, 1);
  assert.equal(policzObrazenia({ typ: "fizyczne", bazowe: 3, ochrona: { obuchowe: 1 } }).wynik, 3);
  assert.equal(policzObrazenia({ typ: "obuchowe", bazowe: 3, nieuniknione: true, ochrona: { obuchowe: 1 } }).wynik, 3);
  // Słaba głowa (ochrona −1): +1 obrażenie, ale tylko gdy coś przechodzi przez Odporność.
  const slaba = policzObrazenia({ typ: "obuchowe", bazowe: 3, odpornosc: 1, ochrona: { obuchowe: -1 } });
  assert.equal(slaba.wynik, 3); assert.equal(slaba.dodatekAtutu, 1); assert.equal(slaba.redukcjaAtutu, 0);
  assert.equal(policzObrazenia({ typ: "obuchowe", bazowe: 1, odpornosc: 1, ochrona: { obuchowe: -1 } }).wynik, 0);
});

/* ---------- Rany ---------- */
import { wierszRany, grupaCiala, byloFizyczne, najnizszeZdrowie, maRany, przyciskSmierci } from "../module/rules/rany.mjs";

test("karta rany: system nie oznacza śmierci, MG dostaje przycisk przy wierszu 6 albo u postaci już oznaczonej", () => {
  assert.equal(przyciskSmierci({ wiersz: 6, martwy: false }), "oznacz");
  assert.equal(przyciskSmierci({ wiersz: 5, martwy: false }), null);
  assert.equal(przyciskSmierci({ wiersz: 6, martwy: true }), "zdejmij");
  assert.equal(przyciskSmierci({ wiersz: 3, martwy: true }), "zdejmij");
});

// Przy dokładnie 0 Zdrowia bez rany z tabeli: odpowiedzi graczy, gracze 5 (docs/ODPOWIEDZI-GRACZY.md).
test("rany: wiersz z ujemnego Zdrowia (0 → bez rany, −1 → 1, −6 i niżej → 6)", () => {
  assert.deepEqual([0, -1, -2, -3, -5, -6, -9, 2].map(wierszRany), [0, 1, 2, 3, 5, 6, 6, 0]);
});

test("rany: wiersze 3–5 dają Kalectwo, a nogi 3–5 to istniejące cechy Kalectwa", async () => {
  const fs = await import("node:fs");
  const tabela = JSON.parse(fs.readFileSync(new URL("../lang/pl.json", import.meta.url), "utf8")).EL.Rana;
  const cechy = fs.readdirSync(new URL("../content/atuty/", import.meta.url)).filter(f => f.startsWith("kalectwo-"))
    .map(f => /^nazwa:\s*"?([^"\n]+)"?/m.exec(fs.readFileSync(new URL(`../content/atuty/${f}`, import.meta.url), "utf8"))?.[1].trim().toLowerCase());
  for (const grupa of ["glowa", "tulow", "rece", "nogi"]) {
    for (const w of [3, 4, 5]) {
      const m = /^Kalectwo: (.+)\.$/.exec(tabela[grupa][w].skutek);
      assert.ok(m, `${grupa} ${w}: ${tabela[grupa][w].skutek}`);
      // Ręce 4 („Niedowład Ręki”) nie ma na stronie wśród Kalectw, więc nazwy cech sprawdzamy tylko dla nóg.
      if (grupa === "nogi") assert.ok(cechy.includes(`kalectwo: ${m[1].toLowerCase()}`), `brak cechy Kalectwo: ${m[1]}`);
    }
  }
});

test("rany: części ciała, Fizyczne wśród obrażeń, najniższe Zdrowie", () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(grupaCiala), ["glowa", "tulow", "rece", "rece", "nogi", "nogi"]);
  assert.ok(byloFizyczne([{ typDocelowy: "obuchowe", wynik: 2 }, { typDocelowy: "fizyczne", wynik: 1 }]));
  assert.ok(!byloFizyczne([{ typDocelowy: "obuchowe", wynik: 3 }, { typDocelowy: "fizyczne", wynik: 0 }]));
  assert.equal(najnizszeZdrowie(-3, 2), -3);
  assert.equal(najnizszeZdrowie(undefined, -1), -1);
});

test("test sporny: remis wygrywa inicjator, ale 0:0 nie; przewaga to różnica", () => {
  assert.deepEqual(rozstrzygnijSpor({ inicjator: 3, przeciwnik: 3 }), { wygrywa: "inicjator", przewaga: 0 });
  assert.deepEqual(rozstrzygnijSpor({ inicjator: 4, przeciwnik: 1 }), { wygrywa: "inicjator", przewaga: 3 });
  assert.deepEqual(rozstrzygnijSpor({ inicjator: 1, przeciwnik: 2 }), { wygrywa: "przeciwnik", przewaga: 1 });
  assert.equal(rozstrzygnijSpor({ inicjator: 0, przeciwnik: 0 }).wygrywa, "przeciwnik");
});

test("nakładanie efektów: spór dołączony po rzucie dotyczy tylko tych, którzy odpowiedzieli", () => {
  const cele = [{ aktor: "E" }, { aktor: "F" }];
  const spor = [{ aktor: "E", wygrany: false }];
  assert.deepEqual(celeNakladania({ zdany: true, spor, sporZMenu: true }, cele), [{ aktor: "F" }]);
  assert.deepEqual(celeNakladania({ zdany: false, spor, sporZMenu: true }, cele), []);
  assert.deepEqual(celeNakladania({ zdany: true, spor }, cele), []);
});

test("test sporny z dwóch rzutów: które karty można połączyć", () => {
  const t = { rodzaj: "test", aktor: "A" }, atak = { rodzaj: "atak", aktor: "A" };
  const testB = { rodzaj: "test", aktor: "B" }, obronaB = { rodzaj: "obrona", aktor: "B" };
  assert.ok(moznaRozpoczacSpor(t) && moznaRozpoczacSpor(atak));
  assert.ok(!moznaRozpoczacSpor(null) && !moznaRozpoczacSpor(obronaB));
  assert.ok(moznaBronicSie(t, testB) && moznaBronicSie(t, obronaB) && moznaBronicSie(atak, obronaB));
  assert.ok(!moznaBronicSie(atak, testB) && !moznaBronicSie(t, { ...atak, aktor: "B" }));
  assert.ok(!moznaBronicSie(t, { ...testB, aktor: "A" }) && !moznaBronicSie(null, testB) && !moznaBronicSie(t, null));
  for (const pole of ["trybProg", "wspiera", "odpoczynek", "odpowiedz"]) {
    assert.ok(!moznaRozpoczacSpor({ ...t, [pole]: true }), pole);
    assert.ok(!moznaBronicSie(t, { ...testB, [pole]: true }), pole);
    assert.ok(!moznaBronicSie({ ...t, [pole]: true }, testB), pole);
  }
});

test("wsparcie: kości pomocnika liczą się do sukcesów, jego krytyczna porażka oblewa test", () => {
  const z = ocenTest({ wyniki: [4, 1, 5, 6], trudnosc: 2 });
  assert.ok(z.zdany); assert.equal(z.przebicie, 1);
  const p = ocenTest({ wyniki: [4, 5, 6], trudnosc: 1, porazkaWsparcia: true });
  assert.ok(!p.zdany); assert.equal(p.przebicie, 0); assert.ok(p.porazkaWsparcia);
});

test("ciężar: udźwig = Siła + poprawka + atut, atut zmniejsza ciężar wyposażenia (nie poniżej 0)", () => {
  const s = policzPochodne(postac({ sila: 3 }), { ciezar: 5 });
  assert.equal(s.ciezar.max, 3);
  assert.equal(s.ciezar.wartosc, 5);
  assert.equal(s.ciezar.przeciazony, true);
  const z = postac({ sila: 3 });
  z.ciezar.mod = 1;
  const atuty = [{ rodzaj: "statystyka", cel: "ciezar", wartosc: -2 }, { rodzaj: "statystyka", cel: "udzwig", wartosc: 1 }];
  const w = policzPochodne(z, { ciezar: 5, atuty });
  assert.equal(w.ciezar.max, 5);
  assert.equal(w.ciezar.wartosc, 3);
  assert.equal(w.ciezar.przeciazony, false);
  assert.equal(policzPochodne(postac(), { ciezar: 1, atuty: [{ rodzaj: "statystyka", cel: "ciezar", wartosc: -4 }] }).ciezar.wartosc, 0);
});

test("obrażenia: redukcja rozbita na Pancerz/Odporność i atut (do opisu na karcie)", () => {
  const o = policzObrazenia({ typ: "obuchowe", bazowe: 4, odpornosc: 0, ochrona: { obuchowe: 1 } });
  assert.deepEqual([o.wynik, o.redukcja, o.redukcjaPancerza, o.redukcjaAtutu], [3, 1, 0, 1]);
  const f = policzObrazenia({ typ: "fizyczne", bazowe: 2, pancerz: 2, ochrona: { fizyczne: 3 } });
  assert.deepEqual([f.wynik, f.redukcjaPancerza, f.redukcjaAtutu], [0, 2, 0]);
});

test("Oślepienie: bez kar do kości (zmiana zasad, grudzień 2026)", () => {
  for (const zakres of [zakresyTestu("fizyczny", "atletyka"), ["wszystkie", "atak"], ["wszystkie", "obrona"]]) {
    assert.deepEqual(zrodlaZeStanow({ oslepienie: 1 }, zakres), []);
  }
});

test("sąsiednie pola: także po skosie i dla dużych żetonów", () => {
  const a = { x: 5, y: 5, w: 1, h: 1 };
  assert.equal(sasiedniePola(a, { x: 6, y: 5, w: 1, h: 1 }), true);
  assert.equal(sasiedniePola(a, { x: 4, y: 4, w: 1, h: 1 }), true);    // skos
  assert.equal(sasiedniePola(a, { x: 7, y: 5, w: 1, h: 1 }), false);
  assert.equal(sasiedniePola(a, { x: 6, y: 7, w: 1, h: 1 }), false);
  assert.equal(sasiedniePola(a, { x: 6, y: 6, w: 2, h: 2 }), true);    // duży żeton po skosie
  assert.equal(sasiedniePola(a, { x: 3, y: 5, w: 2, h: 2 }), true);    // duży żeton z lewej
  assert.equal(sasiedniePola(a, { x: 2, y: 5, w: 2, h: 2 }), false);
});

test("Oślepiony atakowany z niesąsiedniego pola jest jak Zaskoczony", () => {
  assert.equal(zaskoczonyWObronie({ oslepienie: true, niesasiedni: true }), true);
  assert.equal(zaskoczonyWObronie({ oslepienie: true, niesasiedni: false }), false);
  assert.equal(zaskoczonyWObronie({ oslepienie: false, niesasiedni: true }), false);
  assert.equal(zaskoczonyWObronie({ zaskoczenie: true }), true);
});

test("Rozproszony jest jak Zaskoczony tylko przy ataku (Rozpraszający Krzyk)", () => {
  assert.equal(zaskoczonyWObronie({ rozproszenie: true }), true);
  assert.equal(zaskoczonyWObronie({ rozproszenie: true, atak: false }), false);
  assert.equal(zaskoczonyWObronie({ rozproszenie: false }), false);
  // Zaskoczenie działa też w teście spornym bez ataku.
  assert.equal(zaskoczonyWObronie({ zaskoczenie: true, atak: false }), true);
});

test("Hart, Zwinność i Odskok: wzory z karty Roll20", () => {
  const s = postac({ sila: 2, zrecznosc: 3, intelekt: 2, wola: 3 });
  s.splendor.bazowy = 1;
  s.hart = { mod: 1, atrybuty: ["krzepa"], bonusy: [{ nazwa: "x", wartosc: 2 }] };
  s.zwinnosc = { mod: -1, atrybuty: [], bonusy: [] };
  s.odskok = { mod: 2 };
  policzPochodne(s);
  assert.equal(s.hart.wartosc, 2 + 3 + 1 + 1 + 1 + 2);
  assert.equal(s.zwinnosc.wartosc, 2 + 3 - 1);
  assert.equal(s.odskok.wartosc, 4 + 2);
});

test("Hart i Zwinność liczą się bez pól na starych danych", () => {
  const s = policzPochodne(postac({ intelekt: 2, wola: 2 }));
  assert.equal(s.hart.wartosc, 4);
  assert.equal(s.odskok.wartosc, s.zwinnosc.wartosc);
});

import { policzMagie, trudnoscZaklecia, poziomAlchemii, efektOkrzyku } from "../module/rules/magia.mjs";

test("Magia: Koncentracja i Moc jak w Roll20", () => {
  const s = postac({ wola: 3, intelekt: 2, intuicja: 2 });
  s.umiejetnosci = { arkana: { poziom: 2, bonus: 1 } };
  s.magia = {
    atrybut: "intelekt", umiejetnosc: "arkana", atrybuty: ["intuicja"], bonusyMocy: [{ nazwa: "kostur", wartosc: 1 }], mocMod: 0,
    atrybutKoncentracji: "wola", bonusyKoncentracji: [{ nazwa: "", wartosc: 1 }], koncentracjaMod: -2, gesty: [], adnotacje: ""
  };
  policzPochodne(s);
  assert.equal(s.magia.koncentracja, 3 + 1 - 2);
  assert.equal(s.magia.moc, 2 + 3 + 2 + 1 + 0 + 2);
});

test("Magia: Trudność = Trudność + Poziom × Wzmocnienia", () => {
  assert.equal(trudnoscZaklecia({ trudnosc: 2, poziom: 2 }, 0), 2);
  assert.equal(trudnoscZaklecia({ trudnosc: 2, poziom: 2 }, 2), 6);
  assert.equal(trudnoscZaklecia({ trudnosc: 1, poziom: 3 }, -1), 1);
});

test("Poziom Alchemii i efekt okrzyku", () => {
  const s = postac({ intelekt: 3 });
  s.atrybuty.intelekt.pula = 3;
  s.umiejetnosci = { alchemia: { poziom: 2, bonus: 1 } };
  s.alchemia = { mod: 1 };
  assert.equal(poziomAlchemii(s), 7);
  assert.equal(efektOkrzyku(7, 3), 2);
  assert.equal(efektOkrzyku(2, 3), 0);
  assert.equal(efektOkrzyku(5, 0), 0);
});

test("Kolna i Palna: przebicie Pancerza widoczne w wyniku, płaz bez przebicia, nadwyżka", () => {
  // Sztylet (Kolna) 2 + Przebicie 1 przeciw Pancerzowi 3: Pancerz zdejmuje 2, przebicie 1.
  const k = policzObrazenia({ typ: "fizyczne", bazowe: 2, przebicie: 1, pancerz: 3, penetracja: penetracjaBroni(["kolna"]) });
  assert.equal(k.wynik, 1); assert.equal(k.redukcjaPancerza, 2); assert.equal(k.penetracjaUzyta, 1);
  // Palna przeciw Pancerzowi 1: przebicie liczy się tylko do wysokości Pancerza, bez nadwyżki nic więcej.
  const p = policzObrazenia({ typ: "fizyczne", bazowe: 3, pancerz: 1, penetracja: penetracjaBroni(["palna"]) });
  assert.equal(p.wynik, 3); assert.equal(p.penetracjaUzyta, 1); assert.equal(p.zNadwyzki, 0);
  // Nadwyżka: 2 obrażenia za każdy punkt przebicia ponad Pancerz.
  const n = policzObrazenia({ typ: "fizyczne", bazowe: 3, pancerz: 1, penetracja: 2, nadwyzka: 2 });
  assert.equal(n.zNadwyzki, 2); assert.equal(n.wynik, 5);
  // Płaz (Obuchowe): Odporność, przebicie nie działa.
  const o = policzObrazenia({ typ: "obuchowe", bazowe: 2, odpornosc: 2, penetracja: 1, nadwyzka: 1 });
  assert.equal(o.wynik, 0); assert.equal(o.penetracjaUzyta, 0); assert.equal(o.zNadwyzki, 0);
  // Dodatkowe przebicie z pola broni (Kolna + 1).
  assert.equal(penetracjaBroni(["kolna"], 1), 2);
});

test("Sieczna/Obuchowa: poziomy stanu z broni i atutów (największy), próg", () => {
  assert.deepEqual(stanyZBroni(["sieczna"], 3), []);
  assert.deepEqual(stanyZBroni(["sieczna"], 4, 0, { wszystkie: 3 }), [{ id: "krwawienie", poziom: 3 }]);
  assert.deepEqual(stanyZBroni(["sieczna", "obuchowa"], 5, 5, { krwawienie: 3 }),
    [{ id: "krwawienie", poziom: 3 }, { id: "oszolomienie", poziom: 1 }]);
  assert.deepEqual(stanyZBroni(["sieczna"], 4, 0, { wszystkie: 0, krwawienie: 2 }), [{ id: "krwawienie", poziom: 2 }]);
});

test("atut „Działanie broni”: wiersze okna ataku", () => {
  const ef = efektyAtutow([{ name: "Rzeźnik", system: { efekty: [
    { rodzaj: "bron", cel: "krwawienie", wartosc: 3 },
    { rodzaj: "bron", cel: "penetracja", wartosc: 1, zawsze: false },
    { rodzaj: "bron", cel: "nadwyzka", wartosc: 1 }] } }]);
  const w = wierszeBroniZAtutow(ef);
  assert.deepEqual(w[0], { etykieta: "Rzeźnik", wartosc: 0, aktywne: true, atut: true, poziomStanu: { krwawienie: 3 } });
  assert.equal(w[1].premiaPenetracji, 1); assert.equal(w[1].aktywne, false);
  assert.equal(w[2].nadwyzka, 1);
});

import { zamianyAtrybutu, puleAtrybutow, pasujeDoAtaku } from "../module/rules/atuty.mjs";

test("efekty zdolności i plemienia liczą się jak atuty; wyłączona zdolność nic nie daje", () => {
  const zdolnosc = (name, aktywna = true) => ({ name, type: "zdolnosc", system: { aktywna, efekty: [efekt("statystyka", "parowanie")] } });
  const items = [zdolnosc("Pewne Parowanie"), zdolnosc("Wyłączona", false),
    { name: "Smołycze", type: "plemie", system: { efekty: [efekt("statystyka", "zatrucie")] } }];
  const e = efektyAtutow(items);
  assert.deepEqual(e.map(x => [x.zrodlo, x.cel]), [["Pewne Parowanie", "parowanie"], ["Smołycze", "zatrucie"]]);
  assert.deepEqual(premieStatystyk(e), { parowanie: 1, zatrucie: 1 });
});

test("atut „zamiana”: test umiejętności innym atrybutem jako różnica pul", () => {
  const pule = puleAtrybutow({ atrybuty: { sila: { pula: 2 }, zrecznosc: { pula: 4 }, charyzma: { wartosc: 1, mod: 1 } } });
  assert.deepEqual(pule, { sila: 2, zrecznosc: 4, charyzma: 2 });
  const e = efektyAtutow([atut("Zręczny Pięściarz", [efekt("zamiana", "walkaWrecz", { atrybut: "zrecznosc" })]),
    atut("Inny", [efekt("zamiana", "wystepy", { atrybut: "charyzma", zawsze: false })])]);
  assert.deepEqual(zamianyAtrybutu(e, { umiejetnosc: "walkaWrecz", atrybut: "sila", pule }),
    [{ etykieta: "Zręczny Pięściarz", wartosc: 2, aktywne: true, atut: true, wyklucza: "zamiana", atrybut: "zrecznosc", zamiast: "sila" }]);
  assert.equal(zamianyAtrybutu(e, { umiejetnosc: "wystepy", atrybut: "intuicja", pule: { ...pule, intuicja: 3 } })[0].wartosc, -1);
  assert.equal(zamianyAtrybutu(e, { umiejetnosc: "wystepy", atrybut: "intuicja", pule })[0].aktywne, false);
  // Broń, która już używa Zręczności, nie dostaje wiersza.
  assert.deepEqual(zamianyAtrybutu(e, { umiejetnosc: "walkaWrecz", atrybut: "zrecznosc", pule }), []);
});

test("atut „pula” z naPoziom: dodaj pulę atrybutu (Argument Siły)", () => {
  const e = efektyAtutow([atut("Argument Siły", [efekt("pula", "zastraszanie", { naPoziom: "sila", zawsze: false })])]);
  assert.deepEqual(wierszePuliZAtutow(e, ["test", "charyzma", "zastraszanie"], { sila: 3 }).map(w => [w.wartosc, w.aktywne]), [[3, false]]);
  assert.deepEqual(wierszePuliZAtutow(e, ["zastraszanie"], { sila: 0 }), []);
});

test("atut „bron: obrazenia”: +obrażenia, warunek rodzaju ataku", () => {
  const e = efektyAtutow([atut("Pięściarz", [efekt("bron", "obrazenia", { atak: "bezBroni" })]),
    atut("Nieruchomy Cel", [efekt("bron", "obrazenia", { zawsze: false })])]);
  assert.deepEqual(wierszeBroniZAtutow(e, { bezBroni: true, wrecz: true }).map(w => [w.etykieta, w.premiaObrazen, w.aktywne]),
    [["Pięściarz", 1, true], ["Nieruchomy Cel", 1, false]]);
  assert.deepEqual(wierszeBroniZAtutow(e, { wrecz: true }).map(w => w.etykieta), ["Nieruchomy Cel"]);
  assert.equal(pasujeDoAtaku("wrecz", { bezBroni: true }), true);
  assert.equal(pasujeDoAtaku("dystans", { wrecz: true }), false);
  assert.equal(pasujeDoAtaku("dystans", {}), true);
});

import { karaDrugiejBroni, karaDystansu, zamianyUmiejetnosci } from "../module/rules/bron.mjs";

test("druga broń, dystans, Uniwersalna i Krótka", () => {
  assert.equal(karaDrugiejBroni("ciezka", []), -3);
  assert.equal(karaDrugiejBroni("lekka", ["sieczna"]), -2);
  assert.equal(karaDrugiejBroni("lekka", ["kolna", "krotka"]), -1);
  assert.equal(karaDystansu(19), -0); assert.equal(karaDystansu(20), -1); assert.equal(karaDystansu(45), -2);
  // Dystans (Strzelec, zasięg +10 m): pierwsza kara od 30 m.
  assert.equal(karaDystansu(29, -1, 10), -0); assert.equal(karaDystansu(30, -1, 10), -1); assert.equal(karaDystansu(45, -1, 10), -1);
  const p = { bronLekka: 3, bronCiezka: 1, walkaWrecz: 4 };
  assert.deepEqual(zamianyUmiejetnosci("bronLekka", ["uniwersalna"], p),
    [{ zamiana: "bronCiezka", etykieta: "EL.Walka.uniwersalna.bronCiezka", wartosc: -2 }]);
  assert.deepEqual(zamianyUmiejetnosci("bronLekka", ["krotka"], p),
    [{ zamiana: "walkaWrecz", etykieta: "EL.Walka.krotkaWrecz", wartosc: 1 }]);
  assert.deepEqual(zamianyUmiejetnosci("walkaWrecz", ["krotka"], p), []);
});

test("Obrona i Odskok: nazwane bonusy i atrybuty obok moda i atutów", () => {
  const s = postac({ sila: 2, zrecznosc: 3, intuicja: 2, wola: 4 });
  s.obrona = { mod: 1, atrybuty: ["wola"], bonusy: [{ nazwa: "Tarcza duchów", wartosc: 2 }, { nazwa: "Klątwa", wartosc: -1 }] };
  s.odskok = { mod: 1, atrybuty: ["intuicja", ""], bonusy: [{ nazwa: "Lekkie buty", wartosc: 2 }] };
  const atuty = [{ rodzaj: "statystyka", cel: "obrona", wartosc: 1 }, { rodzaj: "statystyka", cel: "odskok", wartosc: 1 }];
  policzPochodne(s, { pancerze: [{ obrona: 2 }], atuty });
  assert.equal(s.obrona.wartosc, 3 + 2 + 2 + 1 + 4 + 2 - 1 + 1);
  assert.equal(s.zwinnosc.wartosc, 5);
  assert.equal(s.odskok.wartosc, 5 + 1 + 2 + 2 + 1);
});

test("Zatrucie ponad limit: licznik staje na limicie, nadmiar to Fizyczne 1 za 1", () => {
  const zadaj = (wynik, wartosc, max = 4) => {
    const l = rozdzielZatrucie([{ typDocelowy: "zatrucie", wynik }], { wartosc, max });
    const { fizyczne, zatrucie } = zastosujObrazenia({ fizyczne: 0, obuchowe: 0, zatrucie: wartosc }, l);
    return [zatrucie, fizyczne];
  };
  assert.deepEqual(zadaj(2, 1), [3, 0]);
  assert.deepEqual(zadaj(3, 1), [4, 0]);
  assert.deepEqual(zadaj(3, 3), [4, 2]);
  assert.deepEqual(zadaj(1, 4), [4, 1]);
  // Limit spadł poniżej licznika: licznik zostaje, liczą się tylko nowe punkty.
  assert.deepEqual(zadaj(1, 6), [6, 1]);
  // Kilka porcji naraz i inne typy bez zmian.
  const l = rozdzielZatrucie([{ typDocelowy: "zatrucie", wynik: 3 }, { typDocelowy: "obuchowe", wynik: 2 }, { typDocelowy: "zatrucie", wynik: 2 }], { wartosc: 0, max: 4 });
  assert.deepEqual(l.map(o => [o.typDocelowy, o.wynik]), [["zatrucie", 3], ["obuchowe", 2], ["zatrucie", 1], ["fizyczne", 1]]);
});

test("Zaskoczenie na starcie: zasada domowa obejmuje wszystkich, Tura Zaskoczenia tylko nieprzygotowanych", () => {
  assert.equal(czyZaskoczony({}), false);
  assert.equal(czyZaskoczony({ domowa: true, runda: 3 }), true);
  assert.equal(czyZaskoczony({ turaZaskoczenia: true }), false);
  assert.equal(czyZaskoczony({ turaZaskoczenia: true, nieprzygotowany: true, runda: 0 }), true);
  assert.equal(czyZaskoczony({ turaZaskoczenia: true, nieprzygotowany: true, runda: 1 }), true);
  assert.equal(czyZaskoczony({ turaZaskoczenia: true, nieprzygotowany: true, runda: 2 }), false);
  assert.equal(czyZaskoczony({ nieprzygotowany: true, runda: 1 }), false);
});

test("dwie tury bestii: od Intuicji 6, druga z inicjatywą o 10 mniejszą, bez własnego rzutu", () => {
  assert.deepEqual([1, 5, 6, 7, undefined].map(turyBestii), [1, 1, 2, 2, 1]);
  // Królowa Kikimor (Intuicja 6) ma dwie tury, Wilk (Intuicja 2) jedną.
  assert.equal(bestia({ sila: 3, zrecznosc: 6, krzepa: 6, wola: 1, intelekt: 2, intuicja: 6 }).bestia.tury, 2);
  assert.equal(bestia({ sila: 3, zrecznosc: 3, krzepa: 3, intelekt: 1, intuicja: 2 }).bestia.tury, 1);
  assert.equal(inicjatywaDrugiejTury(17), 7);
  assert.equal(inicjatywaDrugiejTury(4), -6);
  assert.equal(inicjatywaDrugiejTury(null), null);
  const u = [{ id: "k1", inicjatywa: null }, { id: "k2", drugaTura: "k1", inicjatywa: null }, { id: "w", inicjatywa: null },
    { id: "s1", inicjatywa: 12 }, { id: "s2", drugaTura: "s1", inicjatywa: 2 }, { id: "sierota", drugaTura: "brak", inicjatywa: null }];
  // „Rzuć dla wszystkich”: druga tura rzuca przez pierwszą, raz.
  assert.deepEqual(idsDoRzutuInicjatywy(["k1", "k2", "w"], u), ["k1", "w"]);
  assert.deepEqual(idsDoRzutuInicjatywy(["k2"], u), ["k1"]);
  // Pierwsza tura ma już wynik: druga nie rzuca. Druga tura bez pierwszej rzuca sama.
  assert.deepEqual(idsDoRzutuInicjatywy(["s2", "sierota"], u), ["sierota"]);
});

test("druga tura bestii: znaczniki MG z pierwszej tury, ukrycie i pokonanie przechodzą na drugą", async () => {
  const { uczestnikZeZnacznikami, zmianyDrugiejTury } = await import("../module/walka/druga-tura.mjs");
  const { SYSTEM_ID } = await import("../module/config.mjs");
  const walka = { combatants: new Map() };
  const uczestnik = (id, flagi) => ({ id, parent: walka, getFlag: (sys, k) => (sys === SYSTEM_ID ? flagi[k] : undefined) });
  const pierwsza = uczestnik("k1", { nieprzygotowany: true });
  const druga = uczestnik("k2", { drugaTura: "k1" });
  const sierota = uczestnik("k3", { drugaTura: "brak" });
  for (const c of [pierwsza, druga, sierota]) walka.combatants.set(c.id, c);
  assert.equal(uczestnikZeZnacznikami(druga), pierwsza);
  assert.equal(uczestnikZeZnacznikami(pierwsza), pierwsza);
  assert.equal(uczestnikZeZnacznikami(sierota), sierota);
  // Ukrycie i pokonanie jak w pierwszej turze, inicjatywa o 10 mniejsza; bez zmian, gdy już się zgadza.
  assert.deepEqual(zmianyDrugiejTury({ initiative: 15, hidden: true, defeated: false }, { hidden: true }, { initiative: 5, hidden: false }), { hidden: true });
  assert.deepEqual(zmianyDrugiejTury({ initiative: 15, defeated: true }, { defeated: true, initiative: 15 }, { initiative: null, defeated: false }), { initiative: 5, defeated: true });
  assert.deepEqual(zmianyDrugiejTury({ initiative: 15, hidden: false }, { hidden: false, name: "x" }, { initiative: 5, hidden: false }), {});
});

import { MODYFIKATORY_DOMYSLNE, STANY } from "../module/config.mjs";

test("domyślne modyfikatory: wartości z zasad i własne wartości postaci", () => {
  const zZasad = Object.fromEntries(Object.entries(MODYFIKATORY_DOMYSLNE).map(([k, d]) => [k, d.wartosc]));
  assert.deepEqual(zZasad, {
    ciemnosc: -2, przeszkoda: -3, plaz: -3, dystans: -1, celowanie: 1, precyzja: 1, drugaBronCiezka: -3, drugaBronLekka: -2,
    drugaBronKrotka: -1, improwizowana: -2, szermiercza: 2, kawaleryjska: -5, drzewcowa: -2, poltorareczna: 1, uraza: -2
  });
  const mody = { drugaBronCiezka: 0, drugaBronKrotka: 1 };
  assert.equal(karaDrugiejBroni("ciezka", [], mody), 0, "zero postaci nie wraca do wartości z zasad");
  assert.equal(karaDrugiejBroni("ciezka", ["krotka"], mody), 1);
  assert.equal(karaDrugiejBroni("lekka", [], mody), -2);
  assert.equal(karaDystansu(45, -2), -4);
  assert.ok(!karaDystansu(45, 0));
});

test("własne kości stanów: osobno dla zakresu, mnożone przez poziom, znacznik bez mnożenia", () => {
  const wlasne = { powalenie: { fizyczne: 0, obrona: -4 }, zmeczenie: { wszystkie: -2 }, inspiracja: { wszystkie: 3 } };
  const kosci = (stany, zakresy) => zrodlaZeStanow(stany, zakresy, wlasne).map(z => z.wartosc);
  assert.deepEqual(kosci({ powalenie: 1 }, ["wszystkie", "fizyczne"]), [0]);
  assert.deepEqual(kosci({ powalenie: 1 }, ["wszystkie", "obrona"]), [-4]);
  assert.deepEqual(kosci({ zmeczenie: 3 }, ["wszystkie"]), [-6]);
  assert.deepEqual(kosci({ inspiracja: 3 }, ["wszystkie"]), [3]);
  assert.deepEqual(kosci({ osaczenie: 1 }, ["obrona"]), [-2], "bez własnej wartości: z zasad");
});

test("każdy stan z kośćmi ma najwyżej jeden wpis na zakres (pole w ustawieniach postaci)", () => {
  for (const [id, def] of Object.entries(STANY)) {
    const zakresy = (def.kosci ?? []).map(k => k.zakres);
    assert.equal(new Set(zakresy).size, zakresy.length, id);
  }
});

import { wierszZaLiczbe, policzWiersz } from "../module/rules/atuty.mjs";

test("premia zależna od liczby („zaKazde”): wiersz z liczbą wpisywaną w oknie, premia za pełne „coIle”", () => {
  const e = efektyAtutow([
    atut("Szkoła Dzika", [efekt("pula", "atak", { zaKazde: "metry Szarży", coIle: 2 })]),
    atut("Tygrysie Pasy", [efekt("pula", "atak", { zaKazde: "Maść", zawsze: false })]),
    atut("Kropla Drąży Skały", [efekt("bron", "obrazenia", { zaKazde: "trafiony przeciwnik" })])
  ]);
  const [dzik, tygrys] = wierszePuliZAtutow(e, ["atak"]);
  // Wiersz zaczyna od 0 i jest zaznaczony: bez wpisanej liczby nic nie zmienia.
  assert.equal(dzik.wartosc, 0);
  assert.equal(dzik.aktywne, true);
  assert.equal(tygrys.aktywne, true);
  assert.deepEqual(dzik.liczba, { co: "metry Szarży", coIle: 2, ile: 0, baza: { wartosc: 1 } });
  assert.equal(policzWiersz(dzik, 7).wartosc, 3);   // 7 m co 2 = 3 kości
  assert.equal(policzWiersz(dzik, 7).liczba.ile, 7);
  assert.equal(policzWiersz(tygrys, "2").wartosc, 2);
  assert.equal(policzWiersz(tygrys, -3).wartosc, 0);
  assert.equal(policzWiersz(tygrys, "").wartosc, 0);
  const [kropla] = wierszeBroniZAtutow(e);
  assert.equal(kropla.premiaObrazen, 0);
  assert.equal(policzWiersz(kropla, 3).premiaObrazen, 3);
  assert.equal(policzWiersz(kropla, 3).wartosc, 0);
  // Zwykły efekt i zwykły wiersz zostają bez zmian.
  const zwykly = { etykieta: "X", wartosc: 2 };
  assert.equal(wierszZaLiczbe(zwykly, efekt("pula", "atak")), zwykly);
  assert.equal(policzWiersz(zwykly, 5), zwykly);
});

import { wierszeStanowZAtutow } from "../module/rules/atuty.mjs";
import { stanyZAtutow, polaczStany } from "../module/rules/obrazenia.mjs";

test("stan po trafieniu z atutu: wiersz tylko przy pasującym ataku i broni, stan od progu, typu i przebić", () => {
  const e = efektyAtutow([
    atut("Specjalizacja w Broni: Sieczna", [efekt("stan", "krwawienie", { prog: 3, rodzajBroni: "sieczna" })]),
    atut("Kolce", [efekt("stan", "krwawienie", { atak: "okazyjny" })]),
    atut("Rębacz", [efekt("stan", "powalenie", { prog: 5, typ: "fizyczne" })]),
    atut("Potężne Unieruchomienie", [efekt("stan", "unieruchomienie", { coIlePrzebic: 2, zawsze: false })])
  ]);
  const nazwy = a => wierszeStanowZAtutow(e, a).map(w => w.etykieta);
  assert.deepEqual(nazwy({ wrecz: true, rodzaje: ["obuchowa"] }), ["Rębacz", "Potężne Unieruchomienie"]);
  assert.deepEqual(nazwy({ wrecz: true, okazyjny: true, rodzaje: ["sieczna"] }),
    ["Specjalizacja w Broni: Sieczna", "Kolce", "Rębacz", "Potężne Unieruchomienie"]);
  const [spec, , rebacz, potezne] = wierszeStanowZAtutow(e, { wrecz: true, okazyjny: true, rodzaje: ["sieczna"] });
  assert.equal(spec.wartosc, 0);
  assert.equal(spec.aktywne, true);
  assert.equal(potezne.aktywne, false);
  assert.deepEqual(spec.stanAtutu, { id: "krwawienie", poziom: 1, prog: 3, typ: "", coIlePrzebic: 0 });

  // Próg obrażeń, typ obrażeń i poziomy za przebicia (Unieruchomienie ma najwyżej 3 poziomy).
  assert.deepEqual(stanyZAtutow([spec.stanAtutu], { zadane: 2, typ: "fizyczne" }), []);
  assert.deepEqual(stanyZAtutow([spec.stanAtutu], { zadane: 3, typ: "fizyczne" }), [{ id: "krwawienie", poziom: 1 }]);
  assert.deepEqual(stanyZAtutow([rebacz.stanAtutu], { zadane: 6, typ: "obuchowe" }), []);
  assert.deepEqual(stanyZAtutow([rebacz.stanAtutu], { zadane: 6, typ: "fizyczne" }), [{ id: "powalenie", poziom: 1 }]);
  assert.deepEqual(stanyZAtutow([potezne.stanAtutu], { zadane: 0, przebicie: 5 }), [{ id: "unieruchomienie", poziom: 3 }]);
  assert.deepEqual(stanyZAtutow([potezne.stanAtutu], { zadane: 0, przebicie: 9 }), [{ id: "unieruchomienie", poziom: 3 }]);
  assert.deepEqual(stanyZAtutow([potezne.stanAtutu], { przebicie: 1 }), [{ id: "unieruchomienie", poziom: 1 }]);
  // Stan z broni i z atutu: jeden przycisk z wyższym poziomem.
  assert.deepEqual(polaczStany([{ id: "krwawienie", poziom: 2 }], [{ id: "krwawienie", poziom: 1 }, { id: "powalenie", poziom: 1 }]),
    [{ id: "krwawienie", poziom: 2 }, { id: "powalenie", poziom: 1 }]);
  // Atak Okazyjny jako warunek.
  assert.equal(pasujeDoAtaku("okazyjny", { wrecz: true }), false);
  assert.equal(pasujeDoAtaku("okazyjny", { okazyjny: true }), true);
});

import { wierszeCelowaniaZAtutow, wierszeObronyZCelowania, celowanieJakPrecyzja } from "../module/rules/atuty.mjs";

test("Celowanie z atutów: limit, kości za Oznaczenie, obrażenia za zużyte Celowanie, Obrona, Precyzja", () => {
  const e = efektyAtutow([
    atut("Celność", [efekt("limit", "celowanie")]),
    atut("Utrata Oka", [efekt("limit", "celowanie", { wartosc: -1 })]),
    atut("Wyraźny Znak", [efekt("celowanie", "oznaczenie")]),
    atut("Wyrwanie", [efekt("celowanie", "obrazenia", { zawsze: false })]),
    atut("Celna Obrona", [efekt("celowanie", "obrona")]),
    atut("Szkoła Orła", [efekt("bron", "obrazenia", { wartosc: 2, atak: "celowanie" })])
  ]);
  assert.equal(premieLimitow(e).celowanie, 0);
  const s = policzPochodne({ ...postac(), walka: {} }, { atuty: efektyAtutow([atut("Celność", [efekt("limit", "celowanie")])]) });
  assert.equal(s.walka.maxCelowania, 4);
  // Bez Celowania i bez Oznaczenia: żadnych wierszy (nie zaśmiecają okna).
  assert.deepEqual(wierszeCelowaniaZAtutow(e), []);
  assert.deepEqual(wierszeBroniZAtutow(e, { wrecz: true }), []);
  const w = wierszeCelowaniaZAtutow(e, { celowanie: 3, oznaczony: true });
  assert.deepEqual(w.map(x => [x.etykieta, x.wartosc, x.premiaObrazen ?? 0, x.aktywne]),
    [["Wyraźny Znak", 1, 0, true], ["Wyrwanie", 0, 3, false]]);
  assert.deepEqual(wierszeBroniZAtutow(e, { wrecz: true, celowanie: 1 }).map(x => [x.etykieta, x.premiaObrazen]), [["Szkoła Orła", 2]]);
  assert.deepEqual(wierszeObronyZCelowania(e, 0), []);
  assert.deepEqual(wierszeObronyZCelowania(e, 2).map(x => [x.etykieta, x.wartosc]), [["Celna Obrona", 2]]);
  assert.equal(celowanieJakPrecyzja(e), false);
  assert.equal(celowanieJakPrecyzja(efektyAtutow([atut("Wieczna Precyzja", [efekt("celowanie", "precyzja")])])), true);
});

test("Splendor i Inicjatywa z atutów; premia Inicjatywy w obu formułach", () => {
  const e = efektyAtutow([atut("Stary", [efekt("statystyka", "splendor")]), atut("Czarciousty", [efekt("statystyka", "splendor", { wartosc: -1 })]),
    atut("Stado Turog", [efekt("statystyka", "splendor")]), atut("Pierwsza Blizna", [efekt("statystyka", "inicjatywa", { wartosc: 3 })])]);
  const s = postac({ intuicja: 2 }); s.splendor.bazowy = 2;
  policzPochodne(s, { atuty: e, splendor: 1 });
  assert.equal(s.splendor.wartosc, 2 + 1 + 1);
  assert.deepEqual(s.inicjatywa, { kosci: 2, premia: 3 });
  assert.equal(policzPochodne(postac()).inicjatywa.premia, 0);
  for (const tryb of Object.keys(FORMULY_INICJATYWY)) assert.match(FORMULY_INICJATYWY[tryb], /\+ @inicjatywa\.premia/);
  // Kości do okrzyków: cel „okrzyk” tylko w okrzykach.
  const k = efektyAtutow([atut("Czarciousty", [efekt("pula", "okrzyk", { wartosc: -1 })])]);
  assert.deepEqual(wierszePuliZAtutow(k, ["okrzyk"]).map(w => [w.etykieta, w.wartosc]), [["Czarciousty", -1]]);
  assert.deepEqual(wierszePuliZAtutow(k, ["test", "charyzma"]), []);
});

import { wierszeHartuZAtutow, karaHartu } from "../module/rules/atuty.mjs";

test("Hart przeciwnika z atutów: wiersz tylko przy pasującej umiejętności, zaznaczone idą na kartę sporu", () => {
  const e = efektyAtutow([atut("Przekonujący", [efekt("hartPrzeciwnika", "perswazja")]),
    atut("Szantażysta", [efekt("hartPrzeciwnika", "test", { zawsze: false })])]);
  assert.deepEqual(wierszeHartuZAtutow(e, "zastraszanie").map(w => [w.etykieta, w.aktywne]), [["Szantażysta", false]]);
  const w = wierszeHartuZAtutow(e, "perswazja");
  assert.deepEqual(w.map(x => [x.etykieta, x.wartosc, x.hartPrzeciwnika, x.aktywne]), [["Przekonujący", 0, 1, true], ["Szantażysta", 0, 1, false]]);
  assert.deepEqual(karaHartu(w), [{ nazwa: "Przekonujący", wartosc: 1 }]);
  assert.deepEqual(karaHartu(w.map(x => ({ ...x, aktywne: true, nazwa: x.etykieta }))).map(h => h.nazwa), ["Przekonujący", "Szantażysta"]);
  assert.deepEqual(wierszeHartuZAtutow(e, null).map(x => x.etykieta), ["Szantażysta"]);
});

import { zamianyUmiejetnosciZAtutow } from "../module/rules/atuty.mjs";

test("atut „zamianaUmiejetnosci”: inna umiejętność jako różnica puli, tylko przy pasującej broni", () => {
  const e = efektyAtutow([
    atut("Stado Rosoch", [efekt("zamianaUmiejetnosci", "walkaWrecz", { umiejetnosc: "akrobatyka" })]),
    atut("Szkoła Dębu", [efekt("zamianaUmiejetnosci", "bronLekka", { umiejetnosc: "bronCiezka", nazwaBroni: "Szabla" })]),
    atut("Alchemiczny Strzelec", [efekt("zamianaUmiejetnosci", "atak", { umiejetnosc: "alchemia", rodzajBroni: "palna" })]),
    atut("Sobowtór", [efekt("zamianaUmiejetnosci", "blef", { umiejetnosc: "wystepy", zawsze: false })])]);
  // Pula: atrybut + umiejętność (bez modyfikatorów).
  const pule = { sila: 2, zrecznosc: 4, intelekt: 3, charyzma: 2, intuicja: 1 };
  const poziomy = { walkaWrecz: 1, akrobatyka: 2, bronLekka: 1, bronCiezka: 3, alchemia: 0, blef: 1, wystepy: 4 };
  const pula = (a, u) => pule[a] + (poziomy[u] ?? 0);
  const wiersz = (test) => zamianyUmiejetnosciZAtutow(e, { pula, ...test }).map(w => [w.etykieta, w.wartosc, w.aktywne, w.atrybut, w.umiejetnosc]);
  // Walka Wręcz (Siła 2 + 1) → Akrobatyka (Zręczność 4 + 2): +3, zaznaczone; tak samo w ataku bez broni.
  assert.deepEqual(wiersz({ umiejetnosc: "walkaWrecz", atrybut: "sila" }), [["Stado Rosoch", 3, true, "zrecznosc", "akrobatyka"]]);
  assert.deepEqual(wiersz({ umiejetnosc: "walkaWrecz", atrybut: "sila", bron: { nazwa: "Bez broni", rodzaje: [] } }).length, 1);
  // Szkoła Dębu: tylko Szablą, atrybutem Broni Ciężkiej (Siła 2 + 3 − (Zręczność 4 + 1) = 0).
  assert.deepEqual(wiersz({ umiejetnosc: "bronLekka", atrybut: "zrecznosc", bron: { nazwa: "Szabla po dziadku", rodzaje: ["sieczna"] } }),
    [["Szkoła Dębu", 0, false, "sila", "bronCiezka"]]);
  assert.deepEqual(wiersz({ umiejetnosc: "bronLekka", atrybut: "zrecznosc", bron: { nazwa: "Rapier", rodzaje: [] } }), []);
  assert.deepEqual(wiersz({ umiejetnosc: "bronLekka", atrybut: "zrecznosc" }), []);
  // Cel „atak” z rodzajem broni: tylko broń palna; mniej kości = wiersz niezaznaczony.
  assert.deepEqual(wiersz({ umiejetnosc: "bronLekka", atrybut: "zrecznosc", bron: { nazwa: "Pistolet", rodzaje: ["palna"] } }),
    [["Alchemiczny Strzelec", -2, false, "intelekt", "alchemia"]]);
  // „zawsze: false”: nigdy zaznaczone, nawet gdy daje więcej kości.
  assert.deepEqual(wiersz({ umiejetnosc: "blef", atrybut: "charyzma" }), [["Sobowtór", 2, false, "intuicja", "wystepy"]]);
  assert.deepEqual(wiersz({ umiejetnosc: "perswazja", atrybut: "charyzma" }), []);
});

import { zamianyObrony, jedenZGrupy, atrybutUnikuZAtutow } from "../module/rules/atuty.mjs";

test("inny atrybut w Obronie: Unik z karty, Parowanie i Unik do zaznaczenia, sukcesy osobnego testu", () => {
  const e = efektyAtutow([atut("Wykalkulowany Unik", [efekt("zamiana", "unik", { atrybut: "intelekt" })]),
    atut("Zastawa", [efekt("zamiana", "parowanie", { atrybut: "sila", zawsze: false })]),
    atut("Wyślizg", [efekt("zamiana", "unik", { atrybut: "", umiejetnosc: "akrobatyka", zawsze: false })]),
    atut("Zręczne Parowanie", [efekt("statystyka", "parowanie", { naPoziom: "zrecznosc" })])]);
  assert.deepEqual(atrybutUnikuZAtutow(e), { atrybut: "intelekt", zrodlo: "Wykalkulowany Unik" });
  const s = postac({ zrecznosc: 3, intelekt: 4, sila: 2 });
  policzPochodne(s, { atuty: e });
  assert.equal(s.unik.atrybutRzutu, "intelekt");
  assert.equal(s.unik.wartosc, 4);
  assert.equal(s.unik.atrybutAtutu.etykieta, "EL.AtrybutDopelniacz.intelekt");
  // Zręczne Parowanie: Zręczność jako premia do Parowania (podstawa 1 + 3).
  assert.equal(s.parowanie.wartosc, 1 + 3);
  assert.equal(policzPochodne(postac({ zrecznosc: 3 })).unik.atrybutAtutu, null);
  const pule = { zrecznosc: 3, intelekt: 4, sila: 2 };
  // Parowanie: Siła zamiast całej premii Parowania (2 − 4), do zaznaczenia.
  assert.deepEqual(zamianyObrony(e, { reakcja: "parowanie", pule, parowanie: 4 }).map(w => [w.etykieta, w.wartosc, w.aktywne, w.atrybut, w.zamiast]),
    [["Zastawa", -2, false, "sila", "parowanie"]]);
  // Unik: Wykalkulowany Unik liczy karta, więc tu tylko Wyślizg: sukcesy wpisywane zamiast atrybutu Uniku.
  const [w] = zamianyObrony(e, { reakcja: "unik", pule, atrybutUniku: "intelekt" });
  assert.deepEqual([w.etykieta, w.wartosc, w.aktywne, w.umiejetnosc, w.zamiast], ["Wyślizg", -4, false, "akrobatyka", "intelekt"]);
  assert.equal(zamianyObrony(e, { reakcja: "unik", pule }).length, 1);
  assert.equal(policzWiersz(w, 5).wartosc, 1);
  assert.equal(policzWiersz(w, 0).wartosc, -4);
  assert.deepEqual(zamianyObrony(e, { reakcja: "obrona", pule }), []);
  // Zamiana Uniku do zaznaczenia (zawsze: false) też trafia do okna.
  const r = efektyAtutow([atut("X", [efekt("zamiana", "unik", { atrybut: "sila", zawsze: false })])]);
  assert.deepEqual(zamianyObrony(r, { reakcja: "unik", pule }).map(x => x.wartosc), [-1]);
});

test("wiersze, które się wykluczają: zaznaczony zostaje tylko pierwszy", () => {
  const w = [{ etykieta: "a", aktywne: false, wyklucza: "zamiana" }, { etykieta: "b", wyklucza: "zamiana" },
    { etykieta: "c", aktywne: true, wyklucza: "zamiana" }, { etykieta: "d" }, { etykieta: "e", wyklucza: "inna" }];
  assert.deepEqual(jedenZGrupy(w).map(x => x.aktywne), [false, undefined, false, undefined, undefined]);
});

import { puleIPoziomy, premiaSzermierczej, premiaPoteznegoAtaku, poteznyAtakNaTure, wierszeBroniZAtutow as broniZAtutow } from "../module/rules/atuty.mjs";

test("premia równa atrybutowi albo poziomowi umiejętności: pula przy pasującym ataku i broni, przebicie, Szermiercza, Potężny Atak", () => {
  const pule = puleIPoziomy({ atrybuty: { intuicja: { pula: 3 }, intelekt: { pula: 2 }, sila: { pula: 5 } },
    umiejetnosci: { bronCiezka: { poziom: 2, bonus: 1 }, bronLekka: { poziom: 1 } } });
  assert.equal(pule.bronCiezka, 2);
  assert.equal(pule.intuicja, 3);
  const e = efektyAtutow([
    atut("Orle Oko", [efekt("pula", "atak", { naPoziom: "intuicja", atak: "celowanie", prog: 3 })]),
    atut("Specjalizacja w Broni: Uniwersalna", [efekt("pula", "bronLekka", { naPoziom: "bronCiezka", rodzajBroni: "uniwersalna" })]),
    atut("Zaplanowana Reakcja", [efekt("pula", "parowanie", { naPoziom: "intelekt", rodzajBroni: "szermiercza", zawsze: false })])]);
  const nazwy = (cele, atak) => wierszePuliZAtutow(e, cele, pule, atak).map(w => [w.etykieta, w.wartosc]);
  // Orle Oko: tylko od 3 poziomów Celowania.
  assert.deepEqual(nazwy(["atak"], { celowanie: 3, rodzaje: [] }), [["Orle Oko", 3]]);
  assert.deepEqual(nazwy(["atak"], { celowanie: 2, rodzaje: [] }), []);
  assert.deepEqual(nazwy(["atak"], null), []);
  // Uniwersalna: poziom Broni Ciężkiej przy ataku Bronią Lekką bronią Uniwersalną; bez broni i w teście nic.
  assert.deepEqual(nazwy(["atak", "bronLekka"], { rodzaje: ["uniwersalna"] }), [["Specjalizacja w Broni: Uniwersalna", 2]]);
  assert.deepEqual(nazwy(["atak", "bronLekka"], { rodzaje: [] }), []);
  assert.deepEqual(nazwy(["test", "bronLekka"]), []);
  // Parowanie z założoną bronią Szermierczą (w obronie same rodzaje broni).
  assert.deepEqual(nazwy(["obrona", "parowanie"], { rodzaje: ["szermiercza"] }), [["Zaplanowana Reakcja", 2]]);
  assert.deepEqual(nazwy(["obrona", "unik"], { rodzaje: ["szermiercza"] }), []);
  // Przebicie równe Intelektowi (Czapla); 0 punktów = brak wiersza.
  const c = efektyAtutow([atut("Czapla", [efekt("bron", "penetracja", { naPoziom: "intelekt", zawsze: false })])]);
  assert.deepEqual(broniZAtutow(c, {}, pule).map(w => [w.premiaPenetracji, w.aktywne]), [[2, false]]);
  assert.deepEqual(broniZAtutow(c, {}, { intelekt: 0 }), []);
  // Łabędzie Skrzydła: Intuicja zamiast premii Szermierczej.
  assert.deepEqual(premiaSzermierczej(efektyAtutow([atut("Łabędzie Skrzydła", [efekt("zamiana", "szermiercza", { atrybut: "intuicja" })])]), pule),
    { wartosc: 3, atrybut: "intuicja", zrodlo: "Łabędzie Skrzydła" });
  assert.equal(premiaSzermierczej([], pule), null);
  // Potężny Atak: cała Siła bronią dwuręczną, na całą turę z Niegasnącą Potęgą.
  const p = efektyAtutow([atut("Dwuręczna", [efekt("poteznyAtak", "pelnaSila", { rodzajBroni: "dwureczna" })]),
    atut("Niegasnąca Potęga", [efekt("poteznyAtak", "naTure")])]);
  assert.deepEqual(premiaPoteznegoAtaku(p, { zapisana: 3, sila: 5, rodzaje: ["dwureczna"] }), { premia: 5, zrodlo: "Dwuręczna" });
  assert.deepEqual(premiaPoteznegoAtaku(p, { zapisana: 3, sila: 5, rodzaje: [] }), { premia: 3, zrodlo: "" });
  assert.deepEqual(premiaPoteznegoAtaku(p, { zapisana: 0, sila: 5, rodzaje: ["dwureczna"] }), { premia: 0, zrodlo: "" });
  assert.equal(poteznyAtakNaTure(p), true);
  assert.equal(poteznyAtakNaTure([]), false);
});

import { progZacieciaPoAtutach, wierszeTrudnosciZAtutow, trudnoscPoAtutach, wymaganePoAtutach } from "../module/rules/atuty.mjs";
import { obrazeniaStanuPoAtutach } from "../module/rules/obrazenia.mjs";
import { wydajHeroizm, liczbaLez, dodajBrawure, wydajZasob, odnowPoOdpoczynku, brawuraPoZmianieLimitu } from "../module/rules/heroizm.mjs";

test("próg Zacięcia z atutów: wiersz tylko przy broni, która się zacina, niższy próg po zaznaczeniu", () => {
  const e = efektyAtutow([atut("Rusznikarz", [efekt("bron", "zaciecie")]), atut("Dosypywanie", [efekt("bron", "zaciecie", { zawsze: false })])]);
  assert.equal(broniZAtutow(e, { wrecz: false }).length, 0);
  const w = broniZAtutow(e, { wrecz: false, zaciecie: 3 });
  assert.deepEqual(w.map(x => [x.ulgaZaciecia, x.aktywne]), [[1, true], [1, false]]);
  assert.equal(progZacieciaPoAtutach(3, w), 2);
  assert.equal(progZacieciaPoAtutach(3, w.map(x => ({ ...x, aktywne: true }))), 1);
  assert.equal(progZacieciaPoAtutach(1, w.map(x => ({ ...x, aktywne: true }))), 0);
  assert.equal(progZacieciaPoAtutach(0, w), 0);
});

test("łatwiejszy test i okrzyk z atutów: Trudność umiejętności do 0, sukcesy na wzmocnienie najmniej 1", () => {
  const e = efektyAtutow([atut("Cyrulik", [efekt("trudnosc", "medycyna", { zawsze: false })]), atut("Spokój", [efekt("trudnosc", "test")]),
    atut("Silny Krzyk", [efekt("trudnosc", "okrzyk")]), atut("Czwarta Nuta", [efekt("trudnosc", "okrzyk", { wartosc: 2, zawsze: false })])]);
  const test = wierszeTrudnosciZAtutow(e, ["test", "medycyna"]);
  assert.deepEqual(test.map(w => [w.etykieta, w.ulgaTrudnosci, w.aktywne]), [["Cyrulik", 1, false], ["Spokój", 1, true]]);
  assert.equal(wierszeTrudnosciZAtutow(e, ["test", "sterowanie"]).length, 1);
  assert.equal(trudnoscPoAtutach(3, test), 2);
  // Cyrulik (ulga do Medycyny) zbija Trudność do 0: test nie jest potrzebny (odpowiedzi graczy, gracze 27).
  assert.equal(trudnoscPoAtutach(2, test.map(w => ({ ...w, aktywne: true }))), 0);
  assert.equal(trudnoscPoAtutach(2, [{ ...test[1], aktywne: true }, { ...test[1], aktywne: true }]), 1);
  assert.equal(trudnoscPoAtutach(0, test), 0);
  const okrzyk = wierszeTrudnosciZAtutow(e, ["okrzyk"]);
  assert.deepEqual(okrzyk.map(w => [w.ulgaOkrzyku, w.aktywne]), [[1, true], [2, false]]);
  assert.equal(wymaganePoAtutach(3, okrzyk), 2);
  assert.equal(wymaganePoAtutach(3, okrzyk.map(w => ({ ...w, aktywne: true }))), 1);
  assert.equal(wymaganePoAtutach(0, okrzyk), 0);
});

test("większe obrażenia z Krwawienia i trucizn z atutów", () => {
  const ochrona = ochronaZAtutow(efektyAtutow([atut("Utrata Nerki", [efekt("ochrona", "krwawienie", { wartosc: -1 })]),
    atut("Pęknięta Śledziona", [efekt("ochrona", "zatrucie", { wartosc: -1 })])]));
  assert.deepEqual(ochrona, { krwawienie: -1, zatrucie: -1 });
  assert.equal(obrazeniaStanuPoAtutach(3, ochrona, "krwawienie"), 4);
  assert.equal(obrazeniaStanuPoAtutach(0, ochrona, "krwawienie"), 0);
  assert.equal(obrazeniaStanuPoAtutach(2, { podpalenie: 3 }, "podpalenie"), 0);
  assert.equal(obrazeniaStanuPoAtutach(2, ochrona, "podpalenie"), 2);
  assert.equal(policzObrazenia({ typ: "zatrucie", bazowe: 2, ochrona }).wynik, 3);
});

test("Kość Heroizmu poza limitem: osobny licznik na sesję, wydawany jako pierwszy", () => {
  const e = efektyAtutow([atut("Szczęściarz", [efekt("statystyka", "heroizmSesji")])]);
  const s = policzPochodne(postac({ wola: 2 }), { atuty: e });
  assert.equal(s.heroizm.sesjiMax, 1);
  assert.equal(policzPochodne(postac({ wola: 2 }), { atuty: [] }).heroizm.sesjiMax, 0);
  const bez = postac({ wola: 2 });
  bez.heroizm.sesji = 1;
  assert.equal(policzPochodne(bez, { atuty: [] }).heroizm.sesji, 0);
  assert.deepEqual(wydajHeroizm({ wartosc: 2, sesji: 1 }), { pole: "system.heroizm.sesji", wartosc: 0 });
  assert.deepEqual(wydajHeroizm({ wartosc: 2, sesji: 0 }), { pole: "system.heroizm.wartosc", wartosc: 1 });
  assert.equal(wydajHeroizm({ wartosc: 0, sesji: 0 }), null);
  // Bez Szczęściarza (sesjiMax 0) zapisana kość na sesję przepada: wydaje się zwykła.
  assert.deepEqual(wydajHeroizm({ wartosc: 2, sesji: 1, sesjiMax: 0 }), { pole: "system.heroizm.wartosc", wartosc: 1 });
});

test("Kości Brawury po zmianie limitu: spadek limitu przycina kości, wzrost i nadwyżka przy tym samym limicie zostają", () => {
  // Inne plemię: limit 3 → 2, kości 3 → 2.
  assert.equal(brawuraPoZmianieLimitu(3, 3, 2), 2);
  // Usunięte plemię: limit 3 → 0, kości przepadają.
  assert.equal(brawuraPoZmianieLimitu(2, 3, 0), 0);
  // Kości już w nowym limicie, limit bez zmian albo wyższy: bez zmian.
  assert.equal(brawuraPoZmianieLimitu(1, 3, 2), null);
  assert.equal(brawuraPoZmianieLimitu(5, 3, 3), null);
  assert.equal(brawuraPoZmianieLimitu(2, 0, 3), null);
  assert.equal(brawuraPoZmianieLimitu(4, 0, 0), null);
});

test("Kości Brawury: limit z plemienia, +1 najwyżej do limitu, odnowienie po Odpoczynku", () => {
  const e = efektyAtutow([atut("Leorianie", [efekt("statystyka", "brawura", { wartosc: 3 })])]);
  assert.equal(policzPochodne(postac(), { atuty: e }).heroizm.brawuraMax, 3);
  assert.equal(policzPochodne(postac(), { atuty: [] }).heroizm.brawuraMax, 0);
  assert.equal(dodajBrawure(1, 3), 2);
  assert.equal(dodajBrawure(3, 3), 3);
  // Nadwyżki wpisanej ręcznie nie zabieramy; bez limitu tylko +1.
  assert.equal(dodajBrawure(4, 3), 4);
  assert.equal(dodajBrawure(0, 0), 1);
  assert.deepEqual(wydajZasob({ brawura: 2 }, "brawura"), { pole: "system.heroizm.brawura", wartosc: 1 });
  assert.equal(wydajZasob({ brawura: 0 }, "brawura"), null);
  assert.equal(wydajZasob({ brawura: 2 }, "nieznany"), null);
  const r = odnowPoOdpoczynku({ brawura: 1, brawuraMax: 3 }, 0);
  assert.deepEqual(r.zmiany, { "system.heroizm.brawura": 3 });
  assert.equal(r.brawura, true);
  assert.equal(odnowPoOdpoczynku({ brawura: 5, brawuraMax: 3 }, 0).brawura, false);
});

test("Łzy Svara: liczba z ekwipunku, wydane osobno, wracają co drugi Odpoczynek", () => {
  const lza = (ilosc, type = "przedmiot", name = "Łza Svara") => ({ name, type, system: { ilosc } });
  assert.equal(liczbaLez([lza(1), lza(2), lza(0), lza(1, "cecha"), lza(3, "przedmiot", "Bursztyn")]), 4);
  const s = postac();
  s.heroizm.lzyZuzyte = 1;
  const h = policzPochodne(s, { atuty: [], lzy: 3 }).heroizm;
  assert.equal(h.lzyMax, 3);
  assert.equal(h.lzy, 2);
  assert.deepEqual(wydajZasob(h, "lza"), { pole: "system.heroizm.lzyZuzyte", wartosc: 2 });
  assert.equal(wydajZasob({ lzy: 0, lzyZuzyte: 3 }, "lza"), null);
  // Pierwszy Odpoczynek tylko liczy, drugi oddaje Łzy.
  const pierwszy = odnowPoOdpoczynku({ lzyZuzyte: 1, lzyMax: 3 }, 0);
  assert.deepEqual(pierwszy, { zmiany: {}, licznik: 1, brawura: false, lzy: false });
  const drugi = odnowPoOdpoczynku({ lzyZuzyte: 1, lzyMax: 3 }, pierwszy.licznik);
  assert.deepEqual(drugi, { zmiany: { "system.heroizm.lzyZuzyte": 0 }, licznik: 0, brawura: false, lzy: true });
  // Bez Łez licznik nie rośnie.
  assert.equal(odnowPoOdpoczynku({ lzyMax: 0 }, 1).licznik, 0);
});

import { skryptyAtutow, wierszeKarBroniKrotkiej, poUdanymParowaniu } from "../module/rules/skrypty.mjs";

test("skrypty atutów: tylko z aktywnych atutów, z nazwą i id", () => {
  const s = skryptyAtutow([{ id: "a1", name: "Krótka", system: { skrypt: "karaBroniKrotkiej" } },
    { id: "a2", name: "Wybicie", system: { skrypt: "poUdanymParowaniu", aktywna: false } }, { id: "a3", name: "Inny", system: { skrypt: "" } }]);
  assert.deepEqual(s, [{ skrypt: "karaBroniKrotkiej", zrodlo: "Krótka", id: "a1" }]);
});

test("Specjalizacja w Broni: Krótka: kara dla atakującego bronią inną niż Krótka, gdy cel trzyma Krótką", () => {
  const skrypty = [{ skrypt: "karaBroniKrotkiej", zrodlo: "Krótka", id: "a1" }];
  const cel = (bronieCelu, nazwa = "Ola") => ({ nazwa, skrypty, bronieCelu });
  assert.deepEqual(wierszeKarBroniKrotkiej([cel([["krotka"]])], ["sieczna"]).map(w => [w.etykieta, w.wartosc, w.aktywne]), [["Krótka (Ola)", -1, true]]);
  assert.equal(wierszeKarBroniKrotkiej([cel([["krotka"]])], []).length, 1);
  assert.equal(wierszeKarBroniKrotkiej([cel([["krotka"]])], ["krotka", "kolna"]).length, 0);
  assert.equal(wierszeKarBroniKrotkiej([cel([["sieczna"]])], ["sieczna"]).length, 0);
  assert.equal(wierszeKarBroniKrotkiej([{ nazwa: "X", skrypty: [], bronieCelu: [["krotka"]] }], ["sieczna"]).length, 0);
  assert.deepEqual(wierszeKarBroniKrotkiej([cel([["krotka"]]), cel([], "Ewa")], ["sieczna"]).map(w => w.aktywne), [false]);
});

test("Wybicie: efekt do nałożenia tylko po Parowaniu, po którym atak chybił", () => {
  const skrypty = [{ skrypt: "poUdanymParowaniu", zrodlo: "Wybicie", id: "w" }, { skrypt: "karaBroniKrotkiej", zrodlo: "K", id: "k" }];
  assert.deepEqual(poUdanymParowaniu(skrypty, { reakcja: "parowanie", trafienie: false }).map(s => s.id), ["w"]);
  assert.equal(poUdanymParowaniu(skrypty, { reakcja: "parowanie", trafienie: true }).length, 0);
  assert.equal(poUdanymParowaniu(skrypty, { reakcja: "unik", trafienie: false }).length, 0);
});

import { odczytajPamiec, pamiecWalki, kluczTury, pierwszyStan, premiaPierwszegoTrafienia, zapiszTrafienie, trafieniaTysiacaCiec } from "../module/rules/pamiec.mjs";
import { wierszeTysiacaCiec } from "../module/rules/skrypty.mjs";

test("pamięć walki: zapis z innej walki się nie liczy, poza walką pamięci nie ma", () => {
  assert.equal(pamiecWalki({ walka: "a", stany: { krwawienie: 1 } }, ""), null);
  assert.deepEqual(odczytajPamiec(JSON.stringify({ walka: "a" })), { walka: "a" });
  assert.equal(odczytajPamiec("{zepsute"), null);
  assert.equal(odczytajPamiec(undefined), null);
  assert.deepEqual(pamiecWalki({ walka: "a", stany: { krwawienie: 1 } }, "b"), { walka: "b" });
  assert.deepEqual(pamiecWalki({ walka: "a", stany: { krwawienie: 1 } }, "a").stany, { krwawienie: 1 });
  assert.equal(kluczTury({ started: false, id: "a", round: 1, turn: 0 }), null);
  assert.equal(kluczTury({ started: true, id: "a", round: 2, turn: 3 }), "a|2|3");
});

test("Zaszczytne Blizny: pierwszy poziom stanu w walce przepada, kolejne już nie", () => {
  const efekty = [{ rodzaj: "pierwszyStan", cel: "krwawienie", wartosc: 1, zrodlo: "Krwawa Dziura" }];
  const a = pierwszyStan(efekty, { walka: "w" }, "krwawienie", 2);
  assert.deepEqual([a.poziom, a.zignorowane, a.zrodlo], [1, 1, "Krwawa Dziura"]);
  const b = pierwszyStan(efekty, a.pamiec, "krwawienie", 1);
  assert.deepEqual([b.poziom, b.zignorowane], [1, 0]);
  assert.equal(pierwszyStan(efekty, { walka: "w" }, "podpalenie", 1).zignorowane, 0);
  assert.equal(pierwszyStan(efekty, null, "krwawienie", 1).zignorowane, 0);
});

test("pierwsze trafienie po przygotowaniu: premia przy włączonym efekcie, także poza walką", () => {
  const efekty = [{ rodzaj: "pierwszeTrafienie", cel: "pancerz", wartosc: 1, zrodlo: "Garbarz" },
    { rodzaj: "pierwszeTrafienie", cel: "pancerz", wartosc: 1, zrodlo: "Płatnerz", zawsze: false },
    { rodzaj: "pierwszeTrafienie", cel: "obrazenia", wartosc: 1, zrodlo: "Miecznik" }];
  assert.deepEqual(premiaPierwszegoTrafienia(efekty, "pancerz"), { wartosc: 1, zrodlo: "Garbarz" });
  assert.equal(premiaPierwszegoTrafienia(efekty, "obrazenia").wartosc, 1);
  assert.equal(premiaPierwszegoTrafienia([], "obrazenia").wartosc, 0);
});

test("trafienia: liczone od atakującego w turze (Rozpruwanie) i Tysiącem Cięć w walce", () => {
  let p = { walka: "w" };
  let r = zapiszTrafienie(p, { od: "A", tura: "w|1|0" });
  assert.equal(r.wTurze, 1);
  r = zapiszTrafienie(r.pamiec, { od: "B", tura: "w|1|0" });
  assert.equal(r.wTurze, 1);
  r = zapiszTrafienie(r.pamiec, { od: "A", tura: "w|1|0", tysiacCiec: true });
  assert.equal(r.wTurze, 2);
  r = zapiszTrafienie(r.pamiec, { od: "A", tura: "w|1|1", tysiacCiec: true });
  assert.equal(r.wTurze, 1);
  assert.equal(trafieniaTysiacaCiec(r.pamiec, "A"), 2);
  assert.equal(trafieniaTysiacaCiec(r.pamiec, "B"), 0);
  assert.equal(trafieniaTysiacaCiec(null, "A"), 0);
  assert.deepEqual(zapiszTrafienie(null, { od: "A", tura: "x" }), { pamiec: null, wTurze: 0, wRundzie: 0 });
});

test("Tysiąc Cięć: Intuicja do puli, obrażenia broni do zera, +1 za każde wcześniejsze trafienie", () => {
  const w = wierszeTysiacaCiec({ zrodlo: "Tysiąc Cięć", intuicja: 3, obrazeniaBroni: 4, trafienia: 2 });
  assert.deepEqual(w.map(x => [x.wartosc, x.premiaBroni ?? 0, x.premiaObrazen ?? 0]), [[3, 0, 0], [0, -4, 2]]);
  assert.equal(w[1].tysiacCiec, true);
});

test("kości do obrony: warunek „atak” się pomija, bo obrona nie zna ataku", () => {
  const e = efektyAtutow([atut("Osłona", [efekt("pula", "obrona", { atak: "wrecz" })])]);
  assert.equal(wierszePuliZAtutow(e, ["obrona", "unik"], {}, { rodzaje: [] }).length, 1);
  assert.equal(wierszePuliZAtutow(e, ["obrona", "unik"], {}, { rodzaje: ["dystansowa"] }).length, 1);
});

import { obrazeniaPrzytlaczajacejSily, wierszeWynikuAtaku, atakBezCelowania } from "../module/rules/skrypty.mjs";
import { pancerzZamiastZbroi } from "../module/rules/atuty.mjs";
import { wynikCelu } from "../module/czat/karty.mjs";

test("inny wynik ataku: wiersze Przytłaczającej Siły, Dwóch Sztychów i Rozpoznania Gruntu", () => {
  assert.equal(obrazeniaPrzytlaczajacejSily(3), 2);
  assert.equal(obrazeniaPrzytlaczajacejSily(4), 2);
  const ps = [{ skrypt: "przytlaczajacaSila", zrodlo: "Przytłaczająca Siła", id: "p" }];
  assert.deepEqual(wierszeWynikuAtaku(ps, null, { sila: 3, obrazeniaBroni: 4 }).map(w => w.pudlo), [2]);
  assert.equal(wierszeWynikuAtaku([], null, { sila: 3 }).length, 0);
  assert.deepEqual(wierszeWynikuAtaku([], { skrypt: "dwaSztychy" }, { obrazeniaBroni: 4 }).map(w => w.premiaBroni), [-4]);
  assert.equal(wierszeWynikuAtaku([], { skrypt: "rozpoznanieGruntu" }).at(0).celowaniePoTrafieniu, true);
  assert.equal(atakBezCelowania({ skrypt: "rozpoznanieGruntu" }), true);
  assert.equal(atakBezCelowania(null), false);
});

test("karta ataku: obrażenia przy pudle przez Odporność, trafienie bez obrażeń daje Celowanie", () => {
  const karta = efekty => ({ atak: { bron: { obrazenia: 4, typ: "fizyczne", rodzaje: [] }, efekty, cele: [] } });
  const obrona = { sukcesy: 3, pancerz: 2, odpornosc: 1, ochrona: {} };
  const pudlo = wynikCelu(karta({ pudlo: 2 }), { obrona }, { sukcesy: 1 });
  assert.equal(pudlo.trafienie, false);
  assert.deepEqual(pudlo.obrazenia.map(o => [o.typ, o.wynik]), [["obuchowe", 1]]);
  assert.equal(wynikCelu(karta({}), { obrona }, { sukcesy: 1 }).obrazenia, undefined);
  // Karta ataku sprzed zmiany (bezObrazen): obrażenia z samych Przebić (4 − 3 = 1, Pancerz 2 zdejmuje) i Celowanie.
  const bez = wynikCelu(karta({ bezObrazen: true }), { obrona }, { sukcesy: 4 });
  assert.deepEqual([bez.trafienie, bez.celowanie, bez.obrazenia[0].wynik], [true, true, 0]);
  // Dwa Sztychy: obrażenia broni 0, zostaje Przebicie (4 − 3 = 1) minus Pancerz.
  const sztych = wynikCelu(karta({ premiaBroni: -4 }), { obrona: { ...obrona, pancerz: 0 } }, { sukcesy: 4 });
  assert.equal(sztych.obrazenia[0].wynik, 1);
});

test("Dwa Sztychy i Tysiąc Cięć: bez drugiego typu obrażeń broni i bez premii Oburącz", () => {
  const karta = efekty => ({ atak: { bron: { obrazenia: 4, typ: "fizyczne", rodzaje: [], drugiTyp: "obuchowe", drugieObrazenia: 2 }, efekty, cele: [] } });
  const obrona = { sukcesy: 3, pancerz: 0, odpornosc: 0, ochrona: {} };
  // Oburącz (+1 do obrażeń broni) i Dwa Sztychy (−4): obrażenia równe samym Przebiciom.
  const w = wynikCelu(karta({ premiaBroni: -3, zerujBron: true }), { obrona }, { sukcesy: 4 });
  assert.deepEqual(w.obrazenia.map(o => o.wynik), [1]);
  // Tysiąc Cięć: premia za wcześniejsze trafienia zostaje.
  assert.deepEqual(wynikCelu(karta({ premiaBroni: -4, premiaObrazen: 2, zerujBron: true }), { obrona }, { sukcesy: 4 }).obrazenia.map(o => o.wynik), [3]);
  assert.equal(wynikCelu(karta({}), { obrona }, { sukcesy: 4 }).obrazenia.length, 2);
  const ts = wierszeTysiacaCiec({ zrodlo: "T", intuicja: 2, obrazeniaBroni: 4, trafienia: 1 });
  assert.equal(ts.at(1).zerujBron, true);
  assert.equal(wierszeWynikuAtaku([], { skrypt: "dwaSztychy" }, { obrazeniaBroni: 4 }).at(0).zerujBron, true);
});

test("premia za pierwsze trafienie (Miecznik) tylko dla pierwszego celu, któremu zadano obrażenia", () => {
  const obrona = { sukcesy: 0, pancerz: 0, odpornosc: 0, ochrona: {} };
  const cele = [{ obrona }, { obrona }];
  const karta = { atak: { bron: { obrazenia: 2, typ: "fizyczne", rodzaje: [] }, efekty: { premiaPierwszego: 3, pierwszeTrafienie: true }, cele } };
  const obr = (k, i) => wynikCelu(k, k.atak.cele[i], { sukcesy: 1 }).obrazenia[0].wynik;
  // Przed zadaniem obrażeń karta pokazuje premię przy każdym celu.
  assert.deepEqual([obr(karta, 0), obr(karta, 1)], [6, 6]);
  karta.atak.pierwszyCel = 1;
  assert.deepEqual([obr(karta, 0), obr(karta, 1)], [3, 6]);
});

test("Postawa Róży: Pancerz równy Krzepie zastępuje zbroję, gdy jest wyższy", () => {
  const e = [{ rodzaj: "zamiastZbroi", cel: "pancerz", wartosc: 1, naPoziom: "krzepa" }];
  assert.equal(pancerzZamiastZbroi(e, { krzepa: 3 }), 3);
  assert.equal(pancerzZamiastZbroi([], { krzepa: 3 }), 0);
  const s = postac({ krzepa: 3 });
  assert.equal(policzPochodne(s, { atuty: e, pancerze: [{ pancerz: 2 }] }).pancerz.wartosc, 3);
  assert.equal(policzPochodne(postac({ krzepa: 3 }), { atuty: e, pancerze: [{ pancerz: 4 }] }).pancerz.wartosc, 4);
});

import { preparatyPostaci, wierszePreparatow, preparatyCelu, preparatyObroncy, bezObrazenPodpalenia } from "../module/rules/skrypty.mjs";

test("preparaty w walce: pozycje okna ataku, efekt na celu i na atakującym (Podpalona Broń, Salamandra, Ropucha)", () => {
  const efekt = (id, skrypt, nazwa, aktywna = true) => ({ id, type: "efekt",
    system: { aktywna, preparat: { skrypt, zrodlo: `Atut ${skrypt}`, nazwa, opis: `Opis ${nazwa}`, receptura: `r-${id}` } } });
  const items = [efekt("a", "podpalonaBron", "Ognista Oliwa"), efekt("b", "salamandra", "Oliwa z Sennika"), efekt("c", "ropucha", "Głupik"),
    efekt("d", "salamandra", "Wyłączona", false), { id: "e", type: "efekt", system: { preparat: { skrypt: "" } } }, { id: "f", type: "cecha", system: {} }];
  const prep = preparatyPostaci(items);
  assert.deepEqual(prep.map(p => [p.nazwa, p.efekt]), [["Ognista Oliwa", "a"], ["Oliwa z Sennika", "b"], ["Głupik", "c"]]);
  // Atak dystansowy: tylko Podpalona Broń; wręcz także Salamandra, która działa na każdym celu.
  assert.deepEqual(wierszePreparatow(prep, { wrecz: false }).map(w => w.etykieta), ["Ognista Oliwa"]);
  const wiersze = wierszePreparatow(prep, { wrecz: true });
  assert.deepEqual(wiersze.map(w => [w.etykieta, w.wartosc, w.preparat.zawsze, w.preparat.receptura]),
    [["Ognista Oliwa", 0, false, "r-a"], ["Oliwa z Sennika", 0, true, "r-b"]]);
  const efekty = { preparaty: wiersze.map(w => w.preparat) };
  assert.deepEqual(preparatyCelu(efekty, null), []);
  assert.deepEqual(preparatyCelu(efekty, { trafienie: false }).map(p => p.nazwa), ["Oliwa z Sennika"]);
  assert.deepEqual(preparatyCelu(efekty, { trafienie: true }).map(p => p.nazwa), ["Ognista Oliwa", "Oliwa z Sennika"]);
  // Rozpoznanie Gruntu to zwykłe trafienie (obrażenia z Przebić): oliwa z trafienia działa.
  assert.deepEqual(preparatyCelu(efekty, { trafienie: true, celowanie: true }).map(p => p.nazwa), ["Ognista Oliwa", "Oliwa z Sennika"]);
  // Obrońca: Salamandra przy każdym ataku, Ropucha tylko przy trafieniu i z dopiskiem o ugryzieniu.
  assert.deepEqual(preparatyObroncy(prep, { trafienie: false }).map(p => p.nazwa), ["Oliwa z Sennika"]);
  assert.deepEqual(preparatyObroncy(prep, { trafienie: true }).map(p => [p.nazwa, p.warunek]),
    [["Oliwa z Sennika", ""], ["Głupik", "EL.Preparat.ugryzienie"]]);
  // Po Kości Heroizmu, która odwróciła trafienie: tylko preparaty zależne od wyniku.
  assert.deepEqual(preparatyObroncy(prep, { trafienie: true, tylkoZalezne: true }).map(p => p.nazwa), ["Głupik"]);
  assert.equal(bezObrazenPodpalenia(prep), true);
  assert.equal(bezObrazenPodpalenia(prep.filter(p => p.skrypt !== "salamandra")), false);
});

test("atut „bron” z rodzajBroni: tylko przy ataku bronią tego rodzaju (Akademia Techniczna w Krygu)", () => {
  const e = efektyAtutow([atut("Kryg", [efekt("bron", "obrazenia", { rodzajBroni: "palna", zawsze: false })])]);
  assert.deepEqual(wierszeBroniZAtutow(e, { rodzaje: ["palna", "dystansowa"] }).map(w => [w.etykieta, w.premiaObrazen, w.aktywne]), [["Kryg", 1, false]]);
  assert.deepEqual(wierszeBroniZAtutow(e, { rodzaje: ["sieczna"] }), []);
});

import { wlaczWarunki } from "../module/rules/atuty.mjs";
import { maGdyCelu, WARUNKI_GDY } from "../module/config.mjs";

test("automatyczne warunki (pole „gdy”): Szał włącza premię, Unieruchomiony cel zaznacza pozycję ataku", () => {
  const e = efektyAtutow([
    atut("Niewrażliwy Szał", [efekt("statystyka", "pancerz", { zawsze: false, gdy: "szal" })]),
    atut("Nieruchomy Cel", [efekt("bron", "obrazenia", { zawsze: false, gdy: "celUnieruchomiony" })]),
    atut("Ręczny", [efekt("bron", "obrazenia", { zawsze: false })])]);
  assert.equal(premieStatystyk(wlaczWarunki(e, {})).pancerz ?? 0, 0);
  assert.equal(premieStatystyk(wlaczWarunki(e, { szal: true })).pancerz, 1);
  const wiersze = spelnione => wierszeBroniZAtutow(wlaczWarunki(e, spelnione)).map(w => [w.etykieta, w.aktywne]);
  assert.deepEqual(wiersze({}), [["Nieruchomy Cel", false], ["Ręczny", false]]);
  assert.deepEqual(wiersze({ celUnieruchomiony: true }), [["Nieruchomy Cel", true], ["Ręczny", false]]);
  // Warunek celu tylko przy efektach okna ataku.
  assert.equal(maGdyCelu({ rodzaj: "bron", cel: "obrazenia" }), true);
  assert.equal(maGdyCelu({ rodzaj: "pula", cel: "obrona" }), false);
  assert.equal(maGdyCelu({ rodzaj: "statystyka", cel: "pancerz" }), false);
  assert.deepEqual(Object.keys(WARUNKI_GDY).slice(0, 10), ["szal", "celPowalony", "celUnieruchomiony", "celUnieruchomionyPrzezTowarzysza", "celKrwawi", "celZraniony", "celZaskoczony", "celBestia", "celCelowanie", "zaslona"]);
  // Pozostałe warunki sprawdza pamięć walki (test/pamiec-zdarzen.test.mjs) albo położenie żetonów (test/polozenie.test.mjs),
  // a Pierwszą Emocję wybór gracza na karcie (test/zdarzenia-magii.test.mjs); `postac`: metry w turze i koniec tury
  // bez przeciwnika obok (data/actor.mjs).
  assert.ok(Object.values(WARUNKI_GDY).slice(10).every(w => w.pamiec || w.polozenie || w.zaklecie || w.postac));
});

import { celeZamachu, premiaDrugiegoCelu, limitCelowAtaku } from "../module/rules/atuty.mjs";

test("Zamach i Młyn: liczba celów ataku i premia drugiego celu", () => {
  const efekty = [{ rodzaj: "zamach", cel: "dodatkowyCel", wartosc: 1 }, { rodzaj: "zamach", cel: "drugiCel", wartosc: 2 }, { rodzaj: "poteznyAtak", cel: "pelnaSila", wartosc: 1 }];
  assert.equal(celeZamachu([]), 2);
  assert.equal(celeZamachu(efekty), 3);
  assert.equal(premiaDrugiegoCelu(efekty), 2);
  assert.equal(premiaDrugiegoCelu([]), 0);
  assert.equal(limitCelowAtaku(), 1);
  assert.equal(limitCelowAtaku({ efekty }), 1);
  assert.equal(limitCelowAtaku({ zamach: true, efekty }), 3);
  assert.equal(limitCelowAtaku({ skrypt: "mlyn" }), 2);
  assert.equal(limitCelowAtaku({ skrypt: "mlyn", zamach: true, efekty }), 3);
});

import { mutacjeZAtutow, premieAtrybutow } from "../module/rules/atuty.mjs";

test("mutacje: 2 Zdrowia za poziom, Splendor za każde 2 poziomy, Odmieniony zdejmuje utratę Zdrowia", () => {
  const mut = poziom => ({ rodzaj: "mutacja", cel: "poziom", wartosc: poziom });
  assert.deepEqual(mutacjeZAtutow([]), { poziomy: 0, zdrowie: 0, splendor: 0 });
  assert.deepEqual(mutacjeZAtutow([mut(1), mut(2)]), { poziomy: 3, zdrowie: 6, splendor: 1 });
  assert.deepEqual(mutacjeZAtutow([mut(3), mut(2), { rodzaj: "mutacja", cel: "bezKarZdrowia" }]), { poziomy: 5, zdrowie: 0, splendor: 2 });
  const zwykla = policzPochodne(postac(), { atuty: [] });
  const zmutowana = policzPochodne(postac(), { atuty: [mut(2), mut(1)] });
  assert.equal(zwykla.zdrowie.max - zmutowana.zdrowie.max, 6);
  assert.equal(zwykla.splendor.wartosc - zmutowana.splendor.wartosc, 1);
  assert.equal(zmutowana.mutacje.poziomy, 3);
});

test("poziom atrybutu z atutu (Olbrzym) podnosi pulę atrybutu", () => {
  const efekty = [{ rodzaj: "poziomAtrybutu", cel: "sila", wartosc: 1 }];
  assert.deepEqual(premieAtrybutow(efekty), { sila: 1 });
  assert.equal(policzPochodne(postac({ sila: 2 }), { atuty: efekty }).atrybuty.sila.pula, 3);
});

test("Zamaszysty Atak i Macki: liczba celów i wiersze okna ataku", () => {
  assert.equal(limitCelowAtaku({ skrypt: "zamaszystyAtak" }), 3);
  assert.equal(limitCelowAtaku({ skrypt: "macki" }), Infinity);
  assert.equal(wierszeWynikuAtaku([], { skrypt: "zamaszystyAtak" }, { obrazeniaBroni: 3 })[0].premiaObrazen, -2);
  assert.equal(wierszeWynikuAtaku([], { skrypt: "macki" }, {})[0].wartosc, -2);
});

test("ręczne pola mutacji liczą się tylko bez atutów mutacji (bez podwójnego odjęcia Zdrowia)", () => {
  const reczne = () => { const p = postac(); p.zdrowie.mutacje2 = 1; return p; };
  const bazowa = policzPochodne(postac(), { atuty: [] }).zdrowie.max;
  assert.equal(policzPochodne(reczne(), { atuty: [] }).zdrowie.max, bazowa - 2);
  assert.equal(policzPochodne(reczne(), { atuty: [{ rodzaj: "mutacja", cel: "poziom", wartosc: 1 }] }).zdrowie.max, bazowa - 2);
});


test("Charyzmatyczna Obrona: atrybut zamiast premii Tarczy w Zasłonie", () => {
  const e = efektyAtutow([atut("Charyzmatyczna Obrona", [efekt("zamiana", "zaslona", { atrybut: "charyzma" })])]);
  const s = postac({ charyzma: 3 });
  policzPochodne(s, { atuty: e, tarcze: [{ zaslona: 2 }] });
  assert.equal(s.zaslona.tarcza, 2);
  assert.equal(s.zaslona.wartosc, 2);
  assert.deepEqual(zamianyZaslony(e, { pule: { charyzma: 3 }, tarcza: s.zaslona.tarcza }).map(w => [w.etykieta, w.wartosc, w.aktywne, w.zamiast]),
    [["Charyzmatyczna Obrona", 1, true, "tarcza"]]);
  // Bez tarczy Charyzma zastępuje podstawowe 1: Zasłona 1 + (3 − 1) = 3, tyle co z Kałkanem.
  const bez = postac({ charyzma: 3 });
  policzPochodne(bez, { atuty: e });
  assert.equal(bez.zaslona.zastepowana, 1);
  assert.equal(bez.zaslona.wartosc + zamianyZaslony(e, { pule: { charyzma: 3 }, tarcza: bez.zaslona.zastepowana })[0].wartosc, 3);
  assert.equal(s.zaslona.wartosc + zamianyZaslony(e, { pule: { charyzma: 3 }, tarcza: s.zaslona.zastepowana })[0].wartosc, 3);
  // Charyzma 1 bez tarczy nic nie daje: pozycja niezaznaczona.
  assert.equal(zamianyZaslony(e, { pule: { charyzma: 1 }, tarcza: 1 })[0].aktywne, false);
  // Tarcza daje więcej niż Charyzma: pozycja jest, ale niezaznaczona, bo zabrałaby kości.
  assert.deepEqual(zamianyZaslony(e, { pule: { charyzma: 1 }, tarcza: 2 }).map(w => [w.wartosc, w.aktywne]), [[-1, false]]);
  assert.deepEqual(zamianyZaslony(efektyAtutow([atut("X", [efekt("zamiana", "parowanie", { atrybut: "sila" })])]), { pule: {} }), []);
});

test("testy Magii: kości i Trudność z atutów (cel „magia”), Trudność może też wzrosnąć", () => {
  const e = efektyAtutow([atut("Siła Mgły", [efekt("pula", "magia", { wartosc: 2, zawsze: false })]),
    atut("To mój czar…", [efekt("pula", "magia", { wartosc: 1, naPoziom: "charyzma", zawsze: false })]),
    atut("Argument", [efekt("pula", "zastraszanie", { wartosc: 1 })]),
    atut("Uświęcony", [efekt("trudnosc", "magia", { wartosc: 1, zawsze: false })]),
    atut("Nieokiełznana Emocja", [efekt("trudnosc", "magia", { wartosc: -1, zawsze: false })])]);
  assert.deepEqual(puleZAtutow(e, ["test", "magia"], { charyzma: 3 }).map(w => [w.etykieta, w.wartosc, w.aktywne]),
    [["Siła Mgły", 2, false], ["To mój czar…", 3, false]]);
  const t = trudnosciZAtutow(e, ["magia"]);
  assert.deepEqual(t.map(w => [w.etykieta, w.ulgaTrudnosci]), [["Uświęcony", 1], ["Nieokiełznana Emocja", -1]]);
  assert.equal(trudnoscPo(4, [{ ...t[0], aktywne: true }]), 3);
  assert.equal(trudnoscPo(4, [{ ...t[1], aktywne: true }]), 5);
  // Wzrost działa także od Trudności 0, a obniżenie nie schodzi poniżej 1 i nie rusza testu bez Trudności.
  assert.equal(trudnoscPo(0, [{ ...t[1], aktywne: true }]), 1);
  assert.equal(trudnoscPo(0, [{ ...t[0], aktywne: true }]), 0);
  assert.equal(trudnoscPo(1, [{ ...t[0], aktywne: true }, { ...t[1], aktywne: true }]), 2);
  assert.equal(trudnoscPo(4, [{ ...t[1], aktywne: false }]), 4);
  assert.deepEqual([napisTrudnosci(1), napisTrudnosci(-1)], ["EL.Test.ulgaTrudnosci", "EL.Test.wzrostTrudnosci"]);
});

import { celePuliAtaku } from "../module/rules/atuty.mjs";

test("kości z efektów do ataku: naturalny atak bestii liczy też premie do Zręczności", () => {
  assert.deepEqual(celePuliAtaku({ atrybut: "sila", umiejetnosc: "walkaWrecz" }), ["atak", "sila", "walkaWrecz"]);
  assert.deepEqual(celePuliAtaku({ atrybut: "sila", umiejetnosc: null, bestia: true }), ["atak", "sila", "zrecznosc"]);
  assert.deepEqual(celePuliAtaku({ atrybut: "zrecznosc", bestia: true }), ["atak", "zrecznosc"]);
  const efekty = [{ rodzaj: "pula", cel: "zrecznosc", wartosc: 2, zrodlo: "Zwinność" }];
  assert.equal(puleZAtutow(efekty, celePuliAtaku({ atrybut: "sila", bestia: true }), {}, {}).length, 1);
  assert.equal(puleZAtutow(efekty, celePuliAtaku({ atrybut: "sila", umiejetnosc: "walkaWrecz" }), {}, {}).length, 0);
});

import { efektyAtaku, karaCiemnosci } from "../module/rules/atuty.mjs";

test("warunki celu bestii: Krwawi, Zaskoczony, bestia, Celowanie włączają tylko swoją pozycję", () => {
  const e = efektyAtutow([
    atut("Łaknienie Krwi", [efekt("pula", "atak", { zawsze: false, gdy: "celKrwawi" })]),
    atut("Zaskoczenie", [efekt("pula", "atak", { wartosc: 2, zawsze: false, gdy: "celZaskoczony" })]),
    atut("Polowanie", [efekt("pula", "atak", { wartosc: 2, zawsze: false, gdy: "celBestia" })]),
    atut("Kruczy Spryt", [efekt("bron", "obrazenia", { zawsze: false, gdy: "celCelowanie" })])]);
  const aktywne = spelnione => wlaczWarunki(e, spelnione).filter(x => x.zawsze !== false).map(x => x.zrodlo);
  assert.deepEqual(aktywne({}), []);
  assert.deepEqual(aktywne({ celKrwawi: true }), ["Łaknienie Krwi"]);
  assert.deepEqual(aktywne({ celZaskoczony: true, celBestia: true }), ["Zaskoczenie", "Polowanie"]);
  assert.deepEqual(aktywne({ celCelowanie: true }), ["Kruczy Spryt"]);
  for (const k of ["celKrwawi", "celZraniony", "celZaskoczony", "celBestia", "celCelowanie"]) assert.equal(WARUNKI_GDY[k].cel, true);
});

test("warunek celZraniony: Łaknienie Krwi bestii zaznacza się samo, gdy cel ma jakiekolwiek obrażenia", () => {
  const e = efektyAtutow([atut("Łaknienie Krwi", [efekt("pula", "atak", { zawsze: false, gdy: "celZraniony" })])]);
  const aktywne = spelnione => wlaczWarunki(e, spelnione).filter(x => x.zawsze !== false).map(x => x.zrodlo);
  const cel = (fizyczne, obuchowe) => ({ zdrowie: { fizyczne, obuchowe } });
  assert.equal(maRany(cel(0, 0)), false);
  assert.equal(maRany(cel(1, 0)), true);
  assert.equal(maRany(cel(0, 2)), true);
  assert.equal(maRany(undefined), false);
  assert.deepEqual(aktywne({ celZraniony: maRany(cel(0, 0)) }), []);
  assert.deepEqual(aktywne({ celZraniony: maRany(cel(3, 0)) }), ["Łaknienie Krwi"]);
});

test("efekty Akcji Dodatkowej bestii działają tylko w ataku z jej przycisku i wtedy same", () => {
  const cechy = [
    { id: "dziob", name: "Atak Dziobem", system: { rodzaj: "akcja", kosztAkcji: "akcja Ataku", efekty: [efekt("bron", "penetracja", { zawsze: false })] } },
    { id: "lot", name: "Lot", system: { rodzaj: "akcja", kosztAkcji: "akcja Ruchu", efekty: [efekt("pula", "atak", { zawsze: false })] } },
    atut("Osaczenie", [efekt("bron", "obrazenia", { zawsze: false })])];
  const e = efektyAtutow(cechy);
  assert.equal(e[0].akcjaAtaku, "dziob");
  assert.equal(e[1].akcjaAtaku, undefined);
  // Zwykły atak: bez efektów Ataku Dziobem, reszta bez zmian.
  assert.deepEqual(efektyAtaku(e, null).map(x => x.zrodlo), ["Lot", "Osaczenie"]);
  // Atak z przycisku Ataku Dziobem: efekt działa sam, pozostałe dalej do zaznaczenia.
  const z = efektyAtaku(e, { itemId: "dziob", nazwa: "Atak Dziobem" });
  assert.deepEqual(z.map(x => [x.zrodlo, x.zawsze]), [["Atak Dziobem", true], ["Lot", false], ["Osaczenie", false]]);
  // Atak z innej akcji też go nie ma.
  assert.deepEqual(efektyAtaku(e, { itemId: "inna", nazwa: "Szarża" }).map(x => x.zrodlo), ["Lot", "Osaczenie"]);
});

test("Zamaszysty Atak Lwa (koszt „akcja”, skrypt ataku): Obrażenia Ogłuszające tylko w ataku z jego przycisku", () => {
  const e = efektyAtutow([{ id: "zam", name: "Zamaszysty Atak", system: { rodzaj: "akcja", kosztAkcji: "akcja", skrypt: "zamaszystyAtakBestii",
    efekty: [{ rodzaj: "obrazenia", cel: "wszystkie", typ: "obuchowe", zawsze: false }] } }]);
  assert.equal(e[0].akcjaAtaku, "zam");
  assert.deepEqual(efektyAtaku(e, null), []);
  assert.equal(efektyAtaku(e, { itemId: "zam", nazwa: "Zamaszysty Atak" })[0].zawsze, true);
});

test("kara za Ciemność: Nocny Łowca zdejmuje karę, Srebrnooki ją zmniejsza", () => {
  assert.deepEqual(karaCiemnosci([], -2), { wartosc: -2, zrodlo: "" });
  assert.deepEqual(karaCiemnosci([{ rodzaj: "ciemnosc", cel: "bezKary", zrodlo: "Nocny Łowca" }], -2), { wartosc: 0, zrodlo: "Nocny Łowca" });
  assert.deepEqual(karaCiemnosci([{ rodzaj: "ciemnosc", cel: "mniejszaKara", wartosc: 1, zrodlo: "Srebrnooki" }], -2), { wartosc: -1, zrodlo: "Srebrnooki" });
  assert.equal(karaCiemnosci([{ rodzaj: "ciemnosc", cel: "mniejszaKara", wartosc: 5 }], -2).wartosc, 0);
  // Bez kary w ustawieniach efekty nic nie zmieniają.
  assert.equal(karaCiemnosci([{ rodzaj: "ciemnosc", cel: "bezKary" }], 0).wartosc, 0);
});

test("Zamaszysty Atak bestii: 3 cele bez kary do obrażeń, Dwa Sztychy z cechy bestii nazwane jej nazwą", () => {
  assert.equal(limitCelowAtaku({ skrypt: "zamaszystyAtakBestii" }), 3);
  assert.deepEqual(wierszeWynikuAtaku([], { skrypt: "zamaszystyAtakBestii" }, { obrazeniaBroni: 3 }), []);
  const w = wierszeWynikuAtaku([], { skrypt: "dwaSztychy", nazwa: "Unieruchomienie" }, { obrazeniaBroni: 3 });
  assert.equal(w[0].etykieta, "Unieruchomienie");
  assert.equal(wierszeWynikuAtaku([], { skrypt: "dwaSztychy" }, { obrazeniaBroni: 3 })[0].etykieta, "EL.Atut.skrypty.obrazeniaZPrzebic");
});

test("pierwsza runda: zaskoczona postać ma ją w rundzie 2 (Gniew Morza, Zawsze przygotowany)", () => {
  assert.equal(pierwszaRundaPostaci({ runda: 1 }), true);
  assert.equal(pierwszaRundaPostaci({ runda: 2 }), false);
  assert.equal(pierwszaRundaPostaci({ runda: 2, turaZaskoczenia: true, nieprzygotowany: true }), true);
  assert.equal(pierwszaRundaPostaci({ runda: 2, turaZaskoczenia: true, nieprzygotowany: false }), false);
  assert.equal(pierwszaRundaPostaci({ runda: 3, turaZaskoczenia: true, nieprzygotowany: true }), false);
});
