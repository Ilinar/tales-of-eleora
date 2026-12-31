// Poprawki po testach wersji 0.14: licznik Akcji i Reakcji pod oboma przyciskami myszy, Bieg za Akcję, numery żetonów,
// znak Reakcji, wynik wpisany ręcznie, podmiana celu, „Zaskoczony”, zamiana umiejętności, kości z Pocisku i odnośniki
// w wymaganiach. Konta Gamemaster + Gracz; postacie „T300 …”, sceny „T300 Mapa” i „T300 Numery”.
// Uruchomienie: node straznik.mjs "300::300-uwagi-014.mjs [wyrażenie z nazwą kroku]"
import { start, OUT, az, czekaj, eq, li, cel, kosci, ile, zeruj, panelMagii, inkantuj, pole, zaznacz, kontrast, motyw, zKompendiow, nowyAktor, dodajPrzedmioty, T } from "./pomoc-160.mjs";
import { menu as menuKarty, klik, karta, kartaId, akt, arkusz } from "./pom.mjs";
import { scena, pokaz, zetony, postac, bestia, okno, rzuc, zamknij, atakBronia, zdolnosc, karta as zakladka, zamknijOkna, zrzut } from "./pomoc-105-106.mjs";

const { R, mg, gr, krok, koniec } = await start("300");
const P = "T300 ", SZE = P + "Szermierz", TAN = P + "Tancerz", MAG = P + "Mag", W1 = P + "Wilk", W2 = P + "Drugi wilk", MAPA = P + "Mapa", NUM = P + "Numery";
const CORE = "tales-of-eleora-core", WSZYSCY = [SZE, TAN, MAG, W1, W2];
/** Menu karty; druga próba, gdy karta akurat się przerysowała. */
const menu = async (p, id, tekst) => { await czekaj(700); try { return await menuKarty(p, id, tekst); } catch (e) { if (!/not attached/.test(e.message)) throw e; await czekaj(1000); return menuKarty(p, id, tekst); } };
const USTAW = "reakcjeDlaGraczy";

const licznik = (p, n, co, przycisk) => p.evaluate(([n, co, przycisk]) => {
  const e = game.actors.getName(n).sheet.element.querySelector(`a.licznik-akcji[data-akcja="${co}"]`);
  e.dispatchEvent(new MouseEvent(przycisk === 2 ? "contextmenu" : "click", { bubbles: true, cancelable: true, button: przycisk }));
}, [n, co, przycisk]);
const ileAR = async (p, n) => { const s = await akt(p, n); return [s.A, s.R]; };
const ustawAR = (n, A, r) => mg.evaluate(([n, A, r]) => canvas.tokens.placeables.find(t => t.name === n).actor.update({ "system.akcje.wartosc": A, "system.reakcje.wartosc": r }), [n, A, r]);
const maAR = (p, n, A, r) => az(async () => eq(await ileAR(p, n), [A, r]), 5000);
const znak = (p, n) => p.evaluate(n => { const z = canvas.tokens.placeables.find(t => t.name === n)?.eleoraReakcja; return z ? z.ile : null; }, n);
const usunWalki = () => mg.evaluate(async () => { for (const c of game.combats.filter(c => c.scene?.id === canvas.scene.id)) await c.delete(); });
const stan = (n, s, v) => mg.evaluate(([n, s, v]) => canvas.tokens.placeables.find(t => t.name === n).actor.toggleStatusEffect(s, { active: v }), [n, s, v]);
/** Atak bronią z karty; zwraca nową kartę czatu. */
async function atak(p, n, sukcesy) {
  const przed = (await karta(p, n))?.id;
  await kosci(p, ile(sukcesy));
  const { o } = await okno(p, () => atakBronia(p, n, "Szabla")); await rzuc(o);
  const k = await az(async () => { const x = await karta(p, n); return x?.id !== przed && x; }, 10000);
  if (!k) throw new Error("brak karty ataku");
  await czekaj(500); return k.id;
}
/** Obrona przyciskiem z karty (MG). */
async function bron(p, id, reakcja, sukcesy) {
  await kosci(p, ile(sukcesy));
  const { o } = await okno(p, () => klik(p, id, `[data-akcja=obrona][data-reakcja=${reakcja}], button[data-reakcja=${reakcja}]`)); await rzuc(o);
  return az(async () => { const c = (await kartaId(p, id)).k.atak.cele[0]; return c.obrona && c; }, 10000);
}
/** Okno „Zmień wynik ręcznie” z menu karty. */
async function recznie(p, id, { k = null, s = null } = {}) {
  await menu(p, id, "Zmień wynik ręcznie");
  const d = p.locator(".application.dialog:has(input[name=sukcesy])").last(); await d.waitFor({ timeout: 6000 });
  if (k !== null) await d.locator("input[name=kosci]").fill(String(k));
  if (s !== null) await d.locator("input[name=sukcesy]").fill(String(s));
  await d.locator("button[data-action=ok]").click(); await d.waitFor({ state: "detached" });
}
const widok = async (p, id) => (await kartaId(p, id)).html;

