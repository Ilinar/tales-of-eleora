// Zmiany zasad według odpowiedzi doświadczonych graczy (docs/ODPOWIEDZI-GRACZY.md; „gracze N” to numer odpowiedzi).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { sukcesyLzySzczescia, wierszLzySzczescia, wydajZasob } from "../module/rules/heroizm.mjs";
import { stronyWiezi, OBRAZENIA_SMIERCI } from "../module/rules/towarzysze.mjs";
import { efektyAtutow, wierszeTrudnosciZAtutow, trudnoscPoAtutach, testNiepotrzebny, atutyPierwszegoTrafienia } from "../module/rules/atuty.mjs";
import { premiaPierwszegoTrafienia } from "../module/rules/pamiec.mjs";
import {
  FLAGA_POWTORZONE, powtorzoneStartowe, opcjePowtorzonej, pdZaPowtorzona, rozstrzygnijPowtorzona, cofnijPowtorzona,
  zamianyDoCofniecia, pdZPowtorzonych, kosztPostaci, kosztUmiejetnosci, poziomyStartowe, cofnijStartowe
} from "../module/rules/rozwoj.mjs";
import { SYSTEM_ID, UMIEJETNOSCI } from "../module/config.mjs";

const TRESC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
/** Wpis z pliku treści, tak jak trafia do kompendium. */
const tresc = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, sciezka), "utf8")));
/** Atut z treści jako przedmiot na karcie. */
const naKarcie = (sciezka, id, system = {}) => { const d = tresc(sciezka); return { id, type: d.type, name: d.name, system: { ...d.system, ...system } }; };

/* ---------- F: Łzy Svara (gracze 12, 35) ---------- */

test("Łza Szczęścia: pozycja w oknie testu, gdy jest Łza do wydania; sukcesy Wola + 1", () => {
  assert.equal(tresc("atuty/lzy-svara-lza-szczescia.md").system.skrypt, "lzaSzczescia");
  const skrypty = [{ skrypt: "lzaSzczescia", zrodlo: "Łzy Svara: Łza Szczęścia", id: "a" }];
  const w = wierszLzySzczescia(skrypty, { lzy: 2 }, 3);
  assert.equal(w.lzaSzczescia, 4);
  assert.equal(w.aktywne, false, "gracz zaznacza ją sam");
  assert.equal(w.etykieta, "Łzy Svara: Łza Szczęścia");
  assert.equal(wierszLzySzczescia(skrypty, { lzy: 0 }, 3), null, "bez Łez do wydania nie ma pozycji");
  assert.equal(wierszLzySzczescia([], { lzy: 2 }, 3), null, "bez atutu nie ma pozycji");
  assert.equal(sukcesyLzySzczescia(0), 1);
  assert.equal(sukcesyLzySzczescia(-2), 1);
});

test("Łza wydana jak Kość Heroizmu podnosi licznik wydanych Łez, nie Heroizm", () => {
  assert.deepEqual(wydajZasob({ lzy: 2, lzyZuzyte: 1, wartosc: 0 }, "lza"), { pole: "system.heroizm.lzyZuzyte", wartosc: 2 });
  assert.equal(wydajZasob({ lzy: 0, lzyZuzyte: 2, wartosc: 3 }, "lza"), null, "bez Łez do wydania");
});

test("Plemiona i Łzy nie każą już doliczać Kości Heroizmu na początku przygody", () => {
  for (const f of ["plemiona/beregowie.md", "plemiona/rzeczniacy.md", "atuty/lzy-svara.md"]) {
    assert.doesNotMatch(fs.readFileSync(path.join(TRESC, f), "utf8"), /dolicz sobie sam/, f);
  }
});

/* ---------- G: Zwierzęcy Towarzysze (gracze 15, 16, 20, 23) ---------- */

test("Więź Stada: obrażenia właściciela bolą każdego towarzysza, obrażenia towarzysza tylko właściciela", () => {
  const wlasciciel = { uuid: "Actor.w", system: { towarzysze: ["Actor.t1", "Actor.t2"] } };
  const t1 = { uuid: "Actor.t1", system: { towarzysze: [] } };
  const t2 = { uuid: "Actor.t2", system: { towarzysze: [] } };
  const aktorzy = [wlasciciel, t1, t2];
  assert.deepEqual(stronyWiezi(wlasciciel, aktorzy).sort(), ["Actor.t1", "Actor.t2"]);
  assert.deepEqual(stronyWiezi(t1, aktorzy), ["Actor.w"], "towarzysz nie rani drugiego towarzysza");
});

test("Śmierć drugiej strony więzi: 5 obrażeń", () => {
  assert.equal(OBRAZENIA_SMIERCI, 5);
});

/* ---------- H1: Cyrulik i Dorożkarz (gracze 27) ---------- */

