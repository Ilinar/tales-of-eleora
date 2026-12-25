// Helpers for suite 131-cofanie (chat "Zadano…" labels and right-click undo). Does not change lib.mjs or pom.mjs.
// Everything works only on actors, tokens and the scene with the "T14 " prefix.
import { Raport, az, czekaj, li, T } from "./pom.mjs";

/** Report that prints "OK …" / "BŁĄD …" and keeps the ✔/✘ prefix that straznik.mjs looks for. */
export class Raport131 extends Raport {
  ok(nazwa, warunek, szczegoly = "") {
    this.wyniki.push({ nazwa, ok: !!warunek, szczegoly });
    const s = szczegoly ? " — " + (typeof szczegoly === "string" ? szczegoly : JSON.stringify(szczegoly)) : "";
    console.log(`${warunek ? "✔ OK" : "✘ BŁĄD"} ${nazwa}${s}`.slice(0, 1200));
  }
}

export const esc = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Own test scene (deleted and created again), shown only on the given page (view, not activate), with linked tokens.
 * @param {[string, number, number][]} lista  [actor name, column, row]
 */
export async function scenaTestu(p, nazwa, lista) {
  await p.evaluate(async ([nazwa, lista]) => {
    for (const s of game.scenes.filter(s => s.name === nazwa)) {
      for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete();
      await s.delete();
    }
    const s = await Scene.create({ name: nazwa, width: 1600, height: 1000, padding: 0, grid: { size: 100, type: 1 },
      tokenVision: false, fog: { exploration: false } });
    const dane = [];
    for (const [n, x, y] of lista) {
      dane.push({ ...(await game.actors.getName(n).getTokenDocument()).toObject(), name: n, x: x * 100, y: y * 100, width: 1, height: 1, hidden: false, actorLink: true });
    }
    await s.createEmbeddedDocuments("Token", dane);
    await s.view();
  }, [nazwa, lista]);
  await pokazScene(p, nazwa, lista.map(l => l[0]));
}

/** Show the test scene on this page and wait until its tokens are drawn. */
export async function pokazScene(p, nazwa, nazwy = []) {
  await p.evaluate(async n => { const s = game.scenes.getName(n); if (s && canvas.scene?.id !== s.id) await s.view(); }, nazwa);
  await p.waitForFunction(([nazwa, n]) => canvas.ready && canvas.scene?.name === nazwa && n.every(x => canvas.tokens.placeables.some(t => t.name === x && !t.destroyed)),
    [nazwa, nazwy], { timeout: 30000 });
}

/** Target exactly these tokens and wait until game.user.targets agrees (tokens may be redrawn after scene changes). */
export async function celuj(p, ...nazwy) {
  const ok = await az(async () => {
    await p.evaluate(n => { for (const t of canvas.tokens.placeables) t.setTarget(n.includes(t.name), { releaseOthers: false }); }, nazwy);
    return p.evaluate(n => [...game.user.targets].filter(t => t.scene && !t.destroyed).map(t => t.name).sort().join("|") === [...n].sort().join("|"), nazwy);
  }, 15000);
  if (!ok) throw new Error("cele nie zaznaczone: " + nazwy.join(", "));
}

/** Plain actor (postac or bn) with attributes 3; `gracze`: user names that get OWNER. Returns the uuid. */
export const nowyAktor = (p, nazwa, typ = "bn", gracze = [], system = {}) => p.evaluate(async ([nazwa, typ, gracze, system]) => {
  for (const a of game.actors.filter(a => a.name === nazwa)) await a.delete();
  const at = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { wartosc: v, mod: 0 }]));
  const own = Object.fromEntries(gracze.map(g => [game.users.getName(g).id, 3]));
  const a = await Actor.create({ name: nazwa, type: typ, ownership: { default: 0, ...own },
    system: foundry.utils.mergeObject({ atrybuty: at({ sila: 3, zrecznosc: 3, krzepa: 3, wola: 3, charyzma: 2, intuicja: 2, intelekt: 3 }) }, system),
    prototypeToken: { actorLink: true, name: nazwa, width: 1, height: 1 } });
  return a.uuid;
}, [nazwa, typ, gracze, system]);

/** Set maximum Zdrowie of an actor to exactly `max` with a bonus entry (no armour, so Pancerz and Odporność stay 0). */
export async function ustawMaxZdrowie(p, nazwa, max) {
  return p.evaluate(async ([n, max]) => {
    const a = game.actors.getName(n);
    await a.update({ "system.zdrowie.bonusy": [] });
    const bez = a.system.zdrowie.max;
    await a.update({ "system.zdrowie.bonusy": [{ nazwa: "T14", wartosc: max - bez }] });
    return a.system.zdrowie.max;
  }, [nazwa, max]);
}

/** Reset test actors: no effects, conditions, damage, dying, combat memory, undo records, Celowanie. */
export const reset = (p, nazwy) => p.evaluate(async ([nazwy, T]) => {
  for (const n of nazwy) {
    const a = game.actors.getName(n);
    if (!a) continue;
    // flags first: removing the Bleeding of a dying actor would roll the wound table (system hook)
    for (const f of ["umierajacy", "pamiec", "cofanie"]) if (a.getFlag(T, f) !== undefined) await a.unsetFlag(T, f);
    await a.deleteEmbeddedDocuments("Item", a.items.filter(i => i.type === "efekt").map(i => i.id));
    for (let i = 0; i < 40 && a.effects.some(e => e.getFlag(T, "efekt")); i++) await new Promise(r => setTimeout(r, 100));
    if (a.effects.size) await a.deleteEmbeddedDocuments("ActiveEffect", a.effects.map(e => e.id));
    await a.update({ "system.zdrowie.fizyczne": 0, "system.zdrowie.obuchowe": 0, "system.zdrowie.magia": 0, "system.zatrucie.wartosc": 0,
      "system.walka.cele": [], "system.akcje.wartosc": 2, "system.reakcje.wartosc": 1 });
  }
  for (const t of [...game.user.targets]) t.setTarget(false, { releaseOthers: false });
}, [nazwy, T]);

