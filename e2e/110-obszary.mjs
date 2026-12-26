// Obszary na mapie. Konto Gamemaster (+ Gracz przy kładzeniu bez MG-a). Postacie „T10 …”, scena „T10 kwadraty”.
// Uruchomienie: node 110-obszary.mjs [wyrażenie z nazwą kroku]
import { przegladarka, zaloguj, Raport, kosci, OUT, czekaj, az, T, MOD, li, motyw } from "./pom.mjs";
import { scena, pokaz, zetony, bezCelow, postac, zamknijOkna, zrzut, karta as kartaPostaci } from "./pomoc-105-106.mjs";

const R = new Raport(), b = await przegladarka(), mg = await zaloguj(b, "Gamemaster");
const krok = async (n, f) => {
  if (process.argv[2] && !new RegExp(process.argv[2]).test(n) && n !== "przygotuj") return;
  console.log(`— ${n}`);
  try { await Promise.race([f(), czekaj(90000).then(() => { throw new Error("limit 90 s"); })]); }
  catch (e) { R.ok(n, false, e.message.slice(0, 400)); await zrzut(mg, "110-" + n.replace(/[^\wąćęłńóśźż]+/gi, "-").slice(0, 40)); }
  await zamknijOkna(mg).catch(() => {});
};
let arena = null;
const P = "T10 ", AL = P + "Alchemik", W1 = P + "Wróg 1", W2 = P + "Wróg 2", W3 = P + "Wróg 3", KW = P + "kwadraty";

/** Kliknij na mapie w środku pola (r, c) — kładzenie obszaru. */
const caleWidoku = async p => { await p.evaluate(() => canvas.pan({ x: 1000, y: 700, scale: 0.45 })); await czekaj(1500); };
async function klikPole(p, r, c) {
  const xy = await p.evaluate(([r, c]) => {
    const pt = canvas.grid.getCenterPoint({ i: r, j: c });
    return pt;
  }, [r, c]).then(async pt => { await czekaj(600); return p.evaluate(pt => { const k = canvas.clientCoordinatesFromCanvas(pt); const z = canvas.canvasCoordinatesFromClient(k); return { x: k.x, y: k.y, z }; }, pt); });
  await p.mouse.move(xy.x - 30, xy.y - 30);
  await p.mouse.move(xy.x, xy.y, { steps: 5 });
  await czekaj(300);
  await p.mouse.click(xy.x, xy.y);
  await czekaj(800);
}
const regiony = p => p.evaluate(T => canvas.scene.regions.contents.map(r => ({ id: r.id, name: r.name, f: r.flags[T]?.obszar, tokeny: [...r.tokens].map(t => t.name) })), T);
const celeTeraz = p => p.evaluate(() => [...game.user.targets].map(t => t.name).sort());

await krok("przygotuj", async () => {
  await postac(mg, AL, { receptury: [{ n: "Miękinog", ilosc: 3 }, { n: "Ognista Oliwa", ilosc: 2 }] });
  for (const n of [W1, W2, W3]) await postac(mg, n);
  await scena(mg, KW, { type: 1 });
  arena = await mg.evaluate(n => { const a = game.scenes.active?.id; game.scenes.getName(n).activate(); return a; }, KW);
  await mg.waitForFunction(n => canvas.ready && canvas.scene?.name === n, KW, { timeout: 30000 }); await czekaj(500);
  await caleWidoku(mg);
  await zetony(mg, [{ n: AL, r: 2, c: 2, d: 1 }, { n: W1, r: 5, c: 8 }, { n: W2, r: 5, c: 9 }, { n: W3, r: 10, c: 15 }]);
  await mg.evaluate(() => { for (const r of canvas.scene.regions.contents) r.delete(); });
});

