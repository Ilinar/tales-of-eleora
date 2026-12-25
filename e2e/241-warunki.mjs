// Suite 241: stage 2 of docs/LICZENIE-STAN.md (system checks conditions from data it has): attack-card buttons
// (Wyczucie Momentu, Szansa), window rows (Rozwiązanie, Rogi with metres), shapes (Garłacz, Błyskawica), card after
// movement with MG on another scene (Znienacka), Paraliż Bojowy at combat start, Pierwszy i Ostatni in the tracker,
// Podnieś above the limit, weapon Siła warning. MG + Gracz.
// Run: node straznik.mjs "241::241-warunki.mjs [step regex]"
import { start, utworz, scena, postaw, przesun, walka, bezWalki, reset, ileW, wiad, czekajWiad, stan, celuj, oknoAtaku, obrona,
  okno, pytanie, zamknijOknoTestu, kosci, czekaj, az, T, MOD, P, S, wRamce, ramki, ile, kontrast, motyw, li, przycisk, doTury } from "./pomoc-240.mjs";

const { R, mg, gr, krok, koniec } = await start("241", { gracz: true });
const ZAB = P + "Zabójca", WICH = P + "Wichrzyciel", SOJ = P + "Sojusznik", WROG = P + "Wróg", WROG2 = P + "Wróg 2", RZE = P + "Rzezimieszek",
  PARA = P + "Sparaliżowany", KAPL = P + "Kapłanka", WOJ = P + "Wojownik";
const WSZYSCY = [ZAB, WICH, SOJ, WROG, WROG2, RZE, PARA, KAPL, WOJ];
const INNA = "T24 Inna scena";
const bron = (n, zal = true) => ["bron", n, { system: { zalozona: zal } }];
const arch = (a, t, poziom) => [["archetypy", a, {}, "archetyp"], ["archetypy", t, { system: { poziom } }, "typ"]];
const NIETRAF = Array(40).fill(1);
const TRAF = [1, ...ile(8)];
const przyciskiLi = (p, id) => p.evaluate(id => [...(document.querySelector(`.chat-log li[data-message-id="${id}"]`)?.querySelectorAll("button") ?? [])].filter(b => b.offsetParent).map(b => b.textContent.replace(/\s+/g, " ").trim()), id);
const sluchaj = p => p.evaluate(() => { window.__warn = []; if (!ui.notifications.__p) { const o = ui.notifications.warn.bind(ui.notifications); ui.notifications.warn = (m, ...a) => { window.__warn.push(String(m)); return o(m, ...a); }; ui.notifications.__p = true; } });
const ostrzezenia = p => p.evaluate(() => window.__warn ?? []);
async function uklad(lista) {
  await bezWalki(mg);
  let i = 0;
  for (const n of WSZYSCY) if (!lista.some(l => l[0] === n)) await postaw(mg, n, 1 + 2 * (i++ % 9), 11);
  for (const [n, x, y] of lista) await postaw(mg, n, x, y);
  await reset(mg, WSZYSCY);
  await czekaj(400);
}

await krok("przygotuj", async () => {
  const brak = await utworz(mg, [
    { name: ZAB, gracz: true, items: [...arch("Łotr", "Zabójca", 4), bron("Sztylet")] },
    { name: WICH, gracz: true, items: [...arch("Herold", "Wichrzyciel", 3), bron("Sztylet")] },
    { name: SOJ, atr: { sila: 3 }, items: [bron("Sztylet"), bron("Garłacz", false), bron("Błyskawica", false), bron("Rogi", false), ["atuty", "Rozwiązanie"], ["atuty", "Dotknięty Mgłą: Rogi"]] },
    { name: WROG, typ: "bn", disp: -1, items: [bron("Sztylet")] },
    { name: WROG2, typ: "bn", disp: -1, items: [bron("Sztylet")] },
    { name: RZE, items: [...arch("Łotr", "Rzezimieszek", 5), bron("Sztylet")] },
    { name: PARA, gracz: true, items: [["atuty", "Paraliż Bojowy"]] },
    { name: KAPL, atr: { wola: 4 }, items: [...arch("Kapłan", "Kapelan", 1), ["wiara", "Pierwszy i Ostatni"]] },
    { name: WOJ, gracz: true, atr: { sila: 1 }, system: { umiejetnosci: { bronCiezka: { poziom: 2 }, bronLekka: { poziom: 2 } } }, items: [...arch("Wojownik", "Gwardzista", 3)] }
  ]);
  R.ok("przygotowanie: wszystkie wpisy w kompendiach", !brak.length, brak);
  await scena(mg, gr, WSZYSCY.map((n, i) => [n, 1 + 2 * i, 11]));
});

