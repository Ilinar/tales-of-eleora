// Suite 234: stage 3 (3.1 areas on the map, 3.2 turn start from an effect on the character). MG + Gracz.
// Run: node straznik.mjs "234::234-obszary.mjs [step regex]"
import { start, utworz, scena, postaw, przesun, walka, bezWalki, nastepna, doTury, reset, ileW, wiad, czekajWiad, przycisk, stan,
  celuj, wRamce, ramki, klikPole, regiony, kontrast, motyw, czekaj, az, T, MOD, P, ZRZUTY, S } from "./pomoc-230.mjs";

const { R, mg, gr, krok, koniec } = await start("234", { gracz: true });
const MAG = P + "Mag", WROG = P + "Wróg", WROG2 = P + "Wróg 2", SOJ = P + "Sojusznik", CHOR = P + "Chorąży", HIENA = P + "Hiena", DAMO = P + "Damokosz";
const eq1 = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const WSZYSCY = [MAG, WROG, WROG2, SOJ, CHOR, HIENA, DAMO];
// Start cells (outside every area).
const POZ = { [MAG]: [10, 2], [WROG]: [1, 1], [WROG2]: [1, 10], [SOJ]: [18, 10], [CHOR]: [12, 10], [HIENA]: [7, 6], [DAMO]: [18, 1] };

/** Remove all areas on the scene and return tokens to start cells (before combat: no round tracking). */
async function czysto() {
  await bezWalki(mg);
  await mg.evaluate(async S => { const s = game.scenes.getName(S); await s.deleteEmbeddedDocuments("Region", s.regions.map(r => r.id)); }, S);
  for (const [n, [x, y]] of Object.entries(POZ)) await postaw(mg, n, x, y);
  await reset(mg, WSZYSCY);
  await czekaj(800);
}

/**
 * Area from a spell/recipe of actor `kto` like the card button "Połóż obszar" (obszarNaKarte + Nałóż data), without the
 * size dialog. Aura: pinned to the actor's token; otherwise clicked on cell (x, y); a strip starts at the left edge of cell x
 * when x is given as x - 0.5. Returns region info.
 */
async function obszar(kto, przedmiot, { x = 0, y = 0, rodzaj = null } = {}) {
  const przypiety = await mg.evaluate(async ([kto, przedmiot, rodzaj, MOD]) => {
    const { obszarNaKarte } = await import(MOD + "walka/magia.mjs");
    const { daneNakladania } = await import(MOD + "walka/efekty-czasowe.mjs");
    const { polozObszar } = await import(MOD + "walka/obszary.mjs");
    const a = game.actors.getName(kto), item = a.items.getName(przedmiot);
    if (!item) throw new Error(`${kto} nie ma „${przedmiot}”`);
    for (const t of [...game.user.targets]) t.setTarget(false, { releaseOthers: false });
    const d = daneNakladania(a, item);
    let o = obszarNaKarte(a, item, 0, d ? [d] : []);
    if (!o && rodzaj) o = { rodzaj, nazwa: item.name, zrodlo: `${a.name}: ${item.name}`, nakladanie: d ? [{ ...d, cele: [] }] : [], skutki: item.system.skutkiObszaru };
    if (!o) throw new Error(`„${przedmiot}” nie ma obszaru`);
    const zeton = o.przypnij ? a.getActiveTokens(false, true)[0] : null;
    window.__obszar = polozObszar(a, { ...o, przypnij: zeton, pytaj: false });
    return !!zeton;
  }, [kto, przedmiot, rodzaj, MOD]);
  if (!przypiety) await klikPole(mg, x, y);
  const ok = await mg.evaluate(() => Promise.race([window.__obszar.then(r => !!r), new Promise(r => setTimeout(() => r(false), 15000))]));
  if (!ok) { await mg.keyboard.press("Escape"); throw new Error(`obszar „${przedmiot}” nie został położony (klik w pole ${x},${y})`); }
  await dlugo(przedmiot);
  return (await regiony(mg)).find(r => r.name === przedmiot);
}

/** Area lasts 20 turns (the size dialog lets the player set this; spell areas default to 1 turn). */
async function dlugo(nazwa) {
  await mg.evaluate(async ([S, nazwa, T]) => { for (const r of game.scenes.getName(S).regions.filter(r => r.name === nazwa)) await r.update({ [`flags.${T}.obszar.tury`]: 20 }); }, [S, nazwa, T]);
  await czekaj(400);
}

