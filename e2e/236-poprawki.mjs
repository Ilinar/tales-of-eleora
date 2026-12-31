// Suite 236: re-check of fixes: Czarna Szabla ticking, Uświęcenie 5 marker after defence,
// Wiekuista Obecność "Zużyj" row, Ugryzienie Żmii rows, MG viewing another scene, Nadpobudliwość after movement,
// Iluzje reminder once for a beast with two turns. MG + Gracz.
// Run: node straznik.mjs "236::236-poprawki.mjs [step regex]"
import { start, utworz, scena, postaw, przesun, bezWalki, reset, ileW, wiad, czekajWiad, stan, celuj, uzyj,
  oknoAtaku, wiersz, odczytOkna, zaznacz, obrona, okno, zamknijOknoTestu, kosci, czekaj, az, T, MOD, P, S, wRamce, ramki } from "./pomoc-230.mjs";

const { R, mg, gr, krok, koniec } = await start("236", { gracz: true });
const KAP = P + "Kapłan", SOJ = P + "Sojusznik", WROG = P + "Wróg", WROG2 = P + "Wróg 2", NAD = P + "Nerwus", MAZ = P + "Mazari Żmija",
  ILU = P + "Iluzjonista", GWA = P + "Gwardzista", LOW = P + "Łowca", MAG = P + "Mag";
const WSZYSCY = [KAP, SOJ, WROG, WROG2, NAD, MAZ, ILU, GWA, LOW, MAG];
const INNA = "T22 Inna scena";
const bron = (n, zal = true) => ["bron", n, { system: { zalozona: zal } }];
const arch = (a, t, poziom) => [["archetypy", a, {}, "archetyp"], ["archetypy", t, { system: { poziom } }, "typ"]];
const TRAF = [1, 6, 6, 6, 6, 6, 6, 6];

/** Combat on scene S (works when MG views another scene); waits for second turns of beasts. */
const walkaS = (lista, ile = lista.length) => mg.evaluate(async ([S, lista, ile]) => {
  const s = game.scenes.getName(S);
  for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete();
  const c = await Combat.create({ scene: s.id, active: true });
  await c.createEmbeddedDocuments("Combatant", lista.map(([n, ini]) => { const t = s.tokens.find(t => t.name === n); return { tokenId: t.id, sceneId: s.id, actorId: t.actorId, initiative: ini }; }));
  for (let i = 0; i < 50 && c.combatants.size < ile; i++) await new Promise(r => setTimeout(r, 100));
  await c.startCombat();
  for (let i = 0; i < 30 && !c.started; i++) await new Promise(r => setTimeout(r, 100));
  return { runda: c.round, tura: c.combatant?.name, uczestnicy: c.turns.map(x => `${x.name}:${x.initiative}`) };
}, [S, lista, ile]);
/** Next turn of the combat on scene S (not game.combat, which follows the viewed scene). */
const dalej = async () => { const r = await mg.evaluate(async S => { const c = game.combats.find(c => c.scene?.name === S); await c.nextTurn(); return [c.round, c.combatant?.name]; }, S); await czekaj(1500); return r; };
/** MG views scene `nazwa` (S stays the active scene for the player). */
async function widok(nazwa) {
  await mg.evaluate(async n => { await game.scenes.getName(n).view(); }, nazwa);
  await mg.waitForFunction(n => canvas.ready && canvas.scene?.name === n, nazwa, { timeout: 30000 });
  await czekaj(800);
}
async function uklad(lista, kolej, ile) {
  await bezWalki(mg);
  let i = 0;
  for (const n of WSZYSCY) if (!lista.some(l => l[0] === n)) await postaw(mg, n, 1 + 2 * (i++ % 9), 10 + Math.floor((i - 1) / 9));
  for (const [n, x, y] of lista) await postaw(mg, n, x, y);
  await reset(mg, WSZYSCY);
  await czekaj(400);
  if (kolej) return walkaS(kolej.map((n, j) => [n, 30 - 5 * j]), ile);
}
async function postuj(kto, przedmiot, ...cele) {
  await celuj(mg, ...cele);
  const n = await ileW(mg);
  await mg.evaluate(async ([kto, przedmiot, MOD]) => {
    const { naCzat } = await import(MOD + "czat/wiadomosci.mjs");
    const { daneNakladania } = await import(MOD + "walka/efekty-czasowe.mjs");
    const a = game.actors.getName(kto), item = a.items.getName(przedmiot);
    if (!item) throw new Error(`${kto} nie ma „${przedmiot}”`);
    await naCzat(`<h3>${item.name}</h3>`, { aktor: a, nakladanie: daneNakladania(a, item) });
  }, [kto, przedmiot, MOD]);
  const id = await az(() => mg.evaluate(n => game.messages.contents[n]?.id, n), 5000);
  await czekaj(500);
  return id;
}
const znacznik = async (n, rodzaj) => (await stan(mg, n)).efekty.filter(e => e.jednorazowy === rodzaj);
/** Record warnings on page p. */
const sluchajOstrzezen = p => p.evaluate(() => {
  window.__warn = [];
  if (!ui.notifications.__podmienione) {
    const o = ui.notifications.warn.bind(ui.notifications);
    ui.notifications.warn = (m, ...a) => { window.__warn.push(String(m)); return o(m, ...a); };
    ui.notifications.__podmienione = true;
  }
});
const klikObrony = (p, id, reakcja) => az(() => p.evaluate(([id, r]) => {
  const b = document.querySelector(`.chat-log li[data-message-id="${id}"] button[data-akcja=obrona][data-cel="0"][data-reakcja="${r}"]`);
  if (!b) return false; b.click(); return true;
}, [id, reakcja]), 6000);

