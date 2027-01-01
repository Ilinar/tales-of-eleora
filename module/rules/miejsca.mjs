/**
 * Miejsca na rzeczy w Ekwipunku (zasady: „Noszenie Przedmiotów”, „Plecak”, „Pas Stalomiota”, „Pas Alchemika”).
 *
 * Postać nosi 3 bronie i 3 przedmioty użytkowe, a każda rzecz ponad limit daje +1 Ciężaru. Tu jest całe liczenie:
 * co leży w której siatce, co jest ponad limit, co jest w plecaku i w pasach. Niczego nie zapisuje.
 *
 * Kolejność rzeczy to pole `sort` (gracz zmienia ją myszą): pierwsze trzy stoją w siatce, reszta jest ponad limit.
 * Preparat (receptura) z `ilosc` 3 zajmuje trzy miejsca, każda sztuka osobno; przedmiot z `ilosc` 3 tak samo.
 */
import { SYSTEM_ID, MIEJSCA_NA_RZECZY, POCISKI_KOLCZANU } from "../config.mjs";

const calk = v => Math.max(0, Math.floor(Number(v) || 0));
const klucz = nazwa => String(nazwa ?? "").trim().toLocaleLowerCase("pl");

/** Rzeczy z kart sprzed pola `pojemnik` rozpoznajemy po nazwie wpisu ze strony. */
const POJEMNIKI_Z_NAZWY = { "plecak": "plecak", "pas stalomiota": "pasBroni", "pas alchemika": "pasPreparatow", "kołczan": "kolczan" };
const ZESTAWY_Z_NAZWY = { "zestaw podróżny": ["Plecak", "Koce i Skóry", "Zestaw Obozowy"] };
const MEDYCZNE_Z_NAZWY = ["bandaż", "opatrunek", "apteczka"];

/** Rodzaj pojemnika (klucz z config.POJEMNIKI) albo „”. */
export const rodzajPojemnika = item => item?.type !== "przedmiot" ? "" : item.system?.pojemnik || POJEMNIKI_Z_NAZWY[klucz(item.name)] || "";
/**
 * Nazwy rzeczy, na które rozkłada się zestaw; pusta lista, gdy to nie zestaw. Kopie z własnego pakietu są osobno (kopiePakietu).
 * Flaga `wlasnaZawartosc`: ktoś zmienił listę w oknie, więc pusta zostaje pusta i nie wraca z nazwy.
 */
export const zawartoscZestawu = item => item?.type !== "przedmiot" ? []
  : item.system?.zawartosc?.length || item.flags?.[SYSTEM_ID]?.wlasnaZawartosc ? [...item.system?.zawartosc ?? []] : ZESTAWY_Z_NAZWY[klucz(item.name)] ?? [];
/** Rzeczy z własnego pakietu (pole `pakiet`): całe kopie, a nie nazwy. */
export const kopiePakietu = item => item?.type === "przedmiot" ? item.system?.pakiet ?? [] : [];
/** Czy przedmiot da się rozpakować. */
export const czyZestaw = item => zawartoscZestawu(item).length > 0 || kopiePakietu(item).length > 0;
/** Rzecz medyczna mieści się w Pasie Alchemika tak samo jak preparat. */
export const medyczny = item => item?.type === "przedmiot" && (!!item.system?.medyczny || MEDYCZNE_Z_NAZWY.includes(klucz(item.name)));

/** Czy rzecz pasuje do pasa: Stalomiota mieści broń miotaną i jednoręczne pistolety, Alchemika preparaty i rzeczy medyczne. */
export function pasujeDoPasa(item, pas) {
  if (pas === "pasPreparatow") return item.type === "receptura" || medyczny(item);
  const rodzaje = item.type === "bron" ? item.system?.rodzaje ?? [] : [];
  return rodzaje.includes("miotana") || (rodzaje.includes("palna") && !rodzaje.includes("dwureczna"));
}

/** Broń, która nie zajmuje miejsca: atak bez broni i część ciała. */
export const bezMiejsca = item => item.type === "bron" && !!(item.system?.bezBroni || item.system?.naturalna);

/* ---------- Sztuki preparatu ---------- */

const POLA_SZTUK = { plecak: "wPlecaku", pas: "wPasie", schowek: "wSchowku" };

