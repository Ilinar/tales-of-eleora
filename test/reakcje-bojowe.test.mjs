// Reakcje, które przygotowują następny atak: Brudne Sztuczki, Unieruchomienie z broni, liczenie Reakcji Bojowych od
// ostatniego ataku (Trofeum z Niedźwiedzia, Sprawności Bojowe) i Falująca Zasłona.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { BRUDNE_SZTUCZKI, atakBrudnejSztuczki, wierszeBrudnychSztuczek, wierszUnieruchomienia, zdarzeniaBojowe, zdarzenieBojowe, szybkiePrzeladowanie } from "../module/rules/reakcje-bojowe.mjs";
import { zapiszZdarzenia, liczbaZPamieci, stanPamieci, dodajLiczby, potrzebujePamieci } from "../module/rules/pamiec.mjs";
import { efektyAtutow, wierszeBroniZAtutow, wierszeStanowZAtutow, wlaczWarunki, jedenZGrupy, policzWiersz, progZacieciaPoAtutach } from "../module/rules/atuty.mjs";
import { zdolnosciPostaci, toAtak, parsujKoszt } from "../module/rules/zdolnosci.mjs";
import { zaslaniaSie, liczbaZaslon } from "../module/rules/pochodne.mjs";
import { ileRazy } from "../module/rules/efekty-czasowe.mjs";
import { dopiszSkladniki } from "../module/rules/obrazenia.mjs";
import { wynikCelu } from "../module/czat/karty.mjs";

const TRESC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const wpis = p => dokument(p, rozbierz(fs.readFileSync(path.join(TRESC, p), "utf8")));
const pl = JSON.parse(fs.readFileSync(path.resolve(TRESC, "..", "lang", "pl.json"), "utf8"));
const napis = k => k.split(".").reduce((o, x) => o?.[x], pl);
const K = { tura: "w|1|0", runda: "w|1" };
const ZBIR = [{ skrypt: "brudnaSztuczkaAtakiem", zrodlo: "Brudne Sztuczki" }];

/** Karta ataku pięściami (1 obrażenie) z efektami zaznaczonych wierszy, trafienie z trzema Przebiciami. */
function wynik(wiersze, bron = {}, ocena = { sukcesy: 4 }) {
  const efekty = { premiaObrazen: 0, premiaPenetracji: 0, nadwyzka: 0, premiaBroni: 0, poziomyStanow: {}, stanyAtutow: [], preparaty: [] };
  for (const w of wiersze.filter(x => x.aktywne !== false)) {
    dopiszSkladniki(efekty, w);
    efekty.premiaObrazen += w.premiaObrazen ?? 0;
    if (w.odrzucenie) efekty.odrzucenie = true;
    if (w.przebiciaBezObrazen) efekty.przebiciaBezObrazen = true;
    if (w.stanAtutu) efekty.stanyAtutow.push(w.stanAtutu);
  }
  const cel = { obrona: { sukcesy: 1, pancerz: 0, odpornosc: 0, ochrona: [] } };
  return wynikCelu({ atak: { bron: { nazwa: "Pięści", obrazenia: 1, typ: "obuchowe", rodzaje: [], ...bron }, efekty, cele: [cel] } }, cel, ocena);
}

test("Brudne Sztuczki: pozycje są po reakcji albo u Zbira, tylko w ataku bez broni", () => {
  assert.deepEqual(wierszeBrudnychSztuczek([], { mozliwa: true }), []);
  assert.deepEqual(wierszeBrudnychSztuczek(ZBIR, { przygotowana: "powalenie", mozliwa: false }), []);
  const po = wierszeBrudnychSztuczek([], { przygotowana: "powalenie", mozliwa: true });
  assert.deepEqual(po.filter(w => w.aktywne).map(w => w.sztuczka), ["powalenie"]);
  assert.equal(jedenZGrupy(po.map(w => ({ ...w, aktywne: true }))).filter(w => w.aktywne).length, 1);
  assert.ok(po.every(w => !w.brudnaSztuczka), "użycie zapisała już reakcja");
  const zbir = wierszeBrudnychSztuczek(ZBIR, { mozliwa: true });
  assert.equal(zbir.length, 4);
  assert.ok(zbir.every(w => !w.aktywne && w.brudnaSztuczka));
  for (const w of [...zbir, wierszUnieruchomienia()]) for (const k of [w.etykieta, w.opisKlucz]) assert.equal(typeof napis(k), "string", k);
  for (const s of Object.values(BRUDNE_SZTUCZKI)) assert.equal(typeof napis(s.nazwa), "string", s.nazwa);
});

