// Suite 244: what the first round did not check (attack results and the map): Kość Heroizmu flipping the result and the
// buttons that depend on it (Szansa, Wyczucie Momentu), Święty Młot and Grzmot thresholds, Kietlicz, Kikimora, Animusz,
// Litania Pękniętej Ziemi, Przeszkoda in Pył Węgielny, Szarża with Trofeum z Dzika, Wyczulone Zmysły, Petarda Uklejcowa
// zones, contrast of new card elements in both themes. Only the MG account.
// Run: node straznik.mjs "244::244-wyniki.mjs [step regex]"
import { start, utworz, scena, postaw, przesun, walka, bezWalki, nastepna, reset, ileW, wiad, czekajWiad, stan, celuj, uzyj,
  oknoAtaku, obrona, okno, pytanie, zamknijOknoTestu, kosci, czekaj, az, T, MOD, P, S, postuj, efekty, przyciskiLi, zamknijDialogi,
  wRamce, ramki, ile, zListy, klikPole, regiony, kontrast, motyw, li, ZRZUTY } from "./pomoc-243.mjs";

const { R, mg, krok, koniec } = await start("244");
const N = s => P + s;
const ZAB = N("Zabójca"), WICH = N("Wichrzyciel"), SOJ = N("Sojusznik"), WROG = N("Wróg"), WROG2 = N("Wróg 2"), KAP = N("Kapłan"),
  CZA = N("Czarownik"), KIET = N("Kietlicz"), KIK = N("Kikimora"), PANC = N("Pancerny"), ALC = N("Alchemik"), DZIK = N("Dzik"),
  SLEP = N("Ślepiec"), STRZ = N("Strzelec");
const WSZYSCY = [ZAB, WICH, SOJ, WROG, WROG2, KAP, CZA, KIET, KIK, PANC, ALC, DZIK, SLEP, STRZ];
const bron = (n, zal = true) => ["bron", n, { system: { zalozona: zal } }];
const arch = (a, t, poziom) => [["archetypy", a, {}, "archetyp"], ["archetypy", t, { system: { poziom } }, "typ"]];
async function uklad(lista) {
  await bezWalki(mg);
  await mg.evaluate(async S => { const s = game.scenes.getName(S); await s.deleteEmbeddedDocuments("Region", s.regions.map(r => r.id)); }, S);
  let i = 0;
  for (const n of WSZYSCY) if (!lista.some(l => l[0] === n)) await postaw(mg, n, (i++ % 20), 13);
  for (const [n, x, y] of lista) await postaw(mg, n, x, y);
  await reset(mg, WSZYSCY.filter(n => lista.some(l => l[0] === n)));
  await czekaj(500);
}
const ustaw = (n, d) => mg.evaluate(([n, d]) => game.actors.getName(n).update(d), [n, d]);
const karta = id => mg.evaluate(([id, T]) => { const k = game.messages.get(id)?.getFlag(T, "karta"); return k && { cele: (k.atak?.cele ?? []).map(c => ({ obrona: c.obrona ?? null, zast: c.zastosowano ?? null })), dodatkowe: k.dodatkowe ?? 0 }; }, [id, T]);
const tekstLi = id => mg.evaluate(id => document.querySelector(`.chat-log li[data-message-id="${id}"]`)?.innerText.replace(/\s+/g, " ") ?? "", id);
const heroizm = async id => { await mg.evaluate(async ([id, MOD]) => { const { uzyjHeroizmu } = await import(MOD + "czat/karty.mjs"); await uzyjHeroizmu(game.messages.get(id)); }, [id, MOD]); await czekaj(1500); };
/** Id of the defence card made for attack card `id` (karta.odpowiedz.wiadomosc). */
const kartaObrony = id => mg.evaluate(([id, T]) => game.messages.contents.filter(m => m.getFlag(T, "karta")?.odpowiedz?.wiadomosc === id).at(-1)?.id ?? null, [id, T]);
const wszystkiePrzyciski = id => mg.evaluate(id => [...(document.querySelector(`.chat-log li[data-message-id="${id}"]`)?.querySelectorAll("button") ?? [])].map(b => b.textContent.replace(/\s+/g, " ").trim()), id);