await krok("przygotuj", async () => {
  const brak = await utworz(mg, [
    { name: KAP, items: [...arch("Kapłan", "Kapelan", 1), ["wiara", "Litania (Uświęcenie, poziom 5)"], ["wiara", "Litania Wiekuistej Obecności"]] },
    { name: SOJ, gracz: true, items: [bron("Sztylet")] },
    { name: WROG, typ: "bn", disp: -1, items: [bron("Czarna Szabla"), bron("Sztylet")] },
    { name: WROG2, typ: "bn", disp: -1, items: [bron("Sztylet")] },
    { name: NAD, items: [["atuty", "Nadpobudliwość"], bron("Sztylet")] },
    { name: MAZ, items: [["atuty", "Tatuaż Mazari: Żmija"], ["atuty", "Tatuaż Mazari: Żaba"], bron("Kły", false), ["receptury", "Głupik"]] },
    { name: ILU, bestia: "Hiena", disp: -1, items: [{ name: "Podtrzymanie Złudzeń (test)", type: "cecha", system: { skrypt: "podtrzymanieZludzen" } }] },
    { name: GWA, disp: -1, items: [...arch("Wojownik", "Gwardzista", 2), bron("Szabla")] },
    { name: LOW, gracz: true, items: [...arch("Strzelec", "Łowca", 10), bron("Łuk Krótki")] },
    { name: MAG, items: [...arch("Czarownik", "Dziki Mag", 5), ["dzika-magia", "Nosiciel"]] }
  ]);
  R.ok("przygotowanie: wszystkie wpisy w kompendiach", !brak.length, brak);
  await mg.evaluate(n => game.actors.getName(n).update({ "system.atrybuty.intuicja.wartosc": 6 }), ILU);
  await mg.evaluate(async n => { if (!game.scenes.getName(n)) await Scene.create({ name: n, width: 1000, height: 800, padding: 0, grid: { size: 100, type: 1, distance: 1, units: "m" } }); }, INNA);
  await mg.evaluate(() => { if (game.paused) game.togglePause(false, { broadcast: true }); });
  await scena(mg, gr, WSZYSCY.map((n, i) => [n, 1 + 2 * (i % 9), 10 + Math.floor(i / 9)]));
  R.info(JSON.stringify(await mg.evaluate(() => ({ foundry: game.version, system: game.system.version }))));
});

