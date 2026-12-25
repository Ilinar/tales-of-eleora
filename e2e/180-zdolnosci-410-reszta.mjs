// Zdolności typów, które potrzebowały własnego kodu (dalsza część), Władca Bestii i Podróż.
// MG z mapą (scena „T19 Zdolności”, postacie „T19 …” z prawdziwych wpisów kompendiów); krok „g” loguje też Gracza.
// Uruchomienie: node 180-zdolnosci-410-reszta.mjs [wyrażenie kroku]; NOWE=1 tworzy postacie od nowa.
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import { przegladarka, zaloguj, Raport, kosci, czekaj, az, li, T, MOD, motyw } from "./pom.mjs";
import { lapPowiadomienia, ileWiadomosci, wiadomosciOd, kliknij } from "./pomoc-131.mjs";
import { kontrast } from "./pomoc-160.mjs";

const OUT = fileURLToPath(new URL("./out/", import.meta.url));
fs.mkdirSync(OUT, { recursive: true });
class R180 extends Raport {
  ok(nazwa, warunek, szczegoly = "") {
    this.wyniki.push({ nazwa, ok: !!warunek, szczegoly });
    const s = szczegoly ? " — " + (typeof szczegoly === "string" ? szczegoly : JSON.stringify(szczegoly)) : "";
    console.log(`${warunek ? "✔" : "✘"} ${nazwa}${s}`.slice(0, 2400));
  }
}
const R = new R180(), b = await przegladarka();
const mg = await zaloguj(b, "Gamemaster");
const foundryPixi = t => /createScrollingText|PreciseText\.destroy|#animateFrame/.test(t) && !/systems\/tales-of-eleora/.test(t);
const bledy = () => mg.bledy.filter(t => !/AudioContext encountered an error/.test(t) && !foundryPixi(t));
const wszystkieBledy = [];
let gracz = null;

const S = "T19 Zdolności", P = "T19 ";
const N = k => P + k;
const MED = N("Medyk"), TRU = N("Truciciel"), SKO = N("Skorpion"), BAR = N("Baran"), RAK = N("Rak"), OBR = N("Obrońca"),
  SWY = N("Strzelec Wyborowy"), ZWI = N("Zwiadowca"), PRO = N("Prowokator"), DOW = N("Dowódca"), DOW3 = N("Dowódca Młody"),
  WICH = N("Wichrzyciel"), OPR = N("Oprawca"), WOJ = N("Wojownik"), KAW = N("Kawalerzysta"), HE3 = N("Minstrel"),
  WLB = N("Władca"), ZAB = N("Zabójca"), FEC = N("Fechmistrz"), POD = N("Wędrowiec");
const WA = N("Wróg A"), WB = N("Wróg B"), WC = N("Wróg C"), WD = N("Wróg D"), WE = N("Wróg E");
const PIES = `Pies (${WLB})`;
const POSTACIE = [MED, TRU, SKO, BAR, RAK, OBR, SWY, ZWI, PRO, DOW, DOW3, WICH, OPR, WOJ, KAW, HE3, WLB, ZAB, FEC, POD];
const WROGOWIE = [WA, WB, WC, WD, WE];
const ZETONY = [[WA, 8, 2], [WB, 8, 5], [WC, 12, 2], [WD, 12, 5], [WE, 14, 8],
  [OBR, 9, 2], [MED, 7, 2], [ZWI, 5, 3], [SWY, 2, 8], [TRU, 7, 5], [SKO, 9, 5], [BAR, 10, 2], [RAK, 11, 3],
  [PRO, 13, 8], [DOW, 6, 1], [WICH, 13, 2], [OPR, 13, 5], [ZAB, 15, 7], [FEC, 3, 1], [WLB, 4, 8], [PIES, 5, 8]];