/** Post item of actor `kto` to chat with "Nałóż" (like "Postuj" on the sheet) for the given targets; returns message id. */
async function postuj(kto, przedmiot, ...cele) {
  await celuj(mg, ...cele);
  const n = await ileW(mg);
  await mg.evaluate(async ([kto, przedmiot, MOD]) => {
    const { naCzat } = await import(MOD + "czat/wiadomosci.mjs");
    const { daneNakladania } = await import(MOD + "walka/efekty-czasowe.mjs");
    const a = canvas.tokens.placeables.find(t => t.name === kto)?.actor ?? game.actors.getName(kto), item = a.items.getName(przedmiot);
    await naCzat(`<h3>${item.name}</h3>`, { aktor: a, nakladanie: daneNakladania(a, item) });
  }, [kto, przedmiot, MOD]);
  const id = await az(() => mg.evaluate(n => game.messages.contents[n]?.id, n), 5000);
  await czekaj(500);
  return id;
}

/** Cards from area/effect logic after index n (headers with "obszar"/"turę"). */
const karty = async n => (await wiad(mg, n)).filter(m => /obszar|turę|Sztandaru/.test(m.t));
const krotko = l => l.map(m => m.t.slice(0, 160) + (m.przyciski.length ? ` [${m.przyciski.join("|")}]` : ""));

await krok("przygotuj", async () => {
  const brak = await utworz(mg, [
    { name: MAG, gracz: false, items: [["archetypy", "Czarownik", {}, "archetyp"], ["archetypy", "Dziki Mag", { system: { poziom: 5 } }, "typ"],
      ["dzika-magia", "Grzęzawisko Osłabienia"], ["dzika-magia", "Miecz Gniewu"], ["dzika-magia", "Gorączka"], ["dzika-magia", "Mdłości"],
      ["dzika-magia", "Nosiciel"], ["dzika-magia", "Ukochani"], ["dzika-magia", "Żar"],
      ["arkana", "Zbrojny"], ["arkana", "Rozproszenie"], ["arkana", "Śluz Damokosza"], ["receptury", "Oliwa z Cykuty"]] },
    { name: WROG, typ: "bn", disp: -1, items: [["bron", "Sztylet", { system: { zalozona: true } }]] },
    { name: WROG2, typ: "bn", disp: -1, items: [["bron", "Sztylet", { system: { zalozona: true } }]] },
    { name: SOJ, gracz: true, disp: 1, items: [["bron", "Sztylet", { system: { zalozona: true } }]] },
    { name: CHOR, items: [["archetypy", "Herold", {}, "archetyp"], ["archetypy", "Chorąży", { system: { poziom: 7 } }, "typ"]] },
    { name: HIENA, bestia: "Hiena", disp: -1 },
    { name: DAMO, bestia: "Damokosz", disp: -1 }
  ]);
  R.ok("przygotowanie: wszystkie wpisy w kompendiach", !brak.length, brak);
  await scena(mg, gr, Object.entries(POZ).map(([n, [x, y]]) => [n, x, y]));
  R.info(JSON.stringify(await mg.evaluate(() => ({ foundry: game.version, system: game.system.version }))));
});

