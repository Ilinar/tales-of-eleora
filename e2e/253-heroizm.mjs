// Kość Heroizmu po nieudanych czarach poza Wiarą; Taranowanie z „Obroną celu”.
import { start, inkantuj, SLOWO, SKUPIENIE, WYLADOWANIE, PIESN, ZAKLECIE, st, ile, znacznik, nowe, czekajNa, wRamce, ramki, czekaj, az, zeruj, cel, pole, zKompendiow, nowyAktor, dodajPrzedmioty, MOD } from "./pomoc-160.mjs";
import { przygotuj, A } from "./160-przygotuj.mjs";
import * as pom from "./pom.mjs";
const { R, mg, gr, krok, koniec } = await start("253");
const migawka = n => gr.evaluate(n => { const a = game.actors.getName(n); return JSON.stringify([a.system.magia.inkantacja, a.system.magia.emocje, a.system.magia.koncentracjaMod, a.system.zdrowie.fizyczne, a.effects.size, a.items.size, game.messages.contents.slice(-12).map(m => [m.id, m.content, m.flags])]); }, n);
const spokoj = async n => { let w = await migawka(n), od = Date.now(); const start = Date.now(); while (Date.now() - od < 1500 && Date.now() - start < 12000) { await czekaj(150); const t = await migawka(n); if (t !== w) { w = t; od = Date.now(); } } };
const dod = id => gr.evaluate(id => game.messages.get(id).flags["tales-of-eleora"].karta.dodatkowe ?? 0, id);
const kosc = async (n, id) => {
  await mg.evaluate(n => game.actors.getName(n).update({ "system.heroizm.wartosc": 3 }), n); await az(() => gr.evaluate(n => game.actors.getName(n).system.heroizm.wartosc === 3, n));
  const d = await dod(id); for (let i = 0; i < 3; i++) { try { await pom.menu(gr, id, "Użyj Kości Heroizmu"); break; } catch (e) { if (i === 2) throw e; await czekaj(500); } }
  if (!(await az(async () => await dod(id) > d, 8000))) throw new Error("Kość nie zadziałała"); await spokoj(n);
};
const wybuch = (p, id) => p.evaluate(id => [...document.querySelectorAll(`.chat-log li[data-message-id="${id}"] .eleora-nakladanie button`)].map(b => b.textContent.trim()), id);
const tresc = (id) => gr.evaluate(id => game.messages.get(id)?.content.replace(/<[^>]+>/g, ""), id);
await krok("przygotuj", async () => { await przygotuj(mg, gr, R); });

await krok("Skupienie", async () => {
  await zeruj(mg, A.CZ1);
  const { karta } = await inkantuj(gr, A.CZ1, null, { sel: SKUPIENIE("gniew"), k: ile(0) }); await czekaj(500);
  const s0 = await st(gr, A.CZ1); R.ok("0 sukcesów: nic nie trwa", s0.forma === "" && s0.emocje.gniew === 0 && s0.konMod === 0, s0);
  await kosc(A.CZ1, karta.id); const s1 = await st(gr, A.CZ1);
  R.ok("po Kości: 3 Moc, zaklęcie trwa, Koncentracja −1, Akcja raz", s1.emocje.gniew === 3 && s1.forma === "emocje" && s1.konMod === -1 && s1.A === 1 && s1.kroki.length === 1, s1);
  await kosc(A.CZ1, karta.id); const s2 = await st(gr, A.CZ1);
  R.ok("druga Kość: 6 Mocy, Koncentracja bez zmian", s2.emocje.gniew === 6 && s2.konMod === -1 && s2.kroki.length === 1, s2);
  await zeruj(mg, A.CZ1); await kosc(A.CZ1, karta.id); const s3 = await st(gr, A.CZ1);
  R.ok("po końcu zaklęcia Moc nie rośnie", s3.emocje.gniew === 0 && s3.forma === "", s3);
});