const krok = async (n, f) => {
  if (process.argv[2] && n !== "przygotuj" && n !== "sprzątanie" && !new RegExp(process.argv[2]).test(n)) return;
  console.log(`— ${n}`);
  const b0 = bledy().length, g0 = gracz?.bledy.length ?? 0;
  try { await Promise.race([f(), czekaj(200000).then(() => { throw new Error("limit 200 s"); })]); } catch (e) {
    R.ok(n, false, e.message.replace(/\u001b\[\d+m/g, "").slice(0, 900));
    await mg.screenshot({ path: OUT + `180-${n.replace(/[^\p{L}\d]+/gu, "-").slice(0, 40)}-blad.png` }).catch(() => {});
  }
  await zamknijOknaTestu().catch(() => {}); await kosci(mg, []).catch(() => {});
  const nowe = [...bledy().slice(b0), ...(gracz?.bledy.slice(g0) ?? [])];
  for (const t of nowe) { wszystkieBledy.push(`[${n}] ${t}`); console.log("  ! błąd konsoli w kroku: " + t.slice(0, 700).replace(/\n/g, " | ")); }
};

// ---------- pomocniki ----------
const AKT = "return canvas.tokens?.placeables.find(t => t.name === n && !t.destroyed)?.actor ?? game.actors.getName(n);";
const stan = (n, p = mg) => p.evaluate(([n, AKT]) => {
  const a = new Function("n", AKT)(n); const s = a.system;
  return { A: s.akcje?.wartosc, R: s.reakcje?.wartosc, stany: Object.fromEntries(Object.entries(a.stany ?? {}).filter(([, v]) => v)),
    zaslona: s.zaslona ? { ile: s.zaslona.ile, przeciw: s.zaslona.przeciw } : null,
    cele: (s.walka?.cele ?? []).map(c => `${c.nazwa}:${c.poziom}${c.oznaczenie ? "+O" : ""}`), uuid: a.uuid,
    efekty: a.items.filter(i => i.type === "efekt").map(i => ({ n: i.name, tury: i.system.tury, klucz: i.system.klucz })),
    hp: s.zdrowie?.value, fiz: s.zdrowie?.fizyczne, obu: s.zdrowie?.obuchowe, zatrucie: s.zatrucie?.wartosc,
    trucizny: a.items.filter(i => i.type === "bron" && i.system.trucizna?.dawki).map(i => `${i.name}:${i.system.trucizna.nazwa}:${i.system.trucizna.dawki}`),
    dlonie: s.dlonie ? { prawa: `${s.dlonie.prawa.nazwa}:${s.dlonie.prawa.dawki}`, lewa: `${s.dlonie.lewa.nazwa}:${s.dlonie.lewa.dawki}` } : null };
}, [n, AKT]);
const okno = () => mg.locator(".eleora-okno-testu").last();
const pytanie = (p = mg) => p.locator(".application.dialog:not(.eleora-okno-testu):not(:has(.eleora-okno-testu))").last();
const wierszeOkna = o => o.locator("table.zrodla tr").evaluateAll(l => l.map(tr => {
  const n = tr.querySelector("td.nazwa");
  return { n: (n?.firstChild?.textContent ?? "").trim(), opis: [...(n?.querySelectorAll(".opis") ?? [])].map(e => e.textContent.trim()).join(" | "),
    on: !!tr.querySelector("td.cb input")?.checked, v: tr.querySelector("td.wartosc input")?.value ?? tr.querySelector("td.wynik, td.wartosc")?.textContent.trim() ?? "",
    ile: tr.querySelector("td.nazwa input.ile, td.nazwa input[type=number], input.liczba, input[type=number]")?.value ?? null, caly: tr.textContent.replace(/\s+/g, " ").trim() };
}).filter(w => w.n)).catch(() => []);
const uwagaOkna = o => o.evaluate(el => [...el.querySelectorAll("p.uwaga, .uwaga, .ostrzezenie")].filter(p => !p.hidden && p.offsetParent !== null).map(p => p.textContent.replace(/\s+/g, " ").trim()).join(" | ")).catch(() => "");
const opisW = w => w.map(x => `${x.n}${x.opis ? " (" + x.opis + ")" : ""}=${x.v}${x.ile !== null ? "#" + x.ile : ""}${x.on ? "✓" : ""}`);
const wZaw = (w, t) => w.find(x => x.n.includes(t) || x.opis.includes(t));
const tytulOkna = o => o.locator(".window-title").first().textContent().then(t => t.trim()).catch(() => "");
const zamknijOkno = async () => { const o = okno(); if (!await o.count()) return; await o.locator("[data-action=close]").first().click().catch(() => {}); await o.waitFor({ state: "detached", timeout: 5000 }).catch(() => {}); };
const zamknijOknaTestu = (p = mg) => p.evaluate(async () => {
  for (const a of [...foundry.applications.instances.values()]) if (a.rendered && (a.element?.classList.contains("eleora-okno-testu") || /dialog/.test(a.element?.className ?? ""))) await a.close().catch(() => {});
});
const zamknijArkusze = () => mg.evaluate(async () => { for (const a of [...foundry.applications.instances.values()]) if (a.rendered && a.document?.documentName === "Actor") await a.close().catch(() => {}); });
async function zaznacz(o, nazwa, stan = true) {
  const ok = await o.evaluate((el, [nazwa, stan]) => {
    const tr = [...el.querySelectorAll("table.zrodla tr")].find(tr => (tr.querySelector("td.nazwa")?.firstChild?.textContent.trim() ?? "").startsWith(nazwa));
    const cb = tr?.querySelector("td.cb input"); if (!cb) return false;
    cb.checked = stan; cb.dispatchEvent(new Event("change", { bubbles: true })); return true;
  }, [nazwa, stan]);
  if (!ok) throw new Error(`w oknie nie ma wiersza „${nazwa}”`);
  await czekaj(200);
}
async function wyslij(ile = 1, ustaw = null) {
  const o = okno(); await o.waitFor(); if (ustaw) await ustaw(o);
  const n = await ileWiadomosci(mg);
  await o.locator("button[data-action=ok]").click();
  const ids = await az(async () => { const ids = await mg.evaluate(([n, T]) => game.messages.contents.slice(n).filter(m => m.getFlag(T, "karta")).map(m => m.id), [n, T]); return ids.length >= ile && ids; }, 12000);
  if (!ids) throw new Error("po „Rzuć” nie ma karty w czacie");
  await czekaj(400);
  return ids;
}
async function otworz(n, zak) {
  const id = await mg.evaluate(async n => { const a = game.actors.getName(n); await a.sheet.render(true); for (let i = 0; i < 40 && !a.sheet.rendered; i++) await new Promise(r => setTimeout(r, 100)); return a.sheet.id; }, n);
  const l = mg.locator("#" + id); await l.waitFor();
  if (zak) { await l.locator(`[data-action=zakladka][data-zakladka=${zak}]`).first().click().catch(() => {}); await czekaj(350); }
  return l;
}
const zListy = async (n, nazwa, klik = true) => {
  await otworz(n, "bitwa");
  return mg.evaluate(async ([n, nazwa, klik]) => {
    const a = game.actors.getName(n);
    for (let i = 0; i < 40 && !a.sheet.element?.querySelector(".ramka.zdolnosci"); i++) await new Promise(r => setTimeout(r, 100));
    const lista = [...a.sheet.element.querySelectorAll(".ramka.zdolnosci .zdolnosc button[data-akcja=zdolnosc]")];
    const tekst = b => { const c = b.cloneNode(true); c.querySelector(".koszt")?.remove(); return c.textContent.trim(); };
    const b = lista.find(b => tekst(b) === nazwa);
    if (!b) return { brak: true, wszystkie: lista.map(b => `${b.closest(".kolumna-zdolnosci")?.querySelector("h4")?.textContent.trim()}: ${tekst(b)}`) };
    const kolumna = b.closest(".kolumna-zdolnosci")?.querySelector("h4")?.textContent.trim();
    if (klik) b.click();
    return { kolumna };
  }, [n, nazwa, klik]);
};
async function celuj(...nazwy) {
  const ok = await az(async () => {
    await mg.evaluate(n => { for (const t of [...game.user.targets]) t.setTarget(false, { releaseOthers: false }); for (const x of n) canvas.tokens.placeables.find(t => t.name === x && !t.destroyed)?.setTarget(true, { releaseOthers: false }); }, nazwy);
    return mg.evaluate(n => [...game.user.targets].filter(t => !t.destroyed).map(t => t.name).sort().join("|") === [...n].sort().join("|"), nazwy);
  }, 15000);
  if (!ok) throw new Error("cele nie zaznaczone: " + nazwy.join(", "));
}
const bezCelow = () => mg.evaluate(() => { for (const t of [...game.user.targets]) t.setTarget(false, { releaseOthers: false }); });
const reset = nazwy => mg.evaluate(async ([nazwy, T, AKT]) => {
  for (const n of nazwy) {
    const a = new Function("n", AKT)(n); if (!a) continue;
    for (const f of ["umierajacy", "pamiec", "cofanie", "smiercWiezi"]) if (a.getFlag(T, f) !== undefined) await a.unsetFlag(T, f);
    await a.deleteEmbeddedDocuments("Item", a.items.filter(i => i.type === "efekt").map(i => i.id));
    for (let i = 0; i < 40 && a.effects.some(e => e.getFlag(T, "efekt")); i++) await new Promise(r => setTimeout(r, 100));
    if (a.effects.size) await a.deleteEmbeddedDocuments("ActiveEffect", a.effects.map(e => e.id));
    const best = a.type === "bestia";
    await a.update({ "system.zdrowie.fizyczne": 0, "system.zdrowie.obuchowe": 0, "system.zatrucie.wartosc": 0, "system.walka.cele": [], ...(best ? {} : { "system.zaslona.ile": 0, "system.zaslona.przeciw": "" }),
      "system.akcje.wartosc": best ? a.system.akcje.max : 2, "system.reakcje.wartosc": best ? a.system.reakcje.max : 1 });
  }
  for (const t of [...game.user.targets]) t.setTarget(false, { releaseOthers: false });
}, [nazwy, T, AKT]);
const ustaw = (n, zmiany) => mg.evaluate(([n, z, AKT]) => new Function("n", AKT)(n).update(z), [n, zmiany, AKT]);
const naKrawedzi = n => mg.evaluate(async ([n, AKT]) => { const a = new Function("n", AKT)(n); await a.update({ "system.zdrowie.fizyczne": 0, "system.zdrowie.obuchowe": 0 }); await a.update({ "system.zdrowie.obuchowe": a.system.zdrowie.max - 1 }); return a.system.zdrowie.value; }, [n, AKT]);
const celowanie = (n, cel, ile, oznaczenie = false) => mg.evaluate(async ([n, cel, ile, oznaczenie]) => {
  const a = game.actors.getName(n); const t = canvas.tokens.placeables.find(t => t.name === cel && !t.destroyed);
  await a.update({ "system.walka.cele": [{ token: t.document.uuid, aktor: t.actor.uuid, nazwa: t.name, img: t.document.texture.src, poziom: ile, oznaczenie }] });
  return a.system.walka.cele.map(c => `${c.nazwa}:${c.poziom}${c.oznaczenie ? "+O" : ""}`);
}, [n, cel, ile, oznaczenie]);
const TRAF = [3, ...Array(60).fill(5)];
const PUDLO = [3, ...Array(60).fill(1)];
const OBR_OK = Array(60).fill(5), OBR_ZLE = Array(60).fill(1);
async function atak(n, bron, cele, { kosc = TRAF, przed = null, wyslijOkno = true, zrzut = "", opcje = {} } = {}) {
  await zamknijOknaTestu();
  if (cele) await celuj(...cele);
  await kosci(mg, kosc);
  await mg.evaluate(([n, bron, AKT, opcje]) => { const a = new Function("n", AKT)(n); game.eleora.atak.atakuj(a, bron ? a.items.getName(bron) : null, opcje); }, [n, bron, AKT, opcje]);
  const o = okno(); await o.waitFor(); await czekaj(500);
  const w = await wierszeOkna(o), uwaga = await uwagaOkna(o), tytul = await tytulOkna(o);
  if (zrzut) await o.screenshot({ path: OUT + `180-${zrzut}.png` }).catch(() => {});
  if (!wyslijOkno) return { w, uwaga, tytul };
  const [id] = await wyslij(1, przed);
  return { w, uwaga, tytul, id };
}
async function obron(id, i, reakcja, kosc = OBR_ZLE, { przed = null, zrzut = "" } = {}) {
  await kosci(mg, kosc);
  await kliknij(li(mg, id).locator(`button[data-akcja=obrona][data-cel="${i}"][data-reakcja="${reakcja}"]`));
  let w = [];
  if (reakcja !== "brak") {
    const o = okno(); await o.waitFor(); await czekaj(400);
    w = await wierszeOkna(o);
    if (zrzut) await o.screenshot({ path: OUT + `180-${zrzut}.png` }).catch(() => {});
    if (przed) await przed(o);
    await o.locator("button[data-action=ok]").click();
  }
  const ok = await az(() => mg.evaluate(([id, i, T]) => !!game.messages.get(id)?.getFlag(T, "karta")?.atak?.cele[i]?.obrona, [id, i, T]), 10000);
  if (!ok) throw new Error("obrona nie zapisała się na karcie");
  await czekaj(700);
  return w;
}
const karta = id => mg.evaluate(async ([id, M, T]) => {
  const { wynikCelu, ocenKarte } = await import(M + "czat/karty.mjs");
  const m = game.messages.get(id); const k = m?.getFlag(T, "karta"); if (!k) return null;
  const html = document.querySelector(`.chat-log li[data-message-id="${id}"]`);
  return { tytul: k.tytul, sukcesy: ocenKarte(k).sukcesy, efekty: k.atak?.efekty ?? {}, bron: k.atak?.bron?.nazwa, obrazeniaBroni: k.atak?.bron?.obrazenia,
    cele: (k.atak?.cele ?? []).map(c => ({ nazwa: c.nazwa, okazjeZSceny: c.okazjeZSceny ?? [], wynik: (() => { const w = wynikCelu(k, c); return w && { trafienie: w.trafienie, obrazenia: (w.obrazenia ?? []).map(o => `${o.typ}:${o.wynik}`) }; })() })),
    tekst: html?.innerText.replace(/\s+/g, " ") ?? "",
    okazyjne: [...(html?.querySelectorAll("button[data-akcja=okazyjny]") ?? [])].map(b => ({ t: b.textContent.trim(), przeciw: b.dataset.przeciw, kto: b.dataset.kto ?? "", tip: b.dataset.tooltip ?? "" })),
    ramki: [...(html?.querySelectorAll(".eleora-nakladanie") ?? [])].map(r => ({ opis: r.querySelector("p")?.textContent.replace(/\s+/g, " ").trim(), ile: r.querySelector(".ile-razy input")?.value ?? null,
      przyciski: [...r.querySelectorAll("button")].map(b => b.textContent.trim()), napisy: [...r.querySelectorAll(".zastosowano")].map(s => s.textContent.trim()) })) };
}, [id, MOD, T]);
const zadaj = async (id, i = 0) => { await kliknij(li(mg, id).locator(`button[data-akcja=obrazenia][data-cel="${i}"]`)); await czekaj(1500); };
/** Klik przycisku w ramce nakładania po dokładnym tekście (np. „Nałóż: T19 Wróg A”); `ktora`: numer ramki z takim przyciskiem. */
const naloz = (id, tekst, ktora = 0, p = mg) => p.evaluate(([id, tekst, ktora]) => {
  const l = [...document.querySelectorAll(`.chat-log li[data-message-id="${id}"] .eleora-nakladanie button`)].filter(b => b.textContent.trim() === tekst);
  const b = l[ktora]; if (!b) return false; b.click(); return true;
}, [id, tekst, ktora]);
const walka = (lista) => mg.evaluate(async ([S, lista]) => {
  const s = game.scenes.getName(S);
  for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete();
  const c = await Combat.create({ scene: s.id, active: true });
  await c.createEmbeddedDocuments("Combatant", lista.map(([n, ini]) => { const t = s.tokens.find(t => t.name === n); return { tokenId: t.id, sceneId: s.id, actorId: t.actorId, initiative: ini }; }));
  for (let i = 0; i < 50 && c.combatants.size < lista.length; i++) await new Promise(r => setTimeout(r, 100));
  await c.startCombat();
  for (let i = 0; i < 30 && !c.started; i++) await new Promise(r => setTimeout(r, 100));
  return { id: c.id, runda: c.round, tura: c.combatant?.name };
}, [S, lista]);
const bezWalki = () => mg.evaluate(async S => { const s = game.scenes.getName(S); for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete(); }, S);
const wiadomosci = (n, p = mg) => p.evaluate(([n, T]) => game.messages.contents.slice(n).map(m => {
  const el = document.querySelector(`.chat-log li[data-message-id="${m.id}"]`);
  return { id: m.id, t: m.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(), flagi: Object.keys(m.flags?.[T] ?? {}),
    przyciski: [...(el?.querySelectorAll(".eleora-nakladanie button, .przyciski button") ?? [])].map(b => b.textContent.trim()),
    napisy: [...(el?.querySelectorAll(".zastosowano") ?? [])].map(b => b.textContent.trim()) };
}), [n, T]);
/** Okrzyk z karty postaci (Shift: bez okna) na zaznaczonych celach; zwraca id karty. */
async function okrzyk(n, nazwa, cele) {
  await celuj(...cele);
  await kosci(mg, Array(40).fill(6));
  const id = await mg.evaluate(async ([n, nazwa, M]) => {
    const { rzutOkrzyku } = await import(M + "walka/magia.mjs");
    const a = game.actors.getName(n); const it = a.items.find(i => i.type === "okrzyk" && i.name === nazwa);
    if (!it) return { brak: a.items.filter(i => i.type === "okrzyk").map(i => i.name) };
    const przed = game.messages.size;
    await rzutOkrzyku(a, it, { szybki: true });
    for (let i = 0; i < 60 && game.messages.size === przed; i++) await new Promise(r => setTimeout(r, 100));
    return game.messages.contents.at(-1).id;
  }, [n, nazwa, MOD]);
  if (typeof id !== "string") throw new Error(`brak Okrzyku ${nazwa} u ${n}: ${JSON.stringify(id)}`);
  await czekaj(700);
  return id;
}
/** Okrzyk i „Nałóż” na jeden cel; zwraca, czy przycisk był. */
async function okrzykNaloz(n, nazwa, cel) {
  const id = await okrzyk(n, nazwa, [cel]);
  const ok = await az(() => naloz(id, `Nałóż: ${cel}`), 6000);
  if (!ok) R.info(`brak „Nałóż: ${cel}” na karcie Okrzyku ${nazwa}: ` + JSON.stringify((await karta(id).catch(() => null))?.ramki ?? (await wiadomosci(await ileWiadomosci(mg) - 1))));
  await czekaj(1200);
  return ok;
}
const panelAlchemii = async n => { const l = await otworz(n, "bitwa"); await l.locator("[data-action=panelWalki][data-panel=alchemia]").first().click().catch(() => {}); await czekaj(400); return l; };
/** „Nałóż na broń” z panelu Alchemii (przycisk A albo R); `wybor`: tekst opcji „Na co”, `dawki`. Zwraca tekst okna. */
async function truciznaNaBron(n, receptura, { wybor = null, dawki = null, koszt = "akcja", shift = false } = {}) {
  const l = await panelAlchemii(n);
  const id = await mg.evaluate(([n, r]) => game.actors.getName(n).items.find(i => i.type === "receptura" && i.name === r)?.id, [n, receptura]);
  if (!id) throw new Error(`brak receptury ${receptura} u ${n}`);
  const btn = l.locator(`.panel.alchemia li[data-item-id="${id}"] button[data-action=truciznaNaBron][data-koszt=${koszt}]`);
  if (!await btn.count()) throw new Error(`brak przycisku „Nałóż na broń” przy ${receptura}`);
  const n0 = await ileWiadomosci(mg);
  if (shift) { await btn.click({ modifiers: ["Shift"] }); await az(async () => (await ileWiadomosci(mg)) > n0, 6000); await czekaj(500); return { tekst: "", opcje: [] }; }
  await btn.click();
  const d = pytanie(); await d.waitFor({ timeout: 6000 });
  const tekst = (await d.innerText()).replace(/\s+/g, " ");
  const opcje = await d.locator("select[name=gdzie] option").allInnerTexts();
  if (wybor) { const v = await d.locator("select[name=gdzie] option", { hasText: wybor }).first().getAttribute("value"); await d.locator("select[name=gdzie]").selectOption(v); }
  if (dawki !== null) await d.locator("input[name=dawki]").fill(String(dawki));
  await d.screenshot({ path: OUT + `180-trucizna-okno-${n.slice(4).replace(/\s+/g, "-")}.png` }).catch(() => {});
  await d.locator("button[data-action=ok]").click();
  await az(async () => (await ileWiadomosci(mg)) > n0, 6000); await czekaj(500);
  return { tekst, opcje };
}

// ---------- przygotowanie ----------
let ustawienia = {};
await krok("przygotuj", async () => {
  await lapPowiadomienia(mg); await mg.evaluate(() => { Error.stackTraceLimit = 60; });
  ustawienia = await mg.evaluate(T => ({ nakladanieEfektow: game.settings.get(T, "nakladanieEfektow"), trybObrony: game.settings.get(T, "trybObrony"), ui: game.settings.get("core", "uiConfig") }), T);
  const jest = await mg.evaluate(([n, S]) => n.every(x => game.actors.getName(x)) && !!game.scenes.getName(S), [[...POSTACIE, ...WROGOWIE, PIES], S]);
  if (process.env.NOWE || !jest) {
    const w = await mg.evaluate(async ([S, P, A]) => {
      for (const s of game.scenes.filter(s => s.name === S)) { for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete(); await s.delete(); }
      const ids = game.actors.filter(a => a.name.startsWith(P) || a.name.includes(`(${P}`)).map(a => a.id);
      if (ids.length) await Actor.deleteDocuments(ids);
      const at = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { wartosc: v, mod: 0 }]));
      const um = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { poziom: v }]));
      const brak = [];
      const gracz = game.users.getName("Gracz");
      const z = async (pack, n, zmiany = {}, typ = null) => {
        const p = game.packs.get(`tales-of-eleora-core.${pack}`); const e = (await p.getIndex()).find(x => x.name === n && (!typ || x.type === typ));
        if (!e) { brak.push(`${pack}: ${n}`); return null; } const d = (await p.getDocument(e._id)).toObject(); delete d._id; return foundry.utils.mergeObject(d, zmiany);
      };
      const umiej = um({ bronLekka: 2, bronCiezka: 2, walkaWrecz: 2, perswazja: 4, zastraszanie: 2, blef: 2, alchemia: 3, zwierzeta: 4, strzelectwo: 2 });
      const postac = async (name, items, { disp = 1, typ = "postac", wlasciciel = null } = {}) => {
        const a = await Actor.create({ name, type: typ, ownership: { default: 0, ...(wlasciciel ? { [wlasciciel.id]: 3 } : {}) },
          system: { atrybuty: at({ sila: 3, zrecznosc: 3, krzepa: 3, wola: 3, charyzma: 4, intuicja: 3, intelekt: 3 }), umiejetnosci: umiej },
          prototypeToken: { actorLink: true, name, width: 1, height: 1, disposition: disp } });
        await a.createEmbeddedDocuments("Item", items.filter(Boolean), { eleoraBezPytan: true });
        return a;
      };
      const arch = (a, t, poziom, extra = {}) => [z("archetypy", a, {}, "archetyp"), z("archetypy", t, { system: { poziom, ...extra } }, "typ")];
      const bron = (n, zal = true, extra = {}) => z("bron", n, { system: { zalozona: zal, ...extra } });
      const rec = n => z("receptury", n, { system: { ilosc: 5 } });
      const ok = n => z("okrzyki", n);
      const sz = async (...l) => Promise.all(l.flat());
      await postac(A.MED, await sz(arch("Alchemik", "Medyk Bojowy", 9), bron("Sztylet"), rec("Trucizna z Jadu Mlecznej Żmii"), rec("Głupik"), rec("Kryształowy Sen")));
      await postac(A.TRU, await sz(arch("Alchemik", "Truciciel", 10), bron("Sztylet"), rec("Trucizna z Jadu Mlecznej Żmii"), rec("Trucizna z Alastru"), rec("Kryształowy Sen")));
      await postac(A.SKO, await sz(arch("Alchemik", "Mazari", 10, { droga: "Skorpion" }), rec("Trucizna z Jadu Mlecznej Żmii")));
      await postac(A.BAR, await sz(arch("Alchemik", "Mazari", 7, { droga: "Baran" })));
      await postac(A.RAK, await sz(arch("Alchemik", "Mazari", 5, { droga: "Rak" })));
      await postac(A.OBR, await sz(arch("Wojownik", "Obrońca", 3), bron("Szabla")));
      await postac(A.SWY, await sz(arch("Strzelec", "Strzelec Wyborowy", 2), bron("Kusza", true, { naladowanie: 2 })));
      await postac(A.ZWI, await sz(arch("Strzelec", "Zwiadowca", 3), bron("Łuk Krótki", true, { naladowanie: 1 })));
      await postac(A.PRO, await sz(arch("Herold", "Prowokator", 9), ok("Do Ataku"), ok("Otucha"), ok("Inspiracja")));
      await postac(A.DOW, await sz(arch("Herold", "Dowódca", 8)));
      await postac(A.DOW3, await sz(arch("Herold", "Dowódca", 3)));
      await postac(A.WICH, await sz(arch("Herold", "Wichrzyciel", 10), ok("Do Ataku"), ok("Do Obrony"), ok("Otucha"), ok("Inspiracja")));
      await postac(A.OPR, await sz(arch("Herold", "Oprawca", 9), ok("Do Ataku"), ok("Otucha"), ok("Inspiracja")));
      await postac(A.WOJ, await sz(arch("Wojownik", "Zbrojny", 3)));
      await postac(A.KAW, await sz(arch("Kawalerzysta", "Elear", 3)));
      await postac(A.HE3, await sz(arch("Herold", "Minstrel", 3)));
      await postac(A.WLB, await sz(arch("Władca Bestii", "Psubrat", 1)));
      await postac(A.ZAB, await sz(arch("Łotr", "Zabójca", 9), bron("Pałka")), { wlasciciel: gracz });
      await postac(A.FEC, await sz(arch("Wojownik", "Fechmistrz", 10), bron("Szabla")));
      await postac(A.POD, [], { wlasciciel: gracz });
      for (const n of A.WROGOWIE) await postac(n, await sz(bron("Sztylet")), { disp: -1, typ: "bn" });
      await Scene.create({ name: S, width: 1600, height: 1000, padding: 0, grid: { size: 100, type: 1, distance: 1, units: "m" }, tokenVision: false, fog: { exploration: false } });
      return { wersja: game.version, system: game.system.version, brak };
    }, [S, P, { MED, TRU, SKO, BAR, RAK, OBR, SWY, ZWI, PRO, DOW, DOW3, WICH, OPR, WOJ, KAW, HE3, WLB, ZAB, FEC, POD, WROGOWIE }]);
    R.info(JSON.stringify(w));
    if (w.brak.length) R.ok("przygotowanie: wszystkie wpisy w kompendiach", false, w.brak);
    const uuid = await mg.evaluate(async () => (await game.packs.get("tales-of-eleora-core.bestiariusz").getIndex()).find(x => x.name === "Pies")?.uuid);
    await otworz(WLB, "archetyp");
    await mg.evaluate(async ([n, uuid]) => {
      const a = game.actors.getName(n); const el = a.sheet.element.querySelector("[data-strefa=towarzysze]"); if (!el) throw new Error("brak ramki towarzyszy u " + n);
      const dt = new DataTransfer(); dt.setData("text/plain", JSON.stringify({ type: "Actor", uuid }));
      el.dispatchEvent(new DragEvent("dragover", { bubbles: true, cancelable: true, dataTransfer: dt }));
      el.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: dt }));
    }, [WLB, uuid]);
    const jestT = await az(() => mg.evaluate(n => !!game.actors.getName(n), PIES), 10000);
    R.ok(`przygotowanie: towarzysz „${PIES}” powstał z upuszczenia`, jestT, await mg.evaluate(() => game.actors.filter(a => a.type === "bestia" && /T19/.test(a.name)).map(a => a.name)));
    await mg.evaluate(async n => { const a = game.actors.getName(n); await a?.update({ "prototypeToken.actorLink": true, "prototypeToken.disposition": 1, "prototypeToken.name": n }); }, PIES);
    await zamknijArkusze();
    await az(() => mg.evaluate(n => n.every(x => (game.actors.getName(x)?.system.skrypty ?? []).length), [TRU, WICH, PRO, SKO]), 20000);
    await czekaj(2000);
  }
  await mg.evaluate(async ([S, lista]) => {
    const s = game.scenes.getName(S);
    for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete();
    await s.deleteEmbeddedDocuments("Token", s.tokens.map(t => t.id));
    const dane = [];
    for (const [n, x, y] of lista) dane.push({ ...(await game.actors.getName(n).getTokenDocument()).toObject(), name: n, x: x * 100, y: y * 100, width: 1, height: 1, hidden: false, actorLink: true });
    await s.createEmbeddedDocuments("Token", dane);
    await s.activate();
  }, [S, ZETONY]);
  await mg.waitForFunction(([S, n]) => canvas.ready && canvas.scene?.name === S && n.every(x => canvas.tokens.placeables.some(t => t.name === x && !t.destroyed)), [S, ZETONY.map(z => z[0])], { timeout: 40000 });
  await mg.evaluate(async T => { await game.settings.set(T, "nakladanieEfektow", "recznie"); await game.settings.set(T, "trybObrony", "sporny"); }, T);
  await reset([...POSTACIE, ...WROGOWIE, PIES]);
  const sk = await mg.evaluate(n => Object.fromEntries(n.map(x => [x, (game.actors.getName(x)?.system.skrypty ?? []).map(s => s.skrypt).join(",")])), [TRU, SKO, BAR, RAK, OBR, SWY, ZWI, PRO, WICH, OPR, MED]);
  R.info("skrypty postaci: " + JSON.stringify(sk));
  R.ok("przygotowanie: scena T19 i żetony", await mg.evaluate(([S, n]) => game.scenes.getName(S).tokens.size === n, [S, ZETONY.length]));
});

