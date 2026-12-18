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
  const sukcesy = zKosci + dod;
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
