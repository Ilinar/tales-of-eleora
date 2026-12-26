// Obszary Dzikiej Magii na mapie: rozmiar z obrazków na stronie bez Przesyceń i z jednym, Pieśń tylko dla sojuszników
// i zaklęcie z obrażeniami przy „System nakłada sam”. Konta Gamemaster + Gracz; postacie „T295 …”, scena „T295 Mapa”.
// Uruchomienie: node straznik.mjs "295::295-obszary-emanacje.mjs [wyrażenie z nazwą kroku]"
import { start, OUT, az, czekaj, eq, li, ramki, wRamce, cel, znacznik, czekajNa, nowe, kosci, zeruj, inkantuj, klikPole, ile, WYLADOWANIE, PIESN, T } from "./pomoc-160.mjs";
import { scena, zetony, postac } from "./pomoc-105-106.mjs";

const { R, mg, gr, krok, koniec } = await start("295");
const P = "T295 ", MAG = P + "Mag", BARD = P + "Bard", SOJ = P + "Sojusznik", WROG = P + "Wróg", POZA = P + "Poza", MAPA = P + "Mapa";
const WSZYSCY = [MAG, BARD, SOJ, WROG, POZA];
const DAMIR = "Pieśń o Przygodach Damira";
/** Miejsca żetonów na początku kroku: [kolumna, wiersz]. Obszary kładziemy od pola 5, 5. */
const MIEJSCA = { [MAG]: [2, 2], [BARD]: [14, 5], [SOJ]: [15, 6], [WROG]: [5, 5], [POZA]: [14, 10] };
let nakladanie = null, scenaPrzed = null;

const ustaw = v => mg.evaluate(v => game.settings.set("tales-of-eleora", "nakladanieEfektow", v), v);
const fiz = n => mg.evaluate(n => game.actors.getName(n).system.zdrowie.fizyczne, n);
const efektow = (n, nazwa) => mg.evaluate(([n, nazwa]) => game.actors.getName(n).items.filter(i => i.type === "efekt" && i.name === nazwa).length, [n, nazwa]);
const postaw = (n, x, y) => mg.evaluate(([n, x, y]) => canvas.scene.tokens.find(t => t.name === n).update({ x: x * 100, y: y * 100 }, { animate: false, teleport: true }), [n, x, y]);
const zamknijKarty = async () => {
  for (const p of [mg, gr]) await p.evaluate(async () => { for (const a of [...foundry.applications.instances.values()]) if (a.rendered && a.document) await a.close().catch(() => {}); });
  await czekaj(400);
};
const czysc = () => mg.evaluate(() => canvas.scene.deleteEmbeddedDocuments("Region", canvas.scene.regions.map(r => r.id)));
const przyciski = async (p, id, co) => [...new Set((await ramki(p, id)).flatMap(r => r.przyciski).filter(b => !b.off && b.t.startsWith(`${co}: `)).map(b => b.t.slice(co.length + 2)))].sort();
const maPrzyciski = (p, id, co, ...kto) => az(async () => eq(await przyciski(p, id, co), [...kto].sort()), 8000);

/** Obszary z tej karty: rodzaj i pola kratki, w których żeton 1 × 1 liczy się jako stojący w obszarze. */
const obszary = id => mg.evaluate(([id, T, n]) => {
  const t = canvas.scene.tokens.find(t => t.name === n);
  return canvas.scene.regions.filter(r => r.flags[T]?.obszar?.wiadomosc === id).map(r => {
    const pola = [];
    for (let y = 0; y < 14; y++) for (let x = 0; x < 20; x++) {
      if (t.testInsideRegion(r, { x: x * 100, y: y * 100, elevation: t.elevation, width: 1, height: 1, shape: t.shape })) pola.push(`${x},${y}`);
    }
    return { rodzaj: r.flags[T].obszar.rodzaj, pola };
  });
}, [id, T, WROG]);
const samePola = (o, pola) => eq([...(o?.pola ?? [])].sort(), [...pola].sort());
/** Wszystkie pola prostokąta od x1, y1 do x2, y2. */
const prostokat = (x1, y1, x2, y2) => Array.from({ length: (x2 - x1 + 1) * (y2 - y1 + 1) }, (_, i) => `${x1 + i % (x2 - x1 + 1)},${y1 + Math.floor(i / (x2 - x1 + 1))}`);

