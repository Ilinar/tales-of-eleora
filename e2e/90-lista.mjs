import { przegladarka, zaloguj, Raport, arkusz, nowaPostac, az, eq, motyw, czekaj, OUT } from "./pom.mjs";
const R = new Raport(), b = await przegladarka();
const [mg, p] = await Promise.all([zaloguj(b, "Gamemaster"), zaloguj(b, "Gracz")]);
process.on("uncaughtException", async e => { console.log(String(e).slice(0, 1200)); await p.screenshot({ path: OUT + "awaria.png" }).catch(() => {}); process.exit(1); });
const N = "Listownik"; await nowaPostac(mg, N);
await az(() => p.evaluate(n => !!game.actors.getName(n), N));
const k = await arkusz(p, N);
const items = t => p.evaluate(([n, t]) => game.actors.getName(n).items.filter(i => i.type === t).map(i => i.name), [N, t]);
const okno = p.locator(".eleora-okno-wyboru");
const zakl = z => k.locator(`[data-action=zakladka][data-zakladka=${z}]`).first().click();
const plus = async sel => { await k.locator(sel).first().evaluate(e => e.click()); };
/** „+” przy ramce Ekwipunku z pytaniem, co dodać. */
const dodajRzecz = async (ramka, co) => { await plus(`[data-action=rzeczDodaj][data-ramka=${ramka}]`); await p.locator(`.application.dialog button[data-action=${co}]`).last().click(); };
const wybierz = async n => { await okno.locator("label:visible").filter({ has: p.locator(".nazwa", { hasText: new RegExp(`^\\s*${n}\\s*$`) }) }).first().locator("input").check(); await okno.locator("button[data-action=ok]").click(); await okno.waitFor({ state: "detached" }); };
const widoczne = () => okno.locator("label:visible").count();
const zamknijArkusze = () => p.evaluate(() => { for (const a of foundry.applications.instances.values()) if (a.document?.documentName === "Item") a.close(); });

await zakl("bitwa"); await k.locator("[data-panel=okrzyki]").first().click();
await plus("[data-action=itemDodaj][data-typ=okrzyk]"); await okno.waitFor();
R.ok("20 okrzyków", await widoczne() === 20, await widoczne());
await wybierz("Groźba"); R.ok("okrzyk z listy", await az(async () => eq(await items("okrzyk"), ["Groźba"])), await items("okrzyk"));
await plus("[data-action=itemDodaj][data-typ=okrzyk]"); await okno.waitFor(); await p.keyboard.press("Escape"); await okno.waitFor({ state: "detached" }); await czekaj(500);
R.ok("Escape nic nie dodaje", (await items("okrzyk")).length === 1);
await plus("[data-action=itemDodaj][data-typ=okrzyk]"); await okno.waitFor(); await okno.locator("button[data-action=wlasny]").click(); await okno.waitFor({ state: "detached" });
R.ok("własny okrzyk otwarty", await az(async () => (await items("okrzyk")).length === 2 && await p.locator(".arkusz-przedmiotu").count() === 1), await items("okrzyk")); await zamknijArkusze();

await plus("[data-action=itemDodaj][data-typ=receptura]"); await okno.waitFor();
R.ok("108 receptur z polem Szukaj", await widoczne() === 108 && await az(() => okno.locator(".eleora-szukaj").evaluate(e => e === document.activeElement)), await widoczne());
for (const m of ["dark", "light"]) { await motyw(p, m); await czekaj(700); await okno.screenshot({ path: OUT + `receptury-${m}.png` }); }
await okno.locator(".eleora-szukaj").fill("zzz");
R.ok("brak wyników blokuje Wybierz", await widoczne() === 0 && await okno.locator("button[data-action=ok]").isDisabled() && await okno.locator(".nic-nie-pasuje").isVisible());
await okno.screenshot({ path: OUT + "brak.png" });
await okno.locator(".eleora-szukaj").press("Enter"); await czekaj(500);
R.ok("Enter bez wyników nic nie robi", await okno.count() === 1 && (await items("receptura")).length === 0);
await okno.locator(".eleora-szukaj").fill("antid"); const cel = await okno.locator("label:visible .nazwa").first().innerText();
await okno.locator(".eleora-szukaj").press("Enter"); await okno.waitFor({ state: "detached" });
R.ok("Enter dodaje pierwszą pasującą", await az(async () => eq(await items("receptura"), [cel.trim()])), [cel, await items("receptura")]);

