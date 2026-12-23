// Pamięć zdarzeń w turze i rundzie (etap 2.6): zapis zdarzeń, warunki „po Przygotowaniu”, liczby dla „zaKazde”,
// „traktowany tak, jakbyś wykonał Przygotowanie” i skutki kolejnych trafień (Krwawe Rany, W Punkt, Rozerwanie).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { importuj } from "../tools/import-tresci.mjs";
import { daneEksportu } from "../module/rules/eksport.mjs";
import os from "node:os";
import {
  zapiszZdarzenia, ileZdarzen, warunekPamieci, liczbaZPamieci, stanPamieci, dodajLiczby, potrzebujePamieci, zaleznyOdPamieci,
  przygotowaniaZeSkryptow, zdarzenieUzycia, zdarzenieOkrzyku, zapiszTrafienie, trafieniaOd, trafiliWTurze, kluczTury, kluczRundy
} from "../module/rules/pamiec.mjs";
import { WARUNKI_GDY, LICZNIKI_ZDARZEN } from "../module/config.mjs";
import { wlaczWarunki, wierszePuliZAtutow, wierszeBroniZAtutow, wierszeTrudnosciZAtutow, premieStatystyk } from "../module/rules/atuty.mjs";
import { ulgiKosztu } from "../module/rules/ulgi.mjs";
import { skutkiTrafien, efektyTrafien } from "../module/rules/skrypty.mjs";
import { wynikCelu } from "../module/czat/karty.mjs";

const TRESC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const walka = { id: "w", round: 2, turn: 1, started: true };
const klucze = (w = walka, wlasna = false) => ({ tura: kluczTury(w), runda: kluczRundy(w), ...(wlasna ? { wlasna: kluczTury(w) } : {}) });
const efekt = e => ({ rodzaj: "pula", cel: "atak", wartosc: 1, zawsze: true, zrodlo: "Z", ...e });

test("zapis zdarzeń: tura, runda, cała walka i kolejność; nowa tura zaczyna od zera", () => {
  const k = klucze();
  let p = zapiszZdarzenia({ walka: "w" }, ["atak", "atak"], k);
  p = zapiszZdarzenia(p, ["przygotowanie"], k);
  assert.equal(ileZdarzen(p, "atak", "tura", k), 2);
  assert.equal(ileZdarzen(p, "atak", "walka", k), 2);
  assert.deepEqual(p.zdarzenia.tura.kolejnosc, { atak: 2, przygotowanie: 3 });
  const druga = klucze({ ...walka, turn: 2 });
  p = zapiszZdarzenia(p, ["atak"], druga);
  assert.equal(ileZdarzen(p, "atak", "tura", druga), 1);
  assert.equal(ileZdarzen(p, "atak", "runda", druga), 3);
  assert.equal(ileZdarzen(p, "atak", "walka", druga), 3);
  const nowaRunda = klucze({ ...walka, round: 3 });
  assert.equal(ileZdarzen(p, "atak", "runda", nowaRunda), 0);
  assert.equal(ileZdarzen(p, "atak", "walka", nowaRunda), 3);
  // Poza walką (bez pamięci) nic.
  assert.equal(zapiszZdarzenia(null, ["atak"], k), null);
  assert.equal(ileZdarzen(null, "atak", "walka", k), 0);
});

test("ostatnia własna tura: trwa w cudzych turach i znika, gdy zaczyna się następna tura postaci", () => {
  const moja = klucze(walka, true);
  let p = zapiszZdarzenia({ walka: "w" }, ["atak", "atak", "zaslona"], moja);
  const cudza = klucze({ ...walka, turn: 2 });
  // W cudzej turze Unik nie zmienia zapisu własnej tury.
  p = zapiszZdarzenia(p, ["unik"], cudza);
  assert.equal(ileZdarzen(p, "atak", "wlasnaTura", cudza), 2);
  assert.equal(ileZdarzen(p, "atak", "tura", cudza), 0);
  assert.equal(warunekPamieci(p, cudza, WARUNKI_GDY.zaslonaPoAtaku.pamiec), true);
  const nastepnaMoja = klucze({ ...walka, round: 3 }, true);
  assert.equal(ileZdarzen(p, "atak", "wlasnaTura", nastepnaMoja), 0);
  assert.equal(liczbaZPamieci(p, cudza, "atakWlasnaTura"), 2);
});

