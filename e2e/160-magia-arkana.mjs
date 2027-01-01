// Stage 5, point 1: Arkana (Mag) in real Foundry. Accounts Gamemaster + Gracz; actors "T17 …", scene "T17 Magia".
// Run: node 160-magia-arkana.mjs [step regexp]; NOWE=1 rebuilds the actors.
import { start, OUT, motyw, czekaj, az, eq, li, T, MOD, kosci, ile, znacznik, nowe, czekajNa, st, zeruj, panelMagii, naKarcie, inkantuj, pole, zaznacz, wiersz,
  ocena, ramki, wRamce, arkanaNaKarcie, usunWalki, walka, tura, cel, klikPole, regiony, SLOWO, SCENA } from "./pomoc-160.mjs";
import { przygotuj, A } from "./160-przygotuj.mjs";

const { R, mg, gr, krok, zamknijOkna, koniec } = await start("160");
const { MAG, SZA, W } = A;
let K0 = 3, nakladanie = null;

/** Start a formula with "Zacznij". */
async function zacznij(n, formula) {
  await panelMagii(gr, n);
  const ok = await az(() => gr.evaluate(([n, formula]) => {
    const a = game.actors.getName(n), i = a.items.getName(formula);
    const b = a.sheet.element.querySelector(`.formula-arkanow[data-item-id="${i?.id}"] button[data-action=zacznijFormule]`);
    if (!b) return false; b.click(); return true;
  }, [n, formula]), 5000);
  if (!ok) throw new Error(`brak „Zacznij” przy ${formula}`);
  await az(async () => (await st(gr, n)).flagaFormuly === await gr.evaluate(([n, f]) => game.actors.getName(n).items.getName(f).id, [n, formula]));
}

await krok("przygotuj", async () => {
  const r = await przygotuj(mg, gr, R); nakladanie = r.nakladanie;
  R.ok("przygotuj: wszystkie wpisy są w kompendiach", !r.brak.length, r.brak);
  K0 = (await st(mg, MAG)).kon;
  R.ok("przygotuj: Koncentracja wyjściowa Maga = Wola 3", K0 === 3, K0);
});

await krok("1.1 Podstawowa Formuła z poziomu", async () => {
  const s = await st(mg, MAG);
  const flaga = await mg.evaluate(([n, T]) => game.actors.getName(n).getFlag(T, "przedmiotyPoziomow"), [MAG, T]);
  R.ok("Mag (Wolni Magowie 2) ma Podstawową Formułę dodaną z poziomu 1", s.przedmioty.includes("formula:Podstawowa Formuła") && (flaga ?? []).includes("Mag:1:Podstawowa Formuła"), { flaga, formuly: s.przedmioty.filter(x => x.startsWith("formula")) });
  const zd = s.przedmioty.filter(x => x.startsWith("zdolnosc:")).map(x => x.slice(9));
  R.ok("zdolności z poziomów: Magiczne Gesty, Ulubione Słowo, Wolne Słowa", ["Magiczne Gesty", "Ulubione Słowo", "Wolne Słowa"].every(x => zd.includes(x)), zd);
  // Przedmioty z poziomu 1 typu: Pusta Formuła (Szarzy), Dłoń Bryzara (Granatowi), Inwokacja Obronna (Kapelan), Szepty (Szeptun).
  const typy = await mg.evaluate(l => l.map(([n, t, p]) => [n, p, !!game.actors.getName(n).items.find(i => i.type === t && i.name === p),
    game.actors.getName(n).items.filter(i => i.name === p).map(i => i.type)]), [[SZA, "formula", "Pusta Formuła"], [A.GRA, "slowo", "Dłoń Bryzara"], [A.KAP, "modlitwa", "Inwokacja Obronna"], [A.GUS, "modlitwa", "Szepty"]]);
  for (const [n, p, ma, jakie] of typy) R.ok(`${n}: przedmiot z poziomu 1 typu „${p}” jest na karcie`, ma, { maTylko: jakie });
  // Usunięty przedmiot z poziomu nie wraca po zmianie poziomu.
  const wraca = await mg.evaluate(async C => {
    const p = game.packs.get(C + ".archetypy"), idx = await p.getIndex();
    const doc = async (n, t) => { const d = (await p.getDocument(idx.find(x => x.name === n && x.type === t)._id)).toObject(); delete d._id; return d; };
    for (const a of game.actors.filter(a => a.name === "T17 Próba")) await a.delete();
    const a = await Actor.create({ name: "T17 Próba", type: "postac" });
    const t = await doc("Wolni Magowie", "typ"); t.system.poziom = 1;
    await a.createEmbeddedDocuments("Item", [await doc("Mag", "archetyp"), t], { eleoraBezPytan: true });
    for (let i = 0; i < 60 && !a.items.getName("Podstawowa Formuła"); i++) await new Promise(r => setTimeout(r, 100));
    const bylo = !!a.items.getName("Podstawowa Formuła");
    await a.items.getName("Podstawowa Formuła")?.delete();
    await a.items.find(i => i.type === "typ").update({ "system.poziom": 2 });
    await new Promise(r => setTimeout(r, 2500));
    const jest = !!a.items.getName("Podstawowa Formuła"); await a.delete();
    return { bylo, jest };
  }, "tales-of-eleora-core");
  R.ok("usunięta Podstawowa Formuła nie wraca po zmianie poziomu", wraca.bylo && !wraca.jest, wraca);
});

