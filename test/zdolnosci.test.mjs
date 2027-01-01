import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parsujKoszt, zdolnosciZHtml, zdolnosciBroni, zdolnosciPostaci, grupujZdolnosci, toAtak, rozdzielUlubione, pozycjaDarmowa, pozycjaKomendy, akcjaZAtakiem } from "../module/rules/zdolnosci.mjs";
import { oczekiwaneZdolnosci } from "../module/rules/rozwoj.mjs";
import { markdown, podzielPoziomy } from "../tools/markdown.mjs";
import { DARMOWE_DZIALANIA, DARMOWE_ZA_REAKCJE, WYWOLANIA as WYWOLANIA_KODU } from "../module/config.mjs";

const KORZEN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("koszt: rodzaj i nazwa akcji z nawiasu", () => {
  const k = t => { const w = parsujKoszt(t); return w && [w.rodzaj, w.nazwa]; };
  assert.deepEqual(k("akcja Ruchu"), ["akcja", "Ruchu"]);
  assert.deepEqual(k("Akcja Interakcji"), ["akcja", "Interakcji"]);
  assert.deepEqual(k("reakcja"), ["reakcja", ""]);
  assert.deepEqual(k("Reakcja"), ["reakcja", ""]);
  assert.deepEqual(k("reakcja Ataku Okazyjnego"), ["reakcja", "Ataku Okazyjnego"]);
  assert.deepEqual(k("reakcja Guseł"), ["reakcja", "Guseł"]);
  assert.deepEqual(k("akcja lub reakcja Ataku"), ["wybor", "Ataku"]);
  assert.deepEqual(k("akcja Ataku bądź Ataku Okazyjnego"), ["wybor", "Ataku bądź Ataku Okazyjnego"]);
  assert.deepEqual(k("darmowa akcja Ruchu"), ["darmowa", "Ruchu"]);
  assert.equal(parsujKoszt("zaokrąglone w górę"), null);
  assert.equal(parsujKoszt(""), null);
});

test("zdolności z HTML: ramka, bez ramki, spacja w pogrubieniu", () => {
  const html = markdown([
    "Wstęp z **pogrubieniem** (nie zdolność).",
    "",
    "> **Niosący Pył** (akcja Ruchu)",
    "> Przesuń Pył o 3 m.",
    "",
    "**Taniec Motyla **(akcja Ataku)",
    "Zaatakuj wszystkie pola.",
    "",
    "> **Magiczne Gesty **(reakcja)",
    "> Inkantacja bez utraty Koncentracji."
  ].join("\n"));
  const z = zdolnosciZHtml(html);
  assert.deepEqual(z.map(x => [x.nazwa, x.koszt.rodzaj, x.koszt.nazwa]), [
    ["Niosący Pył", "akcja", "Ruchu"], ["Taniec Motyla", "akcja", "Ataku"], ["Magiczne Gesty", "reakcja", ""]
  ]);
  assert.equal(z[0].opis, "<p>Przesuń Pył o 3 m.</p>");
});

test("reakcje broni z pola „reakcje”, także kilka wierszy", () => {
  const z = zdolnosciBroni("Pchnięcie: Zasięg rośnie o 1 m.\nPrecyzja: Reakcja Celowania: następny atak penetruje 1 pkt.");
  assert.deepEqual(z.map(x => [x.nazwa, x.koszt.rodzaj]), [["Pchnięcie", "reakcja"], ["Precyzja", "reakcja"]]);
  assert.equal(z[1].opis, "<p>Reakcja Celowania: następny atak penetruje 1 pkt.</p>");
  assert.deepEqual(zdolnosciBroni(""), []);
});

