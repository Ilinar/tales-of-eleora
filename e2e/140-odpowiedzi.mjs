// Zmiany według odpowiedzi graczy (docs/ODPOWIEDZI-GRACZY.md).
// Konta: Gamemaster i Gracz. Scena „T15 Odpowiedzi”, aktorzy z przedrostkiem „T15 ”. Ustawienia świata, które zmienia,
// wracają na koniec. Uruchomienie: node 140-odpowiedzi.mjs [wyrażenie z nazwą kroku]; NOWE=1 tworzy postacie od nowa.
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import { przegladarka, zaloguj, Raport, kosci, czekaj, az, li, klik, T, MOD, motyw } from "./pom.mjs";
import { esc, pokazScene, ustawMaxZdrowie, lapPowiadomienia, powiadomienia, ileWiadomosci, wiadomosciOd, kliknij, prawyKlik } from "./pomoc-131.mjs";
import { wynikKarty, odczytOkna, wiersz, zaznacz, zamknijTesty, zamknijOkna } from "./t8-pomoc.mjs";

const OUT = fileURLToPath(new URL("./out/", import.meta.url));
fs.mkdirSync(OUT, { recursive: true });

class R140 extends Raport {
  ok(nazwa, warunek, szczegoly = "") {
    this.wyniki.push({ nazwa, ok: !!warunek, szczegoly });
    const s = szczegoly ? " — " + (typeof szczegoly === "string" ? szczegoly : JSON.stringify(szczegoly)) : "";
    console.log(`${warunek ? "✔" : "✘"} ${nazwa}${s}`.slice(0, 1500));
  }
}
const R = new R140(), b = await przegladarka();
let [mg, gr] = await Promise.all([zaloguj(b, "Gamemaster"), zaloguj(b, "Gracz")]);
// Animacja żetonu Foundry (pixi) po usunięciu żetonu w trakcie ruchu: błąd Foundry, nie systemu.
const bledy = () => [...mg.bledy, ...gr.bledy].filter(t => !/AudioContext encountered an error/.test(t) && !/reading 'position'\)\s+at set y \(https?:\/\/[^/]+\/scripts\/pixi/.test(t));

const S = "T15 Odpowiedzi";
const WOJ = "T15 Wojownik", ALC = "T15 Alchemik", CYR = "T15 Cyrulik", WB = "T15 Władca", OPA = "T15 Opancerzony", STR = "T15 Strzelec";
const WA = "T15 Wilk A", WBB = "T15 Wilk B", WC = "T15 Wilk C", GRYF = "T15 Gryf", WILK = "T15 Wilk";
const POSTACIE = [WOJ, ALC, CYR, WB, OPA, STR];
const PIES = `Pies (${WB})`;

