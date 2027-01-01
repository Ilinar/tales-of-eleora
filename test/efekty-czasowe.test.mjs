import { test } from "node:test";
import assert from "node:assert/strict";
import {
  maCzasowy, poTurze, celeNakladania, efektyRzucajacego, listaNakladania, kluczNalozenia, stanyEfektu, zmienListeStanow, rozlozPoziom,
  juzNalozono, nalozonoCoNajmniej, rosnie, ileRazy, liczbaRazy, pomnozEfekt, ktoOdlicza, domyslnyKoniec, warunekZAtaku,
  razyDlaCelu, obrazeniaNakladane, przebicieSporuOkrzyku, licznikPola, razyZnane, nakladaSamo
} from "../module/rules/efekty-czasowe.mjs";
import { STANY } from "../module/config.mjs";
import { efektyAtutow, premieStatystyk } from "../module/rules/atuty.mjs";

test("efekt na 2 tury: znika po drugiej turze celu", () => {
  const po1 = poTurze({ tury: 2 });
  assert.deepEqual(po1, { tury: 1, swiezy: false });
  assert.equal(poTurze(po1), "minal");
  assert.equal(poTurze({ tury: 0 }), "bezZmian", "0 = bez limitu");
});

test("efekt nałożony w swojej turze nie traci tej tury", () => {
  const po1 = poTurze({ tury: 1, swiezy: true });
  assert.deepEqual(po1, { tury: 1, swiezy: false });
  assert.equal(poTurze(po1), "minal");
});

test("cele: tylko po udanym teście, wygranym sporze albo trafieniu", () => {
  const cele = [{ aktor: "A", nazwa: "A" }, { aktor: "B", nazwa: "B" }];
  assert.equal(celeNakladania({ zdany: true }, cele).length, 2);
  assert.equal(celeNakladania({ zdany: false }, cele).length, 0);
  assert.deepEqual(celeNakladania({ zdany: true, spor: [{ aktor: "A", wygrany: false }, { aktor: "B", wygrany: true }] }, cele).map(c => c.aktor), ["B"]);
  assert.deepEqual(celeNakladania({ zdany: true, atak: [{ aktor: "A", trafiony: true }] }, cele).map(c => c.aktor), ["A"]);
});

test("efekt −4 Obrony liczy się jak atut, wyłączony nie działa", () => {
  const efekt = aktywna => ({ name: "Klątwa", type: "efekt", system: { aktywna, efekty: [{ rodzaj: "statystyka", cel: "obrona", wartosc: -4 }] } });
  assert.deepEqual(premieStatystyk(efektyAtutow([efekt(true), efekt(false)])), { obrona: -4 });
  assert.equal(maCzasowy({ efekty: [], stany: [] }), false);
  assert.equal(maCzasowy({ efekty: [], stany: [{ stan: "krwawienie", poziom: 1 }] }), true);
  assert.equal(maCzasowy(undefined), false);
});

test("mnożnik atrybutu liczy się z rzucającego i zapisuje jako stała wartość", () => {
  const e = (wartosc, naPoziom = "") => ({ rodzaj: "statystyka", cel: "obrona", wartosc, naPoziom });
  assert.deepEqual(efektyRzucajacego([e(-1, "charyzma"), e(-4), e(2, "sila")], { charyzma: 3, sila: 0 }), [e(-3), e(-4)]);
});

test("stany efektu: limit poziomu, wyłączony nie daje nic, Krwawienie pominięte", () => {
  const stany = [{ stan: "zmrozenie", poziom: 2 }, { stan: "zmrozenie", poziom: 2 }, { stan: "krwawienie", poziom: 1 }, { stan: "oslepienie", poziom: 5 }, { stan: "brak", poziom: 1 }];
  assert.deepEqual(stanyEfektu({ aktywna: true, stany }, STANY), { zmrozenie: 3, oslepienie: 1 });
  assert.deepEqual(stanyEfektu({ aktywna: false, stany }, STANY), {});
  assert.deepEqual(stanyEfektu({}, STANY), {});
  assert.deepEqual(zmienListeStanow(stany.slice(0, 3), "zmrozenie", 1), [{ stan: "krwawienie", poziom: 1 }, { stan: "zmrozenie", poziom: 1 }]);
  assert.deepEqual(zmienListeStanow([{ stan: "szal", poziom: 1 }], "szal", 0), []);
});

