/**
 * Cofanie przycisków z czatu, które zadają obrażenia albo nakładają stan (czyste funkcje, bez Foundry).
 *
 * Kliknięcie zapisuje „migawkę” postaci przed zmianą i po niej (documents/actor.mjs → migawka). Różnica to zapis
 * zmian (`zapisZmian`), który leży we fladze postaci (zapisuje go MG). Prawy klik na napisie „Zadano…” liczy z zapisu,
 * co odwrócić (`odwrocenie`), względem tego, jak postać wygląda teraz.
 *
 * Migawka: { max: Zdrowie maksymalne; fizyczne, obuchowe, zatrucie, magia: liczby; osobne: { id stanu → poziom } (stany
 * nałożone osobno, bez Krwawienia i bez stanów z efektów czasowych); osobneZrodla: { id stanu → źródła: kto nałożył i Siła,
 * rules/wyzwolenie.mjs }; zmeczenie: poziom Zmęczenia ze wszystkich źródeł;
 * krwawienia: id efektów Krwawienia; krwawieniaDane: { id → {poziom, tury} }; efekty: { id → dane przedmiotu „efekt” }; umierajacy, martwy: tak/nie;
 * krwawienieUmierania: id Krwawienia, które zaczęło umieranie (albo null); pamiec: tekst albo null; koncentracjaMod: zmiana
 * Koncentracji do końca zaklęcia (system.magia.koncentracjaMod) }.
 */
import { SYSTEM_ID, STANY } from "../config.mjs";
import { indeksWpisu } from "./celowanie.mjs";

/** Pule, które zmienia kliknięcie: liczniki obrażeń, tor Zatrucia i Magiczne Leczenie. */
export const PULE = ["fizyczne", "obuchowe", "zatrucie", "magia"];

/** Zmęczenie, od którego postać traci przytomność (actor.mjs → #omdlejZeZmeczenia). */
const OMDLENIE_ZMECZENIA = 5;

const liczba = v => Number(v) || 0;

const zapisZrodel = (zrodla = []) => JSON.stringify((zrodla ?? []).map(z => [z.sprawca ?? "", liczba(z.ile), liczba(z.sila)]));
const teSameZrodla = (a, b) => zapisZrodel(a) === zapisZrodel(b);

/** Trudność Iluzji zapisana na wpisie „Iluzja” (0: to nie jest taki wpis). */
const trudnoscIluzji = efekt => liczba(efekt?.flags?.[SYSTEM_ID]?.trudnoscIluzji);

/**
 * Źródła stanu po cofnięciu: jak przed kliknięciem, a gdy późniejsze kliknięcie zmieniło już tylko Trudność (druga nieudana
 * próba), każda Trudność wraca o tyle, ile zabrało to kliknięcie. Null: źródła są inne, więc nic nie wraca.
 */
function zrodlaPoCofnieciu(stan, obecne = [], { przed = [], po = [] } = {}) {
  if (teSameZrodla(obecne, po)) return przed;
  const uklad = lista => zapisZrodel((lista ?? []).map(z => ({ ...z, sila: 0 })));
  if (uklad(obecne) !== uklad(po) || uklad(przed) !== uklad(po)) return null;
  const roznice = przed.map((z, i) => liczba(z.sila) === liczba(po[i].sila) ? 0 : (liczba(z.sila) || liczba(STANY[stan]?.wyzwolenie) || NaN) - liczba(po[i].sila));
  return roznice.some(Number.isNaN) ? null : obecne.map((z, i) => ({ ...z, sila: roznice[i] ? Math.max(1, liczba(z.sila) + roznice[i]) : liczba(z.sila) }));
}

