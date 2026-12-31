/**
 * Rozwój postaci: koszty w PD, umiejętności startowe oraz poziomy typu do pokazania na karcie.
 * Zasady: rozdz. II „Postać”, „Archetyp i Typ” (https://talesofeleora.com/postac/).
 * Bez globali Foundry (używają tego testy w Node).
 */

import { SYSTEM_ID, UMIEJETNOSCI, GRUPY_DARMOWEGO_POZIOMU } from "../config.mjs";
import { maCzasowy } from "./efekty-czasowe.mjs";
import { naliczonyPoczatek } from "./poczatek.mjs";

/** Domyślny mnożnik kosztu poziomu typu: „10 × Nowy Poziom” (ustawienie świata pozwala wybrać 5). */
export const MNOZNIK_TYPU = 10;

/** Drugi archetyp kosztuje 50 PD, każdy następny o 50 PD więcej. */
export const KOSZT_ARCHETYPU = 50;

/** Koszt podniesienia typu na poziom `nowy` (poziom 1 jest darmowy, przychodzi z archetypem). */
export function kosztPoziomuTypu(nowy, mnoznik = MNOZNIK_TYPU) {
  return nowy > 1 ? mnoznik * nowy : 0;
}

/** Łączny koszt typu na danym poziomie: suma kosztów poziomów 2…poziom. */
export function kosztTypu(poziom, mnoznik = MNOZNIK_TYPU) {
  let suma = 0;
  for (let p = 2; p <= poziom; p++) suma += kosztPoziomuTypu(p, mnoznik);
  return suma;
}

/** Koszt archetypu o numerze `indeks` (0 = pierwszy, darmowy; 1 = drugi, 50 PD; 2 = trzeci, 100 PD…). */
export function kosztArchetypu(indeks) {
  return Math.max(0, indeks) * KOSZT_ARCHETYPU;
}

/**
 * Koszt podnoszenia o kolejne poziomy od `od` + 1 do `poziom`: suma (mnożnik × nowy poziom + dodatek), każdy poziom
 * najmniej 0.
 */
function kosztPoziomow(od, poziom, mnoznik, dodatek = 0) {
  let suma = 0;
  for (let p = Math.max(0, od) + 1; p <= poziom; p++) suma += Math.max(0, mnoznik * p + dodatek);
  return suma;
}

/**
 * Zmiany kosztu rozwoju z atutów (efekt `kosztRozwoju`): dla atrybutu `dodatek` (PD więcej za każdy poziom, np.
 * Delikatny +5 za Krzepę) i `mnoznik` (zamiast zwykłego, np. Łabędziej Krwi: Intuicja 5 × nowy poziom; przy kilku
 * liczy się najniższy), a `nowaUmiejetnosc`: PD więcej za pierwszy poziom umiejętności, której postać nie miała.
 * @param {object[]} efekty  efekty atutów (rules/atuty.efektyAtutow)
 * @returns {{atrybuty: Record<string, {dodatek: number, mnoznik: number}>, nowaUmiejetnosc: number}}
 */
export function zmianyKosztu(efekty = []) {
  const wynik = { atrybuty: {}, nowaUmiejetnosc: 0 };
  for (const e of efekty) {
    if (e.rodzaj !== "kosztRozwoju" || e.cel === "darmowyPoziom") continue;
    const ile = Number(e.wartosc) || 0;
    if (e.cel === "nowaUmiejetnosc") { wynik.nowaUmiejetnosc += ile; continue; }
    const a = wynik.atrybuty[e.cel] ??= { dodatek: 0, mnoznik: 0 };
    a.dodatek += ile;
    const m = Number(e.mnoznik) || 0;
    if (m > 0) a.mnoznik = a.mnoznik ? Math.min(a.mnoznik, m) : m;
  }
  return wynik;
}

/**
 * Łączny koszt atrybutu: 10 × każdy nowy poziom, Wola 20 ×. Poziom 1 postać ma za darmo, a z atutu czasem wyższy
 * (`startowy`: Dziecko Ulicy zaczyna ze Zręcznością 2).
 * @param {{dodatek?: number, mnoznik?: number}} [zmiana]  z atutów (zmianyKosztu().atrybuty[klucz])
 */
export function kosztAtrybutu(klucz, poziom, { dodatek = 0, mnoznik = 0, startowy = 1 } = {}) {
  return kosztPoziomow(Math.max(1, startowy), poziom, mnoznik || (klucz === "wola" ? 20 : 10), dodatek);
}

/**
 * Łączny koszt umiejętności: 5 × każdy nowy poziom ponad poziom startowy (z plemienia albo stanu).
 * `nowa`: PD więcej za naukę umiejętności od zera (Stary); nie dotyczy umiejętności z poziomem startowym.
 */
export function kosztUmiejetnosci(poziom, startowy = 0, { nowa = 0 } = {}) {
  return kosztPoziomow(startowy, poziom, 5) + (!(startowy > 0) && poziom >= 1 ? Math.max(0, nowa) : 0);
}

/**
 * Koszt jednego poziomu: ile PD kosztuje podniesienie atrybutu albo umiejętności z `poziom` − 1 na `poziom`, z tymi
 * samymi zmianami kosztu z atutów co kosztAtrybutu i kosztUmiejetnosci. Poziom, który postać ma za darmo (atrybut 1,
 * umiejętność do poziomu startowego), kosztuje 0.
 * @param {"atrybut"|"umiejetnosc"} rodzaj
 * @param {string} klucz
 * @param {number} poziom  poziom po podniesieniu
 * @param {{zmiany?: ReturnType<typeof zmianyKosztu>, startowy?: number}} [o]
 */
