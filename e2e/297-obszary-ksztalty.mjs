// Pozostałe kształty obszarów na mapie: Trójząb, Gwiazda, Błyskawica, Dłoń Bryzara, Projekcje Iluzji, Emanacje kładzione
// z kilku części (Szpony Śmierci, Pęknięcie, Odpady, Moczary), kształty na heksach i bez siatki oraz pola obszaru w oknie
// przedmiotu. Konta Gamemaster + Gracz; postacie „T297 …”, sceny „T297 Mapa”, „T297 Heksy…” i „T297 Bez siatki”.
// Uruchomienie: node straznik.mjs "297::297-obszary-ksztalty.mjs [wyrażenie z nazwą kroku]"
import { start, OUT, az, czekaj, eq, li, ramki, wRamce, cel, znacznik, czekajNa, nowe, kosci, zeruj, panelMagii, inkantuj, pole, ile, kontrast, motyw, WYLADOWANIE, T, MOD } from "./pomoc-160.mjs";
import { scena, pokaz, zetony, postac } from "./pomoc-105-106.mjs";

const { R, mg, gr, krok, koniec } = await start("297");
const P = "T297 ", MAG = P + "Mag", DZIKI = P + "Dziki mag", SOJ = P + "Sojusznik", W1 = P + "Wróg 1", W2 = P + "Wróg 2", MAPA = P + "Mapa";
const WSZYSCY = [MAG, DZIKI, SOJ, W1, W2];
const PODST = "Podstawowa Formuła", PUSTA = "Pusta Formuła";
/** Miejsca żetonów na początku kroku: [kolumna, wiersz]. */
const MIEJSCA = { [MAG]: [2, 5], [DZIKI]: [2, 6], [SOJ]: [18, 12], [W1]: [18, 1], [W2]: [18, 3] };
let nakladanie = null, scenaPrzed = null;

const ustaw = v => mg.evaluate(v => game.settings.set("tales-of-eleora", "nakladanieEfektow", v), v);
const postaw = (n, x, y) => mg.evaluate(([n, x, y]) => canvas.scene.tokens.find(t => t.name === n).update({ x: x * 100, y: y * 100 }, { animate: false, teleport: true }), [n, x, y]);
const celeGracza = () => gr.evaluate(() => [...game.user.targets].map(t => t.name).sort());
const stan = (n, s) => mg.evaluate(([n, s]) => canvas.tokens.placeables.find(t => t.name === n).actor.stany?.[s] ?? 0, [n, s]);
const czysc = () => mg.evaluate(async () => {
  for (const c of game.combats.filter(c => c.scene?.id === canvas.scene.id)) await c.delete();
  await canvas.scene.deleteEmbeddedDocuments("Region", canvas.scene.regions.map(r => r.id));
});
const zamknijKarty = async () => {
  for (const p of [mg, gr]) await p.evaluate(async () => { for (const a of [...foundry.applications.instances.values()]) if (a.rendered && a.document) await a.close().catch(() => {}); });
  await czekaj(400);
};
const przyciski = async (p, id, co) => [...new Set((await ramki(p, id)).flatMap(r => r.przyciski).filter(b => !b.off && b.t.startsWith(`${co}: `)).map(b => b.t.slice(co.length + 2)))].sort();
const maPrzyciski = (p, id, co, ...kto) => az(async () => eq(await przyciski(p, id, co), [...kto].sort()), 8000);

/** Obszary z tej karty: pola kratki, w których żeton 1 × 1 liczy się jako stojący w obszarze, i liczba kształtów. */
const obszary = id => mg.evaluate(([id, T, n]) => {
  const t = canvas.scene.tokens.find(t => t.name === n);
  return canvas.scene.regions.filter(r => r.flags[T]?.obszar?.wiadomosc === id).map(r => {
    const pola = [];
    for (let y = 0; y < 14; y++) for (let x = 0; x < 20; x++) {
      if (t.testInsideRegion(r, { x: x * 100, y: y * 100, elevation: t.elevation, width: 1, height: 1, shape: t.shape })) pola.push(`${x},${y}`);
    }
    return { rodzaj: r.flags[T].obszar.rodzaj, ksztalty: r.shapes.length, pola };
  });
}, [id, T, W1]);
const samePola = (o, pola) => !!o && eq([...o.pola].sort(), [...pola].sort());
/** Wszystkie pola prostokąta od x1, y1 do x2, y2. */
const prostokat = (x1, y1, x2, y2) => Array.from({ length: (x2 - x1 + 1) * (y2 - y1 + 1) }, (_, i) => `${x1 + i % (x2 - x1 + 1)},${y1 + Math.floor(i / (x2 - x1 + 1))}`);
/** `ile` pól od x, y w kierunku dx, dy, bez pola x, y. */
const promien = (x, y, dx, dy, ile) => Array.from({ length: ile }, (_, i) => `${x + dx * (i + 1)},${y + dy * (i + 1)}`);