/**
 * Zapis zmian jednego kliknięcia: różnica dwóch migawek tej samej postaci. Stany liczą się tylko dodane (poziomy
 * w górę), Krwawienia i efekty czasowe po id, Nieprzytomność razem z innymi stanami.
 * `zdjecie`: kliknięcie zdejmuje stany (efekt z polem „zdejmij”, rules/efekty-rodzaje.mjs), więc zapis ma też część
 * `zdjete`: o ile spadły stany nałożone osobno, Krwawienia sprzed zmiany, które zniknęły albo osłabły, i efekty czasowe,
 * którym ubyło stanów (dane sprzed zmiany).
 * `zrodla`: kto nałożył stan osobny i z jaką Trudnością Wyzwolenia, przed kliknięciem i po nim. `iluzje`: o ile spadła
 * Trudność na wpisach „Iluzja”.
 * @returns {{pule?: object, stany?: object, zrodla?: object, krwawienia?: string[], noweEfekty?: object[], usunieteEfekty?: object[],
 *   umieranie?: true, martwy?: true, pamiec?: object, zdjete?: {stany?: object, krwawienia?: object[], efekty?: object[]}}}
 */
export function zapisZmian(przed = {}, po = {}, { zdjecie = false } = {}) {
  const zapis = {};
  for (const k of PULE) {
    const d = liczba(po[k]) - liczba(przed[k]);
    if (d) (zapis.pule ??= {})[k] = d;
  }
  for (const id of new Set([...Object.keys(przed.osobne ?? {}), ...Object.keys(po.osobne ?? {})])) {
    const d = liczba(po.osobne?.[id]) - liczba(przed.osobne?.[id]);
    if (d > 0) (zapis.stany ??= {})[id] = d;
  }
  for (const id of new Set([...Object.keys(przed.osobneZrodla ?? {}), ...Object.keys(po.osobneZrodla ?? {})])) {
    const zrodla = { przed: przed.osobneZrodla?.[id] ?? [], po: po.osobneZrodla?.[id] ?? [] };
    if (!teSameZrodla(zrodla.przed, zrodla.po)) (zapis.zrodla ??= {})[id] = zrodla;
  }
  const krwawienia = (po.krwawienia ?? []).filter(id => !(przed.krwawienia ?? []).includes(id));
  if (krwawienia.length) zapis.krwawienia = krwawienia;
  const efektyPrzed = przed.efekty ?? {}, efektyPo = po.efekty ?? {};
  const nowe = Object.keys(efektyPo).filter(id => !(id in efektyPrzed)).map(id => ({ id, nazwa: efektyPo[id]?.name ?? "" }));
  const usuniete = Object.keys(efektyPrzed).filter(id => !(id in efektyPo)).map(id => efektyPrzed[id]);
  if (nowe.length) zapis.noweEfekty = nowe;
  if (usuniete.length) zapis.usunieteEfekty = usuniete;
  // Nieudane Wyzwolenie spod Iluzji: niższa Trudność na tym samym wpisie.
  for (const id of Object.keys(efektyPo)) {
    const roznica = id in efektyPrzed ? trudnoscIluzji(efektyPrzed[id]) - trudnoscIluzji(efektyPo[id]) : 0;
    if (roznica) (zapis.iluzje ??= {})[id] = roznica;
  }
  // Utrata Koncentracji z efektu (Niepojęty Majestacie): o ile zmienił się koncentracjaMod.
  // Zapis wartości przed i po: cofnięcie działa tylko wtedy, gdy od kliknięcia nikt jej nie zmienił (jak pamięć walki).
  const koncentracja = liczba(po.koncentracjaMod) - liczba(przed.koncentracjaMod);
  if (koncentracja) zapis.koncentracja = { przed: liczba(przed.koncentracjaMod), po: liczba(po.koncentracjaMod) };
  if (!przed.umierajacy && po.umierajacy) zapis.umieranie = true;
  if (!przed.martwy && po.martwy) zapis.martwy = true;
  if ((przed.pamiec ?? null) !== (po.pamiec ?? null)) zapis.pamiec = { przed: przed.pamiec ?? null, po: po.pamiec ?? null };
  if (zdjecie) {
    // Efekt, który zniknął w całości (ostatni stan zdjęty, Siła spadła do 0), też liczy się jako zdjęty: wraca przy cofnięciu.
    const zdjete = zdjeteStany(przed, po);
    if (Object.keys(zdjete).length || usuniete.length) zapis.zdjete = zdjete;
  }
  return zapis;
}

