// Helpers for suite 130-poprawki (prefix "T13 "). Does not change lib.mjs, pom.mjs or pomoc-105-106.mjs.
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import { az, czekaj, li, MOD } from "./pom.mjs";

/** Screenshots of this suite. */
export const OUT130 = fileURLToPath(new URL("./out/", import.meta.url));
fs.mkdirSync(OUT130, { recursive: true });

/**
 * Own scene of the suite: removes an old one with this name, creates a new one (field 100 px, no padding) and shows it
 * only on this page (view, not activate). `grid`: e.g. { distance: 5, units: "ft" }.
 */
export async function scena(p, nazwa, grid = {}, { width = 2600, height = 1200 } = {}) {
  const id = await p.evaluate(async ([nazwa, grid, width, height]) => {
    for (const s of game.scenes.filter(s => s.name === nazwa)) await s.delete();
    const s = await Scene.create({ name: nazwa, width, height, padding: 0, backgroundColor: "#777777", tokenVision: false,
      fog: { exploration: false }, grid: { type: CONST.GRID_TYPES.SQUARE, size: 100, distance: 1, units: "m", ...grid } });
    await s.view();
    return s.id;
  }, [nazwa, grid, width, height]);
  await p.waitForFunction(id => canvas.ready && canvas.scene?.id === id, id, { timeout: 30000 });
  await czekaj(400);
  return id;
}

/** Show an existing scene (by name) on this page. */
export async function pokaz(p, nazwa) {
  const id = await p.evaluate(async n => { const s = game.scenes.getName(n); if (canvas.scene?.id !== s.id) await s.view(); return s.id; }, nazwa);
  await p.waitForFunction(id => canvas.ready && canvas.scene?.id === id, id, { timeout: 30000 });
  await czekaj(300);
}

/**
 * Select targets in the given order and wait until game.user.targets holds exactly these (live) tokens. After tokens
 * are recreated the old canvas objects linger for a moment, so selection is repeated.
 */
export async function celuj(p, ...nazwy) {
  const ok = await az(async () => {
    const w = await p.evaluate(n => {
      for (const t of [...game.user.targets]) t.setTarget(false, { releaseOthers: false });
      for (const x of n) canvas.tokens.placeables.find(t => t.name === x && !t.destroyed)?.setTarget(true, { releaseOthers: false });
      return [...game.user.targets].filter(t => t.scene && !t.destroyed).map(t => t.name);
    }, nazwy);
    return w.join("|") === nazwy.join("|");
  }, 15000);
  if (!ok) throw new Error("cele nie zaznaczone: " + nazwy.join(", "));
}

/** Actor state (world actor; all suite tokens are linked). */
export const stan = (p, n) => p.evaluate(n => {
  const a = game.actors.getName(n), s = a.system;
  return { A: s.akcje?.wartosc, R: s.reakcje?.wartosc, fiz: s.zdrowie?.fizyczne ?? 0, obu: s.zdrowie?.obuchowe ?? 0, pancerz: s.pancerz?.wartosc ?? 0,
    stany: Object.fromEntries(Object.entries(a.stany ?? {}).filter(([, v]) => v)),
    efekty: a.items.filter(i => i.type === "efekt").map(i => ({ n: i.name, e: (i.system.efekty ?? []).map(e => [e.cel, Number(e.wartosc) || 0]) })) };
}, n);

/** Sum of effect values for one pool/target (e.g. "bieganie") in effects named `nazwa`. */
export const sumaEfektu = (s, nazwa, cel) => s.efekty.filter(e => e.n === nazwa).flatMap(e => e.e).filter(([c]) => c === cel).reduce((a, [, v]) => a + v, 0);

/** Id of the last chat message (marker for "messages after"). */
export const znacznik = p => p.evaluate(() => game.messages.contents.at(-1)?.id ?? null);

