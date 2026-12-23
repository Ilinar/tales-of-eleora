// Ataki specjalne (partia 3.3): linia od atakującego, Na Przestrzał i zdolności typów Strzelca, cele Młyńca i Szpicy.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { naLinii, celeNaLinii } from "../module/rules/polozenie.mjs";
import { policzObrazenia } from "../module/rules/obrazenia.mjs";
import { efektyLinii, obrazeniaNaLinii, roleNaLinii, obrazeniaAtakuNaWylot, reakcjaNaLinii, strzalPrzezLinie, zuzywaRozproszenie } from "../module/rules/linia.mjs";
import { limitCelowAtaku } from "../module/rules/atuty.mjs";
import { zapiszTrafienie, trafieniaOd, kluczTury, kluczRundy } from "../module/rules/pamiec.mjs";
import { efektyTrafien } from "../module/rules/skrypty.mjs";
import { wynikCelu } from "../module/czat/karty.mjs";
import { SKRYPTY_ATUTOW } from "../module/config.mjs";

const TRESC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const t = (x, y) => ({ x, y, w: 1, h: 1 });
const kwadrat = { typ: "kwadrat", metryNaPole: 1 };

test("linia od atakującego przez cel: prosto, po skosie, z boku i za plecami", () => {
  assert.equal(naLinii(t(0, 0), t(3, 0), t(1, 0)).naLinii, true);
  assert.equal(naLinii(t(0, 0), t(3, 0), t(5, 0)).naLinii, true, "za celem też na linii");
  assert.equal(naLinii(t(0, 0), t(3, 0), t(1, 1)).naLinii, false);
  assert.equal(naLinii(t(0, 0), t(3, 0), t(-1, 0)).naLinii, false, "za plecami atakującego");
  assert.equal(naLinii(t(0, 0), t(3, 3), t(2, 2)).naLinii, true);
  assert.equal(naLinii(t(0, 0), t(0, 0), t(1, 0)).naLinii, false, "bez kierunku");
});

test("cele strzału przez linię: przed głównym, za nim do 2 m, poza linią; bez mapy wszyscy przed głównym", () => {
  const ja = t(0, 0);
  assert.deepEqual(celeNaLinii(ja, [t(5, 0), t(2, 0), t(3, 2)], { siatka: kwadrat }), ["glowny", "przestrzal", "poza"]);
  assert.deepEqual(celeNaLinii(ja, [t(5, 0), t(7, 0), t(6, 0)], { siatka: kwadrat, zaGlownymMetry: 2 }), ["glowny", "poza", "wylot"],
    "tylko najbliższa postać za głównym");
  assert.deepEqual(celeNaLinii(ja, [t(5, 0), t(8, 0)], { siatka: kwadrat, zaGlownymMetry: 2 }), ["glowny", "poza"], "dalej niż 2 m");
  assert.deepEqual(celeNaLinii(ja, [t(5, 0), t(6, 0)], { siatka: kwadrat }), ["glowny", "poza"], "bez Na Wylot nie ma miejsca za celem");
  assert.deepEqual(celeNaLinii(null, [null, null]), ["glowny", "przestrzal"]);
});

test("efekty linii ze skryptów i role celów", () => {
  assert.equal(efektyLinii([]), null);
  const pelne = efektyLinii([{ skrypt: "naPrzestrzal", zrodlo: "NP" }, { skrypt: "poNogach", zrodlo: "PN" }, { skrypt: "naWylot", zrodlo: "NW" }]);
  assert.deepEqual(pelne, { przestrzal: "NP", bazowe: 1, poNogach: "PN", naWylot: "NW" });
  const wylot = efektyLinii([{ skrypt: "naWylot", zrodlo: "NW" }]);
  assert.equal(wylot.przestrzal, null);
  assert.deepEqual(roleNaLinii(["glowny", "przestrzal", "wylot", "poza"], pelne), ["", "przestrzal", "wylot", ""]);
  assert.deepEqual(roleNaLinii(["glowny", "przestrzal", "wylot"], wylot), ["", "", "wylot"], "bez Na Przestrzał postacie przed celem atakuje się zwykle");
});

