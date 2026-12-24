// Dawki trucizny na broni i dłoniach (partia 4.10r w docs/PODRECZNIK-STAN.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { oczekiwaneZdolnosci } from "../module/rules/rozwoj.mjs";
import { SKRYPTY_ATUTOW } from "../module/config.mjs";
import { celeNakladania } from "../module/rules/efekty-czasowe.mjs";
import { zapiszZdarzenia, zdarzeniaOkresu, warunekPamieci, zdarzenieUzycia, potrzebujePamieci } from "../module/rules/pamiec.mjs";
import {
  DAWKI_BUTELKI, nalozTrucizne, zuzyjDawki, dawkiAktywowane, zuzycieDawek, dawkaJadu, wstrzasTrucizn, zrodlaTrucizny,
  zdarzenieTrucizny, zdarzenieWstrzasu, ZDARZENIE_AKTYWACJI
} from "../module/rules/trucizny.mjs";

const TRESC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const tresc = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, sciezka), "utf8")));
const jagoda = { receptura: "r1", nazwa: "Wilcza Jagoda" };
const cykuta = { receptura: "r2", nazwa: "Cykuta" };

test("nałożenie trucizny: buteleczka to 3 dawki, ta sama trucizna dokłada, inna zastępuje", () => {
  assert.equal(DAWKI_BUTELKI, 3);
  assert.deepEqual(nalozTrucizne(null, jagoda), { ...jagoda, dawki: 3 });
  assert.deepEqual(nalozTrucizne({ ...jagoda, dawki: 1 }, jagoda, 3), { ...jagoda, dawki: 4 });
  // Ta sama nazwa z innej receptury (np. po imporcie) to ta sama trucizna.
  assert.deepEqual(nalozTrucizne({ receptura: "stara", nazwa: "wilcza  jagoda", dawki: 2 }, jagoda, 1), { ...jagoda, dawki: 3 });
  assert.deepEqual(nalozTrucizne({ ...jagoda, dawki: 2 }, cykuta, 1), { ...cykuta, dawki: 1 });
  // Zero dawek niczego nie zmienia.
  assert.deepEqual(nalozTrucizne({ ...jagoda, dawki: 2 }, cykuta, 0), { ...jagoda, dawki: 2 });
});

test("zużycie dawek: ubywa tylko z tej trucizny, po ostatniej broń jest czysta", () => {
  assert.deepEqual(zuzyjDawki({ ...jagoda, dawki: 3 }, jagoda, 1), { ...jagoda, dawki: 2 });
  assert.deepEqual(zuzyjDawki({ ...jagoda, dawki: 2 }, jagoda, 5), { receptura: "", nazwa: "", dawki: 0 });
  // Między atakiem a „Nałóż” ktoś nałożył inną truciznę: zostaje.
  assert.deepEqual(zuzyjDawki({ ...cykuta, dawki: 3 }, jagoda, 1), { ...cykuta, dawki: 3 });
  assert.deepEqual(zuzyjDawki(null, jagoda, 1), { receptura: "", nazwa: "", dawki: 0 });
});

test("aktywowane dawki: 1, Szczypce bez broni 2, Ukłucie za każde 2 Celowania, Żądło wszystkie, nie więcej niż jest", () => {
  assert.equal(dawkiAktywowane({ dawki: 3 }), 1);
  assert.equal(dawkiAktywowane({ dawki: 0 }), 0);
  assert.equal(dawkiAktywowane({ dawki: 3, bezBroni: true, szczypce: true }), 2);
  assert.equal(dawkiAktywowane({ dawki: 3, bezBroni: false, szczypce: true }), 1, "Szczypce tylko gołymi dłońmi");
  assert.equal(dawkiAktywowane({ dawki: 1, bezBroni: true, szczypce: true }), 1);
  assert.equal(dawkiAktywowane({ dawki: 5, uklucie: true, celowanie: 1 }), 1);
  assert.equal(dawkiAktywowane({ dawki: 5, uklucie: true, celowanie: 5 }), 3);
  assert.equal(dawkiAktywowane({ dawki: 5, uklucie: false, celowanie: 5 }), 1);
  assert.equal(dawkiAktywowane({ dawki: 4, bezBroni: true, szczypce: true, uklucie: true, celowanie: 4 }), 4);
  assert.equal(dawkiAktywowane({ dawki: 6, bezBroni: true, zadlo: true, szczypce: true }), 6);
});