test("Brudne Sztuczki: bez broni, częścią ciała i atakiem bestii; nie rzutem ani Z Bara!", () => {
  for (const a of [{ bezBroni: true }, { naturalna: true }, { bestia: true }]) assert.equal(atakBrudnejSztuczki(a), true);
  assert.equal(atakBrudnejSztuczki({}), false);
  assert.equal(atakBrudnejSztuczki({ bezBroni: true, rzut: true }), false);
  assert.equal(atakBrudnejSztuczki({ bezBroni: true }, { skrypt: "zBara" }), false);
});

test("Brudne Sztuczki: Przebicia bez obrażeń, obrażenia broni zostają, a karta ma metry albo stan", () => {
  const z = s => wynik(wierszeBrudnychSztuczek([], { przygotowana: s, mozliwa: true }));
  assert.equal(wynik([]).obrazenia[0].wynik, 4);
  const odepchniecie = z("odepchniecie");
  assert.deepEqual([odepchniecie.obrazenia[0].wynik, odepchniecie.odrzucenie, odepchniecie.stany.length], [1, 3, 0]);
  const schwytanie = z("schwytanie");
  assert.equal(schwytanie.obrazenia[0].wynik, 1);
  assert.equal(schwytanie.odrzucenie, undefined);
  assert.deepEqual(schwytanie.stany, [{ id: "unieruchomienie", poziom: 1, silaUnieruchomienia: "przebicia", przebicie: 3 }]);
  assert.deepEqual([z("powalenie").obrazenia[0].wynik, z("powalenie").stany.map(s => s.id)], [1, ["powalenie"]]);
  assert.deepEqual([z("oslepienie").obrazenia[0].wynik, z("oslepienie").stany], [1, []]);
});

test("Chwyt Raka: Schwytanie zadaje pełne obrażenia, inne sztuczki nie", () => {
  const w = s => wynik(wierszeBrudnychSztuczek([{ skrypt: "pelneSchwytanie" }], { przygotowana: s, mozliwa: true }));
  assert.equal(w("schwytanie").obrazenia[0].wynik, 4);
  assert.equal(w("schwytanie").stany[0].id, "unieruchomienie");
  assert.equal(w("powalenie").obrazenia[0].wynik, 1);
});

test("Unieruchomienie z broni: pełne obrażenia i Siła równa Przebiciom, z Potężnym Unieruchomieniem wyższy poziom", () => {
  const w = wynik([wierszUnieruchomienia()], { obrazenia: 3 });
  assert.equal(w.obrazenia[0].wynik, 6);
  assert.deepEqual(w.stany, [{ id: "unieruchomienie", poziom: 1, silaUnieruchomienia: "przebicia", przebicie: 3 }]);
  const atuty = efektyAtutow([wpis("atuty/sprawnosc-bojowa-potezne-unieruchomienie.md")]);
  assert.equal(wierszeStanowZAtutow(atuty)[0].aktywne, false);
  const potezne = wierszeStanowZAtutow(wlaczWarunki(atuty, { poUnieruchomieniu: true }));
  assert.equal(potezne[0].aktywne, true);
  assert.deepEqual(wynik([wierszUnieruchomienia(), ...potezne]).stany, [{ id: "unieruchomienie", poziom: 2, silaUnieruchomienia: "przebicia", przebicie: 3 }]);
});

