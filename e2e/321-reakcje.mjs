// Reakcje, które przygotowują następny atak: Brudne Sztuczki (postać i bestia), Unieruchomienie z broni, liczenie Reakcji
// Bojowych od ostatniego ataku (Trofeum z Niedźwiedzia, Sprawności Bojowe) i Falująca Zasłona.
// MG + Gracz, z mapą: node 321-reakcje.mjs [wyrażenie kroku]. Postacie „T24 Zapaśnik”, „T24 Kusznik” i „T24 Basior” powstają na nowo.
import { start, utworz, scena, celuj, oknoAtaku, obrona, uzyj, pytanie, wyslijOkno, przycisk, walka, bezWalki, reset, stan,
  ileW, kosci, czekaj, az, li, ile, P, OUT, T } from "./pomoc-240.mjs";

const { R, mg, gr, krok, koniec } = await start("321", { gracz: true });
const ZAP = P + "Zapaśnik", KUS = P + "Kusznik", BAS = P + "Basior";
const LUK = "Łuk Długi", TROFEUM = "Trofeum z Niedźwiedzia", SZYBKI = "Sprawność Bojowa: Szybki Strzał";
const system = (n, s) => mg.evaluate(([n, s]) => foundry.utils.deepClone(foundry.utils.getProperty(game.actors.getName(n).system, s)), [n, s]);
const wiersz = (o, n) => o.wiersze.find(w => w.n.includes(n));
const opis = o => o.wiersze.map(w => `${w.n}=${w.v}${w.on ? "✓" : ""}`);
const przyciskStanu = (p, id, s) => li(p, id).locator(`[data-akcja=stan][data-stan=${s}]`);
const wynik = id => mg.evaluate(([id, T]) => game.messages.get(id).getFlag(T, "karta"), [id, T]);

/** Używa reakcji „Brudne Sztuczki” i wybiera efekt. */
async function sztuczka(p, n, efekt) {
  const z = await uzyj(p, n, { nazwa: "Brudne Sztuczki" });
  if (z.brak) throw new Error("brak Brudnych Sztuczek: " + z.lista);
  const o = pytanie(p); await o.waitFor();
  const wybory = await o.locator("input[name=sztuczka]").count();
  await o.locator(`input[value=${efekt}]`).check(); await o.locator("button[data-action=ok]").click();
  const ok = await az(async () => await system(n, "walka.brudnaSztuczka") === efekt);
  if (!ok) throw new Error("efekt się nie zapisał: " + await system(n, "walka.brudnaSztuczka"));
  return wybory;
}

await krok("przygotuj", async () => {
  await bezWalki(mg).catch(() => {});
  const brak = await utworz(mg, [
    { name: ZAP, gracz: true, items: [["bron", "Bat", { system: { zalozona: true } }], ["atuty", "Falująca Zasłona"]], system: { umiejetnosci: { wystepy: { poziom: 2 } } } },
    { name: KUS, gracz: true, items: [["bron", LUK, { system: { zalozona: true } }], ["przedmioty", TROFEUM], ["atuty", SZYBKI]] },
    { name: BAS, bestia: "Wilk" }
  ]);
  R.ok("wszystkie wpisy są w kompendiach", !brak.length, brak);
  await scena(mg, gr, [[ZAP, 4, 4], [BAS, 5, 4], [KUS, 4, 6]]);
});

