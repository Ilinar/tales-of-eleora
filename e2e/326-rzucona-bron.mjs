// Rzucona broń: rzut, obrona, „utkwiła w”, „Podnieś” z obrażeniami i Krwawieniem, cofnięcie, pudło, cios, Kość Heroizmu,
// Odruch Obronny, Odebranie, wybór z listy akcji, Skrzydła, „Zwróć” przy pełnych miejscach, wygląd przy ciemnym motywie.
// MG + Gracz, z mapą: node 326-rzucona-bron.mjs [wyrażenie kroku]. Rzut bez mapy: BEZMAPY=1 node 326-rzucona-bron.mjs (tylko krok „bez mapy”).
// Postacie „T24 Miotacz” i „T24 Cel” powstają na nowo.
import { start, utworz, scena, postaw, celuj, oknoAtaku, obrona, pytanie, przycisk, zListy, zaznacz, wiersz, reset, stan, czekaj, az, li, motyw, kontrast, kosci, ile, P, OUT } from "./pomoc-240.mjs";
import { menu } from "./pom.mjs";

const { R, mg, gr, krok: kazdy, koniec } = await start("326", { gracz: true });
const BEZMAPY = !!process.env.BEZMAPY;
const krok = (n, f) => BEZMAPY ? null : kazdy(n, f);
const N = P + "Miotacz", CEL = P + "Cel";
const SPECJALIZACJA = ["atuty", "Specjalizacja w Broni: Miotana"], KRWAWE = ["atuty", "Krwawe Wyrwanie"], ODEBRANIE = ["atuty", "Odebranie"], ODRUCH = ["atuty", "Odruch Obronny"];
const klik = l => l.first().evaluate(e => e.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true })));

async function karta(zakladka = "ekwipunek") {
  const id = await gr.evaluate(async n => { const a = game.actors.getName(n); await a.sheet.render(true); return a.sheet.id; }, N);
  const l = gr.locator(`[id="${id}"]`); await l.waitFor();
  await klik(l.locator(`[data-action=zakladka][data-zakladka=${zakladka}]`)); await czekaj(500);
  return l;
}
const bron = nazwa => gr.evaluate(([n, k]) => { const i = game.actors.getName(n).items.getName(k); return i ? { id: i.id, miejsce: i.system.miejsce, reka: i.system.zalozona, amunicja: i.system.amunicja, rzut: { ...i.system.rzut } } : null; }, [N, nazwa]);
const czekajNaBron = (nazwa, warunek) => az(async () => warunek(await bron(nazwa)), 8000);
const rzucona = (nazwa, s) => czekajNaBron(nazwa, b => b.miejsce === "rzucona" && b.rzut.stan === s);
const wReku = nazwa => czekajNaBron(nazwa, b => b.miejsce !== "rzucona" && b.reka);
/** Wiersz rzuconej broni na liście „Rzucone” danej zakładki. */
const naLiscie = async (nazwa, zakladka = "ekwipunek") => (await karta(zakladka)).locator("li[data-item-id]:has([data-action=rzeczPodnies])", { hasText: nazwa });
/** Kliknij przycisk przy rzuconej broni; zwraca id karty Dobycia. */
async function podnies(nazwa, akcja = "rzeczPodnies", zakladka = "ekwipunek") {
  const w = await naLiscie(nazwa, zakladka), n = await gr.evaluate(() => game.messages.size);
  await klik(w.locator(`[data-action=${akcja}]`));
  const id = await az(() => gr.evaluate(n => game.messages.contents.slice(n)[0]?.id, n), 8000);
  await czekaj(900); return id;
}
const tekst = async (p, id) => (await li(p, id).textContent()).replace(/\s+/g, " ");
const ilePrzyciskow = (p, id, t) => li(p, id).locator("button", { hasText: t }).count();
/** Postać gracza z bronią w ręku i cel; `items`: [pakiet, nazwa, pola systemu, inna nazwa]. */
async function przygotuj(items, { pancerz = false, odleglosc = 3, zrecznosc = 3 } = {}) {
  for (const p of [mg, gr]) await p.evaluate(async n => { await game.actors.getName(n)?.sheet?.close(); }, N);
  const brak = await utworz(mg, [{ name: N, gracz: true, atr: { zrecznosc }, system: { tworzenie: { zakonczone: true }, heroizm: { wartosc: 3 } },
    items: items.map(([pack, nazwa, system = {}, inna]) => [pack, nazwa, { ...(inna ? { name: inna } : {}), system: { ...(pack === "bron" ? { zalozona: true } : {}), ...system } }]) },
  { name: CEL, disp: -1, items: pancerz ? [["pancerze", "Kolczuga", { system: { zalozony: true } }]] : [] }]);
  R.ok("wszystkie wpisy są w kompendiach", !brak.length, brak);
  await az(() => gr.evaluate(([n, ile]) => game.actors.getName(n)?.items.size >= ile, [N, items.length])); await czekaj(500);
  if (BEZMAPY) return;
  await scena(mg, gr, [[N, 4, 4], [CEL, 4 + odleglosc, 4]]); await reset(mg, [N, CEL]); await czekaj(500);
}
/** Rzut bronią w cel; `sukcesy` kości na 6, potem obrona celu („brak”: bez reakcji). Zwraca id karty ataku. */
async function rzuc(nazwa, { sukcesy = 3, reakcja = "brak", ustaw = null } = {}) {
  await celuj(gr, CEL);
  const { id } = await oknoAtaku(gr, N, nazwa, { wyslij: true, kosc: ile(sukcesy), ustaw });
  if (reakcja) await obrona(mg, id, 0, reakcja, ile(1));
  return id;
}
const zrzut = async (nazwa, f) => {
  for (const m of ["dark", "light"]) { await motyw(gr, m); await czekaj(500); await (await f()).screenshot({ path: `${OUT}326-${nazwa}-${m}.png` }); }
  await motyw(gr, "dark"); await czekaj(400);
  const k = await kontrast(await f()); R.ok(`${nazwa}: kontrast w ciemnym motywie`, k.min >= 4.5, k);
  await motyw(gr, "light"); await czekaj(400);
};

