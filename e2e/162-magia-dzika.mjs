// Stage 5, points 3–4: Dzika Magia (Czarownik, Emanacje, Wybuch Mocy) and Bard (Pieśni, Instrument) in real Foundry.
// Accounts Gamemaster + Gracz; actors "T17 …", scene "T17 Magia". Run: node 162-magia-dzika.mjs [step regexp].
import { start, OUT, czekaj, az, eq, li, ile, znacznik, nowe, czekajNa, st, zeruj, panelMagii, naKarcie, inkantuj, wiersz, zaznacz,
  ocena, ramki, wRamce, emocjeNaKarcie, cel, zKompendiow, dodajPrzedmioty, SKUPIENIE, WYLADOWANIE, PIESN, kosci } from "./pomoc-160.mjs";
import { przygotuj, A } from "./160-przygotuj.mjs";

const { R, mg, gr, krok, koniec } = await start("162");
const { CZA, CZ1, BARD, W } = A;
let nakladanie = null;

/** Choose the assigned level of an Emanation in the sheet select (as the player). */
async function przypisz(n, emanacja, poziom) {
  await panelMagii(gr, n);
  await gr.evaluate(([n, e, p]) => {
    const a = game.actors.getName(n), i = a.items.getName(e);
    const s = a.sheet.element.querySelector(`.emanacje li[data-item-id="${i.id}"] select.przypisany`);
    s.value = String(p); s.dispatchEvent(new Event("change", { bubbles: true }));
  }, [n, emanacja, poziom]);
  await az(() => mg.evaluate(([n, e, p]) => game.actors.getName(n).items.getName(e).system.przypisanyPoziom === p, [n, emanacja, poziom]), 5000);
  await czekaj(500);
}
/** Click a button on the action list (column Akcje/Reakcje) whose text matches. */
const zListy = (p, n, re) => p.evaluate(async ([n, re]) => {
  const a = game.actors.getName(n); if (!a.sheet.rendered) await a.sheet.render(true);
  for (let i = 0; i < 40 && !a.sheet.element?.querySelector(".ramka.zdolnosci"); i++) await new Promise(r => setTimeout(r, 100));
  const lista = [...a.sheet.element.querySelectorAll(".ramka.zdolnosci button[data-akcja=zdolnosc]")];
  const tekst = b => { const c = b.cloneNode(true); c.querySelector(".koszt")?.remove(); return c.textContent.trim(); };
  const b = lista.find(b => new RegExp(re).test(tekst(b)));
  if (!b) return { brak: lista.map(tekst) };
  const kolumna = b.closest(".kolumna-zdolnosci")?.querySelector("h4")?.textContent.trim();
  b.click(); return { kolumna, t: tekst(b) };
}, [n, re]);
/** Answer the emotion dialog (Rozładowanie / Oczyszczenie / Wybuch): select emotion, optional number, OK. */
async function oknoEmocji(p, emocja, liczba = null, pole = "ile") {
  const d = p.locator(".application.dialog:not(.eleora-okno-testu)").last();
  await d.waitFor({ timeout: 6000 }); await czekaj(300);
  const tekst = (await d.innerText()).replace(/\s+/g, " ");
  const opcje = await d.locator("select[name=emocja] option").allTextContents();
  await d.locator("select[name=emocja]").selectOption(emocja);
  if (liczba !== null) await d.locator(`input[name=${pole}]`).fill(String(liczba));
  const max = await d.locator(`input[name=${pole}]`).getAttribute("max").catch(() => null);
  await d.locator("button[data-action=ok]").click(); await czekaj(900);
  return { tekst, opcje, max };
}

await krok("przygotuj", async () => {
  const r = await przygotuj(mg, gr, R); nakladanie = r.nakladanie;
  R.ok("przygotuj: wszystkie wpisy są w kompendiach", !r.brak.length, r.brak);
});

