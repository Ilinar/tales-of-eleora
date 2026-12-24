import { test } from "node:test";
import assert from "node:assert/strict";
import { kompendium } from "../module/kompendia.mjs";

test("kompendium: najpierw system, potem moduł z treścią, brak → null", () => {
  const packs = new Map([
    ["tales-of-eleora.akcje", "akcje systemu"],
    ["tales-of-eleora-core.bron", "broń z modułu"],
    ["inny-modul.bron", "obca broń"]
  ]);
  assert.equal(kompendium("akcje", packs), "akcje systemu");
  assert.equal(kompendium("bron", packs), "broń z modułu");
  assert.equal(kompendium("atuty", packs), null);
});

test("folder atutu w kompendium: rodzaj z nazwą z lang/pl.json, podfolder Szkół Fechtunku", async () => {
  const { folderAtutu } = await import("../tools/build-packs.mjs");
  assert.deepEqual(folderAtutu("pozytywna"), { klucz: "atuty/rodzaj/pozytywna", nazwa: "Cechy pozytywne" });
  assert.deepEqual(folderAtutu("bojowa"), { klucz: "atuty/rodzaj/bojowa", nazwa: "Zdolności bojowe" });
  assert.deepEqual(folderAtutu("magiczna"), { klucz: "atuty/rodzaj/magiczna", nazwa: "Zdolności magiczne" });
  assert.deepEqual(folderAtutu("bojowa", "szkoly-fechtunku"), { klucz: "atuty/szkoly-fechtunku", nazwa: "Szkoły Fechtunku" });
  assert.equal(folderAtutu("nieznany").nazwa, "nieznany");
});

test("folder bestii: grupa z podfolderu, a plik w bestiariusz/ według typu bestii", async () => {
  const { folderBestii } = await import("../tools/build-packs.mjs");
  assert.deepEqual(folderBestii("odmience"), { klucz: "bestiariusz/odmience", nazwa: "Odmieńce" });
  assert.deepEqual(folderBestii("", "Psowate"), { klucz: "bestiariusz/psowate", nazwa: "Psowate" });
  assert.equal(folderBestii("", "Smoki"), null);
  assert.deepEqual(folderBestii("smoki"), { klucz: "bestiariusz/smoki", nazwa: "smoki" });
});

test("kompendium Arkana: w module z treścią, foldery grup i formuł z nazwami", async () => {
  const fsm = await import("node:fs");
  const modul = JSON.parse(fsm.readFileSync(new URL("../core/module.json", import.meta.url), "utf8"));
  const arkana = modul.packs.find(p => p.name === "arkana");
  assert.equal(arkana?.type, "Item");
  assert.ok(modul.packFolders[0].packs.includes("arkana"));
  const { nazwaPodfolderu } = await import("../tools/build-packs.mjs");
  assert.equal(nazwaPodfolderu("arkana", "formuly"), "Formuły");
  assert.equal(nazwaPodfolderu("arkana", "slowa-alokacji"), "Słowa Alokacji");
  assert.equal(nazwaPodfolderu("arkana", "intencje-umyslu"), "Intencje Umysłu");
  // Każdy podfolder content/arkana ma nazwę folderu w kompendium.
  for (const w of fsm.readdirSync(new URL("../content/arkana/", import.meta.url), { withFileTypes: true }).filter(d => d.isDirectory())) {
    assert.notEqual(nazwaPodfolderu("arkana", w.name), w.name, w.name);
  }
  const { KOMPENDIA_DO_WYBORU } = await import("../module/config.mjs");
  assert.equal(KOMPENDIA_DO_WYBORU.slowo.pack, "arkana");
  assert.equal(KOMPENDIA_DO_WYBORU.formula.pack, "arkana");
});

