// Suite 233: stage 1.4–1.6: Podpalona Broń, one-time markers from Litanie, repeated "Nałóż", emotion Moc after an
// event, Spokojne Skupienie (remembered choice), Krwiopijca counter.
// Run: node straznik.mjs "233::233-znaczniki.mjs [step regex]"
import { start, utworz, scena, postaw, walka, bezWalki, nastepna, reset, ileW, wiad, czekajWiad, stan, celuj, uzyj, zListy,
  oknoAtaku, wiersz, obrona, okno, pytanie, zamknijOknoTestu, kosci, czekaj, az, T, MOD, P, S, ramki, wRamce } from "./pomoc-230.mjs";

const { R, mg, gr, krok, koniec } = await start("233", { gracz: true });
const KAP = P + "Kapłan", SOJ = P + "Sojusznik", WROG = P + "Wróg", DZIKI = P + "Dziki Spokojny", OGN = P + "Ogniomistrz", KRW = P + "Krwiopijec";
const WSZYSCY = [KAP, SOJ, WROG, DZIKI, OGN, KRW];
const bron = (n, zal = true) => ["bron", n, { system: { zalozona: zal } }];
const TRAF = [1, 6, 6, 6, 6, 6, 6, 6];

async function uklad(lista, kolej) {
  await bezWalki(mg);
  let i = 0;
  for (const n of WSZYSCY) if (!lista.some(l => l[0] === n)) await postaw(mg, n, 2 + 2 * i++, 10);
  for (const [n, x, y] of lista) await postaw(mg, n, x, y);
  await reset(mg, WSZYSCY);
  await czekaj(400);
  if (kolej) return walka(mg, kolej.map((n, j) => [n, 30 - j]));
}
/** Post item of `kto` with "Nałóż" for targets; returns message id. */
async function postuj(kto, przedmiot, ...cele) {
  await celuj(mg, ...cele);
  const n = await ileW(mg);
  await mg.evaluate(async ([kto, przedmiot, MOD]) => {
    const { naCzat } = await import(MOD + "czat/wiadomosci.mjs");
    const { daneNakladania } = await import(MOD + "walka/efekty-czasowe.mjs");
    const a = game.actors.getName(kto), item = a.items.getName(przedmiot);
    if (!item) throw new Error(`${kto} nie ma „${przedmiot}”`);
    await naCzat(`<h3>${item.name}</h3>`, { aktor: a, nakladanie: daneNakladania(a, item) });
  }, [kto, przedmiot, MOD]);
  const id = await az(() => mg.evaluate(n => game.messages.contents[n]?.id, n), 5000);
  await czekaj(500);
  return id;
}
/** Attack of n with weapon on targets, sends the window; returns card id. */
async function atak(n, bronN, cel, kosc = TRAF, ustaw = null) {
  await celuj(mg, cel);
  const o = await oknoAtaku(mg, n, bronN, { wyslij: true, kosc, ustaw });
  return o;
}

await krok("przygotuj", async () => {
  const brak = await utworz(mg, [
    { name: KAP, items: [["archetypy", "Kapłan", {}, "archetyp"], ["archetypy", "Kapelan", { system: { poziom: 1 } }, "typ"],
      ["wiara", "Litania (Uświęcenie, poziom 5)"], ["wiara", "Litania Boskiej Mocy"], ["dzika-magia", "Igły Zgorszenia"]] },
    { name: SOJ, gracz: true, items: [bron("Sztylet")] },
    { name: WROG, typ: "bn", disp: -1, items: [bron("Sztylet")] },
    { name: DZIKI, items: [["archetypy", "Czarownik", {}, "archetyp"], ["archetypy", "Dziki Mag", { system: { poziom: 1 } }, "typ"],
      ["atuty", "Empatyczne Skupienie: Gniew"], ["atuty", "Spokojne Skupienie"]], system: { wybory: { emocjaSpokoju: "smutek" } } },
    { name: OGN, items: [["atuty", "Podpalona Broń"], ["receptury", "Ognista Oliwa"], bron("Szabla")] },
    { name: KRW, items: [bron("Krwiopijca")] }
  ]);
  R.ok("przygotowanie: wszystkie wpisy w kompendiach", !brak.length, brak);
  await scena(mg, gr, WSZYSCY.map((n, i) => [n, 2 + 2 * i, 10]));
});

