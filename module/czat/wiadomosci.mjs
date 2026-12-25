/** Proste komunikaty w czacie (nowa tura, przygotowanie, obrażenia…). */
import { SYSTEM_ID } from "../config.mjs";

/** Treść komunikatu w opakowaniu, które nadaje mu wygląd (także przy zmianie treści istniejącej wiadomości). */
export const trescInfo = tekst => `<div class="eleora-info">${tekst}</div>`;

/**
 * `nakladanie`: dane przycisków „Nałóż” (walka/efekty-czasowe.mjs → daneNakladania);
 * `flagi`: dodatkowe flagi systemu (np. `wiez`: przyciski Więzi Empatycznej, walka/towarzysze.mjs).
 */
export async function naCzat(tekst, { aktor = null, whisper = null, nakladanie = null, flagi = {} } = {}) {
  return ChatMessage.implementation.create({
    content: trescInfo(tekst),
    speaker: aktor ? ChatMessage.implementation.getSpeaker({ actor: aktor }) : undefined,
    whisper: whisper ?? undefined,
    flags: { [SYSTEM_ID]: { info: true, ...(nakladanie ? { nakladanie } : {}), ...flagi } }
  });
}
