// Zdarzenia magii w pamięci walki (docs/LICZENIE-STAN.md, partia 1.1): zdarzenia Inkantacji, kto nie prowokuje nią
// Ataku Okazyjnego, warunki okna zaklęcia, podpowiedzi przy Inkantacji za Reakcję i liczenia zdolności Magów,
// Kapłanów, Guślarzy i Czarowników.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import {
  zdarzeniaInkantacji, WARUNEK_UKRYCIA, prowokacjaInkantacji, warunkiZaklecia, uwagiReakcjiInkantacji, pasujePoSlowie,
  powtorzeniCele, dopiszAlokacje, trafieniAlokacja, echoWezwania, jestGuslem, trafieniaProjekcja, intencjaPowalenia,
  wzmocnieniaZInwokacji, obrazeniaWiezow
} from "../module/rules/zdarzenia-magii.mjs";
import {
  zapiszZdarzenia, warunekPamieci, stanPamieci, przygotowaniaZeSkryptow, potrzebujePamieci, kluczTury, kluczRundy,
  ustawWPamieci, zPamieci
} from "../module/rules/pamiec.mjs";
import { WARUNKI_GDY, SKRYPTY_ATUTOW } from "../module/config.mjs";
import { wlaczWarunki } from "../module/rules/atuty.mjs";

const TRESC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const walka = { id: "w", round: 2, turn: 1, started: true };
const klucze = (w = walka) => ({ tura: kluczTury(w), runda: kluczRundy(w) });
const plik = p => dokument(p, rozbierz(fs.readFileSync(path.join(TRESC, p), "utf8")));
const poziom = (p, nr) => plik(p).system.poziomy[nr - 1];
const s = (skrypt, zrodlo = skrypt) => ({ skrypt, zrodlo });

test("zdarzenia Inkantacji: forma, rodzaj słowa i grupa, Wezwanie, Dzika Magia, rodzaj zaklęcia, przeciwnik obok", () => {
  assert.deepEqual(zdarzeniaInkantacji({ forma: "arkana", rodzaj: "projekcja", grupa: "slowa-wzrostu", rodzajZaklecia: "wzrostu" }),
    ["inkantacja", "inkantacja:arkana", "slowo:projekcja", "slowo:slowa-wzrostu", "zaklecie:wzrostu"]);
  assert.deepEqual(zdarzeniaInkantacji({ forma: "wiara", rodzaj: "blogoslawienstwo" }),
    ["inkantacja", "inkantacja:wiara", "wezwanie", "wezwanie:blogoslawienstwo"]);
  assert.deepEqual(zdarzeniaInkantacji({ forma: "wiara", rodzaj: "doksologia" }), ["inkantacja", "inkantacja:wiara", "wiara:doksologia"]);
  assert.deepEqual(zdarzeniaInkantacji({ forma: "emocje", rodzaj: "skupienie", obokPrzeciwnika: true }),
    ["inkantacja", "inkantacja:emocje", "emocje:skupienie", "inkantacjaObokPrzeciwnika"]);
  assert.deepEqual(zdarzeniaInkantacji({ forma: "proste" }), ["inkantacja", "inkantacja:proste"]);
});

