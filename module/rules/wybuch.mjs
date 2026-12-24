/**
 * Wybuch Petardy albo Miny w strefach (obszar `petarda` i `mina`, config.OBSZARY): co dostaje każdy żeton w strefie 1, 2
 * i 3. Liczby stref bierze z pola receptury `wybuch` (obrażenia, Przebicie Pancerza, ile razy rośnie efekt, czas efektu).
 * Zdolności Sapera i atut Akademia w Żagwi dokładają swoje. System nic nie zadaje sam: z tych danych karta w czacie robi
 * przyciski „Zadaj” i „Nałóż” (walka/obszary-petardy.mjs). Czyste funkcje, bez globali Foundry.
 */
import { policzObrazenia } from "./obrazenia.mjs";
import { PENETRACJA_PELNEJ_MOCY, OBRAZENIA_AKADEMII } from "./rzut.mjs";

/** Opóźniony zapłon (Saper): Miny zadają tyle obrażeń więcej w strefie 1. */
export const PREMIA_MINY = 2;
/** Strefa, w której Mina z Opóźnionym zapłonem zadaje więcej. */
export const STREFA_PREMII_MINY = 1;

const n = v => Number(v) || 0;

/**
 * Liczba dla strefy z listy pola `wybuch`: jedna liczba działa w każdej strefie, lista ma liczbę na strefę (1 = pierwsza).
 * Brak listy albo brak liczby dla tej strefy: null.
 * @param {number|number[]|null|undefined} lista
 * @param {number} strefa  1, 2 albo 3
 */
export function liczbaStrefy(lista, strefa) {
  if (lista === null || lista === undefined || lista === "") return null;
  const l = [lista].flat().filter(v => v !== null && v !== undefined && v !== "");
  if (!l.length || !(strefa >= 1)) return null;
  if (l.length === 1) return n(l[0]);
  const v = l[strefa - 1];
  return v === undefined ? null : n(v);
}

/** Czy pole `wybuch` ma cokolwiek do zrobienia (obrażenia, razy albo tury). */
export const maWybuch = w => !!w && ["obrazenia", "razy", "tury"].some(k => [w[k] ?? []].flat().length > 0);

/**
 * Obrażenia receptury w danej strefie z premią Miny i Przebiciem Pancerza. Premia Miny (Opóźniony zapłon) dochodzi
 * w strefie 1, także gdy receptura sama nie zadaje obrażeń (wtedy jako Fizyczne).
 * @param {{obrazenia?: number|number[], typ?: string, penetracja?: number}|null} wybuch  pole receptury
 * @param {number} strefa
 * @param {{pelnaMoc?: boolean, mina?: boolean}} [o]  `pelnaMoc`: skrypt Sapera; `mina`: Mina rzucającego z Opóźnionym zapłonem
 * @returns {{wartosc: number, typ: string, penetracja: number}|null}  null: nic do zadania
 */
export function obrazeniaWStrefie(wybuch, strefa, { pelnaMoc = false, mina = false } = {}) {
  if (!(strefa >= 1)) return null;
  const typ = wybuch?.typ || "fizyczne";
  const premia = mina && strefa === STREFA_PREMII_MINY ? PREMIA_MINY : 0;
  const wartosc = Math.max(0, n(liczbaStrefy(wybuch?.obrazenia, strefa))) + premia;
  if (!wartosc) return null;
  const penetracja = typ === "fizyczne" ? Math.max(0, n(wybuch?.penetracja)) + (pelnaMoc ? PENETRACJA_PELNEJ_MOCY : 0) : 0;
  return { wartosc, typ, penetracja };
}

/**
 * Przyciski „Zadaj” karty wybuchu: dla każdego żetonu w strefie obrażenia receptury i punkt Akademii. Żetony poza
 * strefami (strefa 0) odpadają. Punkt Akademii (1 Obrażenie Fizyczne bez Pancerza) dostaje każdy w obszarze wybuchu
 * (odpowiedzi graczy, gracze 32, docs/ODPOWIEDZI-GRACZY.md).
 * @param {object} o
 * @param {object|null} [o.wybuch]  pole `wybuch` receptury (null: bez obrażeń receptury, np. Oliwa albo Pył)
 * @param {{aktor: string, nazwa: string, strefa: number}[]} o.cele  żetony w obszarze; Oliwa i Pył bez stref: strefa 1
 * @param {boolean} [o.pelnaMoc]
 * @param {boolean} [o.mina]  Mina z premią Opóźnionego zapłonu
 * @param {boolean} [o.akademia]  rzucający ma atut Akademia Wojenna w Żagwi
 * @returns {{aktor: string, nazwa: string, strefa: number, pozycje: {klucz: string, wartosc: number, typ: string, penetracja: number, bezPancerza: boolean}[]}[]}
 */