/** Iluzje z obszarem: `pola` po kliknięciu w 6, 6; `wz`: Wzmocnienia. */
const ILUZJE = [
  { n: "Ściana", pola: prostokat(7, 6, 11, 6) },
  { n: "Falująca Ziemia", pola: prostokat(7, 5, 9, 7) },
  { n: "Labirynt", pola: prostokat(7, 2, 16, 11) },
  { n: "Baldachim Cieni", pola: prostokat(6, 6, 8, 8) },
  { n: "Sceneria", wz: 1, pola: prostokat(6, 6, 11, 11) },
  { n: "Budowla", pola: prostokat(6, 6, 10, 10) },
  { n: "Zbrojny", pola: prostokat(5, 5, 7, 7) },
  { n: "Bestia", pola: prostokat(4, 4, 8, 8) },
  { n: "Tłum", pola: prostokat(3, 3, 9, 9) },
  { n: "Oddział", pola: prostokat(3, 3, 9, 9) },
  { n: "Bliski", pola: prostokat(1, 1, 11, 11) },
  { n: "Niebezpieczeństwo", pola: prostokat(5, 5, 7, 7) }
];

async function odNowa(tryb = "recznie") {
  await czysc(); await zeruj(mg, ...WSZYSCY); await ustaw(tryb);
  for (const [n, [x, y]] of Object.entries(MIEJSCA)) await postaw(n, x, y);
  await cel(gr); await cel(mg);
}
/** Klik w punkcie sceny po `ruchy` ruchach kółka z Ctrl (każdy o 45°, kwadrat o 90°; ujemne: w drugą stronę). */
async function klikPunkt(p, pt, ruchy = 0, klawisz = "Control") {
  await p.evaluate(() => canvas.pan({ x: 800, y: 500, scale: 0.6 })); await czekaj(700);
  const xy = await p.evaluate(pt => canvas.clientCoordinatesFromCanvas(pt), pt);
  await p.mouse.move(xy.x - 30, xy.y - 30); await p.mouse.move(xy.x, xy.y, { steps: 5 }); await czekaj(300);
  if (ruchy) {
    await p.keyboard.down(klawisz);
    for (let i = 0; i < Math.abs(ruchy); i++) { await p.mouse.wheel(0, 100 * Math.sign(ruchy)); await czekaj(200); }
    await p.keyboard.up(klawisz); await czekaj(200);
  }
  await p.mouse.click(xy.x, xy.y); await czekaj(700);
}
const klik = (p, x, y, ruchy = 0) => klikPunkt(p, { x: x * 100 + 50, y: y * 100 + 50 }, ruchy);
/** „Połóż obszar” na karcie, okienko rozmiaru i kliknięcia kolejnych części: [[x, y, ruchy kółka]…]. */
async function poloz(id, ...czesci) {
  const przedtem = (await obszary(id)).length;
  await li(gr, id).locator(".eleora-obszar button").first().evaluate(e => e.click());
  // Karta, z której obszar już położono, najpierw pyta, czy położyć drugi.
  const okno = gr.locator(".application.dialog:has(input[name=metry])").last(), tak = gr.locator('.application.dialog button[data-action="yes"]').last();
  await okno.or(tak).first().waitFor({ timeout: 8000 });
  if (await tak.isVisible()) await tak.click();
  await okno.waitFor({ timeout: 8000 });
  await okno.locator("button[data-action=ok]").click(); await czekaj(700);
  for (const c of czesci) await klik(gr, ...c);
  return az(async () => { const o = await obszary(id); return o.length > przedtem && o.at(-1); }, 12000);
}
async function zacznij(formula) {
  await gr.evaluate(([n, T]) => game.actors.getName(n).unsetFlag(T, "formulaArkanow"), [MAG, T]);
  await panelMagii(gr, MAG);
  const ok = await az(() => gr.evaluate(([n, f]) => {
    const a = game.actors.getName(n), i = a.items.find(i => i.type === "formula" && i.name === f); // zdolność typu nazywa się tak samo
    const b = a.sheet.element.querySelector(`.formula-arkanow[data-item-id="${i?.id}"] button[data-action=zacznijFormule]`);
    if (!b) return false;
    b.click(); return true;
  }, [MAG, formula]), 6000);
  if (!ok) throw new Error(`brak „Zacznij” przy ${formula}`);
  await az(() => gr.evaluate(([n, T]) => !!game.actors.getName(n).getFlag(T, "formulaArkanow"), [MAG, T]), 5000);
}
/** Cała formuła: słowa po kolei ([nazwa, Wzmocnienia]); zwraca kartę efektów. */
async function formula(nazwa, ...lista) {
  await zacznij(nazwa);
  const od = await znacznik(gr);
  for (const [n, wz = 0] of lista) {
    await mg.evaluate(n => game.actors.getName(n).update({ "system.akcje.wartosc": 3, "system.magia.koncentracjaMod": 0 }), MAG);
    await az(() => gr.evaluate(n => game.actors.getName(n).system.akcje.wartosc === 3, MAG));
    await inkantuj(gr, MAG, n, wz ? { ustaw: o => pole(o, "wzmocnienia", wz) } : {});
  }
  const m = await az(async () => (await nowe(gr, od)).findLast(m => /Efekty słów/.test(m.t)) ?? null, 10000);
  if (!m) throw new Error("brak karty efektów: " + JSON.stringify((await nowe(gr, od)).map(x => x.t.slice(0, 120))));
  await zamknijKarty();
  return m;
}
const uderzenie = (projekcja, wz = 0) => formula(PODST, ["Uderzenie"], [projekcja, wz], ["Na Miejsce"]);
/** Wyładuj Emanację (dziki mag ma na karcie tylko tę jedną); zwraca kartę z „Połóż obszar”. */
async function wyladuj(nazwa, emocje, przesycenia = 0) {
  await mg.evaluate(async ([n, nazwa]) => {
    const a = game.actors.getName(n), pk = game.packs.get("tales-of-eleora-core.dzika-magia");
    await a.deleteEmbeddedDocuments("Item", a.items.filter(i => i.type === "emanacja").map(i => i.id));
    const x = (await pk.getIndex()).find(x => x.name === nazwa);
    if (!x) throw new Error(`brak w kompendium: ${nazwa}`);
    const d = (await pk.getDocument(x._id)).toObject(); delete d._id;
    await a.createEmbeddedDocuments("Item", [d], { eleoraBezPytan: true });
  }, [DZIKI, nazwa]);
  await mg.evaluate(([n, e]) => game.actors.getName(n).update({ "system.akcje.wartosc": 3, "system.magia.koncentracjaMod": 0,
    ...Object.fromEntries(Object.entries(e).map(([k, v]) => [`system.magia.emocje.${k}`, v])) }), [DZIKI, emocje]);
  await az(() => gr.evaluate(([n, x, e]) => { const a = game.actors.getName(n); return !!a.items.getName(x) && Object.entries(e).every(([k, v]) => a.system.magia.emocje[k] === v); }, [DZIKI, nazwa, emocje]));
  const od = await znacznik(gr);
  await inkantuj(gr, DZIKI, null, { sel: WYLADOWANIE, k: ile(Object.values(emocje).reduce((a, b) => a + b, 0) + przesycenia) });
  const m = await czekajNa(gr, od, /wyładowuje Emanację/);
  if (!m) throw new Error("brak karty Wyładowania: " + JSON.stringify((await nowe(gr, od)).map(x => x.t.slice(0, 160))));
  await zamknijKarty();
  R.ok(`${nazwa}: karta Wyładowania z ${przesycenia} Przesyceniami`, m.t.includes(`Przesycenia: ${przesycenia}`), m.t.slice(0, 160));
  return m;
}
const zrzut = n => gr.screenshot({ path: OUT + `297-${n}.png` }).catch(() => {});

