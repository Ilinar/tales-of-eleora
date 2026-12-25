// Appearance check: screenshots and contrast of every front (sheet, dialogs, chat, journal, compendium, table, tracker).
import { przegladarka, zaloguj, Raport, OUT, czekaj, motyw, kosci } from "./pom.mjs";
const R = new Raport(), b = await przegladarka(), p = await zaloguj(b, "Gamemaster");
const MOTYWY = (process.argv[2] ?? "dark,light").split(",");

const mierz = l => l.evaluate(root => {
  const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); const rgb = c => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); const d = ctx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const nad = (a, b) => a.slice(0, 3).map((v, i) => v * a[3] + b[i] * (1 - a[3])); const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const tlo = e => { const w = []; for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); const g = s.backgroundSize === "auto" && s.backgroundImage.match(/^linear-gradient\([^)]*?(rgba?\([^)]+\))/); if (g) w.push(rgb(g[1])); const c = rgb(s.backgroundColor); if (c[3]) w.push(c); if (c[3] > .99 || (g && !c[3])) break; } return w.reverse().reduce((a, c) => nad(c, a), [20, 20, 25]); };
  const zle = [];
  for (const e of root.querySelectorAll("*")) { if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue; const pole = e.matches("input:not([type=checkbox],[type=radio],[type=range]),select"); const t = pole ? e.value : [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(""); if (!t || e.matches("option")) continue;
    const s = getComputedStyle(e), b = tlo(e), f = nad(rgb(s.color), b), [x, y] = [lum(f), lum(b)].sort((a, b) => b - a), k = (x + .05) / (y + .05); if (k < 3.5 && !e.closest("[disabled],.nieaktywny")) zle.push([t.slice(0, 30), +k.toFixed(1), (e.className?.baseVal ?? e.className) || e.tagName]); }
  return [...new Map(zle.map(x => [x.join(), x])).values()].slice(0, 12); });

const ocen = async (M, n, l) => {
  await l.waitFor({ timeout: 8000 }).catch(() => {});
  const zle = await mierz(l).catch(e => [["błąd pomiaru", e.message]]);
  R.ok(`${M} ${n}: napisy czytelne`, !zle.length, zle);
  await l.screenshot({ path: OUT + `${M}-${n}.png`, timeout: 8000 }).catch(() => R.info("bez zrzutu " + n));
};
const tlo = (l, sel) => l.evaluate((e, sel) => { const x = sel ? e.querySelector(sel) : e; const s = getComputedStyle(x); return [s.backgroundColor, s.backgroundImage.slice(0, 60), s.color]; }, sel);
const okno = (id) => p.locator("#" + id.replace(/\./g, "\\."));
const zamknij = () => p.evaluate(async () => { for (const a of [...foundry.applications.instances.values()]) if (a.hasFrame && a.rendered && !(a instanceof foundry.applications.sidebar.AbstractSidebarTab)) await a.close({ animate: false }).catch(() => {}); });

// Przygotowanie: postać z bronią, tabela, dziennik.
const dane = await p.evaluate(async () => {
  const a = game.actors.find(a => a.type === "postac" && a.items.some(i => i.type === "bron")) ?? game.actors.find(a => a.type === "postac");
  const zasady = game.packs.get("tales-of-eleora.zasady"); const dz = (await zasady.getDocuments())[0];
  const tab = game.packs.get("tales-of-eleora-core.tabele"); const t = (await tab.getDocuments())[0];
  return { aktor: a?.name, bron: a?.items.find(i => i.type === "bron")?.name, dziennik: dz?.uuid, tabela: t?.uuid };
});
R.info(JSON.stringify(dane));
const start = await p.evaluate(() => game.messages.size);