await krok("przygotuj", async () => {
  await postac(mg, SZE, { bronie: ["Szabla"] });
  const { brak, wynik } = await zKompendiow(mg, [["atuty", "Taniec Ostrzy"]]);
  R.ok("przygotuj: Taniec Ostrzy jest w kompendium", !brak.length, brak);
  await postac(mg, TAN, { bronie: ["Szabla"], system: { umiejetnosci: { bronLekka: { poziom: 1 }, wystepy: { poziom: 3 } } } });
  await dodajPrzedmioty(mg, TAN, wynik);
  await nowyAktor(mg, MAG);
  const m = await zKompendiow(mg, [["archetypy", "Mag", {}, "archetyp"], ["archetypy", "Wolni Magowie", { system: { poziom: 2 } }, "typ"], ["arkana", "Uderzenie"], ["arkana", "Pocisk"], ["arkana", "Na Kogoś"], ["arkana", "Podstawowa Formuła"]]);
  R.ok("przygotuj: Mag ze słowami", !m.brak.length, m.brak);
  await dodajPrzedmioty(mg, MAG, m.wynik); await czekaj(2500);
  await bestia(mg, "Wilk", W1); await bestia(mg, "Wilk", W2);
  await scena(mg, NUM); await scena(mg, MAPA);
  await zetony(mg, [{ n: SZE, r: 4, c: 4, d: 1 }, { n: TAN, r: 6, c: 4, d: 1 }, { n: MAG, r: 8, c: 4, d: 1 }, { n: W1, r: 4, c: 5 }, { n: W2, r: 5, c: 5 }]);
  await mg.evaluate(async () => { await canvas.scene.update({ tokenVision: false, "fog.mode": 0 }); await canvas.scene.activate(); if (game.paused) await game.togglePause(false, { broadcast: true }); });
  await pokaz(gr, MAPA);
  R.ok("przygotuj: gracz widzi żetony", await az(() => gr.evaluate(n => n.every(x => canvas.tokens.placeables.some(t => t.name === x)), WSZYSCY), 10000));
});

await krok("numery żetonów", async () => {
  await pokaz(mg, NUM);
  await mg.evaluate(async C => {
    await canvas.scene.deleteEmbeddedDocuments("Token", canvas.scene.tokens.map(t => t.id));
    const e = (await game.packs.get(`${C}.bestiariusz`).getIndex()).find(x => x.name === "Wilk");
    for (let i = 0; i < 3; i++) await canvas.tokens._onDropActorData(new DragEvent("drop"), { type: "Actor", uuid: `Compendium.${C}.bestiariusz.Actor.${e._id}`, x: 300 + 200 * i, y: 300 });
  }, CORE);
  await czekaj(1200);
  const nazwy = () => mg.evaluate(() => canvas.scene.tokens.map(t => t.name).sort());
  R.ok("trzy wilki z kompendium: (1), (2), (3)", eq(await nazwy(), ["Wilk (1)", "Wilk (2)", "Wilk (3)"]), await nazwy());
  await mg.evaluate(async () => {
    canvas.tokens.activate(); canvas.tokens.releaseAll();
    for (const t of canvas.tokens.placeables.slice(0, 2)) t.control({ releaseOthers: false });
    canvas.tokens.copyObjects(); await canvas.tokens.pasteObjects({ x: 500, y: 800 });
  });
  await czekaj(1200);
  R.ok("dwa wklejone naraz: (4), (5)", eq(await nazwy(), [1, 2, 3, 4, 5].map(i => `Wilk (${i})`)), await nazwy());
  await zrzut(mg, "300-numery");
  await mg.evaluate(async () => { const id = [...new Set(canvas.scene.tokens.map(t => t.actorId))]; await canvas.scene.deleteEmbeddedDocuments("Token", canvas.scene.tokens.map(t => t.id)); await Actor.deleteDocuments(id.filter(i => game.actors.get(i)?.name === "Wilk")); });
  await pokaz(mg, MAPA);
});

