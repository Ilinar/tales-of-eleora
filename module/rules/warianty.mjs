/**
 * Pusty atut, który przy dodaniu do postaci pyta o wariant (jak umiejętności „(Dowolna)” w WFRP4e).
 * Pusty atut ma w polu `warianty` początek nazwy swoich wariantów („Sprawność Bojowa”, „Stado”, „Lęk przed”);
 * wariant to atut, którego nazwa zaczyna się od tego początku i dwukropka albo spacji. Bez globali Foundry (testy w Node).
 * Pozycja listy: { nazwa, system: { warianty?, koszt?, rodzaj? } } jak w listaWyboru (postac/rozwoj.mjs).
 */

const porownaj = (a, b) => a.nazwa.localeCompare(b.nazwa, "pl");
const przedrostekAtutu = x => String(x.system?.warianty ?? "").trim();

/** Czy atut jest pusty, czyli pyta o wariant. */
export const czyPusty = x => przedrostekAtutu(x) !== "";

/**
 * Czy nazwa należy do wariantu grupy: „Sprawność Bojowa: W Punkt”, „Stado Hyżar”, „Lęk przed Magią”.
 * „Stadowy” ani sam przedrostek nie są wariantem.
 */
export function czyWariant(nazwa, przedrostek) {
  const n = String(nazwa ?? "").trim(), p = String(przedrostek ?? "").trim();
  if (!p || n.length <= p.length || !n.startsWith(p)) return false;
  const znak = n[p.length];
  return (znak === ":" || znak === " ") && n.slice(p.length + 1).trim() !== "";
}

/**
 * Warianty grupy do wyboru: bez pustych atutów i bez tych, które postać już ma, alfabetycznie.
 * @param {object[]} lista
 * @param {string} przedrostek
 * @param {Iterable<string>} [posiadane]  nazwy atutów na karcie
 */
export function wariantyZListy(lista, przedrostek, posiadane = []) {
  const ma = new Set(posiadane);
  return lista.filter(x => !czyPusty(x) && czyWariant(x.nazwa, przedrostek) && !ma.has(x.nazwa)).sort(porownaj);
}

/** Lista bez wariantów tych grup, które mają na tej liście pusty atut (wariant bez pustego atutu zostaje). */
export function ukryjWarianty(lista) {
  const przedrostki = lista.filter(czyPusty).map(przedrostekAtutu);
  return lista.filter(x => czyPusty(x) || !przedrostki.some(p => czyWariant(x.nazwa, p)));
}

/** Warianty pustego atutu z tej samej listy (do kosztu na liście). */
export const wariantyPustego = (lista, pusty) => wariantyZListy(lista, przedrostekAtutu(pusty));

/**
 * Koszt grupy na liście: „30 PD” albo „10–50 PD”; cechy negatywne z „+”, bo dają PD. Pusty tekst, gdy nic nie kosztują.
 * @param {object[]} warianty
 */
export function kosztGrupy(warianty) {
  const koszty = warianty.map(x => Math.abs(Number(x.system?.koszt) || 0)).filter(k => k > 0);
  if (!koszty.length) return "";
  const min = Math.min(...koszty), max = Math.max(...koszty);
  const plus = warianty.some(x => x.system?.rodzaj === "negatywna") ? "+" : "";
  return `${plus}${min === max ? min : `${min}–${max}`} PD`;
}

/** „Specjalizacja w Pancerzu” + „lekki” → „Specjalizacja w Pancerzu (lekki)”; pusty tekst niczego nie dopisuje. */
export function nazwaZDopiskiem(nazwa, tekst) {
  const t = String(tekst ?? "").trim();
  return t ? `${nazwa} (${t})` : nazwa;
}

/**
 * Nazwa wariantu wpisanego przez gracza: „Tatuaż Mazari: Kruk”, a w grupie, której warianty nie mają dwukropka,
 * „Lęk przed pająkami”, „Stado Wilków”.
 * @param {string} przedrostek
 * @param {string} tekst
 * @param {string[]} [nazwyWariantow]  nazwy istniejących wariantów grupy
 */
export function nazwaWlasnegoWariantu(przedrostek, tekst, nazwyWariantow = []) {
  const t = String(tekst ?? "").trim();
  if (!t) return "";
  const p = String(przedrostek).trim();
  const bezDwukropka = nazwyWariantow.length > 0 && nazwyWariantow.every(n => n.trim()[p.length] !== ":");
  return bezDwukropka ? `${p} ${t}` : `${p}: ${t}`;
}

/** Tekst wpisany przez gracza bez przedrostka grupy: „Rzemiosło: Kowal” i „Kowal” dają „Kowal”. */
export function tekstWariantu(przedrostek, tekst) {
  const t = String(tekst ?? "").trim(), p = String(przedrostek ?? "").trim();
  return p && czyWariant(t, p) ? t.slice(p.length + 1).trim() : t;
}

/** Koszt własnego wariantu: wspólny koszt wariantów grupy albo null, gdy różne (gracz wpisuje go sam). */
export function kosztWlasnego(warianty) {
  const koszty = [...new Set(warianty.map(x => Number(x.system?.koszt) || 0))];
  return koszty.length === 1 ? koszty[0] : null;
}

/** Opis pustego atutu dla własnego wariantu: bez dopisku, że okno pyta o wariant (na postaci już nie pyta). */
export const opisWlasnegoWariantu = html =>
  String(html ?? "").replace(/<p>\s*<em>\s*W Foundry: po dodaniu do postaci okno pyta o wariant[\s\S]*?<\/em>\s*<\/p>\s*/g, "").trim();