// ---------- Błąd B: Czarna Szabla ----------
await krok("Czarna Szabla: kara pieszo niezaznaczona, po zaznaczeniu pula −5", async () => {
  await uklad([[WROG, 5, 5], [SOJ, 6, 5]], [WROG, SOJ]);
  await celuj(mg, SOJ);
  await mg.evaluate(n => { const a = game.actors.getName(n); game.eleora.atak.atakuj(a, a.items.getName("Czarna Szabla")); }, WROG);
  const o = okno(mg); await o.waitFor({ timeout: 10000 }); await czekaj(500);
  const przed = await odczytOkna(o);
  const w = wiersz(przed, "Kawaleryjska");
  await zaznacz(o, "Kawaleryjska", true); await czekaj(300);
  const po = await odczytOkna(o);
  await zamknijOknoTestu(mg);
  R.ok("Czarna Szabla: „Kawaleryjska walcząc pieszo −5” jest, ale niezaznaczona", !!w && !w.on, w ?? przed.wiersze.map(x => x.n));
  R.ok("Czarna Szabla: po zaznaczeniu pula spada o 5", przed.suma - po.suma === 5, { przed: przed.suma, po: po.suma, wiersz: wiersz(po, "Kawaleryjska") });
});

// ---------- 4a: Litania Uświęcenia 5 ----------
await krok("Uświęcenie 5: znacznik zostaje przy niedozwolonym Uniku i zamkniętym oknie, znika po obronie", async () => {
  await uklad([[SOJ, 5, 5], [WROG, 6, 5], [KAP, 5, 7]], [WROG, SOJ, KAP]);
  const id = await postuj(KAP, "Litania (Uświęcenie, poziom 5)", SOJ);
  await wRamce(mg, id, null, "Nałóż");
  const z0 = await az(async () => { const z = await znacznik(SOJ, "obrona"); return z.length ? z : null; }, 5000);
  R.ok("Uświęcenie 5: „Nałóż” daje znacznik obrony", !!z0, z0);
  await mg.evaluate(n => game.actors.getName(n).toggleStatusEffect("zaskoczenie", { active: true }), SOJ);
  await czekaj(600);
  await sluchajOstrzezen(mg);
  const n0 = await ileW(mg);
  const a = await (async () => { await celuj(mg, SOJ); return oknoAtaku(mg, WROG, "Sztylet", { wyslij: true, kosc: TRAF }); })();
  // Unik while Zaskoczony: warning, marker stays.
  await klikObrony(mg, a.id, "unik"); await czekaj(1500);
  const otwarte = await mg.locator(".eleora-okno-testu").count();
  if (otwarte) await zamknijOknoTestu(mg);
  const warn = await mg.evaluate(() => window.__warn);
  const z1 = await znacznik(SOJ, "obrona");
  const chyb1 = (await wiad(mg, n0)).filter(m => /Ten Atak chybia/.test(m.t));
  R.ok("Uświęcenie 5: Zaskoczony klika Unik → ostrzeżenie, znacznik zostaje, czat milczy", warn.some(w => /Zaskoczon/.test(w)) && z1.length === 1 && !chyb1.length && !otwarte,
    { warn, znacznik: z1.length, chyb: chyb1.map(m => m.t.slice(0, 100)), oknoTestu: otwarte });
  await mg.evaluate(n => game.actors.getName(n).toggleStatusEffect("zaskoczenie", { active: false }), SOJ);
  await czekaj(600);
  // Defence window closed without rolling: marker stays.
  await klikObrony(mg, a.id, "obrona");
  const o = okno(mg); const jest = await o.waitFor({ timeout: 8000 }).then(() => true).catch(() => false);
  await zamknijOknoTestu(mg); await czekaj(1200);
  const z2 = await znacznik(SOJ, "obrona");
  const chyb2 = (await wiad(mg, n0)).filter(m => /Ten Atak chybia/.test(m.t));
  R.ok("Uświęcenie 5: zamknięte okno obrony → znacznik zostaje", jest && z2.length === 1 && !chyb2.length, { okno: jest, znacznik: z2.length, chyb: chyb2.length });
  // Successful defence: marker gone, chat says the attack misses.
  await obrona(mg, a.id, 0, "obrona", [6, 6, 6, 6, 6, 6, 6, 6]);
  const k = await czekajWiad(mg, n0, /Ten Atak chybia/, 6000);
  const z3 = await znacznik(SOJ, "obrona");
  R.ok("Uświęcenie 5: udana obrona → czat „Ten Atak chybia”, znacznik znika", !!k && !z3.length, { k: k?.t?.slice(0, 200), znacznik: z3.length });
  // Bez obrony: again a marker, then "brak".
  const id2 = await postuj(KAP, "Litania (Uświęcenie, poziom 5)", SOJ);
  await wRamce(mg, id2, null, "Nałóż");
  await az(async () => (await znacznik(SOJ, "obrona")).length > 0, 5000);
  const n1 = await ileW(mg);
  await celuj(mg, SOJ);
  const a2 = await oknoAtaku(mg, WROG, "Sztylet", { wyslij: true, kosc: TRAF });
  await obrona(mg, a2.id, 0, "brak");
  const k2 = await czekajWiad(mg, n1, /Ten Atak chybia/, 6000);
  const z4 = await znacznik(SOJ, "obrona");
  R.ok("Uświęcenie 5: „Bez obrony” → czat „Ten Atak chybia”, znacznik znika", !!k2 && !z4.length, { k: k2?.t?.slice(0, 200), znacznik: z4.length });
});

