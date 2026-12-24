import { test } from "node:test";
import assert from "node:assert/strict";
import { parsujBudowe, ocenSlowo, uwagiFormuly, rodzajSlowa } from "../module/rules/arkana.mjs";
import { trudnoscZaklecia, poziomPozaGranicami } from "../module/rules/magia.mjs";
import { przeciwnaSkupiona } from "../module/rules/emocje.mjs";
import { ileRazy } from "../module/rules/efekty-czasowe.mjs";
import { MAGIA } from "../module/config.mjs";

const miejsca = budowa => parsujBudowe(budowa).miejsca;
const krok = (slowo, miejsce, o = {}) => ({ nazwa: slowo.nazwa, rodzaj: rodzajSlowa(slowo), miejsce, grupa: slowo.grupa, ...o });
const klucze = uwagi => uwagi.map(u => u.klucz.replace("EL.Arkana.", ""));

const S = {
  uderzenie: { nazwa: "Uderzenie", grupa: "intencje-destrukcji" },
  spojrzenie: { nazwa: "Spojrzenie", grupa: "intencje-umyslu" },
  pocisk: { nazwa: "Pocisk", grupa: "projekcje-formy" },
  lancuch: { nazwa: "Łańcuch", grupa: "projekcje-petajace" },
  sznur: { nazwa: "Sznur", grupa: "projekcje-petajace" },
  naSiebie: { nazwa: "Na Siebie", grupa: "slowa-alokacji" },
  ogien: { nazwa: "Ogień", grupa: "slowa-zywiolow" },
  woda: { nazwa: "Woda", grupa: "slowa-zywiolow" },
  ksztalt: { nazwa: "Kształt Bestii", grupa: "projekcje-transformacji" },
  wywazenie: { nazwa: "Wyważenie", grupa: "slowa-zaklinania", formuly: ["Formuła Zaklinająca"] },
  przezWode: { nazwa: "Przez Wodę", grupa: "slowa-alokacji", wymagaSlow: ["Spojrzenie"] }
};

test("Intencja Żywiołu: Słowo Żywiołu zajmuje miejsce zwykłej Intencji tylko z atutem", () => {
  const f = { miejsca: miejsca("Intencja > Projekcja > Alokacja") };
  assert.equal(ocenSlowo(f, [], S.ogien).wynik, "wolne");
  assert.deepEqual(ocenSlowo(f, [], S.ogien, { zywiolJakoIntencja: true }), { wynik: "pasuje", miejsce: 1, rodzaj: "intencja", koniec: false });
  // Po Słowie Żywiołu na miejscu Intencji następne miejsce to Projekcja.
  assert.equal(ocenSlowo(f, [krok(S.ogien, 1, { rodzaj: "intencja" })], S.pocisk).miejsce, 2);
  // Miejsce Intencji z nazwą słowa (Przemiana u Welesa) nie przyjmuje Słowa Żywiołu: zostaje Wolnym Słowem.
  const welesa = { miejsca: miejsca("Alokacja > Przemiana > Słowo Transformacji (+) > Słowo Zamknięcia") };
  assert.equal(ocenSlowo(welesa, [krok(S.naSiebie, 1)], S.ogien, { zywiolJakoIntencja: true }).wynik, "wolne");
});

test("uwagiFormuly: powtórzone słowo rodzaju albo grupy z bezPowtorzen", () => {
  const rarogona = { nazwa: "Formuła Rarogona", bezPowtorzen: ["intencja"] };
  assert.deepEqual(klucze(uwagiFormuly(rarogona, [krok(S.uderzenie, 1)], S.uderzenie, { rodzaj: "intencja" })), ["uwagaPowtorzone"]);
  assert.deepEqual(uwagiFormuly(rarogona, [krok(S.uderzenie, 1)], S.spojrzenie, { rodzaj: "intencja" }), []);
  const welesa = { nazwa: "Formuła Welesa", bezPowtorzen: ["projekcje-transformacji"] };
  assert.deepEqual(klucze(uwagiFormuly(welesa, [krok(S.ksztalt, 3)], S.ksztalt, { rodzaj: "projekcja" })), ["uwagaPowtorzone"]);
  // Formuła bez pola nie ostrzega przy powtórzeniu.
  assert.deepEqual(uwagiFormuly({ nazwa: "Formuła Bryzara" }, [krok(S.uderzenie, 1)], S.uderzenie, { rodzaj: "intencja" }), []);
});

test("uwagiFormuly: Projekcja spoza listy formuły (Pętająca)", () => {
  const petajaca = { nazwa: "Formuła Pętająca", projekcje: ["Łańcuch", "Pole Łańcuchów"] };
  assert.deepEqual(uwagiFormuly(petajaca, [], S.lancuch, { rodzaj: "projekcja" }), []);
  const u = uwagiFormuly(petajaca, [], S.sznur, { rodzaj: "projekcja" });
  assert.deepEqual(klucze(u), ["uwagaProjekcja"]);
  assert.equal(u[0].dane.projekcje, "Łańcuch, Pole Łańcuchów");
});