await krok("3.1 sekcja Dzika Magia i Lista Emanacji", async () => {
  await zeruj(mg, CZA, CZ1);
  const zd = (await st(mg, CZA)).przedmioty.filter(x => x.startsWith("zdolnosc:")).map(x => x.slice(9));
  R.ok("Czarownik (Dziki Mag 5) ma zdolności Rozładowanie Mocy, Mieszanka Emocji, Upust Emocji, Oczyszczenie", ["Rozładowanie Mocy", "Mieszanka Emocji", "Upust Emocji", "Oczyszczenie"].every(x => zd.includes(x)), zd);
  await panelMagii(gr, CZA);
  const e = await az(async () => { const x = await emocjeNaKarcie(gr, CZA); return x.jest && x; });
  R.ok("cztery liczniki Mocy z przyciskami Skupienia A i R", eq(Object.keys(e.emocje ?? {}), ["Gniew", "Smutek", "Strach", "Radość"]) && Object.values(e.emocje).every(x => x.a && x.r && x.moc === "0"), e.emocje);
  R.ok("bez Mocy: Wyładowanie, Rozładowanie i Oczyszczenie wyłączone; „Wybuch Mocy” aktywny", e.wyladowanie?.off && e.rozladowanie?.off && e.oczyszczenie?.off && e.wybuch && !e.wybuch.off, { w: e.wyladowanie, r: e.rozladowanie, o: e.oczyszczenie, b: e.wybuch });
  R.ok("Rozładowanie z limitem 4 (Upust Emocji)", /Rozładowanie \(4\)/.test(e.rozladowanie?.t ?? ""), e.rozladowanie);
  R.ok("Lista Emanacji według poziomów: 1 (Ogień), 2 (Izolacja, Lanca Gniewu), 5 (Igły Zgorszenia)",
    eq(e.poziomy, ["Poziom Mocy 1", "Poziom Mocy 2", "Poziom Mocy 5"]) && e.emanacje["Ogień"]?.poziom === "Poziom Mocy 1" && e.emanacje["Igły Zgorszenia"]?.poziom === "Poziom Mocy 5", { p: e.poziomy, e: e.emanacje });
  R.ok("wybór poziomu: Ogień 1–6 (Intuicja 6), Igły Zgorszenia 5–6 (suma wymaganej Mocy)", eq(e.emanacje["Ogień"]?.opcje, ["1", "2", "3", "4", "5", "6"]) && eq(e.emanacje["Igły Zgorszenia"]?.opcje, ["5", "6"]), { o: e.emanacje["Ogień"]?.opcje, i: e.emanacje["Igły Zgorszenia"]?.opcje });
  R.ok("Igły Zgorszenia: wymagania „Gniew 4 · Smutek 1”, bez Wzmocnień przy poziomie 5", /Gniew 4 · Smutek 1/.test(e.emanacje["Igły Zgorszenia"]?.info ?? "") && !/Wzmocnienia/.test(e.emanacje["Igły Zgorszenia"]?.info ?? ""), e.emanacje["Igły Zgorszenia"]?.info);
  const e1 = await (async () => { await panelMagii(gr, CZ1); return emocjeNaKarcie(gr, CZ1); })();
  R.ok("Czarownik na poziomie 1: Rozładowanie (2), bez Oczyszczenia", /Rozładowanie \(2\)/.test(e1.rozladowanie?.t ?? "") && !e1.oczyszczenie, { r: e1.rozladowanie, o: e1.oczyszczenie });
  await gr.screenshot({ path: OUT + "162-sekcja-dzika-magia.png" }).catch(() => {});
});

await krok("3.2 Skupienie (A i R) i Moc emocji", async () => {
  await zeruj(mg, CZA, CZ1);
  const od = await znacznik(gr);
  const r = await inkantuj(gr, CZA, null, { sel: SKUPIENIE("gniew"), k: ile(2) });
  R.ok("okno Skupienia: tytuł „Skupienie: Gniew”, bez Trudności", r.okno.tytul === "Skupienie: Gniew" && r.okno.trudnosc === null, r.okno);
  const m = await czekajNa(gr, od, /skupia Moc: Gniew \+2, razem 2/);
  let s = await st(gr, CZA);
  R.ok("2 sukcesy: Gniew 2, karta „skupia Moc: Gniew +2, razem 2”, −1 Akcji i Koncentracji, Dzika Magia trwa", !!m && s.emocje.gniew === 2 && s.A === 1 && s.konMod === -1 && s.forma === "emocje", { m: m?.t, s: [s.emocje, s.A, s.konMod, s.forma] });
  const e = await az(async () => { const x = await emocjeNaKarcie(gr, CZA); return x.emanacje["Lanca Gniewu"]?.pasuje && x; });
  R.ok("Lanca Gniewu (Gniew 2) wyróżniona jako pasująca, Ogień nie", e && !e.emanacje["Ogień"].pasuje && !e.wyladowanie.off, e?.emanacje);
  await inkantuj(gr, CZA, null, { sel: SKUPIENIE("smutek", "reakcja"), k: ile(1) });
  s = await st(gr, CZA);
  R.ok("Skupienie za Reakcję: Smutek 1, Reakcja −1; z Mieszanką Emocji bez ostrzeżenia", s.emocje.smutek === 1 && s.R === 0 && s.kroki.length === 2, s);
  // Bez Mieszanki Emocji okno ostrzega przy drugiej emocji.
  await inkantuj(gr, CZ1, null, { sel: SKUPIENIE("gniew"), k: ile(1) });
  const r2 = await inkantuj(gr, CZ1, null, { sel: SKUPIENIE("smutek"), zamknij: true });
  R.ok("Czarownik bez Mieszanki Emocji: okno ostrzega przy drugiej emocji", /Masz już skupioną Moc innej emocji \(Gniew\)\. Bez Mieszanki Emocji/.test(r2.okno.uwaga), r2.okno.uwaga);
  await zeruj(mg, CZ1);
});

