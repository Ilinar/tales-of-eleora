/**
 * Obszary kładzione na mapie (Pył, Oliwa, Petarda, Mina, Sztandar, Pieśń, stożki i linie): rozmiar, czas, strefy
 * i dane kształtu Regionu Foundry. Bez globali Foundry, żeby dało się to testować w Node; klej z mapą jest
 * w walka/obszary.mjs, a rodzaje i domyślne liczby w config.OBSZARY.
 *
 * Siatka to `{typ, metryNaPole, rozmiar, ksztaltPola}`: typ z rules/polozenie.mjs (`kwadrat`, `brak`, `heks`), metry
 * na jedno pole (metryNaPoleSceny), rozmiar pola w pikselach i kształt żetonu 1 × 1 dla podstawy koła (Foundry:
 * CONST.TOKEN_SHAPES). Kształty mają `gridBased: true`, więc na kratce kwadratowej z jednakowymi skosami koło o promieniu
 * 1 m wokół pola to kwadrat 3 × 3 pola (pole i sąsiednie), tak jak liczy zasady (po skosie tak samo jak prosto).
 * Stożek, linia i kształty zaklęć z obrazków na stronie zasad (Cięcie, Trójząb…) to na kratce kwadratowej lista pól
 * (polaKsztaltu, kształt Foundry `grid`): linia Foundry na ukos objęłaby trzy razy więcej pól niż na obrazku.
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

/* ---------- Kształty z pól (kratka kwadratowa) ---------- */

/** Kształty, które na kratce kwadratowej są listą pól od punktu zaczepienia. */
export const KSZTALTY_Z_POL = ["stozek", "linia", "ciecie", "kwadrat", "trojzab", "gwiazda"];
/** Najdłuższy bok albo promień kształtu z pól: razem najwyżej MAKS_POL pól w obszarze (także z prośby gracza do MG). */
const MAKS_BOK = 50;
export const MAKS_POL = MAKS_BOK * MAKS_BOK;
/** Najwięcej kształtów w jednym obszarze (części Szlaku i Błyskawicy, strefy). */
export const MAKS_KSZTALTOW = 64;

/** Krok w każdym z 8 kierunków jako [wiersz, kolumna]: 0 = w prawo, dalej co 45° zgodnie z ruchem wskazówek zegara. */
const KIERUNKI = [[0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1]];

/** Numer kierunku 0–7 z dowolnej liczby całkowitej (ujemne i większe od 7 zawijają się). */
const numerKierunku = k => ((Math.round(n(k)) % 8) + 8) % 8;

/** Kierunek 0–7 z obrotu w stopniach. */
export const kierunekZObrotu = stopnie => numerKierunku(n(stopnie) / 45);

/** O ile kierunków obraca kształt jeden ruch kółka myszy: kwadrat ma róg w punkcie zaczepienia, więc są 4 ułożenia. */
export const krokObrotu = ksztalt => (ksztalt === "kwadrat" ? 2 : ksztalt === "gwiazda" ? 0 : 1);

/**
 * Pola kształtu jako przesunięcia od punktu zaczepienia P = {i: 0, j: 0} (i: wiersz, j: kolumna, jak w Foundry):
 * - `stozek` prosto: kolejne rzędy szerokie na 1, 3, 5… pól; na ukos: kwadrat N × N, który dotyka P rogiem; bez P;
 * - `linia`: N pól w głąb i `szerokosc` pól w poprzek (parzysta: o pole więcej po jednej stronie); na ukos schodkowy pas:
 *   pola w odległości od 1 do N od P, najwyżej pół szerokości od przekątnej; bez P;
 * - `ciecie`: P i N pól po obu jego stronach, prosto albo na ukos;
 * - `kwadrat`: N × N z P w rogu;
 * - `trojzab`: trzy promienie po N pól, środkowy i oba sąsiednie kierunki; bez P;
 * - `gwiazda`: osiem promieni po N pól; bez P.
 * @param {{ksztalt: string, pola: number, kierunek?: number, szerokosc?: number}} o  `pola`: N; `kierunek`: 0–7
 *   (KIERUNKI); `szerokosc`: szerokość linii w polach
 * @returns {{i: number, j: number}[]}  bez powtórzeń; pusta lista dla innego kształtu
 */