await krok("licznik Akcji i Reakcji", async () => {
  await zeruj(mg, ...WSZYSCY);
  for (const [p, n, kto] of [[gr, SZE, "postać"], [mg, W1, "bestia"]]) {
    await arkusz(p, n); await ustawAR(n, 2, 1); await maAR(p, n, 2, 1); await czekaj(400);
    await licznik(p, n, "uzyjAkcji", 0); R.ok(`${kto}: lewy klik na A odejmuje`, await maAR(p, n, 1, 1), await ileAR(p, n)); await czekaj(300);
    await licznik(p, n, "uzyjAkcji", 2); R.ok(`${kto}: prawy klik na A dodaje`, await maAR(p, n, 2, 1), await ileAR(p, n)); await czekaj(300);
    await licznik(p, n, "uzyjReakcji", 2); R.ok(`${kto}: prawy klik na R dodaje`, await maAR(p, n, 2, 2), await ileAR(p, n)); await czekaj(300);
    await licznik(p, n, "uzyjReakcji", 0); R.ok(`${kto}: lewy klik na R odejmuje`, await maAR(p, n, 2, 1), await ileAR(p, n)); await czekaj(300);
  }
  await zrzut(mg, "300-karta-bestii"); await zamknijOkna(mg); await zamknijOkna(gr);
});

await krok("Bieg zabiera jedną Akcję", async () => {
  await zeruj(mg, SZE, W1);
  for (const [p, n, kto] of [[gr, SZE, "postać"], [mg, W1, "bestia"]]) {
    await ustawAR(n, 2, 1); await maAR(p, n, 2, 1);
    if (kto === "postać") await zakladka(p, n, "bitwa"); else await arkusz(p, n);
    const bieg = () => p.evaluate(n => game.actors.getName(n).sheet.element.querySelector("[data-action=testStatystyki][data-klucz=bieg]").click(), n);
    let { o } = await okno(p, bieg); await zamknij(o); await czekaj(500);
    R.ok(`${kto}: zamknięte okno nic nie zabiera`, eq(await ileAR(p, n), [2, 1]), await ileAR(p, n));
    await kosci(p, ile(2)); ({ o } = await okno(p, bieg)); await rzuc(o); await maAR(p, n, 1, 1); await czekaj(800);
    R.ok(`${kto}: rzut zabiera jedną Akcję`, eq(await ileAR(p, n), [1, 1]), await ileAR(p, n));
    await zrzut(p, `300-bieg-${kto === "postać" ? "postac" : "bestia"}`); await zamknijOkna(p);
  }
  await ustawAR(SZE, 2, 1); await maAR(gr, SZE, 2, 1); await kosci(gr, ile(2));
  const { o } = await okno(gr, () => zdolnosc(gr, SZE, "Bieg")); await rzuc(o); await maAR(gr, SZE, 1, 1); await czekaj(800);
  R.ok("Bieg z listy akcji zabiera jedną Akcję", eq(await ileAR(gr, SZE), [1, 1]), await ileAR(gr, SZE));
  await zamknijOkna(gr);
});