const krok = async (n, f) => {
  if (process.argv[2] && n !== "przygotuj" && n !== "sprzątanie" && !new RegExp(process.argv[2]).test(n)) return;
  console.log(`— ${n}`);
  const b0 = bledy().length;
  try { await Promise.race([f(), czekaj(150000).then(() => { throw new Error("limit 150 s"); })]); } catch (e) {
    R.ok(n, false, e.message.replace(/\u001b\[\d+m/g, "").slice(0, 600));
    const plik = n.replace(/[^\p{L}\d]+/gu, "-").slice(0, 40);
    await mg.screenshot({ path: OUT + `140-${plik}-mg.png` }).catch(() => {});
    await gr.screenshot({ path: OUT + `140-${plik}-gr.png` }).catch(() => {});
  }
  for (const p of [mg, gr]) { await zamknijTesty(p).catch(() => {}); await kosci(p, []).catch(() => {}); }
  for (const t of bledy().slice(b0)) console.log("  ! błąd konsoli w kroku: " + t.slice(0, 400).replace(/\n/g, " | "));
};

// ---------- pomocniki ----------
/** Aktor po nazwie: żeton na scenie (wilki są niepowiązane), inaczej aktor świata. */
const AKT = "return canvas.tokens?.placeables.find(t => t.name === n && !t.destroyed)?.actor ?? game.actors.getName(n);";
const stan = (p, n) => p.evaluate(([n, T, AKT]) => {
  const akt = new Function("n", AKT); const a = akt(n); if (!a) return null; const s = a.system, z = s.zdrowie;
  return { A: s.akcje?.wartosc, R: s.reakcje?.wartosc, fiz: z.fizyczne, obu: z.obuchowe, hp: z.value, max: z.max, stany: { ...(a.stany ?? {}) },
    krw: a.krwawienia?.length ?? 0, krwTury: (a.krwawienia ?? []).map(k => k.tury), umiera: !!a.getFlag(T, "umierajacy"), nieprz: !!a.maStan?.("nieprzytomnosc"),
    efekty: a.items.filter(i => i.type === "efekt").map(i => i.name), lzy: s.heroizm?.lzy, lzyZuzyte: s.heroizm?.lzyZuzyte,
    cele: (s.walka?.cele ?? []).map(c => `${c.nazwa}:${c.poziom}`), pancerz: s.pancerz?.wartosc, obrona: s.obrona?.wartosc };
}, [n, T, AKT]);
const okno = p => p.locator(".eleora-okno-testu").last();
const wierszeOkna = o => o.locator(".zrodla tbody tr").evaluateAll(l => l.map(tr => ({ n: tr.querySelector(".nazwa")?.firstChild?.textContent.trim() ?? "",
  opis: [...tr.querySelectorAll(".nazwa .opis, .premia")].map(e => e.textContent.trim()).filter(Boolean).join(", "), on: !!tr.querySelector("input[type=checkbox]")?.checked, v: tr.querySelector(".wartosc input")?.value ?? "" })));
const zamknijOkno = async p => { const o = okno(p); await o.locator("[data-action=close]").first().click().catch(() => {}); await o.waitFor({ state: "detached", timeout: 5000 }).catch(() => {}); };
/** Karta postaci na zakładce (otwiera, jeśli trzeba). */
async function otworz(p, n, zak) {
  const id = await p.evaluate(async n => { const a = game.actors.getName(n); await a.sheet.render(true); for (let i = 0; i < 40 && !a.sheet.rendered; i++) await new Promise(r => setTimeout(r, 100)); return a.sheet.id; }, n);
  const l = p.locator("#" + id); await l.waitFor();
  if (zak) { await l.locator(`.zakladki [data-zakladka=${zak}], [data-action=zakladka][data-zakladka=${zak}]`).first().click().catch(() => {}); await czekaj(350); }
  return l;
}
/** Klik pozycji listy akcji po nazwie. */
const komenda = (p, n, nazwa) => p.evaluate(async ([n, nazwa]) => {
  const a = game.actors.getName(n); if (!a.sheet.rendered) await a.sheet.render(true);
  for (let i = 0; i < 40 && !a.sheet.element?.querySelector(".ramka.zdolnosci"); i++) await new Promise(r => setTimeout(r, 100));
  const lista = [...a.sheet.element.querySelectorAll(".ramka.zdolnosci .zdolnosc button[data-akcja=zdolnosc]")];
  const tekst = b => { const c = b.cloneNode(true); c.querySelector(".koszt")?.remove(); return c.textContent.trim(); };
  const b = lista.find(b => tekst(b) === nazwa);
  if (!b) throw new Error(`brak „${nazwa}” na liście akcji ${n}: ${lista.map(tekst).join(", ")}`); b.click();
}, [n, nazwa]);
/** Zaznacz cele w podanej kolejności (pierwszy = pierwszy cel ataku) i poczekaj, aż game.user.targets się zgadza. */
async function celuj(p, ...nazwy) {
  const ok = await az(async () => {
    await p.evaluate(n => {
      for (const t of [...game.user.targets]) t.setTarget(false, { releaseOthers: false });
      for (const x of n) canvas.tokens.placeables.find(t => t.name === x && !t.destroyed)?.setTarget(true, { releaseOthers: false });
    }, nazwy);
    return p.evaluate(n => [...game.user.targets].filter(t => !t.destroyed).map(t => t.name).join("|") === n.join("|"), nazwy);
  }, 15000);
  if (!ok) throw new Error("cele nie zaznaczone: " + nazwy.join(", "));
}
/** Celowanie aktora na żeton (akcja Celowania, ile razy), potem Akcje z powrotem na 2. */
async function celowanie(p, n, cel, ile = 1) {
  await celuj(p, cel);
  for (let i = 0; i < ile; i++) await p.evaluate(n => game.actors.getName(n).celuj(), n);
  await p.evaluate(n => game.actors.getName(n).update({ "system.akcje.wartosc": 2 }), n);
}
/** Wyślij okno testu i zwróć id nowych wiadomości z kartą (czeka na `ile` kart). */
async function wyslij(p, ile = 1, ustaw = null) {
  const o = okno(p); await o.waitFor(); if (ustaw) await ustaw(o);
  const n = await ileWiadomosci(p);
  await o.locator("button[data-action=ok]").click();
  return az(async () => { const ids = await p.evaluate(([n, T]) => game.messages.contents.slice(n).filter(m => m.getFlag(T, "karta")).map(m => m.id), [n, T]); return ids.length >= ile && ids; }, 12000);
}
const flagi = (p, id) => p.evaluate(([id, T]) => game.messages.get(id)?.getFlag(T, "karta"), [id, T]);
const tekstWiad = (p, id) => p.evaluate(id => document.querySelector(`.chat-log [data-message-id="${id}"]`)?.innerText.replace(/\s+/g, " ").trim() ?? "", id);
/** MG klika „Bez obrony” na karcie ataku dla celu i (kości obrony 1). */
async function bezObrony(p, id, i = 0) {
  const sel = `[data-akcja=obrona][data-cel='${i}'][data-reakcja=brak]`;
  await li(p, id).locator(sel).first().waitFor({ state: "attached", timeout: 10000 });
  await kosci(p, [1]); await kliknij(li(p, id).locator(sel));
  const ok = await az(async () => !!(await flagi(p, id))?.atak?.cele?.[i]?.obrona, 10000);
  await kosci(p, []); if (!ok) throw new Error("obrona nie zapisała się");
}
/** Wiersz okna (nazwa zaczyna się od tekstu). */
const wierszOd = (w, t) => w.find(x => x.n.startsWith(t));
/** Zaznacz pozycję okna po początku nazwy. */
async function zaznaczOd(p, o, t, on = true) {
  const tr = o.locator("table.zrodla tr").filter({ has: p.locator("td.nazwa", { hasText: new RegExp(`^\\s*${esc(t)}`) }) }).first();
  const cb = tr.locator("td.cb input"); if (on) await cb.check(); else await cb.uncheck(); await czekaj(150);
}
const reset = (nazwy) => mg.evaluate(async ([nazwy, T, AKT]) => {
  const akt = new Function("n", AKT);
  for (const n of nazwy) {
    const a = akt(n); if (!a) continue;
    for (const f of ["umierajacy", "pamiec", "cofanie", "smiercWiezi"]) if (a.getFlag(T, f) !== undefined) await a.unsetFlag(T, f);
    await a.deleteEmbeddedDocuments("Item", a.items.filter(i => i.type === "efekt").map(i => i.id));
    for (let i = 0; i < 40 && a.effects.some(e => e.getFlag(T, "efekt")); i++) await new Promise(r => setTimeout(r, 100));
    if (a.effects.size) await a.deleteEmbeddedDocuments("ActiveEffect", a.effects.map(e => e.id));
    const best = a.type === "bestia";
    await a.update({ "system.zdrowie.fizyczne": 0, "system.zdrowie.obuchowe": 0, "system.zdrowie.magia": 0, "system.walka.cele": [],
      "system.akcje.wartosc": best ? a.system.akcje.max : 2, "system.reakcje.wartosc": best ? a.system.reakcje.max : 1, "system.walka.zamach": false });
  }
  for (const t of [...game.user.targets]) t.setTarget(false, { releaseOthers: false });
}, [nazwy, T, AKT]);

// ---------- przygotowanie ----------
let ustawienia = {};
await krok("przygotuj", async () => {
  for (const p of [mg, gr]) { await lapPowiadomienia(p); await p.evaluate(() => { Error.stackTraceLimit = 60; }); }
  ustawienia = await mg.evaluate(T => Object.fromEntries(["trybObrony", "tabelaRan", "nakladanieEfektow", "powtorzoneStartowe"].map(k => [k, game.settings.get(T, k)])), T);
  const jest = await mg.evaluate(([n, S]) => n.every(x => game.actors.getName(x)) && !!game.scenes.getName(S), [[...POSTACIE, PIES, GRYF, WILK], S]);
  if (process.env.NOWE || !jest) {
    const w = await mg.evaluate(async ([P, S, WOJ, ALC, CYR, WB, OPA, STR, GRYF, WILK, T]) => {
      for (const s of game.scenes.filter(s => s.name === S)) { for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete(); await s.delete(); }
      const ids = game.actors.filter(a => a.name.startsWith("T15 ") || /\(T15 [^)]*\)$/.test(a.name)).map(a => a.id);
      if (ids.length) await Actor.deleteDocuments(ids);
      const u = game.users.getName("Gracz").id;
      const at = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { wartosc: v, mod: 0 }]));
      const um = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { poziom: v }]));
      const z = async (pack, n, zmiany = {}) => {
        const p = game.packs.get(`tales-of-eleora-core.${pack}`); const e = (await p.getIndex()).find(x => x.name === n);
        if (!e) throw new Error(`brak „${n}” w ${pack}`); const d = (await p.getDocument(e._id)).toObject(); delete d._id; return foundry.utils.mergeObject(d, zmiany);
      };
      const postac = async (name, items, system = {}) => {
        const a = await Actor.create({ name, type: "postac", ownership: { default: 0, [u]: 3 },
          system: foundry.utils.mergeObject({ atrybuty: at({ sila: 3, zrecznosc: 3, krzepa: 3, wola: 3, charyzma: 2, intuicja: 3, intelekt: 3 }) }, system),
          prototypeToken: { actorLink: true, name, width: 1, height: 1 } });
        await a.createEmbeddedDocuments("Item", items, { eleoraBezPytan: true });
        return a;
      };
      await postac(WOJ, [await z("bron", "Miecz Dwuręczny", { system: { zalozona: true } }), await z("atuty", "Rzemiosło: Miecznik")], { umiejetnosci: um({ bronCiezka: 2 }) });
      await postac(ALC, [await z("plemiona", "Beregowie"), await z("archetypy", "Alchemik"), await z("archetypy", "Truciciel", { system: { poziom: 5 } }),
        await z("atuty", "Wychowanek Akademii: Akademia Wojenna w Żagwi"), await z("atuty", "Łzy Svara: Łza Szczęścia"),
        await z("przedmioty", "Łza Svara", { system: { ilosc: 3 } }), await z("bron", "Sztylet", { system: { zalozona: true } }),
        await z("receptury", "Petarda Wybuchowa", { system: { ilosc: 5 } }), await z("receptury", "Ognista Oliwa", { system: { ilosc: 3 } }),
        await z("receptury", "Pył Pieprzowy", { system: { ilosc: 3 } })]);
      await postac(CYR, [await z("atuty", "Rzemiosło: Cyrulik")], { umiejetnosci: um({ medycyna: 2 }) });
      await postac(WB, [await z("plemiona", "Turianie"), await z("archetypy", "Władca Bestii"), await z("archetypy", "Treser", { system: { poziom: 7 } }),
        await z("atuty", "Stado Nastrok")], { umiejetnosci: um({ zwierzeta: 5 }) });
      await postac(OPA, [await z("pancerze", "Karacena", { system: { zalozony: true } }), await z("atuty", "Rzemiosło: Garbarz"), await z("atuty", "Rzemiosło: Płatnerz")]);
      await postac(STR, [await z("bron", "Łuk Krótki", { system: { zalozona: true } }), await z("atuty", "Przyszpilenie")], { umiejetnosci: um({ bronLekka: 2 }) });
      const wilk = await z("bestiariusz", "Wilk", { name: WILK, ownership: { default: 0 }, folder: null }); wilk.prototypeToken = { ...wilk.prototypeToken, name: WILK, actorLink: false, width: 1, height: 1 };
      await Actor.create(wilk);
      const gryf = await z("bestiariusz", "Gryf", { name: GRYF, ownership: { default: 0 }, folder: null }); gryf.prototypeToken = { ...gryf.prototypeToken, name: GRYF, actorLink: true, width: 1, height: 1 };
      await Actor.create(gryf);
      await Scene.create({ name: S, width: 2000, height: 1400, padding: 0, grid: { size: 100, type: 1 }, tokenVision: false, fog: { exploration: false } });
      return { wersja: game.version, system: game.system.version, modul: game.modules.get("tales-of-eleora-core")?.active };
    }, ["T15 ", S, WOJ, ALC, CYR, WB, OPA, STR, GRYF, WILK, T]);
    R.info(JSON.stringify(w));
    // Towarzysz: Pies z Bestiariusza upuszczony na ramkę „Zwierzęcy Towarzysze”.
    await otworz(mg, WB, "archetyp");
    const uuid = await mg.evaluate(async () => (await game.packs.get("tales-of-eleora-core.bestiariusz").getIndex()).find(x => x.name === "Pies").uuid);
    await mg.evaluate(async ([n, uuid]) => {
      const a = game.actors.getName(n); const el = a.sheet.element.querySelector("[data-strefa=towarzysze]"); if (!el) throw new Error("brak ramki towarzyszy");
      const dt = new DataTransfer(); dt.setData("text/plain", JSON.stringify({ type: "Actor", uuid }));
      el.dispatchEvent(new DragEvent("dragover", { bubbles: true, cancelable: true, dataTransfer: dt }));
      el.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: dt }));
    }, [WB, uuid]);
    await az(() => mg.evaluate(n => !!game.actors.getName(n), PIES), 10000);
    await mg.evaluate(n => game.actors.getName(n).update({ [`ownership.${game.users.getName("Gracz").id}`]: 3 }), PIES);
    await zamknijOkna(mg);
  }
  // Scena: wilki obok siebie, każda postać ma swoje pole.
  await mg.evaluate(async ([S, lista]) => {
    const s = game.scenes.getName(S);
    for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete();
    await s.deleteEmbeddedDocuments("Token", s.tokens.map(t => t.id));
    await s.deleteEmbeddedDocuments("Region", s.regions.map(r => r.id));
    const dane = [];
    for (const [n, x, y, nazwa] of lista) dane.push({ ...(await game.actors.getName(n).getTokenDocument()).toObject(), name: nazwa ?? n, x: x * 100, y: y * 100, width: 1, height: 1, hidden: false });
    await s.createEmbeddedDocuments("Token", dane);
    await s.activate();
  }, [S, [[WOJ, 4, 4], [ALC, 4, 5], [WILK, 5, 4, WA], [WILK, 5, 5, WBB], [WILK, 9, 9, WC], [CYR, 1, 1], [WB, 1, 3], [PIES, 6, 3], [OPA, 1, 5], [STR, 1, 7], [GRYF, 2, 7]]]);
  for (const p of [mg, gr]) await pokazScene(p, S, [WOJ, WA, WBB, GRYF]);
  await mg.evaluate(async T => { await game.settings.set(T, "trybObrony", "sporny"); await game.settings.set(T, "tabelaRan", true); await game.settings.set(T, "nakladanieEfektow", "recznie"); }, T);
  await reset([...POSTACIE, PIES, GRYF, WA, WBB, WC]);
  const zd = await az(() => mg.evaluate(([ALC, WB]) => game.actors.getName(ALC).items.some(i => i.type === "zdolnosc" && i.name === "Nacięcie")
    && game.actors.getName(WB).items.some(i => i.type === "zdolnosc" && i.name === "Odsłonienie"), [ALC, WB]), 15000);
  const st = await stan(mg, ALC);
  R.ok("przygotowanie: postacie T15 (Alchemik ma Nacięcie i 3 Łzy, Władca ma Odsłonienie i Psa), wilki i Gryf na scenie", !!zd && st.lzy === 3
    && await mg.evaluate(([WB, P]) => game.actors.getName(WB).system.towarzysze.includes(game.actors.getName(P)?.uuid), [WB, PIES]), { zd, lzy: st.lzy });
});

// ---------- 1. Krwawienie i rany ----------
await krok("1.1–1.2 dwa Krwawienia i Zatamuj", async () => {
  await reset([CYR]);
  const k = await otworz(gr, CYR, "bitwa");
  const dodaj = k.locator("[data-action=krwawienieDodaj]").first();
  await dodaj.click(); await az(async () => (await stan(gr, CYR)).krw === 1); await dodaj.click();
  const s = await az(async () => { const x = await stan(gr, CYR); return x.krw === 2 && x; });
  await czekaj(500);
  const wpisy = await k.locator(".krwawienia li[data-krwawienie]").evaluateAll(l => l.map(e => e.innerText.replace(/\s+/g, " ")));
  R.ok("1.1 dwa osobne wpisy Krwawienia, każdy z własnym licznikiem tur", !!s && wpisy.length === 2 && wpisy.every(t => /tur/.test(t)) && s.krwTury.length === 2, { wpisy, s: s?.krwTury });
  await k.locator(".efekty-czasowe").screenshot({ path: OUT + "140-1-krwawienia.png" }).catch(() => {});
  const n = await ileWiadomosci(mg);
  await k.locator("[data-action=krwawienieZatamuj]").first().click();
  const po = await az(async () => { const x = await stan(gr, CYR); return x.krw === 0 && x; });
  const czat = await az(async () => (await wiadomosciOd(mg, n)).find(t => /zatamowane Krwawienia \(2\)/.test(t)));
  R.ok("1.2 „Zatamuj” zdejmuje oba Krwawienia naraz", !!po, await stan(gr, CYR));
  R.ok("1.2 czat pisze o zatamowaniu", !!czat, czat ?? await wiadomosciOd(mg, n));
});

