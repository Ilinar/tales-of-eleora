// Stage 5, point 2: Wiara (Kapłan, Guślarz) in real Foundry. Accounts Gamemaster + Gracz; actors "T17 …", scene "T17 Magia".
// Run: node 161-magia-wiara.mjs [step regexp]; needs 160-przygotuj (runs it when actors are missing).
import { start, OUT, czekaj, az, eq, li, ile, znacznik, nowe, czekajNa, st, zeruj, panelMagii, naKarcie, inkantuj, wiersz,
  ocena, ramki, wRamce, wiaraNaKarcie, usunWalki, walka, tura, cel, regiony, MODLITWA, DOKSOLOGIA, WYWOLANIE, SCENA } from "./pomoc-160.mjs";
import { przygotuj, A } from "./160-przygotuj.mjs";

const { R, mg, gr, krok, koniec } = await start("161");
const { KAP, GUS, W } = A;
const LIT = "Litania Niepowstrzymanego Wędrowca", LIT2 = "Litania Przynoszącego Zmianę";
const W1 = "Ukazujący Prawdę", W2 = "Pokonujący Przeszkody", W3 = "Bieżący Wśród Błękitu", PRZ = "Płynący Powoli", INW = "Podstawowa Inwokacja";
let nakladanie = null;

await krok("przygotuj", async () => {
  const r = await przygotuj(mg, gr, R); nakladanie = r.nakladanie;
  R.ok("przygotuj: wszystkie wpisy są w kompendiach", !r.brak.length, r.brak);
});

await krok("2.1 Kapłan i Guślarz mają Podstawową Inwokację z poziomu", async () => {
  for (const n of [KAP, GUS]) {
    const s = await st(mg, n);
    R.ok(`${n}: Podstawowa Inwokacja z poziomu 1 archetypu`, s.przedmioty.includes("modlitwa:Podstawowa Inwokacja"), s.przedmioty.filter(x => x.startsWith("modlitwa")));
  }
  const g = await st(mg, GUS);
  R.ok("Guślarz ma zdolność „Wywołanie” z poziomu 1", g.przedmioty.includes("zdolnosc:Wywołanie"), g.przedmioty.filter(x => x.startsWith("zdolnosc")));
});