const wyl = async (rzucWybuch) => {
  await zeruj(mg, A.CZ1); await inkantuj(gr, A.CZ1, null, { sel: SKUPIENIE("gniew"), k: ile(1) });
  await mg.evaluate(async n => { const a = game.actors.getName(n); await a.createEmbeddedDocuments("Item", [{ name: "T26 trwa", type: "efekt", system: { trwaDo: "zaklecie", uzywajacy: a.uuid } }]); }, A.CZ1);
  const od = await znacznik(gr); const { karta } = await inkantuj(gr, A.CZ1, null, { sel: WYLADOWANIE, k: ile(0) });
  const z = await czekajNa(gr, od, /zostaje zerwane/); const p = await wybuch(gr, z.id);
  R.ok("porażka: Moc 0 i przycisk Wybuchu", (await st(gr, A.CZ1)).emocje.gniew === 0 && p.length === 1, p);
  if (rzucWybuch) { await gr.evaluate(id => document.querySelector(`.chat-log li[data-message-id="${id}"] .eleora-nakladanie button`).click(), z.id); await czekaj(1500); }
  const od2 = await znacznik(gr); await kosc(A.CZ1, karta.id); return { od2, z, karta };
};
await krok("Wyładowanie", async () => {
  const { od2, z, karta } = await wyl(false);
  const m = await nowe(gr, od2); R.info(m.map(x => x.t).join(" | "));
  const w = m.find(x => /Przesyce/i.test(x.t)); R.ok("karta Wyładowania z „Nałóż”", !!w && (await ramki(gr, w.id)).some(r => r.przyciski.some(b => /Nałóż/.test(b.t))), w?.t);
  R.ok("zaklęcie skończone po wyładowaniu całej Mocy", (s => s.forma === "" && s.emocje.gniew === 0 && s.konMod === 0 && s.A === 0)(await st(gr, A.CZ1)), await st(gr, A.CZ1));
  R.ok("przycisk Wybuchu zniknął", (await wybuch(gr, z.id)).length === 0);
  R.ok("efekt do końca zaklęcia nie wrócił", await mg.evaluate(n => !game.actors.getName(n).items.getName("T26 trwa"), A.CZ1));
  const od3 = await znacznik(gr); await kosc(A.CZ1, karta.id); R.ok("druga Kość nic nie dokańcza", (await nowe(gr, od3)).length === 0, (await nowe(gr, od3)).map(x => x.t));
  const r = await wyl(true); const m2 = await nowe(gr, r.od2); R.ok("po rzuconym Wybuchu: przypomnienie", m2.some(x => /cofnij ręcznie/.test(x.t)), m2.map(x => x.t));
});

await krok("Pieśń", async () => {
  await zeruj(mg, A.BARD); const n = "Pieśń o Wędrówce Braci";
  const { karta } = await inkantuj(gr, A.BARD, n, { sel: PIESN(), k: ile(0) }); await czekaj(500);
  R.ok("nieudana: bez Mocy", (await st(gr, A.BARD)).emocje.radosc === 0);
  const od = await znacznik(gr); await kosc(A.BARD, karta.id); const s = await st(gr, A.BARD), m = await nowe(gr, od);
  R.ok("po Kości: 2 Radości, trwa, Koncentracja −1", s.emocje.radosc === 2 && s.forma === "emocje" && s.konMod === -1 && s.kroki.length === 1, s);
  R.ok("karta Pieśni z „Nałóż” (1 Wzmocnienie)", (await ramki(gr, m.at(-1).id))[0]?.pole === "1", m.map(x => x.t));
});

