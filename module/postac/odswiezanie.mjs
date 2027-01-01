/**
 * „Odśwież z kompendium” na karcie: szukanie wpisów, lista różnic (`pozycjeAktora`) i zapis zaznaczonych (`odswiezPozycje`).
 * Porównanie jest w rules/odswiezanie.mjs, okno w apps/odswiezanie.mjs. Po dodaniu rzeczy na kartę system zapisuje w niej
 * skróty pól zgodnych z kompendium (flaga `skroty`), żeby potem odróżnić zmianę gracza od zmiany kompendium.
 */
import { SYSTEM_ID } from "../config.mjs";
import { kompendium, PAKIETY_Z_KOMPENDIAMI } from "../kompendia.mjs";
import {
  FLAGA_SKROTY, POLE_POCZATKU, maWpis, polaTresci, porownaj, skrot, uprosc, wybierzWpis, wpisCechyPlemiennej, wpisZBestii, znanePochodzenie, zmienionePoziomy, dodaneRecznie
} from "../rules/odswiezanie.mjs";
import { taSamaNazwa } from "../rules/poczatek.mjs";
import { znacznikPoczatku } from "../rules/plemie.mjs";
import { opisEfektow } from "../walka/efekty-czasowe.mjs";
import { opiszZmianePoczatku, odswiezPoczatek, poczekajNaKarte } from "./rozwoj.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);

/** Kompendia, w których rzecz bez zapisanego pochodzenia szuka wpisu po nazwie. */
const KOMPENDIA = ["atuty", "bron", "pancerze", "przedmioty", "archetypy", "plemiona", "arkana", "wiara", "dzika-magia", "zaklecia", "receptury", "okrzyki", "akcje"];

const schemat = typ => CONFIG.Item.dataModels[typ].schema;

/**
 * Serwer zapisuje HTML trochę inaczej niż plik kompendium (odstępy, „>” jako „&gt;”), więc porównujemy go po odczytaniu.
 * Opisy poziomów archetypu i typu to w schemacie zwykły tekst, dlatego decyduje treść, a nie rodzaj pola.
 */
function ujednolic(pole, wartosc) {
  if (typeof wartosc !== "string" || !/[<>&]/.test(wartosc)) return wartosc;
  const t = document.createElement("template");
  t.innerHTML = wartosc;
  return t.innerHTML.replace(/(\s|&nbsp;)+/g, " ").replace(/> </g, "><").trim();
}

/* ---------- Wpisy ---------- */

/** Wpis, z którego powstała rzecz: { pack, id } albo null. */
function adresZrodla(rzecz) {
  const uuid = rzecz._stats?.compendiumSource;
  const { collection, id } = (uuid?.startsWith("Compendium.") && foundry.utils.parseUuid(uuid)) || {};
  return collection?.index?.has(id) ? { pack: collection, id } : null;
}

/** Źródło w kompendium spoza systemu, którego nie ma (np. wyłączony moduł): po nazwie nie szukamy, bo to inna rzecz. */
const obceZrodlo = rzecz => {
  const uuid = rzecz._stats?.compendiumSource;
  return !!uuid && !PAKIETY_Z_KOMPENDIAMI.some(p => uuid.startsWith(`Compendium.${p}.`));
};

/** Wpisy o tej nazwie i typie w kompendiach systemu. */
const adresyPoNazwie = rzecz => KOMPENDIA.flatMap(k => {
  const pack = kompendium(k);
  return pack ? pack.index.filter(e => e.type === rzecz.type && taSamaNazwa(e.name, rzecz.name)).map(e => ({ pack, id: e._id })) : [];
});

/**
 * Wczytaj wpisy potrzebne tym postaciom, z każdego kompendium jednym zapytaniem.
 * @returns {Promise<(aktor: Actor, rzecz: object) => object|null>}  rzecz (toObject()) → wpis (toObject()) albo null
 */