test("zmiana poziomu stanu z kilku źródeł: rośnie ręczny, maleje najpierw ręczny, potem efekt, który skończy się wcześniej", () => {
  const zrodla = { reczny: 1, zEfektow: [{ id: "bezLimitu", poziom: 1, tury: 0 }, { id: "dlugi", poziom: 1, tury: 5 }, { id: "krotki", poziom: 2, tury: 1 }] };
  assert.deepEqual(rozlozPoziom(zrodla, 6), { reczny: 2, zEfektow: [] });
  assert.deepEqual(rozlozPoziom(zrodla, 4), { reczny: 0, zEfektow: [] });
  assert.deepEqual(rozlozPoziom(zrodla, 3), { reczny: 0, zEfektow: [{ id: "krotki", poziom: 1 }] });
  assert.deepEqual(rozlozPoziom(zrodla, 1), { reczny: 0, zEfektow: [{ id: "krotki", poziom: 0 }, { id: "dlugi", poziom: 0 }] });
  assert.equal(rozlozPoziom(zrodla, 0).zEfektow.length, 3);
});

test("efekt broni: dopiero od progu obrażeń", () => {
  const cele = [{ aktor: "A" }, { aktor: "B" }];
  const atak = [{ aktor: "A", trafiony: true, obrazenia: 3 }, { aktor: "B", trafiony: true, obrazenia: 4 }];
  assert.deepEqual(celeNakladania({ zdany: true, atak, prog: 4 }, cele).map(c => c.aktor), ["B"]);
  assert.equal(celeNakladania({ zdany: true, atak, prog: 0 }, cele).length, 2);
});

test("efekt na każdym celu ataku (Salamandra): także chybionym, ale tylko na celach ataku", () => {
  const cele = [{ aktor: "A" }, { aktor: "B" }, { aktor: "C" }];
  const atak = [{ aktor: "A", trafiony: false }, { aktor: "B", trafiony: true, obrazenia: 0 }];
  assert.deepEqual(celeNakladania({ zdany: true, atak, kazdyCel: true }, cele).map(c => c.aktor), ["A", "B"]);
  assert.deepEqual(celeNakladania({ zdany: true, atak }, cele).map(c => c.aktor), ["B"]);
});

test("wiadomość po obronie liczy warunek z aktualnej karty ataku (Wybicie, Ropucha)", () => {
  assert.equal(warunekZAtaku("trafienie", { trafienie: true }), true);
  assert.equal(warunekZAtaku("trafienie", { trafienie: false }), false);
  assert.equal(warunekZAtaku("chybienie", { trafienie: false }), true);
  assert.equal(warunekZAtaku("chybienie", { trafienie: true }), false);
  assert.equal(warunekZAtaku("chybienie", null), false);
});

test("karta z kilkoma efektami i starsza z jednym", () => {
  const d = { nazwa: "x" };
  assert.deepEqual(listaNakladania(d), [d]);
  assert.deepEqual(listaNakladania([d, d]), [d, d]);
  assert.deepEqual(listaNakladania(null), []);
  assert.equal(kluczNalozenia("Actor.a"), "Actor.a");
  assert.notEqual(kluczNalozenia("Actor.a", 1), kluczNalozenia("Actor.a", 0));
});

test("ile razy działa rosnąca część: okrzyk, zaklęcie, atak, użycie bez rzutu", () => {
  const okrzyk = { okrzyk: { wymagane: 3 } };
  assert.equal(ileRazy(okrzyk, { sukcesy: 2 }), 0);
  assert.equal(ileRazy(okrzyk, { sukcesy: 7 }), 2);
  assert.equal(ileRazy({ okrzyk: { wymagane: 0 } }, { sukcesy: 7 }), null, "okrzyk bez liczenia sukcesów: liczbę podaje człowiek");
  assert.equal(ileRazy({ zaklecie: { wzmocnienia: 2 } }, { sukcesy: 9 }), 2);
  assert.equal(ileRazy({ zaklecie: { wzmocnienia: 0 } }), 0);
  const atak = { atak: { cele: [] } };
  assert.equal(ileRazy(atak, { przebicie: 3 }), 3);
  assert.equal(ileRazy(atak, { przebicie: 5, coIle: 2 }), 2, "za każde dwa przebicia");
  assert.equal(ileRazy(atak, { przebicie: null }), null, "cel spoza ataku");
  assert.equal(ileRazy(null), null, "wiadomość bez rzutu");
  assert.equal(ileRazy({ rodzaj: "test" }, { sukcesy: 4 }), null);
});

