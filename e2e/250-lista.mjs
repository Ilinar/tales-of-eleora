// Lista „Foundry do poprawy” (25.12.2026): 8 punktów.
import { start, inkantuj, MODLITWA, SLOWO, panelMagii, st, ile, nowe, znacznik, czekajNa, wRamce, czekaj, az, zeruj, cel, OUT, MOD, ramki, motyw } from "./pomoc-160.mjs";
import { przygotuj, A } from "./160-przygotuj.mjs";
import * as pom from "./pom.mjs";
const T = "tales-of-eleora";
const { R, mg, gr, krok, koniec } = await start("250");
R.info("powiadomienia MG przy starcie: " + JSON.stringify(mg.powiadomienia));
R.info("ustawienie: " + await mg.evaluate(() => game.settings.get("tales-of-eleora", "nastawieniePoprawione")));
await krok("przygotuj", async () => { const r = await przygotuj(mg, gr, R); R.info("brak: " + JSON.stringify(r.brak)); });
const okno = async (p, f) => { await f(); const o = p.locator(".eleora-okno-testu").last(); await o.waitFor(); await czekaj(300); return o; };

const menuKosci = async id => { for (let i = 0; ; i++) { try { await czekaj(1500); return await pom.menu(gr, id, "Użyj Kości Heroizmu"); } catch (e) { if (i === 3 || !/attached/.test(e.message)) throw e; } } };
await krok("7 Heroizm po nieudanej Inwokacji", async () => {
  await zeruj(mg, A.KAP);
  await mg.evaluate(n => game.actors.getName(n).update({ "system.heroizm.wartosc": 3 }), A.KAP);
  const od = await znacznik(gr);
  const { karta } = await inkantuj(gr, A.KAP, "Podstawowa Inwokacja", { sel: MODLITWA, k: ile(0) });
  const zerw = await czekajNa(gr, od, /Świętokradztwo/);
  R.ok("porażka: karta Zerwania z Przyjmij Zmęczenie", !!zerw?.skutek, zerw?.t);
  const po = await st(gr, A.KAP);
  R.ok("porażka: nic nie trwa", po.forma === "");
  await wRamce(mg, zerw.id, "", "Przyjmij");
  R.ok("MG przyjął Zmęczenie", await az(async () => (await st(gr, A.KAP)).stany.zmeczenie === 1), (await st(gr, A.KAP)).stany);
  const od2 = await znacznik(gr);
  await menuKosci(karta.id);
  const k = await az(async () => { const s = await st(gr, A.KAP); return s.forma === "wiara" && s; });
  R.ok("po Kości trwa Litania", !!k, k || await st(gr, A.KAP));
  const wynik = await czekajNa(gr, od2, /zaczyna Litanię/);
  R.ok("karta ma obszar", !!wynik?.obszar, wynik?.t);
  R.ok("Zmęczenie cofnięte", await az(async () => !(await st(gr, A.KAP)).stany.zmeczenie), (await st(gr, A.KAP)).stany);
  R.ok("karta Zerwania bez przycisku", await az(async () => !(await ramki(gr, zerw.id)).some(r => r.przyciski.length)), await ramki(gr, zerw.id));
  const s = await st(gr, A.KAP);
  R.ok("Akcja i Koncentracja zapłacone raz", s.A === 1 && s.konMod === -1 && s.kroki.length === 1, { A: s.A, konMod: s.konMod, kroki: s.kroki });
  R.ok("przycisk Połóż obszar widać", await gr.evaluate(id => /Połóż obszar/.test(document.querySelector(`.chat-log li[data-message-id="${id}"]`)?.textContent), wynik.id));
  // Wezwanie: porażka, w której Litania trwała; po Kości wraca z dwoma krokami.
  const w = await inkantuj(gr, A.KAP, "Płynący Powoli", { sel: MODLITWA, k: ile(0) });
  R.ok("Wezwanie nieudane: Litania zerwana", await az(async () => (await st(gr, A.KAP)).forma === ""));
  await menuKosci(w.karta.id);
  const k2 = await az(async () => { const s = await st(gr, A.KAP); return s.kroki.length === 2 && s; });
  R.ok("Wezwanie po Kości: Litania wraca z obydwoma krokami", !!k2, (await st(gr, A.KAP)).kroki);
  // Inne zaklęcie w międzyczasie.
  const w2 = await inkantuj(gr, A.KAP, "Pokonujący Przeszkody", { sel: MODLITWA, k: ile(0) });
  await az(async () => (await st(gr, A.KAP)).forma === "");
  await inkantuj(gr, A.KAP, "Podstawowa Inwokacja", { sel: MODLITWA, k: ile(3), bezKosztu: true });
  await menuKosci(w2.karta.id); await czekaj(1500);
  const s3 = await st(gr, A.KAP);
  R.ok("nowa Litania nie jest nadpisana", s3.kroki.length === 1 && s3.kroki[0].r === "inwokacja", s3.kroki);
});

