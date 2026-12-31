/**
 * Atut na początku gry (pole `poczatek` cechy): zmienia sakiewkę i kwotę na zakupy w kreatorze, daje umiejętności
 * startowe i rzeczy albo zabiera rzeczy od stanu i plemienia. Najpierw działa „ustaw” (przy kilku atutach najniższa
 * kwota), potem „dodaj”, więc kolejność wybierania stanu i atutów nie ma znaczenia. Kwoty w groszach.
 * Bez globali Foundry (używają tego testy w Node).
 */
import { SYSTEM_ID } from "../config.mjs";

const GROSZE_W_GRYFIE = 100;
const n = v => Number(v) || 0;

/**
 * Flaga atutu i stanu: to, co daje, jest już na karcie, więc trzeba to cofnąć razem z nim. Atut ma w niej kopię pola
 * `poczatek` z chwili naliczenia, żeby po zmianie w jego oknie cofnąć dokładnie to, co dał.
 */
export const FLAGA_NALICZONE = "naliczone";
/** Flaga atutu: poziomy umiejętności kupione za PD, zanim atut je podniósł. Wracają po jego usunięciu. */
export const FLAGA_KUPIONE = "kupione";
export const naliczone = item => !!item?.flags?.[SYSTEM_ID]?.[FLAGA_NALICZONE];

/** To, co atut już dał postaci (pole `poczatek` z chwili naliczenia), albo null. */
export function naliczonyPoczatek(item) {
  const f = item?.flags?.[SYSTEM_ID]?.[FLAGA_NALICZONE];
  return f ? (typeof f === "object" ? f : item.system.poczatek) : null;
}

/** Porównanie nazw tak samo jak przy szukaniu w kompendiach (bez wielkości liter). */
export const taSamaNazwa = (a, b) => String(a ?? "").trim().localeCompare(String(b ?? "").trim(), "pl", { sensitivity: "base" }) === 0;

/** Nazwy z listy bez pustych wierszy; stara kopia pola `poczatek` może nie mieć tej listy. */
export const niepuste = lista => (lista ?? []).filter(x => x?.trim());

/** Czy atut coś daje albo zabiera na początku gry. */
export const maPoczatek = p => !!p && !!(p.sakiewka || p.zakupy || p.bezEkwipunku || p.bezUmiejetnosciStanu || p.umiejetnosci?.length
  || p.atrybuty?.length || p.zaklecia > 0 || p.drugiWybor?.trim()
  || ["daje", "zabiera", "atuty", "zabieraAtuty", "slowa"].some(k => niepuste(p[k]).length));

/** Kwota po zmianach [{ tryb, ile }]: najniższe „ustaw” zamiast podstawy, potem suma „dodaj”; nie mniej niż 0. */
function poZmianach(podstawa, zmiany) {
  const ustaw = zmiany.filter(z => z.tryb === "ustaw").map(z => z.ile);
  const dodaj = zmiany.filter(z => z.tryb === "dodaj").reduce((s, z) => s + z.ile, 0);
  return Math.max(0, (ustaw.length ? Math.min(...ustaw) : podstawa) + dodaj);
}

/** { gryfy, grosze } → grosze. */
export const wGroszach = s => n(s?.gryfy) * GROSZE_W_GRYFIE + n(s?.grosze);

/** Grosze → { gryfy, grosze }. */
export const naSakiewke = ile => ({ gryfy: Math.floor(ile / GROSZE_W_GRYFIE), grosze: ile % GROSZE_W_GRYFIE });

/**
 * Pieniądze, z którymi postać zaczyna.
 * @param {object|null} stan   `system` stanu, który dał już sakiewkę; null = żaden
 * @param {object[]} atuty     pola `poczatek` atutów
 */
export function sakiewkaPoczatkowa(stan, atuty) {
  return poZmianach(wGroszach(stan), atuty.map(p => ({ tryb: p.sakiewka, ile: wGroszach(p) })));
}

/** Kwota na zakupy przy tworzeniu postaci; null = bez limitu (nie ma stanu albo stan go nie podaje). */
export function limitZakupow(stan, atuty) {
  const podstawa = n(stan?.limitGryfow) * GROSZE_W_GRYFIE;
  if (!podstawa && !atuty.some(p => p.zakupy === "ustaw")) return null;
  return poZmianach(podstawa, atuty.map(p => ({ tryb: p.zakupy, ile: n(p.limitGryfow) * GROSZE_W_GRYFIE })));
}

/** Czy któryś atut zabiera rzecz o tej nazwie. `odStanu`: rzecz dał stan, a nie plemię. */
export const zabieraRzecz = (atuty, nazwa, odStanu) =>
  atuty.some(p => (odStanu && p.bezEkwipunku) || niepuste(p.zabiera).some(x => taSamaNazwa(x, nazwa)));

/**
 * Nazwy rzeczy stanu albo plemienia, które wracają po usunięciu atutu: zabierał je tylko on i nie ma ich na karcie.
 * @param {string[]} ekwipunek  nazwy, które daje stan albo plemię
 * @param {string[]} naKarcie   nazwy rzeczy od tego stanu albo plemienia, które postać ma
 * @param {object} usuniety     pole `poczatek` usuniętego atutu
 * @param {object[]} pozostale  pola `poczatek` pozostałych atutów
 * @param {boolean} odStanu
 */
export function doPrzywrocenia(ekwipunek, naKarcie, usuniety, pozostale, odStanu) {
  const sa = [...naKarcie];
  return niepuste(ekwipunek).filter(nazwa => {
    if (!zabieraRzecz([usuniety], nazwa, odStanu) || zabieraRzecz(pozostale, nazwa, odStanu)) return false;
    const i = sa.findIndex(x => taSamaNazwa(x, nazwa));
    if (i < 0) return true;
    sa.splice(i, 1);
    return false;
  });
}