test("Mistrz Trucia: o 1 dawkę mniej, jedna aktywowana nie ubywa", () => {
  assert.equal(zuzycieDawek(1), 1);
  assert.equal(zuzycieDawek(3), 3);
  assert.equal(zuzycieDawek(1, { mistrzTrucia: true }), 0);
  assert.equal(zuzycieDawek(3, { mistrzTrucia: true }), 2);
  assert.equal(zuzycieDawek(0, { mistrzTrucia: true }), 0);
});

test("Jad: trzecia dawka, gdy atak dobija do dwóch dawek tej samej trucizny w turze", () => {
  assert.equal(dawkaJadu(0, 1), 0);
  assert.equal(dawkaJadu(1, 1), 1);
  assert.equal(dawkaJadu(0, 2), 1, "Szczypce: dwie dawki naraz");
  assert.equal(dawkaJadu(2, 1), 0, "trzecia już była");
  assert.equal(dawkaJadu(3, 2), 0);
});

test("Wstrząs: inna twoja trucizna na tym celu w tej turze, raz na turę", () => {
  const cel = "Actor.c1";
  const z = { [zdarzenieTrucizny(cel, "Cykuta")]: 1, [zdarzenieTrucizny("Actor.inny", "Wilcza Jagoda")]: 1 };
  assert.equal(wstrzasTrucizn(z, cel, "Wilcza Jagoda"), true);
  assert.equal(wstrzasTrucizn(z, cel, "Cykuta"), false, "ta sama trucizna");
  assert.equal(wstrzasTrucizn(z, "Actor.inny", "Wilcza Jagoda"), false, "na innym celu tylko ta sama");
  assert.equal(wstrzasTrucizn({ ...z, [zdarzenieWstrzasu(cel)]: 1 }, cel, "Wilcza Jagoda"), false, "Wstrząs już był");
  assert.equal(wstrzasTrucizn({}, cel, "Cykuta"), false);
  assert.equal(wstrzasTrucizn(z, "", "Cykuta"), false, "bez celu");
});

test("pamięć walki: liczniki tury (Wstrząs, Jad) i Do Krwiobiegu do pierwszej aktywacji trucizny", () => {
  const klucze = { tura: "w|1|0", runda: "w|1" };
  let p = zapiszZdarzenia({ walka: "w" }, [zdarzenieUzycia("Do Krwiobiegu")], klucze);
  const krew = { po: "uzycie:do krwiobiegu", okres: "tura", przed: [ZDARZENIE_AKTYWACJI] };
  assert.equal(krew.po, zdarzenieUzycia("Do Krwiobiegu"));
  assert.equal(warunekPamieci(p, klucze, krew), true);
  p = zapiszZdarzenia(p, [ZDARZENIE_AKTYWACJI, zdarzenieTrucizny("Actor.c", "Cykuta"), zdarzenieTrucizny("Actor.c", "Cykuta")], klucze);
  assert.equal(warunekPamieci(p, klucze, krew), false, "po aktywacji trucizny Do Krwiobiegu się zużyło");
  assert.equal(zdarzeniaOkresu(p, "tura", klucze)[zdarzenieTrucizny("Actor.c", "Cykuta")], 2);
  assert.deepEqual(zdarzeniaOkresu(p, "tura", { tura: "w|1|1", runda: "w|1" }), {}, "inna tura");
  assert.deepEqual(zdarzeniaOkresu(null, "tura", klucze), {});
  // Skrypty z warunkiem z pamięci zapisują zdarzenia postaci.
  for (const s of ["jad", "wstrzas", "doKrwiobiegu"]) assert.equal(potrzebujePamieci([], [{ skrypt: s }]), true, s);
});

test("„Nałóż” trucizny: tylko na cel, któremu atak zadał co najmniej 1 Obrażenie Fizyczne", () => {
  const cele = [{ aktor: "a" }, { aktor: "b" }, { aktor: "c" }];
  const atak = [{ aktor: "a", trafiony: true, obrazenia: 3, fizyczne: 3 }, { aktor: "b", trafiony: true, obrazenia: 2, fizyczne: 0 },
    { aktor: "c", trafiony: false, obrazenia: 0, fizyczne: 0 }];
  assert.deepEqual(celeNakladania({ zdany: true, atak, fizyczne: true }, cele).map(c => c.aktor), ["a"]);
  assert.deepEqual(celeNakladania({ zdany: true, atak }, cele).map(c => c.aktor), ["a", "b"], "bez warunku: każde trafienie");
});

