// Poprawki po uwagach testerów (Sowa, 24.12.2026), partia 4.10a i regresja dcb14c8.
// Samo konto MG z mapą. Scena „T16 Sowa”, aktorzy z przedrostkiem „T16 ”. Uruchomienie: node 150-sowa.mjs [wyrażenie kroku]; NOWE=1 od nowa.
import fs from "node:fs";
import { przegladarka, zaloguj, Raport, kosci, czekaj, az, li, T, MOD, motyw } from "./pom.mjs";
import { esc, pokazScene, lapPowiadomienia, ileWiadomosci, wiadomosciOd, kliknij } from "./pomoc-131.mjs";
import { zamknijTesty, zamknijOkna, wynikKarty } from "./t8-pomoc.mjs";

const OUT = new URL("./out/", import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
fs.mkdirSync(OUT, { recursive: true });
class R150 extends Raport {
  ok(nazwa, warunek, szczegoly = "") {
    this.wyniki.push({ nazwa, ok: !!warunek, szczegoly });
    const s = szczegoly ? " — " + (typeof szczegoly === "string" ? szczegoly : JSON.stringify(szczegoly)) : "";
    console.log(`${warunek ? "✔" : "✘"} ${nazwa}${s}`.slice(0, 1800));
  }
}
const R = new R150(), b = await przegladarka();
const mg = await zaloguj(b, "Gamemaster");
const bledy = () => mg.bledy.filter(t => !/AudioContext encountered an error/.test(t));

const S = "T16 Sowa";
const ZB = "T16 Zbrojny", MAG = "T16 Mag", PAN = "T16 Panorianin", ALZ = "T16 Żmija", ALS = "T16 Sokół", STA = "T16 Stalomiot", TUR = "T16 Turak";
const WB1 = "T16 Władca 1", WB2 = "T16 Władca 2", KAR = "T16 Karta", KR = "T16 Kreator", MIG = "T16 Migracja", WILK = "T16 Wilk";
const WA = "T16 Wilk A", WBB = "T16 Wilk B", WC = "T16 Wilk C";
const POSTACIE = [ZB, MAG, PAN, ALZ, ALS, STA, TUR, WB1, WB2, KAR];
const HART = "Okrzyk Hartu";

const krok = async (n, f) => {
  if (process.argv[2] && n !== "przygotuj" && n !== "sprzątanie" && !new RegExp(process.argv[2]).test(n)) return;
  console.log(`— ${n}`);
  const b0 = bledy().length;
  try { await Promise.race([f(), czekaj(150000).then(() => { throw new Error("limit 150 s"); })]); } catch (e) {
    R.ok(n, false, e.message.replace(/\u001b\[\d+m/g, "").slice(0, 700));
    await mg.screenshot({ path: OUT + `150-${n.replace(/[^\p{L}\d]+/gu, "-").slice(0, 40)}-blad.png` }).catch(() => {});
  }
  await zamknijTesty(mg).catch(() => {}); await kosci(mg, []).catch(() => {});
  await mg.evaluate(async () => { for (const a of [...foundry.applications.instances.values()]) if (a.rendered && /dialog/.test(a.element?.className ?? "")) await a.close().catch(() => {}); }).catch(() => {});
  for (const t of bledy().slice(b0)) console.log("  ! błąd konsoli w kroku: " + t.slice(0, 500).replace(/\n/g, " | "));
};

// ---------- pomocniki ----------
const AKT = "return canvas.tokens?.placeables.find(t => t.name === n && !t.destroyed)?.actor ?? game.actors.getName(n);";
const stan = n => mg.evaluate(([n, AKT]) => {
  const a = new Function("n", AKT)(n); const s = a.system;
  return { A: s.akcje?.wartosc, R: s.reakcje?.wartosc, stany: { ...(a.stany ?? {}) }, zaslona: s.zaslona ? { ile: s.zaslona.ile, uzyta: s.zaslona.uzyta, wartosc: s.zaslona.wartosc, laczna: s.zaslona.laczna, reszta: s.zaslona.reszta } : null };
}, [n, AKT]);
const okno = () => mg.locator(".eleora-okno-testu").last();
const wierszeOkna = o => o.locator("table.zrodla tr").evaluateAll(l => l.map(tr => {
  const n = tr.querySelector("td.nazwa");
  return { n: (n?.firstChild?.textContent ?? "").trim(), opis: [...(n?.querySelectorAll(".opis") ?? [])].map(e => e.textContent.trim()).join(" | "),
    on: !!tr.querySelector("td.cb input")?.checked, v: tr.querySelector("td.wartosc input")?.value ?? tr.querySelector("td.wynik, td.wartosc")?.textContent.trim() ?? "",
    ile: tr.querySelector("td.nazwa input.ile")?.value ?? null, wynik: tr.querySelector("td.wynik")?.textContent.trim() ?? null };
})).catch(() => []);
const opisW = w => w.map(x => `${x.n}${x.opis ? " (" + x.opis + ")" : ""}=${x.v}${x.on ? "✓" : ""}`);
const wOd = (w, t) => w.find(x => x.n.startsWith(t));
const tytulOkna = o => o.locator(".window-title").first().textContent().then(t => t.trim()).catch(() => "");
const zamknijOkno = async () => { const o = okno(); await o.locator("[data-action=close]").first().click().catch(() => {}); await o.waitFor({ state: "detached", timeout: 5000 }).catch(() => {}); };
const flagi = id => mg.evaluate(([id, T]) => game.messages.get(id)?.getFlag(T, "karta"), [id, T]);
const tekstWiad = id => mg.evaluate(id => document.querySelector(`.chat-log [data-message-id="${id}"]`)?.innerText.replace(/\s+/g, " ").trim() ?? "", id);
/** Wyślij okno testu i zwróć id nowych wiadomości z kartą. */
async function wyslij(ile = 1, ustaw = null) {
  const o = okno(); await o.waitFor(); if (ustaw) await ustaw(o);
  const n = await ileWiadomosci(mg);
  await o.locator("button[data-action=ok]").click();
  return az(async () => { const ids = await mg.evaluate(([n, T]) => game.messages.contents.slice(n).filter(m => m.getFlag(T, "karta")).map(m => m.id), [n, T]); return ids.length >= ile && ids; }, 12000);
}
async function otworz(n, zak) {
  const id = await mg.evaluate(async n => { const a = game.actors.getName(n); await a.sheet.render(true); for (let i = 0; i < 40 && !a.sheet.rendered; i++) await new Promise(r => setTimeout(r, 100)); return a.sheet.id; }, n);
  const l = mg.locator("#" + id); await l.waitFor();
  if (zak) { await l.locator(`.zakladki [data-zakladka=${zak}], [data-action=zakladka][data-zakladka=${zak}]`).first().click().catch(() => {}); await czekaj(350); }
  return l;
}
/** Przycisk listy akcji po nazwie: kolumna (Akcje/Reakcje/Darmowe), klik. */
const zListy = (n, nazwa, klik = true) => mg.evaluate(async ([n, nazwa, klik]) => {
  const a = game.actors.getName(n); if (!a.sheet.rendered) await a.sheet.render(true);
  for (let i = 0; i < 40 && !a.sheet.element?.querySelector(".ramka.zdolnosci"); i++) await new Promise(r => setTimeout(r, 100));
  const lista = [...a.sheet.element.querySelectorAll(".ramka.zdolnosci > .trzy-kolumny .zdolnosc button[data-akcja=zdolnosc]")];
  const tekst = b => { const c = b.cloneNode(true); c.querySelector(".koszt")?.remove(); return c.textContent.trim(); };
  const b = lista.find(b => tekst(b) === nazwa);
  if (!b) return { brak: true, wszystkie: lista.map(b => `${b.closest(".kolumna-zdolnosci")?.querySelector("h4")?.textContent.trim()}: ${tekst(b)}`) };
  const kolumna = b.closest(".kolumna-zdolnosci")?.querySelector("h4")?.textContent.trim();
  const koszt = b.querySelector(".koszt")?.dataset.tooltip ?? "";
  if (klik) b.click();
  return { kolumna, koszt };
}, [n, nazwa, klik]);
async function celuj(...nazwy) {
  const ok = await az(async () => {
    await mg.evaluate(n => { for (const t of [...game.user.targets]) t.setTarget(false, { releaseOthers: false }); for (const x of n) canvas.tokens.placeables.find(t => t.name === x && !t.destroyed)?.setTarget(true, { releaseOthers: false }); }, nazwy);
    return mg.evaluate(n => [...game.user.targets].filter(t => !t.destroyed).map(t => t.name).join("|") === n.join("|"), nazwy);
  }, 15000);
  if (!ok) throw new Error("cele nie zaznaczone: " + nazwy.join(", "));
}
const bezCelow = () => mg.evaluate(() => { for (const t of [...game.user.targets]) t.setTarget(false, { releaseOthers: false }); });
const reset = nazwy => mg.evaluate(async ([nazwy, T, AKT]) => {
  for (const n of nazwy) {
    const a = new Function("n", AKT)(n); if (!a) continue;
    await a.deleteEmbeddedDocuments("Item", a.items.filter(i => i.type === "efekt").map(i => i.id));
    for (let i = 0; i < 40 && a.effects.some(e => e.getFlag(T, "efekt")); i++) await new Promise(r => setTimeout(r, 100));
    if (a.effects.size) await a.deleteEmbeddedDocuments("ActiveEffect", a.effects.map(e => e.id));
    const best = a.type === "bestia";
    await a.update({ "system.zdrowie.fizyczne": 0, "system.zdrowie.obuchowe": 0, "system.walka.cele": [], ...(best ? {} : { "system.zaslona.ile": 0 }),
      "system.akcje.wartosc": best ? a.system.akcje.max : 2, "system.reakcje.wartosc": best ? a.system.reakcje.max : 1 });
  }
}, [nazwy, T, AKT]);
/** Okno pytania (DialogV2, nie okno testu). */
const pytanie = () => mg.locator(".application.dialog:not(.eleora-okno-testu):not(:has(.eleora-okno-testu))").last();
/** Kontrast tekstu w elemencie: najmniejszy stosunek i najgorsze pozycje (tło: pierwsze nieprzezroczyste tło przodka). */
const kontrast = loc => loc.evaluate(root => {
  const rgba = s => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; };
  const lum = ([r, g, b]) => { const f = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  // Tło: kolory gradientu (przyciski i aktywne kroki mają linear-gradient) albo nieprzezroczyste tło przodka.
  const tla = el => { const warstwy = []; for (let e = el; e; e = e.parentElement) { const st = getComputedStyle(e);
      const grad = st.backgroundImage.includes("gradient") ? (st.backgroundImage.match(/rgba?\([^)]+\)/g) ?? []).map(rgba) : [];
      if (grad.length && grad.every(g => g[3] >= 1)) return grad.map(g => g.slice(0, 3));
      const c = rgba(st.backgroundColor); if (c && c[3] > 0) { warstwy.push(c); if (c[3] >= 1) break; } }
    let w = [255, 255, 255]; for (const c of warstwy.reverse()) w = w.map((x, i) => c[i] * c[3] + x * (1 - c[3])); return [w]; };
  const wyniki = [];
  for (const el of root.querySelectorAll("*")) {
    const tekst = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(" ").trim();
    const pole = ["INPUT", "SELECT", "TEXTAREA"].includes(el.tagName) && el.type !== "checkbox" && el.type !== "hidden";
    if (!tekst && !pole) continue;
    if (!el.checkVisibility?.() || el.getClientRects().length === 0) continue;
    const st = getComputedStyle(el); const k = rgba(st.color); if (!k) continue;
    const r = Math.min(...tla(el).map(t => { const kol = k.slice(0, 3).map((x, i) => x * k[3] + t[i] * (1 - k[3]));
      const [l1, l2] = [lum(kol), lum(t)].sort((a, b) => b - a); return (l1 + 0.05) / (l2 + 0.05); }));
    wyniki.push({ r: +r.toFixed(2), t: (tekst || el.value || el.name || el.tagName).slice(0, 40), cls: el.className?.toString().slice(0, 40) });
  }
  wyniki.sort((a, b) => a.r - b.r);
  return { min: wyniki[0]?.r ?? null, ile: wyniki.length, slabe: wyniki.filter(w => w.r < 4.5).slice(0, 12) };
});

// ---------- przygotowanie ----------
let ustawienia = {};
await krok("przygotuj", async () => {
  await lapPowiadomienia(mg); await mg.evaluate(() => { Error.stackTraceLimit = 60; });
  ustawienia = await mg.evaluate(T => ({ nakladanieEfektow: game.settings.get(T, "nakladanieEfektow"), trybObrony: game.settings.get(T, "trybObrony"), ui: game.settings.get("core", "uiConfig") }), T);
  const jest = await mg.evaluate(([n, S]) => n.every(x => game.actors.getName(x)) && !!game.scenes.getName(S), [[...POSTACIE, WILK], S]);
  if (process.env.NOWE || !jest) {
    const w = await mg.evaluate(async ([S, P, T]) => {
      const [ZB, MAG, PAN, ALZ, ALS, STA, TUR, WB1, WB2, KAR, WILK, HART] = P;
      for (const s of game.scenes.filter(s => s.name === S)) { for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete(); await s.delete(); }
      const ids = game.actors.filter(a => a.name.startsWith("T16 ") || /\(T16 [^)]*\)$/.test(a.name)).map(a => a.id);
      if (ids.length) await Actor.deleteDocuments(ids);
      const at = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { wartosc: v, mod: 0 }]));
      const um = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { poziom: v }]));
      const z = async (pack, n, zmiany = {}) => {
        const p = game.packs.get(`tales-of-eleora-core.${pack}`); const e = (await p.getIndex()).find(x => x.name === n);
        if (!e) throw new Error(`brak „${n}” w ${pack}`); const d = (await p.getDocument(e._id)).toObject(); delete d._id; return foundry.utils.mergeObject(d, zmiany);
      };
      const postac = async (name, items, system = {}) => {
        const a = await Actor.create({ name, type: "postac", ownership: { default: 0 },
          system: foundry.utils.mergeObject({ atrybuty: at({ sila: 3, zrecznosc: 3, krzepa: 3, wola: 3, charyzma: 3, intuicja: 3, intelekt: 3 }) }, system),
          prototypeToken: { actorLink: true, name, width: 1, height: 1 } });
        await a.createEmbeddedDocuments("Item", items, { eleoraBezPytan: true });
        return a;
      };
      await postac(ZB, [await z("bron", "Szabla", { system: { zalozona: true } }), await z("bron", "Nóż", { system: { zalozona: false } }),
        await z("bron", "Kły", { system: { zalozona: false } }), await z("pancerze", "Tarcza", { system: { uzywana: false } }), await z("atuty", "Zasłona Lewakiem")],
        { umiejetnosci: um({ bronLekka: 2 }) });
      const hart = await z("okrzyki", "Do Ataku", { name: HART });
      hart.system.umiejetnosc = ""; hart.system.wymagane = 0; hart.system.czasowy.tury = 3;
      hart.system.czasowy.efekty = hart.system.czasowy.efekty.map(e => ({ ...e, cel: "hart", wartosc: 2, rosnie: false }));
      await postac(MAG, [{ name: "T16 Zaklęcie", type: "zaklecie", system: { poziom: 1, trudnosc: 1 } }, await z("arkana", "Biegnij!"),
        await z("wiara", "Bieżący Wśród Błękitu"), await z("okrzyki", "Tam!"), hart, await z("receptury", "Petarda Wybuchowa", { system: { ilosc: 5 } })]);
      await postac(PAN, [await z("plemiona", "Panorianie"), await z("bron", "Sztylet", { system: { zalozona: true } })], { umiejetnosci: um({ bronLekka: 2 }) });
      await postac(ALZ, [await z("archetypy", "Alchemik"), await z("archetypy", "Mazari", { system: { poziom: 5, droga: "Żmija" } }), await z("bron", "Sztylet", { system: { zalozona: true } })]);
      await postac(ALS, [await z("archetypy", "Alchemik"), await z("archetypy", "Mazari", { system: { poziom: 5, droga: "Sokół" } }),
        await z("bron", "Sztylet", { system: { zalozona: true } }), await z("bron", "Łuk Krótki", { system: { zalozona: true } })]);
      await postac(STA, [await z("archetypy", "Strzelec"), await z("archetypy", "Stalomiot", { system: { poziom: 5 } }), await z("bron", "Łuk Krótki", { system: { zalozona: true } })]);
      await postac(TUR, [await z("archetypy", "Kawalerzysta"), await z("archetypy", "Turak", { system: { poziom: 8 } }), await z("bron", "Szabla", { system: { zalozona: true } })],
        { umiejetnosci: um({ sterowanie: 2 }) });
      for (const n of [WB1, WB2]) await postac(n, [await z("archetypy", "Władca Bestii"), await z("archetypy", "Treser", { system: { poziom: 1 } })], { umiejetnosci: um({ zwierzeta: 2 }) });
      await postac(KAR, []);
      const wilk = await z("bestiariusz", "Wilk", { name: WILK, ownership: { default: 0 }, folder: null }); wilk.prototypeToken = { ...wilk.prototypeToken, name: WILK, actorLink: false, width: 1, height: 1 };
      await Actor.create(wilk);
      await Scene.create({ name: S, width: 1600, height: 1000, padding: 0, grid: { size: 100, type: 1 }, tokenVision: false, fog: { exploration: false } });
      return { wersja: game.version, system: game.system.version, modul: game.modules.get("tales-of-eleora-core")?.active };
    }, [S, [ZB, MAG, PAN, ALZ, ALS, STA, TUR, WB1, WB2, KAR, WILK, HART], T]);
    R.info(JSON.stringify(w));
  }
  await mg.evaluate(async ([S, lista]) => {
    const s = game.scenes.getName(S);
    for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete();
    await s.deleteEmbeddedDocuments("Token", s.tokens.map(t => t.id));
    await s.deleteEmbeddedDocuments("Region", s.regions.map(r => r.id));
    const dane = [];
    for (const [n, x, y, nazwa] of lista) dane.push({ ...(await game.actors.getName(n).getTokenDocument()).toObject(), name: nazwa ?? n, x: x * 100, y: y * 100, width: 1, height: 1, hidden: false });
    await s.createEmbeddedDocuments("Token", dane);
    await s.activate();
  }, [S, [[ZB, 2, 2], [MAG, 2, 4], [WILK, 3, 4, WA], [PAN, 2, 6], [WILK, 3, 6, WBB], [ALZ, 6, 2], [ALS, 6, 4], [STA, 6, 6], [TUR, 10, 2], [WILK, 11, 2, WC]]]);
  await pokazScene(mg, S, [ZB, WA, WBB, WC, TUR]);
  await mg.evaluate(async T => { await game.settings.set(T, "nakladanieEfektow", "recznie"); await game.settings.set(T, "trybObrony", "sporny"); }, T);
  await reset([...POSTACIE, WA, WBB, WC]);
  R.ok("przygotowanie: postacie T16, trzy wilki na scenie", await mg.evaluate(S => game.scenes.getName(S).tokens.size === 10, S));
});