export function polaKsztaltu({ ksztalt, pola, kierunek = 0, szerokosc = 1 }) {
  const ile = Math.min(MAKS_BOK, Math.max(ksztalt === "ciecie" ? 0 : 1, Math.round(n(pola))));
  const k = numerKierunku(kierunek);
  const [di, dj] = KIERUNKI[k];
  const promien = nr => Array.from({ length: ile }, (_, x) => ({ i: KIERUNKI[nr][0] * (x + 1), j: KIERUNKI[nr][1] * (x + 1) }));
  // Kwadrat od rogu: na ukos w kierunku k, a przy kierunku prostym w następnym na ukos.
  const odRogu = (nr, od) => {
    const [ri, rj] = KIERUNKI[nr % 2 ? nr : nr + 1];
    return Array.from({ length: ile * ile }, (_, x) => ({ i: ri * (Math.floor(x / ile) + od) || 0, j: rj * (x % ile + od) || 0 }));
  };
  switch (ksztalt) {
    case "stozek":
      if (k % 2) return odRogu(k, 1);
      return Array.from({ length: ile }, (_, x) => x + 1).flatMap(rzad =>
        Array.from({ length: 2 * rzad - 1 }, (_, x) => x - rzad + 1).map(bok => ({ i: di ? di * rzad : bok, j: dj ? dj * rzad : bok })));
    case "linia": {
      const wPoprzek = Math.min(MAKS_BOK, Math.max(1, Math.round(n(szerokosc))));
      const boki = Array.from({ length: wPoprzek }, (_, x) => x - Math.floor((wPoprzek - 1) / 2));
      // Na ukos: `a` pól wzdłuż wierszy i `a + bok` wzdłuż kolumn; większa z tych liczb to odległość od P.
      return Array.from({ length: ile }, (_, x) => x + 1).flatMap(rzad => boki.map(bok => {
        if (!(k % 2)) return { i: di ? di * rzad : bok, j: dj ? dj * rzad : bok };
        const a = rzad - Math.max(0, bok);
        return { i: di * a || 0, j: dj * (a + bok) || 0 };
      }));
    }
    case "ciecie": return [...promien((k + 4) % 8).reverse(), { i: 0, j: 0 }, ...promien(k)];
    case "kwadrat": return odRogu(k, 0);
    case "trojzab": return [(k + 7) % 8, k, (k + 1) % 8].flatMap(promien);
    case "gwiazda": return KIERUNKI.flatMap((_, nr) => promien(nr));
    default: return [];
  }
}

/** Pola kształtu na scenie: przesunięcia od pola P ({i, j} siatki Foundry). */
export const polaNaScenie = (dane, { i = 0, j = 0 } = {}) => polaKsztaltu(dane).map(p => ({ i: p.i + n(i), j: p.j + n(j) }));

/** Ile pól kratki ma podany rozmiar w metrach. */
export const metryNaPola = (metry, siatka = {}) => Math.round(n(metry) / (n(siatka.metryNaPole) || 1));

/** Czy kształt na tej siatce jest listą pól. */
export const zPol = (ksztalt, siatka = {}) => siatka.typ === SIATKA_KWADRATOWA && KSZTALTY_Z_POL.includes(ksztalt);

/** Linia, która na kratce kwadratowej mieści się w jednym polu (Deszcz, Wiązka 1 m): samo pole pod kursorem, bez obrotu. */
export const jednoPole = ({ ksztalt, metry, szerokosc = 1 }, siatka = {}) => ksztalt === "linia" && siatka.typ === SIATKA_KWADRATOWA
  && Math.max(n(metry), n(szerokosc)) <= (n(siatka.metryNaPole) || 1);

