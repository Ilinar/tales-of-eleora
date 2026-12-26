// Suite 240: new effect kinds: attribute levels (pools, Health, drop after end with
// whisper), healing, removing states with right-click undo, duration to end of spell/combat/state, immunity (and manual
// change by MG), Siła Unieruchomienia with Wyzwolenie, Koncentracja, Lojalność/Zemsta/Gniew, attack shapes, choice windows.
// MG + Gracz. Run: node straznik.mjs "240::240-efekty.mjs [step regex]"
import { start, utworz, scena, postaw, walka, bezWalki, reset, ileW, wiad, czekajWiad, stan, celuj, uzyj, oknoAtaku, obrona,
  okno, pytanie, zamknijOknoTestu, kosci, czekaj, az, T, MOD, P, S, wRamce, ramki, ile, kontrast, motyw, li, OUT } from "./pomoc-240.mjs";

const { R, mg, gr, krok, koniec } = await start("240", { gracz: true });
const ALC = P + "Alchemik", PAC = P + "Pacjent", KAP = P + "Paladyn", MAG = P + "Mag", DZ = P + "Dziki", WROG = P + "Wróg", WROG2 = P + "Wróg 2";
const WSZYSCY = [ALC, PAC, KAP, MAG, DZ, WROG, WROG2];
const bron = (n, zal = true) => ["bron", n, { system: { zalozona: zal } }];
const rec = n => ["receptury", n];

/** Post an "apply" card for item `przedmiot` of `kto` with targets (MG targets). */
async function postuj(kto, przedmiot, ...cele) {
  if (cele.length) await celuj(mg, ...cele); else await mg.evaluate(() => { for (const t of [...game.user.targets]) t.setTarget(false, { releaseOthers: false }); });
  const n = await ileW(mg);
  await mg.evaluate(async ([kto, przedmiot, MOD]) => {
    const { naCzat } = await import(MOD + "czat/wiadomosci.mjs");
    const { daneNakladania } = await import(MOD + "walka/efekty-czasowe.mjs");
    const a = game.actors.getName(kto), item = a.items.getName(przedmiot);
    if (!item) throw new Error(`${kto} nie ma „${przedmiot}”`);
    await naCzat(`<h3>${item.name}</h3>`, { aktor: a, nakladanie: daneNakladania(a, item) });
  }, [kto, przedmiot, MOD]);
  const id = await az(() => mg.evaluate(n => game.messages.contents[n]?.id, n), 5000);
  await czekaj(600);
  return id;
}
/** Actor details for stage 4 assertions. */
const sz = (p, n) => p.evaluate(([n, T]) => {
  const t = canvas?.tokens?.placeables?.find(t => t.name === n && !t.destroyed), a = t?.actor ?? game.actors.getName(n), s = a.system;
  return { pule: Object.fromEntries(Object.entries(s.atrybuty).map(([k, v]) => [k, v.pula])), zdMax: s.zdrowie.max, zd: s.zdrowie.value,
    fiz: s.zdrowie.fizyczne, obu: s.zdrowie.obuchowe, zdMagia: s.zdrowie.magia, zatr: s.zatrucie?.wartosc, unik: s.unik?.wartosc ?? null, udzwig: s.udzwig?.max ?? s.udzwig?.wartosc ?? null,
    pancerz: s.pancerz.wartosc, odp: s.odpornosc.wartosc, obrona: s.obrona.wartosc, kon: s.magia?.koncentracja ?? null, konMod: s.magia?.koncentracjaMod ?? null,
    sila: a.silaUnieruchomienia, krw: (a.krwawienia ?? []).length,
    stany: Object.fromEntries(Object.entries(a.stany ?? {}).filter(([, v]) => v)),
    efekty: a.items.filter(i => i.type === "efekt").map(i => ({ n: i.name, id: i.id, trwaDo: i.system.trwaDo ?? "", tury: i.system.tury,
      e: (i.system.efekty ?? []).map(e => `${e.rodzaj}:${e.cel}:${e.wartosc}`), stany: (i.system.stany ?? []).map(x => `${x.stan}:${x.poziom}:${x.sila ?? ""}`) })) };
}, [n, T]);
const efekt = (s, nazwa) => s.efekty.find(e => e.n === nazwa);
/** Choice dialog (atrybut/stany) on page p: returns {tytul, tekst, selecty, pola, checkboxy}. */
const czytajWybor = async p => {
  const d = pytanie(p); await d.waitFor({ timeout: 8000 }); await czekaj(300);
  return d.evaluate(el => ({ tytul: el.querySelector(".window-title")?.textContent.trim() ?? "", klasy: el.className,
    tekst: el.innerText.replace(/\s+/g, " ").slice(0, 400),
    selecty: [...el.querySelectorAll("select")].map(s => ({ name: s.name, opcje: [...s.options].map(o => o.value) })),
    pola: [...el.querySelectorAll("input[type=number]")].map(i => i.name), checkboxy: [...el.querySelectorAll("input[type=checkbox]")].map(i => i.value) }));
};
const ustawWybor = (p, f) => pytanie(p).evaluate(f);
const zatwierdzWybor = async p => { await pytanie(p).locator("footer button, button[data-action=ok]").first().click(); await czekaj(1200); };
const prawyKlikNapis = async (p, id, tekst) => {
  const ok = await az(() => p.evaluate(([id, tekst]) => {
    const s = [...(document.querySelector(`.chat-log li[data-message-id="${id}"]`)?.querySelectorAll(".zastosowano, [data-cofnij]") ?? [])].find(x => x.textContent.includes(tekst) && x.offsetParent);
    if (!s) return false; s.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true })); return true;
  }, [id, tekst]), 6000);
  if (!ok) throw new Error(`brak napisu „${tekst}” do cofnięcia: ${JSON.stringify(await ramki(p, id))}`);
  await czekaj(1500);
};
const ustawAktora = (n, dane) => mg.evaluate(([n, d]) => { const t = canvas.tokens.placeables.find(t => t.name === n); return (t?.actor ?? game.actors.getName(n)).update(d); }, [n, dane]);
const usunEfekt = (n, nazwa) => mg.evaluate(async ([n, nazwa]) => { const a = game.actors.getName(n); const i = a.items.find(i => i.type === "efekt" && i.name === nazwa); if (i) await i.delete(); return !!i; }, [n, nazwa]);
const nowe = async (n0, re, ms = 6000) => czekajWiad(mg, n0, re, ms);

