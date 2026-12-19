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
