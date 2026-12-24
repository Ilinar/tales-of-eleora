import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { zdolnosciPostaci } from "../module/rules/zdolnosci.mjs";
import { oczekiwaneZdolnosci } from "../module/rules/rozwoj.mjs";
import { warunekPamieci, zapiszZdarzenia, przygotowaniaZeSkryptow } from "../module/rules/pamiec.mjs";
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