await krok("6 i 8 Arkana", async () => {
  await zeruj(mg, A.MAG);
  await panelMagii(gr, A.MAG);
  const f = await gr.evaluate(async n => { const a = game.actors.getName(n), i = a.items.find(i => i.type === "formula" && i.name === "Podstawowa Formuła"), o = a.items.getName("Uderzenie");
    const k = (x, m, w) => ({ przedmiot: o.id, nazwa: x, rodzaj: m ? "intencja" : "wolne", miejsce: m, wzmocnienia: w, sukcesy: 3, trudnosc: 1, udany: true, wiadomosc: "" });
    await a.update({ "system.magia.inkantacja": { forma: "arkana", zrodlo: i.id, nazwa: i.name, kroki: [k("Uderzenie", 1, 0), k("Ogień", 0, 2)], wTurze: true, karta: 0 } });
    await new Promise(r => setTimeout(r, 800)); return a.sheet.element.querySelector(".wolne-slowa")?.textContent; }, A.MAG);
  R.ok("Wolne Słowa: Ogień +2", f?.includes("Ogień +2"), f);
  await zeruj(mg, A.MAG); await cel(gr, A.W);
  await gr.evaluate(n => { const a = game.actors.getName(n); return a.setFlag("tales-of-eleora", "formulaArkanow", a.items.find(i => i.type === "formula" && i.name === "Podstawowa Formuła").id); }, A.MAG); await czekaj(500);
  const { okno: o, karta } = await inkantuj(gr, A.MAG, "Na Kogoś", { sel: SLOWO, k: ile(3), bezKosztu: true,
    ustaw: async ok => { const v = await ok.locator("select[name=sporTest]").evaluate(e => [e.value, e.selectedOptions[0].textContent, e.options[0].textContent]); R.ok("domyślna Obrona celu", v[0] === "obrona" && v[1] === "Obrona celu", v); await ok.screenshot({ path: OUT + "250-obrona-celu.png" }).catch(() => {}); } });
  const pr = await mg.evaluate(id => [...document.querySelectorAll(`.chat-log li[data-message-id="${id}"] .spor .przyciski button`)].map(b => b.textContent.trim()), karta.id);
  R.ok("cel ma tylko obronę", pr.length === 4 && !pr.includes("Odpowiedz"), pr);
  await okno(mg, () => pom.klik(mg, karta.id, "[data-akcja=sporObrona][data-reakcja=obrona]"));
  await pom.rzucWOknie(mg);
  R.ok("cel obronił się z czatu", await az(() => mg.evaluate(id => !!game.messages.get(id).flags["tales-of-eleora"].karta.spor.cele[0].odpowiedz, karta.id)));
  const c = await mg.evaluate(async M => Object.keys((await import(M + "walka/spor.mjs")).opcjeTestow()).includes("obrona"), MOD);
  R.ok("test ciągły bez Obrony celu", c === false);
});