await krok("przygotuj", async () => {
  nakladanie = await mg.evaluate(() => game.settings.get("tales-of-eleora", "nakladanieEfektow"));
  scenaPrzed = await mg.evaluate(() => game.scenes.active?.id ?? null);
  // Napis pauzy zasłania mapę na zrzutach.
  await gr.addStyleTag({ content: "#pause { display: none !important }" });
  await ustaw("recznie");
  await postac(mg, MAG, { archetyp: "Mag", typ: "Szarzy Magowie", poziom: 10, system: { magia: { atrybut: "intelekt", mocMod: 14 } } });
  await postac(mg, DZIKI, { archetyp: "Czarownik", typ: "Dziki Mag", poziom: 5, system: { magia: { atrybut: "intuicja", mocMod: 10 } } });
  for (const n of [SOJ, W1, W2]) await postac(mg, n, { gracz: "Gracz2" });
  const brak = await mg.evaluate(async ([MAG, nazwy]) => {
    const pk = game.packs.get("tales-of-eleora-core.arkana"), idx = await pk.getIndex({ fields: ["system.grupa"] }), a = game.actors.getName(MAG), brak = [], dane = [];
    for (const [n, grupa] of nazwy) {
      const x = idx.find(x => x.name === n && (!grupa || x.system.grupa === grupa));
      if (!x) { brak.push(n); continue; }
      const d = (await pk.getDocument(x._id)).toObject(); delete d._id;
      if (!a.items.some(i => i.name === n && i.type === d.type)) dane.push(d);
    }
    await a.createEmbeddedDocuments("Item", dane, { eleoraBezPytan: true });
    return brak;
  }, [MAG, [[PODST], [PUSTA], ["Uderzenie"], ["Na Miejsce"], ...["Trójząb", "Gwiazda", "Błyskawica", "Dłoń Bryzara"].map(n => [n, "projekcje-formy"]),
    ...ILUZJE.map(i => [i.n, "projekcje-iluzji"])]]);
  R.ok("wszystkie słowa są w kompendium", !brak.length, brak);
  await scena(mg, MAPA, { type: 1 });
  await mg.evaluate(async n => { const s = game.scenes.getName(n); await s.update({ tokenVision: false }); await s.activate(); }, MAPA);
  for (const p of [mg, gr]) await p.waitForFunction(n => canvas.ready && canvas.scene?.name === n, MAPA, { timeout: 40000 });
  await zetony(mg, Object.entries(MIEJSCA).map(([n, [c, r]]) => ({ n, r, c, d: n === W1 || n === W2 ? -1 : 1 })));
  await gr.waitForFunction(l => l.every(n => canvas.tokens.placeables.some(t => t.name === n)), WSZYSCY, { timeout: 15000 });
});

