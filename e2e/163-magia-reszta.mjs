// Stage 5, points 5–7: magic abilities and feats in the window, old data (simple spell, world without the content
// module) and the dark theme. Accounts Gamemaster + Gracz; actors "T17 …". Run: node 163-magia-reszta.mjs [step regexp].
// The step "6.2 bez modułu" reloads the GM page twice (module off, module on); it runs last.
import { start, OUT, czekaj, az, eq, li, ile, znacznik, nowe, czekajNa, st, zeruj, panelMagii, naKarcie, inkantuj, wiersz, zaznacz, pole,
  ocena, ramki, wRamce, arkanaNaKarcie, wiaraNaKarcie, emocjeNaKarcie, cel, zKompendiow, dodajPrzedmioty, kontrast, motyw, kosci,
  SLOWO, MODLITWA, ZAKLECIE, SKUPIENIE, WYLADOWANIE, PIESN, SCENA } from "./pomoc-160.mjs";
import { przygotuj, A } from "./160-przygotuj.mjs";

const { R, mg, gr, krok, koniec, zamknijOkna } = await start("163");
const { MAG, GRA, SZA, KAP, CZA, BARD, STARY, W } = A;
let nakladanie = null, ui0 = null;

/** Element screenshot; when it fails (element taller than the window, animation), a screenshot of the whole page. */
const zrzut = (loc, path) => loc.screenshot({ path, timeout: 8000 }).catch(() => gr.screenshot({ path }).catch(() => {}));

async function zacznij(n, formula) {
  await panelMagii(gr, n);
  const ok = await az(() => gr.evaluate(([n, formula]) => {
    const a = game.actors.getName(n), i = a.items.getName(formula);
    const b = a.sheet.element.querySelector(`.formula-arkanow[data-item-id="${i?.id}"] button[data-action=zacznijFormule]`);
    if (!b) return false; b.click(); return true;
  }, [n, formula]), 5000);
  if (!ok) throw new Error(`brak „Zacznij” przy ${formula}`);
  await czekaj(600);
}

await krok("przygotuj", async () => {
  const r = await przygotuj(mg, gr, R); nakladanie = r.nakladanie;
  R.ok("przygotuj: wszystkie wpisy są w kompendiach", !r.brak.length, r.brak);
  ui0 = await gr.evaluate(() => game.settings.get("core", "uiConfig"));
});

await krok("5.1 Telekineza: darmowe Wzmocnienia w „Ile razy”", async () => {
  await zeruj(mg, GRA, W); await cel(gr);
  await zacznij(GRA, "Podstawowa Formuła");
  const r = await inkantuj(gr, GRA, "Wystrzał", { k: ile(8), ustaw: o => pole(o, "wzmocnienia", 1) });
  const t = wiersz(r.okno, "Telekineza");
  R.ok("okno Intencji Kinetycznej: pozycja „Telekineza” zaznaczona, opis „Darmowe Wzmocnienia: 2”", t?.on === true && /Darmowe Wzmocnienia: 2/.test(t.opis), r.okno.wiersze);
  R.ok("Trudność rośnie tylko za wybrane Wzmocnienie (2 + 2 = 4)", r.okno.trudnosc === 4, r.okno);
  const tk = (await li(gr, r.karta.id).innerText()).replace(/\s+/g, " ");
  R.ok("karta słowa: 3 Wzmocnienia, w tym 2 darmowe", /Wzmocnienia: 3/.test(tk) && /darmowe: 2/.test(tk), tk.slice(0, 400));
  await inkantuj(gr, GRA, "Pocisk", { k: ile(3) });
  await cel(gr, W);
  const od = await znacznik(gr);
  await inkantuj(gr, GRA, "Na Siebie", { k: ile(3) });
  const k = await czekajNa(gr, od, /Efekty słów/);
  R.ok("karta efektów: „Wystrzał · Wzmocnienia: 3” (darmowe doliczone)", /Wystrzał · Wzmocnienia: 3/.test(k?.t ?? ""), k?.t);
  const rk = await az(async () => (await ramki(gr, k?.id)).find(x => x.nazwa === "Wystrzał"));
  R.info(`ramka Wystrzału: ${JSON.stringify(rk)} (Oślepienie nie rośnie ze Wzmocnieniami, więc bez pola „Ile razy”)`);
  await cel(gr); await zeruj(mg, GRA, W);
});

