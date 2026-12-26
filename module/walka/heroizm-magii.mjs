/**
 * Kość Heroizmu (albo Brawury, albo Łza Svara) wydana po nieudanej Inkantacji. Inkantacja zapisuje na swojej karcie
 * testu flagę `porazkaMagii`: rodzaj i to, czego trzeba, żeby ją dokończyć. Po wydaniu kości czat/karty.mjs →
 * uzyjHeroizmu woła `dokonczMagie`, a ta funkcję tego rodzaju (wiara.mjs, emocje.mjs, magia.mjs). Każdy rodzaj sam
 * sprawdza, czy wynik zmienił się w udany. Akcja i Koncentracja za test są już zapłacone i drugi raz nie schodzą.
 */
import { SYSTEM_ID } from "../config.mjs";
import { doDokonczenia } from "../rules/wynik.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { wykonajUMG } from "../czat/socket.mjs";

const FLAGA = "porazkaMagii";
const F = (k, d) => game.i18n.format(k, d);
const esc = t => foundry.utils.escapeHTML(String(t ?? ""));

const rodzaje = {};

/**
 * Co zrobić po wydaniu kości na nieudaną Inkantację tego rodzaju.
 * @param {string} rodzaj
 * @param {(aktor: Actor, message: ChatMessage, p: object, oceny: {przed: object, po: object}) => Promise} fn
 */
export const zarejestrujPorazke = (rodzaj, fn) => { rodzaje[rodzaj] = fn; };

/** Dane nieudanej Inkantacji na karcie testu. */
export const porazkaMagii = message => message?.getFlag(SYSTEM_ID, FLAGA) ?? null;

/** Zapisz na karcie testu, jak dokończyć Inkantację (`dane.rodzaj`, `dane.aktor`). */
export async function zapamietajPorazke(message, dane) {
  if (message?.isOwner) await message.setFlag(SYSTEM_ID, FLAGA, dane);
}

/** Flaga wiadomości o końcu albo Zerwaniu trwającego zaklęcia: uuid rzucającego. */
export const FLAGA_KONCA = "koniecZaklecia";

/** Id ostatniej wiadomości o końcu zaklęcia tej postaci. */
export const ostatniKoniec = aktor => game.messages.contents.findLast(m => m.getFlag(SYSTEM_ID, FLAGA_KONCA) === aktor.uuid)?.id ?? "";

/** Czy od zapisania nieudanej Inkantacji (`p.koniec`) skończyło się jakieś zaklęcie tej postaci. */
export function skonczyloSiePo(aktor, message, p) {
  const id = ostatniKoniec(aktor);
  return !!id && id !== p.koniec && game.messages.get(id).timestamp >= message.timestamp;
}

/** Stan zaklęcia sprzed Zerwania (do przywrócenia). */
export const stanPrzedZerwaniem = aktor => {
  const { inkantacja, koncentracjaMod } = aktor.system.magia;
  return { inkantacja: foundry.utils.deepClone(inkantacja), koncentracjaMod };
};

/**
 * Kość albo ręczna zmiana (czat/poprawki-karty.mjs) zmieniła wynik testu. Karta pamięta najlepszy dotychczasowy wynik
 * (`najlepsza`), więc wynik obniżony i podniesiony z powrotem nie dolicza skutków drugi raz. Rodzaj „brak” liczy skutek
 * od nowa z obecnego wyniku, dlatego dostaje go bez zmian.
 * @param {ChatMessage} message  karta testu
 * @param {object} przed  ocena karty przed wydaniem kości (czat/karty.mjs → ocenKarte)
 * @param {object} po     ocena po wydaniu
 */
export async function dokonczMagie(message, przed, po) {
  const p = porazkaMagii(message);
  const aktor = p ? await fromUuid(p.aktor ?? "") : null;
  if (!aktor?.isOwner) return null;
  if (p.rodzaj === "brak") return rodzaje.brak?.(aktor, message, p, { przed, po }) ?? null;
  const { od, najlepsza, lepszy } = doDokonczenia(p.najlepsza, przed, po);
  await zapamietajPorazke(message, { ...p, najlepsza });
  return lepszy ? rodzaje[p.rodzaj]?.(aktor, message, { ...p, najlepsza }, { przed: od, po }) ?? null : null;
}

/**
 * Cofnij Zerwanie: zaklęcie, Koncentracja i (gdy są w zapisie) Moc emocji wracają do stanu sprzed niego, a aktywny MG
 * wycofuje skutek (walka/magia.mjs → wycofajZerwanie). Gdy postać zaczęła inne zaklęcie, zostaje ono i nic nie wraca.
 * @returns {Promise<boolean>}  czy zaklęcie wróciło
 */
export async function przywrocZaklecie(aktor, message, p, tekst) {
  if (aktor.system.magia.inkantacja?.forma) {
    ui.notifications.warn(F("EL.Magia.heroizmInneZaklecie", { nazwa: aktor.name }));
    return false;
  }
  await aktor.update({ "system.magia.inkantacja": p.inkantacja, "system.magia.koncentracjaMod": p.koncentracjaMod,
    ...(p.emocje ? { "system.magia.emocje": p.emocje } : {}) });
  // Rzuconego Wybuchu Mocy system nie cofa: skutki z tabeli stosuje się ręcznie.
  const rzucony = game.messages.get(p.zerwanie)?.getFlag(SYSTEM_ID, "wybuchyRzucone")?.length;
  await wykonajUMG("wycofajZerwanie", { test: message.id });
  await naCzat(`<p>${esc(F(tekst, { nazwa: aktor.name }))}${rzucony ? ` ${esc(game.i18n.localize("EL.Magia.heroizmPoWybuchu"))}` : ""}</p>`, { aktor });
  return true;
}
