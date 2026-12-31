/** Darmowe atuty, atrybuty i zaklęcia na początku gry (module/rules/darmowe.mjs) i drugie Pochodzenie Mieszańca. */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { SYSTEM_ID, ATRYBUTY, UMIEJETNOSCI } from "../module/config.mjs";
import { darmoweAtuty, czekaNaAtut, czekajaceDarmowe, czekajaceZaklecia, zbedneZaklecia, zaNiskiAtrybut } from "../module/rules/darmowe.mjs";
import { czekajaceWybory, flagaPoczatku, kluczWyboru } from "../module/rules/plemie.mjs";
import { maPoczatek } from "../module/rules/poczatek.mjs";
import { zakupy } from "../module/rules/zakupy.mjs";
import { kosztPostaci, kosztPoziomu, poziomyStartowe, cofnijAtrybuty } from "../module/rules/rozwoj.mjs";
import { sumyAtutow, uwagiTworzenia, TWORZENIE_DOMYSLNE } from "../module/rules/tworzenie.mjs";
import { dokument, rozbierz } from "../tools/pola.mjs";

const plik = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(new URL(`../content/${sciezka}`, import.meta.url), "utf8")));
const stan = nazwa => ({ ...plik(`stany/${nazwa}.md`), id: "stan" });
/** Atut z treści, już naliczony na karcie. */
const naliczony = nazwa => { const d = plik(`atuty/${nazwa}.md`); return { ...d, id: nazwa, flags: { [SYSTEM_ID]: { naliczone: d.system.poczatek } } }; };
const darmowy = (id, name, zrodlo, wybor, koszt) => {
  const flags = flagaPoczatku(zrodlo, `atut:${wybor}`);
  if (koszt !== undefined) flags[SYSTEM_ID].odPoczatku.koszt = koszt;
  return { id, name, type: "cecha", system: { rodzaj: "uzytkowa", koszt: 0 }, flags };
};
const CP = "Czytanie i Pisanie", SB = "Specjalizacja w Broni";
const pusty = { dodaj: [], zwolnij: [], przepisz: [], przywroc: [], usun: [] };

test("Szlachta daje Czytanie i Pisanie i Specjalizację, a wariant poznajemy po nazwie z listy", () => {
  const s = stan("szlachta");
  assert.deepEqual(darmoweAtuty([s]).dodaj, [{ nazwa: CP, zrodla: ["stan"] }, { nazwa: SB, zrodla: ["stan"] }]);
  const cp = darmowy("cp", CP, "stan", CP), sb = darmowy("sb", "Specjalizacja w Broni: Kolna", "stan", SB);
  assert.deepEqual(darmoweAtuty([s, cp, sb]), pusty);
  assert.deepEqual(czekajaceDarmowe(s, [s, cp]), { atuty: [SB], zaklecia: 0 });
  assert.deepEqual(darmoweAtuty([cp, sb]).usun, ["cp", "sb"], "bez stanu znikają");
  // Kupiona Specjalizacja z innym rodzajem broni nie zastępuje darmowej.
  assert.deepEqual(czekajaceDarmowe(s, [s, cp, { id: "x", name: "Specjalizacja w Broni: Palna", type: "cecha", system: { koszt: 20 } }]).atuty, [SB]);
  assert.deepEqual(darmoweAtuty([stan("mieszczanin")]).dodaj.map(d => d.nazwa), ["Rzemiosło"]);
  assert.deepEqual(darmoweAtuty([stan("kmiec")]), pusty);
});

test("ten sam atut z dwóch źródeł jest jeden i znika dopiero z ostatnim", () => {
  const s = stan("szlachta"), skryba = naliczony("rzemioslo-skryba"), cp = darmowy("cp", CP, "stan", CP), sb = darmowy("sb", SB, "stan", SB);
  assert.deepEqual(darmoweAtuty([s, skryba]).dodaj[0], { nazwa: CP, zrodla: ["stan", "rzemioslo-skryba"] });
  assert.deepEqual(darmoweAtuty([s, skryba, cp, sb]), pusty);
  assert.deepEqual(darmoweAtuty([skryba, cp, sb]), { ...pusty, przepisz: [{ id: "cp", zrodlo: "rzemioslo-skryba" }], usun: ["sb"] });
  assert.deepEqual(darmoweAtuty([skryba, cp, darmowy("cp2", CP, "stan", CP)]).usun, ["cp2"], "nadmiarowy znika");
  assert.deepEqual(darmoweAtuty([{ ...skryba, flags: {} }]), pusty, "nienaliczony atut nic nie daje");
});

test("atut kupiony wcześniej staje się darmowy, a potem znów kosztuje", () => {
  const s = stan("szlachta"), kupiony = { id: "cp", name: "czytanie i pisanie", type: "cecha", system: { koszt: 20 } };
  const w = darmoweAtuty([s, kupiony]);
  assert.deepEqual(w.zwolnij, [{ id: "cp", nazwa: CP, koszt: 20, zrodla: ["stan"] }]);
  assert.deepEqual(w.dodaj.map(d => d.nazwa), [SB]);
  assert.deepEqual(czekajaceDarmowe(s, [s, kupiony]).atuty, [SB, CP]);
  assert.deepEqual(darmoweAtuty([darmowy("cp", CP, "stan", CP, 20)]), { ...pusty, przywroc: [{ id: "cp", koszt: 20 }] });
});

