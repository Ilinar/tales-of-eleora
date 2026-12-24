/**
 * Druga tura bestii w rundzie (Księga Bestii, „Statystyki Bestii”, tabela Intuicji: Intuicja 6 → „2 tury i 2 reakcje”,
 * „Druga tura zaczyna się z o 10 mniejszą inicjatywą niż 1.”).
 * W walce Foundry to drugi uczestnik tego samego żetonu z flagą `drugaTura` (id pierwszego uczestnika). Na początku
 * każdej z dwóch tur bestia odzyskuje Akcje i Reakcje jak w zwykłej turze (EleoraCombat._onStartTurn).
 * Hooki działają tylko u aktywnego MG:
 * - dodanie do walki bestii z dwiema turami dodaje uczestnika drugiej tury;
 * - wynik inicjatywy pierwszej tury ustawia drugiej wynik o 10 mniejszy (także wyczyszczenie wyniku), a ukrycie
 *   w kolejce i pokonanie przechodzą z pierwszej tury na drugą;
 * - znacznik „nieprzygotowany” na Turę Zaskoczenia ma tylko pierwsza tura (walka.mjs czyta go przez uczestnikZeZnacznikami);
 * - usunięcie pierwszej tury usuwa drugą.
 * Druga tura nie rzuca własnej inicjatywy (EleoraCombat.rollInitiative → rules/inicjatywa.idsDoRzutuInicjatywy).
 */
import { SYSTEM_ID } from "../config.mjs";
import { inicjatywaDrugiejTury, pierwszaRundaPostaci } from "../rules/inicjatywa.mjs";

/** Id pierwszej tury, jeśli uczestnik to druga tura; inaczej null. */
export const pierwszaTuraId = c => c.getFlag(SYSTEM_ID, "drugaTura") ?? null;

/**
 * Uczestnik, który niesie znaczniki MG tego aktora (np. „nieprzygotowany” na Turę Zaskoczenia): dla drugiej tury jej
 * pierwsza tura, a gdy pierwszej już nie ma, sama druga tura; dla każdego innego uczestnika on sam.
 */
export const uczestnikZeZnacznikami = c => (pierwszaTuraId(c) && c.parent?.combatants.get(pierwszaTuraId(c))) || c;

/**
 * Pierwsza runda walki dla postaci (rules/inicjatywa.mjs → pierwszaRundaPostaci): przy Turze Zaskoczenia nieprzygotowana
 * postać (znacznik MG w trackerze) ma ją w rundzie 2.
 */
export function pierwszaRundaWalki(walka, aktor) {
  if (!walka?.started) return false;
  const c = walka.combatants.find(k => aktor?.jestWalczacym?.(k));
  return pierwszaRundaPostaci({ runda: walka.round, turaZaskoczenia: !!walka.getFlag(SYSTEM_ID, "turaZaskoczenia"),
    nieprzygotowany: !!c && !!uczestnikZeZnacznikami(c).getFlag(SYSTEM_ID, "nieprzygotowany") });
}

/** Pola pierwszej tury, które druga tura przejmuje (ukrycie w kolejce, pokonanie). */
export const POLA_Z_PIERWSZEJ_TURY = ["hidden", "defeated"];

/**
 * Zmiany dla drugiej tury po zmianie pierwszej: inicjatywa o 10 mniejsza, ukrycie i pokonanie jak w pierwszej.
 * Tylko pola, które się różnią; pusty obiekt: nic do zmiany.
 * @param {{initiative?: number|null, hidden?: boolean, defeated?: boolean}} pierwsza  stan pierwszej tury
 * @param {object} zmiany  zmienione pola pierwszej tury (z hooka updateCombatant)
 * @param {{initiative?: number|null, hidden?: boolean, defeated?: boolean}} druga  stan drugiej tury
 */
export function zmianyDrugiejTury(pierwsza, zmiany, druga) {
  const wynik = {};
  if ("initiative" in zmiany) {
    const ini = inicjatywaDrugiejTury(pierwsza.initiative);
    if (druga.initiative !== ini) wynik.initiative = ini;
  }
  for (const k of POLA_Z_PIERWSZEJ_TURY) if (k in zmiany && !!druga[k] !== !!pierwsza[k]) wynik[k] = !!pierwsza[k];
  return wynik;
}

/** Uczestnik drugiej tury dla pierwszej tury `c` (albo undefined). */
const drugaTura = c => c.parent?.combatants.find(x => pierwszaTuraId(x) === c.id);

/** Uczestnicy walki jako dane dla rules/inicjatywa.idsDoRzutuInicjatywy. */
export const uczestnicyInicjatywy = walka =>
  walka.combatants.map(c => ({ id: c.id, drugaTura: pierwszaTuraId(c), inicjatywa: c.initiative }));

async function dodajDrugaTure(c) {
  if (pierwszaTuraId(c) || (c.actor?.system?.bestia?.tury ?? 1) < 2 || drugaTura(c)) return;
  await c.parent.createEmbeddedDocuments("Combatant", [{
    tokenId: c.tokenId, sceneId: c.sceneId, actorId: c.actorId, hidden: c.hidden, defeated: c.defeated,
    name: game.i18n.format("EL.Walka.drugaTura", { nazwa: c.name }),
    initiative: inicjatywaDrugiejTury(c.initiative),
    flags: { [SYSTEM_ID]: { drugaTura: c.id } }
  }]);
}

export function zarejestrujDrugaTure() {
  Hooks.on("createCombatant", c => {
    if (game.user.isActiveGM) dodajDrugaTure(c);
  });
  Hooks.on("updateCombatant", (c, zmiany) => {
    if (!game.user.isActiveGM || pierwszaTuraId(c)) return;
    const druga = drugaTura(c);
    if (!druga) return;
    const z = zmianyDrugiejTury(c, zmiany, druga);
    if (Object.keys(z).length) druga.update(z);
  });
  Hooks.on("deleteCombatant", c => {
    if (!game.user.isActiveGM || pierwszaTuraId(c)) return;
    // Rdzeń mógł już usunąć oba (zdjęcie żetonu z walki), więc szukamy na świeżo i ignorujemy błąd.
    const druga = drugaTura(c);
    if (druga) druga.delete().catch(() => {});
  });
}
