// „Odskok” na kartach ataków obszarowych: czar z obszarem, Petarda, stożek, Garłacz; Pieśń bez przycisku.
// Konta Gamemaster + Gracz; postacie „T31 …”, scena „T31 Odskok”. Uruchomienie: node 260-odskok.mjs [wyrażenie z nazwą kroku]
import { start, OUT, az, czekaj, li, ramki, wRamce, cel, znacznik, nowe, ile, kosci, motyw, klikPole, MOD } from "./pomoc-160.mjs";
import { scena, zetony, postac, bestia, atakBronia } from "./pomoc-105-106.mjs";

const { R, mg, gr, krok, koniec } = await start("260");
const P = "T31 ", AT = P + "Atakujący", MOJ = P + "Postać gracza", BN = P + "Wróg", SCENA = P + "Odskok";
const WILK = P + "Wilk";
const przyciski = async (p, id) => (await ramki(p, id)).filter(r => r.nazwa === "Odskok").flatMap(r => r.przyciski.map(b => b.t));
const ostatnia = (p, od, f) => az(async () => (await nowe(p, od)).findLast(f) ?? null, 15000);

/** Karta zaklęcia z obszarem i ramką „Nałóż”, jak z rzutu (walka/magia.mjs → obszarNaKarte). */
const kartaCzaru = (nazwa, cele = [], { uzycie = false, bezObszaru = false } = {}) => mg.evaluate(async ([n, nazwa, cele, MOD, uzycie, bezObszaru]) => {
  const a = game.actors.getName(n), pk = game.packs.get("tales-of-eleora-core.dzika-magia");
  const item = await pk.getDocument((await pk.getIndex()).find(x => x.name === nazwa)._id);
  const { obszarNaKarte } = await import(MOD + "walka/magia.mjs"), { daneNakladania } = await import(MOD + "walka/efekty-czasowe.mjs"), { naCzat } = await import(MOD + "czat/wiadomosci.mjs");
  const uuidy = cele.map(c => ({ aktor: canvas.scene.tokens.find(t => t.name === c).actor.uuid, nazwa: c }));
  const d = { ...daneNakladania(a, item, { razy: 0 }), cele: uuidy };
  return (await naCzat(`<p>${nazwa}</p>`, { aktor: a, nakladanie: uzycie ? { ...d, uzycie } : d, flagi: bezObszaru ? {} : { obszar: obszarNaKarte(a, item, 0, d) } })).id;
}, [AT, nazwa, cele, MOD, uzycie, bezObszaru]);

await krok("przygotuj", async () => {
  await postac(mg, AT, { bronie: ["Garłacz"], receptury: [{ n: "Petarda Wybuchowa", ilosc: 3 }] });
  await postac(mg, MOJ); await postac(mg, BN, { gracz: "Gracz2" });
  await scena(mg, SCENA, { type: 1 });
  await mg.evaluate(n => game.scenes.getName(n).activate(), SCENA);
  for (const p of [mg, gr]) await p.waitForFunction(n => canvas.ready && canvas.scene?.name === n, SCENA, { timeout: 40000 });
  await zetony(mg, [{ n: AT, r: 2, c: 2, d: 1 }, { n: MOJ, r: 5, c: 8, d: 1 }, { n: BN, r: 5, c: 9 }]);
  await mg.evaluate(async () => { await canvas.scene.deleteEmbeddedDocuments("Region", canvas.scene.regions.map(r => r.id)); });
});