export function kosztPoziomu(rodzaj, klucz, poziom, { zmiany = zmianyKosztu(), startowy = 0 } = {}) {
  const p = poziomN(poziom);
  if (p < 1) return 0;
  if (rodzaj === "atrybut") {
    const z = { ...zmiany.atrybuty[klucz], startowy };
    return kosztAtrybutu(klucz, p, z) - kosztAtrybutu(klucz, p - 1, z);
  }
  const nowa = { nowa: zmiany.nowaUmiejetnosc };
  return kosztUmiejetnosci(p, startowy, nowa) - kosztUmiejetnosci(p - 1, startowy, nowa);
}

/** Koszt następnego poziomu (obecny + 1); kosztPoziomu. */
export const kosztNastepnegoPoziomu = (rodzaj, klucz, obecny, o = {}) => kosztPoziomu(rodzaj, klucz, poziomN(obecny) + 1, o);

/*
 * Darmowy poziom umiejętności (Trening Bojowy, Wzrost Mocy): efekt zdolności `kosztRozwoju: darmowyPoziom`, a w polu
 * `umiejetnosc` grupa (config.GRUPY_DARMOWEGO_POZIOMU) albo jedna umiejętność. Każdy taki efekt to jedno podniesienie
 * o 1 poziom. Gracz podnosi umiejętność przyciskiem „Podnieś” przy zdolności, a zdolność zapamiętuje w polu `wybor`
 * (pozycja nr i = i-ty taki efekt) umiejętność i poziom po podniesieniu. Koszt umiejętności maleje o 5 PD razy ten
 * poziom, dopóki umiejętność go ma. Limit z poziomu atrybutu (najwyżej 2 × atrybut) karta sprawdza przy „Podnieś”
 * (limitDarmowego): ostrzega i oznacza przycisk, ale podnosi (system śledzi, nie blokuje).
 */

/** Najwyższy poziom umiejętności przy obecnym atrybucie: 2 × atrybut (rozdz. II „Postać”, koszty PD). */
export const limitZAtrybutu = (umiejetnosc, atrybuty = {}) =>
  2 * poziomN(atrybuty?.[UMIEJETNOSCI[umiejetnosc]?.atrybut]?.wartosc);

/**
 * Limit przy darmowym podniesieniu umiejętności (Trening Bojowy, Wzrost Mocy: „jeśli poziom twoich atrybutów na to
 * pozwala”): poziom po podniesieniu i limit z atrybutu.
 * @param {string} umiejetnosc
 * @param {number} obecny  obecny poziom umiejętności
 * @param {Record<string, {wartosc: number}>} atrybuty
 * @returns {{poziom: number, limit: number, ponad: boolean}}  `ponad`: podniesienie przekroczy limit
 */
export function limitDarmowego(umiejetnosc, obecny, atrybuty = {}) {
  const poziom = poziomN(obecny) + 1;
  const limit = limitZAtrybutu(umiejetnosc, atrybuty);
  return { poziom, limit, ponad: poziom > limit };
}

/** Efekty darmowego poziomu wśród efektów zdolności, w kolejności. */
export const efektyDarmowegoPoziomu = (efekty = []) => (efekty ?? []).filter(e => e.rodzaj === "kosztRozwoju" && e.cel === "darmowyPoziom");

/** Umiejętności do wyboru przy jednym efekcie darmowego poziomu (pole `umiejetnosc`: grupa albo umiejętność). */
export const opcjeDarmowegoPoziomu = umiejetnosc =>
  GRUPY_DARMOWEGO_POZIOMU[umiejetnosc] ? [...GRUPY_DARMOWEGO_POZIOMU[umiejetnosc]] : UMIEJETNOSCI[umiejetnosc] ? [umiejetnosc] : [];

/**
 * Darmowe poziomy jednej zdolności do pokazania na karcie.
 * @param {{efekty?: object[], wybor?: {umiejetnosc: string, poziom: number}[]}} system  dane zdolności
 * @returns {{nr: number, opcje: string[], umiejetnosc: string, poziom: number}[]}  `poziom` > 0: już podniesiona
 *   (`umiejetnosc` to wtedy wybrana); przy jednej opcji `umiejetnosc` jest od razu ustawiona
 */
export function darmowePoziomy(system = {}) {
  return efektyDarmowegoPoziomu(system.efekty).map((e, nr) => {
    const opcje = opcjeDarmowegoPoziomu(e.umiejetnosc);
    const w = system.wybor?.[nr];
    const poziom = poziomN(w?.poziom);
    return { nr, opcje, umiejetnosc: poziom > 0 ? w.umiejetnosc : opcje.length === 1 ? opcje[0] : "", poziom };
  });
}

/** Lista `wybor` bez dziur: pozycje do numeru `nr` włącznie. */
const pelnaLista = (wybor = [], nr = 0) => Array.from({ length: Math.max((wybor ?? []).length, nr + 1) },
  (_, i) => ({ umiejetnosc: wybor?.[i]?.umiejetnosc ?? "", poziom: poziomN(wybor?.[i]?.poziom) }));

/**
 * Podniesienie umiejętności darmowym poziomem nr `nr`.
 * @param {object} system  dane zdolności (efekty, wybor)
 * @param {number} nr
 * @param {string} umiejetnosc  wybrana umiejętność; musi być wśród opcji tego efektu
 * @param {number} obecny  obecny poziom tej umiejętności na karcie
 * @returns {{umiejetnosc: string, poziom: number, wybor: object[]}|null}  nowy poziom umiejętności i nowa lista `wybor`;
 *   null, gdy efektu nie ma, umiejętność nie pasuje albo ten poziom jest już wykorzystany
 */
export function podniesDarmowy(system, nr, umiejetnosc, obecny) {
  const d = darmowePoziomy(system)[nr];
  if (!d || d.poziom > 0 || !d.opcje.includes(umiejetnosc)) return null;
  const poziom = poziomN(obecny) + 1;
  const wybor = pelnaLista(system.wybor, nr);
  wybor[nr] = { umiejetnosc, poziom };
  return { umiejetnosc, poziom, wybor };
}

