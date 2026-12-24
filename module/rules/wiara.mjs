/**
 * Wiara (docs/MAGIA-PROJEKT.md, część 2 „Wiara”): Wzmocnienia z sukcesów, Trudność modlitwy, Doksologii i Wywołania,
 * powtórzone Wezwanie, pasujące Litanie i Wezwania, które Kapłan ponawia na początku tury. Czyste funkcje bez
 * globali Foundry (testy w Node).
 *
 * Litania na postaci to stan Inkantacji (`system.magia.inkantacja`, forma „wiara”): `zrodlo` to id Inwokacji, a
 * `kroki` to kolejne Inkantacje. Krok pamięta rodzaj (`rodzaj`: inwokacja, blogoslawienstwo, przeklenstwo), nazwę
 * i liczbę Wzmocnień. Wezwanie to krok rodzaju z RODZAJE_WEZWAN.
 *
 * Kapłan („kolejnosc”) wypowiada Wezwania w kolejności Litanii, a jego Wezwania działają od nowa na początku każdej
 * jego tury, aż do Doksologii. Guślarz może je mówić w dowolnej kolejności, ale trzy ostatnie i tak muszą składać się
 * na Litanię; zamiast Doksologii może zakończyć Wywołaniem.
 */
import { MAGIA, FORMY_MAGII, RODZAJE_WEZWAN } from "../config.mjs";
import { normalizuj } from "./arkana.mjs";

const n = v => Number(v) || 0;

/** Czy krok Inkantacji (albo rodzaj modlitwy) to Wezwanie. */
export const czyWezwanie = k => RODZAJE_WEZWAN.includes(typeof k === "string" ? k : k?.rodzaj);

/**
 * Wzmocnienia Inkantacji Wiary z sukcesów: „zostają automatycznie wzmocnione gdy czarujący wyrzuci ilość sukcesów
 * będącą wielokrotnością poziomu zaklęcia”. Przyjęte do odpowiedzi autora (pytanie 1 w docs/MAGIA-PROJEKT.md):
 * pełne wielokrotności poziomu minus jedna, bo pierwsza wielokrotność to sam sukces. Poziom 2: 4 sukcesy dają 1
 * Wzmocnienie, 6 sukcesów 2. Wzmocnienie nie podnosi Trudności.
 * @param {number} sukcesy
 * @param {number} poziom  Poziom modlitwy (przy Doksologii: Poziom Litanii)
 */
export function wzmocnieniaWiary(sukcesy, poziom) {
  const p = n(poziom);
  if (p <= 0) return 0;
  return Math.max(0, Math.floor(Math.max(0, n(sukcesy)) / p) - 1);
}

/** Nałożenie Dłoni (Kapelan): 1 punkt leczenia za każde tyle sukcesów testu Magii. */
export const NALOZENIE_DLONI_CO_ILE = 3;
/** Ile punktów leczy Nałożenie Dłoni przy `sukcesy` sukcesach testu Magii (w dół). */
export const razyNalozeniaDloni = sukcesy => Math.floor(Math.max(0, n(sukcesy)) / NALOZENIE_DLONI_CO_ILE);

/** Trudność Inwokacji albo Wezwania: Trudność z pliku, a bez niej (0) równa Poziomowi (pytanie 2 do autora). */
export const trudnoscModlitwy = ({ trudnosc = 0, poziom = 0 } = {}) => n(trudnosc) || n(poziom);

/** Trudność Doksologii: jedna dla wszystkich Litanii (MAGIA.wiara.trudnoscDoksologii). */
export const trudnoscDoksologii = () => n(MAGIA.wiara.trudnoscDoksologii);

/** Wezwania wypowiedziane w trwającej Litanii (kroki rodzaju Wezwania), po kolei. */
export const wezwaniaLitanii = (kroki = []) => kroki.filter(czyWezwanie);

/** Trudność Wywołania (Guślarz): „jej trudność jest równa liczbie Wezwań wypowiedzianych podczas Inkantacji”. */
export const trudnoscWywolania = (kroki = []) => wezwaniaLitanii(kroki).length;