test("warunki pamięci: po Przygotowaniu, pierwszy Atak po nim, Zasłona po Ataku, czwarty Okrzyk", () => {
  const k = klucze();
  const w = nazwa => WARUNKI_GDY[nazwa].pamiec;
  let p = zapiszZdarzenia({ walka: "w" }, ["atak"], k);
  assert.equal(warunekPamieci(p, k, w("poPrzygotowaniu")), false);
  assert.equal(warunekPamieci(p, k, w("pierwszyOkrzykPoAtaku")), true);
  p = zapiszZdarzenia(p, ["przygotowanie"], k);
  assert.equal(warunekPamieci(p, k, w("poPrzygotowaniu")), true);
  assert.equal(warunekPamieci(p, k, w("pierwszyAtakPoPrzygotowaniu")), true);
  p = zapiszZdarzenia(p, ["atak"], k);
  assert.equal(warunekPamieci(p, k, w("pierwszyAtakPoPrzygotowaniu")), false, "drugi Atak po Przygotowaniu");
  assert.equal(warunekPamieci(p, k, w("przygotowanieWRundzie")), true);
  // Zasłona po Ataku, ale nie Zasłona przed Atakiem.
  const k2 = klucze({ ...walka, turn: 3 }, true);
  let z = zapiszZdarzenia({ walka: "w" }, ["zaslona", "atak"], k2);
  assert.equal(warunekPamieci(z, k2, w("zaslonaPoAtaku")), false);
  z = zapiszZdarzenia(z, ["zaslona"], k2);
  assert.equal(warunekPamieci(z, k2, w("zaslonaPoAtaku")), true);
  // Czwarta Nuta: trzy Okrzyki były, ten jest czwarty.
  let o = zapiszZdarzenia({ walka: "w" }, ["okrzyk", "okrzyk"], k);
  assert.equal(warunekPamieci(o, k, w("czwartyOkrzyk")), false);
  o = zapiszZdarzenia(o, ["okrzyk"], k);
  assert.equal(warunekPamieci(o, k, w("czwartyOkrzyk")), true);
  // Brudne Sztuczki i Analiza to użycia pozycji po nazwie.
  const b = zapiszZdarzenia({ walka: "w" }, [zdarzenieUzycia("Brudne  Sztuczki"), zdarzenieUzycia("Analiza")], k);
  assert.equal(warunekPamieci(b, k, w("brudneSztuczkiWRundzie")), true);
  assert.equal(warunekPamieci(b, k, w("pierwszyAtakPoAnalizie")), true);
  assert.equal(warunekPamieci(null, k, w("poPrzygotowaniu")), false);
});

test("liczby dla „zaKazde”: Ataki, różni trafieni przeciwnicy, różne Okrzyki, ruch i stan postaci", () => {
  const k = klucze();
  const p = zapiszZdarzenia({ walka: "w" }, ["atak", "atak", "trafienie@A", "trafienie@B", "trafienie@A", zdarzenieOkrzyku("Do ataku!"),
    zdarzenieOkrzyku("Do  ataku!"), zdarzenieOkrzyku("Naprzód"), "zaslona", "parowanie", "trafienie:dystans"], k);
  assert.equal(liczbaZPamieci(p, k, "atakTura"), 2);
  assert.equal(liczbaZPamieci(p, k, "trafieniPrzeciwnicyTura"), 2);
  assert.equal(liczbaZPamieci(p, k, "inneOkrzykiTura"), 2);
  assert.equal(liczbaZPamieci(p, k, "zaslonaParowanieRunda"), 2);
  assert.equal(liczbaZPamieci(p, k, "trafienieDystansWalka"), 1);
  // Ruch: akcje Ruchu z listy, a bez nich przesunięty żeton to jeden ruch.
  assert.equal(liczbaZPamieci(p, k, "ruchTura"), 0);
  assert.equal(liczbaZPamieci(p, k, "ruchTura", { metry: 4 }), 1);
  const r = zapiszZdarzenia(p, [zdarzenieUzycia("Ruch"), zdarzenieUzycia("Ruch")], k);
  assert.equal(liczbaZPamieci(r, k, "ruchTura", { metry: 4 }), 2);
  // Ze stanu postaci, także poza walką.
  assert.equal(liczbaZPamieci(null, {}, "straconeZdrowie", { straconeZdrowie: 9 }), 9);
  assert.equal(liczbaZPamieci(null, {}, "metryTura", { metry: 7.5 }), 7);
  assert.equal(liczbaZPamieci(null, {}, "przeciwnicyZCelowaniem", { celowanie: 2 }), 2);
  assert.equal(liczbaZPamieci(p, k, "nieznany"), 0);
  const { spelnione, liczby } = stanPamieci(p, k, { straconeZdrowie: 4 });
  assert.equal(spelnione.poPrzygotowaniu, false);
  assert.deepEqual(Object.keys(liczby), Object.keys(LICZNIKI_ZDARZEN));
  assert.equal(liczby.straconeZdrowie, 4);
});