/**
 * Cofnięcie darmowego poziomu nr `nr`: lista `wybor` bez niego i poziom umiejętności o 1 niższy, jeśli wciąż ma
 * zapamiętany poziom (gdy gracz zmienił ją ręcznie, poziom zostaje).
 * @returns {{umiejetnosc: string, poziom: number|null, wybor: object[]}|null}  `poziom`: null = bez zmiany
 */
export function cofnijDarmowy(system, nr, obecny) {
  const d = darmowePoziomy(system)[nr];
  if (!d || !(d.poziom > 0)) return null;
  const wybor = pelnaLista(system.wybor, nr);
  wybor[nr] = { umiejetnosc: "", poziom: 0 };
  return { umiejetnosc: d.umiejetnosc, poziom: poziomN(obecny) === d.poziom ? d.poziom - 1 : null, wybor };
}

/**
 * Rabat PD z darmowych poziomów: dla każdej umiejętności 5 PD razy każdy zapamiętany poziom, który umiejętność wciąż
 * ma i który jest ponad jej poziomem startowym (ten sam poziom liczy się raz).
 * @param {Iterable<{type: string, system: object}>} przedmioty  przedmioty postaci (liczą się zdolności z `wybor`)
 * @param {Record<string, {poziom: number}>} umiejetnosci
 * @param {Record<string, number>} [startowe]
 * @returns {Record<string, number>}
 */
export function rabatyDarmowychPoziomow(przedmioty = [], umiejetnosci = {}, startowe = {}) {
  return Object.fromEntries(Object.entries(darmoweUmiejetnosci(przedmioty, umiejetnosci, startowe))
    .map(([k, s]) => [k, 5 * [...s].reduce((a, p) => a + p, 0)]));
}

/**
 * Poziomy umiejętności opłacone darmowym poziomem (te same warunki co rabatyDarmowychPoziomow).
 * @returns {Record<string, Set<number>>}
 */
export function darmoweUmiejetnosci(przedmioty = [], umiejetnosci = {}, startowe = {}) {
  const poziomy = {};
  for (const i of przedmioty) {
    if (i.type !== "zdolnosc") continue;
    for (const d of darmowePoziomy(i.system)) {
      if (!(d.poziom > 0) || !d.umiejetnosc) continue;
      if (poziomN(umiejetnosci[d.umiejetnosc]?.poziom) < d.poziom || d.poziom <= poziomN(startowe[d.umiejetnosc])) continue;
      (poziomy[d.umiejetnosc] ??= new Set()).add(d.poziom);
    }
  }
  return poziomy;
}

/*
 * Zniżka z Treningu (zasady, „Czas wolny (Okna)” → „Trening”; okno i przebieg w walka/okno.mjs, liczenie zniżki
 * w rules/trening.mjs). Zebrane zniżki leżą we fladze postaci `treningi`: lista { rodzaj: "atrybut"|"umiejetnosc",
 * klucz, poziom, pd }, jeden wpis na cel i poziom. Zniżka zmniejsza koszt tego poziomu dopiero wtedy, gdy postać go ma
 * (trening przed zdobyciem PD czeka), najwyżej o połowę kosztu poziomu. Poziom opłacony darmowym poziomem (Trening
 * Bojowy, Wzrost Mocy) albo poziom startowy nic nie kosztuje, więc zniżka z Treningu go nie dotyczy i się nie sumuje.
 */

/** Flaga postaci z zebranymi zniżkami z Treningu. */
export const FLAGA_TRENINGI = "treningi";

/** Najwyższa zniżka na poziom: koszt nie spada poniżej połowy (w górę), np. 15 PD → najwyżej 7. */
export const limitZnizki = koszt => Math.floor(Math.max(0, poziomN(koszt)) / 2);

/**
 * Zniżki z Treningu, które naprawdę zmniejszają koszt: dla każdego atrybutu i umiejętności suma po poziomach, które
 * postać ma, które są płatne (ponad startowe, nie z darmowego poziomu) i z limitem połowy kosztu poziomu.
 * @param {{rodzaj: string, klucz: string, poziom: number, pd: number}[]} treningi  flaga `treningi`
 * @param {object} o
 * @param {Record<string, {wartosc: number}>} [o.atrybuty]
 * @param {Record<string, {poziom: number}>} [o.umiejetnosci]
 * @param {Record<string, number>} [o.startowe]
 * @param {Record<string, Set<number>>} [o.darmowe]  darmoweUmiejetnosci
 * @param {ReturnType<typeof zmianyKosztu>} [o.zmiany]
 * @returns {{atrybut: Record<string, number>, umiejetnosc: Record<string, number>}}
 */
export function rabatyTreningu(treningi = [], { atrybuty = {}, umiejetnosci = {}, startowe = {}, darmowe = {}, zmiany = zmianyKosztu() } = {}) {
  const wynik = { atrybut: {}, umiejetnosc: {} };
  for (const t of Array.isArray(treningi) ? treningi : []) {
    const poziom = poziomN(t?.poziom);
    const pd = Math.max(0, poziomN(t?.pd));
    if (!pd || poziom < 1 || !(t.rodzaj in wynik)) continue;
    const obecny = poziomN(t.rodzaj === "atrybut" ? atrybuty[t.klucz]?.wartosc : umiejetnosci[t.klucz]?.poziom);
    if (obecny < poziom || (t.rodzaj === "umiejetnosc" && darmowe[t.klucz]?.has(poziom))) continue;
    const koszt = kosztPoziomu(t.rodzaj, t.klucz, poziom, { zmiany, startowy: startowe[t.klucz] });
    const ile = Math.min(pd, limitZnizki(koszt));
    if (ile > 0) wynik[t.rodzaj][t.klucz] = (wynik[t.rodzaj][t.klucz] ?? 0) + ile;
  }
  return wynik;
}

