// Akcje i reakcje w pamięci walki: czyste reguły i nowe warunki pamięci.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { dokument, rozbierz } from "../tools/pola.mjs";
import {
  zdarzenieReakcji, zdarzenieReakcjiAtaku, zdarzenieOkazjiBroni, zdarzenieAtakuBroni, limitAtakowBronia, bezLimituOkazji, darmowaOkazjaPozaLimitem, kluczDzialania, warunekWyboru, prowokacjaRuchu, prowokacjaPrzeladowania, polaDrogi,
  metryWRundzie, dodajMetry, przedmiotyDobycia, limitDobycia, ruchJakoDzialanie, DZIALANIE_RUCHU
} from "../module/rules/zdarzenia-akcji.mjs";
import { ileZdarzen, warunekPamieci, zapiszZdarzenia, stanPamieci, potrzebujePamieci, zdarzenieUzycia } from "../module/rules/pamiec.mjs";
import { ulgiKosztu } from "../module/rules/ulgi.mjs";
import { wierszeWynikuAtaku } from "../module/rules/skrypty.mjs";
import { zdolnosciPostaci } from "../module/rules/zdolnosci.mjs";
import { efektyAtutow, limitCelowAtaku } from "../module/rules/atuty.mjs";
import { WARUNKI_GDY, LICZNIKI_ZDARZEN, SKRYPTY_ATUTOW, DARMOWE_DZIALANIA, WYWOLANIA } from "../module/config.mjs";

const czytaj = plik => fs.readFileSync(new URL(`../content/${plik}`, import.meta.url), "utf8");
const klucze = { tura: "t1", runda: "r1", wlasna: "t1" };
const zapisz = (...listy) => listy.reduce((p, z) => zapiszZdarzenia(p, z, klucze), { walka: "w" });

test("zdarzenia reakcji i Ataku Okazyjnego bronią", () => {
  assert.equal(zdarzenieReakcji("  Unik "), "reakcja:unik");
  assert.equal(zdarzenieReakcjiAtaku(true, "Kontra"), "reakcja:atak okazyjny");
  assert.equal(zdarzenieReakcjiAtaku(false, "Bycza Szarża"), "reakcja:bycza szarża");
  assert.equal(zdarzenieReakcjiAtaku(false, ""), "reakcja:atak");
  assert.equal(zdarzenieOkazjiBroni("abc"), "atakOkazyjny@abc");
  assert.equal(zdarzenieOkazjiBroni(""), "atakOkazyjny@bezBroni");
});

test("limit akcji Ataku jedną bronią w turze: tylko ciosy bronią białą", () => {
  const wrecz = { wrecz: true };
  assert.equal(limitAtakowBronia({ atakiNaTure: 1 }, wrecz), 1);
  assert.equal(limitAtakowBronia({}, wrecz), 1, "broń sprzed pola");
  assert.equal(limitAtakowBronia({ atakiNaTure: 1, amunicja: 5 }, wrecz), 5, "5 noży w jednym wpisie");
  assert.equal(limitAtakowBronia({ atakiNaTure: 1 }, { wrecz: false }), Infinity, "strzał i rzut");
  assert.equal(limitAtakowBronia(null, wrecz), Infinity, "bez broni");
  assert.equal(limitAtakowBronia({ bezBroni: true }, wrecz), Infinity, "Pięści");
  assert.equal(limitAtakowBronia({ naturalna: true }, wrecz), Infinity, "Kły");
  assert.equal(limitAtakowBronia({ rzut: { rodzaj: "oliwa" } }, wrecz), Infinity, "Podpalenie Oliwą");
  assert.equal(limitAtakowBronia({ atakiNaTure: 1 }, { wrecz: true, bestia: true }), Infinity);
  const lapka = dokument("bron/artefakty/prawa-lapka.md", rozbierz(czytaj("bron/artefakty/prawa-lapka.md")));
  assert.equal(limitAtakowBronia(lapka.system, wrecz), 2);
});

