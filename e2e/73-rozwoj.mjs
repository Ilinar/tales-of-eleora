import { przegladarka, zaloguj, Raport, zamknijWybor, arkusz, OUT, czekaj, az, eq, dialog, zKompendium } from "./pom.mjs";
const R = new Raport(), b = await przegladarka(), p = await zaloguj(b, "Gracz2"), N = "T7 Rozwój";
const TYLKO = process.argv[2]; const krok = async (n, f) => { if (TYLKO && !new RegExp(TYLKO).test(n)) return; try { await f(); } catch (e) { R.ok(n, false, e.message.slice(0, 400)); await p.screenshot({ path: OUT + `73-${n}.png` }); } };
const d = () => p.evaluate(n => { const a = game.actors.getName(n), s = a.system, u = s.umiejetnosci; return { wyd: s.pd.wydane, zost: s.pd.wartosc, spl: s.splendor?.wartosc ?? s.splendor, sak: { ...s.sakiewka }, um: Object.fromEntries(Object.entries(u).filter(([, x]) => x.poziom).map(([k, x]) => [k, x.poziom])), bon: Object.values(u).flatMap(x => x.bonusy.map(b => b.nazwa)), it: a.items.map(i => `${i.type}:${i.name}`) }; }, N);
if (!TYLKO) await p.evaluate(async n => { const a = game.actors.getName(n); await a.deleteEmbeddedDocuments("Item", a.items.map(i => i.id)); await a.update({ "system.pd.rozchody": [], "system.umiejetnosci": Object.fromEntries(Object.keys(a.system.umiejetnosci).map(k => [k, { poziom: 0, bonusy: [] }])), "system.atrybuty": Object.fromEntries(Object.keys(a.system.atrybuty).map(k => [k, { wartosc: 1 }])) }); }, N);
const k = await arkusz(p, N);
const wybierz = async (typ, nazwa) => { await k.locator(`[data-action=itemWybierz][data-typ=${typ}]`).first().click(); const o = p.locator(".eleora-okno-wyboru").last(); await o.waitFor(); const w = o.locator("label", { hasText: nazwa }); R.ok(`${nazwa}: na liście z ikoną opisu`, await w.locator("[data-opis]").count() === 1); if (nazwa === "Kmieć") await o.screenshot({ path: OUT + "73-lista.png" }); await w.locator("input").check(); await o.locator("button[data-action=ok]").click(); await o.waitFor({ state: "detached" }); };
await krok("plemię", async () => {
  await wybierz("plemie", "Beregowie"); let s = await az(async () => { const x = await d(); return x.um.plywanie && x; }); R.ok("Beregowie: Pływanie, Handel, Perswazja 1 i premie", s.um?.handel === 1 && s.um.perswazja === 1 && s.bon.length === 3, s);
  await p.evaluate(n => game.actors.getName(n).update({ "system.umiejetnosci.perswazja.poziom": 2 }), N); await czekaj(300);
  await wybierz("plemie", "Kharowie"); await dialog(p, "no").catch(() => {}); s = await az(async () => { const x = await d(); return !x.um.plywanie && x; });
  R.ok("Kharowie: Pływanie i Handel 0, premie znikają, Perswazja 2 zostaje", s && !s.um.handel && s.um.perswazja === 2 && !s.bon.some(x => /Morza|Portowe/.test(x)) && s.it.filter(x => /^plemie/.test(x)).length === 1, s);
  await p.evaluate(n => game.actors.getName(n).update({ "system.umiejetnosci.perswazja.poziom": 0 }), N);
});
await krok("stan", async () => {
  const w0 = (await d()).wyd; await wybierz("stan", "Kmieć"); const o = p.locator(".application.dialog").last(); await o.locator("select[name=umiejetnosc]").selectOption("medycyna"); await dialog(p, "yes"); let s = await az(async () => { const x = await d(); return x.um.medycyna && x.sak.grosze === 20 && x; });
  R.ok("Kmieć: Natura, Zwierzęta i wybrana na 2, PD bez zmian, sakiewka", s?.um.natura === 2 && s.um.zwierzeta === 2 && s.um.medycyna === 2 && s.wyd === w0 && s.it.length > 2, [w0, s]);
  await p.evaluate(async n => { const a = game.actors.getName(n); await a.deleteEmbeddedDocuments("Item", a.items.filter(i => i.type === "stan").map(i => i.id)); }, N); await czekaj(700);
  const sp = (await d()).spl; await wybierz("stan", "Szlachta"); await dialog(p, "yes"); await zamknijWybor(p, "Specjalizacja w Broni"); s = await az(async () => { const x = await d(); return x.sak.gryfy === 1 && x; }); const ma = r => s?.it.some(x => r.test(x));
  R.ok("Szlachta: ekwipunek, 1 G, Splendor +4, 60 PD", ma(/Ubiór Szlachcica/i) && ma(/Sygnet/i) && ma(/Plecak/i) && ma(/Koce i Skóry/i) && ma(/Zestaw Obozowy/i) && ma(/Nóż/i) && ma(/Szabla/i) && s.spl - sp === 4 && s.wyd - w0 === 60, [sp, w0, s]);
});
await krok("wydane PD", async () => {
  const w = async () => (await d()).wyd; const w0 = await w();
  const up = async (z, ile, n) => { const a = await w(); await p.evaluate(([n, z]) => game.actors.getName(n).update(z), [N, z]); await czekaj(250); const b = await w(); R.ok(`${n}: ${ile}`, b - a === ile, [a, b]); };
  await up({ "system.atrybuty.sila.wartosc": 3 }, 50, "Siła 3"); await up({ "system.atrybuty.wola.wartosc": 2 }, 40, "Wola 2");
  const typ = async (n, poz) => { const o = await zKompendium(p, "archetypy", n); o.system.poziom = poz; await p.evaluate(([N, o]) => { game.actors.getName(N).createEmbeddedDocuments("Item", [o]); }, [N, o]); };
  const a = await w(); await typ("Wolni Magowie", 3); await az(async () => (await d()).it.includes("archetyp:Mag")); await typ("Zbrojny", 1); await az(async () => (await d()).it.includes("archetyp:Wojownik")); await czekaj(500);
  R.ok("Mag 3 + Wojownik 1 = 100 PD (ze Szlachtą 160)", await w() - a === 100, [a, await w()]);
  await k.locator("[data-action=zakladka][data-zakladka=pd]").click(); await czekaj(400);
  await up({ "system.pd.rozchody": [{ nazwa: "Poprawka", wartosc: -20 }] }, -20, "poprawka −20");
  await k.screenshot({ path: OUT + "73-pd.png" }); await p.evaluate(n => game.actors.getName(n).update({ "system.pd.start": 10 }), N); await czekaj(500);
  R.ok("za mało PD: liczba czerwona", (await d()).zost < 0 && await k.locator(".zakladka-pd .przekroczone").count() > 0, (await d()).zost); await p.evaluate(n => game.actors.getName(n).update({ "system.pd.start": 200 }), N);
});
await krok("brak PD", async () => { await p.evaluate(n => game.actors.getName(n).update({ "system.pd.start": 10 }), N); await k.locator("[data-action=zakladka][data-zakladka=pd]").click(); await czekaj(600); R.ok("za mało PD: liczba czerwona", (await d()).zost < 0 && await k.locator(".zakladka-pd .przekroczone").count() > 0, (await d()).zost); await p.evaluate(n => game.actors.getName(n).update({ "system.pd.start": 200 }), N); });
await krok("atuty", async () => {
  const o = await p.evaluate(async ([N]) => { const q = game.packs.get("tales-of-eleora-core.atuty"), docs = await q.getDocuments(), a = game.actors.getName(N); const r = {};
    await a.createEmbeddedDocuments("Item", docs.filter(i => /Argument Siły|Siła Argumentu|Zręczny Pięściarz|Charyzmatyczny Występ|Pięściarz|Nożownik|Słaba Głowa/.test(i.name)).map(i => i.toObject())); return [docs.length, a.items.filter(i => i.type === "cecha").map(i => i.name)]; }, [N]); R.info(JSON.stringify(o));
  const ok = async f => { await p.evaluate(f, N); const w = p.locator(".eleora-okno-testu").last(); await w.waitFor(); const l = (await w.locator("tr").evaluateAll(l => l.map(t => [t.querySelector(".nazwa")?.textContent.replace(/\s+/g, " ").trim(), t.querySelector("[type=number]")?.value]))).filter(x => x[0]); await w.locator("[data-action=close]").first().click(); await w.waitFor({ state: "detached" }); return l; };
  const ma = (l, r) => l.find(x => r.test(x[0]));
  let l = await ok(n => { game.eleora.testy.testUmiejetnosci(game.actors.getName(n), "zastraszanie"); }); R.ok("Argument Siły w Zastraszaniu: 3 kości", ma(l, /Argument Siły/)?.[1] === "3", l);
  l = await ok(n => { game.eleora.testy.testUmiejetnosci(game.actors.getName(n), "perswazja"); }); R.ok("Siła Argumentu w Perswazji", !!ma(l, /Siła Argumentu/), l);
  l = await ok(n => { game.eleora.testy.testUmiejetnosci(game.actors.getName(n), "wystepy"); }); R.ok("„Charyzma zamiast Intuicji” w Występach", !!ma(l, /Charyzma zamiast/), l);
  l = await ok(n => { game.eleora.atak.atakuj(game.actors.getName(n)); }); R.ok("atak bez broni: „Zręczność zamiast Siły” i Pięściarz", !!ma(l, /Zręczność zamiast/), l);
});
R.ok("bez błędów w konsoli", !p.bledy.length, p.bledy.slice(0, 5)); R.podsumuj(); await b.close(); process.exit(0);