await krok("znak Reakcji", async () => {
  await zeruj(mg, ...WSZYSCY); await usunWalki();
  await mg.evaluate(([T, U]) => game.settings.set(T, U, true), [T, USTAW]);
  R.ok("bez walki nie ma znaku", await znak(gr, W1) === null, await znak(gr, W1));
  await mg.evaluate(async ([a, b]) => {
    const c = await Combat.create({ scene: canvas.scene.id, active: true });
    await c.createEmbeddedDocuments("Combatant", canvas.scene.tokens.filter(t => [a, b].includes(t.name)).map(t => ({ tokenId: t.id, sceneId: canvas.scene.id, actorId: t.actorId, initiative: t.name === a ? 20 : 10 })));
    await c.startCombat();
  }, [SZE, W1]);
  R.ok("gracz widzi Reakcję przeciwnika na żetonie", await az(async () => await znak(gr, W1) === 1), await znak(gr, W1));
  await gr.evaluate(() => ui.combat.activate()); await mg.evaluate(() => ui.combat.activate()); await czekaj(700);
  const lista = p => p.evaluate(n => [...document.querySelectorAll("#combat [data-combatant-id], .combat-sidebar [data-combatant-id]")].find(l => l.textContent.includes(n))?.querySelector(".eleora-liczniki")?.textContent.replace(/\s+/g, " ").trim() ?? null, W1);
  R.ok("gracz widzi na liście walki R przeciwnika, bez A", await az(async () => (await lista(gr)) === "R 1"), await lista(gr));
  // Unik wilka po ataku Szermierza.
  await gr.evaluate(() => ui.chat.activate()); await mg.evaluate(() => ui.chat.activate());
  await cel(gr, W1); const id = await atak(gr, SZE, 3); await bron(mg, id, "unik", 1);
  R.ok("po Uniku znak gaśnie u gracza i u MG", await az(async () => await znak(gr, W1) === 0 && await znak(mg, W1) === 0), [await znak(gr, W1), await znak(mg, W1)]);
  await gr.evaluate(() => ui.combat.activate()); await czekaj(500);
  for (const p of [mg, gr]) await p.evaluate(() => canvas.animatePan({ x: 650, y: 550, scale: 1, duration: 0 }));
  await czekaj(700); await zrzut(gr, "300-znak-gracz"); await zrzut(mg, "300-znak-mg");
  await mg.evaluate(([T, U]) => game.settings.set(T, U, false), [T, USTAW]);
  R.ok("ustawienie wyłączone: gracz nie widzi znaku ani R", await az(async () => await znak(gr, W1) === null && await lista(gr) === null), [await znak(gr, W1), await lista(gr)]);
  R.ok("ustawienie wyłączone: MG nadal widzi", await znak(mg, W1) === 0, await znak(mg, W1));
  await mg.evaluate(([T, U]) => game.settings.set(T, U, true), [T, USTAW]);
  R.ok("włączone z powrotem: gracz widzi zużytą", await az(async () => await znak(gr, W1) === 0), await znak(gr, W1));
  await mg.evaluate(() => game.combats.find(c => c.scene?.id === canvas.scene.id).nextTurn());
  R.ok("w turze wilka znak znów świeci", await az(async () => await znak(gr, W1) === 1), await znak(gr, W1));
  await usunWalki();
  R.ok("po walce znak znika", await az(async () => await znak(gr, W1) === null), await znak(gr, W1));
  await gr.evaluate(() => ui.chat.activate());
});

await krok("znak Reakcji na niepowiązanym żetonie", async () => {
  await mg.evaluate(async n => {
    const a = game.actors.getName(n), d = (await a.getTokenDocument({ x: 900, y: 900, actorLink: false, name: "T300 Luźny" })).toObject();
    const [t] = await canvas.scene.createEmbeddedDocuments("Token", [d]);
    const c = await Combat.create({ scene: canvas.scene.id, active: true });
    await c.createEmbeddedDocuments("Combatant", [{ tokenId: t.id, sceneId: canvas.scene.id, actorId: t.actorId, initiative: 5 }]); await c.startCombat();
  }, W2);
  R.ok("luźny żeton ma znak", await az(async () => await znak(gr, "T300 Luźny") === 1), await znak(gr, "T300 Luźny"));
  await mg.evaluate(() => canvas.scene.tokens.find(t => t.name === "T300 Luźny").actor.update({ "system.reakcje.wartosc": 0 }));
  R.ok("zmiana Reakcji od razu widać u gracza", await az(async () => await znak(gr, "T300 Luźny") === 0), await znak(gr, "T300 Luźny"));
  await usunWalki(); await mg.evaluate(() => canvas.scene.tokens.find(t => t.name === "T300 Luźny").delete());
});

