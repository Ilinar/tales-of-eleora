// Czas wolny (Okno), test ciągły, Praca i Trening.
// MG + Gracz (każdy we własnej przeglądarce, bez mapy). Postacie „T20 …”. Krok „bez MG” wylogowuje MG i idzie ostatni.
// Uruchomienie: node 190-czas-wolny.mjs [wyrażenie kroku]; NOWE=1 tworzy postacie od nowa.
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import { przegladarka, zaloguj, Raport, kosci, czekaj, az, li, T, MOD, motyw } from "./pom.mjs";
import { lapPowiadomienia, powiadomienia, kliknij, prawyKlik } from "./pomoc-131.mjs";
import { kontrast, ile } from "./pomoc-160.mjs";

const OUT = fileURLToPath(new URL("./out/", import.meta.url));
fs.mkdirSync(OUT, { recursive: true });
class R190 extends Raport {
  ok(nazwa, warunek, szczegoly = "") {
    this.wyniki.push({ nazwa, ok: !!warunek, szczegoly });
    const s = szczegoly ? " — " + (typeof szczegoly === "string" ? szczegoly : JSON.stringify(szczegoly)) : "";
    console.log(`${warunek ? "✔" : "✘"} ${nazwa}${s}`.slice(0, 2400));
  }
}
const R = new R190(), b = await przegladarka();
const [mg, gr] = await Promise.all([zaloguj(b, "Gamemaster"), zaloguj(b, "Gracz")]);
const filtr = t => !/AudioContext encountered an error/.test(t);
const wszystkieBledy = [];
let mgObecny = true;

const P = "T20 ";
const N = k => P + k;
const MED = N("Medyk"), PAC = N("Pacjent"), TUR = N("Turianin"), RZE = N("Rzeczniak"), KHA = N("Khar"), LUB = N("Luborianin"),
  PAN = N("Panorianin"), BER = N("Bereg"), MAZ = N("Maz"), WOJ = N("Wojak"), KAW = N("Kawalerzysta"), ODP = N("Odpoczywający");
const POSTACIE = [MED, PAC, TUR, RZE, KHA, LUB, PAN, BER, MAZ, WOJ, KAW, ODP];

const krok = async (n, f) => {
  if (process.argv[2] && n !== "przygotuj" && n !== "sprzątanie" && !new RegExp(process.argv[2]).test(n)) return;
  console.log(`— ${n}`);
  const b0 = mg.bledy.length, g0 = gr.bledy.length;
  try { await Promise.race([f(), czekaj(200000).then(() => { throw new Error("limit 200 s"); })]); } catch (e) {
    R.ok(n, false, e.message.replace(/\u001b\[\d+m/g, "").slice(0, 900));
    const plik = n.replace(/[^\p{L}\d]+/gu, "-").slice(0, 40);
    if (mgObecny) await mg.screenshot({ path: OUT + `190-${plik}-mg-blad.png` }).catch(() => {});
    await gr.screenshot({ path: OUT + `190-${plik}-gracz-blad.png` }).catch(() => {});
  }
  for (const p of mgObecny ? [mg, gr] : [gr]) { await zamknijOkna(p).catch(() => {}); await kosci(p, []).catch(() => {}); }
  const nowe = [...mg.bledy.slice(b0), ...gr.bledy.slice(g0)].filter(filtr);
  for (const t of nowe) { wszystkieBledy.push(`[${n}] ${t}`); console.log("  ! błąd konsoli w kroku: " + t.slice(0, 700).replace(/\n/g, " | ")); }
};

// ---------- pomocniki ----------
const zamknijOkna = p => p.evaluate(async () => {
  for (const a of [...foundry.applications.instances.values()]) if (a.rendered && (a.element?.classList.contains("eleora-okno-testu") || /dialog/.test(a.element?.className ?? ""))) await a.close().catch(() => {});
});
const zamknijArkusze = p => p.evaluate(async () => { for (const a of [...foundry.applications.instances.values()]) if (a.rendered && (a.document?.documentName === "Actor" || a.document?.documentName === "Item")) await a.close().catch(() => {}); });
const stan = (n, p = mg) => p.evaluate(n => {
  const a = game.actors.getName(n); const s = a.system;
  return { okno: s.okno, heroizm: s.heroizm?.wartosc, hmax: s.heroizm?.max, brawura: s.heroizm?.brawura, fiz: s.zdrowie?.fizyczne, magia: s.zdrowie?.magia,
    obu: s.zdrowie?.obuchowe, max: s.zdrowie?.max, zatrucie: s.zatrucie?.wartosc, sakiewka: { ...s.sakiewka }, pancerz: s.pancerz?.wartosc,
    treningi: a.getFlag("tales-of-eleora", "treningi") ?? [],
    ciagle: a.items.filter(i => i.type === "ciagly").map(i => ({ id: i.id, n: i.name, suma: i.system.suma, proby: i.system.proby, cel: i.system.cel, test: i.system.test })) };
}, n);
const ustaw = (n, z) => mg.evaluate(([n, z]) => game.actors.getName(n).update(z), [n, z]);
async function otworz(p, n, zak = "postac") {
  const id = await p.evaluate(async n => { const a = game.actors.getName(n); await a.sheet.render(true); for (let i = 0; i < 50 && !a.sheet.rendered; i++) await new Promise(r => setTimeout(r, 100)); return a.sheet.id; }, n);
  const l = p.locator("#" + id); await l.waitFor();
  if (zak) { await l.locator(`[data-action=zakladka][data-zakladka=${zak}]`).first().click().catch(() => {}); await czekaj(350); }
  return l;
}
/** Przycisk w ramce „Czas wolny (Okno)”. */
async function ramka(p, n, akcja) {
  const l = await otworz(p, n, "postac");
  const btn = l.locator(`.ramka.okno-czasu button[data-akcja=${akcja}]`).first();
  await btn.waitFor({ state: "attached" });
  await btn.evaluate(e => e.click());
  return l;
}
const tekstRamki = async (p, n) => { const l = await otworz(p, n, "postac"); await czekaj(300); return l.locator(".ramka.okno-czasu").first().evaluate(e => ({ t: e.textContent.replace(/\s+/g, " ").trim(), akcje: e.querySelector("[name='system.okno.akcje']")?.value, odp: e.querySelector("[name='system.okno.odpoczynek']")?.checked, przekroczone: !!e.querySelector(".przekroczone") })); };
const oknoCzasu = p => p.locator(".application:has(.eleora-okno-czasu)").last();
const oknoTestu = p => p.locator(".eleora-okno-testu:has(table.zrodla)").last();
/** Okno akcji Okna: ustaw pola (select/checkbox po nazwie) i zatwierdź. Zwraca tekst okna i opcje list. */
async function wybierz(p, pola = {}, { zatwierdz = true } = {}) {
  const o = oknoCzasu(p); await o.waitFor({ timeout: 10000 });
  const info = await o.evaluate(el => ({ tytul: el.querySelector(".window-title")?.textContent.trim(), tekst: el.querySelector(".window-content")?.textContent.replace(/\s+/g, " ").trim(),
    opcje: Object.fromEntries([...el.querySelectorAll("select")].map(s => [s.name, [...s.options].map(o => `${o.value}=${o.textContent.trim()}`)])),
    pola: [...el.querySelectorAll("label")].map(l => ({ t: l.textContent.replace(/\s+/g, " ").trim(), n: l.querySelector("input")?.name, on: l.querySelector("input")?.checked })) }));
  for (const [k, v] of Object.entries(pola)) {
    const el = o.locator(`[name="${k}"]`).first();
    const tag = await el.evaluate(e => e.tagName + ":" + e.type);
    if (tag.startsWith("SELECT")) await el.selectOption(String(v)); else await el.setChecked(!!v);
  }
  if (zatwierdz) { await o.locator("button[data-action=ok]").click(); await o.waitFor({ state: "detached", timeout: 5000 }).catch(() => {}); }
  return info;
}
const wierszeOkna = o => o.locator("table.zrodla tr").evaluateAll(l => l.map(tr => {
  const n = tr.querySelector("td.nazwa");
  return { n: (n?.firstChild?.textContent ?? "").trim(), opis: [...(n?.querySelectorAll(".opis") ?? [])].map(e => e.textContent.trim()).join(" | "),
    on: !!tr.querySelector("td.cb input")?.checked, v: tr.querySelector("td.wartosc input")?.value ?? "" };
}).filter(w => w.n));
const opisW = w => w.map(x => `${x.n}=${x.v}${x.on ? "✓" : ""}`);
const infoTestu = async p => {
  const o = oknoTestu(p); await o.waitFor({ timeout: 10000 });
  return { o, tytul: await o.locator(".window-title").first().textContent().then(t => t.trim()), w: await wierszeOkna(o),
    uwaga: await o.evaluate(el => [...el.querySelectorAll("p.uwaga")].filter(x => !x.hidden).map(x => x.textContent.replace(/\s+/g, " ").trim()).join(" | ")),
    trudnosc: await o.locator("input[name=trudnosc]").count() ? await o.locator("input[name=trudnosc]").inputValue() : null,
    ciagle: await o.locator("select[name=ciagly] option").allTextContents().catch(() => []) };
};
async function zaznacz(o, nazwa, stan = true) {
  const ok = await o.evaluate((el, [nazwa, stan]) => {
    const tr = [...el.querySelectorAll("table.zrodla tr")].find(tr => (tr.querySelector("td.nazwa")?.firstChild?.textContent.trim() ?? "").startsWith(nazwa));
    const cb = tr?.querySelector("td.cb input"); if (!cb) return false;
    cb.checked = stan; cb.dispatchEvent(new Event("change", { bubbles: true })); return true;
  }, [nazwa, stan]);
  if (!ok) throw new Error(`w oknie nie ma wiersza „${nazwa}”`);
  await czekaj(200);
}
/** Ostatnia karta w czacie (na stronie p) danej postaci. */
const karta = (p, n) => p.evaluate(n => { const m = game.messages.contents.filter(m => m.flags["tales-of-eleora"]?.karta && (m.speaker.alias === n || fromUuidSync(m.flags["tales-of-eleora"].karta.aktor)?.name === n)).at(-1);
  return m && { id: m.id, k: m.flags["tales-of-eleora"].karta, t: m.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() }; }, n);
const kartaId = (p, id) => p.evaluate(id => { const m = game.messages.get(id); return m && { id, k: m.flags["tales-of-eleora"]?.karta, t: m.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
  dom: document.querySelector(`#chat .chat-log [data-message-id="${id}"] .message-content`)?.innerText.replace(/\s+/g, " ").trim() ?? "",
  przyciski: [...document.querySelectorAll(`#chat .chat-log [data-message-id="${id}"] button`)].map(b => b.textContent.trim()) }; }, id);
/** Zatwierdź okno testu (kości ustawione wcześniej) i zwróć nową kartę. */
async function rzuc(p, n, ustawOkno) {
  const przed = (await karta(p, n))?.id;
  const o = oknoTestu(p); await o.waitFor({ timeout: 10000 }); if (ustawOkno) await ustawOkno(o);
  await o.locator("button[data-action=ok]").click();
  const k = await az(async () => { const k = await karta(p, n); return k?.id !== przed && k; }, 12000);
  if (!k) throw new Error("po „Rzuć” nie ma karty w czacie");
  await czekaj(500);
  return k;
}
const ostatnieTeksty = (p, od) => p.evaluate(od => game.messages.contents.slice(od).map(m => m.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()), od);
const ileWiad = p => p.evaluate(() => game.messages.size);
/** Kość Heroizmu z menu prawego przycisku na karcie (jak gracz). */
async function heroizm(p, id) {
  const l = li(p, id); await l.scrollIntoViewIfNeeded().catch(() => {});
  await l.locator(".message-header, header, h3").first().click({ button: "right" });
  const m = p.locator("#context-menu").last(); await m.waitFor({ timeout: 5000 }); await czekaj(250);
  const poz = (await m.locator("li.context-item").allInnerTexts()).map(x => x.trim());
  const el = m.locator("li.context-item", { hasText: "Użyj Kości Heroizmu" }).first();
  if (!await el.count()) { await p.keyboard.press("Escape"); throw new Error("w menu nie ma Kości Heroizmu: " + poz.join(", ")); }
  await el.evaluate(e => e.click()); await czekaj(1200);
  return poz;
}
const klikKarta = async (p, id, sel) => { const el = li(p, id).locator(sel).first(); await el.waitFor({ state: "attached", timeout: 10000 }); await el.evaluate(e => e.click()); await czekaj(1200); };

// ---------- przygotowanie ----------
let ustawienia = null;
await krok("przygotuj", async () => {
  for (const p of [mg, gr]) { await lapPowiadomienia(p); await p.evaluate(() => { Error.stackTraceLimit = 60; }); }
  ustawienia = await mg.evaluate(T => ({ akcjeOkna: game.settings.get(T, "akcjeOkna"), ui: game.settings.get("core", "uiConfig") }), T);
  await mg.evaluate(T => game.settings.set(T, "akcjeOkna", 1), T);
  const jest = await mg.evaluate(n => n.every(x => game.actors.getName(x)), POSTACIE);
  if (process.env.NOWE || !jest) {
    const w = await mg.evaluate(async ([P, A]) => {
      const ids = game.actors.filter(a => a.name.startsWith(P)).map(a => a.id);
      if (ids.length) await Actor.deleteDocuments(ids);
      const at = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { wartosc: v, mod: 0 }]));
      const um = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { poziom: v }]));
      const brak = [];
      const g1 = game.users.getName("Gracz"), g2 = game.users.getName("Gracz2");
      const z = async (pack, n, zmiany = {}, typ = null) => {
        const p = game.packs.get(`tales-of-eleora-core.${pack}`); const e = (await p.getIndex()).find(x => x.name === n && (!typ || x.type === typ));
        if (!e) { brak.push(`${pack}: ${n}`); return null; } const d = (await p.getDocument(e._id)).toObject(); delete d._id; return foundry.utils.mergeObject(d, zmiany);
      };
      const umiej = um({ medycyna: 3, handel: 2, wiedza: 2, blef: 2, alchemia: 2, kradziez: 2, bronLekka: 2, bronCiezka: 2, walkaWrecz: 2, percepcja: 2, zwierzeta: 2, atletyka: 3 });
      const postac = async (name, items, { wlasciciel = null } = {}) => {
        const a = await Actor.create({ name, type: "postac", ownership: { default: 0, ...(wlasciciel ? { [wlasciciel.id]: 3 } : {}) },
          system: { atrybuty: at({ sila: 3, zrecznosc: 3, krzepa: 3, wola: 3, charyzma: 3, intuicja: 3, intelekt: 3 }), umiejetnosci: umiej, pd: { zdobyte: 500 } },
          prototypeToken: { actorLink: true, name } });
        await a.createEmbeddedDocuments("Item", (await Promise.all(items)).filter(Boolean), { eleoraBezPytan: true });
        return a;
      };
      const pl = n => z("plemiona", n);
      await postac(A.MED, [pl("Leorianie"), z("atuty", "Rzemiosło: Aptekarz")], { wlasciciel: g1 });
      await postac(A.PAC, [], { wlasciciel: g2 });
      await postac(A.TUR, [pl("Turianie")]);
      await postac(A.RZE, [pl("Rzeczniacy")]);
      await postac(A.KHA, [pl("Kharowie")]);
      await postac(A.LUB, [pl("Luborianie")]);
      await postac(A.PAN, [pl("Panorianie")]);
      await postac(A.BER, [pl("Beregowie")]);
      await postac(A.MAZ, [pl("Mazowie"), z("przedmioty", "Zestaw Alchemiczny", { system: { miejsce: "schowek" } }), z("przedmioty", "Pracownia Alchemiczna")]);
      await postac(A.WOJ, [z("pancerze", "Kolczuga", { system: { zalozony: true } })]);
      await postac(A.KAW, [z("archetypy", "Kawalerzysta", {}, "archetyp"), z("archetypy", "Elear", { system: { poziom: 3 } }, "typ")]);
      await postac(A.ODP, [pl("Rzeczniacy")]);
      return { wersja: game.version, system: game.system.version, brak };
    }, [P, { MED, PAC, TUR, RZE, KHA, LUB, PAN, BER, MAZ, WOJ, KAW, ODP }]);
    R.info(JSON.stringify(w));
    if (w.brak.length) R.ok("przygotowanie: wszystkie wpisy w kompendiach", false, w.brak);
    await czekaj(1500);
  }
  // Stan wyjściowy przed każdym przebiegiem.
  await mg.evaluate(async n => {
    for (const x of n) {
      const a = game.actors.getName(x);
      await a.deleteEmbeddedDocuments("Item", a.items.filter(i => i.type === "ciagly").map(i => i.id));
      if (a.getFlag("tales-of-eleora", "treningi")) await a.unsetFlag("tales-of-eleora", "treningi");
      await a.update({ "system.okno": { akcje: 0, odpoczynek: false, historia: [] }, "system.zdrowie.fizyczne": 0, "system.zdrowie.magia": 0, "system.zdrowie.obuchowe": 0,
        "system.zatrucie.wartosc": 0, "system.sakiewka": { gryfy: 0, grosze: 0 }, "system.heroizm.wartosc": 3, "system.pd.rozchody": [],
        "system.umiejetnosci.medycyna.poziom": 3, "system.umiejetnosci.bronCiezka.poziom": 2, "system.atrybuty.wola.wartosc": 3 });
    }
  }, POSTACIE);
  // Opieka pokazuje postacie z żetonem na scenie, którą ogląda gracz: Pacjent musi tam stać.
  const scena = await gr.evaluate(() => (canvas?.scene ?? game.scenes.viewed)?.id ?? null);
  await mg.evaluate(async ([s, n]) => {
    const sc = game.scenes.get(s), a = game.actors.getName(n);
    if (sc && !sc.tokens.some(t => t.actorId === a.id)) await sc.createEmbeddedDocuments("Token", [(await a.getTokenDocument({ x: 0, y: 0 })).toObject()]);
  }, [scena, PAC]);
  const w = await gr.evaluate(n => n.map(x => [x, !!game.actors.getName(x), game.actors.getName(x)?.isOwner ?? null]), [MED, PAC]);
  R.info("gracz widzi: " + JSON.stringify(w));
});