test("Trening Magiczny zabiera Specjalizację w Broni, zostawia Czytanie i Pisanie i daje 3 zaklęcia, przed stanem i po nim", () => {
  const s = stan("szlachta"), t = naliczony("trening-magiczny");
  for (const lista of [[s, t], [t, s]]) {
    assert.deepEqual(czekajaceDarmowe(s, lista), { atuty: [CP], zaklecia: 0 });
    assert.deepEqual(czekajaceDarmowe(t, lista), { atuty: ["Specjalizacja Magiczna"], zaklecia: 3 });
  }
  assert.deepEqual(darmoweAtuty([s, t, darmowy("cp", CP, "stan", CP), darmowy("sb", "Specjalizacja w Broni: Kolna", "stan", SB)]).usun, ["sb"]);
  assert.deepEqual(darmoweAtuty([s, darmowy("cp", CP, "stan", CP)]).dodaj.map(d => d.nazwa), [SB], "po usunięciu Treningu wraca");
  // Okno Specjalizacji otwarte przed dodaniem Treningu albo u dwóch osób naraz nie da już atutu.
  assert.equal(czekaNaAtut(s, `atut:${SB}`, [s]), true);
  assert.equal(czekaNaAtut(s, `atut:${SB}`, [s, t]), false);
  assert.equal(czekaNaAtut(s, `atut:${SB}`, [s, darmowy("sb", "Specjalizacja w Broni: Kolna", "stan", SB)]), false);
  assert.equal(czekaNaAtut(undefined, `atut:${SB}`, []), false);
});

test("zaklęcia: brakujące numery, zbędne po zmianie atutu i ostrzeżenie o atrybucie", () => {
  const t = naliczony("licencjonowany-mag"), z = nr => ({ id: `z${nr}`, name: `Z${nr}`, type: "slowo", system: {}, flags: flagaPoczatku(t.id, `zaklecie:${nr}`) });
  assert.deepEqual(czekajaceZaklecia(t, [t, z(1), z(3)]), [2]);
  assert.deepEqual(czekajaceZaklecia({ ...t, flags: { [SYSTEM_ID]: { naliczone: { umiejetnosci: [] } } } }, []), [], "flaga sprzed tego pola");
  const mniej = { ...t, flags: { [SYSTEM_ID]: { naliczone: { zaklecia: 1 } } } };
  assert.deepEqual(zbedneZaklecia(mniej, [z(1), z(2), z(3)]), ["z2", "z3"]);
  const krag = naliczony("krag-zywiolow"), slowo = n => ({ id: n, name: n, type: "slowo", system: {}, flags: flagaPoczatku(krag.id, `slowo:${n}`) });
  assert.deepEqual(zbedneZaklecia(krag, [slowo("Ogień"), slowo("Sfera")]), ["Sfera"]);
  const atrybuty = { intelekt: { wartosc: 2 }, charyzma: { wartosc: 1 }, intuicja: { wartosc: 3 } };
  assert.deepEqual(["slowo", "wezwanie", "emanacja"].map(r => zaNiskiAtrybut(r, 2, atrybuty)), ["", "charyzma", ""]);
  assert.equal(zaNiskiAtrybut("slowo", 3, atrybuty), "intelekt");
});

test("darmowy atut nie liczy się do PD, limitów ani zakupów", () => {
  const s = stan("szlachta"), cp = darmowy("cp", CP, "stan", CP);
  const { grupy } = kosztPostaci({ przedmioty: [s, cp] });
  assert.deepEqual(sumyAtutow(grupy, { ...TWORZENIE_DOMYSLNE, trybZdolnosci: "sztuki", limitZdolnosci: 0 }).map(x => [x.suma, x.sztuk, x.przekroczony]), [[0, 0, false], [0, 0, false], [0, 0, false]]);
  // Rzeczy sprzed znaczników są darmowe po nazwie; darmowy atut nie może udawać, że stan dał już ekwipunek.
  const noz = { id: "n", name: "Nóż", type: "bron", system: { cena: "50 g", ilosc: 1 } };
  assert.equal(zakupy([s, noz]).suma, 0);
  assert.equal(zakupy([s, cp, noz]).suma, 0);
});

