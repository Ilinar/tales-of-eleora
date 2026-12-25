// Położenie żetonów (etap 3.1): sąsiedztwo, odległość, zasięg broni białej, flanka, Osaczenie, liczby z mapy
// i treść zdolności, które z nich korzystają.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { odleglosc, sasiaduja, metryMiedzy, naMetry, zasiegBroni, wZasiegu, zasiegZAtutow, polaFlanki, flanka, lepszaFlanka,
  osaczenie, ileObok, ileFlankowanych, dodajLiczbyPolozenia, celeBezSasiada, PROG_OSACZENIA, metryNaPoleSceny, widoczneZetony, flankaAtaku,
  naLinii, metryZJednostekSceny, flankaZBliska, zbierzPolaObok, straznikKart, wStozku, pasujeWybor, zmianyOsaczenia, stronaGraczy } from "../module/rules/polozenie.mjs";
import { karaDystansu } from "../module/rules/bron.mjs";

test("odległość do kary za dystans w metrach: scena w stopach liczy pola, scena w metrach swoją skalę", () => {
  // Scena w stopach (pole 5 ft): 20 pól to 100 ft, czyli 20 m (1 pole = 1 m), a nie 100 m.
  assert.equal(metryZJednostekSceny(100, 5, "ft"), 20);
  assert.equal(karaDystansu(metryZJednostekSceny(100, 5, "ft")), -1);
  assert.equal(karaDystansu(metryZJednostekSceny(95, 5, "ft")), -0);
  // Scena w metrach: odległość zostaje (pole 1,5 m: 30 m to 20 pól po 1,5 m).
  assert.equal(metryZJednostekSceny(30, 1.5, "m"), 30);
  assert.equal(metryZJednostekSceny(20, 1, "m"), 20);
  // Bez jednostek i bez skali pola: 1 pole = 1 m.
  assert.equal(metryZJednostekSceny(7, 1, ""), 7);
  assert.equal(metryZJednostekSceny(7, 0, ""), 7);
});
import { jedenZGrupy } from "../module/rules/atuty.mjs";
import { liczbaZPamieci, potrzebujePamieci } from "../module/rules/pamiec.mjs";
import { wlaczWarunki, wierszePuliZAtutow } from "../module/rules/atuty.mjs";
import { WARUNKI_GDY, LICZNIKI_ZDARZEN, SKRYPTY_ATUTOW, maGdyPolozenia } from "../module/config.mjs";
import { dokument, rozbierz } from "../tools/pola.mjs";

const K = { typ: "kwadrat", metryNaPole: 1 };
const B = { typ: "brak", metryNaPole: 1 };
const z = (x, y, w = 1, h = 1) => ({ x, y, w, h });

test("kratka: sąsiedztwo także po skosie, odległość w polach", () => {
  assert.equal(odleglosc(z(0, 0), z(1, 0), K), 1);
  assert.equal(odleglosc(z(0, 0), z(1, 1), K), 1);
  assert.equal(odleglosc(z(0, 0), z(2, 1), K), 2);
  assert.equal(odleglosc(z(0, 0), z(0, 0), K), 0);
  assert.ok(sasiaduja(z(0, 0), z(1, 1), K));
  assert.ok(!sasiaduja(z(0, 0), z(2, 0), K));
});

test("kratka: duże żetony liczą się od najbliższego pola", () => {
  // Żeton 2×2 na (0,0) zajmuje pola 0–1; pole (2,1) stoi obok, (3,0) przez jedno pole.
  assert.ok(sasiaduja(z(0, 0, 2, 2), z(2, 1), K));
  assert.equal(odleglosc(z(0, 0, 2, 2), z(3, 0), K), 2);
  assert.ok(sasiaduja(z(0, 0, 2, 2), z(-1, -1), K));
});

test("bez siatki: odległość od środków, sąsiedztwo poniżej 1,5 pola", () => {
  assert.ok(sasiaduja(z(0, 0), z(1, 1), B));
  assert.ok(!sasiaduja(z(0, 0), z(2, 0), B));
  assert.ok(Math.abs(odleglosc(z(0, 0), z(3, 4), B) - 5) < 1e-9);
  // Większy żeton: odległość pomniejszona o jego rozmiar.
  assert.ok(sasiaduja(z(0, 0, 2, 2), z(2.2, 0.5), B));
});

