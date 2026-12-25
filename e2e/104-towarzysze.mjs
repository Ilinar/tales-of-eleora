// Zwierzęcy Towarzysze (Władca Bestii): ramka na karcie, kopia bestii, prawa właściciela, Komendy, Więź Empatyczna,
// śmierć jednej strony, zdolności typów (Psubrat, Sokolnik, Treser, Asan), Zasłona Towarzysza, okno atutu, ciemny motyw.
// Źródło: docs/POSTEPY.md („Zwierzęcy Towarzysze”, obie części) i docs/BESTIE-STAN.md, etap B.
// Uruchomienie: node 104-towarzysze.mjs [wzorzec nazwy kroku]. Konta: Gamemaster i Gracz. Własna scena „T8T Towarzysze”
// (na końcu wraca poprzednio aktywna scena). Przedrostek aktorów: „T8T ”, kopie towarzyszy kończą się „(T8T …)”.
import { przegladarka, zaloguj, Raport, kosci, arkusz, OUT, czekaj, az, eq, karta, kartaId, rzut, li, klik, cel, motyw, T, MOD } from "./pom.mjs";
const R = new Raport(), b = await przegladarka();
let [mg, gr] = await Promise.all([zaloguj(b, "Gamemaster"), zaloguj(b, "Gracz")]);
const stare = []; // błędy konsoli stron, które padły i zostały zastąpione nowym logowaniem
/** Strona żyje, gdy odpowiada na proste zapytanie. */
const zyje = p => Promise.race([p.evaluate(() => !!game.ready), czekaj(5000).then(() => false)]).catch(() => false);
/**
 * Przed ciężkimi krokami: zamknięte okna i świeżo wczytana strona (mniej pamięci w swiftshader). Strona, która padła
 * („Target crashed”), dostaje nowe logowanie. Samo przeładowanie można wyłączyć: ODSWIEZ=0.
 */
async function odswiez() {
  for (const [nazwa, p] of [["Gamemaster", mg], ["Gracz", gr]]) {
    let nowa = p;
    if (!(await zyje(p))) { console.log(`  · ${nazwa}: strona nie odpowiada, nowe logowanie`); stare.push(...p.bledy); await p.context().close().catch(() => {}); nowa = await zaloguj(b, nazwa); }
    else if (process.env.ODSWIEZ !== "0") {
      await p.evaluate(async () => { for (const a of [...foundry.applications.instances.values()]) if (a.hasFrame && a.rendered) await a.close().catch(() => {}); }).catch(() => {});
      await p.reload(); await p.waitForFunction(() => window.game?.ready === true, null, { timeout: 90000 }); await czekaj(1500);
    }
    if (nazwa === "Gamemaster") mg = nowa; else gr = nowa;
  }
  for (const p of [mg, gr]) { await lapOstrzezenia(p); await p.evaluate(S => game.scenes.getName(S)?.view(), S).catch(() => {}); }
  await czekaj(1500);
}
const krok = async (n, f) => {
  if (process.argv[2] && n !== "przygotuj" && !new RegExp(process.argv[2]).test(n)) return;
  console.log(`— ${n}`);
  try { await f(); } catch (e) {
    R.ok(n, false, e.message.replace(/\u001b\[\d+m/g, "").slice(0, 500));
    const plik = n.replace(/[^\p{L}\d]+/gu, "-").slice(0, 40);
    if (/crashed|closed/i.test(e.message)) await odswiez().catch(x => console.log("  · odświeżenie po awarii nieudane: " + x.message));
    await mg.screenshot({ path: OUT + `104-${plik}-mg.png` }).catch(() => {}); await gr.screenshot({ path: OUT + `104-${plik}-gr.png` }).catch(() => {});
    for (const p of [mg, gr]) await p.evaluate(async () => { for (const a of [...foundry.applications.instances.values()]) if (a.hasFrame && a.rendered && /dialog|eleora-okno-testu/.test(a.element?.className)) await a.close().catch(() => {}); }).catch(() => {});
  }
};

const S = "T8T Towarzysze", A = "T8T Ala", W = "T8T Wilk", WA = "T8T Wilk A", WB = "T8T Wilk B";
const SO = "T8T Sokolnik", TR = "T8T Treser", AS = "T8T Asan", WZ = "T8T Wierzchowiec";
const P = `Pies (${A})`, WK = `${W} (${A})`, WBK = `${WB} (${A})`, SOK = `Sokół Turiański (${SO})`, PT = `Pies (${TR})`, WZK = `${WZ} (${AS})`;
// „AudioContext encountered an error” to szum przeglądarki bez urządzenia dźwiękowego, nie błąd systemu.
const bledy = () => [...stare, ...mg.bledy, ...gr.bledy].filter(t => !/AudioContext encountered an error/.test(t));

// ---------- pomocniki ----------
/** Stan aktora świata (postać albo bestia) po nazwie. */
const aktor = (p, n) => p.evaluate(n => {
  const a = game.actors.getName(n); if (!a) return null; const s = a.system;
  return { id: a.id, uuid: a.uuid, A: s.akcje?.wartosc, R: s.reakcje?.wartosc, obrona: s.obrona?.wartosc, pancerz: s.pancerz?.wartosc,
    intuicja: s.atrybuty?.intuicja?.pula, fiz: s.zdrowie?.fizyczne, obu: s.zdrowie?.obuchowe, hp: s.zdrowie?.value, max: s.zdrowie?.max,
    tow: s.towarzysze ?? null, cele: (s.walka?.cele ?? []).map(c => c.nazwa), owner: a.isOwner, stany: { ...(a.stany ?? {}) }, martwy: a.statuses.has("martwy"),
    efekty: a.items.filter(i => i.type === "efekt").map(i => ({ n: i.name, koniec: i.system.koniec, e: i.system.efekty.map(e => `${e.rodzaj}:${e.cel}:${e.wartosc}${e.naPoziom ? ":" + e.naPoziom : ""}`) })) };
}, n);
/** Stan aktora żetonu na scenie (wrogie, niepowiązane Wilki). */
const zeton = (p, n) => p.evaluate(n => { const t = canvas.tokens.placeables.find(t => t.name === n); const a = t?.actor; return a && { uuid: a.uuid, link: t.document.actorLink, actorId: t.document.actorId, fiz: a.system.zdrowie.fizyczne, hp: a.system.zdrowie.value, stany: { ...(a.stany ?? {}) } }; }, n);
const uuidKomp = (pack, n) => mg.evaluate(async ([pack, n]) => (await game.packs.get(`tales-of-eleora-core.${pack}`).getIndex()).find(x => x.name === n)?.uuid, [pack, n]);
const policz = (p, n) => p.evaluate(n => game.actors.filter(a => a.name === n).length, n);
/** Karta postaci na danej zakładce. */
async function otworz(p, n, zak) { const l = await arkusz(p, n); if (zak) { await l.locator(`.zakladki [data-zakladka=${zak}], [data-action=zakladka][data-zakladka=${zak}]`).first().click(); await czekaj(350); } return l; }
/**
 * Prawdziwe zdarzenie drop na elemencie karty postaci: dane {type: "Actor", uuid} jak przy przeciąganiu z listy aktorów,
 * ze sceny albo z kompendium. Obsługuje je ActorSheetV2 (DragDrop) → ArkuszPostaci._onDropActor.
 */
const upusc = (p, n, uuid, sel = "[data-strefa=towarzysze]") => p.evaluate(async ([n, uuid, sel]) => {
  const a = game.actors.getName(n); if (!a.sheet.rendered) await a.sheet.render(true);
  for (let i = 0; i < 50 && !a.sheet.element?.querySelector(sel); i++) await new Promise(r => setTimeout(r, 100));
  const el = a.sheet.element.querySelector(sel); if (!el) throw new Error("brak elementu " + sel);
  const dt = new DataTransfer(); dt.setData("text/plain", JSON.stringify({ type: "Actor", uuid }));
  el.dispatchEvent(new DragEvent("dragover", { bubbles: true, cancelable: true, dataTransfer: dt }));
  el.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: dt }));
}, [n, uuid, sel]);
/** MG nadaje graczowi prawa właściciela (skrót dla kroków, które nie sprawdzają przycisku w ramce). */
const nadaj = n => mg.evaluate(async n => { const u = game.users.getName("Gracz").id; await game.actors.getName(n).update({ [`ownership.${u}`]: 3 }); }, n);
/** Żeton towarzysza na scenie (powiązany z aktorem świata). */
const postawZeton = (n, x, y) => mg.evaluate(async ([S, n, x, y]) => {
  const s = game.scenes.getName(S); if (s.tokens.some(t => t.name === n)) return;
  await s.createEmbeddedDocuments("Token", [{ ...(await game.actors.getName(n).getTokenDocument()).toObject(), x, y }]);
}, [S, n, x, y]);
/** Lista akcji postaci (zakładka Bitwa): [{n: nazwa, koszt: akcja|reakcja|darmowa}]. */
const listaAkcji = (p, n) => p.evaluate(n => [...game.actors.getName(n).sheet.element.querySelectorAll(".ramka.zdolnosci .zdolnosc button[data-akcja=zdolnosc]")].map(b => {
  const c = b.cloneNode(true), k = c.querySelector(".koszt"), koszt = k?.className.match(/koszt-(\w+)/)?.[1]; k?.remove(); return { n: c.textContent.trim(), koszt };
}), n);
/** Klik pozycji listy akcji po nazwie (prawdziwy klik w przycisk karty). */
const komenda = (p, n, nazwa) => p.evaluate(([n, nazwa]) => {
  const b = [...game.actors.getName(n).sheet.element.querySelectorAll(".ramka.zdolnosci .zdolnosc button[data-akcja=zdolnosc]")]
    .find(b => { const c = b.cloneNode(true); c.querySelector(".koszt")?.remove(); return c.textContent.trim() === nazwa; });
  if (!b) throw new Error(`brak przycisku „${nazwa}” na liście akcji ${n}`); b.click();
}, [n, nazwa]);
const okno = p => p.locator(".eleora-okno-testu").last();
/** Wiersze okna rzutu: nazwa (z opisem), zaznaczenie, wartość, czy ma pole liczby. */
const wiersze = o => o.locator(".zrodla tbody tr").evaluateAll(l => l.map(tr => ({ n: tr.querySelector(".nazwa")?.textContent.replace(/\s+/g, " ").trim() ?? "",
  on: !!tr.querySelector("input[type=checkbox]")?.checked, v: tr.querySelector(".wartosc input")?.value ?? "", liczba: !!tr.querySelector("td.liczba") })));
