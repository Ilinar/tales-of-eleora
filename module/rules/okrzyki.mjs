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
