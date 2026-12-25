// Helpers for the magic suites 160–163 (stage 5: Arkana, Wiara, Dzika Magia, Bard, abilities, old data, dark theme).
// Everything works on actors with the "T17 " prefix and the scene "T17 Magia". Accounts: Gamemaster and Gracz.
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import { przegladarka, zaloguj, Raport, kosci, arkusz, czekaj, az, eq, karta as kartaPostaci, li, motyw, T, MOD } from "./pom.mjs";

export const OUT = fileURLToPath(new URL("./out/", import.meta.url));
fs.mkdirSync(OUT, { recursive: true });
export const CORE = "tales-of-eleora-core";
export const P = "T17 ", SCENA = "T17 Magia";
export { czekaj, az, eq, li, motyw, T, MOD, kosci };

/** k6 list that gives exactly n successes (die ≥ 4), then failures. */
export const ile = n => [...Array(n).fill(6), ...Array(80).fill(1)];

class R16 extends Raport {
  ok(nazwa, warunek, szczegoly = "") {
    this.wyniki.push({ nazwa, ok: !!warunek, szczegoly });
    const s = szczegoly ? " — " + (typeof szczegoly === "string" ? szczegoly : JSON.stringify(szczegoly)) : "";
    console.log(`${warunek ? "✔" : "✘"} ${nazwa}${s}`.slice(0, 1600));
  }
}