const zamknijOkno = async p => { const o = okno(p); await o.locator("[data-action=close]").first().click(); await o.waitFor({ state: "detached", timeout: 5000 }).catch(() => {}); await czekaj(300); };
/** Ostrzeżenia z ui.notifications od ostatniego odczytu. */
const lapOstrzezenia = p => p.evaluate(() => { if (window.__t8t) return; window.__t8t = true; window.__ostrz = []; for (const k of ["warn", "info", "error"]) { const o = ui.notifications[k].bind(ui.notifications); ui.notifications[k] = (m, ...r) => { window.__ostrz.push(`${k}: ${m}`); return o(m, ...r); }; } });
const ostrz = p => p.evaluate(() => window.__ostrz.splice(0));
const ileWiadomosci = p => p.evaluate(() => game.messages.size);
/** Wiadomości Więzi od danej strony (od n-tej wiadomości): {id, partnerzy, tekst}. */
const wiezPo = (p, n, od, smierc = false) => p.evaluate(([n, od, smierc, T]) => game.messages.contents.slice(n).filter(m => { const w = m.getFlag(T, "wiez"); return w && w.od === od && !!w.smierc === smierc; })
  .map(m => ({ id: m.id, partnerzy: m.getFlag(T, "wiez").partnerzy.map(x => x.nazwa), tekst: m.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() })), [n, od, smierc, T]);
const przyciskWiezi = (p, id, tekst) => li(p, id).locator(".eleora-nakladanie button", { hasText: tekst });
/** Walka na scenie zestawu (Ala 20, Wilk A 10), tura Ali w rundzie 1. */
const walka = () => mg.evaluate(async ([S, A, WA]) => {
  const s = game.scenes.getName(S);
  for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete();
  const c = await Combat.create({ scene: s.id, active: true }); const t = n => s.tokens.find(t => t.name === n);
  await c.createEmbeddedDocuments("Combatant", [A, WA].map((n, i) => ({ tokenId: t(n).id, sceneId: s.id, actorId: t(n).actorId, initiative: 20 - 10 * i })));
  await c.startCombat(); return [c.round, c.combatant?.name];
}, [S, A, WA]);
const tura = async () => { const r = await mg.evaluate(async () => { await game.combat.nextTurn(); return [game.combat.round, game.combat.combatant?.name]; }); await czekaj(900); return r; };
const zasoby = (n, a = 2, r = 1) => mg.evaluate(([n, a, r]) => game.actors.getName(n).update({ "system.akcje.wartosc": a, "system.reakcje.wartosc": r }), [n, a, r]);
/** Porządek przed krokiem: bez walk na scenie zestawu, efektów, stanów i obrażeń u żetonów sceny i towarzyszy. */
const czysc = () => mg.evaluate(async ([S, nazwy, T]) => {
  const s = game.scenes.getName(S);
  for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete();
  const lista = new Set([...s.tokens.map(t => t.actor), ...nazwy.map(n => game.actors.getName(n))].filter(Boolean));
  for (const a of lista) {
    await a.deleteEmbeddedDocuments("Item", a.items.filter(i => i.type === "efekt").map(i => i.id));
    for (let i = 0; i < 40 && a.effects.some(e => e.getFlag(T, "efekt")); i++) await new Promise(r => setTimeout(r, 100));
    await a.deleteEmbeddedDocuments("ActiveEffect", a.effects.map(e => e.id));
    await a.update({ "system.reakcje.wartosc": 1, "system.akcje.wartosc": 2, "system.zdrowie.fizyczne": 0, "system.zdrowie.obuchowe": 0 });
    for (const f of ["smiercWiezi", "atakiKomend", "umierajacy"]) if (a.getFlag(T, f) !== undefined) await a.unsetFlag(T, f);
  }
  for (const t of canvas.tokens.placeables) t.setTarget(false, { releaseOthers: false });
  // Krok Więzi podnosi Psu Krzepę, żeby przeżył trafienia; po przerwanym kroku wraca do wartości z Bestiariusza.
  const pies = game.actors.getName(nazwy[1]); if (pies && pies.system.atrybuty.krzepa.wartosc !== 2) await pies.update({ "system.atrybuty.krzepa.wartosc": 2 });
}, [S, [A, P, SO, SOK, TR, PT, AS, WZK], T]);
/** Pies Ali jako towarzysz (dla kroków uruchamianych osobno): upuszczony na ramkę, z żetonem i prawami gracza. */
async function zapewnijPsa({ prawa = true } = {}) {
  const jest = await mg.evaluate(([A, P]) => { const p = game.actors.getName(P); return !!p && game.actors.getName(A).system.towarzysze.includes(p.uuid); }, [A, P]);
  if (!jest) { await otworz(mg, A, "archetyp"); await upusc(mg, A, await uuidKomp("bestiariusz", "Pies")); await az(async () => (await aktor(mg, A)).tow.length > 0, 8000); }
  await postawZeton(P, 600, 500);
  if (prawa) await nadaj(P);
  await mg.evaluate(([A]) => game.actors.getName(A).update({ "system.umiejetnosci.zwierzeta.poziom": 2 }), [A]);
}
/** Towarzysz innej postaci: MG upuszcza bestię na ramkę, gracz dostaje prawa. */
async function zapewnijTowarzysza(postac, kopia, uuid) {
  if (!(await policz(mg, kopia))) { await otworz(mg, postac, "archetyp"); await upusc(mg, postac, uuid); await az(async () => await policz(mg, kopia) === 1, 8000); }
  await nadaj(kopia);
}
/** Atak Wilka A (MG) na wskazany żeton: lokalizacja 6, w puli jeden sukces. Zwraca kartę. */
const atakWilka = async cel1 => {
  await cel(mg, cel1); await kosci(mg, [6, 6, 1, 1, 1, 1, 1]);
  return rzut(mg, WA, () => mg.evaluate(WA => { game.eleora.atak.atakuj(canvas.tokens.placeables.find(t => t.name === WA).actor, null); }, WA));
};
const bezObrony = async (p, id) => { await li(p, id).waitFor({ state: "attached" }); await kosci(p, [1]); await klik(p, id, "[data-akcja=obrona][data-reakcja=brak]"); await az(async () => (await kartaId(p, id)).k.atak.cele[0].obrona); await czekaj(400); };
const obronaOkno = async (p, id) => { await li(p, id).waitFor({ state: "attached" }); await klik(p, id, "[data-akcja=obrona][data-reakcja=obrona]"); const o = okno(p); await o.waitFor(); await czekaj(300); return o; };
/** Kontrast tekstu i ucięte napisy (jak w 75-wyglad.mjs). */
const mierz = l => l.evaluate(root => {
  const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); const rgb = c => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); const d = ctx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const nad = (a, b) => a.slice(0, 3).map((v, i) => v * a[3] + b[i] * (1 - a[3])); const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const tlo = e => { const w = []; for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); const g = s.backgroundSize === "auto" && s.backgroundImage.match(/^linear-gradient\([^)]*?(rgba?\([^)]+\))/); if (g) w.push(rgb(g[1])); const c = rgb(s.backgroundColor); if (c[3]) w.push(c); if (c[3] > .99) break; } return w.reverse().reduce((a, c) => nad(c, a), [20, 20, 25]); };
  const zle = [], uciete = [];
  for (const e of root.querySelectorAll("*")) { if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue; const pole = e.matches("input:not([type=checkbox],[type=radio],[type=range]),select"); const t = pole ? e.value : [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(""); if (!t || e.matches("option,.fa-solid")) continue;
    const s = getComputedStyle(e), b = tlo(e), f = nad(rgb(s.color), b), [x, y] = [lum(f), lum(b)].sort((a, b) => b - a), k = (x + .05) / (y + .05); if (k < 3.5 && !e.closest("[disabled],.nieaktywny")) zle.push([t.slice(0, 30), +k.toFixed(1), e.className || e.tagName]);
    if (e.scrollWidth > e.clientWidth + 2 && s.overflowX !== "visible" && e.clientWidth && s.display !== "inline" && !e.matches("input[type=text]")) uciete.push([t.slice(0, 30), e.className || e.tagName]); }
  return { zle: [...new Map(zle.map(x => [x.join(), x])).values()].slice(0, 15), uciete: uciete.slice(0, 10) };
});