await krok("3.3 Wyładowanie udane: karta z Nałóż i Przesyceniami", async () => {
  // Zaklęcie z kroku 3.2 trwa (Gniew 2, Smutek 1); gdy krok idzie sam, skupiamy od nowa.
  if ((await st(gr, CZA)).emocje.gniew !== 2) { await zeruj(mg, CZA); await inkantuj(gr, CZA, null, { sel: SKUPIENIE("gniew"), k: ile(2) }); await inkantuj(gr, CZA, null, { sel: SKUPIENIE("smutek", "reakcja"), k: ile(1) }); }
  await mg.evaluate(n => game.actors.getName(n).update({ "system.akcje.wartosc": 2 }), CZA);
  await cel(gr, W);
  const od = await znacznik(gr);
  const r = await inkantuj(gr, CZA, null, { sel: WYLADOWANIE, k: ile(4) });
  R.ok("okno „Wyładowanie: Lanca Gniewu”, Trudność 2 (Moc)", r.okno.tytul === "Wyładowanie: Lanca Gniewu" && r.okno.trudnosc === 2, r.okno);
  R.ok("okno Wyładowania ma pozycję Dzikiego Maga „Pierwsza Emocja” (+2, do zaznaczenia)", wiersz(r.okno, "Pierwsza Emocja")?.on === false, r.okno.wiersze);
  const k = await czekajNa(gr, od, /wyładowuje Emanację „Lanca Gniewu”\. Wzmocnienia: 0, Przesycenia: 2\./);
  R.ok("karta: „Wzmocnienia: 0, Przesycenia: 2” (4 sukcesy przy Trudności 2)", !!k, (await nowe(gr, od)).map(m => m.t.slice(0, 160)));
  const rk = await az(async () => (await ramki(gr, k?.id)).find(x => x.nazwa === "Lanca Gniewu"));
  R.ok("„Nałóż” przy Lancy Gniewu", rk?.przyciski.some(b => b.t === `Nałóż: ${W}`), rk ?? await ramki(gr, k?.id));
  const ob = await az(() => gr.evaluate(id => document.querySelector(`.chat-log li[data-message-id="${id}"] .eleora-obszar button`)?.textContent.trim(), k?.id), 3000);
  R.ok("Lanca Gniewu (linia) ma też „Połóż obszar”", ob === "Połóż obszar", { ob, obszar: k?.obszar });
  const s = await st(gr, CZA);
  R.ok("po Wyładowaniu Gniew 0, Smutek 1 zostaje, zaklęcie trwa", s.emocje.gniew === 0 && s.emocje.smutek === 1 && s.forma === "emocje", s.emocje);
  const przed = await st(mg, W);
  await wRamce(gr, k.id, "Lanca Gniewu", "Nałóż: " + W);
  const po = await az(async () => { const x = await st(mg, W); return (JSON.stringify(x.efekty) !== JSON.stringify(przed.efekty) || x.fiz + x.obu !== przed.fiz + przed.obu) && x; }, 5000);
  R.ok("„Nałóż” Lancy Gniewu zmienia cel (obrażenia albo efekt)", !!po, { przed: [przed.fiz, przed.obu, przed.efekty], po: po && [po.fiz, po.obu, po.efekty] });
  await li(gr, k.id).screenshot({ path: OUT + "162-wyladowanie.png" }).catch(() => {});
  await cel(gr);
});