test("metry: skala sceny i puste pola między żetonami (Druga linia)", () => {
  assert.equal(naMetry(3, { metryNaPole: 1.5 }), 4.5);
  assert.equal(metryMiedzy(z(0, 0), z(1, 0), K), 0);
  assert.equal(metryMiedzy(z(0, 0), z(3, 0), K), 2);
  assert.equal(metryMiedzy(z(0, 0), z(3, 0), { ...K, metryNaPole: 2 }), 4);
});

test("zasięg broni białej: pole broni, atuty z rodzajem broni i sytuacją", () => {
  assert.equal(zasiegBroni("2"), 2);
  assert.equal(zasiegBroni("3 m"), 3);
  assert.equal(zasiegBroni("1,5"), 1.5);
  assert.equal(zasiegBroni(""), null);
  assert.ok(wZasiegu(z(0, 0), z(1, 1), 1, K));
  assert.ok(!wZasiegu(z(0, 0), z(2, 0), 1, K));
  assert.ok(wZasiegu(z(0, 0), z(2, 0), 2, K));
  const efekty = [
    { rodzaj: "statystyka", cel: "zasiegWrecz", wartosc: 1 },
    { rodzaj: "statystyka", cel: "zasiegWrecz", wartosc: 1, rodzajBroni: "kawaleryjska" },
    { rodzaj: "statystyka", cel: "zasiegWrecz", wartosc: 1, zawsze: false },
    { rodzaj: "statystyka", cel: "zasiegDystansowy", wartosc: 10 }
  ];
  assert.equal(zasiegZAtutow(efekty, ["sieczna"]), 1);
  assert.equal(zasiegZAtutow(efekty, ["kawaleryjska"]), 2);
});

test("flanka na kratce: Pełna naprzeciwko, Półflanka na polach obok niej", () => {
  // Atakujący na lewo od celu (1,1): Pełna Flanka na prawo, Półflanka nad nią i pod nią.
  const { pelna, pol } = polaFlanki(z(0, 1), z(1, 1));
  assert.deepEqual(pelna, [{ x: 2, y: 1 }]);
  assert.deepEqual(pol.sort((a, b) => a.y - b.y), [{ x: 2, y: 0 }, { x: 2, y: 2 }]);
  assert.equal(flanka(z(0, 1), z(1, 1), [z(2, 1)], K).rodzaj, "pelna");
  assert.equal(flanka(z(0, 1), z(1, 1), [z(2, 0)], K).rodzaj, "pol");
  assert.equal(flanka(z(0, 1), z(1, 1), [z(1, 0)], K).rodzaj, null);
  // Lepszy z dwóch sojuszników i jego numer.
  assert.deepEqual(flanka(z(0, 1), z(1, 1), [z(2, 2), z(2, 1)], K), { rodzaj: "pelna", ktory: 1 });
  // Po skosie: Pełna Flanka w przeciwległym rogu.
  assert.equal(flanka(z(0, 0), z(1, 1), [z(2, 2)], K).rodzaj, "pelna");
  assert.equal(flanka(z(0, 0), z(1, 1), [z(2, 1)], K).rodzaj, "pol");
});

test("flanka przy dużym celu: pola naprzeciwko wokół całego żetonu", () => {
  // Cel 2×2 na (1,0); atakujący na lewo, przy górnej połowie (0,0): sojusznik na wprost w tym samym rzędzie po prawej
  // stoi na Pełnej Flance, a pola nad nim i pod nim to Półflanka.
  assert.equal(flanka(z(0, 0), z(1, 0, 2, 2), [z(3, 0)], K).rodzaj, "pelna");
  assert.equal(flanka(z(0, 0), z(1, 0, 2, 2), [z(3, 1)], K).rodzaj, "pol");
  assert.equal(flanka(z(0, 0), z(1, 0, 2, 2), [z(1, 2)], K).rodzaj, null);
  // Atakujący 2×2 przy celu 2×2 na wprost: oba pola po drugiej stronie są Pełną Flanką.
  assert.equal(flanka(z(-2, 0, 2, 2), z(0, 0, 2, 2), [z(2, 1)], K).rodzaj, "pelna");
  // Po skosie bez wspólnego rzędu i kolumny: róg naprzeciwko.
  assert.equal(flanka(z(0, 3), z(1, 1, 2, 2), [z(3, 0)], K).rodzaj, "pelna");
});

