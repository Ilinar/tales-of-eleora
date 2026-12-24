import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { zdolnosciPostaci } from "../module/rules/zdolnosci.mjs";
import { oczekiwaneZdolnosci } from "../module/rules/rozwoj.mjs";
import { warunekPamieci, zapiszZdarzenia, przygotowaniaZeSkryptow, zdarzeniaPochodne, ostatnieZdarzenie, okrzykiDoPowtorzenia, liczbaZPamieci, ustawWPamieci, cofnijZdarzenia } from "../module/rules/pamiec.mjs";
import { ulgiKosztu } from "../module/rules/ulgi.mjs";
import { WARUNKI_GDY } from "../module/config.mjs";
import { dokument, rozbierz } from "../tools/pola.mjs";

const TRESC = path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), "content");
const tresc = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, sciezka), "utf8")));

/** Lista akcji postaci z jednym typem archetypu na danym poziomie (zdolności poziomów jako osobne przedmioty). */
function listaTypu(sciezkaTypu, poziom, sciezkaArchetypu = null) {
  const doc = d => ({ id: d._id, name: d.name, type: d.type, system: d.system });
  const typ = doc(tresc(sciezkaTypu));
  const archetyp = sciezkaArchetypu ? doc(tresc(sciezkaArchetypu)) : { id: "a", name: "Archetyp", type: "archetyp", system: { opis: "", poziomy: [] } };
  const archetypy = [{ archetyp, typ, poziom }];
  const zdolnosci = oczekiwaneZdolnosci(archetypy).map((o, i) => ({ id: `z${i}`, name: o.nazwa, type: "zdolnosc", system: { ...o, aktywna: true } }));
  return zdolnosciPostaci({ archetypy, items: [archetyp, typ, ...zdolnosci] });
}

test("Grad Ciosów i Mordercze Tempo: ramka reakcji dostaje warunek, bez drugiego przycisku", () => {
  const zbir = listaTypu("archetypy/lotr/zbir.md", 5).filter(z => z.nazwa === "Grad Ciosów");
  assert.equal(zbir.length, 1);
  assert.equal(zbir[0].gdy, "brudneSztuczkiWRundzie");
  assert.equal(zbir[0].koszt.rodzaj, "reakcja");
  const stalomiot = listaTypu("archetypy/strzelec/stalomiot.md", 5).filter(z => z.nazwa === "Mordercze Tempo");
  assert.equal(stalomiot.length, 1);
  assert.equal(stalomiot[0].gdy, "dwaAtakiWTurze");
  assert.equal(stalomiot[0].wywolanie, "atakZaReakcje");
});

test("darmowe działania z warunkiem: pamięć walki i stan postaci trafiają na listę akcji", () => {
  const prow = listaTypu("archetypy/herold/prowokator.md", 8).find(z => z.opis.includes("dwóch użytych Okrzykach"));
  assert.equal(prow?.gdy, "dwaOkrzykiWTurze");
  const medyk = listaTypu("archetypy/alchemik/medyk-bojowy.md", 2).find(z => z.opis.includes("akcji Ruchu"));
  assert.equal(medyk?.gdy, "ruchWTurze");
  const fech = listaTypu("archetypy/wojownik/fechmistrz.md", 2).find(z => z.opis.includes("prowokuje Atak Okazyjny"));
  assert.equal(fech?.gdy, "przygotowanieDoNastepnejTury");
});

const klucze = { tura: "w|1|0", runda: "w|1", wlasna: "w|1|0" };
const pamiecZ = (...zdarzenia) => zapiszZdarzenia({ walka: "w" }, zdarzenia, klucze);

test("raz na turę: pozycja nieużyta w tej turze; poza walką warunku nie ma", () => {
  const w = WARUNKI_GDY.razNaTure.pamiec;
  assert.equal(warunekPamieci({ walka: "w" }, klucze, w, ["uzycie:atak żmii"]), true);
  assert.equal(warunekPamieci(pamiecZ("uzycie:atak żmii"), klucze, w, ["uzycie:atak żmii"]), false);
  assert.equal(warunekPamieci(pamiecZ("atak"), klucze, w, ["uzycie:atak żmii"]), true);
  assert.equal(warunekPamieci(null, klucze, w, ["uzycie:atak żmii"]), false);
});