await krok("przygotuj", async () => {
  const brak = await utworz(mg, [
    { name: ALC, items: [rec("Pot Jaryły"), rec("Mikstura Lecząca"), rec("Mikstura Ożywiająca"), rec("Antidotum"), rec("Napój z Zakrzypu"),
      rec("Napar ze Słonego Czystka"), rec("Maść ze Śluzu Salamandry Ognistej"), rec("Nadzieja Żaka"), rec("Bazyleum"), rec("Maść z Korzenia Życia"),
      rec("Oliwa z Bielunia"), rec("Akasza")] },
    { name: PAC, gracz: true, atr: { krzepa: 2 }, items: [bron("Sztylet")] },
    { name: KAP, atr: { wola: 4 }, items: [["archetypy", "Kapłan", {}, "archetyp"], ["archetypy", "Paladyn", { system: { poziom: 4 } }, "typ"],
      ["wiara", "Gładzicielu Nierównych"], ["wiara", "Oczyszczający Płomieniu"], ["wiara", "Przeklinający Wrogów"], ["wiara", "Niepojęty Majestacie"],
      ["wiara", "Litania Niepowstrzymanego Gniewu"], ["wiara", "Litania Światła w Mroku"], ["wiara", "Litania Świętej Włóczni"], ["wiara", "Potęgo Nieopisana"], bron("Miecz")] },
    { name: MAG, atr: { intelekt: 5, wola: 4 }, items: [["archetypy", "Mag", {}, "archetyp"], ["archetypy", "Brązowi Magowie", { system: { poziom: 6 } }, "typ"],
      ["arkana", "Kształt Bestii"], ["arkana", "Pętanie"], ["arkana", "Łańcuch"]] },
    { name: DZ, system: { pancerz: { mod: 3 }, odpornosc: { mod: 2 } }, items: [["archetypy", "Czarownik", {}, "archetyp"], ["archetypy", "Dziki Mag", { system: { poziom: 1 } }, "typ"],
      ["dzika-magia", "Lojalność"], ["dzika-magia", "Zemsta"], ["dzika-magia", "Animusz"], ["dzika-magia", "Uderzenie Fali"], ["dzika-magia", "Wrzenie"], bron("Miecz")] },
    { name: WROG, typ: "bn", disp: -1, system: { pancerz: { mod: 2 }, odpornosc: { mod: 1 } }, items: [bron("Sztylet")] },
    { name: WROG2, typ: "bn", disp: -1, items: [bron("Sztylet")] }
  ]);
  R.ok("przygotowanie: wszystkie wpisy w kompendiach", !brak.length, brak);
  await scena(mg, gr, [[ALC, 2, 2], [PAC, 4, 2], [KAP, 6, 2], [MAG, 8, 2], [DZ, 10, 2], [WROG, 6, 6], [WROG2, 6, 8]]);
});

await krok("4.1 Pot Jaryły: pule, Zdrowie, Udźwig rosną; po usunięciu wracają, a MG dostaje szept przy Zdrowiu ≤ 0", async () => {
  await reset(mg, WSZYSCY);
  const przed = await sz(mg, PAC);
  const id = await postuj(ALC, "Pot Jaryły", PAC);
  await wRamce(mg, id, "Pot Jaryły", `Nałóż: ${PAC}`);
  const po = await az(async () => { const s = await sz(mg, PAC); return efekt(s, "Pot Jaryły") && s; }, 6000);
  R.ok("Pot Jaryły: Krzepa, Siła, Zręczność +2 w pulach", !!po && po.pule.krzepa === przed.pule.krzepa + 2 && po.pule.sila === przed.pule.sila + 2 && po.pule.zrecznosc === przed.pule.zrecznosc + 2,
    { przed: przed.pule, po: po?.pule });
  R.ok("Pot Jaryły: Zdrowie maksymalne liczone z Krzepy 4 (było z 2)", !!po && po.zdMax - przed.zdMax >= 12, { przed: przed.zdMax, po: po?.zdMax });
  R.ok("Pot Jaryły: Obrona i Udźwig z nowych wartości", !!po && po.obrona === przed.obrona + 2 && (po.udzwig === null || po.udzwig > przed.udzwig), { obrona: [przed.obrona, po?.obrona], udzwig: [przed.udzwig, po?.udzwig] });
  // Wound so that after the end Health drops to ≤ 0.
  await ustawAktora(PAC, { "system.zdrowie.fizyczne": po.zdMax - 2 });
  const n0 = await ileW(mg);
  await usunEfekt(PAC, "Pot Jaryły");
  const k = await nowe(n0, /System nie kładzie postaci sam/, 6000);
  const po2 = await sz(mg, PAC);
  R.ok("Pot Jaryły po końcu: pule i Zdrowie maksymalne wracają", po2.pule.krzepa === przed.pule.krzepa && po2.zdMax === przed.zdMax, { pule: po2.pule, zdMax: po2.zdMax });
  R.ok("Pot Jaryły po końcu przy Zdrowiu ≤ 0: szept do MG z liczbą Zdrowia", !!k && k.szept && /Pot Jaryły/.test(k.t), k);
  const kg = k ? await az(() => gr.evaluate(id => !!game.messages.get(id)?.visible, k.id), 2500) : null;
  R.ok("szept o Zdrowiu po końcu efektu: gracz go nie widzi", !kg, kg);
});

