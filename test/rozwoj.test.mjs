import { test } from "node:test";
import assert from "node:assert/strict";
import { kosztPoziomuTypu, kosztTypu, kosztArchetypu, kosztAtrybutu, kosztUmiejetnosci, kosztPostaci, poziomyStartowe,
  cofnijStartowe, stanPoziomu, poziomyTypu,
  oczekiwaneZdolnosci, roznicaZdolnosci, zapiszWPoziomie, okrzykiZAtutow } from "../module/rules/rozwoj.mjs";
import { scal, zmianaPola } from "../module/rules/sciezki.mjs";
import { podzielPoziomy, markdown } from "../tools/markdown.mjs";

test("koszt typu: 10 × nowy poziom (poziom 1 darmowy), wariant ×5", () => {
  assert.equal(kosztPoziomuTypu(1), 0);
  assert.equal(kosztPoziomuTypu(2), 20);
  assert.equal(kosztPoziomuTypu(3), 30);
  assert.equal(kosztTypu(1), 0);
  assert.equal(kosztTypu(3), 50);           // 20 + 30
  assert.equal(kosztTypu(10), 540);         // 10 × (2 + … + 10)
  assert.equal(kosztPoziomuTypu(3, 5), 15);
  assert.equal(kosztTypu(3, 5), 25);        // 10 + 15
});

test("koszt archetypów: pierwszy darmowy, drugi 50 PD, każdy następny o 50 więcej", () => {
  assert.deepEqual([0, 1, 2, 3].map(kosztArchetypu), [0, 50, 100, 150]);
});

test("koszt atrybutów i umiejętności: poziom 1 atrybutu darmowy, Wola podwójnie, poziomy startowe darmowe", () => {
  assert.deepEqual([0, 1, 2, 3].map(p => kosztAtrybutu("sila", p)), [0, 0, 20, 50]);
  assert.equal(kosztAtrybutu("wola", 3), 100);
  assert.deepEqual([0, 1, 2, 3].map(p => kosztUmiejetnosci(p)), [0, 5, 15, 30]);
  assert.equal(kosztUmiejetnosci(3, 1), 25);
  assert.equal(kosztUmiejetnosci(1, 2), 0);
});

const przedmiot = (type, name, system = {}) => ({ type, name, system });
const razem = (w, klucz) => w.grupy.find(g => g.klucz === klucz).razem;

test("koszt postaci: archetypy, typy i stan", () => {
  // Mag 3 + Wojownik 1 + Szlachta: 50 (drugi archetyp) + 50 (poziomy 2 i 3) + 60
  const typy = [przedmiot("typ", "Wolni Magowie", { archetyp: "Mag", poziom: 3 }), przedmiot("typ", "Fechmistrz", { archetyp: "Wojownik", poziom: 1 })];
  const oba = [...typy, przedmiot("archetyp", "Mag"), przedmiot("archetyp", "Wojownik")];
  const w = kosztPostaci({ przedmioty: [...oba, przedmiot("stan", "Szlachta", { koszt: 60 })] });
  assert.deepEqual(["archetypy", "typy", "stan"].map(k => razem(w, k)), [50, 50, 60]);
  assert.equal(w.razem, 160);
  assert.equal(kosztPostaci({ przedmioty: oba, mnoznik: 5 }).razem, 75);
  // Archetyp bez typu to też kolejny archetyp; pierwszy zawsze darmowy.
  assert.equal(kosztPostaci({ przedmioty: [...oba, przedmiot("archetyp", "Bard")] }).razem, 100 + 100);
  assert.equal(kosztPostaci({ przedmioty: [przedmiot("archetyp", "Bard")] }).razem, 0);
});

