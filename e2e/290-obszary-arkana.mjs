// Obszary Arkanów na mapie: kształty jak na stronie zasad, „Połóż obszar” z karty efektów formuły, „Nałóż” dla postaci
// w położonym obszarze i ustawienie „System nakłada sam”. Konta Gamemaster + Gracz; postacie „T290 …”, scena „T290 Mapa”.
// Uruchomienie: node straznik.mjs "290::290-obszary-arkana.mjs [wyrażenie z nazwą kroku]"
import { start, OUT, az, czekaj, eq, li, ramki, wRamce, cel, znacznik, nowe, kosci, zeruj, panelMagii, inkantuj, pole, klikPole, T } from "./pomoc-160.mjs";
import { scena, zetony, postac } from "./pomoc-105-106.mjs";

const { R, mg, gr, krok, koniec } = await start("290");
const P = "T290 ", MAG = P + "Mag", STARY = P + "Stary mag", C1 = P + "Cel 1", C2 = P + "Cel 2", POZA = P + "Poza", MAPA = P + "Mapa";
const WSZYSCY = [MAG, STARY, C1, C2, POZA];
const PODST = "Podstawowa Formuła";
/** Miejsca żetonów na początku kroku: [kolumna, wiersz]. Obszary kładziemy na polu 5, 5. */
const MIEJSCA = { [MAG]: [2, 2], [STARY]: [2, 4], [C1]: [5, 5], [C2]: [6, 5], [POZA]: [12, 8] };
let nakladanie = null, scenaPrzed = null;

const ustaw = v => mg.evaluate(v => game.settings.set("tales-of-eleora", "nakladanieEfektow", v), v);
const obu = n => mg.evaluate(n => game.actors.getName(n).system.zdrowie.obuchowe, n);
const obuWszystkich = () => mg.evaluate(l => l.map(n => game.actors.getName(n).system.zdrowie.obuchowe), [C1, C2, POZA]);
const efektow = (n, nazwa) => mg.evaluate(([n, nazwa]) => game.actors.getName(n).items.filter(i => i.type === "efekt" && i.name === nazwa).length, [n, nazwa]);
const postaw = (n, x, y) => mg.evaluate(([n, x, y]) => canvas.scene.tokens.find(t => t.name === n).update({ x: x * 100, y: y * 100 }, { animate: false, teleport: true }), [n, x, y]);
const celeGracza = () => gr.evaluate(() => [...game.user.targets].map(t => t.name).sort());
const czysc = () => mg.evaluate(async () => {
  for (const c of game.combats.filter(c => c.scene?.id === canvas.scene.id)) await c.delete();
  await canvas.scene.deleteEmbeddedDocuments("Region", canvas.scene.regions.map(r => r.id));
});
const zamknijKarty = async () => {
  for (const p of [mg, gr]) await p.evaluate(async () => { for (const a of [...foundry.applications.instances.values()]) if (a.rendered && a.document) await a.close().catch(() => {}); });
  await czekaj(400);
};
/** Nazwy postaci z przycisków „Nałóż: …” albo „Odskok: …” na karcie. */
const przyciski = async (p, id, co) => [...new Set((await ramki(p, id)).flatMap(r => r.przyciski).filter(b => !b.off && b.t.startsWith(`${co}: `)).map(b => b.t.slice(co.length + 2)))].sort();
const maPrzyciski = (p, id, co, ...kto) => az(async () => eq(await przyciski(p, id, co), [...kto].sort()), 8000);

/** Obszary z tej karty: rodzaj, typy kształtów i pola kratki, w których żeton 1 × 1 liczy się jako stojący w obszarze. */
const obszary = id => mg.evaluate(([id, T, n]) => {
  const t = canvas.scene.tokens.find(t => t.name === n);
  return canvas.scene.regions.filter(r => r.flags[T]?.obszar?.wiadomosc === id).map(r => {
    const pola = [];
    for (let y = 0; y < 14; y++) for (let x = 0; x < 20; x++) {
      if (t.testInsideRegion(r, { x: x * 100, y: y * 100, elevation: t.elevation, width: 1, height: 1, shape: t.shape })) pola.push(`${x},${y}`);
    }
    return { id: r.id, rodzaj: r.flags[T].obszar.rodzaj, typy: r.shapes.map(s => s.type), pola, wybrani: r.flags[T].obszar.wybrani ?? null };
  });
}, [id, T, C1]);
const samePola = (o, ...pola) => eq([...(o?.pola ?? [])].sort(), [...pola].sort());

