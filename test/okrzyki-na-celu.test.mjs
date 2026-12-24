// Liczniki Okrzyków na postaciach: Rozegranie, Poskromienie, Blask Odbity, Tu cię mam (partia 4.10l w docs/PODRECZNIK-STAN.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { LICZNIKI_ZDARZEN, SKRYPTY_ATUTOW } from "../module/config.mjs";
import { okrzykiNaPostaci, sojusznicyZOkrzykiem, TU_CIE_MAM_OKRZYKI } from "../module/rules/okrzyki.mjs";
import { dodajLiczbyPolozenia } from "../module/rules/polozenie.mjs";
import { liczbaZPamieci, potrzebujePamieci } from "../module/rules/pamiec.mjs";

const TRESC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const tresc = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, sciezka), "utf8")));
const e = (klucz, nazwa, o = {}) => ({ klucz, nazwa, okrzyk: true, ...o });

test("Okrzyki na postaci: twoje każdy raz, różne po nazwie od wszystkich Heroldów, wyłączone się nie liczą", () => {
  const efekty = [e("Actor.h.Item.a", "Do Ataku!"), e("Actor.h.Item.a", "Do Ataku!"), e("Actor.h.Item.p", "Prowokacja"),
    e("Actor.x.Item.a", "do ataku"), e("Actor.x.Item.o", "Do Obrony!"), e("Actor.x.Item.w", "Wyłączony", { aktywna: false }),
    { klucz: "Actor.x.Item.t", nazwa: "Trucizna", okrzyk: false }];
  assert.deepEqual(okrzykiNaPostaci(efekty, ["Actor.h.Item.a", "Actor.h.Item.p"]), { twoje: 2, rozne: 3 });
  assert.deepEqual(okrzykiNaPostaci([]), { twoje: 0, rozne: 0 });
  assert.equal(TU_CIE_MAM_OKRZYKI, 3);
});

test("Blask Odbity: liczy inne postacie z twoim Okrzykiem o tej nazwie", () => {
  const twoje = ["Actor.h.Item.a", "Actor.h.Item.o"];
  const postacie = [{ efekty: [e("Actor.h.Item.a", "Do Ataku!")] }, { efekty: [e("Actor.x.Item.a", "Do Ataku!")] },
    { efekty: [e("Actor.h.Item.o", "Do Obrony!"), e("Actor.h.Item.a", "Do Ataku!", { aktywna: false })] }, {}];
  assert.equal(sojusznicyZOkrzykiem(postacie, twoje, LICZNIKI_ZDARZEN.sojusznicyZOkrzykiemDoAtaku.okrzyk), 1);
  assert.equal(sojusznicyZOkrzykiem(postacie, twoje, LICZNIKI_ZDARZEN.sojusznicyZOkrzykiemDoObrony.okrzyk), 1);
});

test("Liczniki z okna: wpisuje je okno rzutu, pamięć walki ich nie liczy", () => {
  const efekty = [{ rodzaj: "pula", cel: "atak", wartosc: 2, zaKazde: "twojeOkrzykiNaCelu" }, { rodzaj: "pula", cel: "atak", wartosc: 1, zaKazde: "sojusznicyZOkrzykiemDoAtaku" }];
  assert.deepEqual(dodajLiczbyPolozenia(efekty, { twojeOkrzykiNaCelu: 2.7 }).map(x => x.ile), [2, undefined]);
  for (const k of ["twojeOkrzykiNaCelu", "sojusznicyZOkrzykiemDoAtaku", "sojusznicyZOkrzykiemDoObrony"]) {
    assert.ok(LICZNIKI_ZDARZEN[k].okno, k);
    assert.equal(liczbaZPamieci({}, {}, k), 0);
  }
  assert.equal(potrzebujePamieci(efekty), false);
});

test("Treść: Rozegranie, Poskromienie i Blask Odbity liczą z okna, Tu cię mam ma skrypt", () => {
  const prowokator = tresc("archetypy/herold/prowokator.md").system.poziomy;
  assert.deepEqual(prowokator[3].efekty.map(x => [x.cel, x.zaKazde]), [["obrona", "twojeOkrzykiNaCelu"]]);
  assert.deepEqual(prowokator[5].efekty.map(x => [x.cel, x.zaKazde]), [["atak", "twojeOkrzykiNaCelu"]]);
  assert.equal(prowokator[8].skrypt, "tuCieMam");
  assert.ok(SKRYPTY_ATUTOW.tuCieMam);
  const dowodca = tresc("archetypy/herold/dowodca.md").system.poziomy;
  assert.deepEqual(dowodca[7].efekty.map(x => x.zaKazde).sort(), ["sojusznicyZOkrzykiemDoAtaku", "sojusznicyZOkrzykiemDoObrony"]);
});

test("Liczniki z okna nie działają w statystyce", () => {
  const plik = `---\ntyp: atut\nnazwa: Próba\nefekty:\n  - statystyka: obrona\n    wartosc: 1\n    zaKazde: twojeOkrzykiNaCelu\n---\nOpis.\n`;
  assert.throws(() => dokument("atuty/proba.md", rozbierz(plik)));
});