/** Log in MG and Gracz, return the toolbox bound to both pages. */
export async function start(prefiks) {
  const R = new R16(), b = await przegladarka();
  const [mg, gr] = await Promise.all([zaloguj(b, "Gamemaster"), zaloguj(b, "Gracz")]);
  for (const p of [mg, gr]) await p.evaluate(() => { Error.stackTraceLimit = 40; });
  const bledy = () => [...mg.bledy, ...gr.bledy].filter(t => !/AudioContext encountered an error/.test(t));
  const wszystkieBledy = [];
  const krok = async (n, f) => {
    if (process.argv[2] && n !== "przygotuj" && !new RegExp(process.argv[2]).test(n)) return;
    console.log(`— ${n}`);
    const b0 = bledy().length;
    try { await Promise.race([f(), czekaj(240000).then(() => { throw new Error("limit 240 s"); })]); } catch (e) {
      R.ok(n, false, e.message.replace(/\u001b\[\d+m/g, "").slice(0, 700));
      const plik = n.replace(/[^\p{L}\p{N}]+/gu, "-").slice(0, 40);
      await mg.screenshot({ path: OUT + `${prefiks}-${plik}-mg.png` }).catch(() => {});
      await gr.screenshot({ path: OUT + `${prefiks}-${plik}-gr.png` }).catch(() => {});
    }
    await zamknijOkna();
    await kosci(mg, []).catch(() => {}); await kosci(gr, []).catch(() => {});
    for (const t of bledy().slice(b0)) { wszystkieBledy.push(`[${n}] ${t}`); console.log("  ! błąd konsoli w kroku: " + t.slice(0, 600).replace(/\n/g, " | ")); }
  };
  const zamknijOkna = async () => {
    for (const p of [mg, gr]) await p.evaluate(async () => {
      for (const a of [...foundry.applications.instances.values()]) {
        if (a.rendered && (a.element?.classList.contains("dialog") || a.element?.classList.contains("eleora-okno-testu"))) await a.close().catch(() => {});
      }
    }).catch(() => {});
  };
  const koniec = async () => {
    R.ok("konsola: bez błędów JS w całym zestawie", !wszystkieBledy.length, wszystkieBledy.slice(0, 8).map(t => t.slice(0, 400)));
    R.podsumuj(); await b.close(); process.exit(0);
  };
  return { R, b, mg, gr, krok, zamknijOkna, koniec, bledy };
}

/** Id of the last message (marker for new ones). */
export const znacznik = p => p.evaluate(() => game.messages.contents.at(-1)?.id ?? null);
/** Messages after the marker. */
export const nowe = (p, od) => p.evaluate(od => {
  const l = game.messages.contents, i = od ? l.findIndex(m => m.id === od) : -1;
  return l.slice(i + 1).map(m => {
    const f = m.flags["tales-of-eleora"] ?? {};
    const t = m.content.replace(/<\/?(strong|em|b|i|span|a)\b[^>]*>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    return { id: m.id, alias: m.speaker?.alias ?? "", t, html: m.content, flavor: m.flavor ?? "", karta: !!f.karta, skutek: f.skutekMagii ?? null,
      nak: f.nakladanie ?? null, obszar: f.obszar ?? null, wybuch: f.wybuchMocy ?? null, tabela: !!m.getFlag("core", "RollTable") || /table-draw|RollTable/.test(m.content) };
  });
}, od);
export const czekajNa = (p, od, re, ms = 8000) => az(async () => (await nowe(p, od)).find(m => re.test(m.t) || re.test(m.flavor)) ?? null, ms);

/** Actor data for assertions (token actor when on the scene). */
export const st = (p, n) => p.evaluate(n => {
  const t = canvas?.tokens?.placeables?.find(t => t.name === n && !t.destroyed), a = t?.actor ?? game.actors.getName(n), s = a.system, m = s.magia;
  return { A: s.akcje.wartosc, R: s.reakcje.wartosc, fiz: s.zdrowie.fizyczne, obu: s.zdrowie.obuchowe, zdMagia: s.zdrowie.magia,
    pancerz: s.pancerz?.wartosc ?? 0, odp: s.odpornosc?.wartosc ?? 0,
    moc: m.moc, kon: m.koncentracja, konMod: m.koncentracjaMod, premiaInstr: m.premiaInstrumentu ?? 0, emocje: { ...m.emocje },
    forma: m.inkantacja.forma, nazwa: m.inkantacja.nazwa, wTurze: m.inkantacja.wTurze,
    kroki: m.inkantacja.kroki.map(k => ({ n: k.nazwa, r: k.rodzaj, m: k.miejsce, wz: k.wzmocnienia, ok: k.udany })),
    flagaFormuly: a.getFlag("tales-of-eleora", "formulaArkanow") ?? null,
    stany: Object.fromEntries(Object.entries(a.stany ?? {}).filter(([, v]) => v)),
    efekty: a.items.filter(i => i.type === "efekt").map(i => ({ n: i.name, e: i.system.efekty.map(e => `${e.cel}${e.wartosc}`), s: i.system.stany.map(x => x.stan), koniec: i.system.koniec })),
    przedmioty: a.items.map(i => `${i.type}:${i.name}`) };
}, n);

/** Reset actors: nothing in progress, Koncentracja back, actions, health, no effects; emotions to 0. */
export const zeruj = (mg, ...nazwy) => mg.evaluate(async ([nazwy, M]) => {
  const { pustaInkantacja } = await import(M + "rules/magia.mjs");
  for (const n of nazwy) {
    const a = game.actors.getName(n); if (!a) continue;
    await a.deleteEmbeddedDocuments("Item", a.items.filter(i => i.type === "efekt").map(i => i.id));
    for (let i = 0; i < 30 && a.effects.some(e => e.getFlag("tales-of-eleora", "efekt")); i++) await new Promise(r => setTimeout(r, 100));
    if (a.effects.size) await a.deleteEmbeddedDocuments("ActiveEffect", a.effects.map(e => e.id));
    await a.update({ "system.magia.inkantacja": pustaInkantacja(), "system.magia.koncentracjaMod": 0, "system.magia.gestyGotowe": false,
      "system.magia.emocje": { gniew: 0, smutek: 0, strach: 0, radosc: 0 },
      "system.akcje.wartosc": 2, "system.reakcje.wartosc": 1, "system.zdrowie.fizyczne": 0, "system.zdrowie.obuchowe": 0, "system.zdrowie.magia": 0 });
  }
}, [nazwy, MOD]);

/** Open the sheet on Bitwa / panel Magia. */
export async function panelMagii(p, n) {
  await arkusz(p, n);
  await p.evaluate(async n => {
    const a = game.actors.getName(n);
    const z = a.sheet.element.querySelector("[data-action=zakladka][data-zakladka=bitwa]");
    if (z && !z.classList.contains("aktywna")) { z.click(); await new Promise(r => setTimeout(r, 400)); }
    const pm = a.sheet.element.querySelector("[data-action=panelWalki][data-panel=magia]");
    if (pm && !pm.classList.contains("aktywna")) pm.click();
  }, n);
  const ok = await az(() => p.evaluate(n => !!game.actors.getName(n).sheet.element?.querySelector(".panel.magia:not(.ukryta)"), n));
  if (!ok) throw new Error(`panel Magia na karcie ${n} się nie pokazał`);
}

/** Click an element in panel Magia (optionally in the row of an item with this name). */
export async function naKarcie(p, n, sel, przedmiot = null) {
  const ok = await az(() => p.evaluate(([n, sel, przedmiot]) => {
    const a = game.actors.getName(n), el = a.sheet?.element;
    if (!el) return false;
    let root = el.querySelector(".panel.magia");
    if (przedmiot) { const i = a.items.getName(przedmiot); root = i && root?.querySelector(`[data-item-id="${i.id}"]`); }
    const e = root?.querySelector(sel);
    if (!e || e.disabled) return false;
    e.click(); return true;
  }, [n, sel, przedmiot]), 5000);
  if (!ok) throw new Error(`na karcie ${n} nie ma (aktywnego) ${sel}${przedmiot ? ` przy „${przedmiot}”` : ""}`);
}

/** Test window: title, warning, pool, difficulty, boosts, rows with state. */
export const odczytOkna = okno => okno.evaluate(el => ({
  tytul: el.querySelector(".window-title")?.textContent.trim() ?? "",
  uwaga: [...el.querySelectorAll("p.uwaga")].filter(p => !p.hidden).map(p => p.textContent).join(" ").replace(/\s+/g, " ").trim() ?? "",
  podtytul: el.querySelector(".podtytul, h3, header .podtytul")?.textContent.replace(/\s+/g, " ").trim() ?? "",
  suma: Number(el.querySelector("strong[data-suma], [data-suma]")?.textContent),
  trudnosc: el.querySelector("input[name=trudnosc]") ? Number(el.querySelector("input[name=trudnosc]").value) : null,
  wzmocnienia: el.querySelector("input[name=wzmocnienia]") ? Number(el.querySelector("input[name=wzmocnienia]").value) : null,
  spor: el.querySelector("fieldset.spor")?.textContent.replace(/\s+/g, " ").trim() ?? "",
  tekst: el.innerText.replace(/\s+/g, " ").slice(0, 900),
  wiersze: [...el.querySelectorAll("table.zrodla tr")].map(tr => {
    const td = tr.querySelector("td.nazwa");
    return { n: (td?.firstChild?.textContent ?? "").trim(), opis: [...(td?.querySelectorAll(".opis") ?? [])].map(e => e.textContent.trim()).join(" | "),
      on: !!tr.querySelector("td.cb input")?.checked, v: tr.querySelector("td.wartosc input")?.value ?? tr.querySelector("td.wartosc")?.textContent.trim() ?? "" };
  }).filter(w => w.n)
}));
export const wiersz = (o, nazwa) => o.wiersze.find(w => w.n === nazwa || w.n.startsWith(nazwa));
export const pole = async (okno, nazwa, v) => { const l = okno.locator(`input[name=${nazwa}]`); await l.fill(String(v)); await l.dispatchEvent("input"); await czekaj(200); };
export async function zaznacz(okno, nazwa, stan = true) {
  const ok = await okno.evaluate((el, [nazwa, stan]) => {
    const tr = [...el.querySelectorAll("table.zrodla tr")].find(tr => (tr.querySelector("td.nazwa")?.firstChild?.textContent.trim() ?? "").startsWith(nazwa));
    const cb = tr?.querySelector("td.cb input");
    if (!cb) return false;
    cb.checked = stan; cb.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, [nazwa, stan]);
  if (!ok) throw new Error(`w oknie testu nie ma wiersza „${nazwa}”`);
  await czekaj(150);
}

/**
 * Incantation from panel Magia: click `sel` (in the row of `przedmiot`), test window, optional `ustaw(okno)`, "Rzuć".
 * Returns the window reading and the new roll card of the actor. `zamknij`: close the window without rolling.
 * `przedOknem(p)`: async, runs after the click and before the test window (e.g. answer a choice dialog).
 */
export async function inkantuj(p, n, przedmiot, { sel = "[data-action=inkantujSlowo][data-koszt=akcja]", ustaw = null, k = [6], zamknij = false, przedOknem = null, bezKosztu = false } = {}) {
  await kosci(p, k);
  const przed = (await kartaPostaci(p, n))?.id;
  const zasoby = async () => p.evaluate(n => { const s = game.actors.getName(n).system; return s.akcje.wartosc + s.reakcje.wartosc; }, n);
  const zasobyPrzed = await zasoby();
  await panelMagii(p, n);
  await naKarcie(p, n, sel, przedmiot);
  if (przedOknem) await przedOknem(p);
  const okno = p.locator(".eleora-okno-testu").last();
  await okno.waitFor({ timeout: 10000 });
  await czekaj(300);
  if (ustaw) await ustaw(okno);
  const odczyt = await odczytOkna(okno);
  if (zamknij) {
    await p.evaluate(async () => { for (const a of [...foundry.applications.instances.values()]) if (a.rendered && a.element?.classList.contains("eleora-okno-testu")) await a.close(); });
    return { okno: odczyt, karta: null };
  }
  await okno.locator("button[data-action=ok]").click();
  const k2 = await az(async () => { const x = await kartaPostaci(p, n); return x?.id !== przed && x; }, 10000);
  if (!k2) throw new Error(`po rzucie „${przedmiot ?? sel}” nie ma karty w czacie`);
  if (!bezKosztu) await az(async () => await zasoby() < zasobyPrzed, 5000);
  await czekaj(600);
  return { okno: odczyt, karta: k2 };
}
export const SLOWO = "[data-action=inkantujSlowo][data-koszt=akcja]";
export const SLOWO_R = "[data-action=inkantujSlowo][data-koszt=reakcja]";
export const MODLITWA = "[data-action=inkantujModlitwe][data-koszt=akcja]";
export const DOKSOLOGIA = "button[data-action=doksologia][data-koszt=akcja]";
export const WYWOLANIE = ".trwa-litania button[data-action=wywolanie][data-koszt=akcja]";
export const ZAKLECIE = "[data-action=rzutZaklecia][data-koszt=akcja]";
export const SKUPIENIE = (e, koszt = "akcja") => `[data-action=skupienie][data-emocja=${e}][data-koszt=${koszt}]`;
export const WYLADOWANIE = "[data-action=wyladowanie][data-koszt=akcja]";
export const PIESN = (koszt = "akcja") => `[data-action=inkantujPiesn][data-koszt=${koszt}]`;

/** Evaluation of a roll card by the system function. */
export const ocena = (p, id) => p.evaluate(async ([id, M]) => {
  const { ocenKarte } = await import(M + "czat/karty.mjs");
  const k = game.messages.get(id)?.flags["tales-of-eleora"]?.karta;
  return k ? { ...ocenKarte(k), podtytul: k.podtytul ?? "", tytul: k.tytul ?? "", trudnoscKarty: k.trudnosc, wzm: k.zaklecie?.wzmocnienia ?? null, spor: k.spor ?? null } : null;
}, [id, MOD]);

/** Frames under a message (Nałóż, Przyjmij…, Wybuch) with field and buttons. */
export const ramki = (p, id) => p.evaluate(id => {
  const el = document.querySelector(`.chat-log li[data-message-id="${id}"]`);
  return [...(el?.querySelectorAll(".eleora-nakladanie") ?? [])].map(r => ({
    nazwa: r.querySelector("p strong")?.textContent.trim() ?? "", opis: r.querySelector("p")?.textContent.replace(/\s+/g, " ").trim() ?? "",
    pole: r.querySelector("input[type=number]")?.value ?? null,
    przyciski: [...r.querySelectorAll("button")].map(b => ({ t: b.textContent.trim(), off: b.disabled })),
    napisy: [...r.querySelectorAll(".napis, .zastosowano")].map(s => s.textContent.trim())
  }));
}, id);
export async function wRamce(p, id, nazwaEfektu, tekst, ile = null) {
  const ok = await az(() => p.evaluate(([id, nazwaEfektu, tekst, ile]) => {
    const el = document.querySelector(`.chat-log li[data-message-id="${id}"]`);
    const rs = [...(el?.querySelectorAll(".eleora-nakladanie") ?? [])].filter(r => !nazwaEfektu || r.querySelector("p strong")?.textContent.trim() === nazwaEfektu);
    for (const r of rs) {
      const bt = [...r.querySelectorAll("button")].find(b => b.textContent.trim().startsWith(tekst) && !b.disabled);
      if (!bt) continue;
      if (ile !== null) { const i = r.querySelector("input[type=number]"); i.value = String(ile); i.dispatchEvent(new Event("input", { bubbles: true })); i.dispatchEvent(new Event("change", { bubbles: true })); }
      bt.click(); return true;
    }
    return false;
  }, [id, nazwaEfektu, tekst, ile]), 6000);
  if (!ok) throw new Error(`w wiadomości nie ma przycisku „${tekst}”${nazwaEfektu ? ` przy „${nazwaEfektu}”` : ""}: ${JSON.stringify(await ramki(p, id))}`);
  await czekaj(800);
}

/** Section Arkana and the "Trwa" bar (DOM). */
export const arkanaNaKarcie = (p, n) => p.evaluate(n => {
  const el = game.actors.getName(n).sheet?.element, s = el?.querySelector(".panel.magia section.arkana");
  const txt = e => e?.textContent.replace(/\s+/g, " ").trim() ?? "";
  return {
    trwa: el?.querySelector(".panel.magia .trwa-zaklecie span") ? txt(el.querySelector(".panel.magia .trwa-zaklecie span")) : null,
    jest: !!s,
    naglowki: [...(s?.querySelectorAll(":scope > h4") ?? [])].map(txt),
    formuly: Object.fromEntries([...(s?.querySelectorAll(".formula-arkanow") ?? [])].map(f => [txt(f.querySelector(".nazwa")), {
      trwa: f.classList.contains("trwa"), wybrana: f.classList.contains("wybrana"),
      przyciski: [...f.querySelectorAll(".naglowek-formuly button")].map(txt),
      miejsca: [...f.querySelectorAll(".miejsca-formuly > li")].map(l => ({ m: txt(l.querySelector(".miejsce")), nast: l.classList.contains("nastepne"),
        slowa: [...l.querySelectorAll(".slowo")].map(x => txt(x) + (x.classList.contains("nieudane") ? " ✗" : "")) })),
      wolne: txt(f.querySelector(".wolne-slowa"))
    }])),
    rodzaje: [...(s?.querySelectorAll("h5") ?? [])].map(txt),
    slowa: Object.fromEntries([...(s?.querySelectorAll(".slowa-mocy > li") ?? [])].map(l => [txt(l.querySelector(".nazwa")), { info: txt(l.querySelector(".info")), nie: l.classList.contains("nie-pasuje") }]))
  };
}, n);

/** Section Wiara (DOM). */
export const wiaraNaKarcie = (p, n) => p.evaluate(n => {
  const el = game.actors.getName(n).sheet?.element, s = el?.querySelector(".panel.magia section.wiara");
  const txt = e => e?.textContent.replace(/\s+/g, " ").trim() ?? "";
  const wl = s?.querySelector(".trwa-litania button[data-action=wywolanie][data-koszt=akcja]");
  return {
    jest: !!s, trwaZaklecie: el?.querySelector(".panel.magia .trwa-zaklecie span") ? txt(el.querySelector(".panel.magia .trwa-zaklecie span")) : null,
    litania: s?.querySelector(".trwa-litania span") ? txt(s.querySelector(".trwa-litania span")) : null,
    wywolanie: wl ? { t: txt(wl), off: wl.disabled } : null,
    naglowki: [...(s?.querySelectorAll(":scope > h4") ?? [])].map(txt),
    modlitwy: Object.fromEntries([...(s?.querySelectorAll(".modlitwy > li[data-item-id]") ?? [])].map(l => [txt(l.querySelector(".nazwa")), { info: txt(l.querySelector(".info")), szare: l.classList.contains("nie-pasuje"), podp: l.dataset.tooltip ?? "" }])),
    litanie: Object.fromEntries([...(s?.querySelectorAll(".litanie > li[data-item-id]") ?? [])].map(l => [txt(l.querySelector(".nazwa")), { pasuje: l.classList.contains("pasuje"),
      padly: [...l.querySelectorAll(".wezwania-litanii li")].map(x => x.classList.contains("padlo")) }]))
  };
}, n);

/** Section Dzika Magia (DOM). */
export const emocjeNaKarcie = (p, n) => p.evaluate(n => {
  const el = game.actors.getName(n).sheet?.element, s = el?.querySelector(".panel.magia section.emocje");
  const txt = e => e?.textContent.replace(/\s+/g, " ").trim() ?? "";
  if (!s) return { jest: false };
  const btn = sel => { const b = s.querySelector(sel); return b ? { t: txt(b), off: b.disabled } : null; };
  return {
    jest: true,
    emocje: Object.fromEntries([...s.querySelectorAll(".moc-emocji .emocja")].map(e => [txt(e.querySelector("label")), { moc: e.querySelector("input")?.value,
      a: !!e.querySelector("[data-action=skupienie][data-koszt=akcja]"), r: !!e.querySelector("[data-action=skupienie][data-koszt=reakcja]") }])),
    wyladowanie: btn("button.wyladowanie"), rozladowanie: btn("[data-action=rozladowanie]"), oczyszczenie: btn("[data-action=oczyszczenie]"), wybuch: btn("[data-action=wybuchMocy]"),
    poziomy: [...s.querySelectorAll("h5")].map(txt),
    emanacje: Object.fromEntries([...s.querySelectorAll(".emanacje > li[data-item-id]")].map(l => [txt(l.querySelector(".nazwa")), {
      info: txt(l.querySelector(".info")), pasuje: l.classList.contains("pasuje"), poziom: txt(l.closest("ul")?.previousElementSibling),
      opcje: [...l.querySelectorAll("select.przypisany option")].map(o => o.value), wybrany: l.querySelector("select.przypisany")?.value }])),
    piesni: Object.fromEntries([...s.querySelectorAll(".piesni > li[data-item-id]")].map(l => [txt(l.querySelector(".nazwa")), txt(l.querySelector(".info"))])),
    instrument: txt([...s.querySelectorAll(".wskazowka")].find(e => /Instrumentu/.test(e.textContent))),
    naglowki: [...s.querySelectorAll(":scope > h4")].map(txt)
  };
}, n);

/** Combat helpers on the suite scene. */
export const usunWalki = mg => mg.evaluate(async SCENA => {
  const s = game.scenes.getName(SCENA);
  for (const c of game.combats.filter(c => c.scene?.id === s?.id)) await c.delete();
}, SCENA);
export const walka = (mg, ini, ileUczestnikow) => mg.evaluate(async ([SCENA, ini, ile]) => {
  const s = game.scenes.getName(SCENA);
  const c = await Combat.create({ scene: s.id, active: true });
  await c.createEmbeddedDocuments("Combatant", s.tokens.filter(t => t.name in ini).map(t => ({ tokenId: t.id, sceneId: s.id, actorId: t.actorId, initiative: ini[t.name] })));
  for (let i = 0; i < 50 && c.combatants.size < ile; i++) await new Promise(r => setTimeout(r, 100));
  await c.startCombat();
  return c.id;
}, [SCENA, ini, ileUczestnikow]);
export const tura = async (mg, id) => { const r = await mg.evaluate(async id => { const c = game.combats.get(id); await c.nextTurn(); return [c.round, c.combatant?.name]; }, id); await czekaj(1200); return r; };

/** Select targets on a page and wait until game.user.targets agrees. */
export async function cel(p, ...nazwy) {
  const ok = await az(async () => {
    await p.evaluate(n => { for (const t of canvas.tokens.placeables) t.setTarget(n.includes(t.name), { releaseOthers: false }); }, nazwy);
    return p.evaluate(n => [...game.user.targets].filter(t => !t.destroyed).map(t => t.name).sort().join("|") === [...n].sort().join("|"), nazwy);
  }, 10000);
  if (!ok) throw new Error("cele nie zaznaczone: " + nazwy.join(", "));
}

/** Contrast of texts inside an element (gradient-aware background, like 150-sowa). */
export const kontrast = loc => loc.evaluate(root => {
  const rgba = s => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; };
  const lum = ([r, g, b]) => { const f = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const tla = el => { const warstwy = []; for (let e = el; e; e = e.parentElement) { const st = getComputedStyle(e);
      const grad = st.backgroundImage.includes("gradient") ? (st.backgroundImage.match(/rgba?\([^)]+\)/g) ?? []).map(rgba) : [];
      if (grad.length && grad.every(g => g[3] >= 1)) return grad.map(g => g.slice(0, 3));
      const c = rgba(st.backgroundColor); if (c && c[3] > 0) { warstwy.push(c); if (c[3] >= 1) break; } }
    let w = [255, 255, 255]; for (const c of warstwy.reverse()) w = w.map((x, i) => c[i] * c[3] + x * (1 - c[3])); return [w]; };
  const wyniki = [];
  for (const el of root.querySelectorAll("*")) {
    const tekst = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(" ").trim();
    const pole = ["INPUT", "SELECT", "TEXTAREA"].includes(el.tagName) && !["checkbox", "hidden", "radio", "range"].includes(el.type);
    if (!tekst && !pole) continue;
    if (!el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) || el.getClientRects().length === 0) continue;
    if (el.closest("[disabled]")) continue;
    const st = getComputedStyle(el); const k = rgba(st.color); if (!k) continue;
    const r = Math.min(...tla(el).map(t => { const kol = k.slice(0, 3).map((x, i) => x * k[3] + t[i] * (1 - k[3]));
      const [l1, l2] = [lum(kol), lum(t)].sort((a, b) => b - a); return (l1 + 0.05) / (l2 + 0.05); }));
    wyniki.push({ r: +r.toFixed(2), t: (tekst || el.value || el.name || el.tagName).slice(0, 40), cls: el.className?.toString().slice(0, 40) });
  }
  wyniki.sort((a, b) => a.r - b.r);
  return { min: wyniki[0]?.r ?? null, ile: wyniki.length, slabe: wyniki.filter(w => w.r < 4.5).slice(0, 10) };
});

/** Items from compendia by name: [pack, name, changes]. Returns objects without _id. */
export const zKompendiow = (mg, lista) => mg.evaluate(async ([CORE, lista]) => {
  const brak = [], wynik = [];
  for (const [pack, nazwa, zmiany = {}, typ = null] of lista) {
    const p = game.packs.get(`${CORE}.${pack}`);
    const e = (await p.getIndex()).find(x => x.name === nazwa && (!typ || x.type === typ));
    if (!e) { brak.push(`${pack}: ${nazwa}`); continue; }
    const d = (await p.getDocument(e._id)).toObject(); delete d._id;
    wynik.push(foundry.utils.mergeObject(d, zmiany));
  }
  return { brak, wynik };
}, [CORE, lista]);

/** New actor owned by Gracz (gracz=true) or MG, attributes 3; returns id. */
export const nowyAktor = (mg, nazwa, typ = "postac", gracz = true, atr = {}) => mg.evaluate(async ([nazwa, typ, gracz, atr]) => {
  for (const a of game.actors.filter(a => a.name === nazwa)) await a.delete();
  const u = game.users.getName("Gracz");
  const at = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { wartosc: v, mod: 0 }]));
  const a = await Actor.create({ name: nazwa, type: typ, ownership: { default: 0, ...(gracz ? { [u.id]: 3 } : {}) },
    system: { atrybuty: at({ sila: 3, zrecznosc: 3, krzepa: 3, wola: 3, charyzma: 3, intuicja: 3, intelekt: 3, ...atr }) },
    prototypeToken: { actorLink: true, name: nazwa, width: 1, height: 1 } });
  return a.id;
}, [nazwa, typ, gracz, atr]);