await krok("a Brudne Sztuczki postaci", async () => {
  await reset(mg, [ZAP, BAS]); await celuj(gr, BAS);
  const ileWyborow = await sztuczka(gr, ZAP, "schwytanie");
  R.ok("a1 cztery efekty do wyboru i Reakcja zużyta", ileWyborow === 4 && (await stan(mg, ZAP)).R === 0, { ileWyborow, s: await stan(mg, ZAP) });
  const bat = await oknoAtaku(gr, ZAP, "Bat");
  R.ok("a2 atak batem nie ma pozycji Brudnej Sztuczki", !wiersz(bat, "Brudna Sztuczka"), opis(bat));
  const { id, ...o } = await oknoAtaku(gr, ZAP, null, { wyslij: true, kosc: ile(5) });
  R.ok("a3 atak bez broni ma zaznaczone tylko Schwytanie", o.wiersze.filter(w => /Brudna Sztuczka/.test(w.n) && w.on).map(w => w.n).join() === "Brudna Sztuczka: Schwytanie", opis(o));
  await obrona(mg, id, 0, "brak");
  await przyciskStanu(mg, id, "unieruchomienie").first().waitFor({ state: "attached" });
  await li(mg, id).screenshot({ path: `${OUT}321-schwytanie.png` });
  R.info("karta po Schwytaniu (obrażenia tylko podstawowe): " + (await li(mg, id).innerText()).replace(/\s+/g, " ").slice(0, 500));
  await przyciskStanu(mg, id, "unieruchomienie").first().evaluate(b => b.click());
  R.ok("a4 „Nałóż” Unieruchamia cel", await az(async () => (await stan(mg, BAS)).stany.unieruchomienie), await stan(mg, BAS));
  R.ok("a5 po ataku przygotowany efekt znika", await system(ZAP, "walka.brudnaSztuczka") === "");
});

await krok("b Odepchnięcie i Oślepienie", async () => {
  await reset(mg, [ZAP, BAS]); await celuj(gr, BAS);
  await sztuczka(gr, ZAP, "odepchniecie");
  const o = await oknoAtaku(gr, ZAP, null, { wyslij: true, kosc: ile(5) });
  await obrona(mg, o.id, 0, "brak");
  R.ok("b1 karta podaje metry odepchnięcia", /metr|\d m\b/.test(await li(mg, o.id).innerText()), (await li(mg, o.id).innerText()).replace(/\s+/g, " ").slice(0, 500));
  await reset(mg, [ZAP, BAS]); await celuj(gr, BAS);
  await sztuczka(gr, ZAP, "oslepienie");
  const x = await oknoAtaku(gr, ZAP, null, { wyslij: true, kosc: ile(5) });
  await obrona(mg, x.id, 0, "brak");
  await przycisk(mg, x.id, "Nałóż: Oślepienie").catch(() => przycisk(mg, x.id, `Nałóż: ${BAS}`));
  R.ok("b2 „Nałóż” Oślepia cel", await az(async () => (await stan(mg, BAS)).stany.oslepienie), await stan(mg, BAS));
});

await krok("c Brudne Sztuczki bestii", async () => {
  await reset(mg, [ZAP, BAS]); await celuj(mg, ZAP);
  await sztuczka(mg, BAS, "powalenie");
  const o = await oknoAtaku(mg, BAS, null, { wyslij: true, kosc: ile(5) });
  await obrona(mg, o.id, 0, "brak");
  const b = przyciskStanu(mg, o.id, "powalenie").first(); await b.waitFor({ state: "attached" }); await b.evaluate(e => e.click());
  R.ok("c1 atak bestii Powala", await az(async () => (await stan(mg, ZAP)).stany.powalenie), await stan(mg, ZAP));
});

await krok("d Unieruchomienie batem", async () => {
  await reset(mg, [ZAP, BAS]); await celuj(gr, BAS);
  const z = await uzyj(gr, ZAP, { nazwa: "Unieruchomienie" });
  if (z.brak) throw new Error("brak Unieruchomienia: " + z.lista);
  R.ok("d1 reakcja przygotowuje atak", await az(() => system(ZAP, "walka.unieruchomienie")));
  const o = await oknoAtaku(gr, ZAP, "Bat", { wyslij: true, kosc: ile(5) });
  R.ok("d2 okno ataku ma zaznaczone Unieruchomienie", !!wiersz(o, "Unieruchomienie"), opis(o));
  await obrona(mg, o.id, 0, "brak");
  const b = przyciskStanu(mg, o.id, "unieruchomienie"); await b.first().waitFor({ state: "attached" });
  const prz = (await wynik(o.id)).atak.cele[0], tip = await b.first().getAttribute("data-tooltip");
  R.ok("d3 jeden przycisk z Siłą w opisie", await b.count() === 1 && /Siła Unieruchomienia \d+/.test(tip ?? ""), { tip, prz });
  R.ok("d4 po ataku przygotowanie znika", !(await system(ZAP, "walka.unieruchomienie")));
});