test("lista postaci: poziomy do osiągniętego, droga Mazari, atuty, broń, okrzyki, podstawowe", () => {
  const ramka = (n, k) => `<blockquote><p><strong>${n}</strong> (${k})<br>Opis ${n}.</p></blockquote>`;
  const pusty = () => ({ nazwa: "", opis: "" });
  const archetyp = { id: "a", name: "Alchemik", type: "archetyp", system: { opis: "", poziomy: Array.from({ length: 10 }, pusty) } };
  archetyp.system.poziomy[1] = { nazwa: "Rzut", opis: ramka("Rzut Preparatem", "akcja Interakcji") };
  const typ = {
    id: "t", name: "Mazari", type: "typ",
    system: { opis: "", droga: "Rak", poziomy: Array.from({ length: 10 }, pusty), drogi: [{ nazwa: "Rak", opis: "", poziomy: [{ poziom: 3, nazwa: "Uścisk", opis: ramka("Uścisk raka", "akcja Ataku") }] }] }
  };
  typ.system.poziomy[2] = { nazwa: "Droga Mazari", opis: "" };
  typ.system.poziomy[3] = { nazwa: "Niosący", opis: ramka("Niosący Pył", "akcja Ruchu") };
  const items = [
    archetyp, typ,
    { id: "c", name: "Dowódca", type: "cecha", system: { opis: "", aktywna: true, efekty: [{ rodzaj: "reakcja", nazwa: "Okrzyk jako reakcja", opis: "Okrzyk <w reakcji>." }] } },
    { id: "c2", name: "Wyłączony", type: "cecha", system: { opis: ramka("Nic", "reakcja"), aktywna: false, efekty: [] } },
    { id: "b", name: "Kusza", type: "bron", system: { opis: "", reakcje: "Precyzja: penetruje 1 pkt." } },
    { id: "o", name: "Okrzyk Bojowy", type: "okrzyk", system: { opis: "" } }
  ];
  const podstawowe = [{ name: "Przygotowanie", system: { koszt: "akcja", opis: "<p>A → R</p>", wywolanie: "przygotowanie" } }];
  // Zdolności z osiągniętych poziomów są na postaci osobnymi przedmiotami.
  const dane = poziom => {
    const archetypy = [{ archetyp, typ, poziom }];
    const zdolnosci = oczekiwaneZdolnosci(archetypy).map((o, i) => ({ id: `z${i}`, name: o.nazwa, type: "zdolnosc", system: { ...o, aktywna: true } }));
    return { archetypy, items: [...items, ...zdolnosci], podstawowe };
  };
  const nazwy = poziom => zdolnosciPostaci(dane(poziom)).map(z => z.nazwa);

  assert.deepEqual(nazwy(1), ["Przygotowanie", "Okrzyk jako reakcja", "Precyzja", "Okrzyk Bojowy"]);
  assert.deepEqual(nazwy(3), ["Przygotowanie", "Rzut Preparatem", "Uścisk raka", "Okrzyk jako reakcja", "Precyzja", "Okrzyk Bojowy"]);
  assert.ok(nazwy(4).includes("Niosący Pył"));

  const lista = zdolnosciPostaci(dane(4));
  const z = Object.fromEntries(lista.map(x => [x.nazwa, x]));
  assert.equal(z["Uścisk raka"].poziom, 3);
  assert.equal(z["Uścisk raka"].zrodlo, "Mazari");
  assert.equal(z["Okrzyk jako reakcja"].opis, "<p>Okrzyk &lt;w reakcji&gt;.</p>");
  assert.equal(z["Okrzyk Bojowy"].uzycie, "okrzyk");
  assert.equal(z.Przygotowanie.wywolanie, "przygotowanie");
  // Uścisk raka (akcja Ataku) to test Siły, nie atak bronią.
  assert.equal(z["Uścisk raka"].wywolanie, "atakAtrybutem");
  assert.ok(!toAtak(z["Uścisk raka"]));
  assert.ok(!toAtak(z["Niosący Pył"]));

  const g = grupujZdolnosci([...lista, { ...z.Precyzja, klucz: "x", koszt: parsujKoszt("akcja lub reakcja Ataku") }]);
  assert.equal(g.akcje.filter(x => x.klucz === "x").length, 1);
  assert.equal(g.reakcje.filter(x => x.klucz === "x").length, 1);
});

