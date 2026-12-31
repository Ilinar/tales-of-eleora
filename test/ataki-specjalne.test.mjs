// Ataki specjalne: linia od atakującego, Na Przestrzał i zdolności typów Strzelca, cele Młyńca i Szpicy.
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

test("broń z linią strzału (Błyskawica): postacie przed celem dostają jej podstawowe obrażenia", () => {
  const sama = efektyLinii([], { zrodlo: "Błyskawica", obrazenia: 4 });
  assert.deepEqual(sama, { przestrzal: "Błyskawica", bazowe: 4, zBroni: true });
  assert.deepEqual(roleNaLinii(["glowny", "przestrzal"], sama), ["", "przestrzal"]);
  assert.equal(obrazeniaNaLinii("przestrzal", sama), 4);
  const zPrzestrzalem = efektyLinii([{ skrypt: "naPrzestrzal", zrodlo: "NP" }], { zrodlo: "Błyskawica", obrazenia: 4 });
  assert.deepEqual(zPrzestrzalem, { przestrzal: "NP, Błyskawica", bazowe: 4 }, "większe z obu obrażeń");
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

// Odpowiedzi graczy, gracze 3 (docs/ODPOWIEDZI-GRACZY.md): atak jednym testem na kilka celów liczy kości z Celowania
// tylko wobec pierwszego celu; Nacięcie to osobny test na każdy cel.
test("atak jednym testem na kilka celów: kości z Celowania tylko wobec pierwszego celu", async () => {
  const { kosciCelowaniaPuli, wynikiWobecCelu } = await import("../module/rules/celowanie.mjs");
  const { ocenKarte, nrCeluKarty } = await import("../module/czat/karty.mjs");
  const wiersze = [
    { etykieta: "Siła", wartosc: 3, aktywne: true },
    { etykieta: "EL.Walka.celowanie", wartosc: 2, aktywne: true, zCelowania: true },
    { etykieta: "EL.Stan.odsloniecie.nazwa", wartosc: 1, aktywne: true, zCelowania: true },
    { etykieta: "Wyraźny Znak", wartosc: 1, aktywne: false, zCelowania: true },
    { etykieta: "EL.Walka.precyzja", wartosc: 1, aktywne: true, zCelowania: true, premiaPenetracji: 1 }
  ];
  assert.equal(kosciCelowaniaPuli(wiersze, 7), 4, "odznaczona pozycja się nie liczy");
  assert.equal(kosciCelowaniaPuli(wiersze, 2), 2, "najwyżej tyle, ile rzucono");
  assert.equal(kosciCelowaniaPuli([{ wartosc: 3, aktywne: true }]), 0);
  // Kości z Celowania to ostatnie kości puli.
  assert.deepEqual(wynikiWobecCelu([6, 1, 5, 4, 4], 2, 0), [6, 1, 5, 4, 4]);
  assert.deepEqual(wynikiWobecCelu([6, 1, 5, 4, 4], 2, 1), [6, 1, 5]);
  assert.deepEqual(wynikiWobecCelu([6, 1], 5, 2), []);
  assert.deepEqual(wynikiWobecCelu([6, 1], 0, 1), [6, 1]);

  // Zamach na dwa cele: 3 sukcesy w całej puli, 1 wobec drugiego celu (bez dwóch ostatnich kości).
  const pierwszy = { token: "T1", aktor: "A1", nazwa: "Pierwszy", obrona: { sukcesy: 1, pancerz: 0, odpornosc: 0 } };
  const drugi = { token: "T2", aktor: "A2", nazwa: "Drugi", obrona: { sukcesy: 2, pancerz: 0, odpornosc: 0 } };
  const karta = { wyniki: [5, 2, 4, 6], trudnosc: 0, dodatkowe: 0, krytycznySukces: false,
    atak: { bron: { obrazenia: 3, typ: "fizyczne", rodzaje: [] }, efekty: { zamach: true }, cele: [pierwszy, drugi], kosciCelowania: 2 } };
  assert.equal(ocenKarte(karta).sukcesy, 3);
  assert.equal(ocenKarte(karta, 1).sukcesy, 1);
  const w1 = wynikCelu(karta, pierwszy), w2 = wynikCelu(karta, drugi);
  assert.deepEqual([w1.trafienie, w1.przebicie], [true, 2]);
  assert.equal(w2.trafienie, false, "1 sukces wobec 2 sukcesów Obrony: chybienie (cała pula trafiłaby)");
  // Kopia celu z obroną podaną wprost (poObronie) też jest drugim celem.
  assert.equal(nrCeluKarty(karta, { ...drugi }), 1);
  assert.equal(wynikCelu(karta, { ...drugi }).trafienie, false);
  // Heroizm (sukcesy spoza kości) liczy się wobec każdego celu.
  assert.equal(wynikCelu({ ...karta, dodatkowe: 1 }, drugi).trafienie, true);
  // Karta bez kości z Celowania liczy wszystkich tak samo.
  assert.equal(wynikCelu({ ...karta, atak: { ...karta.atak, kosciCelowania: 0 } }, drugi).przebicie, 1);
});

test("kości atutów zależne od Celowania i Oznaczenia są oznaczone jako kości Celowania", async () => {
  const { wierszePuliZAtutow, wierszeCelowaniaZAtutow } = await import("../module/rules/atuty.mjs");
  const e = [
    { rodzaj: "pula", cel: "atak", wartosc: 2, atak: "celowanie", prog: 3, zrodlo: "Orle Oko" },
    { rodzaj: "pula", cel: "atak", wartosc: 1, zawsze: false, gdy: "celCelowanie", zrodlo: "Perfekcyjna Celność" },
    { rodzaj: "pula", cel: "atak", wartosc: 1, zrodlo: "Zwykły" }
  ];
  const w = wierszePuliZAtutow(e, ["atak"], {}, { celowanie: 3 });
  assert.deepEqual(w.map(x => [x.etykieta, !!x.zCelowania]), [["Orle Oko", true], ["Perfekcyjna Celność", true], ["Zwykły", false]]);
  const z = wierszeCelowaniaZAtutow([{ rodzaj: "celowanie", cel: "oznaczenie", wartosc: 2, zrodlo: "Wyraźny Znak" }], { oznaczony: true });
  assert.deepEqual(z.map(x => [x.wartosc, x.zCelowania]), [[2, true]]);
});

test("Nacięcie: osobny test na każdy cel z Celowaniem tego celu", async () => {
  const { osobnyTestNaCel } = await import("../module/rules/atuty.mjs");
  const { wierszeDlaCelu } = await import("../module/rules/celowanie.mjs");
  assert.equal(osobnyTestNaCel("naciecie"), true);
  for (const s of ["mlyniec", "szpica", "zamaszystyAtak", ""]) assert.equal(osobnyTestNaCel(s), false, s);
  // Okno pierwszego celu: Celowanie 2, Odsłonięcie 1, flanka zaznaczona, Inspiracja.
  const wybrane = [
    { etykieta: "Siła", wartosc: 3, aktywne: true },
    { etykieta: "EL.Walka.celowanie", wartosc: 2, aktywne: true, zCelowania: true },
    { etykieta: "EL.Stan.odsloniecie.nazwa", wartosc: 1, aktywne: false, zCelowania: true },
    { etykieta: "EL.Walka.flanka", wartosc: 1, aktywne: true },
    { etykieta: "Inspiracja", wartosc: 2, aktywne: true, zuzywa: true, stan: "inspiracja" }
  ];
  // Drugi cel: Celowanie 1 i Odsłonięcie 1 (w oknie odznaczone, więc też tu odznaczone).
  const celu = [
    { etykieta: "Siła", wartosc: 3 },
    { etykieta: "EL.Walka.celowanie", wartosc: 1, zCelowania: true },
    { etykieta: "EL.Stan.odsloniecie.nazwa", wartosc: 1, zCelowania: true }
  ];
  const w = wierszeDlaCelu(wybrane, celu);
  assert.deepEqual(w.map(x => [x.etykieta, x.wartosc, x.aktywne]), [
    ["Siła", 3, true], ["EL.Walka.flanka", 1, true], ["Inspiracja", 2, false],
    ["EL.Walka.celowanie", 1, true], ["EL.Stan.odsloniecie.nazwa", 1, false]]);
  // Cel bez Celowania nie dostaje kości Celowania pierwszego celu.
  assert.equal(wierszeDlaCelu(wybrane, [{ etykieta: "Siła", wartosc: 3 }]).some(x => x.zCelowania), false);
  // Inspiracja: po pierwszym rzucie został 1 znacznik, więc w drugim jest 1 kość.
  const i = wierszeDlaCelu(wybrane, [{ etykieta: "Inspiracja", wartosc: 1, zuzywa: true, stan: "inspiracja" }]).find(x => x.etykieta === "Inspiracja");
  assert.deepEqual([i.aktywne, i.wartosc], [true, 1]);
});

test("Nacięcie: Łza Szczęścia i premia za pierwsze trafienie tylko przy pierwszym celu", async () => {
  const { wierszeDlaCelu } = await import("../module/rules/celowanie.mjs");
  const wybrane = [
    { etykieta: "Siła", wartosc: 3, aktywne: true },
    { etykieta: "EL.Atut.skrypty.lzaSzczescia", wartosc: 0, aktywne: true, lzaSzczescia: 4 },
    { etykieta: "EL.Pamiec.pierwszeTrafienie", wartosc: 0, aktywne: true, pierwszeTrafienie: true, premiaPierwszego: 2 }
  ];
  const w = wierszeDlaCelu(wybrane, []);
  assert.deepEqual(w.map(x => [x.etykieta, x.aktywne]), [
    ["Siła", true], ["EL.Atut.skrypty.lzaSzczescia", false], ["EL.Pamiec.pierwszeTrafienie", false]]);
  // Okno pierwszego celu się nie zmienia.
  assert.equal(wybrane[1].aktywne, true);
});