// ---------- a: Opieka Medyczna z pacjentem innego gracza (gracz, MG w grze) ----------
let kartaOpieki = null;
await krok("a Opieka gracza z MG", async () => {
  await ustaw(PAC, { "system.zdrowie.fizyczne": 3 }); await ustaw(MED, { "system.zdrowie.fizyczne": 2 });
  await az(() => gr.evaluate(([a, b]) => game.actors.getName(a)?.system.zdrowie.fizyczne === 3 && game.actors.getName(b).system.zdrowie.fizyczne === 2, [PAC, MED]));
  await ramka(gr, MED, "opieka");
  const info = await wybierz(gr, {}, { zatwierdz: false });
  const pac = info.pola.find(x => x.t.startsWith(PAC)), ja = info.pola.find(x => x.t.startsWith(MED));
  R.ok("a1 okno Opieki u gracza: pacjent innego gracza jest na liście, z obrażeniami", !!pac && /3/.test(pac.t), info.pola.map(x => x.t));
  R.ok("a1 okno Opieki: własna postać na liście, „Licz jako akcję Okna” zaznaczone", !!ja && info.pola.some(x => x.n === "liczy" && x.on), info.pola);
  await wybierz(gr, { [pac?.n ?? "p0"]: true, [ja?.n ?? "p1"]: true });
  const t = await infoTestu(gr);
  R.ok("a2 test Medycyny: tytuł Opieka Medyczna", /Opieka Medyczna/.test(t.tytul) && t.w.some(w => /Medycyna/.test(w.n)), [t.tytul, opisW(t.w)]);
  await kosci(gr, ile(3));
  const k = await rzuc(gr, MED); kartaOpieki = k.id;
  R.ok("a3 karta Opieki: pula 3 z 3, dwa przyciski „Wylecz 1”", /do rozdzielenia 3 z 3/.test(k.t), k.t);
  let d = await kartaId(gr, k.id);
  R.ok("a3 gracz widzi przyciski „Wylecz 1” przy obu pacjentach", d.przyciski.filter(x => x === "Wylecz 1").length === 2, d.przyciski);
  const cel = await gr.evaluate(([id, n]) => game.messages.get(id).flags["tales-of-eleora"].karta.opieka.cele.findIndex(c => c.nazwa === n), [k.id, PAC]);
  const celJa = cel === 0 ? 1 : 0;
  await klikKarta(gr, k.id, `button[data-akcja=opieka][data-cel="${cel}"]`);
  let s = await az(async () => { const s = await stan(PAC); return s.fiz === 2 && s; }, 8000) || await stan(PAC);
  R.ok("a4 „Wylecz 1” (gracz) leczy pacjenta innego gracza przez MG: 3 → 2", s.fiz === 2, s.fiz);
  await klikKarta(gr, k.id, `button[data-akcja=opieka][data-cel="${cel}"]`);
  await az(async () => (await stan(PAC)).fiz === 1, 8000);
  await klikKarta(gr, k.id, `button[data-akcja=opieka][data-cel="${celJa}"]`);
  await az(async () => (await stan(MED)).fiz === 1, 8000);
  d = await kartaId(gr, k.id);
  R.ok("a5 po trzech kliknięciach: pacjent 1, opiekun 1, pula 0, przycisków brak", (await stan(PAC)).fiz === 1 && (await stan(MED)).fiz === 1 && /do rozdzielenia 0 z 3/.test(d.t) && !d.przyciski.includes("Wylecz 1"), [d.t, d.przyciski]);
  // Prawy klik na „−1” pacjenta cofa ten punkt.
  const napis = li(gr, k.id).locator(".opieka").nth(cel).locator("[data-cofnij^='opieka:']").first();
  await prawyKlik(gr, napis);
  s = await az(async () => { const s = await stan(PAC); return s.fiz === 2 && s; }, 8000) || await stan(PAC);
  d = await kartaId(gr, k.id);
  R.ok("a6 prawy klik (gracz) na „−1” cofa punkt pacjenta: 1 → 2, pula 1, przyciski wracają", s.fiz === 2 && /do rozdzielenia 1 z 3/.test(d.t) && d.przyciski.includes("Wylecz 1"), [s.fiz, d.t, d.przyciski]);
  const dm = await kartaId(mg, k.id);
  R.ok("a7 MG widzi tę samą kartę z przyciskiem", dm.przyciski.includes("Wylecz 1"), dm.przyciski);
  const o = await stan(MED);
  R.ok("a8 Opieka liczy się jako akcja Okna (Praca na liście)", o.okno.akcje === 1 && o.okno.historia.includes("praca"), o.okno);
  const pw = await powiadomienia(gr);
  R.ok("a9 bez ostrzeżeń u gracza", !pw.some(x => /^warn|^error/.test(x)), pw);
  await gr.screenshot({ path: OUT + "190-a-opieka-gracz.png" });
});

