// Oddanie inicjatywy i poprawki czasu wolnego.
// MG i Gracz z mapą (scena „T21 Oddanie”, aktywowana na czas testu). Postacie i żetony „T21 …”.
// Uruchomienie: node 200-oddanie.mjs [wyrażenie kroku, np. "^(02|06)"]; NOWE=1 tworzy postacie od nowa.
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import { przegladarka, zaloguj, Raport, kosci, czekaj, az, li, T, motyw } from "./pom.mjs";
import { lapPowiadomienia, powiadomienia, prawyKlik } from "./pomoc-131.mjs";
import { kontrast, ile } from "./pomoc-160.mjs";

const OUT = fileURLToPath(new URL("./out/", import.meta.url));
fs.mkdirSync(OUT, { recursive: true });
class R200 extends Raport {
  ok(nazwa, warunek, szczegoly = "") {
    this.wyniki.push({ nazwa, ok: !!warunek, szczegoly });
    const s = szczegoly ? " — " + (typeof szczegoly === "string" ? szczegoly : JSON.stringify(szczegoly)) : "";
    console.log(`${warunek ? "✔" : "✘"} ${nazwa}${s}`.slice(0, 2400));
  }
}
const R = new R200(), b = await przegladarka();
const mg = await zaloguj(b, "Gamemaster");
// Gracz z mapą: bez mapy Foundry nie ma u niego game.combat (walka należy do oglądanej sceny), więc nie widzi walki.
const gr = await zaloguj(b, "Gracz");

const foundryPixi = t => /createScrollingText|PreciseText\.destroy|#animateFrame/.test(t) && !/systems\/tales-of-eleora/.test(t);
const filtr = t => !/AudioContext encountered an error/.test(t) && !foundryPixi(t);
const wszystkieBledy = [];

const S = "T21 Oddanie", P = "T21 ";
const N = k => P + k;
const A = N("A"), B = N("B"), C = N("C"), D = N("D"), X = N("X"), Y = N("Y"), BEST = N("Bestia"), Z = N("Pokonany"), U = N("Ukryty"), CI = N("Ciągły");
const POSTACIE = [A, B, C, D, X, Y, Z, U, CI];
const ZETONY = [[A, 2, 2], [B, 4, 2], [C, 6, 2], [D, 8, 2], [X, 2, 5], [Y, 4, 5], [BEST, 6, 5], [Z, 8, 5], [U, 10, 5]];

