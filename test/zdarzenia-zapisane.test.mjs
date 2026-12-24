import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { zdolnosciPostaci, grupujZdolnosci } from "../module/rules/zdolnosci.mjs";
import { oczekiwaneZdolnosci } from "../module/rules/rozwoj.mjs";
import { warunekPamieci, zapiszZdarzenia, liczbaZPamieci, potrzebujePamieci, zdarzeniaPochodne } from "../module/rules/pamiec.mjs";
import { wlaczWarunki } from "../module/rules/atuty.mjs";
import { WARUNKI_GDY, LICZNIKI_ZDARZEN, SKRYPTY_ATUTOW, DARMOWE_DZIALANIA, WYWOLANIA, TRUDNOSC_UNIKU_PRZYPADLOSCI } from "../module/config.mjs";
import { MOMENTY_SKUTKOW, MOMENTY_EFEKTU, skutkiDoFlagi } from "../module/rules/obszary-skutki.mjs";
import { efektGniewuMorza, gniewMorzaMija, KLUCZ_GNIEWU_MORZA, poGarsci, PROSZENIE_CO_ILE, celeOdrzucenia, przemykaniNaDrodze,
  nowiDlaMirazu } from "../module/rules/zdarzenia-zapisane.mjs";
import { dokument, rozbierz } from "../tools/pola.mjs";

const TRESC = path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), "content");
const tresc = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, sciezka), "utf8")));
const pl = JSON.parse(fs.readFileSync(path.join(TRESC, "..", "lang", "pl.json"), "utf8"));
const zLang = klucz => klucz.split(".").reduce((o, k) => o?.[k], pl);

/** Lista akcji postaci z jednym typem archetypu na danym poziomie (zdolności poziomów jako osobne przedmioty). */
function postacTypu(sciezkaTypu, poziom, droga = "") {
  const doc = d => ({ id: d._id, name: d.name, type: d.type, system: d.system });
  const typ = doc(tresc(sciezkaTypu));
  if (droga) typ.system.droga = droga;
  const archetyp = { id: "a", name: "Archetyp", type: "archetyp", system: { opis: "", poziomy: [] } };
  const archetypy = [{ archetyp, typ, poziom }];
  const zdolnosci = oczekiwaneZdolnosci(archetypy).map((o, i) => ({ id: `z${i}`, name: o.nazwa, type: "zdolnosc", system: { ...o, aktywna: true } }));
  return { archetypy, items: [archetyp, typ, ...zdolnosci], zdolnosci };
}
const listaTypu = (sciezka, poziom, droga) => zdolnosciPostaci(postacTypu(sciezka, poziom, droga));
const skryptyTypu = (sciezka, poziom) => postacTypu(sciezka, poziom).zdolnosci.map(z => z.system.skrypt).filter(Boolean);

const klucze = { tura: "w|1|0", runda: "w|1", wlasna: "w|1|0" };
const pamiecZ = (...zdarzenia) => zapiszZdarzenia({ walka: "w" }, zdarzenia, klucze);

test("nowe warunki, liczniki i skrypty mają etykiety w lang/pl.json", () => {
  for (const k of ["poZatruciuCelu", "poSterowaniu", "razNaRunde"]) assert.ok(zLang(WARUNKI_GDY[k].etykieta), k);
  for (const k of ["unikPrzypadlosciWalka", "udanyUnikPrzypadlosciWalka"]) assert.ok(zLang(LICZNIKI_ZDARZEN[k].etykieta), k);
  for (const k of ["klucznik", "gniewMorza", "odrzuceniePchnieciem", "miraz", "marszOgnia", "polaczenie"]) assert.ok(zLang(SKRYPTY_ATUTOW[k].etykieta), k);
  assert.equal(DARMOWE_DZIALANIA.unikPrzypadlosci.wywolanie, "unikPrzypadlosci");
  assert.ok(zLang(WYWOLANIA.unikPrzypadlosci));
  // Stary skrypt broni „odrzucenie” (pozycja okna ataku) zostaje bez zmian.
  assert.equal(SKRYPTY_ATUTOW.odrzucenie.etykieta, "EL.Atut.skrypty.odrzucenie");
});

