// Pomocnicze funkcje zestawów 102-poprawki i 103-bestie (własna scena, aktorzy z kompendium, odczyt okna testu).
// Nie zmienia lib.mjs ani pom.mjs; wszystko działa tylko na aktorach z podanym prefiksem.
import { az, czekaj, li, MOD } from "./pom.mjs";

export const CORE = "tales-of-eleora-core";

/**
 * Własna scena zestawu (bez mgły i widzenia żetonów, siatka 100 px bez marginesu), aktywna u wszystkich.
 * Czeka, aż każda strona ją pokaże.
 */
export async function scena(mg, strony, nazwa) {
  await mg.evaluate(async nazwa => {
    let s = game.scenes.getName(nazwa);
    if (!s) s = await Scene.create({ name: nazwa, width: 1600, height: 1000, padding: 0, grid: { size: 100, type: 1 }, tokenVision: false, fog: { exploration: false } });
    await s.activate();
  }, nazwa);
  for (const p of strony) await p.waitForFunction(n => canvas.ready && canvas.scene?.name === n, nazwa, { timeout: 30000 });
}

/** Na koniec: Arena znowu aktywna (zestawy 74 i 92 jej oczekują). */
export const wrocNaArene = mg => mg.evaluate(async () => { await game.scenes.getName("Arena")?.activate(); }).catch(() => {});

/** Usuń aktorów z prefiksem (tylko swoich) i walki na scenie zestawu. */
export const usunAktorow = (mg, prefiks, scenaNazwa) => mg.evaluate(async ([prefiks, scenaNazwa]) => {
  const s = game.scenes.getName(scenaNazwa);
  for (const c of game.combats.filter(c => c.scene?.id === s?.id)) await c.delete();
  if (s) await s.deleteEmbeddedDocuments("Token", s.tokens.filter(t => t.name.startsWith(prefiks)).map(t => t.id));
  const ids = game.actors.filter(a => a.name.startsWith(prefiks)).map(a => a.id);
  if (ids.length) await Actor.deleteDocuments(ids);
}, [prefiks, scenaNazwa]);

/**
 * Bestia z kompendium Bestiariusz jako aktor świata o nowej nazwie (żeton połączony z kartą). Zwraca id.
 * `gracz`: nazwa użytkownika, który dostaje prawa właściciela.
 */
export const zBestiariusza = (mg, nazwa, nowa, gracz = null) => mg.evaluate(async ([nazwa, nowa, gracz, CORE]) => {
  await game.actors.getName(nowa)?.delete();
  const p = game.packs.get(`${CORE}.bestiariusz`);
  const i = (await p.getIndex()).find(x => x.name === nazwa);
  if (!i) throw new Error(`brak bestii „${nazwa}” w kompendium`);
  const d = (await p.getDocument(i._id)).toObject();
  delete d._id; d.folder = null; d.name = nowa;
  const u = gracz ? game.users.getName(gracz) : null;
  d.ownership = { default: 0, ...(u ? { [u.id]: 3 } : {}) };
  d.prototypeToken = { ...d.prototypeToken, name: nowa, actorLink: true, width: 1, height: 1 };
  return (await Actor.create(d)).id;
}, [nazwa, nowa, gracz, CORE]);

/** Zwykły aktor (postać albo BN) z atrybutami 3 i opcjonalnymi danymi systemu. */
export const nowyAktor = (mg, nazwa, typ = "bn", gracz = null, system = {}) => mg.evaluate(async ([nazwa, typ, gracz, system]) => {
  await game.actors.getName(nazwa)?.delete();
  const at = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { wartosc: v, mod: 0 }]));
  const u = gracz ? game.users.getName(gracz) : null;
  const a = await Actor.create({ name: nazwa, type: typ, ownership: { default: 0, ...(u ? { [u.id]: 3 } : {}) },
    system: foundry.utils.mergeObject({ atrybuty: at({ sila: 3, zrecznosc: 3, krzepa: 3, wola: 3, charyzma: 2, intuicja: 2, intelekt: 3 }) }, system),
    prototypeToken: { actorLink: true, name: nazwa, width: 1, height: 1 } });
  return a.id;
}, [nazwa, typ, gracz, system]);