const krok = async (n, f) => {
  if (process.argv[2] && n !== "przygotuj" && n !== "sprzątanie" && !new RegExp(process.argv[2]).test(n)) return;
  console.log(`— ${n}`);
  const b0 = mg.bledy.length, g0 = gr.bledy.length;
  try { await Promise.race([f(), czekaj(200000).then(() => { throw new Error("limit 200 s"); })]); } catch (e) {
    R.ok(n, false, e.message.replace(/\u001b\[\d+m/g, "").slice(0, 900));
    const plik = n.replace(/[^\p{L}\d]+/gu, "-").slice(0, 40);
    await mg.screenshot({ path: OUT + `200-${plik}-mg-blad.png` }).catch(() => {});
    await gr.screenshot({ path: OUT + `200-${plik}-gracz-blad.png` }).catch(() => {});
  }
  for (const p of [mg, gr]) { await zamknijOkna(p).catch(() => {}); await kosci(p, []).catch(() => {}); }
  const nowe = [...mg.bledy.slice(b0), ...gr.bledy.slice(g0)].filter(filtr);
  for (const t of nowe) { wszystkieBledy.push(`[${n}] ${t}`); console.log("  ! błąd konsoli w kroku: " + t.slice(0, 700).replace(/\n/g, " | ")); }
};

// ---------- pomocniki ----------
const zamknijOkna = p => p.evaluate(async () => {
  for (const a of [...foundry.applications.instances.values()]) if (a.rendered && (a.element?.classList.contains("eleora-okno-testu") || /dialog/.test(a.element?.className ?? ""))) await a.close().catch(() => {});
});
const zamknijArkusze = p => p.evaluate(async () => { for (const a of [...foundry.applications.instances.values()]) if (a.rendered && (a.document?.documentName === "Actor" || a.document?.documentName === "Item")) await a.close().catch(() => {}); });
const AKT = "return game.actors.getName(n);";
/** Stan aktora świata (żetony są powiązane). */
const st = (n, p = mg) => p.evaluate(([n, T]) => {
  const a = game.actors.getName(n); const s = a.system;
  return { A: s.akcje?.wartosc, R: s.reakcje?.wartosc, fiz: s.zdrowie?.fizyczne, krw: a.krwawienia.map(k => `${k.poziom}/${k.tury}`).join(","),
    efekty: a.items.filter(i => i.type === "efekt").map(i => i.name) };
}, [n, T]);
const ustaw = (n, z) => mg.evaluate(([n, z]) => game.actors.getName(n).update(z), [n, z]);
/** Kolejka bieżącej walki: nazwy, numer tury, runda, bieżący, flagi oddania. */
const kol = (p = mg) => p.evaluate(T => {
  const c = game.combat; if (!c) return null;
  return { k: c.turns.map(x => x.name), tura: c.turn, runda: c.round, ma: c.combatant?.name ?? null,
    ini: Object.fromEntries(c.turns.map(x => [x.name, x.initiative])),
    flagi: Object.fromEntries(c.combatants.filter(x => x.getFlag(T, "oddanie")).map(x => [x.name, x.getFlag(T, "oddanie")])) };
}, T);
const pokaz = q => q ? `${q.k.map(n => n.replace(P, "")).join(",")} | tura ${q.ma?.replace(P, "")} r${q.runda}` : "brak walki";
const eqK = (q, lista) => q && JSON.stringify(q.k) === JSON.stringify(lista);

/** Zapis zdarzeń tur u MG (owinięte metody klasy walki; liczone = bez etapu „oddane”). */
const instrumentuj = () => mg.evaluate(T => {
  const K = CONFIG.Combat.documentClass;
  window.__zd ??= [];
  if (K.prototype.__t21) return;
  K.prototype.__t21 = true;
  for (const [m, z] of [["_onStartTurn", "start"], ["_onEndTurn", "koniec"]]) {
    const o = K.prototype[m];
    K.prototype[m] = async function (c, ctx) {
      const f = c?.getFlag?.(T, "oddanie"); const r = ctx?.round ?? this.round;
      window.__zd.push({ z, kto: c?.name, r, czeka: !!(f && Number(f.runda) === Number(r) && f.etap === "oddane") });
      return o.call(this, c, ctx);
    };
  }
  const o = K.prototype._onStartRound;
  K.prototype._onStartRound = async function (ctx) { window.__zd.push({ z: "runda", r: ctx?.round ?? this.round }); return o.call(this, ctx); };
}, T);
const zdarzeniaOd = async () => { await mg.evaluate(() => { window.__zd = []; }); };
const zdarzenia = () => mg.evaluate(() => window.__zd ?? []);
/** Liczba zdarzeń danej osoby: {start, koniec} liczone (bez czekających) w danej rundzie. */
const licz = (zd, kto, r = null) => ({
  start: zd.filter(e => e.z === "start" && e.kto === kto && !e.czeka && (r === null || e.r === r)).length,
  koniec: zd.filter(e => e.z === "koniec" && e.kto === kto && !e.czeka && (r === null || e.r === r)).length
});
const zdTekst = zd => zd.map(e => e.z === "runda" ? `R${e.r}` : `${e.z === "start" ? "S" : "K"}:${(e.kto ?? "").replace(P, "")}${e.czeka ? "(czeka)" : ""}`).join(" ");

/** Walka na scenie testu z inicjatywami; bestia dostaje drugą turę z hooka. `przed(c)` w przeglądarce MG przed startem. */
const walka = (lista, { ukryci = [], pokonani = [], zaskoczenie = false } = {}) => mg.evaluate(async ([S, lista, ukryci, pokonani, zaskoczenie, T]) => {
  const s = game.scenes.getName(S);
  for (const c of [...game.combats]) await c.delete();
  const c = await Combat.create({ scene: s.id, active: true });
  if (zaskoczenie) await c.setFlag(T, "turaZaskoczenia", true);
  await c.createEmbeddedDocuments("Combatant", lista.map(([n, ini]) => { const t = s.tokens.find(t => t.name === n); return { tokenId: t.id, sceneId: s.id, actorId: t.actorId, initiative: ini, hidden: ukryci.includes(n), defeated: pokonani.includes(n) }; }));
  const ile = lista.length + lista.filter(([n]) => (game.actors.getName(n)?.system?.bestia?.tury ?? 1) > 1).length;
  for (let i = 0; i < 60 && c.combatants.size < ile; i++) await new Promise(r => setTimeout(r, 100));
  await new Promise(r => setTimeout(r, 300));
  await c.startCombat();
  for (let i = 0; i < 30 && !c.started; i++) await new Promise(r => setTimeout(r, 100));
  await new Promise(r => setTimeout(r, 500));
  return { id: c.id, n: c.combatants.size };
}, [S, lista, ukryci, pokonani, zaskoczenie, T]);
const bezWalki = () => mg.evaluate(async () => { for (const c of [...game.combats]) await c.delete(); });
/** MG: następna tura / runda i czekanie, aż tura się zmieni i zdarzenia przejdą. */
async function dalej(co = "nextTurn") {
  const przed = await kol();
  await mg.evaluate(async co => { await game.combat[co](); }, co);
  await az(async () => { const q = await kol(); return q && (q.ma !== przed.ma || q.runda !== przed.runda || q.tura !== przed.tura); }, 8000);
  await czekaj(1500);
  return kol();
}
/** Reset postaci: efekty, stany, Krwawienia, obrażenia, pełne Akcje. */
const reset = nazwy => mg.evaluate(async ([nazwy, T]) => {
  for (const n of nazwy) {
    const a = game.actors.getName(n); if (!a) continue;
    for (const f of ["umierajacy", "pamiec", "cofanie"]) if (a.getFlag(T, f) !== undefined) await a.unsetFlag(T, f);
    await a.deleteEmbeddedDocuments("Item", a.items.filter(i => i.type === "efekt").map(i => i.id));
    for (let i = 0; i < 40 && a.effects.some(e => e.getFlag(T, "efekt")); i++) await new Promise(r => setTimeout(r, 100));
    if (a.effects.size) await a.deleteEmbeddedDocuments("ActiveEffect", a.effects.map(e => e.id));
    const best = a.type === "bestia";
    await a.update({ "system.zdrowie.fizyczne": 0, "system.zdrowie.obuchowe": 0, "system.akcje.wartosc": best ? a.system.akcje.max : 2, "system.reakcje.wartosc": best ? a.system.reakcje.max : 1 });
  }
}, [nazwy, T]);
const krwawienie = (n, tury = 3) => mg.evaluate(async ([n, tury]) => { await game.actors.getName(n).nalozKrwawienie({ poziom: 1, tury, bezAtutow: true }); }, [n, tury]);
const efektDoKonca = n => mg.evaluate(async n => {
  await game.actors.getName(n).createEmbeddedDocuments("Item", [{ name: "T21 Do końca tury", type: "efekt", system: { tury: 1, koniec: "turaCelu", swiezy: false, efekty: [{ rodzaj: "statystyka", cel: "obrona", wartosc: 1 }] } }]);
}, n);

/** Okno oddania (DialogV2 z klasą eleora-okno-testu i polem select[name=cel]). */
const oknoOddania = p => p.locator(".application.dialog:has(select[name=cel])").last();
/** Gracz (albo MG) klika „Oddanie inicjatywy” na liście akcji postaci. Zwraca, czy znalazł przycisk. */
async function klikOddanie(p, n) {
  const id = await p.evaluate(async n => { const a = game.actors.getName(n); await a.sheet.render(true); for (let i = 0; i < 50 && !a.sheet.rendered; i++) await new Promise(r => setTimeout(r, 100)); return a.sheet.id; }, n);
  const l = p.locator("#" + id); await l.waitFor();
  await czekaj(300);
  const ok = await l.evaluate(el => {
    const btn = [...el.querySelectorAll("[data-akcja=zdolnosc]")].find(b => /Oddanie inicjatywy/.test(b.textContent));
    if (!btn) return false; btn.click(); return true;
  });
  if (!ok) throw new Error(`na karcie ${n} nie ma przycisku „Oddanie inicjatywy”`);
  return ok;
}
/** Odczyt okna i wybór celu (po nazwie); `zatwierdz: false` zostawia okno. */
async function wybierzWOknie(p, cel, { zatwierdz = true } = {}) {
  const o = oknoOddania(p); await o.waitFor({ timeout: 8000 });
  const info = await o.evaluate(el => ({ tytul: el.querySelector(".window-title")?.textContent.trim(), opis: el.querySelector("p.uwaga")?.textContent.trim(),
    opcje: [...el.querySelectorAll("select[name=cel] option")].map(o => o.textContent.trim()) }));
  if (cel) await o.locator("select[name=cel]").selectOption({ label: cel });
  if (zatwierdz) { await o.locator("button[data-action=ok]").click(); await o.waitFor({ state: "detached", timeout: 5000 }).catch(() => {}); }
  return info;
}
/** Gracz oddaje inicjatywę postaci n za cel; czeka, aż tura przejdzie. */
async function oddaj(p, n, cel) {
  const przed = await kol();
  await klikOddanie(p, n);
  const info = await wybierzWOknie(p, cel);
  await az(async () => { const q = await kol(); return q && q.ma !== przed.ma; }, 8000);
  await czekaj(1500);
  return info;
}
/** MG: przycisk strzałki przy uczestniku w trackerze. */
const trackerMG = () => mg.evaluate(async () => { ui.sidebar.expand?.(); ui.sidebar.changeTab?.("combat", "primary"); await ui.combat.render({ force: true }); });
const przyciskiMG = () => mg.evaluate(() => [...document.querySelectorAll("#combat [data-combatant-id]")].map(l => ({ n: game.combat.combatants.get(l.dataset.combatantId)?.name,
  strzalka: l.querySelectorAll("button.eleora-oddanie").length, klepsydra: l.querySelector("i.eleora-oddanie")?.dataset.tooltip ?? null,
  nieprz: l.querySelectorAll("button.fa-user-clock").length })));
async function strzalkaMG(n) {
  await trackerMG(); await czekaj(400);
  const ok = await mg.evaluate(n => { const l = [...document.querySelectorAll("#combat [data-combatant-id]")].find(l => game.combat.combatants.get(l.dataset.combatantId)?.name === n);
    const b = l?.querySelector("button.eleora-oddanie"); if (!b) return false; b.click(); return true; }, n);
  if (!ok) throw new Error(`w trackerze MG nie ma strzałki przy ${n}`);
}
const klepsydraGracza = () => gr.evaluate(async () => { ui.sidebar.expand?.(); ui.sidebar.changeTab?.("combat", "primary"); await ui.combat?.render({ force: true }); await new Promise(r => setTimeout(r, 400));
  return [...document.querySelectorAll("#combat [data-combatant-id]")].map(l => [l.querySelector(".token-name, .name")?.textContent.trim().split("\n")[0], l.querySelector("i.eleora-oddanie")?.dataset.tooltip ?? null]); });
const wiadOd = async () => mg.evaluate(() => game.messages.size);
const tekstyOd = (n, p = mg) => p.evaluate(n => game.messages.contents.slice(n).map(m => m.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()), n);

// ---------- przygotowanie ----------
let ustawienia = null, uiGr = null;
await krok("przygotuj", async () => {
  for (const p of [mg, gr]) { await lapPowiadomienia(p); await p.evaluate(() => { Error.stackTraceLimit = 60; }); }
  ustawienia = await mg.evaluate(T => ({ tryb: game.settings.get(T, "trybInicjatywy"), stany: game.settings.get(T, "stanyNaKoniecTury"), domowa: game.settings.get(T, "zaskoczenieNaStart"),
    tracker: game.settings.get("core", "combatTrackerConfig"), ui: game.settings.get("core", "uiConfig"), scena: game.scenes.active?.id ?? null }), T);
  uiGr = await gr.evaluate(() => game.settings.get("core", "uiConfig"));
  R.info("ustawienia przed: " + JSON.stringify({ ...ustawienia, ui: undefined }));
  await mg.evaluate(async T => { await game.settings.set(T, "stanyNaKoniecTury", true); await game.settings.set(T, "zaskoczenieNaStart", false);
    await game.settings.set("core", "combatTrackerConfig", { ...game.settings.get("core", "combatTrackerConfig"), skipDefeated: false }); }, T);
  const jest = await mg.evaluate(n => n.every(x => game.actors.getName(x)), [...POSTACIE, BEST]);
  if (process.env.NOWE || !jest) {
    await mg.evaluate(async ([P, POSTACIE, BEST, A, B, CI]) => {
      const ids = game.actors.filter(a => a.name.startsWith(P)).map(a => a.id);
      if (ids.length) await Actor.deleteDocuments(ids);
      const at = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { wartosc: v, mod: 0 }]));
      const g1 = game.users.getName("Gracz");
      for (const name of POSTACIE) {
        const own = [A, B, CI].includes(name) ? { [g1.id]: 3 } : {};
        await Actor.create({ name, type: "postac", ownership: { default: 0, ...own },
          system: { atrybuty: at({ sila: 3, zrecznosc: 3, krzepa: 3, wola: 3, charyzma: 3, intuicja: 3, intelekt: 3 }), umiejetnosci: { wiedza: { poziom: 3 } } },
          prototypeToken: { actorLink: true, name } });
      }
      await Actor.create({ name: BEST, type: "bestia", ownership: { default: 0 },
        system: { atrybuty: at({ sila: 3, zrecznosc: 3, krzepa: 3, wola: 2, charyzma: 0, intuicja: 6, intelekt: 1 }) },
        prototypeToken: { actorLink: true, name: BEST } });
    }, [P, POSTACIE, BEST, A, B, CI]);
    await czekaj(1000);
  }
  R.ok("przygotowanie: bestia ma 2 tury w rundzie (Intuicja 6)", await mg.evaluate(n => game.actors.getName(n).system.bestia?.tury, BEST) === 2, await mg.evaluate(n => game.actors.getName(n).system.bestia, BEST));
  // Scena testu z powiązanymi żetonami, aktywowana (gracz bez mapy widzi walkę aktywnej sceny).
  await mg.evaluate(async ([S, ZETONY]) => {
    for (const c of [...game.combats]) await c.delete();
    for (const s of game.scenes.filter(s => s.name === S)) await s.delete();
    const s = await Scene.create({ name: S, width: 1400, height: 900, padding: 0, grid: { size: 100, type: 1 }, tokenVision: false, fog: { exploration: false } });
    const dane = [];
    for (const [n, x, y] of ZETONY) dane.push({ ...(await game.actors.getName(n).getTokenDocument()).toObject(), name: n, x: x * 100, y: y * 100, width: 1, height: 1, hidden: false, actorLink: true });
    await s.createEmbeddedDocuments("Token", dane);
    await s.activate();
  }, [S, ZETONY]);
  await mg.waitForFunction(([S, n]) => canvas.ready && canvas.scene?.name === S && n.every(x => canvas.tokens.placeables.some(t => t.name === x)), [S, ZETONY.map(z => z[0])], { timeout: 30000 });
  await instrumentuj();
  await reset([...POSTACIE, BEST]);
  const w = await gr.evaluate(n => n.map(x => [x, game.actors.getName(x)?.isOwner ?? null]), [A, B, C]);
  R.info("gracz widzi: " + JSON.stringify(w) + ", wersja " + await mg.evaluate(() => `${game.version} / ${game.system.version}`));
});