await krok("Trójząb: trzy promienie, obrót i Wzmocnienie", async () => {
  await odNowa(); await postaw(W1, 7, 3); await postaw(W2, 7, 6);
  const m = await uderzenie("Trójząb");
  const o = await poloz(m.id, [5, 5]);
  R.ok("trzy linie po 3 pola: na wprost i na oba skosy, bez pola pod kursorem", samePola(o, [...promien(5, 5, 1, 0, 3), ...promien(5, 5, 1, 1, 3), ...promien(5, 5, 1, -1, 3)]), o);
  R.ok("celem i „Nałóż” jest postać na promieniu, a nie między promieniami", await az(async () => eq(await celeGracza(), [W1])) && await maPrzyciski(gr, m.id, "Nałóż", W1), [await celeGracza(), await przyciski(gr, m.id, "Nałóż")]);
  await zrzut("trojzab"); await czysc();
  const u = await poloz(m.id, [5, 5, 1]);
  R.ok("po jednym ruchu kółka: środek na skos", samePola(u, [...promien(5, 5, 1, 0, 3), ...promien(5, 5, 1, 1, 3), ...promien(5, 5, 0, 1, 3)]), u);
  await zrzut("trojzab-ukos"); await odNowa();
  const w = await uderzenie("Trójząb", 1), o2 = await poloz(w.id, [7, 7, -2]);
  R.ok("z 1 Wzmocnieniem promienie po 6 pól, obrót w drugą stronę kieruje w górę", samePola(o2, [...promien(7, 7, 0, -1, 6), ...promien(7, 7, 1, -1, 6), ...promien(7, 7, -1, -1, 6)]), o2);
});

await krok("Gwiazda: osiem promieni i Wzmocnienie", async () => {
  await odNowa();
  const G = (x, y, n) => [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]].flatMap(([dx, dy]) => promien(x, y, dx, dy, n));
  const m = await uderzenie("Gwiazda"), o = await poloz(m.id, [6, 6, 1]);
  R.ok("osiem linii po 3 pola, kółko nic nie zmienia", samePola(o, G(6, 6, 3)), o);
  await zrzut("gwiazda"); await odNowa();
  const w = await uderzenie("Gwiazda", 1), o2 = await poloz(w.id, [7, 7]);
  R.ok("z 1 Wzmocnieniem promienie po 6 pól", samePola(o2, G(7, 7, 6)), o2);
});

await krok("Błyskawica: trzy linie w jednym obszarze, z Wzmocnieniem siedem", async () => {
  await odNowa(); await postaw(W1, 7, 5);
  const m = await uderzenie("Błyskawica");
  R.ok("karta ma 3 części", m.obszar?.czesci === 3, m.obszar);
  const o = await poloz(m.id, [4, 5], [7, 5, 1], [7, 5, -1]);
  R.ok("linia i dwie z jej końca na skosy", samePola(o, [...promien(4, 5, 1, 0, 3), ...promien(7, 5, 1, 1, 3), ...promien(7, 5, 1, -1, 3)]), o);
  R.ok("to jeden obszar, a postać w nim ma jedno „Nałóż”", (await obszary(m.id)).length === 1 && await maPrzyciski(gr, m.id, "Nałóż", W1), await przyciski(gr, m.id, "Nałóż"));
  await zrzut("blyskawica"); await odNowa();
  const w = await uderzenie("Błyskawica", 1);
  R.ok("z 1 Wzmocnieniem karta ma 7 części", w.obszar?.czesci === 7, w.obszar);
  const o7 = await poloz(w.id, [2, 6], [5, 6, 1], [5, 6, -1], [8, 9], [8, 9, 1], [8, 3], [8, 3, -1]);
  R.ok("siedem linii w jednym obszarze", samePola(o7, [...promien(2, 6, 1, 0, 3), ...promien(5, 6, 1, 1, 3), ...promien(5, 6, 1, -1, 3), ...promien(8, 9, 1, 0, 3), ...promien(8, 9, 1, 1, 3), ...promien(8, 3, 1, 0, 3), ...promien(8, 3, 1, -1, 3)]), o7);
  await zrzut("blyskawica-7");
});

await krok("Dłoń Bryzara: jedno pole, z Wzmocnieniem 2 × 2 w czterech ułożeniach", async () => {
  await odNowa();
  const m = await uderzenie("Dłoń Bryzara"), o = await poloz(m.id, [5, 5]);
  R.ok("jedno pole pod kursorem", samePola(o, ["5,5"]), o);
  await odNowa();
  const w = await uderzenie("Dłoń Bryzara", 1);
  for (const [ruchy, x, y] of [[0, 5, 5], [1, 4, 5], [2, 4, 4], [3, 5, 4]]) {
    const u = await poloz(w.id, [5, 5, ruchy]);
    R.ok(`2 × 2 po ${ruchy} ruchach kółka`, samePola(u, prostokat(x, y, x + 1, y + 1)), u);
    if (ruchy === 1) await zrzut("dlon");
    await czysc();
  }
});

