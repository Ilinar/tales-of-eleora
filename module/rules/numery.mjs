/** Numery żetonów na scenie: „Wilk (1)”, „Wilk (2)”. Bez globali Foundry (używają tego testy w Node). */

const NUMER = /^(.*) \((\d+)\)$/s;

/** Nazwa bez numeru na końcu: „Wilk (3)” → {nazwa: "Wilk", numer: 3}; bez numeru `numer` to null. */
export function rozbijNazwe(nazwa) {
  const m = NUMER.exec(nazwa ?? "");
  return m ? { nazwa: m[1], numer: Number(m[2]) } : { nazwa: nazwa ?? "", numer: null };
}

/**
 * Nazwy nowych żetonów z numerami, które nie powtarzają się na scenie. Foundry numeruje osobno każdego aktora, a bestia
 * przeciągnięta z kompendium jest za każdym razem nowym aktorem, więc wszystkie dostawały „(1)”. Kopia żetonu miała numer
 * oryginału. Tu liczy się nazwa: wolny numer zostaje, zajęty zamienia się na najniższy wolny.
 * @param {string[]} naScenie  nazwy żetonów, które już stoją
 * @param {string[]} nowe      nazwy tworzonych żetonów (z numerem od Foundry); bez numeru zostają bez zmian
 * @returns {string[]}
 */
export function numerujNazwy(naScenie, nowe) {
  const zajete = new Set(naScenie);
  return nowe.map(pelna => {
    const { nazwa, numer } = rozbijNazwe(pelna);
    let wynik = pelna;
    if (numer !== null) for (let n = 1; zajete.has(wynik); n++) wynik = `${nazwa} (${n})`;
    zajete.add(wynik);
    return wynik;
  });
}