/**
 * Ocena modlitwy przed rzutem, względem trwającej Litanii.
 * - `zrywa`: Inwokacja w trakcie Litanii zrywa poprzednią i zaczyna nową;
 * - `powtorzone`: to Wezwanie padło już w tej Litanii („nie możesz dwa razy inkantować tego samego wezwania”);
 * - `bezInwokacji`: Wezwanie bez Inwokacji (Inwokacja „pozwala następnie inkantować Wezwania”).
 * System nie blokuje: okno ostrzega, a rzut działa.
 * @param {object[]} kroki  kroki trwającej Litanii (puste, gdy nic nie trwa)
 * @param {{nazwa: string, rodzaj: string}} modlitwa
 * @returns {{zrywa: boolean, powtorzone: boolean, bezInwokacji: boolean}}
 */
export function ocenModlitwe(kroki = [], { nazwa = "", rodzaj = "" } = {}) {
  if (rodzaj === "inwokacja") return { zrywa: kroki.length > 0, powtorzone: false, bezInwokacji: false };
  return {
    zrywa: false,
    powtorzone: wezwaniaLitanii(kroki).some(k => normalizuj(k.nazwa) === normalizuj(nazwa)),
    bezInwokacji: !kroki.some(k => k.rodzaj === "inwokacja")
  };
}

/**
 * Czy Litania pasuje do wypowiedzianych Wezwań: ostatnie Wezwania (tyle, ile ma Litania) to jej Wezwania. Kapłan
 * (`kolejnosc`) musi je wypowiedzieć w kolejności Litanii, Guślarz w dowolnej („wciąż trzy ostatnie muszą składać się
 * na odpowiednią litanie”).
 * @param {{wezwania: string[]}} litania
 * @param {object[]} kroki  kroki trwającej Litanii
 * @param {{kolejnosc?: boolean}} [o]
 */
export function pasujeLitania({ wezwania = [] } = {}, kroki = [], { kolejnosc = true } = {}) {
  const potrzebne = wezwania.filter(Boolean).map(normalizuj);
  const ostatnie = wezwaniaLitanii(kroki).slice(-potrzebne.length).map(k => normalizuj(k.nazwa));
  if (!potrzebne.length || ostatnie.length < potrzebne.length) return false;
  if (kolejnosc) return potrzebne.every((w, i) => w === ostatnie[i]);
  const posortuj = l => [...l].sort().join("|");
  return posortuj(potrzebne) === posortuj(ostatnie);
}

/** Litanie, które pasują do wypowiedzianych Wezwań (pasujeLitania). */
export const pasujaceLitanie = (litanie = [], kroki = [], o = {}) => litanie.filter(l => pasujeLitania(l, kroki, o));

/** Które Wezwania Litanii już padły (do zaznaczenia na karcie): lista tak/nie w kolejności Litanii. */
export function wypowiedzianeWezwania({ wezwania = [] } = {}, kroki = []) {
  const padly = new Set(wezwaniaLitanii(kroki).map(k => normalizuj(k.nazwa)));
  return wezwania.map(w => padly.has(normalizuj(w)));
}

/** Czy postać trzyma kolejność Wezwań (Kapłan, FORMY_MAGII.wiara.kolejnosc), po nazwach jej archetypów. */
export function trzymaKolejnosc(archetypy = [], kolejnosc = FORMY_MAGII.wiara.kolejnosc) {
  return archetypy.some(a => normalizuj(a) === normalizuj(kolejnosc));
}

/**
 * Początek tury rzucającego: Wezwania, których efekty Kapłan ponawia („efekty ich wezwań są ponawiane na początku
 * każdej tury, aż do momentu wypowiedzenia Doksologii”), w podstawowej formie, bez Wzmocnień. Guślarz nic nie
 * ponawia; bez trwającej Litanii też nic.
 * @param {object} inkantacja  `system.magia.inkantacja`
 * @param {{kaplan?: boolean}} [o]
 * @returns {object[]}  kroki Wezwań (udane), które dostają kartę „Wezwania trwają”
 */
export function wezwaniaDoPonowienia(inkantacja, { kaplan = false } = {}) {
  if (!kaplan || inkantacja?.forma !== "wiara") return [];
  return wezwaniaLitanii(inkantacja.kroki ?? []).filter(k => k.udany !== false);
}