await krok("przygotuj", async () => {
  const brak = await utworz(mg, [
    { name: ZAB, items: [...arch("Łotr", "Zabójca", 4), bron("Sztylet")] },
    { name: WICH, items: [...arch("Herold", "Wichrzyciel", 3), bron("Sztylet")] },
    { name: SOJ, atr: { sila: 4, wola: 3 }, items: [bron("Sztylet")] },
    { name: WROG, typ: "bn", disp: -1, atr: { wola: 3 }, items: [bron("Sztylet")] },
    { name: WROG2, typ: "bn", disp: -1, items: [bron("Sztylet")] },
    { name: KAP, atr: { wola: 4 }, items: [...arch("Kapłan", "Kapelan", 5), ["wiara", "Święty Młot"], ["wiara", "Litania Pękniętej Ziemi"], ["wiara", "Litania Nadchodzącego Gniewu"]] },
    { name: CZA, items: [...arch("Czarownik", "Dziki Mag", 5), ["dzika-magia", "Grzmot"], ["dzika-magia", "Animusz"]] },
    { name: KIET, atr: { sila: 4 }, items: [bron("Kietlicz")] },
    { name: KIK, bestia: "Kikimora", disp: -1 },
    { name: PANC, system: { pancerz: { mod: 12 } }, items: [["pancerze", "Kolczuga", { system: { zalozony: true, zalozona: true } }]] },
    { name: ALC, items: [["receptury", "Pył Węgielny"], ["receptury", "Petarda Uklejcowa"]] },
    { name: DZIK, items: [["przedmioty", "Trofeum z Dzika"], bron("Sztylet")] },
    { name: SLEP, atr: { intuicja: 3 }, items: [["atuty", "Wyczulone Zmysły"], bron("Kusza")] },
    { name: STRZ, atr: { zrecznosc: 4 }, items: [bron("Kusza")] }
  ]);
  R.ok("przygotowanie: wszystkie wpisy w kompendiach", !brak.length, brak);
  await scena(mg, null, WSZYSCY.map((n, i) => [n, i % 20, 13]));
});

await krok("B1 Kość Heroizmu: chybienie zmienione w trafienie daje przycisk Szansy Wichrzyciela", async () => {
  await uklad([[WICH, 5, 4], [SOJ, 5, 5], [WROG, 6, 5]]);
  await ustaw(SOJ, { "system.heroizm.wartosc": 2 });
  await celuj(mg, WROG);
  const a = await oknoAtaku(mg, SOJ, "Sztylet", { wyslij: true, kosc: [1, ...ile(1)] });
  await obrona(mg, a.id, 0, "obrona", ile(2));
  const b0 = await przyciskiLi(mg, a.id);
  await heroizm(a.id);
  const b1 = await az(async () => { const b = await przyciskiLi(mg, a.id); return b.some(t => /Zadaj/.test(t)) && b; }, 6000) || await przyciskiLi(mg, a.id);
  R.ok("przed Heroizmem: chybienie, bez „Zadaj obrażenia” i bez Szansy", !b0.some(t => /Zadaj|Szansa/.test(t)), b0);
  R.ok("po Kości Heroizmu: trafienie, „Zadaj obrażenia” i przycisk Szansy Wichrzyciela", b1.some(t => /Zadaj/.test(t)) && b1.some(t => /Szansa|Okazyjny/.test(t)), b1);
});