// ---------- 1. Kolejne Zasłony ----------
async function zaslony(tarcza, lewak) {
  await reset([ZB]);
  await mg.evaluate(async ([n, tarcza, lewak]) => {
    const a = game.actors.getName(n);
    await a.items.getName("Tarcza").update({ "system.uzywana": tarcza });
    await a.items.getName("Zasłona Lewakiem").update({ "system.sytuacja": lewak });
  }, [ZB, tarcza, lewak]);
  const k = await otworz(ZB, "bitwa");
  const n = await ileWiadomosci(mg);
  const przycisk = k.locator("[data-action=akcja][data-akcja=zaslona]").first();
  await kliknij(przycisk); const s1 = await az(async () => { const x = await stan(ZB); return x.zaslona.ile === 1 && x; });
  await kliknij(przycisk); const s2 = await az(async () => { const x = await stan(ZB); return x.zaslona.ile === 2 && x; });
  await czekaj(500);
  const naglowek = await k.locator(".statystyka").filter({ has: mg.locator("[data-reakcja=obrona]") }).locator(".male").first().innerText().catch(() => "");
  const czat = await wiadomosciOd(mg, n);
  await mg.evaluate(n => { game.eleora.atak.rzutObrony(game.actors.getName(n), "obrona"); }, ZB);
  await okno().waitFor(); await czekaj(400);
  const w = await wierszeOkna(okno());
  const plik = `150-1-zaslona-${tarcza ? "tarcza" : "bez"}${lewak ? "-lewak" : ""}`;
  await okno().screenshot({ path: OUT + plik + "-okno.png" }).catch(() => {});
  await k.locator(".naglowek, header.naglowek-postaci, .statystyki").first().screenshot({ path: OUT + plik + "-naglowek.png" }).catch(() => {});
  await zamknijOkno();
  return { s1, s2, naglowek: naglowek.replace(/\s+/g, " ").trim(), czat, w, A: s2?.A };
}
for (const [tarcza, lewak, pierwsza, laczna, druga] of [[false, false, 1, 2, 1], [true, false, 3, 4, 1], [false, true, 3, 6, 3], [true, true, 5, 8, 3]]) {
  const opis = `${tarcza ? "z Tarczą" : "bez tarczy"}${lewak ? ", z Zasłoną Lewakiem" : ""}`;
  await krok(`1 dwie Zasłony ${opis}`, async () => {
    const r = await zaslony(tarcza, lewak);
    R.ok(`1 ${opis}: pierwsza Zasłona +${pierwsza}, po drugiej razem +${laczna}`, r.s1?.zaslona.laczna === pierwsza && r.s2?.zaslona.laczna === laczna, { s1: r.s1?.zaslona, s2: r.s2?.zaslona });
    R.ok(`1 ${opis}: nagłówek „+${laczna} Zasłona (2×)”`, new RegExp(`\\+${laczna} Zasłona \\(2×\\)`).test(r.naglowek), r.naglowek);
    const zw = wOd(r.w, "Zasłona");
    R.ok(`1 ${opis}: okno obrony ma Zasłonę ${laczna} z opisem „2× w tej turze”`, zw?.v === String(laczna) && /2× w tej turze/.test(zw?.opis ?? ""), opisW(r.w));
    R.ok(`1 ${opis}: czat pisze o kolejnej Zasłonie (+${druga}, razem +${laczna})`, r.czat.some(t => new RegExp(`kolejnej Zasłony \\(2\\. w tej turze\\): \\+${druga}, razem \\+${laczna}`).test(t)), r.czat);
    R.ok(`1 ${opis}: każda Zasłona zabiera Akcję (2 → 0)`, r.A === 0, r.A);
  });
}