test("okrzyk „przebicia”: efekt rośnie z przebić celu sporu, nie z sukcesów", () => {
  const ryk = { okrzyk: { wymagane: 1, przebicia: true } };
  assert.equal(ileRazy(ryk, { sukcesy: 6, przebicie: 2 }), 2, "każde przebicie");
  assert.equal(ileRazy({ okrzyk: { wymagane: 0, przebicia: true } }, { sukcesy: 6, przebicie: 2 }), 2, "0 też liczy każde przebicie");
  assert.equal(ileRazy({ okrzyk: { wymagane: 3, przebicia: true } }, { sukcesy: 9, przebicie: 7 }), 2, "Omamienie: co 3 przebicia");
  assert.equal(ileRazy(ryk, { sukcesy: 6, przebicie: 0 }), 0, "przegrany spór");
  assert.equal(ileRazy(ryk, { sukcesy: 6, przebicie: null }), null, "bez celu sporu liczbę podaje człowiek");

  const karta = { okrzyk: { wymagane: 1, przebicia: true }, spor: { cele: [
    { aktor: "A", odpowiedz: { sukcesy: 1 } }, { aktor: "B", odpowiedz: { sukcesy: 5 } }, { aktor: "C" }] } };
  assert.equal(przebicieSporuOkrzyku(karta, "A", 4), 3, "wygrany: przewaga");
  assert.equal(przebicieSporuOkrzyku(karta, "B", 4), 0, "przegrany: 0");
  assert.equal(przebicieSporuOkrzyku(karta, "C", 4), null, "cel jeszcze nie odpowiedział");
  assert.equal(przebicieSporuOkrzyku(karta, "X", 4), null, "nie jest celem sporu");
  assert.equal(przebicieSporuOkrzyku({ okrzyk: { wymagane: 3 }, spor: karta.spor }, "A", 4), null, "zwykły okrzyk liczy sukcesy");
});

test("rosnąca część mnoży się, stała zostaje, stan nie przekracza limitu", () => {
  const d = {
    nazwa: "Obelga", tury: 1,
    efekty: [{ rodzaj: "pula", cel: "atak", wartosc: 1, rosnie: true }, { rodzaj: "statystyka", cel: "obrona", wartosc: -1, rosnie: true },
      { rodzaj: "statystyka", cel: "ruch", wartosc: -2, rosnie: false }],
    stany: [{ stan: "szal", poziom: 1, rosnie: false }, { stan: "oslabienie", poziom: 1, rosnie: true }, { stan: "przerazenie", poziom: 1, rosnie: true }]
  };
  assert.equal(rosnie(d), true);
  assert.equal(rosnie({ efekty: [{ wartosc: 1 }], stany: [] }), false);
  const x3 = pomnozEfekt(d, 3, STANY);
  assert.deepEqual(x3.efekty, [{ rodzaj: "pula", cel: "atak", wartosc: 3 }, { rodzaj: "statystyka", cel: "obrona", wartosc: -3 }, { rodzaj: "statystyka", cel: "ruch", wartosc: -2 }]);
  assert.deepEqual(x3.stany, [{ stan: "szal", poziom: 1 }, { stan: "oslabienie", poziom: 3 }, { stan: "przerazenie", poziom: 1 }]);
  assert.equal(pomnozEfekt(d, 5, STANY).stany[1].poziom, 3, "Osłabienie ma najwyżej 3 znaczniki");
  const x0 = pomnozEfekt(d, 0, STANY);
  assert.deepEqual(x0.efekty, [{ rodzaj: "statystyka", cel: "ruch", wartosc: -2 }]);
  assert.deepEqual(x0.stany, [{ stan: "szal", poziom: 1 }]);
  assert.equal(x0.nazwa, "Obelga");
  assert.deepEqual(pomnozEfekt({ efekty: [{ wartosc: 1, rosnie: true }], stany: [] }, 0, STANY), { efekty: [], stany: [] });
  // Uderzenie Fali: 2 m stożka i 1 m za każdy raz to jeden stożek, nie dwa. Atak na linii zostaje osobno.
  const fala = { efekty: [{ rodzaj: "atakWKsztalcie", cel: "stozek", wartosc: 2 }, { rodzaj: "atakWKsztalcie", cel: "linia", wartosc: 0 },
    { rodzaj: "atakWKsztalcie", cel: "stozek", wartosc: 1, rosnie: true }], stany: [] };
  assert.deepEqual(pomnozEfekt(fala, 0, STANY).efekty.map(e => [e.cel, e.wartosc]), [["stozek", 2], ["linia", 0]]);
  assert.deepEqual(pomnozEfekt(fala, 3, STANY).efekty.map(e => [e.cel, e.wartosc]), [["stozek", 5], ["linia", 0]]);
});

