// Poprawki zasad po porównaniu systemu z podręcznikiem na stronie (docs/PYTANIA-DO-AUTORA.md, „Do poprawki w systemie”).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { grupujZdolnosci, toAtak, zdolnosciPostaci } from "../module/rules/zdolnosci.mjs";
import { efektyAtutow, pasujeDoAtaku, wierszeBroniZAtutow } from "../module/rules/atuty.mjs";

const TRESC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
/** Wpis z pliku treści, tak jak trafia do kompendium. */
const tresc = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, sciezka), "utf8")));

test("dodatkowe obrażenia z jednego źródła to jedna pozycja okna ataku", () => {
  const o = (wartosc, dane = {}) => ({ rodzaj: "bron", cel: "obrazenia", wartosc, zrodlo: "Grzmot", ...dane });
  const sumy = (efekty, atak = { okazyjny: true }) => wierszeBroniZAtutow(efekty, atak).map(w => [w.etykieta, w.premiaObrazen, w.aktywne]);
  assert.deepEqual(sumy([o(1, { atak: "okazyjny" }), o(4, { atak: "okazyjny" })]), [["Grzmot", 5, true]], "Grzmot z 2 Wzmocnieniami");
  assert.deepEqual(sumy([o(1, { atak: "okazyjny" }), o(4)], { wrecz: true }), [["Grzmot", 4, true]], "tylko pasujące do ataku");
  assert.deepEqual(sumy([o(2), o(2, { zrodlo: "Święty Młot" })]), [["Grzmot", 2, true], ["Święty Młot", 2, true]]);
  assert.equal(sumy([o(1), o(1, { zawsze: false })]).length, 2, "pozycja do zaznaczenia zostaje osobno");
  assert.equal(sumy([o(1), o(1, { zaKazde: "Maść" })]).length, 2, "pozycja z liczbą zostaje osobno");
  assert.equal(wierszeBroniZAtutow([o(1), o(1, { cel: "penetracja" })], {}).length, 2, "przebicie to osobna pozycja");
});

test("Szpony: +1 obrażenie przy pięściach, Kłach, Szczypcach i Niedźwiedziej Łapie, ale nie przy broni białej", () => {
  for (const b of ["kly", "szczypce", "niedzwiedzia-lapa"]) assert.equal(tresc(`bron/${b}.md`).system.naturalna, true, b);
  assert.equal(tresc("bron/szabla.md").system.naturalna, undefined);
  const efekty = efektyAtutow([tresc("atuty/dotkniety-mgla-szpony.md")]);
  const premia = atak => wierszeBroniZAtutow(efekty, atak).reduce((s, w) => s + (w.premiaObrazen ?? 0), 0);
  assert.equal(premia({ bezBroni: true, wrecz: true }), 1, "pięści");
  assert.equal(premia({ naturalna: true, wrecz: true }), 1, "Kły, Szczypce, Łapa");
  assert.equal(premia({ wrecz: true }), 0, "broń biała");
  assert.equal(premia({ wrecz: false }), 0, "broń dystansowa");
  // Warunek „bezBroni” (Pięściarz, Tatuaż Tygrysa) zostaje bez zmian: tylko pięści.
  assert.equal(pasujeDoAtaku("bezBroni", { naturalna: true, wrecz: true }), false);
  assert.equal(pasujeDoAtaku("bezBroniBialej", { bezBroni: true }), true);
});