async function wczytajWpisy(aktorzy) {
  const potrzebne = new Map(), wczytane = new Map();
  const dodaj = a => { if (a) potrzebne.set(a.pack, (potrzebne.get(a.pack) ?? new Set()).add(a.id)); };
  const adresy = rzecz => ({ zrodlo: adresZrodla(rzecz), nazwa: obceZrodlo(rzecz) ? [] : adresyPoNazwie(rzecz) });
  for (const aktor of aktorzy) {
    if (aktor.type === "bestia") dodaj(adresZrodla(aktor));
    for (const i of aktor.items) if (maWpis(i)) { const a = adresy(i); dodaj(a.zrodlo); a.nazwa.forEach(dodaj); }
  }
  await Promise.all([...potrzebne].map(async ([pack, ids]) => {
    for (const d of await pack.getDocuments({ _id__in: [...ids] })) wczytane.set(`${pack.collection}.${d.id}`, d.toObject());
  }));
  const wpis = a => a ? wczytane.get(`${a.pack.collection}.${a.id}`) ?? null : null;
  const zwykly = rzecz => { const a = adresy(rzecz); return wybierzWpis(rzecz, wpis(a.zrodlo), a.nazwa.map(wpis).filter(Boolean)); };
  return (aktor, rzecz) => {
    if (!maWpis(rzecz)) return null;
    if (aktor.type === "bestia") {
      const wlasny = wpisZBestii(rzecz, wpis(adresZrodla(aktor)));
      // Cecha bestii bywa nazwana jak atut, a działa inaczej, więc po samej nazwie nie szukamy.
      return wlasny ?? (adresZrodla(rzecz) ? zwykly(rzecz) : null);
    }
    // Cecha od plemienia jest w jego wpisie, a atut plemienny (Mieszaniec, tatuaże Mazari) ma własny.
    if (rzecz.type === "cecha" && rzecz.system.rodzaj === "plemienna" && !adresZrodla(rzecz)) {
      const plemie = aktor.items.get(znacznikPoczatku(rzecz)?.zrodlo) ?? aktor.items.find(i => i.type === "plemie");
      const cecha = plemie ? wpisCechyPlemiennej(rzecz, zwykly(plemie.toObject())) : null;
      return cecha ?? (znacznikPoczatku(rzecz) ? null : zwykly(rzecz));
    }
    return zwykly(rzecz);
  };
}

/* ---------- Skróty ---------- */

/** Pole początku gry tej rzeczy albo undefined. Bestia go nie ma, wpis cechy plemiennej zrobiony z danych plemienia też nie. */
function polePoczatku(aktor, rzecz, wzor) {
  const pole = aktor.type === "bestia" ? undefined : POLE_POCZATKU[rzecz.type];
  return pole && wzor.system[pole] !== undefined ? pole : undefined;
}

/**
 * Zapisz skróty pól zgodnych z kompendium i znaczniki tych, które się różnią. Bez odświeżania okien: na karcie nic się nie
 * zmienia. `ids`: tylko te rzeczy; `swieza`: właśnie dodane, więc różnice zrobił człowiek.
 */
async function zapiszSkroty(aktor, wpisy, { ids = null, swieza = false } = {}) {
  const zmiany = [];
  for (const item of aktor.items) {
    if (ids && !ids.has(item.id)) continue;
    const rzecz = item.toObject(), wzor = wpisy(aktor, rzecz);
    if (!wzor) continue;
    const s = schemat(item.type), pola = [...polaTresci(rzecz, s), polePoczatku(aktor, rzecz, wzor)].filter(Boolean);
    const { skroty } = porownaj(rzecz, wzor, s, { ujednolic, pola, swieza });
    const stare = rzecz.flags?.[SYSTEM_ID]?.[FLAGA_SKROTY] ?? {};
    if (Object.entries(skroty).some(([k, s]) => stare[k] !== s)) zmiany.push({ _id: item.id, [`flags.${SYSTEM_ID}.${FLAGA_SKROTY}`]: skroty });
  }
  if (zmiany.length) await aktor.updateEmbeddedDocuments("Item", zmiany, { eleoraSynchronizacja: true, render: false });
}