test("cała treść archetypów: każda ramka „**Nazwa** (akcja/reakcja…)” jest rozpoznana", () => {
  const dir = path.join(KORZEN, "content", "archetypy");
  const pliki = fs.readdirSync(dir, { recursive: true }).filter(p => p.endsWith(".md")).map(p => path.join(dir, p));
  let w = 0, rozpoznane = 0;
  for (const plik of pliki) {
    const md = fs.readFileSync(plik, "utf8").replace(/\r\n/g, "\n").replace(/^---\n[\s\S]*?\n---\n/, "");
    w += (md.match(/\*\*[^*\n]+\*\*\s*\((akcj|reakcj|darmow)[^)]*\)/gi) ?? []).length;
    const { opis, poziomy, drogi } = podzielPoziomy(md);
    for (const html of [opis, ...poziomy.map(p => p.opis), ...drogi.flatMap(d => [d.opis, ...d.poziomy.map(p => p.opis)])]) {
      rozpoznane += zdolnosciZHtml(html).length;
    }
  }
  assert.ok(w > 80, `za mało ramek w treści: ${w}`);
  assert.equal(rozpoznane, w);
});

test("reakcje broni Precyzja i Potężny Atak mają wbudowane działanie", () => {
  const items = [{ id: "b", name: "Koncerz", type: "bron", system: { opis: "",
    reakcje: "Pchnięcie: zasięg +1 m.\nPrecyzja: Reakcja Celowania: penetruje 1 pkt.\nPotężny Atak: połowa Siły." } }];
  const lista = zdolnosciPostaci({ items });
  const w = Object.fromEntries(lista.map(z => [z.nazwa, z.wywolanie]));
  assert.deepEqual(w, { "Pchnięcie": null, "Precyzja": "precyzja", "Potężny Atak": "poteznyAtak" });
  assert.ok(lista.every(z => z.koszt.rodzaj === "reakcja" && !toAtak(z)));
});

test("Zamach z broni i Potężny Zamach z atutu mają wbudowane działanie", () => {
  const items = [{ id: "b", name: "Miecz Dwuręczny", type: "bron", system: { opis: "", reakcje: "Zamach: dodatkowe pole." } },
    { id: "a", name: "Sprawność Bojowa: Potężny Zamach", type: "cecha", system: { opis: "<blockquote><p><strong>Potężny Zamach</strong> (reakcja)<br>Opis.</p></blockquote>" } }];
  const w = Object.fromEntries(zdolnosciPostaci({ items }).map(z => [z.nazwa, z.wywolanie]));
  assert.equal(w["Zamach"], "zamach");
  assert.equal(w["Potężny Zamach"], "poteznyAtak");
});

test("Oplucie (Mazari, Droga Żaba): ramka „(reakcja)” otwiera okno ataku", () => {
  const items = [{ id: "z", name: "Oplucie (Żaba)", type: "zdolnosc", system: { aktywna: true, skrypt: "dwaSztychy",
    opis: "<blockquote><p><strong>Oplucie</strong> (reakcja)<br>Spluwasz trucizną w ramach Ataku Wręcz.</p></blockquote>" } }];
  const [z] = zdolnosciPostaci({ items });
  assert.deepEqual([z.nazwa, z.koszt.rodzaj, z.wywolanie, z.itemId], ["Oplucie", "reakcja", "atak", "z"]);
  assert.ok(toAtak(z));
});

test("zdjęta broń (nie w ręku) nie daje reakcji na liście", () => {
  const bron = zalozona => ({ id: "b", name: "Szabla", type: "bron", system: { opis: "", zalozona, reakcje: "Precyzja: opis" } });
  assert.equal(zdolnosciPostaci({ items: [bron(false)] }).length, 0);
  assert.equal(zdolnosciPostaci({ items: [bron(true)] }).length, 1);
  assert.equal(zdolnosciPostaci({ items: [bron(undefined)] }).length, 1); // stare dane bez pola
});

test("ulubione: kolejność przypięcia, pominięte nieistniejące, bez powtórzeń w reszcie", () => {
  const lista = ["a", "b", "c", "d"].map(klucz => ({ klucz }));
  const { ulubione, reszta } = rozdzielUlubione(lista, ["c", "zniknal", "a", "c"]);
  assert.deepEqual(ulubione.map(z => z.klucz), ["c", "a"]);
  assert.deepEqual(reszta.map(z => z.klucz), ["b", "d"]);
  assert.deepEqual(rozdzielUlubione(lista).reszta.length, 4);
});