await krok("Uświęcenie 5: znacznik „Następny Atak chybia” znika po ataku", async () => {
  await uklad([[SOJ, 5, 5], [WROG, 6, 5], [KAP, 5, 7]], [WROG, SOJ, KAP]);
  const id = await postuj(KAP, "Litania (Uświęcenie, poziom 5)", SOJ);
  await wRamce(mg, id, null, "Nałóż");
  const s = await az(async () => { const x = await stan(mg, SOJ); return x.efekty.find(e => e.jednorazowy) ? x : null; }, 5000);
  R.ok("Uświęcenie 5: „Nałóż” daje jednorazowy znacznik (obrona)", !!s, (s ?? await stan(mg, SOJ)).efekty);
  const n0 = await ileW(mg);
  const a = await atak(WROG, "Sztylet", SOJ);
  await obrona(mg, a.id, 0, "brak");
  const k = await czekajWiad(mg, n0, /Ten Atak chybia|chybia/, 6000);
  const po = await stan(mg, SOJ);
  const zniknal = await czekajWiad(mg, n0, /został użyty i zniknął/, 4000);
  R.ok("Uświęcenie 5: po wyborze obrony czat pisze, że Atak chybia, a znacznik znika z karty", !!k && !po.efekty.some(e => e.jednorazowy),
    { k: k?.t?.slice(0, 200), zniknal: zniknal?.t?.slice(0, 160), efekty: po.efekty });
});

await krok("Boska Moc: znacznik darmowej akcji na liście, znika po użyciu", async () => {
  await uklad([[SOJ, 5, 5], [KAP, 5, 7], [WROG, 9, 5]], [SOJ, KAP, WROG]);
  const id = await postuj(KAP, "Litania Boskiej Mocy", SOJ);
  await wRamce(mg, id, null, "Nałóż");
  await czekaj(800);
  const l = await zListy(gr, SOJ, "Darmowa akcja", { klik: false });
  R.ok("Boska Moc: gracz widzi na liście Sojusznika pozycję „Darmowa akcja”", !l.brak, l.brak ? l.wszystkie : l);
  if (l.brak) return;
  const przed = await stan(gr, SOJ);
  await zListy(gr, SOJ, l.tekst, { klik: true });
  await czekaj(800);
  const d = pytanie(gr);
  if (await d.waitFor({ timeout: 2500 }).then(() => true).catch(() => false)) { R.info("okno: " + (await d.innerText()).replace(/\s+/g, " ").slice(0, 200)); await d.locator("footer button").first().click(); }
  await czekaj(1200);
  const po = await stan(gr, SOJ);
  const l2 = await zListy(gr, SOJ, "Darmowa akcja", { klik: false });
  R.ok("Boska Moc: po użyciu znacznik znika z karty i z listy", !po.efekty.some(e => e.jednorazowy) && !!l2.brak, { przed: { A: przed.A, ef: przed.efekty }, po: { A: po.A, ef: po.efekty }, lista: l2.brak ? "brak" : l2 });
});