await krok("e liczenie Reakcji Bojowych", async () => {
  await reset(mg, [KUS, BAS]); await walka(mg, [[KUS, 30], [BAS, 10]]); await celuj(gr, BAS);
  const przed = await oknoAtaku(gr, KUS, LUK);
  for (let i = 0; i < 2; i++) {
    const n = await ileW(gr);
    const z = await uzyj(gr, KUS, { nazwa: "Szybkie Przeładowanie", szybki: true });
    if (z.brak) throw new Error("brak Szybkiego Przeładowania: " + z.lista);
    await az(async () => await ileW(gr) > n); await czekaj(700);
  }
  const o = await oknoAtaku(gr, KUS, LUK, { wyslij: true, kosc: ile(5) });
  await li(gr, o.id).screenshot({ path: `${OUT}321-liczenie.png` });
  R.info("okno przed reakcjami: " + opis(przed).join("; "));
  R.ok("e1 Trofeum jest zaznaczone i policzone 2 razy", wiersz(o, TROFEUM)?.on && /2/.test(`${wiersz(o, TROFEUM).v} ${wiersz(o, TROFEUM).opis}`), wiersz(o, TROFEUM));
  R.ok("e2 Szybki Strzał jest zaznaczony i policzony 2 razy", wiersz(o, "Szybki Strzał")?.on && /2/.test(`${wiersz(o, "Szybki Strzał").v} ${wiersz(o, "Szybki Strzał").opis}`), wiersz(o, "Szybki Strzał"));
  const po = await oknoAtaku(gr, KUS, LUK);
  R.ok("e3 po ataku liczenie zaczyna się od nowa", !/[1-9]/.test(wiersz(po, TROFEUM)?.v ?? ""), wiersz(po, TROFEUM));
  await bezWalki(mg);
});

await krok("f Falująca Zasłona", async () => {
  await reset(mg, [ZAP]);
  await kosci(gr, ile(3)); const n = await ileW(gr);
  const z = await uzyj(gr, ZAP, { nazwa: "Falująca Zasłona" });
  if (z.brak) throw new Error("brak Falującej Zasłony: " + z.lista);
  await wyslijOkno(gr);
  const id = await az(() => gr.evaluate(([n, T]) => game.messages.contents.slice(n).find(m => m.getFlag(T, "karta"))?.id, [n, T]));
  await przycisk(gr, id, "Nałóż na siebie");
  const efekt = await az(() => mg.evaluate(n => game.actors.getName(n).items.find(i => i.type === "efekt" && i.name.includes("Falująca Zasłona"))?.toObject().system ?? null, ZAP));
  R.ok("f1 „Nałóż na siebie” daje 3 kości Obrony za 3 sukcesy", (efekt?.efekty ?? []).some(e => e.rodzaj === "pula" && e.cel === "obrona" && e.wartosc === 3), efekt);
  const z2 = await system(ZAP, "zaslona");
  R.ok("f3 liczy się jak Zasłona, ale bez jej premii", z2.bezPremii && !z2.ile, z2);
  R.ok("f2 zużyta jest Akcja", (await stan(mg, ZAP)).A === 1, await stan(mg, ZAP));
  await li(gr, id).screenshot({ path: `${OUT}321-zaslona.png` });
});

await krok("sprzątanie", async () => {
  await bezWalki(mg);
  await mg.evaluate(async n => { for (const a of game.actors.filter(a => n.includes(a.name))) await a.delete(); }, [ZAP, KUS, BAS]);
});
await koniec();