await krok("5.2 Szkoła Iluzji: niższy poziom zaklęcia", async () => {
  await zeruj(mg, SZA);
  await zacznij(SZA, "Podstawowa Formuła");
  const r2 = await inkantuj(gr, SZA, "Uderzenie", { k: ile(3) });
  const o2 = await ocena(gr, r2.karta.id);
  R.ok("słowo innego rodzaju (Uderzenie): bez obniżki, Trudność 1", !/dla ciebie/.test(o2.podtytul) && r2.okno.trudnosc === 1, { tr: r2.okno.trudnosc, p: o2.podtytul });
  const r = await inkantuj(gr, SZA, "Niebezpieczeństwo", { k: ile(3) });
  const o = await ocena(gr, r.karta.id);
  R.ok("Projekcja Iluzji poziomu 3: Trudność 2, karta „Poziom 3 (dla ciebie poziom 2)”", r.okno.trudnosc === 2 && /Poziom 3 \(dla ciebie poziom 2\)/.test(o.podtytul), { tr: r.okno.trudnosc, p: o.podtytul, uwaga: r.okno.uwaga });
  await zeruj(mg, SZA);
});

await krok("5.3 Ulubione Słowo, Magiczna Księga i Specjalizacja Magiczna", async () => {
  await zeruj(mg, MAG);
  const r = await zKompendiow(mg, [["przedmioty", "Magiczna Księga"], ["atuty", "Specjalizacja Magiczna"]]);
  R.ok("Magiczna Księga i Specjalizacja Magiczna są w kompendiach", !r.brak.length, r.brak);
  await dodajPrzedmioty(mg, MAG, r.wynik);
  await czekaj(1200);
  await zacznij(MAG, "Podstawowa Formuła");
  let sumy = {};
  const o = await inkantuj(gr, MAG, "Uderzenie", { zamknij: true, ustaw: async ok => {
    const suma = () => ok.evaluate(el => Number(el.querySelector("[data-suma]")?.textContent));
    sumy.przed = await suma();
    await zaznacz(ok, "Ulubione Słowo"); sumy.ulubione = await suma();
    await zaznacz(ok, "Magiczna Księga"); sumy.ksiega = await suma();
    await zaznacz(ok, "Specjalizacja Magiczna"); sumy.spec = await suma();
  } });
  R.ok("pozycje „Ulubione Słowo” (+2), „Magiczna Księga” (+2), „Specjalizacja Magiczna” (+1) w oknie słowa", wiersz(o.okno, "Ulubione Słowo")?.v === "2" && wiersz(o.okno, "Magiczna Księga")?.v === "2" && wiersz(o.okno, "Specjalizacja Magiczna")?.v === "1", o.okno.wiersze);
  R.ok("zaznaczenie dolicza kości do puli: +2, +2, +1", sumy.ulubione - sumy.przed === 2 && sumy.ksiega - sumy.ulubione === 2 && sumy.spec - sumy.ksiega === 1, sumy);
  // Księga w schowku: bez pozycji.
  await mg.evaluate(n => game.actors.getName(n).items.getName("Magiczna Księga").update({ "system.miejsce": "schowek" }), MAG);
  await czekaj(800);
  const o2 = await inkantuj(gr, MAG, "Uderzenie", { zamknij: true });
  R.ok("Magiczna Księga w schowku: pozycji nie ma", !wiersz(o2.okno, "Magiczna Księga"), o2.okno.wiersze.map(w => w.n));
  // Księga i Specjalizacja działają też w oknie modlitwy i Emanacji.
  await dodajPrzedmioty(mg, KAP, r.wynik.map(x => foundry_clone(x)));
  await czekaj(1200);
  const o3 = await inkantuj(gr, KAP, "Podstawowa Inwokacja", { sel: MODLITWA, zamknij: true });
  R.ok("okno modlitwy Kapłana ma pozycje „Magiczna Księga” i „Specjalizacja Magiczna”", !!wiersz(o3.okno, "Magiczna Księga") && !!wiersz(o3.okno, "Specjalizacja Magiczna"), o3.okno.wiersze.map(w => w.n));
  await mg.evaluate(l => { for (const n of l) { const a = game.actors.getName(n); a.deleteEmbeddedDocuments("Item", a.items.filter(i => ["Magiczna Księga"].includes(i.name) || i.name.startsWith("Specjalizacja Magiczna")).map(i => i.id)); } }, [MAG, KAP]);
  await zeruj(mg, MAG, KAP);
});
function foundry_clone(x) { return JSON.parse(JSON.stringify(x)); }