/** Początek kroku: bez obszarów, efektów i celów, żetony na swoich miejscach. */
async function odNowa(tryb = "recznie") {
  await czysc(); await zeruj(mg, ...WSZYSCY); await ustaw(tryb);
  for (const [n, [x, y]] of Object.entries(MIEJSCA)) await postaw(n, x, y);
  await cel(gr); await cel(mg);
}
/** Mag ma na karcie tylko tę Emanację, więc okno wyboru się nie pokazuje. */
async function emanacja(nazwa) {
  await mg.evaluate(async ([MAG, nazwa]) => {
    const a = game.actors.getName(MAG), pk = game.packs.get("tales-of-eleora-core.dzika-magia");
    await a.deleteEmbeddedDocuments("Item", a.items.filter(i => i.type === "emanacja").map(i => i.id));
    const x = (await pk.getIndex()).find(x => x.name === nazwa);
    if (!x) throw new Error(`brak w kompendium: ${nazwa}`);
    const d = (await pk.getDocument(x._id)).toObject(); delete d._id;
    await a.createEmbeddedDocuments("Item", [d], { eleoraBezPytan: true });
  }, [MAG, nazwa]);
  await az(() => gr.evaluate(([n, x]) => !!game.actors.getName(n).items.getName(x), [MAG, nazwa]), 6000);
}
/** Wyładuj Emanację z podaną Mocą emocji i liczbą Przesyceń; zwraca kartę z „Połóż obszar”. */
async function wyladuj(nazwa, emocje, przesycenia) {
  await emanacja(nazwa);
  const suma = Object.values(emocje).reduce((a, b) => a + b, 0);
  await mg.evaluate(([n, e]) => game.actors.getName(n).update({ "system.akcje.wartosc": 3, "system.magia.koncentracjaMod": 0,
    ...Object.fromEntries(Object.entries(e).map(([k, v]) => [`system.magia.emocje.${k}`, v])) }), [MAG, emocje]);
  await az(() => gr.evaluate(([n, e]) => Object.entries(e).every(([k, v]) => game.actors.getName(n).system.magia.emocje[k] === v), [MAG, emocje]));
  const od = await znacznik(gr);
  await inkantuj(gr, MAG, null, { sel: WYLADOWANIE, k: ile(suma + przesycenia) });
  const m = await czekajNa(gr, od, /wyładowuje Emanację/);
  if (!m) throw new Error("brak karty Wyładowania: " + JSON.stringify((await nowe(gr, od)).map(x => x.t.slice(0, 160))));
  await zamknijKarty();
  R.ok(`${nazwa}: karta Wyładowania z ${przesycenia} Przesyceniami`, m.t.includes(`Przesycenia: ${przesycenia}`), m.t.slice(0, 200));
  return m;
}
/** Klik na polu po obrocie kółkiem z wciśniętym Ctrl (`ruchy` × 45°). */
async function klikObrocony(p, x, y, ruchy, klawisz = "Control") {
  await p.evaluate(() => canvas.pan({ x: 800, y: 500, scale: 0.6 })); await czekaj(800);
  const xy = await p.evaluate(([x, y]) => canvas.clientCoordinatesFromCanvas(canvas.grid.getCenterPoint({ i: y, j: x })), [x, y]);
  await p.mouse.move(xy.x - 30, xy.y - 30); await p.mouse.move(xy.x, xy.y, { steps: 5 }); await czekaj(300);
  await p.keyboard.down(klawisz);
  for (let i = 0; i < ruchy; i++) { await p.mouse.wheel(0, 100); await czekaj(200); }
  await p.keyboard.up(klawisz); await czekaj(200);
  await p.mouse.click(xy.x, xy.y); await czekaj(900);
}
/** „Połóż obszar” na karcie i okienko rozmiaru; `klik` kładzie obszar myszą (aura jej nie potrzebuje). */
async function poloz(id, klik = null) {
  const przedtem = (await obszary(id)).length;
  await li(gr, id).locator(".eleora-obszar button").first().evaluate(e => e.click());
  const okno = gr.locator(".application.dialog:has(input[name=metry])").last();
  await okno.waitFor({ timeout: 8000 });
  await okno.locator("button[data-action=ok]").click(); await czekaj(700);
  if (klik) await klik();
  return az(async () => { const o = await obszary(id); return o.length > przedtem && o.at(-1); }, 12000);
}

