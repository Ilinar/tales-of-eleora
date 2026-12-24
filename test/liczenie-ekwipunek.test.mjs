// Liczenie przez system: ekwipunek, karta postaci i pierwsza tura walki (partia 2.5 w docs/LICZENIE-STAN.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { WARUNKI_GDY, LICZNIKI_ZDARZEN, SKRYPTY_ATUTOW } from "../module/config.mjs";
import { brakujacaSila, warunkiBroni, zdarzeniaMlyna, klucznikWRece } from "../module/rules/bron.mjs";
import { warunekPamieci } from "../module/rules/pamiec.mjs";
import { limitTowarzyszy } from "../module/rules/towarzysze.mjs";
import { dawkiNaBron } from "../module/rules/trucizny.mjs";
import { uwagiReakcjiInkantacji } from "../module/rules/zdarzenia-magii.mjs";
import { wlaczWarunki } from "../module/rules/atuty.mjs";
import { wierszeWynikuAtaku, obrazeniaFizyczne } from "../module/rules/skrypty.mjs";

const TRESC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const wpis = plik => dokument(plik, rozbierz(fs.readFileSync(path.join(TRESC, plik), "utf8")));

test("wymagana Siła artefaktu: brakujące poziomy, bez wymagania 0", () => {
  assert.equal(brakujacaSila(4, 3), 1);
  assert.equal(brakujacaSila(4, 4), 0);
  assert.equal(brakujacaSila(0, 1), 0);
  assert.equal(brakujacaSila(undefined, undefined), 0);
  for (const p of ["biala-harfa", "bialy-luk", "blyskawica", "klucznik", "srebrny-ksiezyc"])
    assert.equal(wpis(`bron/artefakty/${p}.md`).system.wymaganaSila, 4, p);
});

test("efekty broni: Skalpel, Karabela w Ekwipunku, Wąsata tylko założona", () => {
  const skalpel = wpis("bron/niezwykla/skalpel.md").system;
  assert.equal(skalpel.efekty[0].rodzaj, "pula");
  assert.equal(skalpel.efekty[0].cel, "medycyna");
  assert.ok(!skalpel.efektyWRece);
  const wasata = wpis("bron/niezwykla/wasata.md").system;
  assert.equal(wasata.efektyWRece, true);
  assert.equal(wasata.efekty[0].cel, "parowanie");
  assert.equal(wpis("bron/niezwykla/karabela.md").system.efekty[0].cel, "splendor");
});

test("warunki z założonej broni: Szabla, walka wręcz, dwuręczna bez Potężnego Ataku", () => {
  const b = (name, system) => ({ type: "bron", name, system: { zalozona: true, ...system } });
  assert.deepEqual(warunkiBroni([]), { zSzabla: false, walkaWrecz: true, dwurecznaBezPoteznego: false });
  assert.equal(warunkiBroni([b("Wąsata", {})]).zSzabla, true);
  assert.equal(warunkiBroni([b("Szabla", { zalozona: false })]).zSzabla, false);
  assert.equal(warunkiBroni([b("Łuk", { kategoria: "dystansowa" })]).walkaWrecz, false);
  assert.equal(warunkiBroni([b("Miecz dwuręczny", { rodzaje: ["dwureczna"] })]).dwurecznaBezPoteznego, true);
  assert.equal(warunkiBroni([b("Topór", { rodzaje: ["dwureczna"], reakcje: "Potężny Atak: …" })]).dwurecznaBezPoteznego, false);
  for (const k of ["zSzabla", "walkaWrecz", "dwurecznaBezPoteznego", "pierwszaRunda", "turaSojusznika", "mascBezTarczy", "bezSkupionejEmocji"])
    assert.ok(WARUNKI_GDY[k]?.postac, k);
});