/**
 * Gdzie leżą gotowe sztuki preparatu. Suma nigdy nie przekracza `ilosc`: zużyta sztuka schodzi najpierw z tych pod ręką,
 * potem z pasa, z plecaka i na końcu ze schowka.
 * @returns {{reka: number, pas: number, plecak: number, schowek: number}}
 */
export function podzialSztuk(system) {
  let zostalo = calk(system?.ilosc);
  const w = {};
  for (const k of ["schowek", "plecak", "pas"]) { w[k] = Math.min(calk(system?.[POLA_SZTUK[k]]), zostalo); zostalo -= w[k]; }
  return { reka: zostalo, pas: w.pas, plecak: w.plecak, schowek: w.schowek };
}

const zapisSztuk = p => Object.fromEntries(Object.entries(POLA_SZTUK).map(([k, pole]) => [`system.${pole}`, p[k]]));

/** Zapis miejsc sztuk przycięty do `ilosc`: { "system.wPlecaku": …, "system.wPasie": …, "system.wSchowku": … }. */
export const miejscaSztuk = system => zapisSztuk(podzialSztuk(system));

/** Zmiana danych po przeniesieniu jednej sztuki `skad` → `dokad` (reka | pas | plecak | schowek); null, gdy nie ma czego przenieść. */
export function przeniesSztuke(system, skad, dokad) {
  const p = podzialSztuk(system);
  if (skad === dokad || !(p[skad] > 0) || !(dokad in p)) return null;
  p[skad]--; p[dokad]++;
  return zapisSztuk(p);
}

/** Zmiana danych po wyrzuceniu jednej sztuki z tego miejsca; null, gdy jej tam nie ma. */
export function usunSztuke(system, skad) {
  const p = podzialSztuk(system);
  if (!(p[skad] > 0)) return null;
  p[skad]--;
  return { "system.ilosc": calk(system.ilosc) - 1, ...zapisSztuk(p) };
}

/* ---------- Układ całego ekwipunku ---------- */

/** Rzeczy z karty, które należą do Ekwipunku, w kolejności `sort`. */
export const rzeczyEkwipunku = items => [...items].filter(i => ["bron", "pancerz", "tarcza", "przedmiot", "receptura"].includes(i.type))
  .map((i, nr) => [i, nr]).sort(([a, x], [b, y]) => (Number(a.sort) || 0) - (Number(b.sort) || 0) || x - y).map(([i]) => i);

/** Plecaki i pasy postaci: które są przy niej, a czy jakiś leży w schowku (wtedy jego zawartość też tam leży). */
function pojemniki(rzeczy) {
  const maSztuki = i => calk(i.system.ilosc ?? 1) > 0;
  const lista = r => rzeczy.filter(i => rodzajPojemnika(i) === r && maSztuki(i));
  const wSchowku = i => i.system.miejsce === "schowek";
  const plecaki = lista("plecak"), przyPostaci = plecaki.filter(i => !wSchowku(i));
  const pas = r => {
    const pasy = lista(r);
    const wPlecaku = i => i.system.miejsce === "plecak" && plecaki.length > 0;
    const zalozony = pasy.find(i => !wSchowku(i) && !wPlecaku(i) && i.system.aktywna !== false) ?? null;
    return { zalozony, gdzie: zalozony ? "pas" : pasy.length && pasy.every(wSchowku) ? "schowek" : "" };
  };
  return {
    plecaki: przyPostaci, gdziePlecak: przyPostaci.length ? "plecak" : plecaki.length ? "schowek" : "",
    pasBroni: pas("pasBroni"), pasPreparatow: pas("pasPreparatow")
  };
}

/** Miejsce z karty → miejsce, w którym rzecz naprawdę leży. Pojemnik, którego nie ma, oddaje rzecz na zwykłe miejsce („”). */
function naprawde(miejsce, poj, pas) {
  if (miejsce === "plecak") return poj.gdziePlecak;
  if (miejsce === "pas") return poj[pas].gdzie;
  return miejsce;
}

/**
 * Gdzie leży broń, tarcza, pancerz albo przedmiot: uzbrojenie | uzytkowe | plecak | pasBroni | pasPreparatow | naSobie |
 * schowek | rzucone | bezMiejsca, a założony pas: „zalozony”.
 */
