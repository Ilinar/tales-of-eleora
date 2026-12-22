import { test } from "node:test";
import assert from "node:assert/strict";
import { ulgiKosztu, kosztZWierszy, zdarzeniaDzialania, maUlgi } from "../module/rules/ulgi.mjs";
import { zapiszZdarzenia, ileZdarzen, kluczRundy, kluczTury } from "../module/rules/pamiec.mjs";

const ulga = (cel, e = {}) => ({ rodzaj: "ulga", cel, koszt: "darmowa", okres: "", coIle: 1, nazwa: "", opis: "", zawsze: true, zrodlo: "Z", ...e });
const licznik = stan => (klucz, okres) => stan[`${okres}|${klucz}`] ?? 0;

test("ulga: pierwszy Okrzyk w turze bez Akcji (Przemowa), drugi już nie; Okrzyk za Reakcję bez zmian", () => {
  const przemowa = [ulga("okrzyk", { koszt: "bezAkcji", okres: "tura", zrodlo: "Przemowa" })];
  const co = [{ cel: "okrzyk" }];
  const [u] = ulgiKosztu(przemowa, co, "akcja");
  assert.deepEqual([u.zrodlo, u.koszt, u.auto, u.wykorzystana], ["Przemowa", "darmowa", true, false]);
  const drugi = ulgiKosztu(przemowa, co, "akcja", licznik({ "tura|okrzyk": 1 }))[0];
  assert.deepEqual([drugi.auto, drugi.wykorzystana], [false, true]);
  // „Nie zużywa akcji”: Okrzyk w ramach reakcji kosztuje dalej Reakcję.
  assert.deepEqual(ulgiKosztu(przemowa, co, "reakcja"), []);
  assert.deepEqual(ulgiKosztu(przemowa, co, "darmowa"), []);
});

test("ulga: co trzeci Okrzyk w turze darmowy (Swobodna Melodia)", () => {
  const melodia = [ulga("okrzyk", { okres: "tura", coIle: 3 })];
  const auto = ile => ulgiKosztu(melodia, [{ cel: "okrzyk" }], "akcja", licznik({ "tura|okrzyk": ile }))[0].auto;
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(auto), [false, false, true, false, false, true]);
});

test("ulga: zdolność z nazwą (Wir Pięści, Wieczny Zamęt) i licznik tylko tej zdolności", () => {
  const wir = [ulga("zdolnosc", { nazwa: "Grad Ciosów", koszt: "bezReakcji", okres: "tura" })];
  assert.equal(ulgiKosztu(wir, [{ cel: "zdolnosc", nazwa: "grad  ciosów" }], "reakcja")[0].auto, true);
  assert.deepEqual(ulgiKosztu(wir, [{ cel: "zdolnosc", nazwa: "Zamęt" }], "reakcja"), []);
  assert.equal(ulgiKosztu(wir, [{ cel: "zdolnosc", nazwa: "Grad Ciosów" }], "reakcja", licznik({ "tura|zdolnosc:grad ciosów": 1 }))[0].auto, false);
  // Zdolność bez nazwy w efekcie nie pasuje do niczego.
  assert.deepEqual(ulgiKosztu([ulga("zdolnosc")], [{ cel: "zdolnosc", nazwa: "X" }], "reakcja"), []);
  // Okrzyk z reakcji Zamęt: działa i ulga Okrzyku, i ulga zdolności Zamęt.
  const zamet = [ulga("zdolnosc", { nazwa: "Zamęt", okres: "tura", zrodlo: "Wieczny Zamęt" }), ulga("okrzyk", { koszt: "bezAkcji", okres: "tura" })];
  assert.deepEqual(ulgiKosztu(zamet, [{ cel: "okrzyk" }, { cel: "zdolnosc", nazwa: "Zamęt" }], "reakcja").map(u => [u.zrodlo, u.auto]), [["Wieczny Zamęt", true]]);
});

test("ulga „zdolnosc” tylko dla zdolności archetypów i typów: atut o tej samej nazwie (Prowokacja) jej nie dostaje", () => {
  const przygotowana = [ulga("zdolnosc", { nazwa: "Prowokacja", zawsze: false, zrodlo: "Przygotowana Prowokacja" })];
  const zArchetypu = [{ cel: "okrzyk" }, { cel: "zdolnosc", nazwa: "Prowokacja", grupa: "archetyp" }];
  const zAtutu = [{ cel: "okrzyk" }, { cel: "zdolnosc", nazwa: "Prowokacja", grupa: "atut" }];
  assert.equal(ulgiKosztu(przygotowana, zArchetypu, "reakcja").length, 1);
  assert.deepEqual(ulgiKosztu(przygotowana, zAtutu, "reakcja"), []);
  // Bez grupy (wywołanie spoza listy akcji) jak dotąd.
  assert.equal(ulgiKosztu(przygotowana, [{ cel: "zdolnosc", nazwa: "Prowokacja" }], "reakcja").length, 1);
  // Licznik zdolności z nazwą też tylko dla archetypów.
  assert.deepEqual(zdarzeniaDzialania(zAtutu), ["okrzyk", "zdolnosc"]);
  assert.deepEqual(zdarzeniaDzialania(zArchetypu), ["okrzyk", "zdolnosc", "zdolnosc:prowokacja"]);
});