await krok("3.4 Oczyszczenie i Rozładowanie z listy akcji", async () => {
  if ((await st(gr, CZA)).emocje.smutek !== 1) { await zeruj(mg, CZA); await inkantuj(gr, CZA, null, { sel: SKUPIENIE("smutek"), k: ile(1) }); }
  await mg.evaluate(n => game.actors.getName(n).update({ "system.reakcje.wartosc": 1 }), CZA);
  let od = await znacznik(gr);
  const b = await zListy(gr, CZA, "^Oczyszczenie");
  R.ok("„Oczyszczenie” jest na liście reakcji", /Reakcj/.test(b.kolumna ?? ""), b);
  const o = await oknoEmocji(gr, "smutek");
  const m = await czekajNa(gr, od, /oczyszcza umysł: Moc emocji Smutek znika/);
  let s = await st(gr, CZA);
  R.ok("Oczyszczenie: Smutek 0, Reakcja −1, zaklęcie się kończy (żadna emocja nie ma Mocy)", !!m && s.emocje.smutek === 0 && s.R === 0 && s.forma === "" && s.konMod === 0, { o, m: m?.t, s: [s.emocje, s.R, s.forma, s.konMod] });
  await zeruj(mg, CZA);
  await inkantuj(gr, CZA, null, { sel: SKUPIENIE("gniew"), k: ile(5) });
  od = await znacznik(gr);
  const b2 = await zListy(gr, CZA, "^Rozładowanie");
  R.ok("„Rozładowanie” jest na liście reakcji", /Reakcj/.test(b2.kolumna ?? ""), b2);
  const o2 = await oknoEmocji(gr, "gniew", 4);
  R.ok("okno Rozładowania: „najwyżej 4”, pole z limitem 4", /najwyżej 4/.test(o2.tekst) && o2.max === "4", o2);
  const m2 = await czekajNa(gr, od, /rozładowuje Moc: Gniew −4/);
  s = await st(gr, CZA);
  R.ok("Rozładowanie: Gniew 5 → 1, karta ze skutkiem (8 obrażeń Ogłuszających), Reakcja −1", !!m2 && /8 obrażeń Ogłuszających/.test(m2.t) && s.emocje.gniew === 1 && s.R === 0, { m2: m2?.t, s: [s.emocje, s.R] });
  await zeruj(mg, CZA);
});

