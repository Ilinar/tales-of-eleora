/**
 * Krwawienie: postać może mieć najwyżej 3 naraz, każde z własnym poziomem i własnym czasem. Razem zadają na koniec
 * tury sumę poziomów, najwyżej 3 obrażenia. Każde kolejne podnosi trudność tamowania o 1, a jeden udany test tamuje
 * wszystkie naraz (odpowiedzi graczy, gracze 7, docs/ODPOWIEDZI-GRACZY.md; przycisk „Zatamuj” na karcie postaci).
 * Wpis: { id, poziom, tury }. Bez globali Foundry (testy w Node).
 */

/** Na ile tur działa Krwawienie, gdy nic nie mówi inaczej (zasady: „każdej z 3 kolejnych tur”). */
export const TURY_KRWAWIENIA = 3;
export const MAX_KRWAWIEN = 3;
export const MAX_POZIOM_KRWAWIENIA = 3;
export const MAX_OBRAZEN_KRWAWIENIA = 3;
/** Trudność testu Medycyny przy jednym Krwawieniu. */
const TRUDNOSC_TAMOWANIA = 2;

const calkowita = (v, domyslna) => Math.floor(Number(v)) || domyslna;

/** Poziom i tury w dozwolonym zakresie; brak wartości: poziom 1, 3 tury. */
export function daneKrwawienia({ poziom, tury } = {}) {
  return {
    poziom: Math.max(1, Math.min(MAX_POZIOM_KRWAWIENIA, calkowita(poziom, 1))),
    tury: Math.max(1, calkowita(tury, TURY_KRWAWIENIA))
  };
}

export const moznaNalozyc = (lista = []) => lista.length < MAX_KRWAWIEN;

/** Obrażenia na koniec tury ze wszystkich Krwawień razem. */
export const obrazeniaKrwawienia = (lista = []) => Math.min(MAX_OBRAZEN_KRWAWIENIA, lista.reduce((s, k) => s + k.poziom, 0));

/** Trudność testu tamowania: 2, +1 za każde kolejne Krwawienie. 0, gdy postać nie krwawi. */
export const trudnoscTamowania = (lista = []) => lista.length ? TRUDNOSC_TAMOWANIA + lista.length - 1 : 0;

/**
 * Krwawienie podnoszone zamiast nowego (Rozszarpanie wilka, pole `podnosi`): to, które potrwa najdłużej spośród tych
 * poniżej poziomu 3, rośnie o `poziom` (do 3). Gdy postać ma już 3 poziomy Krwawienia (suma), nic się nie zmienia
 * (`pelne`); gdy nie krwawi, null: nakłada się nowe Krwawienie.
 * @returns {{id: string, poziom: number}|{pelne: true}|null}
 */
export function podniesienieKrwawienia(lista = [], poziom = 1) {
  if (!lista.length) return null;
  if (lista.reduce((s, k) => s + k.poziom, 0) >= MAX_OBRAZEN_KRWAWIENIA) return { pelne: true };
  const k = lista.filter(x => x.poziom < MAX_POZIOM_KRWAWIENIA).reduce((a, b) => (a && a.tury >= b.tury ? a : b), null);
  if (!k) return { pelne: true };
  return { id: k.id, poziom: Math.min(MAX_POZIOM_KRWAWIENIA, k.poziom + Math.max(1, calkowita(poziom, 1))) };
}

/** Krwawienie, które skończy się najwcześniej, po odjęciu poziomu ({ id, poziom }, 0 = do usunięcia) albo null. */
export function odejmijPoziom(lista = []) {
  if (!lista.length) return null;
  const k = lista.reduce((a, b) => b.tury < a.tury ? b : a);
  return { id: k.id, poziom: k.poziom - 1 };
}

/**
 * Koniec tury krwawiącej postaci. U umierającej czas stoi: krwawi, dopóki ktoś jej nie opatrzy albo nie uleczy.
 * @returns {{obrazenia: number, minely: string[], zmiany: {id: string, tury: number}[]}}
 */
export function krwawieniePoTurze(lista = [], { umiera = false } = {}) {
  const trwa = umiera ? [] : lista;
  return {
    obrazenia: obrazeniaKrwawienia(lista),
    minely: trwa.filter(k => k.tury <= 1).map(k => k.id),
    zmiany: trwa.filter(k => k.tury > 1).map(k => ({ id: k.id, tury: k.tury - 1 }))
  };
}