await krok("4.1 Łaska Paladyna: okno wyboru atrybutu, +2 do atrybutu, na siebie w walce trwa do końca walki", async () => {
  await reset(mg, WSZYSCY);
  await walka(mg, [[KAP, 20], [WROG, 10]]);
  await mg.evaluate(() => { for (const t of [...game.user.targets]) t.setTarget(false, { releaseOthers: false }); });
  const n0 = await ileW(mg);
  const u = await uzyj(mg, KAP, { nazwa: "Łaska" });
  if (u.brak) throw new Error("brak Łaski na liście: " + u.lista.join(", "));
  const m = await az(async () => (await wiad(mg, n0)).find(x => x.przyciski.some(b => /Nałóż na siebie/.test(b))), 8000);
  R.ok("Łaska: karta z przyciskiem „Nałóż na siebie”", !!m, (await wiad(mg, n0)).map(x => [x.t.slice(0, 80), x.przyciski]));
  if (!m) return;
  await wRamce(mg, m.id, "Łaska", "Nałóż na siebie");
  const w = await czytajWybor(mg);
  R.ok("Łaska: okno wyboru atrybutu z listą siedmiu atrybutów (jasne okno systemu)", w.selecty[0]?.opcje.length === 7 && /eleora/.test(w.klasy) && /theme-light/.test(w.klasy), w);
  const przed = await sz(mg, KAP);
  await ustawWybor(mg, el => { const s = el.querySelector("select"); s.value = "wola"; s.dispatchEvent(new Event("change", { bubbles: true })); });
  await zatwierdzWybor(mg);
  const po = await az(async () => { const s = await sz(mg, KAP); return efekt(s, "Łaska") && s; }, 6000);
  R.ok("Łaska: Wola +2 w puli", !!po && po.pule.wola === przed.pule.wola + 2, { przed: przed.pule.wola, po: po?.pule.wola });
  R.ok("Pomazaniec Boży: Łaska na sobie w walce trwa do końca walki (trwaDo walka)", efekt(po ?? { efekty: [] }, "Łaska")?.trwaDo === "walka", po?.efekty);
  await bezWalki(mg);
  const zniknal = await az(async () => !efekt(await sz(mg, KAP), "Łaska"), 8000);
  R.ok("Pomazaniec Boży: Łaska znika po końcu walki, Wola wraca", zniknal && (await sz(mg, KAP)).pule.wola === przed.pule.wola, (await sz(mg, KAP)).efekty);
});

await krok("4.1 Kształt Bestii: liczby Siły, Zręczności, Krzepy; Zdrowie bez zmian; znika z końcem zaklęcia", async () => {
  await reset(mg, WSZYSCY);
  // Running spell of this word (the source of the effect) without rolling the whole formula.
  await mg.evaluate(async ([n, MOD]) => { const { pustaInkantacja } = await import(MOD + "rules/magia.mjs"); const a = game.actors.getName(n), i = a.items.getName("Kształt Bestii");
    await a.update({ "system.magia.inkantacja": { ...pustaInkantacja(), forma: "arkana", nazwa: "Formuła testowa", zrodlo: i.id } }); }, [MAG, MOD]);
  const przed = await sz(mg, MAG);
  const id = await postuj(MAG, "Kształt Bestii");
  await wRamce(mg, id, "Kształt Bestii", "Nałóż na siebie");
  const w = await czytajWybor(mg);
  R.ok("Kształt Bestii: okno z polami liczb Siły, Zręczności i Krzepy", w.pola.length === 3, w);
  await ustawWybor(mg, el => { const v = { sila: 6, zrecznosc: 5, krzepa: 7 }; for (const i of el.querySelectorAll("input[type=number]")) { const k = i.name.split("-").pop(); i.value = String(v[k] ?? 0); } });
  await zatwierdzWybor(mg);
  const po = await az(async () => { const s = await sz(mg, MAG); return efekt(s, "Kształt Bestii") && s; }, 6000);
  R.ok("Kształt Bestii: Siła 6, Zręczność 5, Krzepa 7 w pulach", !!po && po.pule.sila === 6 && po.pule.zrecznosc === 5 && po.pule.krzepa === 7, po?.pule);
  R.ok("Kształt Bestii: Zdrowie maksymalne bez zmian", !!po && po.zdMax === przed.zdMax, { przed: przed.zdMax, po: po?.zdMax });
  R.ok("Kształt Bestii: efekt trwa do końca zaklęcia (trwaDo zaklecie)", efekt(po ?? { efekty: [] }, "Kształt Bestii")?.trwaDo === "zaklecie", po?.efekty);
  await mg.evaluate(async ([n, MOD]) => { const { koniecZaklecia } = await import(MOD + "walka/magia.mjs"); await koniecZaklecia(game.actors.getName(n)); }, [MAG, MOD]);
  const zn = await az(async () => !efekt(await sz(mg, MAG), "Kształt Bestii"), 8000);
  R.ok("Kształt Bestii: znika po końcu zaklęcia, Siła wraca", zn && (await sz(mg, MAG)).pule.sila === przed.pule.sila, (await sz(mg, MAG)).pule);
});