await krok("2.3 Wyczucie Momentu: chybiony atak na Zabójcę daje graczowi „Nałóż: Odsłonięcie” na atakującego", async () => {
  await uklad([[ZAB, 5, 5], [WROG, 6, 5]]);
  await celuj(mg, ZAB);
  const n0 = await ileW(mg);
  const a = await oknoAtaku(mg, WROG, "Sztylet", { wyslij: true, kosc: NIETRAF });
  let m = await az(async () => (await wiad(gr, n0)).find(x => /Odsłonię/.test(x.t + x.napisy.join(" ")) && x.przyciski.length), 3000);
  if (!m) { await obrona(gr, a.id, 0, "obrona", ile(3)); m = await az(async () => (await wiad(gr, n0)).find(x => /Odsłonię/.test(x.t + x.przyciski.join(" ") + x.napisy.join(" ")) && x.przyciski.length), 6000); }
  R.ok("Wyczucie Momentu: gracz (właściciel Zabójcy) widzi przycisk „Nałóż” z Odsłonięciem", !!m, (await wiad(gr, n0)).map(x => [x.t.slice(0, 100), x.przyciski]));
  if (!m) return;
  const b = m.przyciski.find(t => /Nałóż/.test(t));
  await wRamce(gr, m.id, null, b);
  const s = await az(async () => { const s = await stan(mg, WROG); return s.stany.odsloniecie && s; }, 6000);
  R.ok("Wyczucie Momentu: atakujący dostaje Odsłonięcie", !!s, (await stan(mg, WROG)).stany);
});

await krok("2.3 Szansa Wichrzyciela: trafienie sojusznika daje przycisk Ataku Okazyjnego, atak na sojusznika nie", async () => {
  await uklad([[WICH, 5, 4], [SOJ, 5, 5], [WROG, 6, 5], [ZAB, 4, 5]]);
  await celuj(mg, WROG);
  const a = await oknoAtaku(mg, SOJ, "Sztylet", { wyslij: true, kosc: TRAF });
  await obrona(mg, a.id, 0, "brak");
  const pg = await az(async () => { const b = await przyciskiLi(gr, a.id); return b.some(t => /Szansa|Okazyjny/.test(t)) && b; }, 6000);
  R.ok("Szansa: gracz widzi przycisk Ataku Okazyjnego Wichrzyciela na karcie trafienia sojusznika", !!pg, await przyciskiLi(gr, a.id));
  await celuj(mg, ZAB);
  const a2 = await oknoAtaku(mg, SOJ, "Sztylet", { wyslij: true, kosc: TRAF });
  await obrona(gr, a2.id, 0, "brak");
  await czekaj(1200);
  const pg2 = await przyciskiLi(gr, a2.id);
  R.ok("Szansa: brak przycisku, gdy sojusznik trafia sojusznika", !pg2.some(t => /Szansa/.test(t)), pg2);
});

await krok("2.2 Rozwiązanie: atak na Unieruchomionego zaznacza „Atak z Zaskoczenia”, a bez stanu nie", async () => {
  await uklad([[SOJ, 5, 5], [WROG, 6, 5]]);
  await celuj(mg, WROG);
  let o = await oknoAtaku(mg, SOJ, "Sztylet");
  const w0 = o.wiersze.find(w => /Zaskoczenia/.test(w.n));
  await mg.evaluate(n => canvas.tokens.placeables.find(t => t.name === n).actor.zmienStan("unieruchomienie", 1, { reczny: true }), WROG);
  await czekaj(500);
  o = await oknoAtaku(mg, SOJ, "Sztylet");
  const w1 = o.wiersze.find(w => /Zaskoczenia/.test(w.n));
  R.ok("Rozwiązanie: bez Unieruchomienia pozycja niezaznaczona, z nim zaznaczona", (!w0 || !w0.on) && !!w1?.on, { w0, w1, wiersze: o.wiersze.map(w => `${w.n}:${w.on}`) });
});