test("Atak Okazyjny z atutu zużywa Reakcję, a darmowy jest tylko tam, gdzie zasady tak mówią", () => {
  const zaReakcje = { "kontra": "Kontra", "bum": "Bum", "wlocznia-kietliczy": "Włócznia Kietliczy", "dotkniety-mgla-kly": "Kły: Atak Okazyjny",
    "szkoly-fechtunku/dzikie-ciecia": "Dzikie Cięcia", "szkoly-fechtunku/gotowy-do-ataku": "Gotowy do Ataku",
    "szkoly-fechtunku/prawo-rozy": "Prawo Róży", "szkoly-fechtunku/szkola-sowy": "Szkoła Sowy: drugi Atak Okazyjny",
    "szkoly-fechtunku/postawa-sowy": "Postawa Sowy: Atak Okazyjny", "szkoly-fechtunku/blyskawiczny-atak": "Błyskawiczny Atak" };
  for (const [plik, nazwa] of Object.entries(zaReakcje)) {
    const atut = { id: "a", ...tresc(`atuty/${plik}.md`) };
    assert.ok(!atut.system.efekty.some(e => e.rodzaj === "darmowe" && e.cel === "atakOkazyjny"), plik);
    const lista = zdolnosciPostaci({ items: [atut] });
    const z = lista.find(x => x.nazwa === nazwa);
    assert.ok(z, `${plik}: brak pozycji ${nazwa}`);
    assert.equal(z.koszt.rodzaj, "reakcja", plik);
    assert.ok(toAtak(z), plik);
    assert.ok(grupujZdolnosci(lista).reakcje.includes(z), plik);
  }
  // Darmowe zostają: Morderczy Taniec („będzie darmowy”) i Furia (atak w ramach reakcji Rozładowanie Gniewu).
  for (const plik of ["szkoly-fechtunku/morderczy-taniec", "furia"]) {
    const atut = tresc(`atuty/${plik}.md`);
    assert.ok(atut.system.efekty.some(e => e.rodzaj === "darmowe" && e.cel === "atakOkazyjny"), plik);
  }
  const bum = fs.readFileSync(path.join(TRESC, "atuty/bum.md"), "utf8").replace("atak: okazyjny", "atak: celowanie");
  assert.throws(() => dokument("atuty/bum.md", rozbierz(bum)), /może mieć wartość „okazyjny”.*„wrecz” albo „dystans”/);
});

import { wierszeCelowaniaZAtutow } from "../module/rules/atuty.mjs";
import { wierszeWynikuAtaku, preparatyCelu } from "../module/rules/skrypty.mjs";
import { wynikCelu } from "../module/czat/karty.mjs";

/** Karta ataku z jednym celem (bez Foundry): broń 4 Fizyczne, Pancerz celu 2. */
const kartaAtaku = (efekty, bron = {}) => ({ atak: { bron: { obrazenia: 4, typ: "fizyczne", rodzaje: [], ...bron }, efekty, cele: [] } });
const obronaCelu = { sukcesy: 1, pancerz: 2, odpornosc: 0, ochrona: {} };

test("Wyrwanie: osobne obrażenia Fizyczne za Celowanie, Pancerz zmniejsza je osobno", () => {
  const efekty = efektyAtutow([tresc("atuty/szkoly-fechtunku/wyrwanie.md")]);
  assert.deepEqual(wierszeCelowaniaZAtutow(efekty, { celowanie: 0 }), []);
  const [w] = wierszeCelowaniaZAtutow(efekty, { celowanie: 3 });
  assert.deepEqual([w.wyrwanie, w.premiaObrazen, w.aktywne], [3, undefined, false]);
  // Trafienie 4 + 2 Przebicia − Pancerz 2 = 4; Wyrwanie 3 − Pancerz 2 = 1, osobno.
  const wynik = wynikCelu(kartaAtaku({ wyrwanie: 3 }), { obrona: obronaCelu }, { sukcesy: 3 });
  assert.deepEqual(wynik.obrazenia.map(o => [o.zrodlo ?? "", o.typ, o.surowe, o.wynik]), [["", "fizyczne", 6, 4], ["wyrwanie", "fizyczne", 3, 1]]);
  // Bez Wyrwania jedna pozycja; przy chybieniu nic.
  assert.equal(wynikCelu(kartaAtaku({}), { obrona: obronaCelu }, { sukcesy: 3 }).obrazenia.length, 1);
  assert.equal(wynikCelu(kartaAtaku({ wyrwanie: 3 }), { obrona: obronaCelu }, { sukcesy: 0 }).obrazenia, undefined);
});