// ---------- 2. Szermiercza ----------
async function oknoSzabli(noz, kly) {
  await reset([ZB]);
  await mg.evaluate(async ([n, noz, kly]) => { const a = game.actors.getName(n);
    await a.items.getName("Nóż").update({ "system.zalozona": noz }); await a.items.getName("Kły").update({ "system.zalozona": kly });
    await a.items.getName("Tarcza").update({ "system.uzywana": false }); }, [ZB, noz, kly]);
  await celuj(WA);
  await mg.evaluate(n => { const a = game.actors.getName(n); game.eleora.atak.atakuj(a, a.items.getName("Szabla")); }, ZB);
  const o = okno(); await o.waitFor(); await czekaj(400);
  const w = await wierszeOkna(o);
  await o.screenshot({ path: OUT + `150-2-szermiercza-${noz ? "noz" : kly ? "kly" : "sama"}.png` }).catch(() => {});
  await zamknijOkno();
  return w;
}
await krok("2 Szermiercza: Szabla z Nożem i z Kłami", async () => {
  let w = await oknoSzabli(true, false); let sz = wOd(w, "Szermiercza");
  R.ok("2 Szabla z Nożem w ręku: Szermiercza odznaczona, opis „masz też w ręku: Nóż”", sz && !sz.on && /masz też w ręku: Nóż/.test(sz.opis), opisW(w));
  w = await oknoSzabli(false, true); sz = wOd(w, "Szermiercza");
  R.ok("2 Szabla z Kłami (broń naturalna): Szermiercza zaznaczona", sz?.on === true, opisW(w));
  w = await oknoSzabli(false, false); sz = wOd(w, "Szermiercza");
  R.ok("2 sama Szabla: Szermiercza zaznaczona", sz?.on === true, opisW(w));
  await mg.evaluate(n => game.actors.getName(n).items.getName("Kły").update({ "system.zalozona": false }), ZB);
});

// ---------- 3. Panorianin ----------
await krok("3 okno ataku Panorianina", async () => {
  await reset([PAN]);
  await mg.evaluate(n => game.actors.getName(n).update({ "system.zdrowie.fizyczne": 8 }), PAN);
  await celuj(WBB);
  await mg.evaluate(n => { const a = game.actors.getName(n); game.eleora.atak.atakuj(a, a.items.getName("Sztylet")); }, PAN);
  const o = okno(); await o.waitFor(); await czekaj(400);
  const w = await wierszeOkna(o);
  const pz = w.find(x => x.ile !== null);
  R.info(JSON.stringify(opisW(w)));
  R.ok("3 wiersz Panorian: pole liczby w opisie, opis „za każde 4 …”, premia po prawej", !!pz && /za każde 4/.test(pz.opis) && pz.wynik !== null, pz);
  R.ok("3 przy 8 straconych punktach Zdrowia premia po prawej to +2", pz?.ile === "8" && pz?.wynik === "+2", pz);
  await o.locator("td.nazwa input.ile").first().fill("4"); await o.locator("td.nazwa input.ile").first().dispatchEvent("input"); await o.locator("td.nazwa input.ile").first().dispatchEvent("change"); await czekaj(300);
  const w2 = (await wierszeOkna(o)).find(x => x.ile !== null);
  R.ok("3 po wpisaniu 4 premia po prawej zmienia się na +1", w2?.wynik === "+1", w2);
  await o.screenshot({ path: OUT + "150-3-panorianin.png" }).catch(() => {});
  await zamknijOkno();
});

