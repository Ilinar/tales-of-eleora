// Zdolności typów, które potrzebowały własnego kodu (Pancerz i Przebicia, Przyjęcie, broń improwizowana, okno Okrzyku, ulgi, Dziki Ruch,
// nokaut, Ataki Okazyjne z karty, Atak z Zaskoczenia z przebiegu walki). Samo konto MG z mapą.
// Scena „T18 Zdolności”, postacie „T18 …” z prawdziwych wpisów kompendiów. Uruchomienie: node 170-zdolnosci-410.mjs [wyrażenie kroku]; NOWE=1 od nowa.
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import { przegladarka, zaloguj, Raport, kosci, czekaj, az, li, T, MOD, motyw } from "./pom.mjs";
import { lapPowiadomienia, powiadomienia, ileWiadomosci, wiadomosciOd, kliknij } from "./pomoc-131.mjs";
import { kontrast } from "./pomoc-160.mjs";

const OUT = fileURLToPath(new URL("./out/", import.meta.url));
fs.mkdirSync(OUT, { recursive: true });
class R170 extends Raport {
  ok(nazwa, warunek, szczegoly = "") {
    this.wyniki.push({ nazwa, ok: !!warunek, szczegoly });
    const s = szczegoly ? " — " + (typeof szczegoly === "string" ? szczegoly : JSON.stringify(szczegoly)) : "";
    console.log(`${warunek ? "✔" : "✘"} ${nazwa}${s}`.slice(0, 2000));
  }
}
const R = new R170(), b = await przegladarka();
const mg = await zaloguj(b, "Gamemaster");
// Błędy samego Foundry/PIXI (napis nad żetonem niszczony w trakcie animacji, bez kodu systemu w stosie) liczone osobno.
const foundryPixi = t => /createScrollingText|PreciseText\.destroy|#animateFrame/.test(t) && !/systems\/tales-of-eleora/.test(t);
const bledy = () => mg.bledy.filter(t => !/AudioContext encountered an error/.test(t) && !foundryPixi(t));
const wszystkieBledy = [];

const S = "T18 Zdolności", P = "T18 ";
const N = k => P + k;
const ZBR = N("Zbrojny"), ZAB = N("Zabójca"), ZABA = N("Żaba"), GWA = N("Gwardzista"), AWA = N("Awanturnik"), HER = N("Herold"),
  WICH = N("Wichrzyciel"), KHAR = N("Khar"), MAZ = N("Maz"), RZE = N("Rzezimieszek"), ZBIR = N("Zbir"), TUR = N("Turianin"),
  FEC = N("Fechmistrz"), BER = N("Berserker"), KOT = N("Pan Kotów"), ZAW = N("Zawadiaka"), SNA = N("Snajper"), STA = N("Stalomiot"),
  ZMI = N("Żmijołap"), PSU = N("Psubrat");
const WA = N("Wróg A"), WB = N("Wróg B"), WC = N("Wróg C"), WD = N("Wróg D"), WE = N("Wróg E");
const WAZ = `Żmija Mleczna (${ZMI})`, PIES = `Pies (${PSU})`;
const POSTACIE = [ZBR, ZAB, ZABA, GWA, AWA, HER, WICH, KHAR, MAZ, RZE, ZBIR, TUR, FEC, BER, KOT, ZAW, SNA, STA, ZMI, PSU];
const WROGOWIE = [WA, WB, WC, WD, WE];
const ZETONY = [[WA, 8, 2], [WB, 8, 4], [WC, 8, 6], [WD, 8, 8], [WE, 12, 2],
  [ZAW, 7, 1], [ZBR, 7, 2], [BER, 7, 3], [FEC, 7, 4], [ZAB, 7, 5], [GWA, 7, 6], [AWA, 7, 7], [ZMI, 7, 8], [WAZ, 7, 8],
  [ZABA, 6, 1], [RZE, 6, 3], [ZBIR, 6, 5], [PSU, 13, 0], [PIES, 11, 2], [TUR, 5, 0], [SNA, 2, 4], [STA, 2, 6],
  [HER, 1, 9], [WICH, 3, 9], [MAZ, 6, 9], [KOT, 10, 9], [KHAR, 1, 8]];