await krok("B2 Kość Heroizmu obrońcy: trafienie zmienione w chybienie daje Zabójcy Wyczucie Momentu", async () => {
  await uklad([[ZAB, 5, 5], [WROG, 6, 5]]);
  await ustaw(ZAB, { "system.heroizm.wartosc": 2 });
  await celuj(mg, ZAB);
  const a = await oknoAtaku(mg, WROG, "Sztylet", { wyslij: true, kosc: [1, ...ile(3)] });
  await obrona(mg, a.id, 0, "obrona", ile(1));
  const n0 = await ileW(mg);
  const b0 = await przyciskiLi(mg, a.id);
  const ob = await kartaObrony(a.id);
  if (!ob) throw new Error("brak karty obrony");
  await heroizm(ob);
  const b1 = await przyciskiLi(mg, a.id);
  const m = await az(async () => (await wiad(mg, n0)).find(x => /Odsłonię/.test(x.t + x.napisy.join(" ") + x.przyciski.join(" "))), 6000);
  const odsl = m ? m : (b1.some(t => /Odsłon/.test(t)) ? { przyciski: b1 } : null);
  R.ok("przed Heroizmem obrońcy: trafienie z „Zadaj obrażenia”", b0.some(t => /Zadaj/.test(t)), b0);
  R.ok("po Kości Heroizmu obrońcy: chybienie, „Zadaj obrażenia” znika", !b1.some(t => /Zadaj/.test(t)), b1);
  R.ok("po Kości Heroizmu obrońcy: Wyczucie Momentu daje „Nałóż: Odsłonięcie”", !!odsl, { b1, nowe: (await wiad(mg, n0)).map(x => [x.t.slice(0, 90), x.przyciski]) });
});

await krok("B3 Święty Młot: trafienie za 4+ daje „Nałóż: Oszołomienie”, słabsze nie", async () => {
  await uklad([[KAP, 2, 2], [SOJ, 5, 5], [WROG, 6, 5], [PANC, 5, 6]]);
  await celuj(mg, SOJ);
  const id = await postuj(mg, KAP, "Święty Młot");
  await wRamce(mg, id, null, `Nałóż: ${SOJ}`);
  await az(async () => (await efekty(mg, SOJ)).some(e => e.n === "Święty Młot"), 5000);
  await celuj(mg, WROG);
  const a = await oknoAtaku(mg, SOJ, "Sztylet", { wyslij: true, kosc: [1, ...ile(6)] });
  R.ok("okno ataku: pozycja „Święty Młot” zaznaczona", a.wiersze.some(w => /Święty Młot/.test(w.n) && w.on), a.wiersze.map(w => `${w.n}:${w.on}:${w.v}`));
  await obrona(mg, a.id, 0, "brak");
  const b = await az(async () => { const x = await wszystkiePrzyciski(a.id); return x.some(t => /Oszołom/.test(t)) && x; }, 5000) || await wszystkiePrzyciski(a.id);
  R.ok("trafienie bez pancerza (dużo obrażeń): przycisk „Nałóż: Oszołomienie”", b.some(t => /Oszołom/.test(t)), { b, t: (await tekstLi(a.id)).slice(0, 400) });
  await celuj(mg, PANC);
  const a2 = await oknoAtaku(mg, SOJ, "Sztylet", { wyslij: true, kosc: [1, ...ile(1)] });
  await obrona(mg, a2.id, 0, "brak");
  await czekaj(800);
  const b2 = await wszystkiePrzyciski(a2.id);
  R.ok("trafienie w Pancernego (mniej niż 4 obrażenia): brak przycisku Oszołomienia", !b2.some(t => /Oszołom/.test(t)), { b2, t: (await tekstLi(a2.id)).slice(0, 400) });
  const k = await kontrast(li(mg, a.id).locator(".message-content")); R.ok("karta ataku ze Świętym Młotem: kontrast ≥ 4,5 (jasny motyw)", k.min >= 4.5, k);
  await li(mg, a.id).screenshot({ path: ZRZUTY + "244-swiety-mlot.png" }).catch(() => {});
});