export function pozycjeWybuchu({ wybuch = null, cele = [], pelnaMoc = false, mina = false, akademia = false } = {}) {
  return cele.filter(c => c?.aktor && c.strefa >= 1).map(c => {
    const pozycje = [];
    const o = obrazeniaWStrefie(wybuch, c.strefa, { pelnaMoc, mina });
    if (o) pozycje.push({ klucz: "wybuch", ...o, bezPancerza: false });
    if (akademia) pozycje.push({ klucz: "akademia", wartosc: OBRAZENIA_AKADEMII, typ: "fizyczne", penetracja: 0, bezPancerza: true });
    return { aktor: c.aktor, nazwa: c.nazwa ?? "", strefa: c.strefa, pozycje };
  }).filter(c => c.pozycje.length);
}

/** Klucz „już zadano” jednego przycisku karty wybuchu. */
export const kluczWybuchu = (aktor, klucz) => `${aktor}#${klucz}`;

/**
 * Obrażenia jednego przycisku dla celu: Pancerz mniejszy o Przebicie, Odporność, ochrona z atutów. Punkt Akademii omija
 * Pancerz (jak na karcie ataku, czat/karty.mjs), ale nie Odporność ani atuty.
 * @param {{wartosc: number, typ: string, penetracja?: number, bezPancerza?: boolean}} pozycja
 * @param {{pancerz?: number, odpornosc?: number, oszolomiony?: boolean, ochrona?: object}} cel
 */
export function obrazeniaPozycji(pozycja, { pancerz = 0, odpornosc = 0, oszolomiony = false, ochrona = {} } = {}) {
  return policzObrazenia({ typ: pozycja.typ, bazowe: pozycja.wartosc, pancerz: pozycja.bezPancerza ? 0 : pancerz, odpornosc,
    penetracja: pozycja.penetracja ?? 0, oszolomiony, ochrona });
}

/**
 * Przyciski „Nałóż” karty wybuchu: efekt receptury dla żetonów w strefach. Gdy receptura ma liczby stref (`razy`:
 * ile razy rośnie część z „rosnie”, `tury`: czas efektu), każda strefa ma osobną ramkę ze swoją liczbą; bez nich jedna
 * ramka dla wszystkich.
 * @param {object[]} nakladanie  dane przycisków z obszaru (bez celów)
 * @param {object|null} wybuch  pole `wybuch` receptury
 * @param {{aktor: string, nazwa: string, strefa: number}[]} cele
 * @param {(strefa: number) => string} [nazwaStrefy]  dopisek do nazwy ramki strefy, np. „strefa 1”
 * @returns {object[]}
 */
export function nakladanieStref(nakladanie = [], wybuch = null, cele = [], nazwaStrefy = s => `${s}`) {
  const w = cele.filter(c => c?.aktor && c.strefa >= 1);
  if (!nakladanie.length || !w.length) return [];
  const naCel = c => ({ aktor: c.aktor, nazwa: c.nazwa ?? "" });
  const strefami = [wybuch?.razy ?? []].flat().length > 0 || [wybuch?.tury ?? []].flat().length > 0;
  if (!strefami) return nakladanie.map(d => ({ ...d, cele: w.map(naCel) }));
  const strefy = [...new Set(w.map(c => c.strefa))].sort((a, b) => a - b);
  return strefy.flatMap(s => nakladanie.map(d => {
    const razy = liczbaStrefy(wybuch.razy, s);
    const tury = liczbaStrefy(wybuch.tury, s);
    return { ...d, nazwa: `${d.nazwa} (${nazwaStrefy(s)})`, cele: w.filter(c => c.strefa === s).map(naCel),
      ...(razy !== null ? { razy: Math.max(0, Math.floor(razy)) } : {}), ...(tury !== null ? { tury: Math.max(0, Math.floor(tury)) } : {}) };
  }));
}
