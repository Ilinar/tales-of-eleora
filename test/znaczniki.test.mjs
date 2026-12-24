import { test } from "node:test";
import assert from "node:assert/strict";
import {
  JEDNORAZOWE, znacznikiJednorazowe, wierszZnacznikaTestu, zuzywaZnacznikTestu, zdejmujePoUzyciu, kluczPowtorzenia, ilePowtorzen, emocjeEmpatyczne, emocjeZAtaku,
  mocNaKoniecTury, MOC_ZA_SPOKOJ, emocjaOdzyskana, relacjaZetonow, kluczOkrzyku, dodajAnalize, celAnalizy,
  laknieniePoAtaku, LAKNIENIE_MAX, maLaske
} from "../module/rules/znaczniki.mjs";
import { maCzasowy, kluczNalozenia, juzNalozono } from "../module/rules/efekty-czasowe.mjs";
import { DARMOWE_DZIALANIA, EMOCJE } from "../module/config.mjs";
import { WYWOLANIA_ZDOLNOSCI } from "../module/rules/zdolnosci.mjs";
import { dokument } from "../tools/pola.mjs";

const efekt = (jednorazowy, aktywna = true) => ({ type: "efekt", system: { jednorazowy, aktywna } });

test("znaczniki jednorazowe: tylko aktywne efekty danego rodzaju", () => {
  const items = [efekt("test"), efekt("obrona"), efekt("test", false), { type: "bron", system: { jednorazowy: "test" } }, efekt("")];
  assert.equal(znacznikiJednorazowe(items, "test").length, 1);
  assert.equal(znacznikiJednorazowe(items, "obrona").length, 1);
  assert.equal(znacznikiJednorazowe(items, "uzycie").length, 0);
  assert.deepEqual(JEDNORAZOWE, ["uzycie", "test", "obrona"]);
});

test("zdejmowanie po użyciu: efekt „uzycie” i działanie, które się odbyło", () => {
  assert.equal(zdejmujePoUzyciu(efekt("uzycie"), true), true);
  assert.equal(zdejmujePoUzyciu(efekt("uzycie"), { id: "wiadomosc" }), true);
  assert.equal(zdejmujePoUzyciu(efekt("uzycie"), null), false, "zamknięte okno");
  assert.equal(zdejmujePoUzyciu(efekt("uzycie"), false), false);
  assert.equal(zdejmujePoUzyciu(efekt("test"), true), false, "inny rodzaj znika gdzie indziej");
  assert.equal(zdejmujePoUzyciu(null, true), false, "pozycja bez przedmiotu");
  assert.equal(zdejmujePoUzyciu({ type: "cecha", system: { jednorazowy: "uzycie" } }, true), false, "tylko efekt na postaci");
  // Wyzwolenie: klik w nazwę tylko pokazuje opis, znacznik znika po rzucie Hartu albo Zwinności.
  assert.equal(zdejmujePoUzyciu(efekt("uzycie"), true, { wywolanie: "wyzwolenie", wariant: null }), false);
  assert.equal(zdejmujePoUzyciu(efekt("uzycie"), { sukcesy: 1 }, { wywolanie: "wyzwolenie", wariant: "hart" }), true);
});

test("powtórne „Nałóż”: kolejne numery i zwykły zapis nie liczy się jako powtórzenie", () => {
  const cel = kluczNalozenia("Actor.a", 0);
  assert.equal(kluczPowtorzenia([], cel), "Actor.a@1");
  const po2 = ["Actor.a@1", "Actor.a@2", "Actor.b@1"];
  assert.equal(kluczPowtorzenia(po2, cel), "Actor.a@3");
  assert.equal(ilePowtorzen(po2, cel), 2);
  assert.equal(ilePowtorzen(["Actor.a", "Actor.a#2"], cel), 0);
  // Zapis powtórzenia nie blokuje przycisku jak zwykłe „już nałożono”.
  assert.equal(juzNalozono(po2, "Actor.a", 0), false);
  // Ramka nr 2 ma własne numery.
  assert.equal(kluczPowtorzenia(["2|Actor.a@1"], kluczNalozenia("Actor.a", 2)), "2|Actor.a@2");
});

test("efekt bez liczb: znacznik oraz jednorazowy test i obrona mają „Nałóż”", () => {
  assert.equal(maCzasowy({ znacznik: true, efekty: [], stany: [] }), true);
  assert.equal(maCzasowy({ jednorazowy: "test", efekty: [] }), true);
  assert.equal(maCzasowy({ jednorazowy: "obrona" }), true);
  assert.equal(maCzasowy({ jednorazowy: "uzycie", efekty: [] }), false, "„uzycie” bez przycisku nie ma czego zdjąć");
  assert.equal(maCzasowy({ wielokrotny: true, efekty: [] }), false);
});