await krok("Igły Zgorszenia: „Nałóż” dwa razy na ten sam cel, prawy klik cofa ostatnie", async () => {
  await uklad([[WROG, 6, 5], [KAP, 5, 5]], [KAP, WROG]);
  const id = await postuj(KAP, "Igły Zgorszenia", WROG);
  const r0 = await ramki(mg, id);
  R.info("Igły: " + JSON.stringify(r0));
  const s0 = await stan(mg, WROG);
  await wRamce(mg, id, null, "Nałóż");
  const s1 = await stan(mg, WROG);
  await wRamce(mg, id, null, "Nałóż");
  const s2 = await stan(mg, WROG);
  const r2 = await ramki(mg, id);
  const suma = s => (s.fiz ?? 0) + (s.obu ?? 0) + (s.zatr ?? 0) + s.efekty.length;
  R.ok("Igły Zgorszenia: drugie „Nałóż” na ten sam cel działa jeszcze raz (przycisk nie gaśnie)", suma(s2) > suma(s1) && suma(s1) > suma(s0) && r2[0]?.przyciski.some(b => !b.off),
    { s0: suma(s0), s1: suma(s1), s2: suma(s2), napisy: r2[0]?.napisy, przyciski: r2[0]?.przyciski });
  // Right click on the label undoes the last application.
  const ok = await mg.evaluate(id => { const el = [...document.querySelectorAll(`.chat-log li[data-message-id="${id}"] .eleora-nakladanie .zastosowano.cofalny`)].at(-1); if (!el) return false; el.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, button: 2 })); return true; }, id);
  await czekaj(800);
  const d = pytanie(mg);
  if (await d.waitFor({ timeout: 2500 }).then(() => true).catch(() => false)) { await d.locator("button[data-action=yes], footer button").first().click(); }
  await czekaj(1500);
  const s3 = await stan(mg, WROG);
  R.ok("Igły Zgorszenia: prawy klik na napisie cofa ostatnie nałożenie", ok && suma(s3) === suma(s1), { ok, s1: suma(s1), s3: suma(s3) });
});

await krok("Empatyczne Skupienie: Gniew i Spokojne Skupienie (zapamiętana emocja)", async () => {
  await uklad([[DZIKI, 5, 5], [WROG, 6, 5], [SOJ, 7, 5]], [DZIKI, SOJ, WROG]);
  await mg.evaluate(n => game.actors.getName(n).update({ "system.magia.emocje.gniew": 0, "system.magia.emocje.smutek": 0 }), DZIKI);
  // Spokojne Skupienie: end of Dziki's turn without Skupienie → +2 Moc Smutku (emotion chosen on the sheet).
  const n1 = await ileW(mg);
  await nastepna(mg); // end of DZIKI's turn, SOJ
  const m2 = await czekajWiad(mg, n1, /Smut/, 6000);
  const e2 = (await stan(mg, DZIKI)).emocje;
  R.ok("Spokojne Skupienie: koniec tury bez skupionej emocji → +2 Moc Smutku (wybór z karty) i wpis w czacie", e2.smutek === 2 && !!m2, { e2, m2: m2?.t?.slice(0, 200) });
  // Ally attacks the enemy next to Dziki and misses after the defence: +1 Moc Gniewu.
  const n0 = await ileW(mg);
  const a = await atak(SOJ, "Sztylet", WROG, [1, 1, 1, 1, 1, 1, 1, 1]);
  await obrona(mg, a.id, 0, "unik", [6, 6, 6, 6, 6, 6, 6, 6]);
  const m = await czekajWiad(mg, n0, /Gniew/, 6000);
  const e1 = (await stan(mg, DZIKI)).emocje;
  R.ok("Empatyczne Skupienie: Gniew: przeciwnik obok obronił się przed Atakiem → +1 Moc Gniewu i wpis w czacie", e1.gniew === 1 && !!m, { e1, m: m?.t?.slice(0, 200) });
});