test("dwa Okrzyki, dwa Ataki i dwa ataki dystansowe w turze; użycie pozycji kończy warunek", () => {
  const ok = WARUNKI_GDY.dwaOkrzykiWTurze.pamiec;
  assert.equal(warunekPamieci(pamiecZ("okrzyk"), klucze, ok, ["uzycie:tu jestem"]), false);
  assert.equal(warunekPamieci(pamiecZ("okrzyk", "okrzyk"), klucze, ok, ["uzycie:tu jestem"]), true);
  assert.equal(warunekPamieci(pamiecZ("okrzyk", "okrzyk", "uzycie:tu jestem"), klucze, ok, ["uzycie:tu jestem"]), false);
  assert.equal(warunekPamieci(pamiecZ("atak", "atak"), klucze, WARUNKI_GDY.dwaAtakiWTurze.pamiec), true);
  assert.equal(warunekPamieci(pamiecZ("atak:dystans", "atak:dystans"), klucze, WARUNKI_GDY.dwaAtakiDystansowe.pamiec, ["uzycie:szybowanie"]), true);
});

test("Nieustające Omamy: słowo Podtrzymanie liczy się jak Przygotowanie", () => {
  const skrypty = [{ skrypt: "nieustajaceOmamy", zrodlo: "Szarzy Magowie" }];
  assert.deepEqual(przygotowaniaZeSkryptow(skrypty, ["inkantacja", "podtrzymanie"], pamiecZ("podtrzymanie"), klucze),
    [{ skrypt: "nieustajaceOmamy", zrodlo: "Szarzy Magowie" }]);
  assert.deepEqual(przygotowaniaZeSkryptow(skrypty, ["inkantacja"], pamiecZ("inkantacja"), klucze), []);
});

test("Pchnięcie, Kolczasta Ściana, Ślizg, Magiczne Celowanie i Świetlisty Znak: warunki z pamięci walki", () => {
  const w = k => WARUNKI_GDY[k].pamiec;
  assert.equal(warunekPamieci(pamiecZ("uzycie:pchnięcie"), klucze, w("poPchnieciu")), true);
  assert.equal(warunekPamieci(pamiecZ("uzycie:pchnięcie", "atak"), klucze, w("poPchnieciu")), false);
  assert.equal(warunekPamieci(pamiecZ("uzycie:pchnięcie", "atak"), klucze, w("pchniecieWTurze")), true);
  assert.equal(warunekPamieci(pamiecZ("zaslona"), klucze, w("poZaslonieDoAtaku")), true);
  assert.equal(warunekPamieci(pamiecZ("zaslona", "atak"), klucze, w("poZaslonieDoAtaku")), false);
  assert.equal(warunekPamieci(pamiecZ("atak", "atak"), klucze, w("trzyAtakiWTurze"), ["uzycie:ślizg: podstawowy ruch"]), false);
  assert.equal(warunekPamieci(pamiecZ("atak", "atak", "atak"), klucze, w("trzyAtakiWTurze"), ["uzycie:ślizg: podstawowy ruch"]), true);
  assert.equal(warunekPamieci(pamiecZ("znacznikCelowania"), klucze, w("dwaZnacznikiCelowania")), false);
  assert.equal(warunekPamieci(pamiecZ("znacznikCelowania", "znacznikCelowania"), klucze, w("dwaZnacznikiCelowania")), true);
  assert.equal(warunekPamieci(pamiecZ("uzycie:świetlisty znak"), klucze, w("poSwietlistymZnaku")), true);
  assert.equal(warunekPamieci(pamiecZ("uzycie:świetlisty znak", "inkantacja"), klucze, w("poSwietlistymZnaku")), false);
});

test("atuty z Pchnięciem: zasięg broni białej +1 m tylko przy spełnionym warunku", () => {
  for (const [plik, gdy] of [["atuty/czekota-wymach.md", "poPchnieciu"], ["atuty/halabardnicze-pchniecie.md", "poPchnieciu"],
    ["atuty/sprawnosc-bojowa-dlugie-pchniecie.md", "pchniecieWTurze"], ["atuty/droga-lancucha.md", "pchniecieWTurze"],
    ["atuty/kolczasta-sciana.md", "poZaslonieDoAtaku"]]) {
    const e = tresc(plik).system.efekty.find(x => x.rodzaj === "statystyka" && x.cel === "zasiegWrecz");
    assert.equal(e?.gdy, gdy, plik);
    assert.equal(e.zawsze, false, plik);
  }
  assert.equal(tresc("atuty/droga-lancucha.md").system.efekty[0].rodzajBroni, "rzemieniowa");
});