test("obrażenia na linii: 1, Strzały z bliska 2, Po nogach na Oznaczonym, Na Wylot połowa w dół", () => {
  const l = { przestrzal: "NP", bazowe: 1 };
  assert.equal(obrazeniaNaLinii("przestrzal", l), 1);
  assert.equal(obrazeniaNaLinii("przestrzal", { ...l, bazowe: 2 }), 2);
  assert.equal(obrazeniaNaLinii("przestrzal", { ...l, poNogach: "PN" }, { oznaczony: true, obrazeniaBroni: 5 }), 5);
  assert.equal(obrazeniaNaLinii("przestrzal", { ...l, poNogach: "PN" }, { oznaczony: false, obrazeniaBroni: 5 }), 1);
  assert.equal(obrazeniaNaLinii("przestrzal", l, { oznaczony: true, obrazeniaBroni: 5 }), 1, "bez Po nogach");
  assert.equal(obrazeniaNaLinii("wylot", l, { surowePierwszego: 7 }), 3);
});

test("karta ataku: postacie na linii bez testu Obrony, Pancerz z penetracją, Na Wylot czeka na główny cel", () => {
  const glowny = { nazwa: "G", obrona: null };
  const przed = { nazwa: "P", linia: "przestrzal", obrona: { sukcesy: 9, pancerz: 2 } };
  const za = { nazwa: "Z", linia: "wylot", obrona: { sukcesy: 0, pancerz: 1 } };
  const karta = { atak: { bron: { obrazenia: 6, typ: "fizyczne", penetracja: 1, rodzaje: ["dystansowa"] },
    efekty: { linia: { przestrzal: "NP", bazowe: 2 } }, cele: [glowny, przed, za] } };
  const w = wynikCelu(karta, przed, { sukcesy: 1 });
  assert.equal(w.trafienie, true, "obrona nie ma znaczenia");
  assert.deepEqual([w.obrazenia[0].zrodlo, w.obrazenia[0].wynik], ["naPrzestrzal", 1], "2 obrażenia, Pancerz 2 − penetracja 1");
  assert.equal(wynikCelu(karta, za, { sukcesy: 4 }), null, "główny cel jeszcze się nie bronił");
  glowny.obrona = { sukcesy: 1, pancerz: 0 };
  const wz = wynikCelu(karta, za, { sukcesy: 4 });
  // Główny: 6 + 3 Przebicia = 9 przed Pancerzem; połowa w dół 4, Pancerz 1 − penetracja 1 = 0.
  assert.deepEqual([wz.obrazenia[0].zrodlo, wz.obrazenia[0].wynik], ["naWylot", 4]);
  glowny.obrona = { sukcesy: 9, pancerz: 0 };
  assert.equal(wynikCelu(karta, za, { sukcesy: 4 }).trafienie, false, "chybiony główny cel: Na Wylot nic nie zadaje");
});

test("Krwawe Dziury: drugie trafienie Na Przestrzał w turze daje Krwawienie", () => {
  const walka = { id: "w", round: 1, turn: 0, started: true };
  const tura = kluczTury(walka), runda = kluczRundy(walka);
  const w = zapiszTrafienie({ walka: "w" }, { od: "A", tura, runda, przestrzal: true });
  const trafienia = trafieniaOd(w.pamiec, "A", { tura, runda });
  assert.equal(trafienia.przestrzalTura, 1);
  const e = { linia: { przestrzal: "NP", bazowe: 1 }, ...efektyTrafien([{ skrypt: "krwaweDziury", zrodlo: "KD" }]) };
  const karta = { atak: { bron: { obrazenia: 3, typ: "fizyczne" }, efekty: e, cele: [] } };
  const cel = { linia: "przestrzal", obrona: { sukcesy: 0, pancerz: 0, trafienia } };
  assert.deepEqual(wynikCelu(karta, cel, { sukcesy: 2 }).stany, [{ id: "krwawienie", poziom: 1 }]);
  const pierwszy = { linia: "przestrzal", obrona: { sukcesy: 0, pancerz: 0, trafienia: { tura: 0, runda: 0, przestrzalTura: 0 } } };
  assert.deepEqual(wynikCelu(karta, pierwszy, { sukcesy: 2 }).stany, []);
});