test("Moment Słabości: po zatruciu przeciwnika w tej turze, do Ataku Okazyjnego", () => {
  const w = WARUNKI_GDY.poZatruciuCelu.pamiec;
  assert.equal(warunekPamieci(pamiecZ("atak"), klucze, w), false);
  assert.equal(warunekPamieci(pamiecZ("atak", "trucizna"), klucze, w), true);
  assert.equal(warunekPamieci(pamiecZ("atak", "trucizna", "atakOkazyjny"), klucze, w), false);
  const ms = listaTypu("archetypy/alchemik/mazari.md", 5, "Żmija").find(z => z.nazwa === "Moment Słabości");
  assert.equal(ms?.gdy, "poZatruciuCelu");
});

test("Wyczucie Sterowania: Sterowanie albo Szybkie sterowanie w rundzie zaznacza efekt dla towarzysza", () => {
  const w = WARUNKI_GDY.poSterowaniu.pamiec;
  assert.equal(warunekPamieci(pamiecZ("atak"), klucze, w), false);
  assert.equal(warunekPamieci(pamiecZ("uzycie:sterowanie"), klucze, w), true);
  const szybkie = ["uzycie:szybkie sterowanie"];
  assert.equal(warunekPamieci(pamiecZ(...szybkie, ...zdarzeniaPochodne(szybkie, { walka: "w" }, klucze)), klucze, w), true);
  const asan = tresc("archetypy/wladca-bestii/asan.md");
  const efekt = asan.system.poziomy[2].efekty.find(e => e.cel === "bieganie");
  assert.equal(efekt.gdy, "poSterowaniu");
  assert.equal(efekt.towarzysz, "rzut");
  assert.equal(wlaczWarunki([efekt], { poSterowaniu: true })[0].zawsze, true);
  assert.equal(wlaczWarunki([efekt], { poSterowaniu: false })[0].zawsze, false);
  // Właściciel z takim efektem zapisuje swoje zdarzenia, choć sam efekt działa u towarzysza.
  assert.equal(potrzebujePamieci([efekt], []), true);
});

test("Najwierniejsi: darmowy test Hartu raz na rundę, kara z użyć i udanych użyć w walce", () => {
  assert.equal(TRUDNOSC_UNIKU_PRZYPADLOSCI, 2);
  const w = WARUNKI_GDY.razNaRunde.pamiec;
  assert.equal(warunekPamieci(pamiecZ("atak"), klucze, w, ["uzycie:najwierniejsi"]), true);
  assert.equal(warunekPamieci(pamiecZ("uzycie:najwierniejsi"), klucze, w, ["uzycie:najwierniejsi"]), false);
  const walka = zapiszZdarzenia(zapiszZdarzenia({ walka: "w" }, ["unikPrzypadlosci", "unikPrzypadlosci:udany"], { tura: "w|1|0", runda: "w|1" }),
    ["unikPrzypadlosci"], { tura: "w|2|0", runda: "w|2" });
  const k2 = { tura: "w|2|0", runda: "w|2", wlasna: "w|2|0" };
  assert.equal(liczbaZPamieci(walka, k2, "unikPrzypadlosciWalka"), 2);
  assert.equal(liczbaZPamieci(walka, k2, "udanyUnikPrzypadlosciWalka"), 1);

  const smolycze = tresc("plemiona/smolycze.md");
  const plemie = { id: "p", name: smolycze.name, type: "plemie", system: smolycze.system };
  const darmowe = grupujZdolnosci(zdolnosciPostaci({ items: [plemie] })).darmowe.find(z => z.nazwa === "Najwierniejsi");
  assert.equal(darmowe?.wywolanie, "unikPrzypadlosci");
  assert.equal(darmowe?.gdy, "razNaRunde");
  assert.ok(smolycze.system.efekty.some(e => e.cel === "hart" && e.wartosc === -1 && e.zaKazde === "udanyUnikPrzypadlosciWalka"));

  const rzeczniacy = tresc("plemiona/rzeczniacy.md");
  const opcja = rzeczniacy.system.wybory[0].opcje.find(o => o.nazwa === "Najwierniejsi (Smołycz)");
  assert.deepEqual(opcja.efekty.map(e => [e.rodzaj, e.cel, e.zaKazde ?? e.gdy]),
    [["darmowe", "unikPrzypadlosci", "razNaRunde"], ["pula", "hart", "unikPrzypadlosciWalka"]]);
});

