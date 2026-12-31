/**
 * Cechy, które działają przy podnoszeniu rzuconej broni miotanej (SKRYPTY_ATUTOW): Specjalizacja w Broni: Miotana
 * (`wyrwanieMiotanej`), Krwawe Wyrwanie (`krwaweWyrwanie`) i Odruch Obronny (`odruchObronny`). Karta Dobycia dostaje flagę
 * `podniesienie` z danymi przycisków i zwykłe dane „Nałóż”. Odebranie (`odebranie`) to inny koszt podniesienia:
 * podnoszenie.mjs i zdolnosci.mjs.
 *
 * Obrażenia zapisuje karta w chwili wyrwania, a zadaje je MG w kolejce zastosowań (czat/socket.mjs), jak przy kontrze
 * (czat/karty.mjs → zadajKontre).
 */
import { SYSTEM_ID } from "../config.mjs";
import { obrazeniaWyrwania } from "../rules/rzucona.mjs";
import { ochronaZAtutow } from "../rules/atuty.mjs";
import { zdarzenieUzycia } from "../rules/pamiec.mjs";
import { wykonaj, wykonajUMG, zarejestruj, zarejestrujWKolejce, uprawniony, autorWiarygodny, wykonawcaMoze, wiadomoscDoZapisu } from "../czat/socket.mjs";
import { zapiszZastosowanie, zarejestrujRodzajCofania, utworzNapis } from "../czat/cofanie.mjs";
import { daneNakladania } from "./efekty-czasowe.mjs";
import { daneBroni } from "./atak.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const skrypt = (aktor, klucz) => (aktor?.system?.skrypty ?? []).find(s => s.skrypt === klucz) ?? null;
const FLAGA = "podniesienie";
const klucz = nr => `wyrwanie:${nr}`;

/* ---------- Dane karty Dobycia ---------- */

/**
 * Co cechy postaci dają po podniesieniu tych broni. Liczone przed zapisem, póki broń pamięta, skąd wraca.
 * @param {Actor} aktor
 * @param {{item: Item, skad: ReturnType<typeof import("../rules/rzucona.mjs").skadBron>}[]} podniesione
 * @returns {{nakladanie: object[], flagi: object}}
 */
export function cechyPodniesienia(aktor, podniesione) {
  const miotane = podniesione.filter(p => (p.item.system.rodzaje ?? []).includes("miotana"));
  const wyrwane = miotane.filter(p => p.skad.wyrwana && fromUuidSync(p.skad.cel, { strict: false }));
  const specjalizacja = skrypt(aktor, "wyrwanieMiotanej"), krwawe = skrypt(aktor, "krwaweWyrwanie"), odruch = skrypt(aktor, "odruchObronny");

  const wyrwania = specjalizacja ? wyrwane.map(({ item, skad }) => {
    const b = daneBroni(item, aktor);
    return { bron: item.name, cel: skad.cel, nazwa: skad.nazwa, zrodlo: specjalizacja.zrodlo, zadano: false,
      obrazenia: [{ typ: b.typ, bazowe: b.obrazenia }, ...(b.drugiTyp && b.drugieObrazenia > 0 ? [{ typ: b.drugiTyp, bazowe: b.drugieObrazenia }] : [])] };
  }) : [];
  const krwawienie = krwawe && wyrwane.length ? daneNakladania(aktor, aktor.items.get(krwawe.id)) : null;
  // Dwie bronie naraz (Podwójne Dobycie): osobne „Nałóż” z nazwą broni.
  const nakladanie = krwawienie ? wyrwane.map(({ item, skad }) => ({ ...krwawienie, tylkoCele: true, cele: [{ aktor: skad.cel, nazwa: skad.nazwa }],
    ...(wyrwane.length > 1 ? { nazwa: `${krwawienie.nazwa}: ${item.name}` } : {}) })) : [];
  const flaga = { ...(wyrwania.length ? { wyrwania } : {}), ...(odruch && miotane.length ? { odruch: { zrodlo: odruch.zrodlo, uzyto: false } } : {}) };
  return { nakladanie, flagi: Object.keys(flaga).length ? { [FLAGA]: { aktor: aktor.uuid, ...flaga } } : {} };
}

/* ---------- Przyciski ---------- */

const zmienWyrwanie = (message, nr, zadano) => message.setFlag(SYSTEM_ID, FLAGA,
  { wyrwania: message.getFlag(SYSTEM_ID, FLAGA).wyrwania.map((w, i) => i === nr ? { ...w, zadano } : w) });