// ---------- 1–4 (i 5 w trybie roll20) ----------
async function podstawa(tryb, pref) {
  await mg.evaluate(([T, tryb]) => game.settings.set(T, "trybInicjatywy", tryb), [T, tryb]);
  await czekaj(500);
  await reset([A, B, C]);
  await walka([[A, 20], [B, 15], [C, 10]]);
  let q = await kol();
  R.ok(`${pref}1 start: kolejka A, B, C, tura A`, eqK(q, [A, B, C]) && q.ma === A, pokaz(q));
  await krwawienie(A); await efektDoKonca(A);
  await ustaw(A, { "system.akcje.wartosc": 1 }); await ustaw(B, { "system.akcje.wartosc": 9 });
  await zdarzeniaOd();
  const w0 = await wiadOd();
  const info = await oddaj(gr, A, B);
  R.ok(`${pref}1 okno gracza: tytuł „Oddanie inicjatywy”, lista B i C`, info.tytul === "Oddanie inicjatywy" && JSON.stringify(info.opcje) === JSON.stringify([B, C]), info);
  q = await kol();
  let sa = await st(A), sb = await st(B);
  const teksty = await tekstyOd(w0);
  R.ok(`${pref}1 kolejka B, A, C, turę ma B`, eqK(q, [B, A, C]) && q.ma === B, pokaz(q));
  R.ok(`${pref}1 Reakcja A spadła o 1 (1 → 0), Akcje A bez zmian (1)`, sa.R === 0 && sa.A === 1, sa);
  R.ok(`${pref}1 karta w czacie: „Reszta tury po: ${B}.”`, teksty.some(t => t.includes(`Reszta tury po: ${B}.`)), teksty);
  R.ok(`${pref}1 B ma odnowione Akcje (9 → 2)`, sb.A === 2, sb);
  await trackerMG();
  const kg = await klepsydraGracza(), km = await przyciskiMG();
  R.ok(`${pref}1 klepsydra przy A „Oddał inicjatywę: po ${B}” (gracz i MG)`, kg.some(([n, t]) => n?.includes(A) && t?.startsWith(`Oddał inicjatywę: po ${B}`)) && km.some(x => x.n === A && x.klepsydra?.startsWith(`Oddał inicjatywę: po ${B}`)), { gracz: kg, mg: km });
  R.ok(`${pref}2 przy oddaniu A nie dostał obrażeń z Krwawienia (fiz 0, Krwawienie 1/3)`, sa.fiz === 0 && sa.krw === "1/3", sa);
  R.ok(`${pref}3 efekt „do końca tury” nadal jest po oddaniu`, sa.efekty.includes("T21 Do końca tury"), sa.efekty);
  if (pref === "1.") await gr.screenshot({ path: OUT + "200-01-oddanie-gracz.png" });
  // Powrót A.
  await ustaw(A, { "system.akcje.wartosc": 7 });
  q = await dalej();
  sa = await st(A);
  R.ok(`${pref}2 po „następnej turze” wraca A`, q.ma === A, pokaz(q));
  R.ok(`${pref}2 A wraca bez odnowienia Akcji i Reakcji (A 7, R 0) i bez obrażeń`, sa.A === 7 && sa.R === 0 && sa.fiz === 0 && sa.krw === "1/3", sa);
  R.ok(`${pref}3 efekt „do końca tury” nadal jest przy powrocie`, sa.efekty.includes("T21 Do końca tury"), sa.efekty);
  q = await dalej();
  sa = await st(A);
  R.ok(`${pref}2 tura przechodzi z A na C: Krwawienie zadało 1 obrażenie raz (fiz 1, Krwawienie 1/2)`, q.ma === C && sa.fiz === 1 && sa.krw === "1/2", [pokaz(q), sa]);
  R.ok(`${pref}3 efekt „do końca tury” zniknął po dokończonej turze`, !sa.efekty.includes("T21 Do końca tury"), sa.efekty);
  // Nowa runda.
  await ustaw(A, { "system.akcje.wartosc": 0 });
  q = await dalej();
  sa = await st(A);
  const zd = await zdarzenia();
  R.ok(`${pref}4 nowa runda: kolejka A, B, C, turę ma A`, q.runda === 2 && eqK(q, [A, B, C]) && q.ma === A, pokaz(q));
  R.ok(`${pref}4 A ma odnowione Akcje (0 → 2) i Reakcję`, sa.A === 2 && sa.R === 1, sa);
  R.ok(`${pref}4 bez flagi oddania`, Object.keys(q.flagi).length === 0, q.flagi);
  await trackerMG();
  const km2 = await przyciskiMG(), kg2 = await klepsydraGracza();
  R.ok(`${pref}4 bez klepsydry (MG i gracz)`, km2.every(x => !x.klepsydra) && kg2.every(([, t]) => !t), { km2, kg2 });
  const lb = licz(zd, B, 1), la = licz(zd, A, 1), lc = licz(zd, C, 1);
  R.ok(`${pref}4 w rundzie 1: B, A i C mają po jednym liczonym początku i końcu tury`, [la, lb, lc].every(l => l.start <= 1 && l.koniec === 1) && lb.start === 1 && lc.start === 1, { A: la, B: lb, C: lc, zd: zdTekst(zd) });
  await bezWalki();
}
await krok("01–04 podręcznik", () => podstawa("podrecznik", "1."));
await krok("05 roll20", () => podstawa("roll20", "5."));