await krok("3.4b Rozładowanie: „Nałóż”, „Odskok” i obszar", async () => {
  // The target stands next to Czarownik (4, 6).
  await mg.evaluate(async n => { await canvas.scene.tokens.find(t => t.name === n).update({ x: 500, y: 600 }, { animate: false }); await game.actors.getName(n).update({ "system.reakcje.wartosc": 1 }); }, W);
  const rozladuj = async (emocja, moc, ile_, ...cele) => {
    await zeruj(mg, CZA); await cel(gr);
    await inkantuj(gr, CZA, null, { sel: SKUPIENIE(emocja), k: ile(moc) });
    await cel(gr, ...cele);
    const od = await znacznik(gr);
    await zListy(gr, CZA, "^Rozładowanie"); await oknoEmocji(gr, emocja, ile_);
    return czekajNa(gr, od, /rozładowuje Moc/);
  };
  const zdrowie = () => mg.evaluate(n => canvas.scene.tokens.find(t => t.name === n).actor.system.zdrowie.obuchowe, W);
  const m = await rozladuj("gniew", 3, 1, W);
  const uMG = await az(async () => { const r = await ramki(mg, m.id); return r.some(x => x.nazwa === "Odskok") ? r : null; });
  const uGracza = await ramki(gr, m.id);
  const ma = (r, t) => !!r?.some(x => x.przyciski.some(p => p.t.startsWith(t)));
  R.ok("Gniew: MG ma „Odskok”, „Nałóż” i „Połóż obszar”", ma(uMG, `Odskok: ${W}`) && ma(uMG, `Nałóż: ${W}`) && ma(uMG, "Połóż obszar"), uMG);
  R.ok("Gniew: gracz nie ma „Odskoku” cudzej postaci, ma „Nałóż”", !ma(uGracza, "Odskok") && ma(uGracza, `Nałóż: ${W}`), uGracza);
  await kosci(mg, ile(2));
  await wRamce(mg, m.id, "Odskok", `Odskok: ${W}`);
  const okno = mg.locator(".eleora-okno-testu").last(); await okno.waitFor({ timeout: 6000 });
  await okno.locator("button[data-action=ok]").click();
  const wynik = await az(async () => (await ramki(gr, m.id)).find(x => x.napisy.some(t => t.includes("Odskok, 2 m"))));
  const reakcje = await mg.evaluate(n => canvas.scene.tokens.find(t => t.name === n).actor.system.reakcje.wartosc, W);
  R.ok("Odskok: karta pokazuje 2 m także graczowi, Reakcja −1", !!wynik && reakcje === 0, { r: await ramki(gr, m.id), reakcje });
  const przed = await zdrowie();
  await wRamce(gr, m.id, "Rozładowanie: Gniew", `Nałóż: ${W}`);
  R.ok("„Nałóż” zadaje 2 obrażenia Ogłuszające (cel bez Odporności)", await az(async () => (await zdrowie()) === przed + 2), [przed, await zdrowie()]);
  await li(mg, m.id).screenshot({ path: OUT + "162-rozladowanie-gniew.png" }).catch(() => {});
  await li(mg, m.id).locator(".zastosowano.cofalny").first().click({ button: "right" });
  R.ok("prawy klik cofa obrażenia", await az(async () => (await zdrowie()) === przed), await zdrowie());

  const s = await rozladuj("smutek", 3, 2, W);
  await wRamce(gr, s.id, "Rozładowanie: Smutek", `Nałóż: ${W}`);
  R.ok("Smutek: Unieruchomienie z Siłą 2", await az(() => mg.evaluate(n => canvas.scene.tokens.find(t => t.name === n).actor.silaUnieruchomienia === 2, W)), await ramki(gr, s.id));
  const t = await rozladuj("strach", 3, 2);
  await wRamce(gr, t.id, "Rozładowanie: Strach", "Nałóż");
  R.ok("Strach: +2 kości Obrony na Czarowniku", await az(() => mg.evaluate(n => game.actors.getName(n).items.some(i => i.type === "efekt" && i.system.efekty.some(e => e.cel === "obrona" && e.wartosc === 2)), CZA)), await ramki(gr, t.id));
  await cel(gr); await zeruj(mg, CZA, W);
  await mg.evaluate(async ([a, b]) => { for (const x of [game.actors.getName(a), canvas.scene.tokens.find(t => t.name === b).actor]) await x.deleteEmbeddedDocuments("Item", x.items.filter(i => i.type === "efekt").map(i => i.id)); }, [CZA, W]);
});

