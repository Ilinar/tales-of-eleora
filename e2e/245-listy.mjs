// Suite 245: highlights from the 2.4/2.5 counters (Mordercze Tempo, Grad Ciosów, Kołowrót before and after use),
// Okrzyk Obronny "Ile razy" after the second Okrzyk, companion-limit warning on the sheet (contrast in both themes).
// Only the MG account. Run: node straznik.mjs "245::245-listy.mjs [step regex]"
import { start, utworz, scena, postaw, walka, bezWalki, reset, ileW, celuj, uzyj, oknoAtaku, obrona, kosci, czekaj, az, T, MOD, P, S,
  zamknijDialogi, ramki, ile, zListy, kontrast, motyw, ZRZUTY } from "./pomoc-243.mjs";

const { R, mg, krok, koniec } = await start("245");
const N = s => P + s;
const STAL = N("Stalomiot"), ZBIR = N("Zbir"), MLYN = N("Młynarz"), HER = N("Herold"), MS = N("Mistrz Stada"), RYS1 = N("Ryś 1"), RYS2 = N("Ryś 2"),
  WROG = N("Wróg");
const WSZYSCY = [STAL, ZBIR, MLYN, HER, MS, RYS1, RYS2, WROG];
const bron = (n, zm = {}) => ["bron", n, foundry_merge({ system: { zalozona: true } }, zm)];
function foundry_merge(a, b) { return { ...a, ...b, system: { ...(a.system ?? {}), ...(b.system ?? {}) } }; }
const arch = (a, t, poziom) => [["archetypy", a, { system: { poziom } }, "archetyp"], ["archetypy", t, { system: { poziom } }, "typ"]];
const zamknijKarte = n => mg.evaluate(n => game.actors.getName(n).sheet.close(), n);
const podsw = async (n, nazwa) => { const z = await zListy(mg, n, nazwa, { klik: false }); await zamknijKarte(n); return z; };
async function atak(n, b) {
  await celuj(mg, WROG);
  const a = await oknoAtaku(mg, n, b, { wyslij: true, kosc: [1, ...ile(2)] });
  await obrona(mg, a.id, 0, "brak");
  return a.id;
}
async function uklad(kto) {
  await bezWalki(mg);
  let i = 0;
  for (const n of WSZYSCY) await postaw(mg, n, (i++ % 15) + 2, 12);
  await postaw(mg, kto, 5, 5); await postaw(mg, WROG, 6, 5);
  await reset(mg, [kto, WROG]);
  await walka(mg, [[kto, 20], [WROG, 10]]);
  await czekaj(800);
}

await krok("przygotuj", async () => {
  const brak = await utworz(mg, [
    { name: STAL, items: [...arch("Strzelec", "Stalomiot", 5), bron("Sztylet")] },
    { name: ZBIR, items: [...arch("Łotr", "Zbir", 5), bron("Sztylet")] },
    { name: MLYN, items: [["atuty", "Szkoła Młyna"], ["atuty", "Kołowrót"], bron("Szabla"), bron("Kastet", { name: "Puklerz" })] },
    { name: HER, atr: { charyzma: 4 }, items: [...arch("Herold", "Wichrzyciel", 4), ["okrzyki", "Inspiracja"], ["okrzyki", "Do Ataku"]] },
    { name: MS, atr: { intuicja: 1 }, items: [...arch("Władca Bestii", "Mistrz Stada", 1)] },
    { name: RYS1, bestia: "Ryś", disp: 1 },
    { name: RYS2, bestia: "Ryś", disp: 1 },
    { name: WROG, typ: "bn", disp: -1, items: [bron("Sztylet")] }
  ]);
  R.ok("przygotowanie: wszystkie wpisy w kompendiach", !brak.length, brak);
  await scena(mg, null, WSZYSCY.map((n, i) => [n, i + 2, 12]));
});

await krok("K1 Mordercze Tempo: podświetlone dopiero po dwóch Atakach w turze", async () => {
  await uklad(STAL);
  const z0 = await podsw(STAL, "Mordercze Tempo");
  await atak(STAL, "Sztylet");
  const z1 = await podsw(STAL, "Mordercze Tempo");
  await atak(STAL, "Sztylet");
  const z2 = await podsw(STAL, "Mordercze Tempo");
  R.ok("przed Atakami: niepodświetlone", !z0.brak && !z0.wlaczona, z0.brak ? z0.wszystkie : z0);
  R.ok("po jednym Ataku: niepodświetlone", !z1.brak && !z1.wlaczona, z1);
  R.ok("po dwóch Atakach: podświetlone", !z2.brak && z2.wlaczona, z2);
});

await krok("K2 Grad Ciosów: podświetlony po Brudnych Sztuczkach w rundzie", async () => {
  await uklad(ZBIR);
  const z0 = await podsw(ZBIR, "Grad Ciosów");
  const u = await uzyj(mg, ZBIR, { nazwa: "Brudne Sztuczki", szybki: true });
  await mg.evaluate(() => Promise.race([window.__uzycie, new Promise(r => setTimeout(r, 5000))]));
  await czekaj(800); await zamknijDialogi(mg);
  const z1 = await podsw(ZBIR, "Grad Ciosów");
  R.ok("przed Brudnymi Sztuczkami: niepodświetlony", !z0.brak && !z0.wlaczona, z0.brak ? z0.wszystkie : z0);
  R.ok("po Brudnych Sztuczkach: podświetlony", !z1.brak && z1.wlaczona, { u, z1 });
});

