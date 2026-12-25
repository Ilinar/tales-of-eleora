// Helpers for suites 230+ (docs/LICZENIE-STAN.md, stages 2 and 4 (suites 240+)). Actors "T22 …", scene "T24 Liczenie".
// Reuses pomoc-160 (inkantuj, st, zeruj, ramki, wRamce, kontrast…) and adds: suite start, own scene and combat,
// actors from compendia, token moves, action list clicks, chat reading.
import fs from "node:fs";
import { OUT as OUT_LIB, przegladarka, zaloguj, Raport, kosci, czekaj, az, eq, li, T, MOD, motyw } from "./pom.mjs";
export * from "./pomoc-160.mjs";
export { przegladarka, zaloguj, kosci, czekaj, az, eq, li, T, MOD, motyw };

export const OUT = OUT_LIB;
export const ZRZUTY = OUT_LIB;
export const P = "T24 ", S = "T24 Liczenie";

class R23 extends Raport {
  ok(nazwa, warunek, szczegoly = "") {
    this.wyniki.push({ nazwa, ok: !!warunek, szczegoly });
    const s = szczegoly ? " — " + (typeof szczegoly === "string" ? szczegoly : JSON.stringify(szczegoly)) : "";
    console.log(`${warunek ? "✔" : "✘"} ${nazwa}${s}`.slice(0, 1800));
  }
}

const foundryPixi = t => /createScrollingText|PreciseText\.destroy|#animateFrame|AudioContext|CombatTracker\._onRender/.test(t) && !/systems\/tales-of-eleora/.test(t);

/** Log in MG (and Gracz when gracz=true). Returns the toolbox. */
export async function start(prefiks, { gracz = false } = {}) {
  const R = new R23(), b = await przegladarka();
  const strony = await Promise.all([zaloguj(b, "Gamemaster"), ...(gracz ? [zaloguj(b, "Gracz")] : [])]);
  const [mg, gr] = strony;
  for (const p of strony) await p.evaluate(() => { Error.stackTraceLimit = 40; });
  const bledy = () => strony.flatMap(p => p.bledy).filter(t => !foundryPixi(t));
  const wszystkieBledy = [];
  const zamknijOkna = async () => {
    for (const p of strony) await p.evaluate(async () => {
      for (const a of [...foundry.applications.instances.values()]) {
        if (a.rendered && (a.element?.classList.contains("dialog") || a.element?.classList.contains("eleora-okno-testu"))) await a.close().catch(() => {});
      }
    }).catch(() => {});
  };
  const krok = async (n, f) => {
    if (process.argv[2] && !["przygotuj", "sprzątanie"].includes(n) && !new RegExp(process.argv[2]).test(n)) return;
    console.log(`— ${n}`);
    const b0 = bledy().length;
    try { await Promise.race([f(), czekaj(200000).then(() => { throw new Error("limit 200 s"); })]); } catch (e) {
      R.ok(n, false, e.message.replace(/\u001b\[\d+m/g, "").slice(0, 900));
      const plik = n.replace(/[^\p{L}\p{N}]+/gu, "-").slice(0, 40);
      await mg.screenshot({ path: OUT + `${prefiks}-${plik}-mg.png` }).catch(() => {});
      if (gr) await gr.screenshot({ path: OUT + `${prefiks}-${plik}-gr.png` }).catch(() => {});
    }
    await zamknijOkna();
    for (const p of strony) await kosci(p, []).catch(() => {});
    for (const t of bledy().slice(b0)) { wszystkieBledy.push(`[${n}] ${t}`); console.log("  ! błąd konsoli w kroku: " + t.slice(0, 700).replace(/\n/g, " | ")); }
  };
  const koniec = async () => {
    R.ok("konsola: bez błędów JS w całym zestawie", !wszystkieBledy.length, wszystkieBledy.slice(0, 8).map(t => t.slice(0, 500)));
    R.podsumuj(); await b.close(); process.exit(0);
  };
  return { R, b, mg, gr, krok, zamknijOkna, koniec, bledy };
}

/**
 * Create actors from compendium entries (deletes old ones with the same name).
 * def: { name, items: [[pack, name, zmiany?, typ?] | object], typ = "postac", disp = 1, gracz = false, system = {}, atr = {} }
 * Returns the list of entries missing in compendia.
 */
export const utworz = (mg, defs) => mg.evaluate(async defs => {
  const brak = [];
  const at = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { wartosc: v, mod: 0 }]));
  const um = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { poziom: v }]));
  const z = async ([pack, n, zmiany = {}, typ = null]) => {
    const p = game.packs.get(`tales-of-eleora-core.${pack}`) ?? game.packs.get(`tales-of-eleora.${pack}`);
    const e = (await p.getIndex()).find(x => x.name === n && (!typ || x.type === typ));
    if (!e) { brak.push(`${pack}: ${n}`); return null; }
    const d = (await p.getDocument(e._id)).toObject(); delete d._id; return foundry.utils.mergeObject(d, zmiany);
  };
  const u = game.users.getName("Gracz");
  for (const d of defs) {
    for (const a of game.actors.filter(a => a.name === d.name)) await a.delete();
    const typ = d.typ ?? "postac";
    let a;
    if (d.bestia) {
      const p = game.packs.get("tales-of-eleora-core.bestiariusz");
      const e = (await p.getIndex()).find(x => x.name === d.bestia);
      if (!e) { brak.push(`bestiariusz: ${d.bestia}`); continue; }
      const o = (await p.getDocument(e._id)).toObject(); delete o._id;
      o.name = d.name; o.prototypeToken = { ...o.prototypeToken, actorLink: true, name: d.name, width: 1, height: 1, disposition: d.disp ?? -1 };
      o.ownership = { default: 0, ...(d.gracz ? { [u.id]: 3 } : {}) };
      a = await Actor.create(o);
    } else {
      a = await Actor.create({ name: d.name, type: typ, ownership: { default: 0, ...(d.gracz ? { [u.id]: 3 } : {}) },
        system: foundry.utils.mergeObject({ atrybuty: at({ sila: 3, zrecznosc: 3, krzepa: 3, wola: 3, charyzma: 3, intuicja: 3, intelekt: 3, ...(d.atr ?? {}) }),
          umiejetnosci: um({ bronLekka: 2, bronCiezka: 2, walkaWrecz: 2, perswazja: 2, akrobatyka: 2, zwierzeta: 2, percepcja: 2 }) }, d.system ?? {}),
        prototypeToken: { actorLink: true, name: d.name, width: 1, height: 1, disposition: d.disp ?? 1 } });
    }
    const items = [];
    for (const i of d.items ?? []) { const o = Array.isArray(i) ? await z(i) : i; if (o) items.push(o); }
    if (items.length) await a.createEmbeddedDocuments("Item", items, { eleoraBezPytan: true });
  }
  return brak;
}, defs);