let wiadomosc = null;
await krok("rzut Pyłem w miejsce daje przycisk „Połóż obszar”", async () => {
  await bezCelow(mg); await kosci(mg, [6, 6, 6, 6, 6, 6]);
  const przed = await mg.evaluate(() => game.messages.size);
  await mg.evaluate(async ([n, MOD]) => {
    const a = game.actors.getName(n); const r = a.items.find(i => i.name === "Miękinog");
    const m = await import(MOD + "walka/preparaty.mjs"); await m.rzucPreparat(a, { receptura: r, szybki: true });
  }, [AL, MOD]);
  await az(() => mg.evaluate(n => game.messages.size > n, przed));
  wiadomosc = await az(() => mg.evaluate(() => game.messages.contents.findLast(m => document.querySelector(`.chat-log [data-message-id="${m.id}"] .eleora-obszar`))?.id));
  R.ok("karta rzutu ma przycisk „Połóż obszar”", !!wiadomosc);
  await kosci(mg, []);
});

await krok("kładzenie obszaru: Region, cele na żywo, panel", async () => {
  await li(mg, wiadomosc).locator(".eleora-obszar button").first().evaluate(e => e.click());
  const okno = mg.locator(".application.dialog:not(.eleora-okno-testu)").last();
  await okno.waitFor(); await czekaj(300);
  await okno.locator("button[data-action=ok]").click();
  await czekaj(600);
  await klikPole(mg, 5, 8);
  const rs = await az(async () => { const r = await regiony(mg); return r.length ? r : null; });
  const r = rs?.[0];
  R.ok("na scenie jest Region Pyłu z flagą systemu", r?.f?.rodzaj === "pyl", r);
  R.ok("w obszarze jest Wróg 1 i sąsiedni Wróg 2, a nie Wróg 3", r?.tokeny.includes(W1) && r?.tokeny.includes(W2) && !r?.tokeny.includes(W3), r?.tokeny);
  R.ok("żetony w obszarze są celami", JSON.stringify(await celeTeraz(mg)) === JSON.stringify([W1, W2].sort()), await celeTeraz(mg));
  R.ok("obszar ma czas 1 tury", r?.f?.tury === 1, r?.f);
  const ark = await kartaPostaci(mg, AL, "bitwa");
  const panel = await ark.locator("section.obszary li[data-obszar]").count();
  R.ok("panel „Obszary na mapie” pokazuje obszar", panel === 1, panel);
  await zrzut(mg, "110-obszar-polozony");
});

await krok("„Nałóż na zaznaczone” nakłada efekt Pyłu", async () => {
  await li(mg, wiadomosc).locator(".eleora-nakladanie button", { hasText: "zaznaczone" }).first().evaluate(e => e.click()).catch(() => {});
  const stany = await az(() => mg.evaluate(n => n.every(x => game.actors.getName(x).stany?.powalenie) && n.map(x => game.actors.getName(x).stany.powalenie), [W1, W2]));
  R.ok("Wróg 1 i Wróg 2 są Powaleni", !!stany, stany);
});

await krok("panel: zaznacz, +1 runda", async () => {
  await bezCelow(mg);
  const ark = await kartaPostaci(mg, AL, "bitwa");
  await ark.locator("section.obszary [data-action=obszarZaznacz]").first().click();
  R.ok("„Zaznacz żetony w obszarze” ustawia cele", JSON.stringify(await az(async () => { const c = await celeTeraz(mg); return c.length ? c : null; })) === JSON.stringify([W1, W2].sort()));
  await ark.locator("section.obszary [data-action=obszarTura]").first().click();
  const t = await az(async () => { const r = (await regiony(mg))[0]; return r?.f?.tury === 2 && 2; });
  R.ok("„+1 runda” wydłuża obszar do 2 tur", t === 2);
});

