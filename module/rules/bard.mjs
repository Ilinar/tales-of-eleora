/**
 * Bard (docs/MAGIA-PROJEKT.md, „Bard”): Pieśni Barda i premia Instrumentu do Koncentracji. Czyste funkcje bez globali
 * Foundry (testy w Node).
 *
 * „Pieśni Barda to specjalne akcje inkantacji działające jak akcja Skupienia Mocy. Aby inkantować Pieśń Barda, wykonaj
 * test Występów o trudności danej Pieśni – za każde Przebicie trudności otrzymujesz Wzmocnienie.” Udana Pieśń skupia
 * Moc emocji z pola `skupia` i z `zaWzmocnienie` za każde Wzmocnienie; nieudana nic nie skupia i nie wywołuje Wybuchu
 * Mocy (pytanie 28 do autora).
 */
import { EMOCJE_PODSTAWOWE, ZDOLNOSCI_BARDA } from "../config.mjs";
import { normalizuj } from "./arkana.mjs";
import { dzialaPrzedmiot } from "./atuty.mjs";
import { mocEmocji } from "./emocje.mjs";

const n = v => Math.max(0, Math.trunc(Number(v) || 0));

/**
 * Wynik Pieśni Barda.
 * @param {number} sukcesy
 * @param {number} trudnosc  Trudność testu (zwykle Trudność Pieśni)
 * @param {{skupia?: object, zaWzmocnienie?: object}} piesn  punkty emocji: za samą Pieśń i za każde Wzmocnienie
 * @param {{darmowe?: number}} [o]  darmowe Wzmocnienia (Mistrzostwo Pieśni), tylko przy udanej Pieśni
 * @returns {{udana: boolean, przebicia: number, wzmocnienia: number, punkty: object}}  `punkty`: Moc, którą Pieśń
 *   skupia w każdej emocji podstawowej
 */
export function piesn(sukcesy, trudnosc, { skupia = {}, zaWzmocnienie = {} } = {}, { darmowe = 0 } = {}) {
  const s = n(sukcesy), t = n(trudnosc);
  const udana = s > 0 && s >= t;
  const przebicia = udana ? s - t : 0;
  const wzmocnienia = udana ? przebicia + n(darmowe) : 0;
  const punkty = Object.fromEntries(EMOCJE_PODSTAWOWE.map(k => [k, udana ? n(skupia?.[k]) + n(zaWzmocnienie?.[k]) * wzmocnienia : 0]));
  return { udana, przebicia, wzmocnienia, punkty };
}

/** Moc emocji po Pieśni: punkty dochodzą do skupionej Mocy. */
export function dodajMoc(emocje, punkty = {}) {
  const wynik = mocEmocji(emocje);
  for (const k of EMOCJE_PODSTAWOWE) wynik[k] += n(punkty[k]);
  return wynik;
}

/** Emocje, które Pieśń skupia (sama albo za Wzmocnienia), w kolejności EMOCJE_PODSTAWOWE. */
export const emocjePiesni = ({ skupia = {}, zaWzmocnienie = {} } = {}) =>
  EMOCJE_PODSTAWOWE.filter(k => n(skupia?.[k]) > 0 || n(zaWzmocnienie?.[k]) > 0);

/**
 * Czy karta Pieśni ma co nałożyć: przy 0 Wzmocnień tylko części efektu bez `rosnie` (np. Szał Pieśni o Spaleniu
 * Siłacza); Pieśń, która daje wyłącznie premię za Wzmocnienia, bez nich nie ma ramki „Nałóż”.
 * @param {{efekty?: object[], stany?: object[], obrazenia?: object[]}} czasowy
 * @param {number} wzmocnienia
 */
export function cosDoNalozenia(czasowy = {}, wzmocnienia = 0) {
  const czesci = [...(czasowy?.efekty ?? []), ...(czasowy?.stany ?? []), ...(czasowy?.obrazenia ?? [])];
  if (!czesci.length) return false;
  return n(wzmocnienia) > 0 || czesci.some(c => !c.rosnie);
}

/** Wartość efektów `pula: wystepy` przedmiotu albo atutu (premia Instrumentu do Występów). */
const premiaWystepow = system => (system?.efekty ?? [])
  .filter(e => e.rodzaj === "pula" && e.cel === "wystepy")
  .reduce((s, e) => s + (Number(e.wartosc) || 0), 0);

/**
 * Premia Instrumentu do Koncentracji (Bard, Muzyka Duszy: „Możesz dodać bonus wynikający z Instrumentu do swojej
 * Koncentracji”). Instrumentem jest noszony przedmiot (nie w schowku), który daje kości do Występów (Instrument Prosty
 * 1, Zaawansowany 2), a z atutem Pieśniarz także głos (Instrument Prosty). Liczy się najlepszy Instrument, bo Bard gra
 * na jednym naraz. Bez zdolności Muzyka Duszy: 0.
 * @param {{type: string, name: string, system: object}[]} przedmioty  przedmioty postaci
 * @returns {{wartosc: number, zrodlo: string}}  `zrodlo`: nazwa Instrumentu, z którego jest premia
 */
export function premiaInstrumentu(przedmioty = []) {
  const lista = [...przedmioty];
  const ma = nazwa => i => normalizuj(i.name) === normalizuj(nazwa) && i.system?.aktywna !== false;
  if (!lista.some(i => i.type === "zdolnosc" && ma(ZDOLNOSCI_BARDA.muzykaDuszy)(i))) return { wartosc: 0, zrodlo: "" };
  const instrumenty = [
    ...lista.filter(i => i.type === "przedmiot" && dzialaPrzedmiot(i.system ?? {})),
    ...lista.filter(i => i.type === "cecha" && ma(ZDOLNOSCI_BARDA.glos)(i))
  ].map(i => ({ wartosc: premiaWystepow(i.system), zrodlo: i.name })).filter(x => x.wartosc > 0);
  return instrumenty.reduce((a, x) => (x.wartosc > a.wartosc ? x : a), { wartosc: 0, zrodlo: "" });
}