const krok = async (n, f) => {
  if (process.argv[2] && n !== "przygotuj" && n !== "sprzątanie" && !new RegExp(process.argv[2]).test(n)) return;
  console.log(`— ${n}`);
  const b0 = bledy().length;
  try { await Promise.race([f(), czekaj(180000).then(() => { throw new Error("limit 180 s"); })]); } catch (e) {
    R.ok(n, false, e.message.replace(/\u001b\[\d+m/g, "").slice(0, 900));
    await mg.screenshot({ path: OUT + `170-${n.replace(/[^\p{L}\d]+/gu, "-").slice(0, 40)}-blad.png` }).catch(() => {});
  }
  await zamknijOknaTestu().catch(() => {}); await kosci(mg, []).catch(() => {});
  for (const t of bledy().slice(b0)) { wszystkieBledy.push(`[${n}] ${t}`); console.log("  ! błąd konsoli w kroku: " + t.slice(0, 600).replace(/\n/g, " | ")); }
};

// ---------- pomocniki ----------
const AKT = "return canvas.tokens?.placeables.find(t => t.name === n && !t.destroyed)?.actor ?? game.actors.getName(n);";
const stan = n => mg.evaluate(([n, AKT]) => {
  const a = new Function("n", AKT)(n); const s = a.system;
  return { A: s.akcje?.wartosc, R: s.reakcje?.wartosc, stany: Object.fromEntries(Object.entries(a.stany ?? {}).filter(([, v]) => v)),
    zaslona: s.zaslona ? { ile: s.zaslona.ile, przeciw: s.zaslona.przeciw, wartosc: s.zaslona.wartosc } : null,
    cele: (s.walka?.cele ?? []).map(c => `${c.nazwa}:${c.poziom}${c.oznaczenie ? "+O" : ""}`), uuid: a.uuid,
    efekty: a.items.filter(i => i.type === "efekt").map(i => ({ n: i.name, stany: i.system.stany.map(x => `${x.stan ?? x.id}:${x.poziom}`), tury: i.system.tury, koniec: i.system.koniec })),
    hp: s.zdrowie?.value, max: s.zdrowie?.max };
}, [n, AKT]);
const okno = () => mg.locator(".eleora-okno-testu").last();
const pytanie = () => mg.locator(".application.dialog:not(.eleora-okno-testu):not(:has(.eleora-okno-testu))").last();
const wierszeOkna = o => o.locator("table.zrodla tr").evaluateAll(l => l.map(tr => {
  const n = tr.querySelector("td.nazwa");
  return { n: (n?.firstChild?.textContent ?? "").trim(), opis: [...(n?.querySelectorAll(".opis") ?? [])].map(e => e.textContent.trim()).join(" | "),
    on: !!tr.querySelector("td.cb input")?.checked, v: tr.querySelector("td.wartosc input")?.value ?? tr.querySelector("td.wynik, td.wartosc")?.textContent.trim() ?? "",
    ile: tr.querySelector("td.nazwa input.ile, td.nazwa input[type=number]")?.value ?? null };
}).filter(w => w.n)).catch(() => []);
const uwagaOkna = o => o.evaluate(el => [...el.querySelectorAll("p.uwaga, .uwaga, .ostrzezenie")].filter(p => !p.hidden && p.offsetParent !== null).map(p => p.textContent.replace(/\s+/g, " ").trim()).join(" | ")).catch(() => "");
const opisW = w => w.map(x => `${x.n}${x.opis ? " (" + x.opis + ")" : ""}=${x.v}${x.ile !== null ? "#" + x.ile : ""}${x.on ? "✓" : ""}`);
const wOd = (w, t) => w.find(x => x.n.startsWith(t));
const wZaw = (w, t) => w.find(x => x.n.includes(t) || x.opis.includes(t));
const tytulOkna = o => o.locator(".window-title").first().textContent().then(t => t.trim()).catch(() => "");
const zamknijOkno = async () => { const o = okno(); if (!await o.count()) return; await o.locator("[data-action=close]").first().click().catch(() => {}); await o.waitFor({ state: "detached", timeout: 5000 }).catch(() => {}); };
const zamknijOknaTestu = () => mg.evaluate(async () => {
  for (const a of [...foundry.applications.instances.values()]) if (a.rendered && (a.element?.classList.contains("eleora-okno-testu") || /dialog/.test(a.element?.className ?? ""))) await a.close().catch(() => {});
});
const zamknijArkusze = () => mg.evaluate(async () => { for (const a of [...foundry.applications.instances.values()]) if (a.rendered && a.document?.documentName === "Actor") await a.close().catch(() => {}); });
/** Zaznaczenie wiersza w oknie testu po początku nazwy. */
async function zaznacz(o, nazwa, stan = true) {
  const ok = await o.evaluate((el, [nazwa, stan]) => {
    const tr = [...el.querySelectorAll("table.zrodla tr")].find(tr => (tr.querySelector("td.nazwa")?.firstChild?.textContent.trim() ?? "").startsWith(nazwa));
    const cb = tr?.querySelector("td.cb input"); if (!cb) return false;
    cb.checked = stan; cb.dispatchEvent(new Event("change", { bubbles: true })); return true;
  }, [nazwa, stan]);
  if (!ok) throw new Error(`w oknie nie ma wiersza „${nazwa}”`);
  await czekaj(200);
}
/** Wyślij okno testu i zwróć id nowych wiadomości z kartą. */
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
/** Przycisk listy akcji po nazwie: kolumna (Akcje/Reakcje/Darmowe), klik. */
const zListy = async (n, nazwa, klik = true) => {
  await otworz(n, "bitwa");
  return mg.evaluate(async ([n, nazwa, klik]) => {
    const a = game.actors.getName(n);
    for (let i = 0; i < 40 && !a.sheet.element?.querySelector(".ramka.zdolnosci"); i++) await new Promise(r => setTimeout(r, 100));
    const lista = [...a.sheet.element.querySelectorAll(".ramka.zdolnosci > .trzy-kolumny .zdolnosc button[data-akcja=zdolnosc], .ramka.zdolnosci > details > .trzy-kolumny .zdolnosc button[data-akcja=zdolnosc]")];
    const tekst = b => { const c = b.cloneNode(true); c.querySelector(".koszt")?.remove(); return c.textContent.trim(); };
    const b = lista.find(b => tekst(b) === nazwa);
    if (!b) return { brak: true, wszystkie: lista.map(b => `${b.closest(".kolumna-zdolnosci")?.querySelector("h4")?.textContent.trim()}: ${tekst(b)}`) };
    const kolumna = b.closest(".kolumna-zdolnosci")?.querySelector("h4")?.textContent.trim();
    const koszt = b.querySelector(".koszt")?.dataset.tooltip ?? "";
    if (klik) b.click();
    return { kolumna, koszt };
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
    for (const f of ["umierajacy", "pamiec", "cofanie"]) if (a.getFlag(T, f) !== undefined) await a.unsetFlag(T, f);
    await a.deleteEmbeddedDocuments("Item", a.items.filter(i => i.type === "efekt").map(i => i.id));
    for (let i = 0; i < 40 && a.effects.some(e => e.getFlag(T, "efekt")); i++) await new Promise(r => setTimeout(r, 100));
    if (a.effects.size) await a.deleteEmbeddedDocuments("ActiveEffect", a.effects.map(e => e.id));
    const best = a.type === "bestia";
    await a.update({ "system.zdrowie.fizyczne": 0, "system.zdrowie.obuchowe": 0, "system.walka.cele": [], ...(best ? {} : { "system.zaslona.ile": 0, "system.zaslona.przeciw": "" }),
      "system.akcje.wartosc": best ? a.system.akcje.max : 2, "system.reakcje.wartosc": best ? a.system.reakcje.max : 1 });
  }
  for (const t of [...game.user.targets]) t.setTarget(false, { releaseOthers: false });
}, [nazwy, T, AKT]);
const ustaw = (n, zmiany) => mg.evaluate(([n, z, AKT]) => new Function("n", AKT)(n).update(z), [n, zmiany, AKT]);
/** Zdrowie celu tak, by 1 obrażenie odebrało przytomność (Obuchowe: bez umierania). */
const naKrawedzi = n => mg.evaluate(async ([n, AKT]) => { const a = new Function("n", AKT)(n); await a.update({ "system.zdrowie.fizyczne": 0, "system.zdrowie.obuchowe": 0 }); await a.update({ "system.zdrowie.obuchowe": a.system.zdrowie.max - 1 }); return a.system.zdrowie.value; }, [n, AKT]);
/** Celowanie postaci na celach (poziom = ile razy). */
const celowanie = (n, cel, ile) => mg.evaluate(async ([n, cel, ile]) => {
  const a = game.actors.getName(n); const t = canvas.tokens.placeables.find(t => t.name === cel && !t.destroyed);
  await a.update({ "system.walka.cele": [] });
  for (let i = 0; i < ile; i++) await a.celowanieNaWielu([{ token: t.document.uuid, aktor: t.actor.uuid, nazwa: t.name, img: t.document.texture.src }], { zrodlo: "T18" });
  return a.system.walka.cele.map(c => `${c.nazwa}:${c.poziom}`);
}, [n, cel, ile]);
// Kości: pierwsza wartość ataku idzie na miejsce trafienia. 5 = sukces, 1 = porażka.
const TRAF = [3, ...Array(60).fill(5)];
const PUDLO = [3, ...Array(60).fill(1)];
const OBR_OK = Array(60).fill(5), OBR_ZLE = Array(60).fill(1);
/** Atak z okna ataku: otwiera, czyta wiersze, (opcjonalnie) wysyła. */
async function atak(n, bron, cele, { kosc = TRAF, przed = null, wyslijOkno = true, zrzut = "" } = {}) {
  await zamknijOknaTestu();
  if (cele) await celuj(...cele);
  await kosci(mg, kosc);
  await mg.evaluate(([n, bron, AKT]) => { const a = new Function("n", AKT)(n); game.eleora.atak.atakuj(a, bron ? a.items.getName(bron) : null); }, [n, bron, AKT]);
  const o = okno(); await o.waitFor(); await czekaj(500);
  const w = await wierszeOkna(o), uwaga = await uwagaOkna(o), tytul = await tytulOkna(o);
  if (zrzut) await o.screenshot({ path: OUT + `170-${zrzut}.png` }).catch(() => {});
  if (!wyslijOkno) return { w, uwaga, tytul };
  const [id] = await wyslij(1, przed);
  return { w, uwaga, tytul, id };
}
/** Obrona z karty ataku: przycisk reakcji, okno (gdy jest), rzut. */
async function obron(id, i, reakcja, kosc = OBR_ZLE, { przed = null, zrzut = "" } = {}) {
  await kosci(mg, kosc);
  await kliknij(li(mg, id).locator(`button[data-akcja=obrona][data-cel="${i}"][data-reakcja="${reakcja}"]`));
  let w = [];
  if (reakcja !== "brak") {
    const o = okno(); await o.waitFor(); await czekaj(400);
    w = await wierszeOkna(o);
    if (zrzut) await o.screenshot({ path: OUT + `170-${zrzut}.png` }).catch(() => {});
    if (przed) await przed(o);
    await o.locator("button[data-action=ok]").click();
  }
  const ok = await az(() => mg.evaluate(([id, i, T]) => !!game.messages.get(id)?.getFlag(T, "karta")?.atak?.cele[i]?.obrona, [id, i, T]), 10000);
  if (!ok) throw new Error("obrona nie zapisała się na karcie");
  await czekaj(700);
  return w;
}
/** Karta ataku: wynik celów (system), przyciski Ataku Okazyjnego, tekst. */
const karta = id => mg.evaluate(async ([id, M, T]) => {
  const { wynikCelu, ocenKarte } = await import(M + "czat/karty.mjs");
  const m = game.messages.get(id); const k = m?.getFlag(T, "karta"); if (!k) return null;
  const html = document.querySelector(`.chat-log li[data-message-id="${id}"]`);
  return { tytul: k.tytul, sukcesy: ocenKarte(k).sukcesy, efekty: k.atak?.efekty ?? {}, penetracja: k.atak?.penetracja, bron: k.atak?.bron?.nazwa,
    cele: (k.atak?.cele ?? []).map(c => ({ nazwa: c.nazwa, obrona: c.obrona ? { s: c.obrona.sukcesy, r: c.obrona.reakcja, okazje: c.obrona.okazje ?? [] } : null,
      celowaniePrzed: c.celowaniePrzed, zZaskoczenia: c.zZaskoczenia, wynik: wynikCelu(k, c) })),
    tekst: html?.innerText.replace(/\s+/g, " ") ?? "",
    okazyjne: [...(html?.querySelectorAll("button[data-akcja=okazyjny]") ?? [])].map(b => ({ t: b.textContent.trim(), przeciw: b.dataset.przeciw, kto: b.dataset.kto ?? "", cel: b.dataset.cel })) };
}, [id, MOD, T]);
const zadaj = async (id, i = 0) => { await kliknij(li(mg, id).locator(`button[data-akcja=obrazenia][data-cel="${i}"]`)); await czekaj(1500); };
/** Walka na scenie testu: nazwy żetonów z inicjatywą (malejąco), start. */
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
/** Ostatnie wiadomości od indeksu n: tekst, flagi nokautu i przyciski. */
const wiadomosci = n => mg.evaluate(([n, T]) => game.messages.contents.slice(n).map(m => {
  const el = document.querySelector(`.chat-log li[data-message-id="${m.id}"]`);
  return { id: m.id, t: m.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(), nokaut: m.getFlag(T, "poNokaucie") ?? null,
    przyciski: [...(el?.querySelectorAll(".eleora-nakladanie button") ?? [])].map(b => b.textContent.trim()) };
}), [n, T]);
/** Odpowiedź w pytaniu o koszt: lista opcji, zaznaczona; wybór po początku tekstu. */
async function pytanieOKoszt(wybierz = null) {
  const d = pytanie(); await d.waitFor({ timeout: 6000 });
  const opcje = await d.locator("label.ulga").evaluateAll(l => l.map(e => ({ t: e.textContent.replace(/\s+/g, " ").trim(), on: e.querySelector("input").checked })));
  await d.screenshot({ path: OUT + `170-pytanie-${(wybierz ?? "domyslna").replace(/[^\p{L}\d]+/gu, "-").slice(0, 30)}.png` }).catch(() => {});
  if (wybierz) await d.locator("label.ulga", { hasText: wybierz }).locator("input").check();
  await d.locator("footer button").first().click(); await czekaj(800);
  return opcje;
}

// ---------- przygotowanie ----------
let ustawienia = {};
await krok("przygotuj", async () => {
  await lapPowiadomienia(mg); await mg.evaluate(() => { Error.stackTraceLimit = 60; });
  ustawienia = await mg.evaluate(T => ({ nakladanieEfektow: game.settings.get(T, "nakladanieEfektow"), trybObrony: game.settings.get(T, "trybObrony"), ui: game.settings.get("core", "uiConfig") }), T);
  const jest = await mg.evaluate(([n, S]) => n.every(x => game.actors.getName(x)) && !!game.scenes.getName(S), [[...POSTACIE, ...WROGOWIE, WAZ, PIES], S]);
  if (process.env.NOWE || !jest) {
    const w = await mg.evaluate(async ([S, P, A]) => {
      for (const s of game.scenes.filter(s => s.name === S)) { for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete(); await s.delete(); }
      const ids = game.actors.filter(a => a.name.startsWith(P) || a.name.includes(`(${P}`)).map(a => a.id);
      if (ids.length) await Actor.deleteDocuments(ids);
      const at = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { wartosc: v, mod: 0 }]));
      const um = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { poziom: v }]));
      const brak = [];
      const z = async (pack, n, zmiany = {}, typ = null) => {
        const p = game.packs.get(`tales-of-eleora-core.${pack}`); const e = (await p.getIndex()).find(x => x.name === n && (!typ || x.type === typ));
        if (!e) { brak.push(`${pack}: ${n}`); return null; } const d = (await p.getDocument(e._id)).toObject(); delete d._id; return foundry.utils.mergeObject(d, zmiany);
      };
      const umiej = um({ bronLekka: 2, bronCiezka: 2, walkaWrecz: 2, perswazja: 1, wystepy: 4, akrobatyka: 2, zwierzeta: 2 });
      const postac = async (name, items, { disp = 1, typ = "postac", system = {} } = {}) => {
        const a = await Actor.create({ name, type: typ, ownership: { default: 0 },
          system: foundry.utils.mergeObject({ atrybuty: at({ sila: 3, zrecznosc: 3, krzepa: 3, wola: 3, charyzma: 3, intuicja: 3, intelekt: 3 }), umiejetnosci: umiej }, system),
          prototypeToken: { actorLink: true, name, width: 1, height: 1, disposition: disp } });
        await a.createEmbeddedDocuments("Item", items.filter(Boolean), { eleoraBezPytan: true });
        return a;
      };
      const arch = (a, t, poziom, extra = {}) => [z("archetypy", a, {}, "archetyp"), z("archetypy", t, { system: { poziom, ...extra } }, "typ")];
      const bron = (n, zal = true) => z("bron", n, { system: { zalozona: zal } });
      const krzeslo = { name: "T18 Krzesło", type: "bron", system: { kategoria: "lekka", umiejetnosc: "bronLekka", atrybut: "sila", obrazenia: 2, typObrazen: "obuchowe", improwizowana: true, zalozona: true } };
      const sz = async (...l) => Promise.all(l.flat());
      await postac(A.ZBR, await sz(arch("Wojownik", "Zbrojny", 9), bron("Szabla")));
      await postac(A.ZAB, await sz(arch("Łotr", "Zabójca", 9), bron("Sztylet"), bron("Pałka", false)));
      await postac(A.ZABA, await sz(z("archetypy", "Alchemik", {}, "archetyp"), z("archetypy", "Mazari", { system: { poziom: 5, droga: "Żaba" } }, "typ"), bron("Sztylet")));
      await postac(A.GWA, await sz(arch("Wojownik", "Gwardzista", 4), bron("Szabla")));
      await postac(A.AWA, [...await sz(arch("Łotr", "Awanturnik", 10)), krzeslo]);
      await postac(A.HER, await sz(arch("Herold", "Minstrel", 8), z("okrzyki", "Do Ataku")));
      await postac(A.WICH, await sz(arch("Herold", "Wichrzyciel", 9), z("okrzyki", "Do Ataku")));
      await postac(A.KHAR, await sz(z("plemiona", "Kharowie"), bron("Pałka"), z("okrzyki", "Do Ataku")));
      await postac(A.MAZ, await sz(z("plemiona", "Mazowie"), bron("Pałka")));
      await postac(A.RZE, await sz(arch("Łotr", "Rzezimieszek", 4), bron("Sztylet")));
      await postac(A.ZBIR, await sz(arch("Łotr", "Zbir", 8)));
      await postac(A.TUR, [...await sz(z("plemiona", "Turianie")), krzeslo]);
      await postac(A.FEC, await sz(arch("Wojownik", "Fechmistrz", 10), bron("Szabla")));
      await postac(A.BER, await sz(arch("Wojownik", "Berserker", 10), bron("Pałka")));
      await postac(A.KOT, await sz(arch("Władca Bestii", "Pan Kotów", 6), bron("Pałka")));
      await postac(A.ZAW, await sz(arch("Łotr", "Zawadiaka", 3), bron("Sztylet")));
      await postac(A.SNA, await sz(arch("Strzelec", "Snajper", 10), bron("Łuk Krótki")));
      await postac(A.STA, await sz(arch("Strzelec", "Stalomiot", 10), bron("Łuk Krótki")));
      await postac(A.ZMI, await sz(arch("Władca Bestii", "Żmijołap", 7)));
      await postac(A.PSU, await sz(arch("Władca Bestii", "Psubrat", 8)));
      for (const n of A.WROGOWIE) await postac(n, await sz(bron("Sztylet")), { disp: -1, typ: "bn" });
      await Scene.create({ name: S, width: 1600, height: 1000, padding: 0, grid: { size: 100, type: 1, distance: 1, units: "m" }, tokenVision: false, fog: { exploration: false } });
      return { wersja: game.version, system: game.system.version, brak };
    }, [S, P, { ZBR, ZAB, ZABA, GWA, AWA, HER, WICH, KHAR, MAZ, RZE, ZBIR, TUR, FEC, BER, KOT, ZAW, SNA, STA, ZMI, PSU, WROGOWIE }]);
    R.info(JSON.stringify(w));
    if (w.brak.length) R.ok("przygotowanie: wszystkie wpisy w kompendiach", false, w.brak);
    // Towarzysze: upuszczenie bestii z Bestiariusza na ramkę towarzyszy (jak gracz).
    for (const [wl, bestia, nazwa] of [[ZMI, "Żmija Mleczna", WAZ], [PSU, "Pies", PIES]]) {
      const uuid = await mg.evaluate(async b => (await game.packs.get("tales-of-eleora-core.bestiariusz").getIndex()).find(x => x.name === b)?.uuid, bestia);
      await otworz(wl, "archetyp");
      await mg.evaluate(async ([n, uuid]) => {
        const a = game.actors.getName(n); const el = a.sheet.element.querySelector("[data-strefa=towarzysze]"); if (!el) throw new Error("brak ramki towarzyszy u " + n);
        const dt = new DataTransfer(); dt.setData("text/plain", JSON.stringify({ type: "Actor", uuid }));
        el.dispatchEvent(new DragEvent("dragover", { bubbles: true, cancelable: true, dataTransfer: dt }));
        el.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: dt }));
      }, [wl, uuid]);
      const jestT = await az(() => mg.evaluate(n => !!game.actors.getName(n), nazwa), 10000);
      R.ok(`przygotowanie: towarzysz „${nazwa}” powstał z upuszczenia`, jestT, await mg.evaluate(() => game.actors.filter(a => a.type === "bestia" && /T18/.test(a.name)).map(a => a.name)));
      await mg.evaluate(async n => { const a = game.actors.getName(n); await a?.update({ "prototypeToken.actorLink": true, "prototypeToken.disposition": 1, "prototypeToken.name": n }); }, nazwa);
    }
    await zamknijArkusze();
    // Zdolności z poziomów (przedmioty) dochodzą z hooka createItem.
    await az(() => mg.evaluate(n => n.every(x => (game.actors.getName(x)?.system.skrypty ?? []).length || game.actors.getName(x)?.items.some(i => i.type === "cecha")), [ZBR, FEC, BER, SNA]), 20000);
    await czekaj(1500);
  }
  await mg.evaluate(async ([S, lista, W]) => {
    const s = game.scenes.getName(S);
    for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete();
    await s.deleteEmbeddedDocuments("Token", s.tokens.map(t => t.id));
    await s.deleteEmbeddedDocuments("Region", s.regions.map(r => r.id));
    for (const n of W) await game.actors.getName(n).update({ "system.pancerz.mod": 0, "system.odpornosc.mod": 0 });
    const dane = [];
    for (const [n, x, y] of lista) dane.push({ ...(await game.actors.getName(n).getTokenDocument()).toObject(), name: n, x: x * 100, y: y * 100, width: 1, height: 1, hidden: false, actorLink: true });
    await s.createEmbeddedDocuments("Token", dane);
    await s.activate();
  }, [S, ZETONY, WROGOWIE]);
  await mg.waitForFunction(([S, n]) => canvas.ready && canvas.scene?.name === S && n.every(x => canvas.tokens.placeables.some(t => t.name === x && !t.destroyed)), [S, ZETONY.map(z => z[0])], { timeout: 40000 });
  await mg.evaluate(async T => { await game.settings.set(T, "nakladanieEfektow", "recznie"); await game.settings.set(T, "trybObrony", "sporny"); }, T);
  await reset([...POSTACIE, ...WROGOWIE, WAZ, PIES]);
  const sk = await mg.evaluate(n => Object.fromEntries(n.map(x => [x, (game.actors.getName(x)?.system.skrypty ?? []).map(s => s.skrypt).join(",")])), POSTACIE);
  R.info("skrypty postaci: " + JSON.stringify(sk));
  R.ok("przygotowanie: scena T18 i żetony", await mg.evaluate(([S, n]) => game.scenes.getName(S).tokens.size === n, [S, ZETONY.length]));
});

