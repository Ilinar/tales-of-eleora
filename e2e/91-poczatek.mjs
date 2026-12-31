import { przegladarka, zaloguj, Raport, zamknijWybor, nowaPostac, az, eq, motyw, czekaj, OUT } from "./pom.mjs";
const R = new Raport(), b = await przegladarka();
const p = await zaloguj(b, "Gamemaster");
process.on("uncaughtException", async e => { console.log(String(e).slice(0, 1500)); await p.screenshot({ path: OUT + "awaria.png" }).catch(() => {}); console.log(p.bledy); process.exit(1); });
const N = "Początkowy";
const C = "tales-of-eleora-core.";
/** Stan karty: sakiewka w groszach, rzeczy, atuty, Broń Lekka, limit zakupów. */
const stan = (n = N) => p.evaluate(async n => {
  const a = game.actors.getName(n), s = a._source.system;
  const { zakupy } = await import("/systems/tales-of-eleora/module/rules/zakupy.mjs");
  const z = zakupy(a.items);
  return { g: s.sakiewka.gryfy * 100 + s.sakiewka.grosze, r: a.items.filter(i => ["bron", "pancerz", "tarcza", "przedmiot"].includes(i.type) && !i.system.bezBroni).map(i => i.name + (i.system.ilosc > 1 ? "×" + i.system.ilosc : "")).sort(),
    bl: s.umiejetnosci.bronLekka.poziom, limit: z.limit, suma: z.suma };
}, n);
const dodaj = (pack, nazwa, n = N, zastap = false) => p.evaluate(async ([pack, nazwa, n, zastap]) => {
  const k = game.packs.get(pack); const i = (await k.getIndex()).find(x => x.name === nazwa);
  await game.actors.getName(n).createEmbeddedDocuments("Item", [game.items.fromCompendium(await k.getDocument(i._id))], zastap ? { eleoraZastap: true } : {});
}, [C + pack, nazwa, n, zastap]);
const usun = (nazwa, n = N) => p.evaluate(([nazwa, n]) => game.actors.getName(n).items.getName(nazwa).delete(), [nazwa, n]);
const pytanie = p.locator(".application.dialog").last();
const stanTak = async () => { await pytanie.waitFor(); const okno = p.locator(`[id="${await pytanie.getAttribute("id")}"]`); const t = (await okno.innerText()).replace(/\s+/g, " "); await okno.locator("button[data-action=yes]").click(); await okno.waitFor({ state: "detached" }); return t; };
const jest = async (nazwa, oczek, n = N) => { const w = await az(async () => { const s = await stan(n); return Object.entries(oczek).every(([k, v]) => eq(s[k], v)) && s; }); R.ok(nazwa, w, w ? "" : await stan(n)); await czekaj(200); };
// Zestaw Podróżny rozkłada się od razu na Plecak, Koce i Skóry i Zestaw Obozowy.
const Z = ["Koce i Skóry", "Plecak", "Zestaw Obozowy"], KM = [...Z, "Nóż", "Ubiór Kmiecia"].sort(), SZ = [...Z, "Nóż", "Sygnet Rodowy", "Szabla", "Ubiór Szlachcica"].sort();
const bez = (l, ...n) => l.filter(x => !n.includes(x)), z = (l, ...n) => [...l, ...n].sort();

await nowaPostac(p, N);
await dodaj("plemiona", "Szlachta"); await stanTak(); await zamknijWybor(p, "Specjalizacja w Broni");
await jest("Szlachta: ekwipunek i 1 Gryf", { g: 100, r: SZ, limit: 2000 });
const start = await stan();
await dodaj("atuty", "Bękart"); await jest("Bękart: majątek kmiecia", { g: 20, r: KM, limit: 500, suma: 0 });
await usun("Bękart"); await jest("po usunięciu Bękarta wszystko wraca", start);
await p.evaluate(([n]) => { const s = game.actors.getName(n).items.find(i => i.type === "stan"); return s.update({ "flags.tales-of-eleora.naliczone": false }); }, [N]);
await dodaj("atuty", "Bękart"); await jest("postać sprzed flagi: Bękart działa", { g: 20, r: KM });
await usun("Bękart"); await jest("postać sprzed flagi: wszystko wraca", start);