for (const i of ILUZJE) await krok(`iluzja: ${i.n}`, async () => {
  await odNowa(); await postaw(W1, 7, 6);
  const m = await formula(PUSTA, [i.n, i.wz ?? 0], ["Na Miejsce"]), o = await poloz(m.id, [6, 6]);
  R.ok(`${i.n}${i.wz ? ` z ${i.wz} Wzmocnieniem` : ""}: ${i.pola.length} pól w dobrym miejscu`, samePola(o, i.pola), o);
  R.ok(`${i.n}: postać w obszarze staje się celem`, await az(async () => (await celeGracza()).includes(W1)), await celeGracza());
  await zrzut("iluzja-" + i.n);
  if (i.n === "Niebezpieczeństwo") {
    await wRamce(gr, m.id, "Niebezpieczeństwo", `Nałóż: ${W1}`);
    R.ok("„Nałóż” daje Przerażenie", await az(async () => (await stan(W1, "przerazenie")) > 0), await stan(W1, "przerazenie"));
  }
  if (i.n === "Zbrojny") {
    const od = await znacznik(mg);
    await mg.evaluate(async l => {
      const s = canvas.scene, c = await Combat.create({ scene: s.id, active: true });
      await c.createEmbeddedDocuments("Combatant", l.map(([n, initiative]) => { const t = s.tokens.find(t => t.name === n); return { tokenId: t.id, sceneId: s.id, actorId: t.actorId, initiative }; }));
      await c.startCombat(); await new Promise(r => setTimeout(r, 1200)); await c.nextTurn();
      // Mag na końcu: obszar znika na początku jego tury.
    }, [[SOJ, 30], [W1, 20], [MAG, 10]]);
    const k = await czekajNa(mg, od, /Zbrojny atakuje/);
    R.ok("na początku tury postaci obok Zbrojnego przychodzi karta z 3 Obrażeniami Fizycznymi", !!k && /3/.test(JSON.stringify(k.nak ?? k.t)), k && { t: k.t, ramki: await ramki(mg, k.id) });
  }
});

await krok("Szpony Śmierci: trzy linie od drugiego pola, z Przesyceniem dłuższe", async () => {
  await odNowa(); await postaw(W1, 5, 6); await postaw(SOJ, 4, 8); await postaw(W2, 3, 6);
  const m = await wyladuj("Szpony Śmierci", { gniew: 4 });
  R.ok("karta ma 3 części po 2 m", m.obszar?.czesci === 3 && m.obszar.metry === 2, m.obszar);
  const o = await poloz(m.id, [3, 6], [3, 7, 1], [3, 5, -1]);
  R.ok("na wprost i na oba skosy, bez pól tuż przy magu", samePola(o, [...promien(3, 6, 1, 0, 2), ...promien(3, 7, 1, 1, 2), ...promien(3, 5, 1, -1, 2)]), o);
  R.ok("„Nałóż” mają wróg i sojusznik na liniach, a postać tuż przy magu nie", await maPrzyciski(gr, m.id, "Nałóż", W1, SOJ), await przyciski(gr, m.id, "Nałóż"));
  await zrzut("szpony");
  await wRamce(gr, m.id, "Szpony Śmierci", `Nałóż: ${W1}`);
  R.ok("„Nałóż” daje 3 znaczniki Odsłonięcia", await az(async () => (await stan(W1, "odsloniecie")) === 3), await stan(W1, "odsloniecie"));
  await odNowa();
  const p = await wyladuj("Szpony Śmierci", { gniew: 4 }, 1), o2 = await poloz(p.id, [3, 6], [3, 7, 1], [3, 5, -1]);
  R.ok("z 1 Przesyceniem linie po 4 pola", samePola(o2, [...promien(3, 6, 1, 0, 4), ...promien(3, 7, 1, 1, 4), ...promien(3, 5, 1, -1, 4)]), o2);
});

await krok("Pęknięcie: trzy linie, tylko przeciwnicy", async () => {
  await odNowa(); await postaw(W1, 5, 6); await postaw(SOJ, 4, 8);
  const m = await wyladuj("Pęknięcie", { smutek: 4 }, 1);
  const o = await poloz(m.id, [3, 6], [3, 7, 1], [3, 5, -1]);
  R.ok("z 1 Przesyceniem trzy linie po 3 pola", samePola(o, [...promien(3, 6, 1, 0, 3), ...promien(3, 7, 1, 1, 3), ...promien(3, 5, 1, -1, 3)]), o);
  R.ok("celem i „Nałóż” jest tylko wróg, choć sojusznik też stoi na linii", await az(async () => eq(await celeGracza(), [W1])) && await maPrzyciski(gr, m.id, "Nałóż", W1), [await celeGracza(), await przyciski(gr, m.id, "Nałóż")]);
  await zrzut("pekniecie");
  await wRamce(gr, m.id, "Pęknięcie", `Nałóż: ${W1}`);
  R.ok("„Nałóż” powala", await az(async () => (await stan(W1, "powalenie")) > 0), await stan(W1, "powalenie"));
});