/** Początek kroku: bez walki, obszarów, efektów i celów, żetony na swoich miejscach. */
async function odNowa() {
  await czysc(); await zeruj(mg, ...WSZYSCY);
  for (const [n, [x, y]] of Object.entries(MIEJSCA)) await postaw(n, x, y);
  await cel(gr); await cel(mg);
}
async function zacznij(n, formula) {
  await gr.evaluate(([n, T]) => game.actors.getName(n).unsetFlag(T, "formulaArkanow"), [n, T]);
  await panelMagii(gr, n);
  const ok = await az(() => gr.evaluate(([n, f]) => {
    const a = game.actors.getName(n), i = a.items.getName(f);
    const b = a.sheet.element.querySelector(`.formula-arkanow[data-item-id="${i?.id}"] button[data-action=zacznijFormule]`);
    if (!b) return false;
    b.click(); return true;
  }, [n, formula]), 6000);
  if (!ok) throw new Error(`brak „Zacznij” przy ${formula}`);
  await az(() => gr.evaluate(([n, T]) => !!game.actors.getName(n).getFlag(T, "formulaArkanow"), [n, T]), 5000);
}
/** Wypowiedz słowa po kolei ([nazwa, Wzmocnienia]); zwraca ostatnią kartę efektów formuły, która po nich przyszła. */
async function slowa(n, ...lista) {
  const od = await znacznik(gr);
  for (const [nazwa, wz = 0] of lista) {
    await mg.evaluate(n => game.actors.getName(n).update({ "system.akcje.wartosc": 3, "system.magia.koncentracjaMod": 0 }), n);
    await az(() => gr.evaluate(n => game.actors.getName(n).system.akcje.wartosc === 3, n));
    await inkantuj(gr, n, nazwa, wz ? { ustaw: o => pole(o, "wzmocnienia", wz) } : {});
  }
  const m = await az(async () => (await nowe(gr, od)).findLast(m => /Efekty słów/.test(m.t)) ?? null, 10000);
  if (!m) throw new Error("brak karty efektów: " + JSON.stringify((await nowe(gr, od)).map(x => x.t.slice(0, 120))));
  await zamknijKarty();
  return m;
}
const formula = async (n, nazwa, ...lista) => { await zacznij(n, nazwa); return slowa(n, ...lista); };

/** Klik na polu po obrocie kółkiem z wciśniętym Ctrl (`ruchy` × 45°). */
async function klikObrocony(p, x, y, ruchy) {
  await p.evaluate(() => canvas.pan({ x: 800, y: 500, scale: 0.6 })); await czekaj(800);
  const xy = await p.evaluate(([x, y]) => canvas.clientCoordinatesFromCanvas(canvas.grid.getCenterPoint({ i: y, j: x })), [x, y]);
  await p.mouse.move(xy.x - 30, xy.y - 30); await p.mouse.move(xy.x, xy.y, { steps: 5 }); await czekaj(300);
  await p.keyboard.down("Control");
  for (let i = 0; i < ruchy; i++) { await p.mouse.wheel(0, 100); await czekaj(200); }
  await p.keyboard.up("Control"); await czekaj(200);
  await p.mouse.click(xy.x, xy.y); await czekaj(900);
}
/** „Połóż obszar” na karcie, okienko rozmiaru, a potem `klik`. `ponownie`: obszar z tej karty już leżał. */
async function poloz(p, id, klik, { ponownie = false } = {}) {
  const ile = (await obszary(id)).length;
  await li(p, id).locator(".eleora-obszar button").first().evaluate(e => e.click());
  if (ponownie) await p.locator('.application.dialog button[data-action="yes"]').last().click();
  const okno = p.locator(".application.dialog:has(input[name=metry])").last();
  await okno.waitFor({ timeout: 8000 });
  await okno.locator("button[data-action=ok]").click(); await czekaj(700);
  await klik();
  return async () => az(async () => { const o = await obszary(id); return o.length > ile && o.at(-1); }, 12000);
}
const polozNa = async (p, id, x, y, o = {}) => (await poloz(p, id, () => (o.obrot ? klikObrocony(p, x, y, o.obrot) : klikPole(p, x, y)), o))();

