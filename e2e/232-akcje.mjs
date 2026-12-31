// Suite 232: stage 1.2 (actions and reactions in combat memory) and 1.3 (who knocked down), plus Czarna Szabla check.
// Run: node straznik.mjs "232::232-akcje.mjs [step regex]"
import { start, utworz, scena, postaw, przesun, walka, bezWalki, nastepna, reset, ileW, wiad, czekajWiad, stan, celuj, uzyj, zListy,
  oknoAtaku, wiersz, pamiec, okno, pytanie, zamknijOknoTestu, kosci, czekaj, az, T, MOD, P, S, przycisk } from "./pomoc-230.mjs";

const { R, mg, krok, koniec } = await start("232");
const AWA = P + "Awanturnik", ZAW = P + "Zawadiaka", ZWI = P + "Zwiadowca", GWA = P + "Gwardzista", LOW = P + "Łowca", NAD = P + "Nerwus",
  WROG = P + "Wróg", JEZ = P + "Jeździec";
const WSZYSCY = [AWA, ZAW, ZWI, GWA, LOW, NAD, WROG, JEZ];
const arch = (a, t, poziom) => [["archetypy", a, {}, "archetyp"], ["archetypy", t, { system: { poziom } }, "typ"]];
const bron = (n, zal = true) => ["bron", n, { system: { zalozona: zal } }];

/** Everyone in a row far away, then the listed [name, x, y]; combat with the given order. */
async function uklad(lista, kolej) {
  await bezWalki(mg);
  let i = 0;
  for (const n of WSZYSCY) if (!lista.some(l => l[0] === n)) await postaw(mg, n, 2 + 2 * i++, 10);
  for (const [n, x, y] of lista) await postaw(mg, n, x, y);
  await reset(mg, WSZYSCY);
  await czekaj(400);
  if (kolej) return walka(mg, kolej.map((n, j) => [n, 30 - j]));
}

await krok("przygotuj", async () => {
  const brak = await utworz(mg, [
    { name: AWA, items: [...arch("Łotr", "Awanturnik", 10), bron("Sztylet", false)] },
    { name: ZAW, items: [...arch("Łotr", "Zawadiaka", 6), bron("Sztylet")] },
    { name: ZWI, items: [...arch("Strzelec", "Zwiadowca", 1), bron("Łuk Krótki")] },
    { name: GWA, items: [...arch("Wojownik", "Gwardzista", 2), bron("Szabla")] },
    { name: LOW, items: [...arch("Strzelec", "Łowca", 10), bron("Łuk Krótki")] },
    { name: NAD, items: [["atuty", "Nadpobudliwość"], bron("Sztylet")] },
    { name: WROG, typ: "bn", disp: -1, items: [bron("Czarna Szabla")] },
    { name: JEZ, typ: "bn", disp: -1, items: [bron("Szabla")] }
  ]);
  R.ok("przygotowanie: wszystkie wpisy w kompendiach", !brak.length, brak);
  await scena(mg, null, WSZYSCY.map((n, i) => [n, 2 + 2 * i, 10]));
});

await krok("Czarna Szabla: przeciwnik bez konia (bn, pula 0)", async () => {
  await uklad([[WROG, 5, 5], [AWA, 6, 5]], [WROG, AWA]);
  await celuj(mg, AWA);
  const o = await oknoAtaku(mg, WROG, "Czarna Szabla");
  const w = wiersz(o, "Kawaleryjska");
  R.info("okno Czarnej Szabli: " + JSON.stringify({ suma: o.suma, wiersze: o.wiersze.map(x => `${x.n}:${x.v}:${x.on}`) }));
  R.ok("Czarna Szabla: pozycja „Kawaleryjska walcząc pieszo −5” nie jest zaznaczona sama (nic nie wie, czy postać jest na koniu)",
    w && !w.on, w ?? o.wiersze.map(x => x.n));
});