await krok("2.2 Litania Kapłana: Inwokacja → 3 Wezwania → Doksologia", async () => {
  await zeruj(mg, KAP, W); await cel(gr);
  await panelMagii(gr, KAP);
  let w = await wiaraNaKarcie(gr, KAP);
  R.ok("sekcja Wiara: Inwokacje, Błogosławieństwa, Przekleństwa, Litanie", ["Inwokacje", "Błogosławieństwa", "Przekleństwa", "Litanie"].every(h => w.naglowki.some(t => t.startsWith(h))), w.naglowki);
  R.ok("przed Inwokacją Wezwania są wyszarzone", w.modlitwy[W3]?.szare && !w.modlitwy[INW]?.szare, { w3: w.modlitwy[W3], inw: w.modlitwy[INW] });
  let od = await znacznik(gr);
  const r = await inkantuj(gr, KAP, INW, { sel: MODLITWA, k: ile(6) });
  R.ok("okno Inwokacji: Trudność 2, bez pola Wzmocnień", r.okno.trudnosc === 2 && r.okno.wzmocnienia === null, r.okno);
  const ki = await czekajNa(gr, od, /inkantuje Inwokację „Podstawowa Inwokacja” i zaczyna Litanię/);
  R.ok("Wzmocnienia z sukcesów: 6 sukcesów przy Poziomie 2 → 2", /Wzmocnienia: 2\./.test(ki?.t ?? ""), ki?.t);
  w = await az(async () => { const x = await wiaraNaKarcie(gr, KAP); return x.litania && x; });
  R.ok("pasek „Trwa Litania: Podstawowa Inwokacja · Wzmocnienia 2”", /^Trwa Litania: Podstawowa Inwokacja · Wzmocnienia 2/.test(w?.litania ?? ""), w?.litania);
  // Aura Inwokacji: „Połóż obszar” przy karcie z Wzmocnieniami (aura idzie z żetonem).
  const btn = await az(() => gr.evaluate(id => document.querySelector(`.chat-log li[data-message-id="${id}"] .eleora-obszar button`)?.textContent.trim(), ki.id), 4000);
  R.ok("karta Inwokacji ma „Połóż obszar” (aura)", btn === "Połóż obszar", { btn, obszar: ki?.obszar });
  if (btn) {
    await mg.evaluate(S => { const s = game.scenes.getName(S); return s.deleteEmbeddedDocuments("Region", s.regions.map(r => r.id)); }, SCENA);
    await li(gr, ki.id).locator(".eleora-obszar button").first().evaluate(e => e.click());
    const d = gr.locator(".application.dialog:not(.eleora-okno-testu)").last();
    if (await d.waitFor({ timeout: 5000 }).then(() => true).catch(() => false)) { await czekaj(400); await d.locator("button[data-action=ok]").click(); }
    const reg = await az(async () => (await regiony(mg))[0], 10000);
    R.ok("aura Inwokacji leży wokół żetonu Kapłana (7 × 7 pól)", reg && reg.ksztalty.includes("emanation") && eq(reg.srodek, [4.5, 2.5]) && eq(reg.pola, [7, 7]), reg);
    await mg.evaluate(([S, n]) => game.scenes.getName(S).tokens.find(t => t.name === n).update({ x: 500 }, { animate: false }), [SCENA, KAP]);
    const po = await az(async () => { const x = (await regiony(mg))[0]; return x?.srodek?.[0] === 5.5 && x; }, 6000) || (await regiony(mg))[0];
    R.ok("aura jedzie z żetonem Kapłana (żeton o pole w prawo, środek aury też)", po?.srodek?.[0] === 5.5, { przed: reg?.srodek, po: po?.srodek, przypiety: po?.przypiety });
    await mg.evaluate(([S, n]) => game.scenes.getName(S).tokens.find(t => t.name === n).update({ x: 400 }, { animate: false }), [SCENA, KAP]);
    R.info(`żetony w aurze według Foundry: ${JSON.stringify(reg?.tokeny)}`);
    await gr.screenshot({ path: OUT + "161-aura-inwokacji.png" }).catch(() => {});
    await mg.evaluate(S => { const s = game.scenes.getName(S); return s.deleteEmbeddedDocuments("Region", s.regions.map(r => r.id)); }, SCENA);
  }
  await cel(gr, W);
  for (const n of [W1, W2]) await inkantuj(gr, KAP, n, { sel: MODLITWA, k: ile(3) });
  od = await znacznik(gr);
  await inkantuj(gr, KAP, W3, { sel: MODLITWA, k: ile(3) });
  const kb = await czekajNa(gr, od, /inkantuje Wezwanie „Bieżący Wśród Błękitu”/);
  const rk = await az(async () => (await ramki(gr, kb.id))[0]);
  R.ok("karta Wezwania: „Nałóż” z „Ile razy” = 2 (3 sukcesy przy Poziomie 1)", rk?.nazwa === W3 && rk.pole === "2" && rk.przyciski.some(b => b.t === `Nałóż: ${W}`), rk);
  await wRamce(gr, kb.id, W3, "Nałóż: " + W);
  const ew = await az(async () => (await st(mg, W)).efekty.find(e => e.n === W3));
  R.ok("cel dostaje Wezwanie z 2 Wzmocnieniami (premia 1 + 2)", ew && ew.e.reduce((s, e) => s + Number(e.replace(/^\D+/, "")), 0) === 3, ew);
  w = await az(async () => { const x = await wiaraNaKarcie(gr, KAP); return x.litanie[LIT]?.pasuje && x; });
  R.ok("Litania pasuje: trzy Wezwania zaznaczone", w && eq(w.litanie[LIT].padly, [true, true, true]), w?.litanie);
  const rp = await inkantuj(gr, KAP, W3, { sel: MODLITWA, zamknij: true });
  R.ok("powtórzone Wezwanie: okno ostrzega", rp.okno.uwaga === "To Wezwanie już padło w tej Litanii, a tego samego Wezwania nie można inkantować drugi raz.", rp.okno.uwaga);
  const rl = await inkantuj(gr, KAP, LIT2, { sel: DOKSOLOGIA, zamknij: true });
  R.ok("niepasująca Litania: okno Doksologii ostrzega z kolejnością Kapłana", /^Trzy ostatnie Wezwania nie padły w kolejności tej Litanii\. Kapłan musi wypowiedzieć: Bieżący Wśród Błękitu › Dawco Ciepła i Zimna › Boski Lekarzu\.$/.test(rl.okno.uwaga), rl.okno.uwaga);
  od = await znacznik(gr);
  const rd = await inkantuj(gr, KAP, LIT, { sel: DOKSOLOGIA, k: ile(3) });
  R.ok("Doksologia: tytuł, Trudność 3, bez ostrzeżeń", rd.okno.tytul === `Doksologia: ${LIT}` && rd.okno.trudnosc === 3 && !rd.okno.uwaga, rd.okno);
  const kd = await czekajNa(gr, od, /zamyka Litanię Doksologią/);
  await czekajNa(gr, od, /się kończy/);
  const s = await st(gr, KAP);
  R.ok("po Doksologii: karta i koniec Litanii, Koncentracja wraca", !!kd && s.forma === "" && s.konMod === 0, { kd: kd?.t, s: [s.forma, s.konMod] });
  await li(gr, kb.id).screenshot({ path: OUT + "161-wezwanie.png" }).catch(() => {});
  await cel(gr); await zeruj(mg, KAP, W);
});