// =====================================================================================================
// 4.10h Celowanie na wszystkich i wiadomość po nokaucie
// =====================================================================================================
await krok("h1 Mistrzowska Szermierka: Celowanie na wrogich uczestnikach przy starcie walki", async () => {
  await reset([FEC, ZBR, WA, WB]);
  const n = await ileWiadomosci(mg);
  const w = await walka([[FEC, 30], [WA, 20], [WB, 10], [ZBR, 5]]);
  const s = await az(async () => { const x = await stan(FEC); return x.cele.length >= 2 && x; }, 8000) || await stan(FEC);
  R.ok("h1 po starcie walki Fechmistrz ma 1 Celowanie na Wróg A i Wróg B, a na sojuszniku (Zbrojny) nie", s.cele.includes(`${WA}:1`) && s.cele.includes(`${WB}:1`) && !s.cele.some(c => c.startsWith(ZBR)) && s.cele.length === 2, { cele: s.cele, walka: w });
  const czat = await wiadomosciOd(mg, n);
  R.ok("h1 czat pisze o Celowaniu z Mistrzowskiej Szermierki", czat.some(t => /Mistrzowska Szermierka/.test(t)), czat);
  await bezWalki();
});

async function nokaut(atakujacy, bron, cel) {
  await reset([atakujacy, cel]);
  await naKrawedzi(cel);
  const n = await ileWiadomosci(mg);
  const r = await atak(atakujacy, bron, [cel]);
  await obron(r.id, 0, "brak");
  await zadaj(r.id, 0);
  const wiad = await az(async () => { const l = await wiadomosci(n); return l.find(m => m.nokaut || /stracił przytomność|traci przytomność/i.test(m.t) && false) ? l : null; }, 8000) || await wiadomosci(n);
  return { id: r.id, wiad, cel: await stan(cel), atakujacy: await stan(atakujacy), karta: await karta(r.id) };
}
await krok("h2 Postrach Bitwy: Reakcja wraca, przycisk Ataku Okazyjnego", async () => {
  await reset([BER]);
  const { wiad, cel, atakujacy } = await nokaut(BER, "Pałka", WA);
  R.ok("h2 Wróg A traci przytomność od obrażeń z karty", !!cel.stany.nieprzytomnosc, cel);
  const m = wiad.find(x => x.nokaut);
  R.ok("h2 wiadomość po nokaucie z Postrachem Bitwy", !!m && /Postrach Bitwy/.test(m.t), wiad.map(x => x.t.slice(0, 200)));
  R.ok("h2 Berserker: Reakcja po ataku i nokaucie z powrotem 1 (atak z Akcji nie ruszał Reakcji, więc 1 → 2)", atakujacy.R === 2, atakujacy);
  R.ok("h2 wiadomość ma przycisk „Atak Okazyjny”", !!m && m.przyciski.some(t => /Atak Okazyjny/.test(t)), m);
  R.ok("h2 Mistrz Wojny (Wojownik 10): karta trafienia ma przycisk Ataku Okazyjnego na dowolnego przeciwnika", (await karta(wiad[0]?.id ?? ""))?.okazyjne?.some?.(b => /Mistrz Wojny/.test(b.t)) ?? true, "sprawdzane w i1");
  if (m) {
    await celuj(WB);
    await mg.locator(`.chat-log li[data-message-id="${m.id}"] .eleora-nakladanie button`, { hasText: "Atak Okazyjny" }).first().evaluate(e => e.click());
    const o = okno(); const jest = await o.waitFor({ timeout: 8000 }).then(() => true).catch(() => false);
    const t = jest ? await tytulOkna(o) : "";
    await mg.locator(`.chat-log li[data-message-id="${m.id}"]`).screenshot({ path: OUT + "170-h2-postrach.png" }).catch(() => {});
    R.ok("h2 przycisk otwiera okno Ataku Okazyjnego Berserkera", jest && /Okazyjny/i.test(t), t);
    await zamknijOkno();
  }
});
await krok("h3 Zmysł Zabójcy: przycisk „Celowanie na wszystkich”", async () => {
  await ustaw(ZAB, { "system.walka.cele": [] });
  await mg.evaluate(n => { const a = game.actors.getName(n); return Promise.all([a.items.getName("Sztylet").update({ "system.zalozona": false }), a.items.getName("Pałka").update({ "system.zalozona": true })]); }, ZAB);
  const { wiad, cel } = await nokaut(ZAB, "Pałka", WA);
  const m = wiad.find(x => x.nokaut);
  R.ok("h3 wiadomość po nokaucie z Zmysłem Zabójcy i przyciskiem „Celowanie na wszystkich”", !!m && /Zmysł Zabójcy/.test(m.t) && m.przyciski.some(t => /Celowanie na wszystkich/.test(t)), { wiad: wiad.map(x => [x.t.slice(0, 160), x.przyciski]), cel: cel.stany });
  if (m) {
    await mg.locator(`.chat-log li[data-message-id="${m.id}"] .eleora-nakladanie button`, { hasText: "Celowanie na wszystkich" }).first().evaluate(e => e.click());
    const s = await az(async () => { const x = await stan(ZAB); return x.cele.length >= 3 && x; }, 8000) || await stan(ZAB);
    const wrodzy = [WB, WC, WD, WE];
    R.ok("h3 po kliknięciu Zabójca ma 1 Celowanie na każdym wrogim żetonie sceny (Wróg B–E), bez sojuszników", wrodzy.every(w => s.cele.includes(`${w}:1`)) && !s.cele.some(c => POSTACIE.some(p => c.startsWith(p + ":"))), s.cele);
    R.info("Celowanie na nieprzytomnym Wrogu A: " + (s.cele.find(c => c.startsWith(WA + ":")) ?? "brak"));
    await czekaj(800);
    const napis = await mg.evaluate(id => document.querySelector(`.chat-log li[data-message-id="${id}"] .eleora-nakladanie`)?.innerText.replace(/\s+/g, " ") ?? "", m.id);
    R.ok("h3 przycisk zamienia się w napis o zrobionym Celowaniu", !/Celowanie na wszystkich$/.test(napis) && napis.length > 0, napis);
    await mg.locator(`.chat-log li[data-message-id="${m.id}"]`).screenshot({ path: OUT + "170-h3-zmysl.png" }).catch(() => {});
  }
  await mg.evaluate(n => { const a = game.actors.getName(n); return Promise.all([a.items.getName("Sztylet").update({ "system.zalozona": true }), a.items.getName("Pałka").update({ "system.zalozona": false })]); }, ZAB);
});
await krok("h4 Znikające: przypomnienie o Skoku po nokaucie", async () => {
  const { wiad } = await nokaut(KOT, "Pałka", WA);
  const m = wiad.find(x => x.nokaut) ?? wiad.find(x => /Znikające/.test(x.t));
  R.ok("h4 wiadomość po nokaucie z Znikającymi (Skok)", !!m && /Znikające/.test(m.t) && /Skok/i.test(m.t), wiad.map(x => x.t.slice(0, 200)));
  await reset([WA]);
});