// ---------- 3.1 Grzęzawisko: card button "Połóż obszar" (dialog + click), entry once per round, turn start ----------
await krok("Grzęzawisko: przycisk Połóż obszar, wejście raz na rundę, początek tury", async () => {
  await czysto();
  // Card with the area button like the Wyładowanie card.
  const n0 = await ileW(mg);
  await mg.evaluate(async ([MAG, MOD]) => {
    const { obszarNaKarte } = await import(MOD + "walka/magia.mjs");
    const { daneNakladania } = await import(MOD + "walka/efekty-czasowe.mjs");
    const { naCzat } = await import(MOD + "czat/wiadomosci.mjs");
    const a = game.actors.getName(MAG), item = a.items.getName("Grzęzawisko Osłabienia");
    const d = daneNakladania(a, item);
    await naCzat(`<h3>Grzęzawisko Osłabienia</h3>`, { aktor: a, flagi: { obszar: obszarNaKarte(a, item, 0, d ? [d] : []) } });
  }, [MAG, MOD]);
  const kartaId = await az(() => mg.evaluate(n => game.messages.contents[n]?.id, n0), 5000);
  await przycisk(mg, kartaId, "Połóż obszar");
  // Size dialog of the area: confirm with the default button.
  const dlg = mg.locator(".application.dialog").last();
  await dlg.waitFor({ timeout: 8000 });
  R.info("okno obszaru: " + (await dlg.innerText()).replace(/\s+/g, " ").slice(0, 200));
  await dlg.locator("button[data-action=ok], button.default, footer button").first().click();
  await czekaj(600);
  // The strip 5 × 5 m from the page picture starts at the left edge of cell 4, 4: cells 4–8 × 2–6.
  await klikPole(mg, 3.5, 4);
  await az(async () => (await regiony(mg)).find(r => r.name === "Grzęzawisko Osłabienia"), 6000);
  R.info("czas obszaru z karty: " + (await regiony(mg)).find(r => r.name === "Grzęzawisko Osłabienia")?.flagi?.tury);
  await dlugo("Grzęzawisko Osłabienia");
  const r = (await regiony(mg)).find(r => r.name === "Grzęzawisko Osłabienia");
  R.ok("Grzęzawisko: obszar z przycisku karty ma skutki z treści (razWRundzie, wejście, początek tury)",
    r?.flagi?.skutki?.razWRundzie === true && r.flagi.skutki.wejscie?.length === 1 && r.flagi.skutki.poczatekTury?.length === 1, r?.flagi?.skutki);
  R.ok("Grzęzawisko: pas 5 × 5 pól, jak na obrazku na stronie", r?.rodzaj === "zaklecieLinia" && eq1(r.pola, [5, 5]), { rodzaj: r?.rodzaj, pola: r?.pola });
  R.info(`Grzęzawisko: ${JSON.stringify({ srodek: r?.srodek, pola: r?.pola, ksztalty: r?.ksztalty })}`);

  // Combat: WROG first, then MAG.
  await walka(mg, [[WROG, 20], [MAG, 10]]);
  let n = await ileW(mg);
  await przesun(mg, WROG, [3, 2], [4, 4]);
  const k1 = await czekajWiad(mg, n, /Wróg wchodzi do obszaru: Grzęzawisko/);
  const r1 = k1 ? await ramki(mg, k1.id) : [];
  R.ok("Grzęzawisko: wejście w walce daje kartę z „Nałóż” (Osłabienie)", !!k1 && r1.some(f => f.przyciski.some(b => /Nałóż/.test(b.t))), k1 ? { t: k1.t, ramki: r1 } : krotko(await karty(n)));
  if (k1) {
    await wRamce(mg, k1.id, null, "Nałóż");
    const s = await az(async () => { const x = await stan(mg, WROG); return x.stany.oslabienie ? x : null; }, 5000);
    R.ok("Grzęzawisko: „Nałóż” z karty daje Osłabienie", !!s, s ?? await stan(mg, WROG));
  }
  // Out and back in, same round: no second card.
  n = await ileW(mg);
  await przesun(mg, WROG, [1, 4]);
  await przesun(mg, WROG, [4, 4]);
  await czekaj(1200);
  const k2 = (await karty(n)).filter(m => /Grzęzawisko/.test(m.t));
  R.ok("Grzęzawisko: drugie wejście w tej samej rundzie bez karty", !k2.length, krotko(k2));
  // Next round: turn start in the area gives a card; then entering again in round 2 gives a card again.
  n = await ileW(mg);
  await nastepna(mg); // MAG
  const rd = await nastepna(mg); // round 2, WROG
  const k3 = await czekajWiad(mg, n, /Wróg zaczyna turę w obszarze/);
  R.ok("Grzęzawisko: początek tury w obszarze (runda 2) daje kartę z „Nałóż”", !!k3 && (await ramki(mg, k3.id)).some(f => /Grzęzawisko/.test(f.nazwa)), { runda: rd, karty: krotko(await karty(n)) });
  n = await ileW(mg);
  await przesun(mg, WROG, [1, 4]);
  await przesun(mg, WROG, [4, 4]);
  const k4 = await czekajWiad(mg, n, /Wróg wchodzi do obszaru: Grzęzawisko/, 5000);
  R.ok("Grzęzawisko: pierwsze wejście w nowej rundzie znowu daje kartę (DO-DECYZJI: początek tury zawsze, wejście raz na rundę)", !!k4, krotko(await karty(n)));
  // Outside combat every entry gives a card.
  await bezWalki(mg);
  n = await ileW(mg);
  await przesun(mg, WROG, [1, 4]); await przesun(mg, WROG, [4, 4]);
  await przesun(mg, WROG, [1, 4]); await przesun(mg, WROG, [4, 4]);
  await czekaj(1000);
  const k5 = (await karty(n)).filter(m => /wchodzi do obszaru: Grzęzawisko/.test(m.t));
  R.ok("Grzęzawisko: poza walką każde wejście daje kartę (2 wejścia → 2 karty)", k5.length === 2, krotko(k5));
});

