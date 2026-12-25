// Sidebar check: every sidebar tab, a popped-out directory, checkboxes on the sheet and the tracker, in both themes.
import { przegladarka, zaloguj, Raport, OUT, czekaj, motyw } from "./pom.mjs";
const R = new Raport(), b = await przegladarka(), p = await zaloguj(b, "Gamemaster");
const MOTYWY = (process.argv[2] ?? "dark,light").split(",");

const mierz = l => l.evaluate(root => {
  const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); const rgb = c => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); const d = ctx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const nad = (a, b) => a.slice(0, 3).map((v, i) => v * a[3] + b[i] * (1 - a[3])); const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const tlo = e => { const w = []; for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.backgroundImage.startsWith("url(")) return null; const g = s.backgroundSize === "auto" && s.backgroundImage.match(/^linear-gradient\([^)]*?(rgba?\([^)]+\))/); if (g) w.push(rgb(g[1])); const c = rgb(s.backgroundColor); if (c[3]) w.push(c); if (c[3] > .99 || (g && !c[3])) break; } return w.reverse().reduce((a, c) => nad(c, a), [20, 20, 25]); };
  const zle = [];
  for (const e of root.querySelectorAll("*")) { if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue; const pole = e.matches("input:not([type=checkbox],[type=radio],[type=range]),select"); const t = pole ? e.value : [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(""); if (!t || e.matches("option")) continue;
    const s = getComputedStyle(e), b = tlo(e); if (!b) continue; const f = nad(rgb(s.color), b), [x, y] = [lum(f), lum(b)].sort((a, b) => b - a), k = (x + .05) / (y + .05); if (k < 3.5 && !e.closest("[disabled],.nieaktywny")) zle.push([t.slice(0, 30), +k.toFixed(1), (e.className?.baseVal ?? e.className) || e.tagName]); }
  return [...new Map(zle.map(x => [x.join(), x])).values()].slice(0, 12); });
const ocen = async (M, n, l) => { await l.waitFor({ timeout: 8000 }).catch(() => {}); const zle = await mierz(l).catch(e => [["błąd pomiaru", e.message]]); R.ok(`${M} ${n}: napisy czytelne`, !zle.length, zle); await l.screenshot({ path: OUT + `${M}-${n}.png`, timeout: 8000 }).catch(() => R.info("bez zrzutu " + n)); };
const zamknij = () => p.evaluate(async () => { for (const a of [...foundry.applications.instances.values()]) if (a.hasFrame && a.rendered && !(a instanceof foundry.applications.sidebar.AbstractSidebarTab && !a.popout)) await a.close({ animate: false }).catch(() => {}); });

const TABS = ["chat", "combat", "scenes", "actors", "items", "journal", "tables", "cards", "macros", "playlists", "compendium", "settings"];
const aktor = await p.evaluate(() => game.actors.find(a => a.type === "postac")?.name);
const start = await p.evaluate(() => game.messages.size);
await p.evaluate(async () => { await ChatMessage.create({ content: "Wiadomość do zrzutu paska bocznego." }); });

for (const M of MOTYWY) {
  await motyw(p, M); await czekaj(800); await zamknij();
  await p.evaluate(() => ui.sidebar.expand?.());
  for (const t of TABS) {
    await p.evaluate(t => ui.sidebar.changeTab(t, "primary"), t); await czekaj(500);
    const klasy = await p.locator(`#sidebar-content > .tab.active`).first().getAttribute("class").catch(() => "");
    await ocen(M, "pasek-" + t, p.locator("#sidebar"));
    if (t === "chat") R.info("klasy czatu: " + klasy);
  }
  // Wysunięty katalog aktorów
  await p.evaluate(async () => { const a = await ui.actors.renderPopout?.() ?? new ui.actors.constructor({ popOut: true }).render(true); });
  await czekaj(800);
  const pop = p.locator(".application.sidebar-popout.actors-sidebar, .application.sidebar-popout#actors-popout, .application.sidebar-popout").last();
  if (await pop.count()) await ocen(M, "wysuniety-aktorzy", pop);
  await zamknij();
  // Pola wyboru na karcie: kremowe z burgundem
  const id = await p.evaluate(async n => { const s = game.actors.getName(n).sheet; await s.render(true); await new Promise(r => setTimeout(r, 800)); s.setPosition({ left: 10, top: 10, width: 860, height: 900 }); return s.id; }, aktor);
  const k = p.locator("#" + id.replace(/\./g, "\\.")); await k.locator(`.zakladki [data-zakladka=bitwa]`).click().catch(() => {}); await czekaj(500);
  const cb = await k.evaluate(e => { const c = e.querySelector("input[type=checkbox]"); if (!c) return null; const s = getComputedStyle(c); return [s.getPropertyValue("--checkbox-background-color").trim(), s.getPropertyValue("--checkbox-checked-color").trim()]; });
  R.ok(`${M} karta: pola wyboru kremowe z burgundem`, cb && cb[0] === "#f6eedb" && cb[1] === "#7a1f1f", cb);
  await k.screenshot({ path: OUT + `${M}-karta-bitwa2.png` }).catch(() => {});
  await zamknij();
}
await p.evaluate(async s => { await ChatMessage.deleteDocuments(game.messages.contents.slice(s).map(m => m.id)); ui.sidebar.changeTab("chat", "primary"); }, start);
await motyw(p, "");
R.ok("bez błędów w konsoli", !p.bledy.length, p.bledy.slice(0, 6)); R.podsumuj(); await b.close(); process.exit(0);