test("limit Ataków Okazyjnych jedną bronią znoszą Mam cię!, Prawo Róży i przycisk Szkoły Sowy", () => {
  const efekty = plik => efektyAtutow([{ name: rozbierz(czytaj(plik)).dane?.nazwa ?? "Prawo Róży", ...dokument(plik, rozbierz(czytaj(plik))) }]);
  assert.equal(bezLimituOkazji({}), false);
  assert.equal(bezLimituOkazji({ skrypty: [{ skrypt: "mamCie" }] }), true);
  assert.equal(bezLimituOkazji({ efekty: efekty("atuty/szkoly-fechtunku/prawo-rozy.md") }), true);
  const sowa = efekty("atuty/szkoly-fechtunku/szkola-sowy.md");
  assert.equal(bezLimituOkazji({ efekty: sowa }), false, "zwykły Atak Okazyjny");
  assert.equal(bezLimituOkazji({ efekty: sowa, zdolnosc: sowa[0].nazwa }), true, "drugi z przycisku");
});

test("darmowy Atak Okazyjny z Litanii Walki z Olbrzymami nie wlicza się do limitu", () => {
  const plik = "wiara/litanie-uswiecenia/litania-walki-z-olbrzymami.md";
  const { skrypty } = dokument(plik, rozbierz(czytaj(plik))).system.czasowy;
  const o = { skrypty: skrypty.map(skrypt => ({ skrypt })), koszt: "darmowa", okazyjny: true };
  assert.equal(darmowaOkazjaPozaLimitem(o), true);
  assert.equal(darmowaOkazjaPozaLimitem({ ...o, koszt: "reakcja" }), false, "zwykły Atak Okazyjny ma limit");
  assert.equal(darmowaOkazjaPozaLimitem({ ...o, skrypty: [] }), false, "darmowy z innego źródła ma limit");
  assert.equal(darmowaOkazjaPozaLimitem({ ...o, okazyjny: false }), false);
});

test("ataki jedną bronią liczą się w turze, a nowa tura zaczyna od zera", () => {
  const p = zapisz(["atak", zdarzenieAtakuBroni("miecz")], ["atak", zdarzenieAtakuBroni("noz")]);
  assert.equal(ileZdarzen(p, zdarzenieAtakuBroni("miecz"), "tura", klucze), 1);
  assert.equal(ileZdarzen(p, zdarzenieAtakuBroni("miecz"), "tura", { ...klucze, tura: "t2", wlasna: "t2" }), 0);
});

test("kluczDzialania: reakcja, potem działanie, potem użycie pozycji", () => {
  assert.equal(kluczDzialania(["atak", "atakOkazyjny", "reakcja:atak okazyjny", "uzycie:kontra"]), "reakcja:atak okazyjny");
  assert.equal(kluczDzialania(["atak", "uzycie:grad ciosów", "atak@x"]), "atak");
  assert.equal(kluczDzialania(["zdolnosc:pomocna dłoń", "uzycie:interakcja"]), "uzycie:interakcja");
  assert.equal(kluczDzialania(["trafienie@x"]), null);
  assert.equal(kluczDzialania([]), null);
});

test("warunekWyboru: akcja z nazwy atutu (Komendy Bojowe)", () => {
  const w = WARUNKI_GDY.poWybranejAkcji.pamiec;
  assert.deepEqual(warunekWyboru(w, "Komendy Bojowe (Celowanie)"), { okres: "tura", po: "uzycie:celowanie" });
  assert.deepEqual(warunekWyboru(w, "Komendy Bojowe (przeładowanie)"), { okres: "tura", po: "przeladowanie" });
  assert.equal(warunekWyboru(w, "Komendy Bojowe"), null);
  assert.equal(warunekWyboru(w, "Komendy Bojowe (Ruch)"), null);
});

test("ulga Komend Bojowych działa sama po wybranej akcji, raz", () => {
  const efekty = [{ rodzaj: "ulga", cel: "komenda", koszt: "darmowa", okres: "tura", zawsze: false, gdy: "poWybranejAkcji", zrodlo: "Komendy Bojowe (Zasłona)" }];
  const co = [{ cel: "komenda" }];
  const war = pamiec => (w, przed) => warunekPamieci(pamiec, klucze, w, przed);
  assert.equal(ulgiKosztu(efekty, co, "akcja", () => 0, war(zapisz(["uzycie:ruch"])))[0].auto, false);
  assert.equal(ulgiKosztu(efekty, co, "akcja", () => 0, war(zapisz(["zaslona"])))[0].auto, true);
  // Po Komendzie warunek się kończy, aż do następnej Zasłony.
  assert.equal(ulgiKosztu(efekty, co, "akcja", () => 0, war(zapisz(["zaslona"], ["komenda"])))[0].auto, false);
  // Bez akcji w nazwie: zawsze do zaznaczenia.
  const bez = [{ ...efekty[0], zrodlo: "Komendy Bojowe" }];
  assert.equal(ulgiKosztu(bez, co, "akcja", () => 0, war(zapisz(["zaslona"])))[0].warunkowa, true);
});

