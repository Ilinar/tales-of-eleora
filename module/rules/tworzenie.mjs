/**
 * Tworzenie postaci: wartości domyślne, sumy PD z limitami i lista uwag dla kreatora.
 * Zasady: https://talesofeleora.com/postac/ (200 PD, na Atuty najwyżej 50, atrybut najwyżej 3, 1 poziom typu).
 * Limity można zmienić w ustawieniach świata i na postaci (krok 1 kreatora).
 * Uwagi tylko ostrzegają, niczego nie blokują. Bez globali Foundry (używają tego testy w Node).
 */
import { czekajaceWybory } from "./plemie.mjs";
import { zakupy } from "./zakupy.mjs";
import { LIMIT_PD_NEGATYWNYCH } from "./rozwoj.mjs";
import { czekajaceDarmowe } from "./darmowe.mjs";
import { postacDoWymagan, sprawdzWymagania } from "./wymagania.mjs";

/** Co liczy limit atutów: wydane PD, liczbę sztuk (bez darmowych) albo nic. Sama liczba 0 znaczy zero, a nie „bez limitu”. */
export const TRYBY_LIMITU = ["pd", "sztuki", "brak"];

/**
 * Wartości początkowe ustawień świata i pól postaci. Wspólny limit, najwyższy atrybut i poziom typu są z podręcznika,
 * limity Cech i Zdolności oraz liczba archetypów to ustalenia grupy.
 */
export const TWORZENIE_DOMYSLNE = {
  pdStart: 200, limitCech: 50, limitZdolnosci: 50, limitAtutow: 50, limitNegatywnych: LIMIT_PD_NEGATYWNYCH,
  trybCech: "pd", trybZdolnosci: "pd", trybAtutow: "pd", trybNegatywnych: "pd",
  maxAtrybut: 3, maxPoziomTypu: 1, maxArchetypow: 2
};

/** Pole postaci (ścieżka w `system`) → ustawienie świata, z którego bierze je nowa postać. */
export const USTAWIENIA_TWORZENIA = {
  "pd.start": "pdStart",
  "tworzenie.limitCech": "limitCech",
  "tworzenie.limitZdolnosci": "limitZdolnosci",
  "tworzenie.limitAtutow": "limitAtutow",
  "tworzenie.limitNegatywnych": "limitNegatywnych",
  "tworzenie.trybCech": "trybCech",
  "tworzenie.trybZdolnosci": "trybZdolnosci",
  "tworzenie.trybAtutow": "trybAtutow",
  "tworzenie.trybNegatywnych": "trybNegatywnych",
  "tworzenie.maxAtrybut": "maxAtrybut",
  "tworzenie.maxPoziomTypu": "maxPoziomTypu",
  "tworzenie.maxArchetypow": "maxArchetypow"
};

export const MAX_ATRYBUT_TWORZENIA = TWORZENIE_DOMYSLNE.maxAtrybut;
export const MAX_POZIOM_TYPU_TWORZENIA = TWORZENIE_DOMYSLNE.maxPoziomTypu;

/** Czy suma przekracza limit w tym trybie. */
const ponadLimit = ({ pd, sztuk, limit, tryb }) => tryb !== "brak" && (tryb === "sztuki" ? sztuk : pd) > limit;

/**
 * Sumy grup atutów z limitami: Cechy, Zdolności i wszystkie razem. `suma` to wydane PD, `sztuk` liczba atutów, za które
 * postać zapłaciła (darmowe się nie liczą), `tryb` mówi, którą z nich porównuje się z limitem.
 */
export function sumyAtutow(koszty, limity) {
  const grupa = klucz => koszty.find(g => g.klucz === klucz);
  const pd = klucz => grupa(klucz)?.razem ?? 0, sztuk = klucz => grupa(klucz)?.pozycje?.length ?? 0;
  return [
    { klucz: "cechy", suma: pd("cechy"), sztuk: sztuk("cechy"), limit: limity.limitCech, tryb: limity.trybCech ?? "pd" },
    { klucz: "zdolnosci", suma: pd("zdolnosci"), sztuk: sztuk("zdolnosci"), limit: limity.limitZdolnosci, tryb: limity.trybZdolnosci ?? "pd" },
    { klucz: "atuty", suma: pd("cechy") + pd("zdolnosci"), sztuk: sztuk("cechy") + sztuk("zdolnosci"), limit: limity.limitAtutow, tryb: limity.trybAtutow ?? "pd" }
  ].map(x => ({ ...x, przekroczony: ponadLimit({ ...x, pd: x.suma }) }));
}

