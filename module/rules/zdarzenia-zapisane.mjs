/**
 * Warunki i liczniki z zapisanych zdarzeń, które nie mieszczą się w samej pamięci walki: Gniew Morza (Szał do rundy
 * bez ataku), Prószenie (co czwarta garść ubywa Pyłu), Odrzucenie (Pchnięcie na wszystkie pola wokół), Miraż (droga
 * przez pole sojusznika). Czyste funkcje;
 * Foundry jest w walka/zdarzenia-zapisane.mjs.
 */
import { SYSTEM_ID } from "../config.mjs";
import { sasiaduja, naTymPolu } from "./polozenie.mjs";

const n = v => Number(v) || 0;

/** Klucz efektu Gniewu Morza na postaci (jeden naraz) i skrypt, dzięki któremu postać zapisuje swoje ataki. */
export const KLUCZ_GNIEWU_MORZA = "gniewMorza";

/**
 * Wpis efektu Gniewu Morza: Szał bez limitu tur, a we fladze runda i liczba ataków postaci w tej walce z chwili
 * zapisu (początek jej tury albo użycie reakcji). `poTurze`: reakcja użyta, gdy postać miała już turę w tej rundzie,
 * więc najbliższa jej tura jeszcze nie kończy Gniewu (postać musi mieć okazję zaatakować).
 * @param {{nazwa: string, zrodlo: string, img?: string, runda: number, ataki: number, poTurze?: boolean}} d
 */
export function efektGniewuMorza({ nazwa, zrodlo, img = "", runda, ataki, poTurze = false }) {
  return {
    name: nazwa, type: "efekt", ...(img ? { img } : {}),
    system: { efekty: [], stany: [{ stan: "szal", poziom: 1 }], tury: 0, swiezy: false, zrodlo, klucz: KLUCZ_GNIEWU_MORZA,
      aktywna: true, koniec: "turaCelu", uzywajacy: "", jednorazowy: "", trwaDo: "", trwaZeStanem: "", skrypty: [KLUCZ_GNIEWU_MORZA] },
    flags: { [SYSTEM_ID]: { gniewMorza: { runda: n(runda), ataki: n(ataki), ...(poTurze ? { poTurze: true } : {}) } } }
  };
}

/**
 * Czy Gniew Morza mija na początku tury postaci: od zapisu minęła runda (inny numer rundy), a liczba jej ataków w tej
 * walce się nie zmieniła. Inaczej zapis przesuwa się na tę turę. Zapis z `poTurze` (reakcja po własnej turze) nie mija
 * w najbliższej turze, tylko się na nią przesuwa.
 * @param {{runda: number, ataki: number, poTurze?: boolean}} zapis  z flagi efektu
 * @param {{runda: number, ataki: number}} teraz
 */
export const gniewMorzaMija = (zapis, teraz) => !zapis?.poTurze && n(teraz?.runda) > n(zapis?.runda) && n(teraz?.ataki) <= n(zapis?.ataki);

/** Co ile Prószeń ubywa 1 sztuki Pyłu (Mazari, Motyl 3). */
export const PROSZENIE_CO_ILE = 4;

/**
 * Garść Pyłu z Prószenia: licznik rośnie o 1, a co `coIle` użycie ubywa 1 sztuki Pyłu (nie poniżej 0).
 * @returns {{licznik: number, ilosc: number, ubylo: boolean}}
 */
export function poGarsci(licznik, ilosc, coIle = PROSZENIE_CO_ILE) {
  const nowy = n(licznik) + 1;
  const ubylo = nowy % Math.max(1, n(coIle)) === 0 && n(ilosc) > 0;
  return { licznik: nowy, ilosc: ubylo ? n(ilosc) - 1 : n(ilosc), ubylo };
}

/**
 * Żetony na polach wokół postaci (Odrzucenie: Pchnięcie po Przygotowaniu działa na wszystkie pola dookoła).
 * @param {object} A  prostokąt żetonu postaci (rules/polozenie.mjs)
 * @param {{P: object}[]} zetony
 * @param {object} siatka
 */
export const celeOdrzucenia = (A, zetony = [], siatka) => zetony.filter(z => sasiaduja(A, z.P, siatka));

/**
 * Żetony, przez których pole prowadzi droga (bez pola startu): Miraż (Przemknięcie przez pole sojusznika).
 * @param {object[]} pola  pola drogi (prostokąty, rules/polozenie.mjs)
 * @param {object[]} inne  prostokąty innych żetonów
 * @returns {number[]}  indeksy w `inne`
 */
export function przemykaniNaDrodze(pola = [], inne = [], siatka = {}) {
  const droga = pola.slice(1);
  return inne.flatMap((p, i) => droga.some(q => naTymPolu(q, p, siatka)) ? [i] : []);
}

/**
 * Sojusznicy, za których Miraż jeszcze się należy w tej rundzie (raz na rundę za jednego sojusznika). `zapis`: ostatni
 * zapis z pamięci walki ({runda, cele}), `runda`: klucz bieżącej rundy.
 * @returns {{nowi: string[], zapis: {runda: string, cele: string[]}}}
 */
export function nowiDlaMirazu(zapis, runda, uuidy = []) {
  const byli = zapis?.runda === runda ? zapis.cele ?? [] : [];
  const nowi = [...new Set(uuidy)].filter(u => !byli.includes(u));
  return { nowi, zapis: { runda, cele: [...byli, ...nowi] } };
}
