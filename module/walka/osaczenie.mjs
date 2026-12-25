/**
 * Stan Osaczenie z ustawienia żetonów: w trwającej walce sam pojawia się na postaci (ikona na żetonie, stan na karcie)
 * i sam znika. Kto jest Osaczony, liczy walka/polozenie.mjs → osaczenieZetonu; okno obrony bierze wtedy karę ze stanu,
 * a poza walką nadal prosto z mapy. Stany zmienia tylko aktywny MG. Zmiana tury też przelicza, więc stan wyrównuje się
 * po tym, czego haki nie widzą (np. tarcza wzięta do ręki).
 */
import { SYSTEM_ID } from "../config.mjs";
import { osaczenieZetonu } from "./polozenie.mjs";
import { zmianyOsaczenia } from "../rules/polozenie.mjs";

const STAN = "osaczenie";
const ZWLOKA = 100;

const autoOsaczenia = aktor => aktor.effects.filter(e => e.statuses.has(STAN) && e.getFlag(SYSTEM_ID, "auto")).map(e => e.id);

/** Błąd jednej postaci (np. żeton usunięty w tej samej chwili) nie zatrzymuje pozostałych. */
const bezpiecznie = async fn => { try { await fn(); } catch (err) { console.error(`${SYSTEM_ID} | osaczenie`, err); } };

const zdejmijAuto = aktor => bezpiecznie(async () => {
  const ids = aktor ? autoOsaczenia(aktor) : [];
  if (ids.length) await aktor.deleteEmbeddedDocuments("ActiveEffect", ids);
});

/** Przelicz wszystkich walczących w trwających walkach. Postać z kilkoma żetonami jest Osaczona, gdy jest nim któryś z nich. */
async function przelicz() {
  const postacie = new Map();
  for (const walka of game.combats) {
    if (!walka.started) continue;
    for (const { token, actor } of walka.combatants) {
      if (!token || !actor) continue;
      const p = postacie.get(actor.uuid) ?? { kto: actor, osaczony: false, maStan: actor.maStan(STAN), auto: autoOsaczenia(actor).length > 0 };
      p.osaczony ||= !!osaczenieZetonu(token)?.osaczony;
      postacie.set(actor.uuid, p);
    }
  }
  const { naloz, zdejmij } = zmianyOsaczenia([...postacie.values()]);
  for (const a of naloz) await bezpiecznie(() => a.ustawStan(STAN, 1, { auto: true }));
  for (const a of zdejmij) await zdejmijAuto(a);
}

/**
 * Zdejmij stan nałożony przez system wszystkim spoza trwających walk: walkę mógł zakończyć ktoś, gdy nie było MG, albo
 * MG wkleił kopię Osaczonego żetonu.
 */
async function posprzataj() {
  const walczacy = new Set(game.combats.filter(w => w.started).flatMap(w => w.combatants.map(c => c.actor?.uuid)));
  // Aktora niepowiązanego żetonu Foundry składa dopiero na żądanie, więc najpierw same dane żetonu.
  const zetony = game.scenes.contents.flatMap(s => s.tokens.filter(t => !t.actorLink && t.delta?._source.effects?.some(e => e.statuses?.includes(STAN))));
  for (const a of [...game.actors, ...zetony.map(t => t.actor)]) if (a && !walczacy.has(a.uuid)) await zdejmijAuto(a);
}

let kolejka = Promise.resolve();
const poKolei = fn => { kolejka = kolejka.then(fn).catch(err => console.error(`${SYSTEM_ID} | osaczenie`, err)); };

let zegar = null;
/** Kilka zmian naraz (ruch grupy żetonów) przelicza się raz. */
function zaplanuj() {
  if (!game.user?.isActiveGM || !game.combats?.some(w => w.started)) return;
  clearTimeout(zegar);
  zegar = setTimeout(() => poKolei(przelicz), ZWLOKA);
}

/** Nowy aktywny MG nie wie, co się zmieniło bez niego. */
function wyrownaj() {
  if (!game.user?.isActiveGM) return;
  poKolei(posprzataj);
  zaplanuj();
}

const POLA_ZETONU = ["x", "y", "width", "height", "level", "disposition", "hidden"];

export function zarejestrujOsaczenie() {
  Hooks.on("updateToken", (zeton, zmiany) => { if (POLA_ZETONU.some(k => k in zmiany)) zaplanuj(); });
  for (const hak of ["createToken", "deleteToken", "createCombatant", "createRegion", "updateRegion", "deleteRegion"]) Hooks.on(hak, zaplanuj);
  Hooks.once("ready", wyrownaj);
  Hooks.on("userConnected", wyrownaj);
  Hooks.on("updateCombat", walka => {
    // Walka cofnięta przed pierwszą rundę już nie trwa.
    if (game.user.isActiveGM && !walka.started) poKolei(async () => { for (const c of walka.combatants) await zdejmijAuto(c.actor); });
    zaplanuj();
  });
  // Nieprzytomny przeciwnik nie osacza.
  for (const hak of ["createActiveEffect", "updateActiveEffect", "deleteActiveEffect"]) {
    Hooks.on(hak, efekt => { if (efekt.statuses?.has("nieprzytomnosc")) zaplanuj(); });
  }
  Hooks.on("deleteCombatant", c => {
    if (!game.user.isActiveGM) return;
    poKolei(() => zdejmijAuto(c.actor));
    zaplanuj();
  });
  Hooks.on("deleteCombat", walka => {
    if (!game.user.isActiveGM) return;
    const aktorzy = walka.combatants.map(c => c.actor);
    poKolei(async () => { for (const a of aktorzy) await zdejmijAuto(a); });
    zaplanuj();
  });
}
