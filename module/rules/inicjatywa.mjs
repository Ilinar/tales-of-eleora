/**
 * Inicjatywa (talesofeleora.com, „Statystyki” i „Walka / Rozpoczęcie Walki”): rzut tyloma k6, ile wynosi Intuicja,
 * wyniki się sumuje. Remis: wyższa Intuicja, potem Zręczność, potem los. Bez globali Foundry (testy w Node).
 *
 * Bonus (np. Mikstura z Szałwii Bojowej) dodajemy do wyniku, jak w karcie Roll20 (decyzja użytkownika).
 * Podręcznik mówi o „liczbie kości z uwzględnieniem modyfikatorów”: do potwierdzenia z autorem.
 */

/**
 * Formuły dla ustawienia „trybInicjatywy”.
 * Bonus z karty (`walka.inicjatywaBonus`) i premia z atutów (`inicjatywa.premia`, statystyka „inicjatywa”).
 * - podrecznik: czysta suma kości + bonus, remisy rozstrzyga sortowanie w trackerze ({@link porownajInicjatywe});
 * - roll20: jak w karcie Roll20, remisy przez części dziesiętne (Intuicja/10, Zręczność/100).
 */
export const FORMULY_INICJATYWY = {
  podrecznik: "(@inicjatywa.kosci)d6 + @walka.inicjatywaBonus + @inicjatywa.premia",
  roll20: "(@inicjatywa.kosci)d6 + @walka.inicjatywaBonus + @inicjatywa.premia + @atrybuty.intuicja.pula / 10 + @atrybuty.zrecznosc.pula / 100"
};

/** Miejsca po przecinku wyniku w trackerze dla danego trybu. */
export const MIEJSCA_INICJATYWY = { podrecznik: 0, roll20: 2 };

/** Liczba kości inicjatywy: pula Intuicji, nigdy poniżej 0 (ujemna liczba kości psuje rzut). */
export function kosciInicjatywy(pulaIntuicji) {
  return Math.max(0, Math.floor(Number(pulaIntuicji) || 0));
}

/**
 * Stabilna pseudolosowa liczba z id uczestnika (FNV-1a). Id w Foundry są losowe, więc ostatni remis rozstrzyga
 * się losowo, ale kolejność nie skacze przy każdym odświeżeniu trackera.
 */
export function losRemisu(id) {
  let h = 0x811c9dc5;
  for (const znak of String(id ?? "")) {
    h ^= znak.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

/**
 * Czy uczestnik jest Zaskoczony, dopóki nie zacznie swojej pierwszej Tury. Dwa niezależne powody: zasada domowa
 * (ustawienie „zaskoczenieNaStart”: każdy) albo Tura Zaskoczenia (runda 1: tylko nieprzygotowani).
 * @param {{domowa?:boolean, turaZaskoczenia?:boolean, nieprzygotowany?:boolean, runda?:number}} a
 */
export function czyZaskoczony({ domowa = false, turaZaskoczenia = false, nieprzygotowany = false, runda = 0 }) {
  return !!domowa || (!!turaZaskoczenia && !!nieprzygotowany && runda <= 1);
}

const liczba = v => (v === null || v === undefined || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));

/**
 * Komparator kolejności (do Array.sort): najpierw wyższa inicjatywa, potem Intuicja, Zręczność, los.
 * Uczestnicy bez rzutu idą na koniec.
 * @param {{inicjatywa:?number, intuicja:number, zrecznosc:number, los:number}} a
 * @param {{inicjatywa:?number, intuicja:number, zrecznosc:number, los:number}} b
 */
export function porownajInicjatywe(a, b) {
  const ia = liczba(a.inicjatywa), ib = liczba(b.inicjatywa);
  if (ia === null || ib === null) {
    if (ia !== ib) return ia === null ? 1 : -1;
  } else if (ib !== ia) return ib - ia;
  return (Number(b.intuicja) || 0) - (Number(a.intuicja) || 0)
    || (Number(b.zrecznosc) || 0) - (Number(a.zrecznosc) || 0)
    || (Number(a.los) || 0) - (Number(b.los) || 0);
}