// ---------- 4b: Litania Wiekuistej Obecności ----------
await krok("Wiekuista Obecność: pozycja „Zużyj” w oknie ataku i obrony", async () => {
  await uklad([[SOJ, 5, 5], [WROG, 6, 5], [KAP, 5, 7]], [SOJ, WROG, KAP]);
  const id = await postuj(KAP, "Litania Wiekuistej Obecności", SOJ);
  await wRamce(mg, id, null, "Nałóż");
  const z0 = await az(async () => { const z = await znacznik(SOJ, "test"); return z.length ? z : null; }, 5000);
  R.ok("Wiekuista Obecność: „Nałóż” daje znacznik testu", !!z0, z0 ?? (await stan(mg, SOJ)).efekty);
  // Player: attack window, row ticked; unticks it and rolls → marker stays.
  await celuj(gr, WROG);
  await kosci(gr, TRAF);
  await gr.evaluate(n => { const a = game.actors.getName(n); game.eleora.atak.atakuj(a, a.items.getName("Sztylet")); }, SOJ);
  let o = okno(gr); await o.waitFor({ timeout: 10000 }); await czekaj(500);
  const w1 = wiersz(await odczytOkna(o), "Zużyj");
  await zaznacz(o, "Zużyj", false);
  let n = await ileW(gr);
  await o.locator("button[data-action=ok]").click();
  const id1 = await az(() => gr.evaluate(([n, T]) => game.messages.contents.slice(n).find(m => m.getFlag(T, "karta"))?.id, [n, T]), 10000);
  await czekaj(1200);
  const z1 = await znacznik(SOJ, "test");
  const t1 = (await wiad(mg, n)).find(m => m.id === id1)?.t ?? "";
  R.ok("Wiekuista Obecność: okno ataku gracza ma zaznaczoną pozycję „Zużyj: …”", w1?.on === true, w1);
  R.ok("Wiekuista Obecność: odznaczona pozycja → znacznik zostaje po rzucie, karta go nie wymienia", z1.length === 1 && !/zużyty/.test(t1), { znacznik: z1.length, karta: t1.slice(0, 200) });
  // Ticked → marker gone, card lists it.
  await kosci(gr, TRAF);
  await gr.evaluate(n => { const a = game.actors.getName(n); game.eleora.atak.atakuj(a, a.items.getName("Sztylet")); }, SOJ);
  o = okno(gr); await o.waitFor({ timeout: 10000 }); await czekaj(500);
  const w2 = wiersz(await odczytOkna(o), "Zużyj");
  n = await ileW(gr);
  await o.locator("button[data-action=ok]").click();
  const id2 = await az(() => gr.evaluate(([n, T]) => game.messages.contents.slice(n).find(m => m.getFlag(T, "karta"))?.id, [n, T]), 10000);
  await czekaj(1200);
  const z2 = await znacznik(SOJ, "test");
  const t2 = (await wiad(mg, n)).find(m => m.id === id2)?.t ?? "";
  R.ok("Wiekuista Obecność: zaznaczona pozycja → znacznik znika, karta pisze „(zużyty)”", w2?.on === true && !z2.length && /zużyty/.test(t2), { w2, znacznik: z2.length, karta: t2.slice(0, 240) });
  // Defence window: new marker; WROG attacks SOJ; defence window has the row ticked; roll → marker gone.
  const id3 = await postuj(KAP, "Litania Wiekuistej Obecności", SOJ);
  await wRamce(mg, id3, null, "Nałóż");
  await az(async () => (await znacznik(SOJ, "test")).length > 0, 5000);
  await celuj(mg, SOJ);
  const a = await oknoAtaku(mg, WROG, "Sztylet", { wyslij: true, kosc: TRAF });
  await kosci(mg, [6, 6, 6, 6, 6, 6]);
  await klikObrony(mg, a.id, "obrona");
  o = okno(mg); await o.waitFor({ timeout: 8000 }); await czekaj(500);
  const w3 = wiersz(await odczytOkna(o), "Zużyj");
  await o.locator("button[data-action=ok]").click(); await czekaj(1800);
  const z3 = await znacznik(SOJ, "test");
  R.ok("Wiekuista Obecność: okno obrony ma zaznaczone „Zużyj”, po rzucie znacznik znika", w3?.on === true && !z3.length, { w3, znacznik: z3.length });
});

