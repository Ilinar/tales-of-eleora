/** Plik z wpisami kompendium dla Podręcznika. Czyta go tools/import-tresci.mjs. Bez globali Foundry (testy w Node). */
export const FORMAT_EKSPORTU = "tales-of-eleora/tresc";
/** Podbij, gdy zmieni się budowa pliku. */
export const WERSJA_EKSPORTU = 1;

/** Rozmiar i obraz żetonu bestii: pliki treści ich nie mają, ale import o nich ostrzega. */
const zeton = t => ({ width: t?.width ?? 1, height: t?.height ?? 1, img: t?.texture?.src ?? "" });
/** Notatki MG nie trafiają do pliku, bo pliki treści są publiczne. Dotyczy to też rzeczy we własnym pakiecie. */
const bezNotatek = ({ notatkaMG, ...system } = {}) => system.pakiet?.length
  ? { ...system, pakiet: system.pakiet.map(r => ({ ...r, system: bezNotatek(r.system) })) } : system;
const wpis = ({ name, type, img, system }) => ({ name, type, img, system: bezNotatek(system) });

/**
 * Dokumenty kompendium → zawartość pliku. Bez identyfikatorów, uprawnień, flag i danych świata.
 * @param {object[]} dokumenty  wyniki toObject()
 */
export function daneEksportu(dokumenty) {
  return {
    format: FORMAT_EKSPORTU, wersja: WERSJA_EKSPORTU,
    wpisy: dokumenty.map(d => d.type === "bestia" ? { ...wpis(d), items: (d.items ?? []).map(wpis), zeton: zeton(d.prototypeToken) } : wpis(d))
  };
}