await krok("1.2 sekcja Arkana na karcie", async () => {
  await zeruj(mg, MAG); await gr.evaluate(([n, T]) => game.actors.getName(n).unsetFlag(T, "formulaArkanow"), [MAG, T]);
  await panelMagii(gr, MAG);
  const s = await az(async () => { const x = await arkanaNaKarcie(gr, MAG); return Object.keys(x.formuly).length ? x : null; });
  R.ok("nagłówki „Formuły Arkanów” i „Słowa Mocy”", s?.naglowki.some(t => /^Formuły Arkanów/.test(t)) && s.naglowki.some(t => /^Słowa Mocy/.test(t)), s?.naglowki);
  R.ok("Podstawowa Formuła: Intencja › Projekcja › Alokacja, „Zacznij”", eq(s.formuly["Podstawowa Formuła"]?.miejsca.map(m => m.m), ["Intencja", "Projekcja", "Alokacja"]) && s.formuly["Podstawowa Formuła"].przyciski.includes("Zacznij"), s.formuly["Podstawowa Formuła"]);
  R.ok("słowa według rodzaju: Intencje, Projekcje, Alokacje, Wolne Słowa", eq(s.rodzaje, ["Intencje", "Projekcje", "Alokacje", "Wolne Słowa"]), s.rodzaje);
  R.ok("Na Kogoś: „przeciw Obronie celu”; Uderzenie: Poziom 1 · Trudność 1", /przeciw Obronie celu/.test(s.slowa["Na Kogoś"]?.info) && /Poziom 1 · Trudność 1/.test(s.slowa["Uderzenie"]?.info), { k: s.slowa["Na Kogoś"], u: s.slowa["Uderzenie"] });
  await gr.screenshot({ path: OUT + "160-sekcja-arkana.png" }).catch(() => {});
});