await krok("1.3 Cyrulik: Trudność 1 spada do 0", async () => {
  await reset([CYR]);
  await gr.evaluate(n => game.actors.getName(n).ustawStan("krwawienie", 1), CYR);
  const otworzTest = async tr => {
    await gr.evaluate(n => { game.eleora.testy.testUmiejetnosci(game.actors.getName(n), "medycyna", { spor: false }); }, CYR);
    const o = okno(gr); await o.waitFor(); await czekaj(300);
    await o.locator("input[name=trudnosc]").fill(String(tr)); await o.locator("input[name=trudnosc]").dispatchEvent("input"); await czekaj(200);
    return o;
  };
  const bezTestu = o => o.locator("[data-bez-testu]").evaluate(e => !e.hidden && e.checkVisibility() ? e.textContent.trim() : "");
  let o = await otworzTest(1);
  const w = await wierszeOkna(o);
  const atut = wierszOd(w, "Rzemiosło: Cyrulik");
  R.ok("1.3 okno Medycyny ma pozycję atutu Rzemiosło: Cyrulik", !!atut, w.map(x => x.n));
  const przed = await bezTestu(o);
  await zaznaczOd(gr, o, "Rzemiosło: Cyrulik", true);
  const po = await bezTestu(o);
  R.ok("1.3 po zaznaczeniu atutu przy Trudności 1 okno pisze, że test nie jest potrzebny", !przed && /nie jest potrzebny|niepotrzebny|0/.test(po), { przed, po });
  await o.screenshot({ path: OUT + "140-1-cyrulik-tr1.png" }).catch(() => {});
  await zamknijOkno(gr);
  o = await otworzTest(2); await zaznaczOd(gr, o, "Rzemiosło: Cyrulik", true);
  const po2 = await bezTestu(o);
  R.ok("1.3 przy Trudności 2 tego napisu nie ma", !po2, po2);
  await zamknijOkno(gr);
  await reset([CYR]);
});

/** Postać dostaje obrażenia do `hp` Zdrowia, Krwawienie i „Zatamuj”; zwraca kartę rany. */
async function zatamujPrzy(hp) {
  await reset([CYR]);
  const max = await ustawMaxZdrowie(mg, CYR, 10);
  const n = await ileWiadomosci(mg);
  await mg.evaluate(([n, d]) => game.actors.getName(n).zadajObrazenia([{ typ: "fizyczne", typDocelowy: "fizyczne", wynik: d }], { zrodlo: "T15" }), [CYR, max - hp]);
  const s = await az(async () => { const x = await stan(mg, CYR); return x.hp === hp && x.umiera && x; }, 10000);
  const k = await otworz(gr, CYR, "bitwa");
  if ((await stan(gr, CYR)).krw < 2) { await k.locator("[data-action=krwawienieDodaj]").first().click(); await czekaj(600); }
  const s2 = await stan(mg, CYR);
  await k.locator("[data-action=krwawienieZatamuj]").first().click();
  const rana = await az(() => mg.evaluate(([n, T]) => { const m = game.messages.contents.slice(n).findLast(m => m.getFlag(T, "rana")); return m && { id: m.id, rana: m.getFlag(T, "rana"), rzuty: m.rolls.length }; }, [n, T]), 10000);
  const tekst = rana ? await tekstWiad(mg, rana.id) : "";
  return { s, s2, rana, tekst };
}
await krok("1.4 0 Zdrowia: nieprzytomna, krwawi, karta bez rany", async () => {
  const { s, s2, rana, tekst } = await zatamujPrzy(0);
  R.ok("1.4 przy 0 Zdrowia postać jest nieprzytomna i krwawi (umiera)", !!s && s.nieprz && s.krw >= 1, s ?? await stan(mg, CYR));
  R.ok("1.4 po „Zatamuj” karta rany pisze, że przeżyła bez trwałej rany", !!rana && rana.rana.wiersz === 0 && /bez trwałej rany|bez rany/i.test(tekst), { rana: rana?.rana, tekst });
  R.ok("1.4 karta rany nie rzuca na część ciała", !!rana && rana.rzuty === 0 && !rana.rana.miejsce, rana);
  if (rana) await li(mg, rana.id).screenshot({ path: OUT + "140-1-rana-0.png" }).catch(() => {});
  R.info(JSON.stringify({ przedZatamowaniem: s2 }));
});
await krok("1.5 −1 Zdrowia: wiersz 1", async () => {
  const { s, rana, tekst } = await zatamujPrzy(-1);
  R.ok("1.5 przy −1 Zdrowia karta rany pokazuje wiersz 1 tabeli", !!rana && rana.rana.wiersz === 1 && rana.rzuty === 1, { s, rana: rana?.rana, tekst });
  if (rana) await li(mg, rana.id).screenshot({ path: OUT + "140-1-rana-1.png" }).catch(() => {});
  await reset([CYR]);
});

// ---------- 2. Atak na kilka celów i Nacięcie ----------
const PIATKI = [6, ...Array(40).fill(5)]; // miejsce trafienia 6, potem same sukcesy bez krytyków
const opisKarty = k => k && { cel: k.atak?.cele?.map(c => c.nazwa), wyniki: k.wyniki?.length, dodatkowe: k.dodatkowe ?? 0, lzy: k.lzy ?? 0, kosciCelowania: k.atak?.kosciCelowania ?? 0, podtytul: k.podtytul };
await krok("2.1 Zamach na dwa wilki z Celowaniem na pierwszym", async () => {
  await reset([WOJ, WA, WBB]);
  await celowanie(mg, WOJ, WA, 2);
  await otworz(mg, WOJ, "bitwa");
  await komenda(mg, WOJ, "Zamach");
  await az(() => mg.evaluate(n => game.actors.getName(n).system.walka.zamach, WOJ), 8000);
  await celuj(mg, WA, WBB);
  await kosci(mg, PIATKI);
  await mg.evaluate(n => { const a = game.actors.getName(n); game.eleora.atak.atakuj(a, a.items.getName("Miecz Dwuręczny")); }, WOJ);
  await okno(mg).waitFor(); await czekaj(400);
  const w = await wierszeOkna(okno(mg));
  const cw = wierszOd(w, "Celowanie");
  R.ok("2.1 okno ataku ma Zamach i Celowanie 2 na pierwszym wilku", !!wierszOd(w, "Zamach") && cw?.v === "2", w.map(x => `${x.n}${x.opis ? " (" + x.opis + ")" : ""}=${x.v}${x.on ? "✓" : ""}`));
  const [id] = await wyslij(mg);
  await bezObrony(mg, id, 0); await bezObrony(mg, id, 1);
  const k = await flagi(mg, id), w0 = await wynikKarty(mg, id, 0), w1 = await wynikKarty(mg, id, 1);
  const tekst = await tekstWiad(mg, id);
  const kosciCel = k.atak.kosciCelowania;
  const pelne = k.wyniki.filter(x => x >= 4).length;
  R.info(JSON.stringify({ kart: opisKarty(k), w0: w0.wynik, w1: w1.wynik }));
  R.ok("2.1 pierwszy wilk: karta liczy całą pulę", w0.wynik?.trafienie && w0.wynik.przebicie === pelne - (w0.obrona?.sukcesy ?? 0), { pelne, w0: w0.wynik, obrona: w0.obrona?.sukcesy });
  R.ok("2.1 drugi wilk: karta pisze, że kości Celowania (2) się nie liczą, i podaje mniejszą liczbę sukcesów",
    kosciCel === 2 && new RegExp(`Kości Celowania \\(2\\) nie liczą się wobec tego celu.*Sukcesy wobec tego celu: ${pelne - 2}`).test(tekst), { kosciCel, tekst: tekst.slice(0, 900) });
  R.ok("2.1 trafienie i Przebicia drugiego wilka liczą się z mniejszej liczby", w1.wynik?.przebicie === pelne - 2 - (w1.obrona?.sukcesy ?? 0), { w1: w1.wynik, obrona: w1.obrona?.sukcesy });
  await li(mg, id).screenshot({ path: OUT + "140-2-zamach.png" }).catch(() => {});
});