await krok("przygotuj", async () => {
  nakladanie = await mg.evaluate(() => game.settings.get("tales-of-eleora", "nakladanieEfektow"));
  scenaPrzed = await mg.evaluate(() => game.scenes.active?.id ?? null);
  await ustaw("recznie");
  await postac(mg, MAG, { archetyp: "Czarownik", typ: "Dziki Mag", poziom: 5, system: { magia: { atrybut: "intuicja", mocMod: 10 } } });
  await postac(mg, BARD, { archetyp: "Czarownik", typ: "Bard", poziom: 1, system: { magia: { atrybut: "charyzma", mocMod: 10 } }, inne: [{ pack: "dzika-magia", n: DAMIR }] });
  for (const n of [SOJ, WROG, POZA]) await postac(mg, n, { gracz: "Gracz2" });
  // Najpierw aktywna scena i gotowa mapa, dopiero potem żetony: inaczej się nie rysują.
  await scena(mg, MAPA, { type: 1 });
  // Gracz ma widzieć całą mapę: celami stają się tylko żetony, które widzi.
  await mg.evaluate(async n => { const s = game.scenes.getName(n); await s.update({ tokenVision: false }); await s.activate(); }, MAPA);
  for (const p of [mg, gr]) await p.waitForFunction(n => canvas.ready && canvas.scene?.name === n, MAPA, { timeout: 40000 });
  await zetony(mg, Object.entries(MIEJSCA).map(([n, [c, r]]) => ({ n, r, c, d: n === WROG || n === POZA ? -1 : 1 })));
  await gr.waitForFunction(l => l.every(n => canvas.tokens.placeables.some(t => t.name === n)), WSZYSCY, { timeout: 15000 });
});

await krok("Popiół z 1 Przesyceniem: koło o promieniu 4 m", async () => {
  await odNowa();
  const m = await wyladuj("Popiół", { gniew: 2, smutek: 2 }, 1);
  const o = await poloz(m.id, () => klikPole(gr, 5, 5));
  R.ok("9 × 9 pól wokół kliknięcia", samePola(o, prostokat(1, 1, 9, 9)), { rodzaj: o?.rodzaj, ile: o?.pola?.length, od: o?.pola?.[0], do: o?.pola?.at(-1) });
  await gr.screenshot({ path: OUT + "295-popiol.png" }).catch(() => {});
});

await krok("Żar z 1 Przesyceniem: pas 3 m długi i 5 m szeroki", async () => {
  await odNowa();
  const m = await wyladuj("Żar", { gniew: 1, smutek: 1 }, 1);
  // Kursor na lewej krawędzi pola 5, 5: pas zaczyna się równo od tego pola.
  const o = await poloz(m.id, () => klikPole(gr, 4.5, 5));
  R.ok("3 pola w głąb i 5 na szerokość", samePola(o, prostokat(5, 3, 7, 7)), o);
  await gr.screenshot({ path: OUT + "295-zar.png" }).catch(() => {});
  await czysc();
  const ukos = await wyladuj("Żar", { gniew: 1, smutek: 1 }, 0);
  const u = await poloz(ukos.id, () => klikObrocony(gr, 4.5, 4.5, 3, "Shift"));
  R.info("Żar na ukos (kursor na rogu pola 5, 5): " + JSON.stringify(u?.pola));
  await gr.screenshot({ path: OUT + "295-zar-ukos.png" }).catch(() => {});
});

await krok("Kurz: stożek 3 m", async () => {
  await odNowa(); await postaw(WROG, 7, 6);
  const m = await wyladuj("Kurz / Piach w Oczy", { smutek: 5 }, 0);
  const o = await poloz(m.id, () => klikPole(gr, 5, 5));
  R.ok("1 pole, potem 3, potem 5, bez pola maga", samePola(o, ["6,5", ...prostokat(7, 4, 7, 6), ...prostokat(8, 3, 8, 7)]), o);
  R.ok("„Nałóż” ma postać w stożku", await maPrzyciski(gr, m.id, "Nałóż", WROG), await ramki(gr, m.id));
  await gr.screenshot({ path: OUT + "295-kurz.png" }).catch(() => {});
});

await krok("Dzikie Cięcie: rząd 3 pól, z 1 Przesyceniem 5 pól", async () => {
  await odNowa();
  const m = await wyladuj("Dzikie Cięcie", { gniew: 2 }, 0);
  const o = await poloz(m.id, () => klikObrocony(gr, 5, 5, 2));
  R.ok("trzy pola w poprzek po obrocie o 90 stopni", samePola(o, prostokat(5, 4, 5, 6)), o);
  await odNowa();
  const m2 = await wyladuj("Dzikie Cięcie", { gniew: 2 }, 1);
  const o2 = await poloz(m2.id, () => klikPole(gr, 5, 5));
  R.ok("z 1 Przesyceniem po jednym polu więcej z każdego końca", samePola(o2, prostokat(3, 5, 7, 5)), o2);
});