await krok("Wilk Alfa (żeton niepołączony): Rozładowanie Gniewu, Odskok i „Nałóż”", async () => {
  await bestia(mg, "Wilk Alfa", WILK);
  await mg.evaluate(async ([w, a]) => {
    const wilk = game.actors.getName(w);
    const dane = (await wilk.getTokenDocument({ name: w, x: 300, y: 200, actorLink: false })).toObject();
    await canvas.scene.createEmbeddedDocuments("Token", [dane]);
    await game.actors.getName(a).update({ "system.magia.emocje.gniew": 2, "system.reakcje.wartosc": 1 });
  }, [WILK, AT]);
  const stan = () => mg.evaluate(w => { const a = canvas.scene.tokens.find(t => t.name === w).actor, s = a.system; return { zdrowie: s.zdrowie.value, obuchowe: s.zdrowie.obuchowe, odpornosc: s.odpornosc?.wartosc ?? 0, R: s.reakcje.wartosc }; }, WILK);
  for (const p of [mg, gr]) await p.waitForFunction(w => canvas.tokens.placeables.some(t => t.name === w), WILK, { timeout: 15000 });
  await czekaj(800);
  await cel(gr, WILK);
  const od = await znacznik(gr);
  await gr.evaluate(async ([n, MOD]) => { (await import(MOD + "walka/emocje.mjs")).rozladowanieMocy(game.actors.getName(n)); }, [AT, MOD]);
  const okno = gr.locator(".application.dialog:not(.eleora-okno-testu)").last(); await okno.waitFor({ timeout: 6000 });
  await okno.locator("input[name=ile]").fill("2");
  await okno.locator("button[data-action=ok]").click();
  const m = await ostatnia(gr, od, m => /rozładowuje Moc/.test(m.t));
  await az(async () => (await przyciski(mg, m.id)).length);
  const przed = await stan();
  await li(mg, m.id).screenshot({ path: OUT + "260-wilk-przed.png" }).catch(() => {});
  await kosci(mg, ile(1));
  await wRamce(mg, m.id, "Odskok", `Odskok: ${WILK}`);
  await mg.locator(".eleora-okno-testu button[data-action=ok]").last().click();
  R.ok("Wilk: „Odskok, 1 m ruchu” na karcie, Reakcja −1", await az(async () => (await ramki(gr, m.id)).some(r => r.napisy.some(t => t.includes("Odskok, 1 m"))) && (await stan()).R === przed.R - 1), [przed, await stan(), await ramki(gr, m.id)]);
  await wRamce(gr, m.id, "Rozładowanie: Gniew", `Nałóż: ${WILK}`);
  const ma = Math.max(0, 4 - przed.odpornosc);
  R.ok("Wilk traci 4 Zdrowia minus Odporność", await az(async () => (await stan()).zdrowie === przed.zdrowie - ma), [przed, await stan()]);
  await motyw(mg, "dark"); await czekaj(500);
  await li(mg, m.id).screenshot({ path: OUT + "260-wilk-po.png" }).catch(() => {});
  await motyw(mg, "light"); await mg.waitForFunction(() => canvas.ready);
  await cel(gr);
  // Druga droga: bez wskazanego celu, obszar położony z karty na polu wilka.
  await mg.evaluate(async a => { await game.actors.getName(a).update({ "system.magia.emocje.gniew": 1 }); }, AT);
  const od2 = await znacznik(gr);
  await gr.evaluate(async ([n, MOD]) => { (await import(MOD + "walka/emocje.mjs")).rozladowanieMocy(game.actors.getName(n)); }, [AT, MOD]);
  const okno2 = gr.locator(".application.dialog:not(.eleora-okno-testu)").last(); await okno2.waitFor({ timeout: 6000 });
  await okno2.locator("button[data-action=ok]").click();
  const m2 = await ostatnia(gr, od2, m => /rozładowuje Moc/.test(m.t));
  R.ok("bez celu: karta nie ma jeszcze „Odskoku”", !(await przyciski(mg, m2.id)).length, await ramki(mg, m2.id));
  await li(gr, m2.id).locator(".eleora-obszar button").first().evaluate(e => e.click());
  const pytanie = gr.locator(".application.dialog button[data-action=ok]").last();
  if (await pytanie.waitFor({ timeout: 2500 }).then(() => true, () => false)) await pytanie.click();
  await czekaj(700);
  await klikPole(gr, 3, 2);
  R.ok("po położeniu obszaru MG ma „Odskok: Wilk”", await az(async () => (await przyciski(mg, m2.id)).join() === `Odskok: ${WILK}`), await przyciski(mg, m2.id));
  await cel(gr);
  await mg.evaluate(async () => { await canvas.scene.deleteEmbeddedDocuments("Region", canvas.scene.regions.map(r => r.id)); });
  await mg.evaluate(async w => { await canvas.scene.tokens.find(t => t.name === w).delete(); await game.actors.getName(w).delete(); }, WILK);
});