/** Nacięcie Alchemika na oba wilki (Celowanie 1 na każdym). `ustaw`: zmiany w oknie. Zwraca {wiersze, uwaga, karty, przed, po}. */
async function naciecie({ ustaw = null, przedAtakiem = null } = {}) {
  await reset([ALC, WA, WBB]);
  await celowanie(gr, ALC, WA, 1); await celowanie(gr, ALC, WBB, 1);
  if (przedAtakiem) await przedAtakiem();
  const przed = await stan(gr, ALC);
  await celuj(gr, WA, WBB);
  await otworz(gr, ALC, "bitwa");
  await kosci(gr, PIATKI);
  await komenda(gr, ALC, "Nacięcie");
  const o = okno(gr); await o.waitFor(); await czekaj(300);
  const wiersze = await wierszeOkna(o);
  const uwaga = (await o.locator("p.uwaga").allInnerTexts()).join(" ");
  const ileOkien = await gr.locator(".eleora-okno-testu").count();
  const ids = await wyslij(gr, 2, ustaw);
  await czekaj(800);
  const oknaPo = await gr.locator(".eleora-okno-testu").count();
  const karty = [];
  for (const id of ids || []) karty.push({ id, k: await flagi(gr, id), t: await tekstWiad(gr, id) });
  const po = await az(async () => { const x = await stan(gr, ALC); return x.A === przed.A - 1 && x; }, 6000) || await stan(gr, ALC);
  return { wiersze, uwaga, karty, przed, po, ileOkien, oknaPo };
}
await krok("2.2 Nacięcie na dwa wilki", async () => {
  const r = await naciecie();
  R.info(JSON.stringify({ wiersze: r.wiersze.map(x => `${x.n}${x.opis ? " (" + x.opis + ")" : ""}=${x.v}${x.on ? "✓" : ""}`), uwaga: r.uwaga, karty: r.karty.map(k => opisKarty(k.k)) }));
  R.ok("2.2 jedno okno ataku (z uwagą o osobnym teście na każdy cel)", r.ileOkien === 1 && r.oknaPo === 0 && /osobny test Ataku na każdy cel \(2\)/.test(r.uwaga), { okna: [r.ileOkien, r.oknaPo], uwaga: r.uwaga });
  const cele = r.karty.map(k => k.k.atak.cele.map(c => c.nazwa).join(","));
  R.ok("2.2 dwie karty ataku, każda z jednym wilkiem", r.karty.length === 2 && cele.includes(WA) && cele.includes(WBB), cele);
  const celowanieKart = r.karty.map(k => /Celowanie/.test(k.t) || (k.k.wiersze ?? k.k.zrodla ?? []).some?.(w => /Celowanie/.test(w.nazwa ?? w.etykieta ?? "")));
  R.ok("2.2 każda karta liczy Celowanie swojego wilka (pula 1 kość większa niż bez Celowania)", r.karty.length === 2 && r.karty[0].k.wyniki.length === r.karty[1].k.wyniki.length,
    { kosci: r.karty.map(k => k.k.wyniki.length), celowanieKart, okno: wierszOd(r.wiersze, "Celowanie") });
  R.ok("2.2 schodzi jedna Akcja, a Celowanie znika z obu wilków", r.po.A === r.przed.A - 1 && r.po.cele.length === 0, { przed: [r.przed.A, r.przed.cele], po: [r.po.A, r.po.cele] });
  for (const k of r.karty) await li(gr, k.id).screenshot({ path: OUT + `140-2-naciecie-${k.k.atak.cele[0].nazwa.slice(-1)}.png` }).catch(() => {});
});
await krok("2.3 Nacięcie z jedną Inspiracją", async () => {
  const r = await naciecie({ przedAtakiem: () => gr.evaluate(n => game.actors.getName(n).ustawStan("inspiracja", 1), ALC) });
  const insp = wierszOd(r.wiersze, "Inspiracja");
  const k = r.karty.map(x => x.k.wyniki.length);
  R.ok("2.3 Inspiracja liczy się tylko w pierwszym rzucie (pierwsza karta ma 2 kości więcej)", !!insp && insp.on && r.karty.length === 2 && k[0] === k[1] + 2 && !(r.po.stany.inspiracja > 0),
    { insp, kosci: k, cele: r.karty.map(x => x.k.atak.cele[0].nazwa), stany: r.po.stany });
});
await krok("2.4 Nacięcie z Łzą Szczęścia", async () => {
  const r = await naciecie({ ustaw: o => zaznaczOd(gr, o, "Łzy Svara: Łza Szczęścia") });
  const lza = wierszOd(r.wiersze, "Łzy Svara: Łza Szczęścia");
  const d = r.karty.map(x => ({ cel: x.k.atak.cele[0].nazwa, dodatkowe: x.k.dodatkowe ?? 0, lzy: x.k.lzy ?? 0, lzaSzczescia: x.k.lzaSzczescia ?? null, t: /Łz/.test(x.t) }));
  R.ok("2.4 okno ma pozycję „Łzy Svara: Łza Szczęścia”", !!lza, r.wiersze.map(x => x.n));
  R.ok("2.4 schodzi jedna Łza", r.po.lzy === r.przed.lzy - 1, { przed: r.przed.lzy, po: r.po.lzy });
  R.ok("2.4 dodatkowe sukcesy (Wola + 1 = 4) ma tylko karta pierwszego wilka", d.length === 2 && d[0].cel === WA && d[0].dodatkowe === 4 && !d[1].dodatkowe, d);
  await mg.evaluate(n => game.actors.getName(n).update({ "system.heroizm.lzyZuzyte": 0 }), ALC);
});
await krok("2.5 Miecznik: przygotowana broń raz", async () => {
  await reset([WOJ, WA]);
  const k = await otworz(gr, WOJ, "postac");
  const idAtutu = await gr.evaluate(n => game.actors.getName(n).items.getName("Rzemiosło: Miecznik").id, WOJ);
  const pole = () => gr.evaluate(([n, id]) => game.actors.getName(n).items.get(id).system.sytuacja, [WOJ, idAtutu]);
  const przelacznik = k.locator(`[data-item-id="${idAtutu}"] [data-pole=sytuacja]`).first();
  const opisPrzel = await przelacznik.innerText().catch(() => "");
  await przelacznik.evaluate(e => e.click());
  R.ok("2.5 pole „przygotowaną bronią” przy atucie da się zaznaczyć", await az(pole, 6000), { opisPrzel });
  await celuj(mg, WA); await kosci(mg, PIATKI);
  await mg.evaluate(n => { const a = game.actors.getName(n); game.eleora.atak.atakuj(a, a.items.getName("Miecz Dwuręczny")); }, WOJ);
  await okno(mg).waitFor(); await czekaj(400);
  const w = await wierszeOkna(okno(mg));
  const poz = w.find(x => /Pierwsze trafienie przygotowaną bronią/.test(x.n + " " + x.opis));
  R.ok("2.5 okno ataku ma pozycję „Pierwsze trafienie przygotowaną bronią” (+1 obrażeń)", !!poz && poz.on && /\+1|1 obraż/.test(poz.n + poz.opis), { poz, w: w.map(x => `${x.n} (${x.opis})=${x.v}${x.on ? "✓" : ""}`) });
  const [id] = await wyslij(mg);
  await bezObrony(mg, id, 0);
  const wy = await wynikKarty(mg, id, 0);
  R.info(JSON.stringify({ obrazenia: wy.wynik?.obrazenia, efekty: wy.efekty }));
  const sel = "[data-akcja=obrazenia][data-cel='0']";
  await li(mg, id).locator(sel).first().waitFor({ state: "attached" }); await kliknij(li(mg, id).locator(sel));
  const odz = await az(async () => !(await pole()), 8000);
  R.ok("2.5 po „Zadaj obrażenia” pole przy atucie odznacza się samo", odz, { pole: await pole() });
  await kosci(mg, PIATKI);
  await mg.evaluate(n => { const a = game.actors.getName(n); game.eleora.atak.atakuj(a, a.items.getName("Miecz Dwuręczny")); }, WOJ);
  await okno(mg).waitFor(); await czekaj(400);
  const w2 = await wierszeOkna(okno(mg));
  R.ok("2.5 następny atak nie ma tej pozycji", !w2.some(x => /Pierwsze trafienie przygotowaną bronią/.test(x.n + " " + x.opis)), w2.map(x => x.n));
  await zamknijOkno(mg);
  await reset([WOJ, WA]);
});

// ---------- 3. Stany bez własnego czasu ----------
/** Przycisk akcji bestii przy cesze o tej nazwie (karta bestii). */
const akcjaBestii = (p, n, nazwa) => p.evaluate(async ([n, nazwa]) => {
  const a = game.actors.getName(n); if (!a.sheet.rendered) await a.sheet.render(true);
  for (let i = 0; i < 40 && !a.sheet.element?.querySelector(".lista-przedmiotow"); i++) await new Promise(r => setTimeout(r, 100));
  const li = [...a.sheet.element.querySelectorAll(".lista-przedmiotow li")].find(l => l.querySelector(".nazwa")?.textContent.trim() === nazwa);
  const b = li?.querySelector("button.akcja-bestii"); if (!b) throw new Error(`brak przycisku „${nazwa}” na karcie ${n}`); b.click();
}, [n, nazwa]);
const BEZ_KRYT = [6, 5, 5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]; // miejsce 6, dwa sukcesy
await krok("3.1 Przyszpilenie: Unieruchomienie do Wyzwolenia z Siłą z Przebić", async () => {
  await reset([STR, WA]);
  await otworz(gr, STR, "bitwa");
  await komenda(gr, STR, "Unieruchomienie");
  await czekaj(800);
  await celuj(gr, WA); await kosci(gr, BEZ_KRYT);
  await gr.evaluate(n => { const a = game.actors.getName(n); game.eleora.atak.atakuj(a, a.items.getName("Łuk Krótki")); }, STR);
  await okno(gr).waitFor(); await czekaj(400);
  const w = await wierszeOkna(okno(gr));
  R.ok("3.1 okno ataku ma pozycję „Przyszpilenie”", !!wierszOd(w, "Przyszpilenie"), w.map(x => `${x.n}=${x.v}${x.on ? "✓" : ""}`));
  const [id] = await wyslij(gr, 1, o => zaznaczOd(gr, o, "Przyszpilenie"));
  await bezObrony(mg, id, 0);
  const wy = await wynikKarty(mg, id, 0);
  const prz = wy.wynik?.przebicie;
  const btn = li(mg, id).locator("[data-akcja=stan][data-stan=unieruchomienie]").first();
  await btn.waitFor({ state: "attached", timeout: 10000 });
  const tip = await btn.getAttribute("data-tooltip");
  R.ok("3.1 przed kliknięciem „Nałóż: Unieruchomienie” napis podaje „do Wyzwolenia” i Siłę równą Przebiciom (z liczbą)",
    new RegExp(`do Wyzwolenia.*Siła Unieruchomienia ${prz} \\(Przebicia\\)`).test(tip ?? ""), { tip, przebicie: prz, tekstPrzycisku: await btn.innerText() });
  const n = await ileWiadomosci(mg);
  await kliknij(btn);
  const nap = li(mg, id).locator("[data-cofnij='atak:0:unieruchomienie']").first();
  await nap.waitFor({ state: "visible", timeout: 10000 });
  const napis = (await nap.innerText()).trim();
  const czat = await wiadomosciOd(mg, n);
  const s = await az(async () => { const x = await stan(mg, WA); return x.stany.unieruchomienie && x; });
  R.ok("3.1 po kliknięciu czat pisze to samo („do Wyzwolenia”, Siła z liczbą)", new RegExp(`do Wyzwolenia.*Siła Unieruchomienia ${prz} \\(Przebicia\\)`).test(napis), { napis, noweWiadomosci: czat });
  R.ok("3.1 wilk jest Unieruchomiony", !!s, await stan(mg, WA));
  await li(gr, id).screenshot({ path: OUT + "140-3-przyszpilenie.png" }).catch(() => {});
});
await krok("3.2 Gryf: Unieruchomienie z polem „Ile razy”", async () => {
  await reset([GRYF, STR]);
  await celuj(mg, STR);
  const n0 = await ileWiadomosci(mg);
  await akcjaBestii(mg, GRYF, "Unieruchomienie");
  const ram = await az(() => mg.evaluate(n => game.messages.contents.slice(n).findLast(m => document.querySelector(`.chat-log [data-message-id="${m.id}"] .eleora-nakladanie`))?.id, n0), 10000);
  if (!ram) throw new Error("brak wiadomości z ramką Unieruchomienia Gryfa");
  await kosci(mg, BEZ_KRYT);
  await mg.evaluate(n => { game.eleora.atak.atakuj(game.actors.getName(n), null); }, GRYF);
  const [id] = await wyslij(mg);
  await bezObrony(mg, id, 0);
  const prz = (await wynikKarty(mg, id, 0)).wynik?.przebicie;
  const r = li(mg, ram);
  const pole = r.locator(".ile-razy input").first();
  await pole.waitFor({ state: "attached", timeout: 8000 });
  await pole.fill(String(prz)); await pole.dispatchEvent("input"); await pole.dispatchEvent("change"); await czekaj(500);
  const opis = (await r.innerText()).replace(/\s+/g, " ");
  R.ok("3.2 napis w ramce podaje „do Wyzwolenia” i Siłę równą wpisanej liczbie Przebić", new RegExp(`do Wyzwolenia.*Siła Unieruchomienia ${prz} \\(Przebicia\\)`).test(opis), { przebicie: prz, opis: opis.slice(0, 700) });
  const n = await ileWiadomosci(mg);
  await kliknij(r.locator(".eleora-nakladanie button", { hasText: new RegExp(`^\\s*Nałóż: ${esc(STR)}( ✓)?\\s*$`) }));
  const s = await az(async () => { const x = await stan(mg, STR); return x.stany.unieruchomienie && x; }, 10000);
  const czat = await wiadomosciOd(mg, n);
  R.ok("3.2 po „Nałóż” Strzelec jest Unieruchomiony, czat podaje „do Wyzwolenia” i Siłę", !!s && czat.some(t => new RegExp(`do Wyzwolenia.*Siła Unieruchomienia ${prz}`).test(t)), { s: s?.stany, czat });
  await r.screenshot({ path: OUT + "140-3-gryf-ramka.png" }).catch(() => {});
});
await krok("3.3 dwie tury: Unieruchomienie nie znika", async () => {
  const przed = [await stan(mg, WA), await stan(mg, STR)].map(x => x.stany.unieruchomienie ?? 0);
  if (!przed[0] || !przed[1]) R.info("przed turami nie ma Unieruchomienia na obu: " + JSON.stringify(przed));
  await mg.evaluate(async ([S, nazwy]) => {
    const s = game.scenes.getName(S);
    for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete();
    const c = await Combat.create({ scene: s.id, active: true });
    await c.createEmbeddedDocuments("Combatant", nazwy.map((n, i) => { const t = s.tokens.find(t => t.name === n); return { tokenId: t.id, sceneId: s.id, actorId: t.actorId, initiative: 30 - i * 10 }; }));
    await c.startCombat();
  }, [S, [STR, WA, GRYF]]);
  for (let i = 0; i < 6; i++) {
    const r0 = await mg.evaluate(() => [game.combat.round, game.combat.turn]);
    await mg.evaluate(() => game.combat.nextTurn());
    await az(() => mg.evaluate(r0 => game.combat.round !== r0[0] || game.combat.turn !== r0[1], r0), 8000);
    await czekaj(500);
  }
  await czekaj(1500);
  const po = [await stan(mg, WA), await stan(mg, STR)].map(x => x.stany.unieruchomienie ?? 0);
  const runda = await mg.evaluate(() => game.combat.round);
  R.ok("3.3 po dwóch pełnych rundach Unieruchomienie nie znika samo (wilk i Strzelec)", po[0] > 0 && po[1] > 0, { przed, po, runda });
  await mg.evaluate(async S => { const s = game.scenes.getName(S); for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete(); }, S);
  await reset([STR, WA, GRYF]);
});