/** Scene with tokens [name, column, row]; activated so that both pages show it. */
export async function scena(mg, gr, lista) {
  await mg.evaluate(async ([S, lista]) => {
    let s = game.scenes.getName(S);
    if (!s) s = await Scene.create({ name: S, width: 2000, height: 1200, padding: 0, grid: { size: 100, type: 1, distance: 1, units: "m" }, tokenVision: false, fog: { exploration: false } });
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

/** Put token at column/row without movement (no moveToken), or with movement (`ruch`: waypoints [[x,y],…]). */
export const postaw = (mg, n, x, y) => mg.evaluate(([S, n, x, y]) => game.scenes.getName(S).tokens.find(t => t.name === n).update({ x: x * 100, y: y * 100 }, { animate: false, teleport: true }), [S, n, x, y]);
export async function przesun(mg, n, ...punkty) {
  await mg.evaluate(async ([S, n, punkty]) => {
    const t = game.scenes.getName(S).tokens.find(t => t.name === n);
    await t.move(punkty.map(([x, y]) => ({ x: x * 100, y: y * 100, action: "walk" })), { animate: false });
  }, [S, n, punkty]);
  await czekaj(700);
}

/** Combat on the suite scene: [[name, initiative], …] in turn order. */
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
/** Next turn; returns [round, current name]. */
export const nastepna = async mg => { const r = await mg.evaluate(async () => { const c = game.combat; await c.nextTurn(); return [c.round, c.combatant?.name]; }); await czekaj(1300); return r; };
/** Go forward until it is n's turn (max 12 steps). */
export async function doTury(mg, n) {
  for (let i = 0; i < 12; i++) {
    const kto = await mg.evaluate(() => game.combat?.combatant?.name);
    if (kto === n) return true;
    await nastepna(mg);
  }
  return false;
}

/** Reset actors (token actors first): no effects, flags pamiec/cofanie, health, actions; targets released. */
export const reset = (mg, nazwy) => mg.evaluate(async ([nazwy, T]) => {
  for (const n of nazwy) {
    const t = canvas.tokens?.placeables.find(t => t.name === n && !t.destroyed);
    const a = t?.actor ?? game.actors.getName(n); if (!a) continue;
    for (const f of ["umierajacy", "pamiec", "cofanie"]) if (a.getFlag(T, f) !== undefined) await a.unsetFlag(T, f);
    await a.deleteEmbeddedDocuments("Item", a.items.filter(i => i.type === "efekt").map(i => i.id));
    for (let i = 0; i < 40 && a.effects.some(e => e.getFlag(T, "efekt")); i++) await new Promise(r => setTimeout(r, 100));
    if (a.effects.size) await a.deleteEmbeddedDocuments("ActiveEffect", a.effects.map(e => e.id));
    const best = a.type === "bestia";
    await a.update({ "system.zdrowie.fizyczne": 0, "system.zdrowie.obuchowe": 0, "system.walka.cele": [],
      "system.akcje.wartosc": best ? a.system.akcje.max : 2, "system.reakcje.wartosc": best ? a.system.reakcje.max : 1 });
  }
  for (const t of [...game.user.targets]) t.setTarget(false, { releaseOthers: false });
}, [nazwy, T]);

/** Messages after index n: text, flags and buttons in frames. */
export const ileW = p => p.evaluate(() => game.messages.size);
export const wiad = (p, n) => p.evaluate(([n, T]) => game.messages.contents.slice(n).map(m => {
  const el = document.querySelector(`.chat-log li[data-message-id="${m.id}"]`);
  return { id: m.id, alias: m.speaker?.alias ?? "", t: m.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
    widoczny: m.visible, szept: m.whisper?.length > 0,
    przyciski: [...(el?.querySelectorAll(".eleora-nakladanie button, .eleora-obszar-skutki button") ?? [])].map(b => b.textContent.trim()),
    napisy: [...(el?.querySelectorAll(".eleora-nakladanie .napis, .eleora-nakladanie .zastosowano, .eleora-nakladanie p") ?? [])].map(s => s.textContent.replace(/\s+/g, " ").trim()).filter(Boolean),
    flagi: Object.keys(m.flags?.[T] ?? {}) };
}), [n, T]);
export const czekajWiad = (p, n, re, ms = 8000) => az(async () => (await wiad(p, n)).find(m => re.test(m.t)) ?? null, ms);
/** Click a button with text starting with `tekst` in the message (frames and area-card buttons). */
export async function przycisk(p, id, tekst) {
  const ok = await az(() => p.evaluate(([id, tekst]) => {
    const el = document.querySelector(`.chat-log li[data-message-id="${id}"]`);
    const b = [...(el?.querySelectorAll("button") ?? [])].find(b => b.textContent.trim().startsWith(tekst) && !b.disabled);
    if (!b) return false; b.click(); return true;
  }, [id, tekst]), 6000);
  if (!ok) throw new Error(`w wiadomości ${id} nie ma przycisku „${tekst}”: ${JSON.stringify((await wiad(p, 0)).find(m => m.id === id)?.przyciski)}`);
  await czekaj(900);
}

/** Actor state (token actor when on the scene). */
export const stan = (p, n) => p.evaluate(n => {
  const t = canvas?.tokens?.placeables?.find(t => t.name === n && !t.destroyed), a = t?.actor ?? game.actors.getName(n), s = a.system;
  return { A: s.akcje?.wartosc, R: s.reakcje?.wartosc, fiz: s.zdrowie?.fizyczne, obu: s.zdrowie?.obuchowe, zatr: s.zdrowie?.zatrucie ?? s.zatrucie?.wartosc ?? null,
    pancerz: s.pancerz?.wartosc ?? 0, wytrz: s.wytrzymalosc?.wartosc ?? s.zatrucie?.max ?? null,
    stany: Object.fromEntries(Object.entries(a.stany ?? {}).filter(([, v]) => v)), emocje: s.magia ? { ...s.magia.emocje } : null,
    efekty: a.items.filter(i => i.type === "efekt").map(i => ({ n: i.name, stany: (i.system.stany ?? []).map(x => `${x.stan}:${x.poziom}`), jednorazowy: i.system.jednorazowy ?? null, klucz: i.system.klucz })),
    skrypty: (s.skrypty ?? []).map(x => x.skrypt) };
}, n);
/** Combat memory counters of an actor: licznik(zdarzenie, okres) for each given pair, plus raw pamiec. */
export const pamiec = (p, n, pary = []) => p.evaluate(([n, pary]) => {
  const t = canvas?.tokens?.placeables?.find(t => t.name === n && !t.destroyed), a = t?.actor ?? game.actors.getName(n);
  const l = a.licznikZdarzen();
  return { liczniki: Object.fromEntries(pary.map(([z, o]) => [`${z}/${o}`, l(z, o)])), pamiec: a.pamiec };
}, [n, pary]);

/** Open the sheet on Bitwa and click a list item by its text (without cost badge). Returns {kolumna, koszt, wlaczona, opis} or {brak, wszystkie}. */
export async function zListy(p, n, nazwa, { klik = true, shift = false } = {}) {
  await p.evaluate(async n => {
    const a = game.actors.getName(n); await a.sheet.render(true);
    for (let i = 0; i < 40 && !a.sheet.rendered; i++) await new Promise(r => setTimeout(r, 100));
    const z = a.sheet.element.querySelector("[data-action=zakladka][data-zakladka=bitwa]");
    if (z && !z.classList.contains("aktywna")) { z.click(); await new Promise(r => setTimeout(r, 400)); }
  }, n);
  return p.evaluate(async ([n, nazwa, klik, shift]) => {
    const a = game.actors.getName(n);
    for (let i = 0; i < 40 && !a.sheet.element?.querySelector(".ramka.zdolnosci"); i++) await new Promise(r => setTimeout(r, 100));
    await new Promise(r => setTimeout(r, 200));
    const lista = [...a.sheet.element.querySelectorAll(".ramka.zdolnosci button[data-akcja=zdolnosc]")];
    const tekst = b => { const c = b.cloneNode(true); c.querySelector(".koszt")?.remove(); return c.textContent.replace(/\s+/g, " ").trim(); };
    const b = lista.find(b => tekst(b) === nazwa) ?? lista.find(b => tekst(b).startsWith(nazwa));
    if (!b) return { brak: true, wszystkie: lista.map(tekst) };
    const w = { kolumna: b.closest(".kolumna-zdolnosci")?.querySelector("h4")?.textContent.trim(), koszt: b.querySelector(".koszt")?.dataset.tooltip ?? "",
      wlaczona: b.classList.contains("wlaczona"), opis: b.dataset.tooltip ?? "", tekst: tekst(b) };
    if (klik) b.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, shiftKey: shift }));
    return w;
  }, [n, nazwa, klik, shift]);
}

