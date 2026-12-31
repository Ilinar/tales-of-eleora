/**
 * Darmowe atuty, Słowa Mocy i zaklęcia na początku gry: od stanu (Szlachta: Czytanie i Pisanie, Specjalizacja w Broni)
 * i od naliczonych atutów (Trening Magiczny, Rzemiosło: Skryba). Rzecz ma znacznik `odPoczatku` (rules/plemie.mjs),
 * a w nim `wybor`: „atut:<nazwa z listy>”, „slowo:<nazwa>” albo „zaklecie:<numer>”. Nazwa jest z listy, a nie z karty,
 * bo pusty atut („Rzemiosło”) trafia na kartę pod nazwą wariantu. Atut kupiony wcześniej za PD staje się darmowy,
 * a znacznik pamięta w polu `koszt`, ile kosztował. Bez globali Foundry (używają tego testy w Node).
 */
import { znacznikPoczatku } from "./plemie.mjs";
import { naliczonyPoczatek, niepuste, taSamaNazwa } from "./poczatek.mjs";
import { ZAKLECIA_POCZATKU } from "../config.mjs";

export const ZNAK_ATUTU = "atut:";
export const ZNAK_SLOWA = "slowo:";
export const ZNAK_ZAKLECIA = "zaklecie:";

/** Część znacznika po przedrostku („atut:Rzemiosło” → „Rzemiosło”) albo null, gdy rzecz go nie ma. */
const poZnaku = (item, znak) => {
  const wybor = znacznikPoczatku(item)?.wybor;
  return typeof wybor === "string" && wybor.startsWith(znak) ? wybor.slice(znak.length) : null;
};

/** Czy to darmowy atut od stanu albo innego atutu. */
export const darmowyAtut = item => poZnaku(item, ZNAK_ATUTU) !== null;

/** Stan i naliczone atuty, które dają atuty: { id, nazwy }. Naliczony atut z `zabieraAtuty` zabiera tylko atuty od stanu. */
function zrodlaAtutow(lista) {
  const atuty = lista.filter(i => i.type === "cecha").map(i => ({ id: i.id, p: naliczonyPoczatek(i) })).filter(x => x.p);
  const zabrane = atuty.flatMap(x => niepuste(x.p.zabieraAtuty));
  return [
    ...lista.filter(i => i.type === "stan")
      .map(i => ({ id: i.id, nazwy: niepuste(i.system.atuty).filter(n => !zabrane.some(z => taSamaNazwa(z, n))) })),
    ...atuty.map(x => ({ id: x.id, nazwy: niepuste(x.p.atuty) }))
  ];
}

/**
 * Co zmienić na karcie, żeby darmowe atuty zgadzały się ze stanem i atutami. Ten sam atut z dwóch źródeł jest jeden
 * i zostaje, dopóki ma choć jedno.
 * @param {Iterable<{id: string, name: string, type: string, system: object, flags?: object}>} przedmioty
 * @returns {{dodaj: {nazwa: string, zrodla: string[]}[], zwolnij: {id: string, nazwa: string, koszt: number, zrodla: string[]}[],
 *   przepisz: {id: string, zrodlo: string}[], przywroc: {id: string, koszt: number}[], usun: string[]}}
 *   `zwolnij`: postać kupiła ten atut wcześniej; `przepisz`: zostało inne źródło; `przywroc`: znów kosztuje PD
 */