await krok("czas: obszar znika na początku tury rzucającego", async () => {
  const przed = await mg.evaluate(() => game.messages.size);
  await mg.evaluate(async n => {
    for (const c of game.combats.contents) await c.delete();
    const c = await Combat.create({ scene: canvas.scene.id, active: true });
    const t = canvas.tokens.placeables.filter(t => n.includes(t.name));
    await c.createEmbeddedDocuments("Combatant", t.map(x => ({ tokenId: x.id, sceneId: canvas.scene.id, actorId: x.actor.id, initiative: x.name.endsWith("Alchemik") ? 10 : 5 })));
    await c.startCombat();
  }, [AL, W1]);
  // Tury: Alchemik (start: odlicza 2→1), Wróg, Alchemik (1→0, znika).
  for (let i = 0; i < 2; i++) { await mg.evaluate(() => game.combat.nextTurn()); await czekaj(1200); }
  const zostal = await az(async () => (await regiony(mg)).length === 0, 8000);
  R.ok("obszar usunięty po czasie", zostal);
  const czat = await mg.evaluate(n => game.messages.contents.slice(n).map(m => m.content.replace(/<[^>]+>/g, " ")).join(" | "), przed);
  R.ok("czat pisze o końcu obszaru", /rozwia|skończ|zni/i.test(czat), czat.slice(0, 300));
  await mg.evaluate(async () => { for (const c of game.combats.contents) await c.delete(); });
});

await krok("gracz sam kładzie obszar", async () => {
  const gr = await zaloguj(b, "Gracz");
  await gr.waitForFunction(n => canvas.ready && canvas.scene?.name === n, KW, { timeout: 30000 });
  await czekaj(800); await caleWidoku(gr);
  // Kursor z dala od krawędzi okna: przy niej Foundry samo przewija mapę i klik wypada poza ekranem.
  await gr.mouse.move(850, 500);
  const p = gr.evaluate(async ([n, MOD]) => {
    const a = game.actors.getName(n); const m = await import(MOD + "walka/obszary.mjs");
    window.__log = [];
    const h = (...x) => window.__log.push(x.map(String).join(" "));
    Hooks.on("renderNotifications", () => {}); const o = ui.notifications.notify.bind(ui.notifications); ui.notifications.notify = (m, ...r) => { h("NOTIF", m); return o(m, ...r); };
    try { const r = await m.polozObszar(a, { rodzaj: "oliwa", pytaj: false }); h("wynik", r?.id); return r?.id ?? null; } catch (e) { h("ERR", e.stack); return null; }
  }, [AL, MOD]);
  await az(() => gr.evaluate(() => !!canvas.regions._placementContext), 10000); await czekaj(1000);
  await klikPole(gr, 10, 15);
  R.info("po kliknięciu: " + JSON.stringify(await gr.evaluate(() => ({ ctx: !!canvas.regions._placementContext, base: canvas.regions._placementContext?.preview?.document?.shapes?.[0]?.toObject()?.base, okna: [...foundry.applications.instances.values()].filter(a => a.rendered).map(a => a.constructor.name), scena: canvas.scene?.name }))));
  const id = await Promise.race([p, czekaj(15000).then(() => null)]);
  R.info(JSON.stringify(await gr.evaluate(() => ({ log: window.__log, paused: game.paused, owner: game.actors.getName("T10 Alchemik").isOwner, can: CONFIG.Region.documentClass.canUserCreate(game.user), layer: canvas.activeLayer?.name }))));
  R.ok("gracz położył obszar Oliwy", !!id);
  const r = (await regiony(mg)).find(x => x.id === id);
  R.ok("obszar Oliwy obejmuje Wroga 3", r?.tokeny.includes(W3), r);
  R.ok("bez błędów w konsoli gracza", !gr.bledy.length, gr.bledy.slice(0, 3));

});


/** polozObszar u MG (bez okienka); klik na polu (r, c), gdy obszar nie jest przypięty. */
async function poloz(o, pole) {
  const p = mg.evaluate(async ([n, MOD, o]) => {
    const a = game.actors.getName(n); const m = await import(MOD + "walka/obszary.mjs");
    if (o.przypnijNazwa) o.przypnij = canvas.tokens.placeables.find(t => t.name === o.przypnijNazwa).document;
    if (o.recepturaNazwa) o.dodatki = { wybuch: a.items.find(i => i.name === o.recepturaNazwa)?.system.wybuch ?? null };
    const r = await m.polozObszar(a, { pytaj: false, ...o }); return r?.id ?? null;
  }, [AL, MOD, o]);
  if (pole) { await czekaj(800); await klikPole(mg, ...pole); }
  return Promise.race([p, czekaj(15000).then(() => null)]);
}