await krok("Odpady: dwa odłamki, postać trafiona dwoma dostaje Zatrucie dwa razy", async () => {
  await odNowa(); await postaw(W1, 5, 6);
  const m = await wyladuj("Odpady", { gniew: 2, smutek: 1 });
  R.ok("karta ma 2 części po 3 m", m.obszar?.czesci === 2 && m.obszar.metry === 3, m.obszar);
  const o = await poloz(m.id, [2, 6], [3, 8, -1]);
  R.ok("dwie linie po 3 pola w jednym obszarze", samePola(o, [...new Set([...promien(2, 6, 1, 0, 3), ...promien(3, 8, 1, -1, 3)])]), o);
  await zrzut("odpady");
  const zatrucie = () => mg.evaluate(n => { const s = game.actors.getName(n).system; return JSON.stringify({ z: s.zatrucie ?? null, zd: s.zdrowie }); }, W1);
  const z0 = await zatrucie();
  await wRamce(gr, m.id, "Odpady", `Nałóż: ${W1}`); await az(async () => (await zatrucie()) !== z0); const z1 = await zatrucie();
  await wRamce(gr, m.id, "Odpady", `Nałóż: ${W1}`); await az(async () => (await zatrucie()) !== z1); const z2 = await zatrucie();
  R.ok("każde kliknięcie dokłada Zatrucie", z0 !== z1 && z1 !== z2, [z0, z1, z2]);
  await odNowa();
  const p = await wyladuj("Odpady", { gniew: 2, smutek: 1 }, 1), o2 = await poloz(p.id, [3, 6], [3, 7, 2]);
  R.ok("z 1 Przesyceniem linie po 4 pola", samePola(o2, [...promien(3, 6, 1, 0, 4), ...promien(3, 7, 0, 1, 4)]), o2);
});

await krok("Moczary: krzyż z pięciu pól", async () => {
  await odNowa();
  const m = await wyladuj("Moczary", { smutek: 1, strach: 1 });
  const o = await poloz(m.id, [4, 6], [4, 6, 2]);
  R.ok("krzyż ze środkiem 2 m przed magiem", samePola(o, ["4,6", "3,6", "5,6", "4,5", "4,7"]), o);
  await zrzut("moczary");
});

/* ---------- Heksy i mapa bez siatki ---------- */

/** Region położony przez gracza wprost funkcją systemu, z prawdziwym ruchem myszy. */
async function polozWprost(rodzaj, o, ...czesci) {
  const id = await gr.evaluate(async ([n, rodzaj, o, MOD]) => {
    const { polozObszar } = await import(MOD + "walka/obszary.mjs");
    window.__obszar = undefined; ui.notifications.clear();
    polozObszar(game.actors.getName(n), { rodzaj, pytaj: false, ...o }).then(r => { window.__obszar = r?.id ?? null; }, e => { window.__obszar = "błąd: " + e.message; });
  }, [MAG, rodzaj, o, MOD]).then(async () => {
    // Kładzenie rusza po komunikacie „Przesuń obszar…” albo „Obszar ma … części”.
    await gr.locator("#notifications .notification", { hasText: /Przesuń obszar|Obszar ma/ }).first().waitFor({ timeout: 8000 }); await czekaj(800);
    for (const c of czesci) await klikPunkt(gr, ...c);
    return az(() => gr.evaluate(() => window.__obszar), 12000);
  });
  if (!id || !await az(() => mg.evaluate(id => !!canvas.scene.regions.get(id), id))) throw new Error(`nie położono obszaru ${rodzaj}: ${id}`);
  return id;
}
/**
 * Które pola (heksy: środki pól, bez siatki: punkty co pół metra) należą do obszaru; odległość i kąt od punktu zaczepienia.
 * `poza`: punkty, których linie, prostokąty i stożki według opisu nie obejmują, choć obszar je ma (z zapasem), `brak`: odwrotnie.
 */
const zbadaj = (id, S, wzor) => mg.evaluate(([id, S, wzor]) => {
  const r = canvas.scene.regions.get(id), pkt = [], siatka = !canvas.grid.isGridless;
  if (siatka) for (let i = 0; i < 17; i++) for (let j = 0; j < 21; j++) pkt.push(canvas.grid.getCenterPoint({ i, j }));
  else for (let y = 25; y < 1400; y += 50) for (let x = 25; x < 2000; x += 50) pkt.push({ x, y });
  // Wzór: lista linii i prostokątów [kąt, od, do, pół szerokości], w metrach od punktu S; `margines`: ile od brzegu nie sprawdzamy.
  const wewn = (p, m) => wzor.czesci.some(([k, od, doo, w, sx = 0, sy = 0]) => {
    const a = k * Math.PI / 180, dx = (p.x - S.x) / 100 - sx, dy = (p.y - S.y) / 100 - sy;
    const u = dx * Math.cos(a) + dy * Math.sin(a), v = -dx * Math.sin(a) + dy * Math.cos(a);
    return u > od - m && u < doo + m && Math.abs(v) < w + m;
  });
  const jest = pkt.filter(p => r.testPoint({ ...p, elevation: 0 }));
  const opis = p => [+((p.x - S.x) / 100).toFixed(2), +((p.y - S.y) / 100).toFixed(2)];
  return { typy: r.shapes.map(s => s.type), start: r.shapes.map(s => [Math.round(s.x), Math.round(s.y), Math.round(s.rotation ?? 0)]), ile: jest.length,
    poza: jest.filter(p => !wewn(p, wzor.margines)).map(opis), brak: pkt.filter(p => wewn(p, -wzor.margines) && !jest.includes(p)).map(opis), jest: siatka ? jest.map(opis) : undefined };
}, [id, S, wzor]);