/** Obrażenia wyrwanej broni. Raz na broń: znacznik na karcie jest przed obrażeniami, a kolejka nie dopuści drugiego kliknięcia. */
export async function zadajWyrwanie({ wiadomosc, nr }, nadawca) {
  const message = game.messages.get(wiadomosc);
  const d = message?.getFlag(SYSTEM_ID, FLAGA), w = Number.isInteger(nr) ? d?.wyrwania?.[nr] : null;
  if (!w || w.zadano || !autorWiarygodny(message, d.aktor)) return;
  const cel = await fromUuid(w.cel);
  if (!cel?.zadajObrazenia) {
    if (nadawca === game.user.id) ui.notifications.warn(F("EL.Cofanie.brakPostaci", { nazwa: w.nazwa || "?" }));
    return;
  }
  if (!uprawniony(nadawca, d.aktor) || !wykonawcaMoze(w.cel) || !wiadomoscDoZapisu(message)) return;
  await zmienWyrwanie(message, nr, true);
  const s = cel.system;
  const obrazenia = obrazeniaWyrwania(w.obrazenia, { odpornosc: s.odpornosc?.wartosc, oszolomiony: cel.maStan("oszolomienie"), ochrona: ochronaZAtutow(s.atuty ?? []) });
  const zmiany = await cel.zadajObrazenia(obrazenia, { zrodlo: `${w.zrodlo}: ${w.bron}` });
  await zapiszZastosowanie(message, { klucz: klucz(nr), rodzaj: "wyrwanie", kto: nadawca, aktor: cel, zmiany, dane: { nr }, opis: L("EL.Karta.obrazeniaZadane") });
}

/** Zapis na karcie, że Odruch Obronny jest już użyty. */
async function oznaczOdruch({ wiadomosc }, nadawca) {
  const message = game.messages.get(wiadomosc), d = message?.getFlag(SYSTEM_ID, FLAGA);
  if (!d?.odruch || d.odruch.uzyto || !autorWiarygodny(message, d.aktor) || !uprawniony(nadawca, d.aktor)) return;
  await message.setFlag(SYSTEM_ID, FLAGA, { odruch: { uzyto: true } });
}

/** Karty, na których ta przeglądarka użyła już Odruchu Obronnego (szybki drugi klik). */
const odruchy = new Set();

/** Darmowa Zasłona z karty. Robi ją przeglądarka klikającego: „Nałóż” po Zasłonie bierze postacie, które on wskazał. */
async function uzyjOdruchu(message) {
  const d = message.getFlag(SYSTEM_ID, FLAGA), aktor = await fromUuid(d.aktor);
  if (!aktor?.isOwner || d.odruch.uzyto || odruchy.has(message.id)) return;
  if (!message.isOwner && !game.users.activeGM && !wiadomoscDoZapisu(message)) return;
  odruchy.add(message.id);
  await wykonaj("odruchObronny", { wiadomosc: message.id }, message.isOwner);
  await aktor.uzyjZaslony({ koszt: "darmowa", zdarzenia: [zdarzenieUzycia(d.odruch.zrodlo)] });
}

function przycisk(tekst, podpowiedz, fn) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = tekst;
  b.dataset.tooltip = podpowiedz;
  b.addEventListener("click", async ev => {
    ev.preventDefault();
    b.disabled = true;
    try { await fn(); } finally { b.disabled = false; }
  });
  return b;
}

function blok(tekst, el) {
  const div = document.createElement("div"), p = document.createElement("p"), rzad = document.createElement("div");
  div.className = "eleora-nakladanie";
  p.textContent = tekst;
  rzad.className = "przyciski";
  if (el) rzad.append(el);
  div.append(p, rzad);
  return div;
}

/** Przyciski na karcie Dobycia: widzi je MG i właściciel postaci, która podniosła broń. Opis i napis po użyciu widzą wszyscy. */
export function podepnijPodniesienie(message, html) {
  const d = message.getFlag(SYSTEM_ID, FLAGA);
  if (!d) return;
  const aktor = fromUuidSync(d.aktor, { strict: false });
  const moze = game.user.isGM || !!aktor?.isOwner;
  const miejsce = html.querySelector(".eleora-info") ?? html.querySelector(".message-content") ?? html;
  (d.wyrwania ?? []).forEach((w, nr) => {
    const ile = w.obrazenia.map(o => `${o.bazowe} (${L(`EL.Obrazenia.${o.typ}`)})`).join(", ");
    miejsce.append(blok(F("EL.Rzucona.wyrwanieOpis", { zrodlo: w.zrodlo, bron: w.bron, cel: w.nazwa, ile }),
      w.zadano ? utworzNapis(message, L("EL.Karta.obrazeniaZadane"), klucz(nr))
        : moze ? przycisk(L("EL.Karta.zadajObrazenia"), L("EL.Rzucona.wyrwanieDymek"), () => wykonajUMG("wyrwanie", { wiadomosc: message.id, nr })) : null));
  });
  if (d.odruch) {
    const napis = document.createElement("span");
    napis.className = "zastosowano";
    napis.textContent = L("EL.Rzucona.odruchUzyty");
    const el = d.odruch.uzyto ? napis : moze ? przycisk(F("EL.Rzucona.odruch", { zrodlo: d.odruch.zrodlo }), L("EL.Rzucona.odruchDymek"), () => uzyjOdruchu(message)) : null;
    if (el) miejsce.append(blok(L("EL.Rzucona.odruchOpis"), el));
  }
}

export function zarejestrujCechyPodnoszenia() {
  zarejestrujWKolejce("wyrwanie", zadajWyrwanie);
  zarejestruj("odruchObronny", oznaczOdruch);
  zarejestrujRodzajCofania("wyrwanie", (message, { dane }) => zmienWyrwanie(message, dane.nr, false));
}