await krok("czar z obrażeniami: Odskok z celów, u gracza tylko jego postać", async () => {
  const id = await kartaCzaru("Fala Mocy", [MOJ, BN]);
  const u = await az(async () => { const x = await przyciski(gr, id); return x.length ? x : null; });
  R.ok("gracz ma „Odskok” tylko swojej postaci", u?.length === 1 && u[0].includes(MOJ), u);
  R.ok("MG ma „Odskok” obu postaci", (await przyciski(mg, id)).length === 2, await przyciski(mg, id));
  // Wiadomość MG: gracz nie ma do niej praw, więc wynik zapisuje MG.
  await kosci(gr, ile(0));
  await wRamce(gr, id, "Odskok", `Odskok: ${MOJ}`);
  await gr.locator(".eleora-okno-testu button[data-action=ok]").last().click();
  R.ok("Odskok gracza bez sukcesów: karta u MG pokazuje 0 m", await az(async () => (await ramki(mg, id)).some(r => r.napisy.some(t => t.includes("Odskok, 0 m")))), await ramki(mg, id));
  await motyw(mg, "dark"); await czekaj(500);
  await li(mg, id).screenshot({ path: OUT + "260-ciemny.png" }).catch(() => {});
  // Zmiana motywu rysuje mapę od nowa, a obszar można położyć dopiero na gotowej.
  await motyw(mg, "light"); await czekaj(500); await mg.waitForFunction(() => canvas.ready);
});

await krok("czar bez celów: Odskok po położeniu obszaru", async () => {
  const id = await kartaCzaru("Trzęsienie Ziemi");
  await czekaj(500);
  R.ok("przed położeniem nie ma przycisku", !(await przyciski(mg, id)).length);
  await mg.evaluate(async ([n, id, MOD]) => {
    const { polozObszar } = await import(MOD + "walka/obszary.mjs");
    await polozObszar(game.actors.getName(n), { rodzaj: "zaklecieAura", metry: 1, pytaj: false, przypnij: canvas.scene.tokens.find(t => t.name === "T31 Wróg"), dodatki: { wiadomosc: id } });
  }, [AT, id, MOD]);
  R.ok("po położeniu „Odskok” mają postacie w obszarze", await az(async () => (await przyciski(mg, id)).length === 2), await przyciski(mg, id));
});

await krok("System nakłada sam: czar obszarowy czeka na „Nałóż”, zwykły nie", async () => {
  const ustaw = v => mg.evaluate(v => game.settings.set("tales-of-eleora", "nakladanieEfektow", v), v);
  const przedtem = await mg.evaluate(() => game.settings.get("tales-of-eleora", "nakladanieEfektow"));
  const obuchowe = () => mg.evaluate(n => game.actors.getName(n).system.zdrowie.obuchowe, BN);
  await ustaw("samo");
  try {
    const p0 = await obuchowe();
    // Ten sam czar bez obszaru nakłada się sam: dowód, że ustawienie działa.
    await kartaCzaru("Fala Mocy", [BN], { uzycie: true, bezObszaru: true });
    R.ok("bez obszaru: obrażenia od razu", await az(async () => (await obuchowe()) > p0), [p0, await obuchowe()]);
    const p1 = await obuchowe();
    const id = await kartaCzaru("Fala Mocy", [BN], { uzycie: true });
    await az(async () => (await przyciski(mg, id)).length); await czekaj(2500);
    R.ok("z obszarem: przed kliknięciem bez obrażeń", (await obuchowe()) === p1, [p1, await obuchowe()]);
    await wRamce(mg, id, "Fala Mocy", `Nałóż: ${BN}`);
    R.ok("po „Nałóż” obrażenia są", await az(async () => (await obuchowe()) > p1), [p1, await obuchowe()]);
  } finally { await ustaw(przedtem); }
});

