/**
 * Test ciągły (zasady, „Test Ciągły”; czysta logika, bez Foundry). Przedmiot „Test ciągły” na karcie zbiera sukcesy
 * kolejnych prób, aż dojdą do celu wyznaczonego przez MG. Pojedyncza próba nie ma Trudności i nie da się jej oblać:
 * liczą się wszystkie sukcesy. Karta czatu próby pamięta, ile dopisała (`doliczone`), więc Kość Heroizmu albo
 * Wsparcie po rzucie dopisuje tylko różnicę, a cofnięcie zdejmuje dokładnie tyle.
 */

const n = v => Math.max(0, Math.floor(Number(v) || 0));

/**
 * Suma po próbie.
 * @param {{suma: number, cel: number}} test  pola przedmiotu
 * @param {number} sukcesy  sukcesy próby (ujemne liczą się jak 0)
 * @returns {{suma: number, dodane: number, osiagniety: boolean}}
 */
export function postepCiaglego({ suma = 0, cel = 0 } = {}, sukcesy = 0) {
  const dodane = n(sukcesy);
  const nowa = n(suma) + dodane;
  return { suma: nowa, dodane, osiagniety: n(cel) > 0 && nowa >= n(cel) };
}

/**
 * Sukcesy karty zmieniły się po rzucie (Kość Heroizmu, Wsparcie): ile dopisać do przedmiotu (`roznica`, może być ujemna)
 * i ile karta ma teraz dopisane.
 * @param {number} doliczone  ile karta dopisała do tej pory
 * @param {number} sukcesyPo  sukcesy karty po zmianie
 * @returns {{doliczone: number, roznica: number}}
 */
export function doliczPoZmianie(doliczone, sukcesyPo) {
  const nowe = n(sukcesyPo);
  return { doliczone: nowe, roznica: nowe - n(doliczone) };
}

/**
 * Testy ciągłe postaci na ten test (klucz jak w walka/spor.mjs → kluczTestu: „u:wiedza”, „a:sila”).
 * @param {{id: string, name: string, type: string, system: object}[]} przedmioty
 * @param {string} klucz
 */
export const testyCiagleNa = (przedmioty, klucz) => [...przedmioty].filter(i => i.type === "ciagly" && i.system?.test === klucz);

/**
 * Stan karty czatu: suma razem z tą próbą, czy cel osiągnięty. Cofnięta próba i próba po „Zacznij od nowa” nic nie
 * dopisują.
 * @param {{sumaPrzed: number, doliczone: number, cel: number, cofniete?: boolean, odNowa?: boolean}} c  karta.ciagly
 */
export function stanKartyCiaglego(c = {}) {
  const dodane = c.cofniete || c.odNowa ? 0 : n(c.doliczone);
  const razem = c.odNowa ? 0 : n(c.sumaPrzed) + dodane;
  return { dodane, razem, osiagniety: n(c.cel) > 0 && razem >= n(c.cel) };
}