test("lista akcji: wywołania reakcji; Unieruchomienie kikimory zostaje atakiem", () => {
  const akcja = wpis("akcje/brudne-sztuczki.md"), zaslona = wpis("atuty/szkoly-fechtunku/falujaca-zaslona.md"), bat = wpis("bron/bat.md");
  const lista = zdolnosciPostaci({ podstawowe: [akcja], items: [{ ...zaslona, id: "z" }, { ...bat, id: "b", system: { ...bat.system, zalozona: true } }] });
  const w = n => lista.find(z => z.nazwa === n);
  assert.equal(w("Brudne Sztuczki").wywolanie, "brudneSztuczki");
  assert.equal(w("Falująca Zasłona").wywolanie, "falujacaZaslona");
  assert.equal(w("Unieruchomienie").wywolanie, "unieruchomienie");
  assert.ok(["Brudne Sztuczki", "Falująca Zasłona", "Unieruchomienie"].every(n => !toAtak(w(n))));
  for (const [plik, atak] of [["dorosla-kikimora", true], ["krolowa-kikimor", true], ["../hybrydy/gryf", false]]) {
    const items = wpis(path.join("bestiariusz/robactwo", `${plik}.md`)).items.map((i, nr) => ({ ...i, id: `i${nr}` }));
    const z = zdolnosciPostaci({ items }).find(x => x.nazwa === "Unieruchomienie");
    assert.equal(toAtak(z), atak, plik);
    if (!atak) assert.equal(z.wywolanie, "unieruchomienie");
  }
});

test("Reakcje Bojowe: z broni i o znanej nazwie, także darmowe; zwykłe reakcje i akcje nie", () => {
  const z = (nazwa, rodzaj) => ({ nazwa, koszt: { rodzaj } });
  assert.deepEqual(zdarzeniaBojowe(z("Cokolwiek", "reakcja"), "bron"), ["bojowa:cokolwiek"]);
  assert.deepEqual(zdarzeniaBojowe(z("Pchnięcie", "reakcja"), "cecha"), ["bojowa:pchnięcie"]);
  assert.deepEqual(zdarzeniaBojowe(z("Precyzja", "darmowa")), ["bojowa:precyzja"]);
  assert.deepEqual(zdarzeniaBojowe({ nazwa: "Chirurgiczna Precyzja", koszt: parsujKoszt("reakcja Bojowa") }), ["bojowa:chirurgiczna precyzja"]);
  assert.deepEqual(zdarzeniaBojowe(z("Unik", "reakcja")), []);
  assert.deepEqual(zdarzeniaBojowe(z("Zamach", "akcja")), []);
  assert.equal(szybkiePrzeladowanie({ koszt: "reakcja", reakcje: "Szybkie Przeładowanie: opis" }), true);
  assert.equal(szybkiePrzeladowanie({ koszt: "akcja", reakcje: "Szybkie Przeładowanie: opis" }), false);
  assert.equal(szybkiePrzeladowanie({ koszt: "reakcja", reakcje: "Precyzja: opis" }), false);
  assert.equal(szybkiePrzeladowanie({ koszt: "darmowa", nazwa: "Szybkie Przeładowanie" }), true);
});

test("Falująca Zasłona liczy się jak Zasłona, ale nie daje jej premii", () => {
  assert.equal(zaslaniaSie({ ile: 0, bezPremii: true }), true);
  assert.equal(zaslaniaSie({ ile: 0, przeciw: "Actor.a" }), true);
  assert.equal(zaslaniaSie({ ile: 0, przeciw: "", bezPremii: false }), false);
  assert.equal(liczbaZaslon({ ile: 0, bezPremii: true }), 0);
});

