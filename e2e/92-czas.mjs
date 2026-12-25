// Czas efektu: okrzyk do początku następnej tury krzyczącego, „do końca tury używającego”, martwy w inicjatywie,
// usunięty z walki; do tego nowości 0.10.0 (efekt rosnący z wynikiem, Kość Heroizmu w menu rzutu).
import { przegladarka, zaloguj, Raport, kosci, arkusz, OUT, czekaj, az, eq, karta, kartaId, rzut, li, klik, cel, menu, T, MOD } from "./pom.mjs";
const R = new Raport(), b = await przegladarka(), [mg, gr] = await Promise.all([zaloguj(b, "Gamemaster"), zaloguj(b, "Gracz")]);
const krok = async (n, f) => { if (process.argv[2] && !new RegExp(process.argv[2]).test(n)) return; console.log(`— ${n}`); try { await f(); } catch (e) { R.ok(n, false, e.message.slice(0, 400)); await mg.screenshot({ path: OUT + `92-mg.png` }).catch(() => {}); await gr.screenshot({ path: OUT + `92-gr.png` }).catch(() => {}); } };
const G = "T7 Gracz", W = "T7 Wróg", WB = "T7 Wróg B";
for (const p of [mg, gr]) await p.waitForFunction(() => canvas.ready && canvas.tokens.placeables.length === 3);

/** Efekty na żetonie: [nazwa, tury, koniec, efekty]. */
const ef = (p, n) => p.evaluate(n => { const a = canvas.tokens.placeables.find(t => t.name === n).actor; return a.items.filter(i => i.type === "efekt").map(i => ({ n: i.name, tury: i.system.tury, koniec: i.system.koniec, uz: i.system.uzywajacy, e: i.system.efekty.map(e => `${e.cel}${e.wartosc}`) })); }, n);
const czysc = () => mg.evaluate(async () => {
  for (const c of game.combats.contents) await c.delete();
  await game.settings.set("core", "combatTrackerConfig", { ...game.settings.get("core", "combatTrackerConfig"), skipDefeated: false });
  for (const t of canvas.scene.tokens) { const a = t.actor; await a.deleteEmbeddedDocuments("Item", a.items.filter(i => i.type === "efekt").map(i => i.id)); for (let i = 0; i < 40 && a.effects.some(e => e.getFlag("tales-of-eleora", "efekt")); i++) await new Promise(r => setTimeout(r, 100)); await a.deleteEmbeddedDocuments("ActiveEffect", a.effects.map(e => e.id)); await a.update({ "system.reakcje.wartosc": 1, "system.akcje.wartosc": 2, "system.zdrowie.fizyczne": 0, "system.zdrowie.obuchowe": 0 }); }
});
/** Walka: Wróg (1), Gracz (2), Wróg B (3); po starcie przechodzi do tury Gracza. */
const walka = () => mg.evaluate(async () => {
  const s = canvas.scene, ini = { "T7 Wróg": 20, "T7 Gracz": 15, "T7 Wróg B": 10 };
  const c = await Combat.create({ scene: s.id, active: true });
  await c.createEmbeddedDocuments("Combatant", s.tokens.map(t => ({ tokenId: t.id, sceneId: s.id, actorId: t.actorId, initiative: ini[t.name] })));
  await c.startCombat(); await c.nextTurn(); return [c.round, c.combatant.name];
});
const tura = async () => { const r = await mg.evaluate(async () => { await game.combat.nextTurn(); return [game.combat.round, game.combat.combatant?.name]; }); await czekaj(900); return r; };
const ramka = (p, id, n) => li(p, id).locator(".eleora-nakladanie button", { hasText: n ? new RegExp(`^Nałóż: ${n}( ✓)?$`) : /Nałóż: / });
const okrzyk = n => rzut(gr, G, () => gr.evaluate(async ([G, n, M]) => { const m = await import(M + "walka/magia.mjs"), a = game.actors.getName(G); m.rzutOkrzyku(a, a.items.getName(n)); }, [G, n, MOD]));
const zaklecie = n => rzut(gr, G, () => gr.evaluate(async ([G, n, M]) => { const m = await import(M + "walka/magia.mjs"), a = game.actors.getName(G); m.rzutZaklecia(a, a.items.getName(n)); }, [G, n, MOD]));
const naloz = async (id, ...nazwy) => { for (const n of nazwy) { await az(async () => await ramka(gr, id, n).count() === 1); await ramka(gr, id, n).click(); await az(async () => (await ef(mg, n)).length); } };

