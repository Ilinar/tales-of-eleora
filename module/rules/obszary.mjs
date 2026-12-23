/**
 * Obszary kładzione na mapie (Pył, Oliwa, Petarda, Mina, Sztandar, Pieśń, stożki i linie): rozmiar, czas, strefy
 * i dane kształtu Regionu Foundry. Bez globali Foundry, żeby dało się to testować w Node; klej z mapą jest
 * w walka/obszary.mjs, a rodzaje i domyślne liczby w config.OBSZARY.
 *
 * Siatka to `{typ, metryNaPole, rozmiar, ksztaltPola}`: typ z rules/polozenie.mjs (`kwadrat`, `brak`, `heks`), metry
 * na jedno pole (metryNaPoleSceny), rozmiar pola w pikselach i kształt żetonu 1 × 1 dla podstawy koła (Foundry:
 * CONST.TOKEN_SHAPES). Kształty mają `gridBased: true`, więc na kratce kwadratowej z jednakowymi skosami koło o promieniu
 * 1 m wokół pola to kwadrat 3 × 3 pola (pole i sąsiednie), tak jak liczy zasady (po skosie tak samo jak prosto).
 */
import { OBSZARY } from "../config.mjs";
import { premieStatystyk } from "./atuty.mjs";
import { odleglosc, SIATKA_KWADRATOWA } from "./polozenie.mjs";

const n = v => Number(v) || 0;

/** Klucz flagi Regionu z danymi obszaru (flags[SYSTEM_ID].obszar). */
export const FLAGA_OBSZARU = "obszar";

/** Koniec obszaru: początek tury tego, kto go położył (pole `koniec` flagi). */
export const KONIEC_OBSZARU = "poczatekTuryUzywajacego";

/** Premia z efektów `statystyka` postaci do danego celu (0 bez celu). */
function premia(cel, efekty = [], pule = {}) {
  return cel ? n(premieStatystyk(efekty, pule)[cel]) : 0;
}

/**
 * Promień obszaru według poziomu zdolności (`metryNaPoziom`: pary [od poziomu, metry]); bez tabeli albo poniżej
 * najniższego progu: zwykłe `metry`.
 * @param {string} rodzaj  klucz OBSZARY
 * @param {number} poziom  poziom zdolności (typu archetypu)
 */
export function metryNaPoziom(rodzaj, poziom = 0) {
  const r = OBSZARY[rodzaj];
  if (!r) return 0;
  const prog = [...(r.metryNaPoziom ?? [])].sort((a, b) => b[0] - a[0]).find(([od]) => n(poziom) >= od);
  return prog ? prog[1] : n(r.metry);
}

/**
 * Rozmiar obszaru w metrach: podstawowy rodzaju (albo według poziomu) plus premie z efektów postaci (`premiaRozmiaru`).
 * Obszar ze strefami ma rozmiar największej strefy (strefyObszaru).
 * @param {string} rodzaj
 * @param {{efekty?: object[], pule?: object, poziom?: number, metry?: number|null}} [o]  `metry`: podstawa podana
 *   przez zdolność (stożek o długości równej sukcesom); premie i tak dochodzą
 */
export function rozmiarObszaru(rodzaj, { efekty = [], pule = {}, poziom = 0, metry = null } = {}) {
  const r = OBSZARY[rodzaj];
  if (!r) return 0;
  if (r.strefy) return Math.max(0, ...strefyObszaru(rodzaj, { efekty, pule }));
  const podstawa = metry ?? metryNaPoziom(rodzaj, poziom);
  return Math.max(0, n(podstawa) + premia(r.premiaRozmiaru, efekty, pule));
}

/**
 * Promienie stref w metrach (Petarda, Mina): podstawowe z OBSZARY plus premia z efektów (`premiaStref`) do każdej strefy.
 * Rodzaj bez stref: pusta lista.
 */
export function strefyObszaru(rodzaj, { efekty = [], pule = {} } = {}) {
  const r = OBSZARY[rodzaj];
  if (!r?.strefy) return [];
  const p = premia(r.premiaStref, efekty, pule);
  return r.strefy.map(m => Math.max(0, n(m) + p));
}

/**
 * Czas obszaru w turach rzucającego: podstawowy plus premia (`premiaCzasu`). Obszar bez czasu (0: Mina, Sztandar)
 * zostaje bez czasu mimo premii.
 */