test("podstawowe akcje: każde „wywolanie” jest znanym działaniem, Wyzwolenie rzuca Hart albo Zwinność", async () => {
  const { WYWOLANIA } = await import("../module/config.mjs");
  const dir = path.join(KORZEN, "content", "akcje");
  const wywolania = Object.fromEntries(fs.readdirSync(dir).filter(p => p.endsWith(".md")).map(p => {
    const md = fs.readFileSync(path.join(dir, p), "utf8");
    return [p, md.match(/^wywolanie:\s*(\S+)/m)?.[1] ?? null];
  }));
  for (const [plik, w] of Object.entries(wywolania)) if (w) assert.ok(w in WYWOLANIA, `${plik}: nieznane wywołanie ${w}`);
  assert.equal(wywolania["wyzwolenie.md"], "wyzwolenie");
});

test("efekt „darmowe”: pozycja w grupie darmowych, z wbudowanym działaniem i bez kosztu", () => {
  const efekt = e => ({ rodzaj: "darmowe", cel: "inne", nazwa: "", opis: "", ...e });
  const atut = (id, name, efekty, aktywna = true) => ({ id, name, type: "cecha", system: { opis: "", aktywna, efekty } });
  const items = [
    atut("b", "Bum", [efekt({ cel: "atakOkazyjny", opis: "Po trafieniu bronią Obuchową." })]),
    atut("m", "Miecznik", [efekt({ cel: "poteznyAtak", nazwa: "Miecznik: Potężny Atak" }), efekt({ cel: "precyzja", nazwa: "Miecznik: Precyzja" }),
      efekt({ cel: "inne", nazwa: "Miecznik: Zamach" })]),
    atut("o", "Odebranie", [efekt({ nazwa: "Dobycie" })]),
    atut("x", "Wyłączony", [efekt({ cel: "zaslona" })], false)
  ];
  const lista = zdolnosciPostaci({ items });
  const z = Object.fromEntries(lista.map(x => [x.nazwa, x]));
  assert.deepEqual(Object.keys(z), ["Bum", "Miecznik: Potężny Atak", "Miecznik: Precyzja", "Miecznik: Zamach", "Dobycie"]);
  assert.equal(grupujZdolnosci(lista).darmowe.length, 5);
  assert.deepEqual(grupujZdolnosci(lista).reakcje, []);
  assert.equal(z.Bum.koszt.rodzaj, "darmowa");
  assert.equal(z.Bum.koszt.tekst, "darmowy Atak Okazyjny");
  assert.equal(z.Bum.opis, "<p>Po trafieniu bronią Obuchową.</p>");
  assert.equal(z.Bum.zrodlo, "Bum");
  assert.ok(toAtak(z.Bum));
  assert.equal(z["Miecznik: Precyzja"].wywolanie, "precyzja");
  assert.equal(z["Miecznik: Potężny Atak"].wywolanie, "poteznyAtak");
  assert.ok(!toAtak(z["Miecznik: Potężny Atak"]));
  // „inne”: bez wbudowanego działania (sama karta w czacie), nawet gdy nazwa to nazwa działania z kodu.
  assert.equal(z["Miecznik: Zamach"].wywolanie, null);
  assert.equal(z.Dobycie.zrodlo, "Odebranie");
  assert.equal(pozycjaDarmowa(efekt({ cel: "inne", nazwa: "Precyzja" }), "X").wywolanie, null);
  assert.equal(pozycjaDarmowa(efekt({ cel: "nieznany" }), "X"), null);
  // Ramka w opisie i darmowe działanie o tej samej nazwie to dwie pozycje.
  const sowa = { ...atut("s", "Postawa Sowy", [efekt({ cel: "atakOkazyjny" })]) };
  sowa.system.opis = "<blockquote><p><strong>Postawa Sowy</strong> (akcja Przygotowania)<br>Opis.</p></blockquote>";
  assert.deepEqual(zdolnosciPostaci({ items: [sowa] }).map(x => x.koszt.rodzaj), ["akcja", "darmowa"]);
  // Każdy cel ma koszt rozpoznawany jako darmowy.
  // Wyjątek: działania w ramach reakcji (Oznaczenie z Polowania, Okrzyk, Preparat) kosztują Reakcję i trafiają do grupy reakcji.
  for (const cel of Object.keys(DARMOWE_DZIALANIA)) assert.equal(pozycjaDarmowa(efekt({ cel }), "X").koszt.rodzaj, DARMOWE_ZA_REAKCJE.includes(cel) ? "reakcja" : "darmowa", cel);
  const polowanie = zdolnosciPostaci({ items: [atut("p", "Polowanie", [efekt({ cel: "oznaczenieReakcja", nazwa: "Oznaczenie (Polowanie)" })])] });
  assert.deepEqual(grupujZdolnosci(polowanie).reakcje.map(x => [x.nazwa, x.wywolanie]), [["Oznaczenie (Polowanie)", "oznaczenie"]]);
});

