/**
 * Cofanie przycisków z czatu, które zadają obrażenia albo nakładają stan. Po kliknięciu przycisk zmienia się w napis
 * („Zadano obrażenia”, „Nałożono: Krwawienie”), a prawy klik na tym napisie cofa zmiany. Cofnąć może MG i użytkownik,
 * który kliknął.
 *
 * Wpisy leżą na wiadomości we fladze `zastosowania` (lista): { klucz, rodzaj, kto (id użytkownika), aktor (uuid),
 * nazwa (postać), opis (napis), zmiany (rules/cofanie.mjs → zapisZmian), dane (dla rodzaju) }. Rodzaj przycisku
 * (karta ataku, efekt, więź…) rejestruje, jak po cofnięciu przywrócić swój przycisk.
 */
import { SYSTEM_ID } from "../config.mjs";
import { mozeCofnac, wpisZastosowania, dopiszWpis, bezWpisu, opisCofniecia, pustyZapis } from "../rules/cofanie.mjs";
import { wykonajUMG, zarejestrujWKolejce } from "./socket.mjs";
import { naCzat } from "./wiadomosci.mjs";

const FLAGA = "zastosowania";
const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const e = s => foundry.utils.escapeHTML(String(s ?? ""));

/** Rodzaj → `async (message, wpis) => …`: przywróć przycisk po cofnięciu (np. zdejmij „zastosowano” z karty). */
const rodzaje = {};
export function zarejestrujRodzajCofania(rodzaj, fn) {
  rodzaje[rodzaj] = fn;
}

/** Wpisy zastosowań na wiadomości. */
export const wpisyZastosowan = message => message?.getFlag(SYSTEM_ID, FLAGA) ?? [];

/**
 * Zapisz na wiadomości, co zmieniło kliknięcie (wykonuje ten, kto zastosował przycisk). Bez prawa do zmiany wiadomości
 * (gracz bez MG w grze) wpis przepada i napisu nie da się cofnąć.
 * @param {ChatMessage} message
 * @param {{klucz: string, rodzaj: string, kto: string, aktor?: Actor|null, opis: string, zmiany?: object, dane?: object}} w
 */
export async function zapiszZastosowanie(message, { klucz, rodzaj, kto, aktor = null, opis, zmiany = {}, dane = {} }) {
  if (!message?.isOwner) return;
  const wpis = { klucz, rodzaj, kto: kto ?? "", aktor: aktor?.uuid ?? "", nazwa: aktor?.name ?? "", opis, zmiany: zmiany ?? {}, dane };
  await message.setFlag(SYSTEM_ID, FLAGA, dopiszWpis(wpisyZastosowan(message), wpis));
}

/** Czy bieżący użytkownik może cofnąć wpis o kluczu `klucz` na tej wiadomości. */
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
  const lista = message.getFlag(SYSTEM_ID, "cofnieteSamo") ?? [];
  if (!lista.includes(klucz)) await message.setFlag(SYSTEM_ID, "cofnieteSamo", [...lista, klucz]);
}

/** Czy samoczynne nakładanie ma pominąć ten klucz, bo ktoś go cofnął. */
export const cofnietoSamo = (message, klucz) => (message?.getFlag(SYSTEM_ID, "cofnieteSamo") ?? []).includes(klucz);

/** Wpis w czacie o cofnięciu: kto, co i u kogo, co wróciło, oraz przypomnienie o tabeli ran. */
function tekstCofniecia(uzytkownik, wpis) {
  const o = opisCofniecia(wpis.zmiany);
  const czesci = [
    ...o.pule.map(p => `${L(`EL.Cofanie.pula.${p.typ}`)} ${p.zmiana > 0 ? "+" : "−"}${Math.abs(p.zmiana)}`),
    ...(o.stany.length ? [F("EL.Cofanie.zdjeteStany", { stany: o.stany.map(id => L(`EL.Stan.${id}.nazwa`)).join(", ") })] : []),
    ...(o.krwawienia ? [F("EL.Cofanie.zdjeteKrwawienia", { ile: o.krwawienia })] : []),
    ...(o.efekty.length ? [F("EL.Cofanie.zdjeteEfekty", { efekty: o.efekty.join(", ") })] : []),
    ...(o.martwy ? [L("EL.Cofanie.zyje")] : [])
  ];
  let tekst = F("EL.Cofanie.czat", { kto: e(uzytkownik.name), co: e(wpis.opis), nazwa: e(wpis.nazwa) });
  if (czesci.length) {
    const lista = czesci.join("; ");
    tekst += ` ${e(lista.charAt(0).toLocaleUpperCase("pl") + lista.slice(1))}.`;
  }
  if (o.umieranie) tekst += `<br><em>${e(L("EL.Cofanie.tabelaRan"))}</em>`;
  return tekst;
}

/**
 * Obsługa prośby „cofnij” (u aktywnego MG, w kolejce zastosowań): sprawdź, czy nadawca może cofnąć, odwróć zmiany na
 * postaci, usuń wpis, przywróć przycisk i napisz w czacie, kto cofnął.
 */
async function cofnij({ wiadomosc, klucz }, nadawca) {
  const message = game.messages.get(wiadomosc);
  const wpis = wpisZastosowania(wpisyZastosowan(message), klucz);
  const uzytkownik = game.users.get(nadawca);
  if (!wpis || !uzytkownik || !mozeCofnac(wpis, { uzytkownik: uzytkownik.id, mg: uzytkownik.isGM })) return;
  const aktor = wpis.aktor ? await fromUuid(wpis.aktor) : null;
  if (aktor?.cofnijZmiany && !pustyZapis(wpis.zmiany)) await aktor.cofnijZmiany(wpis.zmiany);
  await message.setFlag(SYSTEM_ID, FLAGA, bezWpisu(wpisyZastosowan(message), klucz));
  await rodzaje[wpis.rodzaj]?.(message, wpis);
  await naCzat(tekstCofniecia(uzytkownik, wpis), { aktor: aktor ?? null });
}

export function zarejestrujCofanie() {
  zarejestrujWKolejce("cofnij", cofnij);
}