/** Świeżo dodane rzeczy każdej postaci: kilka naraz (ekwipunek stanu) zapisuje się jedną zmianą. */
const swieze = new Map();
const CZEKANIE = 300;

/** Czy postać nadal istnieje: ktoś mógł ją usunąć zaraz po dodaniu rzeczy. */
const istnieje = aktor => aktor.isToken ? !!aktor.token?.parent?.tokens.has(aktor.token.id) : game.actors.has(aktor.id);

/**
 * Gdy ktoś usunie rzecz w trakcie zapisu, serwer odrzuca zapis wszystkich rzeczy naraz. Wtedy zapisujemy jeszcze raz te,
 * które zostały na karcie.
 */
async function zapiszSkrotySwiezych(aktor, wpisy, ids) {
  const naKarcie = () => [...ids].filter(id => aktor.items.has(id)).length;
  while (istnieje(aktor)) {
    const ile = naKarcie();
    try { return await zapiszSkroty(aktor, wpisy, { ids, swieza: true }); }
    catch (e) { if (naKarcie() === ile) throw e; }
  }
}

function zapamietajSwieza(aktor, id) {
  if (!swieze.has(aktor)) {
    swieze.set(aktor, new Set());
    setTimeout(async () => {
      const ids = swieze.get(aktor);
      swieze.delete(aktor);
      try {
        if (!istnieje(aktor)) return;
        const wpisy = await wczytajWpisy([aktor]);
        await zapiszSkrotySwiezych(aktor, wpisy, ids);
      } catch (e) { if (istnieje(aktor)) console.error(`${SYSTEM_ID} | skróty z kompendium`, e); }
    }, CZEKANIE);
  }
  swieze.get(aktor).add(id);
}

export function zarejestrujOdswiezanie() {
  Hooks.on("createItem", (item, opcje, userId) => {
    if (userId === game.user.id && item.parent instanceof Actor && !item.parent.pack && maWpis(item)) zapamietajSwieza(item.parent, item.id);
  });
  Hooks.on("createActor", (aktor, opcje, userId) => {
    if (userId === game.user.id && !aktor.pack && aktor.type === "bestia") for (const i of aktor.items) zapamietajSwieza(aktor, i.id);
  });
}

/* ---------- Lista różnic ---------- */

/** Pola z nazwą na liście. Pozostałe to dane dla systemu: lista pisze wtedy „działanie w systemie”. */
const Z_NAZWA = ["nazwa", "ikona", "opis", "koszt", "cena", "ciezar", "obrazenia", "zasieg", "poziom", "trudnosc", "wymagania", "warunek", "kosztAkcji", "obrona",
  "pancerz", "odpornosc", "zaslona", "parowanie", "splendor", "zatrucie", "reakcje", "jezyki", "ekwipunek", "wyborEkwipunku", "wybory", "cechy", "limitGryfow", "drogi", "budowa", "wymagane"];
/** Z nich te, których wartość nic by człowiekowi nie powiedziała: sama nazwa pola. */
const BEZ_WARTOSCI = ["ikona", "wyborEkwipunku", "wybory", "cechy", "drogi"];

const html = tekst => foundry.applications.ux.TextEditor.implementation.enrichHTML(tekst ?? "");