// ---------- 3.1 Miecz Gniewu: aura on the mage, entry/move cards, mage moving gives none ----------
await krok("Miecz Gniewu: wejście i ruch w aurze, ruch maga bez karty", async () => {
  await czysto();
  const r = await obszar(MAG, "Miecz Gniewu");
  const przyp = await mg.evaluate(S => game.scenes.getName(S).regions.find(r => r.name === "Miecz Gniewu")?.attachment?.token?.name ?? null, S);
  R.ok("Miecz Gniewu: aura przypięta do żetonu maga", przyp === MAG, r && { przypiety: r.przypiety, rodzaj: r.rodzaj, ksztalty: r.ksztalty, pola: r.pola });
  await walka(mg, [[WROG2, 20], [MAG, 10], [SOJ, 5]]);
  let n = await ileW(mg);
  await przesun(mg, WROG2, [5, 6], [9, 3]);
  const k1 = await czekajWiad(mg, n, /Wróg 2 wchodzi do obszaru: Miecz Gniewu/);
  const r1 = k1 ? await ramki(mg, k1.id) : [];
  R.ok("Miecz Gniewu: wejście w aurę daje kartę z opisem ostrza i przyciskiem 4 Obrażeń", !!k1 && /Ostrze Gniewu/.test(k1.t) && r1.length > 0, k1 ? { t: k1.t.slice(0, 300), ramki: r1 } : krotko(await karty(n)));
  if (k1 && r1.length) {
    const przed = await stan(mg, WROG2);
    await wRamce(mg, k1.id, null, r1[0].przyciski.find(b => !b.off)?.t ?? "Nałóż");
    const po = await az(async () => { const x = await stan(mg, WROG2); return x.fiz !== przed.fiz ? x : null; }, 5000);
    R.ok("Miecz Gniewu: przycisk zadaje 4 Obrażenia Fizyczne (minus pancerz)", !!po && po.fiz - przed.fiz > 0 && po.fiz - przed.fiz <= 4, { przed: przed.fiz, po: po?.fiz });
  }
  n = await ileW(mg);
  await przesun(mg, WROG2, [9, 2]);
  const k2 = await czekajWiad(mg, n, /Wróg 2 porusza się w obszarze: Miecz Gniewu/, 5000);
  R.ok("Miecz Gniewu: ruch w aurze daje kartę „porusza się w obszarze”", !!k2, krotko(await karty(n)));
  // Mage walks next to the ally: aura moves onto SOJ, nobody gets a card.
  await postaw(mg, SOJ, 14, 2); await czekaj(500);
  n = await ileW(mg);
  await przesun(mg, MAG, [13, 2]);
  await czekaj(1500);
  const k3 = (await karty(n)).filter(m => /Miecz Gniewu/.test(m.t));
  R.ok("Miecz Gniewu: gdy podchodzi mag (aura jedzie z nim), karty nie ma", !k3.length, krotko(k3));
});

// ---------- 3.1 Zbrojny (adjacency circle, turn start) and Gorączka (aura, turn start) ----------
await krok("Zbrojny i Gorączka: początek tury obok iluzji i w aurze", async () => {
  await czysto();
  await obszar(MAG, "Zbrojny", { x: 13, y: 7, rodzaj: "zaklecieKolo" });
  const rz = (await regiony(mg)).find(r => r.name === "Zbrojny");
  R.ok("Zbrojny: obszar ze skutkami początku tury", !!rz?.flagi?.skutki?.poczatekTury?.length, rz?.flagi?.skutki);
  await postaw(mg, WROG2, 14, 7);
  // Gorączka: aura of 2 m on the mage; WROG next to the mage.
  await obszar(MAG, "Gorączka");
  await postaw(mg, WROG, 11, 2);
  await czekaj(800);
  let n = await ileW(mg);
  await walka(mg, [[MAG, 30], [WROG2, 20], [WROG, 10]]);
  await nastepna(mg); // WROG2
  const k1 = await czekajWiad(mg, n, /Wróg 2 zaczyna turę w obszarze/);
  const r1 = k1 ? await ramki(mg, k1.id) : [];
  R.ok("Zbrojny: początek tury obok Zbrojnego: karta z opisem i przyciskiem 3 Obrażeń", !!k1 && /Zbrojny/.test(k1.t) && r1.length > 0, k1 ? { t: k1.t.slice(0, 300), ramki: r1 } : krotko(await karty(n)));
  n = await ileW(mg);
  await nastepna(mg); // WROG
  const k2 = await czekajWiad(mg, n, /Wróg zaczyna turę w obszarze/);
  const r2 = k2 ? await ramki(mg, k2.id) : [];
  R.ok("Gorączka: początek tury w aurze: karta z przyciskiem 2 Obrażeń Obuchowych", !!k2 && r2.some(f => /Gorączka/.test(f.nazwa)), k2 ? { t: k2.t.slice(0, 300), ramki: r2 } : krotko(await karty(n)));
  if (k2 && r2.length) {
    const przed = await stan(mg, WROG);
    await wRamce(mg, k2.id, null, r2[0].przyciski.find(b => !b.off)?.t ?? "Nałóż");
    const po = await az(async () => { const x = await stan(mg, WROG); return x.obu !== przed.obu ? x : null; }, 5000);
    R.ok("Gorączka: przycisk zadaje Obrażenia Obuchowe", !!po && po.obu > przed.obu, { przed, po });
  }
  // Mage's own turn: aura pinned to him, no card for himself.
  n = await ileW(mg);
  await nastepna(mg); // round 2, MAG
  await czekaj(1500);
  const k3 = (await karty(n)).filter(m => /Mag zaczyna turę w obszarze/.test(m.t));
  R.ok("Gorączka: właściciel aury nie dostaje karty na swój początek tury", !k3.length, krotko(k3));
});