await krok("Arkana", async () => {
  await zeruj(mg, A.MAG); await mg.evaluate(n => { const a = game.actors.getName(n); return a.setFlag("tales-of-eleora", "formulaArkanow", a.items.getName("Podstawowa Formuła").id); }, A.MAG);
  const od = await znacznik(gr);
  const { karta } = await inkantuj(gr, A.MAG, "Uderzenie", { sel: SLOWO, k: ile(0), ustaw: o => pole(o, "trudnosc", 5) });
  const b = await czekajNa(gr, od, /brakujące sukcesy/); R.ok("5 obrażeń za brak", (await ramki(gr, b.id))[0]?.pole === "5", b.t);
  await wRamce(mg, b.id, "", "Przyjmij"); R.ok("przyjęte 5", await az(async () => (await st(gr, A.MAG)).fiz === 5), (await st(gr, A.MAG)).fiz);
  await kosc(A.MAG, karta.id);
  R.ok("Kość bez sukcesu: przyjęte cofnięte, na karcie 2", (await st(gr, A.MAG)).fiz === 0 && (await ramki(gr, b.id))[0]?.pole === "2" && /dostaje 2/.test(await tresc(b.id)), [await ramki(gr, b.id), await tresc(b.id)]);
  await kosc(A.MAG, karta.id); const s = await st(gr, A.MAG);
  R.ok("druga Kość: bez przycisku, słowo udane", (await ramki(gr, b.id)).length === 0 && s.kroki[0]?.ok === true && s.A === 1, [await tresc(b.id), s.kroki]);
  const z = await zKompendiow(mg, [["arkana", "Na Miejsce"]]); await dodajPrzedmioty(mg, A.MAG, z.wynik); await czekaj(500);
  const od2 = await znacznik(gr); const n = await inkantuj(gr, A.MAG, "Na Miejsce", { sel: SLOWO, k: ile(0), bezKosztu: true });
  const o = await czekajNa(gr, od2, /zbacza o 4 m/); R.ok("Na Miejsce: zbacza o 4 m", !!o, (await nowe(gr, od2)).map(x => x.t));
  await kosc(A.MAG, n.karta.id); R.ok("po Kości: o 1 m", /zbacza o 1 m/.test(await tresc(o.id)), await tresc(o.id));
  await kosc(A.MAG, n.karta.id); R.ok("po drugiej: celnie", !/zbacza/.test(await tresc(o.id)), await tresc(o.id));
  await mg.evaluate(async n => { const a = game.actors.getName(n); await a.items.getName("Na Miejsce")?.delete(); }, A.MAG);
});

await krok("Uwagi", async () => {
  const ustaw = zm => mg.evaluate(([n, zm]) => game.actors.getName(n).update(zm), [A.CZ1, zm]);
  const skup = async k => { const r = await inkantuj(gr, A.CZ1, null, { sel: SKUPIENIE("gniew"), k: ile(k), bezKosztu: true }); await spokoj(A.CZ1); return r.karta; };
  await zeruj(mg, A.CZ1); const a = await skup(0); await skup(1);
  await gr.evaluate(async ([M, n]) => (await import(M + "walka/magia.mjs")).koniecZaklecia(game.actors.getName(n)), [MOD, A.CZ1]); await spokoj(A.CZ1);
  await kosc(A.CZ1, a.id); let s = await st(gr, A.CZ1); R.ok("Kość na Skupieniu sprzed końca zaklęcia nic nie zaczyna", s.forma === "" && s.emocje.gniew === 0 && s.konMod === 0, s);
  await zeruj(mg, A.CZ1); await skup(1); await ustaw({ "system.magia.emocje.gniew": 0 }); await spokoj(A.CZ1); const przed = (await st(gr, A.CZ1)).konMod;
  const b = await skup(0); const po = (await st(gr, A.CZ1)).konMod; await kosc(A.CZ1, b.id); s = await st(gr, A.CZ1);
  R.ok("Koncentracja nie schodzi drugi raz", po === przed - 1 && s.konMod === po && s.emocje.gniew === 3, [przed, po, s.konMod, s.emocje]);
  await zeruj(mg, A.CZ1); await ustaw({ "system.magia.inkantacja": { forma: "proste", zrodlo: "", nazwa: "T26 inne", kroki: [], wTurze: true, karta: 0 } }); await spokoj(A.CZ1);
  const c = await skup(0); await kosc(A.CZ1, c.id); s = await st(gr, A.CZ1); R.ok("Skupienie, które zerwało inne zaklęcie, Kość dokańcza", s.forma === "emocje" && s.emocje.gniew === 3 && s.konMod === -1, s);
  await zeruj(mg, A.MAG); const z = await zKompendiow(mg, [["arkana", "Na Miejsce"]]); await dodajPrzedmioty(mg, A.MAG, z.wynik); await czekaj(800);
  const od = await znacznik(gr); const n = await inkantuj(mg, A.MAG, "Na Miejsce", { sel: SLOWO, k: ile(0), bezKosztu: true });
  const o = await czekajNa(gr, od, /zbacza o 4 m/); await kosc(A.MAG, n.karta.id);
  const html = await gr.evaluate(id => game.messages.get(id).content, o.id); R.ok("rzucił MG, Kość wydał gracz: nowe metry i wygląd karty", /zbacza o 1 m/.test(html) && /eleora-info/.test(html), html);
  await mg.evaluate(async n => { await game.actors.getName(n).items.getName("Na Miejsce")?.delete(); }, A.MAG);
});