// ---------- 4. Tam! dwa razy, okrzyk A/R ----------
const przyciskAR = async (n, akcja, nazwa, koszt) => {
  const k = await otworz(n, "bitwa");
  const sel = `li[data-item-id] button[data-action=${akcja}][data-koszt=${koszt}]`;
  const id = await mg.evaluate(([n, nazwa]) => game.actors.getName(n).items.getName(nazwa)?.id, [n, nazwa]);
  const b = k.locator(`li[data-item-id="${id}"] button[data-action=${akcja}][data-koszt=${koszt}]`);
  const ile = await b.count();
  if (!ile) throw new Error(`brak przycisku ${koszt} (${akcja}) przy „${nazwa}”`);
  const tekst = (await b.first().innerText()).trim();
  await kliknij(b);
  return tekst;
};
async function tam(nr) {
  await mg.evaluate(n => game.actors.getName(n).update({ "system.akcje.wartosc": 2, "system.reakcje.wartosc": 1 }), MAG);
  await celuj(WA);
  await kosci(mg, [6, 6, 6, 6, 6, 6, 6, 6]);
  await przyciskAR(MAG, "rzutOkrzyku", "Tam!", "akcja");
  const [id] = await wyslij(1);
  const A = (await stan(MAG)).A;
  const b = li(mg, id).locator(".eleora-nakladanie button", { hasText: new RegExp(`^Nałóż: ${esc(WA)}( ✓)?$`) });
  await kliknij(b);
  const s = await az(async () => { const x = await stan(WA); return (x.stany.odsloniecie ?? 0) >= nr && x; }, 8000);
  await li(mg, id).screenshot({ path: OUT + `150-4-tam-${nr}.png` }).catch(() => {});
  return { id, A, s: s || await stan(WA) };
}
await krok("4 dwa razy „Tam!” na tego samego wilka", async () => {
  await reset([MAG, WA]);
  const r1 = await tam(1);
  R.ok("4 pierwsze „Tam!”: Odsłonięcie 1", r1.s.stany.odsloniecie === 1, r1.s.stany);
  R.ok("4 przycisk A przy okrzyku zabiera Akcję (2 → 1)", r1.A === 1, r1.A);
  const r2 = await tam(2);
  R.ok("4 drugie „Tam!” na tego samego wilka: Odsłonięcie 2", r2.s.stany.odsloniecie === 2, r2.s.stany);
  R.info(JSON.stringify({ efekty: await mg.evaluate(([n, AKT]) => new Function("n", AKT)(n).items.filter(i => i.type === "efekt").map(i => [i.name, i.system.tury, JSON.stringify(i.system.stany)]), [WA, AKT]) }));
  await reset([MAG, WA]);
});

// ---------- 5. Przyciski A/R ----------
async function ar(n, akcja, nazwa, koszt, { okno: zOknem = true, przed = null } = {}) {
  await mg.evaluate(n => game.actors.getName(n).update({ "system.akcje.wartosc": 2, "system.reakcje.wartosc": 1 }), n);
  await czekaj(300);
  if (przed) await przed();
  await kosci(mg, [6, 6, 6, 6, 6, 6, 6, 6, 6, 6]);
  const etykieta = await przyciskAR(n, akcja, nazwa, koszt);
  let ids = null;
  if (zOknem) ids = await wyslij(1);
  const s = await az(async () => { const x = await stan(n); return (koszt === "akcja" ? x.A === 1 : x.R === 0) && x; }, 8000) || await stan(n);
  await kosci(mg, []);
  return { etykieta, A: s.A, R: s.R, ids };
}
for (const [opis, akcja, nazwa] of [["zaklęcie", "rzutZaklecia", "T16 Zaklęcie"], ["Słowo Mocy", "inkantujSlowo", "Biegnij!"], ["modlitwa", "inkantujModlitwe", "Bieżący Wśród Błękitu"], ["okrzyk", "rzutOkrzyku", "Tam!"]]) {
  await krok(`5 przyciski A/R: ${opis}`, async () => {
    await bezCelow();
    const a = await ar(MAG, akcja, nazwa, "akcja");
    R.ok(`5 ${opis}: przycisk A zabiera Akcję (A 2 → 1, R 1)`, a.A === 1 && a.R === 1, a);
    const r = await ar(MAG, akcja, nazwa, "reakcja");
    R.ok(`5 ${opis}: przycisk R zabiera Reakcję (A 2, R 1 → 0)`, r.A === 2 && r.R === 0, r);
  });
}
await krok("5 przyciski A/R: petarda", async () => {
  await bezCelow();
  const ilosc = () => mg.evaluate(n => game.actors.getName(n).items.getName("Petarda Wybuchowa").system.ilosc, MAG);
  for (const koszt of ["akcja", "reakcja"]) {
    await mg.evaluate(n => game.actors.getName(n).update({ "system.akcje.wartosc": 2, "system.reakcje.wartosc": 1 }), MAG);
    const i0 = await ilosc();
    await kosci(mg, [6, 6, 6, 6, 6, 6, 6, 6]);
    const n0 = await ileWiadomosci(mg);
    await przyciskAR(MAG, "rzucPreparat", "Petarda Wybuchowa", koszt);
    // Rzut może otworzyć okno testu albo od razu dać kartę.
    const jestOkno = await okno().waitFor({ timeout: 5000 }).then(() => true).catch(() => false);
    if (jestOkno) await wyslij(1);
    const s = await az(async () => { const x = await stan(MAG); return (koszt === "akcja" ? x.A === 1 : x.R === 0) && x; }, 8000) || await stan(MAG);
    const i1 = await ilosc();
    R.ok(`5 petarda: przycisk ${koszt === "akcja" ? "A" : "R"} zabiera ${koszt === "akcja" ? "Akcję" : "Reakcję"} i jedną sztukę`,
      (koszt === "akcja" ? s.A === 1 && s.R === 1 : s.A === 2 && s.R === 0) && i1 === i0 - 1, { A: s.A, R: s.R, i0, i1, jestOkno, czat: (await wiadomosciOd(mg, n0)).map(t => t.slice(0, 120)) });
    await kosci(mg, []);
  }
  await mg.evaluate(async S => { const s = game.scenes.getName(S); await s.deleteEmbeddedDocuments("Region", s.regions.map(r => r.id)); }, S);
});

// ---------- 6. Okrzyk z kośćmi do Hartu ----------
await krok("6 okrzyk z „Kości do puli → Hart” i test Hartu", async () => {
  await reset([MAG, ZB]);
  // Arkusz okrzyku: cel „Hart” jest na liście „Kości do puli”.
  const opcja = await mg.evaluate(async ([n, h]) => { const i = game.actors.getName(n).items.getName(h); await i.sheet.render(true); for (let k = 0; k < 30 && !i.sheet.rendered; k++) await new Promise(r => setTimeout(r, 100)); await new Promise(r => setTimeout(r, 300));
    const sel = [...i.sheet.element.querySelectorAll("select")].find(s => [...s.options].some(o => o.value === "hart") && s.value === "hart");
    const txt = sel ? sel.selectedOptions[0].textContent.trim() : null; const rodz = sel?.closest("li, .efekt, fieldset, div")?.innerText.replace(/\s+/g, " ").slice(0, 160);
    await i.sheet.close(); return { txt, rodz }; }, [MAG, HART]);
  R.ok("6 arkusz okrzyku: efekt „Kości do puli” z celem Hart", !!opcja.txt, opcja);
  await celuj(ZB);
  await kosci(mg, [6, 6, 6, 6, 6, 6, 6, 6]);
  await przyciskAR(MAG, "rzutOkrzyku", HART, "akcja");
  const [id] = await wyslij(1);
  const b = li(mg, id).locator(".eleora-nakladanie button", { hasText: new RegExp(`^Nałóż: ${esc(ZB)}( ✓)?$`) });
  await kliknij(b);
  const ef = await az(() => mg.evaluate(([n, h]) => game.actors.getName(n).items.find(i => i.type === "efekt" && i.name.includes(h))?.name, [ZB, HART]), 8000);
  R.ok("6 „Nałóż” daje Zbrojnemu efekt okrzyku", !!ef, ef);
  await mg.evaluate(async ([n, MOD]) => { const m = await import(MOD + "walka/testy.mjs"); m.testStatystyki(game.actors.getName(n), "hart"); }, [ZB, MOD]);
  const o = okno(); await o.waitFor(); await czekaj(400);
  const w = await wierszeOkna(o);
  const poz = w.find(x => x.n.includes(HART));
  R.ok("6 okno testu Hartu ma pozycję okrzyku z +2 do odznaczenia", !!poz && poz.v === "2" && poz.on, opisW(w));
  await o.screenshot({ path: OUT + "150-6-hart.png" }).catch(() => {});
  await zamknijOkno();
  await reset([MAG, ZB]);
});