test("liczba wpisana w czacie: całkowita od 0 do 99, bez niej 1", () => {
  assert.equal(liczbaRazy("3"), 3);
  assert.equal(liczbaRazy(2.7), 2);
  assert.equal(liczbaRazy("-4"), 0);
  assert.equal(liczbaRazy(500), 99);
  assert.equal(liczbaRazy(""), 1);
  assert.equal(liczbaRazy(undefined), 1);
  assert.equal(liczbaRazy("abc"), 1);
});

test("zapis „już nałożono”: wynik z karty w kluczu, starsze wiadomości bez zmian", () => {
  assert.equal(kluczNalozenia("Actor.a", 0, null), "Actor.a");
  assert.equal(kluczNalozenia("Actor.a", 1, 2), "1|Actor.a#2");
  assert.notEqual(kluczNalozenia("Actor.a", 0, 1), kluczNalozenia("Actor.a", 0, 2), "mocniejszy wynik można nałożyć jeszcze raz");
  assert.equal(juzNalozono(["Actor.a#1"], "Actor.a"), true);
  assert.equal(juzNalozono(["Actor.a"], "Actor.a"), true);
  assert.equal(juzNalozono(["Actor.ab#1", "1|Actor.a"], "Actor.a"), false);
  assert.equal(juzNalozono(["1|Actor.a#3"], "Actor.a", 1), true);
});

test("efekt bez liczby nie rośnie, nawet z zaznaczonym polem", () => {
  const d = { efekty: [{ rodzaj: "reakcja", nazwa: "Riposta", wartosc: 1, rosnie: true }], stany: [] };
  assert.equal(rosnie(d), false);
  assert.deepEqual(pomnozEfekt(d, 0, STANY).efekty, [{ rodzaj: "reakcja", nazwa: "Riposta", wartosc: 1 }]);
});

test("słabszy wynik po mocniejszym nie nakłada się jeszcze raz", () => {
  const nalozono = ["Actor.a#2"];
  assert.equal(nalozonoCoNajmniej(nalozono, "Actor.a", 0, 1), true);
  assert.equal(nalozonoCoNajmniej(nalozono, "Actor.a", 0, 2), true);
  assert.equal(nalozonoCoNajmniej(nalozono, "Actor.a", 0, 3), false, "mocniejszy można nałożyć");
  assert.equal(nalozonoCoNajmniej(nalozono, "Actor.a", 0, null), true, "liczba wpisana ręcznie: wystarczy dowolny zapis");
  assert.equal(nalozonoCoNajmniej(["Actor.a"], "Actor.a", 0, 5), true, "zapis bez mnożnika");
  assert.equal(nalozonoCoNajmniej(["Actor.ab#9"], "Actor.a", 0, 1), false);
  assert.equal(nalozonoCoNajmniej([], "Actor.a", 0, 0), false);
});