test("Kołowrót: atak Szablą i Puklerzem w tej rundzie, w dowolnej kolejności", () => {
  assert.deepEqual(zdarzeniaMlyna("Karabela"), ["atak:mlyn:szabla"]);
  assert.deepEqual(zdarzeniaMlyna("Puklerz"), ["atak:mlyn:puklerz"]);
  assert.deepEqual(zdarzeniaMlyna("Sztylet"), []);
  const klucze = { runda: "w|1", tura: "w|1|0" };
  const pamiec = ile => ({ walka: "w", zdarzenia: { runda: { klucz: "w|1", ile, kolejnosc: {} } } });
  const w = WARUNKI_GDY.kolowrot.pamiec;
  assert.equal(warunekPamieci(pamiec({ "atak:mlyn:szabla": 1, "atak:mlyn:puklerz": 1 }), klucze, w), true);
  assert.equal(warunekPamieci(pamiec({ "atak:mlyn:szabla": 2 }), klucze, w), false);
  // Po użyciu Kołowrotu pozycja gaśnie, aż do kolejnego ataku z pary.
  const zKolejnoscia = kol => ({ walka: "w", zdarzenia: { runda: { klucz: "w|1", ile: { "atak:mlyn:szabla": 1, "atak:mlyn:puklerz": 1, "uzycie:kołowrót": 1 }, kolejnosc: kol } } });
  assert.equal(warunekPamieci(zKolejnoscia({ "atak:mlyn:szabla": 1, "atak:mlyn:puklerz": 2, "uzycie:kołowrót": 3 }), klucze, w, ["uzycie:kołowrót"]), false);
  assert.equal(warunekPamieci(zKolejnoscia({ "atak:mlyn:szabla": 4, "atak:mlyn:puklerz": 2, "uzycie:kołowrót": 3 }), klucze, w, ["uzycie:kołowrót"]), true);
});

test("liczniki z karty: tarcze z Ciężarem, kość z Pancerza, emocje z Mocą", () => {
  for (const k of ["tarczeZCiezarem", "koscPancerza", "skupioneEmocje"]) assert.equal(LICZNIKI_ZDARZEN[k]?.postac, k);
  assert.equal(wpis("atuty/szkoly-fechtunku/zelazne-skrzydla.md").system.efekty[0].zaKazde, "koscPancerza");
  assert.equal(wpis("atuty/specjalizacja-w-tarczy.md").system.efekty[0].zaKazde, "tarczeZCiezarem");
  const dziki = wpis("archetypy/czarownik/dziki-mag.md").system.poziomy[1];
  assert.ok((dziki.efekty ?? []).some(e => e.cel === "ruch" && e.zaKazde === "skupioneEmocje"));
});

test("Czysty Umysł i Tatuaż Raka włączają się same", () => {
  const cu = wpis("atuty/czysty-umysl.md").system.efekty;
  assert.equal(cu.length, 3);
  assert.ok(cu.every(e => e.gdy === "bezSkupionejEmocji"));
  assert.ok(wlaczWarunki(cu, { bezSkupionejEmocji: true }).every(e => e.zawsze === true));
  assert.ok(wpis("atuty/tatuaz-mazari-rak.md").system.efekty.every(e => e.gdy === "mascBezTarczy"));
});

test("limit towarzyszy z Intuicji: tylko ostrzeżenie, Sfora też o Trudności", () => {
  assert.deepEqual(limitTowarzyszy({ intuicja: 1, trudnosci: [1, 2] }), { limit: null, ponadLimit: false, zaTrudne: 0 });
  assert.deepEqual(limitTowarzyszy({ skrypty: [{ skrypt: "wiezStada" }], intuicja: 2, trudnosci: [5, 1] }), { limit: 2, ponadLimit: false, zaTrudne: 0 });
  assert.deepEqual(limitTowarzyszy({ skrypty: [{ skrypt: "sfora" }], intuicja: 1, trudnosci: [4, 1] }), { limit: 1, ponadLimit: true, zaTrudne: 1 });
  for (const k of ["wiezStada", "sfora", "zaczepienieWSobie", "nieustajacaPrzemiana", "szybkiPrefiks", "szkolaMlyna"]) assert.ok(SKRYPTY_ATUTOW[k], k);
});

test("Kieł: trucizna na nim ma jedną dawkę więcej", () => {
  assert.equal(dawkiNaBron("Kieł", 3), 4);
  assert.equal(dawkiNaBron("Sztylet", 3), 3);
});

test("Inkantacja w reakcji przy słowie bez zdolności: ostrzeżenie", () => {
  const uwaga = o => uwagiReakcjiInkantacji([], { koszt: "reakcja", ...o }).some(u => u.klucz === "EL.ZdarzeniaMagii.reakcjaBezZdolnosci");
  assert.equal(uwaga({ nazwa: "Na Siebie" }), true);
  assert.equal(uwaga({ grupa: "projekcje-transformacji", nazwa: "Przemiana" }), true);
  assert.equal(uwaga({ rodzaj: "wolne", nazwa: "Ogień" }), true);
  assert.equal(uwaga({ nazwa: "Ogień" }), false);
  assert.equal(uwagiReakcjiInkantacji([{ skrypt: "zaczepienieWSobie", zrodlo: "Z" }], { koszt: "reakcja", nazwa: "Na Siebie" })
    .some(u => u.klucz === "EL.ZdarzeniaMagii.reakcjaBezZdolnosci"), false);
});

