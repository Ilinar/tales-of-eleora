/**
 * Rozwój postaci: koszty archetypów, typów i stanu w PD oraz poziomy typu do pokazania na karcie.
 * Zasady: rozdz. II „Postać”, „Archetyp i Typ” (https://talesofeleora.com/postac/).
 * Bez globali Foundry (używają tego testy w Node).
 */

import { maCzasowy } from "./efekty-czasowe.mjs";

/** Domyślny mnożnik kosztu poziomu typu: „10 × Nowy Poziom” (ustawienie świata pozwala wybrać 5). */
export const MNOZNIK_TYPU = 10;

/** Drugi archetyp kosztuje 50 PD, każdy następny o 50 PD więcej. */
export const KOSZT_ARCHETYPU = 50;

/** Koszt podniesienia typu na poziom `nowy` (poziom 1 jest darmowy, przychodzi z archetypem). */
export function kosztPoziomuTypu(nowy, mnoznik = MNOZNIK_TYPU) {
  return nowy > 1 ? mnoznik * nowy : 0;
}

/** Łączny koszt typu na danym poziomie: suma kosztów poziomów 2…poziom. */
export function kosztTypu(poziom, mnoznik = MNOZNIK_TYPU) {
  let suma = 0;
  for (let p = 2; p <= poziom; p++) suma += kosztPoziomuTypu(p, mnoznik);
  return suma;
}

/** Koszt archetypu o numerze `indeks` (0 = pierwszy, darmowy; 1 = drugi, 50 PD; 2 = trzeci, 100 PD…). */
export function kosztArchetypu(indeks) {
  return Math.max(0, indeks) * KOSZT_ARCHETYPU;
}

/**
 * Koszt rozwoju w PD: archetypy (po jednym na typ), poziomy typów i stan.
 * @param {number[]} poziomyTypow  poziomy typów postaci (jeden typ = jeden archetyp)
 * @param {number} kosztStanu      koszt stanu (Kmieć 0, Mieszczanin 30, Szlachta 60)
 */
export function kosztRozwoju({ poziomyTypow = [], kosztStanu = 0, mnoznik = MNOZNIK_TYPU } = {}) {
  const archetypy = poziomyTypow.reduce((s, _, i) => s + kosztArchetypu(i), 0);
  const typy = poziomyTypow.reduce((s, p) => s + kosztTypu(p, mnoznik), 0);
  return { archetypy, typy, stan: kosztStanu, razem: archetypy + typy + kosztStanu };
}

/** Stan poziomu na karcie: osiągnięty, następny (do kupienia) albo dalszy. */
export function stanPoziomu(numer, poziom) {
  if (numer <= poziom) return "osiagniety";
  return numer === poziom + 1 ? "nastepny" : "dalszy";
}

/** Położenie poziomu wybranej drogi, który zastępuje poziom typu o nazwie „Droga …” (Mazari); null, gdy nie zastępuje. */
function poziomDrogi(typ, numer, nazwaDrogi = typ.droga) {
  if (!/^Droga\b/i.test(typ.poziomy?.[numer - 1]?.nazwa ?? "")) return null;
  const d = (typ.drogi ?? []).findIndex(x => x.nazwa === nazwaDrogi);
  const p = d < 0 ? -1 : typ.drogi[d].poziomy.findIndex(x => x.poziom === numer);
  return p < 0 ? null : { d, p };
}

/**
 * Poziomy archetypu albo typu do pokazania: poziomy o nazwie „Droga …” (Mazari) zastępuje poziom wybranej drogi
 * o tym samym numerze. Zwraca [{ numer, nazwa, opis, efekty, czasowy, droga }].
 */
export function poziomyTypu(typ, nazwaDrogi = typ.droga) {
  return (typ.poziomy ?? []).map((p, i) => {
    const numer = i + 1;
    const gdzie = poziomDrogi(typ, numer, nazwaDrogi);
    if (!gdzie) return { numer, nazwa: p.nazwa, opis: p.opis, efekty: p.efekty ?? [], czasowy: p.czasowy, droga: false };
    const droga = typ.drogi[gdzie.d], z = droga.poziomy[gdzie.p];
    return { numer, nazwa: `${z.nazwa} (${droga.nazwa})`, opis: z.opis, efekty: z.efekty ?? [], czasowy: z.czasowy, droga: true };
  });
}