/**
 * Cechy negatywne i ich limit. W trybie „pd” nadwyżka przepada, w trybie „sztuki” wszystkie dają PD, a za duża liczba
 * tylko ostrzega.
 * @param {{negatywneRazem?: number, negatywneSztuk?: number, przepada?: number}} pd  z kosztPostaci
 */
export function sumaNegatywnych(pd, limity) {
  const x = { suma: pd.negatywneRazem ?? 0, sztuk: pd.negatywneSztuk ?? 0, przepada: pd.przepada ?? 0,
    limit: limity.limitNegatywnych ?? LIMIT_PD_NEGATYWNYCH, tryb: limity.trybNegatywnych ?? "pd" };
  return { ...x, przekroczony: ponadLimit({ ...x, pd: x.suma }) };
}

/**
 * Powody ostrzeżeń przy atrybutach i umiejętnościach (kreator, karta postaci, uwagi tworzenia):
 * - `atrybut`: atrybut ponad limit tworzenia (bez sprawdzania, gdy `maxAtrybut` to null, np. po zakończeniu tworzenia);
 * - `podniesienie`: atrybut wyższy niż 1, a żadna jego umiejętność nie ma 2 × (poziom − 1); Wola nie ma umiejętności;
 * - `umiejetnosc`: umiejętność ponad 2 × jej atrybut.
 * @returns {{atrybuty: Record<string, object[]>, umiejetnosci: Record<string, object[]>}}  klucz → lista powodów
 */
export function brakiPoziomow({ atrybuty, umiejetnosci, definicje, maxAtrybut = null }) {
  const wynik = { atrybuty: {}, umiejetnosci: {} };
  for (const [k, { wartosc }] of Object.entries(atrybuty)) {
    const powody = wynik.atrybuty[k] = [];
    if (maxAtrybut !== null && wartosc > maxAtrybut) powody.push({ klucz: "atrybut", atrybut: k, poziom: wartosc, limit: maxAtrybut });
    // Atrybut wolno podnieść, gdy któraś jego umiejętność ma 2 × dotychczasowy poziom.
    const powiazane = Object.keys(definicje).filter(u => definicje[u].atrybut === k);
    const potrzebny = 2 * (wartosc - 1);
    if (wartosc > 1 && powiazane.length && !powiazane.some(u => (umiejetnosci[u]?.poziom ?? 0) >= potrzebny)) {
      powody.push({ klucz: "podniesienie", atrybut: k, poziom: wartosc, potrzebny });
    }
  }
  for (const [k, { poziom }] of Object.entries(umiejetnosci)) {
    const limit = 2 * (atrybuty[definicje[k]?.atrybut]?.wartosc ?? 0);
    wynik.umiejetnosci[k] = poziom > limit ? [{ klucz: "umiejetnosc", umiejetnosc: k, poziom, limit }] : [];
  }
  return wynik;
}

/** Liczba archetypów: przedmioty archetypów i archetypy typów bez swojego przedmiotu (każdy liczy się raz). */
export function liczbaArchetypow(przedmioty) {
  const nazwy = new Set();
  for (const i of przedmioty) {
    if (i.type === "archetyp") nazwy.add(i.name);
    else if (i.type === "typ") nazwy.add(i.system.archetyp || `typ:${i.name}`);
  }
  return nazwy.size;
}

/**
 * Uwagi do postaci w trakcie tworzenia.
 * @param {object} o
 * @param {{wartosc: number, koszty: object[], negatywneRazem?: number, negatywneSztuk?: number, przepada?: number}} o.pd  wyliczone PD postaci
 * @param {object} o.limity                           limity z ich trybami (TWORZENIE_DOMYSLNE), maxAtrybut, maxPoziomTypu, maxArchetypow
 * @param {Record<string, {wartosc: number}>} o.atrybuty
 * @param {Record<string, {poziom: number}>} o.umiejetnosci
 * @param {Record<string, {atrybut: string}>} o.definicje  umiejętność → jej atrybut (config.UMIEJETNOSCI)
 * @param {Iterable<{type: string, name: string, system: object}>} o.przedmioty
 * @param {object|null} [o.znane]  nazwy znane systemowi (rules/wymagania.mjs → znaneNazwy); bez nich wymagania atutów
 *   nie są sprawdzane
 * @returns {{klucz: string, [pole: string]: any}[]}
 */
