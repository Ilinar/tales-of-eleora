// Rzut preparatem (partia 3.2): odchylenie, „broń” rzutu, zdolności Piromana i Sapera, Akademia w Żagwi, Bombardowanie.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { odchyleniePreparatu, bronRzutu, nakladaniePiromana, PREPARATY_DO_RZUTU } from "../module/rules/rzut.mjs";
import { zapiszTrafienie, trafieniaOd, kluczTury, kluczRundy } from "../module/rules/pamiec.mjs";
import { skutkiTrafien, efektyTrafien } from "../module/rules/skrypty.mjs";
import { wynikCelu } from "../module/czat/karty.mjs";
import { SKRYPTY_ATUTOW } from "../module/config.mjs";

const TRESC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "content");

test("odchylenie: 1 m za każdy brakujący sukces, kierunek z 1k8; celny rzut bez kierunku", () => {
  assert.deepEqual(odchyleniePreparatu(4, 4, 3), { brak: 0, metry: 0, kierunek: null });
  assert.deepEqual(odchyleniePreparatu(5, 4, 3), { brak: 0, metry: 0, kierunek: null });
  assert.deepEqual(odchyleniePreparatu(1, 4, 1), { brak: 3, metry: 3, kierunek: "n" });
  assert.deepEqual(odchyleniePreparatu(3, 4, 8), { brak: 1, metry: 1, kierunek: "nw" });
  assert.deepEqual(PREPARATY_DO_RZUTU, ["oliwa", "pyl", "petarda"]);
});

test("broń rzutu: dystansowa 10 m bez obrażeń; Podpalenie wręcz z obrażeniami z Przebić; Pełna Moc i Akademia", () => {
  const zwykly = bronRzutu({ rodzaj: "oliwa" });
  assert.deepEqual([zwykly.kategoria, zwykly.zasieg, zwykly.obrazenia, zwykly.umiejetnosc, zwykly.penetracja], ["dystansowa", "10", 0, "alchemia", 0]);
  assert.deepEqual(zwykly.rzut, { rodzaj: "oliwa", przebicia: false });
  const podp = bronRzutu({ rodzaj: "oliwa", podpalenie: true });
  assert.deepEqual([podp.kategoria, podp.zasieg, podp.rzut.przebicia], ["lekka", "1", true]);
  const skrypty = [{ skrypt: "pelnaMoc", zrodlo: "Pełna Moc" }, { skrypt: "akademiaZagwi", zrodlo: "Akademia" }];
  assert.equal(bronRzutu({ rodzaj: "petarda", skrypty }).penetracja, 1);
  assert.equal(bronRzutu({ rodzaj: "oliwa", skrypty }).penetracja, 0, "Pełna Moc tylko dla Petard");
  assert.equal(bronRzutu({ rodzaj: "pyl", skrypty }).rzut.akademia, 1);
});

test("Piroman: Fala Gorąca rośnie z Przebiciami, Wybuch Ognia powtarza efekt Oliwy", () => {
  const oliwa = { nazwa: "Oliwa X", klucz: "Item.o", tury: 2, koniec: "turaCelu", efekty: [], stany: [{ stan: "podpalenie", poziom: 1 }] };
  assert.deepEqual(nakladaniePiromana(oliwa, []), []);
  const [fala, wybuch] = nakladaniePiromana(oliwa, [{ skrypt: "falaGoraca", zrodlo: "Fala Gorąca" }, { skrypt: "wybuchOgnia", zrodlo: "Wybuch Ognia" }]);
  assert.equal(fala.coIle, 2);
  assert.deepEqual(fala.stany, [{ stan: "podpalenie", poziom: 1, rosnie: true }]);
  assert.equal(wybuch.nazwa, "Wybuch Ognia: Oliwa X");
  assert.notEqual(wybuch.klucz, oliwa.klucz);
  assert.deepEqual(wybuch.stany, oliwa.stany);
});