await krok("2.3 Kapłan trzyma kolejność, Guślarz nie", async () => {
  await zeruj(mg, KAP, GUS); await cel(gr);
  for (const n of [KAP, GUS]) {
    await inkantuj(gr, n, INW, { sel: MODLITWA, k: ile(4) });
    for (const x of [W3, W1, W2]) await inkantuj(gr, n, x, { sel: MODLITWA, k: ile(2) });
  }
  await panelMagii(gr, KAP);
  const wk = await wiaraNaKarcie(gr, KAP);
  const rk = await inkantuj(gr, KAP, LIT, { sel: DOKSOLOGIA, zamknij: true });
  R.ok("Kapłan, zła kolejność: Litania nie pasuje, okno podaje kolejność", !wk.litanie[LIT]?.pasuje
    && rk.okno.uwaga === `Trzy ostatnie Wezwania nie padły w kolejności tej Litanii. Kapłan musi wypowiedzieć: ${W1} › ${W2} › ${W3}.`, { pasuje: wk.litanie[LIT], uwaga: rk.okno.uwaga });
  await panelMagii(gr, GUS);
  const wg = await az(async () => { const x = await wiaraNaKarcie(gr, GUS); return x.litanie[LIT] && x; });
  const rg = await inkantuj(gr, GUS, LIT, { sel: DOKSOLOGIA, zamknij: true });
  R.ok("Guślarz, ta sama kolejność: Litania pasuje, okno bez ostrzeżenia", wg?.litanie[LIT]?.pasuje && !rg.okno.uwaga, { l: wg?.litanie[LIT], uwaga: rg.okno.uwaga });
  await zeruj(mg, KAP, GUS);
});