test("koszt postaci: umiejętności startowe, atuty, cechy negatywne z limitem 50", () => {
  const w = kosztPostaci({
    atrybuty: { sila: { wartosc: 3 }, wola: { wartosc: 1 } },
    umiejetnosci: { plywanie: { poziom: 2 }, natura: { poziom: 2 }, blef: { poziom: 1 } },
    przedmioty: [
      przedmiot("plemie", "Beregowie", { umiejetnosci: [{ umiejetnosc: "plywanie", poziom: 1 }, { umiejetnosc: "natura", poziom: 1 }] }),
      przedmiot("stan", "Kmieć", { koszt: 0, umiejetnosci: [{ umiejetnosc: "natura", poziom: 2 }] }),
      przedmiot("cecha", "Gruba Skóra", { rodzaj: "pozytywna", koszt: 30 }),
      przedmiot("cecha", "Tatuaż", { rodzaj: "plemienna", koszt: 10 }),
      przedmiot("cecha", "Dowódca", { rodzaj: "bojowa", koszt: 30 }),
      przedmiot("cecha", "Występ", { rodzaj: "uzytkowa", koszt: 5 }),
      przedmiot("cecha", "Lewitacja", { rodzaj: "magiczna", koszt: 20 }),
      przedmiot("cecha", "Schwytanie", { rodzaj: "akcja", koszt: 99 }),
      ...["A", "B", "C"].map(n => przedmiot("cecha", n, { rodzaj: "negatywna", koszt: 20 }))
    ]
  });
  assert.deepEqual(w.grupy[0].pozycje, [{ klucz: "sila", poziom: 3, koszt: 50 }]);
  assert.deepEqual(w.grupy[1].pozycje.map(p => [p.klucz, p.koszt]), [["plywanie", 10], ["blef", 5]]);
  const razem = k => w.grupy.find(g => g.klucz === k).razem;
  assert.deepEqual([razem("cechy"), razem("zdolnosci")], [40, 55]);
  assert.equal(w.razem, 50 + 15 + 40 + 55);
  assert.equal(w.negatywne, 50);
});

test("cofnięcie umiejętności startowych: tylko na poziomie startowym i nie niżej niż z drugiego źródła", () => {
  const um = { plywanie: { poziom: 1 }, handel: { poziom: 2 }, natura: { poziom: 2 }, blef: { poziom: 1 } };
  const stare = [["plywanie", 1], ["handel", 1], ["natura", 2], ["blef", 1]].map(([umiejetnosc, poziom]) => ({ umiejetnosc, poziom }));
  const inne = poziomyStartowe([przedmiot("stan", "Kmieć", { umiejetnosci: [{ umiejetnosc: "natura", poziom: 1 }, { umiejetnosc: "blef", poziom: 1 }] })]);
  assert.deepEqual(cofnijStartowe(um, stare, inne), { plywanie: 0, natura: 1 });
});

test("poziomy na karcie: osiągnięte, następny, dalsze", () => {
  assert.deepEqual([1, 2, 3, 4].map(n => stanPoziomu(n, 2)), ["osiagniety", "osiagniety", "nastepny", "dalszy"]);
});

test("poziomy typu: „Droga Mazari” zastępuje poziom wybranej drogi o tym samym numerze", () => {
  const typ = {
    poziomy: [{ nazwa: "Droga Mazari", opis: "wybierz" }, { nazwa: "Szkolenie", opis: "a" }, { nazwa: "Droga Mazari", opis: "kolejna" }],
    drogi: [{ nazwa: "Baran", opis: "", poziomy: [{ poziom: 1, nazwa: "Tatuaż", opis: "t" }, { poziom: 3, nazwa: "Barania Szarża", opis: "s" }] }]
  };
  assert.deepEqual(poziomyTypu(typ, "").map(p => p.nazwa), ["Droga Mazari", "Szkolenie", "Droga Mazari"]);
  assert.deepEqual(poziomyTypu(typ, "Baran").map(p => p.nazwa), ["Tatuaż (Baran)", "Szkolenie", "Barania Szarża (Baran)"]);
  assert.equal(poziomyTypu({ ...typ, droga: "Baran" })[2].opis, "s");
  // Skrypt zdolności przechodzi z poziomu drogi i typu; bez skryptu jest pusty.
  typ.drogi[0].poziomy[1].skrypt = "dwaSztychy";
  typ.poziomy[1].skrypt = "zamaszystyAtakBestii";
  assert.deepEqual(poziomyTypu(typ, "Baran").map(p => p.skrypt), ["", "zamaszystyAtakBestii", "dwaSztychy"]);
});