await krok("wynik ręcznie", async () => {
  await zeruj(mg, ...WSZYSCY); await cel(gr, W1);
  const id = await atak(gr, SZE, 2);
  const przed = (await kartaId(gr, id)).k;
  await recznie(gr, id, { k: przed.wyniki.length + 2 });
  R.ok("gracz dorzuca dwie kości", await az(async () => (await kartaId(gr, id)).k.wyniki.length === przed.wyniki.length + 2), (await kartaId(gr, id)).k.wyniki.length);
  await recznie(gr, id, { s: 5 });
  R.ok("wpisane 5 sukcesów i dopisek na karcie", await az(async () => /Zmieniono ręcznie/.test(await widok(gr, id)) && (await kartaId(gr, id)).k.recznie), (await widok(gr, id)).slice(0, 400));
  const c = await bron(mg, id, "obrona", 1);
  const obrona = c.obrona.wiadomosc;
  await recznie(mg, obrona, { s: 4 });
  R.ok("ręczny wynik obrony przechodzi na kartę ataku", await az(async () => (await kartaId(mg, id)).k.atak.cele[0].obrona.sukcesy === 4), (await kartaId(mg, id)).k.atak.cele[0].obrona);
  // Bez żadnej pozycji menu w ogóle się nie otwiera.
  const poz = await menu(gr, obrona).catch(e => /Timeout/.test(e.message) ? [] : Promise.reject(e));
  R.ok("gracz nie zmieni cudzej obrony", !poz.some(x => /ręcznie|Zmień cel/.test(x)), poz);
  await zrzut(gr, "300-recznie");
});

await krok("podmiana celu", async () => {
  await zeruj(mg, ...WSZYSCY); await cel(gr, W1);
  const id = await atak(gr, SZE, 3), aktorW = n => mg.evaluate(n => canvas.tokens.placeables.find(t => t.name === n).actor.uuid, n);
  const celKarty = async () => (await kartaId(gr, id)).k.atak.cele;
  await cel(gr, W2); await menu(gr, id, "Zmień cel na wskazany");
  R.ok("przed obroną: cel podmieniony", await az(async () => (await celKarty())[0].nazwa === W2), (await celKarty()).map(c => c.nazwa));
  R.ok("aktor celu to nowy wilk", (await celKarty())[0].aktor === await aktorW(W2));
  await bron(mg, id, "obrona", 1);
  await cel(gr, W1); await menu(gr, id, "Zmień cel na wskazany");
  R.ok("po obronie: nowy cel czeka na obronę", await az(async () => { const c = await celKarty(); return c[0].nazwa === W1 && !c[0].obrona; }), await celKarty());
  // Obrona starego celu dokończona po podmianie się nie liczy.
  await kosci(mg, ile(9));
  const { o } = await okno(mg, () => klik(mg, id, "[data-akcja=obrona][data-reakcja=obrona]"));
  await cel(gr, W2); await menu(gr, id, "Zmień cel na wskazany"); await az(async () => (await celKarty())[0].nazwa === W2);
  await rzuc(o); await czekaj(1500);
  R.ok("obrona starego celu z otwartego okna nie trafia do nowego", (await celKarty())[0].nazwa === W2 && !(await celKarty())[0].obrona, await celKarty());
  await cel(gr, W1); await menu(gr, id, "Zmień cel na wskazany"); await az(async () => (await celKarty())[0].nazwa === W1);
  await bron(mg, id, "obrona", 0); await czekaj(600);
  await mg.evaluate(id => [...document.querySelectorAll(`.chat-log [data-message-id="${id}"] button`)].find(b => /Zadaj obrażenia/.test(b.textContent))?.click(), id);
  await az(async () => Object.values((await celKarty())[0].zastosowano ?? {}).some(Boolean));
  await cel(gr, W2); await menu(gr, id, "Zmień cel na wskazany"); await czekaj(800);
  R.ok("po zadaniu obrażeń celu nie da się podmienić", (await celKarty())[0].nazwa === W1, await celKarty());
  await zrzut(gr, "300-podmiana");
});

