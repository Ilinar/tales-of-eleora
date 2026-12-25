// Opis zaklęcia: przewijanie okna, „Zapisz opis”, dyskietka, zamknięcie krzyżykiem.
import { przegladarka, zaloguj, Raport, arkusz, nowaPostac, OUT, czekaj } from "./lib.mjs";
const R = new Raport(); const b = await przegladarka(); const mg = await zaloguj(b, "Gamemaster");
await mg.setViewportSize({ width: 1366, height: 768 });
const krok = async (n, f) => { try { await f(); } catch (e) { R.ok(n, false, e.message.slice(0, 400)); } };
const motyw = m => mg.evaluate(async m => { const c = game.settings.get("core", "uiConfig"); await game.settings.set("core", "uiConfig", { ...c, colorScheme: { applications: m, interface: m } }); }, m);
const stary = await mg.evaluate(() => game.settings.get("core", "uiConfig").colorScheme);
await nowaPostac(mg, "Mag O"); await mg.evaluate(() => game.actors.getName("Bestia O")?.delete());
const otworz = async nazwa => { const id = await mg.evaluate(async n => { const i = game.actors.getName("Mag O").items.getName(n); await i.sheet.render({ force: true }); await new Promise(r => setTimeout(r, 400)); return i.sheet.id; }, nazwa); const k = mg.locator("#" + id); await k.waitFor(); return k; };
const dane = () => mg.evaluate(() => { const s = game.actors.getName("Mag O").items.getName("Klątwa O").system; return { opis: s.opis, poziom: s.poziom }; });
// Widoczny = środek elementu nie jest ucięty ani zasłonięty.
const widac = l => l.evaluate(e => { const r = e.getBoundingClientRect(); const t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!t && (e.contains(t) || t === e); });
const pisz = async (k, ed, tekst) => { await ed.locator("button.toggle").click(); const p = ed.locator(".ProseMirror"); await p.waitFor(); await czekaj(400); const w = { zapisz: await widac(k.locator(".zapisz-opis:visible")), pasek: await widac(ed.locator("menu button[data-action=save]")) }; await p.click(); await mg.keyboard.press("Control+End"); await mg.keyboard.type(tekst); return w; };