/** Pick targets on a page (exactly these). */
export async function celuj(p, ...nazwy) {
  const ok = await az(async () => {
    await p.evaluate(n => { for (const t of [...game.user.targets]) t.setTarget(false, { releaseOthers: false }); for (const x of n) canvas.tokens.placeables.find(t => t.name === x && !t.destroyed)?.setTarget(true, { releaseOthers: false }); }, nazwy);
    return p.evaluate(n => [...game.user.targets].filter(t => !t.destroyed).map(t => t.name).sort().join("|") === [...n].sort().join("|"), nazwy);
  }, 12000);
  if (!ok) throw new Error("cele nie zaznaczone: " + nazwy.join(", "));
}

/** Test window helpers. */
export const okno = p => p.locator(".eleora-okno-testu").last();
export const pytanie = p => p.locator(".application.dialog:not(.eleora-okno-testu):not(:has(.eleora-okno-testu))").last();
export async function wyslijOkno(p, ustaw = null) {
  const o = okno(p); await o.waitFor({ timeout: 10000 }); await czekaj(300); if (ustaw) await ustaw(o);
  const n = await ileW(p);
  await o.locator("button[data-action=ok]").click();
  await az(() => p.evaluate(n => game.messages.size > n, n), 10000);
  await czekaj(600);
}
export const zamknijOknoTestu = p => p.evaluate(async () => { for (const a of [...foundry.applications.instances.values()]) if (a.rendered && a.element?.classList.contains("eleora-okno-testu")) await a.close().catch(() => {}); });

