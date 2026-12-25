// Suite 246: 12 things nobody clicked in Foundry before release 0.14.0 (plus "Oznacz jako martwą"
// and bigger areas of Emanations). MG + Gracz, both with map. Actors "T27 …", scene "T25 Poprawki".
// Run: node straznik.mjs "246::246-wydanie.mjs [step regex]"
import { start, utworz, scena, postaw, walka, bezWalki, reset, ileW, wiad, celuj, uzyj, czekaj, az, T, MOD, S,
  inkantuj, panelMagii, st, zeruj, SLOWO, WYLADOWANIE, MODLITWA, DOKSOLOGIA, pole, zaznacz, ile, kosci, ramki, wRamce, znacznik, nowe, czekajNa,
  klikPole, regiony, prawyKlikNapis, wyslijOkno, okno, efekty, zamknijDialogi, wiersz, OUT } from "./pomoc-243.mjs";

const { R, mg, gr, krok, koniec } = await start("246", { gracz: true });
const N = s => "T27 " + s;
const WOLNY = N("Wolny"), KARM = N("Karmazynowy"), KONTR = N("Kontrmag"), CZA = N("Czarownik"), ZER = N("Żerca"), MNICH = N("Mnich"), BARD = N("Bard"),
  UCZ = N("Uczeń"), PRZY = N("Przyjaciel"), WROG = N("Wróg"), WMAG = N("Wrogi mag");
const MAGOWIE = [WOLNY, KARM, KONTR, CZA, ZER, MNICH, BARD, WMAG];
const LISTA = [[WOLNY, 2, 2], [KARM, 2, 4], [KONTR, 2, 6], [CZA, 2, 8], [ZER, 5, 2], [MNICH, 5, 5], [BARD, 5, 8], [UCZ, 8, 2], [PRZY, 6, 5], [WROG, 8, 5], [WMAG, 8, 8]];
const arch = (a, t, poziom) => [["archetypy", a, {}, "archetyp"], ["archetypy", t, { system: { poziom } }, "typ"]];
const tekst = (p, id) => p.evaluate(id => game.messages.get(id)?.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(), id);
const ustaw = (n, zm) => mg.evaluate(([n, zm]) => game.actors.getName(n).update(zm), [n, zm]);
const moc = (n, e, v) => ustaw(n, { [`system.magia.emocje.${e}`]: v }).then(() => az(() => gr.evaluate(([n, e, v]) => game.actors.getName(n).system.magia.emocje[e] === v, [n, e, v])));
const zdrowie = n => mg.evaluate(n => { const z = game.actors.getName(n).system.zdrowie; return { obu: z.obuchowe, fiz: z.fizyczne, v: z.value }; }, n);
async function formula(n, f) {
  await zeruj(mg, n); await gr.evaluate(([n, T]) => game.actors.getName(n).unsetFlag(T, "formulaArkanow"), [n, T]);
  await panelMagii(gr, n);
  const ok = await az(() => gr.evaluate(([n, f]) => { const a = game.actors.getName(n), i = a.items.getName(f);
    const b = a.sheet.element.querySelector(`.formula-arkanow[data-item-id="${i?.id}"] button[data-action=zacznijFormule]`); if (!b) return false; b.click(); return true; }, [n, f]), 6000);
  if (!ok) throw new Error(`brak „Zacznij” przy ${f}`);
  await az(async () => (await st(gr, n)).flagaFormuly, 5000); await czekaj(400);
}
const zamknijKarty = async () => { for (const p of [mg, gr]) await p.evaluate(async () => { for (const a of [...foundry.applications.instances.values()]) if (a.rendered && a.document) await a.close().catch(() => {}); }); await czekaj(400); };
const czyscMape = () => mg.evaluate(async S => { const s = game.scenes.getName(S); await s.deleteEmbeddedDocuments("Region", s.regions.map(r => r.id)); }, S);
const klikLi = (p, id, t) => p.evaluate(([id, t]) => { const b = [...document.querySelectorAll(`.chat-log li[data-message-id="${id}"] button`)].find(b => b.textContent.trim().startsWith(t)); if (!b) return false; b.click(); return true; }, [id, t]);
const oknoObszaru = async p => { const o = p.locator(".application.dialog:has(input[name=metry])").last(); await o.waitFor({ timeout: 8000 }); const v = await o.locator("input[name=metry]").inputValue(); await o.locator("button[data-action=ok]").click(); await czekaj(700); return +v; };
/** How many regions of this card contain the centre of token n (own count from polygons, not system code). */
const polaPod = (id, n) => mg.evaluate(([S, T, id, n]) => { const s = game.scenes.getName(S), t = s.tokens.find(t => t.name === n), x = t.x + 50, y = t.y + 50;
  return s.regions.filter(r => r.flags[T]?.obszar?.wiadomosc === id && r.polygons.some(q => { const X = q.points.filter((_, i) => i % 2 === 0), Y = q.points.filter((_, i) => i % 2); return x > Math.min(...X) && x < Math.max(...X) && y > Math.min(...Y) && y < Math.max(...Y); })).length; }, [S, T, id, n]);