/** Co zdjęło kliknięcie ze zdejmowaniem stanów (część `zdjete` zapisu zmian). */
function zdjeteStany(przed, po) {
  const wynik = {};
  for (const [id, p] of Object.entries(przed.osobne ?? {})) {
    const d = liczba(p) - liczba(po.osobne?.[id]);
    if (d > 0) (wynik.stany ??= {})[id] = d;
  }
  const krwawienia = Object.entries(przed.krwawieniaDane ?? {}).filter(([id, k]) => {
    const teraz = po.krwawieniaDane?.[id];
    return !teraz || liczba(teraz.poziom) < liczba(k.poziom);
  }).map(([id, k]) => ({ id, poziom: liczba(k.poziom), tury: liczba(k.tury) }));
  if (krwawienia.length) wynik.krwawienia = krwawienia;
  const efekty = Object.entries(przed.efekty ?? {}).filter(([id]) => id in (po.efekty ?? {}))
    .map(([id, e]) => ({ _id: e?._id ?? id, name: e?.name ?? "", zmiany: zmianyStanow(e?.system?.stany, po.efekty[id]?.system?.stany) }))
    .filter(e => e.zmiany.length);
  if (efekty.length) wynik.efekty = efekty;
  return wynik;
}

/**
 * O ile kliknięcie zmieniło stany jednego efektu: dla każdego stanu ubytek poziomu i Siły (ujemny przy wzroście, np.
 * Siła dodana do Unieruchomienia) oraz wpis sprzed kliknięcia, który wraca, gdy stanu już nie ma.
 */
function zmianyStanow(przed = [], po = []) {
  const zmiany = [];
  for (const stan of new Set([...(przed ?? []), ...(po ?? [])].map(s => s?.stan).filter(Boolean))) {
    const a = (przed ?? []).find(s => s?.stan === stan), b = (po ?? []).find(s => s?.stan === stan);
    const poziom = (a ? liczba(a.poziom) || 1 : 0) - (b ? liczba(b.poziom) || 1 : 0);
    const sila = liczba(a?.sila) - liczba(b?.sila);
    if (poziom || sila) zmiany.push({ stan, poziom, sila, ...(a && { wpis: { ...a } }) });
  }
  return zmiany;
}

/**
 * Stany efektu po cofnięciu jednego kliknięcia: tylko zmiany z tego kliknięcia (`zmiany` z zmianyStanow) względem
 * tego, co efekt ma teraz. Stan zdjęty w całości wraca z wpisem sprzed kliknięcia, stan bez poziomów znika.
 */
export function stanyPoCofnieciu(obecne = [], zmiany = []) {
  const lista = (obecne ?? []).map(s => ({ ...s }));
  for (const z of zmiany ?? []) {
    const i = lista.findIndex(s => s?.stan === z.stan);
    if (i < 0) {
      if (z.poziom > 0 && z.wpis) lista.push({ ...z.wpis });
      continue;
    }
    const s = lista[i];
    const poziom = (liczba(s.poziom) || 1) + z.poziom;
    if (poziom <= 0) { lista.splice(i, 1); continue; }
    s.poziom = poziom;
    if (z.sila) s.sila = Math.max(0, liczba(s.sila) + z.sila);
  }
  return lista;
}

/** Czy zapis niczego nie zmienił (np. obrażenia 0). */
export const pustyZapis = (zapis = {}) => !Object.keys(zapis ?? {}).length;

/** Czy zapis zmienił Zdrowie (obrażenia Fizyczne albo Obuchowe), Nieprzytomność albo umieranie. */
const dotykaPrzytomnosci = zapis => ["fizyczne", "obuchowe"].some(k => zapis.pule?.[k])
  || !!zapis.stany?.nieprzytomnosc || !!zapis.umieranie || !!zapis.martwy;