// ---------- 6: bestia z dwiema turami ----------
await krok("06 bestia", async () => {
  await mg.evaluate(T => game.settings.set(T, "trybInicjatywy", "podrecznik"), T);
  await reset([BEST, X, Y]);
  await walka([[BEST, 20], [X, 15], [Y, 5]]);
  let q = await kol();
  const druga = q.k.find(n => n !== BEST && n.includes(BEST));
  R.ok("6 start: kolejka bestia (20), X (15), druga tura (10), Y (5)", q.k.length === 4 && q.k[0] === BEST && q.k[1] === X && !!druga && q.k[2] === druga && q.k[3] === Y && q.ini[druga] === 10, [pokaz(q), q.ini]);
  await ustaw(BEST, { "system.akcje.wartosc": 0, "system.reakcje.wartosc": 1 });
  await zdarzeniaOd();
  await strzalkaMG(BEST);
  const info = await wybierzWOknie(mg, X, { zatwierdz: false });
  R.ok("6 w pierwszej turze bestii lista celów ma tylko X", JSON.stringify(info.opcje) === JSON.stringify([X]), info.opcje);
  await mg.screenshot({ path: OUT + "200-06-bestia-okno.png" });
  await oknoOddania(mg).locator("button[data-action=ok]").click();
  await az(async () => (await kol()).ma === X, 8000); await czekaj(1500);
  q = await kol();
  R.ok("6 po wyborze: kolejka X, bestia, druga tura, Y; turę ma X", JSON.stringify(q.k) === JSON.stringify([X, BEST, druga, Y]) && q.ma === X, pokaz(q));
  R.ok("6 druga tura nadal ma inicjatywę 10", q.ini[druga] === 10 && q.ini[BEST] === 20, q.ini);
  let sb = await st(BEST);
  R.ok("6 bestia zapłaciła Reakcję (1 → 0)", sb.R === 0, sb);
  q = await dalej();
  sb = await st(BEST);
  R.ok("6 powrót bestii: bez odnowienia Akcji (0)", q.ma === BEST && sb.A === 0, [pokaz(q), sb]);
  q = await dalej();
  sb = await st(BEST);
  R.ok("6 druga tura bestii odnawia Akcje (0 → 2) i Reakcje", q.ma === druga && sb.A === 2 && sb.R >= 1, [pokaz(q), sb]);
  const zd = await zdarzenia();
  const starty = zd.filter(e => e.z === "start" && e.kto?.includes(BEST) && !e.czeka).length;
  R.ok("6 każda tura bestii odnawia Akcje raz (od oddania: 1 liczony początek, druga tura)", starty === 1, zdTekst(zd));
  await bezWalki();
});

