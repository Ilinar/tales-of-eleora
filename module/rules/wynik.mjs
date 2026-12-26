/** Ocena testu: sukcesy (k6 ≥ 4), Trudność, Przebicie, krytyki. Bez globali Foundry. */

export const PROG_SUKCESU = 4;

const REGULY_LICZBY = new Intl.PluralRules("pl");

/** Forma słowa „sukces” po liczbie: one (1 sukces), few (3 sukcesy), many (5 sukcesów). Klucz EL.Karta.sukces.<forma>. */
export const odmianaSukcesow = ile => REGULY_LICZBY.select(Math.abs(ile));

export function policzSukcesy(wyniki, prog = PROG_SUKCESU) {
  return wyniki.filter(w => w >= prog).length;
}

/**
 * @param {object} a
 * @param {number[]} a.wyniki            wyniki kości
 * @param {number} [a.trudnosc=0]        wymagana liczba sukcesów (0 = bez Trudności)
 * @param {number} [a.dodatkowe=0]       sukcesy spoza kości (Kość Heroizmu, automatyczne)
 * @param {number} [a.prog=4]            najniższy wynik kości liczony jako sukces (Specjalne Rzuty z Roll20)
 * @param {boolean} [a.krytycznySukces=true]  czy stosować opcjonalny krytyczny sukces
 * @param {boolean} [a.porazkaWsparcia=false] krytyczna porażka wspierającego: cały test kończy się porażką
 *                                           (kości ze Wsparcia są już w `wyniki`)
 */
export function ocenTest({ wyniki, trudnosc = 0, dodatkowe = 0, prog = PROG_SUKCESU, krytycznySukces = true, porazkaWsparcia = false }) {
  const zKosci = policzSukcesy(wyniki, prog);
  const dod = Number(dodatkowe) || 0;
  // Ujemne `dodatkowe` ma tylko wynik wpisany ręcznie; mniej niż 0 sukcesów nie bywa.
  const sukcesy = Math.max(0, zKosci + dod);
  const t = Math.max(0, Number(trudnosc) || 0);
  return {
    kosci: wyniki.length,
    zKosci,
    sukcesy,
    trudnosc: t,
    zdany: !porazkaWsparcia && (t > 0 ? sukcesy >= t : sukcesy > 0),
    przebicie: porazkaWsparcia ? 0 : Math.max(0, sukcesy - t),
    porazkaWsparcia: !!porazkaWsparcia,
    // Krytyczna porażka: żadnego sukcesu (zasady: „żadnego sukcesu”).
    krytycznaPorazka: sukcesy === 0,
    krytycznySukces: krytycznySukces && wyniki.length > 0 && zKosci === wyniki.length
  };
}

/**
 * Zmiana liczby kości rzuconej puli (wynik wpisany ręcznie). Mniej kości: znikają ostatnie. Więcej: dochodzą `nowe`,
 * wstawione przed kośćmi z Celowania, które muszą zostać na końcu puli (rules/celowanie.mjs → wynikiWobecCelu).
 * @param {number[]} wyniki
 * @param {number} kosci            ile kości ma być
 * @param {number[]} [nowe]         wyniki dorzuconych kości
 * @param {number} [zCelowania=0]   ile ostatnich kości pochodzi z Celowania
 * @returns {{wyniki: number[], zCelowania: number}}
 */
export function zmienLiczbeKosci(wyniki, kosci, nowe = [], zCelowania = 0) {
  const ile = Math.max(0, Math.floor(Number(kosci) || 0));
  if (ile <= wyniki.length) return { wyniki: wyniki.slice(0, ile), zCelowania: Math.max(0, zCelowania - (wyniki.length - ile)) };
  const koniec = wyniki.length - zCelowania;
  return { wyniki: [...wyniki.slice(0, koniec), ...nowe.slice(0, ile - wyniki.length), ...wyniki.slice(koniec)], zCelowania };
}

/**
 * Od którego wyniku liczyć skutki poprawionej Inkantacji: od najlepszego, jaki ta karta już miała.
 * @returns {{od: object, najlepsza: object, lepszy: boolean}}  `lepszy`: nowy wynik jest lepszy od wszystkich poprzednich
 */
export function doDokonczenia(najlepsza, przed, po) {
  const skrot = ({ sukcesy, trudnosc = null, zdany = false }) => ({ sukcesy, trudnosc, zdany: !!zdany });
  const od = najlepsza && najlepsza.sukcesy > przed.sukcesy ? { ...przed, ...najlepsza } : przed;
  const lepszy = po.sukcesy > od.sukcesy;
  return { od, najlepsza: skrot(lepszy ? po : od), lepszy };
}