test("Cyrulik i Dorożkarz: Trudność 1 spada do 0 i test nie jest potrzebny", () => {
  for (const [plik, cel] of [["atuty/rzemioslo-cyrulik.md", "medycyna"], ["atuty/rzemioslo-dorozkarz.md", null]]) {
    const atut = naKarcie(plik, "a");
    const efekty = efektyAtutow([atut]);
    const e = efekty.find(x => x.rodzaj === "trudnosc");
    const wiersze = wierszeTrudnosciZAtutow(efekty, [cel ?? e.cel]).map(w => ({ ...w, aktywne: true }));
    assert.equal(trudnoscPoAtutach(1, wiersze), 0, plik);
    assert.equal(testNiepotrzebny(1, wiersze), true, plik);
    assert.equal(testNiepotrzebny(2, wiersze), false, plik);
    assert.equal(testNiepotrzebny(1, wiersze.map(w => ({ ...w, aktywne: false }))), false, "niezaznaczony atut");
    assert.equal(testNiepotrzebny(0, wiersze), false, "test bez Trudności");
  }
});

test("Ulga spoza umiejętności (magia) nadal zostawia Trudność co najmniej 1", () => {
  const wiersze = [{ ulgaTrudnosci: 1, aktywne: true }];
  assert.equal(trudnoscPoAtutach(1, wiersze), 1);
  assert.equal(testNiepotrzebny(1, wiersze), false);
});

/* ---------- H2, H3: Garbarz, Płatnerz, Miecznik, Karacena (gracze 28, 29) ---------- */

test("Garbarz, Płatnerz, Miecznik: premia przy pierwszym trafieniu, gdy pole przygotowania jest zaznaczone", () => {
  const garbarz = naKarcie("atuty/rzemioslo-garbarz.md", "g", { sytuacja: true });
  const platnerz = naKarcie("atuty/rzemioslo-platnerz.md", "p", { sytuacja: false });
  const miecznik = naKarcie("atuty/rzemioslo-miecznik.md", "m", { sytuacja: true });
  assert.deepEqual(atutyPierwszegoTrafienia([garbarz, platnerz, miecznik], "pancerz"), ["g"], "odznaczony Płatnerz się nie zużywa");
  assert.deepEqual(atutyPierwszegoTrafienia([garbarz, platnerz, miecznik], "obrazenia"), ["m"]);
  assert.deepEqual(atutyPierwszegoTrafienia([{ ...garbarz, system: { ...garbarz.system, sytuacja: false } }], "pancerz"), []);
  // Premia liczy się z zaznaczonych atutów, niezależnie od walki w trackerze.
  assert.equal(premiaPierwszegoTrafienia(efektyAtutow([garbarz]), "pancerz").wartosc, 1);
  assert.equal(premiaPierwszegoTrafienia(efektyAtutow([{ ...garbarz, system: { ...garbarz.system, sytuacja: false } }]), "pancerz").wartosc, 0);
});

test("Teksty Garbarza, Płatnerza i Karaceny: bez „do potwierdzenia”, Karacena liczy się jako skórzana i stalowa", () => {
  for (const f of ["atuty/rzemioslo-garbarz.md", "atuty/rzemioslo-platnerz.md", "atuty/rzemioslo-miecznik.md", "atuty/rzemioslo-cyrulik.md",
    "atuty/rzemioslo-dorozkarz.md", "pancerze/karacena.md", "atuty/stado-nastrok.md", "atuty/lzy-svara-lza-szczescia.md"]) {
    assert.doesNotMatch(fs.readFileSync(path.join(TRESC, f), "utf8"), /do potwierdzenia/i, f);
  }
  assert.match(fs.readFileSync(path.join(TRESC, "pancerze/karacena.md"), "utf8"), /skórzan.*stalow/s);
});

/* ---------- H5: Stado Nastrok (gracze 36) ---------- */

test("Stado Nastrok: +2 kości w turze Zaskoczenia także w obronie", () => {
  const cele = tresc("atuty/stado-nastrok.md").system.efekty.filter(e => e.rodzaj === "pula" && e.wartosc === 2 && e.zawsze === false).map(e => e.cel);
  assert.deepEqual(cele.sort(), ["atak", "obrona", "test"]);
});

/* ---------- I: zasada domowa o powtórzonej umiejętności startowej (gracze 13) ---------- */

test("Powtórzona umiejętność: niższy poziom, zapis w przedmiocie z niższym poziomem (przy równych w stanie)", () => {
  const plemie = [{ umiejetnosc: "atletyka", poziom: 2 }, { umiejetnosc: "zwierzeta", poziom: 1 }];
  const stan = [{ umiejetnosc: "atletyka", poziom: 1 }, { umiejetnosc: "zwierzeta", poziom: 1 }, { umiejetnosc: "medycyna", poziom: 1 }];
  assert.deepEqual(powtorzoneStartowe(plemie, stan), [
    { umiejetnosc: "atletyka", poziom: 1, wyzszy: 2, gdzie: "stan" },
    { umiejetnosc: "zwierzeta", poziom: 1, wyzszy: 1, gdzie: "stan" }
  ]);
  assert.equal(powtorzoneStartowe([{ umiejetnosc: "atletyka", poziom: 1 }], [{ umiejetnosc: "atletyka", poziom: 3 }])[0].gdzie, "plemie");
  assert.deepEqual(powtorzoneStartowe(plemie, []), []);
});

