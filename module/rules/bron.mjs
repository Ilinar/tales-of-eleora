/**
 * Zasady broni z okna ataku (talesofeleora.com, „Rodzaje broni” i „Walka”). Bez globali Foundry.
 */

/** Walka dwiema broniami: kara do ataku drugą bronią: 3 ciężka, 2 lekka, 1 z cechą Krótka. */
export function karaDrugiejBroni(kategoria = "lekka", rodzaje = []) {
  if (rodzaje.includes("krotka")) return -1;
  return kategoria === "ciezka" ? -3 : -2;
}

/** Dystans: jedna kość kary za każde pełne 20 m między postacią a celem. */
export const karaDystansu = metry => -Math.floor(Math.max(0, Number(metry) || 0) / 20);

/** Broń improwizowana rozpada się po 3 atakach. */
export const ATAKI_IMPROWIZOWANEJ = 3;

/**
 * Wiersze zamiany umiejętności (do zaznaczenia w oknie ataku): Uniwersalna = jako broń Lekka albo Ciężka,
 * Krótka = test Walki Wręcz. Wartość to różnica poziomów umiejętności (nowa − obecna).
 * @param {string} um                 umiejętność broni
 * @param {string[]} rodzaje
 * @param {Record<string, number>} poziomy  poziom (z bonusem) umiejętności postaci
 * @returns {{zamiana: string, etykieta: string, wartosc: number}[]}
 */
export function zamianyUmiejetnosci(um, rodzaje = [], poziomy = {}) {
  const w = [];
  const roznica = nowa => (poziomy[nowa] ?? 0) - (poziomy[um] ?? 0);
  if (rodzaje.includes("uniwersalna") && (um === "bronLekka" || um === "bronCiezka")) {
    const nowa = um === "bronLekka" ? "bronCiezka" : "bronLekka";
    w.push({ zamiana: nowa, etykieta: `EL.Walka.uniwersalna.${nowa}`, wartosc: roznica(nowa) });
  }
  if (rodzaje.includes("krotka") && um && um !== "walkaWrecz") {
    w.push({ zamiana: "walkaWrecz", etykieta: "EL.Walka.krotkaWrecz", wartosc: roznica("walkaWrecz") });
  }
  return w;
}
