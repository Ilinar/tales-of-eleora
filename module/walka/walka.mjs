/**
 * Walka: początek tury resetuje Akcje/Reakcje, koniec tury zadaje obrażenia ze stanów (Krwawienie, Podpalenie).
 * Metody _onStartTurn/_onEndTurn wykonuje tylko aktywny MG (Foundry tak to wywołuje).
 * Tracker walki pokazuje liczniki Akcji i Reakcji; przekroczenie jest tylko podświetlone (śledzi, nie blokuje).
 */
import { SYSTEM_ID } from "../config.mjs";
import { policzObrazenia } from "../rules/obrazenia.mjs";

/** Na ile tur działa Krwawienie od ostatniego nałożenia (zasady: „każdej z 3 kolejnych tur”). */
export const TURY_KRWAWIENIA = 3;

export class EleoraCombat extends Combat {
  async _onStartTurn(combatant, context) {
    await super._onStartTurn(combatant, context);
    const aktor = combatant.actor;
    if (aktor?.system?.akcje) await aktor.nowaTura({ komunikat: false });
  }

  async _onEndTurn(combatant, context) {
    await super._onEndTurn(combatant, context);
    const aktor = combatant.actor;
    if (!aktor?.system?.akcje || !game.settings.get(SYSTEM_ID, "stanyNaKoniecTury")) return;
    await stanyNaKoniecTury(aktor);
  }
}

/**
 * Krwawienie: 1 nieuniknione obrażenie Fizyczne za poziom; po 3 turach od ostatniego nałożenia znika.
 * Podpalenie: nieuniknione Fizyczne równe poziomowi, potem poziom rośnie o 1.
 * (Krwawienie liczone za poziom to założenie do potwierdzenia z autorem.)
 */
export async function stanyNaKoniecTury(aktor) {
  const stany = aktor.stany;
  const obrazenia = [];
  const opisy = [];
  if (stany.krwawienie) {
    obrazenia.push(policzObrazenia({ typ: "fizyczne", bazowe: stany.krwawienie, nieuniknione: true }));
    opisy.push(game.i18n.localize("EL.Stan.krwawienie.nazwa"));
    const efekt = aktor.efektStanu("krwawienie");
    const tury = (Number(efekt.getFlag(SYSTEM_ID, "tury")) || TURY_KRWAWIENIA) - 1;
    if (tury <= 0) await aktor.ustawStan("krwawienie", 0);
    else await efekt.setFlag(SYSTEM_ID, "tury", tury);
  }
  if (stany.podpalenie) {
    obrazenia.push(policzObrazenia({ typ: "fizyczne", bazowe: stany.podpalenie, nieuniknione: true }));
    opisy.push(game.i18n.localize("EL.Stan.podpalenie.nazwa"));
    await aktor.zmienStan("podpalenie", 1);
  }
  if (obrazenia.length) await aktor.zadajObrazenia(obrazenia, { zrodlo: opisy.join(", ") });
}

/** Hook renderCombatTracker: liczniki Akcji/Reakcji przy uczestnikach. */
export function licznikiWTrackerze(app, html) {
  const root = html instanceof HTMLElement ? html : html[0];
  const walka = app.viewed;
  if (!root || !walka) return;
  for (const li of root.querySelectorAll("[data-combatant-id]")) {
    const c = walka.combatants.get(li.dataset.combatantId);
    const s = c?.actor?.system;
    if (!s?.akcje || !c.actor.testUserPermission(game.user, "OBSERVER")) continue;
    li.querySelector(".eleora-liczniki")?.remove();
    const el = document.createElement("div");
    el.className = "eleora-liczniki";
    const kl = v => (v < 0 ? "przekroczone" : v === 0 ? "zero" : "");
    el.innerHTML = `<span class="${kl(s.akcje.wartosc)}" data-tooltip="${game.i18n.localize("EL.Akcje.akcje")}">A ${s.akcje.wartosc}</span>`
      + `<span class="${kl(s.reakcje.wartosc)}" data-tooltip="${game.i18n.localize("EL.Akcje.reakcje")}">R ${s.reakcje.wartosc}</span>`;
    (li.querySelector(".token-name") ?? li).append(el);
  }
}