/** Żetony aktorów na scenie zestawu: [[nazwa, x, y], ...] w polach siatki. Czeka, aż każda strona je widzi. */
export async function zetony(mg, strony, scenaNazwa, lista) {
  await mg.evaluate(async ([scenaNazwa, lista]) => {
    const s = game.scenes.getName(scenaNazwa), g = s.grid.size;
    const nazwy = lista.map(l => l[0]);
    await s.deleteEmbeddedDocuments("Token", s.tokens.filter(t => nazwy.includes(t.name)).map(t => t.id));
    const dane = [];
    for (const [n, x, y] of lista) {
      const a = game.actors.getName(n);
      dane.push({ ...(await a.getTokenDocument()).toObject(), name: n, x: x * g, y: y * g, width: 1, height: 1, hidden: false });
    }
    await s.createEmbeddedDocuments("Token", dane);
  }, [scenaNazwa, lista]);
  const nazwy = lista.map(l => l[0]);
  for (const p of strony) await p.waitForFunction(n => n.every(x => canvas.tokens.placeables.some(t => t.name === x)), nazwy, { timeout: 15000 });
}

/** Odznacz wszystkie cele na stronie. */
export const bezCelow = p => p.evaluate(() => { for (const t of [...game.user.targets]) t.setTarget(false, { releaseOthers: false }); });

/** Ostatnie okno testu na stronie (czeka, aż się pojawi). */
export async function oknoTestu(p) {
  const o = p.locator(".eleora-okno-testu").last();
  await o.waitFor({ timeout: 10000 });
  await czekaj(250);
  return o;
}

/** Pozycje okna testu: nazwa, opis, zaznaczenie, wartość; do tego suma puli, uwaga i tytuł okna. */
export const odczytOkna = okno => okno.evaluate(o => ({
  tytul: o.querySelector(".window-title")?.textContent.trim() ?? "",
  uwaga: o.querySelector("p.uwaga")?.textContent.trim() ?? "",
  suma: Number(o.querySelector("[data-suma]")?.textContent ?? NaN),
  wiersze: [...o.querySelectorAll("table.zrodla tr")].map(tr => {
    const n = tr.querySelector("td.nazwa");
    const pole = tr.querySelector("td.wartosc input");
    return { nazwa: (n?.firstChild?.textContent ?? "").trim(), opis: [n?.querySelector(".opis"), tr.querySelector(".premia")].map(e => e?.textContent.trim()).filter(Boolean).join(", "),
      aktywne: !!tr.querySelector("td.cb input")?.checked, wartosc: pole ? Number(pole.value) : null };
  })
}));

/** Wiersz okna po nazwie (dokładnie) albo undefined. */
export const wiersz = (odczyt, nazwa) => odczyt.wiersze.find(w => w.nazwa === nazwa);

/** Zaznacz albo odznacz pozycję okna po nazwie. */
export async function zaznacz(p, okno, nazwa, stan = true) {
  const tr = okno.locator("table.zrodla tr").filter({ has: p.locator("td.nazwa", { hasText: new RegExp(`^${nazwa.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`) }) }).first();
  const cb = tr.locator("td.cb input");
  if (stan) await cb.check(); else await cb.uncheck();
  await czekaj(150);
}

/** Zamknij otwarte okna testu bez rzutu. */
export const zamknijTesty = p => p.evaluate(async () => {
  for (const a of [...foundry.applications.instances.values()]) if (a.element?.classList?.contains("eleora-okno-testu")) await a.close().catch(() => {});
}).then(() => czekaj(300));

/** Zamknij arkusze i okna dialogowe (bez okien testu). */
export const zamknijOkna = p => p.evaluate(async () => {
  for (const a of [...foundry.applications.instances.values()]) if (a.hasFrame && a.rendered) await a.close().catch(() => {});
}).then(() => czekaj(300));

/** Uruchom f i zwróć id nowej wiadomości czatu (każdej, nie tylko karty rzutu). */
export async function nowaWiadomosc(p, f, ms = 10000) {
  const przed = await p.evaluate(() => game.messages.contents.at(-1)?.id ?? null);
  await f();
  return az(async () => { const id = await p.evaluate(() => game.messages.contents.at(-1)?.id ?? null); return id && id !== przed ? id : null; }, ms);
}