await zakl("ekwipunek");
await dodajRzecz("uzbrojenie", "bron"); await okno.waitFor(); await okno.locator(".eleora-szukaj").fill("szabla"); await wybierz("Szabla");
R.ok("broń z listy", await az(async () => (await items("bron")).includes("Szabla")), await items("bron"));
await dodajRzecz("schowek", "przedmiot"); await okno.waitFor(); await wybierz("Apteczka");
R.ok("Apteczka w Schowku", await az(() => p.evaluate(n => game.actors.getName(n).items.getName("Apteczka")?.system.miejsce === "schowek", N)));
await dodajRzecz("uzbrojenie", "tarcza"); await okno.waitFor(); R.ok("5 tarcz", await widoczne() === 5, await widoczne()); await p.keyboard.press("Escape"); await okno.waitFor({ state: "detached" });

await zakl("postac");
await plus("[data-typ=cecha][data-rodzaj=negatywna]"); await okno.waitFor(); const neg = await okno.locator("label").allInnerTexts();
const oczek = await p.evaluate(async () => [...await game.packs.get("tales-of-eleora-core.atuty").getIndex({ fields: ["system.rodzaj"] })].filter(e => e.system.rodzaj === "negatywna").length + game.items.filter(i => i.type === "cecha" && i.visible && i.system.rodzaj === "negatywna").length);
R.ok("tylko cechy negatywne z PD", neg.length > 30 && neg.length <= oczek && neg.filter(t => t.trim() !== "Osowiały").every(t => /\+\d+(–\d+)? PD/.test(t)), neg); await p.keyboard.press("Escape"); await okno.waitFor({ state: "detached" });

await zakl("archetyp");
const typ = async n => { await k.locator(".dodaj-archetyp").click(); await okno.waitFor(); await okno.locator(".eleora-szukaj").fill(n); await wybierz(n); };
await typ("Berserker"); R.ok("typ z archetypem", await az(async () => eq([await items("typ"), await items("archetyp")], [["Berserker"], ["Wojownik"]])), [await items("typ"), await items("archetyp")]);
await typ("Fechmistrz"); const pyt = p.locator(".application.dialog:not(.eleora-okno-wyboru)").last(); await pyt.waitFor();
R.ok("drugi typ: pytanie o zamianę", /Berserker/.test(await pyt.innerText())); await pyt.locator("button[data-action=yes]").click();
R.ok("typ zamieniony", await az(async () => eq(await items("typ"), ["Fechmistrz"])), await items("typ"));
await p.evaluate(n => { const a = game.actors.getName(n); return a.items.find(i => i.type === "typ").delete(); }, N); await czekaj(600);
await plus("[data-typ=typ][data-archetyp=Wojownik]"); await okno.waitFor(); const woj = await okno.locator("label").allInnerTexts();
R.ok("brak typu: tylko typy Wojownika", woj.length > 0 && woj.every(t => /Wojownik/.test(t)), woj); await p.keyboard.press("Escape"); await okno.waitFor({ state: "detached" });
await k.locator(".dodaj-archetyp").click(); await okno.waitFor(); await okno.locator("button[data-action=wlasny]").click(); await okno.waitFor({ state: "detached" });
R.ok("własny archetyp", await az(async () => (await items("archetyp")).length === 2 && (await items("typ")).length === 0), [await items("archetyp"), await items("typ")]); await zamknijArkusze();

await zakl("bitwa"); await plus("[data-action=itemDodaj][data-typ=zaklecie]");
R.ok("puste zaklęcia: od razu wpis", await az(async () => (await items("zaklecie")).length === 1) && await okno.count() === 0); await zamknijArkusze();
await zakl("postac"); await plus("[data-action=itemWybierz][data-typ=stan]"); await okno.waitFor();
R.ok("stan: koszt PD, bez własnego wpisu", /\d+ PD/.test(await okno.innerText()) && !await okno.locator("button[data-action=wlasny]").count());
await p.keyboard.press("Escape"); await okno.waitFor({ state: "detached" });
await plus("[data-action=itemWybierz][data-typ=plemie]"); await okno.waitFor(); await wybierz("Beregowie"); R.ok("plemię z listy", await az(async () => eq(await items("plemie"), ["Beregowie"])));
R.ok("bez błędów w konsoli", !p.bledy.length && !mg.bledy.length, [...p.bledy, ...mg.bledy].slice(0, 5));
await mg.evaluate(n => game.actors.getName(n).delete(), N);
R.podsumuj(); await b.close(); process.exit(0);