/** Cechy negatywne dają przy tworzeniu postaci łącznie najwyżej tyle PD (podręcznik); świat i postać mogą to zmienić. */
export const LIMIT_PD_NEGATYWNYCH = 50;

/** Rodzaje cech liczone jako Zdolności; każdy inny (plemienna, pozytywna, nieznany) to Cecha. */
export const RODZAJE_ZDOLNOSCI = ["uzytkowa", "bojowa", "magiczna"];

/** Grupa PD, do której należy cecha: cechy | zdolnosci | negatywne. */
export function grupaCechy(rodzaj) {
  if (rodzaj === "negatywna") return "negatywne";
  return RODZAJE_ZDOLNOSCI.includes(rodzaj) ? "zdolnosci" : "cechy";
}

/**
 * Darmowe poziomy umiejętności z plemienia, stanu i atutów (tych, które są już naliczone na karcie), a z atutów także
 * atrybutów (Dziecko Dziczy: Intuicja 2); klucze atrybutów i umiejętności się nie powtarzają.
 * Gdy kilka źródeł daje tę samą umiejętność, liczy się wyższy poziom. Naliczony atut z `bezUmiejetnosciStanu`
 * (Trening Magiczny) zabiera umiejętności stanu.
 * @param {Iterable<{type: string, system: object, flags?: object}>} przedmioty
 * @returns {Record<string, number>} umiejętność albo atrybut → poziom
 */
export function poziomyStartowe(przedmioty) {
  const wynik = {};
  const lista = [...przedmioty];
  const bezStanu = lista.some(i => i.type === "cecha" && naliczonyPoczatek(i)?.bezUmiejetnosciStanu);
  for (const i of lista) {
    if (bezStanu && i.type === "stan") continue;
    const zrodlo = i.type === "cecha" ? naliczonyPoczatek(i) : ["plemie", "stan"].includes(i.type) ? i.system : null;
    for (const u of zrodlo?.umiejetnosci ?? []) wynik[u.umiejetnosc] = Math.max(wynik[u.umiejetnosc] ?? 0, u.poziom);
    for (const a of zrodlo?.atrybuty ?? []) wynik[a.atrybut] = Math.max(wynik[a.atrybut] ?? 0, a.poziom);
  }
  return wynik;
}

/**
 * Umiejętności startowe do cofnięcia po usunięciu plemienia, stanu albo atutu: tylko te, które nadal są na poziomie
 * startowym. Wracają do poziomu z pozostałych źródeł, a bez nich do 0.
 * @param {Record<string, {poziom: number}>} umiejetnosci  umiejętności postaci
 * @param {{umiejetnosc: string, poziom: number}[]} stare  umiejętności startowe usuniętego przedmiotu
 * @param {Record<string, number>} [inne]                  poziomy startowe z pozostałych przedmiotów
 * @param {Record<string, number>} [kupione]              poziomy kupione za PD, zanim doszły startowe (zna je tylko atut)
 * @returns {Record<string, number>} umiejętność → nowy poziom
 */
export function cofnijStartowe(umiejetnosci, stare, inne = {}, kupione = {}) {
  const wynik = {};
  for (const { umiejetnosc: k, poziom } of stare) {
    const nowy = Math.max(inne[k] ?? 0, kupione[k] ?? 0);
    if (umiejetnosci[k]?.poziom === poziom && nowy < poziom) wynik[k] = nowy;
  }
  return wynik;
}

/** Tak samo dla atrybutów startowych z atutu: bez innego źródła wraca poziom kupiony albo 1. */
export function cofnijAtrybuty(atrybuty, stare, inne = {}, kupione = {}) {
  const wynik = {};
  for (const { atrybut: k, poziom } of stare ?? []) {
    const nowy = Math.max(1, inne[k] ?? 0, kupione[k] ?? 0);
    if (atrybuty[k]?.wartosc === poziom && nowy < poziom) wynik[k] = nowy;
  }
  return wynik;
}

/*
 * Zasada domowa „powtórzona umiejętność startowa” (ustawienie świata `powtorzoneStartowe`, domyślnie wyłączone;
 * odpowiedzi graczy, gracze 13, docs/ODPOWIEDZI-GRACZY.md). Bez niej, gdy plemię i stan dają tę samą umiejętność,
 * postać ma wyższy z dwóch poziomów (poziomyStartowe). Z nią gracz w kreatorze wybiera zamiast tego inną umiejętność
 * tego samego atrybutu na niższym z dwóch poziomów (umiejętność startowa) albo PD równe kosztowi tego poziomu.
 * Wybór zapisuje się w przedmiocie (plemię albo stan), który dawał niższy poziom: jego lista umiejętności startowych
 * dostaje nową umiejętność zamiast powtórzonej (albo ją traci przy PD), a flaga `powtorzone` pamięta zamianę, żeby
 * usunięcie drugiego przedmiotu mogło ją cofnąć. PD z flagi liczy kosztPostaci (pole `powtorzone`).
 */

/** Flaga przedmiotu (plemię, stan) z zamianami powtórzonych umiejętności: [{zamiast, umiejetnosc, poziom, pd}]. */
export const FLAGA_POWTORZONE = "powtorzone";

const poziomN = v => Number(v) || 0;

/**
 * Umiejętności startowe, które dają i plemię, i stan.
 * @param {{umiejetnosc: string, poziom: number}[]} plemie  umiejętności startowe plemienia
 * @param {{umiejetnosc: string, poziom: number}[]} stan    umiejętności startowe stanu
 * @returns {{umiejetnosc: string, poziom: number, wyzszy: number, gdzie: "plemie"|"stan"}[]}  `poziom`: niższy z dwóch;
 *   `gdzie`: przedmiot z niższym poziomem (przy równych stan), w którym zapisze się wybór
 */