// ---------- 7: łańcuch ----------
await krok("07 łańcuch", async () => {
  await reset([BEST, X, Y]);
  await walka([[BEST, 20], [X, 15], [Y, 5]]);
  await strzalkaMG(BEST);
  await wybierzWOknie(mg, X);
  await az(async () => (await kol()).ma === X, 8000); await czekaj(1200);
  await powiadomienia(mg);
  await strzalkaMG(X);
  await czekaj(800);
  const okno = await oknoOddania(mg).count();
  const pw = await powiadomienia(mg);
  R.ok("7 bestia oddała za X: w turze X lista celów pusta („nie ma komu oddać inicjatywy”)", okno === 0 && pw.some(x => /nie ma komu oddać inicjatywy/.test(x)), { okno, pw });
  await zamknijOkna(mg);
  // Bez bestii: A za B, potem B za C.
  await reset([A, B, C]);
  await walka([[A, 20], [B, 15], [C, 10]]);
  await zdarzeniaOd();
  await oddaj(gr, A, B);
  await klikOddanie(gr, B);
  const info = await wybierzWOknie(gr, C);
  await az(async () => (await kol()).ma === C, 8000); await czekaj(1500);
  let q = await kol();
  R.ok("7 w turze B na liście nie ma A (jest tylko C)", JSON.stringify(info.opcje) === JSON.stringify([C]), info.opcje);
  R.ok("7 A za B, potem B za C: kolejka C, B, A, turę ma C", eqK(q, [C, B, A]) && q.ma === C, pokaz(q));
  q = await dalej(); const q2 = await dalej(); const q3 = await dalej();
  const zd = await zdarzenia();
  R.ok("7 dalej: B, potem A, potem nowa runda", q.ma === B && q2.ma === A && q3.runda === 2, [pokaz(q), pokaz(q2), pokaz(q3)]);
  const l = Object.fromEntries([A, B, C].map(n => [n, licz(zd, n, 1)]));
  R.ok("7 każdy ma w rundzie 1 jeden liczony początek i jeden koniec tury", Object.values(l).every(x => x.koniec === 1) && l[B].start === 1 && l[C].start === 1 && l[A].start === 0, { l, zd: zdTekst(zd) });
  await bezWalki();
});

// ---------- 8: usunięcie celu ----------
const odtworzZeton = n => mg.evaluate(async ([S, n, ZETONY]) => {
  const s = game.scenes.getName(S); if (s.tokens.find(t => t.name === n)) return;
  const [, x, y] = ZETONY.find(z => z[0] === n);
  await s.createEmbeddedDocuments("Token", [{ ...(await game.actors.getName(n).getTokenDocument()).toObject(), name: n, x: x * 100, y: y * 100, width: 1, height: 1, hidden: false, actorLink: true }]);
}, [S, n, ZETONY]);
const usunZeton = n => mg.evaluate(async ([S, n]) => { await game.scenes.getName(S).tokens.find(t => t.name === n)?.delete(); }, [S, n]);
await krok("08 usunięcie celu", async () => {
  await reset([A, B, C, D]);
  await walka([[A, 20], [B, 15], [C, 10], [D, 5]]);
  await oddaj(gr, A, C);
  let q = await kol();
  R.ok("8 A za C: kolejka B, C, A, D, tura B", eqK(q, [B, C, A, D]) && q.ma === B, pokaz(q));
  await zdarzeniaOd();
  await usunZeton(C);
  await az(async () => (await kol()).k.length === 3, 8000); await czekaj(1500);
  q = await kol();
  R.ok("8 MG usuwa żeton C w turze B: kolejka B, A, D, tura dalej u B", eqK(q, [B, A, D]) && q.ma === B, pokaz(q));
  await trackerMG();
  const km = await przyciskiMG();
  R.ok("8 klepsydra A po usunięciu C: „po B”", km.some(x => x.n === A && x.klepsydra?.startsWith(`Oddał inicjatywę: po ${B}`)), km);
  await ustaw(A, { "system.akcje.wartosc": 7 });
  q = await dalej();
  const sa = await st(A);
  R.ok("8 po „następnej turze” wraca A bez odnowienia Akcji (7)", q.ma === A && sa.A === 7, [pokaz(q), sa]);
  let zd = await zdarzenia();
  R.ok("8 zdarzenia: B koniec, A powrót bez liczonego początku", licz(zd, B).koniec === 1 && licz(zd, A).start === 0, zdTekst(zd));
  await bezWalki(); await odtworzZeton(C);
  await mg.waitForFunction(n => canvas.tokens.placeables.some(t => t.name === n && !t.destroyed), C, { timeout: 15000 });
  // Wariant: C usunięty we własnej turze.
  await reset([A, B, C, D]);
  await walka([[A, 20], [B, 15], [C, 10], [D, 5]]);
  await oddaj(gr, A, C);
  q = await dalej();
  R.ok("8b tura C (kolejka B, C, A, D)", q.ma === C && eqK(q, [B, C, A, D]), pokaz(q));
  await ustaw(A, { "system.akcje.wartosc": 7 }); await ustaw(D, { "system.akcje.wartosc": 9 });
  await zdarzeniaOd();
  await usunZeton(C);
  await az(async () => (await kol()).k.length === 3, 8000); await czekaj(2000);
  q = await kol();
  const sa2 = await st(A), sd = await st(D);
  zd = await zdarzenia();
  R.ok("8b C usunięty we własnej turze: turę dostaje A (kolejka B, A, D)", q.ma === A && eqK(q, [B, A, D]), pokaz(q));
  R.ok("8b A jako powrót: bez odnowienia Akcji (7), D nietknięty (9)", sa2.A === 7 && sd.A === 9, { A: sa2, D: sd });
  const starty = zd.filter(e => e.z === "start" && !e.czeka);
  R.ok("8b nikt nie ma drugiego początku tury", starty.length === 0, zdTekst(zd));
  q = await dalej();
  R.ok("8b dalej: D, z odnowieniem Akcji", q.ma === D && (await st(D)).A === 2, pokaz(q));
  await bezWalki(); await odtworzZeton(C);
  await mg.waitForFunction(n => canvas.tokens.placeables.some(t => t.name === n && !t.destroyed), C, { timeout: 15000 });
});

// ---------- 9: zmiana tury w czasie wyboru ----------
await krok("09 zmiana tury w czasie wyboru", async () => {
  await reset([A, B, C]);
  await walka([[A, 20], [B, 15], [C, 10]]);
  await powiadomienia(gr);
  await klikOddanie(gr, A);
  await oknoOddania(gr).waitFor();
  await klikOddanie(gr, A);
  await czekaj(1200);
  const ileOkien = await oknoOddania(gr).count();
  R.ok("9 drugie kliknięcie reakcji przy otwartym oknie nie otwiera drugiego okna", ileOkien === 1, ileOkien);
  await oknoOddania(gr).locator("select[name=cel]").selectOption({ label: C });
  let q = await dalej();
  R.ok("9 MG klika „następna tura” w czasie wyboru: tura B", q.ma === B, pokaz(q));
  // Arkusz po drugim kliknięciu leży nad oknem: klik przez DOM.
  await oknoOddania(gr).locator("button[data-action=ok]").evaluate(e => e.click());
  await czekaj(1500);
  q = await kol();
  const sa = await st(A), pw = await powiadomienia(gr);
  R.ok("9 gracz zatwierdza: ostrzeżenie", pw.some(x => /^warn: .*Jeśli tura przeszła na kogoś innego/.test(x)), pw);
  R.ok("9 Reakcja A zostaje (1), kolejka bez zmian (A, B, C, tura B)", sa.R === 1 && eqK(q, [A, B, C]) && q.ma === B && !Object.keys(q.flagi).length, [sa, pokaz(q), q.flagi]);
  await bezWalki();
});