const SIATKI = [["Heksy w rzędach", { type: 2 }, 0.55], ["Heksy w kolumnach", { type: 4 }, 0.55], ["Bez siatki", { type: 0 }, 0.06]];
for (const [nazwa, grid, margines] of SIATKI) await krok(`${nazwa}: Trójząb, Gwiazda, Cięcie, kwadrat, Stożek i kilka części`, async () => {
  const S0 = P + nazwa;
  await zamknijKarty();
  await scena(mg, S0, grid);
  await mg.evaluate(async n => { const s = game.scenes.getName(n); await s.update({ tokenVision: false }); await s.activate(); }, S0);
  await gr.waitForFunction(n => canvas.ready && canvas.scene?.name === n, S0, { timeout: 40000 });
  const pt = (i, j) => mg.evaluate(([i, j]) => canvas.grid.isGridless ? { x: j * 100 + 50, y: i * 100 + 50 } : canvas.grid.getCenterPoint({ i, j }), [i, j]);
  const S = await pt(6, 7);
  await zetony(mg, [{ n: MAG, x: 100, y: 100, d: 1 }, { n: W1, x: S.x + 150, y: S.y - 50 }]);
  await gr.waitForFunction(n => canvas.tokens.placeables.some(t => t.name === n), W1, { timeout: 15000 });
  // Kursor przy krawędzi ekranu przesuwałby mapę w trakcie kładzenia.
  await gr.mouse.move(700, 500);
  await gr.evaluate(() => canvas.pan({ x: 800, y: 500, scale: 0.6 })); await czekaj(1000);
  const linie = (l, ...katy) => katy.map(k => [k, 0, l, 0.5]);
  const PROBY = [
    ["Trójząb", "zaklecieTrojzab", { metry: 3 }, 0, linie(3, 0, 45, -45), "trojzab"],
    ["Gwiazda", "zaklecieGwiazda", { metry: 3 }, 0, linie(3, 0, 45, 90, 135, 180, 225, 270, 315), "gwiazda"],
    ["Cięcie", "zaklecieCiecie", { metry: 1 }, 0, null, "ciecie"],
    ["kwadrat 3 × 3", "zaklecieKwadrat", { metry: 3 }, 0, null, "kwadrat"],
    ["Stożek 3 m", "zaklecieStozek", { metry: 3 }, 0, null, "stozek"]
  ];
  for (const [n, rodzaj, o, ruchy, czesci, plik] of PROBY) {
    const id = await polozWprost(rodzaj, o, [S, ruchy]);
    const w = await zbadaj(id, S, { czesci: czesci ?? [], margines });
    if (czesci) R.ok(`${nazwa}: ${n} zajmuje miejsca według opisu`, !w.poza.length && !w.brak.length, w);
    else console.log(`  · ${nazwa}: ${n} ${JSON.stringify(w)}`);
    R.ok(`${nazwa}: ${n} obejmuje postać i zaznacza ją jako cel`, await az(async () => (await celeGracza()).includes(W1), 3000), await celeGracza());
    await zrzut(`${grid.type}-${plik}`); await czysc(); await cel(gr);
  }
  const id = await polozWprost("zaklecieLinia", { metry: 2, czesci: 3 }, [S, 0], [{ x: S.x, y: S.y + 200 }, 1], [{ x: S.x, y: S.y - 200 }, -1]);
  console.log(`  · ${nazwa}: trzy linie ${JSON.stringify(await zbadaj(id, S, { czesci: [], margines }))}`);
  await zrzut(`${grid.type}-czesci`); await czysc();
  const shift = await polozWprost("zaklecieLinia", { metry: 3, czesci: 2 }, [S, 1, "Shift"], [S, 1, "Control"]);
  console.log(`  · ${nazwa}: obrót jednym ruchem kółka z Shift i z Ctrl ${JSON.stringify((await zbadaj(shift, S, { czesci: [], margines })).start)}`); await czysc();
  const krzyz = await polozWprost("zaklecieCiecie", { metry: 1, czesci: 2 }, [S, 0], [S, 6, "Shift"]);
  console.log(`  · ${nazwa}: krzyż Moczarów ${JSON.stringify(await zbadaj(krzyz, S, { czesci: [], margines }))}`);
  await zrzut(`${grid.type}-krzyz`);
});

/* ---------- Okno przedmiotu ---------- */