test("Powtórzona umiejętność: do wyboru ten sam atrybut bez umiejętności, które postać już ma jako startowe", () => {
  const opcje = opcjePowtorzonej("atletyka", ["atletyka", "walkaWrecz"]);
  assert.ok(opcje.length > 0);
  assert.ok(opcje.every(k => UMIEJETNOSCI[k].atrybut === UMIEJETNOSCI.atletyka.atrybut));
  assert.ok(!opcje.includes("atletyka") && !opcje.includes("walkaWrecz"));
  assert.ok(opcje.includes("bronCiezka"));
  assert.deepEqual(opcjePowtorzonej("nieznana"), []);
});

test("Powtórzona umiejętność: wybór innej umiejętności i cofnięcie go", () => {
  const stan = [{ umiejetnosc: "atletyka", poziom: 1 }, { umiejetnosc: "medycyna", poziom: 1 }];
  const { umiejetnosci, zapis } = rozstrzygnijPowtorzona(stan, { zamiast: "atletyka", umiejetnosc: "bronCiezka", poziom: 1 });
  assert.deepEqual(umiejetnosci, [{ umiejetnosc: "medycyna", poziom: 1 }, { umiejetnosc: "bronCiezka", poziom: 1 }]);
  assert.deepEqual(zapis, { zamiast: "atletyka", umiejetnosc: "bronCiezka", poziom: 1, pd: 0 });
  // Po wyborze nie ma już powtórzenia, a nowa umiejętność jest startowa (bez kosztu PD).
  const plemie = { type: "plemie", system: { umiejetnosci: [{ umiejetnosc: "atletyka", poziom: 2 }] } };
  const stanPo = { type: "stan", system: { umiejetnosci }, flags: { [SYSTEM_ID]: { [FLAGA_POWTORZONE]: [zapis] } } };
  assert.deepEqual(powtorzoneStartowe(plemie.system.umiejetnosci, umiejetnosci), []);
  assert.deepEqual(poziomyStartowe([plemie, stanPo]), { atletyka: 2, medycyna: 1, bronCiezka: 1 });
  assert.equal(pdZPowtorzonych([plemie, stanPo]), 0);
  // Usunięcie plemienia: zamiana wraca, a bronCiezka (nadal na poziomie startowym) spada do 0.
  const doCofniecia = zamianyDoCofniecia([zapis], plemie.system.umiejetnosci);
  assert.deepEqual(doCofniecia, [zapis]);
  const lista = cofnijPowtorzona(umiejetnosci, zapis);
  assert.deepEqual(lista, [{ umiejetnosc: "medycyna", poziom: 1 }, { umiejetnosc: "atletyka", poziom: 1 }]);
  const inne = poziomyStartowe([{ type: "stan", system: { umiejetnosci: lista } }]);
  const um = { atletyka: { poziom: 2 }, bronCiezka: { poziom: 1 }, medycyna: { poziom: 1 } };
  assert.deepEqual(cofnijStartowe(um, [...plemie.system.umiejetnosci, { umiejetnosc: "bronCiezka", poziom: 1 }], inne), { atletyka: 1, bronCiezka: 0 });
  // Usunięcie przedmiotu bez powtórzonej umiejętności niczego nie cofa.
  assert.deepEqual(zamianyDoCofniecia([zapis], [{ umiejetnosc: "medycyna", poziom: 1 }]), []);
  assert.deepEqual(zamianyDoCofniecia(undefined, plemie.system.umiejetnosci), []);
});

test("Powtórzona umiejętność: wybór PD dodaje PD równe kosztowi poziomu", () => {
  const stan = [{ umiejetnosc: "atletyka", poziom: 2 }];
  const { umiejetnosci, zapis } = rozstrzygnijPowtorzona(stan, { zamiast: "atletyka", poziom: 2 });
  assert.deepEqual(umiejetnosci, []);
  assert.equal(zapis.pd, kosztUmiejetnosci(2));
  assert.equal(pdZaPowtorzona(2), kosztUmiejetnosci(2));
  const przedmioty = [
    { type: "plemie", system: { umiejetnosci: [{ umiejetnosc: "atletyka", poziom: 2 }] } },
    { type: "stan", system: { umiejetnosci }, flags: { [SYSTEM_ID]: { [FLAGA_POWTORZONE]: [zapis] } } },
    { type: "cecha", system: { rodzaj: "pozytywna", koszt: 0 }, flags: { [SYSTEM_ID]: { [FLAGA_POWTORZONE]: [{ pd: 99 }] } } }
  ];
  assert.equal(pdZPowtorzonych(przedmioty), kosztUmiejetnosci(2), "liczą się tylko plemię i stan");
  assert.equal(kosztPostaci({ przedmioty }).powtorzone, kosztUmiejetnosci(2));
  assert.equal(kosztPostaci({ przedmioty: [] }).powtorzone, 0);
  // Cofnięcie przywraca umiejętność w przedmiocie (PD znikają razem z flagą).
  assert.deepEqual(cofnijPowtorzona(umiejetnosci, zapis), [{ umiejetnosc: "atletyka", poziom: 2 }]);
});