// ---------- 10: następna runda w środku rundy ----------
await krok("10 następna runda w środku", async () => {
  await reset([A, B, C, D]);
  await walka([[A, 20], [B, 15], [C, 10], [D, 5]]);
  await oddaj(gr, A, C);
  let q = await kol();
  R.ok("10 kolejka B, C, A, D, tura B", eqK(q, [B, C, A, D]) && q.ma === B, pokaz(q));
  await krwawienie(A); await krwawienie(C);
  await ustaw(A, { "system.akcje.wartosc": 0 });
  await zdarzeniaOd();
  const w0 = await wiadOd();
  q = await dalej("nextRound");
  await czekaj(1500);
  const sa = await st(A), sc = await st(C), zd = await zdarzenia(), teksty = await tekstyOd(w0);
  const la = licz(zd, A, 1), lc = licz(zd, C, 1);
  R.ok("10 C i A mają w rundzie po jednym końcu tury (zdarzenia)", la.koniec === 1 && lc.koniec === 1, { A: la, C: lc, zd: zdTekst(zd) });
  R.ok("10 na postaciach: A i C po 1 obrażeniu z Krwawienia (Krwawienie 1/2)", sa.fiz === 1 && sc.fiz === 1 && sa.krw === "1/2" && sc.krw === "1/2", { A: sa, C: sc });
  const krwA = teksty.filter(t => t.includes(A) && /Krwawienie/.test(t)).length, krwC = teksty.filter(t => t.includes(C) && /Krwawienie/.test(t)).length;
  R.ok("10 w czacie po jednym wpisie Krwawienia dla A i C", krwA === 1 && krwC === 1, { krwA, krwC, teksty });
  R.ok("10 w nowej rundzie turę ma A (kolejka A, B, C, D), Akcje A odnowione", q.runda === 2 && q.ma === A && eqK(q, [A, B, C, D]) && sa.A === 2, [pokaz(q), sa]);
  await bezWalki();
});

// ---------- 11: pomijaj pokonanych ----------
await krok("11 pomijaj pokonanych", async () => {
  await mg.evaluate(() => game.settings.set("core", "combatTrackerConfig", { ...game.settings.get("core", "combatTrackerConfig"), skipDefeated: true }));
  await reset([Z, A, B, C]);
  await walka([[Z, 25], [A, 20], [B, 15], [C, 10]], { pokonani: [Z] });
  let q = await kol();
  // Foundry v14 startCombat zawsze daje turę 0 (bez pomijania pokonanych); MG przechodzi dalej.
  R.info("11 start: " + pokaz(q));
  if (q.ma === Z) q = await dalej();
  R.ok("11 „następna tura” pomija pokonanego: turę ma A", q.ma === A, pokaz(q));
  await oddaj(gr, A, C);
  q = await kol();
  R.ok("11 A za ostatnią postać (C): kolejka Pokonany, B, C, A, tura B", eqK(q, [Z, B, C, A]) && q.ma === B, pokaz(q));
  q = await dalej("nextRound");
  R.ok("11 po „następnej rundzie” turę ma A (pierwszy niepokonany w zwykłej kolejce)", q.runda === 2 && q.ma === A && eqK(q, [Z, A, B, C]), pokaz(q));
  // Wariant: rundę kończy zwykła „następna tura” z ostatniego.
  await reset([Z, A, B, C]);
  await walka([[Z, 25], [A, 20], [B, 15], [C, 10]], { pokonani: [Z] });
  if ((await kol()).ma === Z) await dalej();
  await oddaj(gr, A, C);
  await dalej(); await dalej();
  q = await dalej();
  R.ok("11b „następna tura” z ostatniego (A po oddaniu): nowa runda, turę ma A", q.runda === 2 && q.ma === A, pokaz(q));
  await mg.evaluate(() => game.settings.set("core", "combatTrackerConfig", { ...game.settings.get("core", "combatTrackerConfig"), skipDefeated: false }));
  await bezWalki();
});

// ---------- 12: przycisk MG ----------
await krok("12 przycisk MG", async () => {
  await reset([A, B, C]);
  await walka([[A, 20], [B, 15], [C, 10]]);
  await trackerMG(); await czekaj(400);
  const km = await przyciskiMG();
  R.ok("12 strzałka MG tylko przy bieżącym uczestniku (A)", km.filter(x => x.strzalka).map(x => x.n).join() === A && km.find(x => x.n === A)?.strzalka === 1, km);
  await mg.screenshot({ path: OUT + "200-12-tracker-mg.png" });
  await ustaw(B, { "system.akcje.wartosc": 9 });
  const w0 = await wiadOd();
  await strzalkaMG(A);
  const info = await wybierzWOknie(mg, B);
  await az(async () => (await kol()).ma === B, 8000); await czekaj(1500);
  const q = await kol(), sa = await st(A), sb = await st(B), teksty = await tekstyOd(w0);
  R.ok("12 okno MG: B i C", JSON.stringify(info.opcje) === JSON.stringify([B, C]), info.opcje);
  R.ok("12 jak w punkcie 1: Reakcja A 0, karta „Reszta tury po: B.”, kolejka B, A, C, B odnowione", sa.R === 0 && teksty.some(t => t.includes(`Reszta tury po: ${B}.`)) && eqK(q, [B, A, C]) && q.ma === B && sb.A === 2, [sa, pokaz(q), sb.A, teksty]);
  await trackerMG(); await czekaj(300);
  const km2 = await przyciskiMG();
  R.ok("12 po oddaniu strzałka przechodzi na B", km2.filter(x => x.strzalka).map(x => x.n).join() === B, km2);
  await bezWalki();
});

// ---------- 13: cofnięcie przez MG ----------
await krok("13 cofnięcie przez MG", async () => {
  await reset([A, B, C]);
  await walka([[A, 20], [B, 15], [C, 10]]);
  await oddaj(gr, A, C);
  await krwawienie(A); await krwawienie(B);
  await ustaw(A, { "system.akcje.wartosc": 1 });
  let q = await kol();
  R.ok("13 A za C, tura B", eqK(q, [B, C, A]) && q.ma === B, pokaz(q));
  await zdarzeniaOd();
  await trackerMG(); await czekaj(400);
  const ok = await mg.evaluate(n => { const l = [...document.querySelectorAll("#combat [data-combatant-id]")].find(l => game.combat.combatants.get(l.dataset.combatantId)?.name === n);
    const i = l?.querySelector("i.eleora-oddanie"); if (!i) return false; i.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, button: 2 })); return true; }, A);
  R.ok("13 klepsydra A jest w trackerze MG", ok);
  await az(async () => (await kol()).ma === A, 8000); await czekaj(1500);
  q = await kol();
  const sa = await st(A), sb = await st(B), zd = await zdarzenia();
  R.ok("13 A wraca na swoje miejsce (A, B, C) i dostaje turę, bez flagi", eqK(q, [A, B, C]) && q.ma === A && !Object.keys(q.flagi).length, [pokaz(q), q.flagi]);
  R.ok("13 A bez odnowienia Akcji (1)", sa.A === 1, sa);
  R.ok("13 nikt nie dostaje obrażeń z Krwawienia (A i B: fiz 0, Krwawienie 1/3)", sa.fiz === 0 && sb.fiz === 0 && sa.krw === "1/3" && sb.krw === "1/3", { A: sa, B: sb });
  R.ok("13 brak zdarzeń tur przy cofnięciu", zd.filter(e => e.z !== "runda").length === 0, zdTekst(zd));
  await bezWalki();
});