test("Empatyczne Skupienie: emocje z nazw atutów i zdarzenia ataku", () => {
  assert.deepEqual(emocjeEmpatyczne(["Empatyczne Skupienie: Gniew", "Empatyczne Skupienie: Strach", "Czysty Umysł"]).sort(), ["gniew", "strach"]);
  const wszystkie = ["gniew", "radosc", "smutek", "strach"];
  assert.deepEqual(emocjeZAtaku({ emocje: wszystkie, trafiony: true, ja: true }), ["strach"]);
  assert.deepEqual(emocjeZAtaku({ emocje: wszystkie, trafiony: false, ja: true }), []);
  assert.deepEqual(emocjeZAtaku({ emocje: wszystkie, trafiony: false, ja: false, obok: true, strona: "przeciwnik" }), ["gniew"]);
  assert.deepEqual(emocjeZAtaku({ emocje: wszystkie, trafiony: true, ja: false, obok: true, strona: "przeciwnik" }), []);
  assert.deepEqual(emocjeZAtaku({ emocje: wszystkie, trafiony: false, ja: false, obok: true, strona: "sojusznik" }), ["radosc"]);
  assert.deepEqual(emocjeZAtaku({ emocje: wszystkie, trafiony: true, ja: false, obok: true, strona: "sojusznik" }), ["smutek"]);
  assert.deepEqual(emocjeZAtaku({ emocje: wszystkie, trafiony: true, ja: false, obok: false, strona: "sojusznik" }), [], "nie obok");
  assert.deepEqual(emocjeZAtaku({ emocje: wszystkie, trafiony: true, ja: false, obok: true, strona: "" }), [], "neutralny");
  assert.deepEqual(emocjeZAtaku({ emocje: ["gniew"], trafiony: true, ja: true }), [], "bez atutu Strachu");
});

test("Moc na końcu tury: Spokojne Skupienie i Wolność od Emocji", () => {
  const nic = () => 0;
  assert.deepEqual(mocNaKoniecTury({ atuty: ["Spokojne Skupienie"], skupiona: false, licznik: nic, wybor: "radosc" }),
    { zrodlo: "Spokojne Skupienie", emocja: "radosc", ile: MOC_ZA_SPOKOJ });
  assert.equal(mocNaKoniecTury({ atuty: ["Spokojne Skupienie"], skupiona: true, licznik: nic, wybor: "radosc" }), null, "ze skupioną emocją");
  const poSkupieniu = z => (z === "emocje:skupienie" ? 1 : 0);
  assert.equal(mocNaKoniecTury({ atuty: ["Spokojne Skupienie"], skupiona: false, licznik: poSkupieniu, wybor: "gniew" }), null);
  // Wolność od Emocji wyklucza Wyładowanie, nie Skupienie.
  assert.equal(mocNaKoniecTury({ atuty: ["Wolność od Emocji"], skupiona: false, licznik: poSkupieniu, wybor: "gniew" })?.zrodlo, "Wolność od Emocji");
  assert.equal(mocNaKoniecTury({ atuty: ["Wolność od Emocji"], skupiona: false, licznik: z => (z === "emocje:wyladowanie" ? 1 : 0) }), null);
  // Oba atuty: działa ten, którego warunek jest spełniony.
  assert.equal(mocNaKoniecTury({ atuty: ["Spokojne Skupienie", "Wolność od Emocji"], skupiona: false, licznik: poSkupieniu, wybor: "smutek" })?.zrodlo, "Wolność od Emocji");
  assert.equal(mocNaKoniecTury({ atuty: ["Spokojne Skupienie"], skupiona: false, licznik: nic, wybor: "" })?.emocja, "", "bez wyboru");
  assert.equal(mocNaKoniecTury({ atuty: [], skupiona: false, licznik: nic, wybor: "gniew" }), null);
});

test("Nieustająca Radość: emocja Emanacji, przy złożonej pierwszy składnik", () => {
  assert.equal(emocjaOdzyskana("radosc"), "radosc");
  const zlozona = Object.keys(EMOCJE).find(k => EMOCJE[k].z?.length);
  assert.equal(emocjaOdzyskana(zlozona, EMOCJE[zlozona].z), EMOCJE[zlozona].z[0]);
  assert.equal(emocjaOdzyskana("", []), "");
});

test("relacja żetonów z nastawienia", () => {
  assert.equal(relacjaZetonow(1, 1), "sojusznik");
  assert.equal(relacjaZetonow(-1, -1), "sojusznik");
  assert.equal(relacjaZetonow(1, -1), "przeciwnik");
  assert.equal(relacjaZetonow(1, 0), "");
  assert.equal(relacjaZetonow(null, 1), "");
});

test("zapamiętane wybory: klucz Okrzyku i lista Analizy", () => {
  assert.equal(kluczOkrzyku(" Wybrany Okrzyk "), "Wybrany Okrzyk");
  assert.equal(kluczOkrzyku("Okrzyk w.r."), "Okrzyk wr", "kropka psułaby ścieżkę pola");
  assert.equal(kluczOkrzyku(""), "okrzyk");
  let r = dodajAnalize([], "Actor.a");
  assert.deepEqual(r, { lista: ["Actor.a"], powtorka: false });
  r = dodajAnalize(r.lista, "Actor.b");
  assert.equal(celAnalizy(r.lista), "Actor.b");
  r = dodajAnalize(r.lista, "Actor.a");
  assert.deepEqual(r, { lista: ["Actor.b", "Actor.a"], powtorka: true }, "powtórka: ostrzeżenie, ale staje się bieżącym celem");
  assert.equal(celAnalizy([]), "");
  assert.deepEqual(dodajAnalize(["Actor.a"], ""), { lista: ["Actor.a"], powtorka: false });
});

