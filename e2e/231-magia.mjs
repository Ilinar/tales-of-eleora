// Suite 231: stage 1.1 (magic events in combat): Opportunity Attack card after an Incantation, Świadoma Inkantacja,
// Ciągłość Inkantacji, Błyskawiczne Inkantacje, Swoboda Działania, Zaciskające się więzy, Pierwsza Emocja, Wodne Oko.
// Run: node straznik.mjs "231::231-magia.mjs [step regex]"
import { start, utworz, scena, postaw, walka, bezWalki, nastepna, reset, ileW, wiad, czekajWiad, stan, celuj, wRamce, ramki, uzyj,
  inkantuj, odczytOkna, wiersz, okno, zamknijOknoTestu, kosci, czekaj, az, T, MOD, P, S, SLOWO, SLOWO_R, SKUPIENIE, WYLADOWANIE, przycisk, ile, OUT } from "./pomoc-230.mjs";

const { R, mg, gr, krok, koniec } = await start("231", { gracz: true });
const MLODY = P + "Mag Młody", WOLNY = P + "Mag Wolny", KARM = P + "Karmazyn", DZIKI = P + "Dziki", WROG = P + "Wróg";
const WSZYSCY = [MLODY, WOLNY, KARM, DZIKI, WROG];
const SLOWA = [["arkana", "Ogień"], ["arkana", "Zaciskanie"], ["arkana", "Łańcuch"], ["arkana", "Wodne Oko"]];
const mag = (typ, poziom) => [["archetypy", "Mag", {}, "archetyp"], ["archetypy", typ, { system: { poziom } }, "typ"], ...SLOWA];
const INT = { intelekt: 5, wola: 4 };

/** Put caster next to WROG (WROG at 5,5), everyone else far away; combat caster first, WROG second. */
async function obok(kto) {
  await bezWalki(mg);
  let i = 0;
  for (const n of WSZYSCY) if (n !== kto && n !== WROG) await postaw(mg, n, 12 + 2 * i++, 1);
  await postaw(mg, WROG, 5, 5); await postaw(mg, kto, 6, 5);
  await reset(mg, WSZYSCY);
  await czekaj(500);
  return walka(mg, [[kto, 20], [WROG, 10]]);
}
/** Formula choice dialog ("W której formule wypowiadasz słowo?"): confirm the first formula if it shows up. */
const formula = async p => {
  const d = p.locator(".application.dialog:not(.eleora-okno-testu)").filter({ hasText: "formule" }).last();
  if (await d.waitFor({ timeout: 2500 }).then(() => true).catch(() => false)) { await d.locator("footer button, button[data-action]").last().click(); await czekaj(500); }
};
const okazja = async n0 => (await wiad(mg, n0)).find(m => /inkantuje obok uzbrojonych przeciwników/.test(m.t));
const przyciskiOkazji = (p, id) => p.evaluate(id => [...(document.querySelector(`.chat-log li[data-message-id="${id}"]`)?.querySelectorAll(".eleora-nakladanie button") ?? [])].map(b => b.textContent.trim()), id);

await krok("przygotuj", async () => {
  const brak = await utworz(mg, [
    { name: MLODY, atr: INT, items: mag("Wolni Magowie", 2) },
    { name: WOLNY, atr: INT, items: mag("Wolni Magowie", 9) },
    { name: KARM, atr: INT, items: mag("Karmazynowi Magowie", 9) },
    { name: DZIKI, atr: INT, system: { magia: { pierwszaEmocja: "gniew", emocje: { gniew: 0 } } },
      items: [["archetypy", "Czarownik", {}, "archetyp"], ["archetypy", "Dziki Mag", { system: { poziom: 1 } }, "typ"], ["dzika-magia", "Miecz Gniewu"]] },
    { name: WROG, typ: "bn", disp: -1, items: [["bron", "Sztylet", { system: { zalozona: true } }]] }
  ]);
  R.ok("przygotowanie: wszystkie wpisy w kompendiach", !brak.length, brak);
  await scena(mg, gr, WSZYSCY.map((n, i) => [n, 2 + 2 * i, 1]));
});