test("parser poziomów: opis, poziomy, drogi i dodatkowe sekcje", () => {
  const w = podzielPoziomy([
    "Opis typu.", "",
    "## Poziom 1 – Pierwszy", "", "Tekst 1.", "",
    "> **Reakcja** (reakcja)", "> Działa.", "",
    "## Poziom 3 – Trzeci", "Tekst 3.", "",
    "## Poziom 8 –", "",
    "## Droga – Baran", "Opis drogi.", "### Poziom 1 – Tatuaż", "T.", "### Poziom 3 – Szarża", "S.",
    "## Pieśni Barda", "#### Pieśń", "Treść."
  ].join("\n"));
  assert.equal(w.poziomy.length, 10);
  assert.equal(w.poziomy[0].nazwa, "Pierwszy");
  assert.match(w.poziomy[0].opis, /<blockquote>/);
  assert.equal(w.poziomy[1].nazwa, "");
  assert.equal(w.poziomy[2].opis, "<p>Tekst 3.</p>");
  assert.equal(w.poziomy[7].nazwa, "");
  assert.match(w.opis, /^<p>Opis typu\.<\/p>/);
  assert.match(w.opis, /<h3>Pieśni Barda<\/h3>/);
  assert.equal(w.drogi[0].nazwa, "Baran");
  assert.deepEqual(w.drogi[0].poziomy.map(p => [p.poziom, p.nazwa]), [[1, "Tatuaż"], [3, "Szarża"]]);
});

test("parser poziomów: błąd przy braku numeru, powtórzeniu i numerze spoza 1–10", () => {
  assert.throws(() => podzielPoziomy("## Poziom – Nabij"), /brak numeru/);
  assert.throws(() => podzielPoziomy("## Poziom 2 – A\n## Poziom 2 – B"), /dwa razy/);
  assert.throws(() => podzielPoziomy("## Poziom 11 – A"), /od 1 do 10/);
  assert.throws(() => podzielPoziomy("## Droga – Rak\n### Poziom 3 – A\n### Poziom 3 – B"), /dwa razy/);
});

test("markdown: cytat jako ramka", () => {
  assert.equal(markdown("> **A**\n> b"), "<blockquote><p><strong>A</strong><br>b</p></blockquote>");
});

const pusty = () => ({ nazwa: "", opis: "", efekty: [] });
const poziomy = wpisy => Array.from({ length: 10 }, (_, i) => ({ ...pusty(), ...(wpisy[i + 1] ?? {}) }));
const jakoPrzedmiot = (o, i) => ({ id: `z${i}`, name: o.nazwa, system: { zrodlo: o.zrodlo, poziom: o.poziom, opis: o.opis, efekty: structuredClone(o.efekty) } });

