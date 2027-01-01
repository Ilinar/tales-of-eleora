/**
 * Wykup poziomu za PD: umiejętność, atrybut albo typ o 1 poziom wyżej (czysta logika, bez Foundry). Wydane PD karta liczy
 * z poziomów (rules/rozwoj.mjs → kosztPostaci), więc zakup tylko podnosi poziom, a lista `system.pd.zakupy` jest zapisem,
 * co i za ile kupiono. Do sumy wydanych PD dochodzi z niej tylko ręczna zmiana kosztu (`korekta`). Cenę zmniejsza zniżka z Treningu (rules/trening.mjs).
 */
import { MNOZNIK_TYPU, kosztPoziomuTypu, limitDarmowego } from "./rozwoj.mjs";
import { celeTreningu, pdNaPoziom } from "./trening.mjs";

/** Najwyższy poziom typu. */
export const MAX_POZIOM_TYPU = 10;

const n = v => Math.max(0, Math.floor(Number(v) || 0));
const lista = v => (Array.isArray(v) ? v : []);

/**
 * Wszystko, co postać może teraz kupić, z ceną.
 * @param {object} o  jak w celeTreningu, a do tego:
 * @param {{id: string, nazwa: string, poziom: number}[]} [o.typy]
 * @param {number} [o.mnoznik]  mnożnik kosztu poziomu typu (ustawienie świata)
 * @returns {{rodzaj: "umiejetnosc"|"atrybut"|"typ", klucz: string, nazwa?: string, obecny: number, poziom: number, koszt: number,
 *   znizka: number, limit: number, cena: number, brakuje: number, ponad: number}[]}  `brakuje`: ile wolnych PD brakuje;
 *   `ponad`: limit umiejętności z atrybutu, gdy zakup go przekroczy, inaczej 0
 */
export function opcjeWykupu({ atrybuty = {}, umiejetnosci = {}, efekty = [], startowe = {}, treningi = [], wolne = 0, typy = [], mnoznik = MNOZNIK_TYPU } = {}) {
  const pozycja = ({ rodzaj, klucz, nazwa, obecny, poziom, koszt, zebrane = 0, limit = 0 }) => {
    const z = rodzaj === "umiejetnosc" ? limitDarmowego(klucz, obecny, atrybuty) : null;
    return { rodzaj, klucz, ...(nazwa ? { nazwa } : {}), obecny, poziom, koszt, znizka: zebrane, limit,
      ...pdNaPoziom({ koszt, zebrane, wolne }), ponad: z?.ponad ? z.limit : 0 };
  };
  return [
    ...celeTreningu({ atrybuty, umiejetnosci, efekty, startowe, treningi }).map(pozycja),
    ...lista(typy).filter(t => n(t.poziom) < MAX_POZIOM_TYPU).map(t => pozycja({ rodzaj: "typ", klucz: t.id, nazwa: t.nazwa,
      obecny: n(t.poziom), poziom: n(t.poziom) + 1, koszt: kosztPoziomuTypu(n(t.poziom) + 1, mnoznik) }))
  ];
}

/** Zebrane zniżki, które czekają na wykup: pozycje z opcjeWykupu ze zniżką. */
export const zebraneZnizki = opcje => opcje.filter(o => o.znizka > 0);

/** Wpis listy „Wykupione poziomy”. */
export const wpisZakupu = (opcja, { id, nazwa }) => ({ id, rodzaj: opcja.rodzaj, klucz: opcja.klucz, nazwa: nazwa ?? opcja.nazwa ?? "",
  poziom: opcja.poziom, cena: opcja.cena, znizka: opcja.znizka });

/** Koszt zakupu po ręcznej zmianie. Nie schodzi poniżej 0, także gdy później doszła zniżka z Treningu. */
export const kosztZakupu = zakup => Math.max(0, n(zakup.cena) + (Number(zakup.korekta) || 0));

/** Wpis z kosztem wpisanym ręcznie: zapisuje się tylko różnica, bo resztę karta liczy z poziomu. */
export const zmienKoszt = (zakup, koszt) => ({ ...zakup, korekta: n(koszt) - n(zakup.cena) });

/**
 * O ile ręcznie zmienione koszty zmieniają wydane PD. Liczą się tylko poziomy, które postać nadal ma, a poziom kupiony
 * drugi raz (po ręcznym obniżeniu) tylko z ostatniego wpisu.
 * @param {object[]} zakupy
 * @param {(zakup: object) => number|null|undefined} obecny  poziom postaci w tym, co kupiono
 */
export function sumaKorekt(zakupy, obecny) {
  const ostatnie = new Map(lista(zakupy).map(z => [`${z.rodzaj}|${z.klucz}|${n(z.poziom)}`, z]));
  return [...ostatnie.values()].filter(z => cofniecieZakupu(z, obecny(z)) !== "wpis")
    .reduce((suma, z) => suma + kosztZakupu(z) - n(z.cena), 0);
}

/**
 * Zniżka z Treningu zapisana albo cofnięta (`ile` ujemne) po zakupie zmienia wydane PD, więc wpis zakupu dostaje nową
 * cenę i zniżkę. Null: tego poziomu nie ma na liście.
 */
export function poprawZakup(zakupy, { rodzaj, klucz, poziom }, ile) {
  const tenSam = z => z.rodzaj === rodzaj && z.klucz === klucz && n(z.poziom) === n(poziom);
  const o = Number(ile) || 0;
  if (!o || !lista(zakupy).some(tenSam)) return null;
  return lista(zakupy).map(z => (tenSam(z) ? { ...z, znizka: n(z.znizka) + o, cena: n(z.cena) - o } : z));
}

/**
 * Co zrobić przy cofaniu zakupu: „obniz” (postać ma dokładnie kupiony poziom), „wpis” (poziomu już nie ma, znika sam
 * wpis) albo „wyzszy” (postać ma wyższy poziom: najpierw trzeba cofnąć tamten).
 * @param {{poziom: number}} zakup
 * @param {number|null|undefined} obecny  poziom postaci; brak: przedmiot typu usunięto
 */
export function cofniecieZakupu(zakup, obecny) {
  if (obecny === null || obecny === undefined || n(obecny) < n(zakup.poziom)) return "wpis";
  return n(obecny) === n(zakup.poziom) ? "obniz" : "wyzszy";
}