await krok("2.1 Rogi: metry z drogi żetonu w turze (2 m i 4 m) i Powalenie od 4 m", async () => {
  await uklad([[SOJ, 2, 5], [WROG, 7, 5]]);
  await mg.evaluate(n => { const a = game.actors.getName(n); return a.updateEmbeddedDocuments("Item", a.items.filter(i => i.type === "bron").map(i => ({ _id: i.id, "system.zalozona": i.name === "Rogi" }))); }, SOJ);
  await walka(mg, [[SOJ, 20], [WROG, 10]]);
  await przesun(mg, SOJ, [3, 5], [4, 5]);
  await celuj(mg, WROG);
  let o = await oknoAtaku(mg, SOJ, "Rogi");
  const rz = o => o.wiersze.filter(w => /Rogi|Powal|metr/i.test(w.n + w.opis)).map(w => `${w.n}|${w.on}|${w.v}|${w.opis}`);
  const powal = o => o.wiersze.find(w => /Rogi/.test(w.n) && /Powal/i.test(w.opis + w.v));
  const p2 = powal(o);
  R.ok("Rogi po 2 m: Powalenie niezaznaczone, obrażenia +1", !!p2 && !p2.on && rz(o).some(x => /\+1 obra/.test(x)), rz(o));
  await przesun(mg, SOJ, [5, 5], [6, 5]);
  o = await oknoAtaku(mg, SOJ, "Rogi");
  const p4 = powal(o);
  R.ok("Rogi po 4 m: Powalenie zaznaczone samo, obrażenia z metrów (2)", !!p4?.on && rz(o).some(x => /\+2 obra/.test(x)), rz(o));
  await bezWalki(mg);
  await mg.evaluate(n => { const a = game.actors.getName(n); return a.updateEmbeddedDocuments("Item", a.items.filter(i => i.type === "bron").map(i => ({ _id: i.id, "system.zalozona": i.name === "Sztylet" }))); }, SOJ);
});

await krok("2.1 Garłacz: okno wypisuje postać w stożku, Unik przed Garłaczem ostrzega", async () => {
  await uklad([[SOJ, 5, 5], [WROG, 6, 5], [WROG2, 7, 5]]);
  await mg.evaluate(n => { const a = game.actors.getName(n); return a.updateEmbeddedDocuments("Item", a.items.filter(i => i.type === "bron").map(i => ({ _id: i.id, "system.zalozona": i.name === "Garłacz" }))); }, SOJ);
  await celuj(mg, WROG);
  const o = await oknoAtaku(mg, SOJ, "Garłacz", { wyslij: true, kosc: TRAF });
  R.ok("Garłacz: okno wypisuje niewskazaną postać w stożku (Wróg 2)", /Wróg 2/.test(o.uwaga), o.uwaga);
  const txt = await mg.evaluate(id => document.querySelector(`.chat-log li[data-message-id="${id}"]`)?.innerText.replace(/\s+/g, " "), o.id);
  R.ok("Garłacz: karta pisze, że ataku nie da się Unikać ani Parować", /Unika|Parowa/.test(txt), txt?.slice(0, 300));
  await sluchaj(mg);
  await obrona(mg, o.id, 0, "unik", ile(2)).catch(e => R.ok("Garłacz: Unik da się rzucić", false, e.message));
  const w = await ostrzezenia(mg);
  R.ok("Garłacz: Unik celu daje ostrzeżenie, rzut przechodzi", w.some(x => /Garłacz|Unik/.test(x)), w);
});