await krok("przygotuj", async () => {
  R.info("wersja " + await mg.evaluate(() => game.version + " / " + game.system.version + " / nakładanie: " + game.settings.get("tales-of-eleora", "nakladanieEfektow")));
  await mg.evaluate(() => game.settings.set("tales-of-eleora", "nakladanieEfektow", "recznie"));
  const ark = n => ["arkana", n], dm = (n, z) => ["dzika-magia", n, z ?? {}];
  const brak = await utworz(mg, [
    { name: WOLNY, gracz: true, items: [...arch("Mag", "Wolni Magowie", 10), ...["Uderzenie", "Deszcz", "Na Siebie", "Przez Wodę", "Spojrzenie", "Wolna Formuła"].map(ark)] },
    { name: KARM, gracz: true, items: [...arch("Mag", "Karmazynowi Magowie", 8), ...["Uderzenie", "Pocisk", "Na Kogoś"].map(ark)] },
    { name: KONTR, gracz: true, items: [...arch("Mag", "Wolni Magowie", 1), ["atuty", "Kontrczarowanie"]] },
    { name: CZA, gracz: true, items: [...arch("Czarownik", "Dziki Mag", 5), dm("Żywa Woda"), dm("Fala Mocy")] },
    { name: ZER, gracz: true, items: [...arch("Kapłan", "Żerca", 4)] },
    { name: MNICH, gracz: true, items: [...arch("Czarownik", "Mnich", 3), dm("Orzeźwiająca Bryza"), dm("Lekkość")] },
    { name: BARD, gracz: true, items: [...arch("Czarownik", "Bard", 9), dm("Lekkość")] },
    { name: UCZ, gracz: true },
    { name: PRZY, items: [] },
    { name: WROG, gracz: false, disp: -1, items: [["bron", "Sztylet", { system: { zalozona: true } }]] },
    { name: WMAG, disp: -1, items: [...arch("Mag", "Wolni Magowie", 1), ark("Uderzenie")] }
  ]);
  R.ok("wszystkie wpisy w kompendiach", !brak.length, brak);
  await czekaj(2000);
  for (const n of MAGOWIE) await ustaw(n, { "system.magia.atrybut": "intelekt", "system.magia.mocMod": 10, "system.magia.umiejetnosc": "" });
  await scena(mg, gr, LISTA);
});