function gdzieLezy(item, poj) {
  const s = item.system;
  if (item.type === "pancerz") return "naSobie";
  if (bezMiejsca(item)) return "bezMiejsca";
  if (item.type === "bron" || item.type === "tarcza") {
    const m = naprawde(s.miejsce, poj, "pasBroni");
    return { pas: "pasBroni", plecak: "plecak", schowek: "schowek", rzucona: "rzucone" }[m] ?? "uzbrojenie";
  }
  const rodzaj = rodzajPojemnika(item);
  if (rodzaj === "plecak") return s.miejsce === "schowek" ? "schowek" : "uzytkowe";
  const m = naprawde(s.miejsce, poj, "pasPreparatow");
  if (m === "schowek" || m === "plecak") return m;
  if (rodzaj === "kolczan") return "uzbrojenie";
  if (rodzaj === "pasBroni" || rodzaj === "pasPreparatow") return poj[rodzaj].zalozony === item ? "zalozony" : "naSobie";
  if (m === "ubior" || m === "ozdoba") return "naSobie";
  return m === "pas" ? "pasPreparatow" : "uzytkowe";
}

/** Kafelki siatki i lista ponad limit; sztuki tej samej rzeczy ponad limit stoją w jednym wierszu z liczbą `ile`. */
function siatka(kafelki, limit) {
  const ponad = [];
  for (const k of kafelki.slice(limit)) {
    const ostatni = ponad.at(-1);
    if (ostatni && ostatni.rzecz === k.rzecz && ostatni.skad === k.skad && !k.zajete && !ostatni.zajete) ostatni.ile++;
    else ponad.push({ ...k, ile: 1 });
  }
  return { kafelki: kafelki.slice(0, limit), puste: Math.max(0, limit - kafelki.length), ponad, ile: kafelki.length, limit, nadmiar: Math.max(0, kafelki.length - limit) };
}

/** Rzeczy z pasa zajmują cudze miejsca: po `naMiejsce` w jednym. Kafelek pamięta wszystkie rzeczy ze swojego miejsca. */
function zajetePrzezPas(wPasie, naMiejsce, pas) {
  const w = [];
  for (let i = 0; i < wPasie.length; i += naMiejsce) w.push({ ...wPasie[i], zajete: pas, rzeczy: wPasie.slice(i, i + naMiejsce).map(k => k.rzecz) });
  return w;
}

/**
 * Cały ekwipunek postaci. Kafelek to `{ rzecz, sztuka, skad }`: `rzecz` to przedmiot z karty, `skad` mówi, skąd bierze się
 * sztuka preparatu (podzialSztuk); kafelek zajęty przez pas ma `zajete` (rodzaj pasa) i `rzeczy`.
 * @param {Iterable<{id: string, name: string, type: string, sort?: number, system: object}>} items  przedmioty postaci
 * @returns {{uzbrojenie: object, uzytkowe: object, plecak: object|null, pasBroni: object|null, pasPreparatow: object|null,
 *   naSobie: object[], schowek: object[], rzucone: object[], bezMiejsca: object[], zuzyte: object[],
 *   miejsca: Map<string, string>, nadmiar: {bron: number, przedmioty: number, plecak: number}}}
 *   `miejsca`: id rzeczy → gdzie leży (bez preparatów, bo ich sztuki mogą leżeć w kilku miejscach).
 */