// ---------- b: Praca Zarobkowa z Rzemiosłem, Heroizm, sakiewka i cofanie (gracz) ----------
await krok("b Sakiewka gracza", async () => {
  await ustaw(MED, { "system.sakiewka": { gryfy: 1, grosze: 95 }, "system.heroizm.wartosc": 3 });
  await ramka(gr, MED, "praca");
  const i1 = await wybierz(gr, { rodzaj: "zarobkowa" });
  R.ok("b1 Praca: rodzaje Praca Zarobkowa, Walki, Kradzież, Alchemia (bez Polowania)", eq(i1.opcje.rodzaj?.map(x => x.split("=")[0]), ["zarobkowa", "walki", "kradziez", "alchemia"]), i1.opcje);
  const i2 = await wybierz(gr, { umiejetnosc: "alchemia" });
  const um = (i2.opcje.umiejetnosc ?? []).map(x => x.split("=")[0]);
  R.ok("b2 Praca Zarobkowa: same umiejętności niebojowe", um.length > 5 && !um.some(u => ["bronLekka", "bronCiezka", "walkaWrecz"].includes(u)) && um.includes("alchemia"), um);
  const t = await infoTestu(gr);
  const rz = t.w.find(w => /zarobek ×2/.test(w.n));
  R.ok("b3 okno testu: „Rzemiosło: Aptekarz: zarobek ×2” zaznaczone samo", !!rz && rz.on && /Aptekarz/.test(rz.n), opisW(t.w));
  await kosci(gr, ile(2));
  const k = await rzuc(gr, MED);
  R.ok("b4 karta: Zarobek 2 × 10 = 20 groszy, przycisk „Dodaj do sakiewki (20 groszy)”", /Zarobek: 2 sukcesy × 10 groszy = 20 groszy/.test(k.t) && /Dodaj do sakiewki \(20 groszy\)/.test(k.t), k.t);
  await kosci(gr, [6]);
  await heroizm(gr, k.id);
  let d = await az(async () => { const d = await kartaId(gr, k.id); return !/= 20 groszy/.test(d.t) && d; }, 8000) || await kartaId(gr, k.id);
  const grosze = +(d.t.match(/Dodaj do sakiewki \((\d+) groszy\)/)?.[1] ?? 0);
  R.ok("b5 Kość Heroizmu po rzucie podnosi zarobek na karcie", grosze > 20, d.t);
  await klikKarta(gr, k.id, "button[data-akcja=sakiewka]");
  const oczek = 195 + grosze;
  let s = await az(async () => { const s = await stan(MED); return s.sakiewka.gryfy * 100 + s.sakiewka.grosze !== 195 && s; }, 8000) || await stan(MED);
  R.ok(`b6 „Dodaj do sakiewki” (gracz): 1 G 95 gr + ${grosze} → grosze ponad 100 w Gryfy`, s.sakiewka.gryfy === Math.floor(oczek / 100) && s.sakiewka.grosze === oczek % 100, s.sakiewka);
  d = await kartaId(gr, k.id);
  R.ok("b6 karta: napis „Dodano do sakiewki”, przycisku już nie ma", /Dodano do sakiewki: \d+ groszy/.test(d.dom) && !d.przyciski.some(x => /Dodaj do sakiewki/.test(x)), [d.dom, d.przyciski]);
  await prawyKlik(gr, li(gr, k.id).locator("[data-cofnij=sakiewka]"));
  s = await az(async () => { const s = await stan(MED); return s.sakiewka.gryfy === 1 && s.sakiewka.grosze === 95 && s; }, 8000) || await stan(MED);
  d = await kartaId(gr, k.id);
  R.ok("b7 prawy klik (gracz) cofa: sakiewka znów 1 G 95 gr, przycisk wraca", s.sakiewka.gryfy === 1 && s.sakiewka.grosze === 95 && d.przyciski.some(x => /Dodaj do sakiewki/.test(x)), [s.sakiewka, d.przyciski]);
  const wiad = await ostatnieTeksty(mg, -3);
  R.info("czat po cofnięciu: " + wiad.join(" ‖ "));
  // Ponowne dodanie po cofnięciu i cofnięcie przy wydanych groszach (sakiewka nie spada poniżej zera).
  await klikKarta(gr, k.id, "button[data-akcja=sakiewka]");
  await az(async () => (await stan(MED)).sakiewka.gryfy > 1, 8000);
  await ustaw(MED, { "system.sakiewka": { gryfy: 0, grosze: 10 } });
  await czekaj(500);
  await prawyKlik(gr, li(gr, k.id).locator("[data-cofnij=sakiewka]"));
  s = await az(async () => { const s = await stan(MED); return s.sakiewka.grosze !== 10 && s; }, 8000) || await stan(MED);
  R.ok("b8 cofnięcie, gdy grosze już wydano: sakiewka 0, nie poniżej zera", s.sakiewka.gryfy === 0 && s.sakiewka.grosze === 0, s.sakiewka);
  const pw = await powiadomienia(gr);
  R.ok("b9 bez ostrzeżeń u gracza", !pw.some(x => /^warn|^error/.test(x)), pw);
});

// ---------- c: Trening, zniżka, Doświadczenie, cofanie (gracz) ----------
const kosztPD = async (p, n, nazwa) => {
  const l = await otworz(p, n, "pd"); await czekaj(400);
  return l.evaluate((el, nazwa) => [...el.querySelectorAll("details.koszty-pd li")].map(li => li.textContent.replace(/\s+/g, " ").trim()).filter(t => t.startsWith(nazwa)), nazwa);
};
await krok("c Zniżka gracza", async () => {
  await ustaw(MED, { "system.umiejetnosci.medycyna.poziom": 3 });
  await az(() => gr.evaluate(n => game.actors.getName(n).system.umiejetnosci.medycyna.poziom === 3, MED));
  const przedPD = await kosztPD(gr, MED, "Medycyna");
  await ramka(gr, MED, "trening");
  const i = await wybierz(gr, {}, { zatwierdz: false });
  const med = (i.opcje.cel ?? []).find(x => x.startsWith("umiejetnosc:medycyna="));
  R.ok("c1 lista celów: „Medycyna 3 → 4: N PD, zniżka 0 z najwyżej M”", /Medycyna 3 → 4: \d+ PD, zniżka 0 z najwyżej \d+/.test(med ?? ""), (i.opcje.cel ?? []).slice(0, 6));
  const wola = (i.opcje.cel ?? []).find(x => x.startsWith("atrybut:wola="));
  R.ok("c1 Wola na liście atrybutów (20 PD za poziom według opisu)", /Wola 3 → 4: \d+ PD/.test(wola ?? ""), wola);
  R.ok("c1 pierwsza pozycja to nauka bez testu", /^nauka=/.test(i.opcje.cel?.[0] ?? ""), i.opcje.cel?.[0]);
  const koszt = +(med?.match(/: (\d+) PD/)?.[1] ?? 0), limit = +(med?.match(/najwyżej (\d+)/)?.[1] ?? 0);
  await wybierz(gr, { cel: "umiejetnosc:medycyna" });
  const t = await infoTestu(gr);
  R.ok("c2 okno testu Treningu: tytuł i uwaga o poziomie 4", /Trening: Medycyna/.test(t.tytul) && /poziomu 4/.test(t.uwaga), [t.tytul, t.uwaga]);
  await kosci(gr, ile(2));
  const k = await rzuc(gr, MED);
  R.ok(`c3 karta: „−2 PD, razem −2 z najwyżej −${limit}” i przycisk „Zapisz zniżkę: −2 PD”`, new RegExp(`−2 PD, razem −2 z najwyżej −${limit}`).test(k.t) && /Zapisz zniżkę: −2 PD/.test(k.t), k.t);
  await kosci(gr, [6]);
  await heroizm(gr, k.id);
  let d = await az(async () => { const d = await kartaId(gr, k.id); return !/Zapisz zniżkę: −2 PD/.test(d.t) && d; }, 8000) || await kartaId(gr, k.id);
  const zn = +(d.t.match(/Zapisz zniżkę: −(\d+) PD/)?.[1] ?? 0);
  R.ok("c4 Kość Heroizmu po rzucie zwiększa zniżkę na karcie", zn > 2 && zn <= limit, d.t);
  await klikKarta(gr, k.id, "button[data-akcja=trening]");
  let s = await az(async () => { const s = await stan(MED); return s.treningi.length && s; }, 8000) || await stan(MED);
  R.ok(`c5 „Zapisz zniżkę” (gracz): flaga treningi medycyna 4 = ${zn}`, s.treningi.some(x => x.klucz === "medycyna" && x.poziom === 4 && x.pd === zn), s.treningi);
  d = await kartaId(gr, k.id);
  R.ok("c5 karta: napis „Zapisano zniżkę”", /Zapisano zniżkę: −\d+ PD/.test(d.dom), d.dom);
  const poZapisie = await kosztPD(gr, MED, "Medycyna");
  R.ok("c6 Doświadczenie: koszt bez zmian, dopóki postać nie ma poziomu 4", eq(poZapisie, przedPD) && !poZapisie.some(x => /zniżka z Treningu/.test(x)), [przedPD, poZapisie]);
  // Drugi trening tego samego poziomu: do limitu.
  await ramka(gr, MED, "trening");
  const i2 = await wybierz(gr, {}, { zatwierdz: false });
  const med2 = (i2.opcje.cel ?? []).find(x => x.startsWith("umiejetnosc:medycyna="));
  R.ok(`c7 lista pokazuje zebraną zniżkę ${zn}`, new RegExp(`zniżka ${zn} z najwyżej ${limit}`).test(med2 ?? ""), med2);
  await wybierz(gr, { cel: "umiejetnosc:medycyna" });
  await kosci(gr, ile(20));
  const k2 = await rzuc(gr, MED);
  const ile2 = +(k2.t.match(/Zapisz zniżkę: −(\d+) PD/)?.[1] ?? 0);
  R.ok(`c8 drugi trening: zniżka przycięta do limitu (−${limit - zn})`, ile2 === limit - zn && new RegExp(`razem −${limit} z najwyżej −${limit}`).test(k2.t), k2.t);
  await klikKarta(gr, k2.id, "button[data-akcja=trening]");
  s = await az(async () => { const s = await stan(MED); return s.treningi.some(x => x.pd === limit) && s; }, 8000) || await stan(MED);
  R.ok(`c8 flaga: jeden wpis, ${limit}`, s.treningi.length === 1 && s.treningi[0].pd === limit, s.treningi);
  // Poziom 4: koszt na zakładce Doświadczenie spada.
  await ustaw(MED, { "system.umiejetnosci.medycyna.poziom": 4 });
  await az(() => gr.evaluate(n => game.actors.getName(n).system.umiejetnosci.medycyna.poziom === 4, MED));
  const po4 = await kosztPD(gr, MED, "Medycyna");
  R.ok(`c9 Doświadczenie po podniesieniu do 4: „zniżka z Treningu −${limit}”`, po4.some(x => new RegExp(`zniżka z Treningu −${limit}`).test(x)), [przedPD, po4]);
  const pdGr = await gr.evaluate(n => game.actors.getName(n).system.pd, MED);
  R.info("pd po 4: " + JSON.stringify({ wydane: pdGr.wydane, koszt }));
  // Cofnięcie pierwszej zniżki prawym klikiem.
  await prawyKlik(gr, li(gr, k.id).locator("[data-cofnij=trening]"));
  s = await az(async () => { const s = await stan(MED); return s.treningi[0]?.pd === limit - zn && s; }, 8000) || await stan(MED);
  d = await kartaId(gr, k.id);
  R.ok(`c10 prawy klik (gracz) cofa pierwszą zniżkę: ${limit} → ${limit - zn}, przycisk wraca`, s.treningi[0]?.pd === limit - zn && d.przyciski.some(x => /Zapisz zniżkę/.test(x)), [s.treningi, d.przyciski]);
  const po4b = await kosztPD(gr, MED, "Medycyna");
  R.ok("c10 Doświadczenie po cofnięciu: zniżka mniejsza", po4b.some(x => new RegExp(`zniżka z Treningu −${limit - zn}`).test(x)), po4b);
  const pw = await powiadomienia(gr);
  R.ok("c11 bez ostrzeżeń u gracza", !pw.some(x => /^warn|^error/.test(x)), pw);
});

