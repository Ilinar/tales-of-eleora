/**
 * Zasięg i liczba celów Okrzyku (partia 4.10e): zwykle 3 m i 1 cel (config.OKRZYK), więcej z efektów
 * `statystyka: zasiegOkrzyku` (Doniosły Głos) i `limit: celeOkrzyku` (Dwa Słowa, Trzecia Komenda). Okno Okrzyku tylko
 * ostrzega (walka/testy.mjs → przeprowadzTest); „Nałóż” dalej trafia w zaznaczone żetony (śledzi, nie blokuje).
 */
import { OKRZYK } from "../config.mjs";

const n = v => Number(v) || 0;

/**
 * Zasięg w metrach i najwięcej celów jednego Okrzyku. Celów jest co najmniej 1. Limit celów nie sumuje się: zdolność
 * podaje, ile celów wolno („mogą mieć 2 cele”, „mogą mieć 3 cele”), więc liczy się najwyższa (`wartosc` to cele ponad 1).
 * @param {object[]} efekty  efekty postaci (system.atuty)
 * @returns {{zasieg: number, cele: number}}
 */
export function zasiegICeleOkrzyku(efekty = []) {
  const dziala = e => e.zawsze !== false;
  const zasieg = efekty.filter(e => e.rodzaj === "statystyka" && e.cel === "zasiegOkrzyku" && dziala(e)).reduce((s, e) => s + n(e.wartosc), 0);
  const ponad = efekty.filter(e => e.rodzaj === "limit" && e.cel === "celeOkrzyku" && dziala(e)).reduce((m, e) => Math.max(m, n(e.wartosc)), 0);
  return { zasieg: Math.max(0, OKRZYK.zasieg + zasieg), cele: Math.max(1, OKRZYK.cele + ponad) };
}

/**
 * Ostrzeżenia okna Okrzyku: za dużo wskazanych celów i cele dalej niż zasięg. `daleko`: nazwy celów poza zasięgiem
 * (puste bez mapy). Zwraca listę `{klucz, dane}` do przetłumaczenia (EL.Okrzyk.*).
 * @param {{wskazane: number, daleko?: string[], zasieg: number, cele: number}} o
 * @returns {{klucz: string, dane: object}[]}
 */
export function uwagiOkrzyku({ wskazane = 0, daleko = [], zasieg, cele }) {
  const uwagi = [];
  if (wskazane > cele) uwagi.push({ klucz: "EL.Okrzyk.zaDuzoCelow", dane: { ile: wskazane, limit: cele } });
  if (daleko.length) uwagi.push({ klucz: "EL.Okrzyk.pozaZasiegiem", dane: { cele: daleko.join(", "), zasieg } });
  return uwagi;
}

/* ---------- Okrzyki na postaciach (partia 4.10l) ---------- */

/** Tu cię mam (Prowokator): tyle różnych Okrzyków musi działać na przeciwnika. */
export const TU_CIE_MAM_OKRZYKI = 3;

/** Nazwa Okrzyku do porównań: bez wykrzyknika, małe litery („Do Ataku!” = „do ataku”). */
const nazwaOkrzyku = s => String(s ?? "").replace(/[!?.]/g, "").replace(/\s+/g, " ").trim().toLocaleLowerCase("pl");

/**
 * Okrzyki działające na postać. Wpis efektu: `klucz` (uuid przedmiotu, który go nałożył), `nazwa` (nazwa tego
 * przedmiotu albo efektu) i `okrzyk` (przedmiot to Okrzyk); efekty wyłączone się nie liczą.
 * - `twoje`: twoje Okrzyki (klucz z listy `twojeOkrzyki`: uuid Okrzyków z twojej karty), każdy raz;
 * - `rozne`: Okrzyki o różnych nazwach od dowolnych Heroldów (Tu cię mam, Rozbrojenie).
 * @param {{klucz: string, nazwa: string, okrzyk?: boolean, aktywna?: boolean}[]} efekty
 * @param {string[]} [twojeOkrzyki]
 * @returns {{twoje: number, rozne: number}}
 */
export function okrzykiNaPostaci(efekty = [], twojeOkrzyki = []) {
  const aktywne = efekty.filter(e => e && e.aktywna !== false && e.klucz);
  const twoje = new Set(aktywne.filter(e => twojeOkrzyki.includes(e.klucz)).map(e => e.klucz));
  const rozne = new Set(aktywne.filter(e => e.okrzyk || twojeOkrzyki.includes(e.klucz)).map(e => nazwaOkrzyku(e.nazwa)).filter(Boolean));
  return { twoje: twoje.size, rozne: rozne.size };
}

/**
 * Ile innych postaci ma na sobie twój Okrzyk o tej nazwie (Blask Odbity: Do Ataku, Do Obrony).
 * @param {{efekty: object[]}[]} postacie  inne postacie (bez ciebie), wpisy efektów jak w okrzykiNaPostaci
 * @param {string[]} twojeOkrzyki  uuid Okrzyków z twojej karty
 * @param {string} nazwa
 */
export function sojusznicyZOkrzykiem(postacie = [], twojeOkrzyki = [], nazwa = "") {
  const szukana = nazwaOkrzyku(nazwa);
  return postacie.filter(p => (p.efekty ?? []).some(e => e && e.aktywna !== false && twojeOkrzyki.includes(e.klucz)
    && nazwaOkrzyku(e.nazwa) === szukana)).length;
}
