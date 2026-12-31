import { przegladarka, zaloguj, Raport, kosci, OUT, czekaj, az, eq, karta, kartaId, rzut, li, klik, menu, cel, akt, T } from "./pom.mjs";
const R = new Raport(), b = await przegladarka(), [mg, gr] = await Promise.all([zaloguj(b, "Gamemaster"), zaloguj(b, "Gracz")]);
const TYLKO = process.argv[2]; const krok = async (n, f) => { if (TYLKO && !new RegExp(TYLKO).test(n)) return; try { await f(); } catch (e) { R.ok(n, false, e.message.slice(0, 300)); await mg.screenshot({ path: OUT + `71-mg.png` }); await gr.screenshot({ path: OUT + `71-gr.png` }); } };
const G = "T7 Gracz", W = "T7 Wróg", B = "T7 Wróg B";
for (const p of [mg, gr]) await p.waitForFunction(() => canvas.ready && canvas.tokens.placeables.length === 3);
const um = (p, n, u) => () => p.evaluate(([n, u]) => { const a = canvas.tokens.placeables.find(t => t.name === n).actor; game.eleora.testy.testUmiejetnosci(a, u); }, [n, u]);
const obr = (p, n, r) => () => p.evaluate(([n, r]) => { const a = canvas.tokens.placeables.find(t => t.name === n).actor; game.eleora.atak.rzutObrony(a, r); }, [n, r]);
const reset = () => mg.evaluate(async () => { for (const t of canvas.scene.tokens) await t.actor.update({ "system.reakcje.wartosc": 1, "system.akcje.wartosc": 2, "system.zdrowie.fizyczne": 0, "system.zdrowie.obuchowe": 0 }); });
await krok("obrona przed testem", async () => {
  await cel(gr, W); await kosci(gr, [6, 6, 1]); await kosci(mg, [6, 1, 1, 1]);
  let k = await rzut(gr, G, um(gr, G, "alchemia")); await li(mg, k.id).waitFor();
  const prz = await li(mg, k.id).locator(".spor button").allInnerTexts(); R.ok("MG: Odpowiedz + 4 przyciski obrony", eq(prz.map(x => x.trim().toLowerCase()), ["odpowiedz", "obrona", "unik", "parowanie", "bez obrony"]), prz);
  R.ok("gracz nie ma przycisków celu", await li(gr, k.id).locator(".spor button:visible").count() === 0);
  await li(mg, k.id).screenshot({ path: OUT + "71-spor-czeka.png" }).catch(() => {});
  await klik(mg, k.id, "[data-akcja=sporObrona][data-reakcja=unik]"); await mg.locator(".eleora-okno-testu button[data-action=ok]").click();
  let o = await az(async () => { const x = await kartaId(mg, k.id); return x.k.spor.cele[0].odpowiedz && x; });
  R.ok("Unik: wynik na karcie, Reakcja −1", /Unik/.test(o.html) && /Wygrywa/i.test(o.html) && (await akt(mg, W)).R === 0, [o.html.slice(0, 300), o.k.spor.cele[0].odpowiedz]);
  R.ok("bez obrażeń na karcie", !/Zadaj obrażenia/i.test(o.html));
  // Kość Heroizmu obrońcy zmienia wynik
  const przed = o.k.spor.cele[0].odpowiedz.sukcesy, ob = await karta(mg, W);
  await mg.evaluate(W => canvas.tokens.placeables.find(t => t.name === W).actor.update({ "system.heroizm.wartosc": 1 }), W);
  await menu(mg, ob.id, "Użyj Kości Heroizmu"); const po = await az(async () => { const s = (await kartaId(mg, k.id)).k.spor.cele[0].odpowiedz.sukcesy; return s > przed && s; });
  R.ok("Kość Heroizmu obrońcy poprawia wynik na karcie testu", po === przed + 3, [przed, po]);
  await li(mg, k.id).screenshot({ path: OUT + "71-spor-wynik.png" }).catch(() => {});
  await mg.evaluate(W => canvas.tokens.placeables.find(t => t.name === W).actor.ustawStan("zaskoczenie", 1), W); await reset();
  k = await rzut(gr, G, um(gr, G, "alchemia")); await li(mg, k.id).waitFor(); await klik(mg, k.id, "[data-akcja=sporObrona][data-reakcja=parowanie]"); await czekaj(900);
  R.ok("Zaskoczony: bez Parowania", !(await kartaId(mg, k.id)).k.spor.cele[0].odpowiedz && (await akt(mg, W)).R === 1 && await mg.locator(".eleora-okno-testu").count() === 0);
  await klik(mg, k.id, "[data-akcja=sporObrona][data-reakcja=brak]"); const br = await az(async () => (await kartaId(mg, k.id)).k.spor.cele[0].odpowiedz);
  R.ok("Bez obrony: 0 sukcesów", br?.sukcesy === 0, br); await mg.evaluate(W => canvas.tokens.placeables.find(t => t.name === W).actor.ustawStan("zaskoczenie", 0), W);
  await mg.evaluate(T => game.settings.set(T, "trybObrony", "prog"), T); await czekaj(400);
  k = await rzut(gr, G, um(gr, G, "alchemia")); await li(mg, k.id).waitFor(); await klik(mg, k.id, "[data-akcja=sporObrona][data-reakcja=obrona]"); await mg.locator(".eleora-okno-testu button[data-action=ok]").click();
  const pr = await az(async () => (await kartaId(mg, k.id)).k.spor.cele[0].odpowiedz); R.ok("stały próg: wynik = Obrona", pr?.sukcesy === (await akt(mg, W)).obrona, [pr, (await akt(mg, W)).obrona]);
  await mg.evaluate(T => game.settings.set(T, "trybObrony", "sporny"), T);
});
await krok("menu: test z testem", async () => {
  await reset(); await cel(gr); await cel(mg); await kosci(gr, [6, 6, 1]); await kosci(mg, [6, 1, 1]);
  const k1 = await rzut(gr, G, um(gr, G, "atletyka")), k2 = await rzut(mg, W, um(mg, W, "akrobatyka")); await li(gr, k2.id).waitFor(); await li(mg, k1.id).waitFor();
  const p1 = await menu(mg, k1.id, "Rozpocznij test sporny"); R.ok("menu: „Rozpocznij”", p1.includes("Rozpocznij test sporny") && !p1.includes("Broń się tym testem"), p1);
  R.ok("wiadomość wyróżniona", await li(mg, k1.id).evaluate(e => e.classList.contains("eleora-spor-start"))); await li(mg, k1.id).screenshot({ path: OUT + "71-start.png" }).catch(() => {});
  const p2 = await menu(mg, k2.id, "Przerwij test sporny"); R.ok("menu drugiego: „Broń się” i „Przerwij”", p2.includes("Broń się tym testem") && p2.includes("Przerwij test sporny"), p2);
  R.ok("przerwanie gasi wyróżnienie", !(await li(mg, k1.id).evaluate(e => e.classList.contains("eleora-spor-start"))));
  // gracz łączy swój rzut z cudzym: wykonuje MG przez gniazdo
  await menu(gr, k1.id, "Rozpocznij test sporny"); await menu(gr, k2.id, "Broń się tym testem");
  const o = await az(async () => { const x = await kartaId(gr, k1.id); return x.k.spor?.cele[0]?.odpowiedz && x; }); const s1 = 2 * 0 + (o?.k.wyniki ?? []).length;
  R.ok("wynik na pierwszej karcie", /Wygrywa T7 Gracz/i.test(o?.html ?? "") && /Akrobatyka/.test(o.html), [o?.html.slice(0, 260), s1]);
  await gr.evaluate(G => canvas.tokens.placeables.find(t => t.name === G).actor.update({ "system.heroizm.wartosc": 5 }), G); const pz = o.html; await menu(gr, k1.id, "Użyj Kości Heroizmu");
  const h = await az(async () => { const x = (await kartaId(gr, k1.id)).html; return x !== pz && /Heroizm/.test(x) && x; }); R.ok("Kość Heroizmu inicjatora zmienia przewagę", h && h.match(/Przewaga: (\d+)/i)?.[1] !== pz.match(/Przewaga: (\d+)/i)?.[1], [pz.match(/Przewaga: \d+/i)?.[0], h && h.match(/Przewaga: \d+/i)?.[0]]);
  await li(gr, k1.id).screenshot({ path: OUT + "71-menu-wynik.png" }).catch(() => {});
});
await krok("menu: atak z Unikiem", async () => {
  await reset(); await kosci(gr, [6]); await kosci(mg, [6, 1, 1, 1, 1, 1, 1, 1, 1]);
  const k1 = await rzut(gr, G, () => gr.evaluate(G => { game.eleora.atak.atakuj(canvas.tokens.placeables.find(t => t.name === G).actor); }, G)), k2 = await rzut(mg, W, obr(mg, W, "unik")); await li(mg, k1.id).waitFor();
  const r0 = await az(async () => (await akt(mg, W)).R === 0); await menu(mg, k1.id, "Rozpocznij test sporny"); await menu(mg, k2.id, "Broń się tym testem");
  const o = await az(async () => { const x = await kartaId(mg, k1.id); return x.k.atak.cele[0]?.obrona && x; });
  R.ok("atak bez celu + Unik: trafienie i obrażenia", /Trafienie/i.test(o?.html ?? "") && /Zadaj obrażenia/i.test(o.html), o?.html.slice(0, 300)); R.ok("Reakcja tylko raz", r0 && (await akt(mg, W)).R === 0);
  const hp = (await akt(mg, W)).hp; await klik(mg, k1.id, "[data-akcja=obrazenia]"); R.ok("obrażenia zadane celowi", await az(async () => (await akt(mg, W)).hp < hp), [hp, (await akt(mg, W)).hp]);
  await li(mg, k1.id).screenshot({ path: OUT + "71-atak.png" }).catch(() => {});
});
await krok("Precyzja", async () => {
  await reset(); await mg.evaluate(async G => { const a = game.actors.getName(G); await a.update({ "system.modDomyslne.precyzja": 3, "system.walka.cele": [] }); await a.createEmbeddedDocuments("Item", [{ name: "Próbna szabla", type: "bron", system: { zalozona: true, umiejetnosc: "bronLekka", atrybut: "zrecznosc", obrazenia: 3, reakcje: "Precyzja" } }]); }, G);
  await cel(gr, W); await gr.evaluate(G => { game.actors.getName(G).precyzja(); }, G);
  const d = gr.locator(".application.dialog:not(.eleora-okno-testu)"); if (await d.count()) await d.last().locator("button[data-action]").first().click().catch(() => {});
  await az(async () => (await akt(gr, G)).R === 0); let wiersze; await kosci(gr, [6, 5, 1]);
  const at = u => rzut(gr, G, () => gr.evaluate(G => { const a = game.actors.getName(G); game.eleora.atak.atakuj(a, a.items.getName("Próbna szabla")); }, G), u);
  const czyt = async o => { wiersze = await o.locator("tr").evaluateAll(l => l.filter(t => t.querySelector(".nazwa")).map(t => [t.querySelector(".nazwa").textContent.replace(/\s+/g, " ").trim(), Number(t.querySelector("[type=number]")?.value ?? 0)])); };
  await at(czyt); const w = n => wiersze.find(([k]) => k.startsWith(n))?.[1]; R.ok("okno ataku: Celowanie +1, Precyzja +2", w("Celowanie") === 1 && w("Precyzja") === 2, wiersze);
  await czekaj(500); await at(czyt); R.ok("po ataku wiersze znikają", !w("Celowanie") && !w("Precyzja"), wiersze.map(x => x[0]));
});
R.ok("bez błędów w konsoli", ![...mg.bledy, ...gr.bledy].length, [...mg.bledy, ...gr.bledy].slice(0, 5)); R.podsumuj(); await b.close(); process.exit(0);