// ---------- 4. Łzy Svara ----------
/** Menu prawego przycisku na wiadomości (nagłówek karty): lista pozycji; z `tekst` klika pozycję. */
async function menuWiad(p, id, tekst = null) {
  const l = li(p, id); await l.scrollIntoViewIfNeeded();
  await l.locator("h3, header, .message-header").first().click({ button: "right" });
  const m = p.locator("#context-menu, .context-menu").last(); await m.waitFor({ timeout: 8000 }); await czekaj(250);
  const poz = (await m.locator("li.context-item").allInnerTexts()).map(x => x.trim());
  if (tekst) await m.locator("li.context-item", { hasText: tekst }).first().evaluate(e => e.click()); else await p.keyboard.press("Escape");
  await czekaj(400); return poz;
}
const lzy = (n, zuzyte) => mg.evaluate(([n, z]) => game.actors.getName(n).update({ "system.heroizm.lzyZuzyte": z }), [n, zuzyte]);
await krok("4.1 Wydaj Łzę Svara z menu karty testu", async () => {
  await reset([ALC]); await lzy(ALC, 0);
  await kosci(gr, [5, 5, 1, 1, 1, 1, 1, 1]);
  await gr.evaluate(n => { game.eleora.testy.testAtrybutu(game.actors.getName(n), "zrecznosc"); }, ALC);
  const [id] = await wyslij(gr);
  const k0 = await flagi(gr, id);
  const przed = await stan(gr, ALC);
  const poz = await menuWiad(gr, id, "Wydaj Łzę Svara");
  const k1 = await az(async () => { const k = await flagi(gr, id); return (k.lzy ?? 0) === 1 && k; }, 8000);
  const po = await stan(gr, ALC);
  const t = await tekstWiad(gr, id);
  R.ok("4.1 menu karty testu ma „Wydaj Łzę Svara (jak Kość Heroizmu)”", poz.some(x => /Wydaj Łzę Svara/.test(x)), poz);
  R.ok("4.1 test dostaje sukcesy Kości Heroizmu (Wola 3), karta pisze „Łzy Svara: 1”", !!k1 && (k1.dodatkowe ?? 0) === (k0.dodatkowe ?? 0) + 3 && /Łzy Svara: 1/.test(t), { przed: k0.dodatkowe, po: k1?.dodatkowe, t });
  R.ok("4.1 licznik Łez spada o 1", po.lzy === przed.lzy - 1, { przed: przed.lzy, po: po.lzy });
  const k = await otworz(gr, ALC, "bitwa");
  const licznik = await k.innerText().then(x => (x.match(/Łzy Svara[^\n]*\n?[^\n]*/) ?? [""])[0].replace(/\s+/g, " "));
  R.info("zakładka Bitwa: " + licznik);
  await li(gr, id).screenshot({ path: OUT + "140-4-lza-menu.png" }).catch(() => {});
  // Bez Łez pozycji nie ma.
  await lzy(ALC, 3); await czekaj(500);
  await kosci(gr, [5, 1, 1, 1, 1, 1]);
  await gr.evaluate(n => { game.eleora.testy.testAtrybutu(game.actors.getName(n), "zrecznosc"); }, ALC);
  const [id2] = await wyslij(gr);
  const poz2 = await menuWiad(gr, id2);
  R.ok("4.1 bez Łez tej pozycji w menu nie ma", (await stan(gr, ALC)).lzy === 0 && !poz2.some(x => /Wydaj Łzę/.test(x)), poz2);
  await lzy(ALC, 0);
});
await krok("4.2 Łza Szczęścia w teście, ataku i obronie", async () => {
  await reset([ALC, WA]); await lzy(ALC, 0);
  // Test
  await kosci(gr, [5, 1, 1, 1, 1, 1, 1, 1]);
  await gr.evaluate(n => { game.eleora.testy.testAtrybutu(game.actors.getName(n), "zrecznosc"); }, ALC);
  await okno(gr).waitFor(); await czekaj(300);
  const wt = await wierszeOkna(okno(gr));
  const przed = await stan(gr, ALC);
  const [id] = await wyslij(gr, 1, o => zaznaczOd(gr, o, "Łzy Svara: Łza Szczęścia"));
  const k = await flagi(gr, id), t = await tekstWiad(gr, id), po = await stan(gr, ALC);
  R.ok("4.2 okno testu ma pozycję „Łzy Svara: Łza Szczęścia”", !!wierszOd(wt, "Łzy Svara: Łza Szczęścia"), wt.map(x => x.n));
  R.ok("4.2 zaznaczona w teście wydaje Łzę i dodaje Wola + 1 = 4 sukcesy; karta pisze „Łzy Svara: 1”", po.lzy === przed.lzy - 1 && k.dodatkowe === 4 && /Łzy Svara: 1/.test(t), { lzy: [przed.lzy, po.lzy], dodatkowe: k.dodatkowe, t });
  await li(gr, id).screenshot({ path: OUT + "140-4-lza-test.png" }).catch(() => {});
  // Atak
  await celuj(gr, WA); await kosci(gr, PIATKI);
  await gr.evaluate(n => { const a = game.actors.getName(n); game.eleora.atak.atakuj(a, a.items.getName("Sztylet")); }, ALC);
  await okno(gr).waitFor(); await czekaj(300);
  const wa = await wierszeOkna(okno(gr));
  const p2 = await stan(gr, ALC);
  const [ida] = await wyslij(gr, 1, o => zaznaczOd(gr, o, "Łzy Svara: Łza Szczęścia"));
  const ka = await flagi(gr, ida), ta = await tekstWiad(gr, ida), p3 = await stan(gr, ALC);
  R.ok("4.2 okno ataku ma pozycję Łzy Szczęścia; zaznaczona wydaje Łzę i daje 4 sukcesy, karta „Łzy Svara: 1”", !!wierszOd(wa, "Łzy Svara: Łza Szczęścia") && p3.lzy === p2.lzy - 1 && ka.dodatkowe === 4 && /Łzy Svara: 1/.test(ta), { lzy: [p2.lzy, p3.lzy], dodatkowe: ka.dodatkowe, ta: ta.slice(0, 300) });
  // Obrona
  await lzy(ALC, 0); await czekaj(300);
  await kosci(gr, [5, 1, 1, 1, 1, 1, 1, 1]);
  await gr.evaluate(n => { game.eleora.atak.rzutObrony(game.actors.getName(n), "obrona"); }, ALC);
  await okno(gr).waitFor(); await czekaj(300);
  const wo = await wierszeOkna(okno(gr));
  const p4 = await stan(gr, ALC);
  const ido = await wyslij(gr, 1, o => zaznaczOd(gr, o, "Łzy Svara: Łza Szczęścia"));
  const ko = ido ? await flagi(gr, ido[0]) : null, to = ido ? await tekstWiad(gr, ido[0]) : "", p5 = await stan(gr, ALC);
  R.ok("4.2 okno obrony ma pozycję Łzy Szczęścia; zaznaczona wydaje Łzę i daje 4 sukcesy, karta „Łzy Svara: 1”", !!wierszOd(wo, "Łzy Svara: Łza Szczęścia") && p5.lzy === p4.lzy - 1 && ko?.dodatkowe === 4 && /Łzy Svara: 1/.test(to),
    { wiersze: wo.map(x => x.n), lzy: [p4.lzy, p5.lzy], dodatkowe: ko?.dodatkowe, to: to.slice(0, 300) });
  if (ido) await li(gr, ido[0]).screenshot({ path: OUT + "140-4-lza-obrona.png" }).catch(() => {});
  await lzy(ALC, 0);
});