for (const M of MOTYWY) {
  await motyw(p, M); await czekaj(700); await zamknij();

  // 1. Karta postaci z paskiem tytułu
  const id = await p.evaluate(async n => { const s = game.actors.getName(n).sheet; await s.render(true); await new Promise(r => setTimeout(r, 800)); s.setPosition({ left: 10, top: 10, width: 860, height: 900 }); return s.id; }, dane.aktor);
  const k = okno(id); await czekaj(500);
  R.ok(`${M} karta: burgundowy pasek tytułu`, /gradient/.test((await tlo(k, ".window-header"))[1]), await tlo(k, ".window-header"));
  for (const z of ["postac", "bitwa"]) { await k.locator(`.zakladki [data-zakladka=${z}]`).click().catch(() => {}); await czekaj(400); await ocen(M, "karta-" + z, k); }
  await zamknij();

  // 2. Okno testu i zwykłe okno dialogowe
  await p.evaluate(n => { game.eleora.testy.testUmiejetnosci(game.actors.getName(n), "percepcja"); }, dane.aktor);
  const ot = p.locator(".eleora-okno-testu").last(); await ot.waitFor().catch(() => {}); await czekaj(400);
  R.ok(`${M} okno testu: pergamin`, (await tlo(ot, ".window-content"))[0] === "rgb(228, 213, 179)", await tlo(ot, ".window-content"));
  await ocen(M, "okno-testu", ot);
  await kosci(p, [6, 5, 4, 2, 1]);
  await ot.locator("button[data-action=ok]").click().catch(() => {}); await czekaj(900);
  await p.evaluate(async () => { const { oknoDialogu } = await import("/systems/tales-of-eleora/module/wyglad.mjs"); foundry.applications.api.DialogV2.confirm(oknoDialogu({ window: { title: "Pytanie systemu" }, content: "<p>Czy na pewno usunąć ten przedmiot z karty?</p>" })); });
  const dl = p.locator(".application.dialog.eleora:not(.eleora-okno-testu)").last(); await czekaj(500); await ocen(M, "okno-pytanie", dl);
  await zamknij();

  // 3. Czat: atak, tekst, szept, rzut /r, losowanie z tabeli
  if (dane.bron) { await kosci(p, [3, 6, 5, 4, 1]); await p.evaluate(([n, b]) => { const a = game.actors.getName(n); game.eleora.atak.atakuj(a, a.items.getName(b), { szybki: true }); }, [dane.aktor, dane.bron]); await czekaj(500); const oa = p.locator(".eleora-okno-testu").last(); if (await oa.count()) { await oa.locator("button[data-action=ok]").click().catch(() => {}); } await czekaj(900); }
  await p.evaluate(async () => {
    await ChatMessage.create({ content: "Zwykła wiadomość gracza: idziemy do karczmy „Pod Złotym Dzikiem”." });
    await ChatMessage.create({ content: "Szept od MG: słyszysz kroki za drzwiami.", whisper: [game.user.id] });
    await (await new Roll("2d6+1").evaluate()).toMessage({ flavor: "Rzut z polecenia /r" });
  });
  if (dane.tabela) await p.evaluate(async u => { const t = await fromUuid(u); await t.draw(); }, dane.tabela);
  await czekaj(1200);
  await p.evaluate(() => { ui.sidebar.expand?.(); ui.sidebar.changeTab("chat", "primary"); document.querySelector("#chat .chat-log")?.scrollTo(0, 1e6); });
  await czekaj(500);
  const wiad = p.locator("#chat .chat-log li.chat-message"); const ile = await wiad.count();
  for (let i = Math.max(0, ile - 6); i < ile; i++) await ocen(M, `czat-${ile - i}`, wiad.nth(i));
  await p.locator("#sidebar").screenshot({ path: OUT + `${M}-czat-pasek.png` }).catch(() => {});

  // 4. Podręcznik (dziennik z kompendium „Zasady”)
  if (dane.dziennik) { const jid = await p.evaluate(async u => { const d = await fromUuid(u); await d.sheet.render(true); await new Promise(r => setTimeout(r, 1200)); d.sheet.setPosition({ left: 10, top: 10, width: 980, height: 860 }); return d.sheet.id; }, dane.dziennik); await czekaj(600); const j = okno(jid); R.ok(`${M} dziennik: klasa pergaminu`, await j.evaluate(e => e.classList.contains("eleora-pergamin") && e.classList.contains("theme-light")), await j.getAttribute("class")); await ocen(M, "podrecznik", j); }
  await zamknij();

  // 5. Okno kompendium i tabela losowania
  const cid = await p.evaluate(async () => { const c = game.packs.get("tales-of-eleora-core.bron"); await c.render(true); await new Promise(r => setTimeout(r, 1000)); c.apps[0]?.setPosition?.({ left: 10, top: 10, height: 700 }); return c.apps[0]?.id; });
  if (cid) { const c = okno(cid); R.ok(`${M} kompendium: klasa pergaminu`, await c.evaluate(e => e.classList.contains("eleora-pergamin")), await c.getAttribute("class")); await ocen(M, "kompendium", c); }
  if (dane.tabela) { const tid = await p.evaluate(async u => { const t = await fromUuid(u); await t.sheet.render(true); await new Promise(r => setTimeout(r, 1000)); return t.sheet.id; }, dane.tabela); await ocen(M, "tabela", okno(tid)); }
  await zamknij();

  // 6. Tracker walki
  await p.evaluate(async () => {
    let c = game.combats.find(c => c.getFlag("tales-of-eleora", "wyglad"));
    if (!c) { c = await Combat.create({ scene: null, flags: { "tales-of-eleora": { wyglad: true } } }); const a = game.actors.filter(a => a.type !== "bestia").slice(0, 2).concat(game.actors.filter(a => a.type === "bestia").slice(0, 1)); await c.createEmbeddedDocuments("Combatant", a.map(x => ({ actorId: x.id, name: x.name, img: x.img }))); await c.activate(); }
    await c.startCombat().catch(() => {}); ui.sidebar.changeTab("combat", "primary");
  });
  await czekaj(1200);
  await ocen(M, "tracker", p.locator("#combat"));
  await p.locator("#sidebar").screenshot({ path: OUT + `${M}-tracker-pasek.png` }).catch(() => {});
  await p.evaluate(() => ui.sidebar.changeTab("chat", "primary"));
}

// Sprzątanie
await p.evaluate(async s => { for (const c of game.combats.filter(c => c.getFlag("tales-of-eleora", "wyglad"))) await c.delete(); const ids = game.messages.contents.slice(s).map(m => m.id); await ChatMessage.deleteDocuments(ids); }, start);
await motyw(p, "");
R.ok("bez błędów w konsoli", !p.bledy.length, p.bledy.slice(0, 6)); R.podsumuj(); await b.close(); process.exit(0);