await krok("3.5 Wyładowanie nieudane: Zerwanie i Wybuch Mocy z tabeli", async () => {
  await zeruj(mg, CZA);
  await inkantuj(gr, CZA, null, { sel: SKUPIENIE("gniew"), k: ile(1) });
  let od = await znacznik(gr);
  await inkantuj(gr, CZA, null, { sel: WYLADOWANIE, k: [1] });
  const z = await czekajNa(gr, od, /zostaje zerwane/);
  R.ok("porażka Wyładowania (Ogień): Zerwanie „Inkantacja się nie udała.” ze skutkiem Wybuch Mocy", /Inkantacja się nie udała\./.test(z?.t ?? "") && /Wybuch Mocy/.test(z?.t ?? ""), z?.t);
  const rz = await az(async () => (await ramki(gr, z.id)).find(x => x.przyciski.length));
  R.ok("przycisk „Rzuć na Wybuch Mocy: Gniew (Moc 1)” u gracza i u MG", rz?.przyciski.some(b => b.t === "Rzuć na Wybuch Mocy: Gniew (Moc 1)") && (await az(async () => (await ramki(mg, z.id)).some(x => x.przyciski.some(b => /Wybuch Mocy: Gniew/.test(b.t))))), rz);
  const s = await st(gr, CZA);
  R.ok("po Zerwaniu Moc emocji 0, zaklęcie nie trwa, Koncentracja wraca", s.emocje.gniew === 0 && s.forma === "" && s.konMod === 0, s);
  od = await znacznik(gr);
  await kosci(gr, [3]);
  await wRamce(gr, z.id, null, "Rzuć na Wybuch Mocy");
  const t = await az(async () => (await nowe(gr, od)).find(m => /Wybuch Mocy \(Gniew\), Skumulowana Moc 1/.test(m.flavor + " " + m.t)), 8000);
  R.ok("rzut w tabeli „Wybuch Mocy: Gniew” (wiadomość z wynikiem tabeli)", !!t, (await nowe(gr, od)).map(m => [m.flavor, m.t.slice(0, 120)]));
  const napis = await az(async () => (await ramki(gr, z.id)).flatMap(x => x.napisy).find(x => /Wybuch Mocy rzucony: Gniew/.test(x)));
  R.ok("przycisk zamienia się w napis „Wybuch Mocy rzucony: Gniew”", !!napis, await ramki(gr, z.id));
  await li(gr, z.id).screenshot({ path: OUT + "162-zerwanie-wybuch.png" }).catch(() => {});
  if (t) await li(gr, t.id).screenshot({ path: OUT + "162-wybuch-tabela.png" }).catch(() => {});
  // Brak pasującej Emanacji: pytanie, potem Zerwanie.
  await zeruj(mg, CZA);
  await inkantuj(gr, CZA, null, { sel: SKUPIENIE("gniew"), k: ile(3) });
  od = await znacznik(gr);
  await panelMagii(gr, CZA);
  await naKarcie(gr, CZA, WYLADOWANIE);
  const d = gr.locator(".application.dialog:not(.eleora-okno-testu)").last();
  await d.waitFor({ timeout: 6000 });
  const pyt = (await d.innerText()).replace(/\s+/g, " ");
  await d.locator("button[data-action=yes]").click();
  const z2 = await czekajNa(gr, od, /zostaje zerwane/);
  R.ok("Gniew 3 bez Emanacji: pytanie „…wywoła Wybuch Mocy. Wyładować mimo to?”, potem Zerwanie „nie pasuje żadna Emanacja”", /Wyładować mimo to\?/.test(pyt) && /Do skupionej Mocy nie pasuje żadna Emanacja\./.test(z2?.t ?? ""), { pyt, z2: z2?.t });
  // Ręczny Wybuch Mocy z przycisku w sekcji.
  od = await znacznik(gr);
  await naKarcie(gr, CZA, "[data-action=wybuchMocy]");
  const o = await oknoEmocji(gr, "radosc", 2, "moc");
  const t2 = await az(async () => (await nowe(gr, od)).find(m => /Wybuch Mocy \(Radość\), Skumulowana Moc 2/.test(m.flavor + " " + m.t)), 8000);
  R.ok("„Wybuch Mocy” w sekcji: okno emocji i Mocy, rzut w tabeli Radości", o.opcje.length === 4 && !!t2, { o, nowe: (await nowe(gr, od)).map(m => m.flavor) });
  await zeruj(mg, CZA);
});

await krok("3.6 Emanacja złożona: Igły Zgorszenia", async () => {
  await zeruj(mg, CZA); await cel(gr, W);
  await przypisz(CZA, "Igły Zgorszenia", 5);
  await inkantuj(gr, CZA, null, { sel: SKUPIENIE("gniew"), k: ile(4) });
  await mg.evaluate(n => game.actors.getName(n).update({ "system.akcje.wartosc": 2 }), CZA);
  await inkantuj(gr, CZA, null, { sel: SKUPIENIE("smutek"), k: ile(1) });
  await mg.evaluate(n => game.actors.getName(n).update({ "system.akcje.wartosc": 2 }), CZA);
  const e = await az(async () => { const x = await emocjeNaKarcie(gr, CZA); return x.emanacje["Igły Zgorszenia"]?.pasuje && x; });
  R.ok("Gniew 4 + Smutek 1: Igły Zgorszenia (przypisane do 5) pasują", !!e, (await emocjeNaKarcie(gr, CZA)).emanacje);
  let od = await znacznik(gr);
  const r = await inkantuj(gr, CZA, null, { sel: WYLADOWANIE, k: ile(5) });
  R.ok("okno „Wyładowanie: Igły Zgorszenia”, Trudność 5 (suma Mocy obu emocji)", r.okno.tytul === "Wyładowanie: Igły Zgorszenia" && r.okno.trudnosc === 5, r.okno);
  const k = await czekajNa(gr, od, /wyładowuje Emanację „Igły Zgorszenia”/);
  R.ok("przypisanie do poziomu 5 (bazowy): „Wzmocnienia: 0” — bez darmowych Wzmocnień", /Wzmocnienia: 0, Przesycenia: 0\./.test(k?.t ?? ""), k?.t);
  const rk = await az(async () => (await ramki(gr, k?.id)).find(x => x.nazwa === "Igły Zgorszenia"));
  R.ok("„Nałóż” przy Igłach z „Ile razy” 0", rk?.pole === "0", rk);
  let s = await az(async () => { const x = await st(gr, CZA); return x.forma === "" && x; }, 8000) || await st(gr, CZA);
  R.ok("Wyładowanie zużywa obie emocje: Gniew 0, Smutek 0, zaklęcie się kończy", s.emocje.gniew === 0 && s.emocje.smutek === 0 && s.forma === "", s);
  // Przypisanie do 6: jedno Wzmocnienie.
  await przypisz(CZA, "Igły Zgorszenia", 6);
  const e6 = await emocjeNaKarcie(gr, CZA);
  R.ok("przypisane do 6: na liście w „Poziom Mocy 6” z „Wzmocnienia 1”", e6.emanacje["Igły Zgorszenia"]?.poziom === "Poziom Mocy 6" && /Wzmocnienia 1/.test(e6.emanacje["Igły Zgorszenia"]?.info ?? ""), e6.emanacje["Igły Zgorszenia"]);
  await zeruj(mg, CZA);
  await inkantuj(gr, CZA, null, { sel: SKUPIENIE("gniew"), k: ile(5) });
  await mg.evaluate(n => game.actors.getName(n).update({ "system.akcje.wartosc": 2 }), CZA);
  await inkantuj(gr, CZA, null, { sel: SKUPIENIE("smutek"), k: ile(1) });
  await mg.evaluate(n => game.actors.getName(n).update({ "system.akcje.wartosc": 2 }), CZA);
  od = await znacznik(gr);
  await inkantuj(gr, CZA, null, { sel: WYLADOWANIE, k: ile(6) });
  const k6 = await czekajNa(gr, od, /wyładowuje Emanację „Igły Zgorszenia”/);
  R.ok("przypisane do 6, Moc 5 + 1: „Wzmocnienia: 1”", /Wzmocnienia: 1,/.test(k6?.t ?? ""), k6?.t);
  await przypisz(CZA, "Igły Zgorszenia", 5);
  await cel(gr); await zeruj(mg, CZA);
});