// ---------- 5. Zwierzęcy Towarzysze ----------
/** Okno obrony wilka (MG): suma puli i wiersze; zamyka okno. */
async function obronaWilka(n) {
  await mg.evaluate(([n, AKT]) => { const akt = new Function("n", AKT); game.eleora.atak.rzutObrony(akt(n), "obrona"); }, [n, AKT]);
  const o = okno(mg); await o.waitFor(); await czekaj(400);
  const r = { suma: Number(await o.locator("[data-suma]").innerText()), w: await wierszeOkna(o) };
  await zamknijOkno(mg); return r;
}
/** Atak Psa na Wilka A z flanki (gracz), MG: bez obrony i „Nałóż: Odsłonienie”. */
async function atakPsa() {
  await gr.evaluate(n => game.actors.getName(n).update({ "system.akcje.wartosc": 2 }), PIES);
  await celuj(gr, WA); await kosci(gr, PIATKI);
  await gr.evaluate(n => { game.eleora.atak.atakuj(game.actors.getName(n), null); }, PIES);
  await okno(gr).waitFor(); await czekaj(300);
  const w = await wierszeOkna(okno(gr));
  const [id] = await wyslij(gr);
  await bezObrony(mg, id, 0);
  const btn = li(mg, id).locator(".eleora-nakladanie button, button", { hasText: /Odsłonienie|Nałóż: T15 Wilk A/ }).first();
  await btn.waitFor({ state: "attached", timeout: 10000 });
  const tekst = await tekstWiad(mg, id);
  await kliknij(btn); await czekaj(1200);
  return { id, w, tekst, przycisk: await btn.innerText().catch(() => "") };
}
await krok("5.1 Treser: Odsłonienie z flanki sumuje się", async () => {
  await reset([PIES, WA, WB]);
  const o0 = await obronaWilka(WA);
  const a1 = await atakPsa();
  const fl = a1.w.find(x => /Flanka|Pół flanka/.test(x.n) && x.on);
  R.ok("5.1 okno ataku Psa ma zaznaczoną flankę z mapy", !!fl, a1.w.map(x => `${x.n} (${x.opis})${x.on ? "✓" : ""}`));
  const e1 = await az(async () => { const s = await stan(mg, WA); return s.efekty.length >= 1 && s; }, 8000);
  const o1 = await obronaWilka(WA);
  R.ok("5.1 po pierwszym „Nałóż: Odsłonienie” wilk ma w oknie obrony 1 kość mniej", o1.suma === o0.suma - 1, { przed: o0.suma, po: o1.suma, efekty: e1?.efekty, przycisk: a1.przycisk, w: o1.w.map(x => `${x.n}=${x.v}`) });
  await li(mg, a1.id).screenshot({ path: OUT + "140-5-odslonienie.png" }).catch(() => {});
  const a2 = await atakPsa();
  await az(async () => (await stan(mg, WA)).efekty.length >= 2, 8000);
  const o2 = await obronaWilka(WA);
  R.ok("5.1 po drugim ataku wilk ma 2 kości mniej", o2.suma === o0.suma - 2, { przed: o0.suma, po: o2.suma, efekty: (await stan(mg, WA)).efekty, przycisk: a2.przycisk });
  await reset([PIES, WA]);
});
await krok("5.2 śmierć towarzysza: 5 Ogłuszających i test Woli", async () => {
  await reset([PIES, WB]);
  const n = await ileWiadomosci(mg);
  const max = (await stan(mg, PIES)).max;
  await mg.evaluate(([n, d]) => game.actors.getName(n).zadajObrazenia([{ typ: "fizyczne", typDocelowy: "fizyczne", wynik: d }], { zrodlo: "T15" }), [PIES, max + 10]);
  let m = await az(() => mg.evaluate(([n, T]) => { const m = game.messages.contents.slice(n).find(m => m.getFlag(T, "wiez")?.smierc); return m?.id; }, [n, T]), 5000);
  const poObrazeniach = await stan(mg, PIES);
  R.info("po obrażeniach (−10 Zdrowia): " + JSON.stringify({ hp: poObrazeniach.hp, umiera: poObrazeniach.umiera, wiezSmierc: !!m, czat: await wiadomosciOd(mg, n) }));
  // System: postać poniżej 0 krwawi i umiera; śmierć daje dopiero karta rany (wiersz 6) po zatamowaniu Krwawienia.
  let rana = null;
  if (!m) {
    await mg.evaluate(n => game.actors.getName(n).ustawStan("krwawienie", 0), PIES);
    rana = await az(() => mg.evaluate(([n, T]) => game.messages.contents.slice(n).findLast(m => m.getFlag(T, "rana"))?.getFlag(T, "rana"), [n, T]), 8000);
    m = await az(() => mg.evaluate(([n, T]) => { const m = game.messages.contents.slice(n).find(m => m.getFlag(T, "wiez")?.smierc); return m?.id; }, [n, T]), 8000);
  }
  const martwy = await mg.evaluate(n => game.actors.getName(n).statuses.has("martwy"), PIES);
  R.ok("5.2 Pies ginie (−10 Zdrowia, karta rany: wiersz 6, Śmierć) i czat ogłasza śmierć z Więzią", !!m && martwy, { martwy, rana, wiad: await wiadomosciOd(mg, n) });
  if (!m) return;
  const b5 = li(gr, m).locator(".eleora-nakladanie button", { hasText: `Zadaj 5 obrażeń Ogłuszających (więź): ${WB}` });
  const bw = li(gr, m).locator(".eleora-nakladanie button", { hasText: `Test Woli, trudność 3: ${WB}` });
  await az(async () => await b5.count() === 1 && await bw.count() === 1, 8000);
  const przyciski = await li(gr, m).locator(".eleora-nakladanie button").allInnerTexts();
  R.ok("5.2 przyciski: „Zadaj 5 obrażeń Ogłuszających (więź)” i „Test Woli, trudność 3”", await b5.count() === 1 && await bw.count() === 1, przyciski);
  // Nieuniknione: Władca dostaje Pancerz 3 na chwilę (premia), a i tak traci 5.
  await mg.evaluate(n => game.actors.getName(n).update({ "system.pancerz.mod": 3 }), WB);
  const s0 = await stan(mg, WB);
  if (await b5.count()) await b5.first().click();
  const s1 = await az(async () => { const x = await stan(mg, WB); return x.obu === s0.obu + 5 && x; }, 8000);
  R.ok("5.2 przycisk zadaje Władcy 5 nieuniknionych obrażeń Ogłuszających (mimo Pancerza 3)", !!s1 && s1.fiz === s0.fiz && s0.pancerz >= 3, { przed: s0, po: await stan(mg, WB) });
  let tr = null;
  if (await bw.count()) {
    await bw.first().click();
    const o = okno(gr); await o.waitFor(); tr = await o.locator("input[name=trudnosc]").inputValue();
    await zamknijOkno(gr);
  }
  R.ok("5.2 drugi przycisk otwiera test Woli o Trudności 3", tr === "3", { tr });
  await li(gr, m).screenshot({ path: OUT + "140-5-smierc.png" }).catch(() => {});
  await mg.evaluate(async n => { const a = game.actors.getName(n); await a.update({ "system.zdrowie.fizyczne": 0 }); if (a.statuses.has("martwy")) await a.toggleStatusEffect("martwy", { active: false }); }, PIES);
  await mg.evaluate(n => game.actors.getName(n).update({ "system.pancerz.mod": 0 }), WB);
  await reset([PIES, WB]);
});
await krok("5.3 Stado Nastrok w oknie obrony", async () => {
  await reset([WB]);
  await mg.evaluate(async ([S, nazwy, T]) => {
    const s = game.scenes.getName(S);
    for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete();
    const c = await Combat.create({ scene: s.id, active: true, [`flags.${T}.turaZaskoczenia`]: true });
    await c.createEmbeddedDocuments("Combatant", nazwy.map((n, i) => { const t = s.tokens.find(t => t.name === n); return { tokenId: t.id, sceneId: s.id, actorId: t.actorId, initiative: 30 - i * 10 }; }));
    await c.startCombat();
  }, [S, [WA, WB], T]);
  await gr.evaluate(n => { game.eleora.atak.rzutObrony(game.actors.getName(n), "obrona"); }, WB);
  const o = okno(gr); await o.waitFor(); await czekaj(400);
  const w = await wierszeOkna(o);
  const st = wierszOd(w, "Stado Nastrok");
  R.ok("5.3 w turze Zaskoczenia okno obrony Władcy ma pozycję Stada Nastrok z +2 kośćmi", !!st && st.v === "2", w.map(x => `${x.n}=${x.v}${x.on ? "✓" : ""}`));
  await o.screenshot({ path: OUT + "140-5-stado.png" }).catch(() => {});
  await zamknijOkno(gr);
  await mg.evaluate(async S => { const s = game.scenes.getName(S); for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete(); }, S);
});