/** Messages after the marker: id, plain text, html, karta flag present, nakladanie flag (or from karta). */
export const nowe = (p, od) => p.evaluate(od => {
  const l = game.messages.contents, i = od ? l.findIndex(m => m.id === od) : -1;
  return l.slice(i + 1).map(m => {
    const f = m.flags["tales-of-eleora"] ?? {};
    const t = m.content.replace(/<\/?(strong|em|b|i|span|a)\b[^>]*>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const nak = f.karta?.nakladanie ?? f.nakladanie ?? null;
    return { id: m.id, t, html: m.content, karta: !!f.karta, nak: nak ? (Array.isArray(nak) ? nak : [nak]).map(d => ({ nazwa: d.nazwa, razy: d.razy ?? null, uzycie: !!d.uzycie, cele: (d.cele ?? []).map(c => c.nazwa) })) : [] };
  });
}, od);

/** Wait for a message after the marker whose text matches. */
export const czekajNa = (p, od, re, ms = 8000) => az(async () => (await nowe(p, od)).find(m => re.test(m.t)) ?? null, ms);

/** Texts of "Nałóż" buttons in a rendered message. */
export const przyciskiNakladania = (p, id) => p.evaluate(id => [...document.querySelectorAll(`.chat-log li[data-message-id="${id}"] .eleora-nakladanie button`)]
  .map(b => ({ t: b.textContent.trim(), off: b.disabled })), id);

/**
 * Reset caster/target: nothing lasts, Concentration back, Actions, Reactions, health, no effects or conditions.
 * Waits until the system itself removes condition icons before deleting ActiveEffects.
 */
export const zeruj = (p, ...nazwy) => p.evaluate(async ([nazwy, M]) => {
  const { pustaInkantacja } = await import(M + "rules/magia.mjs");
  for (const n of nazwy) {
    const a = game.actors.getName(n);
    if (!a) continue;
    await a.deleteEmbeddedDocuments("Item", a.items.filter(i => i.type === "efekt").map(i => i.id));
    for (let i = 0; i < 30 && a.effects.some(e => e.getFlag("tales-of-eleora", "efekt")); i++) await new Promise(r => setTimeout(r, 100));
    await a.deleteEmbeddedDocuments("ActiveEffect", a.effects.map(e => e.id));
    const zm = { "system.akcje.wartosc": 2, "system.reakcje.wartosc": 1, "system.zdrowie.fizyczne": 0, "system.zdrowie.obuchowe": 0 };
    if (a.system.magia) Object.assign(zm, { "system.magia.inkantacja": pustaInkantacja(), "system.magia.koncentracjaMod": 0, "system.magia.gestyGotowe": false, "system.zdrowie.magia": 0 });
    await a.update(zm);
    await a.unsetFlag("tales-of-eleora", "formulaArkanow").catch(() => {});
  }
}, [nazwy, MOD]);

/** Prayer (Inwokacja/Wezwanie) by API without the test window (Shift). Resolves after the whole Incantation. */
export const modlitwa = (p, aktor, nazwa) => p.evaluate(async ([n, nazwa, M]) => {
  const { inkantujModlitwe } = await import(M + "walka/wiara.mjs");
  const a = game.actors.getName(n), i = a.items.getName(nazwa);
  if (!i) throw new Error(`brak modlitwy ${nazwa}`);
  await inkantujModlitwe(a, i, { szybki: true });
  return true;
}, [aktor, nazwa, MOD]);

/** Wywołanie (Wiara) by API without the window. */
export const wywolanieApi = (p, aktor) => p.evaluate(async ([n, M]) => {
  const { wywolanie } = await import(M + "walka/wiara.mjs");
  await wywolanie(game.actors.getName(n), { szybki: true });
  return true;
}, [aktor, MOD]);

/** Word of Power by API without the window (Shift: 0 Wzmocnienia). */
export const slowo = (p, aktor, nazwa) => p.evaluate(async ([n, nazwa, M]) => {
  const { inkantujSlowo } = await import(M + "walka/arkana.mjs");
  const a = game.actors.getName(n), i = a.items.getName(nazwa);
  if (!i) throw new Error(`brak słowa ${nazwa}`);
  await inkantujSlowo(a, i, { szybki: true });
  return true;
}, [aktor, nazwa, MOD]);

/** Word of Power through the test window with the given Wzmocnienia; waits for the whole Incantation. */
export async function slowoZOknem(p, aktor, nazwa, wzmocnienia) {
  const przed = await p.locator(".eleora-okno-testu").count();
  await p.evaluate(([n, nazwa, M]) => {
    const a = game.actors.getName(n), i = a.items.getName(nazwa);
    window.__ink130 = import(M + "walka/arkana.mjs").then(m => m.inkantujSlowo(a, i)).then(() => true, e => String(e));
  }, [aktor, nazwa, MOD]);
  const ok = await az(async () => await p.locator(".eleora-okno-testu").count() > przed, 10000);
  if (!ok) throw new Error(`nie otworzyło się okno słowa ${nazwa}`);
  const o = p.locator(".eleora-okno-testu").last();
  await czekaj(300);
  const pole = o.locator("input[name=wzmocnienia]");
  await pole.fill(String(wzmocnienia)); await pole.dispatchEvent("input"); await czekaj(150);
  const trudnosc = await o.locator("input[name=trudnosc]").inputValue().catch(() => null);
  await o.locator("button[data-action=ok]").click();
  const w = await p.evaluate(() => window.__ink130);
  if (w !== true) throw new Error(`inkantacja ${nazwa}: ${w}`);
  return { trudnosc };
}

/** Check (or uncheck) a test-window row whose name starts with `poczatek`. */
export async function zaznaczWiersz(o, poczatek, stanZaznaczenia = true) {
  const ok = await o.evaluate((el, [poczatek, s]) => {
    const tr = [...el.querySelectorAll("table.zrodla tr")].find(tr => [...(tr.querySelector("td.nazwa")?.childNodes ?? [])]
      .filter(x => x.nodeType === 3).map(x => x.textContent).join("").trim().startsWith(poczatek));
    const cb = tr?.querySelector("td.cb input");
    if (!cb) return false;
    cb.checked = s; cb.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, [poczatek, stanZaznaczenia]);
  if (!ok) throw new Error(`w oknie nie ma wiersza „${poczatek}…”`);
  await czekaj(150);
}

/** Card evaluation (sukcesy, zdany) computed by the system. */
export const ocena = (p, id) => p.evaluate(async ([id, M]) => {
  const { ocenKarte } = await import(M + "czat/karty.mjs");
  const k = game.messages.get(id)?.flags["tales-of-eleora"]?.karta;
  return k ? { ...ocenKarte(k), odpoczynek: k.odpoczynek ?? null, warunki: k.warunki ?? [] } : null;
}, [id, MOD]);

/** Rendered text of a message in the chat log. */
export const tekstWCzacie = (p, id) => li(p, id).evaluate(e => e.innerText.replace(/\s+/g, " ").trim()).catch(() => "");

/** Quantity of an item on an actor. */
export const ilosc = (p, aktor, nazwa) => p.evaluate(([a, n]) => game.actors.getName(a).items.getName(n)?.system.ilosc ?? null, [aktor, nazwa]);