/**
 * Co zrobić, żeby cofnąć zapis, gdy postać wygląda teraz tak jak `obecna` (migawka).
 * - pule: nowe wartości (o tyle, ile zmieniło kliknięcie, nie mniej niż 0); zdrowie: Zdrowie po cofnięciu;
 * - stany: nowe poziomy stanów nałożonych osobno (o tyle, ile dodało kliknięcie), bez Nieprzytomności;
 * - zrodla: kto nałożył stan i Trudność Wyzwolenia (zrodlaPoCofnieciu); iluzje: nowa Trudność wpisów „Iluzja”, które są;
 * - Nieprzytomność, umieranie i śmierć zgadzają się ze Zdrowiem po cofnięciu: przy Zdrowiu powyżej 0 znikają
 *   (Nieprzytomność osobna, nie z Zmęczenia; śmierć tylko ta z tego kliknięcia), a przy 0 i niżej zostają, także gdy
 *   zaczęło je to kliknięcie. Nowego umierania cofanie nie zaczyna; `przypomnij`: cofnięte leczenie zbiło Zdrowie do 0
 *   albo niżej i MG ma to rozstrzygnąć;
 * - usunKrwawienia: Krwawienia z kliknięcia, które nadal są (bez Krwawienia umierającego, jeśli dalej umiera), oraz
 *   Krwawienie umierania, gdy umieranie znika;
 * - usunEfekty: efekty z kliknięcia, które nadal są; przywrocEfekty: efekty, które kliknięcie zastąpiło, tylko gdy
 *   efekt z kliknięcia nadal był na postaci (sam nie minął);
 * - pamiec: { wartosc } do przywrócenia, gdy od kliknięcia nikt jej nie zmieniła (inaczej brak pola);
 * - przy zapisie ze zdejmowaniem (`zdjete`): stany osobne wracają o tyle, ile zdjęło kliknięcie (`stany`, razem
 *   z cofaniem dodanych), przywrocKrwawienia: Krwawienia sprzed kliknięcia (`id` istniejącego, które osłabło, albo
 *   nowe w miejsce zdjętego), przywrocEfekty: efekty zdjęte przez kliknięcie (także te, które zniknęły w całości),
 *   których nie ma, zmienEfekty: efekty, którym kliknięcie zmieniło stany, odzyskują tylko te zmiany (stanyPoCofnieciu);
 * - koncentracjaMod: wartość sprzed kliknięcia, gdy od kliknięcia nikt jej nie zmienił.
 */
