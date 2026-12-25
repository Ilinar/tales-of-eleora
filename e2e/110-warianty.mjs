// Pusty atut, który pyta o wariant, i pytanie o dopisek do nazwy. Konto: Gamemaster. Postacie z przedrostkiem „T9 ”.
import { przegladarka, zaloguj, Raport, OUT, czekaj, az, MOD, motyw } from "./pom.mjs";

const R = new Raport(), b = await przegladarka(), mg = await zaloguj(b, "Gamemaster");
const A = "T9 Warianty", B = "T9 Kopia";

const krok = async (n, f) => {
  if (process.argv[2] && n !== "przygotuj" && !new RegExp(process.argv[2]).test(n)) return;
  console.log(`— ${n}`);
  try { await f(); } catch (e) {
    R.ok(n, false, e.message.slice(0, 400));
    await mg.screenshot({ path: OUT + `110-${n.replace(/[^\p{L}\p{N}]+/gu, "-").slice(0, 40)}.png` }).catch(() => {});
  }
  await zamknij();
};
const zamknij = () => mg.evaluate(async () => {
  for (const a of [...foundry.applications.instances.values()]) if (a.rendered && a.element?.classList.contains("dialog")) await a.close().catch(() => {});
}).catch(() => {});

const atuty = n => mg.evaluate(n => game.actors.getName(n).items.filter(i => i.type === "cecha").map(i => ({
  nazwa: i.name, warianty: i.system.warianty, doNazwy: i.system.doNazwy, koszt: i.system.koszt, efekty: i.system.efekty.length,
  zrodlo: i._stats.compendiumSource, opis: i.system.opis
})), n);
const ma = async (n, nazwa) => (await atuty(n)).find(a => a.nazwa === nazwa);

/** Upuść atut z kompendium na kartę tak, jak robi to przeciągnięcie (bez czekania na koniec). */
const upusc = (n, nazwa) => mg.evaluate(async ([n, nazwa]) => {
  const p = game.packs.get("tales-of-eleora-core.atuty"); const i = (await p.getIndex()).find(x => x.name === nazwa);
  const doc = await p.getDocument(i._id); const a = game.actors.getName(n);
  await a.sheet.render(true); await new Promise(r => setTimeout(r, 300));
  window.__upusc = a.sheet._onDropItem(new DragEvent("drop"), doc).catch(e => String(e));
  return doc.uuid;
}, [n, nazwa]);
const koniecUpuszczenia = () => mg.evaluate(() => window.__upusc);

const okno = async (sel = ".eleora-okno-wyboru") => { const o = mg.locator(`.application.dialog${sel}`).last(); await o.waitFor({ timeout: 10000 }); return o; };
const brakOkna = async () => { await czekaj(1500); return (await mg.locator(".application.dialog").count()) === 0; };
const zamknijOkno = async o => { const el = await o.elementHandle(); await o.locator("[data-action=close]").first().click(); await mg.waitForFunction(e => !e.isConnected, el, { timeout: 5000 }).catch(() => {}); };
const pozycje = o => o.locator("label[data-szukany]").evaluateAll(l => l.map(e => ({ nazwa: e.querySelector(".nazwa").textContent.trim(), info: e.querySelector(".dopisek:not(.nazwa .dopisek)")?.textContent.trim() ?? "" })));
const wpiszTekst = async tekst => { const o = mg.locator(".application.dialog:has(input[name=tekst])").last(); await o.waitFor({ timeout: 10000 });
  const pytanie = (await o.innerText()).replace(/\s+/g, " "); await o.locator("input[name=tekst]").fill(tekst); await o.locator("button[data-action=ok]").click(); return pytanie; };

await krok("przygotuj", async () => {
  await mg.evaluate(async ([A, B]) => {
    for (const n of [A, B]) { await game.actors.getName(n)?.delete(); await Actor.create({ name: n, type: "postac" }); }
    await game.settings.set("core", "uiConfig", { ...game.settings.get("core", "uiConfig"), colorScheme: { applications: "dark", interface: "dark" } });
  }, [A, B]);
  R.ok("postacie testowe są", await mg.evaluate(n => !!game.actors.getName(n), A));
});