test("atrybut startowy z atutu nic nie kosztuje, a po usunięciu wraca kupiony poziom albo 1", () => {
  assert.deepEqual(Object.keys(ATRYBUTY).filter(k => k in UMIEJETNOSCI), [], "poziomyStartowe trzyma jedne i drugie razem");
  const d = naliczony("dziecko-ulicy"), startowe = poziomyStartowe([d]);
  assert.equal(startowe.zrecznosc, 2);
  const koszt = (wartosc, przedmioty) => kosztPostaci({ atrybuty: { zrecznosc: { wartosc } }, przedmioty }).grupy.find(g => g.klucz === "atrybuty").razem;
  assert.deepEqual([koszt(2, []), koszt(2, [d]), koszt(3, [d])], [20, 0, 30]);
  assert.deepEqual([kosztPoziomu("atrybut", "zrecznosc", 2, { startowy: 2 }), kosztPoziomu("atrybut", "zrecznosc", 3, { startowy: 2 })], [0, 30]);
  const stare = d.system.poczatek.atrybuty, a = wartosc => ({ zrecznosc: { wartosc } });
  assert.deepEqual(cofnijAtrybuty(a(2), stare), { zrecznosc: 1 });
  assert.deepEqual(cofnijAtrybuty(a(2), stare, {}, { zrecznosc: 2 }), {}, "poziom kupiony wcześniej");
  assert.deepEqual(cofnijAtrybuty(a(3), stare), {}, "podniesiony wyżej zostaje");
  assert.deepEqual(cofnijAtrybuty(a(2), undefined), {});
  assert.deepEqual(naliczony("dziecko-dziczy").system.poczatek.atrybuty, [{ atrybut: "intuicja", poziom: 2 }]);
});

test("Mieszaniec wybiera drugie Pochodzenie, bez tego, które ma, i bez Starorzecznego", () => {
  const r = { ...plik("plemiona/rzeczniacy.md"), id: "p1" }, m = naliczony("mieszaniec"), staro = "Ławica (Starorzeczny)";
  const [pierwszy] = czekajaceWybory(r, []);
  const wybrane = (w, opcja) => ({ id: opcja, name: opcja, type: "cecha", system: {}, flags: flagaPoczatku("p1", kluczWyboru(w), opcja) });
  assert.deepEqual(czekajaceWybory(r, [m]).map(kluczWyboru), ["cecha:Pochodzenie"], "najpierw pierwsze");
  for (const { nazwa } of pierwszy.opcje) {
    const drugie = czekajaceWybory(r, [m, wybrane(pierwszy, nazwa)]).filter(w => w.rodzaj === "cecha");
    if (nazwa === staro) { assert.deepEqual(drugie, []); continue; }
    assert.deepEqual(drugie.map(kluczWyboru), ["cecha:Pochodzenie:2"]);
    assert.equal(drugie[0].opcje.length, 7);
    assert.ok(!drugie[0].opcje.some(o => [nazwa, staro].includes(o.nazwa)));
  }
  const khar = wybrane(pierwszy, "Napad (Khar)"), lub = wybrane({ ...pierwszy, nr: 2 }, "Trofeum Przewodnika (Luborianin)");
  assert.deepEqual(czekajaceWybory(r, [m, khar, lub]).map(kluczWyboru), ["przedmiot:Trofeum Przewodnika"], "zależny wybór też po drugim");
  const [znowu] = czekajaceWybory(r, [m, lub]).filter(w => w.rodzaj === "cecha");
  assert.deepEqual([kluczWyboru(znowu), znowu.opcje.length], ["cecha:Pochodzenie", 7], "po usunięciu pierwszego");
  assert.deepEqual(czekajaceWybory(r, [khar]), [], "bez Mieszańca bez zmian");
});

test("uwagi kreatora mówią, czego gracz nie wybrał, a okno atutu zna nowe pola", () => {
  const s = stan("szlachta"), t = naliczony("trening-magiczny"), lista = [s, t];
  const uwagi = uwagiTworzenia({ pd: { wartosc: 0, koszty: [] }, limity: TWORZENIE_DOMYSLNE, atrybuty: {}, umiejetnosci: {}, definicje: UMIEJETNOSCI, przedmioty: lista });
  assert.deepEqual(uwagi.filter(u => u.klucz === "darmowe").map(u => [u.nazwa, u.typ, u.atuty.length, u.zaklecia]), [["Szlachta", "stan", 1, 0], ["Trening Magiczny", "cecha", 1, 3]]);
  for (const p of [{ atuty: ["A"] }, { zabieraAtuty: ["A"] }, { slowa: ["A"] }, { zaklecia: 1 }, { drugiWybor: "A" }, { atrybuty: [{ atrybut: "sila", poziom: 2 }] }]) assert.equal(maPoczatek(p), true, JSON.stringify(p));
  assert.equal(maPoczatek({ atuty: [""], zaklecia: 0, drugiWybor: " ", atrybuty: [] }), false);
});

test("błędy w pliku atutu są po polsku", () => {
  const zly = poczatek => () => dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X", poczatek }, opis: "" });
  assert.throws(zly({ atrybuty: { zwinnosc: 2 } }), /nieznany atrybut „zwinnosc”/);
  assert.throws(zly({ atrybuty: { sila: 0 } }), /co najmniej 1/);
  assert.throws(zly({ zaklecia: 0 }), /co najmniej 1/);
  assert.throws(zly({ rodzajeZaklec: ["slowo"] }), /podaj też „zaklecia”/);
  assert.throws(zly({ zaklecia: 1, rodzajeZaklec: ["piesn"] }), /nieznane wartości piesn/);
  assert.throws(zly({ bezOpcji: ["A"] }), /drugiWybor/);
});