export function rozlozEkwipunek(items) {
  const rzeczy = rzeczyEkwipunku(items);
  const poj = pojemniki(rzeczy);
  const sterty = { uzbrojenie: [], uzytkowe: [], plecak: [], pasBroni: [], pasPreparatow: [] };
  const luzem = { naSobie: [], schowek: [], rzucone: [], bezMiejsca: [], zuzyte: [] };
  const miejsca = new Map();
  for (const rzecz of rzeczy) {
    if (rzecz.type === "receptura") {
      for (const [skad, ile] of Object.entries(podzialSztuk(rzecz.system))) {
        const gdzie = { reka: "uzytkowe", "": "uzytkowe", pas: "pasPreparatow", plecak: "plecak", schowek: "schowek" }[naprawde(skad, poj, "pasPreparatow")];
        if (!ile) continue;
        if (gdzie === "schowek") luzem.schowek.push({ rzecz, skad, ile });
        else for (let sztuka = 0; sztuka < ile; sztuka++) sterty[gdzie].push({ rzecz, skad, sztuka });
      }
      continue;
    }
    const gdzie = gdzieLezy(rzecz, poj);
    miejsca.set(rzecz.id, gdzie);
    if (gdzie === "zalozony") continue;
    const ile = rzecz.type === "przedmiot" ? calk(rzecz.system.ilosc ?? 1) : 1;
    if (gdzie in luzem) luzem[gdzie].push({ rzecz, skad: "", ile });
    else if (!ile) luzem.zuzyte.push({ rzecz, skad: "", ile });
    else for (let sztuka = 0; sztuka < ile; sztuka++) sterty[gdzie].push({ rzecz, skad: "", sztuka });
  }

  const ramkaPasa = r => {
    const pas = poj[r].zalozony;
    if (!pas) return null;
    const naMiejsce = Math.max(1, calk(pas.system.naMiejsce ?? 1));
    const cudze = MIEJSCA_NA_RZECZY[r === "pasBroni" ? "uzytkowe" : "uzbrojenie"];
    return { pojemnik: pas, naMiejsce, ...siatka(sterty[r], cudze * naMiejsce), zajmuje: zajetePrzezPas(sterty[r], naMiejsce, r) };
  };
  const pasBroni = ramkaPasa("pasBroni"), pasPreparatow = ramkaPasa("pasPreparatow");
  // Miejsca zajęte przez pas stoją w siatce według kolejności rzeczy, które w nim są.
  const nr = new Map(rzeczy.map((r, i) => [r, i]));
  const zPasem = (sterta, pas) => pas ? [...sterta, ...pas.zajmuje].sort((a, b) => nr.get(a.rzecz) - nr.get(b.rzecz)) : sterta;
  const uzbrojenie = siatka(zPasem(sterty.uzbrojenie, pasPreparatow), MIEJSCA_NA_RZECZY.uzbrojenie);
  const uzytkowe = siatka(zPasem(sterty.uzytkowe, pasBroni), MIEJSCA_NA_RZECZY.uzytkowe);
  const plecaki = poj.plecaki.reduce((n, i) => n + calk(i.system.ilosc ?? 1), 0);
  const plecak = plecaki ? { plecaki: poj.plecaki, ...siatka(sterty.plecak, MIEJSCA_NA_RZECZY.plecak * plecaki) } : null;
  return { uzbrojenie, uzytkowe, plecak, pasBroni, pasPreparatow, ...luzem, miejsca,
    nadmiar: { bron: uzbrojenie.nadmiar, przedmioty: uzytkowe.nadmiar, plecak: plecak?.nadmiar ?? 0 } };
}

/* ---------- Przenoszenie ---------- */

/** Ramki zakładki, na które można upuścić rzecz. */
export const RAMKI = ["uzbrojenie", "podreczny", "plecak", "pasBroni", "pasPreparatow", "naSobie", "schowek"];

/**
 * Miejsce (pole `miejsce` albo skąd sztuka preparatu) po upuszczeniu rzeczy na ramkę; null, gdy rzecz nie ma tam sensu
 * (pancerz do plecaka, broń na przedmioty użytkowe) i ma zostać tam, gdzie była.
 */
export function miejscePoUpuszczeniu(item, ramka) {
  if (!RAMKI.includes(ramka) || item.type === "pancerz" || bezMiejsca(item)) return null;
  if (item.type === "receptura") return { podreczny: "reka", plecak: "plecak", pasPreparatow: "pas", schowek: "schowek" }[ramka] ?? null;
  if (item.type === "bron" || item.type === "tarcza") return { uzbrojenie: "uzbrojenie", plecak: "plecak", pasBroni: "pas", schowek: "schowek" }[ramka] ?? null;
  if (item.type !== "przedmiot") return null;
  const rodzaj = rodzajPojemnika(item);
  if (ramka === "schowek") return "schowek";
  // Założony pas stoi w swojej ramce, Kołczan w Uzbrojeniu, a Plecak w przedmiotach użytkowych.
  if (rodzaj === "pasBroni" || rodzaj === "pasPreparatow") return ramka === "plecak" ? "plecak" : "podreczny";
  if (rodzaj === "kolczan") return ramka === "plecak" ? "plecak" : ramka === "uzbrojenie" ? "podreczny" : null;
  if (rodzaj === "plecak") return ramka === "podreczny" ? "podreczny" : null;
  if (ramka === "naSobie") return item.system.miejsce === "ozdoba" ? "ozdoba" : "ubior";
  return { podreczny: "podreczny", plecak: "plecak", pasPreparatow: "pas" }[ramka] ?? null;
}