await krok("4.1 Bard: premia Instrumentu do Koncentracji", async () => {
  await zeruj(mg, BARD);
  const zd = (await st(mg, BARD)).przedmioty.filter(x => x.startsWith("zdolnosc:")).map(x => x.slice(9));
  R.ok("Bard 6 ma Muzykę Duszy i Ciągłość Pieśni", zd.includes("Muzyka Duszy") && zd.includes("Ciągłość Pieśni"), zd);
  const k0 = (await st(mg, BARD)).kon;
  await panelMagii(gr, BARD);
  let e = await emocjeNaKarcie(gr, BARD);
  R.ok("sekcja: lista „Pieśni Barda” i „Premia Instrumentu do Koncentracji: +0”", e.naglowki.some(h => h.startsWith("Pieśni Barda")) && /\+0$/.test(e.instrument) && Object.keys(e.piesni).length === 2, { n: e.naglowki, i: e.instrument, p: e.piesni });
  const dodaj = async (lista) => { const r = await zKompendiow(mg, lista); await dodajPrzedmioty(mg, BARD, r.wynik); await czekaj(1500); };
  const usun = nazwa => mg.evaluate(([n, x]) => game.actors.getName(n).items.getName(x)?.delete(), [BARD, nazwa]);
  await dodaj([["przedmioty", "Instrument Prosty"]]);
  let s = await az(async () => { const x = await st(mg, BARD); return x.premiaInstr === 1 && x; });
  R.ok("z Instrumentem Prostym: premia 1, Koncentracja +1", s && s.kon === k0 + 1, { k0, s: s && [s.premiaInstr, s.kon] });
  await usun("Instrument Prosty");
  await dodaj([["atuty", "Pieśniarz"]]);
  s = await az(async () => { const x = await st(mg, BARD); return x.premiaInstr === 1 && x; });
  R.ok("z atutem Pieśniarz (głos): premia 1", !!s, await st(mg, BARD));
  await dodaj([["przedmioty", "Instrument Zaawansowany"]]);
  s = await az(async () => { const x = await st(mg, BARD); return x.premiaInstr === 2 && x; });
  R.ok("Pieśniarz i Instrument Zaawansowany: premia 2 (najlepszy, bez sumowania)", s && s.kon === k0 + 2, await st(mg, BARD));
  await panelMagii(gr, BARD);
  e = await az(async () => { const x = await emocjeNaKarcie(gr, BARD); return /\+2$/.test(x.instrument) && x; });
  R.ok("sekcja pokazuje „Premia Instrumentu do Koncentracji: +2”", !!e, (await emocjeNaKarcie(gr, BARD)).instrument);
  await mg.evaluate(n => { const a = game.actors.getName(n); return a.items.find(i => i.name === "Instrument Zaawansowany")?.update({ "system.miejsce": "schowek" }); }, BARD);
  s = await az(async () => { const x = await st(mg, BARD); return x.premiaInstr === 1 && x; });
  R.ok("Instrument w schowku się nie liczy (zostaje głos: 1)", !!s, await st(mg, BARD));
  await usun("Instrument Zaawansowany"); await usun("Pieśniarz");
  await az(async () => (await st(mg, BARD)).premiaInstr === 0);
});