// ---------- 6. Zbroje ----------
await krok("6.1 Karacena z Garbarzem i Płatnerzem", async () => {
  await reset([OPA, WA]);
  const k = await otworz(gr, OPA, "postac");
  const ids = await gr.evaluate(n => ["Rzemiosło: Garbarz", "Rzemiosło: Płatnerz"].map(x => game.actors.getName(n).items.getName(x).id), OPA);
  const pola = () => gr.evaluate(([n, ids]) => ids.map(id => !!game.actors.getName(n).items.get(id).system.sytuacja), [OPA, ids]);
  for (const [i, id] of ids.entries()) { await k.locator(`[data-item-id="${id}"] [data-pole=sytuacja]`).first().evaluate(e => e.click()); await az(async () => (await pola())[i], 6000); await czekaj(700); }
  R.ok("6.1 oba pola przygotowanej zbroi zaznaczone", await az(async () => (await pola()).every(Boolean), 6000), await pola());
  const pancerz = (await stan(mg, OPA)).pancerz;
  /** Wilk A atakuje Opancerzonego (same piątki), bez obrony, MG klika „Zadaj obrażenia”. */
  const trafienie = async () => {
    await celuj(mg, OPA); await kosci(mg, PIATKI);
    await mg.evaluate(([n, AKT]) => { const akt = new Function("n", AKT); game.eleora.atak.atakuj(akt(n), null); }, [WA, AKT]);
    const [id] = await wyslij(mg);
    await bezObrony(mg, id, 0);
    const w = await wynikKarty(mg, id, 0);
    const s0 = await stan(mg, OPA);
    const sel = "[data-akcja=obrazenia][data-cel='0']";
    await li(mg, id).locator(sel).first().waitFor({ state: "attached" }); await kliknij(li(mg, id).locator(sel));
    const s1 = await az(async () => { const x = await stan(mg, OPA); return x.fiz !== s0.fiz && x; }, 8000);
    return { id, o: w.wynik?.obrazenia?.[0], zadane: (s1?.fiz ?? s0.fiz) - s0.fiz };
  };
  const t1 = await trafienie();
  R.info(JSON.stringify({ pancerz, t1: t1.o, zadane: t1.zadane }));
  const odz = await az(async () => (await pola()).every(x => !x), 8000);
  R.ok("6.1 po pierwszym trafieniu oba pola odznaczają się same", odz, await pola());
  await reset([WA]);
  const t2 = await trafienie();
  R.info(JSON.stringify({ t2: t2.o, zadane: t2.zadane }));
  R.ok("6.1 pierwsze trafienie liczy Pancerz większy o 2 (następne o 2 obrażenia więcej)", t2.zadane - t1.zadane === 2 && t1.o?.surowe === t2.o?.surowe,
    { pierwsze: { zadane: t1.zadane, o: t1.o }, drugie: { zadane: t2.zadane, o: t2.o }, pancerz });
  await li(mg, t1.id).screenshot({ path: OUT + "140-6-karacena-1.png" }).catch(() => {});
  await reset([OPA, WA]);
});

// ---------- 7. Obszary alchemiczne ----------
/** Kliknij na mapie w środek pola (kolumna x, wiersz y). */
async function klikPole(p, x, y) {
  await p.evaluate(() => canvas.pan({ x: 800, y: 600, scale: 0.6 })); await czekaj(800);
  const xy = await p.evaluate(([x, y]) => { const pt = canvas.grid.getCenterPoint({ i: y, j: x }); return canvas.clientCoordinatesFromCanvas(pt); }, [x, y]);
  await p.mouse.move(xy.x - 30, xy.y - 30); await p.mouse.move(xy.x, xy.y, { steps: 5 }); await czekaj(300);
  await p.mouse.click(xy.x, xy.y); await czekaj(800);
}
const regiony = p => p.evaluate(T => canvas.scene.regions.contents.map(r => {
  const sh = r.shapes.map(s => s.toObject ? s.toObject() : s);
  const xs = [], ys = [];
  for (const p of (r.polygons ?? [])) for (let i = 0; i < (p.points?.length ?? 0); i += 2) { xs.push(p.points[i]); ys.push(p.points[i + 1]); }
  if (!xs.length) for (const s of sh) {
    if (s.type === "emanation" && s.base) { const b = s.base, w = b.width ?? 0, h = b.height ?? 0, rad = s.radius ?? 0; xs.push(b.x - rad, b.x + w + rad); ys.push(b.y - rad, b.y + h + rad); continue; }
    if (s.points?.length) for (let i = 0; i < s.points.length; i += 2) { xs.push(s.points[i]); ys.push(s.points[i + 1]); }
    else if (s.width !== undefined) { xs.push(s.x, s.x + s.width); ys.push(s.y, s.y + s.height); }
    else if (s.radius !== undefined) { xs.push(s.x - s.radius, s.x + s.radius); ys.push(s.y - s.radius, s.y + s.radius); }
  }
  const g = canvas.grid.size;
  return { id: r.id, name: r.name, rodzaj: r.flags[T]?.obszar?.rodzaj, strefy: r.flags[T]?.obszar?.strefy, ksztalty: sh.map(s => s.type),
    pola: xs.length ? [Math.round((Math.max(...xs) - Math.min(...xs)) / g), Math.round((Math.max(...ys) - Math.min(...ys)) / g)] : null, tokeny: [...r.tokens].map(t => t.name) };
}), T);
/** Alchemik (MG) rzuca preparat bez celu, klika „Połóż obszar”, czyta okienko, potwierdza i kładzie na polu (x, y). */
async function obszarZRzutu(nazwa, x, y) {
  await zamknijOkna(mg); // otwarte karty z wcześniejszych kroków zasłaniają mapę
  await mg.evaluate(async S => { const s = game.scenes.getName(S); await s.deleteEmbeddedDocuments("Region", s.regions.map(r => r.id)); }, S);
  await mg.evaluate(() => { for (const t of [...game.user.targets]) t.setTarget(false, { releaseOthers: false }); });
  await kosci(mg, [6, 6, 5, 5, 5, 5, 5, 5, 5]);
  const n = await ileWiadomosci(mg);
  await mg.evaluate(async ([n, r, MOD]) => { const a = game.actors.getName(n); const m = await import(MOD + "walka/preparaty.mjs"); await m.rzucPreparat(a, { receptura: a.items.getName(r), szybki: true }); }, [ALC, nazwa, MOD]);
  const id = await az(() => mg.evaluate(n => game.messages.contents.slice(n).findLast(m => document.querySelector(`.chat-log [data-message-id="${m.id}"] .eleora-obszar button`))?.id, n), 10000);
  if (!id) throw new Error(`brak przycisku „Połóż obszar” po rzucie ${nazwa}: ${JSON.stringify(await wiadomosciOd(mg, n))}`);
  await kosci(mg, []);
  await li(mg, id).locator(".eleora-obszar button").first().evaluate(e => e.click());
  const d = mg.locator(".application.dialog:not(.eleora-okno-testu)").last(); await d.waitFor(); await czekaj(400);
  const pola = await d.locator("input").evaluateAll(l => l.map(i => ({ t: (i.closest("label, .form-group")?.textContent ?? i.name).replace(/\s+/g, " ").trim(), n: i.name, v: i.value })));
  await d.screenshot({ path: OUT + `140-7-okienko-${nazwa.split(" ")[0]}.png` }).catch(() => {});
  const nW = await ileWiadomosci(mg);
  await d.locator("button[data-action=ok]").click(); await czekaj(700);
  await klikPole(mg, x, y);
  const r = await az(async () => (await regiony(mg))[0], 10000);
  await czekaj(1500);
  return { id, pola, r: (await regiony(mg))[0] ?? r, nW };
}
await krok("7.1 i 7.3 Petarda: strefy 5 × 5 i Akademia Wojenna w Żagwi", async () => {
  await reset([ALC, WA, WBB, WC]);
  // Wilk C dwa pola od Wilka A (strefa 3).
  await mg.evaluate(S => { const t = game.scenes.getName(S).tokens.find(t => t.name === "T15 Wilk C"); return t.update({ x: 700, y: 400 }, { animate: false }); }, S);
  await czekaj(800);
  const { pola, r, nW } = await obszarZRzutu("Petarda Wybuchowa", 5, 4);
  const strefy = pola.filter(p => /strefa/i.test(p.t + " " + p.n)).map(p => p.v);
  R.ok("7.1 okienko przed położeniem pokazuje strefy 0, 1 i 2 m", JSON.stringify(strefy) === '["0","1","2"]', pola);
  R.ok("7.1 obszar Petardy zajmuje 5 × 5 pól", JSON.stringify(r?.pola) === "[5,5]", r);
  const karta = await az(() => mg.evaluate(n => { const m = game.messages.contents.slice(n).findLast(m => /Strefa/.test(document.querySelector(`.chat-log [data-message-id="${m.id}"]`)?.innerText ?? "")); return m && { id: m.id, t: document.querySelector(`.chat-log [data-message-id="${m.id}"]`).innerText.replace(/\s+/g, " ") }; }, nW), 10000);
  const t = karta?.t ?? "";
  const wStrefie = (nr, n) => new RegExp(`Strefa ${nr}[^.]*?${esc(n)}`).test(t);
  R.ok("7.1 żeton na polu wybuchu w strefie 1, obok w strefie 2, dwa pola dalej w strefie 3", wStrefie(1, WA) && wStrefie(2, WBB) && wStrefie(3, WC), t.slice(0, 900));
  const btny = karta ? await li(mg, karta.id).locator("button").allInnerTexts() : [];
  R.ok("7.3 karta wybuchu ma „Zadaj 1 bez Pancerza” dla każdego wilka w obszarze", [WA, WBB, WC].every(n => btny.some(b => new RegExp(`Zadaj 1 bez Pancerza.*${esc(n)}`).test(b))), btny);
  if (karta) await li(mg, karta.id).screenshot({ path: OUT + "140-7-petarda-karta.png" }).catch(() => {});
  await mg.screenshot({ path: OUT + "140-7-petarda-mapa.png" }).catch(() => {});
  await mg.evaluate(S => { const t = game.scenes.getName(S).tokens.find(t => t.name === "T15 Wilk C"); return t.update({ x: 900, y: 900 }, { animate: false }); }, S);
});
await krok("7.2 Pył 5 × 5, Oliwa 3 × 3", async () => {
  const pyl = await obszarZRzutu("Pył Pieprzowy", 7, 7);
  R.ok("7.2 Pył zajmuje 5 × 5 pól", JSON.stringify(pyl.r?.pola) === "[5,5]", { r: pyl.r, okienko: pyl.pola });
  const ol = await obszarZRzutu("Ognista Oliwa", 7, 7);
  R.ok("7.2 Oliwa zajmuje 3 × 3 pola", JSON.stringify(ol.r?.pola) === "[3,3]", { r: ol.r, okienko: ol.pola });
  await mg.evaluate(async S => { const s = game.scenes.getName(S); await s.deleteEmbeddedDocuments("Region", s.regions.map(r => r.id)); }, S);
});