test("Gniew Morza: ramka reakcji podświetlona w pierwszej rundzie, u Beregów i Rzeczniaków z Beregu", () => {
  const beregowie = tresc("plemiona/beregowie.md");
  // Ramka jest w cesze plemienia (osobny przedmiot na postaci); warunek z efektu plemienia dostaje ta ramka.
  const cechy = beregowie.system.cechy.map((c, i) => ({ id: `c${i}`, name: c.nazwa, type: "cecha", system: { opis: c.opis } }));
  const lista = zdolnosciPostaci({ items: [{ id: "b", name: beregowie.name, type: "plemie", system: beregowie.system }, ...cechy] }).filter(z => z.nazwa === "Gniew Morza");
  assert.equal(lista.length, 1);
  assert.equal(lista[0].zrodlo, "Gniew Morza");
  assert.equal(lista[0].gdy, "pierwszaRunda");
  assert.equal(lista[0].koszt.rodzaj, "reakcja");
  const rzeczniacy = tresc("plemiona/rzeczniacy.md");
  const opcja = rzeczniacy.system.wybory[0].opcje.find(o => o.nazwa === "Gniew Rzeki (Bereg)");
  const cecha = { id: "c", name: opcja.nazwa, type: "cecha", system: { opis: opcja.opis, efekty: opcja.efekty } };
  const zCechy = zdolnosciPostaci({ items: [cecha] }).filter(z => z.nazwa === "Gniew Morza");
  assert.equal(zCechy.length, 1);
  assert.equal(zCechy[0].gdy, "pierwszaRunda");
});

test("Gniew Morza: efekt z Szałem mija po rundzie bez ataku", () => {
  const d = efektGniewuMorza({ nazwa: "Gniew Morza", zrodlo: "Bereg: Gniew Morza", runda: 1, ataki: 2 });
  assert.equal(d.type, "efekt");
  assert.deepEqual(d.system.stany, [{ stan: "szal", poziom: 1 }]);
  assert.equal(d.system.tury, 0);
  assert.equal(d.system.klucz, KLUCZ_GNIEWU_MORZA);
  assert.deepEqual(d.system.skrypty, ["gniewMorza"]);
  assert.equal(SKRYPTY_ATUTOW.gniewMorza.pamiec, true);
  assert.equal(potrzebujePamieci([], [{ skrypt: "gniewMorza" }]), true);
  // Ta sama runda: jeszcze nie mija.
  assert.equal(gniewMorzaMija({ runda: 1, ataki: 2 }, { runda: 1, ataki: 2 }), false);
  // Następna tura, był atak: trwa.
  assert.equal(gniewMorzaMija({ runda: 1, ataki: 2 }, { runda: 2, ataki: 3 }), false);
  // Następna tura bez ataku: mija.
  assert.equal(gniewMorzaMija({ runda: 1, ataki: 2 }, { runda: 2, ataki: 2 }), true);
  // Reakcja po własnej turze: najbliższa tura jeszcze nie kończy Gniewu, dopiero runda po niej bez ataku.
  const poTurze = efektGniewuMorza({ nazwa: "G", zrodlo: "G", runda: 1, ataki: 2, poTurze: true }).flags["tales-of-eleora"].gniewMorza;
  assert.equal(gniewMorzaMija(poTurze, { runda: 2, ataki: 2 }), false);
  assert.equal(gniewMorzaMija({ runda: 2, ataki: 2, poTurze: false }, { runda: 3, ataki: 2 }), true);
});