// =====================================================================================================
// 4.10r Trucizna na broni
// =====================================================================================================
await krok("r1 Trucizna na broni: panel Alchemii, okno ataku, „Nałóż” z Zatruciem, dawki", async () => {
  await reset([MED, WA]);
  await mg.evaluate(n => game.actors.getName(n).items.getName("Sztylet").update({ "system.trucizna": { receptura: "", nazwa: "", dawki: 0 } }), MED);
  const A0 = (await stan(MED)).A;
  const o = await truciznaNaBron(MED, "Trucizna z Jadu Mlecznej Żmii");
  R.ok("r1 okno „Nałóż na broń”: wybór broni (Sztylet) i 3 dawki domyślnie", o.opcje.some(x => /Sztylet/.test(x)) && /Dawki/.test(o.tekst), o);
  const s = await stan(MED);
  R.ok("r1 Sztylet ma truciznę z 3 dawkami, Akcja ubyła", s.trucizny.includes("Sztylet:Trucizna z Jadu Mlecznej Żmii:3") && s.A === A0 - 1, { trucizny: s.trucizny, A0, A: s.A });
  const naKarcie = await (await otworz(MED, "bitwa")).locator("a.trucizna").allInnerTexts();
  R.ok("r1 wiersz broni na karcie pokazuje truciznę i dawki", naKarcie.some(t => /Mlecznej Żmii \(3\)/.test(t)), naKarcie);
  const ilosc = await mg.evaluate(n => game.actors.getName(n).items.getName("Trucizna z Jadu Mlecznej Żmii").system.ilosc, MED);
  R.ok("r1 receptura: ubyła jedna sztuka (5 → 4)", ilosc === 4, ilosc);
  // Atak z trafieniem.
  const r = await atak(MED, "Sztylet", [WA], { zrzut: "r1-okno-ataku-trucizna" });
  const w = wZaw(r.w, "Trucizna");
  R.ok("r1 okno ataku: zaznaczona pozycja trucizny z opisem dawek (1 z 3)", !!w && w.on && /dawki: 1 \(jest: 3\)/.test(w.opis), opisW(r.w));
  await obron(r.id, 0, "brak");
  let k = await karta(r.id);
  const ramka = k.ramki.find(x => x.przyciski.includes(`Nałóż: ${WA}`) && /Mlecznej|Zatruci/.test(x.opis ?? ""));
  R.ok("r1 karta po trafieniu: „Nałóż” trucizny z „Ile razy” = 1", !!ramka && ramka.ile === "1", k.ramki);
  await mg.locator(`.chat-log li[data-message-id="${r.id}"]`).screenshot({ path: OUT + "180-r1-karta-trucizna.png" }).catch(() => {});
  const z0 = (await stan(WA)).zatrucie;
  const ok = await naloz(r.id, `Nałóż: ${WA}`, k.ramki.filter(x => x.przyciski.includes(`Nałóż: ${WA}`)).indexOf(ramka));
  const sW = await az(async () => { const x = await stan(WA); return x.zatrucie > z0 && x; }, 8000) || await stan(WA);
  R.ok("r1 „Nałóż”: Wróg A dostaje Zatrucie 2 i efekt trucizny (Odsłonięcie)", ok && sW.zatrucie === z0 + 2 && sW.efekty.some(e => /Mlecznej/.test(e.n)), { z0, sW: { zatrucie: sW.zatrucie, efekty: sW.efekty, stany: sW.stany } });
  const sM = await az(async () => { const x = await stan(MED); return x.trucizny.includes("Sztylet:Trucizna z Jadu Mlecznej Żmii:2") && x; }, 6000) || await stan(MED);
  R.ok("r1 po „Nałóż” ze Sztyletu ubywa dawka (3 → 2)", sM.trucizny.includes("Sztylet:Trucizna z Jadu Mlecznej Żmii:2"), sM.trucizny);
  // Pudło: bez Obrażeń Fizycznych nie ma „Nałóż” trucizny.
  await reset([WA]);
  const r2 = await atak(MED, "Sztylet", [WA], { kosc: PUDLO });
  await obron(r2.id, 0, "unik", OBR_OK);
  k = await karta(r2.id);
  R.ok("r1 chybienie: karta bez „Nałóż” trucizny, dawki bez zmian", !k.ramki.some(x => x.przyciski.includes(`Nałóż: ${WA}`)) && (await stan(MED)).trucizny.includes("Sztylet:Trucizna z Jadu Mlecznej Żmii:2"), { ramki: k.ramki, trafienie: k.cele[0]?.wynik?.trafienie });
});

await krok("r2 Głupik: przycisk „Nałóż” z obrażeniami Ogłuszającymi, Shift bez okna", async () => {
  await reset([MED, WB]);
  await mg.evaluate(n => game.actors.getName(n).items.getName("Sztylet").update({ "system.trucizna": { receptura: "x", nazwa: "Trucizna z Jadu Mlecznej Żmii", dawki: 2 } }), MED);
  await truciznaNaBron(MED, "Głupik", { shift: true });
  let s = await stan(MED);
  R.ok("r2 Shift: Głupik zastępuje poprzednią truciznę, 3 dawki bez okna", s.trucizny.includes("Sztylet:Głupik:3"), s.trucizny);
  const r = await atak(MED, "Sztylet", [WB]);
  await obron(r.id, 0, "brak");
  const k = await karta(r.id);
  const i = k.ramki.findIndex(x => x.przyciski.includes(`Nałóż: ${WB}`) && /Głupik/.test(x.opis ?? ""));
  R.ok("r2 karta: „Nałóż” Głupika", i >= 0, k.ramki);
  const o0 = (await stan(WB)).obu;
  if (i >= 0) await naloz(r.id, `Nałóż: ${WB}`, k.ramki.filter(x => x.przyciski.includes(`Nałóż: ${WB}`)).indexOf(k.ramki[i]));
  const sW = await az(async () => { const x = await stan(WB); return x.obu > o0 && x; }, 8000) || await stan(WB);
  R.ok("r2 Wróg B dostaje 2 obrażenia Ogłuszające (licznik Obuchowych)", sW.obu === o0 + 2, { o0, obu: sW.obu });
  s = await az(async () => { const x = await stan(MED); return x.trucizny.includes("Sztylet:Głupik:2") && x; }, 6000) || await stan(MED);
  R.ok("r2 dawki Głupika 3 → 2", s.trucizny.includes("Sztylet:Głupik:2"), s.trucizny);
});