test("Atak Okazyjny za Inkantację: Świadoma Inkantacja, Szkolenie Bojowe, Pierwsza Emocja, Ukrycie, Inwokacja, Szybkie Czarowanie", () => {
  assert.deepEqual(prowokacjaInkantacji([], { rodzaj: "projekcja" }), { prowokuje: true, zrodla: [], przedOkazja: "" });
  assert.equal(prowokacjaInkantacji([s("swiadomaInkantacja", "Świadoma Inkantacja")]).prowokuje, false);
  assert.deepEqual(prowokacjaInkantacji([s("szkolenieBojowe", "Szkolenie Bojowe")]).zrodla, ["Szkolenie Bojowe"]);
  // Pierwsza Emocja: tylko Skupienie i Wyładowanie wybranej emocji (także jako składnika złożonej).
  const dziki = [s("pierwszaEmocja", "Pierwsza Emocja")];
  assert.equal(prowokacjaInkantacji(dziki, { rodzaj: "skupienie", grupy: ["skupienie", "gniew"], pierwszaEmocja: "gniew" }).prowokuje, false);
  assert.equal(prowokacjaInkantacji(dziki, { rodzaj: "wyladowanie", grupy: ["wyladowanie", "furia", "gniew", "radosc"], pierwszaEmocja: "gniew" }).prowokuje, false);
  assert.equal(prowokacjaInkantacji(dziki, { rodzaj: "skupienie", grupy: ["skupienie", "strach"], pierwszaEmocja: "gniew" }).prowokuje, true);
  assert.equal(prowokacjaInkantacji(dziki, { rodzaj: "piesn", grupy: ["piesn", "gniew"], pierwszaEmocja: "gniew" }).prowokuje, true);
  assert.equal(prowokacjaInkantacji(dziki, { rodzaj: "skupienie", grupy: ["skupienie", "gniew"], pierwszaEmocja: "" }).prowokuje, true);
  // Ukryta Inkantacja tylko po Ukryciu; Inwokacja Bojowa tylko przy Wezwaniu.
  const roza = [s("ukrytaInkantacja", "Ukryta Inkantacja")];
  assert.equal(prowokacjaInkantacji(roza, { ukrycie: false }).prowokuje, true);
  assert.equal(prowokacjaInkantacji(roza, { ukrycie: true }).prowokuje, false);
  assert.equal(prowokacjaInkantacji([], { rodzaj: "przeklenstwo", litaniaBezOkazji: "Inwokacja Bojowa" }).prowokuje, false);
  assert.equal(prowokacjaInkantacji([], { rodzaj: "inwokacja", litaniaBezOkazji: "Inwokacja Bojowa" }).prowokuje, true);
  const szybkie = prowokacjaInkantacji([s("szybkieCzarowanie", "Szybkie Czarowanie")]);
  assert.deepEqual([szybkie.prowokuje, szybkie.przedOkazja], [true, "Szybkie Czarowanie"]);
  // Nieznany skrypt nic nie zmienia.
  assert.equal(prowokacjaInkantacji([s("nieznany")]).prowokuje, true);
});

test("Ukryta Inkantacja: Ukrycie w tej turze bez Inkantacji po nim", () => {
  const k = klucze();
  let p = zapiszZdarzenia({ walka: "w" }, ["uzycie:ukrycie"], k);
  assert.equal(warunekPamieci(p, k, WARUNEK_UKRYCIA), true);
  p = zapiszZdarzenia(p, ["inkantacja"], k);
  assert.equal(warunekPamieci(p, k, WARUNEK_UKRYCIA), false);
  p = zapiszZdarzenia(p, ["uzycie:ukrycie"], k);
  assert.equal(warunekPamieci(p, k, WARUNEK_UKRYCIA), true);
  // Nowa tura: Ukrycie z poprzedniej się nie liczy.
  assert.equal(warunekPamieci(p, klucze({ ...walka, turn: 2 }), WARUNEK_UKRYCIA), false);
});

test("Ciągłość Inkantacji: warunek „drugaInkantacjaWRundzie” po jednej Inkantacji w rundzie, w innej turze też", () => {
  const k = klucze();
  assert.equal(stanPamieci({ walka: "w" }, k).spelnione.drugaInkantacjaWRundzie, false);
  const p = zapiszZdarzenia({ walka: "w" }, ["inkantacja"], k);
  const k2 = klucze({ ...walka, turn: 3 });
  assert.equal(stanPamieci(p, k2).spelnione.drugaInkantacjaWRundzie, true);
  assert.equal(stanPamieci(zapiszZdarzenia(p, ["inkantacja"], k), k).spelnione.drugaInkantacjaWRundzie, false);
  assert.equal(stanPamieci(p, klucze({ ...walka, round: 3 })).spelnione.drugaInkantacjaWRundzie, false);
  assert.equal(potrzebujePamieci([{ rodzaj: "inkantacja", cel: "bezKoncentracji", zawsze: false, gdy: "drugaInkantacjaWRundzie" }]), true);
});

