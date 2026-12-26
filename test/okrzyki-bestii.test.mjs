// Okrzyki bestii: tyle kości, ile Ataku, i Rozpraszający Krzyk Gryfa (docs/DECYZJE.md, „Bestie”).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { ATRYBUTY, SKRYPTY_ATUTOW, UMIEJETNOSCI } from "../module/config.mjs";
import { policzPochodneBestii } from "../module/rules/pochodne.mjs";
import { wierszeOkrzykuBestii, uwagiOkrzyku, OKRZYK_BESTII } from "../module/rules/okrzyki.mjs";
import { akcjaZAtakiem, zdolnosciPostaci } from "../module/rules/zdolnosci.mjs";

const TRESC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const tresc = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, sciezka), "utf8")));
const lang = JSON.parse(fs.readFileSync(path.join(TRESC, "..", "lang", "pl.json"), "utf8"));
const suma = wiersze => wiersze.reduce((s, w) => s + w.wartosc, 0);

/** Dane bestii z pliku treści po wyliczeniach, jak na karcie; `modAtaku` to poprawka MG. */
function bestia(sciezka, { modAtaku = 0 } = {}) {
  const zPliku = tresc(sciezka).system;
  const s = {
    atrybuty: Object.fromEntries(Object.keys(ATRYBUTY).map(k => [k, { wartosc: zPliku.atrybuty?.[k]?.wartosc ?? 0, mod: 0 }])),
    zdrowie: { fizyczne: 0, obuchowe: 0, sposob: "bestia", atrybuty: [], bonusy: [], mutacje1: 0, mutacje2: 0 },
    zatrucie: { atrybuty: [], bonusy: [] },
    pancerz: { mod: 0 }, odpornosc: { mod: 0 }, obrona: { mod: 0 },
    zaslona: { podstawa: 1, mod: 0, atrybuty: [], bonusy: [] },
    parowanie: { podstawa: 1, mod: 0, atrybuty: [], bonusy: [] },
    unik: { atrybut: "zrecznosc", mod: 0, atrybuty: [], bonusy: [] },
    ruch: { sposob: "krzepa", atrybut: "", bonusy: [] },
    ciezar: { wlasny: 0, mod: 0 }, splendor: { bazowy: 0 }, heroizm: { wartosc: 0 },
    pd: { start: 0, bonus: 0, przychody: [], rozchody: [] },
    akcje: { wartosc: 0 }, reakcje: { wartosc: 0 },
    umiejetnosci: Object.fromEntries(Object.keys(UMIEJETNOSCI).map(k => [k, { poziom: 0, bonus: 0, bonusy: [] }])),
    bestia: { akcje: 2, reakcje: 1, modAtaku, modObrazen: 0 }
  };
  return policzPochodneBestii(s);
}

for (const [nazwa, plik, atak] of [["Wilk", "bestiariusz/wilk.md", 6], ["Gryf", "bestiariusz/hybrydy/gryf.md", 12]]) {
  test(`okrzyk bestii: ${nazwa} rzuca tyloma kośćmi, ile ma Ataku`, () => {
    const s = bestia(plik);
    assert.equal(s.bestia.atak, atak);
    assert.equal(suma(wierszeOkrzykuBestii(s)), atak);
  });
}

test("okrzyk bestii: poprawka MG do Ataku zmienia też okrzyk i ma swój wiersz", () => {
  for (const [modAtaku, ile] of [[2, 8], [-1, 5]]) {
    const s = bestia("bestiariusz/wilk.md", { modAtaku });
    const w = wierszeOkrzykuBestii(s);
    assert.equal(s.bestia.atak, ile);
    assert.equal(suma(w), ile);
    assert.deepEqual(w.at(-1), { etykieta: "EL.Bestia.modAtaku", wartosc: modAtaku });
  }
  assert.equal(wierszeOkrzykuBestii(bestia("bestiariusz/wilk.md")).length, 2);
});

test("Rozpraszający Krzyk Gryfa: skrypt, Rozproszenie i koszt jednej Akcji", () => {
  const krzyk = tresc("bestiariusz/hybrydy/gryf.md").items.find(i => i.name === "Rozpraszający Krzyk");
  assert.equal(krzyk.system.skrypt, "okrzykBestii");
  assert.ok(SKRYPTY_ATUTOW.okrzykBestii);
  assert.ok(lang.EL.Atut.skrypty.okrzykBestii);
  assert.deepEqual(krzyk.system.czasowy.stany.map(s => s.stan), ["rozproszenie"]);
  const lista = zdolnosciPostaci({ items: [{ id: "k", name: krzyk.name, type: krzyk.type, system: krzyk.system }] });
  assert.deepEqual(lista.map(z => [z.nazwa, z.koszt.rodzaj]), [["Rozpraszający Krzyk", "akcja"]]);
  // To test Okrzyku, więc przycisk nie otwiera okna ataku.
  assert.equal(akcjaZAtakiem(krzyk.system), false);
});

test("Rozpraszający Krzyk: przeciw Hartowi, Zaliczenie za 3 sukcesy, bez ostrzeżenia o liczbie celów", () => {
  assert.deepEqual(OKRZYK_BESTII, { przeciw: "hart", wymagane: 3, auto: 0, wszyscy: true });
  assert.deepEqual(uwagiOkrzyku({ wskazane: 5, zasieg: 3, cele: Infinity }), []);
  assert.equal(uwagiOkrzyku({ wskazane: 5, daleko: ["Ork"], zasieg: 3, cele: Infinity })[0].klucz, "EL.Okrzyk.pozaZasiegiem");
});

test("Skowyt Wilka Alfy zostaje bez rzutu", () => {
  const skowyt = tresc("bestiariusz/psowate/wilk-alfa.md").items.find(i => i.name.startsWith("Skowyt"));
  assert.ok(skowyt);
  assert.notEqual(skowyt.system.skrypt, "okrzykBestii");
});
