// Suite 235: stage 1.4 (Mazari tattoo counter: Nowy Tatuaż) and 1.6 (Analiza remembered on the sheet → defence window).
// Run: node straznik.mjs "235::235-wybory.mjs [step regex]"
import { start, utworz, scena, postaw, walka, bezWalki, reset, ileW, stan, celuj, oknoAtaku, wiersz, odczytOkna, okno, kosci, czekaj, az, T, MOD, P, S } from "./pomoc-230.mjs";

const { R, mg, krok, koniec } = await start("235");
const M3 = P + "Mazari 3", M4 = P + "Mazari 4", ALCH = P + "Alchemik", WROG = P + "Wróg";
const WSZYSCY = [M3, M4, ALCH, WROG];
const mazari = poziom => [["archetypy", "Alchemik", {}, "archetyp"], ["archetypy", "Mazari", { system: { poziom, droga: "Żaba" } }, "typ"], ["atuty", "Tatuaż Mazari: Rak"]];

await krok("przygotuj", async () => {
  const brak = await utworz(mg, [
    { name: M3, items: mazari(3) }, { name: M4, items: mazari(4) },
    { name: ALCH, items: [["archetypy", "Alchemik", {}, "archetyp"], ["archetypy", "Cień", { system: { poziom: 4 } }, "typ"]] },
    { name: WROG, typ: "bn", disp: -1, items: [["bron", "Sztylet", { system: { zalozona: true } }]] }
  ]);
  R.ok("przygotowanie: wszystkie wpisy w kompendiach", !brak.length, brak);
  await mg.evaluate(n => { const a = game.actors.getName(n), i = a.items.find(x => x.type === "archetyp"); return i.update({ "system.poziom": 4 }); }, ALCH);
  await scena(mg, null, [[M3, 2, 8], [M4, 4, 8], [ALCH, 5, 5], [WROG, 6, 5]]);
});

await krok("Nowy Tatuaż (poziom 4): +2 Wytrzymałości za każdy Tatuaż Mazari na karcie", async () => {
  const z = n => mg.evaluate(n => { const s = game.actors.getName(n).system; return { zatrucie: s.zatrucie, wytrz: s.wytrzymalosc ?? null }; }, n);
  const a = await z(M3), b = await z(M4);
  const liczba = x => Number(x?.zatrucie?.max ?? x?.zatrucie?.wartosc ?? x?.wytrz?.wartosc ?? x?.wytrz ?? NaN);
  R.ok("Nowy Tatuaż: Mazari 4 z dwoma tatuażami (droga Żaba i atut Rak) ma o 4 więcej niż Mazari 3", liczba(b) - liczba(a) === 4, { m3: a, m4: b });
});

await krok("Analiza (Alchemik 4): cel zapamiętany na karcie, pozycja w oknie obrony", async () => {
  await bezWalki(mg); await reset(mg, WSZYSCY);
  await walka(mg, [[WROG, 20], [ALCH, 10]]);
  await celuj(mg, WROG);
  // "Postuj" level 4 of the Alchemik archetype on the sheet (Archetyp tab).
  const ok = await mg.evaluate(async n => {
    const a = game.actors.getName(n); await a.sheet.render(true);
    for (let i = 0; i < 40 && !a.sheet.rendered; i++) await new Promise(r => setTimeout(r, 100));
    a.sheet.element.querySelector("[data-action=zakladka][data-zakladka=archetyp]")?.click();
    await new Promise(r => setTimeout(r, 600));
    const arch = a.items.find(x => x.type === "archetyp");
    const el = a.sheet.element.querySelector(`[data-item-id="${arch.id}"] [data-action=poziomNaCzat][data-numer="4"]`) ?? [...a.sheet.element.querySelectorAll(`[data-action=poziomNaCzat][data-numer="4"]`)][0];
    if (!el) return false; el.click(); return true;
  }, ALCH);
  await czekaj(1500);
  const wybory = await mg.evaluate(n => game.actors.getName(n).system.wybory?.analiza ?? null, ALCH);
  R.ok("Analiza: po pokazaniu zdolności w czacie cel jest zapamiętany na karcie", ok && Array.isArray(wybory) && wybory.length === 1, { ok, wybory });
  // WROG attacks the Alchemik: defence window has "Analiza" ticked.
  await celuj(mg, ALCH);
  const a = await oknoAtaku(mg, WROG, "Sztylet", { wyslij: true, kosc: [1, 6, 6, 6, 6, 6, 6] });
  await mg.evaluate(id => document.querySelector(`.chat-log li[data-message-id="${id}"] button[data-akcja=obrona][data-cel="0"][data-reakcja="obrona"]`)?.click(), a.id);
  const o = okno(mg); await o.waitFor({ timeout: 8000 }); await czekaj(500);
  const od = await odczytOkna(o);
  const w = wiersz(od, "Analiza");
  R.ok("Analiza: okno obrony przed atakiem zapamiętanego przeciwnika ma zaznaczoną pozycję „Analiza”", w?.on === true, w ?? od.wiersze.map(x => `${x.n}:${x.on}`));
  await kosci(mg, [1, 1, 1, 1, 1, 1]);
  await o.locator("button[data-action=ok]").click(); await czekaj(800);
});

await krok("sprzątanie", async () => { await bezWalki(mg); });
await koniec();
