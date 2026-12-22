/**
 * Co plemię daje postaci poza umiejętnościami: cechy, przedmioty i rzeczy do wyboru.
 * Rzecz od plemienia albo stanu ma na postaci znacznik `flags.tales-of-eleora.odPoczatku` = { zrodlo, wybor, opcja }:
 * id plemienia albo stanu, nazwa wyboru i wybrana opcja. Bez globali Foundry (używają tego testy w Node).
 */
import { SYSTEM_ID } from "../config.mjs";

/** Znacznik rzeczy od plemienia albo stanu; null, gdy postać ma ją skądinąd. */
export const znacznikPoczatku = item => item.flags?.[SYSTEM_ID]?.odPoczatku ?? null;

/** Dane flagi dla rzeczy od plemienia albo stanu. */
export const flagaPoczatku = (zrodlo, wybor = "", opcja = "") => ({ [SYSTEM_ID]: { odPoczatku: { zrodlo, wybor, opcja } } });

/**
 * Wybory, których gracz jeszcze nie zrobił, w kolejności pytania: najpierw cechy, potem przedmioty.
 * Wybór przedmiotu z polem `gdy` czeka dopiero po wybraniu tej cechy. Wybór atutu nie czeka, gdy postać ma już
 * któryś z jego atutów (np. Brawurowy Popis kupiony wcześniej za PD: darmowy jest tylko pierwszy).
 * @param {{id: string, system: object}} plemie       plemię na postaci
 * @param {Iterable<{type?: string, name?: string, flags?: object}>} przedmioty  przedmioty postaci
 * @returns {{rodzaj: "cecha"|"przedmiot", nazwa: string, opis: string, opcje: {nazwa: string, opis: string}[]}[]}
 */
export function czekajaceWybory(plemie, przedmioty) {
  const lista = [...przedmioty];
  const zrobione = lista.map(znacznikPoczatku).filter(z => z && z.zrodlo === plemie.id && z.wybor);
  const cechy = new Set(lista.filter(i => i.type === "cecha").map(i => i.name));
  const { wybory = [], wyborEkwipunku = [] } = plemie.system;
  return [
    ...wybory.map(w => ({ rodzaj: "cecha", nazwa: w.nazwa, opis: w.opis ?? "", opcje: w.opcje })),
    ...wyborEkwipunku.filter(w => (!w.gdy || zrobione.some(z => z.opcja === w.gdy)) && !w.opcje.some(nazwa => cechy.has(nazwa)))
      .map(w => ({ rodzaj: "przedmiot", nazwa: w.nazwa, opis: "", opcje: w.opcje.map(nazwa => ({ nazwa, opis: "" })) }))
  ].filter(w => w.opcje.length && !zrobione.some(z => z.wybor === kluczWyboru(w)));
}

/** Nazwa wyboru w znaczniku: cecha i przedmiot mogą się nazywać tak samo („Trofeum Przewodnika”). */
export const kluczWyboru = w => `${w.rodzaj}:${w.nazwa}`;