await krok("r3 Truciciel: Ukłucie i Mistrz Trucia", async () => {
  await reset([TRU, WB]);
  await mg.evaluate(n => game.actors.getName(n).items.getName("Sztylet").update({ "system.trucizna": { receptura: "", nazwa: "", dawki: 0 } }), TRU);
  await truciznaNaBron(TRU, "Trucizna z Jadu Mlecznej Żmii", { shift: true });
  await celowanie(TRU, WB, 2);
  const r = await atak(TRU, "Sztylet", [WB], { zrzut: "r3-ukłucie" });
  const w = wZaw(r.w, "Trucizna");
  R.ok("r3 Ukłucie: 2 Celowania na celu → okno aktywuje 2 dawki, z dopiskami Ukłucie i Mistrz Trucia", !!w && /dawki: 2 \(jest: 3\)/.test(w.opis) && /Ukłucie/.test(w.opis) && /Mistrz Trucia/.test(w.opis), opisW(r.w));
  await obron(r.id, 0, "brak");
  const k = await karta(r.id);
  const ramka = k.ramki.find(x => x.przyciski.includes(`Nałóż: ${WB}`) && /Mlecznej/.test(x.opis ?? ""));
  R.ok("r3 karta: „Ile razy” = 2", ramka?.ile === "2", k.ramki);
  const z0 = (await stan(WB)).zatrucie;
  await naloz(r.id, `Nałóż: ${WB}`, k.ramki.filter(x => x.przyciski.includes(`Nałóż: ${WB}`)).indexOf(ramka));
  const sW = await az(async () => { const x = await stan(WB); return x.zatrucie > z0 && x; }, 8000) || await stan(WB);
  R.ok("r3 Wróg B: Zatrucie 2 × 2 = 4", sW.zatrucie === z0 + 4, { z0, zatrucie: sW.zatrucie });
  const s = await az(async () => { const x = await stan(TRU); return x.trucizny.includes("Sztylet:Trucizna z Jadu Mlecznej Żmii:2") && x; }, 6000) || await stan(TRU);
  R.ok("r3 Mistrz Trucia: z 2 aktywowanych dawek ubywa 1 (3 → 2)", s.trucizny.includes("Sztylet:Trucizna z Jadu Mlecznej Żmii:2"), s.trucizny);
});

await krok("r4 Truciciel w walce: Wstrząs i Do Krwiobiegu", async () => {
  await reset([TRU, WB, WA]);
  await mg.evaluate(n => game.actors.getName(n).items.getName("Sztylet").update({ "system.trucizna": { receptura: "", nazwa: "", dawki: 0 } }), TRU);
  await walka([[TRU, 30], [WB, 20], [WA, 10]]);
  await truciznaNaBron(TRU, "Trucizna z Jadu Mlecznej Żmii", { shift: true });
  let r = await atak(TRU, "Sztylet", [WB]);
  await obron(r.id, 0, "brak");
  let k = await karta(r.id);
  await naloz(r.id, `Nałóż: ${WB}`, k.ramki.filter(x => x.przyciski.includes(`Nałóż: ${WB}`)).findIndex(x => /Mlecznej/.test(x.opis ?? "")));
  await czekaj(1500);
  await truciznaNaBron(TRU, "Trucizna z Alastru", { shift: true });
  R.ok("r4 druga trucizna (Alastru) zastępuje pierwszą na Sztylecie", (await stan(TRU)).trucizny.includes("Sztylet:Trucizna z Alastru:3"), (await stan(TRU)).trucizny);
  r = await atak(TRU, "Sztylet", [WB], { zrzut: "r4-wstrzas" });
  const w = wZaw(r.w, "Alastru");
  R.ok("r4 Wstrząs: okno ataku pisze o 3 obrażeniach Obuchowych (inna trucizna na tym celu w tej turze)", !!w && /Wstrząs/.test(w.opis), opisW(r.w));
  await obron(r.id, 0, "brak");
  k = await karta(r.id);
  const iW = k.ramki.findIndex(x => /Wstrząs/.test(x.opis ?? ""));
  R.ok("r4 karta: osobna ramka „Wstrząs” z przyciskiem „Nałóż”", iW >= 0 && k.ramki[iW].przyciski.includes(`Nałóż: ${WB}`), k.ramki);
  const o0 = (await stan(WB)).obu;
  if (iW >= 0) await naloz(r.id, `Nałóż: ${WB}`, k.ramki.filter(x => x.przyciski.includes(`Nałóż: ${WB}`)).indexOf(k.ramki[iW]));
  const sW = await az(async () => { const x = await stan(WB); return x.obu > o0 && x; }, 8000) || await stan(WB);
  R.ok("r4 „Nałóż” Wstrząsu: Wróg B +3 Obuchowe", sW.obu === o0 + 3, { o0, obu: sW.obu });
  // Do Krwiobiegu: reakcja z listy, potem atak z trucizną.
  const z = await zListy(TRU, "Do Krwiobiegu");
  if (z.brak) R.info("lista TRU: " + JSON.stringify(z.wszystkie));
  await czekaj(800);
  if (await pytanie().count()) { R.info("pytanie po Do Krwiobiegu: " + (await pytanie().innerText()).replace(/\s+/g, " ").slice(0, 200)); await pytanie().locator("footer button").first().click().catch(() => {}); }
  await czekaj(800);
  await zamknijArkusze();
  r = await atak(TRU, "Sztylet", [WB], { zrzut: "r4-do-krwiobiegu" });
  const dk = wZaw(r.w, "Do Krwiobiegu");
  R.ok("r4 Do Krwiobiegu: po reakcji okno ataku ma zaznaczoną pozycję +2 Zatrucia", !!dk && dk.on, opisW(r.w));
  await obron(r.id, 0, "brak");
  k = await karta(r.id);
  const z0 = (await stan(WB)).zatrucie;
  const iT = k.ramki.filter(x => x.przyciski.includes(`Nałóż: ${WB}`)).findIndex(x => /Alastru/.test(x.opis ?? ""));
  await naloz(r.id, `Nałóż: ${WB}`, iT);
  const sW2 = await az(async () => { const x = await stan(WB); return x.zatrucie > z0 && x; }, 8000) || await stan(WB);
  R.ok("r4 „Nałóż” z Do Krwiobiegu: Zatrucie 2 (Alastru) + 2 = 4", sW2.zatrucie === z0 + 4, { z0, zatrucie: sW2.zatrucie, ramki: k.ramki });
  await bezWalki();
});

await krok("r5 Skorpion: trucizna na dłoniach, Jednomierne nakładanie, Szczypce", async () => {
  await reset([SKO, WB]);
  await mg.evaluate(n => game.actors.getName(n).update({ "system.dlonie.prawa": { receptura: "", nazwa: "", dawki: 0 }, "system.dlonie.lewa": { receptura: "", nazwa: "", dawki: 0 } }), SKO);
  const o = await truciznaNaBron(SKO, "Trucizna z Jadu Mlecznej Żmii", { wybor: "Prawa" });
  R.ok("r5 okno: do wyboru prawa i lewa dłoń", o.opcje.some(x => /Prawa/.test(x)) && o.opcje.some(x => /Lewa/.test(x)), o.opcje);
  let s = await stan(SKO);
  R.ok("r5 Jednomierne nakładanie: obie dłonie po 3 dawki", s.dlonie?.prawa === "Trucizna z Jadu Mlecznej Żmii:3" && s.dlonie?.lewa === "Trucizna z Jadu Mlecznej Żmii:3", s.dlonie);
  const r = await atak(SKO, null, [WB], { zrzut: "r5-skorpion" });
  const tr = r.w.filter(x => /Trucizna/.test(x.n));
  R.ok("r5 atak bez broni: dwie pozycje trucizny (prawa zaznaczona), Szczypce aktywują 2 dawki", tr.length === 2 && tr[0].on && !tr[1].on && /dawki: 2 \(jest: 3\)/.test(tr[0].opis) && /Szczypce/.test(tr[0].opis), opisW(r.w));
  await obron(r.id, 0, "brak");
  const k = await karta(r.id);
  const ramka = k.ramki.find(x => x.przyciski.includes(`Nałóż: ${WB}`) && /Mlecznej/.test(x.opis ?? ""));
  R.ok("r5 karta: „Nałóż” z „Ile razy” = 2 (wymaga Obrażeń Fizycznych z ataku bez broni)", ramka?.ile === "2", { ramki: k.ramki, obr: k.cele[0]?.wynik });
  if (ramka) await naloz(r.id, `Nałóż: ${WB}`, k.ramki.filter(x => x.przyciski.includes(`Nałóż: ${WB}`)).indexOf(ramka));
  s = await az(async () => { const x = await stan(SKO); return x.dlonie?.prawa === "Trucizna z Jadu Mlecznej Żmii:1" && x; }, 6000) || await stan(SKO);
  R.ok("r5 z prawej dłoni ubywają 2 dawki (3 → 1), lewa bez zmian", s.dlonie?.prawa === "Trucizna z Jadu Mlecznej Żmii:1" && s.dlonie?.lewa === "Trucizna z Jadu Mlecznej Żmii:3", s.dlonie);
});

// =====================================================================================================
// 4.10m Skutki Okrzyków
// =====================================================================================================
await krok("m1 Zagubienie i Rozbrojenie (Wichrzyciel 10)", async () => {
  await reset([WICH, WC, OBR]);
  const n0 = await ileWiadomosci(mg);
  const wyniki = [];
  for (const [i, o] of ["Do Ataku", "Do Obrony", "Otucha", "Inspiracja"].entries()) {
    const ok = await okrzykNaloz(WICH, o, WC);
    const s = await az(async () => { const x = await stan(WC); return (x.stany.oslabienie ?? 0) >= Math.min(i + 1, 3) && x; }, 6000) || await stan(WC);
    wyniki.push({ o, ok, oslabienie: s.stany.oslabienie ?? 0, oszolomienie: s.stany.oszolomienie ?? 0, efekty: s.efekty.length });
  }
  R.ok("m1 Zagubienie: Osłabienie rośnie z liczbą Okrzyków (1, 2, 3, 3)", wyniki.map(w => w.oslabienie).join() === "1,2,3,3", wyniki);
  R.ok("m1 Rozbrojenie: Oszołomienie dopiero przy 4 różnych Okrzykach", wyniki.map(w => w.oszolomienie ? 1 : 0).join() === "0,0,0,1", wyniki);
  const czat = await wiadomosciOd(mg, n0);
  R.ok("m1 czat: wiadomości „Zagubienie: … ma Osłabienie N” i „Rozbrojenie”", czat.some(t => /Zagubienie: .*Osłabienie 3/.test(t)) && czat.some(t => /Rozbrojenie: .*4 różne Okrzyki/.test(t)), czat.filter(t => /Zagubienie|Rozbrojenie/.test(t)));
  // Sojusznik: bez Osłabienia.
  await okrzykNaloz(WICH, "Do Ataku", OBR);
  const sO = await stan(OBR);
  R.ok("m1 Okrzyk Wichrzyciela na sojusznika nie daje Osłabienia", !sO.stany.oslabienie, sO.stany);
});

await krok("m2 Podtrzymanie (Wichrzyciel 5): po trafieniu efekty Okrzyków o turę dłużej", async () => {
  // Efekt Okrzyku kończy się na początku tury krzyczącego, więc Okrzyk idzie już w jego turze.
  await reset([WC, WD, WICH]);
  await walka([[WICH, 30], [WD, 20], [WC, 10]]);
  await okrzykNaloz(WICH, "Do Ataku", WC);
  await okrzykNaloz(WICH, "Otucha", WC);
  const e0 = (await stan(WC)).efekty;
  const n0 = await ileWiadomosci(mg);
  const r = await atak(WICH, null, [WD]);
  await obron(r.id, 0, "brak");
  await zadaj(r.id, 0);
  const e1 = await az(async () => { const x = (await stan(WC)).efekty; return x.some(e => e.tury > (e0.find(f => f.n === e.n)?.tury ?? 99)) && x; }, 8000) || (await stan(WC)).efekty;
  R.ok("m2 efekty Okrzyków Wichrzyciela na Wrogu C: tury +1", e0.length && e1.length === e0.length && e1.every(e => e.tury === (e0.find(f => f.n === e.n)?.tury ?? -1) + 1), { przed: e0.map(e => `${e.n}:${e.tury}`), po: e1.map(e => `${e.n}:${e.tury}`) });
  const czat = await wiadomosciOd(mg, n0);
  R.ok("m2 czat: wiadomość o Podtrzymaniu", czat.some(t => /Podtrzymanie: efekty Okrzyków/.test(t)), czat.slice(-4).map(t => t.slice(0, 160)));
  // Drugie trafienie w tej samej turze: bez kolejnego przedłużenia.
  const r2 = await atak(WICH, null, [WD]);
  await obron(r2.id, 0, "brak");
  await zadaj(r2.id, 0);
  await czekaj(1500);
  const e2 = (await stan(WC)).efekty;
  R.ok("m2 drugie trafienie w tej turze nie przedłuża drugi raz (raz na turę)", e2.length && e2.every(e => e.tury === (e1.find(f => f.n === e.n)?.tury ?? -1)), e2.map(e => `${e.n}:${e.tury}`));
  await bezWalki();
  await reset([WD]);
});