test("Rozpoznanie Gruntu: bez obrażeń broni, Przebicia zadają obrażenia, trafienie daje Celowanie", () => {
  const [w] = wierszeWynikuAtaku([], { skrypt: "rozpoznanieGruntu" }, { obrazeniaBroni: 4 });
  assert.deepEqual([w.premiaBroni, w.zerujBron, w.celowaniePoTrafieniu], [-4, true, true]);
  const efekty = { premiaBroni: w.premiaBroni, zerujBron: true, celowaniePoTrafieniu: true, preparaty: [{ nazwa: "Oliwa" }] };
  // 4 sukcesy na 1 obrony: 3 Przebicia − Pancerz 2 = 1; drugi typ broni się nie liczy.
  const wynik = wynikCelu(kartaAtaku(efekty, { drugiTyp: "obuchowe", drugieObrazenia: 2 }), { obrona: obronaCelu }, { sukcesy: 4 });
  assert.deepEqual([wynik.trafienie, wynik.celowanie, wynik.obrazenia.map(o => o.wynik)], [true, true, [1]]);
  // Stałe premie (flanka, atuty) się doliczają, jak przy Dwóch Sztychach.
  assert.equal(wynikCelu(kartaAtaku({ ...efekty, premiaObrazen: 1 }), { obrona: obronaCelu }, { sukcesy: 4 }).obrazenia[0].wynik, 2);
  // To zwykłe trafienie: preparaty działają na trafionym.
  assert.equal(preparatyCelu(efekty, wynik).length, 1);
  assert.equal(wynikCelu(kartaAtaku(efekty), { obrona: obronaCelu }, { sukcesy: 0 }).celowanie, undefined);
});

import { policzPochodne, migrujTarcze } from "../module/rules/pochodne.mjs";
import { ATRYBUTY } from "../module/config.mjs";
import { zamianyZaslony, zamianyObrony } from "../module/rules/atuty.mjs";

/** Postać do wyliczeń (atrybuty 1, podstawa Zasłony i Parowania 1). */
function postac(atr = {}) {
  const atrybuty = {};
  for (const k of Object.keys(ATRYBUTY)) atrybuty[k] = { wartosc: atr[k] ?? 1, mod: 0 };
  return {
    atrybuty,
    zdrowie: { fizyczne: 0, obuchowe: 0, sposob: "czlowiek", atrybuty: [], bonusy: [], mutacje1: 0, mutacje2: 0 },
    zatrucie: { atrybuty: [], bonusy: [] }, pancerz: { mod: 0 }, odpornosc: { mod: 0 }, obrona: { mod: 0 },
    zaslona: { podstawa: 1, mod: 0, atrybuty: [], bonusy: [] }, parowanie: { podstawa: 1, mod: 0, atrybuty: [], bonusy: [] },
    unik: { atrybut: "zrecznosc", mod: 0, atrybuty: [], bonusy: [] }, ruch: { sposob: "podstawowy", atrybut: "", bonusy: [] },
    ciezar: { wlasny: 0, mod: 0 }, splendor: { bazowy: 0 }, heroizm: { wartosc: 0 },
    pd: { start: 0, bonus: 0, przychody: [], rozchody: [] }
  };
}

test("Tarcze: premia tarczy zastępuje podstawę 1 w Zasłonie i Parowaniu", () => {
  const tarcza = plik => tresc(`pancerze/${plik}.md`).system;
  const premie = { puklerz: [1, 3], kalkan: [2, 2], tarcza: [3, 3], pawez: [4, 4] };
  for (const [plik, [zaslona, parowanie]] of Object.entries(premie)) {
    assert.deepEqual([tarcza(plik).zaslona, tarcza(plik).parowanie], [zaslona, parowanie], plik);
    const s = postac();
    policzPochodne(s, { tarcze: [tarcza(plik)] });
    assert.deepEqual([s.zaslona.wartosc, s.parowanie.wartosc, s.zaslona.tarcza], [zaslona, parowanie, zaslona], plik);
  }
  // Bez tarczy podstawa 1; bonusy i modyfikator dochodzą jak dotąd.
  const bez = postac();
  policzPochodne(bez, {});
  assert.deepEqual([bez.zaslona.wartosc, bez.parowanie.wartosc, bez.zaslona.tarcza], [1, 1, 0]);
  const z = postac();
  z.zaslona.mod = 1;
  policzPochodne(z, { tarcze: [tarcza("tarcza")] });
  assert.equal(z.zaslona.wartosc, 4);
  // Mistrzostwo w Tarczy (zaznaczone „z Tarczą”): +1 do obu przy każdej tarczy.
  const mistrz = efektyAtutow([tresc("atuty/mistrzostwo-w-tarczy.md")]);
  const m = postac();
  policzPochodne(m, { tarcze: [tarcza("kalkan")], atuty: mistrz.map(e => ({ ...e, zawsze: true })) });
  assert.deepEqual([m.zaslona.wartosc, m.parowanie.wartosc], [3, 3]);
  // Charyzmatyczna Obrona: Charyzma zamiast premii tarczy (Charyzma 3, Kałkan 2: +1 do Zasłony 2).
  const ch = efektyAtutow([tresc("atuty/charyzmatyczna-obrona.md")]);
  assert.deepEqual(zamianyZaslony(ch, { pule: { charyzma: 3 }, tarcza: 2 }).map(w => w.wartosc), [1]);
  // Zastawa: atrybut zamiast całego Parowania (Siła 5, Tarcza 3: +2).
  const zastawa = efektyAtutow([{ name: "Zastawa", type: "cecha", system: { aktywna: true, efekty: [{ rodzaj: "zamiana", cel: "parowanie", atrybut: "sila", zawsze: false }] } }]);
  assert.deepEqual(zamianyObrony(zastawa, { reakcja: "parowanie", pule: { sila: 5 }, parowanie: 3 }).map(w => w.wartosc), [2]);
  // Tarcze zapisane przed poprawką: Parowanie 0 dostaje premię Zasłony; Puklerz i nowe tarcze bez zmian.
  assert.deepEqual(migrujTarcze({ zaslona: 3, parowanie: 0 }), { zaslona: 3, parowanie: 3 });
  assert.deepEqual(migrujTarcze({ zaslona: 1, parowanie: 3 }), { zaslona: 1, parowanie: 3 });
  assert.deepEqual(migrujTarcze({ zaslona: 0, parowanie: 0 }), { zaslona: 0, parowanie: 0 });
  assert.deepEqual(migrujTarcze({ nazwa: "częściowa zmiana" }), { nazwa: "częściowa zmiana" });
});

