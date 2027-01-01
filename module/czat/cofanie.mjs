/**
 * Cofanie przycisków z czatu, które zadają obrażenia albo nakładają stan. Po kliknięciu przycisk zmienia się w napis
 * („Zadano obrażenia”, „Nałożono: Krwawienie”), a prawy klik na tym napisie cofa zmiany. Cofnąć może MG i użytkownik,
 * który kliknął.
 *
 * Zapis zmian leży we fladze postaci, którą zmieniło kliknięcie (`cofanie`, lista; zapisuje ją MG albo właściciel
 * postaci): { klucz (wiadomość|przycisk), wiadomosc, przycisk, rodzaj, kto (id użytkownika), aktor (uuid), nazwa,
 * opis (napis), zmiany (rules/cofanie.mjs → zapisZmian), dane (dla rodzaju) }. Gracz bez praw do postaci nie zmieni
 * tego zapisu. Na wiadomości zostaje tylko znacznik do napisu (`zastosowania`: klucz, rodzaj, kto, aktor, nazwa, opis,
 * dane); cofanie bierze rodzaj i dane z zapisu na postaci, nie ze znacznika.
 * Rodzaj przycisku (karta ataku, efekt, więź…) rejestruje, jak po cofnięciu przywrócić swój przycisk.
 */
import { SYSTEM_ID } from "../config.mjs";
import { mozeCofnac, wpisZastosowania, dopiszWpis, bezWpisu, kluczZapisu, dopiszZapis, zapisDoCofniecia } from "../rules/cofanie.mjs";
import { wykonajUMG, zarejestrujWKolejce, wykonawcaMoze, wiadomoscDoZapisu } from "./socket.mjs";
import { naCzat } from "./wiadomosci.mjs";

const FLAGA = "zastosowania";
const ZAPISY = "cofanie";
const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const e = s => foundry.utils.escapeHTML(String(s ?? ""));
const mistrzowie = () => game.users.filter(u => u.isGM).map(u => u.id);

/**
 * Rodzaj → `async (message, wpis) => …`: przywróć przycisk po cofnięciu (np. zdejmij „zastosowano” z karty). Gdy
 * przycisk zmienił coś spoza migawki postaci (sakiewka, zniżka z Treningu), funkcja cofa to sama i zwraca napis
 * (albo listę napisów) do wiadomości o cofnięciu.
 */
const rodzaje = {};
/** Rodzaj → `(message, zapis, aktor) => napis`: powód, dla którego nie można teraz cofnąć (pusty: można). */
const przeszkody = {};
export function zarejestrujRodzajCofania(rodzaj, fn, { przeszkoda = null } = {}) {
  rodzaje[rodzaj] = fn;
  if (przeszkoda) przeszkody[rodzaj] = przeszkoda;
}

/** Znaczniki zastosowań na wiadomości (do napisów). */
export const wpisyZastosowan = message => message?.getFlag(SYSTEM_ID, FLAGA) ?? [];

/** Zapisy zmian na postaci. */
const zapisyPostaci = aktor => aktor?.getFlag(SYSTEM_ID, ZAPISY) ?? [];

/** Znacznik zastosowania na wiadomość (flaga `zastosowania`). */
export const znacznikZastosowania = ({ klucz, rodzaj, kto, aktor, opis, dane = {} }) =>
  ({ klucz, rodzaj, kto: kto ?? "", aktor: aktor.uuid, nazwa: aktor.name ?? "", opis, dane });

/**
 * Zapisz, co zmieniło kliknięcie (wykonuje ten, kto zastosował przycisk): zapis zmian na postaci i znacznik na
 * wiadomości. Bez prawa do zmiany postaci zapis przepada i napisu nie da się cofnąć.
 * `naKarcie`: wiadomość powstała już ze znacznikiem. Gracz nie zapisuje wtedy listy po raz drugi, bo MG może ją właśnie
 * zmieniać („System nakłada sam”) i jeden zapis skasowałby drugi.
 * @param {ChatMessage} message
 * @param {{klucz: string, rodzaj: string, kto: string, aktor?: Actor|null, opis: string, zmiany?: object, dane?: object, naKarcie?: boolean}} w
 */
export async function zapiszZastosowanie(message, { klucz, rodzaj, kto, aktor = null, opis, zmiany = {}, dane = {}, naKarcie = false }) {
  if (!message || !aktor?.isOwner) return;
  const znacznik = znacznikZastosowania({ klucz, rodzaj, kto, aktor, opis, dane });
  const zapis = { ...znacznik, klucz: kluczZapisu(message.id, klucz), wiadomosc: message.id, przycisk: klucz, zmiany: zmiany ?? {}, dane };
  await aktor.setFlag(SYSTEM_ID, ZAPISY, dopiszZapis(zapisyPostaci(aktor), zapis, id => game.messages.has(id)));
  if (message.isOwner && !naKarcie) await message.setFlag(SYSTEM_ID, FLAGA, dopiszWpis(wpisyZastosowan(message), znacznik));
}