/** Różnice jednej rzeczy po ludzku: { etykieta, z, na, dlugie, stan }. */
async function opiszRoznice(rzecz, wzor, roznice) {
  const wynik = [];
  const krotkie = w => Array.isArray(w) ? w.filter(Boolean).join(", ") || L("EL.Odswiez.brak") : w === "" || w == null ? L("EL.Odswiez.brak") : String(w);
  let dzialanie = null;
  for (const { pole, stan } of roznice) {
    const a = rzecz.system[pole], b = wzor.system[pole];
    if (pole === "nazwa") wynik.push({ etykieta: L("EL.Odswiez.pole.nazwa"), z: rzecz.name, na: wzor.name, stan });
    else if (pole === "opis") wynik.push({ etykieta: L("EL.Odswiez.pole.opis"), dlugie: true, z: await html(a), na: await html(b), stan });
    else if (pole === "poziomy") {
      for (const nr of zmienionePoziomy(a, b, schemat(rzecz.type).fields.poziomy, ujednolic)) {
        const [x, y] = [a?.[nr - 1], b?.[nr - 1]];
        const etykieta = F("EL.Odswiez.poziom", { nr, nazwa: y?.nazwa || x?.nazwa || "" });
        // Ten sam opis i inne działanie: dwa takie same teksty tylko by myliły.
        if (x?.opis === y?.opis && x?.nazwa === y?.nazwa) wynik.push({ etykieta: `${etykieta} (${L("EL.Odswiez.dzialanie")})`, stan });
        else wynik.push({ etykieta, dlugie: true, z: `<p><strong>${foundry.utils.escapeHTML(x?.nazwa ?? "")}</strong></p>${await html(x?.opis)}`,
          na: `<p><strong>${foundry.utils.escapeHTML(y?.nazwa ?? "")}</strong></p>${await html(y?.opis)}`, stan });
      }
    } else if (Z_NAZWA.includes(pole)) wynik.push({ etykieta: L(`EL.Odswiez.pole.${pole}`), stan, ...(BEZ_WARTOSCI.includes(pole) ? {} : { z: krotkie(a), na: krotkie(b) }) });
    else {
      dzialanie ??= wynik[wynik.push({ etykieta: L("EL.Odswiez.dzialanie"), stan }) - 1];
      if (stan === "reczne") dzialanie.stan = stan;
      if (pole !== "efekty") continue;
      const [x, y] = [opisEfektow(a), opisEfektow(b)];
      if (x !== y) Object.assign(dzialanie, { z: krotkie(x), na: krotkie(y) });
    }
  }
  return wynik.map(r => ({ ...r, strzalka: !r.dlugie && r.z !== undefined }));
}

/** Surowe pozycje do odświeżenia, bez opisów. `odcisk` zmienia się, gdy zmieni się karta albo kompendium. */
function surowePozycje(aktor, wpisy) {
  const wynik = [];
  for (const item of aktor.items.contents.sort((a, b) => a.name.localeCompare(b.name, "pl"))) {
    const rzecz = item.toObject(), wzor = wpisy(aktor, rzecz);
    if (!wzor) continue;
    const s = schemat(item.type), pewne = znanePochodzenie(rzecz, wzor) || (aktor.type === "bestia" && wzor._id === item.id);
    const pozycja = (rodzaj, roznice) => {
      if (!roznice.length) return;
      const wartosci = o => roznice.map(({ pole }) => pole === "nazwa" ? o.name : pole === "ikona" ? o.img : uprosc(s.fields[pole], o.system[pole], ujednolic));
      const reczne = roznice.some(r => r.stan === "reczne"), nieznane = roznice.some(r => r.stan === "nieznane");
      wynik.push({ klucz: `${item.id}:${rodzaj}`, rodzaj, item, rzecz, wzor, roznice, odcisk: skrot([wartosci(rzecz), wartosci(wzor)]),
        zaznaczona: !reczne && (pewne || !nieznane),
        uwaga: reczne ? "EL.Odswiez.reczne" : nieznane ? (pewne ? "EL.Odswiez.nieznane" : "EL.Odswiez.wlasna") : "" });
    };
    pozycja("tresc", porownaj(rzecz, wzor, s, { ujednolic }).roznice);
    const pole = polePoczatku(aktor, rzecz, wzor);
    if (pole) pozycja("poczatek", porownaj(rzecz, wzor, s, { ujednolic, pola: [pole] }).roznice.filter(r => r.pole === pole));
  }
  return wynik;
}

/**
 * Lista różnic każdej postaci do okna. Postaci bez różnic nie ma w wyniku.
 * @param {Actor[]} aktorzy
 * @returns {Promise<{aktor: Actor, pozycje: object[]}[]>}
 */
