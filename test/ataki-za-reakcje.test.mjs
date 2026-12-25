// Reakcje, które otwierają atak: Atak Okazyjny i atak za Reakcję z efektu „reakcja” (także na poziomach archetypu,
// typu i dróg Mazari), ramki Mordercze Tempo i Pogoń.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { przedmiotNaPlik, doPorownania } from "../tools/import-tresci.mjs";
import { daneEksportu } from "../module/rules/eksport.mjs";
import { zdolnosciPostaci, grupujZdolnosci, toAtak, pozycjaReakcji, atakOkazyjnyZdolnosci, pozycjaAtakuPogoni, pozycjaAtakuOkazyjnego } from "../module/rules/zdolnosci.mjs";
import { oczekiwaneZdolnosci } from "../module/rules/rozwoj.mjs";
import { bronieZasiegu } from "../module/rules/bron.mjs";

const TRESC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const tresc = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, sciezka), "utf8")));

/** Lista akcji postaci z jednym typem na danym poziomie (zdolności z poziomów jako osobne przedmioty, jak na karcie). */
function lista(sciezka, poziom, droga = "") {
  const typ = { id: "t", ...tresc(sciezka) };
  if (droga) typ.system.droga = droga;
  const archetypy = [{ archetyp: null, typ, poziom }];
  const zdolnosci = oczekiwaneZdolnosci(archetypy).map((o, i) => ({ id: `z${i}`, name: o.nazwa, type: "zdolnosc", system: { ...o, aktywna: true } }));
  return zdolnosciPostaci({ archetypy, items: [typ, ...zdolnosci] });
}

test("pozycja z efektu „reakcja”: Atak Okazyjny, atak za Reakcję albo sama reakcja", () => {
  const okazyjny = pozycjaReakcji({ nazwa: "Kontra", atak: "okazyjny" }, "Atut");
  assert.deepEqual([okazyjny.nazwa, okazyjny.koszt.rodzaj, okazyjny.koszt.nazwa, okazyjny.wywolanie], ["Kontra", "reakcja", "Ataku Okazyjnego", "atak"]);
  const wrecz = pozycjaReakcji({ nazwa: "", atak: "wrecz" }, "Pikujący Sokół");
  assert.deepEqual([wrecz.nazwa, wrecz.koszt.rodzaj, wrecz.wywolanie, wrecz.zasieg], ["Pikujący Sokół", "reakcja", "atakZaReakcje", "wrecz"]);
  assert.equal(pozycjaReakcji({ atak: "dystans" }, "X").zasieg, "dystans");
  const zwykla = pozycjaReakcji({ nazwa: "Okrzyk" }, "X");
  assert.deepEqual([zwykla.wywolanie, zwykla.klucz, zwykla.koszt.tekst], [null, "", "reakcja"]);
});

test("Atak Okazyjny czy nie: Reakcja i darmowy Atak Okazyjny tak, atak za Reakcję i Akcja nie", () => {
  assert.equal(atakOkazyjnyZdolnosci({ wywolanie: "atak" }, "reakcja"), true);
  assert.equal(atakOkazyjnyZdolnosci({ wywolanie: "atak", koszt: { nazwa: "Ataku Okazyjnego" } }, "darmowa"), true);
  assert.equal(atakOkazyjnyZdolnosci({ wywolanie: "atak", koszt: { nazwa: "Ataku" } }, "darmowa"), false);
  assert.equal(atakOkazyjnyZdolnosci({ wywolanie: "atak" }, "akcja"), false);
  assert.equal(atakOkazyjnyZdolnosci({ wywolanie: "atakZaReakcje" }, "reakcja"), false);
  assert.ok(toAtak({ wywolanie: "atakZaReakcje", koszt: { nazwa: "" } }));
  assert.ok(!toAtak({ wywolanie: "pogon", koszt: { nazwa: "" } }));
});

