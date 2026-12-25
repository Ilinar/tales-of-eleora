import { rzucWOknie, czekaj } from "./lib.mjs";
export * from "./lib.mjs";
export const T = "tales-of-eleora";
export const MOD = "/systems/tales-of-eleora/module/";
/** Czekaj, aż f() da prawdę (zamiast stałych pauz). */
export async function az(f, ms = 7000) { const t = Date.now(); let w; do { w = await f(); if (w) return w; await czekaj(120); } while (Date.now() - t < ms); return w; }
export const eq = (a, v) => JSON.stringify(a) === JSON.stringify(v);
/** Ostatnia karta (rzut) danej postaci: odporna na wpisy z równoległego testu. */
export const karta = (p, nazwa) => p.evaluate(n => { const m = game.messages.contents.filter(m => m.flags["tales-of-eleora"]?.karta && (m.speaker.alias === n || fromUuidSync(m.flags["tales-of-eleora"].karta.aktor)?.name === n)).at(-1); return m && { id: m.id, k: m.flags["tales-of-eleora"].karta, t: m.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ") }; }, nazwa);
export const kartaId = (p, id) => p.evaluate(id => { const m = game.messages.get(id); return { id, k: m.flags["tales-of-eleora"].karta, html: document.querySelector(`.chat-log [data-message-id="${id}"]`)?.innerText.replace(/\s+/g, " ") ?? "" }; }, id);
/** Wykonaj f (otwiera okno testu), zatwierdź okno i zwróć nową kartę postaci. */
export async function rzut(p, nazwa, f, ustaw) {
  const przed = (await karta(p, nazwa))?.id; await f(); 
  const okno = p.locator(".eleora-okno-testu").last(); await okno.waitFor(); if (ustaw) await ustaw(okno);
  await okno.locator("button[data-action=ok]").click();
  return az(async () => { const k = await karta(p, nazwa); return k?.id !== przed && k; });
}
export const li = (p, id) => p.locator(`#chat .chat-log li[data-message-id="${id}"], .chat-log li[data-message-id="${id}"]`).first();
export const klik = (p, id, sel) => li(p, id).locator(sel).first().evaluate(e => e.click());
/** Menu prawego przycisku na wiadomości: lista pozycji, opcjonalnie klik. */
export async function menu(p, id, tekst) {
  const l = li(p, id); await l.scrollIntoViewIfNeeded(); await l.locator("h3, header").first().click({ button: "right" });
  const m = p.locator("#context-menu, .context-menu").last(); await m.waitFor(); await czekaj(250);
  const poz = (await m.locator("li.context-item").allInnerTexts()).map(x => x.trim());
  if (tekst) await m.locator("li.context-item", { hasText: tekst }).first().evaluate(e => e.click()); else await p.mouse.click(600, 600);
  await czekaj(350); return poz;
}
export const cel = (p, ...nazwy) => p.evaluate(n => { for (const t of canvas.tokens.placeables) t.setTarget(n.includes(t.name), { releaseOthers: false }); }, nazwy);
export const akt = (p, n) => p.evaluate(n => { const t = canvas.tokens?.placeables.find(t => t.name === n), a = t?.actor ?? game.actors.getName(n), s = a.system; return { A: s.akcje.wartosc, R: s.reakcje.wartosc, obrona: s.obrona.wartosc, hp: s.zdrowie.value, stany: { ...a.stany }, efekty: a.items.filter(i => i.type === "efekt").map(i => [i.name, i.system.tury]), ikony: a.effects.contents.flatMap(e => [...e.statuses]) }; }, n);
export const motyw = (p, m) => p.evaluate(async m => { const c = game.settings.get("core", "uiConfig"); await game.settings.set("core", "uiConfig", { ...c, colorScheme: { applications: m, interface: m } }); }, m);
export { rzucWOknie };
