import { chromium } from "playwright";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

/** Adres serwera Foundry ze światem testowym. */
export const ADRES = process.env.FOUNDRY_URL ?? "http://localhost:30001";
/** Przeglądarka dla Playwrighta: msedge, chrome albo chromium. */
const PRZEGLADARKA = process.env.PRZEGLADARKA ?? "msedge";
/** Ile razy na sekundę przeglądarka rysuje mapę (Foundry pozwala na 10–60). Testom wystarcza mało. */
const KLATKI = Number(process.env.KLATKI) || 10;
/**
 * Czym przeglądarka rysuje mapę. Na Windowsie kartą graficzną: rysowanie procesorem (swiftshader) zajmuje cały komputer.
 * `GL` podaje własne opcje przeglądarki.
 */
const RYSOWANIE = process.platform === "win32" ? "--use-angle=d3d11 --enable-gpu --ignore-gpu-blocklist" : "--use-angle=swiftshader --enable-unsafe-swiftshader";
const OPCJE = (process.env.GL ?? `${RYSOWANIE} --mute-audio --disable-renderer-backgrounding --disable-background-timer-throttling`).split(" ");
/** Zrzuty i logi (poza gitem). */
export const OUT = fileURLToPath(new URL("./out/", import.meta.url));
fs.mkdirSync(OUT, { recursive: true });

export async function przegladarka() {
  // Każdy użytkownik we własnej przeglądarce: wspólny proces rysujący mapę padał przy 3 kontekstach.
  const lista = [];
  const uruchom = () => chromium.launch({ channel: PRZEGLADARKA, args: OPCJE });
  return {
    async newContext(o) { const br = await uruchom(); lista.push(br); return br.newContext(o); },
    async close() { for (const br of lista) await br.close().catch(() => {}); }
  };
}

/** Zaloguj użytkownika i poczekaj na game.ready. Zwraca stronę z logiem błędów w page.bledy. */
export async function zaloguj(browser, nazwa, haslo = "") {
  const ctx = await browser.newContext({ viewport: { width: 1700, height: 1000 } });
  await ctx.addInitScript(() => { try { localStorage.setItem("core.language", JSON.stringify("pl")); } catch {} });
  // Ustawienia tylko tej przeglądarki: rzadsze rysowanie mapy i niska jakość (bez wygładzania krawędzi).
  await ctx.addInitScript(klatki => { try {
    localStorage.setItem("core.maxFPS", JSON.stringify(klatki)); localStorage.setItem("core.performanceMode", "0");
  } catch {} }, KLATKI);
  if (process.env.BEZMAPY) await ctx.addInitScript(() => { try { localStorage.setItem("core.noCanvas", "true"); } catch {} });
  const page = await ctx.newPage();
  page.setDefaultTimeout(10000); page.setDefaultNavigationTimeout(60000);
  page.bledy = [];
  page.on("console", m => {
    const t = m.text();
    if (/Cannot set language pl/.test(t)) return;
    if (m.type() === "error" || (m.type() === "warning" && /tales-of-eleora|EL\./.test(t))) page.bledy.push(`[${nazwa}] ${m.type()}: ${t}`);
  });
  page.on("crash", () => console.log(`!!! CRASH ${nazwa}`));
  if (process.env.PAMIEC) setInterval(() => page.evaluate(() => [performance.memory.usedJSHeapSize, document.querySelectorAll("*").length, Object.values(ui.windows ?? {}).length]).then(m => console.log(`  · MEM ${nazwa} ${(m[0]/1e6).toFixed(0)} MB, DOM ${m[1]}, okna ${m[2]}`)).catch(() => {}), 10000).unref();
  page.on("pageerror", e => page.bledy.push(`[${nazwa}] pageerror: ${e.stack}`));
  await page.goto(`${ADRES}/join`);
  await page.waitForSelector("form#join-game-form, form.join-form, #join-game", { timeout: 20000 }).catch(() => {});
  const pole = page.locator("input[name=username], select[name=userid]").first();
  if (await pole.evaluate(e => e.tagName) === "SELECT") {
    const id = await page.evaluate(n => [...document.querySelectorAll("select[name=userid] option")].find(o => o.textContent.trim() === n)?.value, nazwa);
    await pole.selectOption(id);
  } else await pole.fill(nazwa);
  await page.locator("input[name=password]").fill(haslo);
  await page.locator("button[name=join]").click();
  await page.waitForFunction(() => window.game?.ready === true, null, { timeout: 90000 });
  page.powiadomienia = await page.evaluate(() => [...document.querySelectorAll("#notifications li, #notifications .notification")].map(e => e.textContent.trim()));
  await page.evaluate(() => { ui.sidebar.expand?.(); ui.sidebar.changeTab?.("chat", "primary"); ui.notifications?.clear?.(); });
  await page.waitForTimeout(1500);
  return page;
}

export const czekaj = ms => new Promise(r => setTimeout(r, ms));

/** Prosty zbiór wyników. */
export class Raport {
  wyniki = [];
  ok(nazwa, warunek, szczegoly = "") {
    this.wyniki.push({ nazwa, ok: !!warunek, szczegoly });
    console.log(`${warunek ? "✔" : "✘"} ${nazwa}${szczegoly ? " — " + (typeof szczegoly === "string" ? szczegoly : JSON.stringify(szczegoly)) : ""}`);
  }
  info(t) { console.log(`  · ${t}`); }
  podsumuj() {
    const zle = this.wyniki.filter(w => !w.ok);
    console.log(`\n${this.wyniki.length - zle.length}/${this.wyniki.length} OK`);
    for (const z of zle) console.log(`  ✘ ${z.nazwa} ${JSON.stringify(z.szczegoly)}`);
  }
}