await krok("Atak Okazyjny po Inkantacji: karta z przyciskiem dla przeciwnika", async () => {
  await obok(MLODY);
  const n0 = await ileW(mg);
  await inkantuj(mg, MLODY, "Ogień", { sel: SLOWO });
  const k = await az(() => okazja(n0), 8000);
  const pm = k ? await przyciskiOkazji(mg, k.id) : [];
  R.ok("Atak Okazyjny: karta „inkantuje obok uzbrojonych przeciwników” z przyciskiem „Atak Okazyjny: Wróg” (MG)",
    !!k && /prowokuje/.test(k.t) && pm.some(b => b.includes(WROG)), k ? { t: k.t, pm } : (await wiad(mg, n0)).map(m => m.t.slice(0, 120)));
  if (!k) return;
  const pg = await az(async () => { const ok = await gr.evaluate(id => !!document.querySelector(`.chat-log li[data-message-id="${id}"]`), k.id); return ok ? await przyciskiOkazji(gr, k.id) : null; }, 6000);
  R.ok("Atak Okazyjny: gracz (nie jest właścicielem Wroga) nie widzi przycisku", Array.isArray(pg) && !pg.length, pg);
  const przedR = (await stan(mg, WROG)).R;
  await przycisk(mg, k.id, `Atak Okazyjny`);
  const o = okno(mg);
  const jest = await o.waitFor({ timeout: 8000 }).then(() => true).catch(() => false);
  const cele = await mg.evaluate(() => [...game.user.targets].map(t => t.name));
  const odczyt = jest ? await odczytOkna(o) : null;
  R.ok("Atak Okazyjny: przycisk otwiera okno ataku Wroga i wskazuje inkantującego", jest && cele.includes(MLODY), { tytul: odczyt?.tytul, podtytul: odczyt?.podtytul, cele });
  if (jest) {
    await kosci(mg, [1, 6, 6]);
    await o.locator("button[data-action=ok]").click();
    await czekaj(1500);
    const po = (await stan(mg, WROG)).R;
    R.ok("Atak Okazyjny: atak z karty zużywa Reakcję przeciwnika", po === przedR - 1, { przedR, po });
  }
  await zamknijOknoTestu(mg);
});

