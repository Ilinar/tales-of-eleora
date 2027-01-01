// Uwagi testera po 0.17.0: „Liczba Wzmocnień” ze strzałkami, koszt wykupionych poziomów, akcje bestii według Intelektu,
// notatki MG i własny pakiet. Zrzuty przy ciemnym motywie.
// MG + Gracz, z mapą: node 327-uwagi-017.mjs [wyrażenie kroku]. Postacie „T24 …” powstają na nowo.
import { start, utworz, scena, walka, bezWalki, reset, stan, celuj, czekaj, az, eq, li, motyw, kontrast, inkantuj, ZAKLECIE, wyslijOkno, okno, ile, kosci, P, OUT } from "./pomoc-240.mjs";

const { R, mg, gr, krok, koniec } = await start("327", { gracz: true });
const N = P + "Uczeń", CEL = P + "Cel", B1 = P + "Błocień", B2 = P + "Wiła", B3 = P + "Czad", SEKRET = "Przeklęta przez Strzygę";
const klik = l => l.first().evaluate(e => e.click());
const arkusz = async (p, nazwa, zakladka = null) => {
  const id = await p.evaluate(async n => { const a = game.actors.getName(n); await a.sheet.render(true); return a.sheet.id; }, nazwa);
  const l = p.locator(`[id="${id}"]`); await l.waitFor(); await czekaj(400);
  if (zakladka) { await klik(l.locator(`[data-action=zakladka][data-zakladka=${zakladka}]`)); await czekaj(400); }
  return l;
};
/** Okno rzeczy z karty postaci albo z przedmiotów świata. */
const oknoRzeczy = async (p, rzecz, aktor = null) => {
  const id = await p.evaluate(async ([r, a]) => { const i = (a ? game.actors.getName(a).items : game.items).getName(r); await i.sheet.render(true); return i.sheet.id; }, [rzecz, aktor]);
  const l = p.locator(`[id="${id}"]`); await l.waitFor(); await czekaj(500); return l;
};
const ciemny = async (p, l, nazwa) => { await motyw(p, "dark"); await czekaj(500); await l.screenshot({ path: `${OUT}327-${nazwa}.png` }); };
const czytelne = async (l, nazwa) => { const k = await kontrast(l); R.ok(`${nazwa}: kontrast w ciemnym motywie`, k.min >= 4.5, k); };

await krok("przygotuj", async () => {
  const iskra = { name: "Iskra", type: "zaklecie", system: { typMagii: "Arkana", poziom: 1, trudnosc: 1, czasowy: { obrazenia: [{ typ: "fizyczne", wartosc: 2 }, { typ: "fizyczne", wartosc: 1, rosnie: true }] } } };
  const brak = await utworz(mg, [{ name: N, gracz: true, items: [iskra, ["bron", "Szabla"]], system: { tworzenie: { zakonczone: true }, magia: { atrybut: "intelekt", mocMod: 6 } } },
    { name: CEL, typ: "bn", disp: -1 }, { name: B1, bestia: "Błocień" }, { name: B2, bestia: "Wiła" }, { name: B3, bestia: "Czad" }]);
  R.ok("wszystkie wpisy są w kompendiach", !brak.length, brak);
  await mg.evaluate(async P => { for (const i of game.items.filter(i => i.name.startsWith(P))) await i.delete();
    await game.settings.set("tales-of-eleora", "nakladanieEfektow", "recznie"); }, P);
  await scena(mg, gr, [[N, 3, 3], [CEL, 5, 3], [B1, 7, 3], [B2, 7, 5], [B3, 4, 3]]);
});

await krok("a Wzmocnienia i strzałki", async () => {
  await reset(mg, [N, CEL]); await celuj(gr, CEL);
  let przed, po;
  const { karta } = await inkantuj(gr, N, "Iskra", { sel: ZAKLECIE, k: ile(9), ustaw: async o => {
    const pole = o.locator("input[name=wzmocnienia]"), t = () => o.locator("input[name=trudnosc]").inputValue().catch(() => "");
    R.ok("a1 okno: „Liczba Wzmocnień”", /Liczba Wzmocnień/.test(await o.innerText()));
    przed = [Number(await pole.inputValue()), await t(), (await o.innerText())];
    const s = o.locator(".pole-ze-strzalkami:has(input[name=wzmocnienia]) .strzalki button");
    await s.nth(0).click(); await s.nth(0).click(); await czekaj(300);
    po = [Number(await pole.inputValue()), await t(), (await o.innerText())];
    await ciemny(gr, o, "okno-rzutu"); await czytelne(o, "okno rzutu");
    for (let i = 0; i < 4; i++) await s.nth(1).click();
    R.ok("a2 strzałka w dół zatrzymuje się na 0", await pole.inputValue() === "0", await pole.inputValue());
    await s.nth(0).click(); await s.nth(0).click(); await czekaj(200);
  } });
  R.ok("a3 strzałka w górę dodaje 1 i zmienia Trudność", po[0] === przed[0] + 2 && (po[1] !== przed[1] || po[2] !== przed[2]), [przed.slice(0, 2), po.slice(0, 2)]);
  const ramka = li(gr, karta.id).locator(".eleora-nakladanie").first(); await ramka.waitFor();
  // Pole w czacie (przy słowie formuły) i jego strzałki sprawdza zestaw 160, krok „1.3”; tu liczba jest znana z okna.
  await celuj(gr, CEL); await klik(ramka.locator("button", { hasText: "Nałóż" }));
  R.ok("a4 „Nałóż” liczy 2 Wzmocnienia z okna: 2 + 2", await az(async () => (await stan(mg, CEL)).fiz === 4), await stan(mg, CEL));
});