test("Okrzyk i Preparat z pozycji listy akcji: koszt, umiejętność Okrzyku, ramka Zamęt", () => {
  const efekt = e => ({ rodzaj: "darmowe", cel: "inne", nazwa: "", opis: "", ...e });
  const zdolnosc = (id, name, efekty, opis = "") => ({ id, name, type: "cecha", system: { opis, efekty } });
  const lista = zdolnosciPostaci({ items: [
    zdolnosc("d", "Dowodzenie Polowe", [efekt({ cel: "okrzykReakcja", umiejetnosc: "perswazja" })]),
    zdolnosc("w", "Drwina", [efekt({ cel: "okrzyk", umiejetnosc: "nieznana" })]),
    zdolnosc("z", "Zawsze pod ręką", [efekt({ cel: "preparatReakcja" })]),
    zdolnosc("m", "Wichrzyciel", [], "<p><strong>Zamęt</strong> (reakcja)\nW ramach reakcji możesz wykonać Okrzyk.</p>")
  ] });
  const z = Object.fromEntries(lista.map(x => [x.nazwa, x]));
  assert.deepEqual([z["Dowodzenie Polowe"].koszt.rodzaj, z["Dowodzenie Polowe"].wywolanie, z["Dowodzenie Polowe"].umiejetnosc], ["reakcja", "okrzyk", "perswazja"]);
  // Nieznana umiejętność: lista wszystkich Okrzyków.
  assert.deepEqual([z.Drwina.koszt.rodzaj, z.Drwina.wywolanie, z.Drwina.umiejetnosc], ["darmowa", "okrzyk", undefined]);
  assert.deepEqual([z["Zawsze pod ręką"].koszt.rodzaj, z["Zawsze pod ręką"].wywolanie], ["reakcja", "uzyciePreparatu"]);
  assert.deepEqual([z["Zamęt"].koszt.rodzaj, z["Zamęt"].wywolanie], ["reakcja", "okrzyk"]);
  assert.deepEqual(grupujZdolnosci(lista).reakcje.map(x => x.nazwa).sort(), ["Dowodzenie Polowe", "Zamęt", "Zawsze pod ręką"]);
});

test("efekt „darmowe” z zasobem: pozycja wie, co wydaje (Brawurowy Popis, Łzy Svara)", () => {
  const efekt = e => ({ rodzaj: "darmowe", cel: "inne", nazwa: "", opis: "", ...e });
  const items = [{ id: "p", name: "Brawurowy Popis: A masz!", type: "cecha", system: { opis: "", efekty: [efekt({ cel: "atak", nazwa: "A masz!", zasob: "brawura" })] } },
    { id: "l", name: "Łzy Svara: Łza Życia", type: "cecha", system: { opis: "", efekty: [efekt({ cel: "leczenie", nazwa: "Łza Życia", zasob: "lza" })] } }];
  const z = Object.fromEntries(zdolnosciPostaci({ items }).map(x => [x.nazwa, x]));
  assert.equal(z["A masz!"].zasob, "brawura");
  assert.ok(toAtak(z["A masz!"]));
  assert.equal(z["Łza Życia"].zasob, "lza");
  assert.equal(z["Łza Życia"].wywolanie, "leczenie");
  assert.equal(pozycjaDarmowa(efekt({ zasob: "zloto" }), "X").zasob, null);
  assert.equal(pozycjaDarmowa(efekt({}), "X").zasob, null);
});