// ---------- przygotowanie ----------
let poprzedniaScena = null;
await krok("przygotuj", async () => {
  poprzedniaScena = await mg.evaluate(S => { const a = game.scenes.active; return a && a.name !== S ? a.id : game.scenes.getName("Arena")?.id ?? null; }, S);
  const wynik = await mg.evaluate(async ([S, A, W, WZ, SO, TR, AS, T]) => {
    const re = /^T8T |\(T8T [^)]*\)$/;
    const stara = game.scenes.getName(S);
    for (const c of game.combats.filter(c => c.scene?.id === stara?.id)) await c.delete();
    if (stara) await stara.delete();
    for (const a of game.actors.filter(a => re.test(a.name))) await a.delete();
    for (const i of game.items.filter(i => /^T8T /.test(i.name))) await i.delete();
    const u = game.users.getName("Gracz").id;
    const at = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { wartosc: v, mod: 0 }]));
    const um = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { poziom: v }]));
    const archetypy = game.packs.get("tales-of-eleora-core.archetypy"), ia = await archetypy.getIndex();
    const doc = async n => { const e = ia.find(x => x.name === n); if (!e) throw new Error(`brak „${n}” w kompendium archetypów`); return (await archetypy.getDocument(e._id)).toObject(); };
    const arch = await doc("Władca Bestii");
    for (const [n, typ, poziom, u2] of [[A, "Psubrat", 2, { zwierzeta: 1 }], [SO, "Sokolnik", 5, { zwierzeta: 5 }], [TR, "Treser", 6, { zwierzeta: 5 }], [AS, "Asan", 7, { zwierzeta: 5, sterowanie: 2 }]]) {
      const a = await Actor.create({ name: n, type: "postac", ownership: { default: 0, [u]: 3 },
        system: { atrybuty: at({ sila: 3, zrecznosc: 3, krzepa: 3, wola: 3, charyzma: 2, intuicja: 3, intelekt: 3 }), umiejetnosci: um(u2) },
        prototypeToken: { actorLink: true, name: n } });
      const t = await doc(typ); t.system.poziom = poziom;
      await a.createEmbeddedDocuments("Item", [foundry.utils.deepClone(arch), t], { eleoraBezPytan: true });
    }
    const bp = game.packs.get("tales-of-eleora-core.bestiariusz"), ib = await bp.getIndex();
    const wilk = (await bp.getDocument(ib.find(x => x.name === "Wilk")._id)).toObject(); delete wilk._id;
    Object.assign(wilk, { name: W, ownership: { default: 0 }, folder: null }); wilk.prototypeToken = { ...wilk.prototypeToken, name: W, actorLink: false };
    await Actor.create(wilk);
    // Asan nie ma Wierzchowca w Bestiariuszu: MG tworzy go jako nową bestię (POSTEPY).
    await Actor.create({ name: WZ, type: "bestia", system: { atrybuty: at({ sila: 3, zrecznosc: 2, krzepa: 4, intelekt: 1, intuicja: 2 }), bestia: { trudnosc: 2 } } });
    const s = await Scene.create({ name: S, width: 2000, height: 1400, padding: 0, grid: { size: 100 } });
    await s.activate();
    await game.settings.set(T, "nakladanieEfektow", "recznie"); await game.settings.set(T, "trybObrony", "sporny");
    return { wersja: game.version, system: game.system.version, modul: game.modules.get("tales-of-eleora-core")?.active };
  }, [S, A, W, WZ, SO, TR, AS, T]);
  R.info(JSON.stringify(wynik));
  for (const p of [mg, gr]) await p.waitForFunction(S => canvas.ready && canvas.scene?.name === S, S, { timeout: 30000 });
  await mg.evaluate(async ([S, A, W, WA, WB]) => {
    const s = game.scenes.getName(S), tok = async (n, x, y, d = {}) => ({ ...(await game.actors.getName(n).getTokenDocument()).toObject(), x, y, ...d });
    await s.createEmbeddedDocuments("Token", [await tok(A, 500, 500), await tok(W, 700, 500, { name: WA, actorLink: false }), await tok(W, 700, 800, { name: WB, actorLink: false })]);
  }, [S, A, W, WA, WB]);
  for (const p of [mg, gr]) { await p.waitForFunction(() => canvas.tokens.placeables.length === 3, null, { timeout: 15000 }); await lapOstrzezenia(p); }
  const zd = await az(() => mg.evaluate(([A, SO, TR, AS]) => [[A, "Przytrzymanie"], [SO, "Oślepienie"], [TR, "Napięcie"], [AS, "Pęd"]].every(([n, z]) => game.actors.getName(n).items.some(i => i.type === "zdolnosc" && i.name === z)), [A, SO, TR, AS]), 15000);
  R.ok("przygotowanie: cztery postacie Władcy Bestii mają zdolności swoich poziomów, Wilk i Wierzchowiec w świecie, scena z Alą i dwoma Wilkami", zd);
});

// ---------- ramka, kopia bestii ----------
await krok("ramka bez towarzysza i brak Komend", async () => {
  const k = await otworz(gr, A, "archetyp"); const ramka = k.locator("section.towarzysze");
  R.ok("Władca Bestii bez towarzysza ma w zakładce Archetyp ramkę „Zwierzęcy Towarzysze” z podpowiedzią przeciągania", await ramka.count() === 1 && /Zwierzęcy Towarzysze/.test(await ramka.innerText()) && /Przeciągnij tu bestię/.test(await ramka.innerText()), await ramka.count() ? await ramka.innerText() : "brak ramki");
  await otworz(gr, A, "bitwa"); const l = (await listaAkcji(gr, A)).map(x => x.n);
  R.ok("postać bez towarzysza nie ma na liście akcji Komend (Atakuj, Broń się, Przeczucie, Teraz, Przytrzymanie)", !["Atakuj", "Ruszaj", "Broń się", "Przeczucie", "Teraz", "Przytrzymanie"].some(x => l.includes(x)), l);
});

await krok("Pies z kompendium na ramkę", async () => {
  R.ok("przed upuszczeniem nie ma aktora „Pies (T8T Ala)”", await policz(mg, P) === 0);
  const k = await otworz(mg, A, "archetyp");
  // Kilka przerysowań karty przed upuszczeniem: zdublowana obsługa drop zrobiłaby dwie kopie.
  for (const z of ["bitwa", "postac", "archetyp"]) { await k.locator(`.zakladki [data-zakladka=${z}], [data-action=zakladka][data-zakladka=${z}]`).first().click(); await czekaj(200); }
  await mg.evaluate(A => game.actors.getName(A).sheet.render(), A); await czekaj(500);
  const uuid = await uuidKomp("bestiariusz", "Pies"); R.ok("Pies jest w kompendium Bestiariusz", !!uuid, uuid);
  await upusc(mg, A, uuid);
  const ok = await az(async () => (await aktor(mg, A)).tow.length === 1, 8000); await czekaj(1500);
  const d = await mg.evaluate(([A, P]) => { const p = game.actors.getName(P); return p && { typ: p.type, link: p.prototypeToken.actorLink, numer: p.prototypeToken.appendNumber, nazwaZetonu: p.prototypeToken.name, wLiscie: game.actors.getName(A).system.towarzysze.includes(p.uuid), trudnosc: p.system.bestia.trudnosc, hp: p.system.zdrowie.value, max: p.system.zdrowie.max }; }, [A, P]);
  R.ok("na liście aktorów jest dokładnie jeden „Pies (T8T Ala)” (bestia, żeton połączony z kartą, bez numeru)", ok && await policz(mg, P) === 1 && d?.typ === "bestia" && d.link && d.numer === false && d.nazwaZetonu === P && d.wLiscie, { d, ile: await policz(mg, P) });
  const oryg = await mg.evaluate(async u => (await fromUuid(u))?.name, uuid); R.ok("Pies w kompendium zostaje „Pies”", oryg === "Pies", oryg);
  const ramka = k.locator("section.towarzysze"); await az(async () => /Pies \(T8T Ala\)/.test(await ramka.innerText()));
  const t = (await ramka.innerText()).replace(/\s+/g, " ");
  R.ok("ramka pokazuje portret, imię „Pies (T8T Ala)”, Zdrowie 4 / 4, przyciski otwarcia karty i zerwania powiązania",
    /Pies \(T8T Ala\)/.test(t) && /Zdrowie: 4 \/ 4/.test(t) && await ramka.locator("li[data-uuid] img").count() === 1 && await ramka.locator("[data-action=towarzyszOtworz]").count() === 1 && await ramka.locator("[data-action=towarzyszUsun]").count() === 1, t);
  R.ok("koszt więzi „Trudność 2 × 5 = 10 PD”", /Koszt więzi: Trudność 2 × 5 = 10 PD/.test(t), t);
  R.ok("ostrzeżenie o za niskiej umiejętności Zwierzęta (wymaga 2, postać ma 1)", /co najmniej 2, a postać ma 1/.test(t), t);
  await ramka.screenshot({ path: OUT + "104-ramka-mg.png" }).catch(() => {});
  await mg.evaluate(A => game.actors.getName(A).update({ "system.umiejetnosci.zwierzeta.poziom": 2 }), A);
  R.ok("przy Zwierzętach 2 ostrzeżenie znika (nic nie jest blokowane)", await az(async () => !/co najmniej 2/.test(await ramka.innerText())), await ramka.innerText());
  await ramka.locator("[data-action=towarzyszOtworz]").click();
  R.ok("przycisk w ramce otwiera kartę Psa", await az(() => mg.evaluate(P => game.actors.getName(P).sheet.rendered, P)));
  await mg.evaluate(P => game.actors.getName(P).sheet.close(), P);
  await postawZeton(P, 600, 500);
  R.ok("bez ostrzeżeń i błędów przy upuszczeniu", !(await ostrz(mg)).some(x => /error/.test(x)));
});

