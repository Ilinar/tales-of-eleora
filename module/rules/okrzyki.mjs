/**
 * Zasięg i liczba celów Okrzyku: zwykle 3 m i 1 cel (config.OKRZYK), więcej z efektów
 * `statystyka: zasiegOkrzyku` (Doniosły Głos) i `limit: celeOkrzyku` (Dwa Słowa, Trzecia Komenda). Okno Okrzyku tylko
 * ostrzega (walka/testy.mjs → przeprowadzTest); „Nałóż” dalej trafia w zaznaczone żetony (śledzi, nie blokuje).
 */
import { OKRZYK, ATRYBUTY } from "../config.mjs";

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

/* ---------- Okrzyki bestii ---------- */

/**
 * Kości Okrzyku bestii: tyle, ile ma Ataku (docs/DECYZJE.md, „Bestie”), czyli Siła, Zręczność i poprawka MG do Ataku.
 * Suma wierszy równa się `system.bestia.atak` (rules/pochodne.mjs → policzPochodneBestii).
 * @param {object} system  dane bestii po wyliczeniach
 * @returns {{etykieta: string, wartosc: number}[]}
 */
export function wierszeOkrzykuBestii(system) {
  const wiersze = ["sila", "zrecznosc"].map(k => ({ etykieta: ATRYBUTY[k].etykieta, wartosc: n(system?.atrybuty?.[k]?.pula) }));
  const poprawka = n(system?.bestia?.modAtaku);
  if (poprawka) wiersze.push({ etykieta: "EL.Bestia.modAtaku", wartosc: poprawka });
  return wiersze;
}

/**
 * Pola Okrzyku dla Akcji Dodatkowej bestii ze skryptem `okrzykBestii` (Rozpraszający Krzyk Gryfa): test sporny przeciw
 * Hartowi, Zaliczenie za każde 3 sukcesy (o tyle metrów rośnie zasięg) i dowolnie wiele celów (`wszyscy`).
 */
export const OKRZYK_BESTII = { przeciw: "hart", wymagane: 3, auto: 0, wszyscy: true };

/* ---------- Okrzyki na postaciach ---------- */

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

/* ---------- Skutki Okrzyków po nałożeniu i po trafieniu ---------- */

/** Zagubienie (Wichrzyciel): najwyżej tyle poziomów Osłabienia (limit stanu). */
export const ZAGUBIENIE_MAX = 3;
/** Rozbrojenie (Wichrzyciel): tyle Okrzyków o różnych nazwach daje Oszołomienie. */
export const ROZBROJENIE_OKRZYKI = 4;
/** Dorżnięcie (Oprawca): tyle twoich Okrzyków o różnych nazwach w jednej turze na tym samym przeciwniku. */
export const DORZNIECIE_OKRZYKI = 2;

/** Zdarzenie pamięci krzyczącego: jego Okrzyk o tej nazwie dotknął postaci `klucz` (Dorżnięcie). */
export const zdarzenieOkrzykuNa = (klucz, nazwa) => `okrzyk@${klucz}:${nazwaOkrzyku(nazwa)}`;

/**
 * Ile twoich Okrzyków o różnych nazwach dotknęło postaci `klucz` w tej turze.
 * @param {string[]} nazwy  nazwy Okrzyków z twojej karty
 * @param {(zdarzenie: string, okres: string) => number} licznik  licznik zdarzeń krzyczącego (actor.licznikZdarzen)
 * @param {string} klucz  uuid dotkniętej postaci
 */
export const okrzykiNaCeluWTurze = (nazwy = [], licznik, klucz) =>
  new Set(nazwy.map(nazwaOkrzyku).filter(x => x && licznik(zdarzenieOkrzykuNa(klucz, x), "tura") > 0)).size;

/**
 * Skutki skryptów krzyczącego po nałożeniu jego Okrzyku na inną postać. Sojusznik (żeton po tej samej stronie, rules/polozenie.mjs
 * → stronaNastawienia) nie dostaje żadnego z nich:
 * - `zagubienie`: Osłabienie równe liczbie twoich Okrzyków na tej postaci (najwyżej ZAGUBIENIE_MAX); stan tylko rośnie
 *   (`oslabienie`: ile poziomów dołożyć);
 * - `rozbrojenie`: Oszołomienie, gdy działa na nią co najmniej ROZBROJENIE_OKRZYKI Okrzyków o różnych nazwach i jeszcze go nie ma;
 * - `dorzniecie`: wiadomość z darmowym atakiem, gdy w tej turze dotknąłeś jej DORZNIECIE_OKRZYKI różnymi Okrzykami,
 *   raz na turę (`bylo`: Dorżnięcie zaproponowane już w tej turze).
 * @param {object[]} skrypty  skrypty krzyczącego
 * @param {{twoje: number, rozne: number, oslabienie?: number, oszolomiony?: boolean, wTurze?: number, bylo?: boolean, sojusznik?: boolean}} cel
 * @returns {{oslabienie: {zrodlo: string, ile: number, poziom: number}|null, oszolomienie: {zrodlo: string}|null, dorzniecie: {zrodlo: string}|null}}
 */
export function skutkiOkrzyku(skrypty = [], { twoje = 0, rozne = 0, oslabienie = 0, oszolomiony = false, wTurze = 0, bylo = false, sojusznik = false } = {}) {
  const s = nazwa => (skrypty ?? []).find(x => x?.skrypt === nazwa) ?? null;
  const w = { oslabienie: null, oszolomienie: null, dorzniecie: null };
  if (sojusznik) return w;
  const zag = s("zagubienie");
  const poziom = Math.min(ZAGUBIENIE_MAX, n(twoje));
  if (zag && poziom > n(oslabienie)) w.oslabienie = { zrodlo: zag.zrodlo, ile: poziom - n(oslabienie), poziom };
  const roz = s("rozbrojenie");
  if (roz && !oszolomiony && n(rozne) >= ROZBROJENIE_OKRZYKI) w.oszolomienie = { zrodlo: roz.zrodlo };
  const dor = s("dorzniecie");
  if (dor && !bylo && n(wTurze) >= DORZNIECIE_OKRZYKI) w.dorzniecie = { zrodlo: dor.zrodlo };
  return w;
}

/**
 * Podtrzymanie (Wichrzyciel): po trafieniu efekty twoich Okrzyków trwają o turę dłużej. Efekty bez liczby tur (do
 * końca sceny, zdjęcie ręczne) i wyłączone się nie zmieniają.
 * @param {{id: string, klucz: string, tury: number, aktywna?: boolean}[]} efekty  efekty czasowe jednej postaci
 * @param {string[]} twojeOkrzyki  uuid Okrzyków z twojej karty
 * @returns {{_id: string, "system.tury": number}[]}  zmiany do updateEmbeddedDocuments
 */
export const podtrzymaneEfekty = (efekty = [], twojeOkrzyki = []) => efekty
  .filter(e => e && e.aktywna !== false && twojeOkrzyki.includes(e.klucz) && n(e.tury) > 0)
  .map(e => ({ _id: e.id, "system.tury": n(e.tury) + 1 }));

/**
 * Okrzyk Obronny (Herold 4, skrypt `okrzykObronny`): „Ile razy” efektu na karcie Okrzyku to Okrzyki postaci w tej turze
 * razem z tym (nowy efekt zastępuje poprzedni). Poza walką (bez pamięci) 1.
 * @param {number} wczesniej  Okrzyki zapisane w tej turze przed tym
 */
export const razyOkrzykuObronnego = (wczesniej = 0) => Math.max(0, Math.floor(Number(wczesniej) || 0)) + 1;