// ---------- 4c: Ugryzienie Żmii ----------
await krok("Ugryzienie Żmii: zaznaczony tylko wiersz Żmii, trucizna z ust odznaczona", async () => {
  await uklad([[MAZ, 5, 5], [WROG, 6, 5]], [MAZ, WROG]);
  await mg.evaluate(n => { const a = game.actors.getName(n); return a.items.getName("Kły").update({ "system.zalozona": false }); }, MAZ);
  const wynik = await mg.evaluate(async ([n, MOD]) => {
    const { truciznaNaBron } = await import(MOD + "walka/trucizny.mjs");
    const a = game.actors.getName(n);
    await truciznaNaBron(a, a.items.getName("Głupik"), { szybki: true });
    return { usta: a.system.usta };
  }, [MAZ, MOD]);
  await mg.evaluate(n => game.actors.getName(n).items.getName("Kły").update({ "system.zalozona": true }), MAZ);
  await czekaj(600);
  R.ok("Ugryzienie Żmii: trucizna trafiła do ust (Żaba)", (wynik.usta?.dawki ?? 0) > 0, wynik);
  await celuj(mg, WROG);
  const u = await uzyj(mg, MAZ, { nazwa: "Żmija: ukąszenie" });
  if (u.brak) throw new Error("brak „Żmija: ukąszenie”: " + u.lista.filter(x => /Żmij|Ugryz/.test(x)).join(", "));
  const o = okno(mg); await o.waitFor({ timeout: 10000 }); await czekaj(500);
  const od = await odczytOkna(o);
  await zamknijOknoTestu(mg);
  const etZmii = await mg.evaluate(() => game.i18n.localize("EL.Trucizna.zmija"));
  const tr = od.wiersze.filter(x => /Głupik/.test(x.n));
  R.info("wiersze trucizny: " + JSON.stringify(tr));
  const on = tr.filter(x => x.on);
  R.ok("Ugryzienie Żmii: dwa wiersze trucizny (Żmija i usta), zaznaczony tylko wiersz Żmii", tr.length >= 2 && on.length === 1 && on[0].n.includes(etZmii), { wiersze: tr, etZmii });
});