test("Pierwsza Emocja: warunek okna zaklęcia z grup zaklęcia i wybranej emocji", () => {
  assert.equal(WARUNKI_GDY.pierwszaEmocja.zaklecie, true);
  assert.deepEqual(warunkiZaklecia({ grupy: ["wyladowanie", "gniew"] }, { pierwszaEmocja: "gniew" }), { pierwszaEmocja: true });
  assert.deepEqual(warunkiZaklecia({ grupy: ["wyladowanie", "strach"] }, { pierwszaEmocja: "gniew" }), { pierwszaEmocja: false });
  assert.deepEqual(warunkiZaklecia({ grupy: ["wyladowanie", "gniew"] }, {}), { pierwszaEmocja: false });
  const e = { rodzaj: "pula", cel: "magia", wartosc: 2, zawsze: false, gdy: "pierwszaEmocja" };
  assert.equal(wlaczWarunki([e], warunkiZaklecia({ grupy: ["wyladowanie", "gniew"] }, { pierwszaEmocja: "gniew" }))[0].zawsze, true);
});

test("„jak Przygotowanie”: Nowa Forma, Taktyka Magiczna, Spokój Lasu, Domknięcie, Szkolenie Bojowe od 7 poziomu Maga", () => {
  const k = klucze();
  const jak = (skrypt, zdarzenia, razy = 1, poziomy = {}) => {
    let p = { walka: "w" };
    let wynik = [];
    for (let i = 0; i < razy; i++) {
      p = zapiszZdarzenia(p, zdarzenia, k);
      wynik = przygotowaniaZeSkryptow([s(skrypt)], zdarzenia, p, k, poziomy);
    }
    return wynik.length > 0;
  };
  assert.equal(jak("nowaForma", ["slowo:projekcja"], 1), false);
  assert.equal(jak("nowaForma", ["slowo:projekcja"], 2), true);
  assert.equal(jak("nowaForma", ["slowo:projekcja"], 3), false);
  assert.equal(jak("taktykaMagiczna", ["wyzwolenieFormuly"], 2), true);
  assert.equal(jak("spokojLasu", ["zaklecie:wzrostu"], 2), true);
  assert.equal(jak("domkniecie", ["koniecFormuly"], 1), true);
  assert.equal(jak("szkolenieBojowe", ["inkantacjaObokPrzeciwnika"], 2, { Mag: 6 }), false);
  assert.equal(jak("szkolenieBojowe", ["inkantacjaObokPrzeciwnika"], 2, { Mag: 7 }), true);
  assert.equal(jak("szkolenieBojowe", ["inkantacjaObokPrzeciwnika"], 2), false);
});

test("podpowiedzi przy Inkantacji za Reakcję", () => {
  const u = (skrypty, o) => uwagiReakcjiInkantacji(skrypty, { koszt: "reakcja", ...o }).map(x => x.klucz);
  assert.deepEqual(uwagiReakcjiInkantacji([s("blyskawiczneInkantacje")], { koszt: "akcja", inkantacjeTura: 0 }), []);
  assert.deepEqual(u([s("blyskawiczneInkantacje")], { inkantacjeTura: 1 }), ["EL.ZdarzeniaMagii.blyskawiczneNie"]);
  assert.deepEqual(u([s("blyskawiczneInkantacje")], { inkantacjeTura: 2 }), ["EL.ZdarzeniaMagii.blyskawiczneTak"]);
  assert.deepEqual(u([s("namacalneIluzje")], { grupa: "slowa-zywiolow", formula: "Pusta Formuła" }), ["EL.ZdarzeniaMagii.namacalneTak"]);
  assert.deepEqual(u([s("namacalneIluzje")], { grupa: "slowa-zywiolow", formula: "Podstawowa Formuła" }), ["EL.ZdarzeniaMagii.namacalneNie"]);
  assert.deepEqual(u([s("namacalneIluzje")], { grupa: "slowa-kontroli", formula: "Pusta Formuła" }), []);
  assert.deepEqual(u([s("ostatniRozkaz")], { grupa: "slowa-rozkazu", wyzwoleniaTura: 1 }), ["EL.ZdarzeniaMagii.rozkazTak"]);
  assert.deepEqual(u([s("ostatniRozkaz")], { grupa: "slowa-rozkazu", wyzwoleniaTura: 0 }), ["EL.ZdarzeniaMagii.rozkazNie"]);
  const p = uwagiReakcjiInkantacji([s("podtrzymanieZludzen", "PZ")], { koszt: "reakcja", nazwa: "Podtrzymanie", iluzje: ["Zjawa", "Mgła"] });
  assert.deepEqual(p, [{ klucz: "EL.ZdarzeniaMagii.podtrzymanieTak", dane: { zrodlo: "PZ", iluzje: "Zjawa, Mgła" } }]);
});

