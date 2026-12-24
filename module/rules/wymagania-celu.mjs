/**
 * Warunek celu przy użyciu zdolności z efektem nakładanym (pole `czasowy.wymagaCelu`, walka/wymagania-celu.mjs): wskazany
 * cel ma stan (co najmniej `wymagaPoziomu` poziomów; Rozszarpanie hieny: Schwytany, Kokon: 3 poziomy Unieruchomienia)
 * albo spełnia warunek z config.WYMAGANIA_CELU (Obrona: broniony nie wykonał reakcji obronnej). Śledzi, nie blokuje:
 * wynik to tylko ostrzeżenie. Bez globali Foundry.
 */
import { STANY } from "../config.mjs";

/**
 * Czy cel spełnia warunek.
 * @param {string} wymaga  stan z config.STANY albo klucz z config.WYMAGANIA_CELU
 * @param {number} poziom  najmniejszy poziom stanu (0 albo brak: 1)
 * @param {{stany?: object|null, obronyWTurze?: number|null}} cel  stany celu (poziomy) i jego reakcje obronne w tej
 *   turze (null: nie wiadomo, np. poza walką)
 * @returns {boolean|null}  null: brak warunku albo nie wiadomo
 */
export function spelniaWymaganie(wymaga, poziom, cel = {}) {
  if (!wymaga) return null;
  if (STANY[wymaga]) {
    if (!cel.stany) return null;
    return (Number(cel.stany[wymaga]) || 0) >= Math.max(1, Number(poziom) || 0);
  }
  if (wymaga === "bezReakcjiObronnej") return cel.obronyWTurze === null || cel.obronyWTurze === undefined ? null : cel.obronyWTurze === 0;
  return null;
}

/** Zdarzenia pamięci walki, które są reakcją obronną (Unik, Parowanie, Zasłona). */
export const REAKCJE_OBRONNE = ["unik", "parowanie", "zaslona"];

/**
 * Warunki listy akcji z Celowania i wskazanego celu (walka/zdarzenia-akcji.mjs → warunekPozycjiListy):
 * - `przeciwnikZTrzemaCelowaniami`: postać ma na którymś przeciwniku co najmniej 3 znaczniki Celowania (Ruchome Cienie, Wyrok);
 * - `wskazanyZaskoczonyLubBezReakcji`: wskazany cel (klawisz T) jest Zaskoczony albo Rozproszony albo nie ma już Reakcji
 *   (Znak Śmierci); bez wskazanego celu warunku nie ma (pozycja wygląda jak dotąd).
 * @param {{poziom?: number}[]} cele  wpisy Celowania postaci (system.walka.cele)
 * @param {{stany?: object, reakcje?: number}|null} wskazany  pierwszy wskazany cel
 */
export function warunkiCelowania(cele = [], wskazany = null) {
  const w = { przeciwnikZTrzemaCelowaniami: cele.some(c => (Number(c?.poziom) || 0) >= 3) };
  if (wskazany) {
    const s = wskazany.stany ?? {};
    w.wskazanyZaskoczonyLubBezReakcji = !!(s.zaskoczenie || s.rozproszenie) || (Number(wskazany.reakcje) || 0) <= 0;
  }
  return w;
}
