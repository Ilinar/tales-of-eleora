/** Szukanie na listach wyboru. Bez globali Foundry (używają tego testy w Node). */

/** Małe litery bez polskich znaków: „Groźba” → „grozba”. Ł nie rozkłada się przez NFD, więc zamieniamy je osobno. */
const uprosc = t => String(t ?? "").toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ł", "l");

/** Czy tekst zawiera wszystkie słowa frazy, w dowolnej kolejności. Pusta fraza pasuje do wszystkiego. */
export function pasujeDoFrazy(tekst, fraza) {
  const t = uprosc(tekst);
  return uprosc(fraza).split(/\s+/).every(slowo => t.includes(slowo));
}