test("liczba z pamięci w oknie rzutu i na karcie; gracz może ją poprawić", () => {
  const efekty = dodajLiczby([efekt({ wartosc: 2, zaKazde: "atakRunda", zrodlo: "Rozpęd" }), efekt({ zaKazde: "Maść na tobie", zrodlo: "Ręczna" }),
    { rodzaj: "statystyka", cel: "pancerz", wartosc: 1, zawsze: true, zaKazde: "atakWlasnaTura", zrodlo: "Zasłona ciałem" },
    { rodzaj: "statystyka", cel: "obrona", wartosc: 1, zawsze: true, zaKazde: "Maść", zrodlo: "Zły zapis" }], { atakRunda: 3, atakWlasnaTura: 2 });
  const [rozped, reczna] = wierszePuliZAtutow(efekty, ["atak"]);
  assert.deepEqual([rozped.wartosc, rozped.liczba.ile, rozped.liczba.co, rozped.aktywne], [6, 3, "EL.Atut.liczniki.atakRunda", true]);
  assert.deepEqual([reczna.wartosc, reczna.liczba.ile, reczna.liczba.co], [0, 0, "Maść na tobie"]);
  assert.deepEqual(premieStatystyk(efekty), { pancerz: 2, obrona: 0 });
  // Liczba z pamięci przy „zawsze: false” zostaje do zaznaczenia (Impet: tylko na Wierzchowcu).
  const [impet] = wierszePuliZAtutow(dodajLiczby([efekt({ zawsze: false, zaKazde: "metryTura", coIle: 3 })], { metryTura: 7 }), ["atak"]);
  assert.deepEqual([impet.aktywne, impet.wartosc], [false, 2]);
  const [zgniatajace] = wierszeBroniZAtutow(dodajLiczby([efekt({ rodzaj: "bron", cel: "penetracja", zaKazde: "atakTura" })], { atakTura: 2 }));
  assert.equal(zgniatajace.premiaPenetracji, 2);
});

test("warunek z pamięci włącza premię i pozycję w oknie rzutu (Brak czucia, Czwarta Nuta, Zasłona ciałem)", () => {
  const efekty = [{ rodzaj: "statystyka", cel: "pancerz", wartosc: 2, zawsze: false, gdy: "przygotowanieWRundzie", zrodlo: "Brak czucia" },
    { rodzaj: "trudnosc", cel: "okrzyk", wartosc: 2, zawsze: false, gdy: "czwartyOkrzyk", zrodlo: "Czwarta Nuta" },
    { rodzaj: "statystyka", cel: "obrona", wartosc: 1, zawsze: false, gdy: "zaslona", zaKazde: "przeciwnicyZCelowaniem", zrodlo: "Świadoma Zasłona" }];
  assert.deepEqual(premieStatystyk(dodajLiczby(wlaczWarunki(efekty, {}), { przeciwnicyZCelowaniem: 2 })), {});
  const wlaczone = dodajLiczby(wlaczWarunki(efekty, { przygotowanieWRundzie: true, czwartyOkrzyk: true, zaslona: true }), { przeciwnicyZCelowaniem: 2 });
  assert.deepEqual(premieStatystyk(wlaczone), { pancerz: 2, obrona: 2 });
  assert.equal(wierszeTrudnosciZAtutow(wlaczone, ["okrzyk"])[0].aktywne, true);
  // Ulga z warunkiem zostaje dla ulgiKosztu (wlaczWarunki jej nie zmienia).
  const u = { rodzaj: "ulga", cel: "okrzyk", koszt: "darmowa", zawsze: false, gdy: "poPrzygotowaniu" };
  assert.equal(wlaczWarunki([u], { poPrzygotowaniu: true })[0].zawsze, false);
});