// Dokończenie partii 2.5: Mnich, Okrzyk Obronny, Paraliż Bojowy, Dwugłos, Stróżyciel, Litania Słusznej Odpowiedzi,
// Pierwszy i Ostatni.
import { rozladowaniePozycji, najwiecejZPozycji } from "../module/rules/emocje.mjs";
import { razyOkrzykuObronnego } from "../module/rules/okrzyki.mjs";
import { efektParalizu, atakDoObrony } from "../module/rules/skrypty.mjs";
import { bronStrozyciela, efektParowaniaStrozyciela, premiaParowaniaStrozyciela, KLUCZ_PAROWANIA_STROZYCIELA } from "../module/rules/bron.mjs";
import { inicjatywaPoObnizeniu } from "../module/rules/inicjatywa.mjs";

const poziomTresci = (plik, nr) => wpis(plik).system.poziomy[nr - 1];

test("Mnich: Rozładowanie z pozycji listy akcji zdejmuje Moc Radości", () => {
  const emocje = { gniew: 0, strach: 0, radosc: 3, smutek: 0 };
  assert.deepEqual(rozladowaniePozycji(emocje, SKRYPTY_ATUTOW.radosnaPomoc.rozladowanie), { emocje: { ...emocje, radosc: 2 }, zdjete: 1, brakuje: 0 });
  assert.deepEqual(rozladowaniePozycji({ radosc: 1 }, SKRYPTY_ATUTOW.radosneOczyszczenie.rozladowanie).brakuje, 1);
  // Uzdrowienie: liczba gracza, najwyżej limit Rozładowania i Moc.
  assert.equal(rozladowaniePozycji(emocje, SKRYPTY_ATUTOW.radosneUzdrowienie.rozladowanie, { wybrane: 5, limit: 2 }).zdjete, 2);
  assert.equal(rozladowaniePozycji(emocje, { emocja: "radosc", ile: 0 }, { wybrane: 2, limit: 4 }).emocje.radosc, 1);
  assert.equal(najwiecejZPozycji(emocje, "radosc", 2), 2);
  assert.equal(najwiecejZPozycji({ radosc: 1 }, "radosc", 4), 1);
  assert.equal(najwiecejZPozycji({}, "radosc", 4), 0);
  const plik = "archetypy/czarownik/mnich.md";
  assert.equal(poziomTresci(plik, 2).skrypt, "radosnaPomoc");
  assert.equal(poziomTresci(plik, 4).skrypt, "radosneOczyszczenie");
  assert.equal(poziomTresci(plik, 4).czasowy.zdejmij[0].stan, "wybrany");
  assert.equal(poziomTresci(plik, 6).skrypt, "radosneUzdrowienie");
  assert.equal(poziomTresci(plik, 6).czasowy.obrazenia[0].rosnie, true);
});

test("Okrzyk Obronny: liczba Okrzyków w turze z tym, skrypt z pamięcią", () => {
  assert.equal(razyOkrzykuObronnego(0), 1);
  assert.equal(razyOkrzykuObronnego(1), 2);
  assert.equal(razyOkrzykuObronnego(undefined), 1);
  assert.equal(SKRYPTY_ATUTOW.okrzykObronny.pamiec, true);
  const p = poziomTresci("archetypy/herold/_archetyp.md", 4);
  assert.equal(p.skrypt, "okrzykObronny");
  assert.equal(p.czasowy.koniec, "turaUzywajacego");
});

test("Paraliż Bojowy: Unieruchomienie z Siłą 3 bez limitu tur", () => {
  const e = efektParalizu({ zrodlo: "Paraliż Bojowy", id: "a1" });
  assert.deepEqual(e.system.stany, [{ stan: "unieruchomienie", poziom: 1, sila: 3 }]);
  assert.equal(e.system.tury, 0);
  assert.equal(e.system.trwaDo, "walka", "znika z końcem walki");
  assert.equal(e.system.klucz, "paralizBojowy:a1");
  assert.equal(wpis("atuty/paraliz-bojowy.md").system.skrypt, "paralizBojowy");
});