test("efekt „komenda”: pozycja tylko u postaci z towarzyszem, zamiast ramki o tej samej nazwie", () => {
  const efekt = e => ({ rodzaj: "komenda", cel: "atak", nazwa: "", opis: "", koszt: "", ...e });
  const opis = "<blockquote><p><strong>Atakuj </strong>(akcja Komendy)<br>Atak towarzyszem.</p></blockquote>"
    + "<blockquote><p><strong>Teraz </strong>(reakcja Ataku Okazyjnego)<br>Atak Okazyjny towarzyszem.</p></blockquote>"
    + "<blockquote><p><strong>Ruszaj </strong>(Komenda Ruchu)<br>Ruch towarzyszem.</p></blockquote>"
    + "<blockquote><p><strong>Kleszcze </strong>(akcja Ataku)<br>Razem.</p></blockquote>";
  const zdolnosc = { id: "z", name: "Komendy", type: "zdolnosc", system: { opis, zrodlo: "", poziom: 1, efekty: [
    efekt({ nazwa: "Atakuj" }), efekt({ cel: "atakOkazyjny", nazwa: "Teraz", koszt: "reakcja" }),
    efekt({ cel: "opis", nazwa: "Ruszaj" }), efekt({ cel: "obrona", nazwa: "Broń się", opis: "Obrona + Intuicja." }),
    efekt({ cel: "nieznany", nazwa: "Zła" })] } };
  // Bez towarzysza: Komend nie ma, ich ramki też nie (Teraz nie jest atakiem właściciela); zostaje zwykła ramka Kleszczy.
  assert.deepEqual(zdolnosciPostaci({ items: [zdolnosc] }).map(x => x.nazwa), ["Kleszcze"]);
  const lista = zdolnosciPostaci({ items: [zdolnosc], towarzysz: true });
  const z = Object.fromEntries(lista.map(x => [x.nazwa, x]));
  assert.deepEqual(Object.keys(z).sort(), ["Atakuj", "Broń się", "Kleszcze", "Ruszaj", "Teraz"]);
  assert.equal(z.Atakuj.wywolanie, "komenda");
  assert.equal(z.Atakuj.komenda, "atak");
  assert.equal(z.Atakuj.koszt.rodzaj, "akcja");
  assert.ok(!toAtak(z.Atakuj));
  assert.equal(z.Teraz.koszt.rodzaj, "reakcja");
  assert.ok(!toAtak(z.Teraz));
  // Opis z ramki o tej nazwie, także gdy jej koszt nie jest zwykłym kosztem („Komenda Ruchu”); własny opis efektu wygrywa.
  assert.equal(z.Atakuj.opis, "<p>Atak towarzyszem.</p>");
  assert.equal(z.Ruszaj.opis, "<p>Ruch towarzyszem.</p>");
  assert.equal(z["Broń się"].opis, "<p>Obrona + Intuicja.</p>");
  assert.equal(grupujZdolnosci(lista).reakcje.map(x => x.nazwa).join(), "Teraz");
  // Koszt: pusty i nieznany to Akcja; darmowa Komenda w grupie darmowych.
  assert.equal(pozycjaKomendy(efekt({ koszt: "zle" }), "X").koszt.rodzaj, "akcja");
  assert.equal(pozycjaKomendy(efekt({ koszt: "darmowa" }), "X").koszt.rodzaj, "darmowa");
  assert.equal(pozycjaKomendy(efekt({}), "Nazwa atutu").nazwa, "Nazwa atutu");
  assert.equal(pozycjaKomendy(efekt({ cel: "zly" }), "X"), null);
});

test("każde wbudowane działanie efektu „darmowe” istnieje w kodzie", () => {
  for (const [cel, d] of Object.entries(DARMOWE_DZIALANIA)) if (d.wywolanie) assert.ok(d.wywolanie in WYWOLANIA_KODU, cel);
});