await krok("przygotuj", async () => {
  nakladanie = await mg.evaluate(() => game.settings.get("tales-of-eleora", "nakladanieEfektow"));
  scenaPrzed = await mg.evaluate(() => game.scenes.active?.id ?? null);
  await ustaw("recznie");
  for (const n of [MAG, STARY]) await postac(mg, n, { archetyp: "Mag", typ: "Wolni Magowie", poziom: 10, system: { magia: { atrybut: "intelekt", mocMod: 10 } } });
  for (const n of [C1, C2, POZA]) await postac(mg, n, { gracz: "Gracz2" });
  // „Cięcie” jest Intencją i Projekcją, więc słowo wskazuje też grupa.
  const brak = await mg.evaluate(async ([MAG, STARY, PODST]) => {
    const pk = game.packs.get("tales-of-eleora-core.arkana"), idx = await pk.getIndex({ fields: ["system.grupa"] }), brak = [];
    const wez = async (n, grupa = null) => {
      const x = idx.find(x => x.name === n && (!grupa || x.system.grupa === grupa));
      if (!x) { brak.push(n); return null; }
      const d = (await pk.getDocument(x._id)).toObject(); delete d._id; return d;
    };
    const ark = async l => (await Promise.all(l.map(([n, g]) => wez(n, g)))).filter(Boolean);
    const mag = game.actors.getName(MAG), stary = game.actors.getName(STARY);
    const dodaj = (a, l) => a.createEmbeddedDocuments("Item", l.filter(d => !a.items.some(i => i.name === d.name && i.type === d.type)), { eleoraBezPytan: true });
    await dodaj(mag, await ark([[PODST], ["Formuła Bryzara"], ["Formuła Mokoszy"], ["Uderzenie"], ["Bariera"], ["Na Miejsce"], ["Zamknięcie"], ["Cięcie", "projekcje-formy"],
      ...["Sfera", "Kontrolowana Sfera", "Stożek", "Szlak", "Deszcz"].map(n => [n, "projekcje-formy"])]));
    // Kopia Sfery z czasów, gdy słowo nie miało obszaru.
    const kopie = await ark([[PODST], ["Uderzenie"], ["Na Miejsce"], ["Sfera", "projekcje-formy"]]);
    kopie.find(d => d.name === "Sfera").system.obszar = { ksztalt: "", metry: 0, zaWzmocnienie: 0 };
    await dodaj(stary, kopie);
    return brak;
  }, [MAG, STARY, PODST]);
  R.ok("wszystkie słowa są w kompendium", !brak.length, brak);
  await scena(mg, MAPA, { type: 1 });
  // Gracz ma widzieć całą mapę: celami stają się tylko żetony, które widzi.
  await mg.evaluate(async n => { const s = game.scenes.getName(n); await s.update({ tokenVision: false }); await s.activate(); }, MAPA);
  for (const p of [mg, gr]) await p.waitForFunction(n => canvas.ready && canvas.scene?.name === n, MAPA, { timeout: 40000 });
  await zetony(mg, Object.entries(MIEJSCA).map(([n, [c, r]]) => ({ n, r, c, d: n === POZA || n === C1 ? -1 : 1 })));
  await gr.waitForFunction(l => l.every(n => canvas.tokens.placeables.some(t => t.name === n)), WSZYSCY, { timeout: 15000 });
});