await dodaj("atuty", "Wydziedziczony"); await jest("Wydziedziczony: ekwipunek kmiecia i Szabla", { g: 0, r: z(KM, "Szabla"), limit: 0 });
await usun("Wydziedziczony"); await jest("po usunięciu Wydziedziczonego wraca", start);
await dodaj("atuty", "Siódmy Syn"); await jest("Siódmy Syn", { g: 0, r: z(Z, "Szabla"), limit: 1000 });
await usun("Siódmy Syn"); await jest("po usunięciu Siódmego Syna wraca", start);

// Zmiana stanu przy atucie, potem usunięcie atutu.
await dodaj("atuty", "Bez grosza przy duszy"); await jest("Bez grosza: pusta sakiewka, rzeczy zostają", { g: 0, r: SZ, limit: 0 });
await dodaj("plemiona", "Kmieć", N, true); const t = await stanTak(); R.info(t);
await jest("zmiana stanu przy Bez grosza", { g: 0, r: KM, limit: 0 });
await dodaj("atuty", "Bogaty"); await jest("Bogaty podnosi zakupy także przy Bez grosza", { limit: 2000, g: 0 });
await usun("Bez grosza przy duszy"); await jest("bez Bez grosza: majątek kmiecia i +20 na zakupy", { g: 20, r: KM, limit: 2500 });
await usun("Bogaty");

// Szabla po dziadku i poziomy kupione za PD.
await dodaj("atuty", "Szabla po dziadku"); await jest("Szabla po dziadku: szabla za darmo i Broń Lekka 2", { bl: 2, r: z(KM, "Szabla"), suma: 0 });
await usun("Szabla po dziadku"); await jest("po usunięciu Szabli po dziadku", { bl: 0, r: KM });
await p.evaluate(n => game.actors.getName(n).update({ "system.umiejetnosci.bronLekka.poziom": 1 }), N);
await dodaj("atuty", "Szabla po dziadku"); await jest("z kupionym poziomem 1", { bl: 2 });
await usun("Szabla po dziadku"); await jest("wraca kupiony poziom 1", { bl: 1 });

// Dokupione sztuki.
await p.evaluate(n => game.actors.getName(n).items.getName("Koce i Skóry").update({ "system.ilosc": 3 }), N);
await dodaj("atuty", "Wydziedziczony"); await jest("dokupione sztuki zostają", { r: z(KM, "Szabla", "Koce i Skóry×2") });
await usun("Wydziedziczony"); await jest("i po cofnięciu też", { r: z(KM, "Koce i Skóry×2") });

// Gotowa postać.
await p.evaluate(n => game.actors.getName(n).update({ "system.tworzenie.zakonczone": true, "system.sakiewka.gryfy": 7, "system.sakiewka.grosze": 30 }), N);
const przed = await stan();
dodaj("atuty", "Szabla po dziadku"); await pytanie.waitFor(); await pytanie.screenshot({ path: OUT + "pytanie.png" });
await pytanie.locator("button[data-action=no]").click(); await czekaj(700); await jest("gotowa postać, Nie: sam atut", przed);
await usun("Szabla po dziadku"); await czekaj(500); await jest("usunięcie po Nie niczego nie rusza", przed);
dodaj("atuty", "Szabla po dziadku"); R.info(await stanTak()); await jest("gotowa postać, Tak", { bl: 2, g: 730 });
await usun("Szabla po dziadku"); await jest("usunięcie u gotowej: umiejętność wraca, rzecz zostaje", { bl: 1 });
R.ok("szabla zostaje", (await stan()).r.includes("Szabla"));
await dodaj("atuty", "Bogaty"); await czekaj(600); R.ok("Bogaty u gotowej postaci: bez pytania", !await p.locator(".application.dialog").count());

