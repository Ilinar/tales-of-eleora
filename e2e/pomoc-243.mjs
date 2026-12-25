// Helpers for suites 243+ (second e2e round of stages 2 and 4 of liczenie). Same as pomoc-240, but own actor prefix
// "T25 " and own scene "T25 Poprawki" (scene functions take the scene from here, not from pomoc-240).
import { czekaj, az, MOD, T } from "./pom.mjs";
import { ileW } from "./pomoc-240.mjs";
export * from "./pomoc-240.mjs";

export const P = "T25 ", S = "T25 Poprawki", INNA = "T25 Inna scena";

export async function scena(mg, gr, lista) {
  await mg.evaluate(async ([S, lista]) => {
    let s = game.scenes.getName(S);
    if (!s) s = await Scene.create({ name: S, width: 2000, height: 1400, padding: 0, grid: { size: 100, type: 1, distance: 1, units: "m" }, tokenVision: false, fog: { exploration: false } });
    for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete();
    await s.deleteEmbeddedDocuments("Region", s.regions.map(r => r.id));
    await s.deleteEmbeddedDocuments("Token", s.tokens.map(t => t.id));
    const dane = [];
    for (const [n, x, y] of lista) dane.push({ ...(await game.actors.getName(n).getTokenDocument()).toObject(), name: n, x: x * 100, y: y * 100, width: 1, height: 1, hidden: false, actorLink: true });
    await s.createEmbeddedDocuments("Token", dane);
    await s.activate();
  }, [S, lista]);
  for (const p of [mg, gr].filter(Boolean)) await p.waitForFunction(([S, n]) => canvas.ready && canvas.scene?.name === S && n.every(x => canvas.tokens.placeables.some(t => t.name === x && !t.destroyed)), [S, lista.map(l => l[0])], { timeout: 45000 });
}
export const postaw = (mg, n, x, y) => mg.evaluate(([S, n, x, y]) => game.scenes.getName(S).tokens.find(t => t.name === n).update({ x: x * 100, y: y * 100 }, { animate: false, teleport: true }), [S, n, x, y]);
export async function przesun(mg, n, ...punkty) {
  await mg.evaluate(async ([S, n, punkty]) => {
    const t = game.scenes.getName(S).tokens.find(t => t.name === n);
    await t.move(punkty.map(([x, y]) => ({ x: x * 100, y: y * 100, action: "walk" })), { animate: false });
  }, [S, n, punkty]);
  await czekaj(800);
}
/** Arrow-key style: one move per grid step. */
export async function krokami(mg, n, ...punkty) { for (const p of punkty) await przesun(mg, n, p); }
export const walka = (mg, lista) => mg.evaluate(async ([S, lista]) => {
  const s = game.scenes.getName(S);
  for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete();
  const c = await Combat.create({ scene: s.id, active: true });
  await c.createEmbeddedDocuments("Combatant", lista.map(([n, ini]) => { const t = s.tokens.find(t => t.name === n); return { tokenId: t.id, sceneId: s.id, actorId: t.actorId, initiative: ini }; }));
  for (let i = 0; i < 50 && c.combatants.size < lista.length; i++) await new Promise(r => setTimeout(r, 100));
  await c.startCombat();
  for (let i = 0; i < 30 && !c.started; i++) await new Promise(r => setTimeout(r, 100));
  return { id: c.id, runda: c.round, tura: c.combatant?.name };
}, [S, lista]);
export const bezWalki = mg => mg.evaluate(async S => { const s = game.scenes.getName(S); for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete(); }, S);
const walkaS = `game.combats.find(c => c.scene?.name === ${JSON.stringify(S)})`;
/** Next turn of the suite scene combat; returns [round, current name]. */
export const nastepna = async mg => { const r = await mg.evaluate(async S => { const c = game.combats.find(c => c.scene?.name === S); await c.nextTurn(); return [c.round, c.combatant?.name]; }, S); await czekaj(1400); return r; };
export async function doTury(mg, n) {
  for (let i = 0; i < 14; i++) {
    const kto = await mg.evaluate(S => game.combats.find(c => c.scene?.name === S)?.combatant?.name, S);
    if (kto === n) return true;
    await nastepna(mg);
  }
  return false;
}
/** MG views scene `n` (not activating it). */
export async function ogladaj(mg, n) {
  await mg.evaluate(async n => { let s = game.scenes.getName(n); if (!s) s = await Scene.create({ name: n, width: 1000, height: 800, grid: { size: 100, type: 1, distance: 1, units: "m" } }); await s.view(); }, n);
  await mg.waitForFunction(n => canvas.ready && canvas.scene?.name === n, n, { timeout: 30000 });
  await czekaj(500);
}
/** Post an "apply" card for item `przedmiot` of `kto` (no targets needed: buttons for current targets of MG). */
export async function postuj(mg, kto, przedmiot, dodatki = null) {
  const n = await ileW(mg);
  await mg.evaluate(async ([kto, przedmiot, dodatki, MOD]) => {
    const { naCzat } = await import(MOD + "czat/wiadomosci.mjs");
    const { daneNakladania } = await import(MOD + "walka/efekty-czasowe.mjs");
    const a = game.actors.getName(kto), item = a.items.getName(przedmiot);
    if (!item) throw new Error(`${kto} nie ma „${przedmiot}”`);
    const d = daneNakladania(a, item, dodatki?.razy !== undefined ? { razy: dodatki.razy } : undefined);
    await naCzat(`<h3>${item.name}</h3>`, { aktor: a, nakladanie: { ...d, ...(dodatki?.dane ?? {}) } });
  }, [kto, przedmiot, dodatki, MOD]);
  const id = await az(() => mg.evaluate(n => game.messages.contents[n]?.id, n), 5000);
  await czekaj(600);
  return id;
}
/** Effect items of actor n (world actor; linked tokens). */
export const efekty = (p, n) => p.evaluate(n => game.actors.getName(n).items.filter(i => i.type === "efekt").map(i => ({ n: i.name, id: i.id,
  e: (i.system.efekty ?? []).map(e => Object.entries(e).filter(([, v]) => v !== "" && v !== null && v !== false && v !== 0 && !(Array.isArray(v) && !v.length)).map(([k, v]) => `${k}=${v}`).join(",")),
  stany: (i.system.stany ?? []).map(x => `${x.stan}:${x.poziom}:${x.sila}${x.bezPoziomu ? ":bp" : ""}`), trwaDo: i.system.trwaDo, uzywajacy: i.system.uzywajacy })), n);
