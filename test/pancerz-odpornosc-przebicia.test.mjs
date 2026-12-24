// Pancerz, Odporność i Przebicia w karcie ataku (partia 4.10b w docs/PODRECZNIK-STAN.md): przebicie Pancerza za
// Przebicia (Czyste Cięcia), mniejsza Odporność za Celowanie (Mordercza Celność) i Żabi Skok (Odrzucenie atakującego).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { przedmiotNaPlik, doPorownania } from "../tools/import-tresci.mjs";
import { daneEksportu } from "../module/rules/eksport.mjs";
import { policzObrazenia, penetracjaZPrzebic } from "../module/rules/obrazenia.mjs";
import { wierszeBroniZAtutow, wierszeCelowaniaZAtutow } from "../module/rules/atuty.mjs";
import { wierszeWynikuAtaku } from "../module/rules/skrypty.mjs";
import { wynikCelu } from "../module/czat/karty.mjs";

const TRESC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const tresc = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, sciezka), "utf8")));

/** Karta ataku z jednym celem: broń 4 obrażeń, sukcesy ataku podaje `ocena`. */
const karta = (efekty = {}, bron = {}) => ({ atak: { bron: { obrazenia: 4, typ: "fizyczne", rodzaje: [], ...bron }, efekty, cele: [] } });
const obrona = (o = {}) => ({ sukcesy: 1, pancerz: 3, odpornosc: 0, ochrona: {}, reakcja: "obrona", ...o });

test("przebicie Pancerza za Przebicia: wartość za każde pełne „co ile”, bez Przebić nic", () => {
  assert.equal(penetracjaZPrzebic([{ wartosc: 1, coIle: 2 }], 5), 2);
  assert.equal(penetracjaZPrzebic([{ wartosc: 1, coIle: 2 }], 1), 0);
  assert.equal(penetracjaZPrzebic([{ wartosc: 2, coIle: 1 }, { wartosc: 1, coIle: 3 }], 3), 7);
  assert.equal(penetracjaZPrzebic([{ wartosc: 1, coIle: 2 }], -2), 0);
  assert.equal(penetracjaZPrzebic(undefined, 4), 0);
});

test("Czyste Cięcia: pozycja okna ataku, a karta liczy przebicie z Przebić wobec celu", () => {
  const efekt = { rodzaj: "bron", cel: "penetracjaPrzebic", wartosc: 1, coIlePrzebic: 2, zawsze: true, zrodlo: "Czyste Cięcia" };
  const [w] = wierszeBroniZAtutow([efekt], {});
  assert.deepEqual([w.etykieta, w.aktywne, w.penetracjaPrzebic, w.premiaPenetracji], ["Czyste Cięcia", true, { wartosc: 1, coIle: 2 }, undefined]);
  // Bez pola „coIlePrzebic”: za każde Przebicie.
  assert.deepEqual(wierszeBroniZAtutow([{ ...efekt, coIlePrzebic: 0 }], {})[0].penetracjaPrzebic, { wartosc: 1, coIle: 1 });
  // 5 sukcesów na 1: 4 Przebicia → przebicie 2. Pancerz 3 − 2 = 1, obrażenia 4 + 4 − 1 = 7.
  const e = { penetracjaPrzebic: [w.penetracjaPrzebic] };
  const r = wynikCelu(karta(e), { obrona: obrona() }, { sukcesy: 5 });
  assert.deepEqual([r.przebicie, r.obrazenia[0].penetracjaUzyta, r.obrazenia[0].wynik], [4, 2, 7]);
  // 2 sukcesy na 1: 1 Przebicie, bez przebicia: 4 + 1 − 3 = 2.
  assert.equal(wynikCelu(karta(e), { obrona: obrona() }, { sukcesy: 2 }).obrazenia[0].wynik, 2);
  // Sumuje się z przebiciem broni (Kolna 1): 1 + 2 = 3, Pancerz znika.
  assert.equal(wynikCelu(karta(e, { penetracja: 1 }), { obrona: obrona() }, { sukcesy: 5 }).obrazenia[0].wynik, 8);
});

test("Odporność mniejsza o wartość, najwyżej do 0; nie dotyczy Obrażeń Fizycznych", () => {
  const o = policzObrazenia({ typ: "obuchowe", bazowe: 5, odpornosc: 3, minusOdpornosci: 2 });
  assert.deepEqual([o.wynik, o.redukcjaPancerza, o.odpornoscZmniejszona], [4, 1, 2]);
  const ponad = policzObrazenia({ typ: "obuchowe", bazowe: 5, odpornosc: 1, minusOdpornosci: 3 });
  assert.deepEqual([ponad.wynik, ponad.odpornoscZmniejszona], [5, 1]);
  const fiz = policzObrazenia({ typ: "fizyczne", bazowe: 5, pancerz: 2, odpornosc: 3, minusOdpornosci: 2 });
  assert.deepEqual([fiz.wynik, fiz.odpornoscZmniejszona], [3, 0]);
});