test("ktoOdlicza: czyja tura odlicza efekt", () => {
  const walka = ["Actor.wilk", "Actor.tester", "Actor.ilinar"];
  // Stary efekt bez pola i „turaCelu”: liczy ten, kto ma efekt, na koniec swojej tury.
  assert.deepEqual(ktoOdlicza({}, walka), { kto: "cel", moment: "koniec" });
  assert.deepEqual(ktoOdlicza({ koniec: "turaCelu", uzywajacy: "Actor.tester" }, walka), { kto: "cel", moment: "koniec" });
  // Okrzyk testera: znika z wilka i Ilinara na początku następnej tury testera.
  assert.deepEqual(ktoOdlicza({ koniec: "nastepnaTuraUzywajacego", uzywajacy: "Actor.tester" }, walka), { kto: "Actor.tester", moment: "poczatek" });
  assert.deepEqual(ktoOdlicza({ koniec: "turaUzywajacego", uzywajacy: "Actor.tester" }, walka), { kto: "Actor.tester", moment: "koniec" });
  // Tego, kto użył, nie ma w walce albo nie wiadomo, kto użył: liczy cel.
  assert.deepEqual(ktoOdlicza({ koniec: "nastepnaTuraUzywajacego", uzywajacy: "Actor.obcy" }, walka), { kto: "cel", moment: "koniec" });
  assert.deepEqual(ktoOdlicza({ koniec: "nastepnaTuraUzywajacego", uzywajacy: "" }, walka), { kto: "cel", moment: "koniec" });
  assert.deepEqual(ktoOdlicza({ koniec: "cokolwiek", uzywajacy: "Actor.tester" }, walka), { kto: "cel", moment: "koniec" });
});

test("domyślny koniec efektu: okrzyk do początku tury krzyczącego, reszta do końca tury celu", () => {
  assert.equal(domyslnyKoniec("okrzyk"), "nastepnaTuraUzywajacego");
  for (const typ of ["zaklecie", "bron", "cecha", "zdolnosc", "receptura", ""]) assert.equal(domyslnyKoniec(typ), "turaCelu");
});

test("Taniec Wiły działa jak okrzyk: Zaskoczenie znika na początku następnej tury Wiły", async () => {
  const fs = await import("node:fs");
  const { dokument, rozbierz } = await import("../tools/pola.mjs");
  const d = dokument("bestiariusz/gady/wila.md", rozbierz(fs.readFileSync(new URL("../content/bestiariusz/gady/wila.md", import.meta.url), "utf8")));
  const c = d.items.find(i => i.name === "Taniec Wiły").system.czasowy;
  assert.equal(c.koniec, domyslnyKoniec("okrzyk"));
  assert.equal(c.tury, 1);
  assert.deepEqual(c.stany.map(s => s.stan), ["zaskoczenie"]);
  assert.deepEqual(ktoOdlicza({ koniec: c.koniec, uzywajacy: "Wila" }, ["Wila", "Cel"]), { kto: "Wila", moment: "poczatek" });
});

test("obrażenia i leczenie: efekt z samymi obrażeniami da się nałożyć, rosnące mnożą się", () => {
  assert.equal(maCzasowy({ efekty: [], stany: [], obrazenia: [{ typ: "fizyczne", wartosc: 1 }] }), true);
  assert.equal(rosnie({ obrazenia: [{ typ: "fizyczne", wartosc: 1, rosnie: true }] }), true);
  assert.equal(rosnie({ obrazenia: [{ typ: "fizyczne", wartosc: 1 }] }), false);
  const d = { efekty: [], stany: [], obrazenia: [
    { typ: "obuchowe", wartosc: 2 }, { typ: "obuchowe", wartosc: 1, rosnie: true }, { typ: "leczenie", wartosc: 2, rosnie: true }
  ] };
  assert.deepEqual(pomnozEfekt(d, 3).obrazenia, [{ typ: "obuchowe", wartosc: 2 }, { typ: "obuchowe", wartosc: 3 }, { typ: "leczenie", wartosc: 6 }]);
  assert.deepEqual(pomnozEfekt(d, 0).obrazenia, [{ typ: "obuchowe", wartosc: 2 }], "przy 0 rosnące odpadają");
  assert.equal("obrazenia" in pomnozEfekt({ efekty: [], stany: [] }, 2), false, "bez obrażeń nie dopisuje pola");
});

test("obrażenia nakładane sumują się według typu i nieuniknionych, leczenie osobno", () => {
  assert.deepEqual(obrazeniaNakladane([
    { typ: "obuchowe", wartosc: 2 }, { typ: "obuchowe", wartosc: 3 }, { typ: "fizyczne", wartosc: 1, nieuniknione: true },
    { typ: "fizyczne", wartosc: 0 }, { typ: "leczenie", wartosc: 2 }, { typ: "leczenie", wartosc: 1 }
  ]), { obrazenia: [{ typ: "obuchowe", wartosc: 5, nieuniknione: false }, { typ: "fizyczne", wartosc: 1, nieuniknione: true }], leczenie: 3, leczenia: [] });
  assert.deepEqual(obrazeniaNakladane(), { obrazenia: [], leczenie: 0, leczenia: [] });
  assert.deepEqual(obrazeniaNakladane([{ typ: "odtrucie", wartosc: 2 }, { typ: "leczenieZwykle", wartosc: 0 }, { typ: "leczenieZwykle", wartosc: 5 }]).leczenia,
    [{ typ: "odtrucie", wartosc: 2 }, { typ: "leczenieZwykle", wartosc: 5 }], "zwykłe leczenie i odtrucie osobno, zera pomija");
});