test("ulga z warunkiem pamięci: sama przy pierwszym takim działaniu po Przygotowaniu, potem do zaznaczenia", () => {
  const piesn = [{ rodzaj: "ulga", cel: "zdolnosc", nazwa: "Pieśń", koszt: "darmowa", zawsze: false, gdy: "przygotowanieWRundzie", zrodlo: "Przygotowanie Pieśni" }];
  const co = [{ cel: "zdolnosc", nazwa: "Pieśń", grupa: "archetyp" }];
  const k = klucze();
  const warunek = p => (w, przed) => warunekPamieci(p, k, w, przed);
  let p = zapiszZdarzenia({ walka: "w" }, ["atak"], k);
  assert.deepEqual(ulgiKosztu(piesn, co, "reakcja", () => 0, warunek(p)).map(u => [u.warunkowa, u.auto]), [[true, false]]);
  p = zapiszZdarzenia(p, ["przygotowanie"], k);
  assert.deepEqual(ulgiKosztu(piesn, co, "reakcja", () => 0, warunek(p)).map(u => [u.warunkowa, u.auto]), [[false, true]]);
  p = zapiszZdarzenia(p, ["zdolnosc:pieśń"], k);
  assert.deepEqual(ulgiKosztu(piesn, co, "reakcja", () => 0, warunek(p)).map(u => [u.warunkowa, u.auto]), [[true, false]]);
});

test("kto zapisuje zdarzenia i czyja karta przelicza się po zmianie tury", () => {
  assert.equal(potrzebujePamieci([efekt({})]), false);
  assert.equal(potrzebujePamieci([efekt({ zaKazde: "atakTura" })]), true);
  assert.equal(potrzebujePamieci([efekt({ zaKazde: "straconeZdrowie" })]), false, "liczba ze stanu postaci nie potrzebuje zapisu");
  assert.equal(potrzebujePamieci([efekt({ zawsze: false, gdy: "poPrzygotowaniu" })]), true);
  assert.equal(potrzebujePamieci([efekt({ zawsze: false, gdy: "szal" })]), false);
  assert.equal(potrzebujePamieci([], [{ skrypt: "potrzask" }]), true);
  assert.equal(potrzebujePamieci([], [{ skrypt: "przyneta" }]), true);
  assert.equal(potrzebujePamieci([], [{ skrypt: "rozpruwanie" }]), false);
  assert.equal(zaleznyOdPamieci([efekt({ zaKazde: "metryTura" })]), true);
  assert.equal(zaleznyOdPamieci([efekt({ zaKazde: "Maść" })]), false);
});