const B = i => `T26 Bestia ${i}`;
await krok("4 Osaczenie", async () => {
  await mg.evaluate(async () => { for (const w of [...game.combats]) await w.delete(); });
  const nowy = await mg.evaluate(async () => { const a = await Actor.create({ name: "T26 Nowy", type: "postac" }), b = await Actor.create({ name: "T26 B", type: "bestia" }); const r = [a.prototypeToken.disposition, b.prototypeToken.disposition]; await a.delete(); await b.delete(); return r; });
  R.ok("nowa postać przyjazna, bestia wroga", nowy[0] === 1 && nowy[1] === -1, nowy);
  await mg.evaluate(async ([kap, naz]) => {
    for (const n of naz) await game.actors.getName(n)?.delete();
    const sc = canvas.scene, g = sc.grid.size, k = sc.tokens.find(t => t.name === kap);
    await sc.deleteEmbeddedDocuments("Token", sc.tokens.filter(t => t.name.startsWith("T26")).map(t => t.id));
    await k.update({ x: 12 * g, y: 6 * g, disposition: -1 }, { animate: false });
    const p = [[11, 6], [13, 6], [12, 5], [12, 7]];
    for (const [i, n] of naz.entries()) {
      const a = await Actor.create({ name: n, type: "bestia", system: { atrybuty: { intelekt: { wartosc: 1 }, sila: { wartosc: 3 }, zrecznosc: { wartosc: 3 } } } });
      const d = await a.getTokenDocument({ x: p[i][0] * g, y: p[i][1] * g, name: n }); await sc.createEmbeddedDocuments("Token", [d.toObject()]);
    }
  }, [A.KAP, [1, 2, 3, 4].map(B)]);
  await czekaj(800);
  const licz = () => mg.evaluate(async ([M, n]) => (await import(M + "walka/polozenie.mjs")).osaczenieZetonu(canvas.scene.tokens.find(t => t.name === n)), [MOD, A.KAP]);
  const nast = d => mg.evaluate(([n, d]) => canvas.scene.tokens.find(t => t.name === n).update({ disposition: d }), [A.KAP, d]);
  const wrogi = await licz(); await nast(1); const przyj = await licz();
  R.ok("PRZYCZYNA: postać z wrogim żetonem nie jest Osaczona, z przyjaznym jest", wrogi.osaczony === false && przyj.osaczony === true, { wrogi, przyj });
  const obrona = async () => {
    const o = await okno(gr, () => gr.evaluate(([n, M]) => { import(M + "walka/atak.mjs").then(m => m.rzutObrony(game.actors.getName(n), "obrona")); }, [A.KAP, MOD]));
    const w = await o.evaluate(e => [...e.querySelectorAll("table.zrodla tr")].map(t => t.textContent.replace(/\s+/g, " ").trim() + " " + (t.querySelector(".wartosc input")?.value ?? "")).filter(t => /Osacz/.test(t)));
    await gr.evaluate(async () => { for (const a of [...foundry.applications.instances.values()]) if (a.element?.classList.contains("eleora-okno-testu")) await a.close(); });
    return w;
  };
  const w0 = await obrona();
  R.ok("poza walką: kara z mapy, bez stanu", w0.length === 1 && / -2$/.test(w0[0]) && !(await st(mg, A.KAP)).stany.osaczenie, w0);
  await mg.evaluate(async () => { const c = await Combat.create({ scene: canvas.scene.id, active: true }); await c.createEmbeddedDocuments("Combatant", canvas.scene.tokens.filter(t => /T26|Kapłan/.test(t.name)).map(t => ({ tokenId: t.id, sceneId: canvas.scene.id, actorId: t.actorId }))); await c.rollAll(); await c.startCombat(); });
  const ma = async v => az(async () => !!(await st(mg, A.KAP)).stany.osaczenie === v, 6000);
  R.ok("start walki: stan jest", await ma(true));
  const ef = () => gr.evaluate(n => game.actors.getName(n).effects.filter(e => e.statuses.has("osaczenie")).map(e => [e.name, e.img, e.showIcon === CONST.ACTIVE_EFFECT_SHOW_ICON.ALWAYS]), A.KAP);
  R.ok("jeden efekt z ikoną", await az(async () => { const x = await ef(); return x.length === 1 && x[0][1] && x[0][2]; }), await ef());
  await gr.screenshot({ path: OUT + "250-osaczenie.png" });
  const w1 = await obrona(); R.ok("w walce: jedna kara −2", w1.length === 1 && / -2$/.test(w1[0]), w1);
  const rusz = (n, x, y) => mg.evaluate(async ([n, x, y]) => { const t = canvas.scene.tokens.find(t => t.name === n), g = canvas.scene.grid.size; await t.update({ x: x * g, y: y * g }, { animate: false }); }, [n, x, y]);
  await rusz(B(4), 12, 9); R.ok("bestia odeszła: stan zniknął", await ma(false));
  const w2 = await obrona(); R.ok("bez kary", w2.length === 0, w2);
  await rusz(B(4), 12, 7); R.ok("wróciła: stan znów jest", await ma(true));
  await mg.evaluate(n => canvas.scene.tokens.find(t => t.name === n).actor.ustawStan("nieprzytomnosc", 1), B(1)); R.ok("nieprzytomna nie osacza", await ma(false));
  await mg.evaluate(n => canvas.scene.tokens.find(t => t.name === n).actor.ustawStan("nieprzytomnosc", 0), B(1)); R.ok("ocknęła się: stan jest", await ma(true));
  await mg.evaluate(n => canvas.scene.tokens.find(t => t.name === n).update({ hidden: true }), B(2)); R.ok("ukryta nie osacza", await ma(false));
  await mg.evaluate(n => game.actors.getName(n).toggleStatusEffect("osaczenie"), A.KAP); await rusz(B(4), 12, 9); await czekaj(1200);
  R.ok("nałożone ręcznie zostaje", await ma(true));
  await mg.evaluate(n => game.actors.getName(n).toggleStatusEffect("osaczenie"), A.KAP);
  await mg.evaluate(n => canvas.scene.tokens.find(t => t.name === n).update({ hidden: false }), B(2)); await rusz(B(4), 12, 7); await ma(true);
});