await krok("1.3 Podstawowa Formuła słowo po słowie z Nałóż", async () => {
  await zeruj(mg, MAG, W); await cel(gr);
  await zacznij(MAG, "Podstawowa Formuła");
  const r1 = await inkantuj(gr, MAG, "Uderzenie", { ustaw: o => pole(o, "wzmocnienia", 1) });
  R.ok("Uderzenie: Trudność 1, 1 Wzmocnienie → Trudność 2", r1.okno.wzmocnienia === 1 && r1.okno.trudnosc === 2, r1.okno);
  R.ok("okno Uderzenia ma pozycję „Ulubione Słowo” (+2, do zaznaczenia)", wiersz(r1.okno, "Ulubione Słowo")?.on === false && wiersz(r1.okno, "Ulubione Słowo")?.v === "2", r1.okno.wiersze);
  const o1 = await ocena(gr, r1.karta.id);
  R.ok("karta słowa: „Podstawowa Formuła · 1/3: Intencja · Poziom 1”", o1.podtytul === "Podstawowa Formuła · 1/3: Intencja · Poziom 1", o1.podtytul);
  let s = await st(gr, MAG);
  R.ok("po słowie: krok Intencji z 1 Wzmocnieniem, −1 Akcji, −1 Koncentracji", s.forma === "arkana" && eq(s.kroki[0], { n: "Uderzenie", r: "intencja", m: 1, wz: 1, ok: true }) && s.A === 1 && s.konMod === -1, s);
  const a = await az(async () => { const x = await arkanaNaKarcie(gr, MAG); return x.formuly["Podstawowa Formuła"]?.trwa && x; });
  R.ok("karta postaci: „Uderzenie +1” w pierwszym miejscu, drugie podświetlone, pasek „Trwa”", a && eq(a.formuly["Podstawowa Formuła"].miejsca[0].slowa, ["Uderzenie +1"]) && a.formuly["Podstawowa Formuła"].miejsca[1].nast && a.trwa === "Trwa: Podstawowa Formuła (Arkana) · Inkantacje: 1", a && { f: a.formuly["Podstawowa Formuła"], trwa: a.trwa });
  R.ok("w trakcie formuły słowa Alokacji są wyszarzone", a?.slowa["Na Siebie"]?.nie && !a.slowa["Pocisk"]?.nie, a?.slowa);
  await inkantuj(gr, MAG, "Pocisk");
  await cel(gr, W);
  const od = await znacznik(gr);
  const r3 = await inkantuj(gr, MAG, "Na Siebie");
  R.ok("Na Siebie: Trudność 2, „3/3: Alokacja”", r3.okno.trudnosc === 2 && (await ocena(gr, r3.karta.id)).podtytul === "Podstawowa Formuła · 3/3: Alokacja · Poziom 2", r3.okno);
  const k = await czekajNa(gr, od, /wypowiada formułę „Podstawowa Formuła”\. Efekty słów:/);
  R.ok("karta efektów: trzy słowa, Uderzenie z Wzmocnieniami 1", /Uderzenie · Wzmocnienia: 1/.test(k?.t ?? "") && /Pocisk/.test(k.t) && /Na Siebie/.test(k.t), k?.t);
  const rk = await az(async () => { const x = await ramki(gr, k.id); return x.length && x; });
  R.ok("„Nałóż” przy Uderzeniu, „Ile razy” = 1", rk?.some(x => x.nazwa === "Uderzenie" && x.pole === "1" && x.przyciski.some(b => b.t === `Nałóż: ${W}`)), rk);
  const ramkaU = li(gr, k.id).locator(".eleora-nakladanie", { hasText: "Uderzenie" }).first(), strzalki = ramkaU.locator(".strzalki button");
  await strzalki.nth(0).evaluate(e => e.click()); const wGore = await ramkaU.locator(".ile-razy input").inputValue();
  await motyw(gr, "dark"); await li(gr, k.id).screenshot({ path: OUT + "160-strzalki.png" }); await motyw(gr, "light");
  await strzalki.nth(1).evaluate(e => e.click());
  R.ok("„Liczba Wzmocnień” ze strzałkami: 1, 2 i znowu 1", /Liczba Wzmocnień/.test(await ramkaU.innerText()) && wGore === "2" && await ramkaU.locator(".ile-razy input").inputValue() === "1", wGore);
  const kon = await czekajNa(gr, od, /Podstawowa Formuła” się kończy/);
  s = await st(gr, MAG);
  R.ok("koniec formuły: zaklęcie się kończy, Koncentracja wraca", !!kon && s.forma === "" && s.konMod === 0, s);
  const przed = await st(mg, W);
  await wRamce(gr, k.id, "Uderzenie", "Nałóż: " + W);
  const po = await az(async () => { const x = await st(mg, W); return (x.obu + x.fiz) !== (przed.obu + przed.fiz) && x; }, 5000);
  const oczek = Math.max(0, 3 - przed.odp);
  R.ok("„Nałóż”: cel dostaje 2 + 1 Obuchowe (minus Odporność)", oczek === 0 ? !po : po && (po.obu + po.fiz) - (przed.obu + przed.fiz) === oczek, { przed, po, oczek });
  await li(gr, k.id).screenshot({ path: OUT + "160-karta-efektow.png" }).catch(() => {});
  await cel(gr); await zeruj(mg, MAG, W);
});