export function powtorzoneStartowe(plemie = [], stan = []) {
  const wynik = [];
  for (const s of stan ?? []) {
    const p = (plemie ?? []).find(x => x.umiejetnosc === s.umiejetnosc);
    if (!p || wynik.some(w => w.umiejetnosc === s.umiejetnosc)) continue;
    const [a, b] = [poziomN(p.poziom), poziomN(s.poziom)];
    wynik.push({ umiejetnosc: s.umiejetnosc, poziom: Math.min(a, b), wyzszy: Math.max(a, b), gdzie: a < b ? "plemie" : "stan" });
  }
  return wynik;
}

/**
 * Umiejętności do wyboru zamiast powtórzonej: ten sam atrybut, bez niej samej i bez tych, które postać ma już jako
 * startowe (`zajete`).
 * @returns {string[]}  klucze umiejętności
 */
export function opcjePowtorzonej(umiejetnosc, zajete = [], umiejetnosci = UMIEJETNOSCI) {
  const atrybut = umiejetnosci[umiejetnosc]?.atrybut;
  if (!atrybut) return [];
  return Object.entries(umiejetnosci).filter(([k, u]) => u.atrybut === atrybut && k !== umiejetnosc && !zajete.includes(k)).map(([k]) => k);
}

/** PD zamiast powtórzonej umiejętności: tyle, ile kosztuje jej poziom od zera. */
export const pdZaPowtorzona = poziom => kosztUmiejetnosci(poziomN(poziom));

/**
 * Wybór gracza dla powtórzonej umiejętności, zapisany w przedmiocie z niższym poziomem.
 * @param {{umiejetnosc: string, poziom: number}[]} lista  umiejętności startowe tego przedmiotu
 * @param {{zamiast: string, umiejetnosc?: string, poziom: number}} w  `umiejetnosc`: nowa umiejętność; pusta = PD
 * @returns {{umiejetnosci: object[], zapis: {zamiast: string, umiejetnosc: string, poziom: number, pd: number}}}
 */
export function rozstrzygnijPowtorzona(lista = [], { zamiast, umiejetnosc = "", poziom }) {
  const p = poziomN(poziom);
  const umiejetnosci = [...(lista ?? []).filter(u => u.umiejetnosc !== zamiast), ...(umiejetnosc ? [{ umiejetnosc, poziom: p }] : [])];
  return { umiejetnosci, zapis: { zamiast, umiejetnosc, poziom: p, pd: umiejetnosc ? 0 : pdZaPowtorzona(p) } };
}

/** Lista umiejętności startowych przedmiotu po cofnięciu zamiany (`zapis` z rozstrzygnijPowtorzona). */
export function cofnijPowtorzona(lista = [], zapis) {
  const bez = (lista ?? []).filter(u => !(zapis.umiejetnosc && u.umiejetnosc === zapis.umiejetnosc));
  return [...bez.filter(u => u.umiejetnosc !== zapis.zamiast), { umiejetnosc: zapis.zamiast, poziom: poziomN(zapis.poziom) }];
}

/** Zamiany do cofnięcia, gdy znika drugi przedmiot: te, których powtórzona umiejętność była w usuniętym. */
export const zamianyDoCofniecia = (zapisy = [], usuniete = []) =>
  (Array.isArray(zapisy) ? zapisy : []).filter(z => (usuniete ?? []).some(u => u.umiejetnosc === z.zamiast));

/** PD z zamian powtórzonych umiejętności na PD (flagi plemienia i stanu). */
export function pdZPowtorzonych(przedmioty = []) {
  return [...przedmioty].filter(i => i.type === "plemie" || i.type === "stan")
    .flatMap(i => { const z = i.flags?.[SYSTEM_ID]?.[FLAGA_POWTORZONE]; return Array.isArray(z) ? z : []; })
    .reduce((a, z) => a + Math.max(0, poziomN(z.pd)), 0);
}

/**
 * Wszystko, na co postać wydała PD, policzone z jej karty.
 * Pozycja ma `klucz` (atrybut, umiejętność) albo `nazwa` (przedmiot), czasem `poziom`. Pozycje bez kosztu pomijamy.
 * @param {object} o
 * @param {Record<string, {wartosc: number}>} [o.atrybuty]
 * @param {Record<string, {poziom: number}>} [o.umiejetnosci]
 * @param {Iterable<{type: string, name: string, system: object}>} [o.przedmioty]
 * @param {number} [o.mnoznik]  mnożnik kosztu poziomu typu
 * @param {object[]} [o.efekty]  efekty atutów: zmiany kosztu rozwoju (efekt `kosztRozwoju`)
 * @param {object[]} [o.treningi]  zniżki z Treningu (flaga `treningi`, rabatyTreningu); pozycja dostaje `trening`
 * @param {number} [o.limitNegatywnych]  limit cech negatywnych: PD albo sztuki, zależnie od `trybNegatywnych`
 * @param {"pd"|"sztuki"|"brak"} [o.trybNegatywnych]  tylko „pd” obcina PD; ponad liczbę sztuk kreator ostrzega
 * @returns {{grupy: {klucz: string, razem: number, pozycje: object[]}[], razem: number, negatywne: number,
 *   negatywneRazem: number, negatywneSztuk: number, przepada: number, powtorzone: number}}
 *   `negatywne`: PD, które dodają cechy negatywne (z limitem); `negatywneRazem`: ich suma bez limitu; `negatywneSztuk`:
 *   ile cech daje PD; `przepada`: PD ponad limit; `powtorzone`: PD z zasady domowej o powtórzonej
 *   umiejętności startowej (pdZPowtorzonych)
 */