for (const wz of [0, 1]) await krok(`01 Deszcz z ${wz} Wzmocnieniami: ${10 + 10 * wz} pól`, async () => {
  const ILE = 10 + 10 * wz;
  await czyscMape(); await reset(mg, [WROG, PRZY]); await postaw(mg, WROG, 8, 5); await postaw(mg, PRZY, 6, 5);
  await formula(WOLNY, "Podstawowa Formuła");
  const latwo = o => pole(o, "trudnosc", 1);
  await inkantuj(gr, WOLNY, "Uderzenie", { sel: SLOWO, k: ile(5), ustaw: latwo });
  await ustaw(WOLNY, { "system.akcje.wartosc": 3, "system.magia.koncentracjaMod": 0 });
  await inkantuj(gr, WOLNY, "Deszcz", { sel: SLOWO, k: ile(9), ustaw: async o => { await pole(o, "wzmocnienia", wz); await latwo(o); } });
  const od = await znacznik(gr);
  await ustaw(WOLNY, { "system.akcje.wartosc": 3, "system.magia.koncentracjaMod": 0 });
  await inkantuj(gr, WOLNY, "Na Siebie", { sel: SLOWO, k: ile(9), ustaw: latwo });
  const m = await az(async () => (await nowe(gr, od)).find(x => x.obszar), 8000) || (await gr.evaluate(T => { const m = game.messages.contents.slice(-6).find(m => m.flags[T]?.obszar); return m && { id: m.id, obszar: m.flags[T].obszar }; }, T));
  R.ok(`karta efektów formuły ma obszar z ${ILE} polami`, m?.obszar?.pola === ILE, m?.obszar ?? (await nowe(gr, od)).map(x => x.t));
  if (!m) return;
  await zamknijKarty();
  R.ok("przycisk „Połóż pola” na karcie gracza", await klikLi(gr, m.id, "Połóż pola"));
  await oknoObszaru(gr);
  // 3 fields on the enemy, 1 on the friend, rest elsewhere; the first series is broken with the right button after 4.
  const punkty = [[8, 5], [8, 5], [8, 5], [6, 5], ...Array.from({ length: ILE - 4 }, (_, i) => [3 + (i % 9), 9 + Math.floor(i / 9)])];
  const ileR = () => mg.evaluate(([S, T, id]) => game.scenes.getName(S).regions.filter(r => r.flags[T]?.obszar?.wiadomosc === id).length, [S, T, m.id]);
  for (let i = 0; i < 4; i++) { await klikPole(gr, ...punkty[i]); await az(async () => await ileR() === i + 1, 8000); await czekaj(500); }
  R.ok("po 4 kliknięciach leżą 4 pola", await ileR() === 4, await ileR());
  await gr.mouse.click(700, 500, { button: "right" }); await czekaj(1200);
  R.ok("prawy przycisk przerywa kładzenie", await ileR() === 4, await ileR());
  await klikLi(gr, m.id, "Połóż pola"); await czekaj(1000);
  const pyta = await gr.locator(".application.dialog").count();
  R.ok("kolejne kliknięcie dokłada bez pytania", pyta === 0, pyta);
  for (let i = 4; i < ILE; i++) { await klikPole(gr, ...punkty[i]); await az(async () => await ileR() === i + 1, 8000); await czekaj(400); }
  await czekaj(1200);
  R.ok(`leży ${ILE} pól i kładzenie się skończyło`, await ileR() === ILE, await ileR());
  const reg = await regiony(mg); R.ok("każde pole ma 1 × 1 m", reg.every(r => r.pola?.[0] === 1 && r.pola?.[1] === 1), reg.slice(0, 5).map(r => [r.pola, r.srodek]));
  await gr.screenshot({ path: `${OUT}246-deszcz-${wz}.png` });
  const pW = await polaPod(m.id, WROG), pP = await polaPod(m.id, PRZY);
  R.info(`pola pod żetonami: Wróg ${pW}, Przyjaciel ${pP}`);
  await celuj(gr, WROG, PRZY);
  const naKim = async n => { const r = (await ramki(gr, m.id)); return r.flatMap(x => x.przyciski.map(b => b.t)); };
  R.info("przyciski: " + (await naKim()).join(" | "));
  await wRamce(gr, m.id, "", "Nałóż na zaznaczone"); 
  const obr = 2; // Uderzenie: 2 Obuchowe za pole
  const w = await az(async () => { const z = await zdrowie(WROG); return z.obu === pW * obr && z; }, 10000) || await zdrowie(WROG);
  const p = await az(async () => { const z = await zdrowie(PRZY); return z.obu === pP * obr && z; }, 5000) || await zdrowie(PRZY);
  R.ok(`Wróg na ${pW} polach: ${pW * obr} obrażeń`, pW === 3 && w.obu === pW * obr, w);
  R.ok(`Przyjaciel na ${pP} polu: ${pP * obr} obrażeń`, pP === 1 && p.obu === pP * obr, p);
  await prawyKlikNapis(mg, m.id, WROG);
  const c = await az(async () => { const z = await zdrowie(WROG); return z.obu === (pW - 1) * obr && z; }, 6000) || await zdrowie(WROG);
  R.ok("prawy klik na napisie cofa jedno nałożenie", c.obu === (pW - 1) * obr, { c, r: await ramki(mg, m.id) });
  await czyscMape();
});

await krok("01p gdzie liczy się pole Deszczu", async () => {
  await czyscMape(); await bezWalki(mg); await zamknijKarty();
  // Click different spots of cell (8,5); list cells whose 1×1 token would be inside (Foundry test) and the drawn cells.
  for (const [dx, dy] of [[50, 50], [10, 50], [90, 50], [25, 25], [75, 75]]) {
    await gr.evaluate(async ([M, n]) => { await canvas.animatePan({ x: 1000, y: 550, scale: 0.8, duration: 50 }); await new Promise(r => setTimeout(r, 500)); window.__pol = (await import(M + "walka/obszary.mjs")).polozObszar(game.actors.getName(n), { rodzaj: "zaklecieLinia", metry: 1, szerokosc: 1, pytaj: false }); }, [MOD, WOLNY]);
    await czekaj(900);
    const c = await gr.evaluate(([x, y]) => canvas.clientCoordinatesFromCanvas({ x, y }), [800 + dx, 500 + dy]);
    await gr.mouse.move(c.x - 20, c.y - 20); await gr.mouse.move(c.x, c.y, { steps: 4 }); await czekaj(300); await gr.mouse.click(c.x, c.y);
    const id = await az(() => mg.evaluate(S => game.scenes.getName(S).regions.contents.at(-1)?.id, S), 8000); await czekaj(500);
    const w = await mg.evaluate(async ([S, id, n]) => { const s = game.scenes.getName(S), r = s.regions.get(id), t = s.tokens.find(t => t.name === n), wyn = [];
      for (let y = 4; y <= 6; y++) for (let x = 6; x <= 10; x++) if (t.testInsideRegion(r, { x: x * 100, y: y * 100, elevation: t.elevation, width: 1, height: 1, shape: t.shape })) wyn.push(x + "," + y);
      return { ksztalt: r.shapes[0].toObject?.() ?? r.shapes[0], poly: r.polygons.map(p => [...p.points]), pola: wyn }; }, [S, id, WROG]);
    R.info(`klik ${dx},${dy}: ` + JSON.stringify(w)); R.ok(`klik ${dx},${dy} w polu 8,5: liczy się dokładnie jedno pole, to kliknięte`, w.pola.join() === "8,5", w.pola);
    if (dx === 50) await gr.screenshot({ path: OUT + "246-pole.png" });
    await czyscMape();
  }
});

