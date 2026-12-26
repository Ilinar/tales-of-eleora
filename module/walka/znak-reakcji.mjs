/**
 * Znak reakcji: tarcza w prawym górnym rogu żetonu uczestnika trwającej walki. Kolorowa, gdy postać ma Reakcję, szara
 * i przekreślona, gdy ją zużyła; przy kilku Reakcjach obok jest liczba. MG widzi go zawsze, gracze według ustawienia
 * świata `reakcjeDlaGraczy`. To samo ustawienie pokazuje Reakcje na liście walki (walka/walka.mjs → licznikiWTrackerze).
 */
import { SYSTEM_ID } from "../config.mjs";

const USTAWIENIE = "reakcjeDlaGraczy";
/** Kolory znaku na mapie (na żetonie nie działają zmienne CSS); te same co `--el-reakcja` i szary z karty. */
const KOLOR = { ma: 0xa5523a, brak: 0x6b6b6b, ramka: 0xf2e6c8, cien: 0x000000 };

/** Czy ten użytkownik widzi reakcje wszystkich uczestników walki. */
export const widziReakcje = () => game.user.isGM || game.settings.get(SYSTEM_ID, USTAWIENIE);

export function zarejestrujZnakReakcji() {
  game.settings.register(SYSTEM_ID, USTAWIENIE, {
    name: "EL.Ustawienia.reakcjeDlaGraczy", hint: "EL.Ustawienia.reakcjeDlaGraczyOpis",
    scope: "world", config: true, type: Boolean, default: true,
    onChange: () => { odswiezWszystkie(); ui.combat?.render(); }
  });

  Hooks.on("drawToken", odswiezZnak);
  Hooks.on("refreshToken", (zeton, flagi) => { if (flagi.refreshSize || flagi.refreshState) odswiezZnak(zeton); });
  Hooks.on("updateActor", (aktor, zmiany) => {
    if (foundry.utils.hasProperty(zmiany, "system.reakcje")) for (const z of aktor.getActiveTokens()) odswiezZnak(z);
  });
  for (const hook of ["createCombatant", "updateCombatant", "deleteCombatant", "updateCombat", "deleteCombat", "canvasReady"]) {
    Hooks.on(hook, odswiezWszystkie);
  }
}

const odswiezWszystkie = () => { for (const z of canvas?.tokens?.placeables ?? []) odswiezZnak(z); };

/** Czy żeton bierze udział w trwającej walce (pokonani już nie reagują). */
const walczy = dokument => game.combats.some(w => w.started && w.combatants.some(c => c.tokenId === dokument.id && c.sceneId === dokument.parent?.id && !c.isDefeated));

function odswiezZnak(zeton) {
  if (!zeton || zeton.destroyed || zeton.isPreview) return;
  const ile = zeton.actor?.system?.reakcje?.wartosc;
  const widoczny = ile !== undefined && !zeton.document.isSecret && widziReakcje() && walczy(zeton.document);
  if (!widoczny) {
    zeton.eleoraReakcja?.destroy({ children: true });
    zeton.eleoraReakcja = null;
    return;
  }
  let znak = zeton.eleoraReakcja;
  if (!znak || znak.destroyed) {
    znak = zeton.eleoraReakcja = zeton.addChild(new PIXI.Container());
    znak.tarcza = znak.addChild(new PIXI.Graphics());
    znak.eventMode = "none";
    znak.zIndex = 10;
  }
  const s = canvas.dimensions.uiScale;
  narysuj(znak, ile);
  znak.scale.set(s);
  znak.position.set(zeton.document.getSize().width - 23 * s, 1 * s);
}

/** Tarcza 22 × 24 z ramką; bez Reakcji szara z ukośną kreską. */
function narysuj(znak, ile) {
  if (znak.ile === ile) return;
  znak.ile = ile;
  const ma = ile > 0;
  const g = znak.tarcza.clear();
  g.lineStyle(2, KOLOR.ramka, 1).beginFill(ma ? KOLOR.ma : KOLOR.brak, ma ? 1 : 0.85)
    .moveTo(11, 1).lineTo(20, 4).lineTo(20, 12).quadraticCurveTo(19, 19, 11, 23).quadraticCurveTo(3, 19, 2, 12).lineTo(2, 4).closePath().endFill();
  if (!ma) g.lineStyle(5, KOLOR.cien, 0.8).moveTo(3, 21).lineTo(19, 3).lineStyle(2.5, KOLOR.ramka, 1).moveTo(3, 21).lineTo(19, 3);
  znak.liczba?.destroy();
  znak.liczba = null;
  if (ile <= 1) return;
  const styl = CONFIG.canvasTextStyle.clone();
  Object.assign(styl, { fontSize: 14, fill: "#ffffff", strokeThickness: 3 });
  znak.liczba = znak.addChild(new foundry.canvas.containers.PreciseText(String(ile), styl));
  znak.liczba.anchor.set(0.5, 0.5);
  znak.liczba.position.set(11, 11.5);
}
