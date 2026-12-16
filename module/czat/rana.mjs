/**
 * Karta rany w czacie: trafiona część ciała, wiersz tabeli ran (z najniższego Zdrowia), nazwa i skutek.
 * MG może przesunąć wiersz strzałkami. Wiersz 6 to Śmierć: nakłada stan „Martwy”.
 * Dane leżą we flagach wiadomości (`flags.tales-of-eleora.rana`).
 */
import { SYSTEM_ID, CZESCI_CIALA } from "../config.mjs";
import { wierszRany, grupaCiala } from "../rules/rany.mjs";

const SZABLON = `systems/${SYSTEM_ID}/templates/czat/rana.hbs`;
const SMIERC = 6;

function kontekst(rana) {
  const L = k => game.i18n.localize(k);
  const klucz = `EL.Rana.${rana.grupa}.${rana.wiersz}`;
  return {
    ...rana,
    czescNazwa: L(CZESCI_CIALA[rana.miejsce]),
    grupaNazwa: L(`EL.Rana.grupa.${rana.grupa}`),
    nazwaRany: L(`${klucz}.nazwa`),
    skutek: L(`${klucz}.skutek`),
    smierc: rana.wiersz >= SMIERC,
    mozeNizej: rana.wiersz > 1,
    mozeWyzej: rana.wiersz < SMIERC
  };
}

const renderuj = rana => foundry.applications.handlebars.renderTemplate(SZABLON, kontekst(rana));

/** Nałóż albo zdejmij „Martwy” zgodnie z wierszem. */
async function ustawSmierc(aktor, smierc) {
  if (!aktor) return;
  const jest = aktor.statuses?.has("martwy");
  if (smierc !== !!jest) await aktor.toggleStatusEffect("martwy", { active: smierc, overlay: true });
}

/**
 * Utwórz kartę rany.
 * @param {Actor} aktor
 * @param {{miejsce?:number|null, najnizsze:number}} o
 */
export async function utworzKarteRany(aktor, { miejsce = null, najnizsze }) {
  const rolls = [];
  if (!CZESCI_CIALA[miejsce]) {
    const rzut = await new Roll("1d6").evaluate();
    rolls.push(rzut);
    miejsce = rzut.total;
  }
  const rana = { aktor: aktor.uuid, nazwa: aktor.name, miejsce, grupa: grupaCiala(miejsce), wiersz: wierszRany(najnizsze), najnizsze };
  const dane = {
    speaker: ChatMessage.implementation.getSpeaker({ actor: aktor }),
    content: await renderuj(rana),
    rolls,
    flags: { [SYSTEM_ID]: { rana } }
  };
  if (rolls.length) dane.sound = CONFIG.sounds.dice;
  const message = await ChatMessage.implementation.create(dane);
  await ustawSmierc(aktor, rana.wiersz >= SMIERC);
  return message;
}

/** Hook renderChatMessageHTML: przyciski MG do zmiany wiersza (inni ich nie widzą). */
export function podepnijRane(message, html) {
  const rana = message.getFlag(SYSTEM_ID, "rana");
  if (!rana) return;
  if (!game.user.isGM) {
    html.querySelectorAll("[data-tylko-mg]").forEach(el => el.remove());
    return;
  }
  html.querySelectorAll("[data-zmiana-wiersza]").forEach(el => el.addEventListener("click", async ev => {
    ev.preventDefault();
    const nowa = { ...rana, wiersz: Math.min(SMIERC, Math.max(1, rana.wiersz + Number(el.dataset.zmianaWiersza))) };
    if (nowa.wiersz === rana.wiersz) return;
    await message.update({ content: await renderuj(nowa), [`flags.${SYSTEM_ID}.rana`]: nowa });
    await ustawSmierc(await fromUuid(rana.aktor), nowa.wiersz >= SMIERC);
  }));
}