await krok("m3 Dorżnięcie (Oprawca 9): dwa różne Okrzyki w turze → „Darmowy atak”", async () => {
  await reset([OPR, WD]);
  await walka([[OPR, 30], [WD, 20]]);
  const n0 = await ileWiadomosci(mg);
  await okrzykNaloz(OPR, "Do Ataku", WD);
  let l = await wiadomosci(n0);
  R.ok("m3 po pierwszym Okrzyku brak wiadomości o Dorżnięciu", !l.some(m => /Dorżnięcie/.test(m.t)), l.map(m => m.t.slice(0, 100)));
  await okrzykNaloz(OPR, "Otucha", WD);
  const m = await az(async () => (await wiadomosci(n0)).find(m => m.flagi.includes("dorzniecie")), 6000);
  R.ok("m3 po drugim różnym Okrzyku: wiadomość z przyciskiem „Darmowy atak”", !!m && m.przyciski.includes("Darmowy atak"), (await wiadomosci(n0)).map(m => [m.t.slice(0, 120), m.przyciski, m.flagi]));
  if (m) {
    await mg.locator(`.chat-log li[data-message-id="${m.id}"]`).screenshot({ path: OUT + "180-m3-dorzniecie.png" }).catch(() => {});
    await mg.locator(`.chat-log li[data-message-id="${m.id}"] .eleora-nakladanie button`, { hasText: "Darmowy atak" }).first().evaluate(e => e.click());
    const o = okno(); const jest = await o.waitFor({ timeout: 8000 }).then(() => true).catch(() => false);
    const t = jest ? await tytulOkna(o) : "";
    const cele = await mg.evaluate(() => [...game.user.targets].map(t => t.name));
    R.ok("m3 „Darmowy atak” otwiera okno ataku Oprawcy z celem Wróg D", jest && cele.join() === WD, { t, cele });
    await zamknijOkno();
  }
  const n1 = await ileWiadomosci(mg);
  await okrzykNaloz(OPR, "Inspiracja", WD);
  l = await wiadomosci(n1);
  R.ok("m3 trzeci Okrzyk w tej samej turze: bez drugiej wiadomości (raz na turę)", !l.some(m => m.flagi.includes("dorzniecie")), l.map(m => m.t.slice(0, 100)));
  await bezWalki();
});

// =====================================================================================================
// Władca Bestii
// =====================================================================================================
const poziomTypu = (n, poziom) => mg.evaluate(async ([n, p]) => { const a = game.actors.getName(n); await a.items.find(i => i.type === "typ").update({ "system.poziom": p }); }, [n, poziom]);
await krok("w1 Władca Bestii: Szybkie Komendy od poziomu 1, Trening Obronny od 2", async () => {
  await poziomTypu(WLB, 1); await czekaj(1500);
  await reset([WLB, PIES]);
  const lista = await zListy(WLB, "__brak__", false);
  const nazwy = lista.wszystkie ?? [];
  R.ok("w1 poziom 1: na liście reakcji Przeczucie, Teraz i Znikaj", ["Przeczucie", "Teraz", "Znikaj"].every(x => nazwy.some(y => y.endsWith(": " + x) && /Reakc/.test(y))), nazwy);
  await walka([[WLB, 30], [PIES, 25], [WA, 10]]);
  await zListy(WLB, "Znikaj"); await czekaj(1200);
  if (await pytanie().count()) { R.info("pytanie: " + (await pytanie().innerText()).replace(/\s+/g, " ").slice(0, 200)); await pytanie().locator("footer button").first().click().catch(() => {}); await czekaj(800); }
  let s = await stan(WLB);
  R.ok("w1 poziom 1: Znikaj zużywa Reakcję (1 → 0)", s.R === 0, s);
  // Poziom 2: Trening Obronny.
  await bezWalki();
  await poziomTypu(WLB, 2); await czekaj(1500);
  await reset([WLB]);
  await walka([[WLB, 30], [PIES, 25], [WA, 10]]);
  const n0 = await ileWiadomosci(mg);
  await zListy(WLB, "Znikaj"); await czekaj(1200);
  if (await pytanie().count()) { R.info("pytanie: " + (await pytanie().innerText()).replace(/\s+/g, " ").slice(0, 200)); await pytanie().locator("footer button").first().click().catch(() => {}); await czekaj(800); }
  s = await stan(WLB);
  const czat = await wiadomosciOd(mg, n0);
  R.ok("w1 poziom 2: pierwsza Szybka Komenda w turze darmowa (Reakcja zostaje 1), karta „Trening Obronny”", s.R === 1 && czat.some(t => /Trening Obronny/.test(t)), { R: s.R, czat: czat.map(t => t.slice(0, 160)) });
  await zListy(WLB, "Teraz", false);
  await zListy(WLB, "Znikaj"); await czekaj(1200);
  if (await pytanie().count()) { await pytanie().locator("footer button").first().click().catch(() => {}); await czekaj(800); }
  s = await stan(WLB);
  R.ok("w1 poziom 2: druga Szybka Komenda w tej turze zużywa Reakcję", s.R === 0, s);
  await bezWalki();
  await zamknijArkusze();
});

await krok("w2 Wyraźna Komenda (poziom 4): +1 kość w oknie towarzysza", async () => {
  await poziomTypu(WLB, 3); await czekaj(1500);
  await reset([WLB, PIES, WA]);
  await celuj(WA);
  let z = await zListy(WLB, "Atakuj");
  let o = okno(); await o.waitFor({ timeout: 8000 }); await czekaj(500);
  let w = await wierszeOkna(o);
  R.ok("w2 poziom 3: okno ataku psa bez „Wyraźna Komenda”", !wZaw(w, "Wyraźna Komenda"), opisW(w));
  await zamknijOkno();
  await poziomTypu(WLB, 4); await czekaj(1500);
  await celuj(WA);
  z = await zListy(WLB, "Atakuj");
  o = okno(); await o.waitFor({ timeout: 8000 }); await czekaj(500);
  w = await wierszeOkna(o);
  const t = await tytulOkna(o);
  await o.screenshot({ path: OUT + "180-w2-wyrazna-komenda.png" }).catch(() => {});
  const wk = wZaw(w, "Wyraźna Komenda");
  R.ok("w2 poziom 4: okno ataku psa ma pozycję „Wyraźna Komenda” +1", !!wk && /1/.test(wk.v), { t, w: opisW(w) });
  await zamknijOkno(); await zamknijArkusze();
});

await krok("w3 Śmierć towarzysza: przycisk „Dodaj cechę Osowiały”, Intuicja −1, druga śmierć bez drugiej cechy", async () => {
  await reset([WLB, PIES]);
  await mg.evaluate(async n => { const a = game.actors.getName(n); const c = a.items.filter(i => i.type === "cecha" && i.name === "Osowiały").map(i => i.id); if (c.length) await a.deleteEmbeddedDocuments("Item", c); }, WLB);
  const intu = () => mg.evaluate(n => { const x = game.actors.getName(n).system.atrybuty.intuicja; return { wartosc: x.wartosc, pula: x.pula, poziom: x.poziom, razem: x.razem }; }, WLB);
  const i0 = await intu();
  const n0 = await ileWiadomosci(mg);
  await mg.evaluate(n => game.actors.getName(n).toggleStatusEffect("martwy", { active: true }), PIES);
  const m = await az(async () => (await wiadomosci(n0)).find(m => m.flagi.includes("wiez")), 8000);
  R.ok("w3 śmierć psa: wiadomość z przyciskiem „Dodaj cechę Osowiały”", !!m && m.przyciski.some(t => /Dodaj cechę Osowiały/.test(t)), (await wiadomosci(n0)).map(m => [m.t.slice(0, 200), m.przyciski]));
  if (m) {
    await mg.locator(`.chat-log li[data-message-id="${m.id}"]`).screenshot({ path: OUT + "180-w3-smierc.png" }).catch(() => {});
    await mg.locator(`.chat-log li[data-message-id="${m.id}"] button`, { hasText: "Dodaj cechę Osowiały" }).first().evaluate(e => e.click());
    await az(() => mg.evaluate(n => game.actors.getName(n).items.some(i => i.type === "cecha" && i.name === "Osowiały"), WLB), 8000);
    await czekaj(800);
    const i1 = await intu();
    const ile = await mg.evaluate(n => game.actors.getName(n).items.filter(i => i.type === "cecha" && i.name === "Osowiały").length, WLB);
    R.ok("w3 właściciel dostaje cechę Osowiały i Intuicję niższą o 1", ile === 1 && JSON.stringify(i1) !== JSON.stringify(i0), { i0, i1, ile });
    const napis = (await wiadomosci(n0)).find(x => x.id === m.id);
    R.ok("w3 przycisk zamienia się w napis „Dodano cechę Osowiały”", napis.napisy.some(t => /Dodano cechę Osowiały/.test(t)) || !napis.przyciski.some(t => /Dodaj cechę/.test(t)), napis);
  }
  // Uleczenie i druga śmierć.
  await mg.evaluate(n => game.actors.getName(n).toggleStatusEffect("martwy", { active: false }), PIES);
  await reset([PIES]); await czekaj(1500);
  const flaga = await mg.evaluate(([n, T]) => game.actors.getName(n).getFlag(T, "smiercWiezi") ?? null, [PIES, T]);
  const n1 = await ileWiadomosci(mg);
  await mg.evaluate(n => game.actors.getName(n).toggleStatusEffect("martwy", { active: true }), PIES);
  const m2 = await az(async () => (await wiadomosci(n1)).find(m => m.flagi.includes("wiez")), 8000);
  R.info("flaga smiercWiezi po uleczeniu: " + flaga);
  if (m2) {
    await mg.locator(`.chat-log li[data-message-id="${m2.id}"] button`, { hasText: "Dodaj cechę Osowiały" }).first().evaluate(e => e.click()).catch(() => {});
    await czekaj(2000);
  }
  const ile2 = await mg.evaluate(n => game.actors.getName(n).items.filter(i => i.type === "cecha" && i.name === "Osowiały").length, WLB);
  R.ok("w3 druga śmierć: wiadomość jest, ale druga cecha Osowiały nie dochodzi", !!m2 && ile2 === 1, { m2: !!m2, ile2 });
  await mg.evaluate(n => game.actors.getName(n).toggleStatusEffect("martwy", { active: false }), PIES);
  // Śmierć właściciela.
  const n2 = await ileWiadomosci(mg);
  await mg.evaluate(n => game.actors.getName(n).toggleStatusEffect("martwy", { active: true }), WLB);
  await czekaj(2500);
  const l = await wiadomosci(n2);
  R.ok("w3 śmierć właściciela: bez wiadomości o więzi", !l.some(m => m.flagi.includes("wiez")), l.map(m => m.t.slice(0, 120)));
  await mg.evaluate(n => game.actors.getName(n).toggleStatusEffect("martwy", { active: false }), WLB);
  await reset([WLB, PIES]);
});

