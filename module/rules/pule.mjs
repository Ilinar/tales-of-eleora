/**
 * Budowa puli kości. Pula to lista źródeł {etykieta|nazwa, wartosc}; okno testu pokazuje każde z nazwą,
 * a gracz może je odznaczać. Bez globali Foundry (testy w Node).
 */
import { STANY } from "../config.mjs";

/**
 * Czy pozycja okna testu nie daje kości (np. samo „+1 obrażenie”): okno nie pokazuje wtedy pola liczby, bo wpisana tam
 * liczba dodałaby kości. Pozycja z polem „ile razy” (`liczba`) ma własne pole.
 */
export const bezKosci = w => !w.liczba && (!!w.bezLiczby
  || (!Number(w.wartosc) && !!(w.atut || w.premiaObrazen || w.premiaBroni || w.premiaPenetracji || w.nadwyzka)));

/** Ile obrażeń dodaje pozycja okna ataku. Pozycja, która zeruje obrażenia broni, liczy się bez broni. */
export const obrazeniaWiersza = w => (Number(w.premiaObrazen) || 0) + (Number(w.premiaPierwszego) || 0)
  + (w.zerujBron ? 0 : Number(w.premiaBroni) || 0);

/**
 * Zamiana umiejętności z atutu (Taniec Ostrzy) w wierszach okna. Pozycja atutu (`zastepuje`: klucz zamiany) to sam
 * przełącznik bez kości. Zaznaczona wyłącza zwykły atrybut i umiejętność (`zastepowany`) i włącza swoje wiersze
 * (`tylkoPrzy`: ten sam klucz), odznaczona odwrotnie. Wyłączone wiersze dostają `ukryty`: okno ich nie pokazuje.
 */
export function rozstrzygnijZamiany(wiersze) {
  const wlaczone = new Set(wiersze.filter(w => w.zastepuje && w.aktywne !== false).map(w => w.zastepuje));
  return wiersze.map(w => (w.tylkoPrzy ? !wlaczone.has(w.tylkoPrzy) : w.zastepowany && wlaczone.size > 0)
    ? { ...w, aktywne: false, ukryty: true } : w);
}

/**
 * Pozycja zamiany umiejętności (rules/atuty.mjs → zamianyUmiejetnosciZAtutow, `wartosc`: różnica całej puli) rozpisana na
 * wiersze okna: przełącznik, nowy atrybut, nowa umiejętność z Bonusem i reszta różnicy (modyfikator grupy, kości z atutów).
 * @param {object} z            pozycja zamiany
 * @param {object} o
 * @param {string} o.klucz      klucz zamiany, inny dla każdej pozycji
 * @param {{etykieta: string, wartosc: number}} o.atrybut
 * @param {{etykieta: string, wartosc: number}} o.umiejetnosc
 * @param {{etykieta: string, wartosc: number}} o.bonus
 * @param {number} o.zwykla     zwykły atrybut + umiejętność + Bonus, które zamiana wyłącza
 * @param {string} o.reszta     napis reszty różnicy
 */
export function rozpiszZamiane(z, { klucz, atrybut, umiejetnosc, bonus, zwykla, reszta }) {
  const ile = z.wartosc - (atrybut.wartosc + umiejetnosc.wartosc + bonus.wartosc - zwykla);
  const wiersz = x => ({ ...x, tylkoPrzy: klucz, bezWarunku: true });
  return [{ ...z, wartosc: 0, bezLiczby: true, zastepuje: klucz }, wiersz(atrybut), wiersz(umiejetnosc),
    ...(bonus.wartosc ? [wiersz(bonus)] : []), ...(ile ? [wiersz({ etykieta: reszta, wartosc: ile })] : [])];
}

/** Wiersze zamian przeniesione zaraz za zwykły atrybut i umiejętność, żeby okno pokazywało je w tym samym miejscu. */
export function zamianyNaPoczatek(wiersze) {
  const zamiany = wiersze.filter(w => w.zastepuje || w.tylkoPrzy);
  if (!zamiany.length) return wiersze;
  const reszta = wiersze.filter(w => !w.zastepuje && !w.tylkoPrzy);
  const i = reszta.findLastIndex(w => w.zastepowany) + 1;
  return [...reszta.slice(0, i), ...zamiany, ...reszta.slice(i)];
}