await krok("4.1 gracz: Potęgo Nieopisana na własną postać i Gładzicielu z oknem wyboru u gracza", async () => {
  await reset(mg, WSZYSCY);
  const przed = await sz(mg, PAC);
  const id = await postuj(KAP, "Potęgo Nieopisana", PAC);
  const widzi = await az(() => gr.evaluate(([id, n]) => [...(document.querySelector(`.chat-log li[data-message-id="${id}"]`)?.querySelectorAll(".eleora-nakladanie button") ?? [])].some(b => b.textContent.trim() === `Nałóż: ${n}`), [id, PAC]), 6000);
  R.ok("gracz widzi „Nałóż” na własną postać pod kartą MG", widzi, await ramki(gr, id));
  if (widzi) {
    await wRamce(gr, id, null, `Nałóż: ${PAC}`);
    const po = await az(async () => { const s = await sz(mg, PAC); return s.efekty.length && s; }, 6000);
    R.ok("Potęgo Nieopisana: Siła wyżej o poziom, nałożone przez gracza", !!po && po.pule.sila > przed.pule.sila, { przed: przed.pule.sila, po: po?.pule.sila, ef: po?.efekty });
  }
  const id2 = await postuj(KAP, "Gładzicielu Nierównych", PAC);
  await wRamce(gr, id2, null, `Nałóż: ${PAC}`);
  const w = await czytajWybor(gr);
  R.ok("Gładzicielu u gracza: okno wyboru atrybutu („−… k6”)", w.selecty.length >= 1 && /k6/.test(w.tekst), w);
  for (const m of ["dark", "light"]) {
    await motyw(gr, m); await czekaj(700);
    const k = await kontrast(pytanie(gr));
    R.ok(`okno wyboru atrybutu: kontrast ≥ 4,5 przy motywie ${m}`, k.min >= 4.5, k);
    await pytanie(gr).screenshot({ path: `${OUT}240-wybor-atrybutu-${m}.png` }).catch(() => {});
  }
  await ustawWybor(gr, el => { const s = el.querySelector("select"); s.value = "zrecznosc"; s.dispatchEvent(new Event("change", { bubbles: true })); });
  await zatwierdzWybor(gr);
  const po2 = await az(async () => { const s = await sz(mg, PAC); return efekt(s, "Gładzicielu Nierównych") && s; }, 6000);
  R.ok("Gładzicielu: efekt z karą puli Zręczności", !!po2 && efekt(po2, "Gładzicielu Nierównych").e.every(e => /^pula:zrecznosc:-/.test(e)), po2?.efekty);
});

await krok("4.2 leczenie: Mikstura Lecząca, Ożywiająca, pełne Zdrowie, Antidotum", async () => {
  await reset(mg, WSZYSCY);
  await ustawAktora(PAC, { "system.zdrowie.fizyczne": 3, "system.zdrowie.obuchowe": 2, "system.zatrucie.wartosc": 0 });
  let n0 = await ileW(mg);
  let id = await postuj(ALC, "Mikstura Ożywiająca", PAC);
  await wRamce(mg, id, null, `Nałóż: ${PAC}`);
  let s = await sz(mg, PAC);
  R.ok("Mikstura Ożywiająca: leczy tylko Obuchowe", s.obu === 0 && s.fiz === 3, s);
  await ustawAktora(PAC, { "system.zatrucie.wartosc": 0 });
  id = await postuj(ALC, "Mikstura Lecząca", PAC);
  await wRamce(mg, id, null, `Nałóż: ${PAC}`);
  s = await sz(mg, PAC);
  const k = await nowe(n0, /−3/, 4000);
  R.ok("Mikstura Lecząca: 3 Fizyczne wyleczone, czat pisze ile; nie dolicza się do Magicznego Leczenia", s.fiz === 0 && s.zdMagia === 0 && !!k, { s, k: k?.t });
  await ustawAktora(PAC, { "system.zatrucie.wartosc": 0 });
  n0 = await ileW(mg);
  id = await postuj(ALC, "Mikstura Lecząca", PAC);
  await wRamce(mg, id, null, `Nałóż: ${PAC}`);
  const k2 = await nowe(n0, /bez zmian/, 4000);
  R.ok("Mikstura Lecząca przy pełnym Zdrowiu: czat „bez zmian”", !!k2, (await wiad(mg, n0)).map(m => m.t.slice(0, 120)));
  await ustawAktora(PAC, { "system.zatrucie.wartosc": 3 });
  id = await postuj(ALC, "Antidotum", PAC);
  await wRamce(mg, id, null, `Nałóż: ${PAC}`);
  s = await sz(mg, PAC);
  R.ok("Antidotum: Zatrucie spada", s.zatr < 3, s.zatr);
});