// =====================================================================================================
// Poprawki z przeglądu: Celowanie na wszystkich kontem Gracza, Mistrzowska Szermierka
// =====================================================================================================
await krok("g Zmysł Zabójcy: „Celowanie na wszystkich” klika Gracz (właściciel), działa raz", async () => {
  gracz = await zaloguj(b, "Gracz");
  await gracz.waitForFunction(S => canvas.ready && canvas.scene?.name === S, S, { timeout: 40000 }).catch(() => {});
  await reset([ZAB, WE, WA, WB, WC, WD]);
  await naKrawedzi(WE);
  const n0 = await ileWiadomosci(mg);
  const r = await atak(ZAB, "Pałka", [WE]);
  await obron(r.id, 0, "brak");
  await zadaj(r.id, 0);
  const m = await az(async () => (await wiadomosci(n0)).find(x => x.flagi.includes("poNokaucie")), 8000);
  R.ok("g wiadomość po nokaucie z przyciskiem (widok MG)", !!m && m.przyciski.some(t => /Celowanie na wszystkich/.test(t)), (await wiadomosci(n0)).map(x => [x.t.slice(0, 120), x.przyciski]));
  if (!m) return;
  const widok = await az(() => gracz.evaluate(id => [...document.querySelectorAll(`.chat-log li[data-message-id="${id}"] .eleora-nakladanie button`)].map(b => b.textContent.trim()), m.id).then(l => l.length && l), 10000);
  R.ok("g Gracz widzi przycisk „Celowanie na wszystkich”", (widok || []).some(t => /Celowanie na wszystkich/.test(t)), widok);
  // Dwa szybkie kliknięcia Gracza.
  await gracz.evaluate(id => { const b = [...document.querySelectorAll(`.chat-log li[data-message-id="${id}"] .eleora-nakladanie button`)].find(b => /Celowanie na wszystkich/.test(b.textContent)); b?.click(); b?.click(); }, m.id);
  const s = await az(async () => { const x = await stan(ZAB); return x.cele.length >= 4 && x; }, 10000) || await stan(ZAB);
  await czekaj(2500);
  const s2 = await stan(ZAB);
  R.ok("g po kliknięciu Gracza Zabójca ma po 1 Celowaniu na Wrogach A–D (nie 2)", [WA, WB, WC, WD].every(w => s2.cele.includes(`${w}:1`)), s2.cele);
  const poG = await gracz.evaluate(id => document.querySelector(`.chat-log li[data-message-id="${id}"] .eleora-nakladanie`)?.innerText.replace(/\s+/g, " ") ?? "", m.id);
  R.ok("g u Gracza przycisk zamienia się w napis", !/^Celowanie na wszystkich$/.test(poG.trim()) && !(await gracz.evaluate(id => [...document.querySelectorAll(`.chat-log li[data-message-id="${id}"] .eleora-nakladanie button`)].some(b => /Celowanie na wszystkich/.test(b.textContent)), m.id)), poG);
  // Ponowna próba po odświeżeniu wiadomości: bez zmian.
  await gracz.evaluate(id => ui.chat.updateMessage?.(game.messages.get(id)), m.id).catch(() => {});
  await czekaj(800);
  const jeszcze = await gracz.evaluate(id => { const b = [...document.querySelectorAll(`.chat-log li[data-message-id="${id}"] .eleora-nakladanie button`)].find(b => /Celowanie na wszystkich/.test(b.textContent)); if (b) { b.click(); return true; } return false; }, m.id);
  await czekaj(2000);
  const s3 = await stan(ZAB);
  R.ok("g po odświeżeniu przycisku nie ma, Celowanie dalej 1", !jeszcze && [WA, WB, WC, WD].every(w => s3.cele.includes(`${w}:1`)), { jeszcze, cele: s3.cele });
  await gracz.locator(`.chat-log li[data-message-id="${m.id}"]`).screenshot({ path: OUT + "180-g-gracz-celowanie.png" }).catch(() => {});
  await reset([WE, ZAB]);
});

await krok("h Mistrzowska Szermierka pomija nieprzytomnych przy starcie walki", async () => {
  await reset([FEC, WA, WB]);
  await naKrawedzi(WA);
  await ustaw(WA, { "system.zdrowie.obuchowe": 99 });
  await mg.evaluate(n => (canvas.tokens.placeables.find(t => t.name === n)?.actor ?? game.actors.getName(n)).zmienStan?.("nieprzytomnosc", 1), WA).catch(() => {});
  await czekaj(800);
  const sA = await stan(WA);
  R.info("Wróg A przed walką: " + JSON.stringify({ hp: sA.hp, stany: sA.stany }));
  await walka([[FEC, 30], [WA, 20], [WB, 10]]);
  const s = await az(async () => { const x = await stan(FEC); return x.cele.length >= 1 && x; }, 8000) || await stan(FEC);
  await czekaj(800);
  const s2 = await stan(FEC);
  R.ok("h Fechmistrz: Celowanie na Wrogu B, bez nieprzytomnego Wroga A", s2.cele.includes(`${WB}:1`) && !s2.cele.some(c => c.startsWith(WA + ":")), { cele: s2.cele, wrogA: sA.stany });
  await bezWalki();
  await reset([WA, FEC]);
});

// =====================================================================================================
// 4.10k Atak Okazyjny postaci spoza ataku
// =====================================================================================================
const okazjaOd = (k, n) => k.okazyjne.find(b => b.t.includes(n) || b.tip.includes(n));
await krok("k1 Zawiązanie Walką (Obrońca 3)", async () => {
  await reset([OBR, WA, MED, BAR, WC]);
  await ustaw(OBR, { "system.zaslona.ile": 1 });
  let r = await atak(WA, "Sztylet", [MED]);
  await obron(r.id, 0, "brak");
  let k = await karta(r.id);
  const b = okazjaOd(k, "Zawiązanie");
  R.ok("k1 Wróg A (obok Obrońcy z Zasłoną) atakuje Medyka: przycisk Ataku Okazyjnego „Zawiązanie Walką” na atakującego", !!b && b.przeciw === "atakujacy", k.okazyjne);
  await mg.locator(`.chat-log li[data-message-id="${r.id}"]`).screenshot({ path: OUT + "180-k1-zawiazanie.png" }).catch(() => {});
  if (b) {
    await bezCelow();
    await kliknij(li(mg, r.id).locator("button[data-akcja=okazyjny]", { hasText: "Zawiązanie" }).or(li(mg, r.id).locator("button[data-akcja=okazyjny][data-tooltip*=Zawiązanie]")));
    const o = okno(); const jest = await o.waitFor({ timeout: 8000 }).then(() => true).catch(() => false);
    const t = jest ? await tytulOkna(o) : "";
    const cele = await mg.evaluate(() => [...game.user.targets].map(t => t.name));
    const kto = await mg.evaluate(() => { const a = [...foundry.applications.instances.values()].find(a => a.rendered && a.element?.classList.contains("eleora-okno-testu")); return a?.element?.querySelector(".window-title")?.textContent ?? ""; });
    R.ok("k1 przycisk otwiera okno Ataku Okazyjnego Obrońcy na Wroga A", jest && /Okazyjny/i.test(t) && cele.join() === WA, { t, cele, kto });
    await zamknijOkno();
  }
  // Bez Zasłony.
  await ustaw(OBR, { "system.zaslona.ile": 0 });
  r = await atak(WA, "Sztylet", [MED]); await obron(r.id, 0, "brak"); k = await karta(r.id);
  R.ok("k1 bez Zasłony: brak przycisku", !okazjaOd(k, "Zawiązanie"), k.okazyjne);
  // Obrońca jest celem.
  await ustaw(OBR, { "system.zaslona.ile": 1 });
  r = await atak(WA, "Sztylet", [OBR]); await obron(r.id, 0, "brak"); k = await karta(r.id);
  R.ok("k1 Obrońca jest celem: brak przycisku", !okazjaOd(k, "Zawiązanie"), k.okazyjne);
  // Atakuje sojusznik stojący obok Obrońcy (Baran) – tekst zdolności mówi o przeciwniku.
  r = await atak(BAR, null, [WC]); await obron(r.id, 0, "brak"); k = await karta(r.id);
  R.ok("k1 atakuje sojusznik obok Obrońcy (Baran): brak przycisku (zdolność dotyczy przeciwnika)", !okazjaOd(k, "Zawiązanie"), k.okazyjne);
  await reset([OBR, WA, MED, BAR, WC]);
});

await krok("k2 Odpowiedz strzałem! (Strzelec Wyborowy 2)", async () => {
  await reset([SWY, WA, MED]);
  await celowanie(SWY, WA, 1, true);
  await mg.evaluate(n => game.actors.getName(n).items.getName("Kusza").update({ "system.naladowanie": 2 }), SWY);
  let r = await atak(WA, "Sztylet", [MED]); await obron(r.id, 0, "brak"); let k = await karta(r.id);
  const b = okazjaOd(k, "Odpowiedz");
  R.ok("k2 Oznaczony Wróg A atakuje, Kusza naładowana: przycisk „Odpowiedz strzałem!” na atakującego", !!b && b.przeciw === "atakujacy", { okazyjne: k.okazyjne, cele: (await stan(SWY)).cele });
  await mg.evaluate(n => game.actors.getName(n).items.getName("Kusza").update({ "system.naladowanie": 0 }), SWY);
  r = await atak(WA, "Sztylet", [MED]); await obron(r.id, 0, "brak"); k = await karta(r.id);
  R.ok("k2 Kusza nienaładowana: brak przycisku", !okazjaOd(k, "Odpowiedz"), k.okazyjne);
  await mg.evaluate(n => game.actors.getName(n).items.getName("Kusza").update({ "system.naladowanie": 2 }), SWY);
  await celowanie(SWY, WA, 1, false);
  r = await atak(WA, "Sztylet", [MED]); await obron(r.id, 0, "brak"); k = await karta(r.id);
  R.ok("k2 Wróg A bez Oznaczenia: brak przycisku", !okazjaOd(k, "Odpowiedz"), k.okazyjne);
  await reset([SWY, WA, MED]);
});

await krok("k3 Dobijający strzał (Zwiadowca 3)", async () => {
  await reset([ZWI, WA, MED]);
  await mg.evaluate(n => game.actors.getName(n).items.getName("Łuk Krótki").update({ "system.naladowanie": 1 }), ZWI);
  let r = await atak(MED, "Sztylet", [WA]); await obron(r.id, 0, "brak"); let k = await karta(r.id);
  const b = okazjaOd(k, "Dobijający");
  R.ok("k3 Medyk trafia Wroga A (3 m od Zwiadowcy): przycisk „Dobijający strzał” na trafionego", !!b && b.przeciw === "cel", { okazyjne: k.okazyjne, trafienie: k.cele[0]?.wynik?.trafienie });
  r = await atak(MED, "Sztylet", [WA], { kosc: PUDLO }); await obron(r.id, 0, "unik", OBR_OK); k = await karta(r.id);
  R.ok("k3 chybienie: brak przycisku", !okazjaOd(k, "Dobijający"), k.okazyjne);
  await reset([WA, MED]);
  r = await atak(WA, "Sztylet", [MED]); await obron(r.id, 0, "brak"); k = await karta(r.id);
  R.ok("k3 przeciwnik trafia sojusznika Zwiadowcy: brak przycisku (zdolność dotyczy przeciwnika)", !okazjaOd(k, "Dobijający"), k.okazyjne);
  await reset([ZWI, WA, MED]);
});

// =====================================================================================================
// 4.10l Liczby Okrzyków w oknach
// =====================================================================================================
await krok("l1 Prowokator: Poskromienie, Tu cię mam, Rozegranie", async () => {
  await reset([PRO, WE]);
  for (const o of ["Do Ataku", "Otucha", "Inspiracja"]) await okrzykNaloz(PRO, o, WE);
  R.info("efekty na Wrogu E: " + JSON.stringify((await stan(WE)).efekty.map(e => e.n)));
  let r = await atak(PRO, null, [WE], { wyslijOkno: false, zrzut: "l1-poskromienie" });
  const p = wZaw(r.w, "Poskromienie");
  R.ok("l1 Poskromienie: okno ataku liczy 3 twoje Okrzyki na celu (pozycja zaznaczona, 6 kości)", !!p && p.on && (p.ile === "3" || /6/.test(p.v) || /3/.test(p.caly)), opisW(r.w));
  R.info("Poskromienie: " + JSON.stringify(p));
  await zamknijOkno();
  r = await atak(PRO, null, [WE], { wyslijOkno: false, opcje: { koszt: "reakcja", okazyjny: true }, zrzut: "l1-tu-cie-mam" });
  R.ok("l1 Tu cię mam: okno Ataku Okazyjnego pisze „działa różnych Okrzyków: 3”", /Tu cię mam: na .*Wróg E działa różnych Okrzyków: 3/.test(r.uwaga), r.uwaga);
  await zamknijOkno();
  r = await atak(WE, "Sztylet", [PRO]);
  const w = await obron(r.id, 0, "unik", OBR_ZLE, { zrzut: "l1-rozegranie" });
  const roz = wZaw(w, "Rozegranie");
  R.ok("l1 Rozegranie: okno obrony z karty liczy 3 twoje Okrzyki na atakującym", !!roz && roz.on && (roz.ile === "3" || /3/.test(roz.v) || /3/.test(roz.caly)), opisW(w));
  R.info("Rozegranie: " + JSON.stringify(roz));
  await reset([PRO, WE]);
});

await krok("l2 Dowódca: Blask Odbity w oknie ataku i obrony", async () => {
  await reset([DOW, OBR, MED, WA]);
  const ok = await mg.evaluate(n => game.actors.getName(n).items.filter(i => i.type === "okrzyk").map(i => i.name), DOW);
  R.info("Okrzyki Dowódcy 8: " + ok.join(", "));
  await okrzykNaloz(DOW, "Do Ataku", OBR);
  await okrzykNaloz(DOW, "Do Ataku", MED);
  await okrzykNaloz(DOW, "Do Obrony", OBR);
  let r = await atak(DOW, null, [WA], { wyslijOkno: false, zrzut: "l2-blask-atak" });
  const ba = r.w.find(x => /Blask Odbity/.test(x.n + x.opis) && /Atak/i.test(x.caly)) ?? wZaw(r.w, "Blask Odbity");
  R.ok("l2 Blask Odbity: okno ataku liczy 2 sojuszników z Do Ataku", !!ba && ba.on && (ba.ile === "2" || /2/.test(ba.v)), opisW(r.w));
  await zamknijOkno();
  r = await atak(WA, "Sztylet", [DOW]);
  const w = await obron(r.id, 0, "unik", OBR_ZLE, { zrzut: "l2-blask-obrona" });
  const bo = wZaw(w, "Blask Odbity");
  R.ok("l2 Blask Odbity: okno obrony liczy 1 sojusznika z Do Obrony", !!bo && bo.on && (bo.ile === "1" || /1/.test(bo.v)), opisW(w));
  await reset([DOW, OBR, MED, WA]);
});