await krok("K3 Kołowrót: podświetlony po Szabli i Puklerzu w rundzie, gaśnie po użyciu", async () => {
  await uklad(MLYN);
  const z0 = await podsw(MLYN, "Kołowrót");
  await atak(MLYN, "Szabla");
  const z1 = await podsw(MLYN, "Kołowrót");
  await atak(MLYN, "Puklerz");
  const z2 = await podsw(MLYN, "Kołowrót");
  const n0 = await ileW(mg);
  await zListy(mg, MLYN, "Kołowrót", { klik: true });
  await czekaj(1500); await zamknijDialogi(mg); await zamknijKarte(MLYN);
  const zaslona = await mg.evaluate(([n, n0]) => ({ stan: game.actors.getName(n).maStan?.("zaslona") ?? null, wiad: game.messages.contents.slice(n0).map(m => m.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 120)) }), [MLYN, n0]);
  const z3 = await podsw(MLYN, "Kołowrót");
  R.ok("przed atakami: niepodświetlony", !z0.brak && !z0.wlaczona, z0.brak ? z0.wszystkie : z0);
  R.ok("po samej Szabli: niepodświetlony", !z1.brak && !z1.wlaczona, z1);
  R.ok("po Szabli i Puklerzu: podświetlony", !z2.brak && z2.wlaczona, z2);
  R.ok("po użyciu Kołowrotu: Zasłona ogłoszona w czacie", zaslona.wiad.some(t => /Zasłon|Kołowrót/.test(t)), zaslona);
  R.ok("po użyciu Kołowrotu: już niepodświetlony", !z3.brak && !z3.wlaczona, z3);
});

await krok("K4 Okrzyk Obronny: „Ile razy” rośnie z każdym Okrzykiem w turze", async () => {
  await uklad(HER);
  const razy = [];
  for (const nazwa of ["Inspiracja", "Do Ataku"]) {
    await celuj(mg, HER);
    await kosci(mg, ile(3));
    const n0 = await ileW(mg);
    await mg.evaluate(async ([n, nazwa, MOD]) => { const { rzutOkrzyku } = await import(MOD + "walka/magia.mjs"); const a = game.actors.getName(n); window.__ok = rzutOkrzyku(a, a.items.getName(nazwa), { szybki: true }); }, [HER, nazwa, MOD]);
    await mg.evaluate(() => Promise.race([window.__ok, new Promise(r => setTimeout(r, 6000))]));
    const id = await az(() => mg.evaluate(([n0, T]) => game.messages.contents.slice(n0).find(m => m.getFlag(T, "karta"))?.id, [n0, T]), 8000);
    await czekaj(800);
    const r = id ? await ramki(mg, id) : [];
    const ob = r.find(x => /Okrzyk Obronny/.test(x.nazwa + x.opis));
    razy.push({ nazwa, pole: ob?.pole ?? null, ramki: r.map(x => [x.nazwa, x.pole, x.przyciski.map(b => b.t)]) });
    await zamknijDialogi(mg);
  }
  R.ok("pierwszy Okrzyk: ramka Okrzyku Obronnego z „Ile razy” 1", razy[0].pole === "1", razy);
  R.ok("drugi Okrzyk w tej turze: „Ile razy” 2", razy[1].pole === "2", razy);
});

await krok("K5 limit Towarzyszy: ostrzeżenie na karcie (Mistrz Stada, Intuicja 1, dwa Rysie)", async () => {
  await bezWalki(mg);
  await mg.evaluate(([n, r1, r2]) => game.actors.getName(n).update({ "system.towarzysze": [game.actors.getName(r1).uuid, game.actors.getName(r2).uuid] }), [MS, RYS1, RYS2]);
  const wynik = await mg.evaluate(async n => {
    const a = game.actors.getName(n); await a.sheet.render(true);
    for (let i = 0; i < 40 && !a.sheet.rendered; i++) await new Promise(r => setTimeout(r, 100));
    const z = a.sheet.element.querySelector("[data-action=zakladka][data-zakladka=archetyp]");
    if (z) { z.click(); await new Promise(r => setTimeout(r, 600)); }
    return [...a.sheet.element.querySelectorAll("p.uwaga")].filter(p => p.offsetParent).map(p => p.textContent.trim());
  }, MS);
  R.ok("karta pokazuje „Towarzyszy na liście: 2, a limit z Intuicji to 1.”", wynik.some(t => /Towarzyszy na liście: 2.*limit z Intuicji to 1/.test(t)), wynik);
  const el = mg.locator(".application.sheet").filter({ hasText: MS }).last();
  const uw = el.locator("p.uwaga").filter({ hasText: "Towarzyszy na liście" }).first();
  if (await uw.count()) {
    const k = await kontrast(uw.locator("xpath=.."));
    R.ok("ostrzeżenie limitu: kontrast ≥ 4,5 (jasny motyw)", k.min >= 4.5, k);
    await uw.locator("xpath=..").screenshot({ path: ZRZUTY + "245-limit-towarzyszy.png" }).catch(() => {});
    await motyw(mg, "dark"); await czekaj(1200);
    const kd = await kontrast(uw.locator("xpath=.."));
    R.ok("ostrzeżenie limitu: kontrast ≥ 4,5 (ciemny motyw)", kd.min >= 4.5, kd);
    await uw.locator("xpath=..").screenshot({ path: ZRZUTY + "245-limit-towarzyszy-ciemny.png" }).catch(() => {});
    await motyw(mg, "light"); await czekaj(800);
  }
  await zamknijKarte(MS);
});

await krok("sprzątanie", async () => { await bezWalki(mg); await zamknijDialogi(mg); await motyw(mg, "light").catch(() => {}); });
await koniec();