// ---------- 7. Kreator ----------
await krok("7 kreator: krok 1, wymagania atutu, czerwony atrybut, Bez ceny, Magiczna Księga", async () => {
  await mg.evaluate(async KR => { for (const a of game.actors.filter(a => a.name === KR)) await a.delete();
    await Actor.create({ name: KR, type: "postac", ownership: { default: 0, [game.users.getName("Gracz").id]: 3 } }); }, KR);
  await czekaj(600);
  const k = await otworz(KR);
  await k.locator("[data-action=kreator]").first().click(); await czekaj(1200);
  const kr = mg.locator(".kreator-postaci").last(); await kr.waitFor();
  const krokK = async n => { await kr.locator(`.kreator-kroki [data-krok=${n}]`).first().click(); await czekaj(900); };
  // Krok 1
  const pola = await kr.locator(".pola-punktow input").evaluateAll(l => Object.fromEntries(l.map(i => [i.name.replace("system.tworzenie.", ""), [i.closest("label")?.textContent.trim(), i.value]])));
  R.ok("7 krok 1: pola „Najwyższy poziom atrybutu” 3, „Najwyższy poziom typu” 1, „Najwięcej archetypów” 2",
    pola.maxAtrybut?.[0] === "Najwyższy poziom atrybutu" && pola.maxAtrybut?.[1] === "3" && pola.maxPoziomTypu?.[1] === "1" && pola.maxArchetypow?.[1] === "2", pola);
  const pole = kr.locator("input[name='system.tworzenie.maxArchetypow']");
  await pole.fill("3"); await pole.dispatchEvent("change"); await czekaj(800);
  const zapis = await mg.evaluate(n => game.actors.getName(n).system.tworzenie.maxArchetypow, KR);
  R.ok("7 krok 1: zmiana „Najwięcej archetypów” zapisuje się na postaci", zapis === 3, zapis);
  await kr.locator("input[name='system.tworzenie.maxArchetypow']").fill("2"); await kr.locator("input[name='system.tworzenie.maxArchetypow']").dispatchEvent("change"); await czekaj(600);
  await kr.screenshot({ path: OUT + "150-7-krok1.png" }).catch(() => {});
  // Atuty
  await krokK("atuty");
  // Kreator łączy warianty „Czekota: …” w jedną pozycję „Czekota”.
  const atut = async nazwa => kr.locator(".grupa-atutow li").evaluateAll((l, nazwa) => l.filter(e => (e.querySelector(".nazwa")?.firstChild?.textContent ?? "").trim().startsWith(nazwa))
    .map(e => ({ n: e.querySelector(".nazwa").firstChild.textContent.trim(), wybrany: !!e.closest(".wybrane"), ikona: e.querySelector(".ostrzezenie-wymagan")?.dataset.tooltip ?? null })), nazwa);
  const przed = await atut("Czekota");
  R.ok("7 atuty: „Czekota” (Plemię – Khar) u postaci bez plemienia ma czerwoną ikonę z powodem", przed.some(x => !x.wybrany && x.n === "Czekota" && /Khar/.test(x.ikona ?? "")), przed);
  const bezIkony = await atut("Zasłona Lewakiem");
  R.ok("7 atuty: atut bez wymagań (Zasłona Lewakiem) nie ma ikony", bezIkony.length > 0 && bezIkony.every(x => !x.ikona), bezIkony);
  await kr.locator(".grupa-atutow li").evaluateAll(l => l.find(e => !e.closest(".wybrane") && e.querySelector(".nazwa")?.firstChild?.textContent.trim() === "Czekota")?.querySelector("button[data-action=dodajAtut]")?.click());
  await czekaj(1500);
  const pytania = [];
  for (let i = 0; i < 3; i++) { const d = pytanie(); if (!(await d.isVisible().catch(() => false))) break; pytania.push((await d.innerText()).replace(/\s+/g, " ").slice(0, 200)); await d.locator("footer button").first().click().catch(() => {}); await czekaj(900); }
  R.info("pytania przy dodaniu Czekoty: " + JSON.stringify(pytania));
  const po = await atut("Czekota");
  R.ok("7 atuty: dodany atut ma ikonę także na liście posiadanych", po.some(x => x.wybrany && /Khar/.test(x.ikona ?? "")), po);
  await kr.locator(".grupa-atutow .wybrane li").first().scrollIntoViewIfNeeded().catch(() => {});
  await kr.screenshot({ path: OUT + "150-7-atuty.png" }).catch(() => {});
  // Atrybuty: Siła 3 bez umiejętności
  await mg.evaluate(n => game.actors.getName(n).update({ "system.atrybuty.sila.wartosc": 3 }), KR); await czekaj(500);
  await krokK("atrybuty");
  const sila = await kr.locator(".kreator-atrybuty .wiersz-poziomu.glowny").filter({ hasText: "Siła" }).first().evaluate(e => ({ czerwony: e.classList.contains("przekroczone"), tip: e.dataset.tooltip ?? "", kolor: getComputedStyle(e).color }));
  R.ok("7 atrybuty: Siła 3 bez umiejętności na 4 jest czerwona z podpowiedzią", sila.czerwony && /Siła.*poziom 3.*co najmniej na poziomie 4/.test(sila.tip), sila);
  await kr.screenshot({ path: OUT + "150-7-atrybuty.png" }).catch(() => {});
  // Ekwipunek
  await krokK("ekwipunek");
  const grupy = await kr.locator("details[data-id^=ekwipunek-]").evaluateAll(l => l.map(d => ({ id: d.dataset.id, nazwa: d.querySelector("summary")?.textContent.trim(), wsk: d.querySelector(".wskazowka")?.textContent.trim() ?? "",
    pozycje: [...d.querySelectorAll(".lista-przedmiotow li")].map(x => `${x.querySelector(".nazwa")?.textContent.trim()} [${x.querySelector(".info")?.textContent.trim()}]`) })));
  const bc = grupy.find(g => g.id === "ekwipunek-bezCeny");
  R.ok("7 ekwipunek: grupa „Bez ceny (za zgodą MG)” z Glewią i wskazówką", !!bc && /^Bez ceny \(za zgodą MG\)/.test(bc.nazwa) && bc.pozycje.some(x => /^Glewia/.test(x)) && !!bc.wsk, bc && { nazwa: bc.nazwa, wsk: bc.wsk, ile: bc.pozycje.length, pierwsze: bc.pozycje.slice(0, 12) });
  const ksiega = grupy.flatMap(g => g.pozycje.filter(x => /Magiczna Księga|Modlitewnik/.test(x)).map(x => `${g.id}: ${x}`));
  R.ok("7 ekwipunek: Magiczna Księga i Modlitewnik są na liście", ksiega.some(x => /Magiczna Księga/.test(x)) && ksiega.some(x => /Modlitewnik/.test(x)), ksiega);
  await kr.locator("details[data-id=ekwipunek-bezCeny]").evaluate(d => { d.open = true; }).catch(() => {}); await czekaj(300);
  await kr.screenshot({ path: OUT + "150-7-ekwipunek.png" }).catch(() => {});
  // Koniec
  await krokK("koniec");
  const uwagi = await kr.locator("ul.uwagi li").allInnerTexts();
  R.ok("7 podsumowanie: uwaga o wymaganiach Czekoty i o Sile bez umiejętności", uwagi.some(t => /Czekota.*: postać nie spełnia wymagań/.test(t)) && uwagi.some(t => /Siła: żeby mieć poziom 3/.test(t)), uwagi);
  await kr.screenshot({ path: OUT + "150-7-koniec.png" }).catch(() => {});
  // Magiczna Księga w kompendium: cena i efekt
  const mk = await mg.evaluate(async () => { const p = game.packs.get("tales-of-eleora-core.przedmioty"); const out = {};
    for (const n of ["Magiczna Księga", "Modlitewnik"]) { const e = (await p.getIndex()).find(x => x.name === n); const d = e && await p.getDocument(e._id); out[n] = d && { cena: d.system.cena, efekty: d.system.efekty.map(x => `${x.rodzaj}:${x.cel}:${x.wartosc}:${x.zawsze}`) }; }
    return out; });
  R.ok("7 Magiczna Księga i Modlitewnik w kompendium: cena „2 G za poziom zaklęcia”, +2 kości do magii do zaznaczenia", Object.values(mk).every(x => x && /2 G za poziom/.test(x.cena) && x.efekty.includes("pula:magia:2:false")), mk);
});