/** Attack window of actor n with weapon (name) – returns window rows and warning; optional send. */
export async function oknoAtaku(p, n, bron = null, { wyslij = false, ustaw = null, kosc = null } = {}) {
  if (kosc) await kosci(p, kosc);
  await p.evaluate(([n, bron]) => { const t = canvas.tokens?.placeables.find(t => t.name === n && !t.destroyed); const a = t?.actor ?? game.actors.getName(n); game.eleora.atak.atakuj(a, bron ? a.items.getName(bron) : null); }, [n, bron]);
  const o = okno(p); await o.waitFor({ timeout: 10000 }); await czekaj(500);
  const { odczytOkna } = await import("./pomoc-160.mjs");
  const odczyt = await odczytOkna(o);
  if (!wyslij) { await zamknijOknoTestu(p); return odczyt; }
  const n0 = await ileW(p);
  if (ustaw) await ustaw(o);
  await o.locator("button[data-action=ok]").click();
  const id = await az(() => p.evaluate(([n0, T]) => game.messages.contents.slice(n0).find(m => m.getFlag(T, "karta"))?.id, [n0, T]), 10000);
  await czekaj(600);
  return { ...odczyt, id };
}

/** Click a grid cell on the map: pan the view onto the cell (retries) so it is not under the sidebar. */
export async function klikPole(p, x, y) {
  let xy = null;
  for (let i = 0; i < 6; i++) {
    xy = await p.evaluate(async ([x, y]) => {
      const pt = canvas.grid.getCenterPoint({ i: y, j: x });
      canvas.pan({ x: pt.x + 150, y: pt.y, scale: 0.8 });
      await new Promise(r => setTimeout(r, 400));
      const c = canvas.clientCoordinatesFromCanvas(pt);
      const sz = document.getElementById("sidebar")?.getBoundingClientRect();
      return { x: c.x, y: c.y, ok: c.x > 120 && c.y > 80 && c.y < innerHeight - 120 && c.x < (sz?.left ?? innerWidth) - 40 };
    }, [x, y]);
    if (xy.ok) break;
    await czekaj(500);
  }
  if (!xy.ok) throw new Error(`pole ${x},${y} poza widokiem mapy: ${JSON.stringify(xy)}`);
  await p.mouse.move(xy.x - 30, xy.y - 30); await p.mouse.move(xy.x, xy.y, { steps: 5 }); await czekaj(300);
  await p.mouse.click(xy.x, xy.y); await czekaj(900);
}

