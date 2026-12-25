/**
 * Odskok w odpowiedzi na atak obszarowy: które karty czatu są takim atakiem i które postacie dostają przycisk
 * „Odskok”. Czyste funkcje bez globali Foundry (testy w Node); przyciski i rzut są w walka/odskok.mjs.
 *
 * Zasada: test Zwinności, każdy sukces to 1 m ruchu. To nie test sporny: kogo Odskok wyprowadzi z obszaru, tego atak
 * nie obejmuje. O tym, kto został w obszarze, decyduje człowiek (system śledzi, nie blokuje).
 */
import { TYPY_OBRAZEN } from "../config.mjs";

/** Obszary, które same są atakiem: Zionięcie i Trujący Rzyg (stożek), Język Płomieni (linia), Oliwa. */
const OBSZARY_ATAKU = ["stozek", "linia", "oliwa"];
/** Petarda i Mina: Odskok jest na karcie wybuchu (flaga `odskok`), nie na karcie rzutu. */
const OBSZARY_Z_WYBUCHEM = ["petarda", "mina"];

/** Czy ramka „Nałóż” zadaje obrażenia (samo leczenie się nie liczy). */
export const zadajeObrazenia = d => (d?.obrazenia ?? []).some(o => Object.hasOwn(TYPY_OBRAZEN, o?.typ));

/**
 * Atak obszarowy z danych karty czatu albo null.
 * @param {object} o
 * @param {{pomin?: string, cele?: {aktor: string, nazwa: string}[]}|null} [o.odskok]  flaga `odskok`: karta wprost jest
 *   atakiem obszarowym (Rozładowanie Gniewu, wybuch Petardy i Miny); `pomin`: atakujący, którego atak nie obejmuje
 * @param {object|null} [o.atak]  karta ataku (`karta.atak`): broń obszarowa (Garłacz) albo `obszarowy` (Wzbicie)
 * @param {object|null} [o.obszar]  dane przycisku „Połóż obszar”
 * @param {object[]} [o.nakladanie]  ramki „Nałóż” z karty
 * @param {boolean} [o.udany]  czy czar się udał: po nieudanym liczą się tylko żetony w położonym obszarze
 * @returns {{cele: {aktor: string, nazwa: string}[], pomin: string}|null}  `cele`: postacie znane z karty; `pomin`:
 *   uuid postaci, której obszar nie dotyczy (aura wokół rzucającego)
 */
export function atakObszarowy({ odskok = null, atak = null, obszar = null, nakladanie = [], udany = true } = {}) {
  const wynik = (cele, pomin = "") => ({ cele: (cele ?? []).map(({ aktor, nazwa }) => ({ aktor, nazwa })), pomin });
  if (odskok) return wynik(odskok.cele, odskok.pomin ?? "");
  if (atak && (atak.obszarowy || atak.bron?.obszarowy)) return wynik(atak.cele?.filter(c => !c.linia));
  if (!obszar || OBSZARY_Z_WYBUCHEM.includes(obszar.rodzaj)) return null;
  const pomin = obszar.przypnij ? obszar.aktor ?? "" : "";
  // Preparat rzucony w przeciwnika: cel broni się Obroną jak przy ataku, a Odskok mają ci, którzy stoją w obszarze.
  const zRamek = atak || !udany ? [] : nakladanie.flatMap(d => d?.cele ?? []);
  // Pył jest atakiem obszarowym tylko z rzutu preparatem: Prószenie to zwykły atak, a Pył zostaje po nim na polu celu.
  if (OBSZARY_ATAKU.includes(obszar.rodzaj) || (obszar.rodzaj === "pyl" && obszar.rzut)) return wynik(zRamek, pomin);
  if (obszar.rodzaj === "pyl" || !(obszar.nakladanie ?? []).some(zadajeObrazenia)) return null;
  return wynik(atak || !udany ? [] : nakladanie.filter(zadajeObrazenia).flatMap(d => d.cele ?? []), pomin);
}

/**
 * Postacie z przyciskiem albo wynikiem Odskoku: cele z karty, potem żetony w położonym obszarze, bez powtórzeń. Kto już
 * odskoczył, zostaje na liście także po wyjściu z obszaru.
 * @param {{cele: object[], pomin: string}|null} atak  wynik atakObszarowy
 * @param {{aktor: string, nazwa: string}[]} [wObszarze]  żetony w położonych obszarach tej karty
 * @param {{aktor: string, nazwa: string, metry: number}[]} [odskoki]  wyniki zapisane na karcie
 * @returns {{aktor: string, nazwa: string, metry: number|null}[]}  `metry`: null, gdy postać jeszcze nie rzucała
 */
export function postacieOdskoku(atak, wObszarze = [], odskoki = []) {
  if (!atak) return [];
  const wynik = new Map();
  for (const c of [...atak.cele, ...wObszarze, ...odskoki]) {
    if (c?.aktor && !wynik.has(c.aktor)) wynik.set(c.aktor, { aktor: c.aktor, nazwa: c.nazwa, metry: null });
  }
  for (const o of odskoki) if (wynik.has(o.aktor)) wynik.get(o.aktor).metry = o.metry;
  return [...wynik.values()].filter(c => c.metry !== null || c.aktor !== atak.pomin);
}

/**
 * Czy skutek z karty czeka na kliknięcie także przy ustawieniu „System nakłada sam”: postać może najpierw odskoczyć,
 * a czy wyszła z obszaru, widać dopiero po przesunięciu żetonu.
 * @param {{cele: object[], pomin: string}|null} atak  wynik atakObszarowy
 * @param {string} cel  uuid postaci
 * @param {{ramka?: object|null, obszar?: object|null}} [o]  ramka „Nałóż” i dane przycisku „Połóż obszar” tej karty:
 *   preparat rzucony w przeciwnika ma na karcie i w obszarze ten sam efekt (Zaskoczenie ze Zmyłki jest tylko na karcie)
 */
export function czekaNaOdskok(atak, cel, { ramka = null, obszar = null } = {}) {
  if (atak && cel !== atak.pomin && atak.cele.some(c => c.aktor === cel)) return true;
  return !!(obszar?.rzut && ramka?.klucz && (obszar.nakladanie ?? []).some(d => d?.klucz === ramka.klucz));
}

/** Metry Odskoku z testu: 1 m za każdy sukces. */
export const metryOdskoku = sukcesy => Math.min(99, Math.max(0, Math.trunc(Number(sukcesy) || 0)));
