/**
 * Kompendia są w dwóch pakietach: system ma tylko to, czego potrzebuje kod (akcje, dziennik zasad),
 * a treść zasad (atuty, archetypy, ekwipunek, bestiariusz…) jest w module CORE_ID.
 * Plik nie korzysta z globali Foundry poza domyślnym argumentem, więc testują go testy w Node.
 */
import { SYSTEM_ID, CORE_ID } from "./config.mjs";

/** Pakiety, w których szukamy kompendiów, w tej kolejności. */
export const PAKIETY_Z_KOMPENDIAMI = [SYSTEM_ID, CORE_ID];

/** Kompendium o tej nazwie z systemu albo modułu z treścią; null, gdy żaden go nie ma (np. moduł wyłączony). */
export function kompendium(nazwa, packs = game.packs) {
  for (const p of PAKIETY_Z_KOMPENDIAMI) {
    const pack = packs.get(`${p}.${nazwa}`);
    if (pack) return pack;
  }
  return null;
}