// =====================================================================================================
// 4.10n Okrzyki z poziomu
// =====================================================================================================
await krok("n Dowódca: Do Obrony z poziomem 4, cofnięcie poziomu, ręcznie usunięty nie wraca", async () => {
  const okrzyki = () => mg.evaluate(n => game.actors.getName(n).items.filter(i => i.type === "okrzyk").map(i => i.name).sort(), DOW3);
  await poziomTypu(DOW3, 3); await czekaj(1500);
  const o3 = await okrzyki();
  R.ok("n poziom 3: bez Do Obrony", !o3.includes("Do Obrony"), o3);
  await poziomTypu(DOW3, 4);
  const o4 = await az(async () => { const o = await okrzyki(); return o.includes("Do Obrony") && o; }, 8000) || await okrzyki();
  R.ok("n poziom 4: Do Obrony na karcie", o4.includes("Do Obrony"), o4);
  await poziomTypu(DOW3, 3);
  const o3b = await az(async () => { const o = await okrzyki(); return !o.includes("Do Obrony") && o; }, 8000) || await okrzyki();
  R.ok("n cofnięcie do 3: Do Obrony znika", !o3b.includes("Do Obrony"), o3b);
  await poziomTypu(DOW3, 4);
  const o4b = await az(async () => { const o = await okrzyki(); return o.includes("Do Obrony") && o; }, 8000) || await okrzyki();
  R.ok("n znów poziom 4: Do Obrony wraca", o4b.includes("Do Obrony"), o4b);
  await mg.evaluate(async n => { const a = game.actors.getName(n); await a.deleteEmbeddedDocuments("Item", a.items.filter(i => i.type === "okrzyk" && i.name === "Do Obrony").map(i => i.id)); }, DOW3);
  await czekaj(1000);
  await poziomTypu(DOW3, 5);
  const o5 = await az(async () => { const o = await okrzyki(); return o.includes("Do Ataku") && o; }, 8000) || await okrzyki();
  await czekaj(1000);
  const o5b = await okrzyki();
  R.ok("n ręcznie usunięty Do Obrony nie wraca (poziom 5 daje Do Ataku)", o5b.includes("Do Ataku") && !o5b.includes("Do Obrony"), o5b);
  await poziomTypu(DOW3, 3);
});

// =====================================================================================================
// 4.10o Ataki z Siły
// =====================================================================================================
await krok("o1 Rogi (Mazari Baran 7): obrażenia z podwojonej Siły", async () => {
  await reset([BAR, WC]);
  const r = await atak(BAR, null, [WC], { wyslijOkno: false, zrzut: "o1-rogi" });
  const rogi = wZaw(r.w, "Rogi");
  R.ok("o1 okno ataku bez broni: pozycja „Rogi” (niezaznaczona) z opisem 6 obrażeń (Siła 3 × 2)", !!rogi && !rogi.on && /6/.test(rogi.opis), opisW(r.w));
  await zaznacz(okno(), "Rogi");
  const [id] = await wyslij(1);
  await obron(id, 0, "brak");
  const k = await karta(id);
  R.ok("o1 karta: obrażenia 6 (podwojona Siła) + 5 Przebić = 11 zamiast 5 z pięści", (k.cele[0]?.wynik?.obrazenia ?? []).some(o => /:11$/.test(o)), { obr: k.cele[0]?.wynik, bron: k.obrazeniaBroni });
  await reset([BAR, WC]);
});

await krok("o2 Uścisk raka (Mazari Rak 5): test Siły i „Nałóż” z obrażeniami za sukcesy", async () => {
  await reset([RAK, WC]);
  await celuj(WC);
  await kosci(mg, Array(40).fill(5));
  const z = await zListy(RAK, "Uścisk raka");
  if (z.brak) throw new Error("brak „Uścisk raka” na liście: " + JSON.stringify(z.wszystkie));
  const o = okno(); await o.waitFor({ timeout: 8000 }); await czekaj(400);
  const t = await tytulOkna(o);
  const w = await wierszeOkna(o);
  R.ok("o2 klik otwiera okno testu Siły (nie okno ataku)", /Uścisk/i.test(t) && !w.some(x => /Trafienie|Broń/.test(x.n)), { t, w: opisW(w).slice(0, 8) });
  const [id] = await wyslij(1);
  const k = await karta(id);
  const ramka = k.ramki.find(x => x.przyciski.includes(`Nałóż: ${WC}`));
  R.ok("o2 karta: „Nałóż: Wróg C” z obrażeniami Obuchowymi równymi sukcesom", !!ramka && new RegExp(`: ${k.sukcesy} Obuchowe`).test(ramka.opis), { ramki: k.ramki, sukcesy: k.sukcesy });
  const o0 = (await stan(WC)).obu;
  await naloz(id, `Nałóż: ${WC}`);
  const s = await az(async () => { const x = await stan(WC); return x.obu > o0 && x; }, 8000) || await stan(WC);
  R.ok("o2 Wróg C dostaje tyle obrażeń Obuchowych, ile sukcesów", s.obu === o0 + k.sukcesy, { o0, obu: s.obu, sukcesy: k.sukcesy });
  await zamknijArkusze();
  await reset([RAK, WC]);
});

// =====================================================================================================
// 4.10q Zatrucie z preparatów
// =====================================================================================================
await krok("q „Nałóż” mikstury z Zatruciem; Medyk Bojowy 9 o 1 mniej", async () => {
  const wynik = {};
  for (const n of [TRU, MED]) {
    await reset([WA]);
    await celuj(WA);
    const l = await panelAlchemii(n);
    const id = await mg.evaluate(n => game.actors.getName(n).items.getName("Kryształowy Sen").id, n);
    const n0 = await ileWiadomosci(mg);
    await l.locator(`.panel.alchemia li[data-item-id="${id}"] [data-action=itemPostuj]`).first().click();
    await az(async () => (await ileWiadomosci(mg)) > n0, 6000); await czekaj(700);
    const mid = await mg.evaluate(() => game.messages.contents.at(-1).id);
    const ram = await mg.evaluate(id => [...document.querySelectorAll(`.chat-log li[data-message-id="${id}"] .eleora-nakladanie`)].map(r => ({ opis: r.querySelector("p")?.textContent.trim(), przyciski: [...r.querySelectorAll("button")].map(b => b.textContent.trim()) })), mid);
    const z0 = (await stan(WA)).zatrucie;
    const ok = await naloz(mid, `Nałóż: ${WA}`);
    const s = await az(async () => { const x = await stan(WA); return x.zatrucie > z0 && x; }, 6000) || await stan(WA);
    wynik[n] = { ok, delta: s.zatrucie - z0, ram };
  }
  R.ok("q Kryształowy Sen (Zatrucie 3) od Truciciela: „Nałóż” dolicza 3 Zatrucia", wynik[TRU].ok && wynik[TRU].delta === 3, wynik[TRU]);
  R.ok("q ten sam preparat od Medyka Bojowego 9: 2 Zatrucia (o 1 mniej)", wynik[MED].ok && wynik[MED].delta === 2, wynik[MED]);
  await zamknijArkusze();
  await reset([WA]);
});

// =====================================================================================================
// 4.10p Darmowy poziom umiejętności
// =====================================================================================================
const darmowe = n => mg.evaluate(n => [...game.actors.getName(n).sheet.element.querySelectorAll(".darmowe-poziomy")].map(s => ({
  id: s.dataset.zdolnoscId, przyciski: [...s.querySelectorAll("button.podnies-darmowy")].map(b => ({ t: b.textContent.trim(), nr: b.dataset.nr })),
  napisy: [...s.querySelectorAll(".darmowy-poziom")].map(x => x.textContent.trim()) })), n);
const um = (n, k) => mg.evaluate(([n, k]) => ({ poziom: game.actors.getName(n).system.umiejetnosci[k].poziom, pd: game.actors.getName(n).system.pd.wydane }), [n, k]);
const klikDarmowy = (n, sel, razy = 1) => mg.evaluate(([n, sel, razy]) => { const b = game.actors.getName(n).sheet.element.querySelector(sel); if (!b) return false; for (let i = 0; i < razy; i++) b.click(); return true; }, [n, sel, razy]);
await krok("p1 Trening Bojowy Kawalerzysty: „Podnieś” bez PD, „Cofnij”, szybki podwójny klik", async () => {
  await otworz(KAW, "archetyp");
  let d = await darmowe(KAW);
  R.ok("p1 Kawalerzysta 3: dwa przyciski „Podnieś” (Broń Ciężka i Broń Lekka)", d.length && d[0].przyciski.length === 2, d);
  const u0 = await um(KAW, "bronCiezka");
  await klikDarmowy(KAW, ".darmowe-poziomy button.podnies-darmowy[data-nr='0']");
  await az(() => mg.evaluate(n => game.actors.getName(n).items.some(i => i.type === "zdolnosc" && i.system.wybor?.some(w => w.poziom > 0)), KAW), 6000);
  await czekaj(500);
  const u1 = await um(KAW, "bronCiezka");
  R.ok("p1 „Podnieś”: Broń Ciężka +1, wydane PD bez zmian", u1.poziom === u0.poziom + 1 && u1.pd === u0.pd, { u0, u1 });
  await czekaj(800);
  d = await darmowe(KAW);
  R.ok("p1 zamiast przycisku napis z poziomem i „Cofnij”", d[0]?.napisy.length >= 1, d);
  await mg.evaluate(n => game.actors.getName(n).sheet.element.querySelector(".darmowe-poziomy a[data-action=darmowyCofnij][data-nr='0']")?.click(), KAW);
  const u2 = await az(async () => { const u = await um(KAW, "bronCiezka"); return u.poziom === u0.poziom && u; }, 6000) || await um(KAW, "bronCiezka");
  R.ok("p1 „Cofnij”: Broń Ciężka wraca, PD bez zmian", u2.poziom === u0.poziom && u2.pd === u0.pd, { u0, u2 });
  await czekaj(800);
  // Podwójny klik: dwa kliknięcia w jednej chwili, potem jak człowiek (150 ms przerwy).
  await klikDarmowy(KAW, ".darmowe-poziomy button.podnies-darmowy[data-nr='0']", 2);
  await czekaj(2500);
  const u3 = await um(KAW, "bronCiezka");
  const wybor = await mg.evaluate(n => game.actors.getName(n).items.filter(i => i.type === "zdolnosc" && i.system.wybor?.length).map(i => [i.name, i.system.wybor]), KAW);
  R.ok("p1 szybki podwójny klik (dwa kliknięcia naraz) podnosi tylko raz", u3.poziom === u0.poziom + 1, { u0, u3, wybor });
  await mg.evaluate(n => game.actors.getName(n).sheet.element.querySelector(".darmowe-poziomy a[data-action=darmowyCofnij][data-nr='0']")?.click(), KAW);
  await az(async () => (await um(KAW, "bronCiezka")).poziom === u0.poziom, 6000); await czekaj(1000);
  const wyniki = [];
  for (const przerwa of [60, 150, 300]) {
    await mg.evaluate(async ([n, przerwa]) => { const el = () => game.actors.getName(n).sheet.element.querySelector(".darmowe-poziomy button.podnies-darmowy[data-nr='0']"); const b = el(); b?.click(); await new Promise(r => setTimeout(r, przerwa)); (el() ?? b)?.click(); }, [KAW, przerwa]);
    await czekaj(2500);
    const u = await um(KAW, "bronCiezka");
    const wb = await mg.evaluate(n => game.actors.getName(n).items.filter(i => i.type === "zdolnosc" && i.system.wybor?.length).map(i => i.system.wybor), KAW);
    wyniki.push({ przerwa, poziom: u.poziom, pd: u.pd, wybor: wb });
    await mg.evaluate(n => game.actors.getName(n).sheet.element.querySelector(".darmowe-poziomy a[data-action=darmowyCofnij][data-nr='0']")?.click(), KAW);
    await czekaj(1500);
    await mg.evaluate(([n, p]) => game.actors.getName(n).update({ "system.umiejetnosci.bronCiezka.poziom": p }), [KAW, u0.poziom]);
    await czekaj(800);
  }
  R.ok("p1 podwójny klik z przerwą 60/150/300 ms podnosi tylko raz", wyniki.every(w => w.poziom === u0.poziom + 1), wyniki);
  // Porządek: cofnij do stanu wyjściowego.
  await mg.evaluate(n => game.actors.getName(n).sheet.element.querySelector(".darmowe-poziomy a[data-action=darmowyCofnij][data-nr='0']")?.click(), KAW);
  await czekaj(1200);
  await mg.evaluate(([n, p]) => game.actors.getName(n).update({ "system.umiejetnosci.bronCiezka.poziom": p }), [KAW, u0.poziom]);
  await (await otworz(KAW, "archetyp")).screenshot({ path: OUT + "180-p1-kawalerzysta.png" }).catch(() => {});
  await zamknijArkusze();
});