await krok("zaklęcie", async () => {
  await mg.evaluate(() => game.actors.getName("Mag O").createEmbeddedDocuments("Item", [{ name: "Klątwa O", type: "zaklecie", system: { czasowy: { nazwa: "", tury: 2, efekty: [{ rodzaj: "statystyka", cel: "obrona", wartosc: -4 }, { rodzaj: "statystyka", cel: "obrona", wartosc: -1 }], stany: [{ stan: "krwawienie", poziom: 1 }] } } }]));
  for (const [tryb, wys] of [["jasny", null], ["ciemny", 420]]) {
    await motyw(tryb === "jasny" ? "light" : "dark"); await czekaj(500);
    let k = await otworz("Klątwa O"); const ed = k.locator('prose-mirror[name="system.opis"]');
    if (!await k.locator(".efekt-nakladany").evaluate(d => d.open)) await k.locator(".efekt-nakladany > summary").click();
    if (wys) await mg.evaluate(h => game.actors.getName("Mag O").items.getName("Klątwa O").sheet.setPosition({ height: h }), wys);
    await czekaj(400);
    const g = await k.locator(".tresc").evaluate(e => [e.clientHeight, e.scrollHeight]); R.info(`${tryb} ${g}`);
    if (wys) R.ok(`${tryb}: treść się przewija`, g[1] > g[0], g);
    await k.screenshot({ path: OUT + `${tryb}-zamkniety.png` });
    const w = await pisz(k, ed, `Tekst ${tryb}`); R.ok(`${tryb}: po ołówku widać pasek i przycisk`, w.zapisz && w.pasek, w);
    await k.screenshot({ path: OUT + `${tryb}-edytor.png` });
    await k.locator(".zapisz-opis:visible").click(); await czekaj(900);
    R.ok(`${tryb}: „Zapisz opis” zapisuje i zamyka`, (await dane()).opis.includes(`Tekst ${tryb}`) && await ed.locator("menu").count() === 0 && !await k.locator(".zapisz-opis").last().isVisible(), await dane());
    await k.screenshot({ path: OUT + `${tryb}-po.png` });
  }
  let k = await otworz("Klątwa O"); let ed = k.locator('prose-mirror[name="system.opis"]');
  await pisz(k, ed, " dyskietka"); await ed.locator("menu button[data-action=save]").click(); await czekaj(900);
  R.ok("dyskietka zapisuje", (await dane()).opis.includes("dyskietka"), await dane());
  await pisz(k, ed, " poziom"); await k.locator('input[name="system.poziom"]').fill("3"); await k.locator('input[name="system.poziom"]').press("Tab"); await czekaj(1200);
  R.ok("zmiana Poziomu nie gubi tekstu, edytor otwarty", (await dane()).poziom === 3 && await ed.evaluate(e => e.open && e.value.includes("poziom")), await dane());
  await k.locator(".zapisz-opis:visible").click(); await czekaj(900); R.ok("i zapisany", (await dane()).opis.includes("poziom"), await dane());
  await pisz(k, ed, " krzyżyk"); await k.locator("button[data-action=close]").click(); await czekaj(1800);
  R.ok("zamknięcie krzyżykiem zapisuje", (await dane()).opis.includes("krzyżyk"), await dane());
  k = await otworz("Klątwa O"); R.ok("po ponownym otwarciu widać tekst", (await k.locator('prose-mirror[name="system.opis"]').innerText()).includes("krzyżyk"));
  await k.locator("button[data-action=close]").click(); await czekaj(600);
});
await krok("poziom archetypu", async () => {
  await mg.evaluate(async () => { const [i] = await game.actors.getName("Mag O").createEmbeddedDocuments("Item", [{ name: "Archetyp O", type: "archetyp" }]); await i.sheet.render({ force: true }); });
  await czekaj(800); const k = await otworz("Archetyp O");
  await k.locator('details[data-id="poziom-2"] > summary .numer').click();
  const ed = k.locator('prose-mirror[name="system.poziomy.1.opis"]'); const w = await pisz(k, ed, "Opis poziomu"); R.ok("poziom: widać przycisk", w.zapisz, w);
  await k.locator(".zapisz-opis:visible").click(); await czekaj(1200);
  const p = await mg.evaluate(() => game.actors.getName("Mag O").items.getName("Archetyp O").system.poziomy[1].opis); R.ok("poziom: zapisany", p.includes("Opis poziomu"), p);
  await k.locator("button[data-action=close]").click(); await czekaj(500);
});
await krok("postać i bestia", async () => {
  await mg.evaluate(() => Actor.create({ name: "Bestia O", type: "bestia" }));
  for (const n of ["Mag O", "Bestia O"]) {
    const k = await arkusz(mg, n); const ed = k.locator('prose-mirror[name="system.opis.tekst"]'); await ed.scrollIntoViewIfNeeded();
    const w = await pisz(k, ed, "Opis osoby"); await k.screenshot({ path: OUT + `karta-${n[0]}.png` }); await k.locator(".zapisz-opis:visible").click(); await czekaj(900);
    const t = await mg.evaluate(n => game.actors.getName(n).system.opis.tekst, n); R.ok(`${n}: zapis przyciskiem`, w.zapisz && t.includes("Opis osoby"), [w, t]);
    await k.locator("button[data-action=close]").first().click(); await czekaj(500);
  }
});
await mg.evaluate(async c => { for (const n of ["Mag O", "Bestia O"]) await game.actors.getName(n)?.delete(); await game.settings.set("core", "uiConfig", { ...game.settings.get("core", "uiConfig"), colorScheme: c }); }, stary);
R.ok("brak błędów w konsoli", !mg.bledy.length, mg.bledy.slice(0, 5)); R.podsumuj(); await b.close();