test("Łaknienie Krwi: rośnie do 10, chybienie zeruje, od 5 Głód Krwi", () => {
  assert.deepEqual(laknieniePoAtaku(0, { trafienie: true }), { premia: 1, glod: 0 });
  assert.deepEqual(laknieniePoAtaku(LAKNIENIE_MAX, { trafienie: true }), { premia: LAKNIENIE_MAX, glod: 0 });
  assert.deepEqual(laknieniePoAtaku(4, { trafienie: false }), { premia: 0, glod: 0 });
  assert.deepEqual(laknieniePoAtaku(5, { trafienie: false }), { premia: 0, glod: 5 });
  assert.deepEqual(laknieniePoAtaku("x", { trafienie: true }), { premia: 1, glod: 0 });
});

test("Łaska: efekt celu z kluczem Łaski rzucającego", () => {
  const laska = { type: "efekt", system: { klucz: "Actor.k.Item.laska", aktywna: true } };
  assert.equal(maLaske(["Actor.k.Item.laska"], [laska]), true);
  assert.equal(maLaske(["Actor.k.Item.laska"], [{ ...laska, system: { ...laska.system, aktywna: false } }]), false);
  assert.equal(maLaske(["Actor.inny.Item.laska"], [laska]), false, "Łaska innego Kapłana");
  assert.equal(maLaske([], [laska]), false);
});

test("darmowe działania i wywołania dla Litanii i atutów", () => {
  assert.equal(DARMOWE_DZIALANIA.dodatkowaAkcja.wywolanie, "dodatkowaAkcja");
  assert.equal(DARMOWE_DZIALANIA.przygotowanie.wywolanie, "przygotowanie");
  assert.equal(DARMOWE_DZIALANIA.wyzwolenie.wywolanie, "wyzwolenie");
  assert.equal(WYWOLANIA_ZDOLNOSCI["Wyłączenie"], "wylaczenie");
  assert.equal(WYWOLANIA_ZDOLNOSCI["Dodatkowy Głos"], "dodatkowyGlos");
});

const litania = czasowy => dokument("wiara/litanie-uswiecenia/proba.md", {
  naglowek: { typ: "litania", nazwa: "Próba", poziom: 2, wezwania: ["A", "B", "C"], czasowy }, opis: "x"
});

test("treść: pola jednorazowy, wielokrotny i znacznik w „czasowy”", () => {
  const z = litania({ tury: 0, jednorazowy: "obrona" }).system.czasowy;
  assert.equal(z.jednorazowy, "obrona");
  assert.equal(litania({ nazwa: "Łaska", znacznik: true }).system.czasowy.znacznik, true);
  const u = litania({ jednorazowy: "uzycie", efekty: [{ darmowe: "dodatkowaAkcja" }] }).system.czasowy;
  assert.equal(u.efekty[0].cel, "dodatkowaAkcja");
  assert.throws(() => litania({ jednorazowy: "uzycie", efekty: [{ pula: "atak", wartosc: 1 }] }), /darmowe/);
  assert.throws(() => litania({ jednorazowy: "kiedys" }), /jednorazowy/);
  assert.equal(litania({ wielokrotny: true, obrazenia: [{ typ: "fizyczne", wartosc: 3 }] }).system.czasowy.wielokrotny, true);
  assert.equal(litania({ tury: 1, efekty: [{ pula: "atak", wartosc: 1 }] }).system.czasowy.jednorazowy, undefined, "bez pola: nic nie dopisuje");
});

test("treść: broń z Łaknieniem Krwi", () => {
  const d = dokument("bron/artefakty/proba.md", { naglowek: { typ: "bron", nazwa: "Próba", laknienie: true }, opis: "x" });
  assert.equal(d.system.laknienie, true);
});

test("znacznik testu: pozycja okna zaznaczona, odznaczona zostawia znacznik", () => {
  assert.equal(wierszZnacznikaTestu([], { etykieta: "x" }), null, "bez znacznika nie ma pozycji");
  const w = wierszZnacznikaTestu([{ name: "Gwarantowany sukces" }], { etykieta: "Zużyj", opis: "o" });
  assert.equal(w.aktywne, true);
  assert.equal(w.wartosc, 0, "pozycja nie zmienia puli");
  assert.equal(w.bezWarunku, true, "nie trafia na kartę jako warunek");
  assert.equal(zuzywaZnacznikTestu([{ wartosc: 3, aktywne: true }, w]), true);
  assert.equal(zuzywaZnacznikTestu([{ ...w, aktywne: false }]), false, "gracz odznaczył");
  assert.equal(zuzywaZnacznikTestu([{ wartosc: 3, aktywne: true }]), false, "rzut bez znacznika");
});
