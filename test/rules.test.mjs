import { test } from "node:test";
import assert from "node:assert/strict";
import { ATRYBUTY } from "../module/config.mjs";
import { zrodlaTestu, zrodlaZeStanow, sumaPuli, zakresyTestu } from "../module/rules/pule.mjs";
import { ocenTest, policzSukcesy } from "../module/rules/wynik.mjs";
import { rozstrzygnijAtak, progObrony } from "../module/rules/starcie.mjs";
import { policzObrazenia, penetracjaBroni, zastosujObrazenia, stanyZBroni, wylecz } from "../module/rules/obrazenia.mjs";
import { policzPochodne } from "../module/rules/pochodne.mjs";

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
    ciezar: { wlasny: 0, max: 2 }, splendor: { bazowy: 0 }, heroizm: { wartosc: 0 },
    pd: { start: 0, negatywne: 0, bonus: 0, przychody: [], rozchody: [] }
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

test("atak: remis chybia, Przebicie to nadwyżka (oba tryby to ta sama liczba)", () => {
  assert.deepEqual(rozstrzygnijAtak({ sukcesyAtaku: 3, obrona: 3 }), { trafienie: false, przebicie: 0 });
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
  assert.deepEqual(stanyZBroni(["sieczna", "obuchowa"], 4), ["krwawienie", "oszolomienie"]);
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
  policzPochodne(s, { pancerze: [{ obrona: 2, pancerz: 2, odpornosc: 0 }], tarcze: [{ zaslona: 3, parowanie: 0 }] });
  assert.equal(s.obrona.wartosc, 7);
  assert.equal(s.pancerz.wartosc, 2);
  assert.equal(s.zaslona.wartosc, 4);
  assert.equal(s.parowanie.wartosc, 1);
  assert.equal(s.unik.wartosc, 3);
  assert.equal(s.ruch.wartosc, 3);
});

test("PD i poziom doświadczenia (1 poziom za każde pełne 50 PD powyżej 250)", () => {
  const s = postac(); s.pd.start = 200; s.pd.przychody = [{ wartosc: 120 }]; s.pd.rozchody = [{ wartosc: 50 }];
  policzPochodne(s);
  assert.equal(s.pd.max, 320); assert.equal(s.pd.wartosc, 270); assert.equal(s.pd.poziom, 1);
});