test("karta ataku: rzut bez obrażeń z Przebić, Podpalenie z obrażeniami, Akademia osobno bez Pancerza", () => {
  const karta = rzut => ({ atak: { bron: { ...rzut, obrazenia: 0, typ: "fizyczne" }, efekty: { rzut: rzut.rzut }, cele: [] } });
  const obrona = { obrona: { pancerz: 5 } };
  const bezObr = wynikCelu(karta(bronRzutu({ rodzaj: "oliwa" })), obrona, { sukcesy: 3 });
  assert.equal(bezObr.obrazenia.reduce((s, o) => s + (o.wynik ?? 0), 0), 0);
  const podp = wynikCelu(karta(bronRzutu({ rodzaj: "oliwa", podpalenie: true })), { obrona: { pancerz: 0 } }, { sukcesy: 3 });
  assert.ok(podp.obrazenia.some(o => !o.zrodlo && o.wynik > 0), "Przebicia Podpalenia zadają obrażenia");
  const akad = wynikCelu(karta(bronRzutu({ rodzaj: "pyl", skrypty: [{ skrypt: "akademiaZagwi", zrodlo: "A" }] })), obrona, { sukcesy: 3 });
  assert.deepEqual(akad.obrazenia.filter(o => o.zrodlo).map(o => [o.zrodlo, o.wynik]), [["akademia", 1]]);
});

test("Bombardowanie: drugie trafienie Petardą od tego samego atakującego w rundzie daje Powalenie", () => {
  const walka = { id: "w", round: 1, turn: 0, started: true };
  const tura = kluczTury(walka), runda = kluczRundy(walka);
  let w = zapiszTrafienie({ walka: "w" }, { od: "A", tura, runda, petarda: true });
  w = zapiszTrafienie(w.pamiec, { od: "A", tura, runda });
  assert.equal(trafieniaOd(w.pamiec, "A", { tura, runda }).petardaRunda, 1);
  const e = efektyTrafien([{ skrypt: "bombardowanie", zrodlo: "Bombardowanie" }]);
  assert.deepEqual(e, { bombardowanie: "Bombardowanie" });
  const t = n => ({ trafienia: { tura: n, runda: n, palnaTura: 0, petardaRunda: n } });
  assert.deepEqual(skutkiTrafien(e, t(0), { petarda: true }).stany, []);
  assert.deepEqual(skutkiTrafien(e, t(1), { petarda: true }).stany, [{ id: "powalenie", poziom: 1 }]);
  assert.deepEqual(skutkiTrafien(e, t(1), { petarda: false }).stany, []);
});

test("treść: skrypty Piromana, Sapera i Akademii są znane i stoją na swoich poziomach", () => {
  const typ = plik => dokument(plik, rozbierz(fs.readFileSync(path.join(TRESC, plik), "utf8"))).system;
  const skryptPoziomu = (s, nr) => s.poziomy[nr - 1].skrypty?.[0]?.skrypt ?? s.poziomy[nr - 1].skrypt;
  const piroman = typ("archetypy/alchemik/piroman.md"), saper = typ("archetypy/alchemik/saper.md");
  assert.deepEqual([2, 4, 6, 10].map(n => skryptPoziomu(piroman, n)), ["podpalenie", "chlust", "falaGoraca", "wybuchOgnia"]);
  assert.deepEqual([3, 4, 7, 9].map(n => skryptPoziomu(saper, n)), ["wiecejProchu", "pelnaMoc", "zmylka", "bombardowanie"]);
  const akademia = typ("atuty/wychowanek-akademii-akademia-wojenna-w-zagwi.md");
  assert.equal(akademia.skrypt, "akademiaZagwi");
  for (const s of ["podpalenie", "chlust", "falaGoraca", "wybuchOgnia", "wiecejProchu", "pelnaMoc", "zmylka", "bombardowanie", "akademiaZagwi"]) {
    assert.ok(SKRYPTY_ATUTOW[s], s);
  }
});
