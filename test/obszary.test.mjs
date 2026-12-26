import { test } from "node:test";
import assert from "node:assert/strict";
import { OBSZARY, CELE_OBSZAROW, EFEKTY_ATUTOW } from "../module/config.mjs";
import {
  metryNaPoziom, rozmiarObszaru, strefyObszaru, czasObszaru, naPiksele, ksztaltObszaru, ksztaltyStref, strefaCelu, srodekKsztaltu,
  flagaObszaru, poTurzeObszaru, odliczObszary, KONIEC_OBSZARU, turyPoPrzedluzeniu, daneRegionuZProsby, ksztaltZProsby,
  polaCelu, nalozeniaZPol, polaDoPolozenia, polaKsztaltu, polaNaScenie, kierunekZObrotu, krokObrotu, promienieZLinii, obszarDotyczy, efektObszaru,
  MAKS_POL, MAKS_KSZTALTOW
} from "../module/rules/obszary.mjs";

const premia = (cel, wartosc = 1, o = {}) => ({ rodzaj: "statystyka", cel, wartosc, zawsze: true, ...o });
const kratka = { typ: "kwadrat", metryNaPole: 1, rozmiar: 100, ksztaltPola: 4 };
const bezSiatki = { typ: "brak", metryNaPole: 1, rozmiar: 100, ksztaltPola: 0 };