export function odwrocenie(zapis = {}, obecna = {}) {
  const wynik = { pule: {}, stany: {}, zrodla: {}, iluzje: {}, usunKrwawienia: [], usunEfekty: [], przywrocEfekty: [], przywrocKrwawienia: [], zmienEfekty: [],
    zdejmijNieprzytomnosc: false, zdejmijUmieranie: false, zdejmijMartwy: false, przypomnij: false };
  for (const [k, d] of Object.entries(zapis.pule ?? {})) wynik.pule[k] = Math.max(0, liczba(obecna[k]) - d);
  // koncentracjaMod bywa ujemny (Inkantacja), więc bez dolnej granicy 0.
  // Stary zapis trzymał samą różnicę. Nowy cofa tylko wtedy, gdy Koncentracja jest taka jak zaraz po kliknięciu.
  const k = zapis.koncentracja;
  if (typeof k === "number" && k) wynik.koncentracjaMod = liczba(obecna.koncentracjaMod) - k;
  else if (k && liczba(obecna.koncentracjaMod) === liczba(k.po)) wynik.koncentracjaMod = liczba(k.przed);
  for (const [id, d] of Object.entries(zapis.stany ?? {})) {
    if (id === "nieprzytomnosc") continue;
    const jest = liczba(obecna.osobne?.[id]);
    if (jest > 0) wynik.stany[id] = Math.max(0, jest - d);
  }
  for (const [id, z] of Object.entries(zapis.zrodla ?? {})) {
    const zrodla = zrodlaPoCofnieciu(id, obecna.osobneZrodla?.[id], z);
    if (zrodla) wynik.zrodla[id] = zrodla;
  }
  for (const [id, roznica] of Object.entries(zapis.iluzje ?? {})) {
    const teraz = trudnoscIluzji(obecna.efekty?.[id]);
    if (teraz) wynik.iluzje[id] = Math.max(1, teraz + roznica);
  }
  const fizyczne = "fizyczne" in wynik.pule ? wynik.pule.fizyczne : liczba(obecna.fizyczne);
  const obuchowe = "obuchowe" in wynik.pule ? wynik.pule.obuchowe : liczba(obecna.obuchowe);
  wynik.zdrowie = liczba(obecna.max) - fizyczne - obuchowe;

  const krwawienieUmierania = obecna.umierajacy ? obecna.krwawienieUmierania ?? null : null;
  let umiera = !!obecna.umierajacy;
  if (dotykaPrzytomnosci(zapis)) {
    if (wynik.zdrowie > 0) {
      wynik.zdejmijNieprzytomnosc = liczba(obecna.osobne?.nieprzytomnosc) > 0 && liczba(obecna.zmeczenie) < OMDLENIE_ZMECZENIA;
      wynik.zdejmijUmieranie = umiera;
      wynik.zdejmijMartwy = !!zapis.martwy && !!obecna.martwy;
      umiera = false;
    } else {
      // Cofnięte leczenie (ujemna różnica obrażeń) zbiło Zdrowie do 0 albo niżej.
      wynik.przypomnij = ["fizyczne", "obuchowe"].some(k => (zapis.pule?.[k] ?? 0) < 0);
    }
  }
  const obecneKrwawienia = obecna.krwawienia ?? [];
  wynik.usunKrwawienia = (zapis.krwawienia ?? []).filter(id => obecneKrwawienia.includes(id) && !(umiera && id === krwawienieUmierania));
  if (wynik.zdejmijUmieranie && krwawienieUmierania && obecneKrwawienia.includes(krwawienieUmierania)
    && !wynik.usunKrwawienia.includes(krwawienieUmierania)) wynik.usunKrwawienia.push(krwawienieUmierania);

  wynik.usunEfekty = (zapis.noweEfekty ?? []).map(e => e.id).filter(id => id in (obecna.efekty ?? {}));
  // Stary efekt wraca tylko w miejsce efektu z kliknięcia, który cofnięcie właśnie zdejmuje (nie minął sam).
  wynik.przywrocEfekty = wynik.usunEfekty.length || zapis.zdjete
    ? (zapis.usunieteEfekty ?? []).filter(e => e?._id && !(e._id in (obecna.efekty ?? {}))) : [];
  const zdjete = zapis.zdjete ?? {};
  for (const [id, d] of Object.entries(zdjete.stany ?? {})) wynik.stany[id] = (wynik.stany[id] ?? liczba(obecna.osobne?.[id])) + d;
  const krwawieniaTeraz = obecna.krwawieniaDane ?? {};
  wynik.przywrocKrwawienia = (zdjete.krwawienia ?? []).filter(k => k.id in krwawieniaTeraz ? liczba(krwawieniaTeraz[k.id].poziom) < k.poziom : true)
    .map(k => (k.id in krwawieniaTeraz ? { ...k } : { poziom: k.poziom, tury: k.tury }));
  wynik.zmienEfekty = (zdjete.efekty ?? []).filter(e => e?._id && e._id in (obecna.efekty ?? {}))
    .map(e => ({ id: e._id, stany: e.zmiany ? stanyPoCofnieciu(obecna.efekty[e._id]?.system?.stany, e.zmiany) : e.system?.stany ?? [] }));
  if (zapis.pamiec && (obecna.pamiec ?? null) === zapis.pamiec.po) wynik.pamiec = { wartosc: zapis.pamiec.przed };
  return wynik;
}