// ---------- 14: poza turą, ostatni, ukryci ----------
await krok("14 poza turą, ostatni, ukryci", async () => {
  await reset([A, B, C, U]);
  await walka([[A, 20], [B, 15], [C, 10]]);
  await dalej();
  await powiadomienia(gr);
  await klikOddanie(gr, A);
  await czekaj(1000);
  const okno = await oknoOddania(gr).count(), pw = await powiadomienia(gr), sa = await st(A);
  R.ok("14 poza swoją turą: tylko ostrzeżenie, Reakcja zostaje", okno === 0 && pw.some(x => /^warn: Inicjatywę oddajesz w swojej turze/.test(x)) && sa.R === 1, { okno, pw, sa });
  await dalej();
  await powiadomienia(mg);
  await strzalkaMG(C);
  await czekaj(800);
  const pw2 = await powiadomienia(mg), okno2 = await oknoOddania(mg).count(), sc = await st(C);
  R.ok("14 ostatni w rundzie: „nie ma komu oddać inicjatywy”, Reakcja zostaje", okno2 === 0 && pw2.some(x => /nie ma komu oddać inicjatywy/.test(x)) && sc.R === 1, { pw2, okno2, sc });
  await zamknijOkna(mg);
  // Ukryty uczestnik.
  await reset([A, B, C, U]);
  await walka([[A, 20], [U, 17], [B, 15], [C, 10]], { ukryci: [U] });
  await klikOddanie(gr, A);
  const ig = await wybierzWOknie(gr, null, { zatwierdz: false });
  await zamknijOkna(gr);
  await strzalkaMG(A);
  const im = await wybierzWOknie(mg, null, { zatwierdz: false });
  await zamknijOkna(mg);
  R.ok("14 gracz nie widzi ukrytego uczestnika na liście", !ig.opcje.includes(U) && ig.opcje.includes(B), ig.opcje);
  R.ok("14 MG widzi ukrytego uczestnika", im.opcje.includes(U), im.opcje);
  await bezWalki();
});

// ---------- 15: Tura Zaskoczenia ----------
await krok("15 Tura Zaskoczenia", async () => {
  await reset([A, B, C]);
  await walka([[A, 20], [B, 15], [C, 10]], { zaskoczenie: true });
  await trackerMG(); await czekaj(500);
  let km = await przyciskiMG();
  const a = km.find(x => x.n === A);
  R.ok("15 przy bieżącym uczestniku (A) są strzałka oddania i znacznik „nieprzygotowany”", a?.strzalka === 1 && a?.nieprz === 1, km);
  R.ok("15 znacznik „nieprzygotowany” przy wszystkich, po jednym", km.every(x => x.nieprz === 1), km);
  await mg.evaluate(n => { const l = [...document.querySelectorAll("#combat [data-combatant-id]")].find(l => game.combat.combatants.get(l.dataset.combatantId)?.name === n); l.querySelector("button.fa-user-clock").click(); }, A);
  await czekaj(1200); await trackerMG(); await czekaj(400);
  km = await przyciskiMG();
  const flaga = await mg.evaluate(([n, T]) => game.combat.combatants.find(c => c.name === n).getFlag(T, "nieprzygotowany"), [A, T]);
  const a2 = km.find(x => x.n === A);
  R.ok("15 klik znacznika działa obok strzałki (flaga ustawiona), oba przyciski zostają", flaga === true && a2?.strzalka === 1 && a2?.nieprz === 1, [flaga, a2]);
  await mg.screenshot({ path: OUT + "200-15-zaskoczenie.png" });
  // Oddanie w Turze Zaskoczenia zostawia znaczniki.
  await mg.evaluate(n => { const l = [...document.querySelectorAll("#combat [data-combatant-id]")].find(l => game.combat.combatants.get(l.dataset.combatantId)?.name === n); l.querySelector("button.fa-user-clock").click(); }, A);
  await czekaj(1000);
  await strzalkaMG(A);
  await wybierzWOknie(mg, B);
  await az(async () => (await kol()).ma === B, 8000); await czekaj(1200);
  await trackerMG(); await czekaj(400);
  km = await przyciskiMG();
  R.ok("15 po oddaniu: znaczniki „nieprzygotowany” zostają przy wszystkich, strzałka przy B", km.every(x => x.nieprz === 1) && km.find(x => x.n === B)?.strzalka === 1, km);
  await bezWalki();
});

