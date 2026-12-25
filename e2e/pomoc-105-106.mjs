// Pomocnicze funkcje zestawów 105-mapa i 106-zdolnosci (przedrostki „T8M ” i „T8Z ”). Nie zmieniają lib.mjs ani pom.mjs.
import { az, czekaj, nowaPostac, arkusz, OUT } from "./pom.mjs";

const PAKIET = "tales-of-eleora-core";

/**
 * Własna scena testu: usuwa starą o tej nazwie, tworzy nową bez marginesu (pole 100 px) i pokazuje ją tylko tej
 * stronie (view, nie activate: inni użytkownicy i inne zestawy dalej widzą swoją scenę).
 * @param {object} grid  np. { type: 1, distance: 1, units: "m" } (type: 0 bez siatki, 1 kwadraty, 2 heksy)
 */
export async function scena(p, nazwa, grid = {}) {
  const id = await p.evaluate(async ([nazwa, grid]) => {
    for (const s of game.scenes.filter(s => s.name === nazwa)) await s.delete();
    const s = await Scene.create({ name: nazwa, width: 2000, height: 1400, padding: 0, backgroundColor: "#777777",
      grid: { type: CONST.GRID_TYPES.SQUARE, size: 100, distance: 1, units: "m", ...grid } });
    await s.view();
    return s.id;
  }, [nazwa, grid]);
  await p.waitForFunction(id => canvas.ready && canvas.scene?.id === id, id, { timeout: 30000 });
  await czekaj(500);
  return id;
}

/** Pokaż istniejącą scenę testu (po nazwie) tej stronie. */
export async function pokaz(p, nazwa) {
  const id = await p.evaluate(async n => { const s = game.scenes.getName(n); if (canvas.scene?.id !== s.id) await s.view(); return s.id; }, nazwa);
  await p.waitForFunction(id => canvas.ready && canvas.scene?.id === id, id, { timeout: 30000 });
  await czekaj(300);
}

/**
 * Żetony na bieżącej scenie (tylko na scenie testu: usuwa wszystkie inne żetony tej sceny).
 * Każdy wpis: { n: nazwa aktora, r: rząd, c: kolumna } albo { n, x, y } w pikselach; d: nastawienie (1 przyjazny,
 * −1 wrogi, 0 neutralny; domyślnie −1), w/h: rozmiar w polach, ukryty: żeton ukryty przez MG, bezPolaczenia: żeton
 * niepołączony z kartą. Na heksach r/c to współrzędne pola siatki ({i: r, j: c}).
 */
export async function zetony(p, lista) {
  await p.evaluate(async lista => {
    const s = canvas.scene;
    if (s.tokens.size) await s.deleteEmbeddedDocuments("Token", s.tokens.map(t => t.id));
    const dane = [];
    for (const z of lista) {
      const a = game.actors.getName(z.n);
      if (!a) throw new Error(`brak aktora ${z.n}`);
      const pt = z.x !== undefined ? { x: z.x, y: z.y } : canvas.grid.getTopLeftPoint({ i: z.r, j: z.c });
      const td = await a.getTokenDocument({ x: pt.x, y: pt.y, width: z.w ?? 1, height: z.h ?? 1, disposition: z.d ?? -1,
        hidden: !!z.ukryty, actorLink: !z.bezPolaczenia, name: z.n });
      dane.push(td.toObject());
    }
    await s.createEmbeddedDocuments("Token", dane);
  }, lista);
  await p.waitForFunction(n => canvas.ready && canvas.tokens.placeables.length === n && canvas.tokens.placeables.every(t => t.actor), lista.length, { timeout: 15000 });
  await czekaj(400);
}

/** Usuń wszystkie wskazania celów tego użytkownika. */
export const bezCelow = p => p.evaluate(() => { for (const t of [...game.user.targets]) t.setTarget(false, { releaseOthers: false }); });

/** Cele w podanej kolejności (pierwszy = główny przy Na Przestrzał, Szpicy, Przeszywającym Pchnięciu). */
export const cele = (p, ...nazwy) => p.evaluate(n => {
  for (const t of [...game.user.targets]) t.setTarget(false, { releaseOthers: false });
  for (const x of n) canvas.tokens.placeables.find(t => t.name === x)?.setTarget(true, { releaseOthers: false });
  return [...game.user.targets].map(t => t.name);
}, nazwy);

