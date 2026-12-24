/**
 * Tatuaże Mazari (config.TATUAZE_MAZARI): które ma postać, co je aktywuje i które działają. Bez globali Foundry:
 * zapis aktywacji robią walka/efekty-czasowe.mjs („Nałóż” receptury), walka/trucizny.mjs (trucizna na broni, dłoni
 * i w ustach) i walka/preparaty.mjs (preparat atutu), a liczby dla karty liczy data/actor.mjs.
 *
 * Trucizna w ustach (Mazari, Żaba; pole `usta` postaci): { receptura, nazwa, dawki, wziete }, gdzie `wziete` to dawki
 * w chwili wzięcia do ust (Trujący Rzyg: tylko póki żadnej nie zużyto).
 */
import { TATUAZE_MAZARI, TRUCIZNA_W_USTACH, UGRYZIENIE_ZMII } from "../config.mjs";

const n = v => Math.max(0, Math.floor(Number(v) || 0));

/** Droga z nazwy atutu: „Tatuaż Mazari: Żaba” → „Żaba”, „Tatuaż Skorpiona” → „Skorpion”; „” dla innej nazwy. */
export function drogaZNazwy(nazwa = "") {
  const t = String(nazwa ?? "").trim();
  if (/^tatuaż skorpiona$/i.test(t)) return "Skorpion";
  const m = /^tatuaż mazari\s*:\s*(.+)$/i.exec(t);
  if (!m) return "";
  const szukana = m[1].trim().toLocaleLowerCase("pl");
  return Object.keys(TATUAZE_MAZARI).find(k => k.toLocaleLowerCase("pl") === szukana) ?? "";
}

/**
 * Tatuaże Mazari postaci: droga typu Mazari i atuty „Tatuaż Mazari: …” (bez powtórzeń).
 * @param {{type: string, name: string, system?: {droga?: string}}[]} items
 * @returns {string[]}  nazwy dróg (klucze TATUAZE_MAZARI)
 */
export function tatuazePostaci(items = []) {
  const wynik = new Set();
  for (const i of items) {
    if (i.type === "typ" && i.name === "Mazari" && TATUAZE_MAZARI[i.system?.droga]) wynik.add(i.system.droga);
    else if (i.type === "cecha") {
      const d = drogaZNazwy(i.name);
      if (d) wynik.add(d);
    }
  }
  return [...wynik];
}

/**
 * Które tatuaże aktywuje to działanie.
 * @param {string[]} drogi  tatuazePostaci
 * @param {{rodzaj?: string, naSobie?: boolean|null, preparat?: string, trucizna?: string}} o  `rodzaj`: rodzaj receptury
 *   przy „Nałóż” (`naSobie` null: bez sprawdzania, na kim); `preparat`: skrypt preparatu atutu; `trucizna`: miejsce trucizny
 */
export function aktywowaneTatuaze(drogi = [], { rodzaj = "", naSobie = null, preparat = "", trucizna = "" } = {}) {
  return drogi.filter(d => {
    const t = TATUAZE_MAZARI[d];
    if (!t) return false;
    if (rodzaj && t.receptury?.includes(rodzaj)) {
      return naSobie === null || t.gdzie === "oba" || (t.gdzie === "siebie") === !!naSobie;
    }
    if (preparat && t.preparat === preparat) return true;
    return !!trucizna && !!t.trucizna?.includes(trucizna);
  });
}

/**
 * Ile tatuaży działa teraz (Alchemiczna Skóra): trwa efekt preparatu, który je aktywuje, albo trucizna jest tam, gdzie
 * je aktywuje.
 * @param {string[]} drogi
 * @param {{rodzajeEfektow?: string[], preparaty?: string[], miejscaTrucizny?: string[]}} o  rodzaje receptur efektów na
 *   postaci, skrypty preparatów atutów na postaci, miejsca z dawkami trucizny (`bron`, `prawa`, `lewa`, `usta`)
 */