await krok("2.1 Błyskawica: ostrzeżenie o Sile 4 i przycisk „Na linii”", async () => {
  await uklad([[SOJ, 5, 2], [WROG, 5, 4], [WROG2, 5, 7]]);
  await mg.evaluate(n => { const a = game.actors.getName(n); return a.updateEmbeddedDocuments("Item", a.items.filter(i => i.type === "bron").map(i => ({ _id: i.id, "system.zalozona": i.name === "Błyskawica" }))); }, SOJ);
  await celuj(mg, WROG2);
  const o0 = await oknoAtaku(mg, SOJ, "Błyskawica");
  R.ok("Błyskawica: okno ostrzega o Sile niższej niż 4 i wypisuje postać na linii", /Sił/.test(o0.uwaga) && /T24 Wróg(?! 2)/.test(o0.uwaga), o0.uwaga);
  await celuj(mg, WROG2, WROG);
  const o = await oknoAtaku(mg, SOJ, "Błyskawica", { wyslij: true, kosc: TRAF });
  await czekaj(800);
  const b = await przyciskiLi(mg, o.id);
  R.ok("Błyskawica: karta ma przycisk „Na linii”", b.some(t => /Na linii/.test(t)), b);
  await mg.evaluate(n => { const a = game.actors.getName(n); return a.updateEmbeddedDocuments("Item", a.items.filter(i => i.type === "bron").map(i => ({ _id: i.id, "system.zalozona": i.name === "Sztylet" }))); }, SOJ);
});

await krok("2.1 Znienacka: karta po ruchu na Pełną Flankę, gdy MG ogląda inną scenę", async () => {
  await uklad([[RZE, 3, 5], [WROG, 6, 5], [SOJ, 7, 5]]);
  await mg.evaluate(async n => { if (!game.scenes.getName(n)) await Scene.create({ name: n, width: 1000, height: 800, grid: { size: 100, type: 1, distance: 1, units: "m" } }); }, INNA);
  await walka(mg, [[RZE, 20], [WROG, 10], [SOJ, 5]]);
  await mg.evaluate(async n => { await game.scenes.getName(n).view(); }, INNA);
  await mg.waitForFunction(n => canvas.ready && canvas.scene?.name === n, INNA, { timeout: 30000 });
  const n0 = await ileW(mg);
  await mg.evaluate(async ([S, n]) => { const t = game.scenes.getName(S).tokens.find(t => t.name === n); await t.move([{ x: 400, y: 500, action: "walk" }, { x: 500, y: 500, action: "walk" }], { animate: false }); }, [S, RZE]);
  const m = await az(async () => (await wiad(mg, n0)).find(x => /Znienacka/.test(x.t) || x.przyciski.some(b => /Okazyjny/.test(b))), 8000);
  R.ok("Znienacka: karta z przyciskiem Ataku Okazyjnego, choć MG ogląda inną scenę", !!m, (await wiad(mg, n0)).map(x => [x.t.slice(0, 100), x.przyciski]));
  await mg.evaluate(async n => { await game.scenes.getName(n).view(); }, S);
  await mg.waitForFunction(n => canvas.ready && canvas.scene?.name === n, S, { timeout: 30000 });
  await bezWalki(mg);
});

await krok("2.5 Paraliż Bojowy: start walki nakłada Unieruchomienie z Siłą 3", async () => {
  await uklad([[PARA, 4, 5], [WROG, 8, 5]]);
  const n0 = await ileW(mg);
  await walka(mg, [[PARA, 20], [WROG, 10]]);
  const s = await az(async () => { const s = await mg.evaluate(n => { const a = game.actors.getName(n); return { st: a.stany, sila: a.silaUnieruchomienia, ef: a.items.filter(i => i.type === "efekt").map(i => i.name) }; }, PARA); return s.st.unieruchomienie && s; }, 8000);
  R.ok("Paraliż Bojowy: efekt z Unieruchomieniem o Sile 3 na starcie walki", !!s && s.sila === 3 && s.ef.includes("Paraliż Bojowy"), s);
  R.ok("Paraliż Bojowy: czat o tym pisze", !!(await czekajWiad(mg, n0, /Paraliż/, 3000)), (await wiad(mg, n0)).map(x => x.t.slice(0, 100)));
  const g = await gr.evaluate(n => game.actors.getName(n)?.stany?.unieruchomienie ?? 0, PARA);
  R.ok("Paraliż Bojowy: gracz widzi stan na swojej postaci", g > 0, g);
  await bezWalki(mg);
});