await krok("6.1 stare dane: proste zaklęcie (zaklecie) działa", async () => {
  await zeruj(mg, STARY, W); await cel(gr);
  await panelMagii(gr, STARY);
  const sekcje = await gr.evaluate(n => { const el = game.actors.getName(n).sheet.element; return ["arkana", "wiara", "emocje"].filter(s => el.querySelector(`.panel.magia section.${s}`)); }, STARY);
  R.ok("postać bez archetypu magii: bez sekcji Arkana, Wiara i Dzika Magia", !sekcje.length, sekcje);
  await cel(gr, W);
  const r = await inkantuj(gr, STARY, null, { sel: ZAKLECIE, k: ile(4), ustaw: o => pole(o, "wzmocnienia", 1) });
  R.ok("okno prostego zaklęcia: Trudność 1 + 1 za Wzmocnienie = 2", r.okno.trudnosc === 2 && r.okno.wzmocnienia === 1, r.okno);
  const s = await st(gr, STARY);
  R.ok("po rzucie: −1 Akcji, −1 Koncentracji, trwa proste zaklęcie", s.A === 1 && s.konMod === -1 && s.forma === "proste", s);
  const pasek = await az(async () => { const x = await arkanaNaKarcie(gr, STARY); return x.trwa; });
  R.ok("pasek „Trwa: T17 Iskra (proste zaklęcie) · Inkantacje: 1”", pasek === `Trwa: ${A.STARY.replace("Stary", "Iskra")} (proste zaklęcie) · Inkantacje: 1`, pasek);
  const przed = await st(mg, W);
  await wRamce(gr, r.karta.id, null, "Nałóż: " + W);
  const po = await az(async () => { const x = await st(mg, W); return x.fiz !== przed.fiz && x; }, 5000);
  R.ok("„Nałóż” zadaje 2 + 1 (Wzmocnienie) Fizyczne minus Pancerz", po && po.fiz - przed.fiz === Math.max(0, 3 - przed.pancerz), { przed: przed.fiz, po: po?.fiz, pancerz: przed.pancerz });
  const od = await znacznik(gr);
  await naKarcie(gr, STARY, "button[data-akcja=resetKoncentracji]");
  const m = await czekajNa(gr, od, /się kończy/);
  R.ok("„Zakończ zaklęcie” kończy proste zaklęcie, Koncentracja wraca", !!m && (await st(gr, STARY)).forma === "" && (await st(gr, STARY)).konMod === 0, m?.t);
  await cel(gr); await zeruj(mg, STARY, W);
});