/** Czy poziom zawiera zdolność (ma nazwę, opis, efekty albo efekt nakładany na cel). */
export const maZdolnosc = p => !!(p.nazwa || p.opis || p.efekty?.length || maCzasowy(p.czasowy));

/**
 * Zdolności, które postać powinna mieć jako osobne przedmioty: po jednej z każdego osiągniętego poziomu.
 * @param {{archetyp: object|null, typ: object|null, poziom: number}[]} archetypy  z `archetypyPostaci`
 * @param {(numer: number) => string} [bezNazwy]  nazwa zdolności z poziomu, który nazwy nie ma
 * @returns {{zrodlo: string, poziom: number, nazwa: string, opis: string, efekty: object[], czasowy: object}[]}
 */
export function oczekiwaneZdolnosci(archetypy, bezNazwy = numer => `Poziom ${numer}`) {
  const wynik = new Map();
  for (const { archetyp, typ, poziom } of archetypy) {
    for (const item of [archetyp, typ]) {
      if (!item) continue;
      for (const p of poziomyTypu(item.system)) {
        if (p.numer > poziom || !maZdolnosc(p)) continue;
        const zrodlo = item.id;
        wynik.set(`${zrodlo}:${p.numer}`, { zrodlo, poziom: p.numer, nazwa: p.nazwa || bezNazwy(p.numer), opis: p.opis ?? "", efekty: p.efekty, czasowy: p.czasowy });
      }
    }
  }
  return [...wynik.values()];
}

/** Równość danych bez względu na kolejność pól w obiektach. */
function rowne(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object" || Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a);
  return ka.length === Object.keys(b).length && ka.every(k => k in b && rowne(a[k], b[k]));
}

/**
 * Co zmienić na karcie, żeby zdolności zgadzały się z archetypami i typami.
 * @param {object[]} oczekiwane  z `oczekiwaneZdolnosci`
 * @param {{id: string, name: string, system: object}[]} obecne  przedmioty „zdolnosc” postaci. Zdolność bez `zrodlo`
 *   (dodana osobno) zostaje nietknięta.
 * @returns {{dodaj: object[], zmien: {id: string, zdolnosc: object}[], usun: string[]}}
 */
export function roznicaZdolnosci(oczekiwane, obecne) {
  const brakuje = new Map(oczekiwane.map(o => [`${o.zrodlo}:${o.poziom}`, o]));
  const zmien = [], usun = [];
  for (const i of obecne) {
    if (!i.system.zrodlo) continue;
    const klucz = `${i.system.zrodlo}:${i.system.poziom}`;
    const o = brakuje.get(klucz);
    if (!o) { usun.push(i.id); continue; }
    brakuje.delete(klucz);
    if (i.name !== o.nazwa || i.system.opis !== o.opis || !rowne(i.system.efekty, o.efekty)
      || !rowne(i.system.czasowy, o.czasowy)) zmien.push({ id: i.id, zdolnosc: o });
  }
  return { dodaj: [...brakuje.values()], zmien, usun };
}

/**
 * Zdolność zmieniona na karcie → ten sam zapis w jej archetypie albo typie (w poziomie albo w wybranej drodze).
 * Dzięki temu poprawki nie giną, gdy poziom spadnie i znowu wzrośnie.
 * @param {object} system  dane archetypu albo typu
 * @param {number} numer   poziom zdolności
 * @param {{nazwa?: string, opis?: string, efekty?: object[], czasowy?: object}} zmiany
 * @returns {object|null} `{ poziomy }` albo `{ drogi }`
 */
export function zapiszWPoziomie(system, numer, zmiany) {
  if (!system.poziomy?.[numer - 1]) return null;
  const gdzie = poziomDrogi(system, numer);
  if (!gdzie) return { poziomy: system.poziomy.map((p, i) => i === numer - 1 ? { ...p, ...zmiany } : p) };
  const z = { ...zmiany };
  const dopisek = ` (${system.drogi[gdzie.d].nazwa})`;
  if (z.nazwa?.endsWith(dopisek)) z.nazwa = z.nazwa.slice(0, -dopisek.length);
  return { drogi: system.drogi.map((d, i) => i !== gdzie.d ? d
    : { ...d, poziomy: d.poziomy.map((p, j) => j === gdzie.p ? { ...p, ...z } : p) }) };
}