await krok("Płynny Ruch: pozycja podświetla się po Dobyciu i gaśnie po użyciu", async () => {
  await uklad([[AWA, 5, 5], [WROG, 6, 5]], [AWA, WROG]);
  const lista = await zListy(mg, AWA, "Płynny Ruch", { klik: false });
  const nazwa = lista.brak ? (lista.wszystkie.find(x => /Płynny Ruch|Atak Okazyjny/.test(x)) ?? null) : lista.tekst;
  const przed = lista.brak ? (nazwa ? await zListy(mg, AWA, nazwa, { klik: false }) : null) : lista;
  R.info("Płynny Ruch na liście: " + JSON.stringify(przed ?? lista.wszystkie));
  R.ok("Płynny Ruch: przed Dobyciem pozycja nie jest podświetlona", przed && !przed.wlaczona, przed);
  const u = await uzyj(mg, AWA, { wywolanie: "dobycie" });
  if (u.brak) throw new Error("brak Dobycia: " + u.lista.join(", "));
  const d = pytanie(mg);
  if (await d.waitFor({ timeout: 5000 }).then(() => true).catch(() => false)) {
    R.info("okno Dobycia: " + (await d.innerText()).replace(/\s+/g, " ").slice(0, 200));
    await d.locator("input[type=checkbox]").first().check().catch(() => {});
    await d.locator("button[data-action=ok], footer button").first().click();
  }
  await mg.evaluate(() => window.__uzycie); await czekaj(800);
  const zal = await mg.evaluate(n => game.actors.getName(n).items.getName("Sztylet").system.zalozona, AWA);
  const po = await zListy(mg, AWA, przed?.tekst ?? "Płynny Ruch", { klik: false });
  R.ok("Dobycie: Sztylet trafia do ręki", zal === true, { zal });
  R.ok("Płynny Ruch: po Dobyciu pozycja jest podświetlona („Warunek spełniony”)", po.wlaczona === true, po);
  await celuj(mg, WROG);
  await zListy(mg, AWA, przed?.tekst ?? "Płynny Ruch", { klik: true });
  const o = okno(mg);
  if (await o.waitFor({ timeout: 5000 }).then(() => true).catch(() => false)) {
    await kosci(mg, [1, 1, 1, 1, 1, 1]);
    await o.locator("button[data-action=ok]").click(); await czekaj(1200);
  }
  const po2 = await zListy(mg, AWA, przed?.tekst ?? "Płynny Ruch", { klik: false });
  R.ok("Płynny Ruch: po użyciu pozycja gaśnie (warunek zużyty)", po2.wlaczona === false, po2);
});

await krok("Mignięcie: zapis jako Unik w pamięci walki", async () => {
  await uklad([[ZAW, 5, 5], [WROG, 6, 5]], [WROG, ZAW]);
  const u = await uzyj(mg, ZAW, { nazwa: "Mignięcie" });
  if (u.brak) throw new Error("brak Mignięcia: " + u.lista.join(", "));
  await mg.evaluate(() => window.__uzycie); await czekaj(800);
  const p = await pamiec(mg, ZAW, [["unik", "runda"]]);
  const s = await stan(mg, ZAW);
  R.ok("Mignięcie: w pamięci walki jest Unik w tej rundzie, Reakcja nie zużyta", p.liczniki["unik/runda"] === 1 && s.R === 1, { ...p.liczniki, R: s.R, koszt: u.koszt });
});

await krok("Nadpobudliwość: druga taka sama akcja z rzędu ma zaznaczoną karę", async () => {
  await uklad([[NAD, 5, 5], [WROG, 6, 5]], [NAD, WROG]);
  await celuj(mg, WROG);
  const o1 = await oknoAtaku(mg, NAD, "Sztylet", { wyslij: true, kosc: [1, 1, 1, 1, 1, 1] });
  const w1 = wiersz(o1, "Nadpobudliwość");
  const o2 = await oknoAtaku(mg, NAD, "Sztylet");
  const w2 = wiersz(o2, "Nadpobudliwość");
  R.ok("Nadpobudliwość: pierwszy atak bez zaznaczonej kary, drugi atak z rzędu z zaznaczoną", (!w1 || !w1.on) && w2?.on === true, { w1, w2, wiersze: o2.wiersze.map(x => `${x.n}:${x.on}`) });
});