// ---------- 3.1 Żar: raz (first movement only) ----------
await krok("Żar: karta tylko przy pierwszym ruchu w obszarze", async () => {
  await czysto();
  // Strip 3 m wide and 2 m long from the left edge of cell 4, 8: cells 4–5 × 7–9.
  await obszar(MAG, "Żar", { x: 3.5, y: 8 });
  const rz = (await regiony(mg)).find(r => r.name === "Żar");
  R.ok("Żar: pas długi na 2 pola i szeroki na 3, jak na obrazku na stronie", rz?.rodzaj === "zaklecieLinia" && eq1(rz.pola, [2, 3]), { rodzaj: rz?.rodzaj, pola: rz?.pola });
  R.info("Żar: " + JSON.stringify(rz?.flagi?.skutki));
  await walka(mg, [[WROG2, 20], [MAG, 10]]);
  let n = await ileW(mg);
  await przesun(mg, WROG2, [3, 9], [4, 8]);
  const k1 = await czekajWiad(mg, n, /Wróg 2 wchodzi do obszaru: Żar/);
  R.ok("Żar: pierwsze wejście daje kartę z „Nałóż: Podpalenie”", !!k1 && (await ramki(mg, k1.id)).length > 0, k1 ? await ramki(mg, k1.id) : krotko(await karty(n)));
  n = await ileW(mg);
  await przesun(mg, WROG2, [4, 9]);
  await przesun(mg, WROG2, [1, 10]); await przesun(mg, WROG2, [4, 8]);
  await czekaj(1200);
  const k2 = (await karty(n)).filter(m => /Żar/.test(m.t));
  R.ok("Żar: kolejny ruch i powtórne wejście tej postaci bez karty (raz)", !k2.length, krotko(k2));
  const dotk = (await regiony(mg)).find(r => r.name === "Żar")?.flagi?.dotknieci ?? [];
  R.ok("Żar: obszar pamięta postać (dotknieci)", dotk.length === 1, dotk);
  // Another character still gets the card.
  n = await ileW(mg);
  await przesun(mg, SOJ, [5, 9]);
  const k3 = await czekajWiad(mg, n, /Sojusznik wchodzi do obszaru: Żar/, 5000);
  R.ok("Żar: inna postać dostaje swoją pierwszą kartę", !!k3, krotko(await karty(n)));
});

// ---------- 3.1 Oliwa z Cykuty: entry card; 3.2 turn start with burning effect, none after extinguishing ----------
await krok("Oliwa z Cykuty: wejście, efekt na początku tury, po ugaszeniu bez karty", async () => {
  await czysto();
  await obszar(MAG, "Oliwa z Cykuty", { x: 13, y: 4, rodzaj: "oliwa" });
  const ro = (await regiony(mg)).find(r => r.name === "Oliwa z Cykuty");
  R.ok("Oliwa z Cykuty: obszar oliwy ze skutkami wejścia, początku tury i efektu", !!ro?.flagi?.skutki?.wejscie?.length && !!ro?.flagi?.skutki?.poczatekTury?.length, ro && { rodzaj: ro.rodzaj, skutki: ro.flagi.skutki, nakl: ro.flagi.nakladanie?.length });
  await walka(mg, [[DAMO, 20], [MAG, 10]]);
  await nastepna(mg); // MAG
  let n = await ileW(mg);
  await przesun(mg, DAMO, [15, 2], [13, 4]);
  const k1 = await czekajWiad(mg, n, /Damokosz wchodzi do obszaru: Oliwa z Cykuty/);
  const r1 = k1 ? await ramki(mg, k1.id) : [];
  R.ok("Oliwa z Cykuty: wejście daje kartę z „Nałóż”", !!k1 && r1.length > 0, k1 ? r1 : krotko(await karty(n)));
  if (k1 && r1.length) await wRamce(mg, k1.id, null, "Nałóż");
  const s1 = await az(async () => { const x = await stan(mg, DAMO); return x.stany.podpalenie ? x : null; }, 5000);
  R.ok("Oliwa z Cykuty: po „Nałóż” Damokosz płonie i ma efekt oliwy", !!s1, s1 ?? await stan(mg, DAMO));
  // Out of the area, then its turn: effect card (poczatekTuryEfektu) because it still burns.
  await przesun(mg, DAMO, [18, 1]);
  n = await ileW(mg);
  await nastepna(mg); // round 2, DAMO
  const k2 = await czekajWiad(mg, n, /Damokosz zaczyna turę z efektem/);
  R.ok("Oliwa z Cykuty: płonący poza obszarem: karta „zaczyna turę z efektem” (Unieruchomienie, 3 Zatrucia)", !!k2 && /Cykut/.test(k2?.t ?? ""),
    k2 ? { t: k2.t.slice(0, 300), ramki: await ramki(mg, k2.id) } : krotko(await karty(n)));
  // Extinguish (remove the state Podpalenie) → next turn start without the effect card.
  await mg.evaluate(async n => { const a = canvas.tokens.placeables.find(t => t.name === n).actor; for (const i of a.items.filter(i => i.type === "efekt")) await a.usunStanEfektu(i.id, "podpalenie"); }, DAMO);
  await czekaj(800);
  const s2 = await stan(mg, DAMO);
  n = await ileW(mg);
  await nastepna(mg); await nastepna(mg); // round 3, DAMO
  await czekaj(1500);
  const k3 = (await karty(n)).filter(m => /Damokosz zaczyna turę z efektem/.test(m.t) && /Cykut/.test(m.t));
  R.ok("Oliwa z Cykuty: po ugaszeniu karty efektu oliwy nie ma", !k3.length, { stan: s2.stany, efekty: s2.efekty, karty: krotko(k3) });
});