// ---------- 8. Karta: ikony ----------
const ikonaAtr = (k, klucz) => k.locator(`.atrybut-wiersz:has(a[data-klucz=${klucz}]) .ostrzezenie-wymagan`).evaluateAll(l => l.map(e => e.dataset.tooltip));
await krok("8 karta: ikona przy atrybucie i atucie", async () => {
  await mg.evaluate(async n => { const a = game.actors.getName(n);
    await a.deleteEmbeddedDocuments("Item", a.items.map(i => i.id));
    await a.update({ "system.atrybuty.sila.wartosc": 3, "system.umiejetnosci.atletyka.poziom": 0, "system.umiejetnosci.bronCiezka.poziom": 0, "system.umiejetnosci.walkaWrecz.poziom": 0, "system.pd.przychody": [], "system.tworzenie.zakonczone": false }); }, KAR);
  let k = await otworz(KAR, "postac"); await czekaj(500);
  let ik = await ikonaAtr(k, "sila");
  R.ok("8 Siła 3 bez umiejętności na 4: czerwona ikona z podpowiedzią", ik.length === 1 && /Siła.*co najmniej na poziomie 4/.test(ik[0]), ik);
  await k.locator(`.atrybut-wiersz:has(a[data-klucz=sila])`).first().screenshot({ path: OUT + "150-8-ikona-sila3.png" }).catch(() => {});
  await mg.evaluate(n => game.actors.getName(n).update({ "system.atrybuty.sila.wartosc": 4, "system.umiejetnosci.atletyka.poziom": 6 }), KAR); await czekaj(700);
  ik = await ikonaAtr(k, "sila");
  R.ok("8 Siła 4 u postaci bez PD (w trakcie tworzenia): ikona z limitem 3", ik.length === 1 && /najwyżej poziom 3/.test(ik[0]), ik);
  await mg.evaluate(n => game.actors.getName(n).update({ "system.pd.przychody": [{ nazwa: "Sesja", wartosc: 10, opis: "" }] }), KAR); await czekaj(700);
  ik = await ikonaAtr(k, "sila");
  R.ok("8 ta sama postać z 10 zdobytymi PD: bez ikony limitu", ik.length === 0, ik);
  await k.locator(`.atrybut-wiersz:has(a[data-klucz=sila])`).first().screenshot({ path: OUT + "150-8-sila4-pd.png" }).catch(() => {});
  // Umiejętność ponad 2 × atrybut
  await mg.evaluate(n => game.actors.getName(n).update({ "system.umiejetnosci.walkaWrecz.poziom": 9 }), KAR); await czekaj(700);
  const um = await k.locator("summary:has(a[data-klucz=walkaWrecz]) .ostrzezenie-wymagan").evaluateAll(l => l.map(e => e.dataset.tooltip));
  R.ok("8 umiejętność 9 przy Sile 4: ikona przy umiejętności", um.length === 1, um);
  // Atut z wymaganiami
  const bruzda = await mg.evaluate(async () => { const p = game.packs.get("tales-of-eleora-core.atuty"); const e = (await p.getIndex()).find(x => x.name === "Czekota: Bruzda"); const d = (await p.getDocument(e._id)).toObject(); delete d._id; return d; });
  await mg.evaluate(([n, d]) => game.actors.getName(n).createEmbeddedDocuments("Item", [d], { eleoraBezPytan: true }), [KAR, bruzda]); await czekaj(1200);
  k = await otworz(KAR, "postac");
  const at = await k.locator("li[data-item-id]").filter({ hasText: "Czekota: Bruzda" }).locator(".ostrzezenie-wymagan").evaluateAll(l => l.map(e => e.dataset.tooltip));
  R.ok("8 lista atutów na karcie: „Czekota: Bruzda” u nie-Khara ma ikonę", at.length >= 1 && /Khar/.test(at[0]), at);
  await mg.evaluate(n => game.actors.getName(n).update({ "system.umiejetnosci.walkaWrecz.poziom": 0 }), KAR);
});

// ---------- 9. Migracja Zasłony ----------
await krok("9 migracja: stare „uzyta: true” to 1 Zasłona", async () => {
  const r = await mg.evaluate(async ([MIG, S, WILK]) => {
    for (const a of game.actors.filter(a => a.name === MIG)) await a.delete();
    const a = await Actor.create({ name: MIG, type: "postac", system: { zaslona: { uzyta: true } } });
    const zr = foundry.utils.deepClone(a._source.system.zaslona);
    const wynik = { utworzony: { ile: a.system.zaslona.ile, uzyta: a.system.zaslona.uzyta, laczna: a.system.zaslona.laczna, zrodlo: zr } };
    // Stary klucz w aktualizacji aktora z ile 0
    await a.update({ "system.zaslona.ile": 0 });
    await a.update({ "system.zaslona.uzyta": true });
    wynik.aktualizacja = { ile: a.system.zaslona.ile, uzyta: a.system.zaslona.uzyta, zrodlo: foundry.utils.deepClone(a._source.system.zaslona) };
    // Żeton niepowiązany ze starym kluczem w delcie
    const s = game.scenes.getName(S);
    const td = (await game.actors.getName(WILK).getTokenDocument()).toObject();
    const [t] = await s.createEmbeddedDocuments("Token", [{ ...td, name: "T16 Wilk M", x: 1400, y: 800, delta: { system: { zaslona: { uzyta: true } } } }]);
    const ta = t.actor;
    wynik.zeton = { ile: ta?.system.zaslona?.ile, uzyta: ta?.system.zaslona?.uzyta, bestiaMaZaslone: !!ta?.system.zaslona };
    await s.deleteEmbeddedDocuments("Token", [t.id]);
    // Żeton postaci niepowiązany
    const tp = (await a.getTokenDocument()).toObject();
    const [t2] = await s.createEmbeddedDocuments("Token", [{ ...tp, name: "T16 Migracja Ż", actorLink: false, x: 1400, y: 800, delta: { system: { zaslona: { uzyta: true } } } }]);
    wynik.zetonPostaci = { ile: t2.actor?.system.zaslona.ile, uzyta: t2.actor?.system.zaslona.uzyta };
    await s.deleteEmbeddedDocuments("Token", [t2.id]);
    return wynik;
  }, [MIG, S, WILK]);
  R.ok("9 aktor utworzony z „zaslona.uzyta: true” ma 1 Zasłonę (ile 1, działa)", r.utworzony.ile === 1 && r.utworzony.uzyta === true, r.utworzony);
  R.ok("9 aktualizacja starym kluczem „uzyta: true” daje 1 Zasłonę", r.aktualizacja.ile === 1, r.aktualizacja);
  R.ok("9 niepowiązany żeton postaci ze starym kluczem w delcie ma 1 Zasłonę", r.zetonPostaci.ile === 1, r.zetonPostaci);
  R.info(JSON.stringify({ zetonBestii: r.zeton }));
  const k = await otworz(MIG, "bitwa");
  const nag = (await k.locator(".statystyka").filter({ has: mg.locator("[data-reakcja=obrona]") }).locator(".male").first().innerText().catch(() => "")).trim();
  R.ok("9 karta zmigrowanego aktora: nagłówek „+1 Zasłona” bez „(2×)”", /^\+1 Zasłona$/.test(nag), nag);
  await zamknijOkna(mg);
});