// ---------- 16: test ciągły, podwójny prawy klik ----------
const ciagle = n => mg.evaluate(n => game.actors.getName(n).items.filter(i => i.type === "ciagly").map(i => ({ id: i.id, suma: i.system.suma, proby: i.system.proby, cel: i.system.cel })), n);
await krok("16 test ciągły", async () => {
  await mg.evaluate(async n => { const a = game.actors.getName(n); await a.deleteEmbeddedDocuments("Item", a.items.filter(i => i.type === "ciagly").map(i => i.id));
    await a.createEmbeddedDocuments("Item", [{ name: "T21 Biblioteka", type: "ciagly", system: { test: "u:wiedza", cel: 10, suma: 0, proby: 0, okres: "1 dzień" } }]);
    await a.update({ "system.heroizm.wartosc": 3 }); }, CI);
  await czekaj(500);
  const id = await gr.evaluate(async n => { const a = game.actors.getName(n); await a.sheet.render(true); for (let i = 0; i < 50 && !a.sheet.rendered; i++) await new Promise(r => setTimeout(r, 100)); return a.sheet.id; }, CI);
  const l = gr.locator("#" + id); await l.waitFor();
  await l.locator("[data-action=zakladka][data-zakladka=postac]").first().click().catch(() => {}); await czekaj(400);
  await l.locator(".ramka.testy-ciagle button[data-action=rzutCiaglego]").first().evaluate(e => e.click());
  await kosci(gr, ile(4));
  const o = gr.locator(".eleora-okno-testu:has(table.zrodla)").last(); await o.waitFor();
  const przed = await gr.evaluate(() => game.messages.size);
  await o.locator("button[data-action=ok]").click();
  await az(async () => (await gr.evaluate(() => game.messages.size)) > przed, 10000); await czekaj(1200);
  let c = (await ciagle(CI))[0];
  R.ok("16 próba: suma 4, prób 1", c.suma === 4 && c.proby === 1, c);
  const mid = await gr.evaluate(() => game.messages.contents.filter(m => m.flags["tales-of-eleora"]?.karta?.ciagly).at(-1)?.id);
  // Szybki podwójny prawy klik (dwa zdarzenia w jednej chwili).
  await li(gr, mid).locator("[data-ciagly]").first().evaluate(e => { for (let i = 0; i < 2; i++) e.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, button: 2 })); });
  await czekaj(2500);
  c = (await ciagle(CI))[0];
  const k1 = await mg.evaluate(id => game.messages.get(id).flags["tales-of-eleora"].karta.ciagly, mid);
  R.ok("16 szybki podwójny prawy klik cofa sukcesy raz: suma 0, prób 0, karta „cofnięta”", c.suma === 0 && c.proby === 0 && k1.cofniete === true, [c, k1]);
  // Gracz i MG naraz.
  await az(async () => mg.evaluate(id => !!document.querySelector(`.chat-log li[data-message-id="${id}"] [data-ciagly]`), mid), 5000);
  const klik = p => li(p, mid).locator("[data-ciagly]").first().evaluate(e => e.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, button: 2 })));
  await Promise.all([klik(gr), klik(mg)]);
  await czekaj(2500);
  c = (await ciagle(CI))[0];
  const k2 = await mg.evaluate(id => game.messages.get(id).flags["tales-of-eleora"].karta.ciagly, mid);
  R.ok("16 prawy klik gracza i MG naraz przywraca raz: suma 4, prób 1", c.suma === 4 && c.proby === 1 && !k2.cofniete, [c, k2]);
  // Jeszcze raz naraz: cofa raz.
  await Promise.all([klik(gr), klik(mg)]);
  await czekaj(2500);
  c = (await ciagle(CI))[0];
  R.ok("16 drugi raz naraz cofa raz: suma 0, prób 0", c.suma === 0 && c.proby === 0, c);
  // Prawdziwy prawy klik gracza (mysz) przywraca.
  await prawyKlik(gr, li(gr, mid).locator("[data-ciagly]"));
  c = await az(async () => { const c = (await ciagle(CI))[0]; return c.suma === 4 && c; }, 6000) || (await ciagle(CI))[0];
  R.ok("16 zwykły prawy klik gracza przywraca: suma 4", c.suma === 4 && c.proby === 1, c);
});

// ---------- 17: wyróżnienie i ciemny motyw ----------
await krok("17 wygląd", async () => {
  await mg.evaluate(n => { const a = game.actors.getName(n); const i = a.items.find(i => i.type === "ciagly"); return i.update({ "system.suma": 10 }); }, CI);
  await czekaj(800);
  await zamknijArkusze(gr);
  const id = await gr.evaluate(async n => { const a = game.actors.getName(n); await a.sheet.render(true); for (let i = 0; i < 50 && !a.sheet.rendered; i++) await new Promise(r => setTimeout(r, 100)); return a.sheet.id; }, CI);
  const l = gr.locator("#" + id); await l.waitFor();
  await l.locator("[data-action=zakladka][data-zakladka=postac]").first().click().catch(() => {}); await czekaj(500);
  const wyr = await l.locator(".ramka.testy-ciagle .info").first().evaluate(e => ({ kl: e.className, kolor: getComputedStyle(e).color, waga: getComputedStyle(e).fontWeight, t: e.textContent.trim() }));
  const zwykly = await l.locator(".ramka.testy-ciagle h3").first().evaluate(e => getComputedStyle(e).color);
  R.ok("17 osiągnięty test w ramce wyróżniony (klasa osiagniety, pogrubienie)", /osiagniety/.test(wyr.kl) && +wyr.waga >= 600, { wyr, zwykly });
  await l.locator(".ramka.testy-ciagle").first().screenshot({ path: OUT + "200-17-ramka-ciagle.png" }).catch(() => {});
  const kr = await kontrast(l.locator(".ramka.testy-ciagle").first());
  R.ok("17 kontrast ramki „Testy ciągłe” ≥ 4,5", kr.min >= 4.5, kr);
  await zamknijArkusze(gr);
  // Ciemny motyw: okno oddania i klepsydra.
  for (const p of [mg, gr]) await motyw(p, "dark");
  await czekaj(800);
  await reset([A, B, C]);
  await walka([[A, 20], [B, 15], [C, 10]]);
  await klikOddanie(gr, A);
  const o = oknoOddania(gr); await o.waitFor();
  await czekaj(500);
  const ko = await kontrast(o.locator(".window-content"));
  await o.screenshot({ path: OUT + "200-17-okno-oddania-ciemne.png" }).catch(() => {});
  R.ok("17 okno wyboru czytelne w ciemnym motywie (kontrast ≥ 4,5)", ko.min >= 4.5, ko);
  await wybierzWOknie(gr, B);
  await az(async () => (await kol()).ma === B, 8000); await czekaj(1200);
  await trackerMG(); await czekaj(500);
  const kl = await mg.evaluate(n => {
    const l = [...document.querySelectorAll("#combat [data-combatant-id]")].find(l => game.combat.combatants.get(l.dataset.combatantId)?.name === n);
    const i = l?.querySelector("i.eleora-oddanie"); if (!i) return null;
    const rgba = s => s.match(/[\d.]+/g).map(Number);
    const lum = ([r, g, b]) => { const f = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    let tlo = null; for (let e = i; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if ((c[3] ?? 1) > 0.5) { tlo = c; break; } }
    tlo ??= [0, 0, 0]; const k = rgba(getComputedStyle(i).color);
    const [l1, l2] = [lum(k), lum(tlo)].sort((a, b) => b - a);
    return { kolor: getComputedStyle(i).color, tlo: tlo.join(","), r: +((l1 + 0.05) / (l2 + 0.05)).toFixed(2), rozmiar: i.getBoundingClientRect().width };
  }, A);
  await mg.locator("#combat").screenshot({ path: OUT + "200-17-tracker-ciemny.png" }).catch(() => {});
  R.ok("17 klepsydra widoczna w ciemnym motywie (kontrast ikony ≥ 3)", kl && kl.r >= 3 && kl.rozmiar > 0, kl);
  for (const p of [mg, gr]) await motyw(p, "light");
  await bezWalki();
});

// ---------- sprzątanie ----------
await krok("sprzątanie", async () => {
  await bezWalki();
  if (ustawienia) await mg.evaluate(async ([T, u]) => {
    await game.settings.set(T, "trybInicjatywy", u.tryb); await game.settings.set(T, "stanyNaKoniecTury", u.stany); await game.settings.set(T, "zaskoczenieNaStart", u.domowa);
    await game.settings.set("core", "combatTrackerConfig", u.tracker); await game.settings.set("core", "uiConfig", u.ui);
    if (u.scena) await game.scenes.get(u.scena)?.activate();
  }, [T, ustawienia]);
  if (uiGr) await gr.evaluate(u => game.settings.set("core", "uiConfig", u), uiGr);
});

R.podsumuj();
console.log(`\nBłędy konsoli: ${wszystkieBledy.length}`);
for (const t of wszystkieBledy) console.log("  " + t.slice(0, 900).replace(/\n/g, " | "));
await b.close();
process.exit(0);
