/**
 * Odpoczynek z recepturami, które leczą więcej (Maść z Zakrzypu: pole receptury `odpoczynek`). Bez globali Foundry.
 *
 * Okno testu Krzepy ma pozycję (0 kości) dla każdej takiej receptury postaci. Zaznaczona: leczenie po teście jest
 * większe o `odpoczynek`, a receptury ubywa jedna sztuka zaraz po teście (ilość 0 = postać nie liczy sztuk, nic
 * nie ubywa). Zamknięte okno niczego nie zabiera.
 */

/**
 * Receptury postaci, które leczą więcej przy Odpoczynku.
 * @param {object[]} przedmioty  przedmioty postaci ({ id, name, type, system })
 * @returns {{id: string, nazwa: string, premia: number, ilosc: number}[]}
 */
export function masciOdpoczynku(przedmioty = []) {
  return przedmioty.filter(i => i?.type === "receptura" && (Number(i.system?.odpoczynek) || 0) > 0)
    .map(i => ({ id: i.id, nazwa: i.name, premia: Number(i.system.odpoczynek), ilosc: Math.max(0, Number(i.system.ilosc) || 0) }))
    .sort((a, b) => a.nazwa.localeCompare(b.nazwa, "pl"));
}

/**
 * Zaznaczone w oknie testu receptury (wiersze z polem `mascOdpoczynku`): łączna premia do leczenia i zmiany ilości.
 * @param {object[]} wiersze  wiersze z okna testu (wybor.wiersze)
 * @returns {{premia: number, nazwy: string[], zmiany: {id: string, nazwa: string, ilosc: number}[]}}
 *   `zmiany`: nowa ilość receptur, które ubywają (tylko te z ilością > 0)
 */
export function wybraneMasci(wiersze = []) {
  const wybrane = wiersze.filter(w => w?.aktywne && w.mascOdpoczynku).map(w => w.mascOdpoczynku);
  return {
    premia: wybrane.reduce((s, m) => s + (Number(m.premia) || 0), 0),
    nazwy: wybrane.map(m => m.nazwa),
    zmiany: wybrane.filter(m => m.ilosc > 0).map(m => ({ id: m.id, nazwa: m.nazwa, ilosc: m.ilosc - 1 }))
  };
}

/**
 * Ile obrażeń Fizycznych leczy przycisk na karcie Odpoczynku: sukcesy testu + premia z receptur.
 * `odpoczynek` to pole karty: `true` (starsze karty, bez premii) albo `{ premia }`.
 */
export function leczenieOdpoczynku(sukcesy, odpoczynek) {
  return Math.max(0, Number(sukcesy) || 0) + Math.max(0, Number(odpoczynek?.premia) || 0);
}

/**
 * Skutek przycisku na karcie Odpoczynku (zasady, „Odpoczynek” i „Magiczne Leczenie”): pula leczenia (sukcesy + premia
 * receptur) najpierw zmniejsza obrażenia zapisane jako wyleczone magicznie (`magia`), a reszta leczy obrażenia
 * Fizyczne. Zatrucie spada o tyle, ile było sukcesów (premia receptur leczy tylko Zdrowie).
 * @param {{fizyczne?: number, magia?: number, zatrucie?: number}} stan  obecne liczby postaci
 * @param {{sukcesy: number, premia?: number}} wynik
 * @returns {{fizyczne: number, magia: number, zatrucie: number, zMagii: number, zFizycznych: number, zZatrucia: number}}
 *   nowe liczby i ile ubyło z każdej
 */
export function skutekOdpoczynku({ fizyczne = 0, magia = 0, zatrucie = 0 } = {}, { sukcesy = 0, premia = 0 } = {}) {
  const n = v => Math.max(0, Math.floor(Number(v) || 0));
  const pula = leczenieOdpoczynku(sukcesy, { premia });
  const zMagii = Math.min(pula, n(magia));
  const zFizycznych = Math.min(pula - zMagii, n(fizyczne));
  const zZatrucia = Math.min(n(sukcesy), n(zatrucie));
  return { fizyczne: n(fizyczne) - zFizycznych, magia: n(magia) - zMagii, zatrucie: n(zatrucie) - zZatrucia, zMagii, zFizycznych, zZatrucia };
}
