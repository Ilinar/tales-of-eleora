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

/*
 * Dwie tury w rundzie (Księga Bestii, „Statystyki Bestii”, tabela Intuicji): bestia z Intuicją 6 ma „2 tury i 2 reakcje”,
 * a „Druga tura zaczyna się z o 10 mniejszą inicjatywą niż 1.” W walce Foundry druga tura to drugi uczestnik tego
 * samego żetonu (walka/druga-tura.mjs) z flagą `drugaTura` (id pierwszego uczestnika).
 */

/** Najniższa Intuicja bestii, od której ma dwie tury w rundzie (tabela kończy się na 6). */
export const INTUICJA_DWOCH_TUR = 6;
/** O tyle niższą inicjatywę ma druga tura. */
export const ODSTEP_DRUGIEJ_TURY = 10;

/** Liczba tur bestii w rundzie z jej Intuicji: 2 od Intuicji 6, inaczej 1. */
export function turyBestii(intuicja) {
  return (Number(intuicja) || 0) >= INTUICJA_DWOCH_TUR ? 2 : 1;
}

/** Inicjatywa drugiej tury: o 10 mniejsza niż pierwszej; bez rzutu pierwszej (null) też bez wartości. */
export function inicjatywaDrugiejTury(inicjatywa) {
  const v = liczba(inicjatywa);
  return v === null ? null : v - ODSTEP_DRUGIEJ_TURY;
}

/**
 * Których uczestników naprawdę rzucać, gdy Foundry prosi o inicjatywę dla `ids` (przycisk przy uczestniku, „rzuć dla
 * wszystkich”). Druga tura nie ma własnego rzutu: zamiast niej rzuca pierwsza tura, jeśli jeszcze nie ma wyniku,
 * a inaczej nic (wynik drugiej tury ustawia walka/druga-tura.mjs). Druga tura bez pierwszej rzuca sama.
 * @param {string[]} ids
 * @param {{id: string, drugaTura?: string|null, inicjatywa?: number|null}[]} uczestnicy
 * @returns {string[]}
 */
export function idsDoRzutuInicjatywy(ids, uczestnicy) {
  const wgId = new Map(uczestnicy.map(u => [u.id, u]));
  const wynik = [];
  const dodaj = id => { if (!wynik.includes(id)) wynik.push(id); };
  for (const id of ids) {
    const pierwsza = wgId.get(wgId.get(id)?.drugaTura);
    if (!pierwsza) dodaj(id);
    else if (liczba(pierwsza.inicjatywa) === null) dodaj(pierwsza.id);
  }
  return wynik;
}