await krok("b koszt wykupionego poziomu", async () => {
  const pd = () => gr.evaluate(n => { const s = game.actors.getName(n).system.pd; return { wolne: s.wartosc, wydane: s.wydane, zakupy: s.zakupy.map(z => ({ ...z })) }; }, N);
  await mg.evaluate(async n => { const a = game.actors.getName(n);
    await a.update({ "system.umiejetnosci.atletyka.poziom": 1, "system.pd.zakupy": [{ id: "proba327", rodzaj: "umiejetnosc", klucz: "atletyka", poziom: 1, cena: 2, znizka: 0 }] }); }, N);
  await czekaj(600);
  const l = await arkusz(gr, N, "pd"), p0 = await pd(), pole = l.locator("[data-zakup=proba327][data-pole=koszt]");
  const k0 = Number(await pole.inputValue());
  await pole.fill(String(k0 + 3)); await pole.dispatchEvent("change");
  R.ok("b1 koszt wyższy o 3: wolne PD niższe o 3", await az(async () => (await pd()).wolne === p0.wolne - 3), [p0, await pd()]);
  await czekaj(500);
  const powod = l.locator("[data-zakup=proba327][data-pole=powod]"); await powod.fill("nauczyciel"); await powod.dispatchEvent("change");
  R.ok("b2 powód się zapisuje, a koszt zostaje", await az(async () => { const z = (await pd()).zakupy[0]; return z.powod === "nauczyciel" && z.korekta === 3; }), await pd());
  await gr.evaluate(n => game.actors.getName(n).sheet.close(), N); await czekaj(400);
  const l2 = await arkusz(gr, N, "pd");
  R.ok("b3 po ponownym otwarciu karty jest to samo", await l2.locator("[data-zakup=proba327][data-pole=koszt]").inputValue() === String(k0 + 3) && await l2.locator("[data-zakup=proba327][data-pole=powod]").inputValue() === "nauczyciel");
  await l2.locator(".wykupione").scrollIntoViewIfNeeded(); await ciemny(gr, l2, "wykupione"); await czytelne(l2.locator(".wykupione"), "wykupione poziomy");
});