// ---------- d: test ciągły (gracz), Heroizm, cofanie, Dolicz, Krytyczna porażka ----------
await krok("d Test ciągły", async () => {
  const l = await otworz(gr, MED, "postac");
  const przed = (await stan(MED)).ciagle.length;
  await l.locator(".ramka.testy-ciagle a[data-action=itemUtworz]").first().evaluate(e => e.click());
  const nowy = await az(async () => { const s = await stan(MED); return s.ciagle.length > przed && s.ciagle.at(-1); }, 8000);
  R.ok("d1 „+” w ramce Testy ciągłe (gracz) tworzy przedmiot", !!nowy, nowy);
  const arkuszItemu = await gr.evaluate(([n, id]) => { const i = game.actors.getName(n).items.get(id); return { otwarty: !!i.sheet.rendered, pola: [...(i.sheet.element?.querySelectorAll("[name]") ?? [])].map(e => e.name) }; }, [MED, nowy.id]);
  R.ok("d1 okno testu ciągłego ma pola test, cel, okres", ["system.test", "system.cel", "system.okres"].every(x => arkuszItemu.pola.includes(x)), arkuszItemu);
  // Wypełnienie w oknie przedmiotu (jak gracz).
  const idA = await gr.evaluate(([n, id]) => game.actors.getName(n).items.get(id).sheet.id, [MED, nowy.id]);
  const okA = gr.locator("#" + idA);
  if (await okA.count()) {
    await okA.locator("[name=name]").fill("T20 Biblioteka"); await okA.locator("[name=name]").press("Tab").catch(() => {});
    const opcje = await okA.locator("[name='system.test'] option").evaluateAll(o => o.map(x => x.value));
    R.ok("d2 lista testów: umiejętności, atrybuty i statystyki", opcje.includes("u:wiedza") && opcje.some(x => x.startsWith("a:")), opcje.slice(0, 8));
    await okA.locator("[name='system.test']").selectOption("u:wiedza");
    await okA.locator("[name='system.cel']").fill("10"); await okA.locator("[name='system.cel']").press("Tab");
    await okA.locator("[name='system.okres']").fill("1 dzień"); await okA.locator("[name='system.okres']").press("Tab");
    await czekaj(800);
  }
  let s = await az(async () => { const s = await stan(MED); const c = s.ciagle.find(c => c.id === nowy.id); return c?.cel === 10 && c.test === "u:wiedza" && s; }, 6000);
  if (!s) { R.ok("d2 pola z okna przedmiotu zapisane", false, (await stan(MED)).ciagle); await gr.evaluate(([n, id]) => game.actors.getName(n).items.get(id).update({ name: "T20 Biblioteka", "system.test": "u:wiedza", "system.cel": 10, "system.okres": "1 dzień" }), [MED, nowy.id]); }
  else R.ok("d2 pola z okna przedmiotu zapisane", true);
  await zamknijArkusze(gr);
  const l2 = await otworz(gr, MED, "postac");
  const info = await l2.locator(`.ramka.testy-ciagle [data-item-id="${nowy.id}"]`).first().textContent().then(t => t.replace(/\s+/g, " ").trim()).catch(() => "");
  R.ok("d3 ramka pokazuje „Wiedza · 0 / 10 · prób: 0 · 1 dzień”", /0 \/ 10/.test(info) && /prób: 0/.test(info) && /1 dzień/.test(info), info);
  await l2.locator(`.ramka.testy-ciagle [data-item-id="${nowy.id}"] button[data-action=rzutCiaglego]`).first().evaluate(e => e.click());
  let t = await infoTestu(gr);
  R.ok("d4 okno próby: bez pola Trudności, napis „Test ciągły: 0 / 10 sukcesów, próba 1 (1 dzień)”", t.trudnosc === null && /Test ciągły: 0 \/ 10 sukcesów, próba 1 \(1 dzień\)/.test(t.uwaga), [t.trudnosc, t.uwaga]);
  await kosci(gr, ile(4));
  const k = await rzuc(gr, MED);
  s = await stan(MED); let c = s.ciagle.find(c => c.id === nowy.id);
  R.ok("d5 karta „+4, razem 4 / 10”, przedmiot suma 4, prób 1", /„T20 Biblioteka”: \+4, razem 4 \/ 10/.test(k.t) && c.suma === 4 && c.proby === 1, [k.t, c]);
  await kosci(gr, [6]);
  await heroizm(gr, k.id);
  c = await az(async () => { const c = (await stan(MED)).ciagle.find(c => c.id === nowy.id); return c.suma > 4 && c; }, 8000) || (await stan(MED)).ciagle.find(c => c.id === nowy.id);
  let d = await kartaId(gr, k.id);
  const h = c.suma - 4;
  R.ok("d6 Kość Heroizmu po rzucie dopisuje różnicę do przedmiotu i karty", h > 0 && new RegExp(`\\+${4 + h}, razem ${4 + h} / 10`).test(d.t) && c.proby === 1, [c, d.t]);
  // Prawy klik: cofa, drugi przywraca.
  await prawyKlik(gr, li(gr, k.id).locator("[data-ciagly]"));
  c = await az(async () => { const c = (await stan(MED)).ciagle.find(c => c.id === nowy.id); return c.suma === 0 && c; }, 8000) || (await stan(MED)).ciagle.find(c => c.id === nowy.id);
  d = await kartaId(gr, k.id);
  R.ok("d7 prawy klik cofa próbę: suma 0, prób 0, karta „próba cofnięta”", c.suma === 0 && c.proby === 0 && /próba cofnięta/.test(d.t), [c, d.t]);
  await prawyKlik(gr, li(gr, k.id).locator("[data-ciagly]"));
  c = await az(async () => { const c = (await stan(MED)).ciagle.find(c => c.id === nowy.id); return c.suma > 0 && c; }, 8000) || (await stan(MED)).ciagle.find(c => c.id === nowy.id);
  d = await kartaId(gr, k.id);
  R.ok(`d8 drugi prawy klik przywraca: suma ${4 + h}, prób 1`, c.suma === 4 + h && c.proby === 1 && new RegExp(`razem ${4 + h} / 10`).test(d.t), [c, d.t]);
  // Zwykły test Wiedzy z karty: pole „Dolicz do testu ciągłego”.
  const l3 = await otworz(gr, MED, "postac");
  const przyciskWiedzy = await l3.evaluate(el => { const b = el.querySelector("a[data-action=testUmiejetnosci][data-klucz=wiedza]"); if (b) { b.click(); return true; } return false; });
  if (!przyciskWiedzy) await gr.evaluate(async ([n, MOD]) => { const { testUmiejetnosci } = await import(MOD + "walka/testy.mjs"); testUmiejetnosci(game.actors.getName(n), "wiedza"); }, [MED, MOD]);
  t = await infoTestu(gr);
  R.ok("d9 zwykły test Wiedzy: pole „Dolicz do testu ciągłego” z „nie” i testem", t.ciagle.length === 2 && t.ciagle[0] === "nie" && /T20 Biblioteka/.test(t.ciagle[1]) && t.trudnosc !== null, [t.ciagle, t.trudnosc, przyciskWiedzy ? "przycisk z karty" : "wywołanie testUmiejetnosci"]);
  await kosci(gr, ile(10 - (4 + h) + 1));
  const k2 = await rzuc(gr, MED, async o => { await o.locator("select[name=ciagly]").selectOption({ index: 1 }); });
  c = (await stan(MED)).ciagle.find(c => c.id === nowy.id);
  R.ok("d10 test z „Dolicz”: suma ≥ 10, prób 2, karta „Cel osiągnięty”", c.suma >= 10 && c.proby === 2 && /Cel osiągnięty/.test(k2.t), [c, k2.t]);
  // Zwykły test Atletyki nie ma pola „Dolicz” (inna umiejętność).
  await gr.evaluate(async ([n, MOD]) => { const { testUmiejetnosci } = await import(MOD + "walka/testy.mjs"); testUmiejetnosci(game.actors.getName(n), "atletyka"); }, [MED, MOD]);
  t = await infoTestu(gr);
  R.ok("d11 test innej umiejętności (Atletyka) bez pola „Dolicz”", t.ciagle.length === 0, t.ciagle);
  await zamknijOkna(gr);
  // Krytyczna porażka z ramki: „Zacznij od nowa” tylko u MG.
  const l4 = await otworz(gr, MED, "postac");
  await l4.locator(`.ramka.testy-ciagle [data-item-id="${nowy.id}"] button[data-action=rzutCiaglego]`).first().evaluate(e => e.click());
  await kosci(gr, ile(0));
  const k3 = await rzuc(gr, MED);
  const dg = await kartaId(gr, k3.id);
  await az(async () => (await kartaId(mg, k3.id)).przyciski.length > 0, 6000);
  const dmg = await kartaId(mg, k3.id);
  R.ok("d12 Krytyczna porażka: napis na karcie", /Krytyczna porażka: zwykle przepada czas tej próby/.test(dg.t), dg.t);
  R.ok("d12 „Zacznij od nowa” widzi MG, a gracz nie", dmg.przyciski.includes("Zacznij od nowa") && !dg.przyciski.includes("Zacznij od nowa"), { mg: dmg.przyciski, gracz: dg.przyciski });
  await klikKarta(mg, k3.id, "button[data-akcja=ciaglyOdNowa]");
  c = await az(async () => { const c = (await stan(MED)).ciagle.find(c => c.id === nowy.id); return c.suma === 0 && c; }, 8000) || (await stan(MED)).ciagle.find(c => c.id === nowy.id);
  const dpo = await kartaId(mg, k3.id);
  R.ok("d13 „Zacznij od nowa” (MG): suma 0, karta „zaczęty od nowa”, przycisk znika", c.suma === 0 && /zaczęty od nowa, razem 0 \/ 10/.test(dpo.t) && !dpo.przyciski.includes("Zacznij od nowa"), [c, dpo.t, dpo.przyciski]);
  // Heroizm na karcie po „Zacznij od nowa” nic nie dopisuje.
  await ustaw(MED, { "system.heroizm.wartosc": 2 }); await czekaj(500);
  await kosci(gr, [6]); await heroizm(gr, k3.id).catch(e => R.info("heroizm po od nowa: " + e.message));
  await czekaj(800);
  c = (await stan(MED)).ciagle.find(c => c.id === nowy.id);
  R.ok("d14 Kość Heroizmu na karcie po „Zacznij od nowa” nie dopisuje sukcesów", c.suma === 0, c);
  await gr.screenshot({ path: OUT + "190-d-ciagly-gracz.png" });
  const pw = await powiadomienia(gr);
  R.ok("d15 bez ostrzeżeń u gracza", !pw.some(x => /^warn|^error/.test(x)), pw);
});