await krok("02 Przez Wodę bez Spojrzenia i po Spojrzeniu", async () => {
  await formula(WOLNY, "Wolna Formuła");
  await inkantuj(gr, WOLNY, "Uderzenie", { sel: SLOWO, k: ile(9) });
  const dalej = () => ustaw(WOLNY, { "system.akcje.wartosc": 3, "system.magia.koncentracjaMod": 0 });
  await dalej(); await inkantuj(gr, WOLNY, "Deszcz", { sel: SLOWO, k: ile(9) }); await dalej();
  const a = await inkantuj(gr, WOLNY, "Przez Wodę", { sel: SLOWO, zamknij: true });
  R.ok("po Uderzeniu i Deszczu (bez Spojrzenia) okno ostrzega", /Spojrzeni/.test(a.okno.uwaga), a.okno.uwaga);
  await zeruj(mg, WOLNY); await formula(WOLNY, "Wolna Formuła"); await dalej();
  for (const s of ["Uderzenie", "Spojrzenie", "Deszcz"]) { await inkantuj(gr, WOLNY, s, { sel: SLOWO, k: ile(9) }); await dalej(); }
  const b = await inkantuj(gr, WOLNY, "Przez Wodę", { sel: SLOWO, zamknij: true });
  R.ok("po Spojrzeniu nie ostrzega i nie zrywa", !/Spojrzeni|zerwie/.test(b.okno.uwaga), b.okno.uwaga);
});

await krok("02f Wolna Formuła z poziomu 5", async () => {
  const nn = p => N("Formuła " + p);
  await utworz(mg, [4, 5, 10].map(p => ({ name: nn(p), items: arch("Mag", "Wolni Magowie", p) }))); await czekaj(4000);
  for (const p of [4, 5, 10]) {
    const w = await mg.evaluate(n => game.actors.getName(n).items.map(i => i.type + ":" + i.name + (i.system.poziom != null ? "/" + i.system.poziom : "")), nn(p));
    R.info(p + ": " + w.join("; ")); R.ok("poziom " + p + ": Wolna Formuła " + (p >= 5 ? "jest" : "brak"), w.includes("formula:Wolna Formuła") === (p >= 5));
  }
  await mg.evaluate(ns => Actor.deleteDocuments(ns.map(n => game.actors.getName(n)?.id).filter(Boolean)), [4, 5, 10].map(nn));
});

await krok("03 Poza Granice: Trudność przy 0, 3, 4 i 8 Wzmocnieniach", async () => {
  await formula(WOLNY, "Podstawowa Formuła");
  const w = {};
  for (const wz of [0, 3, 4, 8]) w[wz] = (await inkantuj(gr, WOLNY, "Deszcz", { sel: SLOWO, zamknij: true, ustaw: o => pole(o, "wzmocnienia", wz) })).okno;
  // Difficulty = level × (1 + boosts): own calculation, not system code.
  const oczek = Object.fromEntries([0, 3, 4, 8].map(wz => [wz, [6, 5, 4].map(p => p * (1 + wz))]));
  const t = Object.fromEntries(Object.entries(w).map(([k, v]) => [k, v.trudnosc]));
  R.info("Trudność w oknie " + JSON.stringify(t) + ", według Poziomów 6/5/4 " + JSON.stringify(oczek));
  R.ok("0 i 3 Wzmocnienia: Poziom 6", t[0] === oczek[0][0] && t[3] === oczek[3][0], t);
  R.ok("4 Wzmocnienia: Poziom 5, 8 Wzmocnień: Poziom 4", t[4] === oczek[4][1] && t[8] === oczek[8][2], t);
  R.ok("okno pisze o Poza Granice", /Poza Granice/.test(w[4].uwaga), w[4].uwaga);
});