test("flanka bez siatki z kąta, sojusznik musi stać przy celu", () => {
  assert.equal(flanka(z(0, 0), z(1, 0), [z(2, 0)], B).rodzaj, "pelna");
  assert.equal(flanka(z(0, 0), z(1, 0), [z(1.7, 0.8)], B).rodzaj, "pol");
  assert.equal(flanka(z(0, 0), z(1, 0), [z(1, 1)], B).rodzaj, null);
  assert.equal(flanka(z(0, 0), z(1, 0), [z(4, 0)], B).rodzaj, null);
  assert.equal(lepszaFlanka("pol", null), "pol");
  assert.equal(lepszaFlanka("pol", "pelna"), "pelna");
});

test("Osaczenie: co najmniej 4 przeciwników obok (Nieuchwytny: 5)", () => {
  const cel = z(1, 1);
  const wokol = [z(0, 0), z(1, 0), z(2, 0), z(0, 1), z(5, 5)];
  assert.equal(ileObok(cel, wokol, K), 4);
  assert.deepEqual(osaczenie(cel, wokol, K), { osaczony: true, ile: 4 });
  assert.equal(osaczenie(cel, wokol, K, PROG_OSACZENIA + 1).osaczony, false);
  assert.equal(osaczenie(cel, wokol.slice(0, 3), K).osaczony, false);
});

test("Cięcie: cele, które nie stoją obok żadnego innego celu", () => {
  // Trzy pola obok siebie (łuk przed atakującym) i jedno pole dalej.
  assert.deepEqual(celeBezSasiada([z(0, 0), z(1, 0), z(2, 0)], K), []);
  assert.deepEqual(celeBezSasiada([z(0, 0), z(1, 1), z(2, 0)], K), []);
  assert.deepEqual(celeBezSasiada([z(0, 0), z(1, 0), z(4, 0)], K), [2]);
  assert.deepEqual(celeBezSasiada([z(0, 0), z(3, 0)], K), [0, 1]);
  assert.deepEqual(celeBezSasiada([z(0, 0)], K), []);
  assert.deepEqual(celeBezSasiada([], K), []);
});

test("flankowani przeciwnicy: przy przeciwniku i z sojusznikiem na flance", () => {
  const ja = z(0, 1);
  const przeciwnicy = [z(1, 1), z(0, 3)];
  assert.equal(ileFlankowanych(ja, przeciwnicy, [z(2, 1)], K), 1);
  assert.equal(ileFlankowanych(ja, przeciwnicy, [], K), 0);
});

test("liczby z mapy trafiają do zaKazde, a pamięć walki ich nie liczy", () => {
  const efekty = [
    { rodzaj: "pula", cel: "atak", wartosc: 1, zaKazde: "metryDoCelu", zrodlo: "Druga linia" },
    { rodzaj: "pula", cel: "atak", wartosc: 1, zaKazde: "atakTura", ile: 2, zrodlo: "X" },
    { rodzaj: "pula", cel: "obrona", wartosc: 1, zaKazde: "sojusznicyObok", zrodlo: "Ławica" }
  ];
  const po = dodajLiczbyPolozenia(efekty, { metryDoCelu: 2.6 });
  assert.equal(po[0].ile, 2);
  assert.equal(po[1].ile, 2);
  assert.equal(po[2].ile, undefined);
  const w = wierszePuliZAtutow(po, ["atak"], {});
  assert.equal(w.find(x => x.etykieta === "Druga linia").wartosc, 2);
  for (const k of ["metryDoCelu", "sojusznicyObok", "flankowaniPrzeciwnicy"]) {
    assert.ok(LICZNIKI_ZDARZEN[k].polozenie);
    assert.equal(liczbaZPamieci({ zdarzenia: [] }, {}, k, {}), 0);
  }
  assert.equal(potrzebujePamieci([{ rodzaj: "pula", zaKazde: "sojusznicyObok" }], []), false);
});

