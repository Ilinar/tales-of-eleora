/**
 * Trening w Oknie (zasady, „Czas wolny (Okna)” → „Trening”): za każdy sukces testu rozwijanej umiejętności albo
 * atrybutu koszt następnego poziomu maleje o 1 PD, przy 0 sukcesów trening się nie udaje, a koszt nie spada poniżej
 * połowy. Zebrane zniżki leżą we fladze postaci `treningi` (rozwoj.mjs → FLAGA_TRENINGI), a koszt PD zmniejsza
 * rozwoj.mjs → rabatyTreningu, dopiero gdy postać ma ten poziom. Okno i karta czatu: walka/okno.mjs, czat/karty.mjs.
 * Bez globali Foundry (używają tego testy w Node).
 */
import { kosztNastepnegoPoziomu, limitZnizki, zmianyKosztu } from "./rozwoj.mjs";

const liczba = v => Number(v) || 0;
const lista = treningi => (Array.isArray(treningi) ? treningi : []);
const tenSam = (t, { rodzaj, klucz, poziom }) => t?.rodzaj === rodzaj && t?.klucz === klucz && liczba(t?.poziom) === liczba(poziom);

/**
 * Zniżka z jednego treningu.
 * @param {{koszt: number, dotychczas?: number, sukcesy: number}} o  koszt poziomu, zniżka zebrana wcześniej, sukcesy testu
 * @returns {{udany: boolean, ile: number, razem: number, limit: number}}  `ile`: zniżka z tego treningu (przycięta do
 *   limitu), `razem`: zebrana po nim
 */
export function znizkaTreningu({ koszt, dotychczas = 0, sukcesy }) {
  const limit = limitZnizki(koszt);
  const przed = Math.min(limit, Math.max(0, liczba(dotychczas)));
  const s = Math.max(0, liczba(sukcesy));
  if (!s) return { udany: false, ile: 0, razem: przed, limit };
  const razem = Math.min(limit, przed + s);
  return { udany: true, ile: razem - przed, razem, limit };
}

/** Zniżka zebrana na ten poziom (flaga `treningi`). */
export const zebranaZnizka = (treningi, cel) => lista(treningi).filter(t => tenSam(t, cel)).reduce((a, t) => a + Math.max(0, liczba(t.pd)), 0);

/**
 * Flaga `treningi` po dopisaniu (albo odjęciu, `ile` < 0) zniżki: jeden wpis na cel i poziom, wpis z zerem znika.
 * @param {object[]} treningi
 * @param {{rodzaj: string, klucz: string, poziom: number}} cel
 * @param {number} ile
 * @returns {object[]}
 */
export function dopiszZnizke(treningi, cel, ile) {
  const pd = Math.max(0, zebranaZnizka(treningi, cel) + liczba(ile));
  const reszta = lista(treningi).filter(t => !tenSam(t, cel));
  return pd ? [...reszta, { rodzaj: cel.rodzaj, klucz: cel.klucz, poziom: liczba(cel.poziom), pd }] : reszta;
}

/**
 * Stary (skrypt `dwaTreningi`): nauka umiejętności, której postać nie ma, wymaga dwóch udanych akcji Treningu. Wcześniejszy
 * udany trening widać po zapisanej zniżce na ten poziom.
 * @param {{poziom: number, udany: boolean, dotychczas?: number}} o  trenowany poziom, wynik testu, zniżka zapisana wcześniej
 * @returns {""|"pierwszy"|"kolejny"}  "": zasada nie dotyczy tego treningu albo trening się nie udał
 */
export function treningNauki({ poziom, udany, dotychczas = 0 }) {
  if (liczba(poziom) !== 1 || !udany) return "";
  return liczba(dotychczas) > 0 ? "kolejny" : "pierwszy";
}

/**
 * PD na trenowany poziom (zasady: „podczas ostatniej akcji treningu gracz musi już mieć ich odpowiednią liczbę”):
 * cena poziomu po zebranej zniżce i ile PD brakuje do niej postaci. System tylko ostrzega.
 * @param {{koszt: number, zebrane?: number, wolne: number}} o  koszt poziomu, zebrana zniżka, wolne PD postaci
 * @returns {{cena: number, brakuje: number}}
 */
export function pdNaPoziom({ koszt, zebrane = 0, wolne }) {
  const cena = Math.max(0, liczba(koszt) - Math.max(0, liczba(zebrane)));
  return { cena, brakuje: Math.max(0, cena - liczba(wolne)) };
}

/**
 * Cele Treningu do okna: atrybuty i umiejętności z następnym poziomem, jego kosztem, zebraną zniżką i PD, których
 * brakuje na ten poziom (`brakuje`, liczone tylko z podanym `wolne`: wolne PD postaci). Poziom, który postać dostanie
 * za darmo (startowy), odpada.
 * @param {object} o
 * @param {Record<string, {wartosc: number}>} o.atrybuty
 * @param {Record<string, {poziom: number}>} o.umiejetnosci
 * @param {object[]} [o.efekty]    efekty atutów (zmiany kosztu)
 * @param {Record<string, number>} [o.startowe]
 * @param {object[]} [o.treningi]  flaga `treningi`
 * @param {number|null} [o.wolne]  wolne PD postaci (system.pd.wartosc); null: bez sprawdzania
 * @returns {{rodzaj: string, klucz: string, obecny: number, poziom: number, koszt: number, zebrane: number, limit: number, brakuje: number}[]}
 */
export function celeTreningu({ atrybuty = {}, umiejetnosci = {}, efekty = [], startowe = {}, treningi = [], wolne = null } = {}) {
  const zmiany = zmianyKosztu(efekty);
  const cel = (rodzaj, klucz, obecny) => {
    const poziom = liczba(obecny) + 1;
    const koszt = kosztNastepnegoPoziomu(rodzaj, klucz, obecny, { zmiany, startowy: startowe[klucz] });
    const limit = limitZnizki(koszt);
    const zebrane = Math.min(limit, zebranaZnizka(treningi, { rodzaj, klucz, poziom }));
    return { rodzaj, klucz, obecny: liczba(obecny), poziom, koszt, limit, zebrane,
      brakuje: wolne === null ? 0 : pdNaPoziom({ koszt, zebrane, wolne }).brakuje };
  };
  return [
    ...Object.entries(atrybuty).map(([k, a]) => cel("atrybut", k, a?.wartosc)),
    ...Object.entries(umiejetnosci).map(([k, u]) => cel("umiejetnosc", k, u?.poziom))
  ].filter(c => c.koszt > 0);
}