await krok("2.4 Świętokradztwo i nowa Inwokacja w trakcie Litanii", async () => {
  await zeruj(mg, KAP); await cel(gr);
  await inkantuj(gr, KAP, INW, { sel: MODLITWA, k: ile(2) });
  let od = await znacznik(gr);
  await inkantuj(gr, KAP, W3, { sel: MODLITWA, k: [1] });
  const z = await czekajNa(gr, od, /zostaje zerwane/);
  R.ok("nieudane Wezwanie: Świętokradztwo", /Świętokradztwo: Inkantacja Wiary się nie udała/.test(z?.t ?? ""), z?.t);
  const s = await st(gr, KAP);
  R.ok("Litania zerwana, Koncentracja wraca", s.forma === "" && s.konMod === 0, s);
  const rg = await az(async () => (await ramki(gr, z.id))[0]), rm = await az(async () => (await ramki(mg, z.id))[0]);
  R.ok("„Przyjmij Zmęczenie (1)” u gracza i u MG", rg?.przyciski[0]?.t === "Przyjmij Zmęczenie (1)" && rm?.przyciski[0]?.t === "Przyjmij Zmęczenie (1)", { rg, rm });
  await wRamce(gr, z.id, null, "Przyjmij Zmęczenie");
  R.ok("gracz klika: Zmęczenie 1", await az(async () => (await st(mg, KAP)).stany.zmeczenie === 1), (await st(mg, KAP)).stany);
  await li(gr, z.id).screenshot({ path: OUT + "161-swietokradztwo.png" }).catch(() => {});
  await mg.evaluate(n => game.actors.getName(n).update({ "system.stany.zmeczenie": 0 }), KAP).catch(() => {});
  await zeruj(mg, KAP);
  await inkantuj(gr, KAP, INW, { sel: MODLITWA, k: ile(2) });
  od = await znacznik(gr);
  const r = await inkantuj(gr, KAP, INW, { sel: MODLITWA, k: ile(2) });
  R.ok("druga Inwokacja: okno ostrzega o zerwaniu Litanii", r.okno.uwaga === `Trwa Litania „${INW}”. Nowa Inwokacja ją zerwie.`, r.okno.uwaga);
  const z2 = await czekajNa(gr, od, /zostaje zerwane/);
  const s2 = await az(async () => { const x = await st(gr, KAP); return x.forma === "wiara" && x; }) || await st(gr, KAP);
  R.ok("Zerwanie „W trakcie Litanii padła nowa Inwokacja.”, nowa Litania trwa", /W trakcie Litanii padła nowa Inwokacja\./.test(z2?.t ?? "") && s2.forma === "wiara" && s2.kroki.length === 1, { t: z2?.t, k: s2.kroki });
  await zeruj(mg, KAP);
  const rb = await inkantuj(gr, KAP, PRZ, { sel: MODLITWA, k: ile(2) });
  R.ok("Wezwanie bez Inwokacji: okno ostrzega", rb.okno.uwaga === "Nie padła jeszcze Inwokacja. Wezwanie wymaga jej, żeby miało obszar działania.", rb.okno.uwaga);
  await zeruj(mg, KAP);
});