await krok("a rzut, wyrwanie, cofnięcie", async () => {
  await przygotuj([["bron", "Nóż"], SPECJALIZACJA, KRWAWE], { pancerz: true });
  const id = await rzuc("Nóż", { reakcja: null });
  R.ok("a1 po rzucie broń jest rzucona i czeka na obronę", await rzucona("Nóż", "czeka"), await bron("Nóż"));
  await obrona(mg, id, 0, "brak");
  R.ok("a2 po trafieniu broń utkwiła w celu", await rzucona("Nóż", "utkwila"), await bron("Nóż"));
  R.ok("a3 Ekwipunek pisze, gdzie jest", (await (await naLiscie("Nóż")).first().textContent()).includes(`broń utkwiła w: ${CEL}`));
  R.ok("a4 Bitwa też", (await (await naLiscie("Nóż", "bitwa")).first().textContent()).includes(`broń utkwiła w: ${CEL}`));
  await zrzut("ekwipunek", () => karta("ekwipunek")); await zrzut("bitwa", () => karta("bitwa"));
  await postaw(mg, N, 6, 4); await czekaj(500);
  const przed = await stan(gr, N), dob = await podnies("Nóż");
  R.ok("a5 „Podnieś”: broń w ręku, jedna Reakcja mniej", await wReku("Nóż") && await az(async () => (await stan(gr, N)).R === przed.R - 1), [przed.R, (await stan(gr, N)).R]);
  R.ok("a6 karta ma „Zadaj obrażenia” i „Nałóż”", await ilePrzyciskow(gr, dob, "Zadaj obrażenia") === 1 && await ilePrzyciskow(gr, dob, "Nałóż") >= 1, await tekst(gr, dob));
  await zrzut("karta-dobycia", async () => li(gr, dob));
  const c0 = await stan(mg, CEL); await przycisk(gr, dob, "Zadaj obrażenia");
  R.ok("a7 1 obrażenie mimo Pancerza", c0.pancerz > 0 && await az(async () => (await stan(mg, CEL)).fiz === c0.fiz + 1), [c0, await stan(mg, CEL)]);
  R.ok("a8 przycisku już nie ma", await az(async () => await ilePrzyciskow(gr, dob, "Zadaj obrażenia") === 0));
  await celuj(gr, CEL); await przycisk(gr, dob, "Nałóż");
  R.ok("a9 cel krwawi", await az(async () => (await stan(mg, CEL)).stany.krwawienie >= 1, 8000), (await stan(mg, CEL)).stany);
  await li(gr, dob).locator('[data-cofnij="wyrwanie:0"]').dispatchEvent("contextmenu");
  R.ok("a10 prawy klik cofa obrażenia i przywraca przycisk", await az(async () => (await stan(mg, CEL)).fiz === c0.fiz && await ilePrzyciskow(gr, dob, "Zadaj obrażenia") === 1, 8000), await stan(mg, CEL));
});