await krok("Sfera ręcznie: 3 × 3 pola, cele i „Nałóż” z obszaru, nie z klawisza T", async () => {
  await odNowa(); await cel(gr, POZA);
  const m = await formula(MAG, PODST, ["Uderzenie"], ["Sfera"], ["Na Miejsce"]);
  R.ok("karta efektów ma „Połóż obszar”", (await li(gr, m.id).locator(".eleora-obszar button").first().textContent())?.trim() === "Połóż obszar", m.obszar);
  R.ok("przed położeniem „Nałóż” dotyczy wskazanego klawiszem T", await maPrzyciski(gr, m.id, "Nałóż", POZA), await przyciski(gr, m.id, "Nałóż"));
  const o = await polozNa(gr, m.id, 5, 5);
  R.ok("Sfera obejmuje 3 × 3 pola wokół kliknięcia", samePola(o, "4,4", "5,4", "6,4", "4,5", "5,5", "6,5", "4,6", "5,6", "6,6"), o);
  R.ok("celami gracza są postacie w obszarze", await az(async () => eq(await celeGracza(), [C1, C2])), await celeGracza());
  R.ok("„Nałóż” mają postacie w obszarze, a wskazana wcześniej nie", await maPrzyciski(gr, m.id, "Nałóż", C1, C2), await ramki(gr, m.id));
  R.ok("MG ma „Odskok” tylko przy postaciach w obszarze", await maPrzyciski(mg, m.id, "Odskok", C1, C2), await przyciski(mg, m.id, "Odskok"));
  await czekaj(1500);
  R.ok("nic nie nałożyło się samo", eq(await obuWszystkich(), [0, 0, 0]), await obuWszystkich());
  await li(gr, m.id).screenshot({ path: OUT + "290-karta-sfery.png" }).catch(() => {});
  await gr.screenshot({ path: OUT + "290-sfera.png" }).catch(() => {});
  await wRamce(gr, m.id, "Uderzenie", `Nałóż: ${C1}`);
  R.ok("„Nałóż” zadaje obrażenia tej postaci", await az(async () => eq(await obuWszystkich(), [2, 0, 0])), await obuWszystkich());
  await postaw(C2, 9, 9);
  R.ok("kto wyszedł z obszaru, traci „Nałóż” i „Odskok”", await maPrzyciski(mg, m.id, "Odskok", C1) && !(await przyciski(gr, m.id, "Nałóż")).includes(C2),
    { odskok: await przyciski(mg, m.id, "Odskok"), naloz: await przyciski(gr, m.id, "Nałóż") });
});

await krok("Sfera z 1 Wzmocnieniem: 5 × 5 pól", async () => {
  await odNowa();
  const m = await formula(MAG, PODST, ["Uderzenie"], ["Sfera", 1], ["Na Miejsce"]);
  const o = await polozNa(gr, m.id, 5, 5);
  R.ok("obszar ma 25 pól, od 3,3 do 7,7", o?.pola.length === 25 && o.pola.includes("3,3") && o.pola.includes("7,7"), o);
});

await krok("Stożek i Cięcie: prosto i na ukos", async () => {
  await odNowa();
  const s = await formula(MAG, PODST, ["Uderzenie"], ["Stożek"], ["Na Miejsce"]);
  const prosto = await polozNa(gr, s.id, 5, 5);
  R.ok("Stożek w prawo: 1 pole, potem 3, bez pola punktu zaczepienia", samePola(prosto, "6,5", "7,4", "7,5", "7,6"), prosto);
  await czysc();
  const ukos = await polozNa(gr, s.id, 5, 5, { obrot: 1, ponownie: true });
  R.ok("Stożek po jednym ruchu kółka z Ctrl: kwadrat 2 × 2 na ukos", samePola(ukos, "6,6", "7,6", "6,7", "7,7"), ukos);
  await gr.screenshot({ path: OUT + "290-stozek-ukos.png" }).catch(() => {});
  await odNowa();
  const c = await formula(MAG, PODST, ["Uderzenie"], ["Cięcie"], ["Na Miejsce"]);
  const ciecie = await polozNa(gr, c.id, 5, 5, { obrot: 1 });
  R.ok("Cięcie na ukos: punkt zaczepienia i po jednym polu z obu stron", samePola(ciecie, "4,4", "5,5", "6,6"), ciecie);
  await gr.screenshot({ path: OUT + "290-ciecie-ukos.png" }).catch(() => {});
});