/** Przedmiot z kompendium modułu z treścią (obiekt do createEmbeddedDocuments). */
export const zPakietu = (p, pack, nazwa) => p.evaluate(async ([pack, n, PAKIET]) => {
  const pk = game.packs.get(`${PAKIET}.${pack}`); const i = (await pk.getIndex()).find(x => x.name === n);
  if (!i) throw new Error(`brak w kompendium ${pack}: ${n}`);
  return (await pk.getDocument(i._id)).toObject();
}, [pack, nazwa, PAKIET]);

/**
 * Postać testu z bronią (pierwsza założona), recepturami, archetypem i typem z kompendium (bez okien z haka createItem).
 * Dodatkowe przedmioty: `inne` = [{pack, n}] (np. plemię, atut). `droga`: wybrana Droga typu (Mazari: „Żółw”).
 */
export async function postac(p, nazwa, { gracz = "Gracz", bronie = [], archetyp = "", typ = "", poziom = 1, droga = "", system = {}, receptury = [], inne = [] } = {}) {
  await nowaPostac(p, nazwa, gracz, system);
  const zTypem = await p.evaluate(async ([nazwa, o, PAKIET]) => {
    const a = game.actors.getName(nazwa);
    const wez = async (pack, n) => {
      const pk = game.packs.get(`${PAKIET}.${pack}`); const i = (await pk.getIndex()).find(x => x.name === n);
      if (!i) throw new Error(`brak w kompendium ${pack}: ${n}`);
      return (await pk.getDocument(i._id)).toObject();
    };
    const items = [];
    for (const [k, b] of o.bronie.entries()) { const d = await wez("bron", b); d.system.zalozona = k === 0; items.push(d); }
    for (const r of o.receptury) { const d = await wez("receptury", r.n); d.system.ilosc = r.ilosc ?? 1; items.push(d); }
    for (const x of o.inne) items.push(await wez(x.pack, x.n));
    if (o.archetyp) items.push(await wez("archetypy", o.archetyp));
    if (o.typ) { const d = await wez("archetypy", o.typ); d.system.poziom = o.poziom; if (o.droga) d.system.droga = o.droga; items.push(d); }
    if (items.length) await a.createEmbeddedDocuments("Item", items, { eleoraBezPytan: true });
    return !!o.typ;
  }, [nazwa, { bronie, archetyp, typ, poziom, droga, receptury, inne }, PAKIET]);
  // Zdolności z poziomów dopisuje haczyk createItem (uzgodnijZdolnosci): czekamy, aż liczba się ustali.
  if (zTypem) {
    let poprzednio = -1;
    await az(async () => {
      const n = await p.evaluate(n => game.actors.getName(n).items.filter(i => i.type === "zdolnosc").length, nazwa);
      const stabilnie = n > 0 && n === poprzednio; poprzednio = n; await czekaj(300); return stabilnie;
    }, 12000);
  }
}

/** Bestia z kompendium Księgi Bestii jako aktor świata o nowej nazwie (żeton połączony). */
export const bestia = (p, wzor, nazwa, gracz = null) => p.evaluate(async ([wzor, nazwa, gracz, PAKIET]) => {
  for (const a of game.actors.filter(a => a.name === nazwa)) await a.delete();
  const pk = game.packs.get(`${PAKIET}.bestiariusz`); const i = (await pk.getIndex()).find(x => x.name === wzor);
  if (!i) throw new Error(`brak bestii ${wzor}`);
  const d = (await pk.getDocument(i._id)).toObject();
  delete d._id; d.name = nazwa; d.prototypeToken = { ...(d.prototypeToken ?? {}), actorLink: true, name: nazwa };
  if (gracz) d.ownership = { default: 0, [game.users.getName(gracz).id]: 3 };
  return (await Actor.create(d)).id;
}, [wzor, nazwa, gracz, PAKIET]);

/** Załóż tylko tę broń (pozostałe zdjęte). */
export const zaloz = (p, aktor, bron) => p.evaluate(async ([n, b]) => {
  const a = game.actors.getName(n);
  await a.updateEmbeddedDocuments("Item", a.items.filter(i => i.type === "bron" && !i.system.bezBroni).map(i => ({ _id: i.id, "system.zalozona": i.name === b })));
}, [aktor, bron]);

/** Odczyt otwartego okna testu: tytuł, wiersze {n, opis, on, v}, uwaga, pula, Trudność. */
export const czytajOkno = o => o.evaluate(el => ({
  tytul: el.querySelector(".window-title")?.textContent.trim() ?? "",
  wiersze: [...el.querySelectorAll("table.zrodla tr")].map(tr => ({
    n: [...(tr.querySelector("td.nazwa")?.childNodes ?? [])].filter(x => x.nodeType === 3).map(x => x.textContent).join("").trim(),
    opis: tr.querySelector("td.nazwa .opis")?.textContent.trim() ?? "",
    on: !!tr.querySelector("td.cb input")?.checked,
    v: tr.querySelector("td.wartosc input")?.value ?? null
  })),
  uwaga: el.querySelector("p.uwaga")?.textContent.replace(/\s+/g, " ").trim() ?? "",
  suma: Number(el.querySelector("[data-suma]")?.textContent.trim()),
  trudnosc: el.querySelector("input[name=trudnosc]")?.value ?? null
}));

