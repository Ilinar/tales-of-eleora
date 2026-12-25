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
import { skutkiDoFlagi } from "./obszary-skutki.mjs";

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
 * - `linia`: od punktu (x, y), długość w metrach, szerokość `szerokosc` w metrach. Linia mieszcząca się w jednym polu
 *   kratki (Deszcz: 1 × 1 m) to samo to pole: początek linii Foundry przyciąga co pół pola, więc leżałaby między polami.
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
      if (siatka.typ === SIATKA_KWADRATOWA && promien <= rozmiar && naPiksele(szerokosc, siatka) <= rozmiar) {
        return { type: "emanation", base: { type: "token", x: Math.round(x - rozmiar / 2), y: Math.round(y - rozmiar / 2), width: 1, height: 1,
          shape: n(siatka.ksztaltPola) }, radius: 0, gridBased: true };
      }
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
 * Strefa o promieniu 0 (Petarda: samo pole wybuchu) to emanacja z promieniem 0: Foundry rysuje wtedy samo pole podstawy.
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
 * siatki pole środka ma pół pola zapasu (jak żeton 1 × 1). Strefa o promieniu 0 obejmuje więc samo pole środka.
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
 *   identyfikator, po którym prośba do MG odnajduje utworzony Region;
 * - `skutki`: skutki dla postaci w obszarze (pole `skutkiObszaru` źródła, rules/obszary-skutki.mjs → skutkiDoFlagi);
 *   obszar bez skutków nie ma tego pola.
 * @param {object} o
 */
export function flagaObszaru({ aktor = "", nazwa = "", rodzaj = "", zrodlo = "", nakladanie = [], tury = 0, uzywajacy = "", strefy = [], metry = 0,
  klucz = "", skutki = null, dodatki = {} } = {}) {
  const s = skutkiDoFlagi(skutki);
  return {
    aktor, nazwa, rodzaj, zrodlo, tury: Math.max(0, Math.floor(n(tury))), koniec: KONIEC_OBSZARU, uzywajacy: uzywajacy || aktor,
    nakladanie: (Array.isArray(nakladanie) ? nakladanie : [nakladanie]).filter(Boolean).map(({ cele, ...d }) => ({ ...d, cele: [] })),
    strefy: strefy.map(n), metry: n(metry), klucz, ...(s ? { skutki: s } : {}), ...dodatki
  };
}

/** Czas obszaru po jednej turze rzucającego: nowa liczba tur, „minal” albo „bezZmian” (obszar bez czasu). */
export function poTurzeObszaru(tury) {
  if (!(n(tury) > 0)) return "bezZmian";
  return n(tury) <= 1 ? "minal" : n(tury) - 1;
}

/**
 * Czas obszaru po „+1 runda” (albo o `ile` tur). Obszar bez czasu (0: Mina, Sztandar) nie ma czego przedłużać: null,
 * żeby nie zmienić go w obszar, który zniknie.
 */