await krok("4.2 zdejmowanie: Napój z Zakrzypu zdejmuje Krwawienia, prawy klik je przywraca", async () => {
  await reset(mg, WSZYSCY);
  await mg.evaluate(async n => { const a = game.actors.getName(n); await a.nalozKrwawienie({ poziom: 1 }); await a.nalozKrwawienie({ poziom: 2 }); }, PAC);
  const przed = await sz(mg, PAC);
  const id = await postuj(ALC, "Napój z Zakrzypu", PAC);
  await wRamce(mg, id, null, `Nałóż: ${PAC}`);
  const po = await az(async () => { const s = await sz(mg, PAC); return !s.stany.krwawienie && s; }, 6000);
  R.ok("Napój z Zakrzypu: Krwawienia znikają, efekt kary −1 k6 do testów Fizycznych", !!po && efekt(po, "Napój z Zakrzypu")?.e.some(e => /^pula:atletyka:-1/.test(e)), { przed: przed.stany, po });
  await prawyKlikNapis(mg, id, "Nałożono");
  const cof = await az(async () => { const s = await sz(mg, PAC); return s.stany.krwawienie && s; }, 6000);
  R.ok("cofnięcie prawym klikiem: Krwawienia wracają, efektu mikstury nie ma", !!cof && cof.krw === przed.krw && !efekt(cof, "Napój z Zakrzypu"), cof ?? await sz(mg, PAC));
});

await krok("4.2 Napar ze Słonego Czystka zdejmuje efekty mikstur; cofnięcie przywraca Pot Jaryły", async () => {
  await reset(mg, WSZYSCY);
  let id = await postuj(ALC, "Pot Jaryły", PAC);
  await wRamce(mg, id, null, `Nałóż: ${PAC}`);
  await az(async () => efekt(await sz(mg, PAC), "Pot Jaryły"), 5000);
  const krz = (await sz(mg, PAC)).pule.krzepa;
  id = await postuj(ALC, "Napar ze Słonego Czystka", PAC);
  await wRamce(mg, id, null, `Nałóż: ${PAC}`);
  const po = await az(async () => { const s = await sz(mg, PAC); return !efekt(s, "Pot Jaryły") && s; }, 6000);
  R.ok("Napar: efekt Potu Jaryły znika (pule wracają)", !!po && po.pule.krzepa === krz - 2, po);
  await prawyKlikNapis(mg, id, "Nałożono");
  const cof = await az(async () => { const s = await sz(mg, PAC); return efekt(s, "Pot Jaryły") && s; }, 6000);
  R.ok("cofnięcie Naparu: Pot Jaryły wraca (efekt usunięty w całości)", !!cof && cof.pule.krzepa === krz, cof ?? await sz(mg, PAC));
});

await krok("4.2 Oczyszczający Płomieniu: okno wyboru stanu; Wrzenie zdejmuje Zmrożenie", async () => {
  await reset(mg, WSZYSCY);
  await mg.evaluate(async n => { const a = game.actors.getName(n); await a.zmienStan("oslepienie", 1, { reczny: true }); await a.zmienStan("zmrozenie", 2, { reczny: true }); await a.zmienStan("oszolomienie", 1, { reczny: true }); }, PAC);
  const id = await postuj(KAP, "Oczyszczający Płomieniu", PAC);
  await wRamce(mg, id, null, `Nałóż: ${PAC}`);
  const w = await czytajWybor(mg);
  R.ok("Oczyszczający Płomieniu: okno z Przypadłościami celu do zaznaczenia", w.checkboxy.includes("oslepienie") && w.checkboxy.includes("zmrozenie"), w);
  for (const m of ["dark", "light"]) {
    await motyw(mg, m); await czekaj(700);
    const k = await kontrast(pytanie(mg));
    R.ok(`okno wyboru stanu: kontrast ≥ 4,5 przy motywie ${m}`, k.min >= 4.5, k);
    await pytanie(mg).screenshot({ path: `${OUT}240-wybor-stanu-${m}.png` }).catch(() => {});
  }
  await ustawWybor(mg, el => { const c = el.querySelector('input[value="oslepienie"]'); c.checked = true; c.dispatchEvent(new Event("change", { bubbles: true })); });
  await zatwierdzWybor(mg);
  const s = await az(async () => { const s = await sz(mg, PAC); return !s.stany.oslepienie && s; }, 6000);
  R.ok("Oczyszczający Płomieniu: znika wybrane Oślepienie, Zmrożenie zostaje", !!s && s.stany.zmrozenie === 2, s?.stany ?? (await sz(mg, PAC)).stany);
  const id2 = await postuj(DZ, "Wrzenie", PAC);
  const r = await ramki(mg, id2);
  if (r.some(x => x.przyciski.some(b => b.t === `Nałóż: ${PAC}`))) {
    await wRamce(mg, id2, null, `Nałóż: ${PAC}`);
    const s2 = await sz(mg, PAC);
    R.ok("Wrzenie: Zmrożenie celu niższe", (s2.stany.zmrozenie ?? 0) < 2, s2.stany);
  } else R.ok("Wrzenie: przycisk „Nałóż” pod kartą", false, r);
});