export function darmoweAtuty(przedmioty) {
  const lista = [...przedmioty];
  const potrzebne = [];
  for (const { id, nazwy } of zrodlaAtutow(lista)) {
    for (const nazwa of nazwy) {
      const jest = potrzebne.find(x => taSamaNazwa(x.nazwa, nazwa));
      if (!jest) potrzebne.push({ nazwa, zrodla: [id] });
      else if (!jest.zrodla.includes(id)) jest.zrodla.push(id);
    }
  }
  const wynik = { dodaj: [], zwolnij: [], przepisz: [], przywroc: [], usun: [] };
  const gotowe = new Set();
  const cechy = lista.filter(i => i.type === "cecha");
  for (const i of cechy.filter(darmowyAtut)) {
    const w = potrzebne.find(x => taSamaNazwa(x.nazwa, poZnaku(i, ZNAK_ATUTU)));
    const { zrodlo, koszt } = znacznikPoczatku(i);
    if (w && !gotowe.has(w)) {
      gotowe.add(w);
      if (!w.zrodla.includes(zrodlo)) wynik.przepisz.push({ id: i.id, zrodlo: w.zrodla[0] });
    } else if (Number.isFinite(koszt)) wynik.przywroc.push({ id: i.id, koszt });
    else wynik.usun.push(i.id);
  }
  for (const w of potrzebne.filter(x => !gotowe.has(x))) {
    const ma = cechy.filter(i => taSamaNazwa(i.name, w.nazwa));
    const kupiony = ma.find(i => !znacznikPoczatku(i));
    if (kupiony) wynik.zwolnij.push({ id: kupiony.id, nazwa: w.nazwa, koszt: Number(kupiony.system.koszt) || 0, zrodla: w.zrodla });
    else if (!ma.length) wynik.dodaj.push(w);
  }
  return wynik;
}

/** Numery zaklęć do wyboru, których ten atut jeszcze nie dał. */
export function czekajaceZaklecia(atut, przedmioty) {
  const ile = Number(naliczonyPoczatek(atut)?.zaklecia) || 0;
  if (!ile) return [];
  const sa = new Set([...przedmioty].filter(i => znacznikPoczatku(i)?.zrodlo === atut.id).map(i => poZnaku(i, ZNAK_ZAKLECIA)).filter(Boolean));
  return Array.from({ length: ile }, (_, i) => i + 1).filter(nr => !sa.has(String(nr)));
}

/**
 * Czego gracz jeszcze nie wybrał albo nie dostał od tego stanu lub atutu.
 * @returns {{atuty: string[], zaklecia: number}}
 */
export function czekajaceDarmowe(zrodlo, przedmioty) {
  const lista = [...przedmioty];
  const { dodaj, zwolnij } = darmoweAtuty(lista);
  return {
    atuty: [...dodaj, ...zwolnij].filter(x => x.zrodla.includes(zrodlo.id)).map(x => x.nazwa),
    zaklecia: zrodlo.type === "cecha" ? czekajaceZaklecia(zrodlo, lista).length : 0
  };
}

/** Czy stan albo atut nadal ma dać atut z tego znacznika („atut:Rzemiosło”): okno wyboru mogło być długo otwarte. */
export const czekaNaAtut = (zrodlo, wybor, przedmioty) =>
  !!zrodlo && czekajaceDarmowe(zrodlo, przedmioty).atuty.some(n => taSamaNazwa(`${ZNAK_ATUTU}${n}`, wybor));

/** Po zmianie pola „Na początku gry” w atucie: Słowa i zaklęcia od niego, których już nie daje. */
export function zbedneZaklecia(atut, przedmioty) {
  const p = naliczonyPoczatek(atut) ?? {};
  const slowa = niepuste(p.slowa), ile = Number(p.zaklecia) || 0;
  return [...przedmioty].filter(i => {
    if (znacznikPoczatku(i)?.zrodlo !== atut.id) return false;
    const slowo = poZnaku(i, ZNAK_SLOWA), nr = poZnaku(i, ZNAK_ZAKLECIA);
    return slowo !== null ? !slowa.some(s => taSamaNazwa(s, slowo)) : nr !== null && Number(nr) > ile;
  }).map(i => i.id);
}

/** Atrybut, który ma za niski poziom, żeby poznać to zaklęcie (Słowo: Intelekt, Wezwanie: Charyzma, Emanacja: Intuicja), albo "". */
export function zaNiskiAtrybut(rodzaj, poziom, atrybuty = {}) {
  const atrybut = ZAKLECIA_POCZATKU[rodzaj]?.atrybut;
  return atrybut && (Number(atrybuty[atrybut]?.wartosc) || 0) < (Number(poziom) || 0) ? atrybut : "";
}