test("warunki z mapy zaznaczają pozycję w oknie rzutu", () => {
  for (const k of ["flanka", "pelnaFlanka", "celObok", "celNieObok", "celNieObokNaPoczatku", "samotny", "przeciwnikObok", "flankujesz"]) {
    assert.ok(WARUNKI_GDY[k]?.polozenie, k);
  }
  const efekty = [{ rodzaj: "pula", cel: "atak", wartosc: 1, zawsze: false, gdy: "samotny", zrodlo: "Samotny Wilk" }];
  assert.equal(wlaczWarunki(efekty, { samotny: true })[0].zawsze, true);
  assert.equal(wlaczWarunki(efekty, {})[0].zawsze, false);
  assert.ok(maGdyPolozenia({ rodzaj: "pula", cel: "obrona" }));
  assert.ok(!maGdyPolozenia({ rodzaj: "statystyka", cel: "obrona" }));
});

const czytaj = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(new URL(`../content/${sciezka}`, import.meta.url), "utf8")));

test("treść: skrypty i efekty zdolności z położenia", () => {
  for (const s of ["ciosWPlecy", "przyczajonaCzapla", "dziuraWCalym", "zwierzecaFlanka", "kociaFlanka", "polflankaJakPelna",
    "osaczenieZFlanki", "osaczenieZTowarzyszem", "nieuchwytny", "odslonienieTowarzysza", "wypad", "polmiecz", "celObok"]) assert.ok(SKRYPTY_ATUTOW[s], s);
  const wilk = czytaj("przedmioty/trofeum-z-wilka.md");
  assert.equal(wilk.system.skrypt, "polflankaJakPelna");
  assert.equal(czytaj("atuty/nieuchwytny.md").system.skrypt, "nieuchwytny");
  assert.ok(czytaj("atuty/samotny-wilk.md").system.efekty.every(e => e.gdy === "samotny"));
  assert.equal(czytaj("atuty/w-ogniu-walki.md").system.efekty[0].zaKazde, "flankowaniPrzeciwnicy");
  // Pliki archetypów i typów z nowymi efektami wczytują się bez błędów.
  for (const p of ["archetypy/wojownik/fechmistrz.md", "archetypy/wojownik/gwardzista.md", "archetypy/lotr/_archetyp.md",
    "archetypy/lotr/rzezimieszek.md", "archetypy/strzelec/_archetyp.md", "archetypy/kawalerzysta/elear.md",
    "archetypy/kawalerzysta/harcownik.md", "archetypy/kawalerzysta/turak.md", "archetypy/alchemik/mazari.md",
    "archetypy/wladca-bestii/pan-kotow.md", "archetypy/wladca-bestii/psubrat.md", "archetypy/wladca-bestii/treser.md",
    "archetypy/wladca-bestii/_archetyp.md", "plemiona/rzeczniacy.md"]) assert.doesNotThrow(() => czytaj(p), p);
});

test("Przynęta przy Półflance z mapy: zaznaczona zostaje Pełna Flanka", () => {
  const f = flankaAtaku("pol", true);
  assert.deepEqual(f, { rodzaj: "pelna", zPrzynety: true });
  const wiersze = jedenZGrupy([
    { etykieta: "pol", aktywne: f.rodzaj === "pol", wyklucza: "flanka" },
    { etykieta: "pelna", aktywne: f.rodzaj === "pelna", wyklucza: "flanka" }
  ]);
  assert.deepEqual(wiersze.map(w => w.aktywne), [false, true]);
  assert.deepEqual(flankaAtaku("pol", false), { rodzaj: "pol", zPrzynety: false });
  assert.deepEqual(flankaAtaku(null, false), { rodzaj: null, zPrzynety: false });
});

