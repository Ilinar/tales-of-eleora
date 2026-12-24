import { wrogowie } from "./polozenie.mjs";

/**
 * Celowanie na wszystkich przeciwnikach i działania po nokaucie (czysta logika, bez Foundry).
 *
 * Mistrzowska Szermierka (Fechmistrz): na starcie walki 1 znacznik Celowania na każdym wrogim uczestniku
 * (walka/walka.mjs → startCombat).
 *
 * Działania po nokaucie: przeciwnik stracił przytomność od obrażeń z karty ataku
 * (walka/pamiec.mjs → poTrafieniu), a skrypty postaci dają jej coś od razu. Wiadomość w czacie z przyciskami pisze
 * walka/nokaut.mjs.
 * - `postrachBitwy` (Berserker): system oddaje 1 Reakcję, wiadomość ma przycisk Ataku Okazyjnego;
 * - `zmyslZabojcy` (Zabójca): przycisk „Celowanie na wszystkich” (1 znacznik na każdym wrogim żetonie sceny);
 * - `znikajace` (Pan Kotów): przypomnienie o Skoku, także gdy przytomność odebrał Zwierzęcy Towarzysz postaci.
 */

/**
 * Wrodzy uczestnicy walki według nastawienia żetonów (rules/polozenie.mjs → wrogowie), bez ukrytych przez MG,
 * pokonanych i nieprzytomnych, każdy żeton raz (druga tura bestii to ten sam żeton). Zasięgu wzroku system nie sprawdza.
 * @param {number} nastawienie  nastawienie żetonu postaci
 * @param {{token: string, aktor: string, nazwa: string, img?: string, nastawienie: number, ukryty?: boolean,
 *   pokonany?: boolean, nieprzytomny?: boolean}[]} uczestnicy
 * @returns {{token: string, aktor: string, nazwa: string, img: string}[]}  wpisy celów Celowania
 */
export function wrodzyUczestnicy(nastawienie, uczestnicy = []) {
  const wynik = [];
  for (const u of wrogowie(nastawienie, uczestnicy.filter(u => !u.ukryty && !u.pokonany && !u.nieprzytomny), u => u.nastawienie)) {
    if (wynik.some(w => (w.token && w.token === u.token) || (!w.token && !u.token && w.aktor === u.aktor))) continue;
    wynik.push({ token: u.token ?? "", aktor: u.aktor ?? "", nazwa: u.nazwa ?? "", img: u.img ?? "" });
  }
  return wynik;
}

/** Skrypty działające po nokaucie, w kolejności wiadomości; `towarzysz`: działa też po nokaucie od towarzysza. */
export const SKRYPTY_NOKAUTU = [
  { skrypt: "postrachBitwy", reakcja: 1, przycisk: "okazyjny" },
  { skrypt: "zmyslZabojcy", przycisk: "celowanie" },
  { skrypt: "znikajace", towarzysz: true }
];

/**
 * Działania postaci po nokaucie.
 * @param {{skrypt: string, zrodlo: string}[]} skrypty  skrypty postaci
 * @param {{towarzysz?: boolean}} [o]  `towarzysz`: przytomność odebrał Zwierzęcy Towarzysz postaci, nie ona sama
 * @returns {{skrypt: string, zrodlo: string, reakcja: number, przycisk: string}[]}
 */
export function dzialaniaPoNokaucie(skrypty = [], { towarzysz = false } = {}) {
  const wynik = [];
  for (const d of SKRYPTY_NOKAUTU) {
    if (towarzysz && !d.towarzysz) continue;
    const s = (skrypty ?? []).find(x => x?.skrypt === d.skrypt);
    if (s) wynik.push({ skrypt: d.skrypt, zrodlo: s.zrodlo ?? "", reakcja: d.reakcja ?? 0, przycisk: d.przycisk ?? "" });
  }
  return wynik;
}

/** Ile Reakcji oddają działania po nokaucie (Postrach Bitwy: 1). */
export const reakcjePoNokaucie = (dzialania = []) => dzialania.reduce((s, d) => s + (d.reakcja ?? 0), 0);

/**
 * Czy przycisk „Celowanie na wszystkich” z wiadomości po nokaucie może jeszcze zadziałać: wiadomość ma ten przycisk,
 * a znacznik „zrobione” go nie ma. Liczy MG w kolejce zastosowań tuż przed zapisem znacznika (walka/nokaut.mjs),
 * więc drugie kliknięcie nie położy Celowania drugi raz.
 * @param {{przyciski?: {przycisk: string, zrodlo?: string}[]}|null} dane  flaga `poNokaucie` wiadomości
 * @param {string[]} [zrobione]  flaga `nokautZrobione`
 * @returns {{zrodlo: string}|null}  źródło do wpisu w czacie albo null
 */
export function celowanieDoZrobienia(dane, zrobione = []) {
  const p = (dane?.przyciski ?? []).find(x => x?.przycisk === "celowanie");
  if (!p || (zrobione ?? []).includes("celowanie")) return null;
  return { zrodlo: p.zrodlo ?? "" };
}
