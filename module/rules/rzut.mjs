/**
 * Rzut preparatem (Oliwa, Pył, Petarda): test Ataku Alchemią w przeciwnika (spór z Obroną) albo w miejsce
 * (Trudność 4), zasięg 10 m. Każdy brakujący sukces przesuwa preparat o 1 m w kierunku z rzutu 1k8.
 * Zdolności Piromana i Sapera (skrypty z config.SKRYPTY_ATUTOW) zmieniają broń rzutu i karta ataku liczy skutek.
 * Czyste funkcje; użycie: walka/preparaty.mjs.
 */

/** Rodzaje receptur z przyciskiem „Rzuć” w panelu Alchemii. */
export const PREPARATY_DO_RZUTU = ["oliwa", "pyl", "petarda"];
/** Zasięg rzutu preparatem w metrach. */
export const ZASIEG_RZUTU = 10;
/** Trudność rzutu w miejsce. */
export const TRUDNOSC_RZUTU = 4;
/** Przesunięcie preparatu w metrach za każdy brakujący sukces. */
export const METRY_ZA_BRAK = 1;
/**
 * Kierunki z rzutu 1k8 (klucze lang EL.Rzut.kierunek.*). Strona zasad nie mówi, która ścianka to który kierunek:
 * 1 to północ (góra mapy), dalej zgodnie z ruchem wskazówek zegara.
 */
export const KIERUNKI_K8 = ["n", "ne", "e", "se", "s", "sw", "w", "nw"];
/** Fala Gorąca (Piroman): 1 poziom Podpalenia za tyle przebić w trafieniu Oliwą. */
export const PRZEBIC_FALI_GORACA = 2;
/** Więcej Prochu (Saper): tyle Obrażeń Fizycznych więcej przy trafieniu Petardą. */
export const PREMIA_WIECEJ_PROCHU = 2;
/** Pełna Moc (Saper): Petardy przebijają tyle punktów Pancerza. */
export const PENETRACJA_PELNEJ_MOCY = 1;
/** Akademia Wojenna w Żagwi: tyle Obrażeń Fizycznych bez Pancerza przy wybuchu preparatu. */
export const OBRAZENIA_AKADEMII = 1;

const n = v => Number(v) || 0;
const ma = (skrypty, nazwa) => (skrypty ?? []).find(s => s?.skrypt === nazwa) ?? null;

/**
 * Odchylenie preparatu po rzucie: brakujące sukcesy do `potrzeba` (Trudność albo wynik Obrony), metry i kierunek.
 * @param {number} sukcesy  sukcesy rzutu
 * @param {number} potrzeba  ile trzeba było
 * @param {number} k8  wynik 1k8
 * @returns {{brak: number, metry: number, kierunek: string|null}}  `kierunek` null, gdy preparat trafił
 */
export function odchyleniePreparatu(sukcesy, potrzeba, k8) {
  const brak = Math.max(0, n(potrzeba) - n(sukcesy));
  if (!brak) return { brak: 0, metry: 0, kierunek: null };
  const i = ((Math.floor(n(k8)) - 1) % 8 + 8) % 8;
  return { brak, metry: brak * METRY_ZA_BRAK, kierunek: KIERUNKI_K8[i] };
}

/**
 * Dane „broni” rzutu preparatem dla okna i karty ataku (walka/atak.mjs przyjmuje je jak przedmiot broni).
 * - Rzut: broń dystansowa, zasięg 10 m, bez obrażeń; Przebicia nie zadają obrażeń.
 * - Podpalenie (Piroman): Oliwa z ręki, wręcz; każde Przebicie to 1 Obrażenie Fizyczne.
 * - Pełna Moc (Saper): Petarda przebija 1 punkt Pancerza.
 * - Akademia Wojenna w Żagwi (atut, skrypt `akademiaZagwi`): trafienie zadaje 1 Obrażenie Fizyczne bez Pancerza.
 * @param {{rodzaj: string, skrypty?: object[], podpalenie?: boolean}} o  `skrypty`: system.skrypty postaci
 * @returns {object}  pola jak w system broni oraz `rzut` (opis dla karty ataku: rodzaj, przebicia, akademia, zrodla)
 */
export function bronRzutu({ rodzaj, skrypty = [], podpalenie = false }) {
  const pelnaMoc = rodzaj === "petarda" ? ma(skrypty, "pelnaMoc") : null;
  const akademia = ma(skrypty, "akademiaZagwi");
  return {
    obrazenia: 0, obrazeniaAtrybut: "", typ: "fizyczne", drugiTyp: "", drugieObrazenia: 0, rodzaje: [],
    penetracja: pelnaMoc ? PENETRACJA_PELNEJ_MOCY : 0, progStanu: 0, poziomStanu: 0, nadwyzkaPenetracji: 0, bezParowania: false,
    przeladowanie: 0, amunicja: 0, modStaly: 0, modyfikatory: [], bezBroni: false, improwizowana: false, naturalna: false,
    umiejetnosc: "alchemia", atrybut: "intelekt",
    kategoria: podpalenie ? "lekka" : "dystansowa", zasieg: podpalenie ? "1" : String(ZASIEG_RZUTU),
    rzut: {
      rodzaj, przebicia: !!podpalenie,
      ...(akademia ? { akademia: OBRAZENIA_AKADEMII, akademiaZrodlo: akademia.zrodlo ?? "" } : {}),
      ...(pelnaMoc ? { pelnaMoc: pelnaMoc.zrodlo ?? "" } : {})
    }
  };
}

/**
 * Efekty nakładane zdolności Piromana po trafieniu Oliwą (przyciski „Nałóż” na karcie ataku, tylko trafieni):
 * Fala Gorąca (1 poziom Podpalenia za każde 2 Przebicia, rośnie z kartą) i Wybuch Ognia (efekt oliwy drugi raz).
 * @param {object|null} oliwa  dane nakładania receptury (walka/efekty-czasowe.mjs → daneNakladania)
 * @param {object[]} skrypty
 * @returns {object[]}  dodatkowe dane nakładania (bez pól aktora: uzupełnia je wołający)
 */
export function nakladaniePiromana(oliwa, skrypty = []) {
  const wynik = [];
  const fala = ma(skrypty, "falaGoraca");
  if (fala) {
    wynik.push({ nazwa: fala.zrodlo || "Fala Gorąca", klucz: `falaGoraca:${oliwa?.klucz ?? ""}`, tury: 0, koniec: "turaCelu",
      coIle: PRZEBIC_FALI_GORACA, efekty: [], stany: [{ stan: "podpalenie", poziom: 1, rosnie: true }] });
  }
  const wybuch = ma(skrypty, "wybuchOgnia");
  if (wybuch && oliwa) wynik.push({ ...oliwa, nazwa: `${wybuch.zrodlo || "Wybuch Ognia"}: ${oliwa.nazwa}`, klucz: `wybuchOgnia:${oliwa.klucz}` });
  return wynik;
}