// ---------- e: ramka, licznik, limit, Nowy tydzień, Nowe Okno, Relacje (MG) ----------
await krok("e Ramka i Relacje", async () => {
  await ustaw(MED, { "system.okno": { akcje: 0, odpoczynek: false, historia: [], dziennik: [] }, "system.heroizm.wartosc": 0, "system.heroizm.brawura": 0 });
  let r = await tekstRamki(mg, MED);
  R.ok("e1 ramka „Czas wolny (Okno)”: licznik 0 / 1, lista pusta", r.akcje === "0" && /\/ 1/.test(r.t) && /jeszcze żadnej/i.test(r.t), r);
  const hmax = (await stan(MED)).hmax;
  await ramka(mg, MED, "relacje");
  const i = await wybierz(mg);
  let s = await az(async () => { const s = await stan(MED); return s.heroizm === 1 && s; }, 6000) || await stan(MED);
  let k = (await ostatnieTeksty(mg, -1))[0];
  R.ok("e2 Relacje: +1 Kość Heroizmu, karta z licznikiem 1 z 1", s.heroizm === 1 && /Relacje: \+1 Kość Heroizmu \(teraz 1, limit \d+\)/.test(k) && /1 z 1/.test(k) && s.okno.akcje === 1, [s.heroizm, k, s.okno]);
  await ramka(mg, MED, "relacje"); await wybierz(mg);
  await az(async () => (await stan(MED)).heroizm === 2, 6000);
  k = (await ostatnieTeksty(mg, -1))[0];
  r = await tekstRamki(mg, MED);
  R.ok("e3 druga akcja: ostrzeżenie ponad limit, ramka czerwona (przekroczone)", /więcej akcji Okna, niż pozwala limit/.test(k) && r.przekroczone && r.akcje === "2", [k, r]);
  // Relacje ponad limit Kości z Woli.
  await ustaw(MED, { "system.heroizm.wartosc": hmax });
  await ramka(mg, MED, "relacje"); await wybierz(mg, { liczy: false });
  await az(async () => (await stan(MED)).heroizm === hmax + 1, 6000);
  k = (await ostatnieTeksty(mg, -1))[0];
  s = await stan(MED);
  R.ok("e4 Relacje ponad limit Kości: ostrzega, ale dodaje; odznaczone „Licz” nie zmienia licznika", s.heroizm === hmax + 1 && /więcej niż limit z Woli/.test(k) && /nie liczy się/.test(k) && s.okno.akcje === 2, [s.heroizm, k, s.okno]);
  // Limit z ustawienia świata.
  await mg.evaluate(T => game.settings.set(T, "akcjeOkna", 3), T); await czekaj(400);
  await zamknijArkusze(mg);
  r = await tekstRamki(mg, MED);
  R.ok("e5 limit z ustawienia świata (3): „/ 3”, bez czerwieni", /\/ 3/.test(r.t) && !r.przekroczone, r);
  await mg.evaluate(T => game.settings.set(T, "akcjeOkna", 1), T);
  // Nowy tydzień.
  await ramka(mg, MED, "nowyTydzien");
  s = await az(async () => { const s = await stan(MED); return s.okno.akcje === 0 && s; }, 6000) || await stan(MED);
  R.ok("e6 Nowy tydzień: licznik 0, Odpoczynek nie, Kości Brawury do limitu, lista akcji zostaje", s.okno.akcje === 0 && !s.okno.odpoczynek && s.brawura === 3 && s.okno.historia.length === 2, s);
  await ramka(mg, MED, "noweOkno");
  s = await az(async () => { const s = await stan(MED); return !s.okno.historia.length && s; }, 6000) || await stan(MED);
  R.ok("e7 Nowe Okno: lista akcji pusta", s.okno.historia.length === 0 && s.okno.akcje === 0, s.okno);
  await zamknijArkusze(mg);
  r = await tekstRamki(mg, MED);
  await mg.screenshot({ path: OUT + "190-e-ramka.png" });
  R.info("ramka: " + r.t);
});

// ---------- f: Odpoczynek według strony ----------
await krok("f Odpoczynek", async () => {
  await ustaw(ODP, { "system.zdrowie.fizyczne": 4, "system.zdrowie.magia": 2, "system.zatrucie.wartosc": 3, "system.zdrowie.obuchowe": 2, "system.okno": { akcje: 0, odpoczynek: false, historia: [] } });
  await czekaj(300);
  await ramka(mg, ODP, "odpoczynek");
  const t = await infoTestu(mg);
  R.ok("f1 Odpoczynek z ramki: test Krzepy; „A co u ciebie?” do zaznaczenia (Rzeczniacy)", t.w.some(w => /Krzepa/.test(w.n)) && t.w.some(w => /A co u ciebie/.test(w.n) && !w.on), opisW(t.w));
  await kosci(mg, ile(3));
  const k = await rzuc(mg, ODP);
  R.ok("f2 karta: przycisk „Wylecz 3 Fizycznych i 3 Zatrucia”", /Wylecz 3/.test(k.t) && /3 Zatrucia/.test(k.t), k.t);
  let s = await stan(ODP);
  R.ok("f2 po teście: Obuchowe 0, znacznik Odpoczynku, licznik akcji bez zmian", s.obu === 0 && s.okno.odpoczynek && s.okno.akcje === 0, s);
  await klikKarta(mg, k.id, "button[data-akcja=wylecz]");
  s = await az(async () => { const s = await stan(ODP); return s.zatrucie !== 3 && s; }, 6000) || await stan(ODP);
  R.ok("f3 „Wylecz”: najpierw „Wyleczone magicznie” 2 → 0, potem Fizyczne 4 → 3, Zatrucie 3 → 0", s.magia === 0 && s.fiz === 3 && s.zatrucie === 0, s);
  const d = await kartaId(mg, k.id);
  R.info("napis po leczeniu: " + d.dom);
  await prawyKlik(mg, li(mg, k.id).locator("[data-cofnij=wylecz]"));
  s = await az(async () => { const s = await stan(ODP); return s.zatrucie === 3 && s; }, 6000) || await stan(ODP);
  R.ok("f4 prawy klik cofa leczenie (magia 2, Fizyczne 4, Zatrucie 3)", s.magia === 2 && s.fiz === 4 && s.zatrucie === 3, s);
  const n0 = await ileWiad(mg);
  // Drugi Odpoczynek w tygodniu: z zakładki Bitwa.
  const lb = await otworz(mg, ODP, "bitwa");
  const bOdp = lb.locator("[data-akcja=odpoczynek]").first();
  if (await bOdp.count()) await bOdp.evaluate(e => e.click()); else await ramka(mg, ODP, "odpoczynek");
  await kosci(mg, ile(1));
  await rzuc(mg, ODP);
  const w = await az(async () => (await ostatnieTeksty(mg, n0)).find(x => /był już Odpoczynek/.test(x)), 6000);
  R.ok("f5 drugi Odpoczynek w tygodniu (z zakładki Bitwa): przypomnienie, że nie jest darmowy", !!w, await ostatnieTeksty(mg, n0));
  // Gracz: Odpoczynek swojej postaci i „Wylecz” z konta gracza.
  await ustaw(MED, { "system.zdrowie.fizyczne": 2, "system.zatrucie.wartosc": 1, "system.okno": { akcje: 0, odpoczynek: false, historia: [] } });
  await az(() => gr.evaluate(n => game.actors.getName(n).system.zdrowie.fizyczne === 2, MED));
  await ramka(gr, MED, "odpoczynek");
  await kosci(gr, ile(2));
  const kg = await rzuc(gr, MED);
  await klikKarta(gr, kg.id, "button[data-akcja=wylecz]");
  s = await az(async () => { const s = await stan(MED); return s.fiz === 0 && s; }, 6000) || await stan(MED);
  R.ok("f6 gracz: „Wylecz” na swojej karcie Odpoczynku leczy (Fizyczne 2 → 0, Zatrucie 1 → 0)", s.fiz === 0 && s.zatrucie === 0, s);
});