/** Add items to an actor (as MG) and wait for the level items hook. */
export const dodajPrzedmioty = (mg, nazwa, obiekty, bezPytan = true) => mg.evaluate(async ([n, o, bezPytan]) => {
  await game.actors.getName(n).createEmbeddedDocuments("Item", o, bezPytan ? { eleoraBezPytan: true } : {});
}, [nazwa, obiekty, bezPytan]);

/** Scene for the suite with tokens; shown (not activated) on both pages. */
export async function scena(mg, gr, lista) {
  await mg.evaluate(async ([SCENA, lista]) => {
    let s = game.scenes.getName(SCENA);
    if (!s) s = await Scene.create({ name: SCENA, width: 1600, height: 1000, padding: 0, grid: { size: 100, type: 1 }, tokenVision: false, fog: { exploration: false } });
    for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete();
    await s.deleteEmbeddedDocuments("Region", s.regions.map(r => r.id));
    await s.deleteEmbeddedDocuments("Token", s.tokens.map(t => t.id));
    const dane = [];
    for (const [n, x, y] of lista) dane.push({ ...(await game.actors.getName(n).getTokenDocument()).toObject(), name: n, x: x * 100, y: y * 100, width: 1, height: 1, hidden: false });
    await s.createEmbeddedDocuments("Token", dane);
    await s.activate();
  }, [SCENA, lista]);
  for (const p of [mg, gr]) await p.waitForFunction(([S, n]) => canvas.ready && canvas.scene?.name === S && n.every(x => canvas.tokens.placeables.some(t => t.name === x && !t.destroyed)), [SCENA, lista.map(l => l[0])], { timeout: 40000 });
}

