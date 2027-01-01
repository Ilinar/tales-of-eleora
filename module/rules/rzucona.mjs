/**
 * Broń po rzucie (pole `rzut` broni): gdzie jest i co o tym napisać. Zapis robi walka/podnoszenie.mjs.
 *
 * `rzut` broni: `karta` to id karty ataku, `dalsze` to id kolejnych kart tego samego rzutu (Nacięcie: osobna karta na każdy
 * cel), `cel` to uuid postaci, `token` to uuid żetonu, a `nazwa` zostaje na karcie także po usunięciu przeciwnika.
 * `stan`: „czeka” (cel jeszcze się nie bronił), „utkwila” (trafienie), „lezy” (pudło albo rzut bez celu), „” (nieznany).
 */
import { policzObrazenia } from "./obrazenia.mjs";

/** Pole `rzut` broni, która nie jest rzucona. */
/**
 * Czy atak zabiera sztukę z pola „Amunicja”. Broń, którą można rzucić albo zadać cios, traci ją tylko przy rzucie.
 * @param {boolean|null} rzut  wybór z okna ataku; null: system nie rozróżnia rzutu od ciosu (łuk, bestia)
 */
export const zuzywaSztuke = (system, rzut = null) => Number(system?.amunicja) > 0 && rzut !== false;

/**
 * Zmiana broni po zużyciu sztuk. Po rzucie ostatniej (`rzut`) broń wychodzi z ręki: 0 w polu „Amunicja” znaczy też
 * „broń bez sztuk”, więc w ręku liczyłaby się dalej jak zwykła, niewyczerpana broń.
 */
export function poZuzyciuSztuk(system, ile, rzut = false) {
  const zostalo = Math.max(0, (Number(system?.amunicja) || 0) - ile);
  return { "system.amunicja": zostalo, ...(rzut && !zostalo ? { "system.zalozona": false } : {}) };
}

export const PUSTY_RZUT = Object.freeze({ karta: "", dalsze: Object.freeze([]), cel: "", token: "", nazwa: "", stan: "" });

/**
 * Gdzie jest broń po rzucie: w pierwszym trafionym celu, a gdy nikt nie jest trafiony, przy pierwszym wskazanym.
 * Postać na linii strzału (`linia`) nie zatrzymuje broni.
 * @param {{aktor?: string, token?: string, nazwa?: string, linia?: string, trafienie: boolean|null}[]} cele  cele z kart
 *   ataku po kolei; `trafienie`: null, dopóki cel się nie bronił
 * @returns {{cel: string, token: string, nazwa: string, stan: string}}
 */
export function stanRzuconej(cele = []) {
  const glowne = cele.filter(c => !c.linia);
  const trafiony = glowne.find(c => c.trafienie === true);
  const c = trafiony ?? glowne[0];
  return { cel: c?.aktor ?? "", token: c?.token ?? "", nazwa: c?.nazwa ?? "",
    stan: trafiony ? "utkwila" : glowne.some(x => typeof x.trafienie !== "boolean") ? "czeka" : "lezy" };
}

/** Karty ataku, z których liczy się stan broni. */
export const kartyRzutu = system => [system?.rzut?.karta, ...(system?.rzut?.dalsze ?? [])].filter(Boolean);

/** Czy broń nadal jest rzucona z tej karty: podniesionej ani rzuconej od nowa stara karta nie zmienia. */
export const rzuconaZKarty = (system, karta) => system?.miejsce === "rzucona" && !!karta && kartyRzutu(system).includes(karta);

/** Klucz napisu (EL.Rzucona.<klucz>) mówiącego, gdzie jest rzucona broń. Bez danych rzutu broń leży na ziemi. */
export const kluczNapisu = rzut => (rzut?.nazwa && { czeka: "czeka", utkwila: "utkwila", lezy: "lezyPrzy" }[rzut.stan]) || "lezy";

/**
 * Skąd postać bierze rzuconą broń: `wyrwana` z przeciwnika (`cel`, `token`, `nazwa`) albo podniesiona z ziemi.
 * @param {{id: string, name: string, system: object}} item
 */
export function skadBron(item) {
  const r = item.system?.rzut;
  const wyrwana = r?.stan === "utkwila" && !!r.nazwa;
  return { id: item.id, bron: item.name, wyrwana, cel: wyrwana ? r.cel : "", token: wyrwana ? r.token : "", nazwa: wyrwana ? r.nazwa : "" };
}

/**
 * Obrażenia przy wyrwaniu broni z przeciwnika (Specjalizacja w Broni: Miotana): podstawowe obrażenia broni i jej drugi typ
 * omijają Pancerz, a Odporność i ochrona z atutów celu działają.
 * @param {{typ: string, bazowe: number}[]} obrazenia  zapisane na karcie w chwili wyrwania
 * @param {{odpornosc?: number, oszolomiony?: boolean, ochrona?: Record<string, number>}} cel
 */
export const obrazeniaWyrwania = (obrazenia = [], { odpornosc = 0, oszolomiony = false, ochrona = {} } = {}) =>
  obrazenia.map(o => policzObrazenia({ typ: o.typ, bazowe: o.bazowe, odpornosc, oszolomiony, ochrona }));