test("Wodne Oko: słowo tylko po Spojrzeniu albo Wizji", () => {
  assert.equal(pasujePoSlowie([], ""), true);
  assert.equal(pasujePoSlowie(["Spojrzenie", "Wizja"], "wizja"), true);
  assert.equal(pasujePoSlowie(["Spojrzenie", "Wizja"], "Ogień"), false);
  assert.equal(pasujePoSlowie(["Spojrzenie", "Wizja"], ""), false);
});

test("Formuła Bryzara: cele Alokacji tej formuły w tej turze", () => {
  let z = dopiszAlokacje(undefined, { tura: "t1", formula: "f", cele: [{ aktor: "a", nazwa: "A" }] });
  z = dopiszAlokacje(z, { tura: "t1", formula: "f", cele: [{ aktor: "b", nazwa: "B" }, { aktor: "a", nazwa: "A" }] });
  assert.deepEqual(z, { tura: "t1", formula: "f", cele: ["a", "b"] });
  assert.deepEqual(powtorzeniCele([{ aktor: "b", nazwa: "B" }, { aktor: "c", nazwa: "C" }], trafieniAlokacja(z, { tura: "t1", formula: "f" })), ["B"]);
  assert.deepEqual(trafieniAlokacja(z, { tura: "t2", formula: "f" }), []);
  assert.deepEqual(trafieniAlokacja(z, { tura: "t1", formula: "g" }), []);
  assert.deepEqual(dopiszAlokacje(z, { tura: "t2", formula: "f", cele: [] }).cele, []);
});

test("Echo: dwa różne Gusła i ostatnie Wezwanie; które pozycje to Gusła", () => {
  const w = { przedmiot: "id1", nazwa: "Klątwa" };
  assert.equal(echoWezwania(["Piętno", "Piętno"], w), null);
  assert.equal(echoWezwania(["Piętno", "Fałszywa Nuta"], w), w);
  assert.equal(echoWezwania(["Piętno", "Fałszywa Nuta"], null), null);
  assert.equal(jestGuslem({ nazwa: "Gusła" }), true);
  assert.equal(jestGuslem({ nazwa: "Piętno", koszt: { rodzaj: "reakcja", nazwa: "Guseł", tekst: "reakcja Guseł" } }), true);
  assert.equal(jestGuslem({ nazwa: "Przeklęty Plon", koszt: { rodzaj: "akcja", nazwa: "Guseł", tekst: "akcja Guseł" } }), true);
  assert.equal(jestGuslem({ nazwa: "Unik", koszt: { rodzaj: "reakcja", nazwa: "", tekst: "reakcja" } }), false);
});

test("Siła Pływu: druga Projekcja w turze na tym samym celu", () => {
  const a = { aktor: "a", nazwa: "A" }, b = { aktor: "b", nazwa: "B" };
  let r = trafieniaProjekcja(undefined, { tura: "t1", cele: [a] });
  assert.deepEqual(r.drugie, []);
  r = trafieniaProjekcja(r.zapis, { tura: "t1", cele: [a, b] });
  assert.deepEqual(r.drugie, [a]);
  r = trafieniaProjekcja(r.zapis, { tura: "t1", cele: [a] });
  assert.deepEqual(r.drugie, []);
  assert.deepEqual(trafieniaProjekcja(r.zapis, { tura: "t2", cele: [a] }).drugie, []);
});

test("Powalenie, Inwokacja Bojowa i Zaciskające się więzy", () => {
  assert.equal(intencjaPowalenia("Przyciągnięcie"), true);
  assert.equal(intencjaPowalenia("chwyt"), false);
  const litania = { kroki: [{ rodzaj: "inwokacja", wzmocnienia: 2 }, { rodzaj: "blogoslawienstwo", wzmocnienia: 1 }] };
  assert.equal(wzmocnieniaZInwokacji(litania, true), 2);
  assert.equal(wzmocnieniaZInwokacji(litania, false), 0);
  assert.equal(wzmocnieniaZInwokacji(null, true), 0);
  assert.equal(obrazeniaWiezow(3), 3);
  assert.equal(obrazeniaWiezow(undefined), 0);
});