test("źródła trucizny: broń przy zwykłym ataku, dłonie z dawkami przy ataku bez broni", () => {
  const bron = { id: "b1", trucizna: { ...jagoda, dawki: 2 } };
  assert.deepEqual(zrodlaTrucizny({ bron }), [{ gdzie: "bron", bron: "b1", ...jagoda, dawki: 2 }]);
  assert.deepEqual(zrodlaTrucizny({ bron: { id: "b2", trucizna: { ...jagoda, dawki: 0 } } }), []);
  const dlonie = { prawa: { receptura: "", nazwa: "", dawki: 0 }, lewa: { ...cykuta, dawki: 1 } };
  assert.deepEqual(zrodlaTrucizny({ bezBroni: true, dlonie }), [{ gdzie: "lewa", bron: "", ...cykuta, dawki: 1 }]);
  assert.deepEqual(zrodlaTrucizny({ bezBroni: true, dlonie: { ...dlonie, prawa: { ...jagoda, dawki: 3 } } }).map(z => z.gdzie), ["prawa", "lewa"]);
  assert.deepEqual(zrodlaTrucizny({ bezBroni: true, dlonie: null }), [], "bez Tatuażu Skorpiona dłonie się nie liczą");
  assert.deepEqual(zrodlaTrucizny({ bezBroni: true, bron }), [], "atak bez broni nie bierze trucizny broni");
});

test("treść: skrypty trucizny stoją na swoich poziomach i są znane", () => {
  const zdolnosc = (typ, poziom) => oczekiwaneZdolnosci([{ archetyp: null, typ, poziom }]).find(z => z.poziom === poziom);
  const truciciel = { id: "t", ...tresc("archetypy/alchemik/truciciel.md") };
  for (const [nr, nazwa, skrypt] of [[1, "Ukłucie", "uklucie"], [3, "Do Krwiobiegu", "doKrwiobiegu"], [8, "Wstrząs", "wstrzas"], [10, "Mistrz Trucia", "mistrzTrucia"]]) {
    const z = zdolnosc(truciciel, nr);
    assert.equal(z.nazwa, nazwa);
    assert.equal(z.skrypt, skrypt, nazwa);
    assert.ok(SKRYPTY_ATUTOW[skrypt], skrypt);
  }
  const mazari = { id: "z", ...tresc("archetypy/alchemik/mazari.md") };
  mazari.system.droga = "Skorpion";
  for (const [nr, nazwa, skrypt] of [[1, "Tatuaż (Skorpion)", "truciznaNaDlonie"], [3, "Szczypce (Skorpion)", "szczypce"],
    [7, "Żądło (Skorpion)", "zadlo"], [10, "Jednomierne nakładanie (Skorpion)", "jednomierne"]]) {
    const z = zdolnosc(mazari, nr);
    assert.equal(z.nazwa, nazwa);
    assert.equal(z.skrypt, skrypt, nazwa);
    assert.ok(SKRYPTY_ATUTOW[skrypt], skrypt);
  }
  mazari.system.droga = "Żmija";
  assert.equal(zdolnosc(mazari, 7).nazwa, "Jad (Żmija)");
  assert.equal(zdolnosc(mazari, 7).skrypt, "jad");
  // Atut Tatuaż Skorpiona: ta sama trucizna na dłoniach, a pozycja „Fizyczne” ma tę samą nazwę co skrypt.
  const atut = tresc("atuty/tatuaz-skorpiona.md");
  assert.equal(atut.system.skrypt, "truciznaNaDlonie");
  // Dopiski nie mówią już, że system nie liczy dawek.
  for (const plik of ["archetypy/alchemik/truciciel.md", "archetypy/alchemik/mazari.md", "atuty/tatuaz-skorpiona.md"]) {
    assert.doesNotMatch(fs.readFileSync(path.join(TRESC, plik), "utf8"), /system nie liczy dawek trucizny|Dawek trucizny system nie liczy|System nie liczy dawek\./, plik);
  }
});
