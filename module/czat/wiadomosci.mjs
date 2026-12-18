/** Proste komunikaty w czacie (nowa tura, przygotowanie, obrażenia…). */
import { SYSTEM_ID } from "../config.mjs";

/** `nakladanie`: dane przycisków „Nałóż” (walka/efekty-czasowe.mjs → daneNakladania). */
export async function naCzat(tekst, { aktor = null, whisper = null, nakladanie = null } = {}) {
  return ChatMessage.implementation.create({
    content: `<div class="eleora-info">${tekst}</div>`,
    speaker: aktor ? ChatMessage.implementation.getSpeaker({ actor: aktor }) : undefined,
    whisper: whisper ?? undefined,
    flags: { [SYSTEM_ID]: { info: true, ...(nakladanie ? { nakladanie } : {}) } }
  });
}