export function kosztPostaci({ atrybuty = {}, umiejetnosci = {}, przedmioty = [], mnoznik = MNOZNIK_TYPU, efekty = [], treningi = [],
  limitNegatywnych = LIMIT_PD_NEGATYWNYCH, trybNegatywnych = "pd" } = {}) {
  const lista = [...przedmioty];
  const zmiany = zmianyKosztu(efekty);
  const startowe = poziomyStartowe(lista);
  const darmowe = darmoweUmiejetnosci(lista, umiejetnosci, startowe);
  const rabaty = rabatyDarmowychPoziomow(lista, umiejetnosci, startowe);
  const trening = rabatyTreningu(treningi, { atrybuty, umiejetnosci, startowe, darmowe, zmiany });
  const zTreningiem = (p, ile) => ile ? { ...p, koszt: Math.max(0, p.koszt - ile), trening: ile } : p;
  const typy = lista.filter(i => i.type === "typ");
  // Jeden typ = jeden archetyp; archetyp, który nie ma jeszcze typu, też jest kolejnym archetypem.
  const archetypy = [...typy.map(t => t.system.archetyp || t.name),
    ...lista.filter(i => i.type === "archetyp" && !typy.some(t => t.system.archetyp === i.name)).map(a => a.name)];
  const cechy = lista.filter(i => i.type === "cecha" && i.system.rodzaj !== "akcja");
  const atuty = grupa => cechy.filter(i => grupaCechy(i.system.rodzaj) === grupa).map(i => ({ nazwa: i.name, koszt: i.system.koszt }));
  const pozycje = {
    atrybuty: Object.entries(atrybuty).map(([klucz, a]) => zTreningiem({ klucz, poziom: a.wartosc,
      koszt: kosztAtrybutu(klucz, a.wartosc, { ...zmiany.atrybuty[klucz], startowy: startowe[klucz] }) }, trening.atrybut[klucz])),
    // Darmowe poziomy (Trening Bojowy, Wzrost Mocy) zmniejszają koszt umiejętności (rabatyDarmowychPoziomow),
    // a zniżki z Treningu koszt atrybutów i umiejętności (rabatyTreningu).
    umiejetnosci: Object.entries(umiejetnosci).map(([klucz, u]) => zTreningiem({ klucz, poziom: u.poziom,
      koszt: Math.max(0, kosztUmiejetnosci(u.poziom, startowe[klucz], { nowa: zmiany.nowaUmiejetnosc }) - (rabaty[klucz] ?? 0)) }, trening.umiejetnosc[klucz])),
    cechy: atuty("cechy"),
    zdolnosci: atuty("zdolnosci"),
    archetypy: archetypy.map((nazwa, i) => ({ nazwa, koszt: kosztArchetypu(i) })),
    typy: typy.map(t => ({ nazwa: t.name, poziom: t.system.poziom, koszt: kosztTypu(t.system.poziom, mnoznik) })),
    stan: lista.filter(i => i.type === "stan").map(i => ({ nazwa: i.name, koszt: i.system.koszt }))
  };
  const grupy = Object.entries(pozycje).map(([klucz, p]) => ({
    klucz, razem: p.reduce((s, x) => s + x.koszt, 0), pozycje: p.filter(x => x.koszt)
  }));
  const zNegatywnych = cechy.filter(i => i.system.rodzaj === "negatywna").map(i => Math.abs(i.system.koszt)).filter(Boolean);
  const negatywneRazem = zNegatywnych.reduce((s, koszt) => s + koszt, 0);
  const negatywne = trybNegatywnych === "pd" ? Math.min(limitNegatywnych, negatywneRazem) : negatywneRazem;
  return { grupy, razem: grupy.reduce((s, g) => s + g.razem, 0), negatywne, negatywneRazem, negatywneSztuk: zNegatywnych.length,
    przepada: negatywneRazem - negatywne, powtorzone: pdZPowtorzonych(lista) };
}

/** Stan poziomu na karcie: osiągnięty, następny (do kupienia) albo dalszy. */
export function stanPoziomu(numer, poziom) {
  if (numer <= poziom) return "osiagniety";
  return numer === poziom + 1 ? "nastepny" : "dalszy";
}

/** Położenie poziomu wybranej drogi, który zastępuje poziom typu o nazwie „Droga …” (Mazari); null, gdy nie zastępuje. */
function poziomDrogi(typ, numer, nazwaDrogi = typ.droga) {
  if (!/^Droga\b/i.test(typ.poziomy?.[numer - 1]?.nazwa ?? "")) return null;
  const d = (typ.drogi ?? []).findIndex(x => x.nazwa === nazwaDrogi);
  const p = d < 0 ? -1 : typ.drogi[d].poziomy.findIndex(x => x.poziom === numer);
  return p < 0 ? null : { d, p };
}

/**
 * Poziomy archetypu albo typu do pokazania: poziomy o nazwie „Droga …” (Mazari) zastępuje poziom wybranej drogi
 * o tym samym numerze. Zwraca [{ numer, nazwa, opis, efekty, czasowy, skrypt, warunek, droga }].
 */
export function poziomyTypu(typ, nazwaDrogi = typ.droga) {
  return (typ.poziomy ?? []).map((p, i) => {
    const numer = i + 1;
    const gdzie = poziomDrogi(typ, numer, nazwaDrogi);
    if (!gdzie) return { numer, nazwa: p.nazwa, opis: p.opis, efekty: p.efekty ?? [], czasowy: p.czasowy, skrypt: p.skrypt ?? "", warunek: p.warunek ?? "", przedmioty: p.przedmioty ?? [], droga: false };
    const droga = typ.drogi[gdzie.d], z = droga.poziomy[gdzie.p];
    return { numer, nazwa: `${z.nazwa} (${droga.nazwa})`, opis: z.opis, efekty: z.efekty ?? [], czasowy: z.czasowy, skrypt: z.skrypt ?? "", warunek: z.warunek ?? "", przedmioty: z.przedmioty ?? [], droga: true };
  });
}