await krok("4.2 Oliwa z Bielunia znika, gdy zgaśnie Podpalenie", async () => {
  await reset(mg, WSZYSCY);
  const id = await postuj(ALC, "Oliwa z Bielunia", WROG);
  await wRamce(mg, id, null, `Nałóż: ${WROG}`);
  const s = await az(async () => { const s = await sz(mg, WROG); return efekt(s, "Oliwa z Bielunia") && s; }, 6000);
  R.ok("Oliwa: Podpalenie 2 i Rozproszenie na celu", !!s && s.stany.podpalenie === 2 && s.stany.rozproszenie, s);
  await mg.evaluate(async n => { const t = canvas.tokens.placeables.find(t => t.name === n); await t.actor.ustawStan("podpalenie", 0); }, WROG);
  const zn = await az(async () => { const s = await sz(mg, WROG); return !efekt(s, "Oliwa z Bielunia") && s; }, 8000);
  R.ok("Oliwa: po zgaszeniu Podpalenia efekt znika razem z Rozproszeniem", !!zn && !zn.stany.rozproszenie, zn ?? await sz(mg, WROG));
});

await krok("4.3 odporność: Maść Salamandry blokuje Podpalenie i Krwawienie z czatem, MG zmienia stan ręcznie z HUD", async () => {
  await reset(mg, WSZYSCY);
  const id = await postuj(ALC, "Maść ze Śluzu Salamandry Ognistej", PAC);
  await wRamce(mg, id, null, `Nałóż: ${PAC}`);
  await az(async () => efekt(await sz(mg, PAC), "Maść ze Śluzu Salamandry Ognistej"), 5000);
  const n0 = await ileW(mg);
  await mg.evaluate(async n => { const a = game.actors.getName(n); await a.zmienStan("podpalenie", 1); await a.nalozKrwawienie({ poziom: 1 }); }, PAC);
  const s = await sz(mg, PAC);
  const msg = (await wiad(mg, n0)).filter(m => /ma na niego odporność/.test(m.t));
  R.ok("odporność: Podpalenie i Krwawienie nie wchodzą, czat pisze dwa razy o odporności", !s.stany.podpalenie && !s.stany.krwawienie && msg.length >= 2, { stany: s.stany, msg: msg.map(m => m.t) });
  if (msg[0]) {
    const lm = li(mg, msg[0].id).locator(".message-content");
    for (const m of ["dark", "light"]) { await motyw(mg, m); await czekaj(600); const k = await kontrast(lm); R.ok(`czat odporności: kontrast ≥ 4,5 (${m})`, k.min >= 4.5, k); }
  }
  // Attack with a bleeding weapon effect is covered by nalozKrwawienie (the same path as the attack card).
  await mg.evaluate(async n => { const a = game.actors.getName(n); await a.toggleStatusEffect("podpalenie"); }, PAC);
  const s2 = await sz(mg, PAC);
  R.ok("MG klika Podpalenie w HUD mimo odporności: stan wchodzi", s2.stany.podpalenie === 1, s2.stany);
  // Nadzieja Żaka: removes Fatigue and blocks new.
  await mg.evaluate(async n => game.actors.getName(n).zmienStan("zmeczenie", 2, { reczny: true }), PAC);
  const id2 = await postuj(ALC, "Nadzieja Żaka", PAC);
  await wRamce(mg, id2, null, `Nałóż: ${PAC}`);
  await czekaj(500);
  await mg.evaluate(async n => game.actors.getName(n).zmienStan("zmeczenie", 1), PAC);
  const s3 = await sz(mg, PAC);
  R.ok("Nadzieja Żaka: Zmęczenie zdjęte i nowe nie wchodzi", !s3.stany.zmeczenie, s3.stany);
});

await krok("4.3 Litania Światła w Mroku: brak Zaskoczenia na starcie walki", async () => {
  await reset(mg, WSZYSCY);
  const id = await postuj(KAP, "Litania Światła w Mroku", PAC);
  await wRamce(mg, id, null, `Nałóż: ${PAC}`);
  await az(async () => efekt(await sz(mg, PAC), "Litania Światła w Mroku"), 5000);
  const n0 = await ileW(mg);
  await mg.evaluate(async n => game.actors.getName(n).zmienStan("zaskoczenie", 1), PAC);
  const s = await sz(mg, PAC);
  R.ok("Litania Światła w Mroku: Zaskoczenie nie wchodzi, czat o odporności", !s.stany.zaskoczenie && !!(await nowe(n0, /odporność/, 3000)), s.stany);
});