test("zdolności wpadają na kartę od osiągniętego poziomu i znikają razem z archetypem", () => {
  const efekt = { rodzaj: "statystyka", cel: "parowanie", wartosc: 1 };
  const archetyp = { id: "a", system: { poziomy: poziomy({ 1: { nazwa: "Pierwsza" }, 4: { nazwa: "Pewne Parowanie", efekty: [efekt] } }) } };
  const typ = { id: "t", system: { poziomy: poziomy({ 2: { opis: "<p>bez nazwy</p>" } }), drogi: [] } };
  const maja = poziom => oczekiwaneZdolnosci([{ archetyp, typ, poziom }]);
  assert.deepEqual(maja(1).map(z => z.nazwa), ["Pierwsza"]);
  assert.deepEqual(maja(4).map(z => [z.zrodlo, z.poziom, z.nazwa]), [["a", 1, "Pierwsza"], ["a", 4, "Pewne Parowanie"], ["t", 2, "Poziom 2"]]);
  assert.deepEqual(oczekiwaneZdolnosci([{ archetyp, typ: null, poziom: 0 }]), [], "archetyp bez typu nie ma poziomu");

  const obecne = maja(4).map(jakoPrzedmiot);
  assert.deepEqual(roznicaZdolnosci(maja(4), obecne), { dodaj: [], zmien: [], usun: [] });
  assert.deepEqual(roznicaZdolnosci(maja(1), obecne).usun, ["z1", "z2"]);
  assert.deepEqual(roznicaZdolnosci([], [...obecne, { id: "luzem", name: "X", system: { zrodlo: "" } }]).usun, ["z0", "z1", "z2"]);
  obecne[1].system.efekty[0].wartosc = 2;
  assert.deepEqual(roznicaZdolnosci(maja(4), obecne).zmien.map(z => z.id), ["z1"]);
  // Sam skrypt na poziomie daje zdolność, a jego zmiana aktualizuje przedmiot.
  typ.system.poziomy[2] = { ...typ.system.poziomy[2], nazwa: "Cięcie", skrypt: "zamaszystyAtakBestii" };
  const zeSkryptem = maja(3).find(z => z.nazwa === "Cięcie");
  assert.equal(zeSkryptem.skrypt, "zamaszystyAtakBestii");
  const przedmiot = { ...jakoPrzedmiot(zeSkryptem, 9), system: { ...jakoPrzedmiot(zeSkryptem, 9).system, czasowy: zeSkryptem.czasowy, skrypt: "" } };
  assert.deepEqual(roznicaZdolnosci([zeSkryptem], [przedmiot]).zmien.map(z => z.id), ["z9"]);
  przedmiot.system.skrypt = "zamaszystyAtakBestii";
  assert.deepEqual(roznicaZdolnosci([zeSkryptem], [przedmiot]).zmien, []);
  // Nazwa sytuacji z poziomu też aktualizuje przedmiot; stan przełącznika postaci (`sytuacja`) nie.
  przedmiot.system.sytuacja = true;
  assert.deepEqual(roznicaZdolnosci([{ ...zeSkryptem, warunek: "po Ruchu" }], [przedmiot]).zmien.map(z => z.id), ["z9"]);
  assert.deepEqual(roznicaZdolnosci([zeSkryptem], [przedmiot]).zmien, []);
  // Inna zdolność albo inny warunek (zmiana Drogi Mazari) wyłącza przełącznik; sam nowy opis go zostawia.
  assert.equal(roznicaZdolnosci([{ ...zeSkryptem, warunek: "po Ruchu" }], [przedmiot]).zmien[0].wylaczSytuacje, true);
  assert.equal(roznicaZdolnosci([{ ...zeSkryptem, nazwa: "Inna" }], [przedmiot]).zmien[0].wylaczSytuacje, true);
  assert.equal(roznicaZdolnosci([{ ...zeSkryptem, efekty: [{ rodzaj: "statystyka", cel: "obrona", wartosc: 1 }] }], [przedmiot]).zmien[0].wylaczSytuacje, true);
  assert.equal(roznicaZdolnosci([{ ...zeSkryptem, opis: "<p>nowy opis</p>" }], [przedmiot]).zmien[0].wylaczSytuacje, undefined);
  przedmiot.system.sytuacja = false;
  assert.equal(roznicaZdolnosci([{ ...zeSkryptem, nazwa: "Inna" }], [przedmiot]).zmien[0].wylaczSytuacje, undefined);
  przedmiot.system.sytuacja = true;
  delete typ.system.poziomy[2].nazwa;
  assert.ok(maja(3).some(z => z.skrypt === "zamaszystyAtakBestii" && z.nazwa === "Poziom 3"));
});

test("zmiana zdolności zapisuje się w poziomie archetypu albo w wybranej drodze", () => {
  const s = { poziomy: poziomy({ 1: { nazwa: "Droga Mazari" }, 2: { nazwa: "Szkolenie", opis: "a" } }), droga: "Baran",
    drogi: [{ nazwa: "Baran", opis: "", poziomy: [{ poziom: 1, nazwa: "Tatuaż", opis: "t", efekty: [] }] }] };
  const p = zapiszWPoziomie(s, 2, { opis: "b" });
  assert.deepEqual([p.poziomy[1].nazwa, p.poziomy[1].opis, p.poziomy.length], ["Szkolenie", "b", 10]);
  const d = zapiszWPoziomie(s, 1, { nazwa: "Nowy Tatuaż (Baran)" });
  assert.equal(d.drogi[0].poziomy[0].nazwa, "Nowy Tatuaż");
  assert.equal(d.drogi[0].poziomy[0].opis, "t");
  assert.equal(zapiszWPoziomie(s, 11, {}), null);
});

test("zmiana pola w tablicy zapisuje całą tablicę i nie gubi reszty", () => {
  const dane = { system: { opis: "x", poziomy: [{ nazwa: "a", opis: "1", efekty: [{ cel: "atak", wartosc: 1 }] }, { nazwa: "b", opis: "2", efekty: [] }] } };
  assert.deepEqual(zmianaPola(dane, "system.opis", "y"), { "system.opis": "y" });
  const z = zmianaPola(dane, "system.poziomy.1.opis", "nowy")["system.poziomy"];
  assert.deepEqual(z, [dane.system.poziomy[0], { nazwa: "b", opis: "nowy", efekty: [] }]);
  assert.deepEqual(zmianaPola(dane, "system.poziomy.0.efekty", [])["system.poziomy"][0].efekty, []);
  assert.equal(dane.system.poziomy[0].efekty.length, 1, "dane wejściowe bez zmian");
  assert.deepEqual(scal(dane.system.poziomy, { 0: { efekty: { 0: { wartosc: 3 } } } })[0], { nazwa: "a", opis: "1", efekty: [{ cel: "atak", wartosc: 3 }] });
});