// ---------- 3.2 Mdłości, Rozproszenie (słowo), Nosiciel (neighbours), Ukochani ----------
await krok("Efekty na postaci: Mdłości, Rozproszenie, Nosiciel z sąsiadami", async () => {
  await czysto();
  await postaw(mg, WROG2, 6, 6); await postaw(mg, HIENA, 7, 6); await postaw(mg, SOJ, 6, 7);
  await czekaj(600);
  for (const [zr, nazwa] of [["Mdłości", "Mdłości"], ["Rozproszenie", "Rozproszenie"], ["Nosiciel", "Nosiciel"]]) {
    const id = await postuj(MAG, zr, WROG2);
    const r = await ramki(mg, id);
    if (!r.length) { R.ok(`${nazwa}: post z „Nałóż”`, false, r); continue; }
    await wRamce(mg, id, null, "Nałóż");
  }
  const s = await stan(mg, WROG2);
  R.ok("Mdłości/Rozproszenie/Nosiciel: „Nałóż” zostawia na postaci efekty (znaczniki)", ["Mdłości", "Rozproszenie", "Nosiciel"].every(x => s.efekty.some(e => e.n.startsWith(x))), s.efekty);
  R.ok("Mdłości: przy nałożeniu bez Zatrucia (pierwsze 3 punkty dopiero kartą)", !(s.zatr > 0), { zatr: s.zatr });
  await walka(mg, [[MAG, 30], [WROG2, 20]]);
  let n = await ileW(mg);
  await nastepna(mg);
  const k = await czekajWiad(mg, n, /Wróg 2 zaczyna turę z efektem/);
  const r = k ? await ramki(mg, k.id) : [];
  R.info("karta efektów: " + JSON.stringify(k ? { t: k.t, ramki: r } : krotko(await karty(n))).slice(0, 1500));
  R.ok("Efekty: jedna karta „zaczyna turę z efektem” wymienia Mdłości, Rozproszenie i Nosiciela", !!k && ["Mdłości", "Rozproszenie", "Nosiciel"].every(x => k.t.includes(x)), k?.t);
  const nosiciel = r.filter(f => /Nosiciel/.test(f.nazwa + f.opis));
  const cele = nosiciel.flatMap(f => f.przyciski.map(b => b.t)).join(" | ");
  R.ok("Nosiciel: przyciski dla sąsiadów (Hiena i Sojusznik), bez samego nosiciela", /Hiena/.test(cele) && /Sojusznik/.test(cele), { nosiciel });
  R.ok("Rozproszenie: karta ma „Nałóż” ze stanem Rozproszenia", r.some(f => /Rozproszeni/.test(f.nazwa + f.opis)), r.map(f => f.nazwa + ": " + f.opis));
  // Mdłości: apply the 3 Zatrucie from the card.
  const md = r.find(f => /Mdłości/.test(f.nazwa + f.opis));
  if (md && k) {
    await wRamce(mg, k.id, md.nazwa, md.przyciski.find(b => !b.off).t);
    const po = await az(async () => { const x = await stan(mg, WROG2); return x.zatr > 0 ? x : null; }, 5000);
    R.ok("Mdłości: przycisk z karty dodaje 3 punkty Zatrucia", po?.zatr === 3, po ?? await stan(mg, WROG2));
  }
});