await krok("1.4 Na Kogoś: test sporny i odchylenie", async () => {
  await zeruj(mg, MAG, W); await cel(gr);
  await zacznij(MAG, "Podstawowa Formuła");
  await inkantuj(gr, MAG, "Uderzenie");
  await inkantuj(gr, MAG, "Pocisk");
  await cel(gr, W);
  const od = await znacznik(gr);
  const r = await inkantuj(gr, MAG, "Na Kogoś");
  R.ok("okno: test sporny z celem, Trudność 0", new RegExp(W).test(r.okno.spor) && r.okno.trudnosc === 0, r.okno);
  const o = await ocena(gr, r.karta.id);
  R.ok("karta: test sporny z jednym celem", o.spor?.cele?.length === 1, o.spor);
  const odch = await czekajNa(gr, od, /Na Kogoś: gdy Obrona celu wygra/);
  R.ok("czat: odchylenie przy wygranej Obronie, kierunek z 1k8", /zbacza o 1 m za każdy brakujący sukces, w kierunku: .+ \(1k8: \d\)/.test(odch?.t ?? ""), odch?.t);
  const k = await czekajNa(gr, od, /wypowiada formułę/);
  R.ok("karta efektów po Alokacji z „Nałóż” przy Uderzeniu", !!(await az(async () => (await ramki(gr, k.id)).find(x => x.nazwa === "Uderzenie"))), await ramki(gr, k?.id));
  await li(mg, r.karta.id).waitFor();
  await mg.evaluate(id => document.querySelector(`.chat-log li[data-message-id="${id}"] [data-akcja=sporObrona][data-reakcja=brak]`)?.click(), r.karta.id);
  const wyn = await az(async () => { const x = await ocena(gr, r.karta.id); return x.spor?.cele?.[0]?.odpowiedz && x; });
  const html = await li(gr, r.karta.id).innerText().catch(() => "");
  R.ok("MG: „Bez obrony” rozstrzyga spór, karta u gracza pokazuje zwycięzcę", !!wyn && new RegExp(`Wygrywa ${MAG}`).test(html), html.replace(/\s+/g, " ").slice(0, 300));
  await li(gr, r.karta.id).screenshot({ path: OUT + "160-na-kogos.png" }).catch(() => {});
  await cel(gr); await zeruj(mg, MAG, W);
});

await krok("1.5 nieudane słowo: obrażenia i „Przyjmij obrażenia”", async () => {
  await zeruj(mg, MAG);
  await zacznij(MAG, "Podstawowa Formuła");
  const od = await znacznik(gr);
  const r = await inkantuj(gr, MAG, "Uderzenie", { k: [1], ustaw: o => pole(o, "wzmocnienia", 1) });
  const o = await ocena(gr, r.karta.id);
  const b = await czekajNa(gr, od, /Inkantacja „Uderzenie” się nie udała\. Za brakujące sukcesy/);
  const s = await st(gr, MAG);
  R.ok("porażka: karta brakujących sukcesów, formuła trwa, krok nieudany", !!b && s.forma === "arkana" && s.kroki[0]?.ok === false, { t: b?.t, s: s.kroki });
  const rb = await az(async () => (await ramki(gr, b.id))[0]);
  R.ok("pole „Obrażenia” = brakujące sukcesy (Trudność 2, 0 sukcesów → 2)", rb && Number(rb.pole) === o.trudnoscKarty - o.sukcesy && rb.pole === "2" && /Przyjmij obrażenia/.test(rb.przyciski[0]?.t), { rb, o: [o.trudnoscKarty, o.sukcesy] });
  const przed = await st(mg, MAG);
  await wRamce(gr, b.id, null, "Przyjmij obrażenia");
  const po = await az(async () => { const x = await st(mg, MAG); return x.fiz > przed.fiz && x; });
  R.ok("gracz klika: Mag dostaje 2 obrażenia Fizyczne", po && po.fiz - przed.fiz === 2, { przed: przed.fiz, po: po?.fiz });
  const a = await az(async () => { const x = await arkanaNaKarcie(gr, MAG); return x.formuly["Podstawowa Formuła"]?.miejsca[0].slowa.length && x; });
  R.ok("na karcie słowo oznaczone jako nieudane", eq(a?.formuly["Podstawowa Formuła"]?.miejsca[0].slowa, ["Uderzenie +1 ✗"]), a?.formuly["Podstawowa Formuła"]);
  await li(gr, b.id).screenshot({ path: OUT + "160-brak-sukcesow.png" }).catch(() => {});
  await zeruj(mg, MAG);
});