await krok("p2 Trening Bojowy Wojownika i Wzrost Mocy Herolda: wybór umiejętności", async () => {
  for (const [n, k, re] of [[WOJ, "bronLekka", /Broń Lekka/], [HE3, "perswazja", /Perswazja/]]) {
    await otworz(n, "archetyp");
    const d = await darmowe(n);
    R.ok(`p2 ${n.slice(4)} 3: przycisk „Podnieś”`, d.some(x => x.przyciski.length), d);
    const u0 = await um(n, k);
    await klikDarmowy(n, ".darmowe-poziomy button.podnies-darmowy");
    const q = pytanie(); const jest = await q.waitFor({ timeout: 6000 }).then(() => true).catch(() => false);
    const opcje = jest ? await q.locator("select[name=umiejetnosc] option").allInnerTexts() : [];
    if (jest) {
      const v = await q.locator("select[name=umiejetnosc] option", { hasText: re }).first().getAttribute("value");
      await q.locator("select[name=umiejetnosc]").selectOption(v);
      await q.screenshot({ path: OUT + `180-p2-wybor-${n.slice(4)}.png` }).catch(() => {});
      await q.locator("button[data-action=ok]").click();
    }
    const u1 = await az(async () => { const u = await um(n, k); return u.poziom > u0.poziom && u; }, 6000) || await um(n, k);
    R.ok(`p2 ${n.slice(4)}: okno wyboru (${opcje.length} umiejętności), ${k} +1, PD bez zmian`, jest && u1.poziom === u0.poziom + 1 && u1.pd === u0.pd, { opcje, u0, u1 });
    await czekaj(600);
    await mg.evaluate(n => game.actors.getName(n).sheet.element.querySelector(".darmowe-poziomy a[data-action=darmowyCofnij]")?.click(), n);
    const u2 = await az(async () => { const u = await um(n, k); return u.poziom === u0.poziom && u; }, 6000) || await um(n, k);
    R.ok(`p2 ${n.slice(4)}: „Cofnij” przywraca poziom`, u2.poziom === u0.poziom, u2);
  }
  await zamknijArkusze();
});

// =====================================================================================================
// 6.2 Podróż
// =====================================================================================================
async function oknoPodrozy({ godziny, sposob = null, tempo = "zwykle", wyslijOkno = true, zrzut = "" }) {
  const l = await otworz(POD, "bitwa");
  const btn = l.locator("button[data-akcja=podroz]");
  const wRamce = await btn.evaluate(b => b.closest(".ramka, section, fieldset")?.querySelector("h3, h2, legend")?.textContent.trim() ?? "").catch(() => "");
  await btn.click();
  const o = okno(); await o.waitFor({ timeout: 6000 });
  await o.locator("input[name=godziny]").fill(String(godziny)); await o.locator("input[name=godziny]").dispatchEvent("input");
  const sposoby = await o.locator("select[name=sposob] option").allInnerTexts();
  if (sposob) { const v = await o.locator("select[name=sposob] option", { hasText: sposob }).first().getAttribute("value"); await o.locator("select[name=sposob]").selectOption(v); }
  await o.locator("select[name=tempo]").selectOption(tempo);
  await czekaj(300);
  const podsumowanie = (await o.locator("[data-podsumowanie]").textContent()).trim();
  const tytul = await tytulOkna(o);
  if (zrzut) await o.screenshot({ path: OUT + `180-${zrzut}.png` }).catch(() => {});
  if (!wyslijOkno) return { wRamce, sposoby, podsumowanie, tytul };
  const n0 = await ileWiadomosci(mg);
  await o.locator("button[data-action=ok]").click();
  return { wRamce, sposoby, podsumowanie, tytul, n0 };
}
const zmeczenie = () => mg.evaluate(n => game.actors.getName(n).stany?.zmeczenie ?? 0, POD);
await krok("t1 Podróż: zwykłe tempo, przycisk Zmęczenia, prawy klik cofa", async () => {
  await reset([POD]);
  await mg.evaluate(n => game.actors.getName(n).zmienStan?.("zmeczenie", -9), POD).catch(() => {});
  const o = await oknoPodrozy({ godziny: 9, sposob: "Pieszo", zrzut: "t1-okno-podrozy" });
  R.ok("t1 przycisk „Podróż” w ramce Zdrowie otwiera okno „Podróż”", /Zdrowie/i.test(o.wRamce) && /Podróż/.test(o.tytul), { ramka: o.wRamce, tytul: o.tytul });
  R.ok("t1 okno: 9 godzin pieszo → „Zmęczenie: 3 (droga 3). Dystans: około 45 km.”", /Zmęczenie: 3 \(droga 3\)/.test(o.podsumowanie) && /45 km/.test(o.podsumowanie), o.podsumowanie);
  const m = await az(async () => (await wiadomosci(o.n0)).find(x => /Podróż: 9 godz/.test(x.t)), 6000);
  R.ok("t1 karta czatu „Podróż: 9 godz., pieszo, zwykłe tempo” z przyciskiem Zmęczenia", !!m && m.przyciski.some(t => /Zmęczenie/.test(t)), (await wiadomosci(o.n0)).map(x => [x.t, x.przyciski]));
  if (!m) return;
  await mg.locator(`.chat-log li[data-message-id="${m.id}"]`).screenshot({ path: OUT + "180-t1-karta.png" }).catch(() => {});
  R.info("przycisk: " + m.przyciski.join(" | "));
  await mg.locator(`.chat-log li[data-message-id="${m.id}"] .eleora-nakladanie button`).first().evaluate(e => e.click());
  const z1 = await az(async () => { const z = await zmeczenie(); return z === 3 && z; }, 6000) || await zmeczenie();
  R.ok("t1 po kliknięciu postać ma Zmęczenie 3", z1 === 3, z1);
  await czekaj(800);
  const nap = mg.locator(`.chat-log li[data-message-id="${m.id}"] .zastosowano`).first();
  const jestNapis = await nap.count();
  if (jestNapis) await nap.dispatchEvent("contextmenu");
  const z2 = await az(async () => { const z = await zmeczenie(); return z === 0 && z === 0; }, 8000) ? 0 : await zmeczenie();
  await czekaj(800);
  const po = (await wiadomosci(o.n0)).find(x => x.id === m.id);
  R.ok("t1 prawy klik na napisie cofa Zmęczenie, przycisk wraca", jestNapis && z2 === 0 && po.przyciski.some(t => /Zmęczenie/.test(t)), { jestNapis, z2, po });
});

await krok("t2 Podróż: Forsowny Marsz – test Krzepy i brakujące sukcesy", async () => {
  await reset([POD]);
  await mg.evaluate(n => game.actors.getName(n).zmienStan?.("zmeczenie", -9), POD).catch(() => {});
  const o = await oknoPodrozy({ godziny: 4, sposob: "Pieszo", tempo: "forsowny" });
  R.ok("t2 okno: podsumowanie wspomina test Krzepy z Trudnością 2", /Trudnością 2/.test(o.podsumowanie), o.podsumowanie);
  const t = mg.locator(".eleora-okno-testu:not(:has([data-podsumowanie]))").last(); const jest = await t.waitFor({ timeout: 8000 }).then(() => true).catch(() => false);
  const tyt = jest ? await tytulOkna(t) : "";
  R.ok("t2 po „Ruszaj” otwiera się okno testu Krzepy", jest && /Forsowny|Krzep/i.test(tyt), tyt);
  await kosci(mg, Array(30).fill(1));
  const [id] = await wyslij(1);
  const k = await karta(id);
  const html = await mg.evaluate(id => document.querySelector(`.chat-log li[data-message-id="${id}"]`)?.innerText.replace(/\s+/g, " "), id);
  R.ok("t2 karta: 0 sukcesów → „Brakujące sukcesy: 2” i „Przyjmij Zmęczenie (3)”", /Brakujące sukcesy testu Krzepy: 2/.test(html) && /Przyjmij Zmęczenie \(3\)/.test(html), html);
  await mg.locator(`.chat-log li[data-message-id="${id}"]`).screenshot({ path: OUT + "180-t2-karta-forsowny.png" }).catch(() => {});
  await kliknij(li(mg, id).locator("button[data-akcja=zmeczeniePodrozy]"));
  const z = await az(async () => { const z = await zmeczenie(); return z === 3 && z; }, 6000) || await zmeczenie();
  R.ok("t2 przyjęte Zmęczenie: 3", z === 3, z);
  await czekaj(800);
  await li(mg, id).locator("[data-cofnij=zmeczeniePodrozy]").first().dispatchEvent("contextmenu").catch(() => {});
  const z2 = await az(async () => (await zmeczenie()) === 0, 8000);
  R.ok("t2 prawy klik cofa Zmęczenie", !!z2, await zmeczenie());
});

await krok("t3 Podróż: wierzchowiec z kompendium skraca Zmęczenie", async () => {
  await mg.evaluate(async n => {
    const a = game.actors.getName(n);
    if (!a.items.getName("Koń Panorski")) {
      const p = game.packs.get("tales-of-eleora-core.przedmioty"); const e = (await p.getIndex()).find(x => x.name === "Koń Panorski");
      const d = (await p.getDocument(e._id)).toObject(); delete d._id; await a.createEmbeddedDocuments("Item", [d]);
    }
  }, POD);
  const o = await oknoPodrozy({ godziny: 9, sposob: "Koń Panorski", wyslijOkno: false, zrzut: "t3-kon" });
  R.ok("t3 lista sposobów ma „Koń Panorski (4 godz. bez Zmęczenia)”", o.sposoby.some(s => /Koń Panorski \(4 godz\. bez Zmęczenia\)/.test(s)), o.sposoby);
  R.ok("t3 9 godzin konno: Zmęczenie 2", /Zmęczenie: 2/.test(o.podsumowanie), o.podsumowanie);
  await zamknijOkno(); await zamknijArkusze();
});

// =====================================================================================================
// Ciemny motyw: nowe okna i karty
// =====================================================================================================
await krok("z ciemny motyw: okno Podróży, okno trucizny, karty czatu", async () => {
  await motyw(mg, "dark"); await czekaj(900);
  const wyniki = {};
  await oknoPodrozy({ godziny: 9, sposob: "Pieszo", wyslijOkno: false });
  wyniki.podroz = await kontrast(okno());
  await okno().screenshot({ path: OUT + "180-z-dark-podroz.png" }).catch(() => {});
  await zamknijOkno(); await zamknijArkusze();
  // Okno „Nałóż na broń”.
  const l = await panelAlchemii(MED);
  const rid = await mg.evaluate(n => game.actors.getName(n).items.getName("Głupik").id, MED);
  await l.locator(`.panel.alchemia li[data-item-id="${rid}"] button[data-action=truciznaNaBron][data-koszt=akcja]`).click();
  const q = pytanie(); await q.waitFor({ timeout: 6000 });
  wyniki.truciznaOkno = await kontrast(q);
  await q.screenshot({ path: OUT + "180-z-dark-trucizna-okno.png" }).catch(() => {});
  await zamknijOknaTestu(); await zamknijArkusze();
  // Karty czatu: ostatnia karta ataku z trucizną, Dorżnięcie, śmierć towarzysza, Podróż.
  const ids = await mg.evaluate(T => {
    const l = game.messages.contents;
    const z = f => l.filter(f).at(-1)?.id ?? null;
    return { trucizna: z(m => JSON.stringify(m.getFlag(T, "karta")?.nakladanie ?? "").includes('"trucizna"')),
      dorzniecie: z(m => m.getFlag(T, "dorzniecie")), smierc: z(m => m.getFlag(T, "wiez")),
      podroz: z(m => /Podróż: 9 godz/.test(m.content)), forsowny: z(m => m.getFlag(T, "karta")?.podroz) };
  }, T);
  for (const [k, id] of Object.entries(ids)) {
    if (!id) { wyniki[`czat-${k}`] = { min: null, brak: true }; continue; }
    const loc = mg.locator(`.chat-log li[data-message-id="${id}"] .message-content`).first();
    await loc.waitFor({ state: "attached", timeout: 8000 }).catch(() => {});
    await loc.scrollIntoViewIfNeeded().catch(() => {});
    wyniki[`czat-${k}`] = await kontrast(loc).catch(e => ({ min: null, blad: e.message.slice(0, 120) }));
    await mg.locator(`.chat-log li[data-message-id="${id}"]`).first().screenshot({ path: OUT + `180-z-dark-czat-${k}.png` }).catch(() => {});
  }
  R.ok("z ciemny motyw: kontrast tekstu co najmniej 4,5 w nowych oknach i na kartach czatu", Object.values(wyniki).every(x => x.min === null || x.min >= 4.5), wyniki);
  await motyw(mg, ustawienia.ui?.colorScheme?.applications ?? "");
});

// ---------- sprzątanie ----------
await krok("sprzątanie", async () => {
  await mg.evaluate(async ([T, u]) => {
    await game.settings.set(T, "nakladanieEfektow", u.nakladanieEfektow); await game.settings.set(T, "trybObrony", u.trybObrony);
    await game.settings.set("core", "uiConfig", u.ui);
  }, [T, ustawienia]);
  await bezWalki();
  await bezCelow();
  await zamknijArkusze();
});
R.info(`błędy Foundry/PIXI bez kodu systemu (napis nad żetonem): ${mg.bledy.filter(foundryPixi).length}`);
R.ok("konsola: bez błędów JS w całym zestawie", !wszystkieBledy.length, wszystkieBledy.slice(0, 12).map(t => t.slice(0, 600)));
R.podsumuj();
await b.close();
process.exit(0);