test("„traktowany tak, jakbyś wykonał Przygotowanie”: zdarzenie, które z kolei i warunek „jeśli”", () => {
  const k = klucze();
  const jak = (skrypt, nowe, p) => przygotowaniaZeSkryptow([{ skrypt, zrodlo: skrypt }], nowe, p, k).length > 0;
  // Potrzask: tylko pierwsza Zasłona w turze.
  let p = zapiszZdarzenia({ walka: "w" }, ["zaslona"], k);
  assert.equal(jak("potrzask", ["zaslona"], p), true);
  p = zapiszZdarzenia(p, ["zaslona"], k);
  assert.equal(jak("potrzask", ["zaslona"], p), false);
  // Rozbrajacz: każde Rozbicie.
  assert.equal(jak("rozbrajacz", [zdarzenieUzycia("Rozbicie")], p), true);
  assert.equal(jak("rozbrajacz", ["atak"], p), false);
  // Błyskawiczne ciosy: drugi Atak w rundzie.
  let b = zapiszZdarzenia({ walka: "w" }, ["atak"], k);
  assert.equal(jak("blyskawiczneCiosy", ["atak"], b), false);
  b = zapiszZdarzenia(b, ["atak"], k);
  assert.equal(jak("blyskawiczneCiosy", ["atak"], b), true);
  // Rytm: Atak Okazyjny po Uniku w tej turze.
  let r = zapiszZdarzenia({ walka: "w" }, ["atakOkazyjny"], k);
  assert.equal(jak("rytm", ["atakOkazyjny"], r), false);
  r = zapiszZdarzenia({ walka: "w" }, ["unik", "atakOkazyjny"], k);
  assert.equal(jak("rytm", ["atakOkazyjny"], r), true);
  // Gotowość!: oba trafienia po akcji Kleszcze.
  const g = zapiszZdarzenia({ walka: "w" }, [zdarzenieUzycia("Kleszcze"), "kleszczeTrafione"], k);
  assert.equal(jak("gotowosc", ["kleszczeTrafione"], g), true);
  assert.equal(jak("gotowosc", ["kleszczeTrafione"], zapiszZdarzenia({ walka: "w" }, ["kleszczeTrafione"], k)), false);
  assert.equal(jak("krwaweRany", ["atak"], p), false);
});

test("trafienia od atakującego w turze i rundzie, z bronią palną; ty i towarzysz w tej samej turze", () => {
  const tura = kluczTury(walka), runda = kluczRundy(walka);
  let w = zapiszTrafienie({ walka: "w" }, { od: "A", tura, runda, palna: true });
  w = zapiszTrafienie(w.pamiec, { od: "A", tura, runda });
  assert.deepEqual([w.wTurze, w.wRundzie], [2, 2]);
  assert.deepEqual(trafieniaOd(w.pamiec, "A", { tura, runda }), { tura: 2, runda: 2, palnaTura: 1, petardaRunda: 0, przestrzalTura: 0 });
  const druga = kluczTury({ ...walka, turn: 2 });
  w = zapiszTrafienie(w.pamiec, { od: "A", tura: druga, runda });
  assert.deepEqual(trafieniaOd(w.pamiec, "A", { tura: druga, runda }), { tura: 1, runda: 3, palnaTura: 0, petardaRunda: 0, przestrzalTura: 0 });
  assert.equal(trafiliWTurze(w.pamiec, druga, ["A"]), true);
  assert.equal(trafiliWTurze(w.pamiec, druga, ["A", "B"]), false);
  assert.deepEqual(trafieniaOd(null, "A", { tura, runda }), { tura: 0, runda: 0, palnaTura: 0, petardaRunda: 0, przestrzalTura: 0 });
});

test("Krwawe Rany, W Punkt i Rozerwanie: skutki kolejnych trafień na karcie ataku", () => {
  const skrypty = [{ skrypt: "krwaweRany", zrodlo: "Krwawe Rany" }, { skrypt: "wPunkt", zrodlo: "W Punkt" }, { skrypt: "rozerwanie", zrodlo: "Rozerwanie" }, { skrypt: "potrzask", zrodlo: "P" }];
  const e = efektyTrafien(skrypty);
  assert.deepEqual(e, { krwaweRany: "Krwawe Rany", wPunkt: "W Punkt", rozerwanie: "Rozerwanie" });
  assert.deepEqual(skutkiTrafien(e, { trafienia: { tura: 0, runda: 0, palnaTura: 0 } }), { stany: [], obrazenia: [] });
  assert.deepEqual(skutkiTrafien(e, { trafienia: { tura: 1, runda: 1, palnaTura: 0 } }).stany, [{ id: "krwawienie", poziom: 1 }]);
  assert.deepEqual(skutkiTrafien(e, { trafienia: { tura: 2, runda: 2, palnaTura: 0 }, krwawienie: 3 }).obrazenia,
    [{ zrodlo: "wPunkt", nazwa: "W Punkt", bazowe: 3 }]);
  assert.deepEqual(skutkiTrafien(e, { trafienia: { tura: 2, runda: 2, palnaTura: 0 }, krwawienie: 0 }).obrazenia, []);
  assert.deepEqual(skutkiTrafien(e, { trafienia: { tura: 1, runda: 1, palnaTura: 1 } }, { palna: true }).obrazenia,
    [{ zrodlo: "rozerwanie", nazwa: "Rozerwanie", bazowe: 2 }]);
  assert.deepEqual(skutkiTrafien(e, { trafienia: { tura: 1, runda: 1, palnaTura: 1 } }, { palna: false }).obrazenia, []);
  // Na karcie: osobna pozycja obrażeń bez Pancerza i przycisk Krwawienia.
  const karta = { atak: { bron: { obrazenia: 4, typ: "fizyczne", rodzaje: ["palna"] }, efekty: e, cele: [] } };
  const w = wynikCelu(karta, { obrona: { pancerz: 10, trafienia: { tura: 1, runda: 2, palnaTura: 1 }, krwawienie: 2 } }, { sukcesy: 3 });
  assert.deepEqual(w.obrazenia.filter(o => o.zrodlo).map(o => [o.zrodlo, o.wynik]), [["wPunkt", 2], ["rozerwanie", 2]]);
  assert.ok(w.stany.some(s => s.id === "krwawienie"));
});