await krok("5 stopka walki", async () => {
  for (const m of ["dark", "light"]) {
    await motyw(mg, m); await mg.evaluate(async () => { ui.sidebar.changeTab("combat", "primary"); await ui.combat.render(); }); await czekaj(800);
    const r = await mg.evaluate(() => { const b = document.querySelector("#sidebar button.combat-control-lg, .combat-sidebar button.combat-control-lg"), s = b.querySelector("span"); const wynik = [];
      for (const t of [s.textContent, "Zakończ spotkanie"]) { s.textContent = t; const g = document.createRange(); g.selectNodeContents(s); wynik.push({ t, linie: new Set([...g.getClientRects()].map(x => Math.round(x.top))).size, miesci: b.scrollWidth <= b.clientWidth + 1, szer: b.clientWidth, napis: Math.round(g.getBoundingClientRect().width) }); } return wynik; });
    R.ok(`napis w jednej linijce (${m})`, r.every(x => x.linie === 1 && x.miesci), r);
    await mg.locator(".combat-controls").first().screenshot({ path: OUT + `250-walka-${m}.png` });
  }
  await mg.evaluate(() => ui.sidebar.changeTab("chat", "primary"));
});

await krok("4b koniec walki", async () => {
  await mg.evaluate(async () => { await game.combat.delete(); });
  R.ok("koniec walki zdejmuje stan", await az(async () => !(await st(mg, A.KAP)).stany.osaczenie), (await st(mg, A.KAP)).stany);
});