await krok("Pieśń z obszarem: bez Odskoku", async () => {
  const id = await kartaCzaru("Pieśń o Wędrówce Braci", [MOJ]);
  await az(async () => (await ramki(mg, id)).length);
  R.ok("karta Pieśni nie ma „Odskoku”", !(await przyciski(mg, id)).length, await ramki(mg, id));
});

await krok("Petarda: Odskok na karcie wybuchu, nie na karcie rzutu", async () => {
  await cel(mg); await kosci(mg, ile(6));
  const od = await znacznik(mg);
  await mg.evaluate(async ([n, MOD]) => { const a = game.actors.getName(n); (await import(MOD + "walka/preparaty.mjs")).rzucPreparat(a, { receptura: a.items.getName("Petarda Wybuchowa"), szybki: true }); }, [AT, MOD]);
  const rzut = await ostatnia(mg, od, m => m.karta && /Petarda/.test(m.t));
  await li(mg, rzut.id).locator(".eleora-obszar button").first().evaluate(e => e.click());
  await mg.locator(".application.dialog:not(.eleora-okno-testu) button[data-action=ok]").last().click();
  await czekaj(600); await klikPole(mg, 8, 5);
  const wybuch = await ostatnia(mg, rzut.id, m => /strefa|strefie/i.test(m.t));
  R.ok("karta wybuchu ma „Odskok” postaci w strefach", (await przyciski(mg, wybuch?.id)).length === 2, await ramki(mg, wybuch?.id));
  R.ok("karta rzutu nie ma „Odskoku”", !(await przyciski(mg, rzut.id)).length);
});

await krok("Zionięcie: Odskok po położeniu stożka", async () => {
  const id = await mg.evaluate(async ([n, MOD]) => {
    const a = game.actors.getName(n), { daneObszaruKarty, polozObszar } = await import(MOD + "walka/obszary.mjs"), { naCzat } = await import(MOD + "czat/wiadomosci.mjs");
    const m = await naCzat("<p>Zionięcie</p>", { aktor: a, flagi: { obszar: daneObszaruKarty(a, { rodzaj: "stozek", nazwa: "Zionięcie", metry: 3 }) } });
    await polozObszar(a, { rodzaj: "stozek", metry: 1, pytaj: false, przypnij: canvas.scene.tokens.find(t => t.name === "T31 Wróg"), dodatki: { wiadomosc: m.id } });
    return m.id;
  }, [AT, MOD]);
  R.ok("postacie w obszarze mają „Odskok”", await az(async () => (await przyciski(mg, id)).length === 2), await przyciski(mg, id));
});

await krok("Garłacz: Odskok obok przycisków obrony", async () => {
  await cel(mg, BN); await kosci(mg, ile(5));
  const od = await znacznik(mg);
  await atakBronia(mg, AT, "Garłacz");
  await mg.locator(".eleora-okno-testu button[data-action=ok]").last().click();
  const m = await ostatnia(mg, od, m => /Garłacz/.test(m.t));
  R.ok("karta ataku ma „Odskok” celu", (await przyciski(mg, m?.id)).some(t => t.includes(BN)), await ramki(mg, m?.id));
  R.ok("przyciski obrony zostały", await li(mg, m.id).locator("[data-akcja=obrona][data-reakcja=obrona]").count() === 1);
  await li(mg, m.id).screenshot({ path: OUT + "260-garlacz.png" }).catch(() => {});
});

await koniec();
