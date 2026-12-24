// Okrzyki dodawane z poziomem: Do Obrony!, Do Ataku!, Trafna Obelga (partia 4.10n w docs/PODRECZNIK-STAN.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { przedmiotyPoziomow, przedmiotyPonadPoziom, ZNIKAJA_Z_POZIOMEM } from "../module/rules/rozwoj.mjs";

const TRESC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const tresc = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, sciezka), "utf8")));
const typ = sciezka => ({ id: "t", ...tresc(sciezka) });

test("Treść: Dowódca daje Do Obrony od 4 i Do Ataku od 5, Prowokator Trafną Obelgę od 1; nazwy są w kompendium Okrzyki", () => {
  const dowodca = typ("archetypy/herold/dowodca.md");
  assert.deepEqual(przedmiotyPoziomow([{ archetyp: null, typ: dowodca, poziom: 3 }]), []);
  assert.deepEqual(przedmiotyPoziomow([{ archetyp: null, typ: dowodca, poziom: 5 }]).map(p => p.klucz), ["Dowódca:4:Do Obrony", "Dowódca:5:Do Ataku"]);
  const prowokator = typ("archetypy/herold/prowokator.md");
  assert.deepEqual(przedmiotyPoziomow([{ archetyp: null, typ: prowokator, poziom: 1 }]).map(p => p.nazwa), ["Trafna Obelga"]);
  const okrzyki = new Set(fs.readdirSync(path.join(TRESC, "okrzyki")).filter(f => f.endsWith(".md"))
    .map(f => tresc(`okrzyki/${f}`).name));
  for (const n of ["Do Obrony", "Do Ataku", "Trafna Obelga"]) assert.ok(okrzyki.has(n), n);
});

test("Okrzyk z poziomu znika po cofnięciu poziomu albo usunięciu typu; ręczny i formuła zostają", () => {
  const dowodca = typ("archetypy/herold/dowodca.md");
  const przedmioty = [
    { id: "o1", type: "okrzyk", klucz: "Dowódca:4:Do Obrony" },
    { id: "o2", type: "okrzyk", klucz: "Dowódca:5:Do Ataku" },
    { id: "o3", type: "okrzyk" },
    { id: "f1", type: "formula", klucz: "Mag:1:Podstawowa Formuła" }];
  assert.deepEqual(przedmiotyPonadPoziom([{ archetyp: null, typ: dowodca, poziom: 4 }], przedmioty), { usun: ["o2"], klucze: ["Dowódca:5:Do Ataku"] });
  assert.deepEqual(przedmiotyPonadPoziom([{ archetyp: null, typ: dowodca, poziom: 10 }], przedmioty), { usun: [], klucze: [] });
  assert.deepEqual(przedmiotyPonadPoziom([], przedmioty).usun, ["o1", "o2"]);
  assert.deepEqual(ZNIKAJA_Z_POZIOMEM, ["okrzyk"]);
});

test("Po zdjęciu klucza z flagi Okrzyk wraca przy ponownym osiągnięciu poziomu", () => {
  const dowodca = typ("archetypy/herold/dowodca.md");
  const archetypy = [{ archetyp: null, typ: dowodca, poziom: 5 }];
  assert.deepEqual(przedmiotyPoziomow(archetypy, { dane: ["Dowódca:4:Do Obrony"] }).map(p => p.nazwa), ["Do Ataku"]);
  assert.deepEqual(przedmiotyPoziomow(archetypy, { dane: ["Dowódca:4:Do Obrony", "Dowódca:5:Do Ataku"] }), []);
});
