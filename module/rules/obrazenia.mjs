/**
 * Obrażenia: broń + Przebicie − Pancerz (Fizyczne) / − Odporność (Obuchowe). Bez globali Foundry.
 */
import { RODZAJE_BRONI } from "../config.mjs";

/** Typy obrażeń odejmowane od Zdrowia. Pozostałe (podpalenie, krwawienie, zatrucie) nakładają stan albo tor. */
export const TYPY_ZDROWIA = ["fizyczne", "obuchowe"];

/** Suma penetracji Pancerza z rodzajów broni (Kolna 1, Palna 2) plus dodatkowa (np. reakcja Precyzja). */
export function penetracjaBroni(rodzaje = [], dodatkowa = 0) {
  return rodzaje.reduce((s, r) => s + (RODZAJE_BRONI[r]?.penetracja ?? 0), 0) + (Number(dodatkowa) || 0);
}

/**
 * Policz obrażenia jednego typu.
 * @param {object} a
 * @param {string} a.typ                 fizyczne|obuchowe|podpalenie|krwawienie|zatrucie
 * @param {number} a.bazowe              obrażenia broni
 * @param {number} [a.przebicie=0]       dodawane tylko do głównego typu obrażeń
 * @param {number} [a.premia=0]          np. flanka, Zaskoczenie, Półtoraręczna
 * @param {number} [a.pancerz=0]
 * @param {number} [a.odpornosc=0]
 * @param {number} [a.penetracja=0]
 * @param {boolean} [a.oszolomiony=false]  Obuchowe zadane Oszołomionemu zamieniają się w Fizyczne
 * @param {boolean} [a.nieuniknione=false] bez redukcji
 * @param {Record<string, number>} [a.ochrona] dodatkowa redukcja wg typu z atutów (np. Mocna Głowa: {obuchowe: 1})
 */
export function policzObrazenia({ typ, bazowe = 0, przebicie = 0, premia = 0, pancerz = 0, odpornosc = 0,
  penetracja = 0, oszolomiony = false, nieuniknione = false, ochrona = {} }) {
  const surowe = Math.max(0, (Number(bazowe) || 0) + (Number(przebicie) || 0) + (Number(premia) || 0));
  let zPancerza = 0, zAtutu = 0;
  if (!nieuniknione) {
    if (typ === "fizyczne") zPancerza = Math.max(0, (Number(pancerz) || 0) - (Number(penetracja) || 0));
    else if (typ === "obuchowe") zPancerza = Math.max(0, Number(odpornosc) || 0);
    zAtutu = Math.max(0, Number(ochrona?.[typ]) || 0);
  }
  const redukcja = zPancerza + zAtutu;
  // Założenie (do potwierdzenia z autorem): Obuchowe u Oszołomionego redukuje Odporność, a potem liczą się jako Fizyczne.
  const konwersja = typ === "obuchowe" && oszolomiony;
  return {
    typ,
    typDocelowy: konwersja ? "fizyczne" : typ,
    konwersja,
    surowe,
    redukcja: Math.min(redukcja, surowe),
    // Do opisu na karcie: ile zdjął Pancerz/Odporność, a ile atut (np. Mocna Głowa).
    redukcjaPancerza: Math.min(zPancerza, surowe),
    redukcjaAtutu: Math.min(zAtutu, Math.max(0, surowe - zPancerza)),
    wynik: Math.max(0, surowe - redukcja)
  };
}

/**
 * Zastosuj listę obrażeń do stanu postaci.
 * @param {{fizyczne:number, obuchowe:number, zatrucie:number}} stan
 * @param {{typDocelowy:string, wynik:number}[]} obrazenia
 * @returns {{fizyczne:number, obuchowe:number, zatrucie:number, stany:Record<string, number>}}
 */
export function zastosujObrazenia(stan, obrazenia) {
  const w = { fizyczne: stan.fizyczne || 0, obuchowe: stan.obuchowe || 0, zatrucie: stan.zatrucie || 0, stany: {} };
  for (const o of obrazenia) {
    if (!(o.wynik > 0)) continue;
    if (o.typDocelowy === "fizyczne" || o.typDocelowy === "obuchowe" || o.typDocelowy === "zatrucie") w[o.typDocelowy] += o.wynik;
    else w.stany[o.typDocelowy] = (w.stany[o.typDocelowy] ?? 0) + o.wynik;
  }
  return w;
}

/**
 * Stany wywołane przez rodzaje broni po trafieniu (Obuchowa → Oszołomienie, Sieczna → Krwawienie).
 * @param {string[]} rodzaje
 * @param {number} zadane      obrażenia zadane głównym typem (po redukcji)
 * @param {number} [prog=0]    próg z broni (0 = domyślny z rodzaju)
 */
export function stanyZBroni(rodzaje = [], zadane = 0, prog = 0) {
  const wynik = [];
  for (const r of rodzaje) {
    const def = RODZAJE_BRONI[r];
    if (!def?.stan) continue;
    if (zadane >= (prog || def.prog)) wynik.push(def.stan);
  }
  return [...new Set(wynik)];
}

/**
 * Leczenie: najpierw Fizyczne, potem Obuchowe (jak zmiana paska Zdrowia na karcie Roll20).
 */
export function wylecz(stan, ile) {
  let l = Math.max(0, Number(ile) || 0);
  const zF = Math.min(stan.fizyczne, l); l -= zF;
  const zO = Math.min(stan.obuchowe, l);
  return { fizyczne: stan.fizyczne - zF, obuchowe: stan.obuchowe - zO };
}