import { zmianyKosztu } from "../module/rules/rozwoj.mjs";

test("koszt rozwoju z atutów: +PD za poziom atrybutu, własny mnożnik, nauka nowej umiejętności", () => {
  const ef = (cel, inne = {}) => ({ rodzaj: "kosztRozwoju", cel, wartosc: 5, mnoznik: 0, ...inne });
  const z = zmianyKosztu([ef("krzepa"), ef("intuicja", { wartosc: 0, mnoznik: 5 }), ef("nowaUmiejetnosc"), { rodzaj: "pula", cel: "atak", wartosc: 2 }]);
  assert.deepEqual(z, { atrybuty: { krzepa: { dodatek: 5, mnoznik: 0 }, intuicja: { dodatek: 0, mnoznik: 5 } }, nowaUmiejetnosc: 5 });
  // Delikatny: Krzepa 3 = (20 + 5) + (30 + 5); Łabędziej Krwi: Intuicja 3 = 10 + 15.
  assert.equal(kosztAtrybutu("krzepa", 3, z.atrybuty.krzepa), 60);
  assert.equal(kosztAtrybutu("intuicja", 3, z.atrybuty.intuicja), 25);
  assert.equal(kosztAtrybutu("wola", 2, { dodatek: 5 }), 45);
  // Stary: +5 za pierwszy poziom umiejętności od zera, nie za umiejętność startową.
  assert.equal(kosztUmiejetnosci(2, 0, { nowa: 5 }), 20);
  assert.equal(kosztUmiejetnosci(0, 0, { nowa: 5 }), 0);
  assert.equal(kosztUmiejetnosci(2, 1, { nowa: 5 }), 10);
  const w = kosztPostaci({
    atrybuty: { krzepa: { wartosc: 2 } }, umiejetnosci: { atletyka: { poziom: 1 } }, efekty: [ef("krzepa"), ef("nowaUmiejetnosc")]
  });
  assert.equal(razem(w, "atrybuty"), 25);
  assert.equal(razem(w, "umiejetnosci"), 10);
});

test("okrzyki z atutów: atut dodaje swój okrzyk, usunięty atut go zabiera, ręcznie dodany zostaje", () => {
  const atut = (id, okrzyk) => ({ id, name: id, type: "cecha", system: { okrzyk } });
  const okrzyk = (id, name, zrodlo = "") => ({ id, name, type: "okrzyk", system: { zrodlo } });
  assert.deepEqual(okrzykiZAtutow([atut("p", "Pomoc"), atut("x", "")]), { dodaj: [{ atut: "p", nazwa: "Pomoc" }], usun: [] });
  assert.deepEqual(okrzykiZAtutow([atut("p", "Pomoc"), okrzyk("o1", "Pomoc", "p")]), { dodaj: [], usun: [] }, "już jest");
  assert.deepEqual(okrzykiZAtutow([okrzyk("o1", "Pomoc", "p"), okrzyk("o2", "Otucha")]), { dodaj: [], usun: ["o1"] }, "atutu nie ma, ręczny zostaje");
  assert.deepEqual(okrzykiZAtutow([atut("p", "pomoc "), okrzyk("o2", "Pomoc")]), { dodaj: [], usun: [] }, "postać ma już okrzyk o tej nazwie");
  assert.deepEqual(okrzykiZAtutow([atut("p", "Przerażenie"), okrzyk("o1", "Pomoc", "p")], { zmieniony: "p" }),
    { dodaj: [{ atut: "p", nazwa: "Przerażenie" }], usun: ["o1"] }, "atut zmienił okrzyk: stary znika, nowy dochodzi");
  assert.deepEqual(okrzykiZAtutow([atut("p", "Pomoc"), okrzyk("o1", "Pomoc (Ala)", "p")]), { dodaj: [], usun: [] },
    "okrzyk przemianowany przez gracza zostaje");
  assert.deepEqual(okrzykiZAtutow([atut("p", ""), okrzyk("o1", "Pomoc", "p")]), { dodaj: [], usun: ["o1"] }, "atut nie daje już okrzyku");
  assert.deepEqual(okrzykiZAtutow([atut("a", "Pomoc"), atut("b", "Pomoc")]).dodaj, [{ atut: "a", nazwa: "Pomoc" }], "dwa atuty z tym samym okrzykiem: jeden okrzyk");
});