/** Metry na piksele sceny (promień, długość kształtu). */
export const naPiksele = (metry, siatka = {}) => n(metry) / (n(siatka.metryNaPole) || 1) * (n(siatka.rozmiar) || 100);

/**
 * Dane jednego kształtu Regionu Foundry.
 * - `kolo`: emanacja wokół jednego pola o środku (x, y), promień w metrach;
 * - `emanacja`: wokół żetonu `zeton` ({x, y, width, height, shape} w pikselach i polach, jak dokument żetonu);
 * - `stozek`: od punktu (x, y) w kierunku `rotacja` (stopnie, 0 = w prawo), długość w metrach, kąt `kat`;
 * - `linia`: od punktu (x, y), długość w metrach, szerokość `szerokosc` w metrach. Linia mieszcząca się w jednym polu
 *   kratki (Deszcz: 1 × 1 m) to samo pole z punktem (x, y);
 * - KSZTALTY_Z_POL na kratce kwadratowej: lista pól wokół pola z punktem (x, y), obrót co 45°. Na heksach i bez siatki
 *   stożek jest stożkiem Foundry, `kwadrat` prostokątem, `ciecie` linią o długości obu ramion i pola środka, a `trojzab`
 *   i `gwiazda` środkową linią (resztę promieni dokłada promienieZLinii po położeniu).
 * @param {{ksztalt: string, metry: number, kat?: number, szerokosc?: number, rotacja?: number}} o
 * @param {{rozmiar?: number, metryNaPole?: number, ksztaltPola?: number}} siatka
 * @param {{x?: number, y?: number, zeton?: object|null}} [miejsce]  środek w pikselach albo żeton
 */
export function ksztaltObszaru({ ksztalt, metry, kat = 90, szerokosc = 1, rotacja = 0 }, siatka = {}, { x = 0, y = 0, zeton = null } = {}) {
  const rozmiar = n(siatka.rozmiar) || 100;
  const promien = naPiksele(metry, siatka);
  if (jednoPole({ ksztalt, metry, szerokosc }, siatka)) {
    return { type: "emanation", base: { type: "token", x: Math.round(x - rozmiar / 2), y: Math.round(y - rozmiar / 2), width: 1, height: 1,
      shape: n(siatka.ksztaltPola) }, radius: 0, gridBased: true };
  }
  if (zPol(ksztalt, siatka)) {
    const pole = { i: Math.floor(y / rozmiar), j: Math.floor(x / rozmiar) };
    return { type: "grid", offsets: polaNaScenie({ ksztalt, pola: metryNaPola(metry, siatka), szerokosc: metryNaPola(szerokosc, siatka),
      kierunek: kierunekZObrotu(rotacja) }, pole),
      origin: { x: (pole.j + 0.5) * rozmiar, y: (pole.i + 0.5) * rozmiar } };
  }
  switch (ksztalt) {
    case "emanacja": {
      const z = zeton ?? { x: x - rozmiar / 2, y: y - rozmiar / 2, width: 1, height: 1, shape: n(siatka.ksztaltPola) };
      return { type: "emanation", base: { type: "token", x: Math.round(n(z.x)), y: Math.round(n(z.y)), width: n(z.width) || 1, height: n(z.height) || 1,
        shape: n(z.shape) }, radius: promien, gridBased: true };
    }
    case "stozek":
      return { type: "cone", x, y, radius: Math.max(1, promien), angle: Math.min(360, Math.max(1, n(kat))), rotation: n(rotacja), curvature: "round", gridBased: true };
    case "kwadrat":
      return { type: "rectangle", x, y, width: Math.max(1, promien), height: Math.max(1, promien), anchorX: 0, anchorY: 0, rotation: n(rotacja), gridBased: false };
    case "ciecie":
      return { type: "line", x, y, length: 2 * promien + rozmiar, width: rozmiar, rotation: n(rotacja), gridBased: true };
    case "trojzab": case "gwiazda":
      return { type: "line", x, y, length: Math.max(1, promien), width: rozmiar, rotation: n(rotacja), gridBased: true };
    case "linia":
      return { type: "line", x, y, length: Math.max(1, promien), width: Math.max(1, naPiksele(szerokosc, siatka)), rotation: n(rotacja), gridBased: true };
    default:
      // Koło: emanacja wokół jednego pola, żeby środkiem było pole, a nie róg kratki.
      return { type: "emanation", base: { type: "token", x: Math.round(x - rozmiar / 2), y: Math.round(y - rozmiar / 2), width: 1, height: 1,
        shape: n(siatka.ksztaltPola) }, radius: promien, gridBased: true };
  }
}