test("żetony ukryte przez MG nie liczą się na mapie", () => {
  const widoczny = { document: { hidden: false } }, ukryty = { document: { hidden: true } };
  assert.deepEqual(widoczneZetony([widoczny, ukryty]), [widoczny]);
  assert.deepEqual(widoczneZetony([{ hidden: true }, { hidden: false }]), [{ hidden: false }]);
});

test("skala sceny: metry według jednostek, sąsiad zawsze w zasięgu broni białej", () => {
  assert.equal(metryNaPoleSceny(1.5, "m"), 1.5);
  assert.equal(metryNaPoleSceny(2, "Metry"), 2);
  assert.equal(metryNaPoleSceny(5, "ft"), 1, "stopy: 1 pole = 1 m jak w zasadach");
  assert.equal(metryNaPoleSceny(5, ""), 1);
  assert.equal(metryNaPoleSceny(0, "m"), 1);
  const S = { typ: "kwadrat", metryNaPole: 1.5 };
  assert.equal(wZasiegu(z(0, 0), z(1, 0), 1, S), true, "sąsiad przy skali 1,5 m");
  assert.equal(wZasiegu(z(0, 0), z(1, 1), 1, S), true, "sąsiad po skosie");
  assert.equal(wZasiegu(z(0, 0), z(2, 0), 2, S), false, "2 pola to 3 m");
  assert.equal(wZasiegu(z(0, 0), z(2, 0), 3, S), true);
  assert.equal(wZasiegu(z(0, 0), z(1.2, 0), 1, { typ: "brak", metryNaPole: 1.5 }), true, "bez siatki sąsiad też");
});

test("linia: żeton przecięty po skosie przez róg leży na linii, dotknięty tylko w rogu nie", () => {
  // Linia ze środka (0,0) przez środek celu (3,2): przecina pole (1,0) przy jego lewym dolnym rogu.
  const l = naLinii(z(0, 0), z(3, 2), z(1, 0));
  assert.ok(l.wBok > 0.5, "środek dalej niż pół pola od linii");
  assert.equal(l.naLinii, true);
  // Skos dokładnie przez rogi: pola obok przekątnej tylko jej dotykają.
  assert.equal(naLinii(z(0, 0), z(2, 2), z(1, 1)).naLinii, true);
  assert.equal(naLinii(z(0, 0), z(2, 2), z(1, 0)).naLinii, false);
  assert.equal(naLinii(z(0, 0), z(3, 0), z(1, 1)).naLinii, false, "rząd obok");
});

test("żeton 0,5 bez siatki ma środek w połowie swojego boku", () => {
  // Dwa żetony 0,5 obok siebie bez siatki: środki 0,5 pola od siebie.
  assert.ok(Math.abs(odleglosc(z(0, 0, 0.5, 0.5), z(0.5, 0, 0.5, 0.5), B) - 0.5) < 1e-9);
  assert.equal(naLinii(z(0, 0), z(4, 0), z(2, 0.6, 0.5, 0.5)).naLinii, false, "mały żeton nad linią");
});

test("flanka z bliska (Znienacka, Okazja): atakujący daleko w rzędzie nie flankuje", () => {
  // Atakujący 5 pól od celu w tym samym rzędzie, sojusznik po drugiej stronie celu.
  assert.equal(flanka(z(0, 1), z(5, 1), [z(6, 1)], K).rodzaj, "pelna", "sama flanka patrzy tylko na kierunek");
  assert.equal(flankaZBliska(z(0, 1), z(5, 1), [z(6, 1)], K, 1).rodzaj, null);
  assert.equal(flankaZBliska(z(4, 1), z(5, 1), [z(6, 1)], K, 1).rodzaj, "pelna");
  // Broń z zasięgiem 2 m flankuje o pole dalej.
  assert.equal(flankaZBliska(z(3, 1), z(5, 1), [z(6, 1)], K, 2).rodzaj, "pelna");
  assert.equal(flankaZBliska(z(3, 1), z(5, 1), [z(6, 1)], K, 1).rodzaj, null);
  // Bez siatki: sąsiad tak, daleko nie.
  assert.equal(flankaZBliska(z(4, 1), z(5, 1), [z(6, 1)], B, 1).rodzaj, "pelna");
  assert.equal(flankaZBliska(z(0, 1), z(5, 1), [z(6, 1)], B, 1).rodzaj, null);
});