await krok("B4 Grzmot: Atak Okazyjny za 5+ daje Oszołomienie, zwykły atak nie liczy Grzmotu", async () => {
  await uklad([[CZA, 2, 2], [SOJ, 5, 5], [WROG, 6, 5]]);
  await mg.evaluate(async n => { const a = game.actors.getName(n); await a.deleteEmbeddedDocuments('Item', a.items.filter(i => i.name === 'Grzmot').map(i => i.id));
    const p = game.packs.get('tales-of-eleora-core.dzika-magia'); const docs = await p.getDocuments({ name: 'Grzmot' }); const d = docs.find(x => x.system.poziom === 2).toObject(); delete d._id;
    await a.createEmbeddedDocuments('Item', [d], { eleoraBezPytan: true }); }, CZA);
  await celuj(mg, SOJ);
  const id = await postuj(mg, CZA, "Grzmot");
  await wRamce(mg, id, null, `Nałóż: ${SOJ}`);
  await az(async () => (await efekty(mg, SOJ)).some(e => e.n === "Grzmot"), 5000);
  await celuj(mg, WROG);
  const zwykly = await oknoAtaku(mg, SOJ, "Sztylet");
  R.ok("zwykły atak: pozycja Grzmotu niezaznaczona albo nieobecna", !zwykly.wiersze.some(w => /Grzmot/.test(w.n) && w.on), zwykly.wiersze.map(w => `${w.n}:${w.on}`));
  await kosci(mg, [1, ...ile(6)]);
  const n0 = await ileW(mg);
  await mg.evaluate(n => { const a = game.actors.getName(n); game.eleora.atak.atakuj(a, a.items.getName("Sztylet"), { koszt: "reakcja" }); }, SOJ);
  const o = okno(mg); await o.waitFor({ timeout: 8000 }); await czekaj(500);
  const wiersze = await o.evaluate(el => [...el.querySelectorAll("table.zrodla tr")].map(tr => `${tr.querySelector("td.nazwa")?.firstChild?.textContent.trim()}:${!!tr.querySelector("td.cb input")?.checked}`));
  await o.locator("button[data-action=ok]").click();
  const kid = await az(() => mg.evaluate(([n0, T]) => game.messages.contents.slice(n0).find(m => m.getFlag(T, "karta")?.atak)?.id, [n0, T]), 8000);
  await czekaj(600);
  R.ok("Atak Okazyjny: pozycja „Grzmot” zaznaczona", wiersze.some(w => /Grzmot:true/.test(w)), wiersze);
  await obrona(mg, kid, 0, "brak");
  const b = await az(async () => { const x = await wszystkiePrzyciski(kid); return x.some(t => /Oszołom/.test(t)) && x; }, 5000) || await wszystkiePrzyciski(kid);
  R.ok("Atak Okazyjny z Grzmotem za 5+ obrażeń: przycisk Oszołomienia", b.some(t => /Oszołom/.test(t)), { b, t: (await tekstLi(kid)).slice(0, 400) });
});

await krok("B5 Kietlicz: dodatkowe bijaki 2 za Przebicie (najwyżej 3); Kikimora: trucizna tylko po zranieniu", async () => {
  await uklad([[KIET, 5, 5], [WROG, 6, 5], [KIK, 9, 5], [SOJ, 10, 5], [PANC, 9, 6]]);
  await celuj(mg, WROG);
  const a = await oknoAtaku(mg, KIET, "Kietlicz", { wyslij: true, kosc: [1, ...ile(9)] });
  await obrona(mg, a.id, 0, "brak");
  const t = await tekstLi(a.id);
  const m = t.match(/bijaki[^0-9]*(\d+)/i) || t.match(/Kietlicz\)[^0-9]*(\d+)/);
  R.ok("Kietlicz: karta ma pozycję „Dodatkowe bijaki (Kietlicz)” z 6 obrażeniami przy 3+ Przebiciach", /bijaki/i.test(t) && /\b6\b/.test(t.slice(t.search(/bijaki/i), t.search(/bijaki/i) + 60)), t.slice(0, 600));
  // Kikimora attacks Sojusznik (no armour) and Pancerny (armour 12+).
  await celuj(mg, SOJ);
  const bk = await mg.evaluate(n => game.actors.getName(n).items.filter(i => i.type === "bron").map(i => i.name), KIK);
  const k1 = await oknoAtaku(mg, KIK, bk[0] ?? null, { wyslij: true, kosc: [1, ...ile(5)] });
  await obrona(mg, k1.id, 0, "brak");
  const r1 = await ramki(mg, k1.id);
  R.ok("Kikimora trafia bez pancerza: „Nałóż” z trucizną", r1.some(r => /Kikimor|Truciz/i.test(r.nazwa + r.opis) && r.przyciski.length), { bron: bk, r1 });
  await celuj(mg, PANC);
  const k2 = await oknoAtaku(mg, KIK, bk[0] ?? null, { wyslij: true, kosc: [1, ...ile(1)] });
  await obrona(mg, k2.id, 0, "brak");
  await czekaj(800);
  const r2 = await ramki(mg, k2.id);
  R.ok("Kikimora bez zranienia (Pancerz pochłania): brak „Nałóż” z trucizną", !r2.some(r => /Kikimor|Truciz/i.test(r.nazwa + r.opis)), { r2, t: (await tekstLi(k2.id)).slice(0, 300) });
});