export function turyPoPrzedluzeniu(tury, ile = 1) {
  if (!(n(tury) > 0)) return null;
  return Math.max(1, Math.floor(n(tury) + n(ile)));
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

/* ---------- Kilka pól z jednej karty (Deszcz) ---------- */

/**
 * Ile pól z jednej karty czatu trafiło postać (Deszcz: osobne obszary 1 × 1 m położone z tej samej karty). Tyle razy
 * działa na nią efekt z tej karty.
 * @param {{wiadomosc?: string, aktorzy?: string[]}[]} pola  obszary: id karty z flagi i uuid postaci żetonów w środku
 * @param {string} wiadomosc  id karty czatu
 * @param {string} cel  uuid postaci
 */
export const polaCelu = (pola = [], wiadomosc = "", cel = "") => (!wiadomosc || !cel ? 0
  : pola.filter(p => p?.wiadomosc === wiadomosc && (p.aktorzy ?? []).includes(cel)).length);

/**
 * Ile razy nakłada efekt jedno kliknięcie „Nałóż” przy efekcie z pól (Deszcz): tyle, ile brakuje do liczby pól na
 * celu (efekt mógł już trafić cel sam albo wcześniejszym kliknięciem), a co najmniej raz, bo cel mógł zaznaczyć gracz
 * poza polami. Gdy nałożeń jest już tyle, ile pól, kliknięcie dokłada jedno (poprawka gracza; prawy klik na napisie
 * cofa ostatnie).
 * @param {number} ile  pola na celu (polaCelu)
 * @param {number} juz  nałożenia tego efektu na ten cel z tej karty
 */
export const nalozeniaZPol = (ile = 0, juz = 0) => Math.max(1, Math.floor(n(ile)) - Math.floor(n(juz)));

/**
 * Ile pól kładzie przycisk „Połóż obszar”: brakujące do `pola`, a gdy wszystkie już leżą, cały zestaw od nowa.
 * @param {number} pola  pola z karty (obszarZaklecia)
 * @param {number} polozone  pola z tej karty, które leżą na mapie
 */
export function polaDoPolozenia(pola = 0, polozone = 0) {
  const wszystkie = Math.max(1, Math.floor(n(pola)));
  const reszta = wszystkie - Math.floor(n(polozone));
  return reszta > 0 ? reszta : wszystkie;
}

/* ---------- Prośba gracza do MG: dane Regionu z białej listy ---------- */

/** Rodzaje kształtów, które kładzie system (ksztaltObszaru), i dozwolone zakończenia stożka. */
export const KSZTALTY_OBSZARU = ["emanation", "cone", "line"];
const ZAKONCZENIA_STOZKA = ["round", "flat", "semicircle"];

/** Liczba skończona albo 0. */
const liczba = v => (Number.isFinite(Number(v)) ? Number(v) : 0);

/** Jeden kształt z prośby: tylko pola kształtów systemu, liczby jako liczby; inny rodzaj to null. */
export function ksztaltZProsby(k) {
  if (!k || typeof k !== "object") return null;
  const gridBased = k.gridBased !== false;
  switch (k.type) {
    case "emanation": {
      const b = k.base ?? {};
      if (b.type !== "token") return null;
      return { type: "emanation", base: { type: "token", x: Math.round(liczba(b.x)), y: Math.round(liczba(b.y)), width: liczba(b.width) || 1,
        height: liczba(b.height) || 1, shape: liczba(b.shape) }, radius: Math.max(0, liczba(k.radius)), gridBased };
    }
    case "cone":
      return { type: "cone", x: liczba(k.x), y: liczba(k.y), radius: Math.max(1, liczba(k.radius)), angle: Math.min(360, Math.max(1, liczba(k.angle))),
        rotation: liczba(k.rotation), curvature: ZAKONCZENIA_STOZKA.includes(k.curvature) ? k.curvature : "round", gridBased };
    case "line":
      return { type: "line", x: liczba(k.x), y: liczba(k.y), length: Math.max(1, liczba(k.length)), width: Math.max(1, liczba(k.width)),
        rotation: liczba(k.rotation), gridBased };
    default:
      return null;
  }
}

/**
 * Dane Regionu z prośby gracza, złożone od nowa (u MG, walka/obszary.mjs → utworzZProsby): nazwa, kolor, kształty
 * systemu, widoczność, podświetlenie, poziomy i flaga obszaru. Bez ograniczeń ruchu, zachowań i cudzych flag;
 * własność, przypięcie do żetonu i poziomy liczy MG i podaje w `o`.
 * @param {object} dane  dane Regionu od gracza
 * @param {object} o
 * @param {string} o.system  id systemu (klucz flag)
 * @param {number[]} o.widocznosci  dozwolone wartości `visibility` (CONST.REGION_VISIBILITY); inna wartość: `o.widocznosc`
 * @param {number} [o.widocznosc]  widoczność, gdy prośba podaje nieznaną
 * @param {object} o.ownership  własność policzona u MG
 * @param {string|null} [o.token]  id żetonu do przypięcia (sprawdzony u MG) albo null
 * @param {boolean} [o.hidden]  ukryty jak przypięty żeton
 * @param {string[]} [o.poziomy]  id poziomów sceny, które istnieją (reszta z prośby odpada)
 * @returns {object|null}  null: brak flagi obszaru znanego rodzaju albo żadnego kształtu systemu
 */
export function daneRegionuZProsby(dane, { system, widocznosci = [], widocznosc = widocznosci.at(-1), ownership = {}, token = null, hidden = false, poziomy = [] } = {}) {
  const f = dane?.flags?.[system]?.[FLAGA_OBSZARU];
  if (!f || typeof f !== "object" || !OBSZARY[f.rodzaj]) return null;
  const shapes = (Array.isArray(dane.shapes) ? dane.shapes : []).map(ksztaltZProsby).filter(Boolean);
  if (!shapes.length) return null;
  const kolor = /^#[0-9a-f]{6}$/i.test(String(dane.color ?? "")) ? dane.color : (OBSZARY[f.rodzaj].kolor ?? "#ffffff");
  const levels = (Array.isArray(dane.levels) ? dane.levels : []).filter(id => typeof id === "string" && poziomy.includes(id));
  return {
    name: String(dane.name ?? "").slice(0, 200), color: kolor, shapes,
    visibility: widocznosci.includes(dane.visibility) ? dane.visibility : widocznosc,
    highlightMode: dane.highlightMode === "coverage" ? "coverage" : "shapes", displayMeasurements: false, ownership,
    flags: { [system]: { [FLAGA_OBSZARU]: JSON.parse(JSON.stringify(f)) } },
    ...(token ? { attachment: { token }, hidden: !!hidden } : {}),
    ...(levels.length ? { levels } : {})
  };
}