/** Kliknij przycisk „Rzuć” w otwartym oknie testu (DialogV2). Opcjonalnie najpierw ustaw pola. */
export async function rzucWOknie(page, ustaw = async () => {}) {
  const okno = page.locator(".eleora-okno-testu").last();
  await okno.waitFor({ timeout: 10000 });
  await ustaw(okno);
  const ile = await page.evaluate(() => game.messages.size);
  await okno.locator("button[data-action=ok]").click();
  await page.waitForFunction(n => game.messages.size > n, ile, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(300);
}

/** Ostatnia wiadomość czatu: {id, flagi karty, tekst}. */
export async function ostatnia(page, n = 1) {
  return page.evaluate(n => game.messages.contents.slice(-n).map(m => ({
    id: m.id, karta: m.getFlag("tales-of-eleora", "karta"), rana: m.getFlag("tales-of-eleora", "rana"),
    tekst: m.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(), flavor: m.flavor
  })), n);
}

/** Kliknij element w wyrenderowanej wiadomości czatu (w logu czatu). */
export async function kliknijWCzacie(page, id, selektor, { shift = false } = {}) {
  const el = page.locator(`#chat .chat-log li[data-message-id="${id}"] ${selektor}, .chat-log li[data-message-id="${id}"] ${selektor}`).first();
  await el.waitFor({ state: "attached", timeout: 10000 });
  await el.evaluate((e, shift) => e.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, shiftKey: shift })), shift);
  await page.waitForTimeout(900);
}

/** Ustaw kolejne wyniki k6 (cyklicznie); pusta lista = losowo. */
export async function kosci(page, lista = []) {
  await page.evaluate(l => {
    window.__oryg ??= CONFIG.Dice.randomUniform;
    if (!l.length) { CONFIG.Dice.randomUniform = window.__oryg; return; }
    let i = 0; CONFIG.Dice.randomUniform = () => { const v = l[i++ % l.length]; return (6.5 - v) / 6; };
  }, lista);
}
/** Lokator arkusza aktora (otwiera, jeśli trzeba). */
export async function arkusz(page, nazwa) {
  const id = await page.evaluate(async n => { const a = game.actors.getName(n); await a.sheet.render(true); await new Promise(r => setTimeout(r, 400)); return a.sheet.id; }, nazwa);
  const l = page.locator("#" + id); await l.waitFor(); return l;
}

/** Kliknij przycisk w ostatnim otwartym oknie dialogowym (DialogV2). Zwraca treść okna. */
/** Zamknij okno wyboru darmowego atutu (Szlachta: Specjalizacja w Broni, Trening Magiczny…), żeby nie przesłaniało następnych pytań. */
export async function zamknijWybor(page, tytul, { timeout = 8000 } = {}) {
  const okno = page.locator(".application.dialog", { has: page.locator(".window-title", { hasText: tytul }) }).last();
  await okno.waitFor({ timeout });
  await okno.locator("[data-action=close]").first().evaluate(e => e.click());
  await okno.waitFor({ state: "detached", timeout });
}

export async function dialog(page, akcja = "yes", { timeout = 8000 } = {}) {
  const okno = page.locator(".application.dialog:not(.eleora-okno-testu):not(:has(.eleora-okno-testu))").last();
  await okno.waitFor({ timeout });
  const tekst = (await okno.innerText()).replace(/\s+/g, " ");
  await okno.locator(`button[data-action="${akcja}"]`).click();
  await page.waitForTimeout(900);
  return tekst;
}
/** Przedmiot z kompendium systemu jako obiekt (po nazwie). */
export const zKompendium = (page, pack, nazwa) => page.evaluate(async ([pack, nazwa]) => {
  const p = game.packs.get(`tales-of-eleora-core.${pack}`); const i = (await p.getIndex()).find(x => x.name === nazwa);
  return i ? (await p.getDocument(i._id)).toObject() : null;
}, [pack, nazwa]);
/** Dodaj przedmioty aktorowi bez czekania na okna z hooka createItem. */
export const dodaj = (page, aktor, obiekty) => page.evaluate(([n, o]) => { game.actors.getName(n).createEmbeddedDocuments("Item", o); }, [aktor, obiekty]);
/** Nowy, czysty aktor postaci należący do gracza. */
export const nowaPostac = (page, nazwa, gracz = "Gracz", system = {}) => page.evaluate(async ([nazwa, gracz, system]) => {
  await game.actors.getName(nazwa)?.delete();
  const u = game.users.getName(gracz);
  const at = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { wartosc: v, mod: 0 }]));
  const a = await Actor.create({ name: nazwa, type: "postac", ownership: { default: 0, [u.id]: 3 },
    system: foundry.utils.mergeObject({ atrybuty: at({ sila: 3, zrecznosc: 3, krzepa: 3, wola: 3, charyzma: 2, intuicja: 2, intelekt: 3 }) }, system),
    prototypeToken: { actorLink: true, name: nazwa } });
  return a.id;
}, [nazwa, gracz, system]);
