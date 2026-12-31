// Zasady zmienione na stronie: Uraza z Obelgi, dwa takie same Okrzyki, znaczniki Inspiracji i Osłabienia, Przerażenie,
// Oprawca (Pognębienie, Rozjuszenie, Rzeźnia), Wieczny Sztandar, Specjalizacja w Broni Uniwersalnej i Kołczan.
// MG + Gracz, z mapą: node 322-zasady.mjs [wyrażenie kroku]. Postacie „T24 Oprawca”, „T24 Chorąży” i inne powstają na nowo.
import { start, utworz, scena, celuj, oknoAtaku, obrona, uzyj, okno, wyslijOkno, przycisk, przesun, walka, bezWalki, nastepna, doTury, reset, stan,
  ileW, wiad, czekajWiad, kosci, czekaj, az, li, ile, P, OUT, T, MOD, zamknijOknoTestu, odczytOkna, zaznacz } from "./pomoc-240.mjs";

const { R, mg, gr, krok, koniec } = await start("322", { gracz: true });
const OPR = P + "Oprawca", CHO = P + "Chorąży", SOJ = P + "Druh", WRO = P + "Wróg", WR2 = P + "Wróg 2";
const WSZYSCY = [OPR, CHO, SOJ, WRO, WR2], MIECZ = "Miecz", SPEC = "Specjalizacja w Broni: Uniwersalna";
const typ = (n, poziom) => [["archetypy", "Herold", {}, "archetyp"], ["archetypy", n, { system: { poziom } }, "typ"]];
const wiersz = (o, n) => o.wiersze.find(w => w.n.includes(n));
const opis = o => o.wiersze.map(w => `${w.n}=${w.v}${w.on ? "✓" : ""}`);
const ustaw = (n, id, poziom) => mg.evaluate(([n, id, p]) => game.actors.getName(n).ustawStan(id, p), [n, id, poziom]);

/** Rzuca Okrzyk przez okno (gracz), cel odpowiada Hartem bez sukcesów; zwraca id karty i odczyt okna. */
async function okrzyk(n, nazwa, sukcesy, { spor = true, ustawOkno = null } = {}) {
  await kosci(gr, ile(sukcesy)); const n0 = await ileW(gr);
  await gr.evaluate(async ([n, o, MOD]) => { const { rzutOkrzyku } = await import(MOD + "walka/magia.mjs"); const a = game.actors.getName(n); rzutOkrzyku(a, a.items.getName(o)); }, [n, nazwa, MOD]);
  await okno(gr).waitFor({ timeout: 10000 }); await czekaj(400);
  const odczyt = await odczytOkna(okno(gr));
  await wyslijOkno(gr, ustawOkno);
  const id = await az(() => gr.evaluate(([n0, T]) => game.messages.contents.slice(n0).find(m => m.getFlag(T, "karta"))?.id, [n0, T]), 8000);
  if (spor) {
    await kosci(mg, ile(0));
    await li(mg, id).locator("[data-akcja=spor]").first().evaluate(b => b.click());
    await okno(mg).waitFor({ timeout: 8000 }); await wyslijOknoBezCzatu();
  }
  return { id, odczyt };
}
/** Odpowiedź w teście spornym dopisuje się do karty, więc nowej wiadomości nie ma. */
async function wyslijOknoBezCzatu() { await czekaj(300); await okno(mg).locator("button[data-action=ok]").click(); await czekaj(1200); }
const naloz = (id, n) => przycisk(gr, id, `Nałóż: ${n}`);

await krok("przygotuj", async () => {
  await bezWalki(mg).catch(() => {});
  const brak = await utworz(mg, [
    { name: OPR, gracz: true, items: [...typ("Oprawca", 10), ["okrzyki", "Obelga"], ["okrzyki", "Groźba"], ["bron", MIECZ, { system: { zalozona: true } }]], system: { umiejetnosci: { blef: { poziom: 2 }, zastraszanie: { poziom: 2 } } } },
    { name: CHO, gracz: true, items: [...typ("Chorąży", 9), ["okrzyki", "Otucha"]] },
    { name: SOJ, gracz: true, items: [["atuty", SPEC], ["przedmioty", "Kołczan"]], atr: { sila: 4, zrecznosc: 2 } },
    { name: WRO, disp: -1, items: [["bron", MIECZ, { system: { zalozona: true } }]] },
    { name: WR2, disp: -1 }
  ]);
  R.ok("wszystkie wpisy są w kompendiach", !brak.length, brak);
  await scena(mg, gr, [[OPR, 4, 4], [WRO, 5, 4], [WR2, 9, 8], [SOJ, 5, 5], [CHO, 7, 4]]);
});