// ---------- 4e: Nadpobudliwość ----------
await krok("Nadpobudliwość: atak, ruch, atak bez kary; atak, atak z karą", async () => {
  await uklad([[NAD, 5, 5], [WROG, 6, 5]], [NAD, WROG]);
  await celuj(mg, WROG);
  await oknoAtaku(mg, NAD, "Sztylet", { wyslij: true, kosc: [1, 1, 1, 1, 1, 1] });
  await przesun(mg, NAD, [5, 4]); await czekaj(1200);
  const p = await mg.evaluate(n => game.actors.getName(n).pamiec?.ostatnie ?? null, NAD);
  await celuj(mg, WROG);
  const o2 = await oknoAtaku(mg, NAD, "Sztylet", { wyslij: true, kosc: [1, 1, 1, 1, 1, 1] });
  const w2 = wiersz(o2, "Nadpobudliwość");
  R.ok("Nadpobudliwość: atak → przesunięcie we własnej turze → atak: kara niezaznaczona", !w2 || !w2.on, { w2, ostatnie: p });
  const o3 = await oknoAtaku(mg, NAD, "Sztylet");
  const w3 = wiersz(o3, "Nadpobudliwość");
  R.ok("Nadpobudliwość: atak → atak: kara zaznaczona", w3?.on === true, { w3 });
});

// ---------- 4f: Iluzje reminder once per round for a beast with two turns ----------
await krok("Przypomnienie o Iluzjach: bestia z dwiema turami dostaje je raz w rundzie", async () => {
  const info = await uklad([[ILU, 12, 5], [SOJ, 4, 5]], [SOJ, ILU], 3);
  R.info("walka: " + JSON.stringify(info));
  const dwie = info.uczestnicy.filter(x => x.includes("Iluzjonista")).length;
  R.ok("bestia z Intuicją 6 ma dwie tury w rundzie", dwie === 2, info);
  await mg.evaluate(n => game.actors.getName(n).zapiszZdarzenia([], { wszystkie: true, ostatnie: { iluzje: ["Wilk z mgły"] } }), ILU);
  await czekaj(500);
  const pz = async () => mg.evaluate(async ([n, MOD]) => { const { zPamieci } = await import(MOD + "rules/pamiec.mjs"); const p = game.actors.getName(n).pamiec;
    return { iluzje: zPamieci(p, "iluzje") ?? null, doPodtrzymania: zPamieci(p, "iluzjeDoPodtrzymania") ?? null }; }, [ILU, MOD]);
  const p0 = await pz();
  const n0 = await ileW(mg);
  const t1 = await dalej();
  const k1 = (await wiad(mg, n0)).filter(m => /Pustej Formuły/.test(m.t));
  const p1 = await pz();
  const n1 = await ileW(mg);
  const t2 = await dalej();
  const k2 = (await wiad(mg, n1)).filter(m => /Pustej Formuły/.test(m.t));
  const p2 = await pz();
  R.ok("Iluzje: pierwsza tura bestii daje przypomnienie", k1.length === 1, { tura: t1, p0, p1, k1: k1.map(m => m.t.slice(0, 160)) });
  R.ok("Iluzje: druga tura tej bestii w tej rundzie bez przypomnienia, lista do podtrzymania zostaje", !k2.length && (p2.doPodtrzymania ?? []).length === 1,
    { tura: t2, p2, k2: k2.map(m => m.t.slice(0, 160)) });
});

// ---------- 4d: MG views another scene ----------
await krok("MG na innej scenie: Wojskowe Przygotowanie po ruchu gracza", async () => {
  await uklad([[GWA, 5, 5], [SOJ, 9, 5]], [GWA, SOJ]);
  const u = await uzyj(mg, GWA, { nazwa: "Przygotowanie" });
  if (u.brak) throw new Error("brak Przygotowania: " + u.lista.filter(x => /Przygot/.test(x)).join(", "));
  await mg.evaluate(() => window.__uzycie); await czekaj(800);
  await widok(INNA);
  await dalej(); // SOJ's turn
  const n0 = await ileW(mg);
  await gr.evaluate(async ([S, n]) => { await game.scenes.getName(S).tokens.find(t => t.name === n).move([{ x: 700, y: 500, action: "walk" }, { x: 600, y: 500, action: "walk" }], { animate: false }); }, [S, SOJ]);
  await czekaj(1500);
  const k = await czekajWiad(mg, n0, /Atak Okazyjn|Mam cię|Wojskowe Przygotowanie/, 6000);
  const gdzie = await mg.evaluate(() => canvas.scene?.name);
  R.ok("MG na innej scenie: gracz podchodzi do Gwardzisty po Przygotowaniu → karta z Atakiem Okazyjnym", !!k && /Atak Okazyjny/.test(k.t + k.przyciski.join(" ") + (k ? "" : "")),
    { mgOglada: gdzie, k: k?.t?.slice(0, 240), inne: (await wiad(mg, n0)).map(m => m.t.slice(0, 120)) });
  await widok(S);
});