await krok("Szlak: jeden obszar z kilku pól, prawy przycisk pomija pole", async () => {
  await odNowa(); await postaw(C2, 6, 7);
  const m = await formula(MAG, PODST, ["Uderzenie"], ["Szlak"], ["Na Miejsce"]);
  R.ok("karta ma obszar z 5 części", m.obszar?.czesci === 5, m.obszar);
  const gotowe = await poloz(gr, m.id, async () => {
    for (const [x, y] of [[4, 5], [5, 5], [6, 5], [6, 6]]) await klikPole(gr, x, y);
    await gr.mouse.click(700, 500, { button: "right" }); await czekaj(900);
  });
  const o = await gotowe();
  R.ok("na mapie jest jeden obszar z 4 położonych pól", (await obszary(m.id)).length === 1 && samePola(o, "4,5", "5,5", "6,5", "6,6"), o);
  R.ok("„Nałóż” ma tylko postać na Szlaku", await maPrzyciski(gr, m.id, "Nałóż", C1), await przyciski(gr, m.id, "Nałóż"));
});

await krok("Kontrolowana Sfera: okno „na kogo działa”", async () => {
  await odNowa();
  const m = await formula(MAG, PODST, ["Uderzenie"], ["Kontrolowana Sfera"], ["Na Miejsce"]);
  const gotowe = await poloz(gr, m.id, async () => {
    await klikPole(gr, 5, 5);
    const okno = gr.locator(".application.dialog:has(input[name=postac])").last();
    await okno.waitFor({ timeout: 8000 });
    R.ok("okno wymienia postacie z obszaru", eq((await okno.locator("label:has(input[name=postac])").allInnerTexts()).map(t => t.trim()).sort(), [C1, C2]), await okno.innerText());
    await okno.screenshot({ path: OUT + "290-wybor.png" }).catch(() => {});
    await okno.locator("label", { hasText: C2 }).locator("input").uncheck();
    await okno.locator("button[data-action=ok]").click();
  });
  const o = await gotowe();
  R.ok("obszar pamięta jedną wybraną postać", o?.wybrani?.length === 1, o);
  R.ok("odznaczona postać nie ma „Nałóż” ani „Odskoku”", await maPrzyciski(gr, m.id, "Nałóż", C1) && await maPrzyciski(mg, m.id, "Odskok", C1), await ramki(mg, m.id));
  R.ok("celem gracza jest tylko wybrana", await az(async () => eq(await celeGracza(), [C1])), await celeGracza());
});

await krok("Deszcz: „Nałóż” tyle razy, na ilu polach stoi postać", async () => {
  await odNowa();
  const m = await formula(MAG, PODST, ["Uderzenie"], ["Deszcz"], ["Na Miejsce"]);
  R.ok("karta ma 10 pól", m.obszar?.pola === 10, m.obszar);
  await (await poloz(gr, m.id, () => klikPole(gr, 5, 5)))(); await czekaj(500);
  for (const [i, [x, y]] of [[5, 5], [5, 5], [6, 5]].entries()) { await klikPole(gr, x, y); await az(async () => (await obszary(m.id)).length === i + 2, 8000); await czekaj(400); }
  await gr.mouse.click(700, 500, { button: "right" }); await czekaj(1200);
  R.ok("leżą 4 osobne pola", (await obszary(m.id)).length === 4, (await obszary(m.id)).map(o => o.pola));
  await wRamce(gr, m.id, "Uderzenie", `Nałóż: ${C1}`);
  R.ok("postać na 3 polach dostaje 6 obrażeń", await az(async () => (await obu(C1)) === 6, 10000), await obuWszystkich());
  await wRamce(gr, m.id, "Uderzenie", `Nałóż: ${C2}`);
  R.ok("postać na 1 polu dostaje 2 obrażenia", await az(async () => (await obu(C2)) === 2, 10000), await obuWszystkich());
});

