/**
 * Prośby do aktywnego MG przez wbudowany socket systemu (system.json: "socket": true). Bez socketlib.
 * Gracz, który nie ma uprawnień do wiadomości albo aktora, wysyła prośbę; wykonuje ją aktywny MG.
 */
import { SYSTEM_ID } from "../config.mjs";

const KANAL = `system.${SYSTEM_ID}`;
const handlery = {};

/** Obsługa prośby: `fn(dane, nadawca)`, gdzie `nadawca` to id użytkownika, które podaje serwer Foundry. */
export function zarejestruj(nazwa, fn) {
  handlery[nazwa] = fn;
}

export function inicjujSocket() {
  game.socket.on(KANAL, async ({ nazwa, dane }, nadawca) => {
    if (!game.user.isActiveGM) return;
    try {
      await handlery[nazwa]?.(dane, nadawca);
    } catch (err) {
      console.error(`${SYSTEM_ID} | błąd prośby „${nazwa}”`, err);
    }
  });
}

/**
 * Wykonaj akcję lokalnie, jeśli można, w przeciwnym razie poproś aktywnego MG.
 * @param {string} nazwa
 * @param {object} dane
 * @param {boolean} lokalnie  czy bieżący użytkownik ma uprawnienia
 */
export async function wykonaj(nazwa, dane, lokalnie) {
  if (lokalnie) return handlery[nazwa](dane, game.user.id);
  if (!game.users.activeGM) {
    ui.notifications.warn(game.i18n.localize("EL.Uwaga.brakMG"));
    return;
  }
  game.socket.emit(KANAL, { nazwa, dane });
}

/**
 * Jedna kolejka przycisków z czatu, które zadają obrażenia, nakładają stany i je cofają. Wykonuje je jedna przeglądarka
 * (aktywnego MG), po kolei: dwa kliknięcia naraz (MG i gracz) nie zadadzą obrażeń dwa razy.
 */
let kolejkaZastosowan = Promise.resolve();
export function wKolejceZastosowan(fn) {
  const praca = kolejkaZastosowan.then(fn);
  kolejkaZastosowan = praca.catch(() => {});
  return praca;
}

/** Zarejestruj obsługę prośby, która idzie przez kolejkę zastosowań. */
export function zarejestrujWKolejce(nazwa, fn) {
  handlery[nazwa] = (dane, nadawca) => wKolejceZastosowan(() => fn(dane, nadawca));
}

/**
 * Zastosowanie albo cofnięcie z czatu: wykonuje przeglądarka aktywnego MG. Lokalnie tylko u niego albo wtedy, gdy
 * żadnego MG nie ma w grze (wtedy obsługa sprawdza, czy ten użytkownik może to zrobić sam). Uprawnienia sprawdza
 * obsługa prośby po stronie wykonującej (`nadawca`).
 */
export async function wykonajUMG(nazwa, dane) {
  return wykonaj(nazwa, dane, game.user.isActiveGM || !game.users.activeGM);
}

/**
 * Czy użytkownik `nadawca` może zastosować przycisk: MG albo właściciel któregoś z aktorów (uuid). Bez MG w grze
 * odmowa u samego klikającego kończy się komunikatem.
 * @returns {User|null}
 */
export function uprawniony(nadawca, ...uuidy) {
  const uzytkownik = game.users.get(nadawca);
  const ok = !!uzytkownik && (uzytkownik.isGM
    || uuidy.flat().some(u => u && fromUuidSync(u, { strict: false })?.testUserPermission?.(uzytkownik, "OWNER")));
  if (!ok && nadawca === game.user.id) ui.notifications.warn(game.i18n.localize(game.users.activeGM ? "EL.Uwaga.brakUprawnien" : "EL.Uwaga.brakMG"));
  return ok ? uzytkownik : null;
}

/**
 * Czy wiadomości z danymi przycisku (karta ataku, nakładanie, wybuch) można ufać: napisał ją MG albo właściciel
 * któregoś z aktorów (uuid), np. atakującego z karty. Flagi cudzej wiadomości zmienia tylko jej autor, więc gracz nie
 * podłoży w ten sposób obrażeń postaci, której nie ma.
 */
export function autorWiarygodny(message, ...uuidy) {
  const autor = message?.author;
  if (!autor) return false;
  return autor.isGM || uuidy.flat().some(u => u && fromUuidSync(u, { strict: false })?.testUserPermission?.(autor, "OWNER"));
}

/**
 * Czy ta przeglądarka może zmienić wszystkie podane postacie (uuid). U MG zawsze. Bez MG w grze gracz wykonuje
 * przycisk u siebie i nie zmieni cudzej postaci: wtedy komunikat „Ta akcja wymaga zalogowanego MG”, a przycisk zostaje.
 */
export function wykonawcaMoze(...uuidy) {
  if (game.user.isGM) return true;
  const ok = uuidy.flat().filter(Boolean).every(u => fromUuidSync(u, { strict: false })?.isOwner);
  if (!ok) ui.notifications.warn(game.i18n.localize(game.users.activeGM ? "EL.Uwaga.brakUprawnien" : "EL.Uwaga.brakMG"));
  return ok;
}

/**
 * Czy ta przeglądarka może zapisać na wiadomości, że przycisk użyto. Bez MG w grze gracz, który nie napisał
 * wiadomości, tego nie zapisze: komunikat „Ta akcja wymaga zalogowanego MG”, a przycisk zostaje.
 */
export function wiadomoscDoZapisu(message) {
  if (message?.isOwner) return true;
  ui.notifications.warn(game.i18n.localize(game.users.activeGM ? "EL.Uwaga.brakUprawnien" : "EL.Uwaga.brakMG"));
  return false;
}