test("Zasiek: bez akcji Ruchu w poprzedniej własnej turze, raz w tej", () => {
  const w = WARUNKI_GDY.bezRuchuWPoprzedniejTurze.pamiec;
  const t1 = { tura: "w|1|0", runda: "w|1", wlasna: "w|1|0" };
  const t2 = { tura: "w|2|0", runda: "w|2", wlasna: "w|2|0" };
  const cudza = { tura: "w|1|1", runda: "w|1", wlasna: null };
  const zRuchem = zapiszZdarzenia({ walka: "w" }, ["uzycie:ruch"], t1);
  const bezRuchu = zapiszZdarzenia({ walka: "w" }, ["atak"], t1);
  assert.equal(warunekPamieci(zRuchem, t2, w, ["uzycie:zasiek"]), false);
  assert.equal(warunekPamieci(bezRuchu, t2, w, ["uzycie:zasiek"]), true);
  // Cudza tura po drodze nie zmienia poprzedniej własnej tury.
  const poCudzej = zapiszZdarzenia(zRuchem, ["zaslona"], cudza);
  assert.equal(warunekPamieci(poCudzej, t2, w, ["uzycie:zasiek"]), false);
  // Pierwsze zdarzenie nowej tury zachowuje poprzednią; użycie w tej turze kończy warunek.
  const nowa = zapiszZdarzenia(bezRuchu, ["uzycie:ruch"], t2);
  assert.equal(warunekPamieci(nowa, t2, w, ["uzycie:zasiek"]), true);
  assert.equal(warunekPamieci(zapiszZdarzenia(nowa, ["uzycie:zasiek"], t2), t2, w, ["uzycie:zasiek"]), false);
  // Przesunięty żeton liczy się jak Ruch.
  assert.equal(warunekPamieci(zapiszZdarzenia({ walka: "w" }, ["ruchZetonu"], t1), t2, w, ["uzycie:zasiek"]), false);
  // Tura bez zdarzeń (sam wpis z początku tury) jest poprzednią turą, a nie tura z Ruchem sprzed niej.
  const t3 = { tura: "w|3|0", runda: "w|3", wlasna: "w|3|0" };
  const pustaT2 = zapiszZdarzenia(zRuchem, ["poczatekTury"], t2);
  const startT3 = zapiszZdarzenia(pustaT2, ["poczatekTury"], t3);
  assert.equal(warunekPamieci(startT3, t3, w, ["uzycie:zasiek"]), true);
  const pozycja = listaTypu("archetypy/strzelec/strzelec-wyborowy.md", 3).find(z => z.opis.includes("akcji Ruchu"));
  assert.equal(pozycja?.gdy, "bezRuchuWPoprzedniejTurze");
});

test("Krwawy Zew: dwa skoki na różnych przeciwników dają Reakcję zaznaczoną samą", () => {
  const w = WARUNKI_GDY.dwaKrwaweSkoki.pamiec;
  assert.equal(warunekPamieci(pamiecZ("uzycie:krwawy skok@A", "uzycie:krwawy skok@A"), klucze, w), false);
  const dwa = pamiecZ("uzycie:krwawy skok@A", "uzycie:krwawy skok@B");
  assert.equal(warunekPamieci(dwa, klucze, w), true);
  const efekt = { rodzaj: "ulga", cel: "zdolnosc", nazwa: "Krwawy Skok", koszt: "reakcja", zawsze: false, gdy: "dwaKrwaweSkoki", zrodlo: "Mazari" };
  const co = [{ cel: "zdolnosc", nazwa: "Krwawy Skok", grupa: "archetyp" }];
  const [przed] = ulgiKosztu([efekt], co, "akcja", () => 0, () => false);
  assert.equal(przed.auto, false);
  const [po] = ulgiKosztu([efekt], co, "akcja", () => 0, (ww, p) => warunekPamieci(dwa, klucze, ww, p));
  assert.equal(po.auto, true);
  assert.equal(po.koszt, "reakcja");
  const mazari = tresc("archetypy/alchemik/mazari.md");
  assert.ok(mazari.system.poziomy.flatMap(p => p.efekty ?? []).concat(mazari.system.efekty ?? []).some(e => e.gdy === "dwaKrwaweSkoki") || JSON.stringify(mazari).includes("dwaKrwaweSkoki"));
});

