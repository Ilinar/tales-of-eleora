import { przegladarka, zaloguj, Raport, dialog, OUT } from "./lib.mjs";
const R = new Raport(), ID = "tales-of-eleora", b = await przegladarka();
const [p, mg, g2] = await Promise.all(["Gracz", "Gamemaster", "Gracz2"].map(n => zaloguj(b, n)));
/** Czekaj, aż warunek będzie spełniony (najwyżej 6 s), zamiast stałej pauzy. */
const az = async fn => { for (let i = 0; i < 60; i++) { if (await fn()) return true; await new Promise(r => setTimeout(r, 100)); } return false; };
process.on("uncaughtException", async e => { console.log(String(e.stack).slice(0, 1500)); await p.screenshot({ path: OUT + "awaria.png" }).catch(() => {}); await b.close(); process.exit(1); });
const cz = ms => p.waitForTimeout(ms);
const aktorzy = s => s.evaluate(() => game.actors.filter(a => a.getFlag("tales-of-eleora", "zPrzycisku")).map(a => ({ n: a.name, o: a.ownership, id: a.id, t: a.prototypeToken.name, link: a.prototypeToken.actorLink, pd: a.system.pd.start })));
const lista = async s => { await s.evaluate(() => ui.sidebar.changeTab("actors", "primary")); await s.waitForTimeout(400); return s.locator("#actors .eleora-nowa-postac button"); };
// 1. bez MG
const bp = await lista(p); R.ok("gracz widzi jeden przycisk", await bp.count() === 1, await bp.count());
// 2. z MG
await mg.evaluate(async () => { for (const a of game.actors.filter(a => a.getFlag("tales-of-eleora", "zPrzycisku"))) await a.delete(); }); await cz(800);
await bp.evaluate(e => { e.click(); e.click(); });
const kr = p.locator(".kreator-postaci"); await kr.waitFor(); await cz(800);
let a = await aktorzy(p); const uid = await p.evaluate(() => game.user.id);
R.ok("gracz: jedna postać, właściciel, kreator", a.length === 1 && a[0].o[uid] === 3 && a[0].o.default === 0 && a[0].link, a);
R.ok("karta nie otworzyła się obok", await p.locator(".arkusz-postaci:not(.kreator-postaci)").count() === 0);
R.ok("Gracz2 jej nie widzi na liście", !(await (await lista(g2), g2.locator("#actors").innerText())).includes("Nowa postać"));
await p.screenshot({ path: OUT + "80-lista.png" });
await kr.screenshot({ path: OUT + "80-1.png" });
await kr.locator("input[name=name]").fill("Wacław"); await kr.locator("[data-action=krok][data-krok=plemie]").last().click({ delay: 400 }); await cz(600);
R.ok("długi klik Dalej zaraz po wpisaniu imienia działa", await kr.locator(".kreator-tresc[data-krok=plemie]").count() === 1);
await kr.locator(".kreator-stopka [data-krok=punkty]").click(); await cz(400);
a = await aktorzy(p); R.ok("imię i żeton", a[0].n === "Wacław" && a[0].t === "Wacław", a[0]);
await kr.locator("input[name=name]").fill(""); await p.keyboard.press("Tab"); await cz(700);
R.ok("puste imię wraca", (await aktorzy(p))[0].n === "Wacław" && await kr.locator("input[name=name]").inputValue() === "Wacław");
R.ok("przycisk odblokowany i jeden", await bp.count() === 1 && await bp.isEnabled());
await p.evaluate(() => Object.values(game.actors.getName("Wacław").apps).forEach(x => x.close())); await cz(700);
await bp.click(); await kr.waitFor(); await cz(500);
R.ok("drugi klik wraca do tej samej", (await aktorzy(p)).length === 1);
// 3. wyścig list: zmiana kroku w trakcie wczytywania
const wyscig = await p.evaluate(async () => {
  const pack = game.packs.get("tales-of-eleora-core.plemiona"), o = pack.getIndex;
  pack.getIndex = async function (...x) { await new Promise(r => setTimeout(r, 700)); return o.apply(this, x); };
  const k = () => document.querySelector(".kreator-postaci");
  k().querySelector("[data-krok=plemie]").click(); await new Promise(r => setTimeout(r, 150)); k().querySelector(".kreator-kroki [data-krok=stan]").click();
  await new Promise(r => setTimeout(r, 2600)); pack.getIndex = o;
  return [...k().querySelectorAll(".lista-przedmiotow .nazwa")].map(e => e.firstChild.textContent.trim());
});
R.ok("szybka zmiana kroku: w kroku Stan są stany", wyscig.join() === "Kmieć,Mieszczanin,Szlachta", wyscig);
const krok = async n => { await kr.locator(`.kreator-kroki [data-krok=${n}]`).click(); await cz(800); };
const w = n => kr.locator(".lista-przedmiotow:not(.wybrane) li", { hasText: n });
const stan = () => p.evaluate(() => { const a = game.actors.getName("Wacław"), u = a.system.umiejetnosci; return { i: a.items.map(i => i.type + ":" + i.name), plyw: u.plywanie.poziom, ster: u.sterowanie.bonusy.length, nat: u.natura.poziom, atl: u.atletyka.poziom, akr: u.akrobatyka.poziom, grosze: a.system.sakiewka.grosze, startowe: a.items.find(i => i.type === "stan")?.system.umiejetnosci.length }; });
const okna = () => p.locator(".application.dialog").count();
await krok("plemie"); await kr.screenshot({ path: OUT + "80-2.png" });
await w("Beregowie").locator("button").evaluate(e => { e.click(); e.click(); }); await cz(1800);
let s = await stan(); R.ok("plemię: dwuklik daje jedno, bez pytania, umiejętności są", s.i.length === 1 && s.plyw === 1 && s.ster === 1 && await okna() === 0, s);
await krok("stan"); await kr.screenshot({ path: OUT + "80-3.png" });
await w("Kmieć").locator("button").evaluate(e => { e.click(); e.click(); }); await cz(1500);
R.ok("stan: dwuklik, jedno okno", (await stan()).i.filter(x => x.startsWith("stan")).length === 1 && await okna() === 1, await okna());
await kr.locator("[data-action=poczatekStanu]").evaluate(e => e.click()); await cz(600);
R.ok("przycisk przy otwartym oknie wyciąga je na wierzch", await okna() === 1 && await p.evaluate(() => +getComputedStyle(document.querySelector(".application.dialog")).zIndex > +getComputedStyle(document.querySelector(".kreator-postaci")).zIndex));
await krok("koniec"); await krok("stan");
await w("Szlachta").locator("button").click(); await cz(1500);
R.ok("zamiana stanu: stare okno zamknięte, nowe z ekwipunkiem zaznaczonym", await okna() === 1 && /Szlachta/.test(await p.locator(".application.dialog").innerText()) && await p.locator(".application.dialog [name=ekwipunek]").isChecked());
await dialog(p, "no"); await w("Kmieć").locator("button").click(); await cz(1500);
await dialog(p, "no"); await krok("koniec");
const uw = await kr.locator(".uwagi li").allInnerTexts(); R.ok("uwaga o wyborze ze stanu", uw.some(x => /nie wybrano umiejętności/.test(x)), uw);
await kr.screenshot({ path: OUT + "80-7.png" });
await krok("stan"); await kr.screenshot({ path: OUT + "80-3b.png" });
await kr.locator("[data-action=poczatekStanu]").click(); await p.locator(".application.dialog select[name=umiejetnosc]").selectOption("akrobatyka");
await dialog(p, "yes"); await cz(1800); s = await stan();
R.ok("ponowne dodanie: umiejętności, wybór, ekwipunek, sakiewka", s.nat === 2 && s.akr === 2 && s.grosze === 20 && s.startowe === 3 && s.i.filter(x => /Nóż/.test(x)).length === 1, s);
R.ok("przycisk zniknął", await kr.locator("[data-action=poczatekStanu]").count() === 0);
await krok("typ"); await kr.locator("summary").first().click(); await kr.screenshot({ path: OUT + "80-4.png" });
R.ok("kroki w jednym wierszu", await kr.locator(".kreator-kroki a").evaluateAll(l => new Set(l.map(e => Math.round(e.getBoundingClientRect().top))).size) === 1);
await krok("koniec"); await kr.locator("[data-action=zakoncz]").click(); await cz(1500);
R.ok("zakończone, otwiera się karta", await p.locator(".arkusz-postaci:not(.kreator-postaci)").count() === 1);
// 4. po zakończeniu nowa postać; podszywanie się
await bp.click(); await kr.waitFor(); await cz(700); R.ok("po zakończeniu powstaje nowa", (await aktorzy(p)).length === 2);
await g2.evaluate(uid => game.socket.emit("system.tales-of-eleora", { nazwa: "nowaPostac", dane: { id: "AAAAbbbbCCCCdddd", gracz: uid, ownership: { [uid]: 3, default: 3 }, name: "Zła" } }), uid); await cz(1200);
const ob = (await aktorzy(mg)).find(x => x.id === "AAAAbbbbCCCCdddd"), u2 = await g2.evaluate(() => game.user.id);
R.ok("właściciel to nadawca, reszta danych pominięta", ob && ob.o[u2] === 3 && !ob.o[uid] && ob.o.default === 0 && /Gracz2/.test(ob.n), ob);
await g2.evaluate(() => { for (let i = 0; i < 5; i++) game.socket.emit("system.tales-of-eleora", { nazwa: "nowaPostac", dane: { id: foundry.utils.randomID() } }); }); await cz(1200);
R.ok("kolejne prośby nie mnożą postaci", (await aktorzy(mg)).length === 3, (await aktorzy(mg)).length);
// 5. MG
const bm = await lista(mg); const ile = (await aktorzy(mg)).length;
await bm.click(); await mg.waitForTimeout(1500); await bm.click(); await mg.waitForTimeout(1500);
R.ok("MG: dwa kliki, dwie postacie i kreatory", (await aktorzy(mg)).length === ile + 2 && await mg.locator(".kreator-postaci").count() === 2);
const idMg = await mg.evaluate(() => Math.max(...game.actors.map(() => 0)) || game.actors.size);
await mg.locator("#actors [data-action=createEntry]").click(); await mg.locator(".application.dialog [name=name]").fill("Zwykły"); await mg.locator(".application.dialog [name=type]").selectOption("postac");
await dialog(mg, "ok"); await mg.waitForTimeout(800);
R.ok("zwykłe tworzenie: karta bez kreatora", await mg.locator(".arkusz-postaci:not(.kreator-postaci)").count() === 1 && await mg.locator(".kreator-postaci").count() === 2);
// 6. gracz z uprawnieniem, bez MG
await mg.evaluate(async () => { for (const a of game.actors.filter(a => a.getFlag("tales-of-eleora", "zPrzycisku") || a.name === "Zwykły")) await a.delete();
  window.__p = foundry.utils.deepClone(game.settings.get("core", "permissions")); await game.users.getName("Gracz2").update({ role: 2 }); await game.settings.set("core", "permissions", { ...window.__p, ACTOR_CREATE: [2, 3, 4] }); }); await cz(1000);
