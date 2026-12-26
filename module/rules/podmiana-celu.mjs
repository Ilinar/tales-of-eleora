/** Podmiana celu na karcie ataku albo testu spornego, bez nowego rzutu. Bez globali Foundry. */
import { listaNakladania } from "./efekty-czasowe.mjs";

const celeKarty = karta => (karta?.atak ?? karta?.spor)?.cele ?? [];
const nazwy = cele => cele.map(c => c.nazwa).join(", ");

/**
 * Numery celów, które można podmienić. Nie można celu, któremu zadano już obrażenia, nałożono stan albo użyto przy nim
 * innego przycisku (najpierw trzeba to cofnąć), ani postaci na linii strzału (wynika z położenia żetonów).
 * @param {string[]} nalozono  zapisy „już nałożono” z wiadomości (rules/efekty-czasowe.mjs → kluczNalozenia)
 */
export const mozliwePodmiany = (karta, nalozono = []) => celeKarty(karta)
  .flatMap((c, i) => c.linia || Object.values(c.zastosowano ?? {}).some(Boolean) || nalozono.some(k => k.split("|").at(-1).split(/[#@]/)[0] === c.aktor) ? [] : [i]);

/**
 * Wstaw `nowy` w miejsce celu nr `i`: wynik rzutu zostaje, obrona starego celu znika, a podtytuł z nazwami celów
 * i przyciski „Nałóż” wskazują nowy cel. Zmienia podaną kartę.
 * @returns {boolean} czy podmieniono
 */
export function podmienCel(karta, i, nowy, nalozono = []) {
  const cele = celeKarty(karta);
  if (!mozliwePodmiany(karta, nalozono).includes(i) || cele.some(c => c.aktor === nowy.aktor)) return false;
  const stary = cele[i];
  const podtytul = karta.podtytul === nazwy(cele);
  cele[i] = nowy;
  if (podtytul) karta.podtytul = nazwy(cele);
  for (const n of listaNakladania(karta.nakladanie)) {
    const k = (n.cele ?? []).findIndex(c => c.aktor === stary.aktor);
    if (k < 0) continue;
    if (n.cele.some(c => c.aktor === nowy.aktor)) n.cele.splice(k, 1);
    else n.cele[k] = { aktor: nowy.aktor, nazwa: nowy.nazwa };
  }
  return true;
}