test("Mordercza Celność: jedna pozycja z przebiciem i mniejszą Odpornością za każdy zużyty poziom Celowania", () => {
  const efekty = [
    { rodzaj: "celowanie", cel: "penetracja", wartosc: 1, zawsze: true, zrodlo: "Mordercza Celność" },
    { rodzaj: "celowanie", cel: "odpornosc", wartosc: 1, zawsze: true, zrodlo: "Mordercza Celność" }
  ];
  assert.deepEqual(wierszeCelowaniaZAtutow(efekty, { celowanie: 0 }), []);
  const w = wierszeCelowaniaZAtutow(efekty, { celowanie: 2 });
  assert.equal(w.length, 1);
  assert.deepEqual([w[0].etykieta, w[0].premiaPenetracji, w[0].minusOdpornosci, w[0].zCelowania], ["Mordercza Celność", 2, 2, true]);
  // Sama Odporność z innego źródła: osobna pozycja.
  const sama = wierszeCelowaniaZAtutow([{ ...efekty[1], zrodlo: "Inny" }], { celowanie: 1 });
  assert.deepEqual([sama.length, sama[0].minusOdpornosci, sama[0].premiaPenetracji], [1, 1, undefined]);
  // Karta: broń Obuchowa 4, Odporność 3, 3 Przebicia, Odporność −2: 4 + 3 − 1 = 6.
  const r = wynikCelu(karta({ minusOdpornosci: 2 }, { typ: "obuchowe" }), { obrona: obrona({ odpornosc: 3 }) }, { sukcesy: 4 });
  assert.deepEqual([r.obrazenia[0].wynik, r.obrazenia[0].odpornoscZmniejszona], [6, 2]);
});

test("Żabi Skok: Odrzucenie zaznaczone, obrażenia bez Przebić, a metry są dla atakującego", () => {
  assert.deepEqual(wierszeWynikuAtaku([], { skrypt: "jednoKlucie" }).filter(x => x.odrzucenie), []);
  const [w] = wierszeWynikuAtaku([], { skrypt: "zabiSkok", nazwa: "Żabi Skok" });
  assert.deepEqual([w.etykieta, w.aktywne, w.odrzucenie, w.odrzucenieWlasne], ["Żabi Skok", true, true, true]);
  // 4 sukcesy na 1: 3 Przebicia. Obrażenia 4 − 3 Pancerza = 1, atakujący rusza się o 3 m.
  const r = wynikCelu(karta({ odrzucenie: true, odrzucenieWlasne: true }), { obrona: obrona() }, { sukcesy: 4 });
  assert.deepEqual([r.obrazenia[0].wynik, r.odrzucenie, r.odrzucenieWlasne], [1, 3, true]);
  // Zwykłe Odrzucenie (Strzelec Wyborowy) przesuwa cel.
  assert.equal(wynikCelu(karta({ odrzucenie: true }), { obrona: obrona() }, { sukcesy: 4 }).odrzucenieWlasne, undefined);
});

test("treść: Czyste Cięcia, Mordercza Celność i Żabi Skok mają efekty i skrypt na właściwych poziomach", () => {
  const zbrojny = tresc("archetypy/wojownik/zbrojny.md").system.poziomy[8].efekty;
  assert.deepEqual(zbrojny.map(e => [e.rodzaj, e.cel, e.wartosc, e.coIlePrzebic]), [["bron", "penetracjaPrzebic", 1, 2]]);
  const zabojca = tresc("archetypy/lotr/zabojca.md").system.poziomy[7].efekty;
  assert.deepEqual(zabojca.map(e => [e.rodzaj, e.cel, e.wartosc]), [["celowanie", "penetracja", 1], ["celowanie", "odpornosc", 1]]);
  const zaba = tresc("archetypy/alchemik/mazari.md").system.drogi.find(d => d.nazwa === "Żaba");
  assert.equal(zaba.poziomy.find(p => p.poziom === 5).skrypt, "zabiSkok");
});

test("„bron: penetracjaPrzebic”: z pliku do przedmiotu i z powrotem; „coIlePrzebic” tylko od 1", () => {
  const opis = "## Poziom 1 – A\n\nA.";
  const plik = efekty => dokument("archetypy/x/y.md", { naglowek: { typ: "typ", nazwa: "Y", archetyp: "X", efekty }, opis });
  const d = plik([{ bron: "penetracjaPrzebic", wartosc: 1, coIlePrzebic: 2, odPoziomu: 1 }, { celowanie: "odpornosc", wartosc: 1, odPoziomu: 1 }]);
  const [cc, mc] = d.system.poziomy[0].efekty;
  assert.deepEqual([cc.cel, cc.coIlePrzebic, mc.cel], ["penetracjaPrzebic", 2, "odpornosc"]);
  // Bez pola: za każde Przebicie.
  assert.equal(plik([{ bron: "penetracjaPrzebic", wartosc: 1, odPoziomu: 1 }]).system.poziomy[0].efekty[0].coIlePrzebic, 1);
  const p = przedmiotNaPlik(daneEksportu([d]).wpisy[0]);
  assert.deepEqual(p.ostrzezenia, []);
  assert.match(p.tresc, /- bron: penetracjaPrzebic\n {4}wartosc: 1\n {4}coIlePrzebic: 2\n/);
  assert.deepEqual(doPorownania(dokument("archetypy/x/y.md", rozbierz(p.tresc))), doPorownania(d));
  assert.throws(() => plik([{ bron: "penetracjaPrzebic", coIlePrzebic: 0, odPoziomu: 1 }]), /„coIlePrzebic” musi być liczbą całkowitą od 1/);
  assert.throws(() => plik([{ bron: "penetracja", coIlePrzebic: 2, odPoziomu: 1 }]), /„coIlePrzebic” działa tylko przy „stan” i „bron: penetracjaPrzebic”/);
});