// ---------- 3.2 Hiena: card on the user's turn start; none after the Unieruchomienie ends ----------
await krok("Hiena: karta na początku tury używającego, po zdjęciu Unieruchomienia bez karty", async () => {
  await czysto();
  const id = await postuj(HIENA, "Schwytanie", SOJ);
  await wRamce(mg, id, null, "Nałóż");
  const s = await az(async () => { const x = await stan(mg, SOJ); return x.stany.unieruchomienie ? x : null; }, 5000);
  R.ok("Hiena: Schwytanie nakłada Unieruchomienie", !!s, s ?? await stan(mg, SOJ));
  await walka(mg, [[SOJ, 30], [HIENA, 20]]);
  let n = await ileW(mg);
  await nastepna(mg); // HIENA
  const k = await czekajWiad(mg, n, /Hiena zaczyna turę: skutki dla postaci .*Sojusznik/);
  const r = k ? await ramki(mg, k.id) : [];
  R.ok("Hiena: osobna karta dla Schwytanego z przyciskiem 4 Obrażeń Fizycznych", !!k && r.length > 0, k ? { t: k.t.slice(0, 250), ramki: r } : krotko(await karty(n)));
  // Gracz (owner of SOJ) sees the card and its button.
  if (k) {
    const g = await az(async () => (await wiad(gr, 0)).find(m => m.id === k.id), 6000);
    const rg = g ? await ramki(gr, k.id) : [];
    R.ok("Hiena: gracz (właściciel Sojusznika) widzi kartę i przycisk", !!g && rg.length > 0, { g: g?.t?.slice(0, 120), rg });
  }
  await mg.evaluate(async n => { const a = game.actors.getName(n); for (const i of a.items.filter(i => i.type === "efekt")) await a.usunStanEfektu(i.id, "unieruchomienie"); }, SOJ);
  await czekaj(800);
  n = await ileW(mg);
  await nastepna(mg); await nastepna(mg); // round 2, HIENA
  await czekaj(1500);
  const k2 = (await karty(n)).filter(m => /Hiena zaczyna turę: skutki/.test(m.t));
  R.ok("Hiena: po zdjęciu Unieruchomienia karta nie przychodzi", !k2.length, krotko(k2));
});

// ---------- 3.2 Damokosz own turn healing; Śluz Damokosza (słowo) healing from effect ----------
await krok("Leczenie: Śluz Damokosza (cecha bestii, początek własnej tury) i słowo Śluz Damokosza", async () => {
  await czysto();
  await mg.evaluate(async n => { const a = game.actors.getName(n); await a.update({ "system.zdrowie.fizyczne": 4 }); }, DAMO);
  const id = await postuj(MAG, "Śluz Damokosza", SOJ);
  if ((await ramki(mg, id)).length) await wRamce(mg, id, null, "Nałóż");
  await mg.evaluate(async n => { await game.actors.getName(n).update({ "system.zdrowie.fizyczne": 4 }); }, SOJ);
  await walka(mg, [[MAG, 30], [DAMO, 20], [SOJ, 10]]);
  let n = await ileW(mg);
  await nastepna(mg); // DAMO
  const k = await czekajWiad(mg, n, /Damokosz zaczyna turę z efektem/);
  const r = k ? await ramki(mg, k.id) : [];
  R.ok("Damokosz: początek własnej tury: karta z „Nałóż” leczenia", !!k && /Śluz/.test(k.t) && r.length > 0, k ? { t: k.t.slice(0, 250), ramki: r } : krotko(await karty(n)));
  if (k && r.length) {
    await wRamce(mg, k.id, null, r[0].przyciski.find(b => !b.off).t);
    const po = await az(async () => { const x = await stan(mg, DAMO); return x.fiz < 4 ? x : null; }, 5000);
    R.ok("Damokosz: przycisk leczy 2 Obrażenia Fizyczne (4 → 2)", po?.fiz === 2, po ?? await stan(mg, DAMO));
  }
  n = await ileW(mg);
  await nastepna(mg); // SOJ
  const k2 = await czekajWiad(mg, n, /Sojusznik zaczyna turę z efektem/);
  const r2 = k2 ? await ramki(mg, k2.id) : [];
  R.ok("Śluz Damokosza (słowo): początek tury postaci z efektem: karta z leczeniem 3", !!k2 && r2.length > 0, k2 ? { t: k2.t.slice(0, 250), ramki: r2 } : krotko(await karty(n)));
  if (k2 && r2.length) {
    await wRamce(mg, k2.id, null, r2[0].przyciski.find(b => !b.off).t);
    const po = await az(async () => { const x = await stan(mg, SOJ); return x.fiz < 4 ? x : null; }, 5000);
    R.ok("Śluz Damokosza (słowo): przycisk leczy (4 → 1, do limitu Magicznego Leczenia)", po && po.fiz < 4, po ?? await stan(mg, SOJ));
  }
});