export function uwagiTworzenia({ pd, limity, atrybuty, umiejetnosci, definicje, przedmioty, znane = null }) {
  const uwagi = [];
  const lista = [...przedmioty];
  for (const typ of ["plemie", "stan", "typ"]) if (!lista.some(i => i.type === typ)) uwagi.push({ klucz: "brak", typ });
  // Wybór wykorzystany zeruje `wyborPoziom` (postac/rozwoj.mjs).
  for (const i of lista) if (i.type === "stan" && i.system.wyborPoziom > 0) uwagi.push({ klucz: "wybor", nazwa: i.name, poziom: i.system.wyborPoziom });
  for (const i of lista) {
    if (i.type === "plemie") for (const w of czekajaceWybory(i, lista)) uwagi.push({ klucz: "wyborPlemienia", plemie: i.name, nazwa: w.nazwa });
  }
  for (const i of lista) {
    if (i.type !== "stan" && i.type !== "cecha") continue;
    const { atuty, zaklecia } = czekajaceDarmowe(i, lista);
    if (atuty.length || zaklecia) uwagi.push({ klucz: "darmowe", nazwa: i.name, typ: i.type, atuty, zaklecia });
  }
  const { suma: wydatki, limit: limitZakupow, przekroczony } = zakupy(lista);
  if (przekroczony) uwagi.push({ klucz: "zakupy", suma: wydatki, limit: limitZakupow });
  if (pd.wartosc < 0) uwagi.push({ klucz: "pd", ile: -pd.wartosc });
  for (const { klucz, suma, sztuk, limit, tryb, przekroczony } of sumyAtutow(pd.koszty, limity)) {
    if (!przekroczony) continue;
    uwagi.push(tryb === "sztuki" ? { klucz: "limitSztuk", grupa: klucz, suma: sztuk, limit } : { klucz: "limit", grupa: klucz, suma, limit });
  }
  const negatywne = sumaNegatywnych(pd, limity);
  if (negatywne.przekroczony) {
    uwagi.push(negatywne.tryb === "sztuki" ? { klucz: "limitSztuk", grupa: "negatywne", suma: negatywne.sztuk, limit: negatywne.limit }
      : { klucz: "przepada", suma: negatywne.suma, limit: negatywne.limit, ile: negatywne.przepada });
  }
  const braki = brakiPoziomow({ atrybuty, umiejetnosci, definicje, maxAtrybut: limity.maxAtrybut ?? MAX_ATRYBUT_TWORZENIA });
  for (const k of Object.keys(atrybuty)) uwagi.push(...braki.atrybuty[k]);
  for (const k of Object.keys(umiejetnosci)) uwagi.push(...braki.umiejetnosci[k]);
  const maxTypu = limity.maxPoziomTypu ?? MAX_POZIOM_TYPU_TWORZENIA;
  for (const i of lista) {
    if (i.type === "typ" && i.system.poziom > maxTypu) uwagi.push({ klucz: "typ", nazwa: i.name, poziom: i.system.poziom, limit: maxTypu });
  }
  const ileArchetypow = liczbaArchetypow(lista), maxArchetypow = limity.maxArchetypow ?? TWORZENIE_DOMYSLNE.maxArchetypow;
  if (ileArchetypow > maxArchetypow) uwagi.push({ klucz: "archetypy", ile: ileArchetypow, limit: maxArchetypow });
  if (znane) {
    const postac = postacDoWymagan(lista, { atrybuty, umiejetnosci });
    for (const i of lista) {
      if (i.type !== "cecha" || !i.system.wymagania) continue;
      const { wynik, braki: brakujace } = sprawdzWymagania(i.system.wymagania, postac, znane);
      if (wynik === "niespelnione") uwagi.push({ klucz: "wymagania", nazwa: i.name, braki: brakujace.join("; ") });
    }
  }
  return uwagi;
}

/** PD, które przepadają po zakończeniu tworzenia: niewydana reszta bez PD zdobytych na sesjach. */
export function niewydanePd({ wartosc, zdobyte }) {
  return Math.max(0, wartosc - Math.max(0, zdobyte));
}

/** Lista ręcznych poprawek z wpisem o przepadłych PD (powtórne zakończenie dodaje do tego samego wpisu). */
export function dopiszNiewydane(rozchody, nazwa, ile) {
  if (ile <= 0) return rozchody;
  if (!rozchody.some(r => r.nazwa === nazwa)) return [...rozchody, { nazwa, wartosc: ile, opis: "" }];
  return rozchody.map(r => r.nazwa === nazwa ? { ...r, wartosc: r.wartosc + ile } : r);
}