await krok("04 Pewny Chwyt: cel broni się bez Uniku i Parowania", async () => {
  await reset(mg, [WROG, KARM]); await formula(KARM, "Podstawowa Formuła");
  await inkantuj(gr, KARM, "Uderzenie", { sel: SLOWO, k: ile(9) });
  await ustaw(KARM, { "system.akcje.wartosc": 3, "system.magia.koncentracjaMod": 0 });
  await inkantuj(gr, KARM, "Pocisk", { sel: SLOWO, k: ile(9) });
  await ustaw(KARM, { "system.akcje.wartosc": 3, "system.magia.koncentracjaMod": 0 });
  await zamknijKarty(); await celuj(gr, WROG);
  const r = await inkantuj(gr, KARM, "Na Kogoś", { sel: SLOWO, k: ile(4) });
  R.ok("okno pisze o Pewnym Chwycie", /Pewny Chwyt/.test(r.okno.uwaga), r.okno.uwaga);
  const btn = await mg.evaluate(id => [...document.querySelectorAll(`.chat-log li[data-message-id="${id}"] .spor button`)].map(b => ({ t: b.textContent.trim(), off: b.disabled, d: { ...b.dataset } })), r.karta.id);
  R.info("przyciski celu: " + JSON.stringify(btn));
  const sprawdz = async re => { const uwP = await mg.evaluate(() => { ui.notifications.clear(); return 0; });
    await mg.evaluate(([id, re]) => [...document.querySelectorAll(`.chat-log li[data-message-id="${id}"] .spor button`)].find(b => new RegExp(re).test(b.textContent))?.click(), [r.karta.id, re]);
    await czekaj(1200);
    const w = { okno: await mg.locator(".eleora-okno-testu").count(), pow: await mg.evaluate(() => [...document.querySelectorAll("#notifications .notification, #notifications li")].map(e => e.textContent.trim())) }; await zamknijDialogi(mg); return w; };
  for (const re of ["Unik", "Parow"]) { const b = btn.find(x => new RegExp(re).test(x.t)); const w = b && !b.off ? await sprawdz(re) : null;
    R.ok(`${re}: niedostępny`, !b || b.off || (w.okno === 0 && w.pow.length > 0), { b, w }); }
  await kosci(mg, ile(1));
  await mg.evaluate(id => [...document.querySelectorAll(`.chat-log li[data-message-id="${id}"] .spor button`)].find(b => /^Obron/.test(b.textContent.trim()))?.click(), r.karta.id);
  const o = okno(mg); await o.waitFor({ timeout: 8000 }); const { odczytOkna } = await import("./pomoc-160.mjs"); const od = await odczytOkna(o);
  R.info("okno obrony: " + od.tekst.slice(0, 400));
  await wyslijOkno(mg); await czekaj(800);
  const po = await mg.evaluate(id => document.querySelector(`.chat-log li[data-message-id="${id}"]`)?.innerText.replace(/\s+/g, " "), r.karta.id);
  R.ok("zwykła Obrona działa i karta podaje wynik", !!po && /Obron/.test(po), po?.slice(0, 500));
  const s = await st(mg, WROG); R.ok("cel nie dostał stanu Zaskoczenie", !s.stany.zaskoczenie, s.stany);
});

await krok("05 Kontrczarowanie: kara kości w teście Magii do końca tury", async () => {
  await zeruj(mg, KONTR, WMAG); await reset(mg, [KONTR, WMAG]); await walka(mg, [[WMAG, 20], [KONTR, 10]]); await czekaj(800);
  await mg.evaluate(([n, T]) => { const a = game.actors.getName(n); return a.setFlag(T, "formulaArkanow", a.items.getName("Podstawowa Formuła").id); }, [WMAG, T]);
  const przed = (await inkantuj(mg, WMAG, "Uderzenie", { sel: SLOWO, zamknij: true })).okno;
  await zamknijKarty(); await celuj(gr, WMAG); await kosci(gr, ile(3));
  const n0 = await ileW(gr); const u = await uzyj(gr, KONTR, { nazwa: "Kontrczarowanie" }); R.info(JSON.stringify(u));
  await wyslijOkno(gr);
  const m = await az(async () => (await wiad(gr, n0)).find(x => x.flagi.includes("karta")), 6000);
  const s = await az(async () => { const s = await st(gr, KONTR); return s.R === 0 && s; }, 4000) || await st(gr, KONTR);
  R.ok("Kontrczarowanie zabiera Reakcję, nie Akcję", s.R === 0 && s.A === 2, [s.A, s.R]);
  await wRamce(gr, m.id, "", "Nałóż");
  await az(async () => (await st(mg, WMAG)).efekty.length, 6000);
  const po = (await inkantuj(mg, WMAG, "Uderzenie", { sel: SLOWO, zamknij: true })).okno;
  R.ok("3 sukcesy: przeciwnik ma 3 kości mniej w oknie Inkantacji", po.suma === przed.suma - 3, { przed: przed.suma, po: po.suma, w: po.wiersze });
  await mg.evaluate(S => game.combats.find(c => c.scene?.name === S).nextTurn(), S);
  const zn = await az(async () => !(await st(mg, WMAG)).efekty.length, 8000);
  R.ok("kara znika z końcem tury", zn, (await st(mg, WMAG)).efekty);
  await bezWalki(mg);
});

