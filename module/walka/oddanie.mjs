/**
 * Oddanie inicjatywy (reakcja z listy akcji, content/akcje/oddanie-inicjatywy.md): postać w swojej turze wybiera
 * uczestnika, który w tej rundzie działa jeszcze po niej, i resztę swojej Tury robi zaraz za nim. Kolejność i wybór
 * liczą rules/inicjatywa.mjs (kolejnoscZOddaniem, celeOddania); koniec i początek tury przy oddaniu i powrocie pomija
 * walka/walka.mjs. Zapis to flaga uczestnika `oddanie`; zapis idzie z numerem bieżącej tury (`combatTurn`), więc
 * bieżącą turę dostaje następny uczestnik (bez tego Foundry v14 zostawiłby turę przy oddającym na nowym miejscu).
 * Zmienia uczestnika jego właściciel albo MG. Bez aktywnego MG kolejka się przestawi, ale zdarzeń tur nie będzie.
 */
import { SYSTEM_ID } from "../config.mjs";
import { aktywneOddanie, celeOddania, mozeOddacZa, przedOddaniem, celOddania } from "../rules/inicjatywa.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const esc = t => foundry.utils.escapeHTML(String(t ?? ""));

/** Flaga oddania uczestnika, jeśli działa w bieżącej rundzie jego walki. */
export const oddanieUczestnika = c => aktywneOddanie(c.getFlag(SYSTEM_ID, "oddanie"), c.parent?.round);

/** Uczestnik, za którym naprawdę stoi oddający (wybrany albo, gdy go usunięto, ostatni przed nim); null bez oddania. */
export function zaKimStoi(c) {
  const walka = c.parent;
  const id = walka && celOddania(oddanieUczestnika(c), new Set(walka.combatants.map(x => x.id)), c.id);
  return id ? walka.combatants.get(id) ?? null : null;
}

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

/** Czy `uczestnik` nadal ma turę i może oddać inicjatywę za `cel` (po zamknięciu okna MG mógł przesunąć turę). */
const nadalMoze = (walka, uczestnik, cel) =>
  walka.started && walka.combatant?.id === uczestnik.id && mozeOddacZa(kolejkaWalki(walka), walka.turn, cel.id);

/**
 * Okno wyboru: za którego uczestnika oddać inicjatywę.
 * @returns {Promise<Combatant|null>}
 */
async function wybierzCel(walka, uczestnik) {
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

/** Otwarte okno oddania w tej przeglądarce: drugie kliknięcie nie otwiera drugiego okna. */
let oknoOtwarte = false;

/**
 * Oddanie inicjatywy bieżącego uczestnika: okno wyboru, po zatwierdzeniu ponowne sprawdzenie tury i celu, potem
 * `zaplac(cel)` (koszt i karta) i zapis w walce. Gdy tura w międzyczasie przeszła na kogoś innego, tylko ostrzeżenie,
 * bez kosztu.
 * @param {Combat} walka
 * @param {Combatant|null} uczestnik
 * @param {(cel: Combatant) => Promise<any>} zaplac
 * @returns {Promise<Combatant|null>}  wybrany uczestnik albo null (przerwane)
 */
export async function oddajInicjatywe(walka, uczestnik, zaplac) {
  if (!uczestnik) {
    ui.notifications.warn(L("EL.Oddanie.tylkoWTurze"));
    return null;
  }
  if (oknoOtwarte) return null;
  oknoOtwarte = true;
  let cel;
  try {
    cel = await wybierzCel(walka, uczestnik);
  } finally {
    oknoOtwarte = false;
  }
  if (!cel) return null;
  if (!nadalMoze(walka, uczestnik, cel)) {
    ui.notifications.warn(L("EL.Oddanie.tylkoWTurze"));
    return null;
  }
  await zaplac(cel);
  const kolejka = walka.turns.map(c => c.id);
  await uczestnik.update({ [`flags.${SYSTEM_ID}.oddanie`]: {
    za: cel.id, przed: przedOddaniem(kolejka, walka.turn, cel.id), runda: walka.round, etap: "oddane"
  } }, { combatTurn: walka.turn });
  return cel;
}

/**
 * Przycisk MG w trackerze przy bieżącym uczestniku: ta sama reakcja z listy akcji tej postaci (koszt, ulgi, karta,
 * pamięć działań), jakby kliknął ją gracz.
 */
export async function oddanieZTrackera(walka, uczestnik) {
  if (walka.combatant?.id !== uczestnik.id || !uczestnik.actor) return ui.notifications.warn(L("EL.Oddanie.tylkoBiezacy"));
  const aktor = uczestnik.actor;
  const { zdolnosciPostaci } = await import("../rules/zdolnosci.mjs");
  const { uzyjZdolnosci, podstawoweAkcje } = await import("./zdolnosci.mjs");
  const { archetypyPostaci } = await import("../postac/rozwoj.mjs");
  const z = zdolnosciPostaci({ archetypy: archetypyPostaci(aktor), items: aktor.items.contents, podstawowe: podstawoweAkcje() })
    .find(x => x.wywolanie === "oddanieInicjatywy");
  if (!z) return ui.notifications.warn(L("EL.Oddanie.brakAkcji"));
  return uzyjZdolnosci(aktor, z);
}

/**
 * MG cofa oddanie (prawy klik na ikonie w trackerze): flaga znika, a oddający wraca na swoje miejsce. Gdy jego tura
 * czeka albo właśnie trwa, turę dostaje z powrotem on; inaczej tura zostaje przy tym, kto ją ma. Zapis idzie bez
 * zdarzeń tur: nikt nie dostaje końca ani początku tury (początek tury, który przy oddaniu dostał następny uczestnik,
 * zostaje, więc cofaj zaraz po pomyłce).
 */
export async function cofnijOddanie(walka, uczestnik) {
  const flaga = oddanieUczestnika(uczestnik);
  if (!game.user.isGM || !flaga) return;
  const naTurze = flaga.etap === "oddane" || walka.combatant?.id === uczestnik.id ? uczestnik.id : walka.combatant?.id;
  const kopia = walka.clone();
  kopia.combatants.get(uczestnik.id)?.updateSource({ [`flags.${SYSTEM_ID}.oddanie`]: null });
  const tury = kopia.combatants.contents.sort(kopia._sortCombatants).map(c => c.id);
  await uczestnik.update({ [`flags.${SYSTEM_ID}.oddanie`]: null }, { combatTurn: Math.max(0, tury.indexOf(naTurze ?? "")), turnEvents: false });
}