test("licznik od ostatniego ataku: atak zeruje, nowa tura i runda też, a Więcej Prochu czeka na strzał", () => {
  const sz = zdarzenieBojowe("Szybkie Przeładowanie"), proch = zdarzenieBojowe("Więcej Prochu");
  const ile = (p, k, kl = K) => liczbaZPamieci(p, kl, k);
  let p = zapiszZdarzenia({ walka: "w" }, [sz], K);
  p = zapiszZdarzenia(p, ["przeladowanie", sz], K);
  p = zapiszZdarzenia(p, [proch], K);
  assert.deepEqual(["reakcjeBojoweRunda", "szybkiePrzeladowanieTura", "precyzjaTura", "wiecejProchu"].map(k => ile(p, k)), [3, 2, 0, 1]);
  const tura2 = { tura: "w|1|1", runda: "w|1" }, runda2 = { tura: "w|2|0", runda: "w|2" };
  assert.deepEqual(["reakcjeBojoweRunda", "szybkiePrzeladowanieTura"].map(k => ile(p, k, tura2)), [3, 0]);
  assert.deepEqual(["reakcjeBojoweRunda", "wiecejProchu"].map(k => ile(p, k, runda2)), [0, 1]);
  const poAtaku = zapiszZdarzenia(p, ["atak", "atak:dystans"], K);
  assert.deepEqual(["reakcjeBojoweRunda", "szybkiePrzeladowanieTura", "wiecejProchu"].map(k => ile(poAtaku, k)), [0, 0, 0]);
  assert.equal(ile(zapiszZdarzenia(poAtaku, [sz], K), "reakcjeBojoweRunda"), 1);
  assert.equal(ile(null, "reakcjeBojoweRunda"), 0);
});

test("przykład z łukiem: dwa Szybkie Przeładowania, Trofeum, Sprawność i Specjalizacja dają 13 obrażeń", () => {
  const trofeum = wpis("przedmioty/trofeum-z-niedzwiedzia.md"), strzal = wpis("atuty/sprawnosc-bojowa-szybki-strzal.md");
  const efekty = [...efektyAtutow([strzal]), ...trofeum.system.efekty.map(e => ({ ...e, zrodlo: trofeum.name }))];
  assert.equal(potrzebujePamieci(efekty), true);
  const sz = zdarzenieBojowe("Szybkie Przeładowanie");
  const p = zapiszZdarzenia(zapiszZdarzenia({ walka: "w" }, [sz], K), [sz], K);
  const w = wierszeBroniZAtutow(dodajLiczby(efekty, stanPamieci(p, K).liczby), { wrecz: false });
  assert.deepEqual(w.map(x => [x.aktywne, x.premiaObrazen, x.liczba.ile]), [[true, 2, 2], [true, 2, 2]]);
  const specjalizacja = { etykieta: "Specjalizacja", premiaObrazen: 1 };
  assert.equal(wynik([specjalizacja, ...w], { obrazenia: 3, typ: "fizyczne" }, { sukcesy: 6 }).obrazenia[0].wynik, 13);
  // Poza walką liczbę wpisuje gracz.
  const bez = wierszeBroniZAtutow(dodajLiczby(efekty, stanPamieci(null, {}).liczby), { wrecz: false });
  assert.deepEqual(bez.map(x => x.premiaObrazen), [0, 0]);
  assert.equal(policzWiersz(bez[0], 2).premiaObrazen, 2);
});

test("Ostrożne Dosypywanie: każde użycie Więcej Prochu obniża próg Zacięcia o 1", () => {
  const efekty = efektyAtutow([wpis("atuty/sprawnosc-bojowa-ostrozne-dosypywanie.md")]);
  const w = wierszeBroniZAtutow(dodajLiczby(efekty, { wiecejProchu: 2 }), { rodzaje: ["palna"], zaciecie: 3 });
  assert.equal(progZacieciaPoAtutach(3, w), 1);
  assert.equal(progZacieciaPoAtutach(3, wierszeBroniZAtutow(dodajLiczby(efekty, {}), { zaciecie: 3 })), 3);
});

test("Falująca Zasłona: Obrona za każdy sukces do następnej tury", () => {
  const c = wpis("atuty/szkoly-fechtunku/falujaca-zaslona.md").system;
  assert.equal((c.efekty ?? []).length, 0);
  assert.deepEqual([c.czasowy.tury, c.czasowy.koniec], [1, "nastepnaTuraUzywajacego"]);
  assert.deepEqual(c.czasowy.efekty.map(e => [e.rodzaj, e.cel, e.wartosc, e.rosnie]), [["pula", "obrona", 1, true]]);
  assert.equal(ileRazy({ falujacaZaslona: true }, { sukcesy: 3 }), 3);
  assert.equal(ileRazy({ falujacaZaslona: true }, { sukcesy: 0 }), 0);
});
