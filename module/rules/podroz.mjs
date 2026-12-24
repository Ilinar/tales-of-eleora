/**
 * Podróż i Zmęczenie (zasady, „Podróż”; czysta logika, bez Foundry). Liczby są w PODROZ (config.mjs).
 *
 * Za każde rozpoczęte 4 godziny podróży postać dostaje 1 punkt Zmęczenia; wierzchowiec zwalnia z niego pierwsze
 * 4 godziny, pojazd pierwsze 8 (woźnica jak na wierzchowcu). Szybsze tempo (Forsowny Marsz, Trucht, Bieg) to jeden
 * test Krzepy na całą podróż: każdy brakujący sukces to 1 punkt Zmęczenia ponad zwykłe. Zasada alternatywna: po
 * 8 godzinach i po każdych kolejnych rozpoczętych 4 nadwyżka Ciężaru znowu daje punkty Zmęczenia.
 * Punkty przyjmuje się zwykłym stanem Zmęczenia (Actor#zmienStan), więc sumują się z innymi źródłami, np. ze znacznikami
 * Wyczerpania (rules/wyczerpanie.mjs), a przy 5 punktach razem postać traci przytomność.
 */
import { PODROZ } from "../config.mjs";

const n = v => Math.max(0, Number(v) || 0);

/**
 * Zmęczenie z samej drogi: 1 punkt za każde rozpoczęte 4 godziny ponad godziny bez Zmęczenia.
 * @param {{godziny: number, bezZmeczenia?: number}} a
 */
export function zmeczeniePodrozy({ godziny, bezZmeczenia = 0 }) {
  return Math.ceil(Math.max(0, n(godziny) - n(bezZmeczenia)) / PODROZ.godzinNaPunkt);
}

/** Trudność testu Krzepy dla tempa (0: zwykłe tempo, bez testu). */
export const trudnoscTempa = tempo => PODROZ.tempa[tempo]?.trudnosc ?? 0;

/** Przybliżony dystans w km (5 km na godzinę, szybsze tempo więcej), zaokrąglony do 0,5 km. */
export function dystans(godziny, tempo = "zwykle") {
  const km = n(godziny) * PODROZ.kmNaGodzine * (PODROZ.tempa[tempo]?.mnoznik ?? 1);
  return Math.round(km * 2) / 2;
}

/**
 * Ile razy w tej podróży nalicza się Ciężar według zasady alternatywnej: po 8 godzinach, potem po każdych
 * rozpoczętych kolejnych 4.
 */
export function naliczeniaCiezaru(godziny) {
  const g = n(godziny);
  const { poGodzinach, coIle } = PODROZ.ciezar;
  return g < poGodzinach ? 0 : 1 + Math.ceil((g - poGodzinach) / coIle);
}

/**
 * Zmęczenie z Ciężaru (zasada alternatywna): każdy nadmiarowy punkt Ciężaru (rozpoczęty) przy każdym naliczeniu.
 * @param {{godziny: number, nadwyzka: number}} a  nadwyzka: Ciężar ponad Udźwig
 */
export function ciezarWPodrozy({ godziny, nadwyzka }) {
  return naliczeniaCiezaru(godziny) * Math.max(0, Math.ceil(n(nadwyzka) - 1e-9));
}

/** Brakujące sukcesy testu tempa: tyle punktów Zmęczenia ponad zwykłe. */
export const zmeczenieZTempa = (sukcesy, trudnosc) => Math.max(0, n(trudnosc) - n(sukcesy));

/**
 * Sposoby podróży do wyboru: cztery ogólne (pieszo, cudzy wierzchowiec, pojazd jako pasażer i jako woźnica) oraz
 * wierzchowce i pojazdy postaci, czyli przedmioty z polem `podroz` > 0. Pojazd z `podrozWoznica` > 0 ma osobną
 * pozycję dla woźnicy.
 * @param {{id: string, name: string, type: string, system: object}[]} przedmioty
 * @returns {{klucz: string, sposob: string, bezZmeczenia: number, nazwa?: string}[]}  `sposob`: klucz z PODROZ.sposoby;
 *   `nazwa`: nazwa przedmiotu (pozycje ogólne jej nie mają)
 */
export function sposobyPodrozy(przedmioty = []) {
  const wlasne = przedmioty.filter(i => i?.type === "przedmiot" && n(i.system?.podroz) > 0)
    .sort((a, b) => a.name.localeCompare(b.name, "pl"))
    .flatMap(i => {
      const woznica = n(i.system.podrozWoznica);
      const jazda = { klucz: i.id, sposob: woznica ? "pasazer" : "wierzchem", bezZmeczenia: n(i.system.podroz), nazwa: i.name };
      return woznica ? [jazda, { klucz: `${i.id}:woznica`, sposob: "woznica", bezZmeczenia: woznica, nazwa: i.name }] : [jazda];
    });
  const ogolne = Object.entries(PODROZ.sposoby).map(([sposob, bezZmeczenia]) => ({ klucz: sposob, sposob, bezZmeczenia }));
  return [...ogolne.slice(0, 1), ...wlasne, ...ogolne.slice(1)];
}

/**
 * Wynik podróży przed testem tempa: Zmęczenie z drogi i z Ciężaru, Trudność testu, dystans.
 * @param {{godziny: number, bezZmeczenia?: number, tempo?: string, nadwyzka?: number, liczCiezar?: boolean}} a
 * @returns {{godziny: number, droga: number, ciezar: number, zmeczenie: number, trudnosc: number, dystans: number}}
 *   `zmeczenie`: droga + Ciężar (bez brakujących sukcesów testu)
 */
export function podsumowaniePodrozy({ godziny, bezZmeczenia = 0, tempo = "zwykle", nadwyzka = 0, liczCiezar = false }) {
  const droga = zmeczeniePodrozy({ godziny, bezZmeczenia });
  const ciezar = liczCiezar ? ciezarWPodrozy({ godziny, nadwyzka }) : 0;
  return { godziny: n(godziny), droga, ciezar, zmeczenie: droga + ciezar, trudnosc: trudnoscTempa(tempo), dystans: dystans(godziny, tempo) };
}

/**
 * Zmęczenie do przyjęcia z karty testu tempa: z drogi i Ciężaru (pole karty `podroz.zmeczenie`) i brakujące sukcesy.
 * Liczy się przy kliknięciu, więc Kość Heroizmu wydana po rzucie zmniejsza wynik.
 * @param {{zmeczenie?: number}} podroz  pole karty
 * @param {{sukcesy: number, trudnosc: number}} ocena  ocena karty (ocenKarte)
 */
export const zmeczenieKarty = (podroz, { sukcesy, trudnosc }) => n(podroz?.zmeczenie) + zmeczenieZTempa(sukcesy, trudnosc);