await krok("b pudło", async () => {
  await przygotuj([["bron", "Nóż"], SPECJALIZACJA, KRWAWE]);
  await rzuc("Nóż", { sukcesy: 0, reakcja: "obrona" });
  R.ok("b1 broń leży przy celu", await rzucona("Nóż", "lezy") && (await (await naLiscie("Nóż")).first().textContent()).includes(`leży przy: ${CEL}`), await bron("Nóż"));
  const dob = await podnies("Nóż");
  R.ok("b2 podniesienie z ziemi nie daje obrażeń ani Krwawienia", await wReku("Nóż") && !await ilePrzyciskow(gr, dob, "Zadaj obrażenia") && !await ilePrzyciskow(gr, dob, "Nałóż"), await tekst(gr, dob));
});

await krok("c cios", async () => {
  await przygotuj([["bron", "Sztylet"]], { odleglosc: 1 });
  await celuj(gr, CEL); const o = await oknoAtaku(gr, N, "Sztylet"), w = wiersz(o, "Rzut");
  R.ok("c1 obok celu „Rzut” jest w oknie i nie jest zaznaczony", w && !w.on, o.wiersze);
  await rzuc("Sztylet"); await czekaj(800); const b = await bron("Sztylet");
  R.ok("c2 po ciosie broń zostaje w ręku", b.reka && b.miejsce !== "rzucona", b);
});

await krok("d Kość Heroizmu", async () => {
  await przygotuj([["bron", "Nóż"]]);
  const id = await rzuc("Nóż", { sukcesy: 0, reakcja: "obrona" });
  R.ok("d1 najpierw pudło", await rzucona("Nóż", "lezy"), await bron("Nóż"));
  await menu(gr, id, "Użyj Kości Heroizmu");
  R.ok("d2 po Kości Heroizmu broń utkwiła w celu", await rzucona("Nóż", "utkwila"), await bron("Nóż"));
});

await krok("e Odruch Obronny i Odebranie", async () => {
  await przygotuj([["bron", "Nóż"], SPECJALIZACJA, ODEBRANIE, ODRUCH]);
  await rzuc("Nóż"); await rzucona("Nóż", "utkwila");
  const s0 = await stan(gr, N), dob = await podnies("Nóż", "rzeczOdbierz");
  R.ok("e1 „Odebranie”: broń w ręku, Reakcja zostaje", await wReku("Nóż") && (await stan(gr, N)).R === s0.R, [s0, await stan(gr, N)]);
  R.ok("e2 karta ma Zasłonę i obrażenia", await ilePrzyciskow(gr, dob, "Odruch Obronny") === 1 && await ilePrzyciskow(gr, dob, "Zadaj obrażenia") === 1, await tekst(gr, dob));
  await przycisk(gr, dob, "Odruch Obronny");
  const s1 = await stan(gr, N);
  R.ok("e3 Zasłona działa raz i jest darmowa", await az(async () => (await tekst(gr, dob)).includes("Zasłona użyta") && !await ilePrzyciskow(gr, dob, "Odruch Obronny")) && s1.A === s0.A && s1.R === s0.R, [s0, s1]);
});