await krok("a Obelga i Uraza", async () => {
  await reset(mg, WSZYSCY); await celuj(gr, WRO);
  const { id } = await okrzyk(OPR, "Obelga", 3);
  await naloz(id, WRO);
  R.ok("a1 „Nałóż” daje Urazę, nie Szał", await az(async () => { const s = (await stan(mg, WRO)).stany; return s.uraza && !s.szal; }), (await stan(mg, WRO)).stany);
  await celuj(mg, OPR); const naMnie = await oknoAtaku(mg, WRO, MIECZ);
  await celuj(mg, SOJ); const naInnego = await oknoAtaku(mg, WRO, MIECZ);
  R.ok("a2 atak na Oprawcę bez kary Urazy", wiersz(naMnie, "Uraza") && !wiersz(naMnie, "Uraza").on, opis(naMnie));
  R.ok("a3 atak na kogoś innego ma zaznaczoną Urazę i karę z Obelgi", wiersz(naInnego, "Uraza")?.on && naInnego.wiersze.some(w => w.n.includes("Obelga") && w.on), opis(naInnego));
});

await krok("b dwa takie same Okrzyki", async () => {
  await reset(mg, WSZYSCY); await celuj(gr, WRO);
  const mocny = await okrzyk(OPR, "Obelga", 6); await naloz(mocny.id, WRO);
  await celuj(gr, WRO); const n = await ileW(gr);
  const slaby = await okrzyk(OPR, "Obelga", 3); await naloz(slaby.id, WRO);
  await czekaj(800);
  const e = (await stan(mg, WRO)).efekty.filter(x => /Obelga/.test(x.n));
  R.ok("b1 na postaci zostaje jeden efekt Obelgi", e.length === 1, e);
  R.info("czat: " + (await wiad(gr, n)).map(m => m.t.slice(0, 140)).join(" | "));
});

await krok("c znaczniki Inspiracji i Osłabienia", async () => {
  await reset(mg, WSZYSCY); await walka(mg, [[SOJ, 30], [WRO, 10]]);
  await ustaw(SOJ, "inspiracja", 3); await celuj(gr, WRO);
  const o = await oknoAtaku(gr, SOJ, null, { wyslij: true, kosc: ile(2) });
  R.ok("c1 trzy znaczniki to 3 kości", /3/.test(wiersz(o, "Inspiracja")?.v ?? "") && wiersz(o, "Inspiracja").on, opis(o));
  R.ok("c2 po teście zostają 2", await az(async () => (await stan(mg, SOJ)).stany.inspiracja === 2), (await stan(mg, SOJ)).stany);
  await ustaw(SOJ, "oslabienie", 1); await nastepna(mg);
  R.ok("c3 na końcu tury znikają oba", await az(async () => { const s = (await stan(mg, SOJ)).stany; return !s.inspiracja && !s.oslabienie; }), (await stan(mg, SOJ)).stany);
  await bezWalki(mg);
});

await krok("d Groźba i Przerażenie", async () => {
  await reset(mg, WSZYSCY); await walka(mg, [[OPR, 30], [WRO, 10]]);
  const ruch = () => mg.evaluate(n => game.actors.getName(n).system.ruch.wartosc, WRO), przed = await ruch();
  await celuj(gr, WRO); const { id } = await okrzyk(OPR, "Groźba", 3); await naloz(id, WRO);
  R.ok("d1 Groźba zmniejsza Ruch o 1", await az(async () => await ruch() === przed - 1), { przed, po: await ruch() });
  const n = await ileW(mg); await doTury(mg, WRO);
  R.ok("d2 tura obok źródła przypomina o Odskoku", !!await czekajWiad(mg, n, /Odskok/), (await wiad(mg, n)).map(m => m.t.slice(0, 140)));
  const w = await uzyj(mg, WRO, { wywolanie: "wyzwolenie", wariant: "hart" });
  await okno(mg).waitFor({ timeout: 8000 }); await czekaj(300);
  const tr = await okno(mg).locator("input[name=trudnosc]").inputValue().catch(() => "?");
  R.ok("d3 Wyzwolenie Hartem ma Trudność 2", tr === "2", { tr, w });
  await zamknijOknoTestu(mg); await bezWalki(mg);
});