await krok("06 Żywa Woda: kość za każde Przesycenie", async () => {
  await zeruj(mg, CZA); await reset(mg, [PRZY]); await moc(CZA, "strach", 3); await zamknijKarty(); await celuj(gr, PRZY);
  const pule = n => mg.evaluate(async ([n, M]) => { const a = game.actors.getName(n); return { p: a.system.parowanie?.pula ?? a.system.parowanie, u: a.system.unik?.pula ?? a.system.unik }; }, [n, MOD]);
  const przed = await pule(PRZY);
  const od = await znacznik(gr); const r = await inkantuj(gr, CZA, null, { sel: WYLADOWANIE, k: ile(5) });
  const m = await czekajNa(gr, od, /wyładowuje Emanację/);
  const prz = 5 - r.okno.trudnosc; R.info(`${m?.t} (Trudność ${r.okno.trudnosc})`);
  await wRamce(gr, m.id, "", "Nałóż");
  const e = await az(async () => { const e = await efekty(mg, PRZY); return e.length && e; }, 6000);
  const po = await pule(PRZY); R.info(JSON.stringify({ przed, po, e }));
  R.ok(`„Ile razy” na karcie: ${prz}`, (await ramki(gr, m.id))[0]?.pole === String(prz), await ramki(gr, m.id));
  const suma = k => (e?.[0]?.e ?? []).filter(x => x.includes(`cel=${k}`)).reduce((a, x) => a + Number(x.match(/wartosc=(-?\d+)/)?.[1] ?? 0), 0);
  R.ok(`Parowanie i Unik: +${1 + prz}`, prz > 0 && suma("parowanie") === 1 + prz && suma("unik") === 1 + prz, e);
});

for (const [prz, dl] of [[0, 4], [2, 8]]) await krok(`07 Fala Mocy z ${prz} Przesyceniami: pas ${dl} m`, async () => {
  await zeruj(mg, CZA); await czyscMape(); await moc(CZA, "gniew", 3); await zamknijKarty(); await celuj(gr);
  const od = await znacznik(gr); const r = await inkantuj(gr, CZA, null, { sel: WYLADOWANIE, k: ile(3 + prz) });
  const m = await czekajNa(gr, od, /wyładowuje Emanację/); R.info(`${m?.t} (Trudność ${r.okno.trudnosc})`);
  await zamknijKarty(); R.ok("jest „Połóż obszar”", await klikLi(gr, m.id, "Połóż obszar"));
  const v = await oknoObszaru(gr); R.ok(`okno podpowiada ${dl} m`, v === dl, v);
  await klikPole(gr, 6, 9); const reg = await az(async () => { const x = await regiony(mg); return x.length && x; }, 8000);
  R.ok(`obszar na mapie: ${dl} m na 3 m`, !!reg && Math.max(...reg[0].pola) === dl && Math.min(...reg[0].pola) === 3, reg);
  await czyscMape();
});

await krok("08 Nieustająca Łaska: trwa do końca Litanii", async () => {
  await zeruj(mg, ZER); await reset(mg, [ZER, PRZY]); await walka(mg, [[ZER, 20], [PRZY, 10]]); await czekaj(800);
  const nalozLaske = async () => {
    await celuj(gr, PRZY); const n0 = await ileW(gr); const u = await uzyj(gr, ZER, { nazwa: "Łaska" }); if (u.brak) throw new Error("brak Łaski: " + u.lista.join(", "));
    const m = await az(async () => (await wiad(gr, n0)).find(x => x.przyciski.some(b => /Nałóż/.test(b))), 8000);
    await wRamce(gr, m.id, "Łaska", "Nałóż"); const o = gr.locator(".application.dialog:has(select)").last(); await o.waitFor({ timeout: 8000 });
    await o.locator("select").first().selectOption({ label: "Siła" }).catch(() => {}); await o.locator("button[data-action=ok], button[data-action=yes]").first().click();
    return az(async () => (await efekty(mg, PRZY)).find(e => /Łaska/.test(e.n)), 8000);
  };
  const sila = () => mg.evaluate(n => game.actors.getName(n).system.atrybuty.sila, PRZY); const s0 = await sila();
  await inkantuj(gr, ZER, "Podstawowa Inwokacja", { sel: MODLITWA, k: ile(9) });
  R.ok("Litania trwa", (await st(gr, ZER)).forma === "wiara");
  await ustaw(ZER, { "system.akcje.wartosc": 3 }); await zamknijKarty();
  const e = await nalozLaske(); R.ok("Łaska w Litanii: do końca zaklęcia", e?.trwaDo === "zaklecie", e); R.info(JSON.stringify({ s0, po: await sila() }));
  // Whole round, back to the priest's turn: the Litany must last (a Wezwanie would keep it; set wTurze by hand).
  await ustaw(ZER, { "system.magia.inkantacja.wTurze": true });
  for (let i = 0; i < 2; i++) { await mg.evaluate(S => game.combats.find(c => c.scene?.name === S).nextTurn(), S); await czekaj(1500); }
  R.ok("po całej rundzie Łaska dalej działa", (await st(gr, ZER)).forma === "wiara" && (await efekty(mg, PRZY)).some(e => /Łaska/.test(e.n)), [await efekty(mg, PRZY), (await st(gr, ZER)).forma]);
  await gr.evaluate(async ([n, M]) => (await import(M + "walka/magia.mjs")).koniecZaklecia(game.actors.getName(n)), [ZER, MOD]);
  R.ok("po końcu Litanii Łaska znika", await az(async () => !(await efekty(mg, PRZY)).length, 8000), await efekty(mg, PRZY));
  const e2 = await nalozLaske(); R.ok("bez Litanii: zwykła runda", !!e2 && e2.trwaDo !== "zaklecie", e2);
  await bezWalki(mg);
});