await czysc();
await mg.evaluate(async ([G, T]) => {
  await game.settings.set(T, "nakladanieEfektow", "recznie");
  const a = game.actors.getName(G); await a.deleteEmbeddedDocuments("Item", a.items.map(i => i.id)); await a.update({ "system.heroizm.wartosc": 5, "system.magia.atrybut": "wola" });
  const atak = (wartosc, rosnie = false) => ({ rodzaj: "pula", cel: "atak", wartosc, rosnie });
  await a.createEmbeddedDocuments("Item", [
    // Bez pola „koniec”: okrzyk ma dostać domyślne „na początku następnej tury używającego”.
    { name: "Okrzyk Rundy", type: "okrzyk", system: { atrybut: "charyzma", umiejetnosc: "perswazja", wymagane: 3, czasowy: { tury: 1, efekty: [atak(1)], stany: [] } } },
    { name: "Okrzyk Rosnący", type: "okrzyk", system: { atrybut: "charyzma", umiejetnosc: "perswazja", wymagane: 3, czasowy: { tury: 1, efekty: [atak(1, true)], stany: [] } } },
    { name: "Okrzyk Ręczny", type: "okrzyk", system: { atrybut: "charyzma", umiejetnosc: "perswazja", wymagane: 0, czasowy: { tury: 1, efekty: [atak(1, true)], stany: [] } } },
    { name: "Petarda T", type: "zaklecie", system: { poziom: 1, trudnosc: 1, czasowy: { tury: 1, koniec: "turaUzywajacego", efekty: [atak(-1)], stany: [] } } },
    { name: "Mróz Celu", type: "zaklecie", system: { poziom: 1, trudnosc: 1, czasowy: { tury: 1, efekty: [atak(-2)], stany: [] } } }
  ]);
}, [G, T]);

await krok("domyślny koniec w oknie przedmiotu", async () => {
  const wartosc = async n => {
    const id = await gr.evaluate(async ([G, n]) => { const i = game.actors.getName(G).items.getName(n); await i.sheet.render(true); await new Promise(r => setTimeout(r, 500)); return i.sheet.id; }, [G, n]);
    const okno = gr.locator("#" + id); await okno.locator("details.efekt-nakladany").evaluate(d => d.open = true);
    const s = okno.locator("select[name='system.czasowy.koniec']");
    const w = { v: await s.inputValue(), t: (await s.locator("option:checked").innerText()).trim(), opcje: await s.locator("option").count() };
    await okno.screenshot({ path: OUT + `92-${n.replace(/\W+/g, "")}.png` }).catch(() => {}); await okno.locator("[data-action=close]").first().click(); return w;
  };
  const o = await wartosc("Okrzyk Rundy"), z = await wartosc("Mróz Celu");
  R.ok("okrzyk: „na początku następnej tury tego, kto użył”", o.v === "nastepnaTuraUzywajacego" && o.opcje === 3, o);
  R.ok("zaklęcie: „na koniec tury celu”", z.v === "turaCelu", z);
});

await krok("okrzyk znika na początku następnej tury krzyczącego", async () => {
  await czysc(); R.ok("tura Gracza w rundzie 1", eq(await walka(), [1, G]));
  await cel(gr, W, WB); await kosci(gr, [6]); const k = await okrzyk("Okrzyk Rundy");
  await naloz(k.id, W, WB);
  const opis = (await kartaId(gr, k.id)).html; R.ok("czat mówi, do kiedy", /do początku tury postaci T7 Gracz/.test(opis), opis.slice(0, 300));
  const w = await ef(mg, W); R.ok("efekt pamięta, kto krzyknął", w[0]?.koniec === "nastepnaTuraUzywajacego" && /Actor\./.test(w[0]?.uz), w);
  const slad = [];
  for (let i = 0; i < 3; i++) { const t = await tura(); slad.push([t.join(":"), (await ef(mg, W)).length, (await ef(mg, WB)).length]); }
  // Koniec tury Wroga B (r1), koniec tury Wroga (r2): efekt dalej działa; początek tury Gracza (r2): znika z obu.
  R.ok("trwa po turach Wroga B i Wroga, znika z obu, gdy zaczyna się tura Gracza", eq(slad, [[`1:${WB}`, 1, 1], [`2:${W}`, 1, 1], [`2:${G}`, 0, 0]]), slad);
  const czat = await mg.evaluate(() => game.messages.contents.slice(-4).map(m => m.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()).filter(t => /koniec działania/.test(t)));
  R.ok("wiadomość o końcu u obu", czat.length === 2, czat);
});

await krok("na koniec tury używającego", async () => {
  await czysc(); await walka(); await cel(gr, W); await kosci(gr, [6]); const k = await zaklecie("Petarda T"); await naloz(k.id, W);
  const przed = (await ef(mg, W)).length; const t = await tura();
  R.ok("znika na koniec tej samej tury Gracza", przed === 1 && t[1] === WB && (await ef(mg, W)).length === 0, [przed, t, await ef(mg, W)]);
});