test("Pętla przez całą turę i karta raz na turę (ruch klawiaturą)", () => {
  const zebrane = new Map();
  const cel = z(5, 5);
  // Trzy ruchy po jednym polu wokół celu: (4,4) → (5,4) → (6,4) → (6,5).
  assert.equal(zbierzPolaObok(zebrane, "a|c|t1", [z(4, 4), z(5, 4)], cel, K), 1);
  assert.equal(zbierzPolaObok(zebrane, "a|c|t1", [z(5, 4), z(6, 4)], cel, K), 2);
  assert.equal(zbierzPolaObok(zebrane, "a|c|t1", [z(6, 4), z(5, 4)], cel, K), 2, "to samo pole drugi raz się nie liczy");
  assert.equal(zbierzPolaObok(zebrane, "a|c|t1", [z(5, 4), z(6, 5)], cel, K), 3);
  assert.equal(zbierzPolaObok(zebrane, "a|c|t2", [z(6, 5), z(6, 6)], cel, K), 1, "nowa tura liczy od nowa");
  const raz = straznikKart();
  assert.equal(raz("petla|a|c|t1"), true);
  assert.equal(raz("petla|a|c|t1"), false);
  assert.equal(raz("petla|a|c|t2"), true);
});

test("stożek bez siatki: zapas pół pola; na heksach szerszy kąt", () => {
  // Żeton 3,4 pola przed atakującym (bez siatki środek nie trafia równo w pole), stożek 3 m.
  const a = z(0, 0), ku = z(1, 0), p = z(3.4, 0);
  assert.equal(wStozku(a, ku, z(4, 0), 3, K), false, "na kratce bez zapasu");
  assert.equal(wStozku(a, ku, { x: 3.4, y: 0, w: 1, h: 1 }, 3, B), true);
  assert.equal(wStozku(a, ku, z(5, 0), 3, B), false);
  // 55° od osi: poza stożkiem 90°, w stożku 120° (heksy).
  const bok = { x: Math.cos(55 * Math.PI / 180) * 2, y: Math.sin(55 * Math.PI / 180) * 2, w: 1, h: 1 };
  assert.equal(wStozku(a, ku, bok, 3, B), false);
  assert.equal(wStozku(a, ku, bok, 3, { typ: "heks", metryNaPole: 1 }), true);
});

test("Lęk przed bronią: słowo „broń” w wyborze się pomija", () => {
  assert.equal(pasujeWybor("Broń palna", ["Muszkiet", "Palna"]), true);
  assert.equal(pasujeWybor("bronią palną", ["Palna"]), true);
  assert.equal(pasujeWybor("Topory", ["Topór"]), true);
  assert.equal(pasujeWybor("Broń palna", ["Miecz", "Biała"]), false);
  assert.equal(pasujeWybor("Broń", ["Palna"]), false);
});

test("Osaczenie w walce: nakłada brakujące, zdejmuje tylko własne", () => {
  const p = (kto, osaczony, maStan, auto) => ({ kto, osaczony, maStan, auto });
  assert.deepEqual(zmianyOsaczenia([
    p("nowy", true, false, false), p("trwa", true, true, true), p("wolny", false, true, true),
    p("reczny", false, true, false), p("nic", false, false, false)
  ]), { naloz: ["nowy"], zdejmij: ["wolny"] });
});

test("przyjazne żetony dostają postacie z graczem i ich towarzysze", () => {
  const a = [{ uuid: "Actor.ala", type: "postac", hasPlayerOwner: true, system: { towarzysze: ["Actor.pies"] } },
    { uuid: "Actor.bezGracza", type: "postac", hasPlayerOwner: false, system: { towarzysze: ["Actor.wilk"] } },
    { uuid: "Actor.pies", type: "bestia", hasPlayerOwner: false }, { uuid: "Actor.wilk", type: "bestia", hasPlayerOwner: true }];
  assert.deepEqual(stronaGraczy(a), [a[0], a[2]]);
});