await krok("Proste", async () => {
  await zeruj(mg, A.STARY);
  await dodajPrzedmioty(mg, A.STARY, [{ name: "T26 Dzikie", type: "zaklecie", system: { typMagii: "Dzika Magia", poziom: 1, trudnosc: 1 } }, { name: "T26 Święte", type: "zaklecie", system: { typMagii: "Wiara", poziom: 1, trudnosc: 1 } }]); await czekaj(800);
  for (const [n, zm] of [["T26 Dzikie", false], ["T26 Święte", true]]) {
    await zeruj(mg, A.STARY); const od = await znacznik(gr); const { karta } = await inkantuj(gr, A.STARY, n, { sel: ZAKLECIE, k: ile(0) });
    const z = await czekajNa(gr, od, /zostaje zerwane/); if (zm) { await wRamce(mg, z.id, "", "Przyjmij"); await az(async () => (await st(gr, A.STARY)).stany.zmeczenie === 1); }
    R.ok(n + ": zerwane", (await st(gr, A.STARY)).forma === "");
    await kosc(A.STARY, karta.id); const s = await st(gr, A.STARY);
    R.ok(n + ": wraca, udane, bez kosztu", s.forma === "proste" && s.kroki[0]?.ok && s.konMod === -1 && s.A === 1 && !s.stany.zmeczenie, s);
    R.ok(n + ": karta Zerwania bez przycisku", (await ramki(gr, z.id)).every(r => !r.przyciski.length), await ramki(gr, z.id));
  }
  await mg.evaluate(async n => { const a = game.actors.getName(n); await a.deleteEmbeddedDocuments("Item", a.items.filter(i => i.name.startsWith("T26")).map(i => i.id)); }, A.STARY);
});

await krok("Taranowanie", async () => {
  await nowyAktor(mg, "T26 Elear"); const z = await zKompendiow(mg, [["archetypy", "Kawalerzysta", {}, "archetyp"], ["archetypy", "Elear", { system: { poziom: 3 } }, "typ"]]); R.info("brak: " + z.brak);
  await dodajPrzedmioty(mg, "T26 Elear", z.wynik); await czekaj(1500); await cel(gr, A.W);
  const ok = await gr.evaluate(async M => { const a = game.actors.getName("T26 Elear"); await a.sheet.render(true); await new Promise(r => setTimeout(r, 1200));
    const { zdolnosciPostaci } = await import(M + "rules/zdolnosci.mjs"), { archetypyPostaci } = await import(M + "postac/rozwoj.mjs"), { uzyjZdolnosci } = await import(M + "walka/zdolnosci.mjs");
    const x = zdolnosciPostaci({ archetypy: archetypyPostaci(a), items: a.items.contents }).find(z => z.nazwa === "Taranowanie"); if (!x) return null; window.__t = uzyjZdolnosci(a, x); return x.wywolanie; }, MOD);
  R.ok("pozycja na liście", ok === "taranowanie", ok);
  const o = gr.locator(".eleora-okno-testu").last(); await o.waitFor(); await czekaj(300);
  R.ok("Obrona celu wybrana", (await o.locator("select[name=sporTest]").inputValue()) === "obrona"); R.ok("test Sterowania", /Sterowanie/.test(await o.innerText()));
  await pom.rzucWOknie(gr); await czekaj(1500); const id = await znacznik(gr);
  R.ok("Akcja zużyta", (await st(gr, "T26 Elear")).A === 1, (await st(gr, "T26 Elear")).A);
  R.ok("cel ma przyciski obrony", (await mg.evaluate(id => document.querySelectorAll(`.chat-log li[data-message-id="${id}"] .spor .przyciski button`).length, id)) === 4);
  await mg.evaluate(() => game.actors.getName("T26 Elear").delete());
});
await zeruj(mg, A.CZ1, A.BARD, A.MAG, A.STARY);
await koniec();