await krok("System nakłada sam: zaklęcie z obrażeniami czeka na „Nałóż”", async () => {
  await odNowa(); await ustaw("samo"); await cel(gr, POZA);
  const m = await formula(MAG, PODST, ["Uderzenie"], ["Sfera"], ["Na Miejsce"]);
  await czekaj(2500);
  R.ok("po rzucie nikt nie dostał obrażeń, także wskazany", eq(await obuWszystkich(), [0, 0, 0]), await obuWszystkich());
  await polozNa(gr, m.id, 5, 5);
  R.ok("po położeniu postacie w obszarze mają „Odskok”", await maPrzyciski(mg, m.id, "Odskok", C1, C2), await przyciski(mg, m.id, "Odskok"));
  await czekaj(2500);
  R.ok("po położeniu nadal nikt nie dostał obrażeń", eq(await obuWszystkich(), [0, 0, 0]), await obuWszystkich());
  await wRamce(gr, m.id, "Uderzenie", `Nałóż: ${C2}`);
  R.ok("obrażenia są po kliknięciu", await az(async () => eq(await obuWszystkich(), [0, 2, 0])), await obuWszystkich());
});

await krok("System nakłada sam: osłona trafia na wszystkich w obszarze zaraz po położeniu", async () => {
  await odNowa(); await ustaw("samo"); await cel(gr, POZA);
  const bariery = async () => [await efektow(C1, "Bariera"), await efektow(C2, "Bariera"), await efektow(POZA, "Bariera")];
  const m = await formula(MAG, PODST, ["Bariera"], ["Sfera"], ["Na Miejsce"]);
  await czekaj(2500);
  R.ok("przed położeniem nikt nie ma Bariery", eq(await bariery(), [0, 0, 0]), await bariery());
  await polozNa(gr, m.id, 5, 5);
  R.ok("po położeniu mają ją obie postacie z obszaru, a wskazana wcześniej nie", await az(async () => eq(await bariery(), [1, 1, 0]), 10000), await bariery());
  await li(mg, m.id).screenshot({ path: OUT + "290-samo.png" }).catch(() => {});
  await li(mg, m.id).locator(".zastosowano.cofalny", { hasText: C1 }).first().click({ button: "right" });
  R.ok("prawy klik cofa Barierę", await az(async () => eq(await bariery(), [0, 1, 0])), await bariery());
  await postaw(POZA, 5, 6);
  R.ok("kto wszedł później, ma przycisk „Nałóż”", await az(async () => (await przyciski(gr, m.id, "Nałóż")).includes(POZA)), await przyciski(gr, m.id, "Nałóż"));
  await czekaj(2000);
  R.ok("ale sam jej nie dostaje", eq(await bariery(), [0, 1, 0]), await bariery());
  await polozNa(gr, m.id, 5, 5, { ponownie: true });
  await az(async () => (await bariery())[2] === 1, 8000); await czekaj(1500);
  R.ok("drugie położenie: nowa postać dostaje Barierę, cofnięta nie, a pozostała ma jedną", eq(await bariery(), [0, 1, 1]), await bariery());
});