await krok("Świadoma Inkantacja, Ciągłość Inkantacji i Błyskawiczne Inkantacje", async () => {
  await obok(WOLNY);
  let n0 = await ileW(mg);
  const i1 = await inkantuj(mg, WOLNY, "Ogień", { przedOknem: formula, sel: SLOWO });
  const k = await az(() => okazja(n0), 8000);
  R.ok("Świadoma Inkantacja: karta pisze, że ta Inkantacja nie prowokuje Ataku Okazyjnego, bez przycisku",
    !!k && /nie prowokuje Ataku Okazyjnego \(.*Świadoma Inkantacja/.test(k.t) && !(await przyciskiOkazji(mg, k.id)).length, k?.t);
  const c1 = wiersz(i1.okno, "Ciągłość");
  R.ok("Ciągłość Inkantacji: przy pierwszej Inkantacji w rundzie pozycja nie jest zaznaczona", c1 && !c1.on, c1 ?? i1.okno.wiersze.map(w => w.n));
  // Second incantation in the round: Ciągłość ticked by itself.
  const i2 = await inkantuj(mg, WOLNY, "Ogień", { przedOknem: formula, sel: SLOWO, zamknij: true });
  const c2 = wiersz(i2.okno, "Ciągłość");
  R.ok("Ciągłość Inkantacji: przy drugiej Inkantacji w rundzie pozycja zaznacza się sama", c2?.on === true, c2 ?? i2.okno.wiersze.map(w => w.n));
  // Reaction incantation with 1 incantation in the turn: warning "wymaga dwóch".
  const r1 = await inkantuj(mg, WOLNY, "Ogień", { przedOknem: formula, sel: SLOWO_R, zamknij: true });
  R.ok("Błyskawiczne Inkantacje: Inkantacja w reakcji po jednej w turze: ostrzeżenie „wymaga dwóch (było: 1)”", /wymaga dwóch Inkantacji w tej turze \(było: 1\)/.test(r1.okno.uwaga + r1.okno.tekst), r1.okno.uwaga || r1.okno.tekst.slice(0, 300));
  await inkantuj(mg, WOLNY, "Ogień", { przedOknem: formula, sel: SLOWO });
  const r2 = await inkantuj(mg, WOLNY, "Ogień", { przedOknem: formula, sel: SLOWO_R, zamknij: true });
  R.ok("Błyskawiczne Inkantacje: po dwóch Inkantacjach w turze okno pozwala inkantować w reakcji", /były już 2 Inkantacje/.test(r2.okno.uwaga + r2.okno.tekst), r2.okno.uwaga || r2.okno.tekst.slice(0, 300));
  // Wodne Oko right after Ogień: warning that it falls only after Spojrzenie or Wizja.
  const w = await inkantuj(mg, WOLNY, "Wodne Oko", { przedOknem: formula, sel: SLOWO, zamknij: true });
  R.ok("Wodne Oko: po innym słowie okno ostrzega „pada tylko zaraz po słowie”", /pada tylko zaraz po słowie/.test(w.okno.uwaga + w.okno.tekst), w.okno.uwaga || w.okno.tekst.slice(0, 300));
});

await krok("Swoboda Działania: pierwsze Słowo Kontroli w turze oddaje Akcję", async () => {
  await obok(KARM);
  const n0 = await ileW(mg);
  await inkantuj(mg, KARM, "Zaciskanie", { przedOknem: formula, sel: SLOWO, bezKosztu: true });
  const s1 = await stan(mg, KARM);
  const sw = await czekajWiad(mg, n0, /pierwsze Słowo Kontroli w tej turze, .* odzyskuje Akcję/, 5000);
  R.ok("Swoboda Działania: po pierwszym Słowie Kontroli Akcja wraca (2 Akcje) i czat to pisze", s1.A === 2 && !!sw, { A: s1.A, wiad: sw?.t });
  await inkantuj(mg, KARM, "Zaciskanie", { przedOknem: formula, sel: SLOWO });
  const s2 = await stan(mg, KARM);
  R.ok("Swoboda Działania: drugie Słowo Kontroli w tej turze zużywa Akcję", s2.A === 1, { A: s2.A });
});

await krok("Zaciskające się więzy: Wyzwolenie z Łańcucha daje kartę z obrażeniami", async () => {
  await obok(KARM);
  const id = await (async () => {
    await celuj(mg, WROG);
    const n = await ileW(mg);
    await mg.evaluate(async ([kto, MOD]) => {
      const { naCzat } = await import(MOD + "czat/wiadomosci.mjs");
      const { daneNakladania } = await import(MOD + "walka/efekty-czasowe.mjs");
      const a = game.actors.getName(kto), item = a.items.getName("Łańcuch");
      await naCzat(`<h3>${item.name}</h3>`, { aktor: a, nakladanie: daneNakladania(a, item) });
    }, [KARM, MOD]);
    return az(() => mg.evaluate(n => game.messages.contents[n]?.id, n), 5000);
  })();
  const r = await ramki(mg, id);
  if (!r.length) throw new Error("Łańcuch bez „Nałóż”: " + JSON.stringify(r));
  await wRamce(mg, id, null, "Nałóż");
  const sw = await az(async () => { const x = await stan(mg, WROG); return x.efekty.some(e => /Łańcuch/.test(e.n)) ? x : null; }, 5000);
  R.ok("Łańcuch: „Nałóż” daje Wrogowi efekt Łańcucha", !!sw, sw ?? await stan(mg, WROG));
  const nP = await ileW(mg);
  await uzyj(mg, WROG, { wywolanie: "wyzwolenie", wariant: "percepcja" });
  await okno(mg).waitFor({ timeout: 8000 }); await czekaj(300);
  await okno(mg).locator("button[data-action=ok]").click();
  await mg.evaluate(() => window.__uzycie); await czekaj(1500);
  const poP = await wiad(mg, nP);
  R.ok("Zaciskające się więzy: test Percepcji spod Iluzji nie rani", poP.length > 0 && !poP.some(m => /próbuje wyzwolić się z Łańcucha/.test(m.t)), poP.map(m => m.t.slice(0, 80)));
  const n0 = await ileW(mg);
  const u = await uzyj(mg, WROG, { wywolanie: "wyzwolenie", wariant: "zwinnosc" });
  if (u.brak) throw new Error("brak Wyzwolenia na liście: " + u.lista.join(", "));
  const o = okno(mg); await o.waitFor({ timeout: 8000 }); await czekaj(300);
  await kosci(mg, [1, 1, 1, 1, 1, 1]);
  await o.locator("button[data-action=ok]").click();
  await mg.evaluate(() => window.__uzycie);
  const k = await czekajWiad(mg, n0, /próbuje wyzwolić się z Łańcucha/, 8000);
  const rk = k ? await ramki(mg, k.id) : [];
  R.ok("Zaciskające się więzy: próba Wyzwolenia daje kartę z „Nałóż” nieuniknionych obrażeń Obuchowych", !!k && rk.length > 0, k ? { t: k.t, rk } : (await wiad(mg, n0)).map(m => m.t.slice(0, 120)));
});

await krok("Pierwsza Emocja: Skupienie bez Ataku Okazyjnego, pozycja w oknie Wyładowania", async () => {
  await obok(DZIKI);
  const n0 = await ileW(mg);
  await mg.evaluate(n => game.actors.getName(n).update({ "system.magia.emocje.gniew": 0 }), DZIKI);
  await inkantuj(mg, DZIKI, null, { sel: SKUPIENIE("gniew"), k: ile(4) });
  const k = await az(() => okazja(n0), 8000);
  R.ok("Pierwsza Emocja: Skupienie Gniewu obok przeciwnika: karta „nie prowokuje (Pierwsza Emocja)”", !!k && /nie prowokuje Ataku Okazyjnego \(.*Pierwsza Emocja/.test(k.t), k?.t ?? (await wiad(mg, n0)).map(m => m.t.slice(0, 100)));
  const w = await inkantuj(mg, DZIKI, null, { sel: WYLADOWANIE, zamknij: true }).catch(async e => { await mg.screenshot({ path: OUT + "231-wyladowanie.png" }); return { blad: e.message, emocje: (await stan(mg, DZIKI)).emocje }; });
  const pe = w.okno ? wiersz(w.okno, "Pierwsza Emocja") : null;
  R.ok("Pierwsza Emocja: okno Wyładowania Emanacji Gniewu ma zaznaczoną pozycję „Pierwsza Emocja”", pe?.on === true, pe ?? w.blad ?? w.okno?.wiersze.map(x => `${x.n}:${x.on}`));
});

await krok("sprzątanie", async () => { await bezWalki(mg); });
await koniec();