/**
 * Zmiana danych, gdy broń albo tarcza trafia do ręki lub ją opuszcza. Dobyta z plecaka, schowka albo z ziemi przechodzi
 * do uzbrojenia, a dobyta z pasa zostaje w pasie i dalej zajmuje miejsce użytkowe.
 * @param {{id: string, type: string, system?: object}} item
 * @param {string} gdzie  gdzie rzecz leży (rozlozEkwipunek → miejsca)
 */
export const zmianaReki = (item, wReku, gdzie) => ({ _id: item.id, [`system.${item.type === "tarcza" ? "uzywana" : "zalozona"}`]: wReku,
  ...(wReku && gdzie !== "pasBroni" && item.system?.miejsce !== "uzbrojenie" ? { "system.miejsce": "uzbrojenie" } : {}) });

/* ---------- Zestaw (Zestaw Podróżny) ---------- */

/**
 * Rzeczy z rozpakowanego zestawu pamiętają go we fladze `zestaw`: { id, nazwa, cena, img, sztuki }. Dzięki temu atut, który zabiera
 * „Zestaw Podróżny”, znajdzie je na karcie, a zakupy w kreatorze liczą cenę zestawu, a nie trzech rzeczy osobno.
 */
export const zestawRzeczy = item => item?.flags?.[SYSTEM_ID]?.zestaw ?? null;
/** Ile sztuk tej rzeczy było w zestawie; sztuki ponad tę liczbę gracz dokupił. */
export const sztukiZestawu = item => zestawRzeczy(item)?.sztuki ?? 1;
/** Nazwa, pod którą stan, plemię albo atut zna rzecz: dla części zestawu nazwa zestawu. */
export const nazwaZrodlowa = item => zestawRzeczy(item)?.nazwa ?? item.name;

/** Nazwy rzeczy do porównania z listą stanu albo plemienia: rzeczy z jednego zestawu to jedna nazwa. */
export function nazwyZrodlowe(items) {
  const zestawy = new Set();
  return [...items].filter(i => {
    const z = zestawRzeczy(i);
    if (!z) return true;
    if (zestawy.has(z.id)) return false;
    zestawy.add(z.id);
    return true;
  }).map(nazwaZrodlowa);
}

/** Typy rzeczy, które można włożyć do własnego pakietu. */
export const TYPY_W_PAKIECIE = ["przedmiot", "bron", "pancerz", "tarcza", "receptura"];
/** Typy, przy których pakiet liczy sztuki; broń, pancerz i tarcza to zawsze jedna rzecz. */
export const maSztuki = rzecz => rzecz.type === "przedmiot" || rzecz.type === "receptura";

/**
 * Kopia rzeczy do własnego pakietu, bez stanu z karty: nie jest w ręku ani założona, nie leży w plecaku, w pasie ani
 * w schowku, nie ma trucizny, rzutu ani znaczników (początek gry, zestaw, skróty do odświeżania).
 * @param {object} dane  toObject() rzeczy
 * @param {string} [zrodlo]  adres wpisu kompendium
 */
export function kopiaDoPakietu({ name, type, img, system = {} }, zrodlo = "") {
  const s = structuredClone(system);
  if (type === "przedmiot") {
    if (["plecak", "pas", "schowek"].includes(s.miejsce)) s.miejsce = "podreczny";
    delete s.aktywna;
  }
  if (type === "bron") {
    for (const pole of ["trucizna", "rzut", "naladowanie", "zacieta"]) delete s[pole];
    Object.assign(s, { miejsce: "uzbrojenie", zalozona: false });
  }
  if (type === "tarcza") Object.assign(s, { miejsce: "uzbrojenie", uzywana: false });
  if (type === "pancerz") s.zalozony = false;
  if (type === "receptura") for (const pole of ["wPlecaku", "wPasie", "wSchowku"]) delete s[pole];
  if (maSztuki({ type })) s.ilosc = Math.max(1, calk(s.ilosc));
  return { name, type, img: img ?? "", system: s, zrodlo: zrodlo ?? "" };
}