// ---------- 3.1 Obdarowanie: Sztandar, reaction button (MG and player) ----------
await krok("Obdarowanie: wejście w Sztandar daje przycisk reakcji", async () => {
  await czysto();
  // Chorąży as Gracz's character for the player check.
  await mg.evaluate(async ([n, g]) => { const u = game.users.getName(g); await game.actors.getName(n).update({ [`ownership.${u.id}`]: 3 }); }, [CHOR, "Gracz"]);
  await mg.evaluate(async ([n, MOD]) => {
    const { polozObszar } = await import(MOD + "walka/obszary.mjs");
    const a = game.actors.getName(n);
    window.__obszar = polozObszar(a, { rodzaj: "sztandar", nazwa: "Sztandar", zrodlo: a.name, pytaj: false });
  }, [CHOR, MOD]);
  await klikPole(mg, 10, 8);
  await mg.evaluate(() => window.__obszar); await czekaj(600);
  const rs = (await regiony(mg)).find(r => r.rodzaj === "sztandar");
  R.info("Sztandar: " + JSON.stringify(rs && { pola: rs.pola, srodek: rs.srodek }));
  await walka(mg, [[SOJ, 20], [CHOR, 10]]);
  let n = await ileW(mg);
  await przesun(mg, SOJ, [14, 9], [10, 8]);
  const k = await czekajWiad(mg, n, /Sojusznik wchodzi do obszaru/);
  R.ok("Obdarowanie: karta wejścia z przyciskiem reakcji Obdarowania", !!k && /Obdarowani/.test(k.t) && k.przyciski.some(b => /Obdarowani/.test(b)), k ? { t: k.t.slice(0, 300), przyciski: k.przyciski } : krotko(await karty(n)));
  if (k) {
    const g = await az(async () => (await wiad(gr, 0)).find(m => m.id === k.id), 6000);
    R.ok("Obdarowanie: gracz (właściciel Chorążego) widzi przycisk reakcji", g?.przyciski?.some(b => /Obdarowani/.test(b)), g);
    const przed = await stan(gr, CHOR);
    const n2 = await ileW(gr);
    await przycisk(gr, k.id, g?.przyciski?.find(b => /Obdarowani/.test(b)) ?? "Obdarowanie");
    const cel = await gr.evaluate(() => [...game.user.targets].map(t => t.name));
    await czekaj(1500);
    const po = await stan(gr, CHOR);
    const nowe = (await wiad(gr, n2)).map(m => m.t.slice(0, 120));
    R.ok("Obdarowanie: klik gracza wskazuje Sojusznika, zużywa Reakcję Chorążego i daje kartę", eq1(cel, [SOJ]) && po.R === przed.R - 1 && nowe.length > 0, { cel, R: [przed.R, po.R], nowe });
  }
  // The Chorąży himself entering his banner: no reaction.
  n = await ileW(mg);
  await przesun(mg, CHOR, [11, 8]);
  await czekaj(1500);
  const k2 = (await karty(n)).filter(m => /Chorąży wchodzi/.test(m.t));
  R.ok("Obdarowanie: wejście właściciela Sztandaru bez karty reakcji", !k2.length, krotko(k2));
});

// ---------- contrast of new cards (dark and light), screenshots ----------
await krok("Czytelność kart obszarów w ciemnym i jasnym motywie", async () => {
  // Leave the last few area cards in the chat: from the previous steps.
  const ids = (await wiad(mg, 0)).filter(m => /obszar|zaczyna turę/.test(m.t)).slice(-4).map(m => m.id);
  for (const [m, nazwa] of [["dark", "ciemny"], ["light", "jasny"]]) {
    for (const p of [mg, gr]) await motyw(p, m);
    await czekaj(1200);
    for (const [p, kto] of [[mg, "mg"], [gr, "gracz"]]) {
      const wyniki = [];
      for (const id of ids) {
        const loc = p.locator(`.chat-log li[data-message-id="${id}"] .message-content`).first();
        if (!(await loc.count())) continue;
        await loc.scrollIntoViewIfNeeded().catch(() => {});
        wyniki.push(await kontrast(loc));
      }
      const min = Math.min(...wyniki.map(w => w?.min ?? 99));
      R.ok(`kontrast kart obszarów (${nazwa}, ${kto}) ≥ 4.5`, wyniki.length && min >= 4.5, { min, slabe: wyniki.flatMap(w => w?.slabe ?? []).slice(0, 6) });
      await p.locator("#chat, .chat-sidebar, #sidebar").first().screenshot({ path: `${ZRZUTY}234-karty-${nazwa}-${kto}.png` }).catch(async () => p.screenshot({ path: `${ZRZUTY}234-karty-${nazwa}-${kto}.png` }));
    }
  }
  for (const p of [mg, gr]) await motyw(p, "light");
});

await krok("sprzątanie", async () => { await bezWalki(mg); });
await koniec();
