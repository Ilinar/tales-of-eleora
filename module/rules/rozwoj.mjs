/**
 * Rozwój postaci: koszty archetypów, typów i stanu w PD oraz poziomy typu do pokazania na karcie.
 * Zasady: rozdz. II „Postać”, „Archetyp i Typ” (https://talesofeleora.com/postac/).
 * Bez globali Foundry (używają tego testy w Node).
 */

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
 * Koszt rozwoju w PD: archetypy (po jednym na typ), poziomy typów i stan.
 * @param {number[]} poziomyTypow  poziomy typów postaci (jeden typ = jeden archetyp)
 * @param {number} kosztStanu      koszt stanu (Kmieć 0, Mieszczanin 30, Szlachta 60)
 */
export function kosztRozwoju({ poziomyTypow = [], kosztStanu = 0, mnoznik = MNOZNIK_TYPU } = {}) {
  const archetypy = poziomyTypow.reduce((s, _, i) => s + kosztArchetypu(i), 0);
  const typy = poziomyTypow.reduce((s, p) => s + kosztTypu(p, mnoznik), 0);
  return { archetypy, typy, stan: kosztStanu, razem: archetypy + typy + kosztStanu };
}

/** Stan poziomu na karcie: osiągnięty, następny (do kupienia) albo dalszy. */
export function stanPoziomu(numer, poziom) {
  if (numer <= poziom) return "osiagniety";
  return numer === poziom + 1 ? "nastepny" : "dalszy";
}

/**
 * Poziomy typu do pokazania: poziomy o nazwie „Droga …” (Mazari) zastępuje poziom wybranej drogi
 * o tym samym numerze. Zwraca [{ numer, nazwa, opis, droga }].
 */
export function poziomyTypu(typ, nazwaDrogi = typ.droga) {
  const droga = (typ.drogi ?? []).find(d => d.nazwa === nazwaDrogi);
  return (typ.poziomy ?? []).map((p, i) => {
    const numer = i + 1;
    const zDrogi = droga && /^Droga\b/i.test(p.nazwa) ? droga.poziomy.find(dp => dp.poziom === numer) : null;
    if (zDrogi) return { numer, nazwa: `${zDrogi.nazwa} (${droga.nazwa})`, opis: zDrogi.opis, droga: true };
    return { numer, nazwa: p.nazwa, opis: p.opis, droga: false };
  });
}