await krok("poza ramką: Celowanie; ponowne upuszczenie kopii", async () => {
  await zapewnijPsa({ prawa: false });
  const przed = await mg.evaluate(() => game.actors.filter(a => /^Pies/.test(a.name)).length);
  await otworz(mg, A, "archetyp"); await upusc(mg, A, await uuidKomp("bestiariusz", "Pies"), ".zakladka-archetyp .tytul-zakladki");
  const cele = await az(async () => { const a = await aktor(mg, A); return a.cele.includes("Pies") && a.cele; });
  R.ok("Pies upuszczony poza ramką trafia na listę celów Celowania, bez nowej kopii", !!cele && await mg.evaluate(() => game.actors.filter(a => /^Pies/.test(a.name)).length) === przed, { cele: (await aktor(mg, A)).cele });
  await mg.evaluate(A => game.actors.getName(A).update({ "system.walka.cele": [] }), A);
  const tow = (await aktor(mg, A)).tow; const piesUuid = (await aktor(mg, P)).uuid;
  await upusc(mg, A, piesUuid); await czekaj(2000);
  R.ok("ponowne upuszczenie „Pies (T8T Ala)” na ramkę nie robi drugiej kopii", await policz(mg, P) === 1 && eq((await aktor(mg, A)).tow, tow) && !(await mg.evaluate(P => game.actors.some(a => a.name.startsWith(P + " (")), P)), { tow: (await aktor(mg, A)).tow });
});

await krok("prawa właściciela", async () => {
  await zapewnijPsa({ prawa: false });
  await mg.evaluate(P => { const u = game.users.getName("Gracz").id; return game.actors.getName(P).update({ [`ownership.${u}`]: 0 }); }, P);
  const kg = await otworz(gr, A, "archetyp"), km = await otworz(mg, A, "archetyp");
  const rg = kg.locator("section.towarzysze"), rm = km.locator("section.towarzysze");
  const tg = (await rg.innerText()).replace(/\s+/g, " ");
  R.ok("gracz bez praw do Psa widzi w ramce ostrzeżenie z imieniem gracza, bez przycisku MG", /Bez praw właściciela do tej bestii: Gracz/.test(tg) && await rg.locator("[data-action=towarzyszWlasnosc]").count() === 0, tg);
  R.ok("MG ma w ramce przycisk „Nadaj prawa właściciela”", await rm.locator("[data-action=towarzyszWlasnosc]", { hasText: "Nadaj prawa właściciela" }).count() === 1);
  await rm.locator("[data-action=towarzyszWlasnosc]").click();
  R.ok("po kliknięciu gracz ma prawa właściciela do Psa", await az(async () => (await aktor(gr, P))?.owner), await aktor(gr, P));
  const samoMg = await az(async () => await rm.locator(".uwaga", { hasText: "Bez praw" }).count() === 0, 4000);
  const samoGr = await az(async () => await rg.locator(".uwaga", { hasText: "Bez praw" }).count() === 0, 2000);
  R.ok("ostrzeżenie znika z ramki bez ręcznego odświeżenia karty (MG i gracz)", samoMg && samoGr, { samoMg, samoGr });
  for (const p of [mg, gr]) await p.evaluate(A => game.actors.getName(A).sheet.render(), A); await czekaj(800);
  R.ok("po odświeżeniu karty ostrzeżenia nie ma u MG ani u gracza, a przycisk znika", await rm.locator(".uwaga", { hasText: "Bez praw" }).count() === 0 && await rg.locator(".uwaga", { hasText: "Bez praw" }).count() === 0 && await rm.locator("[data-action=towarzyszWlasnosc]").count() === 0);
});

await krok("karta Psa", async () => {
  await zapewnijPsa();
  const k = await arkusz(gr, P); const w = k.locator(".towarzysz-wlasciciel");
  const t = (await w.count()) ? (await w.innerText()).trim() : "";
  R.ok("karta Psa pokazuje „Zwierzęcy Towarzysz: T8T Ala”", /Zwierzęcy Towarzysz: T8T Ala/.test(t), t);
  R.ok("dymek mówi, że towarzysz nie ma miejsca w inicjatywie", (await w.getAttribute("data-tooltip").catch(() => "")) === "EL.Towarzysz.bezInicjatywy");
  await k.screenshot({ path: OUT + "104-karta-psa.png" }).catch(() => {}); await k.locator("[data-action=close]").first().click();
});

await krok("Wilk z listy aktorów i ze sceny; dwóch towarzyszy pyta", async () => {
  await zapewnijPsa(); await czysc();
  const snap = () => mg.evaluate(([W, WA, WB]) => { const w = game.actors.getName(W); const t = n => canvas.scene.tokens.find(t => t.name === n);
    return { id: w.id, name: w.name, own: w.ownership, flagi: w.flags, link: w.prototypeToken.actorLink, tokName: w.prototypeToken.name, hp: w.system.zdrowie.value, items: w.items.size,
      zetony: [WA, WB].map(n => [t(n).actorId, t(n).actorLink]) }; }, [W, WA, WB]);
  const przed = await snap();
  await otworz(mg, A, "archetyp"); await upusc(mg, A, `Actor.${przed.id}`);
  await az(async () => await policz(mg, WK) === 1, 8000); await czekaj(1500);
  const kopia = await mg.evaluate(([WK, A]) => { const k = game.actors.getName(WK); return k && { id: k.id, link: k.prototypeToken.actorLink, tok: k.prototypeToken.name, wLiscie: game.actors.getName(A).system.towarzysze.includes(k.uuid) }; }, [WK, A]);
  R.ok("powstaje jeden nowy aktor „T8T Wilk (T8T Ala)” z żetonem połączonym, na liście towarzyszy Ali", await policz(mg, WK) === 1 && kopia?.id !== przed.id && kopia.link && kopia.tok === WK && kopia.wLiscie, kopia);
  const po = await snap();
  R.ok("oryginalny Wilk się nie zmienia (nazwa, prawa, flagi, żeton niepołączony, Zdrowie), a jego żetony na scenie dalej wskazują oryginał bez połączenia", eq(przed, po), { przed, po });
  // Ze sceny: niepowiązany żeton Wilka B daje kopię z imieniem żetonu.
  const uuidB = (await zeton(mg, WB)).uuid; await upusc(mg, A, uuidB);
  const zeSceny = await az(async () => await policz(mg, WBK) === 1, 8000);
  const zb = await zeton(mg, WB);
  R.ok("Wilk B upuszczony ze sceny: nowy aktor „T8T Wilk B (T8T Ala)”, żeton Wilka B zostaje niepołączony", zeSceny && !zb.link && zb.actorId === przed.id, zb);
  // Trzech towarzyszy: każda Komenda pyta, którego dotyczy.
  await otworz(gr, A, "bitwa"); await zasoby(A);
  const pytania = [];
  for (const n of ["Atakuj", "Ruszaj", "Broń się", "Przeczucie", "Teraz"]) {
    await komenda(gr, A, n); const d = gr.locator(".application.dialog:has(select[name=towarzysz])").last(); await d.waitFor({ timeout: 6000 });
    const opcje = await d.locator("select[name=towarzysz] option").allInnerTexts(); pytania.push([n, opcje.length]);
    if (n === "Ruszaj") {
      await d.locator("select[name=towarzysz]").selectOption({ label: WK }); const ile = await ileWiadomosci(gr); await d.locator("button[data-action=ok]").click();
      await az(async () => await ileWiadomosci(gr) > ile);
      const t = await gr.evaluate(() => game.messages.contents.at(-1).content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " "));
      R.ok("wybór w okienku: Ruszaj dotyczy wybranego Wilka (karta w czacie), zabiera Akcję", /Ruszaj/.test(t) && t.includes(`Towarzysz: ${WK}.`) && (await aktor(gr, A)).A === 1, t.slice(0, 300));
      await zasoby(A);
    } else { await d.locator("[data-action=close]").first().click(); await d.waitFor({ state: "detached" }).catch(() => {}); }
    await czekaj(300);
  }
  const a = await aktor(gr, A);
  R.ok("przy trzech towarzyszach każda Komenda (Atakuj, Ruszaj, Broń się, Przeczucie, Teraz) pyta, a lista ma wszystkich trzech", pytania.every(x => x[1] === 3), pytania);
  R.ok("zamknięte okienko niczego nie zabiera (Akcje 2, Reakcja 1)", a.A === 2 && a.R === 1, [a.A, a.R]);
  // Zerwanie powiązania przyciskiem w ramce (gracz): bestia zostaje w świecie.
  const k = await otworz(gr, A, "archetyp");
  for (const n of [WK, WBK]) { const u = (await aktor(mg, n)).uuid; await k.locator(`section.towarzysze li[data-uuid="${u}"] [data-action=towarzyszUsun]`).click(); await az(async () => !(await aktor(gr, A)).tow.includes(u)); }
  const tow = (await aktor(mg, A)).tow;
  R.ok("„Zerwij powiązanie” zostawia tylko Psa, a obie kopie Wilka zostają w świecie", tow.length === 1 && await policz(mg, WK) === 1 && await policz(mg, WBK) === 1, tow);
});