test("broń do ataku za Reakcję: wręcz bez dystansowej, dystans tylko dystansowa albo wszystko, gdy jej nie ma", () => {
  const b = (id, system) => ({ id, system: { rodzaje: [], ...system } });
  const luk = b("luk", { kategoria: "dystansowa" });
  const noz = b("noz", { kategoria: "lekka", rodzaje: ["miotana"] });
  const szabla = b("szabla", { kategoria: "lekka" });
  const piesci = b("piesci", { bezBroni: true });
  const muszkiet = b("muszkiet", { kategoria: "ciezka", rodzaje: ["dystansowa"] });
  const ids = (l, z) => bronieZasiegu(l, z).map(x => x.id);
  assert.deepEqual(ids([luk, noz, szabla, piesci, muszkiet], "wrecz"), ["noz", "szabla", "piesci"]);
  assert.deepEqual(ids([luk], "wrecz"), []);
  assert.deepEqual(ids([luk, noz, szabla, piesci, muszkiet], "dystans"), ["luk", "noz", "muszkiet"]);
  assert.deepEqual(ids([szabla, piesci], "dystans"), ["szabla", "piesci"]);
  assert.deepEqual(ids([luk, szabla], ""), ["luk", "szabla"]);
});

test("Moment Słabości i Pikujący Sokół: przyciski na liście reakcji od poziomu 5 swojej drogi", () => {
  const zmija = lista("archetypy/alchemik/mazari.md", 5, "Żmija");
  const moment = zmija.find(z => z.nazwa === "Moment Słabości");
  assert.ok(moment, "brak Momentu Słabości");
  assert.deepEqual([moment.koszt.rodzaj, moment.wywolanie, moment.poziom], ["reakcja", "atak", 5]);
  assert.ok(toAtak(moment) && atakOkazyjnyZdolnosci(moment, "reakcja"));
  assert.ok(grupujZdolnosci(zmija).reakcje.includes(moment));
  assert.ok(!zmija.some(z => z.nazwa === "Pikujący Sokół"), "Sokół tylko w swojej drodze");
  assert.ok(!lista("archetypy/alchemik/mazari.md", 4, "Żmija").some(z => z.nazwa === "Moment Słabości"), "dopiero od poziomu 5");

  const sokol = lista("archetypy/alchemik/mazari.md", 5, "Sokół").find(z => z.nazwa === "Pikujący Sokół");
  assert.ok(sokol, "brak Pikującego Sokoła");
  assert.deepEqual([sokol.koszt.rodzaj, sokol.wywolanie, sokol.zasieg], ["reakcja", "atakZaReakcje", "wrecz"]);
  assert.ok(toAtak(sokol));
  assert.equal(atakOkazyjnyZdolnosci(sokol, "reakcja"), false);
});

test("Mordercze Tempo: atak za Reakcję, który nie jest Atakiem Okazyjnym; Pogoń: Sterowanie, potem darmowy Atak Okazyjny", () => {
  const tempo = lista("archetypy/strzelec/stalomiot.md", 5).find(z => z.nazwa === "Mordercze Tempo");
  assert.deepEqual([tempo.koszt.rodzaj, tempo.wywolanie], ["reakcja", "atakZaReakcje"]);
  assert.ok(toAtak(tempo));
  assert.equal(atakOkazyjnyZdolnosci(tempo, "reakcja"), false);

  const pogon = lista("archetypy/kawalerzysta/turak.md", 8).find(z => z.nazwa === "Pogoń");
  assert.deepEqual([pogon.koszt.rodzaj, pogon.wywolanie], ["reakcja", "pogon"]);
  const taran = lista("archetypy/kawalerzysta/elear.md", 3).find(z => z.nazwa === "Taranowanie");
  assert.deepEqual([taran.koszt.rodzaj, taran.wywolanie], ["akcja", "taranowanie"]);
  assert.ok(!toAtak(taran), "test Sterowania, nie okno ataku");
  assert.ok(!toAtak(pogon), "najpierw test Sterowania, nie okno ataku");
  const atak = pozycjaAtakuPogoni(pogon);
  assert.deepEqual([atak.nazwa, atak.koszt.rodzaj, atak.wywolanie, atak.itemId, atak.poziom], ["Pogoń", "darmowa", "atak", pogon.itemId, 8]);
  assert.ok(toAtak(atak));
  assert.equal(atakOkazyjnyZdolnosci(atak, atak.koszt.rodzaj), true, "Atak Okazyjny bez drugiej Reakcji");
});

