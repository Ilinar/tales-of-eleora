/**
 * Jednorazowa poprawka światów: Inspiracja i Osłabienie dają 1 kość za każdy znacznik, a dawniej było to 2 za test. Karta
 * zapisuje swoje wartości (zakładka „Ustawienia”), więc stare 2 zostałoby na każdej postaci. Inną, własną wartość zostawia.
 */
import { SYSTEM_ID, STANY } from "../config.mjs";

const USTAWIENIE = "kosciZnacznikowPoprawione";
const DAWNE = { inspiracja: 2, oslabienie: -2 };

export function zarejestrujKosciZnacznikow() {
  game.settings.register(SYSTEM_ID, USTAWIENIE, { scope: "world", config: false, type: Boolean, default: false });
}

/** Zmiany karty z dawną wartością (null, gdy nie ma czego poprawiać). `stany`: zapisane `modDomyslne.stany`. */
export function poprawkaKosci(stany = {}) {
  const zmiany = {};
  for (const [id, dawna] of Object.entries(DAWNE)) {
    if (Number(stany?.[id]?.wszystkie) === dawna) zmiany[`system.modDomyslne.stany.${id}.wszystkie`] = STANY[id].kosci[0].wartosc;
  }
  return Object.keys(zmiany).length ? zmiany : null;
}

/** Wywołuje „ready” u aktywnego MG: postacie świata i niepowiązane żetony na scenach. */
export async function poprawKosciZnacznikow() {
  if (!game.users.activeGM?.isSelf || game.settings.get(SYSTEM_ID, USTAWIENIE)) return;
  const nazwy = new Set();
  const popraw = async a => {
    const zmiany = poprawkaKosci(a?.system?.modDomyslne?.stany);
    if (!zmiany) return;
    await a.update(zmiany);
    nazwy.add(a.name);
  };
  for (const a of game.actors) await popraw(a);
  for (const s of game.scenes) for (const t of s.tokens) if (!t.actorLink && t.actor) await popraw(t.actor);
  await game.settings.set(SYSTEM_ID, USTAWIENIE, true);
  if (nazwy.size) ui.notifications.info(game.i18n.format("EL.Uwaga.znacznikiPoprawione", { nazwy: [...nazwy].join(", ") }), { permanent: true });
}