await krok("1.6 słowo poza kolejnością: ostrzeżenie i Zerwanie", async () => {
  await zeruj(mg, MAG); await cel(gr);
  await zacznij(MAG, "Podstawowa Formuła");
  await inkantuj(gr, MAG, "Uderzenie");
  const od = await znacznik(gr);
  const r = await inkantuj(gr, MAG, "Na Dłoń");
  R.ok("okno ostrzega: „… czeka teraz na: Projekcja. To słowo zerwie zaklęcie.”", r.okno.uwaga === "Formuła „Podstawowa Formuła” czeka teraz na: Projekcja. To słowo zerwie zaklęcie.", r.okno.uwaga);
  const z = await czekajNa(gr, od, /zostaje zerwane/);
  R.ok("Zerwanie „Słowo padło w złej kolejności.”, skutek 3 nieuniknione", /Słowo padło w złej kolejności\./.test(z?.t ?? "") && z?.skutek?.obrazenia?.wartosc === 3 && (await st(gr, MAG)).forma === "", z && { t: z.t, skutek: z.skutek });
  const rz = await az(async () => (await ramki(gr, z.id))[0]);
  R.ok("przycisk „Przyjmij obrażenia (nieuniknione)” z liczbą 3 u gracza i u MG", rz?.przyciski[0]?.t === "Przyjmij obrażenia (nieuniknione)" && rz.pole === "3" && (await az(async () => (await ramki(mg, z.id))[0]?.przyciski[0]?.t)) === "Przyjmij obrażenia (nieuniknione)", rz);
  const przed = await st(mg, MAG);
  await wRamce(mg, z.id, null, "Przyjmij obrażenia");
  const po = await az(async () => { const x = await st(mg, MAG); return x.fiz > przed.fiz && x; });
  R.ok("MG klika: 3 Fizyczne mimo Pancerza", po && po.fiz - przed.fiz === 3, { przed: przed.fiz, po: po?.fiz });
  await li(gr, z.id).screenshot({ path: OUT + "160-zerwanie.png" }).catch(() => {});
  await zeruj(mg, MAG);
});