// Kompendium świata: ręcznie dodany atut, przeciągnięty przedmiot, okno w obu motywach.
await p.evaluate(async () => {
  await game.packs.get("world.proba-atutow")?.deleteCompendium?.().catch(() => {});
  const k = await foundry.documents.collections.CompendiumCollection.createCompendium({ label: "Proba atutow", name: "proba-atutow", type: "Item" });
  const i = await Item.implementation.create({ name: "Próbny", type: "cecha" }, { pack: k.collection });
  await i.sheet.render(true);
});
const ok = p.locator(".arkusz-przedmiotu").last(); await ok.waitFor();
const atut = f => p.evaluate(async f => { const k = game.packs.get("world.proba-atutow"); const i = k.contents[0] ?? (await k.getDocuments())[0]; return foundry.utils.getProperty(i._source.system.poczatek, f); }, f);
await ok.locator(".poczatek-gry > summary").click();
await ok.locator("[name='system.poczatek.sakiewka']").selectOption("ustaw");
await ok.locator("[name='system.poczatek.gryfy']").fill("3"); await p.keyboard.press("Tab"); await p.keyboard.type("45"); await p.keyboard.press("Tab");
R.ok("szybko wpisane Gryfy i grosze", await az(async () => await atut("gryfy") === 3 && await atut("grosze") === 45), [await atut("gryfy"), await atut("grosze")]);
const upusc = (pole, pack, nazwa) => p.evaluate(async ([pole, pack, nazwa]) => {
  const k = game.packs.get(pack), i = (await k.getIndex()).find(x => x.name === nazwa), dt = new DataTransfer();
  dt.setData("text/plain", JSON.stringify({ type: "Item", uuid: i.uuid }));
  [...document.querySelectorAll(`[data-upusc="system.poczatek.${pole}"]`)].at(-1).dispatchEvent(new DragEvent("drop", { dataTransfer: dt, bubbles: true, cancelable: true }));
}, [pole, C + pack, nazwa]);
await upusc("daje", "bron", "Szabla"); R.ok("przeciągnięta Szabla", await az(async () => eq(await atut("daje"), ["Szabla"])), await atut("daje"));
await upusc("daje", "przedmioty", "Lina z Kotwiczką").catch(() => {}); await upusc("zabiera", "bron", "Nóż");
R.ok("przeciągnięty Nóż do traci", await az(async () => eq(await atut("zabiera"), ["Nóż"])), await atut("zabiera"));
await upusc("daje", "archetypy", "Mag"); R.ok("archetyp odrzucony", await az(() => p.evaluate(() => /to nie przedmiot/.test(document.querySelector("#notifications")?.innerText))) && !(await atut("daje")).includes("Mag"));
await ok.locator("[data-sciezka='system.poczatek.umiejetnosci'].dodaj").click(); await az(async () => (await atut("umiejetnosci")).length === 1);
await ok.locator("[name='system.poczatek.umiejetnosci.0.umiejetnosc']").selectOption("bronLekka"); await az(async () => (await atut("umiejetnosci"))[0].umiejetnosc === "bronLekka");
await ok.locator("[name='system.poczatek.zakupy']").selectOption("dodaj"); await ok.locator("[name='system.poczatek.limitGryfow']").waitFor();
R.ok("podpowiedzi nazw", await ok.locator("datalist option").count() > 90, await ok.locator("datalist option").count());
for (const m of ["dark", "light"]) { await motyw(p, m); await czekaj(700); await ok.screenshot({ path: OUT + `okno-${m}.png` }); }
await p.evaluate(() => { for (const a of foundry.applications.instances.values()) if (a.document?.documentName === "Item") a.close(); });

// Własny atut na tworzonej postaci.
await nowaPostac(p, N); await dodaj("plemiona", "Kmieć"); await stanTak(); await jest("nowy Kmieć", { g: 20, r: KM });
await p.evaluate(async n => { const [i] = await game.actors.getName(n).createEmbeddedDocuments("Item", [{ name: "Własny", type: "cecha" }]); await i.sheet.render(true); }, N);
await ok.waitFor(); await ok.locator(".poczatek-gry > summary").click();
await ok.locator("[name='system.poczatek.sakiewka']").selectOption("dodaj");
await ok.locator("[name='system.poczatek.gryfy']").fill("2"); await p.keyboard.press("Tab"); await p.keyboard.type("15"); await p.keyboard.press("Tab");
await jest("własny atut: sakiewka liczona od razu", { g: 235 });
await upusc("daje", "bron", "Szabla"); await jest("własny atut daje Szablę", { r: z(KM, "Szabla"), g: 235 });
await upusc("zabiera", "bron", "Nóż"); await jest("własny atut zabiera Nóż", { r: z(bez(KM, "Nóż"), "Szabla"), g: 235 });
await usun("Własny"); await jest("po usunięciu własnego atutu", { g: 20, r: KM });

// Sprzątanie.
await p.evaluate(async n => { await game.actors.getName(n).delete(); await game.packs.get("world.proba-atutow").deleteCompendium(); }, N);
R.ok("bez błędów w konsoli", !p.bledy.length, p.bledy.slice(0, 5));
R.podsumuj(); await b.close(); process.exit(0);