test("treść: zdolności z pamięcią zdarzeń mają efekty i skrypty na swoich poziomach", () => {
  const poziom = (plik, nr) => dokument(plik, rozbierz(fs.readFileSync(path.join(TRESC, plik), "utf8"))).system.poziomy[nr - 1];
  assert.deepEqual(poziom("archetypy/wojownik/berserker.md", 4).efekty.map(e => [e.rodzaj, e.cel, e.gdy, e.zaKazde]),
    [["statystyka", "pancerz", "zaslona", "atakWlasnaTura"]]);
  assert.equal(poziom("archetypy/wojownik/obronca.md", 6).skrypty?.[0]?.skrypt ?? poziom("archetypy/wojownik/obronca.md", 6).skrypt, "potrzask");
  assert.equal(poziom("archetypy/herold/minstrel.md", 7).efekty[0].gdy, "przygotowanieWRundzie");
  assert.equal(poziom("archetypy/herold/oprawca.md", 7).efekty.find(e => e.rodzaj === "ulga").gdy, "poPrzygotowaniu");
  assert.equal(poziom("archetypy/strzelec/stalomiot.md", 6).efekty[0].zaKazde, "ruchWlasnaTura");
  const rzeczniacy = dokument("plemiona/rzeczniacy.md", rozbierz(fs.readFileSync(path.join(TRESC, "plemiona/rzeczniacy.md"), "utf8")));
  assert.ok(JSON.stringify(rzeczniacy.system).includes("\"zaKazde\":\"straconeZdrowie\""));
});

test("import z Foundry: warunek pamięci przy uldze i licznik przy stałej premii wracają bez zmian", t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "eleora-pamiec-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const e = x => ({ rodzaj: "pula", cel: "atak", wartosc: 1, naPoziom: "", typ: "", zawsze: true, nazwa: "", opis: "", atrybut: "", atak: "", ...x });
  const efekty = [e({ rodzaj: "ulga", cel: "okrzyk", koszt: "darmowa", zawsze: false, gdy: "poPrzygotowaniu", opis: "Po Przygotowaniu." }),
    e({ rodzaj: "statystyka", cel: "pancerz", zawsze: false, gdy: "zaslona", zaKazde: "atakWlasnaTura" })];
  const atut = { name: "Próbna Pamięć", type: "cecha", system: { opis: "", rodzaj: "bojowa", koszt: 10, efekty,
    czasowy: { nazwa: "", tury: 1, koniec: "turaCelu", efekty: [], stany: [] } } };
  const r = importuj(daneEksportu([atut]), { tresc: dir });
  assert.deepEqual(r.bledy, []);
  const d = dokument(r.zapisane[0], rozbierz(fs.readFileSync(path.join(dir, r.zapisane[0]), "utf8"))).system.efekty;
  assert.deepEqual(d.map(x => [x.rodzaj, x.gdy, x.zaKazde ?? ""]), [["ulga", "poPrzygotowaniu", ""], ["statystyka", "zaslona", "atakWlasnaTura"]]);
});