await krok("4.2 Bard: Pieśń, Ciągłość Pieśni i Moc emocji", async () => {
  await zeruj(mg, BARD); await cel(gr, W);
  const P1 = "Pieśń o Wędrówce Braci";
  let od = await znacznik(gr);
  const r = await inkantuj(gr, BARD, P1, { sel: PIESN(), k: ile(3) });
  R.ok("okno „Pieśń: Pieśń o Wędrówce Braci”: Trudność 2, pozycja Występy, „Ciągłość Pieśni” niezaznaczona", r.okno.tytul === `Pieśń: ${P1}` && r.okno.trudnosc === 2 && !!wiersz(r.okno, "Występy") && wiersz(r.okno, "Ciągłość Pieśni")?.on === false, r.okno);
  const k = await czekajNa(gr, od, /śpiewa Pieśń „Pieśń o Wędrówce Braci”\. Wzmocnienia: 1\./);
  const s = await st(gr, BARD);
  R.ok("udana Pieśń (3 sukcesy, Trudność 2): Wzmocnienia 1, Moc Radości rośnie, −1 Koncentracji", !!k && s.emocje.radosc >= 2 && s.konMod === -1 && s.forma === "emocje", { k: k?.t, s: [s.emocje, s.konMod, s.forma] });
  const rk = await az(async () => (await ramki(gr, k?.id))[0]);
  R.ok("karta Pieśni ma „Nałóż” z „Ile razy” 1", rk?.pole === "1" && rk.przyciski.some(b => /^Nałóż/.test(b.t)), rk);
  const rad = s.emocje.radosc;
  od = await znacznik(gr);
  const r2 = await inkantuj(gr, BARD, P1, { sel: PIESN("reakcja"), k: ile(2) });
  R.ok("druga ta sama Pieśń: „Ciągłość Pieśni” zaznaczona sama (+2)", wiersz(r2.okno, "Ciągłość Pieśni")?.on === true && wiersz(r2.okno, "Ciągłość Pieśni")?.v === "2", r2.okno.wiersze);
  const s2 = await st(gr, BARD);
  R.ok("druga Pieśń za Reakcję: Moc Radości rośnie dalej", s2.emocje.radosc > rad && s2.R === 0, { przed: rad, po: s2.emocje });
  const r3 = await inkantuj(gr, BARD, "Pieśń o Upadku Uzny", { sel: PIESN(), zamknij: true });
  R.ok("inna Pieśń: „Ciągłość Pieśni” niezaznaczona", wiersz(r3.okno, "Ciągłość Pieśni")?.on === false, r3.okno.wiersze);
  od = await znacznik(gr);
  await mg.evaluate(n => game.actors.getName(n).update({ "system.akcje.wartosc": 2 }), BARD);
  await inkantuj(gr, BARD, "Pieśń o Upadku Uzny", { sel: PIESN(), k: [1] });
  const nie = await czekajNa(gr, od, /Pieśń „Pieśń o Upadku Uzny” nie wyszła, więc Moc się nie skupia/);
  const s3 = await st(gr, BARD);
  R.ok("nieudana Pieśń: „nie wyszła”, Smutek bez zmian, bez Wybuchu", !!nie && s3.emocje.smutek === 0 && !(await nowe(gr, od)).some(m => m.wybuch), nie?.t);
  await li(gr, k.id).screenshot({ path: OUT + "162-piesn.png" }).catch(() => {});
  await cel(gr); await zeruj(mg, BARD);
});

if (nakladanie && nakladanie !== "recznie") await mg.evaluate(v => game.settings.set("tales-of-eleora", "nakladanieEfektow", v), nakladanie).catch(() => {});
await koniec();