/** Wynik celu z karty ataku (czat/karty.mjs → wynikCelu) razem z obroną, efektami i bronią karty. */
export const wynikKarty = (p, id, i = 0) => p.evaluate(async ([id, i, M]) => {
  const { wynikCelu } = await import(M + "czat/karty.mjs");
  const k = game.messages.get(id)?.flags["tales-of-eleora"]?.karta;
  const c = k?.atak?.cele?.[i];
  return { tytul: k?.tytul, obrona: c?.obrona ?? null, wynik: c ? wynikCelu(k, c) : null, efekty: k?.atak?.efekty ?? {}, bron: k?.atak?.bron ?? {}, cele: k?.atak?.cele?.length ?? 0 };
}, [id, i, MOD]);

/** Przycisk „Nałóż: <cel>” w wiadomości. */
export const nakladanie = (p, id, cel) => li(p, id).locator(".eleora-nakladanie button", { hasText: new RegExp(`^Nałóż: ${cel}( ✓)?$`) });

/** Przycisk akcji bestii (z kosztem) przy cesze o tej nazwie na karcie bestii. */
export const przyciskBestii = (p, karta, nazwa) => karta.locator(".lista-przedmiotow li")
  .filter({ has: p.locator(".nazwa", { hasText: new RegExp(`^${nazwa}$`) }) }).locator("button.akcja-bestii").first();

/** Pozycja listy cech bestii o tej nazwie. */
export const cechaBestii = (p, karta, nazwa) => karta.locator(".lista-przedmiotow li")
  .filter({ has: p.locator(".nazwa", { hasText: new RegExp(`^${nazwa}$`) }) }).first();

/** Stan aktora: akcje, reakcje, stany, efekty czasowe, Obrona, Pancerz, Zdrowie. */
export const stanAktora = (p, n) => p.evaluate(n => {
  const a = game.actors.getName(n), s = a.system;
  return { A: s.akcje.wartosc, R: s.reakcje.wartosc, stany: { ...a.stany }, efekty: a.items.filter(i => i.type === "efekt").map(i => i.name),
    obrona: s.obrona?.wartosc, pancerz: s.pancerz?.wartosc, fizyczne: s.zdrowie?.fizyczne, obuchowe: s.zdrowie?.obuchowe };
}, n);

/** Zdejmij z aktorów efekty czasowe i stany, przywróć Akcje i Reakcje (bestia: z bloku) i wyzeruj obrażenia. */
export const czyscAktorow = (mg, nazwy) => mg.evaluate(async nazwy => {
  for (const n of nazwy) {
    const a = game.actors.getName(n);
    if (!a) continue;
    await a.deleteEmbeddedDocuments("Item", a.items.filter(i => i.type === "efekt").map(i => i.id));
    for (let i = 0; i < 40 && a.effects.some(e => e.getFlag("tales-of-eleora", "efekt")); i++) await new Promise(r => setTimeout(r, 100));
    await a.deleteEmbeddedDocuments("ActiveEffect", a.effects.map(e => e.id));
    const b = a.type === "bestia";
    await a.update({ "system.akcje.wartosc": b ? a.system.akcje.max : 2, "system.reakcje.wartosc": b ? a.system.reakcje.max : 1,
      "system.zdrowie.fizyczne": 0, "system.zdrowie.obuchowe": 0, "system.walka.cele": [] });
  }
}, nazwy);

/** Usuń walki na scenie zestawu. */
export const bezWalk = (mg, scenaNazwa) => mg.evaluate(async scenaNazwa => {
  const s = game.scenes.getName(scenaNazwa);
  for (const c of game.combats.filter(c => c.scene?.id === s?.id)) await c.delete();
}, scenaNazwa);

/** Treść ostatnich powiadomień na stronie. */
export const powiadomienia = p => p.evaluate(() => [...document.querySelectorAll("#notifications li, #notifications .notification")].map(e => e.textContent.trim()));