await krok("2 i 3 bestia", async () => {
  await motyw(mg, "dark");
  const kl = async sel => mg.evaluate(([n, sel]) => { const a = canvas.scene.tokens.find(t => t.name === n).actor; const e = a.sheet.element.querySelector(sel); if (!e) throw new Error("brak " + sel); e.click(); }, [B(1), sel]);
  const s = () => st(mg, B(1));
  await mg.evaluate(async n => { const a = canvas.scene.tokens.find(t => t.name === n).actor; await a.update({ "system.akcje.wartosc": 2, "system.reakcje.wartosc": 1 }); await a.sheet.render(true); }, B(1)); await czekaj(800);
  const poza = await mg.evaluate(() => [...document.querySelectorAll(".arkusz-bestii .statystyka button")].filter(b => { const r = b.getBoundingClientRect(), k = b.closest(".statystyka").getBoundingClientRect(); return r.right > k.right || r.left < k.left; }).length); R.ok("przyciski mieszczą się w kafelkach", poza === 0, poza);
  await mg.locator(".arkusz-bestii .statystyki-bestii").last().screenshot({ path: OUT + "250-bestia.png" });
  await kl("[data-akcja=przygotowanie]"); R.ok("Przygotowanie: A−1, R+1", await az(async () => { const x = await s(); return x.A === 1 && x.R === 2; }), await s().then(x => [x.A, x.R]));
  await kl("[data-akcja=zaslona]"); R.ok("Zasłona użyta", await az(async () => (await s()).A === 0));
  await cel(mg, A.KAP);
  await okno(mg, () => kl("[data-action=atak][data-koszt=reakcja]")); await pom.rzucWOknie(mg);
  R.ok("Atak Okazyjny zużył Reakcję", await az(async () => { const x = await s(); return x.R === 1 && x.A === 0; }), await s().then(x => [x.A, x.R]));
  const o = await okno(mg, () => mg.evaluate(([n, M]) => { const a = canvas.scene.tokens.find(t => t.name === n).actor; import(M + "walka/atak.mjs").then(m => m.rzutObrony(a, "obrona")); }, [B(1), MOD]));
  R.ok("Zasłona w oknie obrony", /Zasłona/.test(await o.innerText()));
});

await krok("1 kreator", async () => {
  await mg.evaluate(() => ui.notifications.clear());
  await mg.evaluate(async ([n, M]) => { const { KreatorPostaci } = await import(M + "apps/kreator-postaci.mjs"); await KreatorPostaci.otworz(game.actors.getName(n)); }, [A.KAP, MOD]);
  const k = mg.locator(".kreator-postaci").last(); await k.waitFor(); await k.locator("[data-action=krok][data-krok=atuty]").first().click();
  await k.locator(".ukryj-niedostepne").waitFor();
  const licz = () => k.evaluate(e => ({ czerwone: e.querySelectorAll("details .ostrzezenie-wymagan").length, wszystkie: e.querySelectorAll("details .lista-przedmiotow > li").length, naglowki: [...e.querySelectorAll("summary")].map(s => s.textContent) }));
  const a = await licz(); await k.locator(".ukryj-niedostepne input").check(); await az(async () => (await licz()).czerwone === 0); const b = await licz();
  R.ok("przełącznik ukrywa tylko niedostępne", a.czerwone > 0 && b.czerwone === 0 && b.wszystkie === a.wszystkie - a.czerwone, { a, b });
  await k.screenshot({ path: OUT + "250-kreator.png" });
  R.ok("zaznaczenie zostaje po odświeżeniu", await k.locator(".ukryj-niedostepne input").isChecked());
  await k.locator(".ukryj-niedostepne input").uncheck(); await az(async () => (await licz()).czerwone > 0); R.ok("odznaczenie pokazuje wszystkie", (await licz()).wszystkie === a.wszystkie);
});
await mg.evaluate(async () => { for (const a of game.actors.filter(a => a.name.startsWith("T26"))) await a.delete(); await canvas.scene.deleteEmbeddedDocuments("Token", canvas.scene.tokens.filter(t => t.name.startsWith("T26")).map(t => t.id)); });
await koniec();
