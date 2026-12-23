import { test } from "node:test";
import assert from "node:assert/strict";
import { OBSZARY, CELE_OBSZAROW, EFEKTY_ATUTOW } from "../module/config.mjs";
import {
  metryNaPoziom, rozmiarObszaru, strefyObszaru, czasObszaru, naPiksele, ksztaltObszaru, ksztaltyStref, strefaCelu, srodekKsztaltu,
  flagaObszaru, poTurzeObszaru, odliczObszary, KONIEC_OBSZARU
} from "../module/rules/obszary.mjs";

const premia = (cel, wartosc = 1, o = {}) => ({ rodzaj: "statystyka", cel, wartosc, zawsze: true, ...o });
const kratka = { typ: "kwadrat", metryNaPole: 1, rozmiar: 100, ksztaltPola: 4 };
const bezSiatki = { typ: "brak", metryNaPole: 1, rozmiar: 100, ksztaltPola: 0 };

test("rodzaje obszarów: każdy ma kształt, rozmiar albo strefy, czas i kolor; premie to cele efektu „statystyka”", () => {
  for (const [k, r] of Object.entries(OBSZARY)) {
    assert.ok(["kolo", "emanacja", "stozek", "linia"].includes(r.ksztalt), k);
    assert.ok(r.metry > 0 || r.strefy?.length, k);
    assert.ok(Number.isInteger(r.tury) && r.tury >= 0, k);
    assert.match(r.kolor, /^#[0-9a-f]{6}$/, k);
    for (const p of [r.premiaRozmiaru, r.premiaStref, r.premiaCzasu].filter(Boolean)) assert.ok(CELE_OBSZAROW.includes(p), `${k}: ${p}`);
  }
  for (const c of CELE_OBSZAROW) assert.ok(EFEKTY_ATUTOW.statystyka.cele.includes(c), c);
});

test("domyślnie: Pył i Oliwa koło 1 m, Pył 1 tura, Oliwa 3, Petarda strefy 1/2/3 m, Mina i Sztandar bez czasu", () => {
  assert.equal(rozmiarObszaru("pyl"), 1);
  assert.equal(rozmiarObszaru("oliwa"), 1);
  assert.equal(czasObszaru("pyl"), 1);
  assert.equal(czasObszaru("oliwa"), 3);
  assert.deepEqual(strefyObszaru("petarda"), [1, 2, 3]);
  assert.equal(rozmiarObszaru("petarda"), 3);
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
  assert.equal(rozmiarObszaru("pyl", { efekty }), 3);
  assert.equal(czasObszaru("pyl", { efekty }), 2);
  assert.deepEqual(strefyObszaru("petarda", { efekty }), [2, 3, 4]);
  assert.deepEqual(strefyObszaru("mina", { efekty }), [2, 3, 4]);
  // Obszar bez czasu zostaje bez czasu, a cudza premia nie zmienia innego rodzaju.
  assert.equal(czasObszaru("mina", { efekty }), 0);
  assert.equal(rozmiarObszaru("stozek", { efekty }), 3);
  // Premia równa atrybutowi.
  assert.equal(rozmiarObszaru("pyl", { efekty: [premia("obszarPylu", 1, { naPoziom: "intelekt" })], pule: { intelekt: 3 } }), 4);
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
  assert.deepEqual(ksztaltObszaru({ ksztalt: "stozek", metry: 3, kat: 90, rotacja: 45 }, kratka, { x: 10, y: 20 }),
    { type: "cone", x: 10, y: 20, radius: 300, angle: 90, rotation: 45, curvature: "round", gridBased: true });
  assert.deepEqual(ksztaltObszaru({ ksztalt: "linia", metry: 4, szerokosc: 1 }, kratka, { x: 0, y: 0 }),
    { type: "line", x: 0, y: 0, length: 400, width: 100, rotation: 0, gridBased: true });
  // Zerowa długość nie daje pustego kształtu.
  assert.equal(ksztaltObszaru({ ksztalt: "stozek", metry: 0 }, kratka).radius, 1);
});

test("strefy jako osobne koła wokół tej samej podstawy, od największej", () => {
  const polozony = ksztaltObszaru({ ksztalt: "kolo", metry: 3 }, kratka, { x: 150, y: 150 });
  const strefy = ksztaltyStref(polozony, [1, 2, 3], kratka);
  assert.deepEqual(strefy.map(s => s.radius), [300, 200, 100]);
  assert.ok(strefy.every(s => s.base.x === 100 && s.base.y === 100));
  assert.notEqual(strefy[0].base, polozony.base);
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
