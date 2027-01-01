// Uwagi z testów wersji 0.16: klik w wiersz okna testu, pozycje bez pola liczby, „Skąd te obrażenia”, rozwijane wpisy PD,
// Celowanie na karcie bestii i przeciąganie przedmiotów do schowka.
// MG + Gracz, z mapą: node 320-wygoda.mjs [wyrażenie kroku]. Postacie „T24 Łucznik” i „T24 Wilk” powstają na nowo.
import { start, utworz, scena, celuj, oknoAtaku, okno, obrona, uzyj, walka, zamknijOknoTestu, czekaj, az, li, motyw, kontrast, ile, P, OUT } from "./pomoc-240.mjs";

const { R, mg, gr, krok, koniec } = await start("320", { gracz: true });
const LUK = P + "Łucznik", WILK = P + "Wilk", TROFEUM = "Trofeum z Niedźwiedzia";
/** Trofeum liczy Reakcje Bojowe od ostatniego ataku, więc przed atakiem postać używa jednej w walce. */
async function reakcjaBojowa() {
  const { id } = await walka(mg, [[LUK, 30], [WILK, 10]]);
  await az(() => gr.evaluate(([id, n]) => game.combats.get(id)?.started && game.actors.getName(n).idWalki === id, [id, LUK]));
  // Naładowanego łuku nie da się przeładować, więc ta reakcja by się nie liczyła.
  await mg.evaluate(async n => { const a = game.actors.getName(n); await a.update({ "system.reakcje.wartosc": 1 }); await a.items.getName("Łuk Krótki").update({ "system.naladowanie": 0 }); }, LUK);
  const n0 = await gr.evaluate(() => game.messages.size), z = await uzyj(gr, LUK, { nazwa: "Szybkie Przeładowanie", szybki: true }); if (z.brak) throw new Error("brak Szybkiego Przeładowania: " + z.lista);
  await az(() => gr.evaluate(n => game.messages.size > n, n0)); await czekaj(900);
}
const klik = l => l.first().evaluate(e => e.click());
const system = (n, sciezka) => mg.evaluate(([n, s]) => foundry.utils.deepClone(foundry.utils.getProperty(game.actors.getName(n).system, s)), [n, sciezka]);

async function karta(p, n, zakladka = null) {
  const id = await p.evaluate(async n => { const a = game.actors.getName(n); await a.sheet.render(true); return a.sheet.id; }, n);
  const l = p.locator(`[id="${id}"]`); await l.waitFor();
  if (zakladka) await klik(l.locator(`[data-action=zakladka][data-zakladka=${zakladka}]`));
  await czekaj(500);
  return l;
}

await krok("przygotuj", async () => {
  const brak = await utworz(mg, [
    { name: LUK, gracz: true, system: { pd: { start: 200, przychody: [{ nazwa: "Sesja 1", wartosc: 5, opis: "Pierwszy wiersz" }] } },
      items: [["bron", "Łuk Krótki", { system: { zalozona: true } }], ["przedmioty", TROFEUM]] },
    { name: WILK, bestia: "Wilk" }
  ]);
  R.ok("wszystkie wpisy są w kompendiach", !brak.length, brak);
  await scena(mg, gr, [[LUK, 4, 4], [WILK, 7, 4]]);
});

await krok("a okno testu", async () => {
  await reakcjaBojowa(); await celuj(gr, WILK);
  await gr.evaluate(n => { const a = game.actors.getName(n); game.eleora.atak.atakuj(a, a.items.getName("Łuk Krótki")); }, LUK);
  const o = okno(gr); await o.waitFor(); await czekaj(500);
  const w = o.locator("tr[data-wiersz]", { hasText: TROFEUM });
  R.ok("a1 trofeum: liczba reakcji zamiast pola kości, z napisem", await w.locator("input[type=number]").count() === 1 && await w.locator("input.ile").inputValue() === "1" && (await w.locator("td.wartosc").innerText()).trim() === "+1 obrażenie", await w.innerText());
  const pole = w.locator("input[type=checkbox]"), przed = await pole.isChecked();
  await w.locator("td.nazwa").click();
  R.ok("a2 klik w nazwę zaznacza pozycję", await pole.isChecked() === !przed);
  const kosci0 = o.locator("tr[data-wiersz]:not([hidden]):has(input[type=number])").first(), stan0 = await kosci0.locator("input[type=checkbox]").isChecked();
  await kosci0.locator("input[type=number]").click();
  R.ok("a3 klik w pole liczby nie zmienia zaznaczenia", await kosci0.locator("input[type=checkbox]").isChecked() === stan0);
  await motyw(gr, "dark"); await o.screenshot({ path: `${OUT}320-okno.png` });
  const k = await kontrast(o); R.ok("a4 kontrast okna w ciemnym motywie", k.min >= 4.5, k);
  await zamknijOknoTestu(gr);
});