test("Prószenie: co czwarta garść ubywa sztuki Pyłu, nie poniżej zera", () => {
  assert.equal(PROSZENIE_CO_ILE, 4);
  assert.deepEqual(poGarsci(0, 2), { licznik: 1, ilosc: 2, ubylo: false });
  assert.deepEqual(poGarsci(3, 2), { licznik: 4, ilosc: 1, ubylo: true });
  assert.deepEqual(poGarsci(7, 0), { licznik: 8, ilosc: 0, ubylo: false });
  assert.deepEqual(poGarsci(undefined, 1), { licznik: 1, ilosc: 1, ubylo: false });
});

test("Odrzucenie i Miraż: pola wokół postaci i droga przez pole sojusznika", () => {
  const siatka = { typ: "kwadrat" };
  const A = { x: 5, y: 5, w: 1, h: 1 };
  const zetony = [{ P: { x: 6, y: 5, w: 1, h: 1 } }, { P: { x: 4, y: 4, w: 1, h: 1 } }, { P: { x: 8, y: 5, w: 1, h: 1 } }];
  assert.deepEqual(celeOdrzucenia(A, zetony, siatka), [zetony[0], zetony[1]]);
  const pola = [{ x: 0, y: 0, w: 1, h: 1 }, { x: 1, y: 0, w: 1, h: 1 }, { x: 2, y: 0, w: 1, h: 1 }];
  const inne = [{ x: 1, y: 0, w: 1, h: 1 }, { x: 0, y: 0, w: 1, h: 1 }, { x: 1, y: 1, w: 1, h: 1 }];
  // Pole startu się nie liczy, a pole obok drogi to nie Przemknięcie.
  assert.deepEqual(przemykaniNaDrodze(pola, inne, siatka), [0]);
  const pierwszy = nowiDlaMirazu(null, "w|1", ["A", "B", "A"]);
  assert.deepEqual(pierwszy, { nowi: ["A", "B"], zapis: { runda: "w|1", cele: ["A", "B"] } });
  assert.deepEqual(nowiDlaMirazu(pierwszy.zapis, "w|1", ["A", "C"]).nowi, ["C"]);
  assert.deepEqual(nowiDlaMirazu(pierwszy.zapis, "w|2", ["A"]).nowi, ["A"]);
});

test("treść: skrypty na poziomach, Klucznik, Litania Nadchodzącego Gniewu i Redest", () => {
  assert.ok(skryptyTypu("archetypy/lotr/rzezimieszek.md", 2).includes("miraz"));
  assert.ok(skryptyTypu("archetypy/mag/granatowi-magowie.md", 7).includes("odrzuceniePchnieciem"));
  assert.ok(skryptyTypu("archetypy/herold/wichrzyciel.md", 8).includes("polaczenie"));
  const mazari = tresc("archetypy/alchemik/mazari.md");
  assert.ok(JSON.stringify(mazari.system).includes("\"skrypt\":\"marszOgnia\""));
  assert.equal(tresc("bron/artefakty/klucznik.md").system.skrypt, "klucznik");
  const litania = tresc("wiara/litanie-uswiecenia/litania-nadchodzacego-gniewu.md");
  assert.deepEqual(litania.system.czasowy.efekty.map(e => [e.rodzaj, e.atak, e.gdy]), [["reakcja", "okazyjny", "poSzarzy"]]);
  assert.ok(MOMENTY_SKUTKOW.includes("koniecTuryEfektuBezRuchu") && MOMENTY_EFEKTU.includes("koniecTuryEfektuBezRuchu"));
  const redest = tresc("receptury/mikstury/redest.md");
  assert.deepEqual(skutkiDoFlagi(redest.system.skutkiObszaru), { koniecTuryEfektuBezRuchu: [{ stan: "rozkojarzenie", poziom: 1, tury: 1 }] });
});