await krok("B6 Animusz: +2 obrażenia ataku; Litania Pękniętej Ziemi: Obrona bez premii z Pancerza", async () => {
  await uklad([[CZA, 2, 2], [SOJ, 5, 5], [WROG, 6, 5], [KAP, 2, 4], [PANC, 8, 8]]);
  const przed = await oknoAtaku(mg, SOJ, "Sztylet");
  await celuj(mg, SOJ);
  const id = await postuj(mg, CZA, "Animusz");
  await wRamce(mg, id, null, `Nałóż: ${SOJ}`);
  const ef = await az(async () => (await efekty(mg, SOJ)).find(e => e.n === "Animusz"), 5000);
  await celuj(mg, WROG);
  const po = await oknoAtaku(mg, SOJ, "Sztylet");
  const tek = o => o.tekst.match(/Obrażenia[^·]*/)?.[0] ?? o.tekst.slice(0, 200);
  R.ok("Animusz: efekt (trwa do końca zaklęcia) i pozycja albo +2 do obrażeń w oknie ataku", !!ef && (po.wiersze.some(w => /Animusz/.test(w.n)) || tek(po) !== tek(przed)), { ef, przed: tek(przed), po: tek(po), wiersze: po.wiersze.map(w => `${w.n}:${w.on}:${w.v}`) });
  const ob0 = await mg.evaluate(n => game.actors.getName(n).system.obrona.wartosc, PANC);
  await celuj(mg, PANC);
  const id2 = await postuj(mg, KAP, "Litania Pękniętej Ziemi");
  await wRamce(mg, id2, null, `Nałóż: ${PANC}`);
  const ob1 = await az(async () => { const v = await mg.evaluate(n => game.actors.getName(n).system.obrona.wartosc, PANC); return v < ob0 ? v : null; }, 5000);
  R.ok("Litania Pękniętej Ziemi: Obrona Pancernego spada o premię Kolczugi (2)", ob1 !== null && ob0 - ob1 === 2, { ob0, ob1 });
});