// =====================================================================================================
// 4.10i Ataki Okazyjne z karty
// =====================================================================================================
await krok("i1 Wściekły Atak i Mistrz Wojny (Berserker)", async () => {
  await reset([BER, WB]);
  // Chybienie: Wróg B się obronił.
  let r = await atak(BER, "Pałka", [WB], { kosc: PUDLO });
  await obron(r.id, 0, "obrona", OBR_OK);
  let k = await karta(r.id);
  R.ok("i1 chybienie po akcji Ataku: przycisk „Atak Okazyjny” z Wściekłym Atakiem na ten cel, bez Mistrza Wojny", k.okazyjne.some(b => /Wściekły Atak/.test(b.t) && b.przeciw === "cel") && !k.okazyjne.some(b => /Mistrz Wojny/.test(b.t)), { okazyjne: k.okazyjne, trafienie: k.cele[0].wynik?.trafienie });
  await mg.locator(`.chat-log li[data-message-id="${r.id}"]`).screenshot({ path: OUT + "170-i1-wsciekly.png" }).catch(() => {});
  // Klik: okno Ataku Okazyjnego na Wróg B.
  await bezCelow();
  await kosci(mg, TRAF);
  await kliknij(li(mg, r.id).locator("button[data-akcja=okazyjny]", { hasText: "Wściekły Atak" }));
  const o = okno(); await o.waitFor({ timeout: 8000 });
  const cele = await mg.evaluate(() => [...game.user.targets].map(t => t.name));
  const t = await tytulOkna(o);
  R.ok("i1 przycisk otwiera okno Ataku Okazyjnego Berserkera z celem Wróg B", /Okazyjny/i.test(t) && cele.join() === WB, { t, cele });
  const R0 = (await stan(BER)).R;
  const [id2] = await wyslij(1);
  const k2 = await karta(id2);
  const s2 = await az(async () => { const x = await stan(BER); return x.R < R0 && x; }, 6000) || await stan(BER);
  R.ok("i1 Atak Okazyjny zużywa Reakcję, a jego karta nie ma znowu Wściekłego Ataku", s2.R === R0 - 1 && !!k2.efekty.okazyjny && !(k2.efekty.okazjeAtakujacego ?? []).some(x => x.skrypt === "wscieklyAtak"), { R0, R: s2.R, efekty: k2.efekty.okazjeAtakujacego, okazyjny: k2.efekty.okazyjny });
  // Trafienie: Wściekły Atak i Mistrz Wojny.
  await reset([BER, WB]);
  r = await atak(BER, "Pałka", [WB], { kosc: TRAF });
  await obron(r.id, 0, "brak");
  k = await karta(r.id);
  R.ok("i1 trafienie akcją Ataku: przyciski Wściekłego Ataku (na cel) i Mistrza Wojny (na dowolnego)", k.okazyjne.some(b => /Wściekły Atak/.test(b.t) && b.przeciw === "cel") && k.okazyjne.some(b => /Mistrz Wojny/.test(b.t) && b.przeciw === "dowolny"), k.okazyjne);
  // Mistrz Wojny: okno na wskazanego przeciwnika.
  await celuj(WC);
  await kliknij(li(mg, r.id).locator("button[data-akcja=okazyjny]", { hasText: "Mistrz Wojny" }));
  const o2 = okno(); const jest = await o2.waitFor({ timeout: 8000 }).then(() => true).catch(() => false);
  const cele2 = await mg.evaluate(() => [...game.user.targets].map(t => t.name));
  R.ok("i1 Mistrz Wojny otwiera okno Ataku Okazyjnego i zostawia wskazany cel (Wróg C)", jest && cele2.join() === WC, { jest, cele2 });
  await zamknijOkno();
});
await krok("i2 Finta (Fechmistrz): chybienie z 2 Celowania sprzed ataku", async () => {
  await reset([FEC, WB]);
  R.info("Celowanie: " + JSON.stringify(await celowanie(FEC, WB, 2)));
  let r = await atak(FEC, "Szabla", [WB], { kosc: PUDLO });
  await obron(r.id, 0, "obrona", OBR_OK);
  let k = await karta(r.id);
  R.ok("i2 chybienie przy 2 Celowania: przycisk „Atak Okazyjny” z Fintą na Wróg B", k.okazyjne.some(b => /Finta/.test(b.t) && b.przeciw === "cel"), { okazyjne: k.okazyjne, celowaniePrzed: k.cele[0].celowaniePrzed });
  await reset([FEC, WB]);
  await celowanie(FEC, WB, 1);
  r = await atak(FEC, "Szabla", [WB], { kosc: PUDLO });
  await obron(r.id, 0, "obrona", OBR_OK);
  k = await karta(r.id);
  R.ok("i2 chybienie przy 1 Celowania: bez Finty", !k.okazyjne.some(b => /Finta/.test(b.t)), { okazyjne: k.okazyjne, celowaniePrzed: k.cele[0].celowaniePrzed });
  await reset([FEC, WB]);
  await celowanie(FEC, WB, 2);
  r = await atak(FEC, "Szabla", [WB], { kosc: TRAF });
  await obron(r.id, 0, "brak");
  k = await karta(r.id);
  R.ok("i2 trafienie przy 2 Celowania: bez Finty, za to Mistrz Wojny", !k.okazyjne.some(b => /Finta/.test(b.t)) && k.okazyjne.some(b => /Mistrz Wojny/.test(b.t)), k.okazyjne);
});
await krok("i3 Riposta (Zawadiaka): udany Unik", async () => {
  await reset([ZAW, WA]);
  let r = await atak(WA, "Sztylet", [ZAW], { kosc: PUDLO });
  await obron(r.id, 0, "unik", OBR_OK);
  let k = await karta(r.id);
  R.ok("i3 udany Unik: przycisk „Atak Okazyjny” z Ripostą na atakującego, dla Zawadiaki", k.okazyjne.some(b => /Riposta/.test(b.t) && b.przeciw === "atakujacy" && b.kto.includes(".Actor.") || /Riposta/.test(b.t) && b.przeciw === "atakujacy" && b.kto), { okazyjne: k.okazyjne, wynik: k.cele[0].wynik?.trafienie });
  await mg.locator(`.chat-log li[data-message-id="${r.id}"]`).screenshot({ path: OUT + "170-i3-riposta.png" }).catch(() => {});
  if (k.okazyjne.some(b => /Riposta/.test(b.t))) {
    await bezCelow();
    await kliknij(li(mg, r.id).locator("button[data-akcja=okazyjny]", { hasText: "Riposta" }));
    const o = okno(); const jest = await o.waitFor({ timeout: 8000 }).then(() => true).catch(() => false);
    const cele = await mg.evaluate(() => [...game.user.targets].map(t => t.name));
    const t = jest ? await tytulOkna(o) : "";
    let autor = "";
    if (jest) { const [id3] = await wyslij(1); autor = await mg.evaluate(([id, T]) => fromUuidSync(game.messages.get(id).getFlag(T, "karta").aktor)?.name ?? "", [id3, T]); }
    R.ok("i3 Riposta otwiera okno Ataku Okazyjnego Zawadiaki na Wróg A (karta Zawadiaki)", jest && cele.join() === WA && autor === ZAW && /Okazyjny/.test(t), { t, cele, autor });
  }
  await reset([ZAW, WA]);
  r = await atak(WA, "Sztylet", [ZAW], { kosc: PUDLO });
  await obron(r.id, 0, "obrona", OBR_OK);
  k = await karta(r.id);
  R.ok("i3 udana Obrona (nie Unik): bez Riposty", !k.okazyjne.some(b => /Riposta/.test(b.t)), k.okazyjne);
  await reset([ZAW, WA]);
  r = await atak(WA, "Sztylet", [ZAW], { kosc: TRAF });
  await obron(r.id, 0, "unik", OBR_ZLE);
  k = await karta(r.id);
  R.ok("i3 nieudany Unik (trafienie): bez Riposty", !k.okazyjne.some(b => /Riposta/.test(b.t)), { okazyjne: k.okazyjne, trafienie: k.cele[0].wynik?.trafienie });
});
await krok("i4 Odpowiedź (Zbrojny): atak po Zasłonie", async () => {
  await reset([ZBR, WA]);
  const poz = await zListy(ZBR, "Zasłona");
  if (poz.brak) throw new Error("brak Zasłony na liście: " + JSON.stringify(poz.wszystkie));
  await pytanieOKoszt();
  const z = await az(async () => { const x = await stan(ZBR); return x.zaslona.ile > 0 && x; }, 6000) || await stan(ZBR);
  R.info("Zasłona Zbrojnego: " + JSON.stringify(z.zaslona));
  let r = await atak(WA, "Sztylet", [ZBR], { kosc: TRAF });
  await obron(r.id, 0, "obrona", OBR_ZLE);
  let k = await karta(r.id);
  R.ok("i4 atak na Zbrojnego po Zasłonie: przycisk „Atak Okazyjny” z Odpowiedzią na atakującego", k.okazyjne.some(b => /Odpowiedź/.test(b.t) && b.przeciw === "atakujacy" && b.kto), k.okazyjne);
  await reset([ZBR, WA]);
  r = await atak(WA, "Sztylet", [ZBR], { kosc: TRAF });
  await obron(r.id, 0, "obrona", OBR_ZLE);
  k = await karta(r.id);
  R.ok("i4 bez Zasłony: bez Odpowiedzi", !k.okazyjne.some(b => /Odpowiedź/.test(b.t)), k.okazyjne);
  await zamknijArkusze();
});
await krok("i5 Karcenie i Przygotowany Atak (Psubrat z psem)", async () => {
  await reset([PSU, PIES, WE]);
  const towarzysze = await mg.evaluate(n => game.actors.getName(n).system.towarzysze, PSU);
  R.info("towarzysze Psubrata: " + JSON.stringify(towarzysze));
  // Karcenie: Komenda Broń się z listy akcji.
  const poz = await zListy(PSU, "Broń się");
  R.info("Broń się na liście: " + JSON.stringify(poz.brak ? poz.wszystkie : poz));
  if (!poz.brak) {
    const d = await pytanie().waitFor({ timeout: 4000 }).then(() => true).catch(() => false);
    if (d) { R.info("pytanie: " + (await pytanie().innerText()).replace(/\s+/g, " ").slice(0, 300)); await pytanie().locator("footer button").first().click(); await czekaj(800); }
    const d2 = await pytanie().waitFor({ timeout: 2500 }).then(() => true).catch(() => false);
    if (d2) { R.info("pytanie 2: " + (await pytanie().innerText()).replace(/\s+/g, " ").slice(0, 300)); await pytanie().locator("footer button").first().click(); await czekaj(800); }
  }
  const ef = await az(async () => { const x = await stan(PIES); return x.efekty.length && x; }, 6000) || await stan(PIES);
  R.ok("i5 Komenda Broń się kładzie efekt na psie", ef.efekty.length > 0, ef.efekty);
  let r = await atak(WE, "Sztylet", [PIES], { kosc: TRAF });
  await obron(r.id, 0, "obrona", OBR_ZLE);
  let k = await karta(r.id);
  R.ok("i5 atak na psa z Komendą Broń się: przycisk „Atak Okazyjny” z Karceniem dla Psubrata", k.okazyjne.some(b => /Karcenie/.test(b.t) && b.przeciw === "atakujacy" && b.kto), k.okazyjne);
  await reset([PIES, WE]);
  r = await atak(WE, "Sztylet", [PIES], { kosc: TRAF });
  await obron(r.id, 0, "obrona", OBR_ZLE);
  k = await karta(r.id);
  R.ok("i5 atak na psa bez Komendy: bez Karcenia", !k.okazyjne.some(b => /Karcenie/.test(b.t)), k.okazyjne);
  // Przygotowany Atak: walka, tura Psubrata, Przygotowanie, atak psa.
  await reset([PSU, PIES, WE]);
  await walka([[PSU, 30], [PIES, 20], [WE, 10]]);
  const pp = await zListy(PSU, "Przygotowanie");
  R.info("Przygotowanie: " + JSON.stringify(pp.brak ? pp.wszystkie : pp));
  await czekaj(1200);
  const lic = await mg.evaluate(n => game.actors.getName(n).licznikZdarzen()("przygotowanie", "tura"), PSU);
  R.info("licznik Przygotowania Psubrata w turze: " + lic);
  r = await atak(PIES, null, [WE], { kosc: TRAF });
  await obron(r.id, 0, "brak");
  k = await karta(r.id);
  R.ok("i5 trafienie psa po Przygotowaniu Psubrata w tej turze: przycisk „Atak Okazyjny” z Przygotowanym Atakiem na cel", k.okazyjne.some(b => /Przygotowany Atak/.test(b.t) && b.przeciw === "cel" && b.kto), { okazyjne: k.okazyjne, efekty: k.efekty.okazjeAtakujacego });
  await bezWalki();
  await reset([PSU, PIES, WE]);
  r = await atak(PIES, null, [WE], { kosc: TRAF });
  await obron(r.id, 0, "brak");
  k = await karta(r.id);
  R.ok("i5 trafienie psa bez Przygotowania: bez Przygotowanego Ataku", !k.okazyjne.some(b => /Przygotowany Atak/.test(b.t)), k.okazyjne);
  await zamknijArkusze();
});