export function czasObszaru(rodzaj, { efekty = [], pule = {} } = {}) {
  const r = OBSZARY[rodzaj];
  if (!r || !(n(r.tury) > 0)) return 0;
  return Math.max(1, n(r.tury) + premia(r.premiaCzasu, efekty, pule));
}

/** Metry na piksele sceny (promień, długość kształtu). */
export const naPiksele = (metry, siatka = {}) => n(metry) / (n(siatka.metryNaPole) || 1) * (n(siatka.rozmiar) || 100);

/**
 * Dane jednego kształtu Regionu Foundry.
 * - `kolo`: emanacja wokół jednego pola o środku (x, y), promień w metrach;
 * - `emanacja`: wokół żetonu `zeton` ({x, y, width, height, shape} w pikselach i polach, jak dokument żetonu);
 * - `stozek`: od punktu (x, y) w kierunku `rotacja` (stopnie, 0 = w prawo), długość w metrach, kąt `kat`;
 * - `linia`: od punktu (x, y), długość w metrach, szerokość `szerokosc` w metrach.
 * @param {{ksztalt: string, metry: number, kat?: number, szerokosc?: number, rotacja?: number}} o
 * @param {{rozmiar?: number, metryNaPole?: number, ksztaltPola?: number}} siatka
 * @param {{x?: number, y?: number, zeton?: object|null}} [miejsce]  środek w pikselach albo żeton
 */
export function ksztaltObszaru({ ksztalt, metry, kat = 90, szerokosc = 1, rotacja = 0 }, siatka = {}, { x = 0, y = 0, zeton = null } = {}) {
  const rozmiar = n(siatka.rozmiar) || 100;
  const promien = naPiksele(metry, siatka);
  switch (ksztalt) {
    case "emanacja": {
      const z = zeton ?? { x: x - rozmiar / 2, y: y - rozmiar / 2, width: 1, height: 1, shape: n(siatka.ksztaltPola) };
      return { type: "emanation", base: { type: "token", x: Math.round(n(z.x)), y: Math.round(n(z.y)), width: n(z.width) || 1, height: n(z.height) || 1,
        shape: n(z.shape) }, radius: promien, gridBased: true };
    }
    case "stozek":
      return { type: "cone", x, y, radius: Math.max(1, promien), angle: Math.min(360, Math.max(1, n(kat))), rotation: n(rotacja), curvature: "round", gridBased: true };
    case "linia":
      return { type: "line", x, y, length: Math.max(1, promien), width: Math.max(1, naPiksele(szerokosc, siatka)), rotation: n(rotacja), gridBased: true };
    default:
      // Koło: emanacja wokół jednego pola, żeby środkiem było pole, a nie róg kratki.
      return { type: "emanation", base: { type: "token", x: Math.round(x - rozmiar / 2), y: Math.round(y - rozmiar / 2), width: 1, height: 1,
        shape: n(siatka.ksztaltPola) }, radius: promien, gridBased: true };
  }
}

/**
 * Kształty stref wokół tej samej podstawy co kształt położony (kolo albo emanacja): od największej do najmniejszej.
 * Region rysuje wtedy każdą strefę osobno (highlightMode „shapes”), a żetony w środku liczą się z największej.
 * @param {object} polozony  kształt po położeniu (emanation z `base`)
 * @param {number[]} strefy  promienie w metrach
 */
export function ksztaltyStref(polozony, strefy = [], siatka = {}) {
  if (!polozony?.base) return [polozony].filter(Boolean);
  return [...strefy].sort((a, b) => b - a).map(m => ({ ...polozony, base: { ...polozony.base }, radius: naPiksele(m, siatka) }));
}

/**
 * Strefa, w której stoi żeton (1 = najbliższa), albo 0 poza obszarem. Odległość liczy się od pola środka jak w zasadach
 * (rules/polozenie.mjs → odleglosc): na kratce żeton na sąsiednim polu jest 1 m od środka, a na polu środka 0 m. Bez
 * siatki pole środka ma pół pola zapasu (jak żeton 1 × 1).
 * @param {{x: number, y: number, w: number, h: number}} cel  żeton w polach
 * @param {{x: number, y: number}} srodek  lewy górny róg pola środka w polach
 * @param {number[]} strefy  promienie stref w metrach, od najmniejszej
 * @param {{typ?: string, metryNaPole?: number}} [siatka]
 */