test("Wycofanie po Preparacie, Szybkie sterowanie raz na turę jak Sterowanie", () => {
  const w = WARUNKI_GDY.poPreparacie.pamiec;
  assert.equal(warunekPamieci(pamiecZ("atak"), klucze, w, ["uzycie:wycofanie"]), false);
  assert.equal(warunekPamieci(pamiecZ("preparat"), klucze, w, ["uzycie:wycofanie"]), true);
  assert.equal(warunekPamieci(pamiecZ("preparat", "uzycie:wycofanie"), klucze, w, ["uzycie:wycofanie"]), false);
  assert.ok(JSON.stringify(tresc("archetypy/alchemik/_archetyp.md")).includes("poPreparacie"));
  assert.deepEqual(zdarzeniaPochodne(["uzycie:szybkie sterowanie"], { walka: "w" }, klucze), ["uzycie:sterowanie"]);
  const jak = przygotowaniaZeSkryptow([{ skrypt: "chwilaNamyslu", zrodlo: "Kawalerzysta" }], ["uzycie:szybkie sterowanie", "uzycie:sterowanie"], pamiecZ("uzycie:sterowanie"), klucze);
  assert.equal(jak.length, 1);
  const kaw = listaTypu("archetypy/kawalerzysta/turak.md", 1, "archetypy/kawalerzysta/_archetyp.md").filter(z => z.nazwa === "Szybkie sterowanie");
  assert.equal(kaw.length, 1);
  assert.equal(kaw[0].gdy, "razNaTure");
});

test("Ofensywna Analiza: Przygotowania po Analizie w rundzie; Improwizacja i Wolność Artystyczna", () => {
  assert.deepEqual(zdarzeniaPochodne(["przygotowanie"], pamiecZ("atak"), klucze), []);
  const poAnalizie = pamiecZ("uzycie:analiza");
  assert.deepEqual(zdarzeniaPochodne(["przygotowanie"], poAnalizie, klucze), ["przygotowaniePoAnalizie"]);
  assert.equal(liczbaZPamieci(pamiecZ("uzycie:analiza", "przygotowaniePoAnalizie", "przygotowaniePoAnalizie"), klucze, "przygotowaniaPoAnalizie"), 2);
  // Improwizacja: lista do powtórzenia, bez Okrzyków z tej tury.
  let lista = [];
  for (const o of ["A", "B", "C"]) lista = okrzykiDoPowtorzenia(lista, o);
  assert.deepEqual(lista, ["a", "b", "c"]);
  assert.deepEqual(okrzykiDoPowtorzenia(lista, "B"), ["b"]);
  const p = ustawWPamieci(pamiecZ("okrzyk:c"), { zaplatanie: lista });
  assert.equal(liczbaZPamieci(p, klucze, "okrzykiDoPowtorzenia"), 2);
  // Wolność Artystyczna: poprzedni Okrzyk w walce.
  assert.equal(ostatnieZdarzenie(pamiecZ("okrzyk:a", "okrzyk", "okrzyk:b", "okrzyk"), "okrzyk:", "walka", klucze), "okrzyk:b");
  assert.equal(WARUNKI_GDY.innyOkrzyk.okrzyk, "inny");
  const min = listaTypu("archetypy/herold/minstrel.md", 3).find(z => z.opis.includes("inny niż poprzedni"));
  assert.equal(min?.gdy, "innyOkrzyk");
});

test("Ctrl+Z ruchu: zapis ruchu znika z pamięci tej tury, późniejsza tura bez zmian", () => {
  const w = WARUNKI_GDY.poPrzygotowaniuBezRuchu.pamiec;
  const t1 = { tura: "w|1|0", runda: "w|1", wlasna: "w|1|0" };
  const poRuchu = zapiszZdarzenia(zapiszZdarzenia({ walka: "w" }, ["przygotowanie"], t1), ["ruchZetonu"], t1);
  assert.equal(warunekPamieci(poRuchu, t1, w), false);
  const cofniete = cofnijZdarzenia(poRuchu, ["ruchZetonu"], t1);
  assert.equal(warunekPamieci(cofniete, t1, w), true);
  assert.equal(cofniete.zdarzenia.walka.ile.ruchZetonu, undefined);
  assert.equal(cofniete.zdarzenia.tura.ile.przygotowanie, 1);
  // Dwa ruchy, jeden cofnięty: licznik spada o 1.
  const dwa = zapiszZdarzenia(poRuchu, ["ruchZetonu"], t1);
  assert.equal(cofnijZdarzenia(dwa, ["ruchZetonu"], t1).zdarzenia.tura.ile.ruchZetonu, 1);
  // Klucze z innej tury nie ruszają wpisu tury.
  const inna = cofnijZdarzenia(poRuchu, ["ruchZetonu"], { tura: "w|2|0", runda: "w|2", wlasna: "w|2|0" });
  assert.equal(inna.zdarzenia.tura.ile.ruchZetonu, 1);
  assert.equal(inna.zdarzenia.walka.ile.ruchZetonu, undefined, "walka liczy się zawsze");
});
