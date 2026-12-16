/**
 * Rozstrzygnięcie ataku. Dwa tryby (ustawienie świata):
 * - "sporny": obrońca rzuca pulą Obrony (+ reakcja), trafienie gdy sukcesy ataku > sukcesy obrony;
 * - "prog":   Obrona to stały próg, trafienie gdy sukcesy ataku > Obrona (+ premia reakcji).
 * Remis zawsze oznacza chybienie („atak chybia, jeśli atakujący nie ma więcej sukcesów”).
 * Przebicie = nadwyżka sukcesów ataku nad obroną. Obie wartości liczy się tak samo, różni się tylko
 * pochodzenie liczby `obrona` (sukcesy z rzutu albo próg).
 * Automatyczne trafienie (np. cel Nieprzytomny): trafia zawsze, Przebicie = wszystkie sukcesy ataku.
 */
export function rozstrzygnijAtak({ sukcesyAtaku, obrona, automatyczneTrafienie = false }) {
  const a = Number(sukcesyAtaku) || 0;
  if (automatyczneTrafienie) return { trafienie: true, przebicie: a };
  const o = Number(obrona) || 0;
  return { trafienie: a > o, przebicie: Math.max(0, a - o) };
}

/** Próg Obrony w trybie „prog”: Obrona + Zasłona (jeśli użyta) + wartość reakcji. */
export function progObrony({ obrona = 0, zaslona = 0, reakcja = 0, minimum = 0 }) {
  return Math.max(minimum, (Number(obrona) || 0) + (Number(zaslona) || 0) + (Number(reakcja) || 0));
}
