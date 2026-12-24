// Liczenie przez system: ekwipunek, karta postaci i pierwsza tura walki (partia 2.5 w docs/LICZENIE-STAN.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { WARUNKI_GDY, LICZNIKI_ZDARZEN, SKRYPTY_ATUTOW } from "../module/config.mjs";
import { brakujacaSila, warunkiBroni, zdarzeniaMlyna } from "../module/rules/bron.mjs";
import { warunekPamieci } from "../module/rules/pamiec.mjs";
import { limitTowarzyszy } from "../module/rules/towarzysze.mjs";
import { dawkiNaBron } from "../module/rules/trucizny.mjs";
import { uwagiReakcjiInkantacji } from "../module/rules/zdarzenia-magii.mjs";
import { wlaczWarunki } from "../module/rules/atuty.mjs";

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