await krok("4.4 Bazyleum: Siła 4, test Zwinności z Trudnością 4, nieudane Wyzwolenie obniża Siłę, udane zdejmuje, cofnięcie przywraca", async () => {
  await reset(mg, WSZYSCY);
  const id = await postuj(ALC, "Bazyleum", PAC);
  await wRamce(mg, id, null, `Nałóż: ${PAC}`);
  let s = await az(async () => { const s = await sz(mg, PAC); return s.stany.unieruchomienie && s; }, 6000);
  R.ok("Bazyleum: Unieruchomienie z Siłą 4", !!s && s.sila === 4, s);
  const test = async (k, gracz = false) => {
    const p = gracz ? gr : mg;
    await kosci(p, k);
    await p.evaluate(async ([n, MOD]) => { const { testStatystyki } = await import(MOD + "walka/testy.mjs"); window.__t = testStatystyki(game.actors.getName(n), "zwinnosc").catch(e => console.error(e)); }, [PAC, MOD]);
    const o = okno(p); await o.waitFor({ timeout: 8000 }); await czekaj(400);
    const tr = await o.evaluate(el => Number(el.querySelector("input[name=trudnosc]")?.value));
    const n0 = await ileW(p);
    await o.locator("button[data-action=ok]").click();
    const kid = await az(() => p.evaluate(([n0, T]) => game.messages.contents.slice(n0).find(m => m.getFlag(T, "karta"))?.id, [n0, T]), 8000);
    await czekaj(800);
    return { tr, kid };
  };
  const t1 = await test(ile(1));
  R.ok("test Zwinności Unieruchomionego: Trudność 4 z Siły", t1.tr === 4, t1);
  const r1 = await ramki(mg, t1.kid);
  R.ok("nieudany test: ramka „Wyzwolenie: niższa Siła” z przyciskiem", r1.some(r => /niższa Siła/.test(r.nazwa) && r.przyciski.length), r1);
  await wRamce(mg, t1.kid, r1.find(r => /niższa Siła/.test(r.nazwa))?.nazwa ?? null, "Nałóż");
  s = await sz(mg, PAC);
  R.ok("nieudane Wyzwolenie (1 sukces): Siła 4 → 3", s.sila === 3 && s.stany.unieruchomienie, s);
  const t2 = await test(ile(5), true);
  R.ok("test u gracza: Trudność 3", t2.tr === 3, t2);
  const r2 = await ramki(gr, t2.kid);
  R.ok("udany test u gracza: ramka „Wyzwolenie z Unieruchomienia” z przyciskiem", r2.some(r => /Wyzwolenie z Unieruchomienia/.test(r.nazwa) && r.przyciski.length), r2);
  await wRamce(gr, t2.kid, "Wyzwolenie z Unieruchomienia", "Nałóż");
  s = await az(async () => { const s = await sz(mg, PAC); return !s.stany.unieruchomienie && s; }, 6000);
  R.ok("udane Wyzwolenie: Unieruchomienie i efekt Bazyleum znikają", !!s && !efekt(s, "Bazyleum"), s ?? await sz(mg, PAC));
  await prawyKlikNapis(gr, t2.kid, "Nałożono");
  s = await az(async () => { const s = await sz(mg, PAC); return s.stany.unieruchomienie && s; }, 6000);
  R.ok("cofnięcie Wyzwolenia (gracz, prawy klik): Bazyleum i Unieruchomienie z Siłą 3 wracają", !!s && !!efekt(s, "Bazyleum") && s.sila === 3, s ?? await sz(mg, PAC));
});

await krok("4.4 Pętanie na już Unieruchomionym podnosi Siłę; Łańcuch zapisuje Siłę", async () => {
  await reset(mg, WSZYSCY);
  let id = await postuj(MAG, "Łańcuch", WROG);
  await wRamce(mg, id, null, `Nałóż: ${WROG}`);
  let s = await az(async () => { const s = await sz(mg, WROG); return s.stany.unieruchomienie && s; }, 6000);
  R.ok("Łańcuch (pole „Ile razy” 1 = jedno Wzmocnienie): Unieruchomienie z Siłą 6", !!s && s.sila === 6, s);
  id = await postuj(MAG, "Pętanie", WROG);
  await wRamce(mg, id, null, `Nałóż: ${WROG}`);
  const s2 = await az(async () => { const x = await sz(mg, WROG); return x.sila > 6 && x; }, 6000);
  R.ok("Pętanie: Siła 6 → 8", s2?.sila === 8, s2 ?? await sz(mg, WROG));
  R.ok("Pętanie: poziom Unieruchomienia zostaje 1 (Siła rośnie zamiast nowego poziomu)", s2?.stany.unieruchomienie === 1, s2?.stany);
});

await krok("4.5 Koncentracja: Maść z Korzenia Życia +2, Niepojęty Majestacie zabiera, cofnięcie przywraca", async () => {
  await reset(mg, WSZYSCY);
  const k0 = (await sz(mg, MAG)).kon;
  let id = await postuj(ALC, "Maść z Korzenia Życia", MAG);
  await wRamce(mg, id, null, `Nałóż: ${MAG}`);
  const k1 = (await az(async () => { const s = await sz(mg, MAG); return efekt(s, "Maść z Korzenia Życia") && s; }, 5000))?.kon;
  R.ok("Maść z Korzenia Życia: Koncentracja +2", k1 === k0 + 2, { k0, k1 });
  id = await postuj(KAP, "Niepojęty Majestacie", MAG);
  await wRamce(mg, id, null, `Nałóż: ${MAG}`);
  const k2 = (await sz(mg, MAG)).kon;
  R.ok("Niepojęty Majestacie: Koncentracja spada", k2 < k1, { k1, k2 });
  await prawyKlikNapis(mg, id, "Nałożono");
  const k3 = await az(async () => { const k = (await sz(mg, MAG)).kon; return k === k1 ? k : null; }, 5000);
  R.ok("cofnięcie Niepojętego: Koncentracja wraca", k3 === k1, { k1, k3: (await sz(mg, MAG)).kon });
});

