/**
 * Kości Heroizmu: zwykłe (najwyżej tyle, ile Woli) i kości na sesję poza tym limitem z atutów (`statystyka: heroizmSesji`,
 * Szczęściarz). Łzy Svara to także kości Heroizmu poza limitem, jak Kości Brawury: wydaje się je z tego samego licznika
 * Łez co warianty Łez (`wydajZasob(…, "lza")`; odpowiedzi graczy, gracze 12 i 35, docs/ODPOWIEDZI-GRACZY.md).
 * Bez globali Foundry.
 */
import { NAZWA_LZY_SVARA, ZASOBY } from "../config.mjs";

/**
 * Z której puli wydać Kość Heroizmu: najpierw kość na sesję (przepada z końcem sesji), potem zwykłe.
 * Kości na sesję liczą się najwyżej do `sesjiMax` (bez atutu przepadają).
 * @param {{wartosc?: number, sesji?: number, sesjiMax?: number}} heroizm  dane postaci (system.heroizm)
 * @returns {{pole: string, wartosc: number}|null}  pole do zmiany i nowa wartość; null = brak kości
 */
export function wydajHeroizm({ wartosc = 0, sesji = 0, sesjiMax = Infinity } = {}) {
  const naSesje = Math.min(Number(sesji) || 0, Number(sesjiMax ?? Infinity) || 0);
  if (naSesje > 0) return { pole: "system.heroizm.sesji", wartosc: naSesje - 1 };
  if ((Number(wartosc) || 0) > 0) return { pole: "system.heroizm.wartosc", wartosc: wartosc - 1 };
  return null;
}

/**
 * Ile Łez Svara ma postać: suma sztuk przedmiotów o nazwie `NAZWA_LZY_SVARA` (Bereg dokupuje je za Gryfy).
 * @param {{name: string, type: string, system?: {ilosc?: number}}[]} items  przedmioty aktora
 */
export function liczbaLez(items = []) {
  return [...items].filter(i => i.type === "przedmiot" && i.name?.trim() === NAZWA_LZY_SVARA)
    .reduce((s, i) => s + Math.max(1, Number(i.system?.ilosc) || 0), 0);
}

/**
 * Łza Szczęścia (atut, skrypt `lzaSzczescia`): zamiast sukcesów równych Woli, jak z Kości Heroizmu, sukcesy równe
 * Woli + 1 (odpowiedzi graczy, gracze 12 i 35, docs/ODPOWIEDZI-GRACZY.md).
 */
export const sukcesyLzySzczescia = wola => Math.max(0, Number(wola) || 0) + 1;

/**
 * Pozycja Łzy Szczęścia w oknie testu (Łzę używa się przed testem): odznaczona, bez liczby kości. Zaznaczona wydaje
 * przy rzucie 1 Łzę Svara, a jej sukcesy liczą się jak wyrzucone (do wyniku i Przebić). Bez atutu albo bez Łez do
 * wydania: null.
 * @param {{skrypt: string, zrodlo?: string}[]} skrypty  skrypty postaci (system.skrypty)
 * @param {{lzy?: number}} heroizm  system.heroizm z wyliczonymi Łzami do wydania
 * @param {number} wola  pula Woli
 */
export function wierszLzySzczescia(skrypty = [], heroizm = {}, wola = 0) {
  const s = (skrypty ?? []).find(x => x.skrypt === "lzaSzczescia");
  if (!s || !((Number(heroizm?.lzy) || 0) > 0)) return null;
  return { etykieta: s.zrodlo || "Łza Szczęścia", wartosc: 0, aktywne: false, atut: true, bezLiczby: true, bezWarunku: true,
    lzaSzczescia: sukcesyLzySzczescia(wola) };
}

/**
 * Kości Brawury po zdobyciu jednej (Akt Brawury, obrona dobrego imienia): +1, najwyżej do `max`, gdy ten jest znany
 * (Lwia Brawura: 3). Bez limitu (`max` 0) tylko +1.
 */
export function dodajBrawure(brawura = 0, max = 0) {
  const nowa = (Number(brawura) || 0) + 1;
  return max > 0 ? Math.min(nowa, Math.max(max, Number(brawura) || 0)) : nowa;
}

/**
 * Kości Brawury po zmianie przedmiotu, który daje ich limit (usunięty albo zmieniony atut, nowe plemię): gdy limit
 * spadł, bieżące kości najwyżej do nowego limitu. Limit nie spadł: bez zmian (kości zdobyte ponad limit zostają).
 * @returns {number|null}  nowa liczba kości; null = bez zmian
 */
export function brawuraPoZmianieLimitu(brawura = 0, staryMax = 0, nowyMax = 0) {
  const b = Number(brawura) || 0;
  const nowy = Math.max(0, Number(nowyMax) || 0);
  return nowy < (Number(staryMax) || 0) && b > nowy ? nowy : null;
}

/**
 * Wydanie 1 sztuki zasobu (config.ZASOBY): pole do zapisania i nowa wartość; null = nic nie zostało.
 * @param {object} heroizm  system.heroizm z wartościami wyliczonymi
 * @param {string} klucz    brawura | lza
 * @returns {{pole: string, wartosc: number}|null}
 */
export function wydajZasob(heroizm = {}, klucz) {
  const z = ZASOBY[klucz];
  if (!z || !((Number(heroizm[z.pole]) || 0) > 0)) return null;
  if (z.zuzyte) return { pole: `system.heroizm.${z.zuzyte}`, wartosc: (Number(heroizm[z.zuzyte]) || 0) + 1 };
  return { pole: `system.heroizm.${z.pole}`, wartosc: heroizm[z.pole] - 1 };
}

/**
 * Zasoby po akcji Odpoczynku: Kości Brawury wracają do limitu (nadwyżki nie zabieramy), a Łzy Svara co drugi
 * Odpoczynek wracają wszystkie (licznik wydanych na 0).
 * @param {{brawura?: number, brawuraMax?: number, lzyZuzyte?: number, lzyMax?: number}} heroizm  system.heroizm
 * @param {number} licznik  ile Odpoczynków minęło od ostatniego odnowienia Łez
 * @returns {{zmiany: object, licznik: number, brawura: boolean, lzy: boolean}}  `zmiany` do actor.update; flagi:
 *   co wróciło
 */
export function odnowPoOdpoczynku({ brawura = 0, brawuraMax = 0, lzyZuzyte = 0, lzyMax = 0 } = {}, licznik = 0) {
  const zmiany = {};
  if (brawuraMax > (Number(brawura) || 0)) zmiany["system.heroizm.brawura"] = brawuraMax;
  let kolejny = 0;
  if (lzyMax > 0) {
    kolejny = (Number(licznik) || 0) + 1;
    if (kolejny >= 2) {
      kolejny = 0;
      if (lzyZuzyte > 0) zmiany["system.heroizm.lzyZuzyte"] = 0;
    }
  }
  return { zmiany, licznik: kolejny, brawura: "system.heroizm.brawura" in zmiany, lzy: "system.heroizm.lzyZuzyte" in zmiany };
}
