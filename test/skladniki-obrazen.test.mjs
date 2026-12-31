// Okno testu bez pola liczby przy pozycjach bez kości i lista „Skąd te obrażenia” na karcie ataku.
import { test } from "node:test";
import assert from "node:assert/strict";
import { bezKosci, obrazeniaWiersza } from "../module/rules/pule.mjs";
import { dopiszSkladniki, skladnikiObrazen } from "../module/rules/obrazenia.mjs";
import { wierszeBroniZAtutow } from "../module/rules/atuty.mjs";
import { wynikCelu } from "../module/czat/karty.mjs";

/** Efekty ataku tak, jak zbiera je okno (walka/atak.mjs): sumy i lista nazw. */
function efektyAtaku(wiersze) {
  const e = { premiaObrazen: 0, premiaBroni: 0, premiaPenetracji: 0, nadwyzka: 0, poziomyStanow: {}, stanyAtutow: [] };
  for (const w of wiersze) {
    dopiszSkladniki(e, w);
    e.premiaObrazen += w.premiaObrazen ?? 0;
    e.premiaBroni += w.premiaBroni ?? 0;
    if (w.zerujBron) e.zerujBron = true;
  }
  return e;
}
const obrona = (o = {}) => ({ sukcesy: 1, pancerz: 0, odpornosc: 0, ochrona: {}, reakcja: "obrona", ...o });
function trafienie(efekty, { sukcesy = 6, bron = 3, ...o } = {}) {
  const cel = { obrona: obrona(o) };
  return wynikCelu({ atak: { bron: { obrazenia: bron, typ: "fizyczne", rodzaje: [] }, efekty, cele: [cel] } }, cel, { sukcesy });
}
const suma = s => s.reduce((a, x) => a + x.wartosc, 0);

test("łuk 3, 6 sukcesów na 1, Specjalizacja 1, Trofeum i Sprawność po 2: razem 13, każda premia z nazwą", () => {
  const w = trafienie(efektyAtaku([{ nazwa: "Specjalizacja", premiaObrazen: 1 }, { nazwa: "Trofeum", premiaObrazen: 2 }, { nazwa: "Sprawność", premiaObrazen: 2 }]));
  assert.equal(w.obrazenia[0].wynik, 13);
  assert.deepEqual(w.skladniki, [{ klucz: "bron", wartosc: 3 }, { klucz: "przebicia", wartosc: 5 },
    { nazwa: "Specjalizacja", wartosc: 1 }, { nazwa: "Trofeum", wartosc: 2 }, { nazwa: "Sprawność", wartosc: 2 }]);
});

test("stara karta bez nazw: premie jedną pozycją, a suma się zgadza", () => {
  const w = trafienie({ premiaObrazen: 3, premiaBroni: 1 }, { zaskoczony: true });
  assert.deepEqual(w.skladniki.slice(2), [{ klucz: "razem", wartosc: 4 }, { klucz: "zaskoczony", wartosc: 1 }]);
  assert.equal(suma(w.skladniki), w.obrazenia[0].surowe);
});

test("atak bez obrażeń broni: Oburącz się nie liczy ani nie pokazuje", () => {
  const w = trafienie(efektyAtaku([{ nazwa: "Oburącz", premiaBroni: 1 }, { nazwa: "Tysiąc Cięć", premiaBroni: -3, premiaObrazen: 2, zerujBron: true }]));
  assert.deepEqual(w.skladniki, [{ klucz: "bron", wartosc: 0 }, { klucz: "przebicia", wartosc: 5 }, { nazwa: "Tysiąc Cięć", wartosc: 2 }]);
  assert.equal(suma(w.skladniki), w.obrazenia[0].surowe);
});

test("ujemne premie: lista kończy się na 0, tak jak obrażenia", () => {
  const w = trafienie(efektyAtaku([{ nazwa: "Zamaszysty Atak", premiaObrazen: -2 }]), { sukcesy: 2, bron: 0 });
  assert.equal(w.obrazenia[0].surowe, 0);
  assert.equal(suma(w.skladniki), 0);
});

test("premie dla pierwszego trafienia i drugiego celu są osobno", () => {
  assert.deepEqual(skladnikiObrazen({ bron: 2, pierwszy: 1, drugiCel: 2 }).slice(2),
    [{ klucz: "pierwszeTrafienie", wartosc: 1 }, { klucz: "drugiCel", wartosc: 2 }]);
});

test("pole liczby znika tylko przy pozycjach bez kości", () => {
  const [trofeum] = wierszeBroniZAtutow([{ rodzaj: "bron", cel: "obrazenia", wartosc: 1, zawsze: false, zrodlo: "Trofeum" }]);
  assert.equal(bezKosci(trofeum), true);
  assert.equal(obrazeniaWiersza(trofeum), 1);
  assert.equal(bezKosci({ etykieta: "EL.Umiejetnosc.atletyka", wartosc: 0 }), false, "umiejętność 0 można poprawić");
  assert.equal(bezKosci({ wartosc: 2, premiaObrazen: 1 }), false, "flanka daje kości i obrażenia");
  assert.equal(bezKosci({ wartosc: 0, atut: true, liczba: { ile: 0 } }), false, "„ile razy” zostaje");
  assert.equal(obrazeniaWiersza({ premiaBroni: -4, zerujBron: true, premiaObrazen: 2 }), 2);
});