/** Kopia z pakietu → dane nowej rzeczy na karcie. Pusty obrazek zostaje pominięty, żeby rzecz dostała zwykłą ikonę typu. */
export const rzeczZPakietu = ({ name, type, img, system, zrodlo }) => ({ name, type, ...(img ? { img } : {}), system: structuredClone(system ?? {}),
  ...(zrodlo ? { _stats: { compendiumSource: zrodlo } } : {}) });

/** Ta sama receptura włożona do pakietu dwa razy to na karcie jeden wpis z sumą sztuk. */
function polaczReceptury(rzeczy) {
  const wynik = [];
  for (const r of rzeczy) {
    const nr = r.type === "receptura" ? wynik.findIndex(w => w.type === "receptura" && w.name === r.name) : -1;
    if (nr < 0) wynik.push(r);
    else wynik[nr] = { ...wynik[nr], system: { ...wynik[nr].system, ilosc: calk(wynik[nr].system.ilosc) + calk(r.system.ilosc) } };
  }
  return wynik;
}

/** Rzecz, która trafia prosto do schowka: nie jest w ręku ani na postaci, a preparaty leżą w nim wszystkie. */
const doSchowka = r => r.type === "receptura" ? { wSchowku: calk(r.system?.ilosc) }
  : { miejsce: "schowek", ...(r.type === "bron" ? { zalozona: false } : r.type === "tarcza" ? { uzywana: false } : {}) };

/**
 * Dane rzeczy, na które rozkłada się jeden zestaw. Rzeczy trafiają do Plecaka z zestawu, a zestaw ze schowka
 * rozkłada się w schowku. Znacznik początku gry przechodzi na każdą z nich.
 * @param {object} dane    dane zestawu (toObject)
 * @param {object[]} rzeczy  dane rzeczy z kompendium i z własnego pakietu
 * @param {string} id      nowe id zestawu
 */
export function rozlozZestaw(dane, rzeczy, id) {
  const flagi = dane.flags?.[SYSTEM_ID] ?? {};
  const zPlecakiem = rzeczy.some(r => rodzajPojemnika(r) === "plecak");
  const wSchowku = dane.system?.miejsce === "schowek";
  return polaczReceptury(rzeczy).map(r => {
    const doPlecaka = zPlecakiem && r.type === "przedmiot" && miejscePoUpuszczeniu(r, "plecak") === "plecak";
    return { ...r,
      system: { ...r.system, ...(wSchowku && r.type !== "pancerz" ? doSchowka(r) : doPlecaka ? { miejsce: "plecak" } : {}) },
      flags: { ...r.flags, [SYSTEM_ID]: { ...r.flags?.[SYSTEM_ID], ...(flagi.odPoczatku ? { odPoczatku: flagi.odPoczatku } : {}),
        zestaw: { id, nazwa: dane.name, cena: dane.system?.cena ?? "", img: dane.img ?? "", ...(maSztuki(r) && r.system?.ilosc > 1 ? { sztuki: r.system.ilosc } : {}) } } }
    };
  });
}

/* ---------- Kołczan ---------- */

/** Ile pocisków mieści Kołczan z karty: 20, a wpis z kilkoma sztukami tyle razy więcej. */
export const pojemnoscKolczanu = item => POCISKI_KOLCZANU * Math.max(1, calk(item?.system?.ilosc ?? 1));
/** Pociski w Kołczanie: tyle, ile wpisano, najwyżej tyle, ile mieści. */
export const pociski = item => Math.min(pojemnoscKolczanu(item), calk(item?.system?.pociski ?? POCISKI_KOLCZANU));

/** Noszone Kołczany (nie w plecaku ani w schowku) w kolejności z karty. */
export function noszoneKolczany(items) {
  const { miejsca } = rozlozEkwipunek(items);
  return rzeczyEkwipunku(items).filter(i => rodzajPojemnika(i) === "kolczan" && miejsca.get(i.id) === "uzbrojenie" && calk(i.system.ilosc ?? 1) > 0);
}

/** Pierwszy noszony Kołczan, w którym jest pocisk, albo null. */
export const kolczanDoStrzalu = items => noszoneKolczany(items).find(i => pociski(i) > 0) ?? null;