// ---------- 10. Partia 4.10a ----------
async function reakcjaAtak(n, nazwa, { bron = null, kosc = [6, 5, 5, 5, 5, 5, 5, 5, 5], R0 = 1 } = {}) {
  await reset([n]);
  await mg.evaluate(([n, R0]) => game.actors.getName(n).update({ "system.reakcje.wartosc": R0 }), [n, R0]);
  await otworz(n, "bitwa");
  await kosci(mg, kosc);
  const poz = await zListy(n, nazwa);
  if (poz.brak) return { poz };
  let wybor = null;
  // Okno wyboru broni (pytanie) albo od razu okno ataku.
  const ktore = await Promise.race([okno().waitFor({ timeout: 8000 }).then(() => "okno"), pytanie().waitFor({ timeout: 8000 }).then(() => "pytanie")]).catch(() => "nic");
  if (ktore === "pytanie") {
    const d = pytanie();
    wybor = { tekst: (await d.innerText()).replace(/\s+/g, " "), opcje: await d.locator("input[type=radio], option, button").evaluateAll(l => l.map(e => (e.closest("label")?.textContent ?? e.textContent ?? e.value).replace(/\s+/g, " ").trim())) };
    await d.screenshot({ path: OUT + `150-10-${nazwa.replace(/\s+/g, "-")}-wybor.png` }).catch(() => {});
    if (bron) {
      const radio = d.locator("label", { hasText: bron }).locator("input").first();
      if (await radio.count()) await radio.check().catch(() => {});
      else await d.locator("select").first().selectOption({ label: bron }).catch(() => {});
    }
    await d.locator("footer button[data-action=ok], footer button.default, footer button").first().click(); await czekaj(500);
  }
  await okno().waitFor({ timeout: 8000 });
  const tytul = await tytulOkna(okno());
  const w = await wierszeOkna(okno());
  await okno().screenshot({ path: OUT + `150-10-${nazwa.replace(/\s+/g, "-")}-okno.png` }).catch(() => {});
  const [id] = await wyslij(1);
  const k = await flagi(id);
  const s = await az(async () => { const x = await stan(n); return x.R < R0 && x; }, 6000) || await stan(n);
  return { poz, wybor, tytul, w: opisW(w), id, okazyjny: !!k?.atak?.efekty?.okazyjny, bron: k?.atak?.bron?.nazwa ?? k?.tytul, A: s.A, R: s.R };
}
await krok("10 4.10a Moment Słabości (Mazari, Żmija)", async () => {
  await celuj(WA);
  const r = await reakcjaAtak(ALZ, "Moment Słabości");
  R.ok("10 Moment Słabości jest na liście reakcji", r.poz?.kolumna === "Reakcje", r.poz);
  R.ok("10 Moment Słabości: okno ataku, karta Ataku Okazyjnego, Reakcja 1 → 0, Akcje bez zmian", /Moment Słabości/.test(r.tytul ?? "") && r.okazyjny && r.R === 0 && r.A === 2, r);
});
await krok("10 4.10a Pikujący Sokół (Mazari, Sokół)", async () => {
  await celuj(WA);
  const r = await reakcjaAtak(ALS, "Pikujący Sokół", { bron: "Sztylet" });
  R.ok("10 Pikujący Sokół jest na liście reakcji", r.poz?.kolumna === "Reakcje", r.poz);
  R.ok("10 Pikujący Sokół: wybór broni bez Łuku Krótkiego", !r.wybor || (!/Łuk Krótki/.test(r.wybor.tekst) && /Sztylet/.test(r.wybor.tekst)), r.wybor);
  R.ok("10 Pikujący Sokół: okno ataku Sztyletem, Reakcja 1 → 0, nie jest Atakiem Okazyjnym", /Pikujący Sokół/.test(r.tytul ?? "") && /Sztylet/.test(r.tytul ?? "") && r.R === 0 && r.A === 2 && !r.okazyjny, r);
});
await krok("10 4.10a Mordercze Tempo (Stalomiot)", async () => {
  await celuj(WBB);
  const r = await reakcjaAtak(STA, "Mordercze Tempo");
  R.ok("10 Mordercze Tempo jest na liście reakcji", r.poz?.kolumna === "Reakcje", r.poz);
  R.ok("10 Mordercze Tempo: okno ataku Łukiem, zużywa Reakcję, nie Akcję, nie jest Atakiem Okazyjnym", /Mordercze Tempo/.test(r.tytul ?? "") && r.R === 0 && r.A === 2 && !r.okazyjny, r);
});
await krok("10 4.10a Pogoń (Turak)", async () => {
  await reset([TUR]);
  await mg.evaluate(n => game.actors.getName(n).update({ "system.reakcje.wartosc": 2 }), TUR);
  await celuj(WC);
  await otworz(TUR, "bitwa");
  const poz = await zListy(TUR, "Pogoń");
  R.ok("10 Pogoń jest na liście reakcji", poz?.kolumna === "Reakcje", poz);
  if (poz.brak) return;
  const o = okno(); await o.waitFor(); await czekaj(300);
  const tytul = await tytulOkna(o);
  const sporny = await o.evaluate(e => /spor/i.test(e.innerText) && !!e.querySelector("[name=spor], .spor"));
  R.ok("10 Pogoń: najpierw okno testu Sterowania (bez sporu z celem)", /Sterowanie/.test(tytul) && !sporny, { tytul, sporny });
  await kosci(mg, [5, 5, 5, 1, 1, 1, 1, 1]);
  const pulaS = await o.locator("[data-suma]").first().textContent().catch(() => "?");
  const [idT] = await wyslij(1);
  const kT = await flagi(idT);
  const sukcesy = (kT?.wyniki ?? []).filter(x => x >= 4).length;
  const d = pytanie(); await d.waitFor({ timeout: 8000 });
  const tekst = (await d.innerText()).replace(/\s+/g, " ");
  const R1 = (await stan(TUR)).R;
  await d.screenshot({ path: OUT + "150-10-pogon-metry.png" }).catch(() => {});
  R.ok("10 Pogoń: po teście Reakcja 2 → 1, a okno podaje metry równe sukcesom", R1 === 1 && new RegExp(`o ${sukcesy} m`).test(tekst), { R1, sukcesy, pulaS, tekst, spor: kT?.spor ?? null });
  R.ok("10 Pogoń: karta testu Sterowania nie jest testem spornym", !kT?.spor, kT?.spor ?? null);
  const przyciski = await d.locator("footer button").allInnerTexts();
  R.ok("10 Pogoń: przyciski „Atak Okazyjny” i „Bez ataku”", przyciski.some(t => /Atak Okazyjny/.test(t)) && przyciski.some(t => /Bez ataku/.test(t)), przyciski);
  await d.locator("footer button[data-action=yes]").click(); await czekaj(500);
  await kosci(mg, [6, 5, 5, 5, 5, 5, 5, 5, 5]);
  const ktore = await Promise.race([okno().waitFor({ timeout: 8000 }).then(() => "okno"), pytanie().waitFor({ timeout: 8000 }).then(() => "pytanie")]).catch(() => "nic");
  if (ktore === "pytanie") { await pytanie().locator("footer button").first().click(); await czekaj(500); }
  const oa = okno(); await oa.waitFor({ timeout: 8000 });
  const tA = await tytulOkna(oa);
  await oa.screenshot({ path: OUT + "150-10-pogon-atak.png" }).catch(() => {});
  const [idA] = await wyslij(1);
  const kA = await flagi(idA); const s = await stan(TUR);
  R.ok("10 Pogoń: okno Ataku Okazyjnego (tytuł Pogoń), karta Ataku Okazyjnego, bez drugiej Reakcji (zostaje 1)", /Pogoń/.test(tA) && !!kA?.atak?.efekty?.okazyjny && s.R === 1 && s.A === 2, { tA, okazyjny: kA?.atak?.efekty?.okazyjny, R: s.R, A: s.A });
  // Bez ataku: druga próba z „Bez ataku”
  await reset([TUR]);
  await zListy(TUR, "Pogoń"); await okno().waitFor(); await kosci(mg, [5, 1, 1, 1, 1, 1]);
  await wyslij(1);
  const d2 = pytanie(); await d2.waitFor({ timeout: 8000 });
  const nW = await ileWiadomosci(mg);
  await d2.locator("footer button[data-action=no]").click(); await czekaj(1200);
  const okna = await mg.locator(".eleora-okno-testu").count();
  R.ok("10 Pogoń z „Bez ataku”: Reakcja 1 → 0, okno ataku się nie otwiera", (await stan(TUR)).R === 0 && okna === 0, { R: (await stan(TUR)).R, okna, nowe: await wiadomosciOd(mg, nW) });
});