await krok("c akcje bestii", async () => {
  const widok = async n => (await arkusz(mg, n)).locator(".akcje-bestii").evaluate(r => {
    const nazwy = el => [...el.querySelectorAll("button[data-akcja=zdolnosc]")].map(b => { const c = b.cloneNode(true); c.querySelector(".koszt")?.remove(); return c.textContent.trim(); });
    const d = r.querySelector("details"), ponad = d ? nazwy(d) : []; return { od: nazwy(r).filter(x => !ponad.includes(x)), ponad }; });
  const w1 = await widok(B1), w2 = await widok(B2), w3 = await widok(B3), ma = (w, ...l) => l.every(x => w.some(y => y.startsWith(x)));
  R.ok("c1 Intelekt 1: Atak, Ruch, Atak Okazyjny", w1.od.length === 3 && ma(w1.od, "Atak", "Ruch", "Atak Okazyjny") && ma(w1.ponad, "Unik", "Zasłona", "Parowanie"), w1);
  R.ok("c2 Intelekt 2: do tego Zasłona i Unik", w2.od.length === 5 && ma(w2.od, "Zasłona", "Unik") && ma(w2.ponad, "Parowanie"), w2);
  R.ok("c3 Intelekt 3: wszystkie, bez zwiniętej części", ma(w3.od, "Unik", "Zasłona", "Parowanie", "Odskok", "Oddanie") && !w3.ponad.length, w3);
  for (const [n, plik] of [[B1, "bestia-1"], [B3, "bestia-3"]]) { const l = await arkusz(mg, n); await l.locator(".akcje-bestii").scrollIntoViewIfNeeded(); await ciemny(mg, l, plik); await czytelne(l.locator(".akcje-bestii"), plik); }
  for (const n of [B1, B2]) await mg.evaluate(n => game.actors.getName(n).sheet.close(), n);
  await walka(mg, [[B3, 20], [N, 10], [B2, 5]]); await reset(mg, [B3]); await czekaj(800);
  const uzyj = async nazwa => { const l = await arkusz(mg, B3); await klik(l.locator(".akcje-bestii button[data-akcja=zdolnosc]", { hasText: nazwa })); await czekaj(900); };
  const ileWiad = () => mg.evaluate(() => game.messages.size);
  for (const nazwa of ["Unik", "Parowanie", "Odskok"]) {
    await reset(mg, [B3]); await kosci(mg, ile(2)); const n0 = await ileWiad();
    await uzyj(nazwa); if (await okno(mg).count()) await wyslijOkno(mg);
    R.ok(`c4 ${nazwa}: jest rzut w czacie`, await az(async () => await ileWiad() > n0), await mg.evaluate(() => game.messages.contents.at(-1)?.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 200)));
  }
  await reset(mg, [B3]); const s0 = await stan(mg, B3), m0 = await ileWiad(); await uzyj("Zasłona"); if (await okno(mg).count()) await wyslijOkno(mg);
  R.ok("c5 Zasłona zużywa Akcję albo Reakcję", await az(async () => { const s = await stan(mg, B3); return s.A + s.R < s0.A + s0.R || await ileWiad() > m0; }), [s0, await stan(mg, B3)]);
  await reset(mg, [B3]); await uzyj("Oddanie");
  R.ok("c6 Oddanie inicjatywy otwiera wybór albo pisze w czacie", await az(async () => await okno(mg).count() > 0 || await mg.evaluate(() => /nicjatyw/.test(game.messages.contents.at(-1)?.content ?? "")), 4000));
  await bezWalki(mg);
});

await krok("d notatki MG", async () => {
  const l = await oknoRzeczy(mg, "Szabla", N);
  R.ok("d1 MG widzi pole „Notatki MG”", await l.locator("prose-mirror[name='system.notatkaMG']").count() === 1);
  await mg.evaluate(([n, t]) => game.actors.getName(n).items.getName("Szabla").update({ "system.notatkaMG": `<p>${t}</p>` }), [N, SEKRET]); await czekaj(700);
  R.ok("d2 i treść notatki", (await l.innerText()).includes(SEKRET));
  await l.locator(".notatki-mg").scrollIntoViewIfNeeded(); await ciemny(mg, l, "notatki-mg"); await czytelne(l.locator(".notatki-mg"), "notatki MG");
  const edytor = l.locator("prose-mirror[name='system.notatkaMG']");
  await edytor.locator("button.toggle").evaluate(e => e.click()); const tresc = edytor.locator(".ProseMirror"); await tresc.waitFor();
  await tresc.click(); await mg.keyboard.press("Control+End"); await mg.keyboard.type(" i bardzo stara");
  await l.locator(".notatki-mg .zapisz-opis").click();
  R.ok("d2b notatka zapisuje się z edytora, a opis zostaje", await az(() => mg.evaluate(n => { const s = game.actors.getName(n).items.getName("Szabla").system; return s.notatkaMG.includes("bardzo stara") && s.opis.includes("Sieczna"); }, N)));
  const g = await oknoRzeczy(gr, "Szabla", N), html = await g.evaluate(e => e.outerHTML);
  R.ok("d3 gracz nie ma w oknie ani notatki, ani pola", !html.includes(SEKRET) && !html.includes("notatkaMG") && !html.includes("Notatki MG"));
  const o = g.locator("input[name='system.obrazenia']"); await o.fill("4"); await o.dispatchEvent("change"); await czekaj(900);
  const po = await mg.evaluate(n => { const s = game.actors.getName(n).items.getName("Szabla").system; return [s.obrazenia, s.notatkaMG]; }, N);
  R.ok("d4 zmiana gracza nie kasuje notatki", po[0] === 4 && po[1].includes(SEKRET), po);
  const karta = await arkusz(gr, N, "wszystko"); const n0 = await gr.evaluate(() => game.messages.size);
  await klik(karta.locator(`[data-item-id="${await gr.evaluate(n => game.actors.getName(n).items.getName("Szabla").id, N)}"] [data-action=itemPostuj]`));
  await az(() => gr.evaluate(n => game.messages.size > n, n0)); await czekaj(400);
  R.ok("d5 nie ma jej na karcie postaci ani w czacie", !(await gr.evaluate(t => document.body.innerHTML.includes(t), SEKRET)));
});