await krok("Krwiopijca: Łaknienie Krwi rośnie po trafieniu i zeruje się po chybieniu", async () => {
  await uklad([[KRW, 5, 5], [WROG, 6, 5]], [KRW, WROG]);
  await mg.evaluate(([n, T]) => game.actors.getName(n).items.getName("Krwiopijca").unsetFlag(T, "laknienie"), [KRW, T]);
  const licz = () => mg.evaluate(n => { const i = game.actors.getName(n).items.getName("Krwiopijca"); return { ma: i.system.laknienie, premia: i.flags?.["tales-of-eleora"]?.laknienie ?? 0 }; }, KRW);
  const przed = await licz();
  const n0 = await ileW(mg);
  const a = await atak(KRW, "Krwiopijca", WROG);
  await obrona(mg, a.id, 0, "brak");
  const m = await czekajWiad(mg, n0, /Łaknieni/, 6000);
  const po = await licz();
  const o = await oknoAtaku(mg, KRW, "Krwiopijca");
  const w = wiersz(o, "Łaknienie");
  R.ok("Krwiopijca: po trafieniu premia rośnie (0 → 1), czat o tym pisze, a okno ataku ma zaznaczone Łaknienie Krwi +1", !!m && w?.on === true && /1/.test(w?.v ?? ""),
    { przed, po, m: m?.t?.slice(0, 160), w });
  const n1 = await ileW(mg);
  const a2 = await atak(KRW, "Krwiopijca", WROG, [1, 1, 1, 1, 1, 1, 1, 1]);
  await obrona(mg, a2.id, 0, "unik", [6, 6, 6, 6, 6, 6, 6, 6]);
  const m2 = await czekajWiad(mg, n1, /Łaknieni/, 6000);
  const o2 = await oknoAtaku(mg, KRW, "Krwiopijca");
  const w2 = wiersz(o2, "Łaknienie");
  R.ok("Krwiopijca: po chybieniu premia wraca do 0", !!m2 && (!w2 || !w2.on), { m2: m2?.t?.slice(0, 160), w2 });
});

await krok("Podpalona Broń: oliwa starcza na 3 ataki, potem efekt znika", async () => {
  await uklad([[OGN, 5, 5], [WROG, 6, 5]], [OGN, WROG]);
  const u = await uzyj(mg, OGN, { nazwa: "Podpalona Broń" });
  if (u.brak) throw new Error("brak Podpalonej Broni: " + u.lista.filter(x => /Podpal|Preparat/.test(x)).join(", "));
  const d = pytanie(mg);
  if (await d.waitFor({ timeout: 4000 }).then(() => true).catch(() => false)) {
    R.info("okno oliwy: " + (await d.innerText()).replace(/\s+/g, " ").slice(0, 200));
    await d.locator("button[data-action=ok], footer button").first().click();
  }
  await mg.evaluate(() => window.__uzycie); await czekaj(1000);
  const s = await stan(mg, OGN);
  R.ok("Podpalona Broń: po użyciu postać ma efekt oliwy", s.efekty.length > 0, s.efekty);
  const wyniki = [];
  const n0 = await ileW(mg);
  for (let i = 0; i < 3; i++) {
    await mg.evaluate(n => game.actors.getName(n).update({ "system.akcje.wartosc": 2 }), OGN);
    const o = await atak(OGN, "Szabla", WROG, [1, 1, 1, 1, 1, 1, 1, 1]);
    wyniki.push({ ognista: wiersz(o, "Ognista Oliwa") ?? o.wiersze.filter(x => /Oliw|Podpal/.test(x.n)), efekty: (await stan(mg, OGN)).efekty.length });
    await obrona(mg, o.id, 0, "brak");
  }
  await czekaj(1000);
  const po = await stan(mg, OGN);
  const m = (await wiad(mg, n0)).filter(x => /wyczerpan/i.test(x.t)).map(x => x.t.slice(0, 160));
  R.ok("Podpalona Broń: pozycja oliwy w oknie przy każdym z 3 ataków, po trzecim efekt znika i czat o tym pisze", wyniki.every(w => w.ognista?.on || w.ognista?.[0]?.on) && !po.efekty.length && m.length > 0,
    { wyniki, efektyPo: po.efekty, m });
});

await krok("sprzątanie", async () => { await bezWalki(mg); });
await koniec();
