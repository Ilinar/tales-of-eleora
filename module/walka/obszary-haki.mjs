/**
 * Haki rodzajów obszarów na mapie (config.OBSZARY). Plik bez importów, żeby każdy moduł mógł się tu zapisać na poziomie
 * modułu bez obawy o cykl importów: w swoim pliku wywołaj `zarejestrujRodzajObszaru("petarda", { poPolozeniu })`.
 * Narzędzie (walka/obszary.mjs) woła haki w tej kolejności:
 * - `przedPolozeniem(dane, aktor)`: dane obszaru po oknie rozmiaru, przed kładzeniem; zwraca nowe dane albo null
 *   (anuluj). Dane: {rodzaj, nazwa, zrodlo, metry, strefy, tury, nakladanie, przypnij, poziom, dodatki};
 * - `ksztalty(ksztalt, dane, siatka)`: lista kształtów Regionu z położonego kształtu (domyślnie: strefy jako osobne koła);
 * - `poPolozeniu(region, dane, aktor)`: Region już na scenie (np. karta stref Petardy z przyciskami „Zadaj”);
 * - `naKoniec(region)`: tekst wpisu w czacie, gdy czas obszaru minie (null: domyślny z OBSZARY[rodzaj].koniec).
 * Każdy hak jest opcjonalny. `poPolozeniu` może zapisać kilka modułów dla jednego rodzaju (np. Oliwa: jej rodzaj
 * i Akademia w Żagwi z walka/obszary-petardy.mjs): wszystkie działają po kolei, w kolejności zapisu. Pozostałe haki
 * zwracają wynik, więc dla rodzaju działa ostatni zapisany.
 */
const haki = {};

/**
 * @param {string} rodzaj  klucz config.OBSZARY
 * @param {{przedPolozeniem?: Function, ksztalty?: Function, poPolozeniu?: Function, naKoniec?: Function}} h
 */
export function zarejestrujRodzajObszaru(rodzaj, h = {}) {
  const stare = haki[rodzaj] ?? {};
  const nowe = { ...stare, ...h };
  if (stare.poPolozeniu && h.poPolozeniu) {
    const pierwszy = stare.poPolozeniu, drugi = h.poPolozeniu;
    nowe.poPolozeniu = async (...a) => { await pierwszy(...a); await drugi(...a); };
  }
  haki[rodzaj] = nowe;
}

/** Haki rodzaju (pusty obiekt, gdy nic się nie zapisało). */
export const hakiObszaru = rodzaj => haki[rodzaj] ?? {};