/** Czy poziom zawiera zdolność (ma nazwę, opis, efekty, efekt nakładany na cel albo skrypt). */
export const maZdolnosc = p => !!(p.nazwa || p.opis || p.efekty?.length || maCzasowy(p.czasowy) || p.skrypt);

/**
 * Zdolności, które postać powinna mieć jako osobne przedmioty: po jednej z każdego osiągniętego poziomu.
 * @param {{archetyp: object|null, typ: object|null, poziom: number}[]} archetypy  z `archetypyPostaci`
 * @param {(numer: number) => string} [bezNazwy]  nazwa zdolności z poziomu, który nazwy nie ma
 * @returns {{zrodlo: string, poziom: number, nazwa: string, opis: string, efekty: object[], czasowy: object, skrypt: string, warunek: string}[]}
 */
export function oczekiwaneZdolnosci(archetypy, bezNazwy = numer => `Poziom ${numer}`) {
  const wynik = new Map();
  for (const { archetyp, typ, poziom } of archetypy) {
    for (const item of [archetyp, typ]) {
      if (!item) continue;
      for (const p of poziomyTypu(item.system)) {
        if (p.numer > poziom || !maZdolnosc(p)) continue;
        const zrodlo = item.id;
        wynik.set(`${zrodlo}:${p.numer}`, { zrodlo, poziom: p.numer, nazwa: p.nazwa || bezNazwy(p.numer), opis: p.opis ?? "", efekty: p.efekty, czasowy: p.czasowy, skrypt: p.skrypt, warunek: p.warunek });
      }
    }
  }
  return [...wynik.values()];
}

/**
 * Przedmioty z osiągniętych poziomów archetypów i typów (pole poziomu `przedmioty`: Podstawowa Formuła Maga,
 * Podstawowa Inwokacja Kapłana), których postać jeszcze nie dostała. Każdy przedmiot postać dostaje raz: klucz
 * „archetyp:poziom:nazwa” trafia do `dane` także wtedy, gdy postać już ma przedmiot o tej nazwie, więc usunięty
 * ręcznie nie wraca.
 * @param {{archetyp: object|null, typ: object|null, poziom: number}[]} archetypy  z `archetypyPostaci`
 * @param {{dane?: string[], posiadane?: string[]}} [o]  `dane`: klucze już danych przedmiotów (flaga postaci);
 *   `posiadane`: nazwy przedmiotów postaci bez zdolności (zdolność poziomu bywa nazwana jak przyznawany przedmiot)
 * @returns {{klucz: string, nazwa: string, posiada: boolean}[]}  `posiada`: postać już ma przedmiot o tej nazwie
 */
export function przedmiotyPoziomow(archetypy, { dane = [], posiadane = [] } = {}) {
  const juz = new Set(dane);
  const ma = new Set(posiadane.map(x => String(x).trim().toLocaleLowerCase("pl")));
  const wynik = new Map();
  for (const { archetyp, typ, poziom } of archetypy) {
    for (const item of [archetyp, typ]) {
      if (!item) continue;
      for (const p of poziomyTypu(item.system)) {
        if (p.numer > poziom) continue;
        for (const nazwa of p.przedmioty ?? []) {
          const klucz = `${item.name}:${p.numer}:${nazwa}`;
          if (!nazwa?.trim() || juz.has(klucz) || wynik.has(klucz)) continue;
          wynik.set(klucz, { klucz, nazwa: nazwa.trim(), posiada: ma.has(nazwa.trim().toLocaleLowerCase("pl")) });
        }
      }
    }
  }
  return [...wynik.values()];
}

/** Typy przedmiotów z poziomu, które znikają z karty, gdy postać traci ten poziom (Okrzyki Herolda). */
export const ZNIKAJA_Z_POZIOMEM = ["okrzyk"];

/**
 * Przedmioty z poziomu, które trzeba zdjąć, bo postać nie ma już tego poziomu (cofnięty poziom, usunięty typ). Liczą się
 * tylko przedmioty dodane z poziomu (`klucz`: klucz „archetyp:poziom:nazwa” z flagi przedmiotu) o typie z
 * ZNIKAJA_Z_POZIOMEM; ich klucz wypada z flagi postaci, więc po ponownym osiągnięciu poziomu przedmiot wraca.
 * @param {{archetyp: object|null, typ: object|null, poziom: number}[]} archetypy  z `archetypyPostaci`
 * @param {{id: string, type: string, klucz?: string}[]} przedmioty  przedmioty postaci z kluczem poziomu
 * @returns {{usun: string[], klucze: string[]}}  id przedmiotów i klucze do zdjęcia z flagi
 */
export function przedmiotyPonadPoziom(archetypy, przedmioty = []) {
  const osiagniete = new Set(przedmiotyPoziomow(archetypy).map(p => p.klucz));
  const zbedne = przedmioty.filter(i => i.klucz && ZNIKAJA_Z_POZIOMEM.includes(i.type) && !osiagniete.has(i.klucz));
  return { usun: zbedne.map(i => i.id), klucze: [...new Set(zbedne.map(i => i.klucz))] };
}

/**
 * Klucze z flagi przedmiotów poziomów, które trzeba zdjąć, bo przedmiot nigdy nie powstał: zdolność poziomu o tej samej
 * nazwie (np. „Formuła Bryzara”) liczyła się kiedyś jako posiadany przedmiot. Klucz znika, gdy postać ma zdolność
 * o tej nazwie, a nie ma przedmiotu innego typu o tej nazwie.
 * @param {string[]} dane  klucze „archetyp:poziom:nazwa” z flagi
 * @param {{type: string, name: string}[]} przedmioty  przedmioty postaci
 * @returns {string[]}  klucze, które zostają
 */
