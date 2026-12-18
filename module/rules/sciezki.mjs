/**
 * Zmiana jednego pola wewnątrz tablicy (np. „system.poziomy.3.opis”). Foundry zapisuje tablice tylko w całości,
 * a pola pominięte w zmianie zastępuje domyślnymi, więc zmianę trzeba najpierw złożyć z obecnymi danymi.
 * Bez globali Foundry (testy w Node).
 */
const obiekt = v => v !== null && typeof v === "object" && !Array.isArray(v);

/** Zmiany nałożone na dane: obiekty pole po polu, tablice po indeksach ({ 3: … }); nowa tablica zastępuje starą. */
export function scal(dane, zmiany) {
  if (!obiekt(zmiany) || dane === null || typeof dane !== "object") return zmiany;
  const wynik = Array.isArray(dane) ? [...dane] : { ...dane };
  for (const [k, v] of Object.entries(zmiany)) wynik[k] = scal(dane[k], v);
  return wynik;
}

/** Dane do `document.update()` dla jednego pola: gdy po drodze jest tablica, zwraca ją całą. */
export function zmianaPola(zrodlo, sciezka, wartosc) {
  const czesci = sciezka.split(".");
  let dane = zrodlo;
  for (let i = 0; i < czesci.length - 1; i++) {
    dane = dane?.[czesci[i]];
    if (!Array.isArray(dane)) continue;
    const zmiany = czesci.slice(i + 1).reduceRight((w, k) => ({ [k]: w }), wartosc);
    return { [czesci.slice(0, i + 1).join(".")]: scal(dane, zmiany) };
  }
  return { [sciezka]: wartosc };
}