/**
 * Trójząb i Gwiazda bez kratki kwadratowej: gracz kładzie środkową linię, a pozostałe promienie wychodzą z tego samego
 * punktu co 45°. Inny kształt zostaje sam.
 * @param {string} ksztalt  kształt z config.OBSZARY
 * @param {object} polozony  położony kształt Foundry
 */
export function promienieZLinii(ksztalt, polozony) {
  const katy = { trojzab: [-45, 0, 45], gwiazda: [0, 45, 90, 135, 180, 225, 270, 315] }[ksztalt];
  if (!katy || polozony?.type !== "line") return [polozony].filter(Boolean);
  return katy.map(k => ({ ...polozony, rotation: (n(polozony.rotation) + k + 360) % 360 }));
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
 * Pole środka obszaru w polach siatki (lewy górny róg) z kształtu Regionu: podstawa emanacji, punkt zaczepienia
 * kształtu z pól (`origin`) albo punkt kształtu.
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
  const p = ksztalt?.origin ?? ksztalt;
  return { x: n(p?.x) / r - 0.5, y: n(p?.y) / r - 0.5 };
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

/* ---------- Kogo dotyczy obszar ---------- */

/**
 * Czy obszar działa na postać, która w nim stoi (przyciski „Nałóż” i „Odskok”, zaznaczanie celów, nakładanie po
 * położeniu). `wybrani`: postacie wskazane przez maga w oknie po położeniu; kto wszedł później, nie był wybrany.
 * @param {{aktor?: string, dla?: string, wybrani?: string[]}} flaga  flaga obszaru (`dla`: config.DLA_KOGO_OBSZAR)
 * @param {string} uuid  postać w obszarze
 * @param {"sojusznik"|"przeciwnik"|""} [relacja]  kim jest dla rzucającego (rules/znaczniki.mjs → relacjaZetonow)
 */
export function obszarDotyczy(flaga, uuid, relacja = "") {
  if (Array.isArray(flaga?.wybrani) && !flaga.wybrani.includes(uuid)) return false;
  const rzucajacy = uuid === flaga?.aktor;
  switch (flaga?.dla) {
    case "sojusznicy": return rzucajacy || relacja === "sojusznik";
    case "przeciwnicy": return !rzucajacy && relacja === "przeciwnik";
    case "inni": return !rzucajacy;
    default: return true;
  }
}

/**
 * Czy efekt z karty należy do obszaru z tej karty, czyli „Nałóż” dotyczy postaci w położonym obszarze. Efekt na samego
 * rzucającego albo na jedną postać (Na Dłoń, `tylkoCele`) nie jest w danych obszaru.
 * @param {{klucz?: string, tylkoCele?: boolean}} ramka  dane przycisku „Nałóż”
 * @param {{nakladanie?: object[]}|null} obszar  dane przycisku „Połóż obszar”
 */
export const efektObszaru = (ramka, obszar) => !!ramka?.klucz && !ramka.tylkoCele && (obszar?.nakladanie ?? []).some(d => d?.klucz === ramka.klucz);

/* ---------- Prośba gracza do MG: dane Regionu z białej listy ---------- */

/** Rodzaje kształtów, które kładzie system (ksztaltObszaru), i dozwolone zakończenia stożka. */
export const KSZTALTY_OBSZARU = ["emanation", "cone", "line", "rectangle", "grid"];
const ZAKONCZENIA_STOZKA = ["round", "flat", "semicircle"];

/** Liczba skończona albo 0. */
const liczba = v => (Number.isFinite(Number(v)) ? Number(v) : 0);

/** Pola kształtu `grid` z prośby: same liczby całkowite, bez powtórzeń. Null: zła dana, pusto albo za dużo pól. */
function polaZProsby(offsets) {
  if (!Array.isArray(offsets) || !offsets.length || offsets.length > MAKS_POL) return null;
  const pola = new Map();
  for (const o of offsets) {
    if (!Number.isSafeInteger(o?.i) || !Number.isSafeInteger(o?.j) || Math.max(Math.abs(o.i), Math.abs(o.j)) > MAKS_INDEKS_POLA) return null;
    pola.set(`${o.i}.${o.j}`, { i: o.i, j: o.j });
  }
  return [...pola.values()];
}

/** Najdalsze pole kratki z prośby gracza (wiersz albo kolumna): żadna scena nie ma tylu pól. */
const MAKS_INDEKS_POLA = 10000;

/**
 * Jeden kształt z prośby: tylko pola kształtów systemu, liczby jako liczby; inny rodzaj to null. `granica`: największy
 * promień, długość, szerokość i wysokość w pikselach (u MG z rozmiaru sceny), żeby prośba nie zakryła setek scen.
 */
export function ksztaltZProsby(k, granica = Infinity) {
  if (!k || typeof k !== "object") return null;
  const gridBased = k.gridBased !== false;
  const rozmiar = (v, min = 1) => Math.min(granica, Math.max(min, liczba(v)));
  switch (k.type) {
    case "emanation": {
      const b = k.base ?? {};
      if (b.type !== "token") return null;
      return { type: "emanation", base: { type: "token", x: Math.round(liczba(b.x)), y: Math.round(liczba(b.y)), width: liczba(b.width) || 1,
        height: liczba(b.height) || 1, shape: liczba(b.shape) }, radius: rozmiar(k.radius, 0), gridBased };
    }
    case "cone":
      return { type: "cone", x: liczba(k.x), y: liczba(k.y), radius: rozmiar(k.radius), angle: Math.min(360, Math.max(1, liczba(k.angle))),
        rotation: liczba(k.rotation), curvature: ZAKONCZENIA_STOZKA.includes(k.curvature) ? k.curvature : "round", gridBased };
    case "line":
      return { type: "line", x: liczba(k.x), y: liczba(k.y), length: rozmiar(k.length), width: rozmiar(k.width),
        rotation: liczba(k.rotation), gridBased };
    case "rectangle":
      return { type: "rectangle", x: liczba(k.x), y: liczba(k.y), width: rozmiar(k.width), height: rozmiar(k.height),
        anchorX: 0, anchorY: 0, rotation: liczba(k.rotation), gridBased };
    case "grid": {
      const offsets = polaZProsby(k.offsets);
      return offsets && { type: "grid", offsets, origin: { x: liczba(k.origin?.x), y: liczba(k.origin?.y) } };
    }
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
 * @param {number} [o.granica]  największy rozmiar kształtu w pikselach (ksztaltZProsby)
 * @returns {object|null}  null: brak flagi obszaru znanego rodzaju, żadnego kształtu systemu, za dużo kształtów
 *   (MAKS_KSZTALTOW) albo pól (MAKS_POL)
 */
export function daneRegionuZProsby(dane, { system, widocznosci = [], widocznosc = widocznosci.at(-1), ownership = {}, token = null, hidden = false, poziomy = [], granica = Infinity } = {}) {
  const f = dane?.flags?.[system]?.[FLAGA_OBSZARU];
  if (!f || typeof f !== "object" || !OBSZARY[f.rodzaj]) return null;
  if (!Array.isArray(dane.shapes) || dane.shapes.length > MAKS_KSZTALTOW) return null;
  const shapes = dane.shapes.map(k => ksztaltZProsby(k, granica)).filter(Boolean);
  if (!shapes.length || shapes.reduce((suma, k) => suma + (k.offsets?.length ?? 0), 0) > MAKS_POL) return null;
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
