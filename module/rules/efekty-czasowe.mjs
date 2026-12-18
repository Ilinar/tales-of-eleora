/**
 * Efekty czasowe: Item „efekt” na postaci, który działa przez kilka tur i sam znika (np. zaklęcie: −4 Obrony na 2 tury).
 * Zaklęcie, okrzyk, receptura, atut i zdolność opisują go w polu `czasowy` { nazwa, tury, efekty, stany }.
 * Bez globali Foundry (testy w Node).
 */

/** Czy przedmiot ma co nałożyć na cel (efekty albo stany). */
export const maCzasowy = czasowy => !!(czasowy?.efekty?.length || czasowy?.stany?.length);

/**
 * Efekt po zakończonej turze postaci, która go ma. `tury: 0` to efekt bez limitu. `swiezy`: nałożony w trakcie
 * tury tej postaci, więc ta tura się jeszcze nie liczy (inaczej premia „na 1 turę” rzucona na siebie od razu by znikła).
 * @returns {"bezZmian"|"minal"|{tury: number, swiezy: boolean}}
 */
export function poTurze({ tury = 0, swiezy = false } = {}) {
  if (swiezy) return { tury, swiezy: false };
  if (!(tury > 0)) return "bezZmian";
  return tury === 1 ? "minal" : { tury: tury - 1, swiezy: false };
}

/**
 * Na kogo wolno nałożyć efekt z karty testu: oblany test na nikogo, przegrany test sporny i chybiony atak nie na ten cel.
 * @param {{zdany: boolean, spor?: {aktor: string, wygrany: boolean}[]|null, atak?: {aktor: string, trafiony: boolean}[]|null}} o
 * @param {{aktor: string, nazwa: string}[]} cele  cele zaznaczone przy użyciu
 */
export function celeNakladania({ zdany, spor = null, atak = null }, cele = []) {
  if (atak) return cele.filter(c => atak.some(a => a.aktor === c.aktor && a.trafiony));
  if (spor) return cele.filter(c => spor.some(s => s.aktor === c.aktor && s.wygrany));
  return zdany ? cele : [];
}
