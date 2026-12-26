/**
 * Zapis akcji Okna na karcie (`system.okno.dziennik`; czysta logika, bez Foundry): co postać robiła, co wyrzuciła i z jakim
 * wyborem, żeby dało się powtórzyć to samo. Lista jest w kolejności akcji. Zostaje zapis z trzech tygodni: trzy razy
 * tyle, ile akcji Okna pozwala tydzień (ustawienie świata), i trzy darmowe Odpoczynki (docs/DECYZJE.md).
 * `system.okno.historia` to osobna lista samych rodzajów akcji w tym Oknie (Niespokojna dusza, rules/okno.mjs).
 */

/** Tyle tygodni zapisu trzyma karta. */
export const TYGODNIE_DZIENNIKA = 3;

const lista = v => (Array.isArray(v) ? v : []);

/** Najwięcej wpisów przy tylu akcjach Okna w tygodniu. */
export const limitDziennika = akcjeTygodnia => TYGODNIE_DZIENNIKA * (Math.max(1, Math.floor(Number(akcjeTygodnia) || 1)) + 1);

/** Dziennik z nowym wpisem na końcu; najstarsze wpisy ponad limit odpadają. */
export const dopiszAkcje = (dziennik, wpis, akcjeTygodnia) => [...lista(dziennik), wpis].slice(-limitDziennika(akcjeTygodnia));

/** Dziennik ze zmienionym wynikiem wpisu; null, gdy nie ma czego zmienić (wpis odpadł albo wynik jest ten sam). */
export function zmienWynikAkcji(dziennik, id, wynik) {
  const stary = lista(dziennik).find(w => w.id === id);
  if (!id || !stary || stary.wynik === wynik) return null;
  return dziennik.map(w => (w.id === id ? { ...w, wynik } : w));
}

/** Nowe Okno: wszystkie wpisy przechodzą do poprzednich Okien. */
export const poprzednieOkna = dziennik => lista(dziennik).map(w => ({ ...w, poprzednie: true }));

/**
 * Dziennik do pokazania na karcie, od najnowszych. `powtorz`: czy wpis ma przycisk „Powtórz” (ma zapamiętany wybór).
 * @returns {{teraz: object[], poprzednie: object[]}}
 */
export function dziennikNaKarte(dziennik) {
  const wpisy = lista(dziennik).map(w => ({ ...w, powtorz: !!w.wybor && Object.keys(w.wybor).length > 0 })).reverse();
  return { teraz: wpisy.filter(w => !w.poprzednie), poprzednie: wpisy.filter(w => w.poprzednie) };
}