await krok("e Oprawca", async () => {
  await reset(mg, WSZYSCY); await walka(mg, [[OPR, 30], [WRO, 10]]); await celuj(gr, WRO);
  const a = await oknoAtaku(gr, OPR, MIECZ, { wyslij: true, kosc: ile(3) });
  await obrona(mg, a.id, 0, "brak"); await przycisk(mg, a.id, "Zadaj"); await celuj(gr, WRO);
  const n = await ileW(gr);
  const { id, odczyt } = await okrzyk(OPR, "Obelga", 3);
  R.ok("e1 okno Okrzyku ma zaznaczone Rozjuszenie z jednym trafieniem", wiersz(odczyt, "Rozjuszenie")?.on, opis(odczyt));
  await naloz(id, WRO);
  const k = await az(async () => (await wiad(gr, n)).find(m => /Pognębienie/.test(m.t)), 8000);
  R.ok("e2 po „Nałóż” jest karta Pognębienia", !!k, (await wiad(gr, n)).map(m => m.t.slice(0, 140)));
  if (!k) return bezWalki(mg);
  await li(gr, k.id).screenshot({ path: `${OUT}322-pognebienie.png` });
  const przed = (await stan(gr, OPR)).R;
  await li(gr, k.id).locator("button").first().evaluate(b => b.click()); await kosci(gr, ile(3)); await wyslijOkno(gr);
  R.ok("e3 Rzeźnia: pierwsze Pognębienie nie zużywa Reakcji", (await stan(gr, OPR)).R === przed, { przed, po: (await stan(gr, OPR)).R });
  await bezWalki(mg);
});

await krok("f Wieczny Sztandar", async () => {
  await reset(mg, WSZYSCY); await przesun(mg, SOJ, [7, 5]);
  await walka(mg, [[CHO, 30], [WRO, 10]]);
  await uzyj(gr, CHO, { wywolanie: "przygotowanie" }); await czekaj(1200);
  await celuj(gr); const { id } = await okrzyk(CHO, "Otucha", 3, { spor: false, ustawOkno: o => zaznacz(o, "Na Sztandar") });
  R.info("karta: " + (await wiad(gr, 0)).find(m => m.id === id)?.przyciski.join(" | "));
  const n = await ileW(mg); await nastepna(mg); await doTury(mg, CHO);
  const k = await czekajWiad(mg, n, /Wieczny Sztandar/);
  R.ok("f1 na początku następnej tury Okrzyk wraca z „Nałóż” dla Druha", k?.przyciski.some(b => b.includes(SOJ)), k ?? (await wiad(mg, n)).map(m => m.t.slice(0, 140)));
  if (k) await li(mg, k.id).screenshot({ path: `${OUT}322-sztandar.png` });
  const n2 = await ileW(mg); await nastepna(mg); await doTury(mg, CHO);
  R.ok("f2 wraca tylko raz", !(await wiad(mg, n2)).some(m => /Wieczny Sztandar/.test(m.t)));
  await bezWalki(mg);
});

await krok("g Specjalizacja i Kołczan", async () => {
  await reset(mg, WSZYSCY);
  await mg.evaluate(async n => { const a = game.actors.getName(n); await a.createEmbeddedDocuments("Item", [{ name: "Broń Próbna", type: "bron", system: { zalozona: true, rodzaje: ["uniwersalna"], umiejetnosc: "bronLekka", obrazenia: 2 } }]); }, SOJ);
  await celuj(gr, WRO); const o = await oknoAtaku(gr, SOJ, "Broń Próbna");
  R.ok("g1 broń Uniwersalna jako Lekka dodaje Siłę (4)", /4/.test(wiersz(o, "Uniwersalna")?.v ?? "") || o.wiersze.some(w => w.n.includes("Specjalizacja") && /4/.test(w.v) && w.on), opis(o));
  R.ok("g2 Kołczan jest na karcie", await mg.evaluate(n => !!game.actors.getName(n).items.getName("Kołczan"), SOJ));
});

await krok("sprzątanie", async () => {
  await bezWalki(mg);
  await mg.evaluate(async n => { for (const s of game.scenes) await s.deleteEmbeddedDocuments("Region", s.regions.filter(r => r.name?.includes("Sztandar")).map(r => r.id)); for (const a of game.actors.filter(a => n.includes(a.name))) await a.delete(); }, WSZYSCY);
});
await koniec();