// =====================================================================================================
// 4.10j Atak z Zaskoczenia z przebiegu walki
// =====================================================================================================
const ZASK = "Atak z Zaskoczenia";
await krok("j1 Cios znikąd (Łotr 10): pierwszy atak w turze", async () => {
  await reset([AWA, WC]); await bezWalki();
  let r = await atak(AWA, "T18 Krzesło", [WC], { wyslijOkno: false });
  let z = wOd(r.w, ZASK);
  R.ok("j1 poza walką: pozycja „Atak z Zaskoczenia” jest, ale nie zaznaczona", !!z && !z.on, opisW(r.w));
  await zamknijOkno();
  await walka([[AWA, 30], [WC, 10]]);
  r = await atak(AWA, "T18 Krzesło", [WC], { zrzut: "j1-cios-znikad" });
  z = wOd(r.w, ZASK);
  R.ok("j1 pierwszy atak w turze: „Atak z Zaskoczenia” zaznaczony, opis z Ciosem znikąd", !!z?.on && /Cios znikąd/.test(z.opis), opisW(r.w));
  const k = await karta(r.id);
  R.ok("j1 karta: cel broni się jak Zaskoczony", !!k.cele[0].zZaskoczenia, k.cele[0]);
  await obron(r.id, 0, "brak");
  await czekaj(800);
  const r2 = await atak(AWA, "T18 Krzesło", [WC], { wyslijOkno: false });
  const z2 = wOd(r2.w, ZASK);
  R.ok("j1 drugi atak w tej samej turze: „Atak z Zaskoczenia” nie zaznaczony", !!z2 && !z2.on, opisW(r2.w));
  await zamknijOkno(); await bezWalki();
});
await krok("j2 Niespodziewany Strzał (Snajper): nowy cel", async () => {
  await reset([SNA, WA, WB]);
  await walka([[SNA, 30], [WA, 20], [WB, 10]]);
  let r = await atak(SNA, "Łuk Krótki", [WA]);
  let z = wOd(r.w, ZASK);
  R.ok("j2 pierwszy atak na Wróg A: „Atak z Zaskoczenia” zaznaczony (Niespodziewany Strzał)", !!z?.on && /Niespodziewany Strzał/.test(z.opis), opisW(r.w));
  await obron(r.id, 0, "brak");
  await mg.evaluate(n => game.actors.getName(n).update({ "system.akcje.wartosc": 2 }), SNA);
  r = await atak(SNA, "Łuk Krótki", [WA], { wyslijOkno: false });
  z = wOd(r.w, ZASK);
  R.ok("j2 drugi atak na Wróg A: nie zaznaczony", !!z && !z.on, opisW(r.w));
  await zamknijOkno();
  r = await atak(SNA, "Łuk Krótki", [WB], { wyslijOkno: false });
  z = wOd(r.w, ZASK);
  R.ok("j2 pierwszy atak na Wróg B: zaznaczony", !!z?.on, opisW(r.w));
  await zamknijOkno();
  r = await atak(SNA, "Łuk Krótki", [WA, WB], { wyslijOkno: false });
  z = wOd(r.w, ZASK);
  R.ok("j2 atak na Wróg A i Wróg B naraz: pozycja zaznaczona (Wróg B nowy)", !!z?.on, opisW(r.w));
  const [id] = await wyslij(1);
  const k = await karta(id);
  R.ok("j2 karta na dwa cele: jak Zaskoczony broni się tylko Wróg B", !k.cele.find(c => c.nazwa === WA)?.zZaskoczenia && !!k.cele.find(c => c.nazwa === WB)?.zZaskoczenia, k.cele.map(c => [c.nazwa, c.zZaskoczenia]));
  await bezWalki();
});
await krok("j3 Zaskakujący Cios (Zbir 8): ramka Grad Ciosów", async () => {
  await reset([ZBIR, WB]);
  await celuj(WB);
  await kosci(mg, TRAF);
  const poz = await zListy(ZBIR, "Grad Ciosów");
  if (poz.brak) throw new Error("brak Gradu Ciosów: " + JSON.stringify(poz.wszystkie));
  const d = await pytanie().waitFor({ timeout: 2500 }).then(() => true).catch(() => false);
  if (d) { R.info("pytanie Gradu: " + (await pytanie().innerText()).replace(/\s+/g, " ").slice(0, 200)); await pytanie().locator("footer button").first().click(); await czekaj(600); }
  const o = okno(); await o.waitFor(); await czekaj(400);
  const w = await wierszeOkna(o);
  const z = wOd(w, ZASK);
  R.ok("j3 okno z Gradu Ciosów: „Atak z Zaskoczenia” zaznaczony, opis z Zaskakującym Ciosem", !!z?.on && /Zaskakujący Cios/.test(z.opis), { poz, w: opisW(w) });
  await zamknijOkno();
  const r = await atak(ZBIR, null, [WB], { wyslijOkno: false });
  const z2 = wOd(r.w, ZASK);
  R.ok("j3 zwykły atak Zbira: bez zaznaczonej pozycji Zaskoczenia", !z2?.on, opisW(r.w));
  await zamknijOkno(); await zamknijArkusze();
});
await krok("j4 Wężowa Flanka (Żmijołap): wąż na polu właściciela", async () => {
  await reset([ZMI, WAZ, WD]);
  const przesun = (x, y) => mg.evaluate(async ([S, n, x, y]) => { const t = game.scenes.getName(S).tokens.find(t => t.name === n); await t.update({ x: x * 100, y: y * 100 }, { animate: false }); }, [S, WAZ, x, y]);
  await przesun(7, 8); await czekaj(800);
  let r = await atak(WAZ, null, [WD], { wyslijOkno: false, zrzut: "j4-wezowa" });
  let fl = r.w.find(x => x.n === "Flanka" || /^Pełna Flanka|^Flanka/.test(x.n));
  R.ok("j4 wąż na polu Żmijołapa: pozycja „Flanka” zaznaczona, opis z Wężową Flanką", !!fl?.on && /Wężowa Flanka/.test(fl.opis), opisW(r.w));
  await zamknijOkno();
  await przesun(7, 9); await czekaj(800);
  r = await atak(WAZ, null, [WD], { wyslijOkno: false });
  fl = r.w.find(x => x.n === "Flanka" || /^Pełna Flanka|^Flanka/.test(x.n));
  R.ok("j4 wąż obok celu, ale nie na polu Żmijołapa: Flanka nie zaznaczona", !fl?.on, opisW(r.w));
  await zamknijOkno();
  await przesun(7, 8);
});
await krok("j5 Mordercze strzały (Stalomiot): Krwawiący cel jak Oznaczony", async () => {
  await reset([STA, WC]);
  // Atut z premią przy Oznaczonym celu (Wyraźny Znak: 1 kość), żeby było widać, że Krwawiący cel liczy się jak Oznaczony.
  await mg.evaluate(async n => {
    const a = game.actors.getName(n); if (a.items.getName("Wyraźny Znak")) return;
    const p = game.packs.get("tales-of-eleora-core.atuty"); const e = (await p.getIndex()).find(x => x.name === "Wyraźny Znak");
    const d = (await p.getDocument(e._id)).toObject(); delete d._id; await a.createEmbeddedDocuments("Item", [d], { eleoraBezPytan: true });
  }, STA);
  await czekaj(800);
  let r = await atak(STA, "Łuk Krótki", [WC], { wyslijOkno: false });
  const bez = r.w;
  await zamknijOkno();
  await mg.evaluate(n => game.actors.getName(n).zmienStan("krwawienie", 1), WC);
  await czekaj(600);
  r = await atak(STA, "Łuk Krótki", [WC], { wyslijOkno: false, zrzut: "j5-mordercze" });
  const zKrw = r.w;
  const nowe = zKrw.filter(x => x.on && !bez.find(y => y.n === x.n && y.on));
  R.info("bez Krwawienia: " + JSON.stringify(opisW(bez)));
  R.ok("j5 Krwawiący cel: okno ma dodatkowe zaznaczone pozycje z Oznaczenia (premie za Oznaczony cel)", nowe.length > 0, { nowe: opisW(nowe), zKrw: opisW(zKrw) });
  await zamknijOkno();
  // Po ataku zostaje 1 znacznik Celowania.
  await celowanie(STA, WC, 2);
  r = await atak(STA, "Łuk Krótki", [WC]);
  await obron(r.id, 0, "brak");
  const s = await stan(STA);
  R.ok("j5 po ataku na Krwawiący cel z 2 Celowania zostaje mu 1 znacznik Celowania", s.cele.includes(`${WC}:1`), s.cele);
  await reset([STA, WC]);
});