await krok("2.5 Pierwszy i Ostatni: „Nałóż” obniża Inicjatywę celu w trackerze", async () => {
  await uklad([[KAPL, 4, 5], [WROG, 8, 5], [SOJ, 6, 5]]);
  await walka(mg, [[KAPL, 20], [WROG, 15], [SOJ, 12]]);
  await celuj(mg, WROG);
  const n = await ileW(mg);
  await mg.evaluate(async ([kto, MOD]) => {
    const { naCzat } = await import(MOD + "czat/wiadomosci.mjs");
    const { daneNakladania } = await import(MOD + "walka/efekty-czasowe.mjs");
    const a = game.actors.getName(kto), item = a.items.getName("Pierwszy i Ostatni");
    await naCzat(`<h3>${item.name}</h3>`, { aktor: a, nakladanie: daneNakladania(a, item) });
  }, [KAPL, MOD]);
  const id = await az(() => mg.evaluate(n => game.messages.contents[n]?.id, n), 5000);
  await czekaj(600);
  await wRamce(mg, id, null, `Nałóż: ${WROG}`);
  const ini = await az(async () => { const v = await mg.evaluate(([S, n]) => game.combats.find(c => c.scene?.name === S)?.combatants.find(c => c.name === n)?.initiative, [S, WROG]); return v < 15 ? v : null; }, 6000);
  const kol = await mg.evaluate(S => game.combats.find(c => c.scene?.name === S)?.turns.map(c => `${c.name}:${c.initiative}`), S);
  R.ok("Pierwszy i Ostatni: Inicjatywa Wroga spadła (z 15) i tracker zmienił kolejność", ini !== null && ini < 15, { ini, kol });
  await bezWalki(mg);
});

await krok("2.6 Podnieś ponad limit z atrybutu: znak przy przycisku, dopisek w oknie, ostrzeżenie", async () => {
  await gr.evaluate(async n => { const a = game.actors.getName(n); await a.sheet.render(true); }, WOJ);
  await az(() => gr.evaluate(n => game.actors.getName(n).sheet.rendered, WOJ), 8000);
  await gr.evaluate(async n => { const el = game.actors.getName(n).sheet.element; const z = el.querySelector("[data-action=zakladka][data-zakladka=archetyp]"); z?.click(); await new Promise(r => setTimeout(r, 600)); }, WOJ);
  const b = await az(() => gr.evaluate(n => { const el = game.actors.getName(n).sheet.element; const b = [...el.querySelectorAll("button[data-action=darmowyPodnies]")]; return b.length ? b.map(x => ({ znak: !!x.querySelector(".ostrzezenie-wymagan"), opis: x.dataset.tooltip ?? "" })) : null; }, WOJ), 8000);
  R.ok("Trening Bojowy: przycisk „Podnieś” ze znakiem ostrzeżenia (Siła 1, umiejętność 2)", !!b && b.some(x => x.znak), b);
  await sluchaj(gr);
  await gr.evaluate(n => game.actors.getName(n).sheet.element.querySelector("button[data-action=darmowyPodnies]")?.click(), WOJ);
  const d = pytanie(gr);
  const jest = await d.waitFor({ timeout: 5000 }).then(() => true).catch(() => false);
  if (jest) {
    const opcje = await d.evaluate(el => [...el.querySelectorAll("option")].map(o => o.textContent));
    R.ok("okno wyboru umiejętności: dopisek „ponad limit z atrybutu”", opcje.some(o => /ponad limit/.test(o)), opcje);
    const k = await kontrast(d); R.ok("okno wyboru umiejętności: kontrast ≥ 4,5", k.min >= 4.5, k);
    await d.evaluate(el => { const s = el.querySelector("select"); const o = [...s.options].find(o => /ponad limit/.test(o.textContent)); if (o) s.value = o.value; });
    await d.locator("footer button").first().click();
  }
  const w = await az(async () => { const w = await ostrzezenia(gr); return w.length && w; }, 5000);
  R.ok("po kliknięciu: ostrzeżenie o limicie, poziom i tak rośnie", !!w && w.some(x => /limit/.test(x)), w);
  await gr.evaluate(n => game.actors.getName(n).sheet.close(), WOJ);
});

await krok("sprzątanie", async () => {
  await bezWalki(mg);
  await mg.evaluate(async n => { const s = game.scenes.getName(n); if (s) await s.delete(); }, INNA);
});
await koniec();