test("warunekPamieci: lista zdarzeń, min i powtórzenie", () => {
  // Lista: dowolne z nich (Płynny Ruch po Dobyciu albo Zgarnięciu).
  const poDobyciu = WARUNKI_GDY.poDobyciu.pamiec;
  assert.equal(warunekPamieci(zapisz(["uzycie:zgarnięcie"]), klucze, poDobyciu), true);
  assert.equal(warunekPamieci(zapisz(["uzycie:ruch"]), klucze, poDobyciu), false);
  // Pozycja darmowa kończy warunek, nowe Dobycie go przywraca.
  assert.equal(warunekPamieci(zapisz(["uzycie:dobycie"], ["uzycie:płynny ruch"]), klucze, poDobyciu, ["uzycie:płynny ruch"]), false);
  assert.equal(warunekPamieci(zapisz(["uzycie:dobycie"], ["uzycie:płynny ruch"], ["uzycie:dobycie"]), klucze, poDobyciu, ["uzycie:płynny ruch"]), true);
  // min: Postawa Róży drugi raz.
  const roza = WARUNKI_GDY.drugaPostawaRozy.pamiec;
  assert.equal(warunekPamieci(zapisz(["uzycie:postawa róży"]), klucze, roza), false);
  assert.equal(warunekPamieci(zapisz(["uzycie:postawa róży"], ["uzycie:postawa róży"]), klucze, roza), true);
  // Powtórzenie: dwie takie same reakcje (Sowia Strategia), a nie dwie różne.
  const sowia = WARUNKI_GDY.dwieTakieSameReakcje.pamiec;
  assert.equal(warunekPamieci(zapisz(["reakcja:unik"], ["reakcja:parowanie"]), klucze, sowia), false);
  assert.equal(warunekPamieci(zapisz(["reakcja:unik"], ["reakcja:parowanie"], ["reakcja:unik"]), klucze, sowia), true);
  const przed = ["uzycie:sowia strategia: podstawowy ruch"];
  assert.equal(warunekPamieci(zapisz(["reakcja:unik"], ["reakcja:unik"], przed), klucze, sowia, przed), false);
  // Przed: Morderczy Taniec do pierwszego Ataku Okazyjnego po Łabędzim Tańcu.
  const taniec = WARUNKI_GDY.poLabedzimTancu.pamiec;
  assert.equal(warunekPamieci(zapisz(["uzycie:łabędzi taniec"]), klucze, taniec), true);
  assert.equal(warunekPamieci(zapisz(["uzycie:łabędzi taniec"], ["atak", "atakOkazyjny"]), klucze, taniec), false);
  // Kombinacja liczy też Z Bara!
  assert.equal(warunekPamieci(zapisz(["uzycie:z bara!"]), klucze, WARUNKI_GDY.brudneSztuczkiWRundzie.pamiec), true);
  // Warunek z wyborem bez nazwy atutu nie jest spełniony sam (stan karty).
  assert.equal(stanPamieci(zapisz(["zaslona"]), klucze).spelnione.poWybranejAkcji, false);
});

test("prowokacjaRuchu: ruch w zasięgu i wyjście, wejście tylko z Mam cię!", () => {
  assert.equal(prowokacjaRuchu([true, true]), "ruch");
  assert.equal(prowokacjaRuchu([true, false]), "wyjscie");
  assert.equal(prowokacjaRuchu([false, true]), null);
  assert.equal(prowokacjaRuchu([false, true], { wejscie: true }), "wejscie");
  assert.equal(prowokacjaRuchu([false, false, false], { wejscie: true }), null);
  // Wejście, a potem ruch w zasięgu: prowokuje już bez Mam cię!
  assert.equal(prowokacjaRuchu([false, true, true]), "ruch");
  assert.equal(prowokacjaRuchu([true]), null);
});