await krok("B7 Pył Węgielny: atak dystansowy na postać w obszarze zaznacza „Przeszkodę”", async () => {
  await uklad([[ALC, 2, 2], [STRZ, 3, 8], [WROG, 10, 8], [WROG2, 10, 4]]);
  await mg.evaluate(async ([kto, MOD]) => {
    const { obszarNaKarte } = await import(MOD + "walka/magia.mjs");
    const { daneNakladania } = await import(MOD + "walka/efekty-czasowe.mjs");
    const { polozObszar } = await import(MOD + "walka/obszary.mjs");
    const a = game.actors.getName(kto), item = a.items.getName("Pył Węgielny");
    for (const t of [...game.user.targets]) t.setTarget(false, { releaseOthers: false });
    const d = daneNakladania(a, item);
    let o = obszarNaKarte(a, item, 0, d ? [d] : []);
    if (!o) o = { rodzaj: "pyl", nazwa: item.name, zrodlo: `${a.name}: ${item.name}`, nakladanie: d ? [{ ...d, cele: [] }] : [], skutki: item.system.skutkiObszaru };
    window.__obszar = polozObszar(a, { ...o, przypnij: null, pytaj: false });
  }, [ALC, MOD]);
  await klikPole(mg, 10, 8);
  const ok = await mg.evaluate(() => Promise.race([window.__obszar.then(r => !!r), new Promise(r => setTimeout(() => r(false), 15000))]));
  const reg = (await regiony(mg)).find(r => /Pył/.test(r.name));
  R.ok("Pył Węgielny: obszar położony i Wróg w nim", ok && !!reg && reg.tokeny.includes(WROG), reg);
  await celuj(mg, WROG);
  const o1 = await oknoAtaku(mg, STRZ, "Kusza");
  const p1 = o1.wiersze.find(w => /Przeszkod/.test(w.n));
  await celuj(mg, WROG2);
  const o2 = await oknoAtaku(mg, STRZ, "Kusza");
  const p2 = o2.wiersze.find(w => /Przeszkod/.test(w.n));
  R.ok("Kusza na Wroga w Pyle: „Przeszkoda” zaznaczona sama", !!p1?.on, { p1, uwaga: o1.uwaga });
  R.ok("Kusza na Wroga poza Pyłem: „Przeszkoda” niezaznaczona", !p2?.on, p2);
});

await krok("B8 Trofeum z Dzika: Szarża już po 3 m (Litania Nadchodzącego Gniewu podświetla Atak Okazyjny)", async () => {
  await uklad([[DZIK, 2, 6], [SOJ, 2, 9], [WROG, 12, 6], [KAP, 1, 1]]);
  await celuj(mg, DZIK, SOJ);
  const id = await postuj(mg, KAP, "Litania Nadchodzącego Gniewu");
  await wRamce(mg, id, null, `Nałóż: ${DZIK}`);
  await wRamce(mg, id, null, `Nałóż: ${SOJ}`);
  await walka(mg, [[DZIK, 20], [SOJ, 15], [WROG, 10]]);
  await przesun(mg, DZIK, [3, 6], [4, 6], [5, 6]);
  const metry = await mg.evaluate(n => game.actors.getName(n).metryWTurze, DZIK);
  await czekaj(500);
  const z = await zListy(mg, DZIK, "Atak Okazyjny (Litania Nadchodzącego Gniewu)", { klik: false });
  await mg.evaluate(n => game.actors.getName(n).sheet.close(), DZIK);
  R.ok("z Trofeum po 3 m: Atak Okazyjny po Szarży podświetlony", metry >= 3 && !z.brak && z.wlaczona, { metry, z: z.brak ? z.wszystkie : z });
  await nastepna(mg);
  await przesun(mg, SOJ, [3, 9], [4, 9], [5, 9]);
  const z2 = await zListy(mg, SOJ, "Atak Okazyjny (Litania Nadchodzącego Gniewu)", { klik: false });
  await mg.evaluate(n => game.actors.getName(n).sheet.close(), SOJ);
  R.ok("bez Trofeum po 3 m: nie jest podświetlony (Szarża od 5 m)", !z2.brak && !z2.wlaczona, z2.brak ? z2.wszystkie : z2);
  await przesun(mg, SOJ, [6, 9], [7, 9]);
  const z3 = await zListy(mg, SOJ, "Atak Okazyjny (Litania Nadchodzącego Gniewu)", { klik: false });
  await mg.evaluate(n => game.actors.getName(n).sheet.close(), SOJ);
  R.ok("bez Trofeum po 5 m: podświetlony", !z3.brak && z3.wlaczona, z3.brak ? z3.wszystkie : z3);
  await bezWalki(mg);
});