test("ataki z ramki na wiele celów: limit celów ze skryptu", () => {
  for (const s of ["mlyniec", "szpica", "przeszywajacePchniecie", "naciecie"]) assert.equal(limitCelowAtaku({ skrypt: s }), Infinity, s);
});

test("treść: skrypty ataków specjalnych i Rozbicia stoją na swoich poziomach i są znane", () => {
  const skryptPoziomu = (plik, nr) => {
    const p = dokument(plik, rozbierz(fs.readFileSync(path.join(TRESC, plik), "utf8"))).system.poziomy[nr - 1];
    return p.skrypty?.[0]?.skrypt ?? p.skrypt;
  };
  const oczekiwane = [["wojownik/berserker.md", 5, "mlyniec"], ["wojownik/gwardzista.md", 5, "szpica"],
    ["kawalerzysta/elear.md", 8, "przeszywajacePchniecie"], ["alchemik/truciciel.md", 5, "naciecie"],
    ["strzelec/_archetyp.md", 8, "naPrzestrzal"], ["strzelec/lowca.md", 8, "poNogach"], ["strzelec/stalomiot.md", 8, "krwaweDziury"],
    ["strzelec/zwiadowca.md", 8, "strzalyZBliska"], ["strzelec/snajper.md", 8, "naWylot"], ["wojownik/zbrojny.md", 4, "celObok"]];
  for (const [plik, nr, skrypt] of oczekiwane) {
    assert.equal(skryptPoziomu(`archetypy/${plik}`, nr), skrypt, plik);
    assert.ok(SKRYPTY_ATUTOW[skrypt], skrypt);
  }
});

test("linia strzału: tylko strzał bronią w kilka celów, nie rzut preparatem", () => {
  assert.equal(strzalPrzezLinie({ wrecz: false, cele: 2 }), true);
  assert.equal(strzalPrzezLinie({ wrecz: false, rzut: true, cele: 3 }), false, "Rzuć i Zmyłka w kilku przeciwników");
  assert.equal(strzalPrzezLinie({ wrecz: true, cele: 2 }), false);
  assert.equal(strzalPrzezLinie({ wrecz: false, cele: 1 }), false);
});

test("Na Wylot: połowa obrażeń ataku przed Pancerzem, bez nadwyżki i kar z atutów głównego celu", () => {
  const glowne = policzObrazenia({ typ: "fizyczne", bazowe: 4, przebicie: 2, pancerz: 1, penetracja: 3, nadwyzka: 2, ochrona: { fizyczne: -1 } });
  assert.equal(glowne.zNadwyzki, 4);
  assert.equal(obrazeniaAtakuNaWylot(glowne), 6);
  assert.equal(obrazeniaNaLinii("wylot", {}, { surowePierwszego: obrazeniaAtakuNaWylot(glowne) }), 3);
});

test("cel na linii strzału nie broni się, więc nie traci Reakcji", () => {
  assert.equal(reakcjaNaLinii("przestrzal", "unik"), "brak");
  assert.equal(reakcjaNaLinii("wylot", "parowanie"), "brak");
  assert.equal(reakcjaNaLinii(undefined, "unik"), "unik");
});

test("postać na linii strzału nie traci znacznika Rozproszenia, cel ataku traci", () => {
  assert.equal(zuzywaRozproszenie("przestrzal"), false);
  assert.equal(zuzywaRozproszenie("wylot"), false);
  assert.equal(zuzywaRozproszenie(undefined), true);
  assert.equal(zuzywaRozproszenie(null), true);
});
