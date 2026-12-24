/**
 * Oddanie inicjatywy (reakcja z listy akcji, content/akcje/oddanie-inicjatywy.md): postać w swojej turze wybiera
 * uczestnika, który w tej rundzie działa jeszcze po niej, i resztę swojej Tury robi zaraz za nim. Kolejność i wybór
 * liczą rules/inicjatywa.mjs (kolejnoscZOddaniem, celeOddania); koniec i początek tury przy oddaniu i powrocie pomija
 * walka/walka.mjs. Zapis to flaga uczestnika `oddanie`; zapis idzie z numerem bieżącej tury (`combatTurn`), więc
 * bieżącą turę dostaje następny uczestnik (bez tego Foundry v14 zostawiłby turę przy oddającym na nowym miejscu).
 * Zmienia uczestnika jego właściciel albo MG. Bez aktywnego MG kolejka się przestawi, ale zdarzeń tur nie będzie.
 */
import { SYSTEM_ID } from "../config.mjs";
import { aktywneOddanie, celeOddania } from "../rules/inicjatywa.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const esc = t => foundry.utils.escapeHTML(String(t ?? ""));

/** Flaga oddania uczestnika, jeśli działa w bieżącej rundzie jego walki. */
export const oddanieUczestnika = c => aktywneOddanie(c.getFlag(SYSTEM_ID, "oddanie"), c.parent?.round);

/** Kolejka walki jako dane dla rules/inicjatywa.celeOddania (aktor: żeton, więc druga tura bestii to ten sam aktor). */
const kolejkaWalki = walka => walka.turns.map(c => ({
  id: c.id, aktor: c.tokenId || c.actorId || c.id, pokonany: !!c.isDefeated, oddanie: oddanieUczestnika(c)
}));

/** Bieżący uczestnik walki, jeśli to tura tej postaci; inaczej null. */
export function biezacyUczestnik(aktor, walka = game.combat) {
  const c = walka?.started ? walka.combatant : null;
  return c?.actor && (c.actor === aktor || c.actor.uuid === aktor?.uuid) ? c : null;
}

/** Uczestnicy, za których bieżący może oddać inicjatywę (gracz nie widzi ukrytych). */
export function celeWalki(walka) {
  return celeOddania(kolejkaWalki(walka), walka.turn).map(id => walka.combatants.get(id))
    .filter(c => c && (game.user.isGM || !c.hidden));
}

/**
 * Okno wyboru: za którego uczestnika oddać inicjatywę.
 * @returns {Promise<Combatant|null>}
 */
export async function wybierzCel(walka, uczestnik) {
  const cele = celeWalki(walka);
  if (!cele.length) {
    ui.notifications.warn(L("EL.Oddanie.brakCelow"));
    return null;
  }
  const opcje = cele.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join("");
  const id = await foundry.applications.api.DialogV2.prompt({
    window: { title: L("EL.Oddanie.tytul") },
    classes: ["eleora", "eleora-okno-testu"],
    position: { width: 380 },
    content: `<div class="eleora-test"><p class="uwaga">${esc(F("EL.Oddanie.opis", { nazwa: uczestnik.name }))}</p>
      <div class="pola"><label>${esc(L("EL.Oddanie.po"))} <select name="cel">${opcje}</select></label></div></div>`,
    rejectClose: false,
    ok: { label: L("EL.Oddanie.ok"), icon: "fa-solid fa-forward", callback: (ev, przycisk) => przycisk.form.elements.cel.value }
  });
  return id ? walka.combatants.get(id) ?? null : null;
}

/**
 * Zapis oddania: flaga uczestnika z numerem bieżącej tury w zapisie. Foundry przestawi kolejkę, bieżącą turę dostanie
 * następny uczestnik, a walka/walka.mjs pominie koniec tury oddającego.
 */
export async function oddaj(walka, uczestnik, cel) {
  await uczestnik.update({ [`flags.${SYSTEM_ID}.oddanie`]: { za: cel.id, runda: walka.round, etap: "oddane" } }, { combatTurn: walka.turn });
}

/**
 * Przycisk MG w trackerze przy bieżącym uczestniku: to samo co reakcja z listy akcji (Reakcja, wpis w czacie, oddanie).
 */
export async function oddanieZTrackera(walka, uczestnik) {
  if (walka.combatant?.id !== uczestnik.id) return ui.notifications.warn(L("EL.Oddanie.tylkoBiezacy"));
  const cel = await wybierzCel(walka, uczestnik);
  if (!cel) return null;
  const aktor = uczestnik.actor;
  if (aktor?.system?.reakcje) await aktor.uzyjReakcji();
  await naCzat(`<p>${esc(F("EL.Oddanie.czat", { nazwa: uczestnik.name, cel: cel.name }))}</p>`, { aktor });
  return oddaj(walka, uczestnik, cel);
}