export function liczbaAktywnychTatuazy(drogi = [], { rodzajeEfektow = [], preparaty = [], miejscaTrucizny = [] } = {}) {
  return drogi.filter(d => {
    const t = TATUAZE_MAZARI[d];
    return !!t && ((t.receptury ?? []).some(r => rodzajeEfektow.includes(r)) || (!!t.preparat && preparaty.includes(t.preparat))
      || (t.trucizna ?? []).some(m => miejscaTrucizny.includes(m)));
  }).length;
}

/** Czy atak idzie trucizną z ust (Kły, Oplucie): broń naturalna albo zdolność z TRUCIZNA_W_USTACH. */
export const atakUstami = ({ bron = null, zdolnosc = "" } = {}) =>
  (!!bron?.naturalna && TRUCIZNA_W_USTACH.bronie.includes(bron.nazwa)) || TRUCIZNA_W_USTACH.zdolnosci.includes(zdolnosc);

/** Czy to Ugryzienie Żmii (pozycja listy akcji o nazwie z UGRYZIENIE_ZMII). */
export const ugryzienieZmii = nazwa => UGRYZIENIE_ZMII.includes(String(nazwa ?? ""));

/** Trucizna w ustach po wzięciu `dawki` dawek: inna trucizna zastępuje starą, `wziete` liczy wszystkie w ustach. */
export function wezDoUst(usta, { receptura = "", nazwa = "" } = {}, dawki = 1) {
  const ile = n(dawki);
  const ta = n(usta?.dawki) > 0 && (usta.receptura === receptura || usta.nazwa === nazwa);
  const razem = (ta ? n(usta.dawki) : 0) + ile;
  return { receptura, nazwa, dawki: razem, wziete: razem };
}

/** Usta po zużyciu dawki (atak Kłami, Oplucie); po ostatniej puste. */
export function zuzyjZUst(usta, ile = 1) {
  const dawki = Math.max(0, n(usta?.dawki) - n(ile));
  return dawki ? { ...usta, dawki } : { receptura: "", nazwa: "", dawki: 0, wziete: 0 };
}

/** Trujący Rzyg: czy w ustach jest trucizna, z której nie zużyto jeszcze żadnej dawki. */
export const pelneUsta = usta => n(usta?.dawki) > 0 && n(usta.dawki) >= n(usta.wziete);

/** Zdarzenie pamięci walki: aktywacja tatuażu („tatuaz”, Wyostrzone Zmysły) i każdej drogi osobno („tatuaz:Żaba”). */
export const ZDARZENIE_TATUAZU = "tatuaz";
export const zdarzeniaTatuazy = (drogi = []) => drogi.length ? [ZDARZENIE_TATUAZU, ...drogi.map(d => `${ZDARZENIE_TATUAZU}:${d}`)] : [];

/** Zdarzenie pamięci walki: postać nałożyła truciznę (na broń, dłoń albo do ust); Ugryzienie Żmii w tej turze. */
export const ZDARZENIE_NALOZENIA_TRUCIZNY = "nalozenieTrucizny";

/** O ile mniej Zatrucia z preparatu, który aktywuje tatuaż (Nowy Tatuaż, poziom 8: `statystyka: zatrucieTatuazu`). */
export const mniejZatruciaTatuazu = (efekty = []) => (efekty ?? [])
  .filter(e => e?.rodzaj === "statystyka" && e.cel === "zatrucieTatuazu" && e.zawsze !== false)
  .reduce((s, e) => s + (Number(e.wartosc) || 0), 0);

/** Obrażenia „Nałóż” z Zatruciem mniejszym o `mniej` (nie poniżej 0; wpis z 0 odpada). */
export function obrazeniaPoTatuazu(obrazenia = [], mniej = 0) {
  if (!(mniej > 0)) return obrazenia;
  return obrazenia.map(o => o.typ === "zatrucie" ? { ...o, wartosc: Math.max(0, (Number(o.wartosc) || 0) - mniej) } : o)
    .filter(o => o.typ !== "zatrucie" || o.wartosc > 0);
}