// ---------- g: Poszukiwania i cechy plemion w oknie testu ----------
await krok("g Poszukiwania i plemiona", async () => {
  const UM = { szukanie: "Handel", szperanie: "Wiedza", plotkowanie: "Blef" };
  await ustaw(MED, { "system.okno": { akcje: 0, odpoczynek: false, historia: [] } });
  for (const [rodzaj, um] of Object.entries(UM)) {
    await ramka(mg, MED, "poszukiwania");
    const i = await wybierz(mg, { rodzaj });
    const t = await infoTestu(mg);
    const ws = t.w.find(w => /Współpraca/.test(w.n));
    R.ok(`g1 Poszukiwania „${rodzaj}”: tytuł, umiejętność ${um}, Trudność do wpisania; Współpraca (Leorianie) do zaznaczenia`,
      /Poszukiwania:/.test(t.tytul) && t.w.some(w => new RegExp(um, "i").test(w.n)) && t.trudnosc !== null && !!ws && !ws.on, [t.tytul, opisW(t.w), t.uwaga]);
    if (rodzaj === "szukanie") R.ok("g1 opcje rodzaju", (i.opcje.rodzaj ?? []).length === 3, i.opcje.rodzaj);
    await zamknijOkna(mg);
  }
  // Turianie: Niespokojna dusza tylko bez powtórzeń.
  await ustaw(TUR, { "system.okno": { akcje: 0, odpoczynek: false, historia: ["relacje"] } });
  await ramka(mg, TUR, "poszukiwania"); await wybierz(mg, { rodzaj: "szukanie" });
  let t = await infoTestu(mg);
  R.ok("g2 Turianin bez powtórzeń: „Niespokojna dusza” do zaznaczenia", t.w.some(w => /Niespokojna dusza/.test(w.n) && !w.on), opisW(t.w));
  await zamknijOkna(mg);
  await ustaw(TUR, { "system.okno": { akcje: 1, odpoczynek: false, historia: ["poszukiwania"] } });
  await ramka(mg, TUR, "poszukiwania"); await wybierz(mg, { rodzaj: "szukanie" });
  t = await infoTestu(mg);
  R.ok("g3 Turianin z powtórzoną akcją: bez „Niespokojnej duszy”", !t.w.some(w => /Niespokojna dusza/.test(w.n)), opisW(t.w));
  await zamknijOkna(mg);
  // Rzeczniacy: „A co u ciebie?” w Plotkowaniu, nie w Szukaniu.
  await ramka(mg, RZE, "poszukiwania"); await wybierz(mg, { rodzaj: "plotkowanie" });
  t = await infoTestu(mg);
  R.ok("g4 Rzeczniak, Plotkowanie: „A co u ciebie?” (−2) do zaznaczenia", t.w.some(w => /A co u ciebie/.test(w.n) && w.v === "-2" && !w.on), opisW(t.w));
  await zamknijOkna(mg);
  await ramka(mg, RZE, "poszukiwania"); await wybierz(mg, { rodzaj: "szukanie" });
  t = await infoTestu(mg);
  R.ok("g5 Rzeczniak, Szukanie: bez „A co u ciebie?”", !t.w.some(w => /A co u ciebie/.test(w.n)), opisW(t.w));
  await kosci(mg, ile(2));
  const k = await rzuc(mg, RZE);
  const s = await stan(RZE);
  R.ok("g6 po teście Poszukiwań: licznik +1, Poszukiwania na liście", s.okno.akcje >= 1 && s.okno.historia.includes("poszukiwania"), s.okno);
  R.info("karta Poszukiwań: " + k.t.slice(0, 300));
});

// ---------- h: Praca: Walki, Kradzież, Alchemia ----------
await krok("h Walki Kradzież Alchemia", async () => {
  // Walki: postać z Kolczugą.
  await ustaw(WOJ, { "system.zdrowie.fizyczne": 0, "system.okno": { akcje: 0, odpoczynek: false, historia: [] } });
  await ramka(mg, WOJ, "praca"); await wybierz(mg, { rodzaj: "walki" });
  const iw = await wybierz(mg, { umiejetnosc: "bronLekka" });
  R.ok("h1 Walki: umiejętności bojowe", eq((iw.opcje.umiejetnosc ?? []).map(x => x.split("=")[0]).sort(), ["bronCiezka", "bronLekka", "walkaWrecz"]), iw.opcje.umiejetnosc);
  let t = await infoTestu(mg);
  const pula = await oknoTestu(mg).locator("[data-suma]").textContent().then(Number);
  await kosci(mg, [6, 6, ...Array(80).fill(1)]);
  let k = await rzuc(mg, WOJ);
  const brak = (k.k.wyniki ?? k.k.rzut?.wyniki ?? []).filter(x => x < 4).length || pula - 2;
  R.ok(`h2 Walki: zarobek 2 × 10 = 20, obrażenia ${brak} (kości bez sukcesu)`, /Zarobek: 2 sukcesy × 10 groszy = 20 groszy/.test(k.t) && new RegExp(`Obrażenia Fizyczne za kości bez sukcesu: ${brak}`).test(k.t), [pula, k.t]);
  const s0 = await stan(WOJ);
  await klikKarta(mg, k.id, "button[data-akcja=obrazeniaPracy]");
  let s = await az(async () => { const s = await stan(WOJ); return s.fiz > 0 && s; }, 6000) || await stan(WOJ);
  R.ok(`h3 „Przyjmij obrażenia” bez Pancerza (Kolczuga ${s0.pancerz}): Fizyczne ${brak}`, s0.pancerz > 0 && s.fiz === brak, [s0.pancerz, s.fiz]);
  await prawyKlik(mg, li(mg, k.id).locator("[data-cofnij=obrazeniaPracy]"));
  s = await az(async () => { const s = await stan(WOJ); return s.fiz === 0 && s; }, 6000) || await stan(WOJ);
  R.ok("h4 prawy klik cofa obrażenia z Walk", s.fiz === 0, s.fiz);
  await klikKarta(mg, k.id, "button[data-akcja=sakiewka]");
  s = await az(async () => { const s = await stan(WOJ); return s.sakiewka.grosze === 20 && s; }, 6000) || await stan(WOJ);
  R.ok("h5 Walki: „Dodaj do sakiewki” 20 groszy", s.sakiewka.grosze === 20, s.sakiewka);
  // Kradzież: wieś, nieudana (Chłosta) u postaci z Pancerzem.
  await ramka(mg, WOJ, "praca"); await wybierz(mg, { rodzaj: "kradziez" });
  const ik = await wybierz(mg, { miejsce: "wies" }, { zatwierdz: false });
  R.ok("h6 Kradzież: miejsca z nagrodą i Trudnością, umiejętność tylko Kradzież (bez wyboru)", (ik.opcje.miejsce ?? []).length === 4 && !ik.opcje.umiejetnosc && /Trudność 1/.test(ik.opcje.miejsce?.[0] ?? ""), ik.opcje);
  await wybierz(mg, { miejsce: "wies" });
  t = await infoTestu(mg);
  R.ok("h7 okno Kradzieży: Trudność 1 wpisana, test Kradzieży", t.trudnosc === "1" && t.w.some(w => /Kradzież/.test(w.n)), [t.trudnosc, opisW(t.w), t.uwaga]);
  await kosci(mg, ile(0));
  k = await rzuc(mg, WOJ);
  const pol = Math.floor(s0.max / 2);
  R.ok(`h8 Kradzież nieudana we wsi: Chłosta, przycisk „Przyjmij obrażenia Fizyczne: ${pol}”`, /Chłosta/.test(k.t) && new RegExp(`Przyjmij obrażenia Fizyczne: ${pol}`).test(k.t), k.t);
  await klikKarta(mg, k.id, "button[data-akcja=obrazeniaPracy]");
  s = await az(async () => { const s = await stan(WOJ); return s.fiz > 0 && s; }, 6000) || await stan(WOJ);
  R.ok(`h9 Chłosta u postaci z Pancerzem: Fizyczne ${pol} (bez Pancerza i Odporności)`, s.fiz === pol, s.fiz);
  await ustaw(WOJ, { "system.zdrowie.fizyczne": 0 });
  // Kradzież udana w miasteczku: 4 sukcesy → 40 groszy.
  await ramka(mg, WOJ, "praca"); await wybierz(mg, { rodzaj: "kradziez" }); await wybierz(mg, { miejsce: "miasteczko" });
  t = await infoTestu(mg);
  await kosci(mg, ile(4));
  k = await rzuc(mg, WOJ);
  R.ok("h10 Kradzież w miasteczku, 4 sukcesy: 40 groszy i „Dodaj do sakiewki”", t.trudnosc === "2" && /40 groszy/.test(k.t) && /Dodaj do sakiewki \(40 groszy\)/.test(k.t), [t.trudnosc, k.t]);
  // Miasto, nieudana: Więzienie 2 Okna za brakujący sukces.
  await ramka(mg, WOJ, "praca"); await wybierz(mg, { rodzaj: "kradziez" }); await wybierz(mg, { miejsce: "miasto" });
  await kosci(mg, ile(1));
  k = await rzuc(mg, WOJ);
  R.ok("h11 Kradzież w mieście, 1 z 3: Więzienie, 4 Okna", /Więzienie\. Okna w więzieniu: 4/.test(k.t), k.t);
  await ramka(mg, WOJ, "praca"); await wybierz(mg, { rodzaj: "kradziez" }); await wybierz(mg, { miejsce: "dwor" });
  await kosci(mg, ile(0));
  k = await rzuc(mg, WOJ);
  R.ok("h12 Kradzież na dworze, nieudana: Obcięcie Ręki, MG dodaje Kalectwo", /Obcięcie Ręki/.test(k.t) && /Kalectwo/.test(k.t) && !/Przyjmij/.test(k.t), k.t);
  // Alchemia: Maz z Zestawem w schowku i Pracownią.
  await ustaw(MAZ, { "system.okno": { akcje: 0, odpoczynek: false, historia: [] } });
  await ramka(mg, MAZ, "praca"); await wybierz(mg, { rodzaj: "alchemia" });
  t = await infoTestu(mg);
  const zest = t.w.filter(w => /Zestaw Alchemiczny/.test(w.n)), prac = t.w.find(w => /Pracownia Alchemiczna/.test(w.n));
  R.ok("h13 Alchemia: Zestaw (+2, ze schowka) i Pracownia (+5) zaznaczone, bez dubla", zest.length === 1 && zest[0].on && zest[0].v === "2" && prac?.on && prac.v === "5", opisW(t.w));
  await kosci(mg, ile(3));
  k = await rzuc(mg, MAZ);
  R.ok("h14 Alchemia z Bagienną Alchemią: 3 + 1 darmowy = łączny poziom 4", /Bagienna Alchemia: darmowe sukcesy \+1/.test(k.t) && /łącznym poziomie 4/.test(k.t), k.t);
  const sm = await stan(MAZ);
  R.ok("h15 Alchemia liczy się jako akcja Okna (Praca)", sm.okno.akcje === 1 && sm.okno.historia.includes("praca"), sm.okno);
});

