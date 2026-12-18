import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { RODZAJE_BRONI } from "../module/config.mjs";
import { cechyBroni } from "../module/rules/bron.mjs";

const read = p => fs.readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const pl = JSON.parse(read("lang/pl.json"));
const tekst = klucz => klucz.split(".").reduce((o, k) => o?.[k], pl);
const wstaw = (t, dane) => t.replace(/\{(\w+)\}/g, (_, k) => dane[k]);

test("cechy broni: każda ma nazwę i opis, zgodny z dziennikiem zasad", () => {
  const dziennik = Object.fromEntries([...read("content/zasady/rodzaje-broni.md").replace(/\r\n/g, "\n")
    .matchAll(/^\*\*(.+?)\*\*: (.+)$/gm)].map(m => [m[1], m[2]]));
  const cechy = cechyBroni({ rodzaje: Object.keys(RODZAJE_BRONI) });
  assert.equal(cechy.length, Object.keys(RODZAJE_BRONI).length);
  for (const c of cechy) {
    const nazwa = tekst(c.etykieta);
    assert.ok(nazwa && tekst(c.opis), c.opis);
    assert.equal(wstaw(tekst(c.opis), c.dane), dziennik[nazwa], nazwa);
  }
});

test("cechy broni: liczby tej broni zastępują wartości z rodzaju, nieznana cecha pominięta", () => {
  assert.equal(cechyBroni({ rodzaje: ["obuchowa"] })[0].dane.prog, 4);
  assert.equal(cechyBroni({ rodzaje: ["obuchowa"], progStanu: 5 })[0].dane.prog, 5);
  assert.equal(cechyBroni({ rodzaje: ["palna"] })[0].dane.zaciecie, 3);
  assert.equal(cechyBroni({ rodzaje: ["palna"], zaciecie: 2 })[0].dane.zaciecie, 2);
  assert.deepEqual(cechyBroni({ rodzaje: ["nieznana"] }), []);
  assert.deepEqual(cechyBroni(), []);
});
