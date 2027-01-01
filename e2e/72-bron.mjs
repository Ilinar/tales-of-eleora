import { przegladarka, zaloguj, Raport, kosci, arkusz, OUT, czekaj, az, eq, karta, rzut, li, akt, dialog, zKompendium, motyw, menu } from "./pom.mjs";
const R = new Raport(), b = await przegladarka(), p = await zaloguj(b, "Gracz2"), N = "T7 Broń";
const TYLKO = process.argv[2]; const krok = async (n, f) => { if (TYLKO && !new RegExp(TYLKO).test(n)) return; try { await f(); } catch (e) { R.ok(n, false, e.message.replace(/\u001b\[\d+m/g,"").slice(-700)); await p.screenshot({ path: OUT + `72-${n}.png` }); } };
const a = () => akt(p, N), ust = d => p.evaluate(([n, d]) => game.actors.getName(n).update(d), [N, d]), wiersz = t => k.locator(".tabela-atakow tbody tr", { hasText: t });
for (const n of ["Miecz", "Łuk Długi", "Bola", "Halabarda"]) { const o = await zKompendium(p, "bron", n) ?? await p.evaluate(async n => { const q = game.packs.get("tales-of-eleora-core.bron"), i = (await q.getIndex()).find(x => x.name.toLowerCase() === n.toLowerCase()); return i ? (await q.getDocument(i._id)).toObject() : null; }, n); if (await p.evaluate(([N, n]) => game.actors.getName(N).items.some(i => i.name.toLowerCase() === n.toLowerCase()), [N, n])) continue; if (!o) { R.ok(`broń ${n} jest w kompendium`, false); continue; } await p.evaluate(([n, o]) => game.actors.getName(n).createEmbeddedDocuments("Item", [o]), [N, o]); }
// Poprzednie uruchomienie zostawia część broni poza ręką.
await p.evaluate(n => { const a = game.actors.getName(n); return a.updateEmbeddedDocuments("Item", a.items.filter(i => i.type === "bron" && !i.system.bezBroni).map(i => ({ _id: i.id, "system.miejsce": "uzbrojenie", "system.zalozona": true, "system.naladowanie": 0, "system.zacieta": false }))); }, N);
const k = await arkusz(p, N); await k.locator("[data-action=zakladka][data-zakladka=bitwa]").click(); await kosci(p, [6, 5, 1]);
const reset = () => ust({ "system.akcje.wartosc": 2, "system.reakcje.wartosc": 1 });
await krok("A i R", async () => {
  for (const [t, sel] of [["Miecz", "[data-action=atak]"], ["Atak bez broni", "[data-akcja=atakBezBroni]"]]) {
    await reset(); await czekaj(400); await wiersz(t).locator(`${sel}[data-koszt=akcja]`).click(); await p.locator(".eleora-okno-testu").waitFor(); await p.locator(".eleora-okno-testu [data-action=close]").first().click(); await czekaj(500);
    R.ok(`${t}: zamknięte okno nic nie zabiera`, (await a()).A === 2);
    const kA = await rzut(p, N, () => wiersz(t).locator(`${sel}[data-koszt=akcja]`).click()); await az(async () => (await a()).A === 1); let s = await a(); R.ok(`${t}: A zabiera Akcję`, s.A === 1 && s.R === 1 && !/Okazyjny/.test(kA.k.tytul), [s.A, s.R, kA.k.tytul]);
    const kR = await rzut(p, N, () => wiersz(t).locator(`${sel}[data-koszt=reakcja]`).click()); await az(async () => (await a()).R === 0); s = await a(); R.ok(`${t}: R zabiera Reakcję, Atak Okazyjny`, s.A === 1 && s.R === 0 && /Atak Okazyjny/.test(kR.k.tytul), [s.A, s.R, kR.k.tytul]);
  }
});
await krok("łuk", async () => {
  await reset(); await czekaj(400); const w = wiersz(/Łuk/i); R.ok("łuk 0/2, przyciski ładowania", /0\/2/.test(await w.innerText()) && await w.locator("[data-action=naladuj]").count() === 2);
  await w.locator("[data-action=naladuj][data-koszt=reakcja]").click(); await az(async () => /1\/2/.test(await w.innerText())); await w.locator("[data-action=naladuj][data-koszt=akcja]").click(); await az(async () => /naładowana/i.test(await w.innerText()));
  const s = await a(); R.ok("R, potem A: naładowany, −1 i −1", /naładowana/i.test(await w.innerText()) && s.A === 1 && s.R === 0 && await w.locator("[data-action=atak]").count() === 2, [s.A, s.R, await w.innerText()]);
  await rzut(p, N, () => w.locator("[data-action=atak][data-koszt=akcja]").click()); R.ok("strzał rozładowuje", await az(async () => /0\/2/.test(await w.innerText())));
  await w.locator("[data-action=ladowanie]").click(); await az(async () => /1\/2/.test(await w.innerText())); await w.locator("[data-action=ladowanie]").click({ button: "right" }); R.ok("znaczek: klik dodaje, prawy cofa", await az(async () => /0\/2/.test(await w.innerText())));
});
await krok("zacięcie", async () => {
  await p.evaluate(n => { const a = game.actors.getName(n); return a.deleteEmbeddedDocuments("Item", a.items.filter(i => i.type === "bron" && /Muszkiet/i.test(i.name)).map(i => i.id)); }, N);
  const o = await p.evaluate(async () => { const q = game.packs.get("tales-of-eleora-core.bron"); for (const i of await q.getDocuments()) if (i.system.rodzaje.includes("palna") || i.system.przeladowanie && /Muszkiet/i.test(i.name)) if (/Muszkiet/i.test(i.name)) return i.toObject(); }); o.system.naladowanie = 2;
  await p.evaluate(([n, o]) => game.actors.getName(n).createEmbeddedDocuments("Item", [o]), [N, o]); await czekaj(500); await kosci(p, [1]); await ust({ "system.heroizm.wartosc": 2 });
  const w = wiersz(/Muszkiet/); await kosci(p, [6, 1, 1, 1, 1, 1, 1, 1]); const kz = await rzut(p, N, () => w.locator("[data-action=atak][data-koszt=akcja]").click()); R.ok("palna < 3 sukcesy: zacięta 0/4", await az(async () => /Zacięta\s*0\/4/i.test(await w.innerText())), await w.innerText());
  await menu(p, kz.id, "Użyj Kości Heroizmu"); R.ok("Kość Heroizmu zdejmuje zacięcie", await az(async () => !/Zacięta/i.test(await w.innerText())), await w.innerText()); await kosci(p, [6, 5, 1]);
});
await krok("dymki cech", async () => {
  for (const n of ["Bola", "Halabarda"]) { const ka = await rzut(p, N, () => wiersz(n).locator("[data-koszt=akcja]").click()); const c = await li(p, ka.id).locator("[data-tooltip]").evaluateAll(l => l.filter(e => !e.matches("button,img") ).map(e => [e.textContent.trim(), e.dataset.tooltip, e.dataset.tooltipHtml])); R.ok(`${n}: cechy mają dymki`, c.length > 0 && c.every(x => x[1] || x[2]), c); }
  await li(p, (await karta(p, N)).id).screenshot({ path: OUT + "72-halabarda.png" });
});
await krok("Pięści", async () => {
  await p.evaluate(async n => { const i = game.actors.getName(n).items.getName("Pięści"); if (i) await i.delete(); }, N); await czekaj(500); await reset(); await k.locator("[data-action=piesciEdytuj]").click(); const it = p.locator(".arkusz-przedmiotu").last(); await it.waitFor();
  const pi = () => p.evaluate(n => { const i = game.actors.getName(n).items.find(i => i.type === "bron" && i.system.bezBroni); return i && { n: i.name, ...i.system.toObject() }; }, N); R.ok("powstały Pięści, okno otwarte", (await pi())?.n === "Pięści");
  await it.locator("input[name='system.obrazenia']").fill("2"); await it.locator("input[name='system.obrazenia']").press("Tab"); await czekaj(500); await it.locator("select[name='system.typ']").selectOption("fizyczne"); await czekaj(500);
  await it.locator("multi-checkbox input[type=checkbox]").evaluateAll(l => l.find(e => e.value === "sieczna" || /Sieczna/.test(e.closest("label").textContent)).click()); await czekaj(600); await it.screenshot({ path: OUT + "72-piesci.png" });
  const d = await pi(); R.ok("zapis: 2, fizyczne, sieczna", d.obrazenia === 2 && d.typ === "fizyczne" && d.rodzaje.includes("sieczna"), [d.obrazenia, d.typ, d.rodzaje]); await it.locator("[data-action=close]").first().click(); await czekaj(300);
  let wier; const ka = await rzut(p, N, () => wiersz("Pięści").locator("[data-koszt=akcja]").click(), async o => { wier = await o.locator("tr .nazwa").allInnerTexts(); });
  R.ok("bez „Druga broń”, karta: 2 i Sieczna", !wier.some(x => /Druga broń/.test(x)) && /Sieczna/i.test(ka.t) && ka.k.atak.bron.obrazenia === 2, wier);
  // lista akcji: jedna broń w ręku + Pięści → bez pytania; dwie → pyta i pokazuje Pięści
  const zal = l => p.evaluate(([n, l]) => { const a = game.actors.getName(n); return a.updateEmbeddedDocuments("Item", a.items.filter(i => i.type === "bron" && !i.system.bezBroni).map(i => ({ _id: i.id, "system.zalozona": l.includes(i.name) }))); }, [N, l]);
  const atakLista = k.locator(".zdolnosc button", { hasText: /^\s*\S{0,2}\s*Atak\s*$/ }).first(); await zal(["Miecz"]); await czekaj(500); const k1 = await rzut(p, N, () => atakLista.evaluate(e => e.click())); R.ok("jeden miecz: atak mieczem bez pytania", k1?.k.atak.bron.nazwa === "Miecz", k1?.k.tytul);
  await zal(["Miecz", "Halabarda"]); await czekaj(500); await atakLista.evaluate(e => e.click()); const dl = p.locator(".application.dialog:not(.eleora-okno-testu)").last(); await dl.waitFor(); const t = await dl.innerText(); R.ok("dwie bronie: pyta, jest też Pięści", /Miecz/.test(t) && /Halabarda/.test(t) && /Pięści/.test(t), t); await dl.locator("[data-action=close]").first().click(); await czekaj(400);
  await p.evaluate(n => game.actors.getName(n).items.getName("Pięści").delete(), N); R.ok("po usunięciu wraca „Atak bez broni”", await az(async () => await wiersz("Atak bez broni").count() === 1));
});
await krok("wąska karta", async () => { for (const m of ["light", "dark"]) { await motyw(p, m); await k.evaluate(e => foundry.applications.instances.get(e.id).setPosition({ width: 620, height: 900, left: 5, top: 5 })); await czekaj(1500);
  const zle = await k.locator(".akcja-reakcja").evaluateAll(l => l.filter(d => d.children.length > 1).filter(d => { const [x, y] = [...d.children].map(e => e.getBoundingClientRect()); return Math.abs(x.top - y.top) > 2 || y.right > d.closest(".ramka").getBoundingClientRect().right; }).length); R.ok(`${m}: A i R obok siebie`, zle === 0, zle); await k.screenshot({ path: OUT + `72-waska-${m}.png` }); } });
R.ok("bez błędów w konsoli", !p.bledy.length, p.bledy.slice(0, 5)); R.podsumuj(); await b.close(); process.exit(0);