await krok("Zaskoczony", async () => {
  await zeruj(mg, ...WSZYSCY); await stan(W1, "zaskoczenie", true); await cel(gr, W1);
  // +1 obrażenie dostaje tylko Zaskoczony bez wolnej Reakcji.
  await mg.evaluate(n => canvas.tokens.placeables.find(t => t.name === n).actor.update({ "system.reakcje.wartosc": 0 }), W1);
  const id = await atak(gr, SZE, 4);
  R.ok("napis od razu po ataku", await az(async () => await li(gr, id).locator(".znacznik.zaskoczony").count() === 1), (await widok(gr, id)).slice(0, 400));
  await bron(mg, id, "obrona", 0);
  R.ok("obrażenia: + 1 za Zaskoczenie", await az(async () => /\+ 1 za Zaskoczenie/.test(await widok(mg, id))), await widok(mg, id));
  await motyw(gr, "dark"); await czekaj(800); await li(gr, id).scrollIntoViewIfNeeded();
  const k = await kontrast(li(gr, id).locator(".cel-naglowek").first());
  R.ok("czytelny w ciemnym motywie", k.min >= 4.5, k); await zrzut(gr, "300-zaskoczony");
  await stan(W1, "zaskoczenie", false);
});

await krok("Taniec Ostrzy", async () => {
  await zeruj(mg, ...WSZYSCY); await cel(gr, W1);
  const wiersze = o => o.evaluate(el => [...el.querySelectorAll("table.zrodla tr")].filter(tr => getComputedStyle(tr).display !== "none").map(tr => ({
    n: tr.querySelector("td.nazwa")?.firstChild?.textContent.trim() ?? "", on: !!tr.querySelector("td.cb input")?.checked })));
  const suma = o => o.locator("[data-suma]").first().innerText().then(Number);
  const { o } = await okno(gr, () => atakBronia(gr, TAN, "Szabla"));
  const w = await wiersze(o), s1 = await suma(o); await zrzut(gr, "300-taniec");
  R.ok("widać Intuicję i Występy, nie Zręczność i Broń Lekką", w.some(x => /^Intuicja/.test(x.n)) && w.some(x => /^Występy/.test(x.n)) && !w.some(x => /^(Zręczność|Broń Lekka)/.test(x.n)), w);
  await zaznacz(o, "Taniec Ostrzy", false);
  const w2 = await wiersze(o), s2 = await suma(o);
  R.ok("po odznaczeniu wraca zwykły atak", w2.some(x => /^Zręczność/.test(x.n)) && w2.some(x => /^Broń Lekka/.test(x.n)) && !w2.some(x => /^Występy/.test(x.n)) && s2 === s1 - 1, { w2, s1, s2 });
  await zamknij(o);
  const przed = (await karta(gr, TAN))?.id; await kosci(gr, ile(2));
  await gr.evaluate(n => game.eleora.atak.atakuj(game.actors.getName(n), game.actors.getName(n).items.getName("Szabla"), { szybki: true }), TAN);
  const k = await az(async () => { const x = await karta(gr, TAN); return x?.id !== przed && x; });
  R.ok("rzut z Shiftem ma tyle samo kości co okno", k?.k.wyniki.length === s1, { karta: k?.k.wyniki.length, okno: s1 });
});