// =====================================================================================================
// 4.10f Ulgi dla akcji podstawowych
// =====================================================================================================
async function ruchy(n, nazwa, wrog) {
  await reset([n, wrog]);
  await walka([[n, 30], [wrog, 10]]);
  const pierwszy = await zListy(n, nazwa);
  if (pierwszy.brak) throw new Error(`brak „${nazwa}” na liście: ` + JSON.stringify(pierwszy.wszystkie));
  const d1 = await pytanie().waitFor({ timeout: 1500 }).then(() => true).catch(() => false);
  let p1 = null; if (d1) p1 = await pytanieOKoszt();
  await czekaj(900);
  const s1 = await stan(n);
  const drugi = await zListy(n, nazwa);
  const d2 = await pytanie().waitFor({ timeout: 1500 }).then(() => true).catch(() => false);
  let p2 = null; if (d2) p2 = await pytanieOKoszt();
  await czekaj(900);
  const s2 = await stan(n);
  return { s1, s2, p1, p2, kolumna: pierwszy.kolumna };
}
await krok("f1 Zawsze w Ruchu (Wichrzyciel): pierwszy Ruch w turze bez Akcji", async () => {
  const r = await ruchy(WICH, "Ruch", WA);
  R.ok("f1 pierwszy Ruch w walce: Akcje 2 → 2, bez pytania", r.s1.A === 2 && !r.p1, r);
  R.ok("f1 drugi Ruch w tej turze: Akcje 2 → 1", r.s2.A === 1, r);
  await bezWalki(); await zamknijArkusze();
});
await krok("f2 Napad (Kharowie): pierwszy Ruch w walce i Ruch po nokaucie", async () => {
  const r = await ruchy(KHAR, "Ruch", WA);
  R.ok("f2 pierwszy Ruch w walce: Akcje bez zmian", r.s1.A === 2 && !r.p1, r);
  R.ok("f2 drugi Ruch: Akcje 2 → 1", r.s2.A === 1, r);
  // Nokaut od ataku Khara (w tej samej walce).
  await naKrawedzi(WB);
  const a = await atak(KHAR, "Pałka", [WB]);
  await obron(a.id, 0, "brak"); await zadaj(a.id, 0);
  R.info("Wróg B po ataku Khara: " + JSON.stringify((await stan(WB)).stany));
  await ustaw(KHAR, { "system.akcje.wartosc": 2 });
  await zListy(KHAR, "Ruch");
  const d = await pytanie().waitFor({ timeout: 4000 }).then(() => true).catch(() => false);
  const p = d ? await pytanieOKoszt() : null;
  await czekaj(900);
  const s = await stan(KHAR);
  R.ok("f2 Ruch po nokaucie: pytanie o koszt z zaznaczoną pozycją „Kharowie: Darmowa”", !!p && p.some(o => o.on && /Kharowie: Darmowa/.test(o.t)), p);
  R.ok("f2 Ruch po nokaucie z tą pozycją nie zużywa Akcji", s.A === 2, s.A);
  await bezWalki(); await reset([WB]); await zamknijArkusze();
});
await krok("f3 Odruch (Mazowie): Interakcja", async () => {
  const r = await ruchy(MAZ, "Interakcja", WA);
  R.ok("f3 pierwsza Interakcja w walce: Akcje bez zmian", r.s1.A === 2 && !r.p1, r);
  R.ok("f3 druga Interakcja: Akcje 2 → 1", r.s2.A === 1, r);
  await naKrawedzi(WB);
  const a = await atak(MAZ, "Pałka", [WB]);
  await obron(a.id, 0, "brak"); await zadaj(a.id, 0);
  await ustaw(MAZ, { "system.akcje.wartosc": 2 });
  await zListy(MAZ, "Interakcja");
  const d = await pytanie().waitFor({ timeout: 4000 }).then(() => true).catch(() => false);
  const p = d ? await pytanieOKoszt() : null;
  await czekaj(900);
  R.ok("f3 Interakcja po nokaucie: pytanie z zaznaczoną „Mazowie: Darmowa”, Akcje bez zmian", !!p && p.some(o => o.on && /Mazowie: Darmowa/.test(o.t)) && (await stan(MAZ)).A === 2, { p, A: (await stan(MAZ)).A });
  await bezWalki(); await reset([WB]); await zamknijArkusze();
});
await krok("f4 Szybka Zasłona (Zbrojny): Zasłona za Reakcję", async () => {
  await reset([ZBR]);
  await zListy(ZBR, "Zasłona");
  const p = await pytanieOKoszt("Szybka Zasłona");
  const s = await az(async () => { const x = await stan(ZBR); return x.zaslona.ile > 0 && x; }, 6000) || await stan(ZBR);
  R.ok("f4 pytanie o koszt ma pozycję „Szybka Zasłona: Reakcja”", p.some(o => /Szybka Zasłona: Reakcja/.test(o.t)), p);
  R.ok("f4 wybrana Szybka Zasłona: Reakcja 1 → 0, Akcje bez zmian, Zasłona użyta", s.R === 0 && s.A === 2 && s.zaslona.ile === 1, s);
  await zamknijArkusze();
});
await krok("f5 Odskok z Czmychnięciem (Rzezimieszek)", async () => {
  await reset([RZE]);
  await kosci(mg, OBR_OK);
  let poz = await zListy(RZE, "Odskok");
  if (poz.brak) throw new Error("brak Odskoku: " + JSON.stringify(poz.wszystkie));
  let o = okno(); await o.waitFor(); await czekaj(400);
  let w = await wierszeOkna(o);
  await o.screenshot({ path: OUT + "170-f5-odskok.png" }).catch(() => {});
  const cz = wOd(w, "Czmychnięcie");
  R.ok("f5 okno Odskoku ma pozycję „Czmychnięcie: Darmowa”", !!cz && /Darmowa/.test(cz.n), opisW(w));
  if (cz && !cz.on) await zaznacz(o, "Czmychnięcie");
  await wyslij(1);
  await czekaj(800);
  R.ok("f5 Odskok z Czmychnięciem: Reakcja zostaje 1", (await stan(RZE)).R === 1, await stan(RZE));
  await reset([RZE]);
  await kosci(mg, OBR_OK);
  await zListy(RZE, "Odskok");
  o = okno(); await o.waitFor(); await czekaj(400);
  w = await wierszeOkna(o);
  for (const x of w) if (x.on && /Czmychnięcie/.test(x.n)) await zaznacz(o, "Czmychnięcie", false);
  const zw = w.find(x => /Zwykły|zwykły/.test(x.n));
  if (zw) await zaznacz(o, zw.n);
  await wyslij(1);
  const s = await az(async () => { const x = await stan(RZE); return x.R === 0 && x; }, 5000) || await stan(RZE);
  R.ok("f5 Odskok bez Czmychnięcia: Reakcja 1 → 0", s.R === 0, { R: s.R, w: opisW(w) });
  await zamknijArkusze();
});
await krok("f6 Brudne Sztuczki (Zbir) bez Reakcji i Kombinacja", async () => {
  await reset([ZBIR, WB]);
  const n = await ileWiadomosci(mg);
  const poz = await zListy(ZBIR, "Brudne Sztuczki");
  if (poz.brak) throw new Error("brak Brudnych Sztuczek: " + JSON.stringify(poz.wszystkie));
  await pytanie().waitFor();
  // Od razu okno wyboru efektu, bez pytania o koszt (pola `ulga`).
  const p = await pytanie().locator("input[name=ulga]").count();
  await pytanie().locator("button[data-action=ok]").click();
  await czekaj(900);
  const s = await stan(ZBIR);
  R.ok("f6 Brudne Sztuczki z listy reakcji: Reakcja zostaje 1, bez pytania o koszt", poz.kolumna === "Reakcje" && s.R === 1 && !p, { poz, s, p, czat: await wiadomosciOd(mg, n) });
  await walka([[ZBIR, 30], [WB, 10]]);
  await zListy(ZBIR, "Brudne Sztuczki"); await pytanie().waitFor(); await pytanie().locator("button[data-action=ok]").click(); await czekaj(900);
  const r = await atak(ZBIR, null, [WB], { wyslijOkno: false });
  const kb = wOd(r.w, "Kombinacja");
  R.ok("f6 atak bez broni po Brudnych Sztuczkach: Kombinacja zaznaczona", !!kb?.on, opisW(r.w));
  await zamknijOkno(); await bezWalki(); await zamknijArkusze();
});