test("pamięć: zapamiętane wartości (ostatnie) i null usuwa klucz", () => {
  let p = ustawWPamieci({ walka: "w" }, { slowo: { nazwa: "Wizja" }, gusla: ["Piętno"] });
  assert.deepEqual(zPamieci(p, "slowo"), { nazwa: "Wizja" });
  p = ustawWPamieci(p, { gusla: null });
  assert.equal(zPamieci(p, "gusla"), undefined);
  assert.equal(ustawWPamieci(null, { a: 1 }), null);
  // Zdarzenia zapisane później nie kasują zapamiętanych wartości.
  p = zapiszZdarzenia(p, ["inkantacja"], klucze());
  assert.deepEqual(zPamieci(p, "slowo"), { nazwa: "Wizja" });
});

test("treść: skrypty, warunki i pola zdarzeń magii na swoich miejscach", () => {
  const skryptPoziomu = (p, nr) => poziom(p, nr).skrypt;
  for (const a of ["czarownik", "guslarz", "kaplan", "mag"]) assert.equal(skryptPoziomu(`archetypy/${a}/_archetyp.md`, 7), "swiadomaInkantacja");
  assert.equal(poziom("archetypy/mag/_archetyp.md", 8).efekty[0].gdy, "drugaInkantacjaWRundzie");
  assert.equal(poziom("archetypy/czarownik/dziki-mag.md", 1).efekty[0].gdy, "pierwszaEmocja");
  assert.equal(skryptPoziomu("archetypy/czarownik/dziki-mag.md", 1), "pierwszaEmocja");
  const oczekiwane = {
    "archetypy/mag/roza-cieni.md": { 1: "ukrytaInkantacja", 5: "ostatniRozkaz" },
    "archetypy/guslarz/lirnik.md": { 5: "echo", 8: "wibrujaceEcho" },
    "archetypy/kaplan/paladyn.md": { 7: "swietyFerwor" },
    "archetypy/mag/blekitne-czarodziejki.md": { 7: "nowaForma", 8: "silaPlywu" },
    "archetypy/mag/fioletowi-magowie.md": { 7: "taktykaMagiczna" },
    "archetypy/mag/granatowi-magowie.md": { 6: "powalenieIntencji" },
    "archetypy/mag/karmazynowi-magowie.md": { 6: "zaciskajaceWiezy", 9: "swobodaDzialania" },
    "archetypy/mag/szarzy-magowie.md": { 2: "podtrzymanieZludzen", 6: "namacalneIluzje" },
    "archetypy/mag/wolni-magowie.md": { 7: "domkniecie", 9: "blyskawiczneInkantacje" },
    "archetypy/mag/zieloni-magowie.md": { 7: "spokojLasu" }
  };
  for (const [p, poziomy] of Object.entries(oczekiwane)) {
    for (const [nr, skrypt] of Object.entries(poziomy)) assert.equal(skryptPoziomu(p, Number(nr)), skrypt, `${p} poziom ${nr}`);
  }
  assert.equal(plik("atuty/szkolenie-bojowe.md").system.skrypt, "szkolenieBojowe");
  assert.equal(plik("atuty/szybkie-czarowanie.md").system.skrypt, "szybkieCzarowanie");
  assert.deepEqual(plik("arkana/slowa-wizji/wodne-oko.md").system.poSlowach, ["Spojrzenie", "Wizja"]);
  const bojowa = plik("wiara/inwokacje/inwokacja-bojowa.md").system;
  assert.deepEqual([bojowa.wezwaniaNaSiebie, bojowa.wezwaniaBezOkazji, bojowa.wzmacniaWezwania], [true, true, true]);
  for (const k of ["swiadomaInkantacja", "szkolenieBojowe", "echo", "silaPlywu"]) assert.ok(SKRYPTY_ATUTOW[k]);
});

test("pola: „gdy” z warunkiem zaklęcia tylko przy efektach magii", () => {
  const tekst = efekt => `---\ntyp: cecha\nnazwa: Próba\nefekty:\n  - ${efekt}\n    zawsze: false\n    gdy: pierwszaEmocja\n---\nOpis.\n`;
  assert.throws(() => dokument("atuty/proba.md", rozbierz(tekst("pula: atak\n    wartosc: 1"))), /inkantowane zaklęcie/);
  assert.doesNotThrow(() => dokument("atuty/proba.md", rozbierz(tekst("pula: magia\n    wartosc: 2"))));
});
