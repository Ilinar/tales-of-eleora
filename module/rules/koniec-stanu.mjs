/**
 * Jak kończy się stan nałożony bez własnego czasu (odpowiedzi graczy, gracze 9, docs/ODPOWIEDZI-GRACZY.md):
 * stan z własnym końcem trwa do niego (Unieruchomienie, Przerażenie i Szał do Wyzwolenia, także gdy sprawca zginie),
 * a stan bez czasu trwa, dopóki postać go nie usunie. Ogólny czas „do końca następnej tury” mają tylko okrzyki.
 * Bez globali Foundry (testy w Node).
 */
import { STANY } from "../config.mjs";

/**
 * Trudność Wyzwolenia Hartem ze stanów postaci: Przerażenie 2, Szał 3 (config.STANY → `wyzwolenie`), najwyższa z nich;
 * 0, gdy postać nie ma takiego stanu. To podpowiedź w oknie testu: zaklęcie może mieć własną Trudność.
 * @param {Record<string, number>} stany  stan → poziom
 */
export const trudnoscWyzwolenia = (stany = {}) => Math.max(0, ...Object.entries(stany).filter(([, p]) => p > 0).map(([id]) => STANY[id]?.wyzwolenie ?? 0));

/**
 * Koniec stanu i (przy Unieruchomieniu) skąd jest jego Siła.
 * @param {string} id  klucz stanu (config.STANY)
 * @param {{silaUnieruchomienia?: string, przebicie?: number|null, silaAtakujacego?: number|null}} [o]
 *   `silaUnieruchomienia`: config.SILA_UNIERUCHOMIENIA („” = źródło jej nie podaje); `przebicie`: Przebicia ataku
 *   (null, gdy nieznane); `silaAtakujacego`: Siła unieruchamiającego (null, gdy nieznana); `sila`: Siła zapisana w stanie
 *   (liczba z treści, Pędy, Łańcuch; ma pierwszeństwo)
 * @returns {{koniec: "wyzwolenie"|"usuniecie"|null, sila: null|{skad: "liczba"|"przebicia"|"opis"|"sila", wartosc: number|null}}}
 *   `koniec` null: opis stanu sam mówi, kiedy znika (Krwawienie, Osłabienie, Powalenie…)
 */
export function koniecStanu(id, { silaUnieruchomienia = "", przebicie = null, silaAtakujacego = null, sila = 0 } = {}) {
  const def = STANY[id];
  if (!def) return { koniec: null, sila: null };
  const koniec = def.koniec === "wyzwolenie" ? "wyzwolenie" : def.koniec === "wlasny" ? null : "usuniecie";
  if (id !== "unieruchomienie") return { koniec, sila: null };
  const liczba = v => Number.isFinite(Number(v)) && v !== null && v !== "" ? Number(v) : null;
  if (Number(sila) > 0) return { koniec, sila: { skad: "liczba", wartosc: Number(sila) } };
  if (silaUnieruchomienia === "przebicia") return { koniec, sila: { skad: "przebicia", wartosc: liczba(przebicie) } };
  if (silaUnieruchomienia === "opis") return { koniec, sila: { skad: "opis", wartosc: null } };
  return { koniec, sila: { skad: "sila", wartosc: liczba(silaAtakujacego) } };
}