test("prowokacjaPrzeladowania: prowokuje, chyba że postać ma Bezpieczne Ładowanie", () => {
  assert.deepEqual(prowokacjaPrzeladowania([]), { prowokuje: true, zrodla: [] });
  assert.deepEqual(prowokacjaPrzeladowania([{ skrypt: "bezpieczneLadowanie", zrodlo: "Bezpieczne Ładowanie" }]),
    { prowokuje: false, zrodla: ["Bezpieczne Ładowanie"] });
  // Zdolności Inkantacji i nieznane skrypty nic nie zmieniają.
  assert.equal(prowokacjaPrzeladowania([{ skrypt: "swiadomaInkantacja", zrodlo: "x" }, { skrypt: "nieznany" }]).prowokuje, true);
});

test("Przeładowanie: skrypty na swoich poziomach i teksty karty", () => {
  const wczytaj = p => fs.readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
  const poziom = (p, nr) => dokument(p, rozbierz(wczytaj(`content/${p}`))).system.poziomy[nr - 1];
  assert.equal(poziom("archetypy/strzelec/_archetyp.md", 7).skrypt, "bezpieczneLadowanie");
  assert.equal(poziom("archetypy/strzelec/_archetyp.md", 8).skrypt, "naPrzestrzal");
  assert.equal(poziom("archetypy/strzelec/zwiadowca.md", 5).skrypt, "przeladowanieWBiegu");
  assert.equal(poziom("archetypy/strzelec/zwiadowca.md", 5).efekty[0].cel, "przeladowanie");
  const { EL } = JSON.parse(wczytaj("lang/pl.json"));
  for (const k of ["okazjaObok", "okazjaObokStartu", "okazjaProwokuje", "okazjaWykluczona"]) assert.ok(EL.Bron[k], k);
  for (const k of ["bezpieczneLadowanie", "przeladowanieWBiegu"]) {
    assert.ok(SKRYPTY_ATUTOW[k], k);
    assert.ok(EL.Atut.skrypty[k], k);
  }
});

test("polaDrogi: kolejne różne pola", () => {
  assert.deepEqual(polaDrogi([{ x: 0, y: 0 }, { x: 0.4, y: 0 }, { x: 0.6, y: 0 }, { x: 1, y: 0 }, { x: 2.2, y: 1 }]),
    [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 1 }]);
  assert.deepEqual(polaDrogi([]), []);
});

test("metry rundy: tylko ta sama runda, dodawanie", () => {
  assert.equal(metryWRundzie({ runda: "r1", metry: 4 }, "r1"), 4);
  assert.equal(metryWRundzie({ runda: "r0", metry: 4 }, "r1"), 0);
  assert.equal(metryWRundzie(undefined, "r1"), 0);
  assert.deepEqual(dodajMetry({ runda: "r1", metry: 4 }, "r1", 1.55), { runda: "r1", metry: 5.6 });
  assert.deepEqual(dodajMetry({ runda: "r0", metry: 4 }, "r1", 3), { runda: "r1", metry: 3 });
  assert.equal(LICZNIKI_ZDARZEN.metryRunda.postac, "metryRunda");
});

test("Dobycie: broń i tarcze, pole w ręku, limit", () => {
  const items = [
    { id: "a", name: "Miecz", type: "bron", system: { zalozona: true } },
    { id: "b", name: "Pięści", type: "bron", system: { bezBroni: true } },
    { id: "c", name: "Kły", type: "bron", system: { naturalna: true } },
    { id: "d", name: "Puklerz", type: "tarcza", system: { uzywana: false } },
    { id: "e", name: "Lina", type: "przedmiot", system: {} }
  ];
  assert.deepEqual(przedmiotyDobycia(items), [
    { id: "a", nazwa: "Miecz", zalozona: true, pole: "zalozona", gdzie: "uzbrojenie" },
    { id: "d", nazwa: "Puklerz", zalozona: false, pole: "uzywana", gdzie: "uzbrojenie" }
  ]);
  assert.equal(limitDobycia(false), 1);
  assert.equal(limitDobycia(true), 2);
});

test("okno ataku: Z Bara! zaznaczone, obrażenia broni zostają", () => {
  const zBara = wierszeWynikuAtaku([], { skrypt: "zBara", nazwa: "Z Bara!" }, { obrazeniaBroni: 1, bezBroni: true });
  assert.equal(zBara.length, 1);
  assert.equal(zBara[0].aktywne, true);
  assert.equal(zBara[0].odrzucenie, true);
  assert.equal(zBara[0].zerujBron, undefined);
  assert.equal(zBara[0].premiaBroni, undefined);
});