await krok("Pocisk", async () => {
  await zeruj(mg, MAG); await cel(gr);
  await mg.evaluate(n => game.actors.getName(n).update({ "system.umiejetnosci.arkana.poziom": 4 }), MAG);
  await panelMagii(gr, MAG);
  await gr.evaluate(n => { const a = game.actors.getName(n), i = a.items.find(i => i.type === "formula" && i.name === "Podstawowa Formuła");
    a.sheet.element.querySelector(`.formula-arkanow[data-item-id="${i.id}"] button[data-action=zacznijFormule]`).click(); }, MAG);
  await az(() => gr.evaluate(([n, T]) => !!game.actors.getName(n).getFlag(T, "formulaArkanow"), [MAG, T]));
  const pelne = () => mg.evaluate(n => game.actors.getName(n).update({ "system.akcje.wartosc": 3, "system.magia.koncentracjaMod": 0 }), MAG);
  await pelne(); await inkantuj(gr, MAG, "Uderzenie", { k: ile(8) });
  await pelne(); await inkantuj(gr, MAG, "Pocisk", { k: ile(8), ustaw: o => pole(o, "wzmocnienia", 2) });
  await pelne(); await cel(gr, W1);
  const r = await inkantuj(gr, MAG, "Na Kogoś", { k: ile(4), ustaw: () => zrzut(gr, "300-pocisk") });
  const w = r.okno.wiersze.find(x => x.n === "Wzmocnienia Pocisku");
  R.ok("Alokacja: wiersz „Wzmocnienia Pocisku” z 2 kośćmi, zaznaczony", w?.on && w.v === "2", r.okno.wiersze);
  await zamknijOkna(gr);
});

await krok("odnośniki w wymaganiach", async () => {
  const id = await mg.evaluate(async C => {
    for (const i of game.items.filter(i => i.name === "Bękart")) await i.delete();
    const p = game.packs.get(`${C}.atuty`), e = (await p.getIndex()).find(x => x.name === "Bękart");
    const d = (await p.getDocument(e._id)).toObject(); delete d._id;
    const i = await Item.create(d); await i.sheet.render(true); return i.id;
  }, CORE);
  const ark = () => mg.evaluate(id => [...(game.items.get(id).sheet.element?.querySelectorAll(".wymagania a.content-link") ?? [])].map(a => a.textContent.trim()), id);
  R.ok("okno przedmiotu: Szlachta i Mieszczaństwo to odnośniki", await az(async () => (await ark()).length === 2), await ark());
  await zrzut(mg, "300-wymagania-przedmiot");
  const ileOkien = p => p.evaluate(() => [...foundry.applications.instances.values()].filter(a => a.document && a.rendered).length);
  const przed = await ileOkien(mg);
  await mg.evaluate(id => game.items.get(id).sheet.element.querySelector(".wymagania a.content-link").click(), id);
  R.ok("klik otwiera opis", await az(async () => await ileOkien(mg) === przed + 1), [przed, await ileOkien(mg)]);
  await mg.evaluate(id => game.items.get(id).delete(), id); await zamknijOkna(mg);

  await arkusz(gr, SZE); await gr.evaluate(n => game.actors.getName(n).sheet.element.querySelector("[data-action=kreator]").click(), SZE);
  const kr = gr.locator(".kreator-postaci"); await kr.waitFor(); await czekaj(800);
  await kr.locator(".kreator-kroki [data-krok=atuty]").click(); await czekaj(1000);
  await kr.evaluate(e => { for (const d of e.querySelectorAll("details")) d.open = true; }); await czekaj(400);
  const l = kr.locator("li", { hasText: "Bękart" }).locator(".wymagania a.content-link");
  R.ok("kreator: odnośniki przy Bękarcie", await l.count() === 2, await l.count());
  await l.first().scrollIntoViewIfNeeded(); const p2 = await ileOkien(gr); await zrzut(gr, "300-wymagania-kreator");
  await l.first().click();
  R.ok("kreator: klik otwiera opis", await az(async () => await ileOkien(gr) === p2 + 1), [p2, await ileOkien(gr)]);
  R.ok("kreator: klik nie dodaje atutu", !(await gr.evaluate(n => game.actors.getName(n).items.some(i => i.name === "Bękart"), SZE)));
});

await krok("sprzątanie", async () => {
  await zamknijOkna(mg); await zamknijOkna(gr); await motyw(gr, "");
  await mg.evaluate(async ([P]) => {
    for (const s of game.scenes.filter(s => s.name.startsWith(P))) { for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete(); await s.delete(); }
    await Actor.deleteDocuments(game.actors.filter(a => a.name.startsWith(P)).map(a => a.id));
  }, [P]);
});
await koniec();