await krok("MG na innej scenie: Nadpobudliwość, atak, ruch, atak bez kary", async () => {
  await uklad([[NAD, 5, 5], [WROG, 6, 5]], [NAD, WROG]);
  await celuj(mg, WROG);
  await oknoAtaku(mg, NAD, "Sztylet", { wyslij: true, kosc: [1, 1, 1, 1, 1, 1] });
  await widok(INNA);
  await mg.evaluate(async ([S, n]) => { await game.scenes.getName(S).tokens.find(t => t.name === n).move([{ x: 500, y: 400, action: "walk" }], { animate: false }); }, [S, NAD]);
  await czekaj(1500);
  const ostatnie = await mg.evaluate(n => game.actors.getName(n).pamiec?.ostatnie ?? null, NAD);
  await widok(S);
  await celuj(mg, WROG);
  const o = await oknoAtaku(mg, NAD, "Sztylet");
  const w = wiersz(o, "Nadpobudliwość");
  R.ok("MG na innej scenie: atak → ruch żetonu we własnej turze → atak: kara niezaznaczona", !w || !w.on, { w, ostatnie });
});

await krok("MG na innej scenie: Nosiciel daje przyciski dla sąsiadów", async () => {
  await uklad([[WROG2, 6, 6], [SOJ, 6, 7], [LOW, 7, 6], [MAG, 12, 3]]);
  const id = await postuj(MAG, "Nosiciel", WROG2);
  await wRamce(mg, id, null, "Nałóż");
  await az(async () => (await stan(mg, WROG2)).efekty.some(e => e.n.startsWith("Nosiciel")), 5000);
  await widok(INNA);
  await walkaS([[MAG, 30], [WROG2, 20]]);
  const n0 = await ileW(mg);
  await dalej();
  const k = await czekajWiad(mg, n0, /Wróg 2 zaczyna turę z efektem/, 8000);
  const r = k ? await ramki(mg, k.id) : [];
  const cele = r.filter(f => /Nosiciel/.test(f.nazwa + f.opis)).flatMap(f => f.przyciski.map(b => b.t)).join(" | ");
  R.ok("MG na innej scenie: karta Nosiciela ma przyciski dla Sojusznika i Łowcy", /Sojusznik/.test(cele) && /Łowca/.test(cele), { cele, ramki: r, t: k?.t?.slice(0, 200) });
  await widok(S);
});

await krok("MG na innej scenie: Łowy liczą Powalonych przeciwników", async () => {
  await uklad([[LOW, 3, 5], [WROG, 9, 5], [WROG2, 9, 7]], [LOW, WROG, WROG2]);
  await widok(INNA);
  for (const n of [WROG, WROG2]) await mg.evaluate(async n => { await game.actors.getName(n).toggleStatusEffect("powalenie", { active: true }); }, n);
  await czekaj(1500);
  await celuj(gr, WROG);
  const o = await oknoAtaku(gr, LOW, "Łuk Krótki");
  const w = wiersz(o, "Łowy");
  R.ok("MG na innej scenie: po Powaleniu dwóch przeciwników okno gracza ma Łowy +4 obrażenia", /\+4 obrażenia/.test(w?.v ?? ""), { w, wiersze: o.wiersze.map(x => `${x.n}:${x.v}:${x.on}`) });
  await widok(S);
});

await krok("sprzątanie", async () => {
  await bezWalki(mg);
  await mg.evaluate(async n => { await game.scenes.getName(n)?.delete(); }, INNA);
});
await koniec();
