/**
 * Tworzenie postaci: wartości domyślne, sumy PD z limitami i lista uwag dla kreatora.
 * Zasady: https://talesofeleora.com/postac/ (200 PD, na Atuty najwyżej 50, atrybut najwyżej 3, 1 poziom typu).
 * Uwagi tylko ostrzegają, niczego nie blokują. Bez globali Foundry (używają tego testy w Node).
 */
import { czekajaceWybory } from "./plemie.mjs";
import { zakupy } from "./zakupy.mjs";

/** Wartości początkowe ustawień świata i pól postaci. Wspólny limit jest z podręcznika, limity Cech i Zdolności własne. */
export const TWORZENIE_DOMYSLNE = { pdStart: 200, limitCech: 50, limitZdolnosci: 50, limitAtutow: 50 };

/** Pole postaci (ścieżka w `system`) → ustawienie świata, z którego bierze je nowa postać. */
export const USTAWIENIA_TWORZENIA = {
  "pd.start": "pdStart",
  "tworzenie.limitCech": "limitCech",
  "tworzenie.limitZdolnosci": "limitZdolnosci",
  "tworzenie.limitAtutow": "limitAtutow"
};

export const MAX_ATRYBUT_TWORZENIA = 3;
export const MAX_POZIOM_TYPU_TWORZENIA = 1;

/** Sumy grup atutów z limitami: Cechy, Zdolności i wszystkie razem. */
export function sumyAtutow(koszty, limity) {
  const razem = klucz => koszty.find(g => g.klucz === klucz)?.razem ?? 0;
  const cechy = razem("cechy"), zdolnosci = razem("zdolnosci");
  return [
    { klucz: "cechy", suma: cechy, limit: limity.limitCech },
    { klucz: "zdolnosci", suma: zdolnosci, limit: limity.limitZdolnosci },
    { klucz: "atuty", suma: cechy + zdolnosci, limit: limity.limitAtutow }
  ].map(x => ({ ...x, przekroczony: x.suma > x.limit }));
}

/**
 * Uwagi do postaci w trakcie tworzenia.
 * @param {object} o
 * @param {{wartosc: number, koszty: object[]}} o.pd   wyliczone PD postaci
 * @param {object} o.limity                           limitCech, limitZdolnosci, limitAtutow
 * @param {Record<string, {wartosc: number}>} o.atrybuty
 * @param {Record<string, {poziom: number}>} o.umiejetnosci
 * @param {Record<string, {atrybut: string}>} o.definicje  umiejętność → jej atrybut (config.UMIEJETNOSCI)
 * @param {Iterable<{type: string, name: string, system: object}>} o.przedmioty
 * @returns {{klucz: string, [pole: string]: any}[]}
 */
export function uwagiTworzenia({ pd, limity, atrybuty, umiejetnosci, definicje, przedmioty }) {
  const uwagi = [];
  const lista = [...przedmioty];
  for (const typ of ["plemie", "stan", "typ"]) if (!lista.some(i => i.type === typ)) uwagi.push({ klucz: "brak", typ });
  // Wybór wykorzystany zeruje `wyborPoziom` (postac/rozwoj.mjs).
  for (const i of lista) if (i.type === "stan" && i.system.wyborPoziom > 0) uwagi.push({ klucz: "wybor", nazwa: i.name, poziom: i.system.wyborPoziom });
  for (const i of lista) {
    if (i.type === "plemie") for (const w of czekajaceWybory(i, lista)) uwagi.push({ klucz: "wyborPlemienia", plemie: i.name, nazwa: w.nazwa });
  }
  const { suma: wydatki, limit: limitZakupow, przekroczony } = zakupy(lista);
  if (przekroczony) uwagi.push({ klucz: "zakupy", suma: wydatki, limit: limitZakupow });
  if (pd.wartosc < 0) uwagi.push({ klucz: "pd", ile: -pd.wartosc });
  for (const { klucz, suma, limit, przekroczony } of sumyAtutow(pd.koszty, limity)) {
    if (przekroczony) uwagi.push({ klucz: "limit", grupa: klucz, suma, limit });
  }
  for (const [k, { wartosc }] of Object.entries(atrybuty)) {
    if (wartosc > MAX_ATRYBUT_TWORZENIA) uwagi.push({ klucz: "atrybut", atrybut: k, poziom: wartosc, limit: MAX_ATRYBUT_TWORZENIA });
    // Atrybut wolno podnieść, gdy któraś jego umiejętność ma 2 × dotychczasowy poziom. Wola nie ma umiejętności.
    const powiazane = Object.keys(definicje).filter(u => definicje[u].atrybut === k);
    const potrzebny = 2 * (wartosc - 1);
    if (wartosc > 1 && powiazane.length && !powiazane.some(u => (umiejetnosci[u]?.poziom ?? 0) >= potrzebny)) {
      uwagi.push({ klucz: "podniesienie", atrybut: k, poziom: wartosc, potrzebny });
    }
  }
  for (const [k, { poziom }] of Object.entries(umiejetnosci)) {
    const limit = 2 * (atrybuty[definicje[k]?.atrybut]?.wartosc ?? 0);
    if (poziom > limit) uwagi.push({ klucz: "umiejetnosc", umiejetnosc: k, poziom, limit });
  }
  for (const i of lista) {
    if (i.type === "typ" && i.system.poziom > MAX_POZIOM_TYPU_TWORZENIA) {
      uwagi.push({ klucz: "typ", nazwa: i.name, poziom: i.system.poziom, limit: MAX_POZIOM_TYPU_TWORZENIA });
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