/**
 * Use a list position (action/reaction) of actor n like the sheet button: found by `wywolanie` or by name.
 * Does not wait for the result (a test window may open); the promise is kept in window.__uzycie.
 * Returns {nazwa, koszt, wywolanie} or {brak, lista}.
 */
export const uzyj = (p, n, { wywolanie = null, nazwa = null, wariant = null, szybki = false } = {}) => p.evaluate(async ([n, wywolanie, nazwa, wariant, szybki, MOD]) => {
  const t = canvas?.tokens?.placeables?.find(t => t.name === n && !t.destroyed), a = t?.actor ?? game.actors.getName(n);
  const { zdolnosciPostaci } = await import(MOD + "rules/zdolnosci.mjs");
  const { uzyjZdolnosci, podstawoweAkcje } = await import(MOD + "walka/zdolnosci.mjs");
  const { archetypyPostaci } = await import(MOD + "postac/rozwoj.mjs");
  const lista = zdolnosciPostaci({ archetypy: archetypyPostaci(a), items: a.items.contents, podstawowe: podstawoweAkcje() });
  const z = lista.find(x => (wywolanie && x.wywolanie === wywolanie) || (nazwa && x.nazwa === nazwa)) ?? (nazwa ? lista.find(x => x.nazwa?.startsWith(nazwa)) : null);
  if (!z) return { brak: true, lista: lista.map(x => `${x.nazwa}/${x.wywolanie ?? ""}`) };
  window.__uzycie = uzyjZdolnosci(a, z, { wariant, szybki }).catch(e => { console.error(e); return null; });
  return { nazwa: z.nazwa, koszt: z.koszt, wywolanie: z.wywolanie };
}, [n, wywolanie, nazwa, wariant, szybki, MOD]);

/** Defence on an attack card: button of target i with reaction ("obrona", "unik", "parowanie", "brak"), roll with dice. */
export async function obrona(p, id, i, reakcja, kosc = [1, 1, 1, 1, 1, 1, 1, 1]) {
  await kosci(p, kosc);
  const ok = await az(() => p.evaluate(([id, i, r]) => {
    const b = document.querySelector(`.chat-log li[data-message-id="${id}"] button[data-akcja=obrona][data-cel="${i}"][data-reakcja="${r}"]`);
    if (!b) return false; b.click(); return true;
  }, [id, i, reakcja]), 6000);
  if (!ok) throw new Error(`brak przycisku obrony „${reakcja}” na karcie`);
  if (reakcja !== "brak") {
    const o = p.locator(".eleora-okno-testu").last(); await o.waitFor({ timeout: 8000 }); await czekaj(400);
    await o.locator("button[data-action=ok]").click();
  }
  const zap = await az(() => p.evaluate(([id, i, T]) => !!game.messages.get(id)?.getFlag(T, "karta")?.atak?.cele[i]?.obrona, [id, i, T]), 10000);
  if (!zap) throw new Error("obrona nie zapisała się na karcie");
  await czekaj(1200);
}