// ---------- Komendy ----------
await krok("Komenda Atakuj", async () => {
  await zapewnijPsa(); await czysc(); R.ok("walka: tura Ali w rundzie 1", eq(await walka(), [1, A])); await zasoby(A);
  await otworz(gr, A, "bitwa"); const l = (await listaAkcji(gr, A)).map(x => x.n);
  R.ok("z towarzyszem lista akcji ma Komendy Atakuj, Ruszaj, Broń się, Przeczucie, Teraz, Znikaj", ["Atakuj", "Ruszaj", "Broń się", "Przeczucie", "Teraz", "Znikaj"].every(x => l.includes(x)), l);
  await cel(gr, WA); await kosci(gr, [6]); const pies0 = await aktor(gr, P); let tytul = "";
  const k1 = await rzut(gr, P, () => komenda(gr, A, "Atakuj"), async o => { tytul = (await o.locator(".window-title, .window-header h1").first().innerText()).trim(); });
  R.ok("Atakuj otwiera okno ataku Psa (tytuł z nazwą Komendy) i robi kartę Psa", !!k1 && /Atakuj/.test(tytul), { tytul, k: k1?.k?.tytul });
  const sp = await mg.evaluate(([id, P]) => [game.messages.get(id).speaker.token, canvas.tokens.placeables.find(t => t.name === P)?.id], [k1.id, P]);
  R.ok("atak idzie z żetonu Psa na scenie", sp[0] && sp[0] === sp[1], sp);
  await az(async () => (await aktor(gr, A)).A === 1); const a1 = await aktor(gr, A), p1 = await aktor(gr, P);
  R.ok("Atakuj zabiera Akcję postaci (2 → 1), a nie Psa", a1.A === 1 && p1.A === pies0.A && p1.R === pies0.R, { ala: a1.A, pies: [pies0.A, p1.A] });
  await ostrz(gr); await komenda(gr, A, "Atakuj"); await okno(gr).waitFor(); const o = await ostrz(gr);
  R.ok("drugi Atakuj w tej samej turze walki ostrzega (nie blokuje: okno ataku się otwiera)", o.some(x => /atakuje drugi raz w tej turze/.test(x)), o);
  await zamknijOkno(gr); R.ok("zamknięte okno drugiego ataku nie zabiera Akcji", (await aktor(gr, A)).A === 1);
  await kosci(gr, []); await czysc();
});