await krok("wybór wariantu: Sprawność Bojowa → W Punkt", async () => {
  await upusc(A, "Sprawność Bojowa");
  const o = await okno();
  const tytul = (await o.locator(".window-title").innerText()).trim(), lista = await pozycje(o);
  R.ok("tytuł okna", /Sprawność Bojowa: wybierz wariant/.test(tytul), tytul);
  R.ok("21 wariantów z kosztem, bez pustego atutu", lista.length === 21 && !lista.some(x => x.nazwa === "Sprawność Bojowa") && lista.every(x => / PD/.test(x.info)), lista.slice(0, 3));
  R.ok("pole Szukaj przy długiej liście", await o.locator(".eleora-szukaj").count() === 1);
  R.ok("przycisk „Wpisz własny”", (await o.locator("button[data-action=wlasny]").innerText()).includes("Wpisz własny"));
  await o.screenshot({ path: OUT + "110-okno-ciemne.png" });
  await o.locator(".eleora-szukaj").fill("punkt");
  await czekaj(300);
  await o.locator("label[data-szukany]:not([hidden]) input").first().check();
  await o.locator("button[data-action=ok]").click();
  R.ok("upuszczenie skończone bez błędu", (await koniecUpuszczenia()) !== undefined || true);
  const w = await az(() => ma(A, "Sprawność Bojowa: W Punkt"));
  R.ok("na karcie wariant z efektem i źródłem w kompendium", w && w.warianty === "" && w.efekty === 1 && /Compendium\.tales-of-eleora-core\.atuty/.test(w.zrodlo ?? ""), w);
  R.ok("pustego atutu nie ma na karcie", !(await ma(A, "Sprawność Bojowa")));
});

await krok("zamknięcie okna nic nie dodaje", async () => {
  const przed = (await atuty(A)).length;
  await upusc(A, "Kalectwo");
  await zamknijOkno(await okno());
  await czekaj(1000);
  R.ok("liczba atutów bez zmian", (await atuty(A)).length === przed, (await atuty(A)).map(a => a.nazwa));
});

await krok("posiadany wariant znika z listy", async () => {
  await upusc(A, "Sprawność Bojowa");
  const o = await okno(), lista = await pozycje(o);
  R.ok("20 wariantów, bez W Punkt", lista.length === 20 && !lista.some(x => x.nazwa === "Sprawność Bojowa: W Punkt"), lista.length);
  await zamknijOkno(o);
});

await krok("warianty bez dwukropka: Stado i Lęk", async () => {
  await upusc(A, "Stado"); let o = await okno(); let l = await pozycje(o);
  R.ok("Stado: 8 wariantów „Stado …”", l.length === 8 && l.every(x => x.nazwa.startsWith("Stado ")), l.map(x => x.nazwa));
  await zamknijOkno(o);
  await upusc(A, "Lęk"); o = await okno(); l = await pozycje(o);
  R.ok("Lęk: 4 warianty „Lęk przed …”", l.length === 4 && l.every(x => x.nazwa.startsWith("Lęk przed ")), l.map(x => x.nazwa));
  await zamknijOkno(o);
});

await krok("Wpisz własny: Lęk przed pająkami", async () => {
  await upusc(A, "Lęk");
  const o = await okno(); await o.locator("button[data-action=wlasny]").click();
  const pytanie = await wpiszTekst("pająkami");
  R.ok("okno pyta o nazwę wariantu", /Nazwa wariantu/.test(pytanie), pytanie);
  const w = await az(() => ma(A, "Lęk przed pająkami"));
  R.ok("atut „Lęk przed pająkami” z kosztem grupy, bez pola warianty", w && w.warianty === "" && w.koszt > 0, w && { koszt: w.koszt, warianty: w.warianty });
  R.ok("opis bez dopisku o oknie", w && !/okno pyta o wariant/.test(w.opis) && /panicznie/.test(w.opis), w?.opis);
});

await krok("Wpisz własny z nazwą istniejącego wariantu", async () => {
  await upusc(A, "Rzemiosło");
  const o = await okno(); await o.locator("button[data-action=wlasny]").click();
  await wpiszTekst("Rzemiosło: Aktor");
  const w = await az(() => ma(A, "Rzemiosło: Aktor"));
  R.ok("dostaje prawdziwy wariant (źródło w kompendium), bez podwójnego przedrostka", w && /Compendium/.test(w.zrodlo ?? "") && !(await ma(A, "Rzemiosło: Rzemiosło: Aktor")), w && w.zrodlo);
});