await krok("B9 Wyczulone Zmysły: Oślepiony ostrzega tylko o celu dalej niż Intuicja; obrona z bliska zwykła", async () => {
  await uklad([[SLEP, 5, 5], [WROG, 7, 5], [WROG2, 10, 5], [SOJ, 5, 8]]);
  await mg.evaluate(n => game.actors.getName(n).zmienStan("oslepienie", 1, { reczny: true }), SLEP);
  await czekaj(500);
  await mg.evaluate(n => { const a = game.actors.getName(n); return a.updateEmbeddedDocuments("Item", a.items.filter(i => i.type === "bron").map(i => ({ _id: i.id, "system.zalozona": true }))); }, SLEP);
  await mg.evaluate(() => { window.__warn = []; if (!ui.notifications.__orig) { ui.notifications.__orig = ui.notifications.warn; ui.notifications.warn = function (m, o) { window.__warn?.push(String(m)); return ui.notifications.__orig.call(this, m, o); }; } });
  const ostrz = () => mg.evaluate(() => { const w = window.__warn.join(" | "); window.__warn = []; return w; });
  await celuj(mg, WROG);
  const blisko = await oknoAtaku(mg, SLEP, "Kusza"); blisko.uwaga += " " + await ostrz();
  await celuj(mg, WROG2);
  const daleko = await oknoAtaku(mg, SLEP, "Kusza"); daleko.uwaga += " " + await ostrz();
  R.ok("Oślepiony z Wyczulonymi Zmysłami: cel 2 m (≤ Intuicja 3) bez ostrzeżenia o Oślepieniu", !/Oślep|Wyczulon/i.test(blisko.uwaga), blisko.uwaga);
  R.ok("cel 5 m (> Intuicja 3): okno ostrzega", /Oślep|Wyczulon|widzi/i.test(daleko.uwaga), daleko.uwaga);
  // Defence: Sojusznik attacks Ślepiec from 3 m with a bow-like weapon? Use Kusza holder Strzelec at 3 m and 6 m.
  await postaw(mg, STRZ, 5, 8);
  await celuj(mg, SLEP);
  const a1 = await oknoAtaku(mg, STRZ, "Kusza", { wyslij: true, kosc: [1, ...ile(3)] });
  const b1 = await mg.evaluate(([id, T]) => game.messages.get(id).getFlag(T, "karta").atak.cele[0].niesasiedni, [a1.id, T]);
  await postaw(mg, STRZ, 5, 11);
  await celuj(mg, SLEP);
  const a2 = await oknoAtaku(mg, STRZ, "Kusza", { wyslij: true, kosc: [1, ...ile(3)] });
  const b2 = await mg.evaluate(([id, T]) => game.messages.get(id).getFlag(T, "karta").atak.cele[0].niesasiedni, [a2.id, T]);
  R.ok("atak na Oślepionego z 3 m (≤ Intuicja): nie liczy się jako z niesąsiedniego pola", b1 === false, b1);
  R.ok("atak na Oślepionego z 6 m (> Intuicja): liczy się jako z niesąsiedniego pola", b2 === true, b2);
  await mg.evaluate(n => game.actors.getName(n).zmienStan("oslepienie", 0, { reczny: true }), SLEP);
});