export function naprawDanePrzedmiotow(dane, przedmioty) {
  const nazwa = x => String(x).trim().toLocaleLowerCase("pl");
  const zdolnosci = new Set(przedmioty.filter(i => i.type === "zdolnosc").map(i => nazwa(i.name)));
  const inne = new Set(przedmioty.filter(i => i.type !== "zdolnosc").map(i => nazwa(i.name)));
  return dane.filter(k => {
    const n = nazwa(String(k).split(":").slice(2).join(":"));
    return !(zdolnosci.has(n) && !inne.has(n));
  });
}

/** Równość danych bez względu na kolejność pól w obiektach. */
function rowne(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object" || Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a);
  return ka.length === Object.keys(b).length && ka.every(k => k in b && rowne(a[k], b[k]));
}

/**
 * Co zmienić na karcie, żeby zdolności zgadzały się z archetypami i typami.
 * @param {object[]} oczekiwane  z `oczekiwaneZdolnosci`
 * @param {{id: string, name: string, system: object}[]} obecne  przedmioty „zdolnosc” postaci. Zdolność bez `zrodlo`
 *   (dodana osobno) zostaje nietknięta.
 * @returns {{dodaj: object[], zmien: {id: string, zdolnosc: object}[], usun: string[]}}
 */
export function roznicaZdolnosci(oczekiwane, obecne) {
  const brakuje = new Map(oczekiwane.map(o => [`${o.zrodlo}:${o.poziom}`, o]));
  const zmien = [], usun = [];
  for (const i of obecne) {
    if (!i.system.zrodlo) continue;
    const klucz = `${i.system.zrodlo}:${i.system.poziom}`;
    const o = brakuje.get(klucz);
    if (!o) { usun.push(i.id); continue; }
    brakuje.delete(klucz);
    // Inna zdolność albo inny warunek (np. zmiana Drogi Mazari): przełącznik sytuacji gracza wraca na „nie”.
    const inna = i.name !== o.nazwa || !rowne(i.system.efekty, o.efekty) || (i.system.warunek ?? "") !== (o.warunek ?? "");
    if (inna || i.system.opis !== o.opis || !rowne(i.system.czasowy, o.czasowy)
      || (i.system.skrypt ?? "") !== (o.skrypt ?? "")) zmien.push({ id: i.id, zdolnosc: o, ...(inna && i.system.sytuacja ? { wylaczSytuacje: true } : {}) });
  }
  return { dodaj: [...brakuje.values()], zmien, usun };
}

/**
 * Co zmienić na karcie, żeby okrzyki z atutów (pole atutu `okrzyk`, np. Pomoc) zgadzały się z atutami postaci.
 * Okrzyk z `zrodlo` należy do atutu o tym id; znika, gdy atutu nie ma albo atut nie daje już żadnego okrzyku.
 * Okrzyk przemianowany przez gracza zostaje; zastępuje go tylko zmiana pola „okrzyk” w atucie `zmieniony`.
 * Brakującego nie dodaje, gdy postać ma już okrzyk o tej nazwie (np. przeciągnięty ręcznie).
 * @param {{id: string, name: string, type: string, system: object}[]} items  przedmioty postaci
 * @param {{zmieniony?: string|null}} [o]  id atutu, w którym właśnie zmieniło się pole „okrzyk”
 * @returns {{dodaj: {atut: string, nazwa: string}[], usun: string[]}}  `atut`: id atutu, `usun`: id okrzyków
 */
export function okrzykiZAtutow(items, { zmieniony = null } = {}) {
  const nazwa = s => String(s ?? "").trim();
  const ta = (a, b) => nazwa(a).localeCompare(nazwa(b), "pl", { sensitivity: "base" }) === 0;
  const atuty = new Map(items.filter(i => i.type === "cecha" && nazwa(i.system?.okrzyk)).map(i => [i.id, nazwa(i.system.okrzyk)]));
  const okrzyki = items.filter(i => i.type === "okrzyk");
  const zbedny = o => !atuty.has(o.system.zrodlo) || (o.system.zrodlo === zmieniony && !ta(o.name, atuty.get(o.system.zrodlo)));
  const usun = okrzyki.filter(o => o.system?.zrodlo && zbedny(o)).map(o => o.id);
  const zostaja = okrzyki.filter(o => !usun.includes(o.id));
  const dodaj = [];
  for (const [atut, n] of atuty) {
    if (zostaja.some(o => o.system?.zrodlo === atut || ta(o.name, n)) || dodaj.some(d => ta(d.nazwa, n))) continue;
    dodaj.push({ atut, nazwa: n });
  }
  return { dodaj, usun };
}

/**
 * Zdolność zmieniona na karcie → ten sam zapis w jej archetypie albo typie (w poziomie albo w wybranej drodze).
 * Dzięki temu poprawki nie giną, gdy poziom spadnie i znowu wzrośnie.
 * @param {object} system  dane archetypu albo typu
 * @param {number} numer   poziom zdolności
 * @param {{nazwa?: string, opis?: string, efekty?: object[], czasowy?: object, skrypt?: string, warunek?: string}} zmiany
 * @returns {object|null} `{ poziomy }` albo `{ drogi }`
 */
export function zapiszWPoziomie(system, numer, zmiany) {
  if (!system.poziomy?.[numer - 1]) return null;
  const gdzie = poziomDrogi(system, numer);
  if (!gdzie) return { poziomy: system.poziomy.map((p, i) => i === numer - 1 ? { ...p, ...zmiany } : p) };
  const z = { ...zmiany };
  const dopisek = ` (${system.drogi[gdzie.d].nazwa})`;
  if (z.nazwa?.endsWith(dopisek)) z.nazwa = z.nazwa.slice(0, -dopisek.length);
  return { drogi: system.drogi.map((d, i) => i !== gdzie.d ? d
    : { ...d, poziomy: d.poziomy.map((p, j) => j === gdzie.p ? { ...p, ...z } : p) }) };
}