/** Czy bieżący użytkownik może cofnąć wpis o kluczu `klucz` na tej wiadomości (do podpowiedzi; sprawdza wykonujący). */
export function moznaCofnac(message, klucz) {
  return mozeCofnac(wpisZastosowania(wpisyZastosowan(message), klucz), { uzytkownik: game.user.id, mg: game.user.isGM });
}

/**
 * Podepnij prawy klik pod napis zastosowanego przycisku. Prawy klik na napisie nigdy nie otwiera menu karty (spór,
 * Kość Heroizmu) ani menu przeglądarki; cofa tylko u tych, którzy mogą cofnąć, i tylko oni widzą podpowiedź.
 * @param {ChatMessage} message
 * @param {HTMLElement} el
 * @param {string} klucz
 */
export function napisCofania(message, el, klucz) {
  el.dataset.cofnij = klucz;
  const moze = moznaCofnac(message, klucz);
  if (moze) {
    el.dataset.tooltip = L("EL.Cofanie.podpowiedz");
    el.classList.add("cofalny");
  }
  el.addEventListener("contextmenu", ev => {
    ev.preventDefault();
    ev.stopPropagation();
    if (!moze) return;
    wykonajUMG("cofnij", { wiadomosc: message.id, klucz }).catch(err => {
      console.error(err);
      ui.notifications.error(err.message);
    });
  });
}

/** Napis zastosowanego przycisku (span) z prawym klikiem do cofania. */
export function utworzNapis(message, tekst, klucz) {
  const span = document.createElement("span");
  span.className = "zastosowano";
  span.textContent = tekst;
  napisCofania(message, span, klucz);
  return span;
}

/** Napisy z szablonu (karta ataku, Odpoczynek): elementy z `data-cofnij`. */
export function podepnijNapisy(message, html) {
  for (const el of html.querySelectorAll("[data-cofnij]")) napisCofania(message, el, el.dataset.cofnij);
}

/**
 * Samoczynne nakładanie (walka/efekty-czasowe.mjs → nalozSamo) nie nakłada drugi raz tego, co ktoś cofnął: klucze
 * cofniętych efektów i stanów broni leżą we fladze `cofnieteSamo`.
 */
export async function oznaczCofnieteSamo(message, klucz) {
  if (!message?.isOwner) return;
  const lista = message.getFlag(SYSTEM_ID, "cofnieteSamo") ?? [];
  if (!lista.includes(klucz)) await message.setFlag(SYSTEM_ID, "cofnieteSamo", [...lista, klucz]);
}

/** Czy samoczynne nakładanie ma pominąć ten klucz, bo ktoś go cofnął. */
export const cofnietoSamo = (message, klucz) => (message?.getFlag(SYSTEM_ID, "cofnieteSamo") ?? []).includes(klucz);

/**
 * Wpis w czacie o cofnięciu: kto, co i u kogo, a potem to, co naprawdę wróciło (`o`: rules/cofanie.mjs →
 * opisCofniecia), czy pamięć walki została, przypomnienie o tabeli ran i o przytomności po cofniętym leczeniu.
 */
function tekstCofniecia(uzytkownik, zapis, o, dopiski = []) {
  const czesci = [
    ...dopiski,
    ...o.pule.map(p => `${L(`EL.Cofanie.pula.${p.typ}`)} ${p.zmiana > 0 ? "+" : "−"}${Math.abs(p.zmiana)}`),
    ...(o.stany.length ? [F("EL.Cofanie.zdjeteStany", { stany: o.stany.map(id => L(`EL.Stan.${id}.nazwa`)).join(", ") })] : []),
    ...(o.krwawienia ? [F("EL.Cofanie.zdjeteKrwawienia", { ile: o.krwawienia })] : []),
    ...(o.efekty.length ? [F("EL.Cofanie.zdjeteEfekty", { efekty: o.efekty.join(", ") })] : []),
    ...(o.przywrocone?.length ? [F("EL.Cofanie.przywroconeStany", { stany: o.przywrocone.map(id => L(`EL.Stan.${id}.nazwa`)).join(", ") })] : []),
    ...(o.trudnosci?.length ? [F("EL.Cofanie.przywroconaTrudnosc", { stany: o.trudnosci.map(id => L(id === "iluzja" ? "EL.Wyzwolenie.iluzja" : `EL.Stan.${id}.nazwa`)).join(", ") })] : []),
    ...(o.przywroconeEfekty?.length ? [F("EL.Cofanie.przywroconeEfekty", { efekty: o.przywroconeEfekty.join(", ") })] : []),
    ...(o.celowanie ? [F("EL.Cofanie.celowanie", { ile: o.celowanie })] : []),
    ...(o.martwy ? [L("EL.Cofanie.zyje")] : []),
    ...(o.pamiecZostala ? [L("EL.Cofanie.pamiecZostala")] : [])
  ];
  let tekst = F("EL.Cofanie.czat", { kto: e(uzytkownik.name), co: e(zapis.opis), nazwa: e(zapis.nazwa) });
  const lista = czesci.length ? czesci.join("; ") : L("EL.Cofanie.nicDoCofniecia");
  tekst += ` ${e(lista.charAt(0).toLocaleUpperCase("pl") + lista.slice(1))}.`;
  if (o.umieranie) tekst += `<br><em>${e(L("EL.Cofanie.tabelaRan"))}</em>`;
  if (o.przypomnij) tekst += `<br><strong>${e(F("EL.Cofanie.przypomnij", { nazwa: zapis.nazwa }))}</strong>`;
  return tekst;
}