await krok("7.1 ciemny motyw: okna, panele i karty czatu magii", async () => {
  await zeruj(mg, MAG, KAP, CZA, BARD, W); await cel(gr);
  await motyw(gr, "dark"); await czekaj(800);
  const wynikiOkien = [];
  const zmierzOkno = async (nazwa, n, przedmiot, sel) => {
    await inkantuj(gr, n, przedmiot, { sel, zamknij: false, ustaw: async o => {
      await o.evaluate(e => foundry.applications.instances.get(e.id)?.setPosition({ left: 420, top: 20, height: "auto" })).catch(() => {});
      await czekaj(300);
      const k = await kontrast(o); wynikiOkien.push([nazwa, k]);
      await zrzut(o, OUT + `163-dark-okno-${nazwa}.png`);
    } });
  };
  // Stan do obejrzenia: formuła Maga z kartą efektów, Litania Kapłana, Zerwanie z Wybuchem u Czarownika, Pieśń Barda.
  await zacznij(MAG, "Podstawowa Formuła");
  await zmierzOkno("slowo", MAG, "Uderzenie", SLOWO);
  await inkantuj(gr, MAG, "Pocisk", { k: ile(3) });
  await cel(gr, W);
  await inkantuj(gr, MAG, "Na Siebie", { k: ile(3) });
  await zmierzOkno("modlitwa", KAP, "Podstawowa Inwokacja", MODLITWA);
  await inkantuj(gr, KAP, "Bieżący Wśród Błękitu", { sel: MODLITWA, k: ile(3) });
  await zmierzOkno("skupienie", CZA, null, SKUPIENIE("gniew"));
  await kosci(gr, ile(1));
  // Skupienie z oknem dało Moc gniewu (z kośćmi [6]); Wyładowanie z porażką, żeby była karta Zerwania z Wybuchem.
  await mg.evaluate(n => game.actors.getName(n).update({ "system.magia.emocje.gniew": 1, "system.akcje.wartosc": 2 }), CZA);
  await inkantuj(gr, CZA, null, { sel: WYLADOWANIE, k: [1], ustaw: async o => { await czekaj(200); const k = await kontrast(o); wynikiOkien.push(["wyladowanie", k]); await zrzut(o, OUT + "163-dark-okno-wyladowanie.png"); } });
  await zmierzOkno("piesn", BARD, "Pieśń o Wędrówce Braci", PIESN());
  for (const [n, k] of wynikiOkien) R.ok(`ciemny motyw, okno ${n}: kontrast tekstu ≥ 4,5`, k.min >= 4.5, k);
  // Panele na karcie.
  for (const [n, sekcja, nazwa] of [[MAG, "arkana", "panel-arkana"], [KAP, "wiara", "panel-wiara"], [CZA, "emocje", "panel-dzika-magia"], [BARD, "emocje", "panel-bard"]]) {
    await panelMagii(gr, n);
    const id = await gr.evaluate(n => game.actors.getName(n).sheet.id, n);
    await gr.evaluate(id => foundry.applications.instances.get(id)?.setPosition({ width: 860, height: 980, left: 5, top: 5 }), id);
    await czekaj(400);
    const l = gr.locator(`#${id} .panel.magia section.${sekcja}`).first();
    const k = await kontrast(l);
    R.ok(`ciemny motyw, ${nazwa} na karcie: kontrast ≥ 4,5`, k.min >= 4.5, k);
    await zrzut(l, OUT + `163-dark-${nazwa}.png`);
    const t = await kontrast(gr.locator(`#${id} .panel.magia .trwa-zaklecie, #${id} .panel.magia .trwa-litania`).first()).catch(() => null);
    if (t) R.ok(`ciemny motyw, pasek „Trwa” (${nazwa}): kontrast ≥ 4,5`, t.min >= 4.5, t);
    await gr.evaluate(n => game.actors.getName(n).sheet.close(), n);
  }
  // Karty czatu.
  const wiad = await gr.evaluate(() => game.messages.contents.slice(-40).map(m => ({ id: m.id, t: m.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " "), f: m.flags["tales-of-eleora"] ?? {} })));
  const karty = [
    ["efekty-slow", wiad.filter(m => /Efekty słów/.test(m.t)).at(-1)],
    ["wezwanie", wiad.filter(m => /inkantuje Wezwanie/.test(m.t)).at(-1)],
    ["inwokacja", wiad.filter(m => /inkantuje Inwokację/.test(m.t)).at(-1)],
    ["zerwanie-wybuch", wiad.filter(m => m.f.wybuchMocy).at(-1)],
    ["piesn", wiad.filter(m => /śpiewa Pieśń/.test(m.t)).at(-1)],
    ["skupienie", wiad.filter(m => /skupia Moc/.test(m.t)).at(-1)],
    ["rzut-slowa", wiad.filter(m => m.f.karta && /Uderzenie/.test(m.t)).at(-1)]
  ];
  R.ok("są karty czatu do obejrzenia", karty.every(([, m]) => m), karty.map(([n, m]) => [n, !!m]));
  for (const [n, m] of karty) {
    if (!m) continue;
    const l = li(gr, m.id);
    await l.scrollIntoViewIfNeeded().catch(() => {});
    await l.locator("details").evaluateAll(x => x.forEach(d => { d.open = true; })).catch(() => {});
    const k = await kontrast(l.locator(".message-content").first());
    R.ok(`ciemny motyw, karta czatu „${n}”: kontrast ≥ 4,5`, k.min >= 4.5, k);
    await l.screenshot({ path: OUT + `163-dark-czat-${n}.png` }).catch(() => {});
  }
  await motyw(gr, ui0?.colorScheme?.applications ?? "");
  await cel(gr); await zeruj(mg, MAG, KAP, CZA, BARD, W);
});