test("atut z preparatem w walce ma pozycję na liście akcji z kosztem z PREPARATY_ATUTOW", () => {
  const items = [
    { id: "p", name: "Podpalona Broń", type: "cecha", system: { skrypt: "podpalonaBron", opis: "", efekty: [] } },
    { id: "s", name: "Tatuaż Mazari: Salamandra", type: "cecha", system: { skrypt: "salamandra", opis: "", efekty: [] } },
    { id: "x", name: "Wyłączony", type: "cecha", system: { skrypt: "ropucha", opis: "", efekty: [], aktywna: false } }
  ];
  const lista = zdolnosciPostaci({ items });
  assert.deepEqual(lista.map(z => [z.nazwa, z.koszt.rodzaj, z.wywolanie, z.itemId]),
    [["Podpalona Broń", "reakcja", "preparat", "p"], ["Tatuaż Mazari: Salamandra", "akcja", "preparat", "s"]]);
  assert.equal(toAtak(lista[1]), false);
});

test("Akcja Dodatkowa bestii otwiera okno ataku przy koszcie „akcja Ataku” albo skrypcie Zamaszystego Ataku", () => {
  const sys = (kosztAkcji, skrypt = "") => ({ rodzaj: "akcja", kosztAkcji, skrypt, opis: "", efekty: [] });
  // Lew: koszt „akcja”, ten sam Zamaszysty Atak co u Bazyliszka i Salamandry (koszt „akcja Ataku”).
  const items = [
    { id: "lew", name: "Zamaszysty Atak", type: "cecha", system: sys("akcja", "zamaszystyAtakBestii") },
    { id: "baz", name: "Zamaszysty Atak", type: "cecha", system: sys("akcja Ataku", "zamaszystyAtakBestii") },
    { id: "ryk", name: "Ryk", type: "cecha", system: sys("akcja") }
  ];
  const lista = zdolnosciPostaci({ items });
  assert.deepEqual(lista.map(z => [z.itemId, z.koszt.rodzaj, toAtak(z)]), [["lew", "akcja", true], ["baz", "akcja", true], ["ryk", "akcja", false]]);
  assert.equal(akcjaZAtakiem(sys("akcja", "zamaszystyAtakBestii")), true);
  assert.equal(akcjaZAtakiem({ ...sys("akcja", "zamaszystyAtakBestii"), rodzaj: "bojowa" }), false);
});

test("Akcja Dodatkowa bestii: kosztAkcji tylko przy rodzaju akcja, a wyłączenie nie zabiera przycisku", () => {
  const poz = items => zdolnosciPostaci({ items }).map(z => z.nazwa);
  const sys = (rodzaj, aktywna) => ({ rodzaj, kosztAkcji: "reakcja", aktywna, opis: "", efekty: [] });
  assert.deepEqual(poz([{ id: "a", name: "Chwyt", type: "zdolnosc", system: sys("akcja", true) }]), ["Chwyt"]);
  assert.deepEqual(poz([{ id: "a", name: "Chwyt", type: "zdolnosc", system: sys("akcja", false) }]), ["Chwyt"]);
  assert.deepEqual(poz([{ id: "b", name: "Ryk", type: "zdolnosc", system: sys("cecha", true) }]), []);
});