/**
 * Cofnięcie „Zdejmij” z karty skutków obszaru (walka/obszary-skutki.mjs): wraca dokładnie zdjęty stan z jego poziomem.
 * Efekt, który po zdjęciu zniknął, wraca cały (ten sam id), chyba że postać ma już efekt o tym samym kluczu. Efekt,
 * który został, dostaje zdjęty stan z powrotem, jeśli go nie ma.
 * @param {object[]} zdjete  dane efektów sprzed zdjęcia (Item#toObject: _id, system.klucz, system.stany)
 * @param {string} stan  id zdjętego stanu
 * @param {Object<string, {klucz?: string, stany?: object[]}>} obecne  efekty postaci teraz: id → klucz i lista stanów
 * @returns {{utworz: object[], zmien: {id: string, stany: object[]}[]}}
 */
export function przywrocenieZdjetych(zdjete = [], stan = "", obecne = {}) {
  const wynik = { utworz: [], zmien: [] };
  for (const przed of zdjete ?? []) {
    const wpis = (przed?.system?.stany ?? []).find(s => s?.stan === stan);
    if (!wpis || !przed._id) continue;
    const teraz = obecne?.[przed._id];
    if (teraz) {
      const stany = teraz.stany ?? [];
      if (!stany.some(s => s?.stan === stan)) wynik.zmien.push({ id: przed._id, stany: [...stany, { ...wpis }] });
      continue;
    }
    const klucz = przed.system?.klucz;
    if (klucz && Object.values(obecne ?? {}).some(e => e?.klucz === klucz)) continue;
    wynik.utworz.push(przed);
  }
  return wynik;
}

/**
 * Celowanie z przycisku karty (Rozpoznanie Gruntu) cofnięte o tyle poziomów, ile dodało kliknięcie, na tym celu.
 * Wpis, któremu zostało 0 poziomów i nie jest Oznaczony, znika. Gdy wpisu już nie ma (atak zużył Celowanie), nic.
 * @returns {{lista: object[], cofniete: number}}
 */
