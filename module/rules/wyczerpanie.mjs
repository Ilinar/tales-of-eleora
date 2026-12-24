/**
 * Wyczerpanie (Dziki Ruch, plemię Turianie; czysta logika, bez Foundry). Akcja w ramach reakcji daje znacznik
 * Wyczerpania do końca następnej tury postaci. Znacznik to 1 poziom Zmęczenia w jednym efekcie czasowym ze stałym
 * kluczem: każde użycie dodaje poziom i odnawia czas, a gdy efekt minie, znikają wszystkie poziomy naraz. Poziomy
 * liczą się do Zmęczenia (5 poziomów: utrata przytomności).
 */
export const WYCZERPANIE = { klucz: "wyczerpanie", stan: "zmeczenie", poziom: 1 };

/**
 * Dane efektu Wyczerpania po kolejnym użyciu.
 * @param {{stany?: {stan: string, poziom: number}[]}|null} stare  dane obecnego efektu albo null
 * @param {{wTurze?: boolean}} [o]  użycie w turze postaci: ta tura się nie liczy (efekt kończy się z końcem następnej)
 * @returns {{stany: {stan: string, poziom: number}[], tury: number, swiezy: boolean, koniec: string}}
 */
export function wyczerpaniePoUzyciu(stare = null, { wTurze = true } = {}) {
  const bylo = (stare?.stany ?? []).find(s => s.stan === WYCZERPANIE.stan)?.poziom ?? 0;
  return { stany: [{ stan: WYCZERPANIE.stan, poziom: bylo + WYCZERPANIE.poziom }], tury: 1, swiezy: !!wTurze, koniec: "turaCelu" };
}
