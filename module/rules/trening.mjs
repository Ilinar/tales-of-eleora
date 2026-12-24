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
 * Cele Treningu do okna: atrybuty i umiejętności z następnym poziomem, jego kosztem i zebraną zniżką. Poziom, który
 * postać dostanie za darmo (startowy), odpada.
 * @param {object} o
 * @param {Record<string, {wartosc: number}>} o.atrybuty
 * @param {Record<string, {poziom: number}>} o.umiejetnosci
 * @param {object[]} [o.efekty]    efekty atutów (zmiany kosztu)
 * @param {Record<string, number>} [o.startowe]
 * @param {object[]} [o.treningi]  flaga `treningi`
 * @returns {{rodzaj: string, klucz: string, obecny: number, poziom: number, koszt: number, zebrane: number, limit: number}[]}
 */
export function celeTreningu({ atrybuty = {}, umiejetnosci = {}, efekty = [], startowe = {}, treningi = [] } = {}) {
  const zmiany = zmianyKosztu(efekty);
  const cel = (rodzaj, klucz, obecny) => {
    const poziom = liczba(obecny) + 1;
    const koszt = kosztNastepnegoPoziomu(rodzaj, klucz, obecny, { zmiany, startowy: startowe[klucz] });
    const limit = limitZnizki(koszt);
    return { rodzaj, klucz, obecny: liczba(obecny), poziom, koszt, limit,
      zebrane: Math.min(limit, zebranaZnizka(treningi, { rodzaj, klucz, poziom })) };
  };
  return [
    ...Object.entries(atrybuty).map(([k, a]) => cel("atrybut", k, a?.wartosc)),
    ...Object.entries(umiejetnosci).map(([k, u]) => cel("umiejetnosc", k, u?.poziom))
  ].filter(c => c.koszt > 0);
}