test("rodzaje obszarów: każdy ma kształt, rozmiar albo strefy, czas i kolor; premie to cele efektu „statystyka”", () => {
  for (const [k, r] of Object.entries(OBSZARY)) {
    assert.ok(["kolo", "emanacja", "stozek", "linia", "ciecie", "kwadrat", "trojzab", "gwiazda"].includes(r.ksztalt), k);
    assert.ok(r.metry > 0 || r.strefy?.length, k);
    assert.ok(Number.isInteger(r.tury) && r.tury >= 0, k);
    assert.match(r.kolor, /^#[0-9a-f]{6}$/, k);
    for (const p of [r.premiaRozmiaru, r.premiaStref, r.premiaCzasu].filter(Boolean)) assert.ok(CELE_OBSZAROW.includes(p), `${k}: ${p}`);
  }
  for (const c of CELE_OBSZAROW) assert.ok(EFEKTY_ATUTOW.statystyka.cele.includes(c), c);
});

// Rozmiary: podręcznik, Receptury alchemiczne (Oliwa 3 × 3, Pył 5 × 5, Petarda 5 × 5 w strefach pole wybuchu / 1 / 2 kratki).
test("domyślnie: Oliwa koło 1 m (3 × 3), Pył 2 m (5 × 5), Pył 1 tura, Oliwa 3, Petarda i Mina strefy 0/1/2 m, Mina i Sztandar bez czasu", () => {
  assert.equal(rozmiarObszaru("pyl"), 2);
  assert.equal(rozmiarObszaru("oliwa"), 1);
  assert.equal(czasObszaru("pyl"), 1);
  assert.equal(czasObszaru("oliwa"), 3);
  assert.deepEqual(strefyObszaru("petarda"), [0, 1, 2]);
  assert.deepEqual(strefyObszaru("mina"), [0, 1, 2]);
  assert.equal(rozmiarObszaru("petarda"), 2);
  assert.equal(rozmiarObszaru("mina"), 2);
  assert.equal(czasObszaru("mina"), 0);
  assert.equal(czasObszaru("sztandar"), 0);
  assert.deepEqual(strefyObszaru("pyl"), []);
  assert.equal(rozmiarObszaru("nieMa"), 0);
});

test("premie z efektów postaci: rozmiar Pyłu i Oliwy, każda strefa Petardy, czas; sytuacja wyłączona się nie liczy", () => {
  const efekty = [premia("obszarOliwy", 1), premia("czasOliwy", 2), premia("obszarPylu", 2), premia("czasPylu", 1), premia("strefyPetardy", 1),
    premia("obszarOliwy", 5, { zawsze: false })];
  assert.equal(rozmiarObszaru("oliwa", { efekty }), 2);
  assert.equal(czasObszaru("oliwa", { efekty }), 5);
  assert.equal(rozmiarObszaru("pyl", { efekty }), 4);
  assert.equal(czasObszaru("pyl", { efekty }), 2);
  // Potężny Wybuch (Saper): +1 m każdej strefie, czyli 1/2/3 m.
  assert.deepEqual(strefyObszaru("petarda", { efekty }), [1, 2, 3]);
  assert.deepEqual(strefyObszaru("mina", { efekty }), [1, 2, 3]);
  // Obszar bez czasu zostaje bez czasu, a cudza premia nie zmienia innego rodzaju.
  assert.equal(czasObszaru("mina", { efekty }), 0);
  assert.equal(rozmiarObszaru("stozek", { efekty }), 3);
  // Premia równa atrybutowi.
  assert.equal(rozmiarObszaru("pyl", { efekty: [premia("obszarPylu", 1, { naPoziom: "intelekt" })], pule: { intelekt: 3 } }), 5);
});

test("Piroman: Rozlanie i Pożar po +1 m obszaru Oliwy (gracze 14): 2 m (5 × 5), razem 3 m (7 × 7)", () => {
  const rozlanie = premia("obszarOliwy", 1), pozar = premia("obszarOliwy", 1);
  assert.equal(rozmiarObszaru("oliwa", { efekty: [rozlanie] }), 2);
  assert.equal(rozmiarObszaru("oliwa", { efekty: [rozlanie, pozar] }), 3);
});

test("Sztandar: 1 m od poziomu 1, 2 m od 6, 3 m od 10; podany rozmiar (stożek z sukcesów) zastępuje domyślny", () => {
  assert.equal(metryNaPoziom("sztandar", 1), 1);
  assert.equal(metryNaPoziom("sztandar", 5), 1);
  assert.equal(metryNaPoziom("sztandar", 6), 2);
  assert.equal(metryNaPoziom("sztandar", 10), 3);
  assert.equal(metryNaPoziom("sztandar", 0), 1);
  assert.equal(rozmiarObszaru("sztandar", { poziom: 7 }), 2);
  assert.equal(rozmiarObszaru("stozek", { metry: 5 }), 5);
  assert.equal(rozmiarObszaru("oliwa", { metry: 2, efekty: [premia("obszarOliwy", 1)] }), 3);
});

test("metry na piksele: skala sceny w metrach i scena w innych jednostkach (1 pole = 1 m)", () => {
  assert.equal(naPiksele(1, kratka), 100);
  assert.equal(naPiksele(3, { metryNaPole: 1.5, rozmiar: 100 }), 200);
  assert.equal(naPiksele(2, {}), 200);
});

test("kształt koła: emanacja wokół jednego pola o środku w kursorze, promień w pikselach, kształt pola z siatki", () => {
  const k = ksztaltObszaru({ ksztalt: "kolo", metry: 1 }, kratka, { x: 250, y: 350 });
  assert.deepEqual(k, { type: "emanation", base: { type: "token", x: 200, y: 300, width: 1, height: 1, shape: 4 }, radius: 100, gridBased: true });
  assert.equal(ksztaltObszaru({ ksztalt: "kolo", metry: 2 }, bezSiatki, { x: 50, y: 50 }).base.shape, 0);
});

test("kształt emanacji wokół żetonu: podstawa z położenia i rozmiaru żetonu", () => {
  const zeton = { x: 400, y: 100, width: 2, height: 2, shape: 4 };
  const k = ksztaltObszaru({ ksztalt: "emanacja", metry: 2 }, kratka, { zeton });
  assert.deepEqual(k.base, { type: "token", x: 400, y: 100, width: 2, height: 2, shape: 4 });
  assert.equal(k.radius, 200);
  // Bez żetonu emanacja kładzie się jak koło wokół pola.
  assert.equal(ksztaltObszaru({ ksztalt: "emanacja", metry: 1 }, kratka, { x: 50, y: 50 }).base.x, 0);
});

test("kształt stożka i linii: długość z metrów, kąt, szerokość, kierunek", () => {
  assert.deepEqual(ksztaltObszaru({ ksztalt: "stozek", metry: 3, kat: 90, rotacja: 45 }, bezSiatki, { x: 10, y: 20 }),
    { type: "cone", x: 10, y: 20, radius: 300, angle: 90, rotation: 45, curvature: "round", gridBased: true });
  assert.deepEqual(ksztaltObszaru({ ksztalt: "linia", metry: 4, szerokosc: 1 }, bezSiatki, { x: 0, y: 0 }),
    { type: "line", x: 0, y: 0, length: 400, width: 100, rotation: 0, gridBased: true });
  // Linia w jednym polu kratki (Deszcz) to samo pole pod kursorem; dłuższa albo szersza to pola od następnego, a bez siatki linia Foundry.
  const pole = ksztaltObszaru({ ksztalt: "linia", metry: 1, szerokosc: 1 }, kratka, { x: 850, y: 550 });
  assert.deepEqual(pole, { type: "emanation", base: { type: "token", x: 800, y: 500, width: 1, height: 1, shape: 4 }, radius: 0, gridBased: true });
  assert.equal(ksztaltZProsby(pole).radius, 0);
  assert.equal(ksztaltObszaru({ ksztalt: "linia", metry: 1, szerokosc: 1 }, bezSiatki).type, "line");
  assert.deepEqual(ksztaltObszaru({ ksztalt: "linia", metry: 2, szerokosc: 1 }, kratka, { x: 850, y: 550 }),
    { type: "grid", offsets: [{ i: 5, j: 9 }, { i: 5, j: 10 }], origin: { x: 850, y: 550 } });
  assert.equal(ksztaltObszaru({ ksztalt: "linia", metry: 1, szerokosc: 3 }, kratka).offsets.length, 3);
  // Zerowa długość nie daje pustego kształtu.
  assert.equal(ksztaltObszaru({ ksztalt: "stozek", metry: 0 }, bezSiatki).radius, 1);
  assert.equal(ksztaltObszaru({ ksztalt: "stozek", metry: 0 }, kratka).offsets.length, 1);
});

/* ---------- Kształty z pól ---------- */

/** Rysunek pól: „P” punkt zaczepienia poza obszarem, „O” punkt w obszarze, „#” pole obszaru, „.” puste. */
function rysunek(o) {
  const pola = polaKsztaltu(o);
  const klucze = new Set(pola.map(p => `${p.i}.${p.j}`));
  assert.equal(klucze.size, pola.length, "pola bez powtórzeń");
  const i = [0, ...pola.map(p => p.i)], j = [0, ...pola.map(p => p.j)];
  const wiersze = [];
  for (let a = Math.min(...i); a <= Math.max(...i); a++) {
    let w = "";
    for (let b = Math.min(...j); b <= Math.max(...j); b++) {
      const jest = klucze.has(`${a}.${b}`);
      w += !a && !b ? (jest ? "O" : "P") : jest ? "#" : ".";
    }
    wiersze.push(w);
  }
  return wiersze;
}

test("pola Stożka: prosto rzędy 1, 3, 5…, na ukos kwadrat od rogu; bez punktu zaczepienia", () => {
  const s = (pola, kierunek) => rysunek({ ksztalt: "stozek", pola, kierunek });
  assert.deepEqual(s(2, 0), ["..#", "P##", "..#"], "w prawo");
  assert.deepEqual(s(2, 1), ["P..", ".##", ".##"], "w prawo w dół");
  assert.deepEqual(s(2, 2), [".P.", ".#.", "###"], "w dół");
  assert.deepEqual(s(2, 3), ["..P", "##.", "##."]);
  assert.deepEqual(s(2, 4), ["#..", "##P", "#.."]);
  assert.deepEqual(s(2, 5), ["##.", "##.", "..P"]);
  assert.deepEqual(s(2, 6), ["###", ".#.", ".P."]);
  assert.deepEqual(s(2, 7), [".##", ".##", "P.."]);
  assert.deepEqual(s(3, 6), ["#####", ".###.", "..#..", "..P.."], "trzeci rząd ma 5 pól");
  // Prosto i na ukos tyle samo pól.
  for (const pola of [1, 2, 4, 6]) for (let k = 0; k < 8; k++) assert.equal(polaKsztaltu({ ksztalt: "stozek", pola, kierunek: k }).length, pola * pola);
});

test("pola linii i pasa: prosto prostokąt, na ukos schodkowy pas z obrazków na stronie; bez punktu zaczepienia", () => {
  const l = (pola, szerokosc, kierunek) => rysunek({ ksztalt: "linia", pola, szerokosc, kierunek });
  assert.deepEqual(l(3, 1, 0), ["P###"]);
  assert.deepEqual(l(3, 1, 7), ["...#", "..#.", ".#..", "P..."], "Lanca Gniewu na ukos: same pola po skosie");
  assert.deepEqual(l(2, 3, 6), ["###", "###", ".P."], "Żar prosto");
  assert.deepEqual(l(2, 3, 7), [".##", "###", "P#."], "Żar na ukos: 6 pól, tak jak prosto");
  assert.deepEqual(l(2, 3, 3), [".#P", "###", "##."]);
  assert.deepEqual(l(3, 5, 7), ["..###", ".####", "#####", ".P##.", "..#.."], "Żar z 1 Przesyceniem");
  assert.deepEqual(l(1, 3, 7), ["##", "P#"], "Miażdżąca Fala");
  assert.deepEqual(l(2, 4, 0), [".##", "P##", ".##", ".##"], "parzysta szerokość: o pole więcej po jednej stronie");
  for (const [pola, szer] of [[1, 1], [2, 3], [4, 4], [6, 5], [10, 10]]) for (let k = 0; k < 8; k++) {
    assert.equal(polaKsztaltu({ ksztalt: "linia", pola, szerokosc: szer, kierunek: k }).length, pola * szer, `${pola} × ${szer}, kierunek ${k}`);
  }
});

test("pola Cięcia: punkt i N pól po obu stronach, prosto i na ukos", () => {
  const c = (pola, kierunek) => rysunek({ ksztalt: "ciecie", pola, kierunek });
  assert.deepEqual(c(1, 0), ["#O#"]);
  assert.deepEqual(c(2, 2), ["#", "#", "O", "#", "#"]);
  assert.deepEqual(c(1, 1), ["#..", ".O.", "..#"]);
  assert.deepEqual(c(1, 3), ["..#", ".O.", "#.."]);
  // Przeciwne kierunki dają to samo cięcie.
  for (let k = 0; k < 4; k++) assert.deepEqual(c(2, k), c(2, k + 4));
  assert.deepEqual(c(0, 0), ["O"]);
});

test("pola kwadratu (Dłoń Bryzara W0–W3): punkt zaczepienia w rogu, 4 ułożenia", () => {
  const d = (pola, kierunek) => rysunek({ ksztalt: "kwadrat", pola, kierunek });
  assert.deepEqual(d(1, 0), ["O"]);
  assert.deepEqual(d(2, 0), ["O#", "##"]);
  assert.deepEqual(d(3, 0), ["O##", "###", "###"]);
  assert.deepEqual(d(4, 0), ["O###", "####", "####", "####"]);
  assert.deepEqual(d(2, 2), ["#O", "##"]);
  assert.deepEqual(d(2, 4), ["##", "#O"]);
  assert.deepEqual(d(2, 6), ["##", "O#"]);
  assert.deepEqual(d(2, 1), d(2, 0), "na ukos w prawo w dół to ten sam kwadrat");
  assert.equal(krokObrotu("kwadrat"), 2);
});

test("pola Trójzęba i Gwiazdy: promienie bez punktu zaczepienia", () => {
  assert.deepEqual(rysunek({ ksztalt: "trojzab", pola: 2, kierunek: 0 }), ["..#", ".#.", "P##", ".#.", "..#"]);
  assert.deepEqual(rysunek({ ksztalt: "trojzab", pola: 2, kierunek: 7 }), ["#.#", "##.", "P##"]);
  assert.deepEqual(rysunek({ ksztalt: "gwiazda", pola: 2 }), ["#.#.#", ".###.", "##P##", ".###.", "#.#.#"]);
  for (let k = 0; k < 8; k++) assert.equal(polaKsztaltu({ ksztalt: "trojzab", pola: 3, kierunek: k }).length, 9);
  assert.equal(krokObrotu("gwiazda"), 0, "Gwiazda nie ma kierunku");
  assert.deepEqual(polaKsztaltu({ ksztalt: "kolo", pola: 2 }), []);
});

test("kształt z pól na scenie: kształt Foundry „grid” z punktem w środku pola, metry na pole, obrót i granica rozmiaru", () => {
  assert.deepEqual(ksztaltObszaru({ ksztalt: "ciecie", metry: 1 }, kratka, { x: 250, y: 330 }),
    { type: "grid", offsets: [{ i: 3, j: 1 }, { i: 3, j: 2 }, { i: 3, j: 3 }], origin: { x: 250, y: 350 } });
  assert.deepEqual(ksztaltObszaru({ ksztalt: "stozek", metry: 1, rotacja: 90 }, kratka).offsets, [{ i: 1, j: 0 }]);
  // Pole sceny ma 2 m: stożek 4 m to dwa rzędy.
  assert.equal(ksztaltObszaru({ ksztalt: "stozek", metry: 4 }, { ...kratka, metryNaPole: 2 }).offsets.length, 4);
  assert.deepEqual([0, 45, 90, 360, -45].map(kierunekZObrotu), [0, 1, 2, 0, 7]);
  assert.deepEqual(polaNaScenie({ ksztalt: "kwadrat", pola: 1 }, { i: 4, j: 7 }), [{ i: 4, j: 7 }]);
  assert.equal(polaKsztaltu({ ksztalt: "stozek", pola: 1000 }).length, MAKS_POL);
  assert.deepEqual(srodekKsztaltu(ksztaltObszaru({ ksztalt: "gwiazda", metry: 3 }, kratka, { x: 250, y: 350 }), 100), { x: 2, y: 3 });
});

test("kształty bez kratki kwadratowej: prostokąt i linie Foundry; Trójząb i Gwiazda z jednej położonej linii", () => {
  const k = (ksztalt, metry) => ksztaltObszaru({ ksztalt, metry }, bezSiatki, { x: 10, y: 20 });
  assert.deepEqual([k("kwadrat", 3).type, k("kwadrat", 3).width, k("kwadrat", 3).height], ["rectangle", 300, 300]);
  assert.deepEqual([k("ciecie", 1).type, k("ciecie", 1).length], ["line", 300]);
  const linia = { ...k("trojzab", 3), rotation: 10 };
  assert.deepEqual(promienieZLinii("trojzab", linia).map(l => l.rotation), [325, 10, 55]);
  assert.equal(promienieZLinii("gwiazda", linia).length, 8);
  assert.ok(promienieZLinii("gwiazda", linia).every(l => l.x === 10 && l.y === 20 && l.length === 300));
  assert.deepEqual(promienieZLinii("linia", linia), [linia]);
  const pola = ksztaltObszaru({ ksztalt: "gwiazda", metry: 1 }, kratka);
  assert.deepEqual(promienieZLinii("gwiazda", pola), [pola], "na kratce Gwiazda jest już cała");
});

test("kogo dotyczy obszar: wybrani w oknie, sojusznicy, przeciwnicy, wszyscy oprócz rzucającego", () => {
  assert.equal(obszarDotyczy({ aktor: "mag" }, "x"), true);
  assert.equal(obszarDotyczy({ aktor: "mag", wybrani: ["x"] }, "x"), true);
  assert.equal(obszarDotyczy({ aktor: "mag", wybrani: ["x"] }, "y"), false);
  assert.equal(obszarDotyczy({ aktor: "mag", wybrani: [] }, "x"), false, "wszyscy odznaczeni");
  const dla = (kto, uuid, relacja) => obszarDotyczy({ aktor: "mag", dla: kto }, uuid, relacja);
  assert.deepEqual([dla("sojusznicy", "mag"), dla("sojusznicy", "x", "sojusznik"), dla("sojusznicy", "x", "przeciwnik"), dla("sojusznicy", "x")], [true, true, false, false]);
  assert.deepEqual([dla("przeciwnicy", "mag", "sojusznik"), dla("przeciwnicy", "x", "przeciwnik"), dla("przeciwnicy", "x", "sojusznik")], [false, true, false]);
  assert.deepEqual([dla("inni", "mag"), dla("inni", "x")], [false, true]);
});

test("efekt obszaru: ramka „Nałóż”, której klucz niesie obszar; bez efektu na jedną postać", () => {
  const obszar = { nakladanie: [{ klucz: "Item.uderzenie" }] };
  assert.equal(efektObszaru({ klucz: "Item.uderzenie" }, obszar), true);
  assert.equal(efektObszaru({ klucz: "Item.naDlon" }, obszar), false);
  assert.equal(efektObszaru({ klucz: "Item.uderzenie", tylkoCele: true }, obszar), false);
  assert.equal(efektObszaru({ klucz: "Item.uderzenie" }, null), false);
  assert.equal(efektObszaru({}, { nakladanie: [{}] }), false, "bez klucza");
});

test("strefy jako osobne koła wokół tej samej podstawy, od największej", () => {
  const polozony = ksztaltObszaru({ ksztalt: "kolo", metry: 3 }, kratka, { x: 150, y: 150 });
  const strefy = ksztaltyStref(polozony, [1, 2, 3], kratka);
  assert.deepEqual(strefy.map(s => s.radius), [300, 200, 100]);
  assert.ok(strefy.every(s => s.base.x === 100 && s.base.y === 100));
  assert.notEqual(strefy[0].base, polozony.base);
  // Strefa o promieniu 0 (Petarda: samo pole wybuchu) to emanacja z promieniem 0, czyli samo pole podstawy.
  const petarda = ksztaltyStref(ksztaltObszaru({ ksztalt: "kolo", metry: 2 }, kratka, { x: 150, y: 150 }), [0, 1, 2], kratka);
  assert.deepEqual(petarda.map(s => s.radius), [200, 100, 0]);
  assert.ok(petarda.every(s => s.type === "emanation" && s.base.x === 100 && s.base.y === 100 && s.base.width === 1));
  // Prośba gracza do MG nie zmienia promienia 0.
  assert.equal(ksztaltZProsby(petarda[2]).radius, 0);
  // Kształt bez podstawy (stożek) zostaje sam.
  assert.equal(ksztaltyStref({ type: "cone" }, [1, 2]).length, 1);
});

test("środek kształtu w polach: podstawa emanacji (także żeton 2 × 2) albo punkt", () => {
  assert.deepEqual(srodekKsztaltu({ base: { x: 200, y: 300, width: 1, height: 1 } }, 100), { x: 2, y: 3 });
  assert.deepEqual(srodekKsztaltu({ base: { x: 200, y: 300, width: 2, height: 2 } }, 100), { x: 2.5, y: 3.5 });
  assert.deepEqual(srodekKsztaltu({ x: 250, y: 350 }, 100), { x: 2, y: 3 });
});

test("strefa celu na kratce: pole wybuchu i sąsiednie to strefa 1 (także po skosie), dalej 2 i 3, poza 0", () => {
  const srodek = { x: 5, y: 5 };
  const pole = (x, y, w = 1, h = 1) => ({ x, y, w, h });
  const strefy = [1, 2, 3];
  assert.equal(strefaCelu(pole(5, 5), srodek, strefy, kratka), 1);
  assert.equal(strefaCelu(pole(6, 6), srodek, strefy, kratka), 1);
  assert.equal(strefaCelu(pole(7, 5), srodek, strefy, kratka), 2);
  assert.equal(strefaCelu(pole(8, 2), srodek, strefy, kratka), 3);
  assert.equal(strefaCelu(pole(9, 5), srodek, strefy, kratka), 0);
  // Duży żeton liczy się od najbliższego swojego pola.
  assert.equal(strefaCelu(pole(7, 4, 2, 2), srodek, strefy, kratka), 2);
  // Pole sceny ma 2 m: sąsiad jest 2 m od środka.
  assert.equal(strefaCelu(pole(6, 5), srodek, strefy, { ...kratka, metryNaPole: 2 }), 2);
  // Kolejność stref w danych nie ma znaczenia.
  assert.equal(strefaCelu(pole(7, 5), srodek, [3, 1, 2], kratka), 2);
});

test("strefa celu przy strefach Petardy 0/1/2 m: pole wybuchu to strefa 1, sąsiednie 2, o 2 kratki 3, dalej poza", () => {
  const srodek = { x: 5, y: 5 };
  const pole = (x, y, w = 1, h = 1) => ({ x, y, w, h });
  const strefy = [0, 1, 2];
  assert.equal(strefaCelu(pole(5, 5), srodek, strefy, kratka), 1);
  assert.equal(strefaCelu(pole(6, 6), srodek, strefy, kratka), 2);
  assert.equal(strefaCelu(pole(5, 4), srodek, strefy, kratka), 2);
  assert.equal(strefaCelu(pole(7, 3), srodek, strefy, kratka), 3);
  assert.equal(strefaCelu(pole(8, 5), srodek, strefy, kratka), 0);
  // Żeton 2 × 2, który zajmuje pole wybuchu, jest w strefie 1.
  assert.equal(strefaCelu(pole(4, 4, 2, 2), srodek, strefy, kratka), 1);
  // Bez siatki: pół pola zapasu na pole wybuchu.
  assert.equal(strefaCelu(pole(5.3, 5), srodek, strefy, bezSiatki), 1);
  assert.equal(strefaCelu(pole(6, 5), srodek, strefy, bezSiatki), 2);
  // Heks: pole wybuchu strefa 1, sąsiad strefa 2.
  assert.equal(strefaCelu(pole(5, 5), srodek, strefy, { typ: "heks", metryNaPole: 1 }), 1);
});

test("strefa celu bez siatki: od środków, z pół pola zapasu na pole wybuchu", () => {
  const srodek = { x: 5, y: 5 };
  assert.equal(strefaCelu({ x: 5, y: 5, w: 1, h: 1 }, srodek, [1, 2, 3], bezSiatki), 1);
  // Po skosie (1,41 pola od środka) wciąż strefa 1.
  assert.equal(strefaCelu({ x: 6, y: 6, w: 1, h: 1 }, srodek, [1, 2, 3], bezSiatki), 1);
  assert.equal(strefaCelu({ x: 7.2, y: 5, w: 1, h: 1 }, srodek, [1, 2, 3], bezSiatki), 2);
  assert.equal(strefaCelu({ x: 9, y: 5, w: 1, h: 1 }, srodek, [1, 2, 3], bezSiatki), 0);
});

test("flaga obszaru: dane bez celów przycisków, czas, koniec i liczący turę", () => {
  const f = flagaObszaru({ aktor: "Actor.a", nazwa: "Pył Oślepiający", rodzaj: "pyl", zrodlo: "Rzut", tury: 1.7,
    nakladanie: { nazwa: "Oślepienie", cele: [{ aktor: "Actor.b" }] }, strefy: ["1", 2], metry: "2", klucz: "k", dodatki: { wiadomosc: "m" } });
  assert.equal(f.uzywajacy, "Actor.a");
  assert.equal(f.tury, 1);
  assert.equal(f.koniec, KONIEC_OBSZARU);
  assert.deepEqual(f.nakladanie, [{ nazwa: "Oślepienie", cele: [] }]);
  assert.deepEqual(f.strefy, [1, 2]);
  assert.equal(f.metry, 2);
  assert.equal(f.wiadomosc, "m");
  assert.equal(flagaObszaru({ aktor: "Actor.a", uzywajacy: "Actor.c" }).uzywajacy, "Actor.c");
});

test("czas obszaru: tura rzucającego odlicza, ostatnia kończy, obszar bez czasu zostaje", () => {
  assert.equal(poTurzeObszaru(3), 2);
  assert.equal(poTurzeObszaru(1), "minal");
  assert.equal(poTurzeObszaru(0), "bezZmian");
  const obszary = [
    { id: "pyl", flaga: { aktor: "A", uzywajacy: "A", tury: 1 } },
    { id: "oliwa", flaga: { aktor: "A", uzywajacy: "A", tury: 3 } },
    { id: "mina", flaga: { aktor: "A", uzywajacy: "A", tury: 0 } },
    { id: "cudzy", flaga: { aktor: "B", uzywajacy: "B", tury: 1 } },
    { id: "bezFlagi", flaga: null }
  ];
  assert.deepEqual(odliczObszary(obszary, "A"), { zmiany: [{ id: "oliwa", tury: 2 }], koniec: ["pyl"] });
  assert.deepEqual(odliczObszary(obszary, "B"), { zmiany: [], koniec: ["cudzy"] });
  assert.deepEqual(odliczObszary(obszary, ""), { zmiany: [], koniec: [] });
  // Oliwa położona w turze rzucającego: znika na początku jego trzeciej następnej tury.
  let tury = 3, ile = 0;
  while (tury !== "minal") { tury = poTurzeObszaru(tury); ile++; }
  assert.equal(ile, 3);
});

test("„+1 runda”: obszar z czasem trwa turę dłużej, obszar bez czasu (Mina, Sztandar) zostaje bez czasu", () => {
  assert.equal(turyPoPrzedluzeniu(2), 3);
  assert.equal(turyPoPrzedluzeniu(1, 2), 3);
  assert.equal(turyPoPrzedluzeniu(0), null);
  assert.equal(turyPoPrzedluzeniu(undefined), null);
});

test("prośba gracza do MG: Region złożony od nowa z białej listy, bez zachowań, ograniczeń i cudzych flag", () => {
  const flaga = { rodzaj: "pyl", aktor: "Actor.a", nazwa: "Pył", klucz: "k1", tury: 1 };
  const emanacja = { type: "emanation", base: { type: "token", x: 100, y: 200, width: 1, height: 1, shape: 4, zly: 1 }, radius: 100, gridBased: true, hole: true };
  const dane = {
    name: "Pył", color: "#8f8a7a", visibility: 2, highlightMode: "shapes", levels: ["poz1", "obcy"], displayMeasurements: true,
    shapes: [emanacja, { type: "polygon", points: [0, 0, 1, 1, 2, 0] }, { type: "cone", x: 5, y: 6, radius: 300, angle: 90, rotation: 45, curvature: "zle" }],
    restriction: { enabled: true }, behaviors: [{ type: "executeScript", system: { source: "alert(1)" } }], ownership: { default: 3 },
    attachment: { token: "obcy" }, hidden: true, flags: { "tales-of-eleora": { obszar: flaga, inna: 1 }, core: { x: 1 } }
  };
  const o = { system: "tales-of-eleora", widocznosci: [0, 1, 2], widocznosc: 2, ownership: { default: 0, u1: 3 }, poziomy: ["poz1"] };
  const r = daneRegionuZProsby(dane, o);
  assert.deepEqual(Object.keys(r).sort(), ["color", "displayMeasurements", "flags", "highlightMode", "levels", "name", "ownership", "shapes", "visibility"]);
  assert.deepEqual(r.flags, { "tales-of-eleora": { obszar: flaga } }, "tylko flaga obszaru systemu");
  assert.notEqual(r.flags["tales-of-eleora"].obszar, flaga, "kopia, nie ten sam obiekt");
  assert.deepEqual(r.ownership, o.ownership, "własność policzona u MG");
  assert.deepEqual(r.levels, ["poz1"], "tylko poziomy tej sceny");
  assert.equal(r.displayMeasurements, false);
  assert.deepEqual(r.shapes.map(k => k.type), ["emanation", "cone"], "wielokąt odpada");
  assert.deepEqual(r.shapes[0], { type: "emanation", base: { type: "token", x: 100, y: 200, width: 1, height: 1, shape: 4 }, radius: 100, gridBased: true });
  assert.equal(r.shapes[1].curvature, "round");

  const zPrzypieciem = daneRegionuZProsby(dane, { ...o, token: "t1", hidden: true });
  assert.deepEqual([zPrzypieciem.attachment, zPrzypieciem.hidden], [{ token: "t1" }, true], "przypięcie tylko do żetonu sprawdzonego u MG");

  assert.equal(daneRegionuZProsby({ ...dane, visibility: 99 }, o).visibility, 2, "nieznana widoczność: domyślna");
  assert.equal(daneRegionuZProsby({ ...dane, color: "red;x" }, o).color, OBSZARY.pyl.kolor);
  assert.equal(daneRegionuZProsby({ ...dane, flags: { "tales-of-eleora": { obszar: { ...flaga, rodzaj: "nieznany" } } } }, o), null, "nieznany rodzaj");
  assert.equal(daneRegionuZProsby({ ...dane, flags: {} }, o), null, "bez flagi obszaru");
  assert.equal(daneRegionuZProsby({ ...dane, shapes: [{ type: "polygon" }] }, o), null, "bez kształtu systemu");
  assert.equal(ksztaltZProsby({ type: "line", x: "1", y: 2, length: 300, width: 100, rotation: 0, cos: 1 }).x, 1);
  assert.equal(ksztaltZProsby({ type: "emanation", base: { type: "point" } }), null);
});

test("prośba gracza: kształt z pól ma same liczby całkowite, bez powtórzeń i cudzych pól, a pól i kształtów jest skończona liczba", () => {
  const pola = ksztaltObszaru({ ksztalt: "stozek", metry: 2 }, kratka, { x: 550, y: 550 });
  assert.deepEqual(ksztaltZProsby(JSON.parse(JSON.stringify(pola))), pola);
  assert.deepEqual(ksztaltZProsby({ type: "grid", hole: true, zly: 1, offsets: [{ i: 1, j: 2, k: 3 }, { i: 1, j: 2 }], origin: { x: "50", y: null, z: 1 } }),
    { type: "grid", offsets: [{ i: 1, j: 2 }], origin: { x: 50, y: 0 } });
  for (const offsets of [undefined, [], "x", [{ i: 1.5, j: 0 }], [{ i: "1", j: 0 }], [null], [{ i: Infinity, j: 0 }], Array.from({ length: MAKS_POL + 1 }, (_, i) => ({ i, j: 0 }))]) {
    assert.equal(ksztaltZProsby({ type: "grid", offsets }), null, JSON.stringify(offsets)?.slice(0, 40));
  }
  assert.deepEqual(ksztaltZProsby({ type: "rectangle", x: 1, y: 2, width: 0, height: "300", anchorX: 9, rotation: 45 }),
    { type: "rectangle", x: 1, y: 2, width: 1, height: 300, anchorX: 0, anchorY: 0, rotation: 45, gridBased: true });
  assert.equal(ksztaltZProsby({ type: "grid", offsets: [{ i: 9e15, j: 0 }] }), null, "pole daleko poza sceną");
  assert.deepEqual(["cone", "line", "rectangle"].map(type => { const k = ksztaltZProsby({ type, radius: 1e9, length: 1e9, width: 1e9, height: 5 }, 4000); return [k.radius, k.length, k.width, k.height]; }),
    [[4000, undefined, undefined, undefined], [undefined, 4000, 4000, undefined], [undefined, undefined, 4000, 5]], "rozmiar przycięty do granicy ze sceny");
  const region = (shapes, o = {}) => daneRegionuZProsby({ shapes, flags: { sys: { obszar: { rodzaj: "zaklecieKwadrat" } } } }, { system: "sys", widocznosci: [2], ...o });
  assert.equal(region([{ type: "rectangle", width: 1e9, height: 1 }], { granica: 3000 }).shapes[0].width, 3000);
  const jedno = { type: "grid", offsets: [{ i: 0, j: 0 }], origin: { x: 50, y: 50 } };
  assert.equal(region(Array(5).fill(jedno)).shapes.length, 5, "części Szlaku zostają");
  assert.equal(region(Array(MAKS_KSZTALTOW + 1).fill(jedno)), null, "za dużo kształtów");
  const duzo = { type: "grid", offsets: Array.from({ length: MAKS_POL / 2 + 1 }, (_, i) => ({ i, j: 0 })) };
  assert.ok(region([duzo]));
  assert.equal(region([duzo, duzo]), null, "za dużo pól razem");
});

test("Deszcz: pola z jednej karty na celu, nałożenia z „Nałóż” i ile pól położyć", () => {
  const pola = [
    { wiadomosc: "m1", aktorzy: ["A.a", "A.b"] }, { wiadomosc: "m1", aktorzy: ["A.a"] }, { wiadomosc: "m1", aktorzy: [] },
    { wiadomosc: "m2", aktorzy: ["A.a"] }
  ];
  assert.equal(polaCelu(pola, "m1", "A.a"), 2, "tylko pola z tej karty");
  assert.equal(polaCelu(pola, "m1", "A.b"), 1);
  assert.equal(polaCelu(pola, "m1", "A.c"), 0);
  assert.equal(polaCelu(pola, "", "A.a"), 0, "bez karty nic");
  assert.equal(polaCelu(pola, "m1", ""), 0, "bez celu nic");
  assert.equal(polaCelu([{ wiadomosc: "m1" }, null], "m1", "A.a"), 0, "pole bez żetonów");

  assert.equal(nalozeniaZPol(3, 0), 3, "pierwsze kliknięcie: tyle, ile pól");
  assert.equal(nalozeniaZPol(3, 1), 2, "efekt nałożony sam: dokłada brakujące");
  assert.equal(nalozeniaZPol(3, 3), 1, "wszystkie są: poprawka gracza, jedno więcej");
  assert.equal(nalozeniaZPol(3, 5), 1);
  assert.equal(nalozeniaZPol(0, 0), 1, "cel zaznaczony poza polami: raz");
  assert.equal(nalozeniaZPol(2.7, "x"), 2);

  assert.equal(polaDoPolozenia(10, 0), 10);
  assert.equal(polaDoPolozenia(10, 4), 6, "przerwane kładzenie: brakujące");
  assert.equal(polaDoPolozenia(10, 10), 10, "wszystkie leżą: zestaw od nowa");
  assert.equal(polaDoPolozenia(10, 12), 10);
  assert.equal(polaDoPolozenia(0, 0), 1, "bez liczby pól jedno");
});