// ---------- 11. Dwóch Władców Bestii ----------
await krok("11 dwóch Władców Bestii i ten sam Pies z Bestiariusza", async () => {
  await mg.evaluate(async P => { for (const a of game.actors.filter(a => P.some(p => a.name === `Pies (${p})`))) await a.delete();
    for (const p of P) await game.actors.getName(p).update({ "system.towarzysze": [] }); }, [WB1, WB2]);
  const uuid = await mg.evaluate(async () => (await game.packs.get("tales-of-eleora-core.bestiariusz").getIndex()).find(x => x.name === "Pies").uuid);
  const upusc = async n => {
    await otworz(n, "archetyp");
    await mg.evaluate(async ([n, uuid]) => {
      const a = game.actors.getName(n); const el = a.sheet.element.querySelector("[data-strefa=towarzysze]"); if (!el) throw new Error("brak ramki towarzyszy u " + n);
      const dt = new DataTransfer(); dt.setData("text/plain", JSON.stringify({ type: "Actor", uuid }));
      el.dispatchEvent(new DragEvent("dragover", { bubbles: true, cancelable: true, dataTransfer: dt }));
      el.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: dt }));
    }, [n, uuid]);
    await az(() => mg.evaluate(n => !!game.actors.getName(`Pies (${n})`), n), 10000);
    await czekaj(800);
  };
  await upusc(WB1); await upusc(WB2);
  const r = await mg.evaluate(([W1, W2]) => {
    const p1 = game.actors.getName(`Pies (${W1})`), p2 = game.actors.getName(`Pies (${W2})`);
    return { p1: p1?.id, p2: p2?.id, psy: game.actors.filter(a => /^Pies \(T16/.test(a.name)).map(a => `${a.name}:${a.id}`),
      t1: game.actors.getName(W1).system.towarzysze, t2: game.actors.getName(W2).system.towarzysze, u1: p1?.uuid, u2: p2?.uuid };
  }, [WB1, WB2]);
  R.ok("11 powstają dwa osobne aktory psa (różne id)", !!r.p1 && !!r.p2 && r.p1 !== r.p2, r);
  R.ok("11 każdy Władca ma swojego psa, pierwszy go nie stracił", r.t1.includes(r.u1) && r.t2.includes(r.u2) && !r.t1.includes(r.u2), r);
  await zamknijOkna(mg);
});

// ---------- 12. Tura z wilkiem z niepowiązanego żetonu ----------
await krok("12 początek tury wilka z niepowiązanego żetonu bez błędu", async () => {
  await reset([ZB, WA, WBB]);
  const b0 = bledy().length;
  await mg.evaluate(async ([S, nazwy]) => {
    const s = game.scenes.getName(S);
    for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete();
    const c = await Combat.create({ scene: s.id, active: true });
    await c.createEmbeddedDocuments("Combatant", nazwy.map((n, i) => { const t = s.tokens.find(t => t.name === n); return { tokenId: t.id, sceneId: s.id, actorId: t.actorId, initiative: 30 - i * 10 }; }));
    await c.startCombat();
  }, [S, [ZB, WA, WBB]]);
  // Pamięć walki na delcie obu wilków (tak jak po trafieniu w walce): tylko wtedy aktor żetonu czyta klucze pamięci przy budowie.
  const zapis = await mg.evaluate(async ([S, n, T]) => { const s = game.scenes.getName(S); const out = {};
    for (const x of n) { const a = s.tokens.find(t => t.name === x).actor; const p = a.pamiec; if (p) await a.zapiszPamiec(p); out[x] = !!a.getFlag(T, "pamiec"); }
    return out; }, [S, [WA, WBB], T]);
  R.info("pamięć walki wilków przed turami: " + JSON.stringify(zapis));
  for (let i = 0; i < 7; i++) {
    const r0 = await mg.evaluate(() => [game.combat.round, game.combat.turn]);
    // Wilk w swojej turze coś robi: Akcja z karty (zapis pamięci walki na delcie żetonu).
    await mg.evaluate(async () => { const a = game.combat.combatant?.actor; if (a?.type === "bestia") await a.update({ "system.akcje.wartosc": Math.max(0, a.system.akcje.wartosc - 1) }); });
    await mg.evaluate(() => game.combat.nextTurn());
    await az(() => mg.evaluate(r0 => game.combat.round !== r0[0] || game.combat.turn !== r0[1], r0), 8000);
    await czekaj(400);
  }
  await czekaj(1200);
  const pam = await mg.evaluate(([S, n, T]) => { const t = game.scenes.getName(S).tokens.find(t => t.name === n); return { flaga: !!t.actor?.getFlag(T, "pamiec"), runda: game.combat?.round }; }, [S, WA, T]);
  const zle = bledy().slice(b0).filter(t => /Receiver must be an instance|Failed data preparation/.test(t));
  R.ok("12 kilka tur z dwoma wilkami z niepowiązanych żetonów: brak błędu „Receiver must be an instance of class EleoraActor”", zle.length === 0, { zle: zle.map(t => t.slice(0, 300)), pam });
  await mg.evaluate(async S => { const s = game.scenes.getName(S); for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete(); }, S);
  await reset([ZB, WA, WBB]);
});

// ---------- 13. Ciemny motyw ----------
await krok("13 ciemny motyw: okno testu i kreator", async () => {
  await motyw(mg, "dark"); await czekaj(800);
  // Okno ataku Panorianina (wiersz z liczbą)
  await mg.evaluate(n => game.actors.getName(n).update({ "system.zdrowie.fizyczne": 8 }), PAN);
  await celuj(WBB);
  await mg.evaluate(n => { const a = game.actors.getName(n); game.eleora.atak.atakuj(a, a.items.getName("Sztylet")); }, PAN);
  const o = okno(); await o.waitFor(); await czekaj(500);
  const ko = await kontrast(o);
  await o.screenshot({ path: OUT + "150-13-okno-ciemne.png" }).catch(() => {});
  R.ok("13 okno testu w ciemnym motywie: kontrast tekstu co najmniej 4,5", ko.min >= 4.5, ko);
  await zamknijOkno();
  // Okno Szabli z Nożem: opis Szermierczej
  await mg.evaluate(n => game.actors.getName(n).items.getName("Nóż").update({ "system.zalozona": true }), ZB);
  await celuj(WA);
  await mg.evaluate(n => { const a = game.actors.getName(n); game.eleora.atak.atakuj(a, a.items.getName("Szabla")); }, ZB);
  await okno().waitFor(); await czekaj(500);
  const ks = await kontrast(okno());
  await okno().screenshot({ path: OUT + "150-13-szabla-ciemne.png" }).catch(() => {});
  R.ok("13 okno ataku Szablą (opis Szermierczej) w ciemnym motywie: kontrast co najmniej 4,5", ks.min >= 4.5, ks);
  await zamknijOkno();
  await mg.evaluate(n => game.actors.getName(n).items.getName("Nóż").update({ "system.zalozona": false }), ZB);
  // Kreator
  const k = await otworz(KR);
  const jest = await mg.locator(".kreator-postaci").count();
  if (!jest) { await k.locator("[data-action=kreator]").first().click(); await czekaj(1200); }
  const kr = mg.locator(".kreator-postaci").last(); await kr.waitFor();
  const wyniki = {};
  for (const n of ["punkty", "atuty", "atrybuty", "ekwipunek"]) {
    await kr.locator(`.kreator-kroki [data-krok=${n}]`).first().click(); await czekaj(900);
    wyniki[n] = await kontrast(kr);
    await kr.screenshot({ path: OUT + `150-13-kreator-${n}-ciemne.png` }).catch(() => {});
  }
  R.ok("13 kreator w ciemnym motywie: kontrast tekstu co najmniej 4,5 we wszystkich sprawdzonych krokach", Object.values(wyniki).every(x => x.min >= 4.5), wyniki);
  const ikonyK = await kr.locator(".ostrzezenie-wymagan").evaluateAll(l => l.slice(0, 3).map(e => getComputedStyle(e).color));
  R.info("kolor ikon ostrzeżeń w kreatorze: " + JSON.stringify(ikonyK));
  await zamknijOkna(mg);
});

// ---------- sprzątanie ----------
await krok("sprzątanie", async () => {
  await mg.evaluate(async ([T, u]) => {
    await game.settings.set(T, "nakladanieEfektow", u.nakladanieEfektow); await game.settings.set(T, "trybObrony", u.trybObrony);
    await game.settings.set("core", "uiConfig", u.ui);
  }, [T, ustawienia]);
  await mg.evaluate(async S => { const s = game.scenes.getName(S); for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete(); await s.deleteEmbeddedDocuments("Region", s.regions.map(r => r.id)); }, S);
  await bezCelow();
  const zle = bledy();
  R.ok("bez błędów w konsoli", zle.length === 0, zle.map(t => t.slice(0, 400)));
});
R.podsumuj();
await b.close();
process.exit(0);