await krok("1.7 Wiązka: „Połóż obszar” na karcie efektów", async () => {
  await zeruj(mg, MAG, W); await cel(gr);
  await mg.evaluate(S => { const s = game.scenes.getName(S); return s.deleteEmbeddedDocuments("Region", s.regions.map(r => r.id)); }, SCENA);
  await zacznij(MAG, "Podstawowa Formuła");
  await inkantuj(gr, MAG, "Uderzenie");
  const rw = await inkantuj(gr, MAG, "Wiązka", { ustaw: o => pole(o, "wzmocnienia", 1) });
  R.ok("Wiązka z 1 Wzmocnieniem: Trudność 2", rw.okno.trudnosc === 2, rw.okno);
  const od = await znacznik(gr);
  await inkantuj(gr, MAG, "Na Siebie");
  const k = await czekajNa(gr, od, /Efekty słów/);
  const btn = await az(() => gr.evaluate(id => document.querySelector(`.chat-log li[data-message-id="${id}"] .eleora-obszar button`)?.textContent.trim(), k.id));
  R.ok("karta efektów ma przycisk „Połóż obszar” (gracz)", btn === "Połóż obszar", { btn, obszar: k?.obszar });
  R.ok("obszar w karcie: linia 2 m (1 m + 1 za Wzmocnienie)", k?.obszar?.rodzaj && k.obszar.metry === 2, k?.obszar);
  // Gracz kładzie obszar: okienko, „Dalej”/„Połóż”, klik na mapie.
  await gr.evaluate(() => { for (const a of [...foundry.applications.instances.values()]) if (a.rendered && a.document instanceof Actor) a.close(); });
  await czekaj(500);
  await li(gr, k.id).locator(".eleora-obszar button").first().evaluate(e => e.click());
  const d = gr.locator(".application.dialog:not(.eleora-okno-testu)").last();
  const jestOkienko = await d.waitFor({ timeout: 5000 }).then(() => true).catch(() => false);
  let pola = [];
  if (jestOkienko) {
    await czekaj(400);
    pola = await d.locator("input").evaluateAll(l => l.map(i => ({ t: (i.closest("label, .form-group")?.textContent ?? i.name).replace(/\s+/g, " ").trim(), v: i.value })));
    await d.screenshot({ path: OUT + "160-okienko-obszaru.png" }).catch(() => {});
    await d.locator("button[data-action=ok]").click(); await czekaj(700);
  }
  R.info(`okienko obszaru: ${jestOkienko ? JSON.stringify(pola) : "brak (kładzenie od razu)"}`);
  await klikPole(gr, 7, 2);
  const r = await az(async () => (await regiony(mg))[0], 10000);
  await gr.screenshot({ path: OUT + "160-obszar-wiazka.png" }).catch(() => {});
  R.ok("na mapie leży obszar Wiązki (linia) położony przez gracza", !!r, await regiony(mg));
  if (r) {
    R.ok("obszar ma 2 pola długości", r.pola && Math.max(...r.pola) === 2, r);
    const cele = await gr.evaluate(() => [...game.user.targets].map(t => t.name));
    R.ok("żetony w obszarze stają się celami gracza", eq([...cele].sort(), [...r.tokeny].sort()), { cele, wObszarze: r.tokeny });
  }
  const poloz = await az(() => gr.evaluate(id => document.querySelector(`.chat-log li[data-message-id="${id}"] .eleora-obszar button`)?.textContent.trim(), k.id).then(t => /✓/.test(t ?? "") && t), 5000);
  R.ok("przycisk po położeniu ma „✓”", !!poloz, poloz);
  await mg.evaluate(S => { const s = game.scenes.getName(S); return s.deleteEmbeddedDocuments("Region", s.regions.map(r => r.id)); }, SCENA);
  await cel(gr); await zeruj(mg, MAG, W);
});

await krok("1.8 Wolne Słowo (Poszerzenie) i Zamknięcie", async () => {
  await zeruj(mg, MAG); await cel(gr);
  await zacznij(MAG, "Podstawowa Formuła");
  await inkantuj(gr, MAG, "Uderzenie");
  const rp = await inkantuj(gr, MAG, "Poszerzenie");
  const s = await st(gr, MAG);
  R.ok("Poszerzenie: „Wolne Słowo”, miejsce 0, nie zajmuje miejsca", (await ocena(gr, rp.karta.id)).podtytul === "Podstawowa Formuła · Wolne Słowo · Poziom 1" && s.kroki[1]?.m === 0 && s.kroki[1]?.r === "wolne", s.kroki);
  R.ok("Wolni Magowie 2: okno Wolnego Słowa ma zaznaczoną pozycję „Wolne Słowa” i Koncentracja nie spada", wiersz(rp.okno, "Wolne Słowa")?.on === true && s.konMod === -1, { w: rp.okno.wiersze, konMod: s.konMod });
  const a = await az(async () => { const x = await arkanaNaKarcie(gr, MAG); return x.formuly["Podstawowa Formuła"]?.wolne && x; });
  R.ok("na karcie „Wolne Słowa: Poszerzenie”, Projekcja dalej następna", a?.formuly["Podstawowa Formuła"].wolne === "Wolne Słowa: Poszerzenie" && a.formuly["Podstawowa Formuła"].miejsca[1].nast, a?.formuly["Podstawowa Formuła"]);
  const od = await znacznik(gr);
  await inkantuj(gr, MAG, "Zamknięcie");
  await czekajNa(gr, od, /się kończy/);
  const n = await nowe(gr, od);
  R.ok("Zamknięcie przed Alokacją: koniec bez karty efektów i bez Zerwania", !n.some(m => /Efekty słów/.test(m.t)) && !n.some(m => /zostaje zerwane/.test(m.t)) && (await st(gr, MAG)).forma === "", n.map(m => m.t));
  // Magiczne Gesty przygotowane: pozycji „Wolne Słowa” nie ma.
  await zeruj(mg, MAG);
  await mg.evaluate(n => game.actors.getName(n).update({ "system.magia.gestyGotowe": true }), MAG);
  await zacznij(MAG, "Podstawowa Formuła");
  const rg = await inkantuj(gr, MAG, "Poszerzenie", { zamknij: true });
  R.ok("przy przygotowanych Magicznych Gestach okno nie ma pozycji „Wolne Słowa”", !wiersz(rg.okno, "Wolne Słowa"), rg.okno.wiersze);
  await zeruj(mg, MAG);
});