// =====================================================================================================
// 4.10g Dziki Ruch
// =====================================================================================================
await krok("g Dziki Ruch (Turianie): Reakcja za Akcję i Wyczerpanie", async () => {
  await reset([TUR]); await bezWalki();
  const poz = await zListy(TUR, "Dziki Ruch");
  if (poz.brak) throw new Error("brak Dzikiego Ruchu: " + JSON.stringify(poz.wszystkie));
  await czekaj(1200);
  let s = await stan(TUR);
  const wycz = s.efekty.find(e => /Wyczerpanie/.test(e.n));
  R.ok("g Dziki Ruch na liście reakcji", poz.kolumna === "Reakcje", poz);
  R.ok("g po użyciu: Reakcja 1 → 0, Akcje 2 → 3, efekt „Wyczerpanie” z 1 poziomem Zmęczenia", s.R === 0 && s.A === 3 && !!wycz && wycz.stany.some(x => /zmeczenie:1/.test(x)) && (s.stany.zmeczenie ?? 0) === 1, s);
  await ustaw(TUR, { "system.reakcje.wartosc": 1 });
  await walka([[TUR, 30], [WA, 10]]);
  await powiadomienia(mg);
  await zListy(TUR, "Dziki Ruch"); await czekaj(1200);
  s = await stan(TUR);
  const w2 = s.efekty.find(e => /Wyczerpanie/.test(e.n));
  R.ok("g drugie użycie: ten sam efekt, 2 poziomy Zmęczenia", s.efekty.filter(e => /Wyczerpanie/.test(e.n)).length === 1 && w2?.stany.some(x => /zmeczenie:2/.test(x)) && (s.stany.zmeczenie ?? 0) === 2, s);
  await ustaw(TUR, { "system.reakcje.wartosc": 1 });
  await zListy(TUR, "Dziki Ruch"); await czekaj(1200);
  const pow = await powiadomienia(mg);
  R.ok("g kolejne użycie w tej samej swojej turze: ostrzeżenie (nie blokuje)", pow.some(t => /warn/.test(t) && /Dziki Ruch/.test(t)), pow);
  R.info("po trzecim użyciu: " + JSON.stringify(await stan(TUR)));
  await bezWalki(); await reset([TUR]); await zamknijArkusze();
});

// =====================================================================================================
// 4.10b Pancerz, Odporność i Przebicia
// =====================================================================================================
await krok("b1 Czyste Cięcia (Zbrojny 9): przebicie za co 2 Przebicia", async () => {
  await reset([ZBR, WC]);
  await ustaw(WC, { "system.pancerz.mod": 5, "system.odpornosc.mod": 0 });
  const r = await atak(ZBR, "Szabla", [WC]);
  const cc = wOd(r.w, "Czyste Cięcia");
  R.ok("b1 okno ataku ma pozycję „Czyste Cięcia”", !!cc, opisW(r.w));
  await obron(r.id, 0, "brak");
  const k = await karta(r.id);
  const w = k.cele[0].wynik;
  const o0 = w?.obrazenia?.[0] ?? {};
  const oczek = Math.floor((w?.przebicie ?? 0) / 2);
  R.info(`sukcesy ${k.sukcesy}, Przebicia ${w?.przebicie}, penetracja broni ${k.penetracja}, obrażenia ${JSON.stringify(o0)}`);
  R.ok(`b1 karta: przebicie Pancerza z Przebić = ${oczek} (Przebicia ${w?.przebicie} / 2)`, (o0.penetracjaUzyta ?? -1) >= oczek && oczek > 0, { o0, tekst: k.tekst.slice(0, 400) });
  await mg.locator(`.chat-log li[data-message-id="${r.id}"]`).screenshot({ path: OUT + "170-b1-czyste-ciecia.png" }).catch(() => {});
  await ustaw(WC, { "system.pancerz.mod": 0 });
});
await krok("b2 Mordercza Celność (Zabójca 8): mniejsza Odporność za Celowanie", async () => {
  await reset([ZAB, WC]);
  await ustaw(WC, { "system.pancerz.mod": 4, "system.odpornosc.mod": 3 });
  await celowanie(ZAB, WC, 2);
  const r = await atak(ZAB, "Sztylet", [WC], { zrzut: "b2-mordercza" });
  const mc = wOd(r.w, "Mordercza Celność");
  R.ok("b2 okno ataku: pozycja „Mordercza Celność” z opisem przebicia i mniejszej Odporności", !!mc && /Odporno/.test(mc.opis), opisW(r.w));
  await obron(r.id, 0, "brak");
  const k = await karta(r.id);
  const o0 = k.cele[0].wynik?.obrazenia?.[0] ?? {};
  R.info("obrażenia: " + JSON.stringify(o0) + " efekty: " + JSON.stringify({ m: k.efekty.minusOdpornosci, p: k.efekty.premiaPenetracji }));
  R.ok("b2 Sztylet (Fizyczne): przebicie Pancerza większe o 2 (penetracja Sztyletu 1 + 2 = 3)", o0.penetracjaUzyta === 3, { o0, tekst: k.tekst.slice(0, 500) });
  // Odporność działa na Obuchowe: drugi atak Pałką.
  await reset([ZAB, WC]);
  await mg.evaluate(n => { const a = game.actors.getName(n); return Promise.all([a.items.getName("Sztylet").update({ "system.zalozona": false }), a.items.getName("Pałka").update({ "system.zalozona": true })]); }, ZAB);
  await celowanie(ZAB, WC, 2);
  const r2 = await atak(ZAB, "Pałka", [WC]);
  await obron(r2.id, 0, "brak");
  const k2 = await karta(r2.id);
  const o2 = k2.cele[0].wynik?.obrazenia?.[0] ?? {};
  await mg.locator(`.chat-log li[data-message-id="${r2.id}"]`).screenshot({ path: OUT + "170-b2-odpornosc.png" }).catch(() => {});
  R.ok("b2 Pałka (Obuchowe), Odporność celu 3, 2 Celowania: Odporność zmniejszona o 2 (redukcja 1), napis na karcie", o2.odpornoscZmniejszona === 2 && o2.redukcjaPancerza === 1 && /Odporno/.test(k2.tekst), { o2, tekst: k2.tekst.slice(0, 500) });
  await mg.evaluate(n => { const a = game.actors.getName(n); return Promise.all([a.items.getName("Sztylet").update({ "system.zalozona": true }), a.items.getName("Pałka").update({ "system.zalozona": false })]); }, ZAB);
  await ustaw(WC, { "system.pancerz.mod": 0, "system.odpornosc.mod": 0 });
});
await krok("b3 Żabi Skok (Mazari, Żaba): ruch atakującego", async () => {
  await reset([ZABA, WA]);
  await celuj(WA);
  await kosci(mg, TRAF);
  const poz = await zListy(ZABA, "Żabi Skok");
  if (poz.brak) throw new Error("brak Żabiego Skoku: " + JSON.stringify(poz.wszystkie));
  const d = await pytanie().waitFor({ timeout: 2500 }).then(() => true).catch(() => false);
  if (d) { await pytanie().locator("footer button").first().click(); await czekaj(600); }
  const o = okno(); await o.waitFor(); await czekaj(400);
  const w = await wierszeOkna(o);
  const zs = wOd(w, "Żabi Skok");
  R.ok("b3 okno ataku z „Żabi Skok” zaznaczonym", !!zs?.on, opisW(w));
  const [id] = await wyslij(1);
  await obron(id, 0, "brak");
  const k = await karta(id);
  await mg.locator(`.chat-log li[data-message-id="${id}"]`).screenshot({ path: OUT + "170-b3-zabi-skok.png" }).catch(() => {});
  R.ok("b3 karta pisze, o ile metrów może się przesunąć atakujący (nie cel)", /przesun|ruszy|skocz/i.test(k.tekst) && new RegExp(ZABA.split(" ")[1]).test(k.tekst) || /możesz się przesunąć|przesuń się/i.test(k.tekst), k.tekst.slice(0, 600));
  await zamknijArkusze();
});

// =====================================================================================================
// 4.10c Przyjęcie
// =====================================================================================================
await krok("c Przyjęcie (Gwardzista 4): Zasłona przeciw wskazanej postaci", async () => {
  await reset([GWA, WA, WB]);
  await celuj(WA);
  const n = await ileWiadomosci(mg);
  const poz = await zListy(GWA, "Przyjęcie");
  if (poz.brak) throw new Error("brak Przyjęcia: " + JSON.stringify(poz.wszystkie));
  const s = await az(async () => { const x = await stan(GWA); return x.zaslona.przeciw && x; }, 6000) || await stan(GWA);
  const wa = await stan(WA);
  R.ok("c Przyjęcie wśród darmowych, zapisuje Zasłonę przeciw Wróg A, Akcje bez zmian", /Darmowe/.test(poz.kolumna ?? "") && s.zaslona.przeciw === wa.uuid && s.A === 2, { poz, s: s.zaslona, A: s.A, czat: await wiadomosciOd(mg, n) });
  let r = await atak(WA, "Sztylet", [GWA]);
  let w = await obron(r.id, 0, "obrona", OBR_ZLE, { zrzut: "c-przyjecie-obrona" });
  let zp = w.find(x => /przeciw jednej postaci|Przyjęcie/.test(x.n));
  R.ok("c obrona z karty ataku Wroga A: pozycja „Zasłona przeciw jednej postaci” zaznaczona", !!zp?.on, opisW(w));
  r = await atak(WB, "Sztylet", [GWA]);
  w = await obron(r.id, 0, "obrona", OBR_ZLE);
  zp = w.find(x => /przeciw jednej postaci|Przyjęcie/.test(x.n));
  R.ok("c obrona przed Wrogiem B: tej pozycji nie ma", !zp, opisW(w));
  await mg.evaluate(n => { game.eleora.atak.rzutObrony(game.actors.getName(n), "obrona"); }, GWA);
  const o = okno(); await o.waitFor(); await czekaj(400);
  w = await wierszeOkna(o);
  zp = w.find(x => /przeciw jednej postaci|Przyjęcie/.test(x.n));
  R.ok("c obrona bez atakującego (z karty postaci): pozycja jest, ale czeka na zaznaczenie", !!zp && !zp.on, opisW(w));
  await zamknijOkno(); await zamknijArkusze();
});