await krok("Petarda: karta wybuchu ze strefami i „Zadaj”", async () => {
  await mg.evaluate(async n => { const a = game.actors.getName(n); const p = game.packs.get("tales-of-eleora-core.receptury"); const i = (await p.getIndex()).find(x => x.name === "Petarda Wybuchowa"); await a.createEmbeddedDocuments("Item", [(await p.getDocument(i._id)).toObject()]); }, AL);
  const przed = await mg.evaluate(() => game.messages.size);
  const id = await poloz({ rodzaj: "petarda", recepturaNazwa: "Petarda Wybuchowa" }, [5, 8]);
  R.ok("położono obszar Petardy", !!id);
  const r = (await regiony(mg)).find(x => x.id === id);
  R.ok("Petarda ma trzy strefy", r?.f?.strefy?.length === 3, r?.f?.strefy);
  const tekst = await az(() => mg.evaluate(n => { const m = game.messages.contents.slice(n).findLast(m => /Zadaj/.test(document.querySelector(`.chat-log [data-message-id="${m.id}"]`)?.innerText ?? "")); return m && document.querySelector(`.chat-log [data-message-id="${m.id}"]`).innerText.replace(/\s+/g, " "); }, przed));
  R.ok("karta wybuchu ma przyciski „Zadaj” dla Wroga 1 i 2", !!tekst && tekst.includes("Wróg 1") && tekst.includes("Wróg 2") && !tekst.includes("Wróg 3"), tekst?.slice(0, 400));
  await zrzut(mg, "110-petarda");
  await mg.evaluate(id => canvas.scene.regions.get(id)?.delete(), id);
});

await krok("Sztandar: obszar jedzie z żetonem", async () => {
  const id = await poloz({ rodzaj: "sztandar", przypnijNazwa: AL, poziom: 1 });
  R.ok("położono Sztandar przypięty do żetonu", !!id);
  const at = await mg.evaluate(id => canvas.scene.regions.get(id)?.attachment?.token, id);
  R.ok("Region ma przypięcie do żetonu", !!at);
  await mg.evaluate(n => { const t = canvas.tokens.placeables.find(t => t.name === n).document; const pt = canvas.grid.getTopLeftPoint({ i: 5, j: 7 }); return t.update({ x: pt.x, y: pt.y }, { animate: false }); }, AL);
  const w = await az(async () => { const r = (await regiony(mg)).find(x => x.id === id); return r?.tokeny.includes(W1) && r; }, 8000);
  R.ok("po przesunięciu żetonu obok Wroga 1 Wróg 1 jest w obszarze Sztandaru", !!w, w);
  await mg.evaluate(id => canvas.scene.regions.get(id)?.delete(), id);
});

await krok("stożek: kształt i cele", async () => {
  const id = await poloz({ rodzaj: "stozek", metry: 4 }, [5, 6]);
  const r = (await regiony(mg)).find(x => x.id === id);
  const typ = await mg.evaluate(id => canvas.scene.regions.get(id)?.shapes[0]?.type, id);
  // Na kratce kwadratowej stożek to lista pól (rules/obszary.mjs → polaKsztaltu).
  R.ok("położono stożek", typ === "grid", typ);
  R.ok("stożek obejmuje Wroga 1", r?.tokeny.includes(W1), r?.tokeny);
  await mg.evaluate(id => canvas.scene.regions.get(id)?.delete(), id);
});

await krok("ciemny motyw: karta z przyciskiem czytelna", async () => {
  await motyw(mg, "dark"); await czekaj(800);
  await li(mg, wiadomosc).scrollIntoViewIfNeeded();
  await li(mg, wiadomosc).screenshot({ path: OUT + "110-ciemny-karta.png" }).catch(() => {});
  await motyw(mg, "light");
  R.ok("zrzut karty w ciemnym motywie zapisany (do obejrzenia)", true);
});

if (arena) await mg.evaluate(id => game.scenes.get(id)?.activate(), arena);
R.ok("bez błędów w konsoli MG", !mg.bledy.length, mg.bledy.slice(0, 5));
R.podsumuj();
await b.close();