/** Wiersz okna po nazwie (dokładnie). */
export const wiersz = (dane, n) => dane.wiersze.find(w => w.n === n) ?? null;

/** Uruchom otworz() (bez czekania na koniec rzutu), poczekaj na nowe okno testu i zwróć {o, dane}. */
export async function okno(p, otworz) {
  const przed = await p.locator(".eleora-okno-testu").count();
  await otworz();
  const ok = await az(async () => await p.locator(".eleora-okno-testu").count() > przed, 10000);
  if (!ok) throw new Error("nie otworzyło się okno testu");
  const o = p.locator(".eleora-okno-testu").last();
  await czekaj(350);
  return { o, dane: await czytajOkno(o) };
}

/** Zamknij okno testu bez rzutu. */
export async function zamknij(o) {
  await o.locator("[data-action=close]").first().evaluate(e => e.click());
  await o.waitFor({ state: "detached", timeout: 5000 }).catch(() => {});
  await czekaj(250);
}

/** Zatwierdź okno testu („Rzuć”). */
export async function rzuc(o) {
  await o.locator("button[data-action=ok]").click();
  await o.waitFor({ state: "detached", timeout: 5000 }).catch(() => {});
}

/** Otwórz okno ataku bronią (atakuj z API systemu, bez czekania na rzut). */
export const atakBronia = (p, aktor, bron = null) => p.evaluate(([n, b]) => {
  const a = game.actors.getName(n); game.eleora.atak.atakuj(a, b ? a.items.getName(b) : null);
}, [aktor, bron]);

/** Otwórz okno obrony (rzutObrony z API systemu). */
export const oknoObrony = (p, aktor, reakcja = "obrona") => p.evaluate(([n, r]) => {
  game.eleora.atak.rzutObrony(game.actors.getName(n), r);
}, [aktor, reakcja]);

/** Otwórz kartę postaci na zakładce. */
export async function karta(p, aktor, zakladka = "bitwa") {
  const a = await arkusz(p, aktor);
  await a.locator(`[data-action=zakladka][data-zakladka=${zakladka}]`).first().evaluate(e => e.click());
  await czekaj(300);
  return a;
}

/** Przycisk pozycji listy akcji i reakcji na karcie (zakładka Bitwa) po nazwie. */
export async function przyciskZdolnosci(p, aktor, nazwa) {
  const a = await karta(p, aktor, "bitwa");
  return a.locator(".ramka.zdolnosci .zdolnosc button[data-akcja=zdolnosc]:not(.wariant)", { hasText: nazwa }).first();
}

/** Kliknij pozycję listy akcji i reakcji na karcie po nazwie (nie czeka na skutek). */
export async function zdolnosc(p, aktor, nazwa) {
  const b = await przyciskZdolnosci(p, aktor, nazwa);
  await b.waitFor({ state: "attached", timeout: 8000 });
  await b.evaluate(e => e.click());
}

/** Nazwy pozycji listy akcji i reakcji na karcie (bez podstawowych i bez przypiętych). */
export async function listaAkcji(p, aktor) {
  const a = await karta(p, aktor, "bitwa");
  return a.locator(".ramka.zdolnosci > .trzy-kolumny .zdolnosc button[data-akcja=zdolnosc]:not(.wariant)")
    .evaluateAll(l => l.map(b => b.textContent.replace(/\s+/g, " ").trim()));
}

/** Zamknij wszystkie otwarte okna z ramką (karty, okna testu, dialogi). */
export const zamknijOkna = p => p.evaluate(async () => {
  for (const a of [...foundry.applications.instances.values()]) if (a.hasFrame && a.rendered) await a.close().catch(() => {});
}).then(() => czekaj(300));

/** Teksty wiadomości czatu dodanych po `od` (liczba wiadomości przed działaniem). */
export const czatOd = (p, od) => p.evaluate(n => game.messages.contents.slice(n).map(m => m.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()), od);
export const ileWiadomosci = p => p.evaluate(() => game.messages.size);

/** Zrzut ekranu strony do OUT. */
export const zrzut = (p, nazwa) => p.screenshot({ path: OUT + nazwa + ".png" }).catch(() => {});