await krok("f wybór z listy akcji", async () => {
  await przygotuj([["bron", "Nóż", { miejsce: "rzucona", zalozona: false }], ["bron", "Sztylet", { miejsce: "rzucona", zalozona: false }], SPECJALIZACJA]);
  const s0 = await stan(gr, N), z = await zListy(gr, N, "Dobycie broni miotanej"); R.ok("f1 pozycja jest na liście", !z.brak, z);
  const o = pytanie(gr); await o.waitFor(); const t = await o.innerText();
  R.ok("f2 okno pyta, którą broń podnosisz", t.includes("Nóż") && t.includes("Sztylet"), t);
  await o.locator("label", { hasText: "Sztylet" }).locator("input").check(); await o.locator("button[data-action=ok]").click();
  R.ok("f3 Sztylet w ręku, Nóż dalej leży, jedna Reakcja", await wReku("Sztylet") && (await bron("Nóż")).miejsce === "rzucona" && await az(async () => (await stan(gr, N)).R === s0.R - 1), await stan(gr, N));
});

await krok("g Skrzydła", async () => {
  // Mazari z Drogą Sokoła na 10. poziomie.
  await przygotuj([["bron", "Nóż"], ["bron", "Sztylet"], ["bron", "Oszczep", { amunicja: 3 }], ["bron", "Szabla"], ["archetypy", "Alchemik", { poziom: 10 }], ["archetypy", "Mazari", { poziom: 10, droga: "Sokół" }]], { zrecznosc: 12 });
  await celuj(gr, CEL); const o = await oknoAtaku(gr, N, "Nóż");
  R.ok("g1 okno ma niezaznaczony Sztylet i Oszczep, a Szabli nie ma", wiersz(o, "Sztylet")?.on === false && wiersz(o, "Oszczep")?.on === false && !wiersz(o, "Szabla"), o.wiersze);
  let roznica = null;
  const id = await rzuc("Nóż", { sukcesy: 5, ustaw: async l => {
    const suma = async () => Number(await l.locator("[data-suma]").first().textContent()), s = await suma();
    await zaznacz(l, "Sztylet"); roznica = await suma() - s;
    await l.locator("tr", { hasText: "Oszczep" }).locator("input.ile").fill("2"); await zaznacz(l, "Oszczep");
    for (const m of ["dark", "light"]) { await motyw(gr, m); await czekaj(500); await l.screenshot({ path: `${OUT}326-okno-ataku-${m}.png` }); }
  } });
  R.ok("g2 druga broń to 2 kości mniej", roznica === -2, roznica);
  R.ok("g3 obie bronie utkwiły w celu", await rzucona("Nóż", "utkwila") && await rzucona("Sztylet", "utkwila"), [await bron("Nóż"), await bron("Sztylet")]);
  R.ok("g4 z Oszczepów ubyły 2 sztuki", await czekajNaBron("Oszczep", b => b.amunicja === 1 && b.reka), await bron("Oszczep"));
  const t = await tekst(gr, id); R.ok("g5 karta podaje nazwy broni", /Kolejna broń: Sztylet/.test(t) && /Kolejna broń: Oszczep/.test(t), t);
  await zrzut("karta-ataku", async () => li(gr, id));
});