test("lista akcji: warunek pozycji „darmowe” i „reakcja”, Mignięcie, Dobycie", () => {
  const item = { id: "i1", type: "cecha", name: "Morderczy Taniec", system: { opis: "", efekty: [
    { rodzaj: "darmowe", cel: "atakOkazyjny", gdy: "poLabedzimTancu" },
    { rodzaj: "reakcja", cel: "", nazwa: "Postawa Sowy: Atak Okazyjny", atak: "okazyjny", gdy: "postawaSowy" },
    { rodzaj: "darmowe", cel: "jakUnik", nazwa: "Mignięcie" }
  ] } };
  const lista = zdolnosciPostaci({ items: [item] });
  assert.equal(lista.find(z => z.nazwa === "Morderczy Taniec").gdy, "poLabedzimTancu");
  assert.equal(lista.find(z => z.nazwa === "Postawa Sowy: Atak Okazyjny").gdy, "postawaSowy");
  const mig = lista.find(z => z.nazwa === "Mignięcie");
  assert.equal(mig.wywolanie, "jakUnik");
  assert.equal(mig.koszt.rodzaj, "darmowa");
  assert.equal(mig.gdy, undefined);
  assert.equal(DARMOWE_DZIALANIA.jakUnik.wywolanie, "jakUnik");
  assert.ok(WYWOLANIA.dobycie && WYWOLANIA.jakUnik);
  // Pozycja z warunkiem wymaga zapisu pamięci.
  assert.equal(potrzebujePamieci(item.system.efekty, []), true);
});

test("Akcja Dodatkowa bestii z atakiem: koszt reakcji to atak za Reakcję, obszar bez limitu celów", () => {
  const bestia = (kosztAkcji, skrypt) => ({ id: "b1", type: "cecha", name: "Cecha", system: { rodzaj: "akcja", kosztAkcji, skrypt, opis: "", efekty: [] } });
  const szarza = zdolnosciPostaci({ items: [bestia("reakcja", "atakZAkcji")] }).find(z => z.nazwa === "Cecha");
  assert.equal(szarza.wywolanie, "atakZaReakcje");
  const wzbicie = zdolnosciPostaci({ items: [bestia("akcja Ruchu", "atakObszarowyZAkcji")] }).find(z => z.nazwa === "Cecha");
  assert.equal(wzbicie.wywolanie, "atak");
  assert.equal(limitCelowAtaku({ zamach: false, efekty: [], skrypt: "atakObszarowyZAkcji" }), Infinity);
  for (const k of ["rozmycie", "wojskowePrzygotowanie", "mamCie", "brudnaSztuczkaAtakiem", "zBara", "stadoHyzar", "postawaSowy",
    "nadpobudliwosc", "podwojneDobycie", "atakZAkcji", "atakObszarowyZAkcji"]) assert.ok(SKRYPTY_ATUTOW[k], k);
  assert.deepEqual(SKRYPTY_ATUTOW.rozmycie.przygotowanie, { zdarzenie: "uzycie:gra cieni" });
});

test("Nadpobudliwość: przesunięcie żetonu we własnej turze to Ruch i przerywa serię", () => {
  assert.equal(DZIALANIE_RUCHU, zdarzenieUzycia("Ruch"), "ten sam zapis co przycisk Ruch");
  assert.equal(kluczDzialania([DZIALANIE_RUCHU]), DZIALANIE_RUCHU);
  assert.equal(ruchJakoDzialanie({ nadpobudliwosc: true, wlasnaTura: true, ostatnie: "atak" }), true, "atak, ruch: kolejny atak bez kary");
  assert.equal(ruchJakoDzialanie({ nadpobudliwosc: true, wlasnaTura: false, ostatnie: "atak" }), false, "ruch w cudzej turze (Odrzucenie)");
  assert.equal(ruchJakoDzialanie({ nadpobudliwosc: false, wlasnaTura: true, ostatnie: "atak" }), false, "bez atutu nic");
  assert.equal(ruchJakoDzialanie({ nadpobudliwosc: true, wlasnaTura: true, ostatnie: DZIALANIE_RUCHU }), false, "już zapisany");
  assert.equal(ruchJakoDzialanie({ nadpobudliwosc: true, wlasnaTura: true }), true, "pierwsze działanie w walce");
});
