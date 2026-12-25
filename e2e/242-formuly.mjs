// Suite 242: stage 2.5 and 2.7 of docs/LICZENIE-STAN.md: Zawsze przygotowany highlighted only in the first turn,
// formula warnings in the Incantation window (repeated Intencja in Wolna Formuła, Przez Wodę without Spojrzenie,
// Słowo Zaklinania outside Formuła Zaklinająca). MG + Gracz (the mage belongs to Gracz).
// Run: node straznik.mjs "242::242-formuly.mjs [step regex]"
import { start, utworz, scena, postaw, walka, bezWalki, nastepna, reset, ileW, wiad, zListy, kosci, czekaj, az, T, MOD, P, S,
  inkantuj, panelMagii, st, zeruj, SLOWO, kontrast, okno } from "./pomoc-240.mjs";

const { R, mg, gr, krok, koniec } = await start("242", { gracz: true });
const MAG = P + "Mag Wolny", WOJ = P + "Wojownik", WROG = P + "Wróg";
const INT = { intelekt: 5, wola: 4 };

async function zacznij(n, formula) {
  await panelMagii(gr, n);
  const ok = await az(() => gr.evaluate(([n, formula]) => {
    const a = game.actors.getName(n), i = a.items.getName(formula);
    const b = a.sheet.element.querySelector(`.formula-arkanow[data-item-id="${i?.id}"] button[data-action=zacznijFormule]`);
    if (!b) return false; b.click(); return true;
  }, [n, formula]), 6000);
  if (!ok) throw new Error(`brak „Zacznij” przy ${formula}`);
  await az(async () => (await st(gr, n)).flagaFormuly, 5000);
  await czekaj(500);
}

await krok("przygotuj", async () => {
  const brak = await utworz(mg, [
    { name: MAG, gracz: true, atr: INT, items: [["archetypy", "Mag", {}, "archetyp"], ["archetypy", "Wolni Magowie", { system: { poziom: 3 } }, "typ"],
      ["arkana", "Wolna Formuła"], ["arkana", "Uderzenie"], ["arkana", "Przez Wodę"], ["arkana", "Na Siebie"], ["arkana", "Wyostrzenie"]] },
    { name: WOJ, gracz: true, items: [["archetypy", "Wojownik", {}, "archetyp"], ["archetypy", "Gwardzista", { system: { poziom: 1 } }, "typ"], ["bron", "Sztylet", { system: { zalozona: true } }]] },
    { name: WROG, typ: "bn", disp: -1, items: [["bron", "Sztylet", { system: { zalozona: true } }]] }
  ]);
  R.ok("przygotowanie: wszystkie wpisy w kompendiach", !brak.length, brak);
  await scena(mg, gr, [[MAG, 2, 2], [WOJ, 4, 4], [WROG, 6, 4]]);
});

await krok("2.5 Zawsze przygotowany: podświetlony w pierwszej turze walki, a w drugiej rundzie nie", async () => {
  await reset(mg, [MAG, WOJ, WROG]);
  await walka(mg, [[WOJ, 20], [WROG, 10]]);
  const z1 = await zListy(gr, WOJ, "Zawsze przygotowany", { klik: false });
  await nastepna(mg); await nastepna(mg);
  const runda = await mg.evaluate(S => game.combats.find(c => c.scene?.name === S)?.round, S);
  await gr.evaluate(n => game.actors.getName(n).sheet.render(), WOJ); await czekaj(800);
  const z2 = await zListy(gr, WOJ, "Zawsze przygotowany", { klik: false });
  R.ok("Zawsze przygotowany: podświetlenie w 1. rundzie, brak w 2.", !z1.brak && z1.wlaczona && !z2.wlaczona && runda === 2, { z1, z2, runda });
  await gr.evaluate(n => game.actors.getName(n).sheet.close(), WOJ);
  await bezWalki(mg);
});

await krok("2.7 Wolna Formuła: powtórzona Intencja ostrzega w oknie Inkantacji, słowo i tak idzie", async () => {
  await zeruj(mg, MAG);
  await gr.evaluate(([n, T]) => game.actors.getName(n).unsetFlag(T, "formulaArkanow"), [MAG, T]);
  await zacznij(MAG, "Wolna Formuła");
  const r1 = await inkantuj(gr, MAG, "Uderzenie", { sel: SLOWO, k: Array(20).fill(6) });
  R.ok("pierwsza Intencja: okno bez ostrzeżenia o powtórzeniu", !/powt/i.test(r1.okno.uwaga), r1.okno.uwaga);
  await gr.evaluate(n => game.actors.getName(n).update({ "system.akcje.wartosc": 2 }), MAG);
  const r2 = await inkantuj(gr, MAG, "Uderzenie", { sel: SLOWO, zamknij: true });
  R.ok("druga ta sama Intencja: okno ostrzega", /powt|już|drugi/i.test(r2.okno.uwaga), r2.okno.uwaga);
  const k = await kontrast(okno(gr).first()).catch(() => null);
  const r3 = await inkantuj(gr, MAG, "Przez Wodę", { sel: SLOWO, zamknij: true });
  R.ok("Przez Wodę bez Spojrzenia: okno ostrzega", /Spojrzeni/.test(r3.okno.uwaga), r3.okno.uwaga);
  const r4 = await inkantuj(gr, MAG, "Wyostrzenie", { sel: SLOWO, zamknij: true });
  R.ok("Wyostrzenie poza Formułą Zaklinającą: okno ostrzega", /Zaklinaj/.test(r4.okno.uwaga), r4.okno.uwaga);
});

await krok("sprzątanie", async () => { await bezWalki(mg); await zeruj(mg, MAG); });
await koniec();