test("Litania Słusznej Odpowiedzi: Atak do poziomu Obrony z Zasłoną", () => {
  assert.equal(atakDoObrony(4, 6, 0), 2);
  assert.equal(atakDoObrony(4, 6, 2), 4);
  assert.equal(atakDoObrony(8, 6, 1), 0);
  assert.deepEqual(wpis("wiara/litanie-uswiecenia/litania-slusznej-odpowiedzi.md").system.czasowy.skrypty, ["slusznaOdpowiedz"]);
});

test("Dwugłos: Biały Łuk z wymaganą Siłą i podwójnym strzałem", () => {
  const s = wpis("bron/artefakty/dwuglos.md").system;
  assert.equal(s.wymaganaSila, 4);
  assert.equal(s.skrypt, "podwojnyStrzal");
});

test("Stróżyciel: +1 Parowania w ręku, premia z Parowania do następnej tury", () => {
  const s = wpis("bron/artefakty/strozyciel.md").system;
  assert.equal(s.efektyWRece, true);
  assert.equal(s.efekty[0].cel, "parowanie");
  assert.equal(s.skrypt, "strozyciel");
  const b = (zalozona, skrypt = "strozyciel") => ({ type: "bron", name: "Stróżyciel", system: { zalozona, skrypt } });
  assert.equal(bronStrozyciela([b(false)]), null);
  assert.ok(bronStrozyciela([b(true)]));
  const e = efektParowaniaStrozyciela({ nazwa: "S: P", zrodlo: "Stróżyciel", wartosc: 3, uzywajacy: "A", flaga: "x" });
  assert.equal(e.system.klucz, KLUCZ_PAROWANIA_STROZYCIELA);
  assert.equal(e.system.koniec, "nastepnaTuraUzywajacego");
  assert.deepEqual(e.system.efekty, []);
  assert.deepEqual(premiaParowaniaStrozyciela([e], "unik", "x"), { zrodlo: "Stróżyciel", wartosc: 3 });
  assert.equal(premiaParowaniaStrozyciela([e], "parowanie", "x"), null);
  assert.equal(premiaParowaniaStrozyciela([], "obrona", "x"), null);
});

test("Pierwszy i Ostatni: Inicjatywa niższa o 1 i o 1 za każde Wzmocnienie", () => {
  assert.deepEqual(inicjatywaPoObnizeniu(10, 0), { po: 9, ile: 1 });
  assert.deepEqual(inicjatywaPoObnizeniu(10, 2), { po: 7, ile: 3 });
  assert.deepEqual(inicjatywaPoObnizeniu(1, null), { po: 0, ile: 1 });
  assert.equal(SKRYPTY_ATUTOW.obnizenieInicjatywy.inicjatywa, 1);
  assert.deepEqual(wpis("wiara/przeklenstwa/pierwszy-i-ostatni.md").system.czasowy.skrypty, ["obnizenieInicjatywy"]);
});

test("Klucznik: darmowa Precyzja przy Potężnym Ataku tylko z łukiem w ręku", () => {
  const luk = zalozona => ({ type: "bron", system: { skrypt: "klucznik", zalozona } });
  assert.equal(klucznikWRece([luk(true)]), true);
  assert.equal(klucznikWRece([luk(false)]), false);
  assert.equal(klucznikWRece([{ type: "bron", system: { skrypt: "", zalozona: true } }]), false);
  assert.equal(wpis("bron/artefakty/klucznik.md").system.skrypt, "klucznik");
});

test("Walnięcie Kolbą: obrażenia z Przebić typu Obuchowe (Ogłuszające); Dwa Sztychy bez zmiany typu", () => {
  const [kolba] = wierszeWynikuAtaku([], { skrypt: "dwaSztychy", nazwa: "Walnięcie Kolbą" }, { obrazeniaBroni: 5 });
  assert.deepEqual([kolba.premiaBroni, kolba.efekt, kolba.typ], [-5, "typObrazen", "obuchowe"]);
  const [sztych] = wierszeWynikuAtaku([], { skrypt: "dwaSztychy", nazwa: "Dwa Sztychy" }, { obrazeniaBroni: 5 });
  assert.equal(sztych.efekt, undefined);
});

test("Obrażenia Fizyczne liczone po typie docelowym (Wypalona Ziemia i próg „Nałóż”)", () => {
  assert.equal(obrazeniaFizyczne([{ typ: "obuchowe", typDocelowy: "fizyczne", wynik: 2 }, { typ: "fizyczne", wynik: 3 }, { typ: "zatrucie", typDocelowy: "zatrucie", wynik: 4 }]), 5);
  assert.equal(obrazeniaFizyczne(undefined), 0);
});