await krok("B10 Petarda Uklejcowa: karta wybuchu ze strefami i Siłą strefy w stanie", async () => {
  await uklad([[ALC, 2, 2], [WROG, 10, 6], [WROG2, 11, 6], [SOJ, 13, 6]]);
  const n0 = await ileW(mg);
  await mg.evaluate(async ([kto, MOD]) => {
    const { nakladanieRzutu } = await import(MOD + 'walka/preparaty.mjs');
    const { polozObszar, daneObszaruKarty } = await import(MOD + 'walka/obszary.mjs');
    const a = game.actors.getName(kto), item = a.items.getName('Petarda Uklejcowa');
    for (const t of [...game.user.targets]) t.setTarget(false, { releaseOthers: false });
    const o = daneObszaruKarty(a, { rodzaj: 'petarda', nazwa: item.name, zrodlo: item.name, nakladanie: nakladanieRzutu(a, item, []).filter(Boolean), skutki: item.system.skutkiObszaru ?? null });
    if (o) o.dodatki = { wybuch: item.system.wybuch ?? null, receptura: item.uuid, rzut: true };
    window.__obszarDane = o ? { rodzaj: o.rodzaj, strefy: o.strefy ?? null } : null;
    window.__obszar = o ? polozObszar(a, { ...o, przypnij: null, pytaj: false }) : Promise.resolve(null);
  }, [ALC, MOD]);
  const dane = await mg.evaluate(() => window.__obszarDane);
  if (!dane) { R.ok("Petarda Uklejcowa: obszar z karty", false, "obszarNaKarte zwrócił null"); return; }
  await klikPole(mg, 10, 6);
  const ok = await mg.evaluate(() => Promise.race([window.__obszar.then(r => !!r), new Promise(r => setTimeout(() => r(false), 15000))]));
  const m = await az(async () => (await wiad(mg, n0)).find(x => /stref/i.test(x.t)), 8000);
  R.ok("Petarda: po położeniu karta wybuchu wypisuje strefy", ok && !!m, { dane, ok, w: (await wiad(mg, n0)).map(x => [x.t.slice(0, 200), x.przyciski]) });
  if (!m) return;
  const r = await ramki(mg, m.id);
  const przed = await mg.evaluate(ns => ns.map(n => [n, game.actors.getName(n).maStan("unieruchomienie"), game.actors.getName(n).silaUnieruchomienia ?? 0]), [WROG, WROG2, ALC]);
  const widoczne = await mg.evaluate(id => [...document.querySelectorAll(`.chat-log li[data-message-id="${id}"] .eleora-nakladanie .zastosowano, .chat-log li[data-message-id="${id}"] .eleora-nakladanie .napis`)].filter(e => e.offsetParent).map(e => e.textContent.trim()), m.id);
  R.ok("Petarda: przed kliknięciem nikt nie ma Unieruchomienia i nie widać napisów „Nałożono”", przed.every(x => !x[1]) && !widoczne.length, { przed, widoczne });
  R.ok("Petarda: osobne „Nałóż” dla stref", r.length >= 2 && r.every(x => x.przyciski.length), r.map(x => [x.nazwa, x.opis.slice(0, 80), x.przyciski.map(b => b.t)]));
  const b = r.flatMap(x => x.przyciski.map(p => ({ ramka: x.nazwa, t: p.t }))).find(p => /Nałóż/.test(p.t) && p.t.includes(WROG) && !p.t.includes(WROG2));
  if (b) {
    await wRamce(mg, m.id, b.ramka, b.t);
    const sila = await az(async () => { const v = await mg.evaluate(n => game.actors.getName(n).silaUnieruchomienia, WROG); return v > 0 ? v : null; }, 5000);
    R.ok("Petarda: „Nałóż” strefy daje Unieruchomienie z Siłą tej strefy", sila > 0 && new RegExp(`Siła ${sila}|Sile ${sila}|${sila}`).test(r.find(x => x.nazwa === b.ramka)?.opis ?? ""), { sila, ramka: r.find(x => x.nazwa === b.ramka) });
  } else R.ok("Petarda: przycisk „Nałóż” dla Wroga w strefie", false, r);
  const k = await kontrast(li(mg, m.id).locator(".message-content")); R.ok("karta wybuchu Petardy: kontrast ≥ 4,5 (jasny motyw)", k.min >= 4.5, k);
  await li(mg, m.id).screenshot({ path: ZRZUTY + "244-petarda.png" }).catch(() => {});
  await motyw(mg, "dark"); await czekaj(1200);
  const kd = await kontrast(li(mg, m.id).locator(".message-content")); R.ok("karta wybuchu Petardy: kontrast ≥ 4,5 (ciemny motyw)", kd.min >= 4.5, kd);
  await li(mg, m.id).screenshot({ path: ZRZUTY + "244-petarda-ciemny.png" }).catch(() => {});
  await motyw(mg, "light"); await czekaj(800);
});

await krok("sprzątanie", async () => { await bezWalki(mg); await zamknijDialogi(mg); await motyw(mg, "light").catch(() => {}); });
await koniec();
