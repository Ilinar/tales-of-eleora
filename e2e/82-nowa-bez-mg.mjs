import { przegladarka, zaloguj, Raport, OUT } from "./lib.mjs";
const R = new Raport(), b = await przegladarka();
const posprzataj = s => s.evaluate(async () => { for (const a of game.actors.filter(a => a.getFlag("tales-of-eleora", "zPrzycisku") || a.name === "Zwykły")) await a.delete(); const q = foundry.utils.deepClone(game.settings.get("core", "permissions")); q.ACTOR_CREATE = [3, 4]; await game.settings.set("core", "permissions", q); const u = game.users.getName("Gracz2"); if (u.role !== 1) await u.update({ role: 1 }); });
let mg = await zaloguj(b, "Gamemaster");
try {
  await mg.evaluate(async () => { for (const a of game.actors.filter(a => a.getFlag("tales-of-eleora", "zPrzycisku"))) await a.delete(); const u = game.users.getName("Gracz2"); if (u.role !== 2) await u.update({ role: 2 }); await game.settings.set("core", "permissions", { ...foundry.utils.deepClone(game.settings.get("core", "permissions")), ACTOR_CREATE: [2, 3, 4] }); });
  await mg.context().close();
  const g = await zaloguj(b, "Gracz2");
  await g.waitForFunction(() => !game.users.activeGM);
  await g.evaluate(() => ui.sidebar.changeTab("actors", "primary")); await g.locator("#actors .eleora-nowa-postac button").click();
  const k = g.locator(".kreator-postaci"); await k.waitFor();
  const a = await g.evaluate(() => game.actors.filter(a => a.getFlag("tales-of-eleora", "zPrzycisku")).map(a => a.ownership[game.user.id]));
  R.ok("gracz z uprawnieniem tworzy bez MG", a.length === 1 && a[0] === 3, a);
  await g.evaluate(async () => { const c = foundry.utils.deepClone(game.settings.get("core", "uiConfig")); window.__c = foundry.utils.deepClone(c); await game.settings.set("core", "uiConfig", foundry.utils.mergeObject(c, { colorScheme: { applications: "dark", interface: "dark" } })); });
  for (const n of ["punkty", "plemie", "stan"]) { await k.locator(`.kreator-kroki [data-krok=${n}]`).click(); await g.waitForTimeout(500); await k.screenshot({ path: OUT + `ciemny-${n}.png` }); }
  await g.evaluate(() => game.settings.set("core", "uiConfig", window.__c));
  R.ok("konsola", !g.bledy.length, g.bledy.slice(0, 4));
} finally { mg = await zaloguj(b, "Gamemaster"); await posprzataj(mg); await mg.waitForTimeout(500); R.info(JSON.stringify(await mg.evaluate(() => [game.users.map(u => [u.name, u.role]), game.settings.get("core", "permissions").ACTOR_CREATE, game.actors.filter(a => a.getFlag("tales-of-eleora", "zPrzycisku")).length]))); await b.close(); }
R.podsumuj(); process.exit(0);
