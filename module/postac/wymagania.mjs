/**
 * Wymagania w Foundry: nazwy znane systemowi (z kompendiów i świata) i opisy ostrzeżeń dla kreatora i karty postaci.
 * Odczyt i sprawdzanie wymagań są w rules/wymagania.mjs, poziomy atrybutów i umiejętności w rules/tworzenie.mjs.
 */
import { ATRYBUTY, UMIEJETNOSCI } from "../config.mjs";
import { znaneNazwy, postacDoWymagan, sprawdzWymagania, adresyNazw, czesciWymagan } from "../rules/wymagania.mjs";
import { listaWyboru } from "./rozwoj.mjs";

const TYPY_ZNANYCH = new Set(["cecha", "typ", "archetyp", "plemie", "stan"]);

/** Wczytane nazwy; nowe przedmioty świata tych typów (hook niżej) każą wczytać je od nowa. */
let znane = null;

/** Nazwy plemion, stanów, archetypów, typów, atutów i zdolności z poziomów, które zna system; `adresy`: ich wpisy. */
export function znaneDoWymagan() {
  return znane ??= Promise.all([
    listaWyboru("atuty", "cecha"), listaWyboru("archetypy", "typ", ["poziomy", "drogi"]),
    listaWyboru("archetypy", "archetyp", ["poziomy"]), listaWyboru("plemiona", "plemie"), listaWyboru("plemiona", "stan")
  ]).then(([atuty, typy, archetypy, plemiona, stany]) => {
    const listy = { atuty, typy, archetypy, plemiona, stany };
    return { ...znaneNazwy({ ...listy, umiejetnosci: Object.keys(UMIEJETNOSCI), atrybuty: Object.keys(ATRYBUTY) }), adresy: adresyNazw(listy) };
  }).catch(e => { znane = null; throw e; });
}

for (const hook of ["createItem", "updateItem", "deleteItem"]) {
  Hooks.on(hook, item => { if (!item.parent && TYPY_ZNANYCH.has(item.type)) znane = null; });
}

/**
 * Sprawdzacz wymagań dla jednej postaci: tekst wymagań → opis braków (do podpowiedzi) albo „”, gdy wszystko gra
 * albo system nie umie tego sprawdzić.
 */
export async function sprawdzaczWymagan(aktor) {
  // Ostrzeżenie to wygoda: gdy kompendiów nie da się wczytać, karta i kreator rysują się bez ikon.
  const nazwy = await znaneDoWymagan().catch(e => { console.warn("tales-of-eleora | wymagania atutów", e); return null; });
  if (!nazwy) return () => "";
  const postac = postacDoWymagan(aktor.items, aktor.system);
  return tekst => {
    const { wynik, braki } = sprawdzWymagania(tekst, postac, nazwy);
    return wynik === "niespelnione" ? game.i18n.format("EL.Kreator.niespelnione", { braki: braki.join("; ") }) : "";
  };
}

/**
 * Wymagania jako HTML z odnośnikami: klik w nazwę otwiera opis wpisu (zwykły odnośnik Foundry, działa w oknach i na
 * czacie). Zwraca funkcję `tekst → HTML`; `tylkoOdnosniki`: "", gdy w tekście nie ma ani jednego odnośnika.
 */
export async function odnosnikiWymagan({ tylkoOdnosniki = false } = {}) {
  // Bez kompendiów zostaje sam tekst.
  const nazwy = await znaneDoWymagan().catch(e => { console.warn("tales-of-eleora | odnośniki wymagań", e); return null; });
  const esc = foundry.utils.escapeHTML;
  return tekst => {
    const czesci = tekst ? czesciWymagan(tekst, nazwy?.adresy ?? {}) : [];
    if (tylkoOdnosniki && !czesci.some(c => c.uuid)) return "";
    return czesci.map(c => c.uuid ? `<a class="content-link" draggable="true" data-link data-type="Item" data-uuid="${esc(c.uuid)}" data-tooltip="${esc(game.i18n.localize("EL.Rozwoj.wybierz.opis"))}">${esc(c.tekst)}</a>` : esc(c.tekst)).join("");
  };
}

/** Powód z rules/tworzenie.mjs → brakiPoziomow jako zdanie (te same teksty co uwagi kreatora). */
export function opisBrakuPoziomu(u) {
  const nazwa = game.i18n.localize(u.atrybut ? ATRYBUTY[u.atrybut].etykieta : UMIEJETNOSCI[u.umiejetnosc].etykieta);
  return game.i18n.format(`EL.Kreator.uwaga.${u.klucz}`, { ...u, nazwa });
}