await krok("1.9 Koncentracja: spadek, kara przy ujemnej, zerwanie na końcu tury", async () => {
  await usunWalki(mg); await zeruj(mg, MAG, W); await cel(gr);
  const baza = await st(mg, MAG);
  await mg.evaluate(n => game.actors.getName(n).update({ "system.magia.koncentracjaMod": -4 }), MAG);
  const uj = await az(async () => { const x = await st(mg, MAG); return x.kon === K0 - 4 && x; });
  R.ok("Koncentracja −1 obniża Moc o 1 względem 0 (kara przy ujemnej)", uj && uj.moc === baza.moc - 4 && uj.kon === -1, { baza: [baza.moc, baza.kon], uj: uj && [uj.moc, uj.kon] });
  await zeruj(mg, MAG);
  const id = await walka(mg, { [W]: 20, [MAG]: 15 }, 2);
  R.ok("tura Maga w rundzie 1", eq(await tura(mg, id), [1, MAG]));
  await zacznij(MAG, "Podstawowa Formuła");
  await inkantuj(gr, MAG, "Uderzenie");
  let od = await znacznik(mg);
  await tura(mg, id);
  R.ok("koniec tury z Inkantacją: Koncentracja bez zmian", (await st(mg, MAG)).konMod === -1 && !(await nowe(mg, od)).some(m => /tura bez Inkantacji/.test(m.t)));
  R.ok("tura Maga w rundzie 2", eq(await tura(mg, id), [2, MAG]));
  od = await znacznik(gr);
  await tura(mg, id);
  const m = await czekajNa(gr, od, /tura bez Inkantacji, Koncentracja spada o 1/);
  R.ok("koniec tury bez Inkantacji: spadek o 1 i wpis w czacie", !!m && (await st(mg, MAG)).konMod === -2 && new RegExp(`teraz ${K0 - 2}`).test(m.t), m?.t);
  await mg.evaluate(([n, k]) => game.actors.getName(n).update({ "system.magia.koncentracjaMod": -k }), [MAG, K0]);
  await tura(mg, id);
  od = await znacznik(gr);
  await tura(mg, id);
  const z = await czekajNa(gr, od, /zostaje zerwane/);
  R.ok("Koncentracja 0 i tura bez Inkantacji: Zerwanie „Koncentracja spadła poniżej 0” ze skutkiem Arkanów", /Koncentracja spadła poniżej 0/.test(z?.t ?? "") && !!z?.skutek?.obrazenia && (await st(mg, MAG)).forma === "", z?.t);
  R.ok("po Zerwaniu Koncentracja wraca do wyjściowej", (await st(mg, MAG)).konMod === 0);
  await usunWalki(mg); await zeruj(mg, MAG, W);
});

await usunWalki(mg).catch(() => {});
if (nakladanie && nakladanie !== "recznie") await mg.evaluate(v => game.settings.set("tales-of-eleora", "nakladanieEfektow", v), nakladanie).catch(() => {});
await koniec();