export function strefaCelu(cel, srodek, strefy = [], siatka = {}) {
  const pole = { x: n(srodek?.x), y: n(srodek?.y), w: 1, h: 1 };
  const pola = odleglosc(pole, cel, siatka);
  const metryNaPole = n(siatka.metryNaPole) || 1;
  const kwadrat = (siatka.typ ?? SIATKA_KWADRATOWA) === SIATKA_KWADRATOWA;
  const metry = kwadrat ? pola * metryNaPole : Math.max(0, pola - 0.5) * metryNaPole;
  const posortowane = [...strefy].map(n).sort((a, b) => a - b);
  const i = posortowane.findIndex(r => metry <= r + 1e-6);
  return i + 1;
}

/**
 * Pole środka obszaru w polach siatki (lewy górny róg) z kształtu Regionu: podstawa emanacji albo punkt kształtu.
 * @param {object} ksztalt  dane kształtu (ksztaltObszaru)
 * @param {number} rozmiar  piksele na pole
 */
export function srodekKsztaltu(ksztalt, rozmiar = 100) {
  const r = n(rozmiar) || 100;
  if (ksztalt?.base) {
    const b = ksztalt.base;
    // Środek podstawy (żeton większy niż 1 × 1: pole w jego środku).
    return { x: (n(b.x) + (n(b.width) || 1) * r / 2) / r - 0.5, y: (n(b.y) + (n(b.height) || 1) * r / 2) / r - 0.5 };
  }
  return { x: n(ksztalt?.x) / r - 0.5, y: n(ksztalt?.y) / r - 0.5 };
}

/**
 * Flaga systemu na Regionie obszaru: kto położył, co nakłada, ile tur trwa i jakie ma strefy.
 * - `aktor`: uuid postaci, do której należy obszar (panel „Obszary na mapie”);
 * - `uzywajacy`: uuid postaci, której tura odlicza czas (zwykle ta sama);
 * - `nakladanie`: lista danych przycisków „Nałóż” (walka/efekty-czasowe.mjs → daneNakladania) bez celów;
 * - `tury`: ile tur zostało (0 = bez czasu); `koniec`: KONIEC_OBSZARU;
 * - `strefy`: promienie stref w metrach (pusta lista bez stref); `metry`: rozmiar przy położeniu; `klucz`: losowy
 *   identyfikator, po którym prośba do MG odnajduje utworzony Region.
 * @param {object} o
 */
export function flagaObszaru({ aktor = "", nazwa = "", rodzaj = "", zrodlo = "", nakladanie = [], tury = 0, uzywajacy = "", strefy = [], metry = 0,
  klucz = "", dodatki = {} } = {}) {
  return {
    aktor, nazwa, rodzaj, zrodlo, tury: Math.max(0, Math.floor(n(tury))), koniec: KONIEC_OBSZARU, uzywajacy: uzywajacy || aktor,
    nakladanie: (Array.isArray(nakladanie) ? nakladanie : [nakladanie]).filter(Boolean).map(({ cele, ...d }) => ({ ...d, cele: [] })),
    strefy: strefy.map(n), metry: n(metry), klucz, ...dodatki
  };
}

/** Czas obszaru po jednej turze rzucającego: nowa liczba tur, „minal” albo „bezZmian” (obszar bez czasu). */
export function poTurzeObszaru(tury) {
  if (!(n(tury) > 0)) return "bezZmian";
  return n(tury) <= 1 ? "minal" : n(tury) - 1;
}

/**
 * Odliczenie obszarów na początku tury postaci `uuid`: które zmieniają liczbę tur, a które się kończą.
 * @param {{id: string, flaga: object}[]} obszary  Regiony z flagą obszaru
 * @param {string} uuid  postać, której tura się zaczęła
 * @returns {{zmiany: {id: string, tury: number}[], koniec: string[]}}
 */
export function odliczObszary(obszary = [], uuid = "") {
  const zmiany = [], koniec = [];
  for (const { id, flaga } of obszary) {
    if (!flaga || !uuid || (flaga.uzywajacy || flaga.aktor) !== uuid) continue;
    const po = poTurzeObszaru(flaga.tury);
    if (po === "minal") koniec.push(id);
    else if (po !== "bezZmian") zmiany.push({ id, tury: po });
  }
  return { zmiany, koniec };
}