await krok("h Zwróć przy pełnych miejscach", async () => {
  await przygotuj([["bron", "Szabla", { zalozona: false }], ["bron", "Miecz", { zalozona: false }], ["bron", "Sztylet", { zalozona: false }], ["bron", "Nóż", { miejsce: "rzucona", zalozona: false }]]);
  const s0 = await stan(gr, N); await klik((await naLiscie("Nóż")).locator("[data-action=rzeczZwroc]"));
  R.ok("h1 broń wraca do Uzbrojenia, ale nie do ręki", await czekajNaBron("Nóż", b => b.miejsce === "uzbrojenie" && !b.reka), await bron("Nóż"));
  await czekaj(500); const ponad = await (await karta()).locator("[data-ramka-miejsca=uzbrojenie] .ponad li .nazwa").allInnerTexts();
  R.ok("h2 stoi na liście „Ponad limit”", ponad.length === 1 && ponad[0].trim() === "Nóż", ponad);
  R.ok("h3 Reakcja zostaje", (await stan(gr, N)).R === s0.R);
});

await krok("j broń z kilkoma sztukami", async () => {
  await przygotuj([["bron", "Nóż", { amunicja: 2 }]], { odleglosc: 1 });
  const id = await rzuc("Nóż");
  R.ok("j1 cios nie zabiera sztuki i karta o niej nie pisze", (await bron("Nóż")).amunicja === 2 && !(await tekst(gr, id)).includes("Pozostała amunicja"), [await bron("Nóż"), await tekst(gr, id)]);
  const id2 = await rzuc("Nóż", { ustaw: l => zaznacz(l, "Rzut") });
  R.ok("j2 rzut zabiera sztukę", await czekajNaBron("Nóż", b => b.amunicja === 1 && b.reka) && /Pozostała amunicja: 1/.test(await tekst(gr, id2)), [await bron("Nóż"), await tekst(gr, id2)]);
  await rzuc("Nóż", { ustaw: l => zaznacz(l, "Rzut") });
  R.ok("j3 po ostatniej sztuce broń nie jest w ręku ani na liście „Rzucone”", await czekajNaBron("Nóż", b => b.amunicja === 0 && !b.reka && b.miejsce !== "rzucona"), await bron("Nóż"));
});

await krok("k podwójny klik na liście akcji", async () => {
  await przygotuj([["bron", "Nóż", { miejsce: "rzucona", zalozona: false }], SPECJALIZACJA]);
  const s0 = await stan(gr, N), n = await gr.evaluate(() => game.messages.size);
  await zListy(gr, N, "Dobycie broni miotanej", { klik: false });
  // Trzy kliki co 200 ms: także taki, który trafia tuż po zapisaniu podniesienia.
  R.ok("k0 przycisk jest na liście", await gr.evaluate(async n => {
    const b = () => [...game.actors.getName(n).sheet.element.querySelectorAll(".ramka.zdolnosci button[data-akcja=zdolnosc]")].find(b => b.textContent.includes("Dobycie broni miotanej"));
    const jest = !!b();
    for (let i = 0; i < 3; i++) { b()?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true })); await new Promise(r => setTimeout(r, 200)); }
    return jest;
  }, N));
  await wReku("Nóż"); await czekaj(1500);
  const s1 = await stan(gr, N), ile2 = await gr.evaluate(() => game.messages.size) - n;
  R.ok("k1 jedna Reakcja i jedna karta", s1.R === s0.R - 1 && ile2 === 1 && await wReku("Nóż"), [s0, s1, ile2]);
});

if (BEZMAPY) await kazdy("bez mapy", async () => {
  await przygotuj([["bron", "Nóż"]]);
  await oknoAtaku(gr, N, "Nóż", { wyslij: true, kosc: ile(3), ustaw: o => zaznacz(o, "Rzut") });
  R.ok("i1 broń leży na ziemi", await rzucona("Nóż", "lezy") && (await (await naLiscie("Nóż")).first().textContent()).includes("leży na ziemi"), await bron("Nóż"));
  await podnies("Nóż"); R.ok("i2 „Podnieś” działa bez mapy", await wReku("Nóż"), await bron("Nóż"));
});

await kazdy("sprzątanie", async () => {
  for (const p of [mg, gr]) { await motyw(p, "light"); await kosci(p, []); }
  await mg.evaluate(async n => { for (const a of game.actors.filter(a => n.includes(a.name))) await a.delete(); }, [N, CEL]);
});
await koniec();