test("kompendium Wiary: w module z treścią, foldery Inwokacji, Wezwań i Litanii z nazwami", async () => {
  const fsm = await import("node:fs");
  const modul = JSON.parse(fsm.readFileSync(new URL("../core/module.json", import.meta.url), "utf8"));
  assert.equal(modul.packs.find(p => p.name === "wiara")?.type, "Item");
  assert.ok(modul.packFolders[0].packs.includes("wiara"));
  const { nazwaPodfolderu } = await import("../tools/build-packs.mjs");
  assert.equal(nazwaPodfolderu("wiara", "inwokacje"), "Inwokacje");
  assert.equal(nazwaPodfolderu("wiara", "przeklenstwa"), "Przekleństwa");
  assert.equal(nazwaPodfolderu("wiara", "litanie-klatwy"), "Litanie Klątwy");
  for (const w of fsm.readdirSync(new URL("../content/wiara/", import.meta.url), { withFileTypes: true }).filter(d => d.isDirectory())) {
    assert.notEqual(nazwaPodfolderu("wiara", w.name), w.name, w.name);
  }
  const { KOMPENDIA_DO_WYBORU } = await import("../module/config.mjs");
  assert.equal(KOMPENDIA_DO_WYBORU.modlitwa.pack, "wiara");
  assert.equal(KOMPENDIA_DO_WYBORU.modlitwa.poleRodzaju, "rodzajModlitwy");
  assert.equal(KOMPENDIA_DO_WYBORU.litania.pack, "wiara");
});

test("kompendia Dzikiej Magii i tabel: w module z treścią, foldery emocji z nazwami", async () => {
  const fsm = await import("node:fs");
  const modul = JSON.parse(fsm.readFileSync(new URL("../core/module.json", import.meta.url), "utf8"));
  assert.equal(modul.packs.find(p => p.name === "dzika-magia")?.type, "Item");
  const tabele = modul.packs.find(p => p.name === "tabele");
  assert.equal(tabele?.type, "RollTable");
  assert.ok(modul.packFolders[0].packs.includes("dzika-magia"));
  assert.ok(modul.packFolders[0].packs.includes("tabele"));
  const { nazwaPodfolderu } = await import("../tools/build-packs.mjs");
  assert.equal(nazwaPodfolderu("dzika-magia", "radosc"), "Radość");
  assert.equal(nazwaPodfolderu("dzika-magia", "zwatpienie"), "Zwątpienie");
  for (const w of fsm.readdirSync(new URL("../content/dzika-magia/", import.meta.url), { withFileTypes: true }).filter(d => d.isDirectory())) {
    assert.notEqual(nazwaPodfolderu("dzika-magia", w.name), w.name, w.name);
  }
  const { KOMPENDIA_DO_WYBORU } = await import("../module/config.mjs");
  assert.equal(KOMPENDIA_DO_WYBORU.emanacja.pack, "dzika-magia");
  assert.equal(KOMPENDIA_DO_WYBORU.piesn.pack, "dzika-magia");
  assert.equal(nazwaPodfolderu("dzika-magia", "piesni-barda"), "Pieśni Barda");
});


test("pusty atut i jego warianty w podfolderze grupy, błąd przy mniej niż dwóch wariantach", async () => {
  const { grupujWarianty, folderAtutu } = await import("../tools/build-packs.mjs");
  const atut = (name, system = {}) => ({ name, system: { rodzaj: "negatywna", ...system }, folder: "stary" });
  const atuty = [
    atut("Kalectwo", { warianty: "Kalectwo" }), atut("Kalectwo: Utrata Oka"), atut("Kalectwo: Slepota"),
    atut("Lęk", { warianty: "Lęk przed" }), atut("Lęk przed Magią"), atut("Bezsenność")
  ];
  const foldery = new Map(), bledy = [];
  grupujWarianty(atuty, foldery, bledy);
  const folder = nazwa => [...foldery.values()].find(f => f.name === nazwa);
  const [kalectwo, lek, rodzaj] = [folder("Kalectwo"), folder("Lęk"), folder("Cechy negatywne")];
  assert.equal(kalectwo.folder, rodzaj._id, "folder rodzaju powstaje, gdy go brak");
  assert.equal(kalectwo.name, "Kalectwo");
  assert.notEqual(kalectwo.folder, null);
  assert.deepEqual(atuty.slice(0, 3).map(d => d.folder), [kalectwo._id, kalectwo._id, kalectwo._id]);
  assert.equal(atuty[5].folder, "stary");
  assert.equal(lek.folder, kalectwo.folder);
  assert.equal(folderAtutu("negatywna").klucz, "atuty/rodzaj/negatywna");
  assert.equal(bledy.length, 1);
  assert.match(bledy[0], /Lęk/);
});
