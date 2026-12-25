/**
 * Jednorazowa poprawka światów sprzed wersji, która daje postaciom przyjazne żetony. Foundry tworzy każdy żeton jako
 * wrogi, więc postacie graczy i bestie stały po tej samej stronie i nikt nikogo nie flankował ani nie osaczał.
 */
import { SYSTEM_ID } from "../config.mjs";
import { stronaGraczy } from "../rules/polozenie.mjs";

const USTAWIENIE = "nastawieniePoprawione";

export function zarejestrujNastawienie() {
  game.settings.register(SYSTEM_ID, USTAWIENIE, { scope: "world", config: false, type: Boolean, default: false });
}

/** Wywołuje „ready” u aktywnego MG: wrogie żetony postaci graczy i ich towarzyszy (wzór
 * i żetony na scenach) stają się przyjazne. Niepowiązany żeton bestii to osobny przeciwnik, więc zostaje. */
export async function poprawNastawienie() {
  if (!game.users.activeGM?.isSelf || game.settings.get(SYSTEM_ID, USTAWIENIE)) return;
  const { HOSTILE, FRIENDLY } = CONST.TOKEN_DISPOSITIONS;
  const postacie = stronaGraczy(game.actors.contents);
  const zmienione = new Set();
  for (const a of postacie) {
    if (a.prototypeToken.disposition !== HOSTILE) continue;
    await a.update({ "prototypeToken.disposition": FRIENDLY });
    zmienione.add(a.name);
  }
  const ids = new Map(postacie.map(a => [a.id, a]));
  for (const scena of game.scenes) {
    const zetony = scena.tokens.filter(t => t.disposition === HOSTILE && ids.has(t.actorId)
      && (t.actorLink || ids.get(t.actorId).type === "postac"));
    if (!zetony.length) continue;
    await scena.updateEmbeddedDocuments("Token", zetony.map(t => ({ _id: t.id, disposition: FRIENDLY })));
    for (const t of zetony) zmienione.add(ids.get(t.actorId).name);
  }
  await game.settings.set(SYSTEM_ID, USTAWIENIE, true);
  if (zmienione.size) ui.notifications.info(game.i18n.format("EL.Uwaga.nastawieniePoprawione", { nazwy: [...zmienione].join(", ") }), { permanent: true });
}