/** Suma aktywnych źródeł, nigdy poniżej 0. */
export function sumaPuli(zrodla) {
  return Math.max(0, rozstrzygnijZamiany(zrodla).filter(z => z.aktywne !== false).reduce((s, z) => s + (Number(z.wartosc) || 0), 0));
}

/**
 * Źródła puli testu atrybutu lub umiejętności (wzór z karty Roll20).
 * - sam atrybut: (wartość + mod) × 2, plus modyfikator grupy;
 * - umiejętność: wartość + mod atrybutu + modyfikator grupy + poziom + Bonus.
 * @param {object} a
 * @param {{etykieta:string, wartosc:number, mod:number}} a.atrybut
 * @param {{etykieta:string, poziom:number, bonus:number}} [a.umiejetnosc]
 * @param {{etykieta:string, wartosc:number}} a.modGrupy   Modyfikator Fizyczny albo Psychiczny
 * @param {number} [a.globalny]                           Modyfikator Globalny z karty
 */
export function zrodlaTestu({ atrybut, umiejetnosc, modGrupy, globalny = 0 }) {
  const z = [];
  const pulaAtr = (Number(atrybut.wartosc) || 0) + (Number(atrybut.mod) || 0);
  if (umiejetnosc) {
    z.push({ etykieta: atrybut.etykieta, wartosc: pulaAtr });
    z.push({ etykieta: umiejetnosc.etykieta, wartosc: Number(umiejetnosc.poziom) || 0 });
    if (umiejetnosc.bonus) z.push({ etykieta: "EL.Test.bonusUmiejetnosci", wartosc: Number(umiejetnosc.bonus) });
  } else {
    z.push({ etykieta: atrybut.etykieta, wartosc: pulaAtr * 2, opis: "×2" });
  }
  if (modGrupy?.wartosc) z.push({ etykieta: modGrupy.etykieta, wartosc: Number(modGrupy.wartosc) });
  if (globalny) z.push({ etykieta: "EL.Mod.globalny", wartosc: Number(globalny) });
  return z;
}

/**
 * Kary i premie ze stanów dla danego testu.
 * @param {Record<string, number>} stany   id stanu → poziom
 * @param {string[]} zakresy               np. ["wszystkie", "fizyczne"] albo ["wszystkie", "atak"]
 * @param {Record<string, Record<string, number>>} [wartosci]  kości postaci: stan → zakres → wartość (brak = z zasad)
 * @returns {{etykieta:string, wartosc:number, stan:string, zuzywa?:boolean}[]}
 */
export function zrodlaZeStanow(stany, zakresy, wartosci = {}) {
  const z = [];
  for (const [id, poziom] of Object.entries(stany ?? {})) {
    const def = STANY[id];
    if (!def?.kosci || !(poziom > 0)) continue;
    for (const k of def.kosci) {
      if (!zakresy.includes(k.zakres)) continue;
      // Stany zużywane (Inspiracja, Osłabienie) działają jednym znacznikiem na test, reszta mnoży się przez poziom.
      const kosci = wartosci[id]?.[k.zakres] ?? k.wartosc;
      const wartosc = k.zuzywa ? kosci : kosci * poziom;
      z.push({ etykieta: `EL.Stan.${id}.nazwa`, wartosc, stan: id, zuzywa: !!k.zuzywa });
    }
  }
  return z;
}

/** Zakresy stanów dla testu: zawsze „wszystkie”, do tego grupa atrybutu i ewentualnie percepcja. */
export function zakresyTestu(grupa, umiejetnosc) {
  const z = ["wszystkie", grupa === "fizyczny" ? "fizyczne" : "psychiczne"];
  if (umiejetnosc === "percepcja") z.push("percepcja");
  return z;
}