test("liczba razy z danych ramki: ma pierwszeństwo przed kartą, człowiek może ją poprawić", () => {
  assert.equal(ileRazy(null, {}, { razy: 2 }), 2, "karta efektów formuły bez rzutu");
  assert.equal(ileRazy({ zaklecie: { wzmocnienia: 5 } }, {}, { razy: 1 }), 1);
  assert.equal(ileRazy({ zaklecie: { wzmocnienia: 5 } }, {}, { razy: null }), 5, "ramka bez liczby: według karty");
  assert.deepEqual(razyDlaCelu({ zKarty: 2, ramka: { razy: 2 } }), { razy: 2, reczny: true });
  assert.deepEqual(razyDlaCelu({ zKarty: 2, ramka: { razy: 2 }, reczne: "3" }), { razy: 3, reczny: true });
  assert.deepEqual(razyDlaCelu({ zKarty: 4, reczne: "1" }), { razy: 4, reczny: false }, "liczba z karty jest stała");
  assert.deepEqual(razyDlaCelu({ zKarty: null }), { razy: 1, reczny: true });
  assert.deepEqual(razyDlaCelu({ zKarty: null, reczne: "2" }), { razy: 2, reczny: true });
});

test("samoczynne nakładanie: karty Arkanów i Wiary (bez karty testu, ze znacznikiem użycia) nakładają się same", () => {
  const efekt = { efekty: [{ rodzaj: "pula", cel: "atak", wartosc: 1, rosnie: true }], stany: [], obrazenia: [] };
  // Karta efektów formuły i karta Wiary: bez karty testu, Wzmocnienia zapisane w ramce.
  const slowo = { ...efekt, razy: 2, uzycie: true };
  const p = razyDlaCelu({ zKarty: ileRazy(null, {}, slowo), ramka: slowo });
  assert.equal(razyZnane(p, slowo), true, "Wzmocnienia z ramki wystarczają, choć pole „Ile razy” da się poprawić");
  assert.equal(nakladaSamo(slowo, { ...p, pusty: false }), true);
  // Ta sama ramka bez znacznika użycia (sam opis na czacie) czeka na kliknięcie.
  assert.equal(nakladaSamo({ ...slowo, uzycie: undefined }, { ...p, pusty: false }), false);
  // Bez liczby z karty i z ramki liczbę zna tylko człowiek.
  const bezLiczby = razyDlaCelu({ zKarty: null, ramka: efekt });
  assert.equal(razyZnane(bezLiczby, efekt), false);
  assert.equal(nakladaSamo({ ...efekt, uzycie: true }, { ...bezLiczby, pusty: false }), false);
  // Karta testu (proste zaklęcie, atak): liczba z karty; pusty efekt (0 Wzmocnień przy samej części rosnącej) nie.
  assert.equal(nakladaSamo(efekt, { reczny: false, pusty: false }, { karta: true }), true);
  assert.equal(nakladaSamo(efekt, { reczny: false, pusty: true }, { karta: true }), false);
});

test("napis przy polu z liczbą: zaklęcia liczą Wzmocnienia, chyba że wpis mówi inaczej", () => {
  for (const type of ["zaklecie", "slowo", "modlitwa", "litania", "emanacja", "piesn"]) assert.equal(licznikPola({ type, system: { razyZ: "" } }), "wzmocnienia");
  assert.equal(licznikPola({ type: "emanacja", system: { razyZ: "przesycenia" } }), "przesycenia");
  assert.equal(licznikPola({ type: "slowo", system: { razyZ: "metry" } }), "metry");
  for (const type of ["bron", "okrzyk", "cecha", "zdolnosc", "receptura"]) assert.equal(licznikPola({ type, system: {} }), "");
});