// ---------- i: cechy w Pracy: Tołhaj, Polowanie, Trochę boli…, Krąg Walki ----------
await krok("i Cechy Pracy", async () => {
  await ramka(mg, KHA, "praca"); await wybierz(mg, { rodzaj: "kradziez" });
  const ik = await wybierz(mg, { umiejetnosc: "bronLekka", miejsce: "wies" }, { zatwierdz: false });
  const um = (ik.opcje.umiejetnosc ?? []).map(x => x.split("=")[0]);
  R.ok("i1 Tołhaj (Kharowie): Kradzież także Bronią Ciężką, Lekką, Walką Wręcz i Alchemią", eq(um.sort(), ["alchemia", "bronCiezka", "bronLekka", "kradziez", "walkaWrecz"]), um);
  await wybierz(mg, { umiejetnosc: "bronLekka", miejsce: "wies" });
  let t = await infoTestu(mg);
  R.ok("i1 okno testu Kradzieży Bronią Lekką", t.w.some(w => /Broń Lekka/.test(w.n)), opisW(t.w));
  await zamknijOkna(mg);
  // Polowanie.
  await ustaw(LUB, { "system.okno": { akcje: 0, odpoczynek: false, historia: [] } });
  await ramka(mg, LUB, "praca");
  const ip = await wybierz(mg, { rodzaj: "polowanie" });
  R.ok("i2 Polowanie (Luborianie) na liście rodzajów", (ip.opcje.rodzaj ?? []).some(x => x.startsWith("polowanie")), ip.opcje.rodzaj);
  const ip2 = await wybierz(mg, { umiejetnosc: "percepcja" });
  R.ok("i2 Polowanie: Percepcja albo Zwierzęta", eq((ip2.opcje.umiejetnosc ?? []).map(x => x.split("=")[0]), ["percepcja", "zwierzeta"]), ip2.opcje.umiejetnosc);
  await kosci(mg, ile(2));
  let k = await rzuc(mg, LUB);
  let s = await stan(LUB);
  R.ok("i3 Polowanie: 10 groszy, nie zużywa akcji Okna", /2 sukcesy × 5 groszy = 10 groszy/.test(k.t) && s.okno.akcje === 0 && /Polowanie: darmowa/.test(k.t), [k.t, s.okno]);
  // Trochę boli, ale dam radę… (Panorianie).
  await ustaw(PAN, { "system.okno": { akcje: 0, odpoczynek: false, historia: [] } });
  await ramka(mg, PAN, "praca");
  const ipa = await wybierz(mg, { rodzaj: "zarobkowa", wOdpoczynku: true });
  R.ok("i4 Panorianin: pole „W czasie Odpoczynku” w oknie Pracy", ipa.pola.some(p => p.n === "wOdpoczynku"), ipa.pola.map(p => p.t));
  await wybierz(mg, { umiejetnosc: "handel" });
  t = await infoTestu(mg);
  R.ok("i5 Praca w czasie Odpoczynku: pozycja kary −2 zaznaczona", t.w.some(w => /Trochę boli/.test(w.n) && w.v === "-2" && w.on), opisW(t.w));
  await kosci(mg, ile(1));
  k = await rzuc(mg, PAN);
  s = await stan(PAN);
  R.ok("i6 Praca w czasie Odpoczynku nie zużywa akcji Okna i ma przypomnienie", s.okno.akcje === 0 && /Praca w czasie Odpoczynku/.test(k.t), [s.okno, k.t]);
  await ramka(mg, PAN, "odpoczynek");
  t = await infoTestu(mg);
  R.ok("i7 Panorianin, test Odpoczynku: „Trochę boli…” (−2) do zaznaczenia", t.w.some(w => /Trochę boli/.test(w.n) && w.v === "-2" && !w.on), opisW(t.w));
  await zamknijOkna(mg);
  // Krąg Walki (Beregowie): dwa okna testu po kolei.
  await ustaw(BER, { "system.okno": { akcje: 0, odpoczynek: false, historia: [] } });
  await ramka(mg, BER, "praca");
  await wybierz(mg, { rodzaj: "zarobkowa", zPlotkowaniem: true });
  await wybierz(mg, { umiejetnosc: "handel" });
  t = await infoTestu(mg);
  R.ok("i8 Krąg Walki: pierwszy test Pracy z karą −2", /Praca/.test(t.tytul) && t.w.some(w => /Krąg Walki/.test(w.n) && w.v === "-2" && w.on), [t.tytul, opisW(t.w)]);
  await kosci(mg, ile(2));
  const n0 = await ileWiad(mg);
  await oknoTestu(mg).locator("button[data-action=ok]").click();
  const drugie = await az(async () => { const o = oknoTestu(mg); return await o.count() && /Plotkowanie/.test(await o.locator(".window-title").first().textContent()); }, 10000);
  t = drugie ? await infoTestu(mg) : null;
  R.ok("i9 Krąg Walki: potem drugie okno, Plotkowanie (Blef) z karą −2", !!drugie && t.w.some(w => /Blef/.test(w.n)) && t.w.some(w => /Krąg Walki/.test(w.n) && w.v === "-2"), t ? [t.tytul, opisW(t.w)] : "brak drugiego okna");
  if (drugie) { await kosci(mg, ile(1)); await oknoTestu(mg).locator("button[data-action=ok]").click(); await czekaj(1500); }
  s = await stan(BER);
  const teksty = await ostatnieTeksty(mg, n0);
  R.ok("i10 Krąg Walki: jedna akcja Okna, dwie karty", s.okno.akcje === 1 && teksty.filter(x => /Zarobek|Plotkowanie/.test(x)).length >= 2, [s.okno, teksty.map(x => x.slice(0, 80))]);
});

// ---------- s: Stary: dwie akcje Treningu na nową umiejętność; Mocna Głowa: Odporność ----------
await krok("s Stary i Mocna Głowa", async () => {
  const dodaj = nazwa => mg.evaluate(async ([n, nazwa]) => {
    const p = game.packs.get("tales-of-eleora-core.atuty"), e = (await p.getIndex()).find(x => x.name === nazwa);
    const d = (await p.getDocument(e._id)).toObject(); delete d._id;
    const a = game.actors.getName(n), przed = a.system.odpornosc.wartosc;
    const [i] = await a.createEmbeddedDocuments("Item", [d], { eleoraBezPytan: true });
    return { id: i.id, roznica: a.system.odpornosc.wartosc - przed, koszt: i.system.koszt };
  }, [MED, nazwa]);
  const stary = await dodaj("Stary"), glowa = await dodaj("Mocna Głowa");
  try {
    R.ok("s1 Mocna Głowa: Odporność o 1 większa, koszt 30; Stary: koszt 10", glowa.roznica === 1 && glowa.koszt === 30 && stary.koszt === 10, [glowa, stary]);
    await mg.evaluate(async n => { await game.actors.getName(n).unsetFlag("tales-of-eleora", "treningi"); }, MED);
    await ustaw(MED, { "system.umiejetnosci.plywanie.poziom": 0, "system.okno": { akcje: 0, odpoczynek: false, historia: [] } });
    for (const [nr, re] of [[1, /Stary: to pierwsza udana akcja Treningu\. Żeby nauczyć się umiejętności Pływanie, postać potrzebuje jeszcze jednej/], [2, /Stary: postać ma już dwie udane akcje Treningu i może nauczyć się umiejętności Pływanie/]]) {
      await ramka(mg, MED, "trening");
      await wybierz(mg, { cel: "umiejetnosc:plywanie" });
      const t = await infoTestu(mg);
      R.ok(`s2 okno ${nr}. Treningu przypomina o dwóch akcjach`, /Stary: nauka umiejętności na 1 poziom wymaga dwóch udanych akcji Treningu\./.test(t.uwaga), t.uwaga);
      await kosci(mg, ile(1));
      const k = await rzuc(mg, MED);
      R.ok(`s3 karta ${nr}. Treningu`, re.test(k.t), k.t);
      if (nr === 1) { await klikKarta(mg, k.id, "button[data-akcja=trening]"); await az(async () => (await stan(MED)).treningi.length, 8000); }
    }
  } finally {
    await mg.evaluate(async ([n, ids]) => { const a = game.actors.getName(n); await a.deleteEmbeddedDocuments("Item", ids); await a.unsetFlag("tales-of-eleora", "treningi"); }, [MED, [stary.id, glowa.id]]);
  }
});

// ---------- j: Trening reszta: nauka, Trening Bojowy, Wola ----------
await krok("j Trening reszta", async () => {
  await ustaw(MED, { "system.okno": { akcje: 0, odpoczynek: false, historia: [] } });
  await ramka(mg, MED, "trening");
  await wybierz(mg, { cel: "nauka" }, { zatwierdz: false });
  await oknoCzasu(mg).locator("[name=nazwa]").fill("Trening Bojowy");
  const n0 = await ileWiad(mg);
  await oknoCzasu(mg).locator("button[data-action=ok]").click();
  const w = await az(async () => (await ostatnieTeksty(mg, n0)).find(x => /nauka/.test(x)), 6000);
  const s = await stan(MED);
  R.ok("j1 nauka: karta „Trening: nauka „Trening Bojowy”…”, bez testu, licznik +1", /nauka „Trening Bojowy”\. Dodaj ją na karcie postaci/.test(w ?? "") && s.okno.akcje === 1 && s.okno.historia.includes("trening") && !(await oknoTestu(mg).count()), [w, s.okno]);
  // Wola: 20 PD za poziom według zasad.
  await ramka(mg, MED, "trening");
  const i = await wybierz(mg, {}, { zatwierdz: false });
  const wola = (i.opcje.cel ?? []).find(x => x.startsWith("atrybut:wola="));
  const sila = (i.opcje.cel ?? []).find(x => x.startsWith("atrybut:sila="));
  R.info(`Wola: ${wola} | Siła: ${sila}`);
  await zamknijOkna(mg);
  // Kawalerzysta, Trening Bojowy: zniżka na Broń Ciężką 3 przepada po „Podnieś”.
  await ustaw(KAW, { "system.umiejetnosci.bronCiezka.poziom": 2 });
  await ramka(mg, KAW, "trening");
  const ik = await wybierz(mg, {}, { zatwierdz: false });
  const bc = (ik.opcje.cel ?? []).find(x => x.startsWith("umiejetnosc:bronCiezka="));
  R.info("Kawalerzysta, Broń Ciężka: " + bc);
  if (!bc) { R.ok("j2 Kawalerzysta: Broń Ciężka 2 → 3 na liście (poziom do kupienia)", false, ik.opcje.cel); return; }
  await wybierz(mg, { cel: "umiejetnosc:bronCiezka" });
  await kosci(mg, ile(3));
  const k = await rzuc(mg, KAW);
  await klikKarta(mg, k.id, "button[data-akcja=trening]");
  let st = await az(async () => { const s = await stan(KAW); return s.treningi.length && s; }, 6000) || await stan(KAW);
  R.ok("j2 zniżka zapisana na Broń Ciężką 3", st.treningi.some(x => x.klucz === "bronCiezka" && x.poziom === 3), st.treningi);
  const przed = await kosztPD(mg, KAW, "Broń Ciężka");
  // „Podnieś” przy Treningu Bojowym (Elear 3).
  const l = await otworz(mg, KAW, "archetyp");
  const pod = l.locator("button.podnies-darmowy").first();
  const ilePod = await l.locator("button.podnies-darmowy").count();
  R.info(`przyciski „Podnieś”: ${ilePod}`);
  if (!ilePod) { R.ok("j3 przycisk „Podnieś” Treningu Bojowego", false, "brak przycisku"); return; }
  const etykiety = await l.locator("button.podnies-darmowy").allTextContents();
  const nr = etykiety.findIndex(x => /Ciężk/.test(x));
  await l.locator("button.podnies-darmowy").nth(nr >= 0 ? nr : 0).evaluate(e => e.click());
  await czekaj(800);
  const dlg = mg.locator(".application.dialog:not(.eleora-okno-testu)").last();
  if (await dlg.count() && await dlg.isVisible().catch(() => false)) { await dlg.locator("select[name=umiejetnosc]").selectOption("bronCiezka").catch(() => {}); await dlg.locator("button[data-action=ok]").click().catch(() => {}); }
  await az(async () => (await mg.evaluate(n => game.actors.getName(n).system.umiejetnosci.bronCiezka.poziom, KAW)) === 3, 6000);
  const po = await kosztPD(mg, KAW, "Broń Ciężka");
  const pd = await mg.evaluate(n => game.actors.getName(n).system.pd.wydane, KAW);
  R.ok("j3 po „Podnieś” Broń Ciężka 3 darmowa: zniżka z Treningu się nie sumuje (brak „zniżka z Treningu”, koszt nie ujemny)", !po.some(x => /zniżka z Treningu/.test(x)) && !po.some(x => /-\d/.test(x.split(" ").at(-1))), { przed, po, etykiety, pd });
  // Cofnięcie darmowego poziomu, żeby kolejne przebiegi zaczynały od 2.
  const cof = l.locator("[data-action=darmowyCofnij]").first();
  if (await cof.count()) await cof.evaluate(e => e.click());
});

