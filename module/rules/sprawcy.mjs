/**
 * Kto nałożył stan i kto kogo Powalił (pamięć walki). Bez globali Foundry: zapis robią documents/actor.mjs
 * (sprawcy w stanie), czat/karty.mjs i walka/pamiec.mjs (Powalenia z karty ataku, Seria) oraz walka/sprawcy.mjs (Łowy).
 *
 * Sprawcy stanu: { uuid: ile poziomów }, we fladze ikony stanu nałożonego osobno (Unieruchomienie z karty ataku psa).
 * Seria (Snajper): { atak: id karty ostatniego ataku, liczba: Powalenia w Serii, zAtaku: Powalenia z tej karty }.
 */

const n = v => Math.max(0, Math.floor(Number(v) || 0));

/** Sprawcy po nałożeniu `ile` poziomów przez `autor` (bez autora bez zmian). */
export function dodajSprawce(sprawcy = {}, autor = "", ile = 1) {
  const wynik = { ...(sprawcy ?? {}) };
  if (autor && n(ile) > 0) wynik[autor] = n(wynik[autor]) + n(ile);
  return wynik;
}

/** Ile z `poziom` poziomów stanu nałożył ten sprawca (nie więcej, niż stan ma teraz). */
export const poziomyOd = (sprawcy = {}, autor = "", poziom = 0) => Math.min(n(sprawcy?.[autor]), n(poziom));

/** Czy stan nałożył ktoś z listy (uuid świata, np. Zwierzęcy Towarzysze postaci). */
export const nalozylKtos = (sprawcy = {}, uuidy = []) => Object.entries(sprawcy ?? {}).some(([u, ile]) => n(ile) > 0 && uuidy.includes(u));

/**
 * Czy cel ataku jest kimś innym niż źródło Urazy (kara 2 kości do ataków przeciw innym celom). Nieznane źródło albo brak
 * celu: false, bo tego system nie wie i karę zaznacza człowiek. Przy kilku Urazach atak na każde ze źródeł jest bez kary.
 * @param {string[]} zrodla  uuid świata postaci, od których jest Uraza (walka/sprawcy.mjs → zrodlaStanu)
 * @param {string} cel  uuid świata celu
 */
export const celPozaUraza = (zrodla = [], cel = "") => zrodla.length > 0 && !!cel && !zrodla.includes(cel);

/**
 * Uścisk Raka: ile razy w turze wolno go użyć, czyli ile poziomów Unieruchomienia ta postać nałożyła na wrogów.
 * @param {{sprawcy: object, poziom: number}[]} cele  stan Unieruchomienie innych postaci na scenie
 * @param {string} ja  uuid świata postaci
 */
export const limitUsciskuRaka = (cele = [], ja = "") => cele.reduce((s, c) => s + poziomyOd(c.sprawcy, ja, c.poziom), 0);

/** Zdarzenie pamięci walki: ta postać Powaliła ten cel (z karty ataku). */
export const zdarzeniePowalenia = cel => `powalenie@${cel}`;
/** Zdarzenie pamięci walki: przeciwnik postaci został Powalony (przez kogokolwiek; Łowy). */
export const zdarzeniePowalonego = cel => `powalony@${cel}`;

/** Seria po nowym ataku tej postaci (`atak`: id karty): trwa, gdy poprzedni atak kogoś Powalił, inaczej od zera. */
export function seriaPoAtaku(seria, atak) {
  return { atak: String(atak ?? ""), liczba: n(seria?.zAtaku) > 0 ? n(seria.liczba) : 0, zAtaku: 0 };
}

/** Seria po Powaleniu z karty `atak`: liczy się tylko Powalenie z ostatniego ataku. */
export function seriaPoPowaleniu(seria, atak) {
  if (!seria || !atak || seria.atak !== atak) return seria ?? null;
  return { ...seria, liczba: n(seria.liczba) + 1, zAtaku: n(seria.zAtaku) + 1 };
}

/** Ilu przeciwników Powalono w Serii, która trwa (ostatni atak kogoś Powalił); 0, gdy Seria się skończyła. */
export const liczbaSerii = seria => n(seria?.zAtaku) > 0 ? n(seria.liczba) : 0;