import { SYSTEM_ID } from "../module/config.mjs";
import { maPoczatek } from "../module/rules/poczatek.mjs";
import { poziomyStartowe, cofnijStartowe } from "../module/rules/rozwoj.mjs";

test("Trening Magiczny zabiera cały Trening Rycerski: Sterowanie, Etykietę i umiejętność bojową od stanu", () => {
  const trening = tresc("atuty/trening-magiczny.md");
  assert.equal(trening.system.poczatek.bezUmiejetnosciStanu, true);
  assert.equal(maPoczatek(trening.system.poczatek), true);
  // Szlachta po wyborze Broni Lekkiej: stan ma ją na liście umiejętności (zastosujStan).
  const szlachta = tresc("stany/szlachta.md");
  szlachta.system.umiejetnosci.push({ umiejetnosc: "bronLekka", poziom: 2 });
  const plemie = { type: "plemie", system: { umiejetnosci: [{ umiejetnosc: "etykieta", poziom: 1 }] } };
  assert.deepEqual(poziomyStartowe([plemie, szlachta]), { etykieta: 2, sterowanie: 2, bronLekka: 2 });
  // Atut liczy się dopiero naliczony; wtedy zostaje tylko to, co dają inne źródła.
  assert.deepEqual(poziomyStartowe([plemie, szlachta, trening]), { etykieta: 2, sterowanie: 2, bronLekka: 2 });
  const naliczony = { ...trening, flags: { [SYSTEM_ID]: { naliczone: trening.system.poczatek } } };
  const inne = poziomyStartowe([plemie, szlachta, naliczony]);
  assert.deepEqual(inne, { etykieta: 1 });
  // Cofnięcie na karcie: poziomy od stanu wracają do poziomu z plemienia albo 0; kupione wyżej zostają.
  const um = { sterowanie: { poziom: 2 }, etykieta: { poziom: 2 }, bronLekka: { poziom: 3 } };
  assert.deepEqual(cofnijStartowe(um, szlachta.system.umiejetnosci, inne), { sterowanie: 0, etykieta: 1 });
});

import { czekajaceWybory, flagaPoczatku } from "../module/rules/plemie.mjs";