test("ulga: warunkowa (zawsze: false) i zamiana na Reakcję nie zaznaczają się same; najpierw darmowe", () => {
  const efekty = [ulga("okrzyk", { koszt: "reakcja", zrodlo: "R" }), ulga("okrzyk", { zawsze: false, zrodlo: "Drwina" }), ulga("okrzyk", { zrodlo: "Zawsze" })];
  const u = ulgiKosztu(efekty, [{ cel: "okrzyk" }], "akcja");
  assert.deepEqual(u.map(x => [x.zrodlo, x.koszt, x.warunkowa, x.auto]),
    [["Drwina", "darmowa", true, false], ["Zawsze", "darmowa", false, true], ["R", "reakcja", true, false]]);
  // Nieznany koszt i inny rodzaj efektu: pominięte.
  assert.deepEqual(ulgiKosztu([ulga("okrzyk", { koszt: "zle" }), { rodzaj: "pula", cel: "okrzyk" }], [{ cel: "okrzyk" }], "akcja"), []);
});

test("ulga: Unik raz na rundę (Odruch) i Reakcja Obronna (Gotowość) przez cel „obrona”", () => {
  const efekty = [ulga("unik", { okres: "runda", zrodlo: "Odruch" }), ulga("obrona", { zawsze: false, zrodlo: "Gotowość" })];
  const unik = [{ cel: "unik" }, { cel: "obrona" }];
  assert.deepEqual(ulgiKosztu(efekty, unik, "reakcja").map(u => [u.zrodlo, u.auto]), [["Odruch", true], ["Gotowość", false]]);
  assert.equal(ulgiKosztu(efekty, unik, "reakcja", licznik({ "runda|unik": 1 }))[0].auto, false);
  assert.deepEqual(ulgiKosztu(efekty, [{ cel: "parowanie" }, { cel: "obrona" }], "reakcja").map(u => u.zrodlo), ["Gotowość"]);
});

test("ulga: Komendy – każda (Bez Słów), z nazwą (Wyostrzone Zmysły) i Szybka osobno dla towarzysza (Trening Obronny)", () => {
  const efekty = [ulga("komenda", { okres: "tura", zrodlo: "Bez Słów" }), ulga("komenda", { nazwa: "Przeczucie", koszt: "bezReakcji", zawsze: false, zrodlo: "Wyostrzone Zmysły" }),
    ulga("szybkaKomenda", { okres: "tura", zrodlo: "Trening Obronny" })];
  const przeczucie = [{ cel: "komenda", nazwa: "Przeczucie" }, { cel: "szybkaKomenda", klucz: "szybkaKomenda:wilk" }];
  const ile = licznik({ "tura|komenda": 1, "tura|szybkaKomenda:sokol": 1 });
  assert.deepEqual(ulgiKosztu(efekty, przeczucie, "reakcja", ile).map(u => [u.zrodlo, u.auto, u.wykorzystana]),
    [["Bez Słów", false, true], ["Wyostrzone Zmysły", false, false], ["Trening Obronny", true, false]]);
  assert.deepEqual(zdarzeniaDzialania(przeczucie), ["komenda", "komenda:przeczucie", "szybkaKomenda:wilk"]);
  assert.ok(maUlgi(efekty));
  assert.ok(!maUlgi([{ rodzaj: "pula" }]));
});

test("koszt z okna rzutu: zaznaczona pozycja ulgi albo zwykły koszt", () => {
  assert.deepEqual(kosztZWierszy([{ aktywne: false, ulga: "darmowa" }], "akcja"), { koszt: "akcja", zrodlo: "" });
  assert.deepEqual(kosztZWierszy([{ aktywne: true, wartosc: 2 }, { aktywne: true, ulga: "reakcja", zrodloUlgi: "Wybrany Okrzyk" }], "akcja"),
    { koszt: "reakcja", zrodlo: "Wybrany Okrzyk" });
});

test("pamięć zdarzeń: licznik w turze i rundzie, nowa tura zaczyna od zera, poza walką nic", () => {
  const walka = { id: "w", round: 2, turn: 1, started: true };
  const klucze = { tura: kluczTury(walka), runda: kluczRundy(walka) };
  assert.equal(kluczRundy({ ...walka, started: false }), null);
  // To samo zdarzenie kilka razy w jednym zapisie liczy się kilka razy (sojusznicy dotknięci jednym Okrzykiem).
  let p = zapiszZdarzenia({ walka: "w" }, ["okrzyk", "okrzyk", "unik"], klucze);
  p = zapiszZdarzenia(p, ["okrzyk"], klucze);
  assert.equal(ileZdarzen(p, "okrzyk", "tura", klucze), 3);
  assert.equal(ileZdarzen(p, "unik", "runda", klucze), 1);
  const nastepna = { tura: kluczTury({ ...walka, turn: 2 }), runda: klucze.runda };
  p = zapiszZdarzenia(p, ["unik"], nastepna);
  assert.equal(ileZdarzen(p, "okrzyk", "tura", nastepna), 0);
  assert.equal(ileZdarzen(p, "unik", "runda", nastepna), 2);
  assert.equal(ileZdarzen(p, "unik", "tura", klucze), 0);
  assert.equal(zapiszZdarzenia(null, ["okrzyk"], klucze), null);
  assert.equal(ileZdarzen(null, "okrzyk", "tura", klucze), 0);
});