await krok("okno przedmiotu: pola obszaru słowa i Emanacji", async () => {
  await pokaz(mg, MAPA);
  await mg.evaluate(async P => {
    for (const i of game.items.filter(i => i.name.startsWith(P))) await i.delete();
    await Item.create({ name: P + "Słowo", type: "slowo" }); await Item.create({ name: P + "Emanacja", type: "emanacja" });
  }, P);
  const colorScheme = await mg.evaluate(() => game.settings.get("core", "uiConfig").colorScheme);
  const pola = okno => okno.locator('[name^="system.obszar."]').evaluateAll(l => l.map(e => e.name.slice(14)));
  try {
    for (const [n, emanacja] of [["Słowo", false], ["Emanacja", true]]) {
      const id = await mg.evaluate(async n => { const i = game.items.getName(n); await i.sheet.render({ force: true }); await new Promise(r => setTimeout(r, 500)); return i.sheet.id; }, P + n);
      const okno = mg.locator("#" + id); await okno.waitFor();
      const obszar = () => mg.evaluate(n => game.items.getName(n).system.toObject().obszar, P + n);
      const wpisz = async (nazwa, v) => {
        const l = okno.locator(`[name="system.obszar.${nazwa}"]`);
        if (typeof v === "boolean") await l.setChecked(v); else if (await l.evaluate(e => e.tagName) === "SELECT") await l.selectOption(v); else { await l.fill(String(v)); await l.press("Tab"); }
        return az(async () => (await obszar())[nazwa] === v, 4000);
      };
      R.ok(`${n}: bez kształtu widać tylko listę kształtów`, eq(await pola(okno), ["ksztalt"]), await pola(okno));
      const ksztalty = await okno.locator('[name="system.obszar.ksztalt"] option').allInnerTexts();
      R.ok(`${n}: lista ma 8 kształtów i pustą pozycję`, ksztalty.length === 9 && ksztalty.every(t => t.trim() && !t.includes("EL.")), ksztalty);
      R.ok(`${n}: wybór linii się zapisuje`, await wpisz("ksztalt", "linia"));
      const oczekiwane = ["ksztalt", "metry", "zaWzmocnienie", ...(emanacja ? ["zaPrzesycenie"] : []), "szerokosc", ...(emanacja ? ["szerokoscZaPrzesycenie"] : []), "pola", "polaZaWzmocnienie", "czesci", "czesciZaWzmocnienie", "dla", "czesciPodwaja", "wybor", "czeka"];
      await az(async () => (await pola(okno)).length === oczekiwane.length);
      R.ok(`${n}: po wyborze linii są wszystkie pola`, eq(await pola(okno), oczekiwane), await pola(okno));
      const wartosci = { metry: 2.5, zaWzmocnienie: 1, ...(emanacja ? { zaPrzesycenie: 2, szerokoscZaPrzesycenie: 2 } : {}), szerokosc: 3, pola: 4, polaZaWzmocnienie: 5, czesci: 3, czesciZaWzmocnienie: 2, dla: "przeciwnicy", czesciPodwaja: true, wybor: true, czeka: true };
      for (const [k, v] of Object.entries(wartosci)) R.ok(`${n}: pole „${k}” się zapisuje`, await wpisz(k, v), (await obszar())[k]);
      const s = await obszar();
      R.ok(`${n}: żadna zmiana nie skasowała poprzednich`, Object.entries(wartosci).every(([k, v]) => s[k] === v), s);
      for (const m of ["dark", "light"]) {
        await motyw(mg, m); await czekaj(600);
        const siatka = okno.locator('.siatka-pol:has([name="system.obszar.ksztalt"])');
        await siatka.scrollIntoViewIfNeeded(); await okno.screenshot({ path: OUT + `297-okno-${n}-${m}.png` });
        const k = await kontrast(siatka);
        R.ok(`${n}: napisy czytelne (${m})`, k.min >= 4.5, k);
        const uciete = await siatka.evaluate(e => [...e.querySelectorAll("label")].filter(l => l.scrollWidth > l.clientWidth + 1).map(l => l.textContent.trim().slice(0, 40)));
        R.ok(`${n}: nic nie wystaje poza swoje pole (${m})`, !uciete.length, uciete);
      }
      R.ok(`${n}: przy Gwieździe nie ma szerokości`, await wpisz("ksztalt", "gwiazda") && await az(async () => !(await pola(okno)).includes("szerokosc")), await pola(okno));
      R.ok(`${n}: pusta pozycja chowa pola`, await wpisz("ksztalt", "") && await az(async () => eq(await pola(okno), ["ksztalt"])), await pola(okno));
      await mg.evaluate(n => game.items.getName(n).sheet.close(), P + n);
    }
  } finally {
    await mg.evaluate(async cs => { const c = game.settings.get("core", "uiConfig"); await game.settings.set("core", "uiConfig", { ...c, colorScheme: cs }); }, colorScheme);
  }
});

await krok("sprzątanie", async () => {
  await kosci(mg, []); await kosci(gr, []); await cel(gr).catch(() => {}); await czysc();
  if (nakladanie) await ustaw(nakladanie);
  await zamknijKarty();
  await mg.evaluate(async ([P, przed]) => {
    if (przed && game.scenes.get(przed)) await game.scenes.get(przed).activate();
    await ChatMessage.deleteDocuments(game.messages.filter(m => m.speaker?.alias?.startsWith(P)).map(m => m.id));
    for (const c of ["scenes", "actors", "items"]) for (const d of game[c].filter(d => d.name.startsWith(P))) await d.delete();
  }, [P, scenaPrzed]);
  R.ok("nie zostały postacie, sceny ani przedmioty zestawu", await mg.evaluate(P => !["scenes", "actors", "items"].some(c => game[c].some(d => d.name.startsWith(P))), P));
});

await koniec();