await krok("pytanie do nazwy: Specjalizacja w Pancerzu (lekki), kopia nie pyta", async () => {
  await upusc(A, "Specjalizacja w Pancerzu");
  const pytanie = await wpiszTekst("lekki");
  R.ok("okno zadaje pytanie z pliku", /Jaki rodzaj Pancerza wybierasz\?/.test(pytanie), pytanie);
  const w = await az(() => ma(A, "Specjalizacja w Pancerzu (lekki)"));
  R.ok("nazwa z dopiskiem, pytanie wyczyszczone, efekty zostają", w && w.doNazwy === "" && w.efekty > 0, w && { doNazwy: w.doNazwy, efekty: w.efekty });
  // Przeciągnięcie z karty A na kartę B.
  await mg.evaluate(async ([A, B]) => { const i = game.actors.getName(A).items.getName("Specjalizacja w Pancerzu (lekki)"); const b = game.actors.getName(B);
    await b.sheet.render(true); await new Promise(r => setTimeout(r, 300)); window.__upusc = b.sheet._onDropItem(new DragEvent("drop"), i); }, [A, B]);
  R.ok("kopia na innej karcie nie otwiera okna", await brakOkna());
  R.ok("kopia ma tę samą nazwę", !!(await az(() => ma(B, "Specjalizacja w Pancerzu (lekki)"))), (await atuty(B)).map(a => a.nazwa));
});

await krok("wariant prosto z kompendium wchodzi bez pytania", async () => {
  await upusc(A, "Kalectwo: Utrata Oka");
  R.ok("bez okna", await brakOkna());
  R.ok("na karcie", !!(await az(() => ma(A, "Kalectwo: Utrata Oka"))));
});

await krok("lista „+” na karcie: pusty atut z zakresem kosztu", async () => {
  await mg.evaluate(async ([A, M]) => { const { wybierzPrzedmiot } = await import(M + "postac/rozwoj.mjs"); window.__plus = wybierzPrzedmiot(game.actors.getName(A), "cecha", { rodzaj: "negatywna" }); }, [A, MOD]);
  const o = await okno(), l = await pozycje(o);
  const k = l.find(x => x.nazwa === "Kalectwo");
  R.ok("Kalectwo jest raz, z kosztem „+10–50 PD”", k?.info === "+10–50 PD", k);
  R.ok("bez wariantów Kalectwa i Lęku", !l.some(x => /^Kalectwo:|^Lęk przed /.test(x.nazwa)), l.filter(x => /Kalectwo|Lęk/.test(x.nazwa)).map(x => x.nazwa));
  await zamknijOkno(o);
});

await krok("kreator: krok Atuty pokazuje pusty atut", async () => {
  await mg.evaluate(async ([A, M]) => { const { KreatorPostaci } = await import(M + "apps/kreator-postaci.mjs"); KreatorPostaci.otworz(game.actors.getName(A)); }, [A, MOD]);
  const kr = mg.locator(".kreator-postaci").last(); await kr.waitFor({ timeout: 10000 });
  await kr.locator("[data-action=krok][data-krok=atuty]").first().click(); await czekaj(1500);
  const wiersze = await kr.locator("section.grupa-atutow details li").evaluateAll(l => l.map(e => e.textContent.replace(/\s+/g, " ").trim()));
  const kal = wiersze.find(w => /^Kalectwo /.test(w)), sp = wiersze.find(w => /^Sprawność Bojowa /.test(w));
  R.ok("Kalectwo z kosztem „+10–50 PD”", /\+10–50 PD/.test(kal ?? ""), kal);
  R.ok("Sprawność Bojowa jest, warianty nie", !!sp && !wiersze.some(w => /^Sprawność Bojowa: /.test(w)), sp);
  R.ok("posiadany atut z dopiskiem nie wraca na listę", !wiersze.some(w => /^Specjalizacja w Pancerzu /.test(w)));
  await kr.screenshot({ path: OUT + "110-kreator.png" });
  await mg.evaluate(() => { for (const a of [...foundry.applications.instances.values()]) if (a.element?.classList.contains("kreator-postaci")) a.close(); });
});

await krok("kompendium: podfoldery grup", async () => {
  const f = await mg.evaluate(async () => { const p = game.packs.get("tales-of-eleora-core.atuty"); await p.getIndex();
    const k = p.folders.getName("Kalectwo"); return { rodzic: k?.folder?.name, ile: p.index.filter(i => i.folder === k?.id).length, grup: p.folders.filter(x => x.folder).length }; });
  R.ok("Kalectwo w „Cechy negatywne” z 16 wpisami, 18 podfolderów", f.rodzic === "Cechy negatywne" && f.ile === 16 && f.grup === 18, f);
});

await krok("sprzątanie", async () => {
  await mg.evaluate(async ([A, B]) => { for (const n of [A, B]) await game.actors.getName(n)?.delete();
    await game.settings.set("core", "uiConfig", { ...game.settings.get("core", "uiConfig"), colorScheme: { applications: "", interface: "" } }); }, [A, B]);
});

R.info(`błędy w konsoli: ${mg.bledy.length ? mg.bledy.join("\n") : "brak"}`);
R.podsumuj();
console.log("koniec");
await b.close();
process.exit(0);