export function cofnijCelowanie(lista = [], cel = {}, ile = 1) {
  const i = (lista ?? []).findIndex(w => (cel.token ? w.token === cel.token : !w.token && w.aktor === (cel.aktor ?? "")));
  const j = i >= 0 ? i : indeksWpisu(lista ?? [], cel);
  const w = j >= 0 ? lista[j] : null;
  if (!w || !(w.poziom > 0)) return { lista: lista ?? [], cofniete: 0 };
  const cofniete = Math.min(w.poziom, Math.max(0, ile));
  const nowa = lista.map(x => ({ ...x }));
  nowa[j].poziom -= cofniete;
  if (nowa[j].poziom <= 0 && !nowa[j].oznaczenie) nowa.splice(j, 1);
  return { lista: nowa, cofniete };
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

/* ---------- Listy wpisów (znaczniki na wiadomości, zapisy zmian we fladze postaci) ---------- */

/** Wpis o kluczu `klucz` (null, gdy go nie ma). */
export const wpisZastosowania = (lista = [], klucz) => (lista ?? []).find(w => w.klucz === klucz) ?? null;

/** Lista z nowym wpisem; wpis o tym samym kluczu zostaje zastąpiony. */
export const dopiszWpis = (lista = [], wpis) => [...(lista ?? []).filter(w => w.klucz !== wpis.klucz), wpis];

/** Lista bez wpisu o kluczu `klucz`. */
export const bezWpisu = (lista = [], klucz) => (lista ?? []).filter(w => w.klucz !== klucz);

/** Klucz zapisu zmian we fladze postaci: wiadomość i przycisk. */
export const kluczZapisu = (wiadomosc, klucz) => `${wiadomosc}|${klucz}`;

/** Najwięcej zapisów zmian na jednej postaci; najstarsze odpadają (ich napisów nie da się już cofnąć). */
export const LIMIT_ZAPISOW = 40;

/**
 * Lista zapisów zmian postaci po dopisaniu nowego: bez zapisów usuniętych wiadomości (`istnieje(id)`) i najwyżej
 * LIMIT_ZAPISOW najnowszych.
 */
export function dopiszZapis(lista = [], zapis, istnieje = () => true) {
  const zostaja = (lista ?? []).filter(z => z.klucz !== zapis.klucz && istnieje(z.wiadomosc));
  return [...zostaja, zapis].slice(-LIMIT_ZAPISOW);
}

/**
 * Zapis zmian, który wolno cofnąć: zgadza się wiadomość i przycisk, a cofa MG albo ten, kto kliknął.
 * @returns {object|null}
 */
export function zapisDoCofniecia(lista = [], { wiadomosc, klucz, uzytkownik, mg = false }) {
  const z = wpisZastosowania(lista, kluczZapisu(wiadomosc, klucz));
  if (!z || z.wiadomosc !== wiadomosc || z.przycisk !== klucz) return null;
  return mozeCofnac(z, { uzytkownik, mg }) ? z : null;
}

/**
 * Co cofnięcie naprawdę zmieniło, do wpisu w czacie (słowa dobiera kod gry), z wyniku `odwrocenie` i stanu sprzed
 * cofnięcia: pule z kierunkiem zmiany, zdjęte stany, liczba Krwawień, nazwy zdjętych efektów, umieranie, śmierć,
 * Celowanie, czy pamięć walki została i czy MG ma rozstrzygnąć przytomność.
 */
export function opisCofniecia(o = {}, obecna = {}, zapis = {}, { celowanie = 0 } = {}) {
  const nazwy = Object.fromEntries((zapis.noweEfekty ?? []).map(e => [e.id, e.nazwa]));
  // Zdjęte kliknięciem i przywrócone (tylko przy zapisie ze zdejmowaniem): stany osobne, Krwawienia i efekty.
  const przywrocone = [...Object.entries(o.stany ?? {}).filter(([id, p]) => p > liczba(obecna.osobne?.[id])).map(([id]) => id),
    ...((o.przywrocKrwawienia ?? []).length ? ["krwawienie"] : [])];
  const przywroconeEfekty = zapis.zdjete ? [...(o.przywrocEfekty ?? []).map(e => e.name),
    ...(o.zmienEfekty ?? []).map(e => obecna.efekty?.[e.id]?.name)].filter(Boolean) : [];
  // Sama Trudność Wyzwolenia: stan był i jest, wraca tylko liczba (nieudane Wyzwolenie).
  const trudnosci = Object.keys(o.zrodla ?? {}).filter(id => liczba(obecna.osobne?.[id]) > 0 && liczba(o.stany?.[id] ?? obecna.osobne[id]) === liczba(obecna.osobne[id]));
  if (Object.keys(o.iluzje ?? {}).length) trudnosci.push("iluzja");
  return {
    ...(trudnosci.length && { trudnosci }),
    ...(przywrocone.length && { przywrocone }), ...(przywroconeEfekty.length && { przywroconeEfekty }),
    pule: Object.entries(o.pule ?? {}).map(([typ, v]) => ({ typ, zmiana: v - liczba(obecna[typ]) })).filter(p => p.zmiana),
    stany: [...Object.entries(o.stany ?? {}).filter(([id, p]) => p < liczba(obecna.osobne?.[id])).map(([id]) => id),
      ...(o.zdejmijNieprzytomnosc ? ["nieprzytomnosc"] : [])],
    krwawienia: (o.usunKrwawienia ?? []).length,
    efekty: (o.usunEfekty ?? []).map(id => nazwy[id]).filter(Boolean),
    umieranie: !!o.zdejmijUmieranie,
    martwy: !!o.zdejmijMartwy,
    celowanie,
    pamiecZostala: !!zapis.pamiec && !o.pamiec,
    przypomnij: !!o.przypomnij
  };
}