const nalozObu = async id => { for (const n of [PRZY, WROG]) { await klikLi(gr, id, `Nałóż: ${n}`); await czekaj(1500); } };
const lekkosc = async (n, ustawOkno, zaDuzo) => {
  await zeruj(mg, n); await moc(n, "radosc", 4); await zamknijKarty();
  const od = await znacznik(gr); const r = await inkantuj(gr, n, null, { sel: WYLADOWANIE, k: ile(9), ustaw: ustawOkno });
  const m = await czekajNa(gr, od, /wyładowuje Emanację/); R.info(m?.t); return { r, m };
};
const sumaE = (e, k) => (e?.e ?? []).filter(x => x.includes(`cel=${k}`)).reduce((a, x) => a + Number(x.match(/wartosc=(-?\d+)/)?.[1] ?? 0), 0);

await krok("09 Radosna Ofiara: tylko sojusznicy", async () => {
  await reset(mg, [PRZY, WROG, MNICH]); await celuj(gr, PRZY, WROG);
  const { r, m } = await lekkosc(MNICH, async o => { await zaznacz(o, "Radosna Ofiara"); });
  R.ok("okno ma pozycję „Radosna Ofiara”", !!wiersz(r.okno, "Radosna Ofiara"), r.okno.wiersze.map(w => w.n));
  await celuj(gr, PRZY, WROG); await nalozObu(m.id);
  const p = await efekty(mg, PRZY), w = await efekty(mg, WROG);
  R.ok("sojusznik ma efekt, przeciwnik nie", p.length === 1 && w.length === 0, { p, w });
  await reset(mg, [PRZY, WROG, MNICH]); await celuj(gr, PRZY, WROG);
  const b = await lekkosc(MNICH, null); await celuj(gr, PRZY, WROG); await nalozObu(b.m.id);
  R.ok("bez pozycji: efekt mają obaj", (await efekty(mg, PRZY)).length === 1 && (await efekty(mg, WROG)).length === 1, [await efekty(mg, PRZY), await efekty(mg, WROG)]);
});

await krok("10 Bard, Dźwięk Emocji: sąsiad ma jedno Wzmocnienie więcej", async () => {
  await reset(mg, [PRZY, WROG, BARD]); await postaw(mg, PRZY, 6, 8); await postaw(mg, WROG, 9, 8); await czekaj(500); await celuj(gr, PRZY, WROG);
  const { m } = await lekkosc(BARD, null); await celuj(gr, PRZY, WROG); await nalozObu(m.id);
  const p = (await efekty(mg, PRZY))[0], w = (await efekty(mg, WROG))[0];
  R.ok("obok Barda o 1 kość więcej niż daleko", !!p && !!w && sumaE(p, "sila") === sumaE(w, "sila") + 1, { obok: p?.e, daleko: w?.e });
  await postaw(mg, PRZY, 6, 5); await postaw(mg, WROG, 8, 5);
});

