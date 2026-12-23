/**
 * Cofanie przycisków z czatu, które zadają obrażenia albo nakładają stan (czyste funkcje, bez Foundry).
 *
 * Kliknięcie zapisuje „migawkę” postaci przed zmianą i po niej (documents/actor.mjs → migawka). Różnica to zapis
 * zmian (`zapisZmian`), który leży na wiadomości. Prawy klik na napisie „Zadano…” liczy z zapisu, co odwrócić
 * (`odwrocenie`), względem tego, jak postać wygląda teraz.
 *
 * Migawka: { fizyczne, obuchowe, zatrucie, magia: liczby; osobne: { id stanu → poziom } (stany nałożone osobno, bez
 * Krwawienia i bez stanów z efektów czasowych); krwawienia: id efektów Krwawienia; efekty: { id → dane przedmiotu
 * „efekt” }; umierajacy, martwy: tak/nie; pamiec, cele: tekst (pamięć walki i lista Celowania) albo null }.
 */

/** Pule, które zmienia kliknięcie: liczniki obrażeń, tor Zatrucia i Magiczne Leczenie. */
export const PULE = ["fizyczne", "obuchowe", "zatrucie", "magia"];

/** Pola zapisywane w całości: wracają do stanu sprzed kliknięcia, jeśli od tamtej pory nikt ich nie zmienił. */
const CALOSC = ["pamiec", "cele"];

const liczba = v => Number(v) || 0;

/**
 * Zapis zmian jednego kliknięcia: różnica dwóch migawek tej samej postaci. Stany liczą się tylko dodane (poziomy
 * w górę), Krwawienia i efekty czasowe po id, Nieprzytomność razem z innymi stanami.
 * @returns {{pule?: object, stany?: object, krwawienia?: string[], noweEfekty?: object[], usunieteEfekty?: object[],
 *   umieranie?: true, martwy?: true, pamiec?: object, cele?: object}}
 */
export function zapisZmian(przed = {}, po = {}) {
  const zapis = {};
  for (const k of PULE) {
    const d = liczba(po[k]) - liczba(przed[k]);
    if (d) (zapis.pule ??= {})[k] = d;
  }
  for (const id of new Set([...Object.keys(przed.osobne ?? {}), ...Object.keys(po.osobne ?? {})])) {
    const d = liczba(po.osobne?.[id]) - liczba(przed.osobne?.[id]);
    if (d > 0) (zapis.stany ??= {})[id] = d;
  }
  const krwawienia = (po.krwawienia ?? []).filter(id => !(przed.krwawienia ?? []).includes(id));
  if (krwawienia.length) zapis.krwawienia = krwawienia;
  const efektyPrzed = przed.efekty ?? {}, efektyPo = po.efekty ?? {};
  const nowe = Object.keys(efektyPo).filter(id => !(id in efektyPrzed)).map(id => ({ id, nazwa: efektyPo[id]?.name ?? "" }));
  const usuniete = Object.keys(efektyPrzed).filter(id => !(id in efektyPo)).map(id => efektyPrzed[id]);
  if (nowe.length) zapis.noweEfekty = nowe;
  if (usuniete.length) zapis.usunieteEfekty = usuniete;
  if (!przed.umierajacy && po.umierajacy) zapis.umieranie = true;
  if (!przed.martwy && po.martwy) zapis.martwy = true;
  for (const k of CALOSC) {
    if ((przed[k] ?? null) !== (po[k] ?? null)) zapis[k] = { przed: przed[k] ?? null, po: po[k] ?? null };
  }
  return zapis;
}

/** Czy zapis niczego nie zmienił (np. obrażenia 0). */
export const pustyZapis = (zapis = {}) => !Object.keys(zapis ?? {}).length;