// ---------- 8. Zasada domowa w kreatorze ----------
const KR = "T15 Kreator";
/** Zamknij okna dialogowe (wybory plemienia, stanu), klikając domyślny przycisk, aż przez 1,5 s żadne się nie pojawi. */
async function dialogi(p) {
  const teksty = [];
  for (let i = 0; i < 6; i++) {
    const d = p.locator(".application.dialog:not(.eleora-okno-testu):not(:has(.eleora-okno-testu))").last();
    try { await d.waitFor({ timeout: i ? 2000 : 5000 }); } catch { break; }
    teksty.push((await d.innerText({ timeout: 2000 }).catch(() => "")).replace(/\s+/g, " ").slice(0, 200));
    const b = d.locator("button[data-action=ok], button[data-action=yes], footer button.default, footer button").first();
    await b.click({ timeout: 3000 }).catch(() => {}); await czekaj(900);
  }
  return teksty;
}
async function kreator(wlaczona) {
  await mg.evaluate(async ([T, v, KR]) => {
    await game.settings.set(T, "powtorzoneStartowe", v);
    for (const a of game.actors.filter(a => a.name === KR)) await a.delete();
    await Actor.create({ name: KR, type: "postac", ownership: { default: 0, [game.users.getName("Gracz").id]: 3 } });
  }, [T, wlaczona, KR]);
  await czekaj(800);
  const k = await otworz(gr, KR);
  await k.locator("[data-action=kreator]").first().click(); await czekaj(1000);
  const kr = gr.locator(".kreator-postaci"); await kr.waitFor();
  const krokK = async n => { await kr.locator(`.kreator-kroki [data-krok=${n}]`).click(); await czekaj(800); };
  const wybierz = async n => { await kr.locator(".kreator-tresc .lista-przedmiotow li", { hasText: n }).last().locator("button[data-action=wybierz]").click(); await czekaj(800); return dialogi(gr); };
  return { kr, krokK, wybierz };
}
const sys = () => gr.evaluate(n => { const a = game.actors.getName(n); return { etykieta: a.system.umiejetnosci.etykieta?.poziom, pd: a.system.pd.powtorzone ?? 0, items: a.items.map(i => `${i.type}:${i.name}`) }; }, KR);
await krok("8.1–8.3 zasada domowa włączona: wybór, PD w budżecie, zmiana plemienia", async () => {
  const { kr, krokK, wybierz } = await kreator(true);
  R.ok("8.1 MG włącza w ustawieniach „Zasada domowa: powtórzona umiejętność startowa”", await mg.evaluate(T => game.settings.get(T, "powtorzoneStartowe"), T) === true);
  await krokK("plemie"); const d1 = await wybierz("Leorianie");
  await krokK("stan"); const d2 = await wybierz("Szlachta");
  R.info(JSON.stringify({ dialogi: [d1, d2], sys: await sys() }));
  const pw = kr.locator("p.powtorzona");
  await az(async () => await pw.count() > 0, 6000);
  const tekst = (await pw.count()) ? (await pw.first().innerText()).replace(/\s+/g, " ") : "";
  const opcje = (await pw.count()) ? await pw.first().locator("select option").evaluateAll(l => l.map(o => [o.value, o.textContent.trim()])) : [];
  R.ok("8.2 kreator pyta, co wziąć zamiast powtórzenia: inną umiejętność Intelektu na poziomie 1 albo PD",
    /Etykieta/.test(tekst) && opcje.some(([v, t]) => v && /poziomie 1/.test(t)) && opcje.some(([v, t]) => !v && /PD/.test(t)), { tekst, opcje });
  await kr.screenshot({ path: OUT + "140-8-pytanie.png" }).catch(() => {});
  if (await pw.count()) {
    await pw.first().locator("select").selectOption(""); await pw.first().locator("button[data-action=powtorzona]").click(); await czekaj(1200);
  }
  const s1 = await sys();
  const budzet = (await kr.innerText()).replace(/\s+/g, " ");
  R.ok("8.2 wybór PD widać w budżecie jako „Za powtórzoną umiejętność startową”", s1.pd > 0 && /Za powtórzoną umiejętność startową/.test(budzet), { pd: s1.pd, fragment: (budzet.match(/.{0,60}Za powtórzoną.{0,30}/) ?? [""])[0] });
  await kr.screenshot({ path: OUT + "140-8-budzet.png" }).catch(() => {});
  await krokK("plemie"); const d3 = await wybierz("Kharowie");
  await krokK("stan");
  const s2 = await sys();
  const zostal = await kr.locator("p.powtorzona").count();
  const budzet2 = (await kr.innerText()).replace(/\s+/g, " ");
  R.ok("8.3 po zmianie plemienia wybór znika (bez pytania i bez PD w budżecie)", zostal === 0 && !s2.pd && !/Za powtórzoną umiejętność startową/.test(budzet2), { zostal, pd: s2.pd, d3 });
  await gr.evaluate(n => { for (const a of [...foundry.applications.instances.values()]) if (a.rendered && a.document?.name === n) a.close(); }, KR);
});
await krok("8.4 zasada domowa wyłączona: bez pytania, Etykieta 2", async () => {
  const { kr, krokK, wybierz } = await kreator(false);
  await krokK("plemie"); await wybierz("Leorianie");
  await krokK("stan"); await wybierz("Szlachta");
  await czekaj(800);
  const s = await sys();
  R.ok("8.4 kreator o nic nie pyta, postać ma Etykietę na poziomie 2", await kr.locator("p.powtorzona").count() === 0 && s.etykieta === 2, s);
  await gr.evaluate(n => { for (const a of [...foundry.applications.instances.values()]) if (a.rendered && a.document?.name === n) a.close(); }, KR);
  await mg.evaluate(KR => game.actors.getName(KR)?.delete(), KR);
});

// ---------- 9. Wygląd ----------
/** Kontrast tekstu i ucięte napisy (jak w 75-wyglad.mjs). */
const mierz = l => l.evaluate(root => {
  const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); const rgb = c => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); const d = ctx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const nad = (a, b) => a.slice(0, 3).map((v, i) => v * a[3] + b[i] * (1 - a[3])); const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const tlo = e => { const w = []; for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); const g = s.backgroundSize === "auto" && s.backgroundImage.match(/^linear-gradient\([^)]*?(rgba?\([^)]+\))/); if (g) w.push(rgb(g[1])); const c = rgb(s.backgroundColor); if (c[3]) w.push(c); if (c[3] > .99) break; } return w.reverse().reduce((a, c) => nad(c, a), [20, 20, 25]); };
  const zle = [], uciete = [];
  for (const e of root.querySelectorAll("*")) { if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue; const pole = e.matches("input:not([type=checkbox],[type=radio],[type=range]),select"); const t = pole ? e.value : [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(""); if (!t || e.matches("option,.fa-solid")) continue;
    const s = getComputedStyle(e), b = tlo(e), f = nad(rgb(s.color), b), [x, y] = [lum(f), lum(b)].sort((a, b) => b - a), k = (x + .05) / (y + .05); if (k < 3.5 && !e.closest("[disabled],.nieaktywny")) zle.push([t.slice(0, 30), +k.toFixed(1), e.className || e.tagName]);
    if (e.scrollWidth > e.clientWidth + 2 && s.overflowX !== "visible" && e.clientWidth && s.display !== "inline" && !e.matches("input[type=text]")) uciete.push([t.slice(0, 30), e.className || e.tagName]); }
  return { zle: [...new Map(zle.map(x => [x.join(), x])).values()].slice(0, 15), uciete: uciete.slice(0, 10) };
});
// Nagłówek wiadomości czatu (nadawca, czas) to wygląd Foundry, nie systemu.
const FOUNDRY = /message-sender|message-timestamp|message-metadata/;
async function ocen(nazwa, l, plik) {
  const w = await mierz(l);
  const systemu = w.zle.filter(x => !FOUNDRY.test(String(x[2])));
  await l.screenshot({ path: OUT + plik }).catch(() => {});
  R.ok(`9.1 ciemny motyw: ${nazwa} czytelne (kontrast ≥ 3,5, nic nie ucięte)`, !systemu.length && !w.uciete.length, { ...w, zrzut: OUT + plik });
}
await krok("9.1 ciemny motyw: Łza Szczęścia, karta rany przy 0, koniec Unieruchomienia", async () => {
  await motyw(gr, "dark"); await motyw(mg, "dark"); await czekaj(800);
  // Okno testu z pozycją Łzy Szczęścia.
  await lzy(ALC, 0);
  await gr.evaluate(n => { game.eleora.testy.testAtrybutu(game.actors.getName(n), "zrecznosc"); }, ALC);
  const o = okno(gr); await o.waitFor(); await czekaj(400);
  await ocen("okno testu z pozycją „Łzy Svara: Łza Szczęścia”", o, "140-9-dark-okno-lzy.png");
  await zamknijOkno(gr);
  // Karta rany przy 0 Zdrowia.
  const { rana } = await zatamujPrzy(0);
  if (!rana) throw new Error("brak karty rany");
  await li(gr, rana.id).scrollIntoViewIfNeeded().catch(() => {});
  await ocen("karta rany przy 0 Zdrowia", li(gr, rana.id), "140-9-dark-rana-0.png");
  await reset([CYR]);
  // Napis o końcu Unieruchomienia: wiadomość efektu (Gryf) i napis na karcie ataku (Przyszpilenie).
  const ids = await mg.evaluate(() => {
    const m = game.messages.contents.filter(m => /do Wyzwolenia/.test(m.content));
    const karta = game.messages.contents.findLast(m => document.querySelector(`.chat-log [data-message-id="${m.id}"] [data-cofnij$=":unieruchomienie"]`));
    return { efekt: m.at(-1)?.id ?? null, karta: karta?.id ?? null };
  });
  if (ids.efekt) { await li(gr, ids.efekt).scrollIntoViewIfNeeded().catch(() => {}); await ocen("wiadomość „ma teraz efekt Unieruchomienie … do Wyzwolenia”", li(gr, ids.efekt), "140-9-dark-unieruchomienie-czat.png"); }
  else R.ok("9.1 w czacie jest wiadomość o Unieruchomieniu „do Wyzwolenia” (uruchom najpierw kroki 3.x)", false);
  if (ids.karta) { await li(mg, ids.karta).scrollIntoViewIfNeeded().catch(() => {}); await ocen("napis „Nałożono: Unieruchomienie (do Wyzwolenia, …)” na karcie ataku (MG)", li(mg, ids.karta), "140-9-dark-unieruchomienie-karta.png"); }
  await motyw(gr, ""); await motyw(mg, "");
});

//@@DALEJ

// ---------- sprzątanie ----------
await krok("sprzątanie", async () => {
  await mg.evaluate(async ([T, u, S]) => {
    for (const [k, v] of Object.entries(u)) await game.settings.set(T, k, v);
    const s = game.scenes.getName(S); for (const c of game.combats.filter(c => c.scene?.id === s?.id)) await c.delete();
    await game.scenes.getName("Arena")?.activate();
  }, [T, ustawienia, S]);
  await motyw(mg, "").catch(() => {}); await motyw(gr, "").catch(() => {});
});
fs.writeFileSync(OUT + "140-bledy-" + (process.argv[2] ?? "wszystko").replace(/[^\w]+/g, "_").slice(0, 40) + ".txt", bledy().join("\n\n"));
R.ok("bez błędów w konsoli", !bledy().length, bledy().map(t => t.slice(0, 300)).slice(0, 8));
R.podsumuj(); await b.close(); process.exit(0);