await krok("e własny pakiet", async () => {
  const S = P + "Skrzynia", W = P + "Sztylet Zbója";
  const uuid = await mg.evaluate(async ([S, W, t]) => {
    await Item.create({ name: S, type: "przedmiot", system: { cena: "3 G" } });
    const w = await Item.create({ name: W, type: "bron", system: { obrazenia: 7, zalozona: true, notatkaMG: `<p>${t}</p>` } });
    const z = async (k, f) => { const p = game.packs.get(`tales-of-eleora-core.${k}`); return [...await p.getIndex()].filter(f).sort((a, b) => a.name.localeCompare(b.name))[0]; };
    const lina = await z("przedmioty", x => x.name === "Lina z kotwiczką"), mikstura = await z("receptury", x => x.type === "receptura"), atut = await z("atuty", x => x.type === "cecha");
    return { w: w.uuid, s: game.items.getName(S).uuid, lina: lina.uuid, mikstura: mikstura.uuid, nazwaMikstury: mikstura.name, atut: atut.uuid };
  }, [S, W, SEKRET]);
  const l = await oknoRzeczy(mg, S);
  await klik(l.locator(".zawartosc-pakietu > summary")); await czekaj(300);
  const upusc = async u => { await l.locator(".zawartosc-pakietu").evaluate((el, uuid) => { const dt = new DataTransfer(); dt.setData("text/plain", JSON.stringify({ type: "Item", uuid }));
    for (const typ of ["dragover", "drop"]) el.dispatchEvent(new DragEvent(typ, { bubbles: true, cancelable: true, dataTransfer: dt })); }, u); await czekaj(900); };
  for (const u of [uuid.w, uuid.lina, uuid.mikstura]) await upusc(u);
  const nazwy = () => l.locator(".rzecz-pakietu .nazwa").allInnerTexts();
  R.ok("e1 trzy rzeczy na liście", eq(await nazwy(), [W, "Lina z kotwiczką", uuid.nazwaMikstury]), await nazwy());
  await upusc(uuid.atut); await upusc(uuid.s); R.ok("e2 atut i sam pakiet nie wchodzą", (await nazwy()).length === 3, await nazwy());
  const ilosc = l.locator("input[name='system.pakiet.1.system.ilosc']"); await ilosc.fill("3"); await ilosc.dispatchEvent("change"); await czekaj(900);
  const pak = await mg.evaluate(S => game.items.getName(S).toObject().system.pakiet, S);
  R.ok("e3 zmiana liczby sztuk nie psuje reszty", pak[1].system.ilosc === 3 && pak[0].system.obrazenia === 7 && pak[0].system.zalozona === false && pak[1].zrodlo.startsWith("Compendium."), pak.map(p => [p.name, p.type, p.zrodlo, p.system.ilosc]));
  await ciemny(mg, l, "pakiet"); await czytelne(l.locator(".zawartosc-pakietu"), "pakiet");
  await mg.evaluate(async ([S, n]) => { await game.actors.getName(n).createEmbeddedDocuments("Item", [game.items.getName(S).toObject()]); }, [S, N]); await czekaj(900);
  const g = await oknoRzeczy(gr, S, N); R.ok("e4 w pakiecie gracz nie widzi notatki rzeczy", !(await g.evaluate(e => e.outerHTML)).includes(SEKRET));
  const k = await arkusz(gr, N, "ekwipunek"); await klik(k.locator("[data-action=rzeczRozpakuj]"));
  const rzeczy = () => gr.evaluate(n => game.actors.getName(n).items.map(i => ({ n: i.name, ilosc: i.system.ilosc, obr: i.system.obrazenia, reka: i.system.zalozona, mg: i.system.notatkaMG, z: i._stats.compendiumSource })), N);
  await az(async () => (await rzeczy()).some(r => r.n === W)); await czekaj(600);
  const r = await rzeczy(), z = n => r.find(x => x.n === n);
  R.ok("e5 rzeczy są na karcie, a pakietu nie ma", z("Lina z kotwiczką")?.ilosc === 3 && z(uuid.nazwaMikstury)?.ilosc === 1 && !z(S), r);
  R.ok("e6 własna broń ma swoje zmiany i notatkę i nie jest w ręku", z(W)?.obr === 7 && z(W).reka === false && z(W).mg.includes(SEKRET), z(W));
  R.ok("e7 rzecz z kompendium pamięta, skąd jest", z("Lina z kotwiczką")?.z === uuid.lina, z("Lina z kotwiczką"));
  await ciemny(gr, await arkusz(gr, N, "ekwipunek"), "po-rozpakowaniu");
  await mg.evaluate(async P => { for (const i of game.items.filter(i => i.name.startsWith(P))) await i.delete(); }, P);
});

await krok("sprzątanie", async () => {
  for (const p of [mg, gr]) await motyw(p, "light");
  await mg.evaluate(async n => { for (const a of game.actors.filter(a => n.includes(a.name))) await a.delete(); }, [N, CEL, B1, B2, B3]);
});
await koniec();
