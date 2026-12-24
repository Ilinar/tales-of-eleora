/**
 * Czas wolny, czyli Okna (zasady, „Okna”; czysta logika, bez Foundry). Na karcie: licznik akcji Okna w tym tygodniu,
 * znacznik Odpoczynku w tym tygodniu i lista akcji w tym Oknie (`system.okno`). Licznik śledzi, nie blokuje: akcja
 * ponad limit tylko ostrzega. Odpoczynek liczy się osobno (raz w tygodniu darmowy) i nie zużywa akcji Okna.
 *
 * Kości do testów akcji Okna dają efekty `pula` z celami Okna (config.EFEKTY_ATUTOW): `okno` (każda akcja Okna poza
 * Odpoczynkiem, np. Współpraca), `oknoBezPowtorzen` (tylko gdy żadna akcja w tym Oknie się nie powtarza, Niespokojna
 * dusza), `odpoczynek` (test Odpoczynku) i `plotkowanie` (test Plotkowania).
 */

/** Akcje Okna, które liczy karta (Praca i Trening dochodzą w kolejnych partiach). */
export const AKCJE_OKNA = ["relacje", "poszukiwania", "opieka", "praca", "trening"];

/** Rodzaje Poszukiwań: umiejętność testu (zasady: Handlowanie, Wiedza, Blef). */
export const POSZUKIWANIA = { szukanie: "handel", szperanie: "wiedza", plotkowanie: "blef" };

const n = v => Math.max(0, Math.floor(Number(v) || 0));
const lista = v => Array.isArray(v) ? v.filter(x => typeof x === "string" && x) : [];

/** Okno z domyślnymi wartościami (stare dane, brak pola). */
const okno = o => ({ akcje: n(o?.akcje), odpoczynek: !!o?.odpoczynek, historia: lista(o?.historia) });

/**
 * Okno po akcji Okna. `liczy: false`: akcja nie zużywa akcji Okna (MG pozwolił, Plotkowanie w czasie Odpoczynku
 * z „A co u ciebie?”), więc licznik i lista akcji zostają bez zmian.
 * @param {object} stare  system.okno
 * @param {string} akcja  klucz z AKCJE_OKNA
 * @param {number} limit  akcje Okna w tygodniu (ustawienie świata)
 * @returns {{okno: {akcje: number, odpoczynek: boolean, historia: string[]}, przekroczone: boolean}}
 */
export function poAkcjiOkna(stare, akcja, limit = 1, { liczy = true } = {}) {
  const o = okno(stare);
  if (!liczy) return { okno: o, przekroczone: false };
  const akcje = o.akcje + 1;
  return { okno: { ...o, akcje, historia: [...o.historia, akcja] }, przekroczone: akcje > n(limit) };
}

/** Okno po Odpoczynku; `kolejny`: w tym tygodniu był już Odpoczynek (ten nie jest darmowy). */
export function poOdpoczynku(stare) {
  const o = okno(stare);
  return { okno: { ...o, odpoczynek: true }, kolejny: o.odpoczynek };
}

/** Nowy tydzień: licznik akcji od zera i znów darmowy Odpoczynek. Lista akcji Okna zostaje (Okno może trwać tygodnie). */
export const nowyTydzien = stare => ({ ...okno(stare), akcje: 0, odpoczynek: false });

/** Nowe Okno: jak nowy tydzień, a do tego pusta lista akcji w tym Oknie. */
export const noweOkno = () => ({ akcje: 0, odpoczynek: false, historia: [] });

/** Czy po tej akcji żadna akcja w tym Oknie się nie powtarza (Niespokojna dusza). */
export function bezPowtorzen(historia, akcja) {
  const wszystkie = [...lista(historia), akcja];
  return new Set(wszystkie).size === wszystkie.length;
}

/**
 * Cele efektów `pula` w teście akcji Okna (dochodzą do zwykłych celów testu).
 * @param {object} stare  system.okno
 * @param {string} akcja  klucz z AKCJE_OKNA albo „odpoczynek”
 * @param {{plotkowanie?: boolean}} [o]  test Plotkowania (Poszukiwania)
 */
export function celeOkna(stare, akcja, { plotkowanie = false } = {}) {
  if (akcja === "odpoczynek") return ["odpoczynek"];
  return ["okno", ...(bezPowtorzen(okno(stare).historia, akcja) ? ["oknoBezPowtorzen"] : []), ...(plotkowanie ? ["plotkowanie"] : [])];
}

/**
 * Opieka Medyczna: ile punktów zostało do rozdania. Pula to sukcesy testu Medycyny; `rozdane` to wyleczone punkty
 * każdego pacjenta.
 * @param {number} pula
 * @param {number[]} rozdane
 * @returns {{rozdane: number, zostalo: number}}
 */
export function rozdzielLeczenie(pula, rozdane = []) {
  const suma = (Array.isArray(rozdane) ? rozdane : []).reduce((s, x) => s + n(x), 0);
  return { rozdane: suma, zostalo: Math.max(0, n(pula) - suma) };
}