test("Lwia Brawura: pierwszy Brawurowy Popis do wyboru za darmo (Leorianie i Rzeczniak leorskiego pochodzenia)", () => {
  const popisy = fs.readdirSync(path.join(TRESC, "atuty")).filter(f => f.startsWith("brawurowy-popis-"))
    .map(f => tresc(`atuty/${f}`).name).sort();
  assert.equal(popisy.length, 8);
  const leorianie = { id: "L", ...tresc("plemiona/leorianie.md") };
  const [wybor] = czekajaceWybory(leorianie, []);
  assert.equal(wybor.nazwa, "Darmowy Brawurowy Popis");
  assert.deepEqual(wybor.opcje.map(o => o.nazwa).sort(), popisy);
  // Postać, która ma już jakikolwiek Popis (np. kupiony za 10 PD), nie dostaje darmowego; po wyborze pytanie znika.
  const mam = { type: "cecha", name: popisy[0] };
  assert.deepEqual(czekajaceWybory(leorianie, [mam]), []);
  // Przedmiot o nazwie opcji (nie cecha) nie zamyka wyboru.
  assert.equal(czekajaceWybory(leorianie, [{ type: "przedmiot", name: popisy[0] }]).length, 1);
  const wybrany = { type: "cecha", name: popisy[1], flags: flagaPoczatku("L", "przedmiot:Darmowy Brawurowy Popis", popisy[1]) };
  assert.deepEqual(czekajaceWybory(leorianie, [wybrany]), []);
  // Rzeczniak: pytanie dopiero po wybraniu leorskiego pochodzenia.
  const rzeczniacy = { id: "R", ...tresc("plemiona/rzeczniacy.md") };
  const nazwy = przedmioty => czekajaceWybory(rzeczniacy, przedmioty).map(w => w.nazwa);
  assert.ok(!nazwy([]).includes("Darmowy Brawurowy Popis"));
  const leorskie = { type: "cecha", name: "Lwia Brawura (Leorianin)", flags: flagaPoczatku("R", "cecha:Pochodzenie", "Lwia Brawura (Leorianin)") };
  assert.deepEqual(nazwy([leorskie]), ["Darmowy Brawurowy Popis"]);
});

import { zamianyUmiejetnosciZAtutow } from "../module/rules/atuty.mjs";
import { zamianyUmiejetnosci } from "../module/rules/bron.mjs";

test("inna umiejętność bojowa zamiast zwykłej: test idzie atrybutem nowej umiejętności", () => {
  const pule = { sila: 2, zrecznosc: 4, intuicja: 3, intelekt: 1, charyzma: 1 };
  const poziomy = { bronLekka: 1, bronCiezka: 3, walkaWrecz: 2, wystepy: 2 };
  const pula = (a, u) => pule[a] + (poziomy[u] ?? 0);
  const wiersze = (plik, test) => zamianyUmiejetnosciZAtutow(efektyAtutow([tresc(`atuty/${plik}.md`)]), { pula, ...test })
    .map(w => [w.atrybut, w.umiejetnosc, w.wartosc]);
  const szabla = { umiejetnosc: "bronLekka", atrybut: "zrecznosc", bron: { nazwa: "Szabla", rodzaje: [] } };
  // Szkoła Dębu: Siła 2 + Broń Ciężka 3 zamiast Zręczność 4 + Broń Lekka 1.
  assert.deepEqual(wiersze("szkoly-fechtunku/szkola-debu", szabla), [["sila", "bronCiezka", 0]]);
  // Umiejętność niebojowa jak dotąd: Taniec Ostrzy (Występy) swoim atrybutem.
  const [taniec] = wiersze("taniec-ostrzy", szabla);
  assert.equal(taniec[1], "wystepy");
  assert.notEqual(taniec[0], "zrecznosc");
  // Atrybut podany wprost w opisie atutu (pole „atrybut”) wygrywa.
  const plik = fs.readFileSync(path.join(TRESC, "atuty/szkoly-fechtunku/szkola-debu.md"), "utf8").replace("nazwaBroni: Szabla", "nazwaBroni: Szabla\n    atrybut: zrecznosc");
  const zAtrybutem = dokument("atuty/szkoly-fechtunku/szkola-debu.md", rozbierz(plik));
  assert.deepEqual(zamianyUmiejetnosciZAtutow(efektyAtutow([zAtrybutem]), { pula, ...szabla }).map(w => [w.atrybut, w.wartosc]), [["zrecznosc", 2]]);
  // Broń Uniwersalna i Krótka: różnica poziomów i atrybutów.
  const p = { bronLekka: 1, bronCiezka: 3, walkaWrecz: 2 };
  assert.deepEqual(zamianyUmiejetnosci("bronLekka", ["uniwersalna"], p, { atrybut: "zrecznosc", pule }),
    [{ zamiana: "bronCiezka", etykieta: "EL.Walka.uniwersalna.bronCiezka", wartosc: 3 - 1 + 2 - 4, atrybut: "sila" }]);
  assert.deepEqual(zamianyUmiejetnosci("bronCiezka", ["krotka"], p, { atrybut: "sila", pule }).map(w => [w.wartosc, w.atrybut]), [[-1, undefined]]);
});