/** Click a grid cell on the map (left button). */
export async function klikPole(p, x, y) {
  await p.evaluate(() => canvas.pan({ x: 800, y: 500, scale: 0.6 })); await czekaj(800);
  const xy = await p.evaluate(([x, y]) => { const pt = canvas.grid.getCenterPoint({ i: y, j: x }); return canvas.clientCoordinatesFromCanvas(pt); }, [x, y]);
  await p.mouse.move(xy.x - 30, xy.y - 30); await p.mouse.move(xy.x, xy.y, { steps: 5 }); await czekaj(300);
  await p.mouse.click(xy.x, xy.y); await czekaj(900);
}
/** Regions on the current scene: kind, shapes, size in cells, tokens inside. */
export const regiony = p => p.evaluate(T => canvas.scene.regions.contents.map(r => {
  const sh = r.shapes.map(s => s.toObject ? s.toObject() : s);
  const xs = [], ys = [];
  for (const q of (r.polygons ?? [])) for (let i = 0; i < (q.points?.length ?? 0); i += 2) { xs.push(q.points[i]); ys.push(q.points[i + 1]); }
  const g = canvas.grid.size;
  return { id: r.id, name: r.name, rodzaj: r.flags[T]?.obszar?.rodzaj, ksztalty: sh.map(s => s.type), przypiety: canvas.scene.tokens.get(r.attachment?.token ?? "")?.name ?? null, srodek: xs.length ? [+(((Math.max(...xs) + Math.min(...xs)) / 2) / canvas.grid.size).toFixed(1), +(((Math.max(...ys) + Math.min(...ys)) / 2) / canvas.grid.size).toFixed(1)] : null,
    pola: xs.length ? [+((Math.max(...xs) - Math.min(...xs)) / g).toFixed(1), +((Math.max(...ys) - Math.min(...ys)) / g).toFixed(1)] : null, tokeny: [...r.tokens].map(t => t.name), flagi: r.flags[T]?.obszar ?? null };
}), T);