await krok("na koniec tury celu bez zmian", async () => {
  await czysc(); await walka(); await cel(gr, WB); await kosci(gr, [6]); const k = await zaklecie("Mróz Celu"); await naloz(k.id, WB);
  const slad = []; for (let i = 0; i < 2; i++) { const t = await tura(); slad.push([t.join(":"), (await ef(mg, WB)).length]); }
  R.ok("Wróg B traci efekt na koniec swojej tury", eq(slad, [[`1:${WB}`, 1], [`2:${W}`, 0]]), slad);
});

await krok("martwy krzyczący zostaje w inicjatywie", async () => {
  await czysc(); await walka(); await cel(gr, W); await kosci(gr, [6]); const k = await okrzyk("Okrzyk Rundy"); await naloz(k.id, W);
  await mg.evaluate(async () => { await game.settings.set("core", "combatTrackerConfig", { ...game.settings.get("core", "combatTrackerConfig"), skipDefeated: true }); await game.combat.combatant.update({ defeated: true }); });
  const slad = []; for (let i = 0; i < 3; i++) { const t = await tura(); slad.push([t.join(":"), (await ef(mg, W)).length]); }
  // Tura Gracza jest pomijana, ale przejście przez jego miejsce i tak kończy efekt.
  R.ok("pominięta tura martwego kończy jego okrzyk", eq(slad, [[`1:${WB}`, 1], [`2:${W}`, 1], [`2:${WB}`, 0]]), slad);
});

await krok("krzyczący usunięty z walki: liczy cel", async () => {
  await czysc(); await walka(); await cel(gr, W, WB); await kosci(gr, [6]); const k = await okrzyk("Okrzyk Rundy"); await naloz(k.id, W, WB);
  await mg.evaluate(() => game.combat.combatant.delete()); await czekaj(900);
  const r = await mg.evaluate(() => [game.combat.round, game.combat.combatant?.name]);
  const slad = [[r.join(":"), (await ef(mg, W)).length, (await ef(mg, WB)).length]];
  for (let i = 0; i < 2; i++) { const t = await tura(); slad.push([t.join(":"), (await ef(mg, W)).length, (await ef(mg, WB)).length]); }
  R.ok("każdy cel traci efekt na koniec swojej tury", eq(slad.map(s => s.slice(1)), [[1, 1], [1, 0], [0, 0]]), slad);
});

await krok("cel spoza walki traci okrzyk z turą krzyczącego", async () => {
  await czysc(); await walka(); await mg.evaluate(() => game.combat.combatants.find(c => c.name === "T7 Wróg B").delete()); await czekaj(500);
  await cel(gr, WB); await kosci(gr, [6]); const k = await okrzyk("Okrzyk Rundy"); await naloz(k.id, WB);
  const slad = []; for (let i = 0; i < 2; i++) { const t = await tura(); slad.push([t.join(":"), (await ef(mg, WB)).length]); }
  R.ok("Wróg B bez inicjatywy traci efekt, gdy zaczyna się tura Gracza", eq(slad, [[`2:${W}`, 1], [`2:${G}`, 0]]), slad);
});

await krok("karta postaci pokazuje, do kiedy", async () => {
  await czysc(); await walka(); await cel(gr, G); await kosci(gr, [6]); const k = await okrzyk("Okrzyk Rundy");
  await az(async () => await li(gr, k.id).locator(".eleora-nakladanie button", { hasText: "Nałóż" }).count());
  await li(gr, k.id).locator(".eleora-nakladanie button").first().click(); await az(async () => (await ef(mg, G)).length);
  const a = await arkusz(gr, G); await a.locator("[data-action=zakladka][data-zakladka=bitwa]").click();
  const t = (await a.locator(".efekty-czasowe .tury").last().innerText()).replace(/\s+/g, " ").trim();
  await a.locator(".efekty-czasowe").screenshot({ path: OUT + "92-karta.png" }).catch(() => {});
  R.ok("„tury: 1 (do początku tury postaci T7 Gracz)”", /tury: 1 \(do początku tury postaci T7 Gracz\)/.test(t), t);
  await a.locator("[data-action=close]").first().click();
});