/** State of a world actor by name: damage, Zdrowie, conditions, Bleedings, dying, timed effects, Celowanie. */
export const stan = (p, n) => p.evaluate(([n, T]) => {
  const a = game.actors.getName(n); if (!a) return null;
  const s = a.system, z = s.zdrowie;
  return { fiz: z.fizyczne, obu: z.obuchowe, hp: z.value, max: z.max, stany: { ...a.stany }, krw: a.krwawienia.length,
    umiera: !!a.getFlag(T, "umierajacy"), nieprz: a.maStan("nieprzytomnosc"), oszol: a.maStan("oszolomienie"),
    zmecz: a.stany.zmeczenie ?? 0, efekty: a.items.filter(i => i.type === "efekt").map(i => i.name),
    cele: (s.walka?.cele ?? []).map(c => ({ nazwa: c.nazwa, poziom: c.poziom })) };
}, [n, T]);

/** Wrap ui.notifications so warnings can be read later (once per page load). */
export const lapPowiadomienia = p => p.evaluate(() => {
  if (window.__t14) return;
  window.__t14 = true; window.__pow = [];
  for (const k of ["warn", "info", "error"]) {
    const o = ui.notifications[k].bind(ui.notifications);
    ui.notifications[k] = (m, ...r) => { window.__pow.push(`${k}: ${m}`); return o(m, ...r); };
  }
});
/** Notifications since the last read. */
export const powiadomienia = p => p.evaluate(() => (window.__pow ?? []).splice(0));

export const ileWiadomosci = p => p.evaluate(() => game.messages.size);
/** Plain text of messages from index n on. */
export const wiadomosciOd = (p, n) => p.evaluate(n => game.messages.contents.slice(n).map(m => m.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()), n);
/** Wait for a message (from index n) whose text matches `re`. Returns its text or undefined. */
export const czekajNaWpis = (p, n, re, ms = 10000) => az(async () => (await wiadomosciOd(p, n)).find(t => re.test(t)), ms);

/** Label of a used chat-card button by its data-cofnij key (attack card, rest). */
export const napisKlucz = (p, id, klucz) => li(p, id).locator(`[data-cofnij="${klucz}"]`);
/** Visible label ("Nałożono: …", "Zadano 3: …") by exact text. */
export const napisTekst = (p, id, tekst) => li(p, id).locator("span.zastosowano:visible", { hasText: new RegExp(`^\\s*${esc(tekst)}\\s*$`) });
/** Visible button in an effect / bond / magic / explosion frame by exact text. */
export const przyciskRamki = (p, id, tekst) => li(p, id).locator(".eleora-nakladanie button:visible", { hasText: new RegExp(`^\\s*${esc(tekst)}( ✓)?\\s*$`) });

/** Click the first element of the locator with a DOM click (works also when it is scrolled out of view). */
export async function kliknij(loc) {
  const el = loc.first();
  await el.waitFor({ state: "attached", timeout: 10000 });
  await el.evaluate(e => e.click());
}

/** Tooltip state of a label: has the "cofalny" class and a data-tooltip. */
export const podpowiedz = loc => loc.first().evaluate(e => ({ cofalny: e.classList.contains("cofalny"), tip: e.dataset.tooltip ?? "" })).catch(() => null);

/**
 * Real right click on the label (falls back to a synthetic contextmenu event when the element is covered).
 * Returns whether the chat context menu became visible (it is closed again with Escape).
 */
export async function prawyKlik(p, loc) {
  const el = loc.first();
  await el.waitFor({ state: "visible", timeout: 10000 });
  await el.scrollIntoViewIfNeeded().catch(() => {});
  let prawdziwy = true;
  try { await el.click({ button: "right", timeout: 3000 }); }
  catch { prawdziwy = false; await el.evaluate(e => e.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, button: 2 }))); }
  await czekaj(600);
  const menu = await p.locator("#context-menu").isVisible().catch(() => false);
  if (menu) { await p.keyboard.press("Escape").catch(() => {}); await czekaj(200); }
  return { menu, prawdziwy };
}

/** Highest hit count recorded for attacker `od` (uuid) in the combat memory of actor `cel` (0 without memory). */
export const trafieniaWPamieci = (p, cel, od) => p.evaluate(([cel, od, T]) => {
  const f = game.actors.getName(cel)?.getFlag(T, "pamiec");
  if (!f) return 0;
  let o; try { o = typeof f === "string" ? JSON.parse(f) : f; } catch { return -1; }
  let max = 0;
  const idz = x => { if (!x || typeof x !== "object") return; for (const [k, v] of Object.entries(x)) { if (k === od && typeof v === "number") max = Math.max(max, v); else idz(v); } };
  idz(o);
  return max;
}, [cel, od, T]);

/** Close dialogs and test windows on the page (after a failed step). */
export const zamknijOkna = p => p.evaluate(async () => {
  for (const a of [...foundry.applications.instances.values()]) {
    if (a.rendered && /dialog|eleora-okno-testu/.test(a.element?.className ?? "")) await a.close().catch(() => {});
  }
}).catch(() => {});