await krok("2.5 Guślarz: dowolna kolejność i Wywołanie", async () => {
  await zeruj(mg, GUS); await cel(gr);
  await inkantuj(gr, GUS, INW, { sel: MODLITWA, k: ile(2) });
  let w = await az(async () => { const x = await wiaraNaKarcie(gr, GUS); return x.wywolanie && x; });
  R.ok("pasek Litanii Guślarza: „Wywołanie (Trudność 0)” wyłączone przed Wezwaniem", w?.wywolanie?.t === "A Wywołanie (Trudność 0)" && w.wywolanie.off, w?.wywolanie);
  for (const x of [W2, W3]) await inkantuj(gr, GUS, x, { sel: MODLITWA, k: ile(3) });
  w = await az(async () => { const x = await wiaraNaKarcie(gr, GUS); return /Trudność 2/.test(x.wywolanie?.t ?? "") && x; }) || await wiaraNaKarcie(gr, GUS);
  R.ok("po dwóch Wezwaniach: „Wywołanie (Trudność 2)” aktywne", /Wywołanie \(Trudność 2\)/.test(w?.wywolanie?.t ?? "") && !w.wywolanie.off, w?.wywolanie);
  const od = await znacznik(gr);
  const r = await inkantuj(gr, GUS, null, { sel: WYWOLANIE, k: ile(3) });
  R.ok("okno Wywołania: Trudność 2", r.okno.tytul === "Wywołanie" && r.okno.trudnosc === 2, r.okno);
  const k = await czekajNa(gr, od, /zamyka Litanię Wywołaniem/);
  const rk = await az(async () => (await ramki(gr, k.id)).find(x => x.nazwa === W3));
  R.ok("karta Wywołania: Wezwania bez Wzmocnień, „Nałóż” przy Bieżącym (Ile razy 0)", new RegExp(`ponawia Wezwania bez Wzmocnień: ${W2}, ${W3}`).test(k?.t ?? "") && rk?.pole === "0", { t: k?.t, rk });
  await czekajNa(gr, od, /się kończy/);
  R.ok("po Wywołaniu Litania się kończy", (await st(gr, GUS)).forma === "");
  await panelMagii(gr, KAP);
  await inkantuj(gr, KAP, INW, { sel: MODLITWA, k: ile(2) });
  R.ok("Kapłan nie ma przycisku Wywołanie", !(await wiaraNaKarcie(gr, KAP)).wywolanie);
  await zeruj(mg, GUS, KAP);
});

await krok("2.6 „Wezwania trwają” na początku tury Kapłana", async () => {
  await usunWalki(mg); await zeruj(mg, KAP, GUS, W); await cel(gr);
  const id = await walka(mg, { [W]: 20, [KAP]: 15, [GUS]: 10 }, 3);
  for (const n of [KAP, GUS]) { await inkantuj(gr, n, INW, { sel: MODLITWA, k: ile(2) }); await inkantuj(gr, n, W3, { sel: MODLITWA, k: ile(3) }); }
  let od = await znacznik(gr);
  R.ok("tura Kapłana", (await tura(mg, id))[1] === KAP);
  const k = await czekajNa(gr, od, /Wezwania Litanii trwają i działają ponownie w tej turze: Bieżący Wśród Błękitu/);
  const rk = await az(async () => (await ramki(gr, k.id))[0]);
  R.ok("karta „Wezwania trwają” z „Nałóż na zaznaczone cele”", rk?.nazwa === W3 && rk.przyciski.some(b => b.t === "Nałóż na zaznaczone cele"), rk);
  await cel(gr, W);
  await wRamce(gr, k.id, W3, "Nałóż na zaznaczone cele");
  const ew = await az(async () => (await st(mg, W)).efekty.find(e => e.n === W3));
  R.ok("cel dostaje Wezwanie w podstawowej formie (bez Wzmocnień)", ew && ew.e.reduce((s, e) => s + Number(e.replace(/^\D+/, "")), 0) === 1, ew);
  await li(gr, k.id).screenshot({ path: OUT + "161-wezwania-trwaja.png" }).catch(() => {});
  od = await znacznik(gr);
  R.ok("tura Guślarza", (await tura(mg, id))[1] === GUS);
  await czekaj(1500);
  R.ok("Guślarz nie dostaje karty „Wezwania trwają”", !(await nowe(gr, od)).some(m => /Wezwania Litanii trwają/.test(m.t) && m.alias === GUS));
  await usunWalki(mg); await cel(gr); await zeruj(mg, KAP, GUS, W);
});

await usunWalki(mg).catch(() => {});
if (nakladanie && nakladanie !== "recznie") await mg.evaluate(v => game.settings.set("tales-of-eleora", "nakladanieEfektow", v), nakladanie).catch(() => {});
await koniec();