await krok("6.2 bez modułu z treścią: karta z panelem Magia się rysuje", async () => {
  await gr.close().catch(() => {});
  const MODUL = "tales-of-eleora-core";
  const przelacz = async wl => {
    await mg.evaluate(([MODUL, wl]) => { const k = foundry.helpers?.ModuleManagement?.SETTING ?? "moduleConfiguration"; const cfg = game.settings.get("core", k); cfg[MODUL] = wl; return game.settings.set("core", k, cfg); }, [MODUL, wl]);
    await mg.reload(); await mg.waitForFunction(() => window.game?.ready === true, null, { timeout: 90000 }); await mg.waitForTimeout(2500);
  };
  const b0 = mg.bledy.length;
  await przelacz(false);
  const bezModulu = await mg.evaluate(M => !game.modules.get(M)?.active, MODUL);
  R.ok("moduł z treścią wyłączony", bezModulu);
  const wyniki = {};
  for (const n of [MAG, KAP, CZA, BARD]) {
    await panelMagii(mg, n);
    wyniki[n] = await mg.evaluate(n => { const el = game.actors.getName(n).sheet.element; return ["arkana", "wiara", "emocje"].filter(s => el.querySelector(`.panel.magia section.${s}`)); }, n);
    await mg.screenshot({ path: OUT + `163-bez-modulu-${n.slice(4)}.png` }).catch(() => {});
    await mg.evaluate(n => game.actors.getName(n).sheet.close(), n);
  }
  R.ok("bez modułu karty Maga, Kapłana, Czarownika i Barda rysują sekcje magii", wyniki[MAG]?.includes("arkana") && wyniki[KAP]?.includes("wiara") && wyniki[CZA]?.includes("emocje") && wyniki[BARD]?.includes("emocje"), wyniki);
  // Wybuch Mocy bez kompendium tabel: sam rzut 1k6 z dopiskiem.
  const od = await znacznik(mg);
  await panelMagii(mg, CZA);
  await naKarcie(mg, CZA, "[data-action=wybuchMocy]");
  const d = mg.locator(".application.dialog:not(.eleora-okno-testu)").last();
  await d.waitFor({ timeout: 6000 }); await d.locator("button[data-action=ok]").click();
  const m = await az(async () => (await nowe(mg, od)).find(x => /Brak kompendium z tabelami/.test(x.flavor + " " + x.t)), 8000);
  R.ok("Wybuch Mocy bez kompendium tabel: rzut 1k6 z dopiskiem „Brak kompendium z tabelami…”", !!m, (await nowe(mg, od)).map(x => x.flavor));
  // „+” w sekcji Arkana bez kompendium nie wywraca karty.
  await panelMagii(mg, MAG);
  await mg.evaluate(n => game.actors.getName(n).sheet.element.querySelector(".panel.magia section.arkana a[data-action=itemDodaj]")?.click(), MAG);
  await czekaj(1500);
  await mg.screenshot({ path: OUT + "163-bez-modulu-dodaj.png" }).catch(() => {});
  await mg.evaluate(async () => { for (const a of [...foundry.applications.instances.values()]) if (a.rendered && a.element?.classList.contains("dialog")) await a.close(); });
  const bledyBez = mg.bledy.slice(b0);
  R.ok("bez modułu: bez błędów w konsoli", !bledyBez.length, bledyBez.slice(0, 5));
  await przelacz(true);
  R.ok("moduł z treścią włączony z powrotem", await mg.evaluate(M => !!game.modules.get(M)?.active, MODUL));
});

if (nakladanie && nakladanie !== "recznie") await mg.evaluate(v => game.settings.set("tales-of-eleora", "nakladanieEfektow", v), nakladanie).catch(() => {});
await koniec();