test("okrzyk z atutu: koszt z okrzyku, ramka Okrzyku atutu nie robi drugiej pozycji", () => {
  const atut = (id, name, ramka) => ({ id, name, type: "cecha", system: { opis: markdown(ramka), efekty: [] } });
  const items = [
    atut("p", "Pomoc", "> **Pomoc** (reakcja Okrzyku)\n> Wykonaj test Perswazji."),
    { id: "op", name: "Pomoc", type: "okrzyk", system: { opis: "", koszt: "reakcja", zrodlo: "p" } },
    // Atut bez okrzyku na karcie (np. kompendium bez tego okrzyku): ramka zostaje.
    atut("t", "Tam!", "> **Tam** (akcja Okrzyku)\n> Wybierz cel."),
    { id: "ob", name: "Otucha", type: "okrzyk", system: { opis: "" } }
  ];
  const lista = zdolnosciPostaci({ items });
  const nazwy = lista.map(z => `${z.nazwa}:${z.grupa}`);
  assert.deepEqual(nazwy.filter(n => n.startsWith("Pomoc")), ["Pomoc:magia"], "jedna pozycja Pomocy: okrzyk");
  assert.ok(nazwy.includes("Tam:atut"), "atut bez okrzyku na karcie zostawia ramkę");
  const z = Object.fromEntries(lista.map(x => [x.nazwa, x]));
  assert.equal(z.Pomoc.koszt.rodzaj, "reakcja");
  assert.equal(z.Otucha.koszt.rodzaj, "akcja", "bez pola koszt: akcja Okrzyku");
});

test("okrzyk dodany ręcznie też zastępuje ramkę Okrzyku atutu o tej nazwie", () => {
  const atut = (id, name, ramka, okrzyk = "") => ({ id, name, type: "cecha", system: { opis: markdown(ramka), efekty: [], okrzyk } });
  const items = [
    atut("p", "Pomoc", "> **Pomoc** (reakcja Okrzyku)\n> Wykonaj test Perswazji.", "Pomoc"),
    // Atut sprzed pola „okrzyk”: pasuje nazwa ramki.
    atut("r", "Przerażenie", "> **Przerażenie** (akcja Okrzyku)\n> Wykonaj test Zastraszania."),
    { id: "op", name: "Pomoc", type: "okrzyk", system: { opis: "", koszt: "reakcja" } },
    { id: "or", name: "Przerażenie", type: "okrzyk", system: { opis: "" } }
  ];
  const nazwy = zdolnosciPostaci({ items }).map(z => `${z.nazwa}:${z.grupa}`);
  assert.deepEqual(nazwy.filter(n => /Pomoc|Przerażenie/.test(n)).sort(), ["Pomoc:magia", "Przerażenie:magia"]);
});

test("atut z polem „okrzyk” wskazuje okrzyk, który jest w content/okrzyki/", async () => {
  const { rozbierz } = await import("../tools/pola.mjs");
  const naglowki = folder => fs.readdirSync(path.join(KORZEN, "content", folder), { recursive: true }).filter(p => p.endsWith(".md"))
    .map(p => ({ plik: p, ...rozbierz(fs.readFileSync(path.join(KORZEN, "content", folder, p), "utf8")).naglowek }));
  const okrzyki = new Set(naglowki("okrzyki").map(n => n.nazwa));
  const zOkrzykiem = naglowki("atuty").filter(n => n.okrzyk);
  assert.ok(zOkrzykiem.length >= 7, "atuty Okrzyków: Tam!, Pomoc, Przewodzenie…");
  for (const n of zOkrzykiem) assert.ok(okrzyki.has(n.okrzyk), `${n.plik}: nie ma okrzyku „${n.okrzyk}”`);
});

test("akcje bestii według Intelektu: 1, 2 i od 3 wszystkie; nazwy zgadzają się z plikami akcji", async () => {
  const { podzielAkcjeBestii } = await import("../module/rules/zdolnosci.mjs");
  const { readdirSync, readFileSync } = await import("node:fs");
  const akcje = readdirSync("content/akcje").map(p => ({ nazwa: /^nazwa: (.+)$/m.exec(readFileSync(`content/akcje/${p}`, "utf8"))[1].trim() }));
  const nazwy = poziom => podzielAkcjeBestii(akcje, poziom).dostepne.map(z => z.nazwa).sort((a, b) => a.localeCompare(b, "pl"));
  assert.deepEqual(nazwy(1), ["Atak", "Atak Okazyjny", "Ruch"]);
  assert.deepEqual(nazwy(2), ["Atak", "Atak Okazyjny", "Ruch", "Unik", "Zasłona"]);
  assert.equal(nazwy(3).length, akcje.length);
  for (const p of [1, 2, 3]) { const { dostepne, ponad } = podzielAkcjeBestii(akcje, p); assert.equal(dostepne.length + ponad.length, akcje.length); }
});