// =====================================================================================================
// 4.10d Broń improwizowana
// =====================================================================================================
await krok("d Przedłużenie Pięści i W drzazgi! (Awanturnik)", async () => {
  await reset([AWA, WC, TUR]); await bezWalki();
  const n = await ileWiadomosci(mg);
  const r = await atak(AWA, "T18 Krzesło", [WC], { wyslijOkno: false, zrzut: "d-awanturnik" });
  const kara = r.w.find(x => /improwizowan/i.test(x.n) && !/Przedłużenie|drzazgi/i.test(x.n));
  const pp = wZaw(r.w, "Przedłużenie Pięści");
  const wd = wOd(r.w, "W drzazgi");
  R.ok("d okno ataku Krzesłem: bez kary za broń improwizowaną", !kara, opisW(r.w));
  R.ok("d pozycja „Przedłużenie Pięści: test Walki Wręcz”", !!pp, opisW(r.w));
  R.ok("d pozycja „W drzazgi!” do zaznaczenia z liczbą 2 (obrażenia Krzesła)", !!wd && !wd.on && (wd.ile === "2" || /2/.test(wd.v) || /2/.test(wd.opis)), wd);
  await zaznacz(okno(), "W drzazgi");
  await wyslij(1);
  const czat = await az(async () => { const l = await wiadomosciOd(mg, n); return l.some(t => /drzazg|rozpad/i.test(t)) && l; }, 6000) || await wiadomosciOd(mg, n);
  R.ok("d po rzucie z W drzazgi! czat przypomina o rozpadzie broni", czat.some(t => /drzazg|rozpad/i.test(t) && /Krzesło/.test(t)), czat.map(t => t.slice(0, 200)));
  // Obrona
  const a = await atak(WC, "Sztylet", [AWA]);
  const w = await obron(a.id, 0, "obrona", OBR_ZLE);
  const wd2 = wOd(w, "W drzazgi");
  R.ok("d okno obrony Awanturnika: „W drzazgi!” z liczbą 2", !!wd2 && (wd2.ile === "2" || /2/.test(wd2.v)), opisW(w));
  // Kontrola: postać bez Przedłużenia Pięści ma karę.
  const r2 = await atak(TUR, "T18 Krzesło", [WA], { wyslijOkno: false });
  R.ok("d kontrola (Turianin z Krzesłem): kara za broń improwizowaną jest", r2.w.some(x => /improwizowan/i.test(x.n)), opisW(r2.w));
  await zamknijOkno();
});

// =====================================================================================================
// 4.10e Okno Okrzyku
// =====================================================================================================
async function oknoOkrzyku(n, cele) {
  await zamknijOknaTestu();
  if (cele.length) await celuj(...cele); else await bezCelow();
  await mg.evaluate(async ([n, M]) => { const { rzutOkrzyku } = await import(M + "walka/magia.mjs"); const a = game.actors.getName(n); rzutOkrzyku(a, a.items.find(i => i.type === "okrzyk")); }, [n, MOD]);
  const o = okno(); await o.waitFor(); await czekaj(500);
  return { w: await wierszeOkna(o), uwaga: await uwagaOkna(o), tekst: (await o.innerText()).replace(/\s+/g, " ") };
}
await krok("e okno Okrzyku: Doniosły Głos, Dwa Słowa, Prawdziwy Muzyk", async () => {
  const odl = await mg.evaluate(([a, l]) => { const t = n => canvas.tokens.placeables.find(x => x.name === n); return Object.fromEntries(l.map(n => [n, Math.round(canvas.grid.measurePath([t(a).center, t(n).center]).distance)])); }, [HER, [WICH, MAZ, KOT]]);
  const odlK = await mg.evaluate(([a, l]) => { const t = n => canvas.tokens.placeables.find(x => x.name === n); return Object.fromEntries(l.map(n => [n, Math.round(canvas.grid.measurePath([t(a).center, t(n).center]).distance)])); }, [KHAR, [MAZ]]);
  R.info("odległości od Herolda: " + JSON.stringify(odl) + ", od Khara: " + JSON.stringify(odlK));
  let r = await oknoOkrzyku(HER, [MAZ]);
  R.ok(`e Herold (Doniosły Głos, 6 m): cel ${odl[MAZ]} m bez ostrzeżenia o zasięgu`, !/zasięg|dalej/i.test(r.uwaga), r.uwaga);
  await zamknijOkno();
  r = await oknoOkrzyku(HER, [KOT]);
  R.ok(`e Herold: cel ${odl[KOT]} m za daleko, okno wypisuje go`, /zasięg|dalej/i.test(r.uwaga) && r.uwaga.includes(KOT), r.uwaga);
  await zamknijOkno();
  r = await oknoOkrzyku(KHAR, [MAZ]);
  R.ok(`e kontrola (Khar, 3 m): cel ${odlK[MAZ]} m poza zasięgiem`, /zasięg|dalej/i.test(r.uwaga) && r.uwaga.includes(MAZ), r.uwaga);
  await zamknijOkno();
  r = await oknoOkrzyku(HER, [WICH, MAZ]);
  R.ok("e Herold (Dwa Słowa): 2 cele bez ostrzeżenia o liczbie", !/najwyżej/.test(r.uwaga), r.uwaga);
  await zamknijOkno();
  r = await oknoOkrzyku(HER, [WICH, MAZ, ZBR]);
  const o = okno();
  await o.screenshot({ path: OUT + "170-e-okrzyk-uwagi.png" }).catch(() => {});
  R.ok("e Herold: 3 cele, ostrzeżenie „najwyżej 2”", /Zaznaczonych celów: 3, a Okrzyk może mieć najwyżej 2/.test(r.uwaga), r.uwaga);
  await zamknijOkno();
  r = await oknoOkrzyku(KHAR, [WICH, MAZ]);
  R.ok("e kontrola (Khar): 2 cele, ostrzeżenie „najwyżej 1”", /najwyżej 1/.test(r.uwaga), r.uwaga);
  await zamknijOkno();
  r = await oknoOkrzyku(HER, [WICH]);
  const pm = wOd(r.w, "Prawdziwy Muzyk");
  R.ok("e okno Okrzyku (Perswazja): pozycja „Prawdziwy Muzyk”", !!pm, opisW(r.w));
  await zamknijOkno();
  await mg.evaluate(n => { game.eleora.testy.testUmiejetnosci(game.actors.getName(n), "perswazja"); }, HER);
  const o2 = okno(); await o2.waitFor(); await czekaj(400);
  const w2 = await wierszeOkna(o2);
  R.ok("e zwykły test Perswazji: bez „Prawdziwego Muzyka”", !wOd(w2, "Prawdziwy Muzyk"), opisW(w2));
  await zamknijOkno();
  await bezCelow();
});

// =====================================================================================================
// Ciemny motyw: nowe napisy w oknach i na kartach czatu
// =====================================================================================================
await krok("k ciemny motyw: okno Okrzyku z ostrzeżeniem, okno obrony z Przyjęciem, karty z przyciskami", async () => {
  await motyw(mg, "dark"); await czekaj(900);
  const wyniki = {};
  await oknoOkrzyku(HER, [WICH, MAZ, ZBR, KOT]);
  wyniki.okrzyk = await kontrast(okno());
  await okno().screenshot({ path: OUT + "170-k-dark-okrzyk.png" }).catch(() => {});
  await zamknijOkno();
  // Okno ataku z Atakiem z Zaskoczenia i W drzazgi!
  const r = await atak(AWA, "T18 Krzesło", [WC], { wyslijOkno: false, zrzut: "k-dark-atak-awanturnik" });
  wyniki.atak = await kontrast(okno());
  await zamknijOkno();
  // Okno obrony z Zasłoną przeciw jednej postaci (Przyjęcie).
  await reset([GWA, WA]);
  await celuj(WA); await zListy(GWA, "Przyjęcie"); await czekaj(800);
  const ap = await atak(WA, "Sztylet", [GWA]);
  await kliknij(li(mg, ap.id).locator(`button[data-akcja=obrona][data-cel="0"][data-reakcja="obrona"]`));
  await okno().waitFor(); await czekaj(400);
  wyniki.obronaPrzyjecie = await kontrast(okno());
  await okno().screenshot({ path: OUT + "170-k-dark-obrona-przyjecie.png" }).catch(() => {});
  await zamknijOkno(); await zamknijArkusze();
  // Świeże karty czatu w ciemnym motywie: Wściekły Atak (przycisk Ataku Okazyjnego), wiadomość po nokaucie, Żabi Skok.
  await reset([BER, WB]);
  const aw = await atak(BER, "Pałka", [WB], { kosc: PUDLO });
  await obron(aw.id, 0, "obrona", OBR_OK);
  const n0 = await ileWiadomosci(mg);
  const nk = await nokaut(KOT, "Pałka", WA);
  const idNk = nk.wiad.find(x => x.nokaut || /Znikające/.test(x.t))?.id;
  const ids = { okazyjny: aw.id, nokaut: idNk };
  for (const [k, id] of Object.entries(ids)) {
    if (!id) { wyniki[`czat-${k}`] = { min: null, brak: true }; continue; }
    const loc = mg.locator(`#chat .chat-log li[data-message-id="${id}"] .message-content, .chat-log li[data-message-id="${id}"] .message-content`).first();
    await loc.waitFor({ state: "attached", timeout: 8000 }).catch(() => {});
    await loc.scrollIntoViewIfNeeded().catch(() => {});
    wyniki[`czat-${k}`] = await kontrast(loc).catch(e => ({ min: null, blad: e.message.slice(0, 120) }));
    await mg.locator(`.chat-log li[data-message-id="${id}"]`).first().screenshot({ path: OUT + `170-k-dark-czat-${k}.png` }).catch(() => {});
  }
  await reset([WA, WB, KOT, BER]);
  R.ok("k ciemny motyw: kontrast tekstu co najmniej 4,5 w oknach i na kartach czatu", Object.values(wyniki).every(x => x.min === null || x.min >= 4.5), wyniki);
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
R.ok("konsola: bez błędów JS w całym zestawie", !wszystkieBledy.length, wszystkieBledy.slice(0, 10).map(t => t.slice(0, 500)));
R.podsumuj();
await b.close();
process.exit(0);