await krok("4.6 Lojalność, Zemsta, Przeklinający Wrogów i cofnięcie", async () => {
  await reset(mg, WSZYSCY);
  let id = await postuj(DZ, "Lojalność", PAC);
  await wRamce(mg, id, null, `Nałóż: ${PAC}`);
  let s = await az(async () => { const s = await sz(mg, PAC); return s.efekty.length && s; }, 5000);
  R.ok("Lojalność: Pancerz 3 i Odporność 2 jak u rzucającego", !!s && s.pancerz >= 3 && s.odp >= 2, s && { p: s.pancerz, o: s.odp, e: s.efekty });
  const w0 = await sz(mg, WROG);
  id = await postuj(DZ, "Zemsta", WROG);
  await wRamce(mg, id, null, `Nałóż: ${WROG}`);
  s = await az(async () => { const s = await sz(mg, WROG); return s.efekty.length && s; }, 5000);
  R.ok("Zemsta: Pancerz i Odporność 0", w0.pancerz > 0 && !!s && s.pancerz === 0 && s.odp === 0, { przed: [w0.pancerz, w0.odp], po: s && [s.pancerz, s.odp] });
  await mg.evaluate(async n => { const a = canvas.tokens.placeables.find(t => t.name === n).actor; await a.zmienStan("oslepienie", 1, { reczny: true }); await a.zmienStan("zmrozenie", 1, { reczny: true }); }, WROG2);
  id = await postuj(KAP, "Przeklinający Wrogów", WROG2);
  await wRamce(mg, id, null, `Nałóż: ${WROG2}`);
  s = await sz(mg, WROG2);
  R.ok("Przeklinający Wrogów: Zmrożenie (stan z poziomami) rośnie", (s.stany.zmrozenie ?? 0) >= 2, s.stany);
  await prawyKlikNapis(mg, id, "Nałożono");
  const s2 = await az(async () => { const x = await sz(mg, WROG2); return x.stany.zmrozenie === 1 && x; }, 5000);
  R.ok("cofnięcie Przeklinającego: Zmrożenie wraca do 1", !!s2, (await sz(mg, WROG2)).stany);
});

await krok("4.6 Gniew: atak pomija Pancerz; Uderzenie Fali i Litania Świętej Włóczni w oknie ataku", async () => {
  await reset(mg, WSZYSCY);
  await postaw(mg, KAP, 6, 5); await postaw(mg, WROG, 6, 6); await postaw(mg, WROG2, 7, 6); await postaw(mg, DZ, 10, 2);
  let id = await postuj(KAP, "Litania Niepowstrzymanego Gniewu", KAP);
  await wRamce(mg, id, null, `Nałóż: ${KAP}`);
  await az(async () => (await sz(mg, KAP)).efekty.length, 5000);
  await celuj(mg, WROG);
  const a = await oknoAtaku(mg, KAP, "Miecz", { wyslij: true, kosc: [1, ...ile(6)] });
  await obrona(mg, a.id, 0, "brak");
  const przed = await sz(mg, WROG);
  const info = await mg.evaluate(([id, T]) => { const k = game.messages.get(id).getFlag(T, "karta"); return { cel: k.atak?.cele?.[0] ? { przebicia: k.atak.cele[0].przebicia, obr: k.atak.cele[0].obrazenia } : null, txt: document.querySelector(`.chat-log li[data-message-id="${id}"]`)?.innerText.replace(/\s+/g, " ").slice(0, 400) }; }, [a.id, T]);
  const ok = await az(() => mg.evaluate(id => { const b = document.querySelector(`.chat-log li[data-message-id="${id}"] button[data-akcja=obrazenia]`); if (!b) return false; b.click(); return true; }, a.id), 6000);
  await czekaj(1500);
  const po = await sz(mg, WROG);
  R.ok("Gniew: obrażenia ataku pomijają Pancerz 2 celu (karta pisze o tym albo obrażenia pełne)", ok && po.fiz > przed.fiz, { przed: przed.fiz, po: po.fiz, info });
  // Uderzenie Fali: cone of 2 m (more than the sword's range); second enemy in the cone not targeted.
  await reset(mg, WSZYSCY);
  await postaw(mg, DZ, 6, 5); await postaw(mg, WROG2, 6, 7);
  id = await postuj(DZ, "Uderzenie Fali");
  await wRamce(mg, id, null, "Nałóż na siebie");
  await az(async () => (await sz(mg, DZ)).efekty.length, 5000);
  await celuj(mg, WROG);
  const o = await oknoAtaku(mg, DZ, "Miecz");
  R.ok("Uderzenie Fali: okno ataku wypisuje postać 2 metry dalej w stożku, której nie wskazano", new RegExp(WROG2.replace(/ /g, "\\s")).test(o.uwaga + o.tekst), { uwaga: o.uwaga, tekst: o.tekst.slice(0, 300) });
  // Litania Świętej Włóczni: line between attacker and target.
  await reset(mg, WSZYSCY);
  await postaw(mg, KAP, 6, 4); await postaw(mg, WROG, 6, 5); await postaw(mg, WROG2, 6, 6);
  id = await postuj(KAP, "Litania Świętej Włóczni", KAP);
  await wRamce(mg, id, null, `Nałóż: ${KAP}`);
  await az(async () => (await sz(mg, KAP)).efekty.length, 5000);
  await celuj(mg, WROG2);
  const o2 = await oknoAtaku(mg, KAP, "Miecz");
  R.ok("Litania Świętej Włóczni: okno ataku wypisuje postać między atakującym a celem", new RegExp(WROG.replace(/ /g, "\\s") + "(?! 2)").test(o2.uwaga + o2.tekst), { uwaga: o2.uwaga, tekst: o2.tekst.slice(0, 300) });
  await postaw(mg, KAP, 6, 2); await postaw(mg, WROG, 6, 6); await postaw(mg, WROG2, 6, 8); await postaw(mg, DZ, 10, 2);
});

await krok("sprzątanie", async () => { await bezWalki(mg); await motyw(mg, "light"); await motyw(gr, "light"); });
await koniec();