await krok("Pieśń przy „System nakłada sam”: premię dostają bard i sojusznik, wróg nie", async () => {
  await odNowa("samo"); await postaw(WROG, 13, 4);
  const jest = async () => [await efektow(BARD, DAMIR), await efektow(SOJ, DAMIR), await efektow(WROG, DAMIR), await efektow(POZA, DAMIR)];
  await mg.evaluate(n => game.actors.getName(n).update({ "system.akcje.wartosc": 3 }), BARD);
  const od = await znacznik(gr);
  await inkantuj(gr, BARD, DAMIR, { sel: PIESN(), k: ile(4) });
  const m = await czekajNa(gr, od, /śpiewa Pieśń/);
  if (!m) throw new Error("brak karty Pieśni: " + JSON.stringify((await nowe(gr, od)).map(x => x.t.slice(0, 160))));
  R.ok("Pieśń ma Wzmocnienie", /Wzmocnienia: [1-9]/.test(m.t), m.t.slice(0, 200));
  await zamknijKarty(); await czekaj(2000);
  R.ok("przed położeniem nikt nie ma premii", eq(await jest(), [0, 0, 0, 0]), await jest());
  const o = await poloz(m.id);
  R.ok("aura sięga 3 pola od barda i obejmuje też wroga", ["11,2", "13,4", "15,6", "17,8"].every(x => o?.pola.includes(x)), { rodzaj: o?.rodzaj, ile: o?.pola?.length });
  R.ok("premię mają bard i sojusznik", await az(async () => eq((await jest()).slice(0, 2), [1, 1]), 10000), await jest());
  await czekaj(2000);
  R.ok("wróg w aurze i postać poza nią premii nie mają", eq((await jest()).slice(2), [0, 0]), await jest());
  R.ok("karta nie ma „Nałóż” dla wroga", !(await przyciski(gr, m.id, "Nałóż")).includes(WROG), await ramki(gr, m.id));
  await li(mg, m.id).screenshot({ path: OUT + "295-piesn.png" }).catch(() => {});
});

await krok("Emanacja z obrażeniami przy „System nakłada sam” czeka na „Nałóż”", async () => {
  await odNowa("samo"); await cel(gr, POZA);
  const m = await wyladuj("Dzikie Cięcie", { gniew: 2 }, 0);
  await czekaj(2500);
  R.ok("po rzucie nikt nie dostał obrażeń, także wskazany klawiszem T", await fiz(WROG) === 0 && await fiz(POZA) === 0, [await fiz(WROG), await fiz(POZA)]);
  await poloz(m.id, () => klikPole(gr, 5, 5));
  R.ok("postać w obszarze ma „Odskok” i „Nałóż”", await maPrzyciski(mg, m.id, "Odskok", WROG) && await maPrzyciski(gr, m.id, "Nałóż", WROG), await ramki(mg, m.id));
  await czekaj(2500);
  R.ok("po położeniu nadal bez obrażeń", await fiz(WROG) === 0, await fiz(WROG));
  await wRamce(gr, m.id, "Dzikie Cięcie", `Nałóż: ${WROG}`);
  R.ok("obrażenia są po kliknięciu", await az(async () => (await fiz(WROG)) > 0), await fiz(WROG));
});

await krok("Żar przy „System nakłada sam”: Podpalenie czeka na „Nałóż”, bo działa dopiero przy ruchu", async () => {
  await odNowa("samo"); await cel(gr);
  const pali = () => mg.evaluate(n => canvas.tokens.placeables.find(t => t.name === n).actor.stany?.podpalenie ?? 0, WROG);
  const m = await wyladuj("Żar", { gniew: 1, smutek: 1 }, 0);
  await poloz(m.id, () => klikPole(gr, 4.5, 5));
  R.ok("postać na pasie ma „Nałóż”", await maPrzyciski(gr, m.id, "Nałóż", WROG), await ramki(gr, m.id));
  await czekaj(2500);
  R.ok("stojąca postać nie dostaje Podpalenia sama", await pali() === 0, await pali());
  await wRamce(gr, m.id, "Żar", `Nałóż: ${WROG}`);
  R.ok("Podpalenie jest po kliknięciu", await az(async () => (await pali()) === 2), await pali());
});

await krok("sprzątanie", async () => {
  await kosci(mg, []); await kosci(gr, []); await cel(gr).catch(() => {}); await czysc();
  if (nakladanie) await ustaw(nakladanie);
  await zamknijKarty();
  await mg.evaluate(async ([P, przed]) => {
    if (przed && game.scenes.get(przed)) await game.scenes.get(przed).activate();
    await ChatMessage.deleteDocuments(game.messages.filter(m => m.speaker?.alias?.startsWith(P)).map(m => m.id));
    for (const s of game.scenes.filter(s => s.name.startsWith(P))) await s.delete();
    for (const a of game.actors.filter(a => a.name.startsWith(P))) await a.delete();
  }, [P, scenaPrzed]);
  R.ok("nie zostały postacie ani scena zestawu", await mg.evaluate(P => !game.actors.some(a => a.name.startsWith(P)) && !game.scenes.some(s => s.name.startsWith(P)), P));
});

await koniec();