await krok("Zawsze w ruchu: metry z całej rundy w oknie ataku", async () => {
  await uklad([[ZWI, 2, 3], [WROG, 12, 3], [GWA, 2, 7]], [ZWI, GWA, WROG]);
  await przesun(mg, ZWI, [5, 3]);
  await nastepna(mg); // GWA's turn, same round
  await przesun(mg, ZWI, [8, 3]);
  const p = await pamiec(mg, ZWI);
  await celuj(mg, WROG);
  const o = await oknoAtaku(mg, ZWI, "Łuk Krótki");
  const w = wiersz(o, "Zawsze w ruchu");
  R.ok("Zawsze w ruchu: 6 m w dwóch turach tej rundy → 2 kości", w && Number(w.v) === 2, { w, metry: p.pamiec?.ostatnie ?? p.pamiec, wiersze: o.wiersze.map(x => `${x.n}:${x.v}:${x.on}`) });
});

await krok("Wojskowe Przygotowanie i Mam cię!: wejście w zasięg daje kartę Ataku Okazyjnego", async () => {
  await uklad([[GWA, 5, 5], [JEZ, 9, 5]], [GWA, JEZ]);
  const u = await uzyj(mg, GWA, { nazwa: "Przygotowanie" });
  if (u.brak) throw new Error("brak Przygotowania: " + u.lista.filter(x => /Przygot/.test(x)).join(", "));
  await mg.evaluate(() => window.__uzycie); await czekaj(800);
  await nastepna(mg);
  const n0 = await ileW(mg);
  await przesun(mg, JEZ, [7, 5], [6, 5]);
  const k = await czekajWiad(mg, n0, /Atak Okazyjn|Mam cię|Wojskowe Przygotowanie/, 6000);
  const przyc = k ? await mg.evaluate(id => [...document.querySelectorAll(`.chat-log li[data-message-id="${id}"] button`)].map(b => b.textContent.trim()), k.id) : [];
  R.ok("Mam cię!: przeciwnik wchodzi w zasięg Szabli po Przygotowaniu: karta z przyciskiem Ataku Okazyjnego", !!k && przyc.some(b => /Atak Okazyjny/.test(b)),
    k ? { t: k.t.slice(0, 300), przyc } : (await wiad(mg, n0)).map(m => m.t.slice(0, 150)));
});

await krok("Łowy: Powalenie przeciwnika w rundzie wpisuje się w pozycję Łowy", async () => {
  await uklad([[LOW, 3, 5], [WROG, 9, 5], [JEZ, 9, 7]], [LOW, WROG, JEZ]);
  await celuj(mg, WROG);
  const o0 = await oknoAtaku(mg, LOW, "Łuk Krótki");
  const w0 = wiersz(o0, "Łowy");
  for (const n of [WROG, JEZ]) await mg.evaluate(async n => { const a = canvas.tokens.placeables.find(t => t.name === n).actor; await a.toggleStatusEffect("powalenie", { active: true }); }, n);
  await czekaj(1200);
  const p = await pamiec(mg, LOW, [["powalony@", "runda"]]);
  const o = await oknoAtaku(mg, LOW, "Łuk Krótki");
  const w = wiersz(o, "Łowy");
  R.ok("Łowy: przed Powaleniem 0, po Powaleniu dwóch przeciwników pozycja liczy 2 (+4 obrażenia)", (!w0 || Number(w0.v) === 0) && /\+4 obrażenia/.test(w?.v ?? ""),
    { w0, w, wiersze: o.wiersze.map(x => `${x.n}:${x.v}:${x.on}`) });
});

await krok("sprzątanie", async () => { await bezWalki(mg); });
await koniec();