test("uwagiFormuly: słowo tylko w swojej formule i słowo wymagające innego", () => {
  assert.deepEqual(uwagiFormuly({ nazwa: "Formuła Zaklinająca" }, [], S.wywazenie, { rodzaj: "wolne" }), []);
  assert.deepEqual(klucze(uwagiFormuly({ nazwa: "Wolna Formuła" }, [], S.wywazenie, { rodzaj: "wolne" })), ["uwagaTylkoWFormule"]);
  // Słowo poza formułą (formula null) też ostrzega.
  assert.deepEqual(klucze(uwagiFormuly(null, [], S.wywazenie, { rodzaj: "wolne" })), ["uwagaTylkoWFormule"]);
  // Zaklinająca: każde Słowo Zaklinania raz.
  const zakl = { nazwa: "Formuła Zaklinająca", bezPowtorzen: ["slowa-zaklinania"] };
  assert.deepEqual(klucze(uwagiFormuly(zakl, [krok(S.wywazenie, 0)], S.wywazenie, { rodzaj: "wolne" })), ["uwagaPowtorzone"]);
  const f = { nazwa: "Formuła Mokoszy" };
  assert.deepEqual(klucze(uwagiFormuly(f, [krok(S.uderzenie, 1)], S.przezWode, { rodzaj: "alokacja" })), ["uwagaWymagaSlow"]);
  assert.deepEqual(uwagiFormuly(f, [krok(S.spojrzenie, 1)], S.przezWode, { rodzaj: "alokacja" }), []);
});

test("uwagiFormuly: limit Słów Żywiołów (bez atutu 1, z Mieszaniem Żywiołów 2)", () => {
  const f = { nazwa: "Formuła" };
  assert.deepEqual(uwagiFormuly(f, [], S.ogien, { rodzaj: "wolne" }), []);
  const u = uwagiFormuly(f, [krok(S.ogien, 0)], S.woda, { rodzaj: "wolne" });
  assert.deepEqual(klucze(u), ["uwagaZywioly"]);
  assert.deepEqual(u[0].dane, { juz: 1, limit: MAGIA.arkana.slowaZywiolow });
  assert.deepEqual(uwagiFormuly(f, [krok(S.ogien, 0)], S.woda, { rodzaj: "wolne", limitZywiolow: MAGIA.arkana.slowaZywiolowMieszanie }), []);
  assert.equal(uwagiFormuly(f, [krok(S.ogien, 0), krok(S.woda, 0)], S.ogien, { rodzaj: "wolne", limitZywiolow: 2 }).length, 1);
});

test("Poza Granice: Poziom niższy o 1 co 4 Wzmocnienia, najniżej 1", () => {
  assert.equal(poziomPozaGranicami(4, 3, 4), 4);
  assert.equal(poziomPozaGranicami(4, 4, 4), 3);
  assert.equal(poziomPozaGranicami(4, 8, 4), 2);
  assert.equal(poziomPozaGranicami(2, 12, 4), 1);
  assert.equal(poziomPozaGranicami(1, 8, 4), 1);
  // Trudność: Poziom 4, Trudność 4 (z Poziomu), 4 Wzmocnienia → Poziom 3: 3 + 3 × 4 = 15 zamiast 4 + 4 × 4 = 20.
  const tryb = { tryb: "poziom" };
  assert.equal(trudnoscZaklecia({ trudnosc: 4, poziom: 4 }, 4, tryb), 20);
  assert.equal(trudnoscZaklecia({ trudnosc: 4, poziom: 4, pozaGranice: 4, zPoziomu: true }, 4, tryb), 15);
  // Trudność wpisana w słowie zostaje, niższy Poziom zmienia tylko przyrost.
  assert.equal(trudnoscZaklecia({ trudnosc: 5, poziom: 4, pozaGranice: 4 }, 4, tryb), 17);
  assert.equal(trudnoscZaklecia({ trudnosc: 4, poziom: 4, pozaGranice: 4, zPoziomu: true }, 3, tryb), 16);
});

test("Wykluczenie: przeciwna emocja z Mocą", () => {
  assert.equal(przeciwnaSkupiona({ strach: 2 }, "gniew"), "strach");
  assert.equal(przeciwnaSkupiona({ gniew: 1 }, "strach"), "gniew");
  assert.equal(przeciwnaSkupiona({ radosc: 1 }, "smutek"), "radosc");
  assert.equal(przeciwnaSkupiona({ smutek: 3 }, "radosc"), "smutek");
  assert.equal(przeciwnaSkupiona({ smutek: 3, radosc: 0 }, "gniew"), "");
  assert.equal(przeciwnaSkupiona({ strach: 0 }, "gniew"), "");
});

test("Kontrczarowanie: kara za każdy sukces, przeciw Własnemu Językowi co 2", () => {
  const karta = { kontrczarowanie: true };
  assert.equal(ileRazy(karta, { sukcesy: 3 }), 3);
  assert.equal(ileRazy(karta, { sukcesy: 3, coIle: MAGIA.arkana.wlasnyJezyk }), 1);
  assert.equal(ileRazy(karta, { sukcesy: 4, coIle: 2 }), 2);
  assert.equal(ileRazy(karta, { sukcesy: 0 }), 0);
});