test("efekt „reakcja” z „atak” na poziomie typu i drogi: z pliku do zdolności i z powrotem; w plemieniu to błąd", () => {
  const opis = "## Poziom 1 – A\n\nA.\n\n## Poziom 2 – B\n\nB.\n\n## Droga – Sokół\n\nOpis drogi.\n\n### Poziom 5 – Pikujący Sokół\n\nC.";
  const plik = naglowek => dokument("archetypy/x/y.md", { naglowek: { typ: "typ", nazwa: "Y", archetyp: "X", ...naglowek }, opis });
  const d = plik({ efekty: [
    { reakcja: "Pikujący Sokół", atak: "wrecz", opis: "Po dwóch atakach.", droga: "Sokół", odPoziomu: 5 },
    { reakcja: "Strzał", atak: "dystans", odPoziomu: 2 },
    { reakcja: "Riposta", atak: "okazyjny", odPoziomu: 1 }
  ] });
  const [sokol] = d.system.drogi[0].poziomy[0].efekty;
  assert.deepEqual([sokol.rodzaj, sokol.nazwa, sokol.atak, sokol.opis], ["reakcja", "Pikujący Sokół", "wrecz", "Po dwóch atakach."]);
  assert.equal(d.system.poziomy[1].efekty[0].atak, "dystans");
  assert.equal(d.system.poziomy[0].efekty[0].atak, "okazyjny");
  const p = przedmiotNaPlik(daneEksportu([d]).wpisy[0]);
  assert.deepEqual(p.ostrzezenia, []);
  assert.match(p.tresc, /- reakcja: Pikujący Sokół\n {4}atak: wrecz\n {4}opis: Po dwóch atakach\.\n {4}odPoziomu: 5\n {4}droga: Sokół\n/);
  assert.deepEqual(doPorownania(dokument("archetypy/x/y.md", rozbierz(p.tresc))), doPorownania(d));

  assert.throws(() => plik({ efekty: [{ reakcja: "X", atak: "celowanie", odPoziomu: 1 }] }), /„okazyjny”.*„wrecz” albo „dystans”/);
  assert.throws(() => dokument("plemiona/x.md", { naglowek: { typ: "plemie", nazwa: "X", efekty: [{ reakcja: "R" }] }, opis: "## Cecha – A\n\nx" }),
    /„reakcja” w plemieniu działa tylko z „gdy”/);
});

test("darmowy Atak Okazyjny z karty (Litania Walki z Olbrzymami) liczy się jako Atak Okazyjny", () => {
  const darmowy = pozycjaAtakuOkazyjnego("Atak Okazyjny", { darmowy: true, tekstDarmowy: "darmowy" });
  assert.deepEqual([darmowy.koszt.rodzaj, darmowy.koszt.tekst, darmowy.wywolanie], ["darmowa", "darmowy", "atak"]);
  assert.equal(atakOkazyjnyZdolnosci(darmowy, darmowy.koszt.rodzaj), true);
  const zwykly = pozycjaAtakuOkazyjnego("Atak Okazyjny");
  assert.equal(zwykly.koszt.rodzaj, "reakcja");
  assert.equal(atakOkazyjnyZdolnosci(zwykly, zwykly.koszt.rodzaj), true);
  assert.equal(zwykly.zasieg, undefined);
  assert.equal(pozycjaAtakuOkazyjnego("Atak Okazyjny", { zasieg: "wrecz" }).zasieg, "wrecz");
});