await krok("11 Trening w Oknie z wolnymi PD i bez nich", async () => {
  await ustaw(UCZ, { "system.umiejetnosci.medycyna.poziom": 3 });
  const pd = await gr.evaluate(n => { const p = game.actors.getName(n).system.pd; return JSON.parse(JSON.stringify(p)); }, UCZ); R.info(JSON.stringify(pd));
  const trening = async wolne => {
    await mg.evaluate(async ([n, w]) => { const a = game.actors.getName(n); await a.update({ "system.pd.start": a.system.pd.start + (w - a.system.pd.wartosc) }); }, [UCZ, wolne]);
    await az(() => gr.evaluate(([n, w]) => game.actors.getName(n).system.pd.wartosc === w, [UCZ, wolne]), 4000);
    await gr.evaluate(async n => { const a = game.actors.getName(n); await a.sheet.render(true); await new Promise(r => setTimeout(r, 800)); a.sheet.element.querySelector("[data-action=zakladka][data-zakladka=postac]")?.click(); await new Promise(r => setTimeout(r, 400)); a.sheet.element.querySelector(".ramka.okno-czasu button[data-akcja=trening]").click(); }, UCZ);
    const o = gr.locator(".application:has(.eleora-okno-czasu)").last(); await o.waitFor();
    const opcja = (await o.locator("select[name=cel] option").allTextContents()).find(t => /Medycyna/.test(t))?.trim();
    await o.locator("select[name=cel]").selectOption("umiejetnosc:medycyna"); await o.locator("button[data-action=ok]").click();
    await kosci(gr, ile(2)); const n0 = await ileW(gr); await wyslijOkno(gr);
    const id = await gr.evaluate(n0 => game.messages.contents.slice(n0).at(-1)?.id, n0); await czekaj(500);
    const k = await gr.evaluate(id => document.querySelector(`.chat-log li[data-message-id="${id}"]`)?.textContent.replace(/\s+/g, " "), id); await zamknijKarty(); return { opcja, k };
  };
  const a = await trening(5), koszt = +(a.opcja?.match(/: (\d+) PD/)?.[1] ?? 0);
  R.ok("5 wolnych PD: lista pisze, ile brakuje", new RegExp(`brakuje ${koszt - 5} PD`).test(a.opcja), a.opcja);
  R.ok("5 wolnych PD: karta porównuje z ceną po zniżce", new RegExp(`ma 5 wolnych PD.*kosztuje po zniżce ${koszt - 2} PD: brakuje ${koszt - 7}`).test(a.k), a.k);
  const b = await trening(100);
  R.ok("100 wolnych PD: lista bez „brakuje”", !!b.opcja && !/brakuje/.test(b.opcja), b.opcja);
  R.ok("100 wolnych PD: karta nie pisze o braku", new RegExp(`ma 100 wolnych PD.*kosztuje po zniżce ${koszt - 2} PD\\.`).test(b.k) && !/brakuje/.test(b.k), b.k);
});

await krok("12 „Oznacz jako martwą” na karcie rany", async () => {
  await reset(mg, [UCZ]); const n0 = await ileW(mg);
  const hp = await zdrowie(UCZ);
  await mg.evaluate(([n, ile]) => game.actors.getName(n).zadajObrazenia([{ typ: "fizyczne", typDocelowy: "fizyczne", wynik: ile }], { zrodlo: "T27", miejsce: 3 }), [UCZ, hp.v + 7]); await czekaj(1500);
  const z = await zdrowie(UCZ), martwy = () => mg.evaluate(n => game.actors.getName(n).statuses.has("martwy"), UCZ);
  R.ok("Zdrowie −7, postać nie jest martwa", z.v === -7 && !(await martwy()), z);
  await mg.evaluate(async n => { const a = game.actors.getName(n); for (const k of [...a.krwawienia]) await a.effects.get(k.id)?.delete(); }, UCZ);
  const id = await az(() => mg.evaluate(([n0, T]) => game.messages.contents.slice(n0).find(m => m.flags[T]?.rana)?.id, [n0, T]), 8000);
  R.ok("po zatamowaniu Krwawienia jest karta rany ze Śmiercią", !!id && /Śmierć/.test(await tekst(mg, id)), id && await tekst(mg, id));
  await czekaj(800);
  const napis = p => p.evaluate(id => { const b = document.querySelector(`.chat-log li[data-message-id="${id}"] button.oznacz-smierc`); return b && b.offsetParent ? b.textContent.trim() : null; }, id);
  R.ok("MG widzi „Oznacz jako martwą”, gracz nie; dalej nie jest martwa", await napis(mg) === "Oznacz jako martwą" && await napis(gr) === null && !(await martwy()), [await napis(mg), await napis(gr)]);
  await mg.locator(`.chat-log li[data-message-id="${id}"]`).first().screenshot({ path: OUT + "246-rana.png" }).catch(() => {});
  await klikLi(mg, id, "Oznacz"); R.ok("po kliknięciu jest martwa", await az(martwy, 5000)); await czekaj(800);
  R.ok("gracz też widzi czaszkę", await gr.evaluate(n => game.actors.getName(n).statuses.has("martwy"), UCZ));
  R.ok("przycisk zmienia się w „Zdejmij oznaczenie śmierci”", await napis(mg) === "Zdejmij oznaczenie śmierci", await napis(mg));
  await klikLi(mg, id, "Zdejmij"); R.ok("drugie kliknięcie zdejmuje", await az(async () => !(await martwy()), 5000));
});

await krok("sprzątanie", async () => { await bezWalki(mg); await czyscMape(); await zeruj(mg, ...MAGOWIE); await reset(mg, [UCZ, PRZY, WROG]); });
await koniec();