// ---------- m: dodatki: trening bez sukcesu, Walki z Heroizmem ----------
await krok("m Dodatki", async () => {
  await ramka(mg, MED, "trening"); await wybierz(mg, { cel: "umiejetnosc:atletyka" });
  await kosci(mg, ile(0));
  let k = await rzuc(mg, MED);
  R.ok("m1 Trening z 0 sukcesów: „Trening się nie udaje”, bez przycisku zapisu", /Trening się nie udaje/.test(k.t) && !/Zapisz zniżkę/.test(k.t), k.t);
  await ustaw(WOJ, { "system.heroizm.wartosc": 2, "system.zdrowie.fizyczne": 0 });
  await ramka(mg, WOJ, "praca"); await wybierz(mg, { rodzaj: "walki" }); await wybierz(mg, { umiejetnosc: "bronLekka" });
  await kosci(mg, [6, ...Array(80).fill(1)]);
  k = await rzuc(mg, WOJ);
  const przed = +(k.t.match(/Przyjmij obrażenia Fizyczne: (\d+)/)?.[1] ?? -1);
  await kosci(mg, [6]); await heroizm(mg, k.id);
  const d = await az(async () => { const d = await kartaId(mg, k.id); return /Kości Heroizmu/.test(d.t) && d; }, 6000) || await kartaId(mg, k.id);
  const po = +(d.t.match(/Przyjmij obrażenia Fizyczne: (\d+)/)?.[1] ?? -1);
  R.ok("m2 Walki: Kość Heroizmu zwiększa zarobek, obrażeń nie zmniejsza", po === przed && po > 0 && !/= 10 groszy/.test(d.t), [przed, po, d.t]);
});

// ---------- k: kontrast w ciemnym motywie ----------
await krok("k Kontrast", async () => {
  if (!(await stan(MED)).ciagle.length) await mg.evaluate(n => game.actors.getName(n).createEmbeddedDocuments("Item", [{ name: "T20 Biblioteka", type: "ciagly", system: { test: "u:wiedza", cel: 10, suma: 3, proby: 1, okres: "1 dzień" } }]), MED);
  await motyw(gr, "dark"); await czekaj(800);
  await zamknijArkusze(gr);
  const l = await otworz(gr, MED, "postac"); await czekaj(500);
  const kr = await kontrast(l.locator(".ramka.okno-czasu").first());
  const kc = await kontrast(l.locator(".ramka.testy-ciagle").first());
  R.ok("k1 ramka „Czas wolny (Okno)” w ciemnym motywie: kontrast ≥ 4,5", kr.min >= 4.5, kr);
  R.ok("k1 ramka „Testy ciągłe” w ciemnym motywie: kontrast ≥ 4,5", kc.min >= 4.5, kc);
  await l.screenshot({ path: OUT + "190-k-arkusz-ciemny.png" });
  // Okno akcji Pracy.
  await ramka(gr, MED, "praca");
  const oc = oknoCzasu(gr); await oc.waitFor();
  const ko = await kontrast(oc);
  R.ok("k2 okno wyboru Pracy w ciemnym motywie: kontrast ≥ 4,5", ko.min >= 4.5, ko);
  await oc.screenshot({ path: OUT + "190-k-okno-pracy-ciemne.png" });
  await zamknijOkna(gr);
  // Okno Opieki z długą listą pacjentów: czy przycisk „Rzuć” mieści się na ekranie.
  await ramka(gr, MED, "opieka");
  const op = oknoCzasu(gr); await op.waitFor();
  const geo = await op.evaluate(el => { const r = el.getBoundingClientRect(), b = el.querySelector("button[data-action=ok]")?.getBoundingClientRect(); return { h: Math.round(r.height), top: Math.round(r.top), dol: Math.round(r.bottom), przycisk: b ? Math.round(b.bottom) : null, okno: innerHeight, pacjentow: el.querySelectorAll("input[type=checkbox]").length - 1 }; });
  R.ok("k2 okno Opieki: przycisk „Rzuć” na ekranie także przy długiej liście pacjentów", geo.przycisk !== null && geo.przycisk <= geo.okno, geo);
  const kop = await kontrast(op);
  R.ok("k2 okno Opieki w ciemnym motywie: kontrast ≥ 4,5", kop.min >= 4.5, kop);
  await gr.screenshot({ path: OUT + "190-k-okno-opieki-ciemne.png" });
  await zamknijOkna(gr);
  // Okno testu z polem „Dolicz”.
  const id = (await stan(MED)).ciagle[0]?.id;
  if (id) {
    await gr.evaluate(async ([n, MOD]) => { const { testUmiejetnosci } = await import(MOD + "walka/testy.mjs"); testUmiejetnosci(game.actors.getName(n), "wiedza"); }, [MED, MOD]);
    const o = oknoTestu(gr); await o.waitFor();
    const kt = await kontrast(o);
    R.ok("k3 okno testu z polem „Dolicz do testu ciągłego”: kontrast ≥ 4,5", kt.min >= 4.5, kt);
    await o.screenshot({ path: OUT + "190-k-okno-testu-ciemne.png" });
    await zamknijOkna(gr);
  }
  // Karty czatu: Opieka, Praca, Trening, test ciągły.
  const ids = await gr.evaluate(() => {
    const T = "tales-of-eleora"; const m = game.messages.contents; const ost = f => m.filter(x => f(x.flags[T]?.karta ?? {})).at(-1)?.id;
    return { opieka: ost(k => k.opieka), praca: ost(k => k.praca), trening: ost(k => k.trening), ciagly: ost(k => k.ciagly) };
  });
  for (const [n, mid] of Object.entries(ids)) {
    if (!mid) { R.ok(`k4 karta ${n} w czacie`, false, "brak karty"); continue; }
    const loc = li(gr, mid).locator(".message-content"); await loc.scrollIntoViewIfNeeded().catch(() => {});
    const kk = await kontrast(loc);
    R.ok(`k4 karta „${n}” w ciemnym motywie: kontrast ≥ 4,5`, kk.min >= 4.5, kk);
    await li(gr, mid).screenshot({ path: OUT + `190-k-karta-${n}-ciemna.png` }).catch(() => {});
  }
  await motyw(gr, ustawienia?.ui?.colorScheme?.applications ?? "");
});

// ---------- l: bez MG (ostatni) ----------
await krok("l bez MG", async () => {
  await mg.evaluate(([T, a]) => game.settings.set(T, "akcjeOkna", a), [T, ustawienia?.akcjeOkna ?? 1]);
  await ustaw(PAC, { "system.zdrowie.fizyczne": 2 }); await ustaw(MED, { "system.zdrowie.fizyczne": 2, "system.sakiewka": { gryfy: 0, grosze: 0 } });
  await az(() => gr.evaluate(([a, b]) => game.actors.getName(a)?.system.zdrowie.fizyczne === 2 && game.actors.getName(b).system.zdrowie.fizyczne === 2, [PAC, MED]));
  await mg.context().browser().close().catch(() => {}); mgObecny = false;
  const bezMG = await az(() => gr.evaluate(() => !game.users.activeGM), 20000);
  R.ok("l0 gracz widzi, że MG wyszedł", bezMG);
  await ramka(gr, MED, "opieka");
  const info = await wybierz(gr, {}, { zatwierdz: false });
  const pac = info.pola.find(x => x.t.startsWith(PAC)), ja = info.pola.find(x => x.t.startsWith(MED));
  await wybierz(gr, { [pac?.n ?? "p0"]: true, [ja?.n ?? "p1"]: true });
  await kosci(gr, ile(2));
  const k = await rzuc(gr, MED);
  const cel = await gr.evaluate(([id, n]) => game.messages.get(id).flags["tales-of-eleora"].karta.opieka.cele.findIndex(c => c.nazwa === n), [k.id, PAC]);
  await powiadomienia(gr);
  await klikKarta(gr, k.id, `button[data-akcja=opieka][data-cel="${cel}"]`);
  await czekaj(800);
  const pw = await powiadomienia(gr);
  let s = await stan(PAC, gr);
  R.ok("l1 bez MG: „Wylecz 1” na pacjencie innego gracza nie leczy i ostrzega, że trzeba MG", s.fiz === 2 && pw.some(x => /MG/.test(x)), [s.fiz, pw]);
  await klikKarta(gr, k.id, `button[data-akcja=opieka][data-cel="${cel === 0 ? 1 : 0}"]`);
  s = await az(async () => { const s = await stan(MED, gr); return s.fiz === 1 && s; }, 6000) || await stan(MED, gr);
  R.ok("l2 bez MG: „Wylecz 1” na własnej postaci działa", s.fiz === 1, s.fiz);
  await prawyKlik(gr, li(gr, k.id).locator("[data-cofnij^='opieka:']").first());
  s = await az(async () => { const s = await stan(MED, gr); return s.fiz === 2 && s; }, 6000) || await stan(MED, gr);
  R.ok("l3 bez MG: prawy klik cofa punkt własnej postaci", s.fiz === 2, s.fiz);
  // Sakiewka bez MG.
  await ramka(gr, MED, "praca"); await wybierz(gr, { rodzaj: "zarobkowa" }); await wybierz(gr, { umiejetnosc: "handel" });
  await kosci(gr, ile(2));
  const kp = await rzuc(gr, MED);
  await klikKarta(gr, kp.id, "button[data-akcja=sakiewka]");
  s = await az(async () => { const s = await stan(MED, gr); return s.sakiewka.grosze === 10 && s; }, 6000) || await stan(MED, gr);
  R.ok("l4 bez MG: „Dodaj do sakiewki” działa (10 groszy)", s.sakiewka.grosze === 10, s.sakiewka);
  await prawyKlik(gr, li(gr, kp.id).locator("[data-cofnij=sakiewka]"));
  s = await az(async () => { const s = await stan(MED, gr); return s.sakiewka.grosze === 0 && s; }, 6000) || await stan(MED, gr);
  R.ok("l5 bez MG: prawy klik cofa sakiewkę", s.sakiewka.grosze === 0, s.sakiewka);
});

R.ok("konsola bez błędów JS w całym przebiegu", wszystkieBledy.length === 0, wszystkieBledy.slice(0, 10));
R.podsumuj();
await b.close();
process.exit(0);

function eq(a, v) { return JSON.stringify(a) === JSON.stringify(v); }