export async function listaOdswiezania(aktorzy) {
  const wpisy = await wczytajWpisy(aktorzy), wynik = [];
  for (const aktor of aktorzy) {
    const pozycje = [];
    for (const p of surowePozycje(aktor, wpisy)) {
      const dane = { klucz: p.klucz, odcisk: p.odcisk, nazwa: p.item.name, img: p.item.img, zaznaczona: p.zaznaczona, uwaga: p.uwaga && L(p.uwaga) };
      if (p.rodzaj === "tresc") dane.roznice = await opiszRoznice(p.rzecz, p.wzor, p.roznice);
      else {
        const { zdania, atuty } = opiszZmianePoczatku(aktor, p.item, p.wzor.system[POLE_POCZATKU[p.item.type]]);
        const maJuz = dodaneRecznie(atuty, aktor.items);
        Object.assign(dane, { poczatek: true, zdania });
        if (maJuz.length) Object.assign(dane, { zaznaczona: false, uwaga: F("EL.Odswiez.maJuz", { lista: maJuz.join(", ") }) });
      }
      pozycje.push(dane);
    }
    if (pozycje.length) wynik.push({ aktor, pozycje });
  }
  return wynik;
}

/* ---------- Zapis ---------- */

/**
 * Zapisz zaznaczone pozycje jednej postaci. Pozycja, która od otwarcia okna się zmieniła, zostaje bez zmian.
 * @param {Actor} aktor
 * @param {Map<string, string>} wybrane  klucz pozycji → odcisk z okna
 * @returns {Promise<{ile: number, pominiete: string[]}>}
 */
export async function odswiezPozycje(aktor, wybrane) {
  const wpisy = await wczytajWpisy([aktor]);
  const aktualne = surowePozycje(aktor, wpisy).filter(p => wybrane.get(p.klucz) === p.odcisk);
  const pominiete = [...wybrane.keys()].filter(k => !aktualne.some(p => p.klucz === k)).map(k => aktor.items.get(k.split(":")[0])?.name).filter(Boolean);
  const zmiany = aktualne.filter(p => p.rodzaj === "tresc").map(({ item, wzor, roznice }) => {
    const z = { _id: item.id, system: {} };
    for (const { pole } of roznice) {
      if (pole === "nazwa") z.name = wzor.name;
      else if (pole === "ikona") z.img = wzor.img;
      else z.system[pole] = wzor.system[pole] ?? schemat(item.type).fields[pole].getInitialValue({});
    }
    return z;
  });
  // Zdolności, okrzyki i limit Kości Brawury dopasowują haki z postac/rozwoj.mjs.
  // Archetyp ze zmienioną nazwą osobno: hak przenosi nazwę na jego typy, a przy kilku rzeczach naraz pomyliłby nazwy.
  const osobno = zmiany.filter(z => z.name && aktor.items.get(z._id)?.type === "archetyp"), razem = zmiany.filter(z => !osobno.includes(z));
  for (const z of osobno) await aktor.updateEmbeddedDocuments("Item", [z]);
  if (razem.length) await aktor.updateEmbeddedDocuments("Item", razem);
  // Haki mogą jeszcze dodawać i usuwać okrzyki i zdolności.
  await poczekajNaKarte(aktor);
  // Zmieniona rzecz niepowiązanego żetonu przestaje brać zmiany z karty bazowej, więc pozostałych nie ruszamy.
  const zapisz = () => zapiszSkroty(aktor, wpisy, { ids: aktor.isToken ? new Set(aktualne.map(p => p.item.id)) : null });
  await zapisz();
  // Na końcu, bo tu mogą otworzyć się okna wyboru.
  const poczatki = aktualne.filter(p => p.rodzaj === "poczatek");
  for (const p of poczatki) await odswiezPoczatek(aktor, p.item, foundry.utils.deepClone(p.wzor.system[POLE_POCZATKU[p.item.type]]));
  if (poczatki.length) await zapisz();
  return { ile: aktualne.length, pominiete };
}