/** Szept do nadawcy i MG, gdy cofnięcia nie da się zrobić (postaci już nie ma). */
async function brakPostaci(uzytkownik, znacznik) {
  const tekst = F("EL.Cofanie.brakPostaci", { nazwa: znacznik.nazwa || "?" });
  if (game.user.isGM) ui.notifications.warn(tekst);
  await naCzat(e(tekst), { whisper: [...new Set([uzytkownik.id, ...mistrzowie()])] });
}

/**
 * Obsługa prośby „cofnij” (u aktywnego MG, w kolejce zastosowań). Zapis zmian bierze z postaci (nie z wiadomości):
 * musi pasować wiadomość i przycisk, a cofa MG albo ten, kto kliknął. Najpierw usuwa zapis i znacznik, potem odwraca
 * zmiany: cofnięcie przerwane w połowie nie odejmie pul drugi raz. Kroki, które się nie udały, dostaje MG szeptem.
 */
export async function cofnijZastosowanie({ wiadomosc, klucz }, nadawca) {
  const message = game.messages.get(wiadomosc);
  const uzytkownik = game.users.get(nadawca);
  const znacznik = wpisZastosowania(wpisyZastosowan(message), klucz);
  if (!message || !uzytkownik || !znacznik?.aktor) return;
  const aktor = await fromUuid(znacznik.aktor).catch(() => null);
  if (!aktor?.cofnijZmiany) return brakPostaci(uzytkownik, znacznik);
  // Bez MG w grze gracz nie zdejmie znacznika z cudzej wiadomości: napis zostałby, a zmiany zniknęły.
  if (!wykonawcaMoze(aktor.uuid) || !wiadomoscDoZapisu(message)) return;
  const lista = zapisyPostaci(aktor);
  const zapis = zapisDoCofniecia(lista, { wiadomosc, klucz, uzytkownik: uzytkownik.id, mg: uzytkownik.isGM });
  if (!zapis) {
    if (nadawca === game.user.id) ui.notifications.warn(L("EL.Cofanie.brakZapisu"));
    else await naCzat(e(L("EL.Cofanie.brakZapisu")), { whisper: [uzytkownik.id] });
    return;
  }
  // Przeszkodę sprawdzamy, zanim zniknie zapis: po jej usunięciu prawy klik nadal działa.
  const powod = przeszkody[zapis.rodzaj]?.(message, zapis, aktor);
  if (powod) {
    if (nadawca === game.user.id) ui.notifications.warn(powod);
    else await naCzat(e(powod), { whisper: [uzytkownik.id] });
    return;
  }
  await aktor.setFlag(SYSTEM_ID, ZAPISY, bezWpisu(lista, zapis.klucz));
  if (message.isOwner) await message.setFlag(SYSTEM_ID, FLAGA, bezWpisu(wpisyZastosowan(message), klucz));
  const { opis, bledy } = await aktor.cofnijZmiany(zapis.zmiany ?? {});
  let dopiski = [];
  try {
    dopiski = [await rodzaje[zapis.rodzaj]?.(message, { ...zapis, klucz: zapis.przycisk }, aktor)].flat().filter(t => typeof t === "string" && t);
  } catch (err) {
    console.error(`${SYSTEM_ID} | cofanie: przycisk`, err);
    bledy.push("przycisk");
  }
  await naCzat(tekstCofniecia(uzytkownik, zapis, opis, dopiski), { aktor });
  if (bledy.length) {
    const kroki = [...new Set(bledy)].map(k => L(`EL.Cofanie.krok.${k}`)).join(", ");
    await naCzat(e(F("EL.Cofanie.bledy", { nazwa: zapis.nazwa, kroki })), { whisper: mistrzowie() });
  }
}

export function zarejestrujCofanie() {
  zarejestrujWKolejce("cofnij", cofnijZastosowanie);
}