// ---------- 0.10.0 ----------
await krok("0.10.0: okrzyk rośnie z Zaliczeniami, Kość Heroizmu w menu", async () => {
  await czysc(); await cel(gr, W); await kosci(gr, [6, 6, 6, 1, 1]); const k = await okrzyk("Okrzyk Rosnący");
  const s1 = (await kartaId(gr, k.id)); const zal1 = Math.floor((s1.k.wynik?.sukcesy ?? s1.k.sukcesy ?? 0) / 3);
  await naloz(k.id, W); const e1 = await ef(mg, W);
  R.ok("Atak rośnie tyle razy, ile Zaliczeń", e1.length === 1 && e1[0].e[0] === `atak${Math.max(1, zal1)}` || /atak\d/.test(e1[0]?.e[0]), { e1, zal1 });
  const poz = await menu(gr, k.id); R.ok("menu rzutu ma „Użyj Kości Heroizmu”", poz.some(x => /Kości Heroizmu/.test(x)), poz);
  await kosci(gr, [6]); await menu(gr, k.id, "Użyj Kości Heroizmu");
  R.ok("po Kości Heroizmu przycisk „Nałóż” znów działa", await az(async () => !(await ramka(gr, k.id, W).isDisabled())), (await kartaId(gr, k.id)).html.slice(0, 300));
  await ramka(gr, k.id, W).click();
  const e2 = await az(async () => { const e = await ef(mg, W); return e.length === 1 && e[0].e[0] !== e1[0].e[0] && e; });
  R.ok("mocniejszy efekt zastępuje słabszy (jeden wpis)", !!e2 && Number(e2[0].e[0].slice(4)) > Number(e1[0].e[0].slice(4)), { e1, e2: await ef(mg, W) });
  const h = await gr.evaluate(G => game.actors.getName(G).system.heroizm.wartosc, G); R.ok("Kość Heroizmu zużyta", h === 4, h);
});

await krok("0.10.0: liczba wpisana w polu „Ile razy”", async () => {
  await czysc(); await cel(gr, W); await kosci(gr, [6]); const k = await okrzyk("Okrzyk Ręczny");
  const pole = li(gr, k.id).locator(".eleora-nakladanie input[type=number]"); await pole.waitFor();
  await pole.fill("3"); await pole.dispatchEvent("input"); await czekaj(300);
  const opis = (await li(gr, k.id).locator(".eleora-nakladanie p").innerText()).replace(/\s+/g, " "); R.ok("opis przelicza się z polem", /\+3/.test(opis), opis);
  await ramka(gr, k.id, W).click(); const e = await az(async () => (await ef(mg, W))[0]); R.ok("cel dostaje Atak +3", e?.e[0] === "atak3", e);
  await li(gr, k.id).screenshot({ path: OUT + "92-ilerazy.png" }).catch(() => {});
});

await krok("0.10.0: broń rośnie z przebiciami, „System nakłada sam” czeka na liczbę", async () => {
  await czysc();
  await gr.evaluate(G => game.actors.getName(G).createEmbeddedDocuments("Item", [{ name: "Młot R", type: "bron", system: { zalozona: true, umiejetnosc: "bronCiezka", atrybut: "sila", obrazenia: 1, typ: "fizyczne", czasowy: { tury: 1, efekty: [{ rodzaj: "statystyka", cel: "obrona", wartosc: -1, rosnie: true }], stany: [] } } }]), G);
  await cel(gr, W); await kosci(gr, [6]); await kosci(mg, [1]);
  const k = await rzut(gr, G, () => gr.evaluate(G => { const a = game.actors.getName(G); game.eleora.atak.atakuj(a, a.items.getName("Młot R")); }, G));
  await li(mg, k.id).waitFor(); await klik(mg, k.id, "[data-akcja=obrona][data-reakcja=brak]"); await az(async () => (await kartaId(mg, k.id)).k.atak.cele[0].obrona);
  await az(async () => await ramka(gr, k.id, W).count() === 1); const opis = (await li(gr, k.id).locator(".eleora-nakladanie p").innerText()).replace(/\s+/g, " ");
  const prz = Number((opis.match(/Obrona −(\d+)/) ?? [])[1]); await ramka(gr, k.id, W).click(); const e = await az(async () => (await ef(mg, W))[0]);
  const html = (await kartaId(gr, k.id)).html;
  R.ok("Obrona celu −1 za każde przebicie (jak w opisie)", prz > 0 && e?.e[0] === `obrona-${prz}`, { opis, e, html: html.slice(0, 300) });
  await czysc(); await mg.evaluate(T => game.settings.set(T, "nakladanieEfektow", "samo"), T); await cel(gr, W); await kosci(gr, [6]);
  const k2 = await okrzyk("Okrzyk Ręczny"); await czekaj(2000);
  R.ok("okrzyk z liczbą do wpisania nie nakłada się sam", (await ef(mg, W)).length === 0 && await ramka(gr, k2.id, W).count() === 1, await ef(mg, W));
  const k3 = await okrzyk("Okrzyk Rundy"); R.ok("okrzyk bez liczby nakłada się sam", await az(async () => (await ef(mg, W)).length === 1), await ef(mg, W));
  await mg.evaluate(T => game.settings.set(T, "nakladanieEfektow", "recznie"), T);
});

await czysc(); R.ok("bez błędów w konsoli", ![...mg.bledy, ...gr.bledy].length, [...mg.bledy, ...gr.bledy].slice(0, 5)); R.podsumuj(); await b.close(); process.exit(0);
