import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import {
  czyPusty, czyWariant, wariantyZListy, ukryjWarianty, wariantyPustego, kosztGrupy, nazwaZDopiskiem, nazwaWlasnegoWariantu
} from "../module/rules/warianty.mjs";

const atut = (nazwa, system = {}) => ({ nazwa, system });

test("czyWariant: dwukropek albo spacja po przedrostku, sam przedrostek nie", () => {
  assert.ok(czyWariant("Sprawność Bojowa: W Punkt", "Sprawność Bojowa"));
  assert.ok(czyWariant("Stado Hyżar", "Stado"));
  assert.ok(czyWariant("Lęk przed Magią", "Lęk przed"));
  assert.ok(!czyWariant("Stadowy Instynkt", "Stado"));
  assert.ok(!czyWariant("Stado", "Stado"));
  assert.ok(!czyWariant("Stado: ", "Stado"));
  assert.ok(!czyWariant("Kalectwo: Utrata Oka", ""));
  assert.ok(!czyWariant("Tatuaż Skorpiona", "Tatuaż Mazari"));
});

test("wariantyZListy: bez pustego atutu i posiadanych, alfabetycznie po polsku", () => {
  const lista = [
    atut("Tatuaż Mazari", { warianty: "Tatuaż Mazari" }),
    atut("Tatuaż Mazari: Żaba"), atut("Tatuaż Mazari: Baran"), atut("Tatuaż Mazari: Ćma"),
    atut("Tatuaż Skorpiona"), atut("Bogaty")
  ];
  assert.deepEqual(wariantyZListy(lista, "Tatuaż Mazari", ["Tatuaż Mazari: Baran"]).map(x => x.nazwa),
    ["Tatuaż Mazari: Ćma", "Tatuaż Mazari: Żaba"]);
});

test("ukryjWarianty: chowa warianty grup z pustym atutem, reszta zostaje", () => {
  const lista = [
    atut("Kalectwo", { warianty: "Kalectwo" }), atut("Kalectwo: Utrata Oka"),
    atut("Lęk przed Magią"), atut("Bogaty")
  ];
  assert.deepEqual(ukryjWarianty(lista).map(x => x.nazwa), ["Kalectwo", "Lęk przed Magią", "Bogaty"]);
  assert.ok(czyPusty(lista[0]) && !czyPusty(lista[1]));
});

test("kosztGrupy: jedna kwota albo zakres, cechy negatywne z plusem", () => {
  assert.equal(kosztGrupy([atut("A", { koszt: 30 }), atut("B", { koszt: 30 })]), "30 PD");
  assert.equal(kosztGrupy([atut("A", { koszt: 50, rodzaj: "negatywna" }), atut("B", { koszt: 10, rodzaj: "negatywna" })]), "+10–50 PD");
  assert.equal(kosztGrupy([atut("A", { koszt: 0 })]), "");
  const lista = [atut("Stado", { warianty: "Stado" }), atut("Stado Hyżar", { koszt: 20 }), atut("Stado Turog", { koszt: 40 })];
  assert.equal(kosztGrupy(wariantyPustego(lista, lista[0])), "20–40 PD");
});

test("nazwy: dopisek w nawiasie i własny wariant", () => {
  assert.equal(nazwaZDopiskiem("Specjalizacja w Pancerzu", " lekki "), "Specjalizacja w Pancerzu (lekki)");
  assert.equal(nazwaZDopiskiem("Mentor", ""), "Mentor");
  assert.equal(nazwaWlasnegoWariantu("Tatuaż Mazari", "Kruk", ["Tatuaż Mazari: Żaba"]), "Tatuaż Mazari: Kruk");
  assert.equal(nazwaWlasnegoWariantu("Lęk przed", "pająkami", ["Lęk przed Magią", "Lęk przed Alchemią"]), "Lęk przed pająkami");
  assert.equal(nazwaWlasnegoWariantu("Rzemiosło", "Kowal"), "Rzemiosło: Kowal");
  assert.equal(nazwaWlasnegoWariantu("Rzemiosło", "  "), "");
});

test("treść: każdy pusty atut w content/atuty ma co najmniej dwa warianty", () => {
  const dir = new URL("../content/atuty/", import.meta.url);
  const pliki = readdirSync(dir, { recursive: true }).filter(p => String(p).endsWith(".md"));
  const naglowek = (tekst, pole) => {
    const m = tekst.match(new RegExp(`^${pole}:\\s*(.+)$`, "m"));
    return m ? m[1].trim().replace(/^["']|["']$/g, "") : "";
  };
  const atuty = pliki.map(p => {
    const t = readFileSync(new URL(String(p).replace(/\\/g, "/"), dir), "utf8").split(/^---$/m)[1] ?? "";
    return { plik: p, nazwa: naglowek(t, "nazwa"), system: { warianty: naglowek(t, "warianty") } };
  });
  const puste = atuty.filter(czyPusty);
  assert.ok(puste.length >= 18, `pustych atutów: ${puste.length}`);
  for (const p of puste) {
    const ile = wariantyZListy(atuty, p.system.warianty).length;
    assert.ok(ile >= 2, `${p.plik}: „${p.system.warianty}” ma ${ile} wariantów`);
  }
});

test("własny wariant: tekst bez przedrostka, wspólny koszt, opis bez dopisku o oknie", async () => {
  const { tekstWariantu, kosztWlasnego, opisWlasnegoWariantu } = await import("../module/rules/warianty.mjs");
  assert.equal(tekstWariantu("Rzemiosło", "Rzemiosło: Kowal"), "Kowal");
  assert.equal(tekstWariantu("Lęk przed", "Lęk przed pająkami"), "pająkami");
  assert.equal(tekstWariantu("Rzemiosło", " Kowal "), "Kowal");
  assert.equal(kosztWlasnego([atut("A", { koszt: 20 }), atut("B", { koszt: 20 })]), 20);
  assert.equal(kosztWlasnego([atut("A", { koszt: 20 }), atut("B", { koszt: 30 })]), null);
  assert.equal(opisWlasnegoWariantu("<p>Wstęp.</p>\n<p><em>W Foundry: po dodaniu do postaci okno pyta o wariant. Tatuaż Skorpiona…</em></p>"), "<p>Wstęp.</p>");
});