/** Right-click "undo" on a frame label in a message. */
export async function prawyKlikNapis(p, id, tekst) {
  const ok = await az(() => p.evaluate(([id, tekst]) => {
    const s = [...(document.querySelector(`.chat-log li[data-message-id="${id}"]`)?.querySelectorAll(".zastosowano, [data-cofnij]") ?? [])].find(x => x.textContent.includes(tekst) && x.offsetParent);
    if (!s) return false; s.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true })); return true;
  }, [id, tekst]), 6000);
  if (!ok) throw new Error(`brak napisu „${tekst}” do cofnięcia`);
  await czekaj(1500);
}
/** Visible button texts in a message. */
export const przyciskiLi = (p, id) => p.evaluate(id => [...(document.querySelector(`.chat-log li[data-message-id="${id}"]`)?.querySelectorAll("button") ?? [])].filter(b => b.offsetParent).map(b => b.textContent.replace(/\s+/g, " ").trim()), id);
/** Close every open dialog/test window on page p. */
export const zamknijDialogi = p => p.evaluate(async () => { for (const a of [...foundry.applications.instances.values()]) if (a.rendered && (a.element?.classList.contains("dialog") || a.element?.classList.contains("eleora-okno-testu") || a.element?.classList.contains("eleora-okno-wyboru"))) await a.close().catch(() => {}); });
export const ileDialogow = p => p.evaluate(() => [...foundry.applications.instances.values()].filter(a => a.rendered && (a.element?.classList.contains("dialog") || a.element?.classList.contains("eleora-okno-wyboru"))).map(a => a.title ?? a.element?.querySelector(".window-title")?.textContent));
export { walkaS };