/**
 * Co zrobić, żeby cofnąć zapis, gdy postać wygląda teraz tak jak `obecna` (migawka).
 * - pule: nowe wartości (o tyle, ile zmieniło kliknięcie, nie mniej niż 0);
 * - stany: nowe poziomy stanów nałożonych osobno (o tyle, ile dodało kliknięcie);
 * - usunKrwawienia, usunEfekty: id, które nadal są na postaci; przywrocEfekty: dane efektów, które kliknięcie zastąpiło;
 * - zdejmijUmieranie, zdejmijMartwy: tylko gdy zaczęły się od tego kliknięcia i nadal trwają;
 * - pamiec, cele: { wartosc } do przywrócenia, gdy od kliknięcia nikt ich nie zmienił (inaczej brak pola).
 */
export function odwrocenie(zapis = {}, obecna = {}) {
  const wynik = { pule: {}, stany: {}, usunKrwawienia: [], usunEfekty: [], przywrocEfekty: [], zdejmijUmieranie: false, zdejmijMartwy: false };
  for (const [k, d] of Object.entries(zapis.pule ?? {})) wynik.pule[k] = Math.max(0, liczba(obecna[k]) - d);
  for (const [id, d] of Object.entries(zapis.stany ?? {})) {
    const jest = liczba(obecna.osobne?.[id]);
    if (jest > 0) wynik.stany[id] = Math.max(0, jest - d);
  }
  wynik.usunKrwawienia = (zapis.krwawienia ?? []).filter(id => (obecna.krwawienia ?? []).includes(id));
  wynik.usunEfekty = (zapis.noweEfekty ?? []).map(e => e.id).filter(id => id in (obecna.efekty ?? {}));
  wynik.przywrocEfekty = (zapis.usunieteEfekty ?? []).filter(e => e?._id && !(e._id in (obecna.efekty ?? {})));
  wynik.zdejmijUmieranie = !!zapis.umieranie && !!obecna.umierajacy;
  wynik.zdejmijMartwy = !!zapis.martwy && !!obecna.martwy;
  for (const k of CALOSC) {
    if (zapis[k] && (obecna[k] ?? null) === zapis[k].po) wynik[k] = { wartosc: zapis[k].przed };
  }
  return wynik;
}

/**
 * Kto może cofnąć wpis: MG i użytkownik, który kliknął. Wpis bez zapisanego klikającego (samoczynne nakładanie) cofa
 * tylko MG.
 * @param {{kto?: string}|null} wpis
 * @param {{uzytkownik: string, mg: boolean}} kto
 */
export function mozeCofnac(wpis, { uzytkownik, mg = false } = {}) {
  if (!wpis) return false;
  return !!mg || (!!wpis.kto && wpis.kto === uzytkownik);
}

/* ---------- Lista wpisów na wiadomości (flaga „zastosowania”) ---------- */

/** Wpis o kluczu `klucz` (null, gdy go nie ma). */
export const wpisZastosowania = (lista = [], klucz) => (lista ?? []).find(w => w.klucz === klucz) ?? null;

/** Lista z nowym wpisem; wpis o tym samym kluczu zostaje zastąpiony. */
export const dopiszWpis = (lista = [], wpis) => [...(lista ?? []).filter(w => w.klucz !== wpis.klucz), wpis];

/** Lista bez wpisu o kluczu `klucz`. */
export const bezWpisu = (lista = [], klucz) => (lista ?? []).filter(w => w.klucz !== klucz);

/**
 * Co cofnięcie zmieniło, do wpisu w czacie (słowa dobiera kod gry): pule z kierunkiem zmiany po cofnięciu, zdjęte stany,
 * liczba Krwawień, nazwy zdjętych efektów i czy postać przestała umierać.
 */
export function opisCofniecia(zapis = {}) {
  return {
    pule: Object.entries(zapis.pule ?? {}).map(([typ, d]) => ({ typ, zmiana: -d })),
    stany: Object.keys(zapis.stany ?? {}),
    krwawienia: (zapis.krwawienia ?? []).length,
    efekty: (zapis.noweEfekty ?? []).map(e => e.nazwa).filter(Boolean),
    umieranie: !!zapis.umieranie,
    martwy: !!zapis.martwy
  };
}