await krok("b skąd obrażenia", async () => {
  await reakcjaBojowa(); await celuj(gr, WILK);
  const { id } = await oknoAtaku(gr, LUK, "Łuk Krótki", { wyslij: true, kosc: ile(6),
    ustaw: o => o.locator("tr[data-wiersz]", { hasText: TROFEUM }).locator("input[type=checkbox]").check() });
  await obrona(mg, id, 0, "brak");
  const d = li(gr, id).locator("details.skladniki"); await d.waitFor(); await d.locator("summary").click();
  const poz = await d.locator("li").evaluateAll(l => l.map(e => [...e.children].map(x => x.textContent.trim())));
  R.ok("b1 lista ma broń, Przebicia i trofeum", poz[0]?.[0] === "Broń" && poz[1]?.[0] === "Przebicia" && poz.some(x => x[0] === TROFEUM && x[1] === "+1"), poz);
  const suma = poz.reduce((a, x) => a + Number(x[1].replace("−", "-")), 0);
  const zadane = parseInt(await li(gr, id).locator("ul.obrazenia li strong").first().innerText(), 10);
  R.ok("b2 suma listy to obrażenia z karty", suma === zadane, { suma, zadane });
  await li(gr, id).screenshot({ path: `${OUT}320-karta.png` });
});

await krok("c wpisy PD", async () => {
  const l = await karta(gr, LUK, "pd"), d = () => l.locator(".zakladka-pd details.wpis-pd").first();
  await d().locator("summary").evaluate(e => { e.parentElement.open = true; });
  const t = d().locator("textarea"); await t.waitFor();
  await t.fill("Pierwszy wiersz\nDrugi wiersz"); await t.blur();
  const ok = await az(async () => (await system(LUK, "pd.przychody"))[0].opis === "Pierwszy wiersz\nDrugi wiersz");
  R.ok("c1 opis z kilku wierszy się zapisuje", ok, await system(LUK, "pd.przychody"));
  await czekaj(500);
  R.ok("c2 po zapisie wpis zostaje rozwinięty", await d().evaluate(e => e.open));
  const n = d().locator("summary input[type=text]"); await n.click(); await n.press("End"); await n.type(" i 2"); await n.blur();
  R.ok("c3 nazwę ze spacjami można wpisać w nagłówku", await az(async () => (await system(LUK, "pd.przychody"))[0].nazwa === "Sesja 1 i 2"), await system(LUK, "pd.przychody"));
  await n.fill("Sesja 2"); await n.press("Tab"); await gr.keyboard.press("Tab"); await czekaj(900);
  R.ok("c4 kursor zostaje w opisie po zapisie nazwy", await gr.evaluate(() => /przychody\.0\.opis$/.test(document.activeElement?.name ?? "")), await gr.evaluate(() => document.activeElement?.outerHTML.slice(0, 200)));
  await l.screenshot({ path: `${OUT}320-pd.png` });
});

await krok("d bestia celuje", async () => {
  await celuj(mg, LUK);
  let l = await karta(mg, WILK);
  await klik(l.locator(".celowanie button[data-akcja=celowanie]"));
  R.ok("d1 przycisk dodaje cel z poziomem 1", await az(async () => (await system(WILK, "walka.cele"))[0]?.poziom === 1), await system(WILK, "walka.cele"));
  l = await karta(mg, WILK);
  for (let i = 0; i < 4; i++) { await klik(l.locator(".celowanie [data-action=celPoziom][data-zmiana='1']")); await czekaj(400); }
  R.ok("d2 najwyżej 3", (await system(WILK, "walka.cele"))[0]?.poziom === 3, await system(WILK, "walka.cele"));
  await l.screenshot({ path: `${OUT}320-bestia.png` });
  await klik(l.locator(".celowanie button[data-akcja=wyczyscCele]"));
  R.ok("d3 „Wyczyść” usuwa cele", await az(async () => !(await system(WILK, "walka.cele")).length));
});

await krok("e schowek", async () => {
  const l = await karta(gr, LUK, "ekwipunek");
  const miejsce = () => mg.evaluate(([n, t]) => game.actors.getName(n).items.getName(t).system.miejsce, [LUK, TROFEUM]);
  const upusc = ramka => l.locator(`[data-ramka-miejsca=${ramka}]`).evaluate((el, uuid) => {
    const dt = new DataTransfer(); dt.setData("text/plain", JSON.stringify({ type: "Item", uuid }));
    for (const typ of ["dragover", "drop"]) el.dispatchEvent(new DragEvent(typ, { bubbles: true, cancelable: true, dataTransfer: dt }));
  }, uuid);
  const uuid = await gr.evaluate(([n, t]) => game.actors.getName(n).items.getName(t).uuid, [LUK, TROFEUM]);
  await upusc("schowek");
  R.ok("e1 ozdoba trafia do schowka", await az(async () => await miejsce() === "schowek"), await miejsce());
  await czekaj(500); await upusc("naSobie");
  R.ok("e2 i wraca na postać", await az(async () => ["ubior", "ozdoba"].includes(await miejsce())), await miejsce());
});

await krok("sprzątanie", async () => {
  for (const p of [mg, gr]) await motyw(p, "light");
  await mg.evaluate(async n => { for (const a of game.actors.filter(a => n.includes(a.name))) await a.delete(); }, [LUK, WILK]);
});
await koniec();