await krok("Formuła Bryzara w walce: druga Alokacja ma obszar i nie trafia tej samej postaci drugi raz", async () => {
  await odNowa(); await ustaw("samo");
  await mg.evaluate(async l => {
    const s = canvas.scene, c = await Combat.create({ scene: s.id, active: true });
    await c.createEmbeddedDocuments("Combatant", l.map(([n, initiative]) => { const t = s.tokens.find(t => t.name === n); return { tokenId: t.id, sceneId: s.id, actorId: t.actorId, initiative }; }));
    await c.startCombat();
  }, [[MAG, 20], [C1, 10]]);
  await postaw(POZA, 8, 6); await czekaj(1000);
  const m1 = await formula(MAG, "Formuła Bryzara", ["Sfera"], ["Bariera"], ["Na Miejsce"]);
  R.ok("pierwsza karta ma obszar Sfery", m1.obszar?.nazwa === "Sfera", m1.obszar);
  await polozNa(gr, m1.id, 5, 5);
  R.ok("obie postacie z obszaru mają Barierę", await az(async () => await efektow(C1, "Bariera") === 1 && await efektow(C2, "Bariera") === 1, 10000));
  const m2 = await slowa(MAG, ["Na Miejsce"]);
  R.ok("karta drugiej Alokacji też ma obszar Sfery z Barierą", m2.id !== m1.id && m2.obszar?.nazwa === "Sfera" && m2.obszar.nakladanie.some(d => d.nazwa === "Bariera"), m2.obszar);
  await polozNa(gr, m2.id, 7, 6);
  R.ok("nowa postać dostaje Barierę", await az(async () => await efektow(POZA, "Bariera") === 1, 10000));
  await czekaj(1500);
  const na2 = await mg.evaluate(([id, T]) => (game.messages.get(id).getFlag(T, "nalozono") ?? []).join(" "), [m2.id, T]);
  const uuidC2 = await mg.evaluate(n => game.actors.getName(n).uuid, C2);
  R.ok("postać trafiona pierwszą Alokacją nie dostaje jej z drugiej karty", !na2.includes(uuidC2), na2);
});

await krok("Formuła Mokoszy: druga Projekcja niesie Intencję w nowy obszar", async () => {
  await odNowa(); await ustaw("recznie");
  const m1 = await formula(MAG, "Formuła Mokoszy", ["Bariera"], ["Na Miejsce"], ["Sfera"]);
  R.ok("pierwsza karta ma obszar Sfery", m1.obszar?.nazwa === "Sfera", m1.obszar);
  const m2 = await slowa(MAG, ["Stożek"]);
  R.ok("druga karta ma obszar Stożka z Barierą", m2.obszar?.nazwa === "Stożek" && m2.obszar.nakladanie.some(d => d.nazwa === "Bariera"), m2.obszar);
  await polozNa(gr, m2.id, 5, 5);
  R.ok("„Nałóż” Bariery ma postać w Stożku", await maPrzyciski(gr, m2.id, "Nałóż", C2), await ramki(gr, m2.id));
});

await krok("Stara kopia Sfery bez obszaru: rozmiar z kompendium", async () => {
  await odNowa();
  const kopia = await mg.evaluate(n => game.actors.getName(n).items.getName("Sfera").system.obszar.ksztalt, STARY);
  const m = await formula(STARY, PODST, ["Uderzenie"], ["Sfera"], ["Na Miejsce"]);
  R.ok("kopia nie ma obszaru, a karta efektów ma", kopia === "" && m.obszar?.rodzaj === "zaklecieKolo" && m.obszar.metry === 1, { kopia, obszar: m.obszar });
});

await krok("gracz bez prawa tworzenia obszarów: Stożek kładzie za niego MG", async () => {
  await odNowa(); await ustaw("samo");
  const prawa = await mg.evaluate(() => foundry.utils.deepClone(game.settings.get("core", "permissions")));
  try {
    await mg.evaluate(p => game.settings.set("core", "permissions", { ...p, REGION_CREATE: [CONST.USER_ROLES.ASSISTANT, CONST.USER_ROLES.GAMEMASTER] }), prawa);
    R.ok("gracz nie może sam tworzyć obszarów", await az(() => gr.evaluate(() => !CONFIG.Region.documentClass.canUserCreate(game.user))));
    await czekaj(800);
    const m = await formula(MAG, PODST, ["Bariera"], ["Stożek"], ["Na Miejsce"]);
    const o = await polozNa(gr, m.id, 5, 5);
    R.ok("obszar leży i ma pola Stożka", samePola(o, "6,5", "7,4", "7,5", "7,6"), o);
    R.ok("Bariera nakłada się sama na postać w środku", await az(async () => await efektow(C2, "Bariera") === 1, 10000));
    R.ok("postać poza Stożkiem jej nie ma", await efektow(C1, "Bariera") === 0);
  } finally { await mg.evaluate(p => game.settings.set("core", "permissions", p), prawa); }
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