await krok("Komenda Broń się", async () => {
  await zapewnijPsa(); await czysc(); await walka(); await zasoby(A);
  const p0 = await aktor(gr, P); await otworz(gr, A, "bitwa"); await komenda(gr, A, "Broń się");
  const p1 = await az(async () => { const x = await aktor(gr, P); return x.efekty.length === 1 && x; });
  R.ok("Pies dostaje efekt czasowy „Obrona + Intuicja” do początku następnej tury Ali", !!p1 && p1.efekty[0].e.includes("statystyka:obrona:1:intuicja") && p1.efekty[0].koniec === "nastepnaTuraUzywajacego", p1?.efekty ?? (await aktor(gr, P)).efekty);
  R.ok("Obrona Psa rośnie o jego Intuicję", p1 && p1.obrona === p0.obrona + p0.intuicja, { przed: p0.obrona, po: p1?.obrona, intuicja: p0.intuicja });
  // Koszt Komendy płaci się po nałożeniu efektu (walka/towarzysze.mjs, uzyjKomendy), więc trzeba na niego poczekać.
  R.ok("Broń się zabiera Akcję Ali", await az(async () => (await aktor(gr, A)).A === 1, 5000), (await aktor(gr, A)).A);
  const kp = await arkusz(gr, P); const ef = kp.locator(".efekty-czasowe");
  R.ok("na karcie Psa w ramce „Efekty czasowe” jest „Broń się”", (await ef.count()) > 0 && /Broń się/.test(await ef.first().innerText()));
  await kp.locator("[data-action=close]").first().click();
  const czat = await gr.evaluate(A => game.messages.contents.slice(-3).map(m => m.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ")).find(t => /Broń się/.test(t)) ?? "", A);
  R.ok("karta w czacie mówi, że Pies ma wyższą Obronę do początku twojej następnej tury", /Obronę wyższą o swoją Intuicję/.test(czat), czat.slice(0, 300));
  const slad = []; for (let i = 0; i < 2; i++) { const t = await tura(); await czekaj(600); slad.push([t.join(":"), (await aktor(mg, P)).efekty.length]); }
  R.ok("efekt trwa w turze Wilka i znika, gdy zaczyna się następna tura Ali", eq(slad, [[`1:${WA}`, 1], [`2:${A}`, 0]]), slad);
  await czysc();
});

await krok("Przeczucie i Teraz", async () => {
  await zapewnijPsa(); await czysc(); await zasoby(A);
  await otworz(gr, A, "bitwa"); const ile = await ileWiadomosci(gr); await komenda(gr, A, "Przeczucie");
  await az(async () => (await aktor(gr, A)).R === 0); const a = await aktor(gr, A);
  R.ok("Przeczucie zabiera Reakcję postaci (Akcje zostają)", a.R === 0 && a.A === 2, [a.A, a.R]);
  // Karta w czacie powstaje dopiero po zapłaceniu Reakcji, więc trzeba na nią poczekać.
  const tekstPo = () => gr.evaluate(n => game.messages.contents.slice(n).map(m => m.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ")).join(" | "), ile);
  await az(async () => /zaznacz w oknie obrony wiersz Przeczucia/.test(await tekstPo()), 6000); const t = await tekstPo();
  R.ok("karta Przeczucia podpowiada, żeby zaznaczyć wiersz w oknie obrony Psa", /zaznacz w oknie obrony wiersz Przeczucia/.test(t), t.slice(0, 300));
  const k = await atakWilka(P); const o = await obronaOkno(gr, k.id); const w = await wiersze(o);
  const pr = w.find(x => x.n.startsWith(`Przeczucie (${A})`));
  R.ok("w oknie obrony Psa jest „Przeczucie (T8T Ala)” z Intuicją Ali, niezaznaczone", !!pr && !pr.on && Number(pr.v) === a.intuicja, { pr, intuicja: a.intuicja, wiersze: w.map(x => x.n) });
  if (pr) await o.locator(".zrodla tbody tr", { hasText: `Przeczucie (${A})` }).locator("input[type=checkbox]").check();
  await kosci(gr, [1]); await o.locator("button[data-action=ok]").click(); await az(async () => (await kartaId(gr, k.id)).k.atak.cele[0].obrona);
  // Teraz: Atak Okazyjny Psa, płaci Reakcję Ala.
  await zasoby(A); await cel(gr, WA); await kosci(gr, [6]); const pies0 = await aktor(gr, P);
  const kt = await rzut(gr, P, () => komenda(gr, A, "Teraz"));
  await az(async () => (await aktor(gr, A)).R === 0); const a2 = await aktor(gr, A), p2 = await aktor(gr, P);
  R.ok("Teraz otwiera okno Ataku Okazyjnego Psa (karta oznaczona jako Atak Okazyjny)", kt?.k?.atak?.efekty?.okazyjny === true, kt?.k?.tytul);
  R.ok("Teraz zabiera Reakcję Ali, Pies nic nie traci", a2.R === 0 && a2.A === 2 && p2.R === pies0.R && p2.A === pies0.A, { ala: [a2.A, a2.R], pies: [p2.A, p2.R] });
  await kosci(gr, []); await kosci(mg, []); await czysc();
});

await krok("Ruszaj i Znikaj", async () => {
  await zapewnijPsa(); await czysc(); await zasoby(A); await otworz(gr, A, "bitwa");
  for (const [n, pole] of [["Ruszaj", "A"], ["Znikaj", "R"]]) {
    const ile = await ileWiadomosci(gr), przed = await aktor(gr, A); await komenda(gr, A, n);
    await az(async () => await ileWiadomosci(gr) > ile);
    const t = await gr.evaluate(() => game.messages.contents.at(-1).content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " "));
    const po = await az(async () => { const x = await aktor(gr, A); return x[pole] === przed[pole] - 1 && x; });
    R.ok(`${n}: karta w czacie z „Towarzysz: Pies (T8T Ala).” i zabiera ${pole === "A" ? "Akcję" : "Reakcję"} postaci`, new RegExp(n).test(t) && t.includes(`Towarzysz: ${P}.`) && !!po, t.slice(0, 250));
  }
  await czysc();
});

await krok("Psubrat: Przytrzymanie", async () => {
  await zapewnijPsa(); await czysc(); await zasoby(A); await otworz(gr, A, "bitwa");
  const l = await listaAkcji(gr, A); const p = l.find(x => x.n === "Przytrzymanie");
  R.ok("Psubrat poziomu 1 ma na liście akcji „Przytrzymanie” jako reakcję", p?.koszt === "reakcja", l);
  await cel(gr, WA); await kosci(gr, [6]); let w = [];
  const k = await rzut(gr, P, () => komenda(gr, A, "Atakuj"), async o => { w = await wiersze(o); await o.locator(".zrodla tbody tr", { hasText: `Przytrzymanie (${A})` }).locator("input[type=checkbox]").check().catch(() => {}); });
  const wp = w.find(x => x.n.startsWith(`Przytrzymanie (${A})`));
  R.ok("w oknie ataku Psa jest do zaznaczenia „Przytrzymanie (T8T Ala)” (domyślnie puste)", !!wp && !wp.on, { wp, wiersze: w.map(x => x.n) });
  await bezObrony(mg, k.id); const nDmg = await ileWiadomosci(mg); await klik(mg, k.id, "[data-akcja=obrazenia]");
  await az(async () => (await zeton(mg, WA)).fiz > 0); await czekaj(800);
  const dmg = await mg.evaluate(n => game.messages.contents.slice(n).map(m => ({ wiez: !!m.getFlag("tales-of-eleora", "wiez"), t: m.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ") })), nDmg);
  R.ok("obrażenia wrogiego Wilka nie dają przycisku więzi", dmg.length > 0 && !dmg.some(m => m.wiez || /\(więź\)/.test(m.t)), dmg);
  const poObrazeniach = !!(await zeton(mg, WA)).stany.unieruchomienie;
  const przycisk = await li(mg, k.id).locator("[data-akcja=stan][data-stan=unieruchomienie]").count();
  if (!poObrazeniach && przycisk) await klik(mg, k.id, "[data-akcja=stan][data-stan=unieruchomienie]");
  const st = await az(async () => (await zeton(mg, WA)).stany.unieruchomienie);
  R.ok("trafiony Wilk dostaje Unieruchomienie (po obrażeniach albo przyciskiem „Nałóż: Unieruchomienie” na karcie)", !!st, { poObrazeniach, przycisk, karta: (await kartaId(mg, k.id)).html.slice(0, 300) });
  R.info(`Unieruchomienie: ${poObrazeniach ? "samo z obrażeniami" : przycisk ? "osobnym przyciskiem „Nałóż: Unieruchomienie”" : "brak przycisku"}`);
  await kosci(gr, []); await kosci(mg, []); await czysc();
});

// ---------- Więź Empatyczna ----------
await krok("Więź: obrażenia w obie strony", async () => {
  await zapewnijPsa(); await czysc();
  await mg.evaluate(P => game.actors.getName(P).update({ "system.atrybuty.krzepa.wartosc": 6 }), P); // Pies przeżyje trafienia
  const ala = await aktor(mg, A), pies = await aktor(mg, P);
  // Pies trafiony przez Wilka; MG klika „Zadaj obrażenia”.
  let n = await ileWiadomosci(mg); const k = await atakWilka(P); await bezObrony(gr, k.id); await klik(mg, k.id, "[data-akcja=obrazenia]");
  await az(async () => (await aktor(mg, P)).fiz > 0);
  const m = await az(async () => (await wiezPo(mg, n, pies.uuid))[0]);
  R.ok("wiadomość o obrażeniach Psa ma przycisk więzi dla Ali", !!m && eq(m.partnerzy, [A]), m);
  const b = przyciskWiezi(gr, m.id, `Zadaj 1 obrażenie Ogłuszające (więź): ${A}`);
  R.ok("gracz (nie MG) widzi przycisk „Zadaj 1 obrażenie Ogłuszające (więź): T8T Ala”", await az(async () => await b.count() === 1));
  await b.click();
  R.ok("kliknięcie gracza zadaje Ali 1 Ogłuszające", await az(async () => (await aktor(mg, A)).obu === ala.obu + 1), await aktor(mg, A));
  R.ok("przycisk dostaje znaczek ✓ i jest wyłączony (u gracza i MG)", await az(async () => /✓$/.test((await b.innerText()).trim()) && await b.isDisabled() && /✓/.test(await przyciskWiezi(mg, m.id, "(więź)").innerText())));
  await li(gr, m.id).screenshot({ path: OUT + "104-wiez.png" }).catch(() => {});
  // Ala trafiona; gracz sam klika „Zadaj obrażenia” i przycisk więzi Psa.
  n = await ileWiadomosci(mg); const k2 = await atakWilka(A); await bezObrony(gr, k2.id); await klik(gr, k2.id, "[data-akcja=obrazenia]");
  await az(async () => (await aktor(mg, A)).fiz > 0);
  const m2 = await az(async () => (await wiezPo(gr, n, ala.uuid))[0]);
  const b2 = przyciskWiezi(gr, m2?.id ?? "x", `(więź): ${P}`);
  R.ok("w drugą stronę: obrażenia Ali dają przycisk więzi dla Psa", !!m2 && eq(m2.partnerzy, [P]) && await az(async () => await b2.count() === 1), m2);
  const obuP = (await aktor(mg, P)).obu; await b2.click();
  R.ok("kliknięcie zadaje Psu 1 Ogłuszające i przycisk ma ✓", await az(async () => (await aktor(mg, P)).obu === obuP + 1 && /✓/.test(await b2.innerText())), await aktor(mg, P));
  const zwrot = await wiezPo(mg, n, pies.uuid);
  R.ok("obrażenie z więzi nie odbija się z powrotem (brak nowego przycisku od Psa)", zwrot.length === 0, zwrot);
  await kosci(mg, []); await kosci(gr, []);
  await mg.evaluate(P => game.actors.getName(P).update({ "system.atrybuty.krzepa.wartosc": 2 }), P); await czysc();
});

await krok("Więź: podwójne kliknięcie", async () => {
  await zapewnijPsa(); await czysc();
  await mg.evaluate(P => game.actors.getName(P).update({ "system.atrybuty.krzepa.wartosc": 6 }), P);
  const pies = await aktor(mg, P);
  let n = await ileWiadomosci(mg); await mg.evaluate(P => game.actors.getName(P).zadajObrazenia([{ typ: "fizyczne", typDocelowy: "fizyczne", wynik: 1 }], { zrodlo: "T8T" }), P);
  const m = await az(async () => (await wiezPo(gr, n, pies.uuid))[0]); const b = przyciskWiezi(gr, m.id, `(więź): ${A}`); await b.waitFor();
  const o0 = (await aktor(mg, A)).obu; await b.dblclick(); await czekaj(2500);
  R.ok("szybkie podwójne kliknięcie gracza zadaje Ali obrażenie tylko raz", (await aktor(mg, A)).obu === o0 + 1, { przed: o0, po: (await aktor(mg, A)).obu });
  // Wiadomość napisana przez gracza (sam zadał Psu obrażenia), MG i gracz klikają w tej samej chwili.
  n = await ileWiadomosci(gr); await gr.evaluate(P => game.actors.getName(P).zadajObrazenia([{ typ: "fizyczne", typDocelowy: "fizyczne", wynik: 1 }], { zrodlo: "T8T" }), P);
  const m2 = await az(async () => (await wiezPo(mg, n, pies.uuid))[0]);
  await Promise.all([przyciskWiezi(gr, m2.id, `(więź): ${A}`).waitFor(), przyciskWiezi(mg, m2.id, `(więź): ${A}`).waitFor()]);
  const o1 = (await aktor(mg, A)).obu;
  await Promise.all([mg, gr].map(p => li(p, m2.id).locator(".eleora-nakladanie button", { hasText: "(więź)" }).evaluate(e => e.click())));
  await czekaj(3000);
  R.ok("MG i gracz klikają naraz przycisk więzi w wiadomości gracza: obrażenie tylko raz", (await aktor(mg, A)).obu === o1 + 1, { przed: o1, po: (await aktor(mg, A)).obu });
  await mg.evaluate(P => game.actors.getName(P).update({ "system.atrybuty.krzepa.wartosc": 2 }), P); await czysc();
});

await krok("Więź: śmierć jednej strony", async () => {
  await zapewnijPsa(); await czysc();
  const pies = await aktor(mg, P), ala = await aktor(mg, A);
  const zabij = (n, on = true) => mg.evaluate(([n, on]) => game.actors.getName(n).toggleStatusEffect("martwy", { active: on }), [n, on]);
  await mg.evaluate(([P, max]) => game.actors.getName(P).update({ "system.zdrowie.fizyczne": max }), [P, pies.max]);
  let n = await ileWiadomosci(mg); await zabij(P);
  const m = await az(async () => (await wiezPo(mg, n, pies.uuid, true))[0]);
  R.ok("oznaczenie Psa jako martwego pisze w czacie o śmierci i Więzi", !!m && /Pies \(T8T Ala\) ginie/.test(m.tekst) && eq(m.partnerzy, [A]), m);
  const b5 = przyciskWiezi(gr, m.id, `Zadaj 5 obrażeń (więź): ${A}`), bw = przyciskWiezi(gr, m.id, `Test Woli, trudność 3: ${A}`);
  R.ok("gracz widzi przyciski „Zadaj 5 obrażeń (więź): T8T Ala” i „Test Woli, trudność 3: T8T Ala”", await az(async () => await b5.count() === 1 && await bw.count() === 1));
  const ileA = await ileWiadomosci(mg); await b5.click();
  R.ok("5 obrażeń trafia w Alę, przycisk dostaje ✓", await az(async () => (await aktor(mg, A)).fiz === ala.fiz + 5 && /✓/.test(await b5.innerText())), await aktor(mg, A));
  R.ok("obrażenia ze śmierci nie robią nowego przycisku więzi od Ali", (await wiezPo(mg, ileA, ala.uuid)).length === 0);
  let tr;
  const kw = await rzut(gr, A, () => bw.click(), async o => { tr = await o.locator("input[name=trudnosc]").inputValue(); });
  R.ok("Test Woli otwiera okno z Trudnością 3 i robi kartę testu Woli", tr === "3" && kw?.k?.trudnosc === 3 && /Więź Empatyczna/.test(kw.k.podtytul ?? ""), { tr, k: kw?.k && [kw.k.tytul, kw.k.podtytul, kw.k.trudnosc] });
  R.ok("przycisk Testu Woli zostaje do użycia (bez ✓)", !(await bw.isDisabled()));
  // Zdjęcie i ponowne nałożenie stanu przy Zdrowiu 0: bez drugiej wiadomości.
  await zabij(P, false); await czekaj(800); await zabij(P, true); await czekaj(2000);
  R.ok("zdjęcie i ponowne nałożenie „martwy” (Zdrowie 0) nie robi drugiej wiadomości o śmierci", (await wiezPo(mg, n, pies.uuid, true)).length === 1, await wiezPo(mg, n, pies.uuid, true));
  // Uleczenie powyżej 0 i zdjęcie stanu: kolejna śmierć znów ogłoszona.
  await mg.evaluate(P => game.actors.getName(P).update({ "system.zdrowie.fizyczne": 0 }), P); await czekaj(500); await zabij(P, false); await czekaj(800);
  R.ok("po uleczeniu Psa i zdjęciu stanu zapis ogłoszonej śmierci znika", !(await mg.evaluate(([P, T]) => game.actors.getName(P).getFlag(T, "smiercWiezi"), [P, T])));
  await zabij(P, true);
  R.ok("kolejna śmierć po uleczeniu znowu pokazuje wiadomość z przyciskami", await az(async () => (await wiezPo(mg, n, pies.uuid, true)).length === 2), await wiezPo(mg, n, pies.uuid, true));
  // Martwa postać nie dostaje przycisku 5 obrażeń.
  await czysc(); await zabij(A, true);
  const doPsa = await az(async () => (await wiezPo(mg, n, ala.uuid, true))[0]);
  R.ok("w drugą stronę: śmierć Ali ogłasza Więź z przyciskami dla Psa", !!doPsa && eq(doPsa.partnerzy, [P]), doPsa);
  const n2 = await ileWiadomosci(mg); await zabij(P, true); await czekaj(2000);
  R.ok("martwa postać nie dostaje przycisku 5 obrażeń (śmierć Psa bez wiadomości)", (await wiezPo(mg, n2, pies.uuid, true)).length === 0, await wiezPo(mg, n2, pies.uuid, true));
  await kosci(gr, []); await czysc();
});

// ---------- premie dla towarzysza ----------
await krok("Zasłona Towarzysza i wrogi Wilk", async () => {
  await zapewnijPsa(); await czysc();
  const atut = await mg.evaluate(async A => { const p = game.packs.get("tales-of-eleora-core.atuty"); const e = (await p.getIndex()).find(x => x.name === "Zasłona Towarzysza"); if (!e) return false;
    const a = game.actors.getName(A); if (!a.items.getName("Zasłona Towarzysza")) await a.createEmbeddedDocuments("Item", [(await p.getDocument(e._id)).toObject()], { eleoraBezPytan: true }); return true; }, A);
  R.ok("atut „Zasłona Towarzysza” jest w kompendium atutów", atut);
  let k = await atakWilka(P); let o = await obronaOkno(gr, k.id); let w = await wiersze(o);
  const z = w.find(x => x.n.startsWith(`Zasłona Towarzysza (${A})`));
  R.ok("w oknie obrony Psa jest „Zasłona Towarzysza (T8T Ala)” za +2 kości", !!z && Number(z.v) === 2 && !z.on, { z, wiersze: w.map(x => x.n) });
  await zamknijOkno(gr);
  k = await atakWilka(A); o = await obronaOkno(gr, k.id); w = await wiersze(o);
  R.ok("w oknie obrony Ali nie ma Zasłony Towarzysza", !w.some(x => /Zasłona Towarzysza/.test(x.n)), w.map(x => x.n));
  await zamknijOkno(gr);
  // Wrogi Wilk B (żeton z tego samego wzoru co skopiowany Wilk): bez Przeczucia, Zasłony i pozycji Ali.
  await zasoby(A); await otworz(gr, A, "bitwa"); await cel(gr, WB); await kosci(gr, [6]);
  const ka = await rzut(gr, P, () => komenda(gr, A, "Atakuj"));
  o = await obronaOkno(mg, ka.id); w = await wiersze(o);
  R.ok("wrogi Wilk w oknie obrony nie ma Przeczucia, Zasłony Towarzysza ani żadnej pozycji z imieniem Ali", !w.some(x => /Przeczucie|Zasłona Towarzysza|T8T Ala/.test(x.n)), w.map(x => x.n));
  await zamknijOkno(mg);
  await mg.evaluate(A => { const i = game.actors.getName(A).items.getName("Zasłona Towarzysza"); return i?.delete(); }, A);
  await kosci(gr, []); await kosci(mg, []); await czysc();
});

await krok("Sokolnik: Oślepienie", async () => {
  await czysc(); await zapewnijTowarzysza(SO, SOK, await uuidKomp("bestiariusz", "Sokół Turiański"));
  await walka(); await zasoby(SO); await otworz(gr, SO, "bitwa"); await ostrz(gr);
  const zestawy = [];
  for (let i = 0; i < 2; i++) { await komenda(gr, SO, "Oślepienie"); const o = okno(gr); await o.waitFor(); zestawy.push(await wiersze(o)); await zamknijOkno(gr); }
  const o = await ostrz(gr);
  R.ok("Oślepienie dwa razy w tej samej turze walki otwiera okno ataku ptaka bez ostrzeżenia o drugim ataku", !o.some(x => /drugi raz/.test(x)), o);
  const w = zestawy[1], so = w.find(x => x.n.startsWith(`Sokole Oko (${SO})`)), os = w.find(x => x.n.startsWith(`Oślepienie (${SO})`));
  R.ok("w oknie są „Sokole Oko (T8T Sokolnik)” (zaznaczone) i „Oślepienie (T8T Sokolnik)” (do zaznaczenia)", so?.on === true && os && !os.on, w.map(x => [x.n, x.on]));
  await czysc();
});

await krok("Treser: Broń się z Pancerzem", async () => {
  await czysc(); await zapewnijTowarzysza(TR, PT, await uuidKomp("bestiariusz", "Pies")); await zasoby(TR);
  const p0 = await aktor(gr, PT); await otworz(gr, TR, "bitwa"); await komenda(gr, TR, "Broń się");
  const p1 = await az(async () => { const x = await aktor(gr, PT); return x.efekty.length === 1 && x; });
  R.ok("Treser poziomu 6: efekt Broń się ma Obronę + Intuicję i Pancerz +2", !!p1 && p1.efekty[0].e.includes("statystyka:obrona:1:intuicja") && p1.efekty[0].e.includes("statystyka:pancerz:2"), p1?.efekty);
  R.ok("Pies Tresera ma Pancerz +2 i Obronę + Intuicję", p1 && p1.pancerz === p0.pancerz + 2 && p1.obrona === p0.obrona + p0.intuicja, { przed: [p0.pancerz, p0.obrona], po: [p1?.pancerz, p1?.obrona] });
  await czysc();
});

await krok("Asan: Wyczucie Sterowania i Pęd", async () => {
  await odswiez();
  await czysc(); await zapewnijTowarzysza(AS, WZK, (await aktor(mg, WZ)).uuid);
  const ster = await gr.evaluate(AS => game.actors.getName(AS).system.umiejetnosci.sterowanie.poziom, AS);
  await gr.evaluate(n => { game.eleora.testy.testUmiejetnosci(game.actors.getName(n), "bieganie", { spor: false }); }, WZK);
  let o = okno(gr); await o.waitFor(); let w = await wiersze(o); const wy = w.find(x => x.n.startsWith(`Wyczucie Sterowania (${AS})`));
  R.ok("w teście Biegania Wierzchowca jest do zaznaczenia „Wyczucie Sterowania (T8T Asan)” z poziomem Sterowania Asana", !!wy && !wy.on && Number(wy.v) === ster, { wy, ster, wiersze: w.map(x => x.n) });
  await zamknijOkno(gr);
  await gr.evaluate(n => { game.eleora.atak.atakuj(game.actors.getName(n), null); }, WZK); o = okno(gr); await o.waitFor(); w = await wiersze(o);
  const ped = w.find(x => x.n.startsWith(`Pęd (${AS})`));
  R.ok("okno ataku Wierzchowca ma pole „Pęd (T8T Asan)” na liczbę", !!ped && ped.liczba, { ped, wiersze: w.map(x => x.n) });
  if (ped) {
    const tr = o.locator(".zrodla tbody tr", { hasText: `Pęd (${AS})` }); const suma = async () => Number(await o.locator("[data-suma]").innerText());
    await tr.locator("input[type=checkbox]").check().catch(() => {}); const s0 = await suma();
    await tr.locator("td.liczba input").fill("4"); await tr.locator("td.liczba input").dispatchEvent("input"); await czekaj(300);
    R.ok("4 metry w Pędzie dodają 2 kości do puli (1 za każde 2 metry)", await suma() === s0 + 2, { s0, s1: await suma() });
  }
  await zamknijOkno(gr); await czysc();
});

// ---------- okno atutu ----------
await krok("okno atutu: Komenda i „Działa u”", async () => {
  if (!(await zyje(mg)) || !(await zyje(gr))) await odswiez();
  const id = await mg.evaluate(async () => {
    const i = await Item.create({ name: "T8T Atut Komend", type: "cecha", system: { efekty: [
      { rodzaj: "komenda", cel: "atak", nazwa: "Gryź", koszt: "reakcja", opis: "Opis próbny" }, { rodzaj: "pula", cel: "atak", wartosc: 1 },
      { rodzaj: "bron", cel: "penetracja", wartosc: 1 }, { rodzaj: "stan", cel: "oslepienie", wartosc: 1 }, { rodzaj: "statystyka", cel: "obrona", wartosc: 1 },
      { rodzaj: "ochrona", cel: "fizyczne", wartosc: 1 }, { rodzaj: "limit", cel: "akcje", wartosc: 1 }] } });
    await i.sheet.render(true); await new Promise(r => setTimeout(r, 600)); return i.sheet.id; });
  const k = mg.locator("#" + id.replace(/\./g, "\\."));
  const wiersz = i => k.locator(".efekt-atutu").nth(i);
  const opcjeRodzaju = await wiersz(0).locator("select[name='system.efekty.0.rodzaj'] option").allInnerTexts();
  R.ok("na liście rodzajów jest „Komenda Zwierzęcego Towarzysza”", opcjeRodzaju.includes("Komenda Zwierzęcego Towarzysza"), opcjeRodzaju);
  const w0 = wiersz(0); const plac = w0.locator("label", { hasText: "Płacisz" });
  const placOpcje = await plac.locator("select").locator("option").allInnerTexts();
  R.ok("Komenda pokazuje cel, nazwę, „Płacisz” (3 koszty) i opis, bez „Działa u”",
    await w0.locator("select[name='system.efekty.0.cel']").count() === 1 && await w0.locator("input[name='system.efekty.0.nazwa']").inputValue() === "Gryź"
    && await plac.count() === 1 && placOpcje.length === 3 && await w0.locator("textarea[name='system.efekty.0.opis']").count() === 1 && await w0.locator("select[name$='.towarzysz']").count() === 0, placOpcje);
  const oczek = { 1: ["Właściciela", "Towarzysza (okno rzutu)", "Towarzysza (z Komendą Broń się)"], 2: ["Właściciela", "Towarzysza (okno rzutu)"], 3: ["Właściciela", "Towarzysza (okno rzutu)"],
    4: ["Właściciela", "Towarzysza (z Komendą Broń się)"], 5: ["Właściciela", "Towarzysza (z Komendą Broń się)"], 6: null };
  const jest = {};
  for (const [i, o] of Object.entries(oczek)) { const s = wiersz(+i).locator(`select[name='system.efekty.${i}.towarzysz']`); jest[i] = (await s.count()) ? (await s.locator("option").allInnerTexts()).map(x => x.trim()) : null; }
  R.ok("„Działa u” jest przy Puli, Broni, Stanie, Statystyce i Ochronie (z pasującymi trybami), a przy Limicie nie", Object.entries(oczek).every(([i, o]) => eq(jest[i], o)), jest);
  R.ok("etykieta pola to „Działa u”", /Działa u/.test(await wiersz(1).locator("label", { has: mg.locator("select[name='system.efekty.1.towarzysz']") }).innerText()));
  await wiersz(1).locator("select[name='system.efekty.1.towarzysz']").selectOption("rzut"); await czekaj(800);
  R.ok("wybór „Towarzysza (okno rzutu)” zapisuje się w efekcie", await az(() => mg.evaluate(() => game.items.getName("T8T Atut Komend").system.efekty[1].towarzysz === "rzut")));
  await k.locator(".efekt-atutu").nth(6).locator("select[name='system.efekty.6.rodzaj']").selectOption("komenda"); await czekaj(900);
  R.ok("zmiana rodzaju na Komendę pokazuje od razu „Płacisz” i opis", await az(async () => await k.locator(".efekt-atutu").nth(6).locator("label", { hasText: "Płacisz" }).count() === 1 && await k.locator("textarea[name='system.efekty.6.opis']").count() === 1));
  await k.screenshot({ path: OUT + "104-okno-atutu.png" }).catch(() => {}); await k.locator("[data-action=close]").first().click();
  // Zdolność z poziomu typu (Przytrzymanie Psubrata): stan z „Działa u: Towarzysza (okno rzutu)”.
  const zid = await mg.evaluate(async A => { const i = game.actors.getName(A).items.find(i => i.type === "zdolnosc" && i.name === "Przytrzymanie"); await i.sheet.render(true); await new Promise(r => setTimeout(r, 600)); return i.sheet.id; }, A);
  const z = mg.locator("#" + zid.replace(/\./g, "\\.")); const sel = z.locator("select[name$='.towarzysz']");
  const vals = await sel.evaluateAll(l => l.map(s => s.value));
  R.ok("okno zdolności Przytrzymanie: efekt stanu ma „Działa u” ustawione na Towarzysza (okno rzutu)", vals.includes("rzut"), vals);
  await z.locator("[data-action=close]").first().click();
});

// ---------- wygląd ----------
await krok("ciemny motyw: ramka i przyciski więzi", async () => {
  await odswiez();
  await zapewnijPsa(); await czysc(); await motyw(gr, "dark"); await czekaj(600);
  const k = await otworz(gr, A, "archetyp"); const ramka = k.locator("section.towarzysze");
  let w = await mierz(ramka); R.ok("ramka „Zwierzęcy Towarzysze” czytelna w ciemnym motywie, nic nie ucięte", !w.zle.length && !w.uciete.length, w);
  await ramka.screenshot({ path: OUT + "104-ramka-dark.png" }).catch(() => {});
  const pies = await aktor(mg, P), n = await ileWiadomosci(mg);
  await mg.evaluate(P => game.actors.getName(P).zadajObrazenia([{ typ: "fizyczne", typDocelowy: "fizyczne", wynik: 1 }], { zrodlo: "T8T" }), P);
  const m = await az(async () => (await wiezPo(gr, n, pies.uuid))[0]); await przyciskWiezi(gr, m.id, "(więź)").waitFor();
  w = await mierz(li(gr, m.id)); R.ok("wiadomość z przyciskiem więzi czytelna w ciemnym motywie", !w.zle.length && !w.uciete.length, w);
  await li(gr, m.id).screenshot({ path: OUT + "104-wiez-dark.png" }).catch(() => {});
  await motyw(gr, ""); await czysc();
});

// ---------- koniec ----------
await mg.evaluate(async ([S, id]) => { const s = game.scenes.getName(S); for (const c of game.combats.filter(c => c.scene?.id === s?.id)) await c.delete(); if (id) await game.scenes.get(id)?.activate(); }, [S, poprzedniaScena]).catch(() => {});
await motyw(gr, "").catch(() => {});
R.ok("bez błędów w konsoli", !bledy().length, bledy().slice(0, 6)); R.podsumuj(); await b.close(); process.exit(0);