const ctx = mg.context(); const mgB = mg.bledy; await ctx.close(); await cz(2500);
R.ok("MG wylogowany", await p.evaluate(() => !game.users.activeGM));
await p.evaluate(() => [...foundry.applications.instances.values()].filter(x => x.document).forEach(x => x.close())); await cz(500);
await bp.click(); await az(async () => /nie ma MG/.test(await p.locator("#notifications").innerText()));
R.ok("bez MG: ostrzeżenie, brak aktora", (await aktorzy(p)).length === 0 && /nie ma MG/.test(await p.locator("#notifications").innerText()));
const b2 = await lista(g2); await b2.click(); const kr2 = g2.locator(".kreator-postaci"); await kr2.waitFor(); a = await aktorzy(g2);
R.ok("gracz z uprawnieniem tworzy bez MG", a.length === 1 && a[0].o[u2] === 3, a);
// ciemny motyw
await g2.evaluate(async () => { const c = game.settings.get("core", "uiConfig"); window.__c = foundry.utils.deepClone(c); await game.settings.set("core", "uiConfig", foundry.utils.mergeObject(foundry.utils.deepClone(c), { colorScheme: { applications: "dark", interface: "dark" } })); });
for (const n of ["punkty", "plemie", "stan"]) { await kr2.locator(`.kreator-kroki [data-krok=${n}]`).click(); await cz(500); await kr2.screenshot({ path: OUT + `80-ciemny-${n}.png` }); }
await g2.evaluate(() => game.settings.set("core", "uiConfig", window.__c));
const m2 = await zaloguj(b, "Gamemaster");
await m2.evaluate(async () => { await game.users.getName("Gracz2").update({ role: 1 }); for (const a of game.actors.filter(a => a.getFlag("tales-of-eleora", "zPrzycisku"))) await a.delete(); const q = foundry.utils.deepClone(game.settings.get("core", "permissions")); q.ACTOR_CREATE = [3, 4]; await game.settings.set("core", "permissions", q); });
const bl = [...p.bledy, ...mgB, ...g2.bledy, ...m2.bledy]; R.ok("bez błędów w konsoli", !bl.length, bl.slice(0, 5));
R.podsumuj(); await b.close(); process.exit(0);
