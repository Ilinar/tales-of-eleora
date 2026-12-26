// Akcje Okna na karcie: wyniki, „Powtórz”, poprzednie Okna; zebrane zniżki i wykup poziomów za PD.
// MG + Gracz, bez mapy: BEZMAPY=1 node 310-okno-wykup.mjs [wyrażenie kroku]. Postać „T31 Uczeń” powstaje i znika w zestawie.
import fs from "node:fs";
import { przegladarka, zaloguj, Raport, kosci, czekaj, az, li, T, motyw, OUT, menu } from "./pom.mjs";
import { lapPowiadomienia, powiadomienia, prawyKlik, zamknijOkna } from "./pomoc-131.mjs";
import { ile, kontrast } from "./pomoc-160.mjs";

fs.mkdirSync(OUT, { recursive: true });
const R = new Raport(), b = await przegladarka();
const [mg, gr] = await Promise.all([zaloguj(b, "Gamemaster"), zaloguj(b, "Gracz")]);
const N = "T31 Uczeń", PAC = "T31 Pacjent";
let mgObecny = true, blad = 0;
const krok = async (n, f) => {
  if (process.argv[2] && !["przygotuj", "sprzątanie"].includes(n) && !new RegExp(process.argv[2]).test(n)) return;
  console.log(`— ${n}`);
  try { await Promise.race([f(), czekaj(120000).then(() => { throw new Error("limit 120 s"); })]); } catch (e) {
    R.ok(n, false, e.message.slice(0, 600));
    await gr.screenshot({ path: `${OUT}310-blad-${++blad}.png` }).catch(() => {});
  }
  for (const p of mgObecny ? [mg, gr] : [gr]) { await zamknijOkna(p).catch(() => {}); await kosci(p, []).catch(() => {}); }
};
const stan = (p = gr) => p.evaluate(([n, T]) => { const a = game.actors.getName(n), s = a.system; return {
  okno: foundry.utils.deepClone(s.okno), pd: { wolne: s.pd.wartosc, wydane: s.pd.wydane, zakupy: foundry.utils.deepClone(s.pd.zakupy) }, atl: s.umiejetnosci.atletyka.poziom,
  krzepa: s.atrybuty.krzepa.wartosc, heroizm: s.heroizm.wartosc, treningi: a.getFlag(T, "treningi") ?? [],
  typ: a.items.find(i => i.type === "typ")?.system.poziom, zdolnosci: a.items.filter(i => i.type === "zdolnosc").length }; }, [N, T]);
const ustaw = z => mg.evaluate(([n, z]) => game.actors.getName(n).update(z), [N, z]);
async function arkusz(p, zakladka) {
  const id = await p.evaluate(async n => { const a = game.actors.getName(n); await a.sheet.render(true); return a.sheet.id; }, N);
  const l = p.locator(`[id="${id}"]`); await l.waitFor();
  await l.locator(`[data-action=zakladka][data-zakladka=${zakladka}]`).first().evaluate(e => e.click()); await czekaj(400);
  return l;
}
const klik = l => l.first().evaluate(e => e.click());
const oknoCzasu = p => p.locator(".application:has(.eleora-okno-czasu)").last();
const oknoTestu = p => p.locator(".eleora-okno-testu:has(table.zrodla)").last();
async function akcja(p, nazwa, pola = {}) {
  const l = await arkusz(p, "postac");
  await klik(l.locator(`.okno-czasu button[data-akcja=${nazwa}]`));
  if (nazwa === "odpoczynek") return;
  await wypelnij(p, pola);
}
async function wypelnij(p, pola) {
  const o = oknoCzasu(p); await o.waitFor();
  for (const [k, v] of Object.entries(pola)) { const e = o.locator(`[name="${k}"]`); if (typeof v === "boolean") await e.setChecked(v); else await e.selectOption(v); }
  await klik(o.locator("button[data-action=ok]")); await o.waitFor({ state: "detached", timeout: 5000 }).catch(() => {});
}
/** Rzuć w otwartym oknie testu z tyloma sukcesami; czeka na nowy wpis na liście i zwraca [id wiadomości, wpis]. */
async function rzuc(p, sukcesy) {
  const przed = (await stan(p)).okno.dziennik.at(-1)?.id;
  const o = oknoTestu(p); await o.waitFor(); await kosci(p, ile(sukcesy));
  await klik(o.locator("button[data-action=ok]"));
  const w = await az(async () => { const w = (await stan(p)).okno.dziennik.at(-1); return w?.id !== przed && w; }, 12000);
  if (!w) throw new Error("brak wpisu na liście po rzucie");
  const id = await p.evaluate(([w, T]) => game.messages.contents.find(m => m.flags[T]?.karta?.okno?.wpis === w)?.id, [w.id, T]);
  return [id, w];
}
const wpis = (id, p = gr) => stan(p).then(s => s.okno.dziennik.find(w => w.id === id));
const potwierdz = async p => { const d = p.locator(".application.dialog:not(.eleora-okno-testu)").last(); await d.waitFor(); const t = (await d.innerText()).replace(/\s+/g, " ");
  await klik(d.locator("button[data-action=yes]")); return t; };
const powtorz = async (p, id) => { const l = await arkusz(p, "postac"); await klik(l.locator(`[data-action=powtorzOkno][data-wpis="${id}"]`)); };

await krok("przygotuj", async () => {
  await mg.evaluate(async ([n, pac, T]) => {
    await game.settings.set(T, "akcjeOkna", 1); await game.settings.set(T, "kosztPoziomuTypu", 10);
    for (const a of game.actors.filter(a => [n, pac].includes(a.name))) await a.delete();
    const g = game.users.getName("Gracz").id;
    const at = Object.fromEntries(["sila", "zrecznosc", "krzepa", "wola", "charyzma", "intuicja", "intelekt"].map(k => [k, { wartosc: 3 }]));
    await Actor.create({ name: pac, type: "postac", ownership: { default: 0, [g]: 3 } });
    const a = await Actor.create({ name: n, type: "postac", ownership: { default: 0, [g]: 3 }, system: { atrybuty: at, umiejetnosci: { atletyka: { poziom: 3 }, blef: { poziom: 2 } },
      tworzenie: { zakonczone: true }, pd: { start: 700 } } });
    const p = game.packs.get("tales-of-eleora-core.archetypy"), i = await p.getIndex();
    for (const [x, typ] of [["Kawalerzysta", "archetyp"], ["Elear", "typ"]]) { const d = (await p.getDocument(i.find(e => e.name === x && e.type === typ)._id)).toObject(); delete d._id;
      if (typ === "typ") d.system.poziom = 1; await a.createEmbeddedDocuments("Item", [d], { eleoraBezPytan: true }); }
  }, [N, PAC, T]);
  for (const p of [mg, gr]) await lapPowiadomienia(p);
  await az(() => gr.evaluate(n => !!game.actors.getName(n), N));
  R.ok("postać gotowa", (await stan()).typ === 1, await stan());
});

await krok("a lista i Heroizm", async () => {
  await ustaw({ "system.heroizm.wartosc": 2 });
  await akcja(gr, "trening", { cel: "umiejetnosc:atletyka" });
  const [id, w] = await rzuc(gr, 2);
  R.ok("a1 wpis Treningu z wynikiem", w.nazwa === "Trening: Atletyka 3 → 4" && w.wynik === "2 sukcesy, zniżka −2 PD do zapisania", w);
  await menu(gr, id, "Użyj Kości Heroizmu");
  const h = await az(async () => { const x = await wpis(w.id); return x.wynik.startsWith("5 ") && x; });
  R.ok("a2 Kość Heroizmu (Wola 3) poprawia wynik na liście", h?.wynik === "5 sukcesów, zniżka −5 PD do zapisania", await wpis(w.id));
  await klik(li(gr, id).locator("button[data-akcja=trening]"));
  const z = await az(async () => { const x = await wpis(w.id); return /zniżka −5 PD$/.test(x.wynik) && x; });
  R.ok("a3 po „Zapisz zniżkę” lista to pokazuje, licznik 1", !!z && (await stan()).okno.akcje === 1, await wpis(w.id));
  const l = await arkusz(gr, "postac");
  const t = (await l.locator(".okno-czasu").first().innerText()).replace(/\s+/g, " ");
  R.ok("a4 ramka: akcja, „Powtórz” i zebrana zniżka z ceną", /Atletyka 3 → 4: 5 sukcesów/.test(t) && /Powtórz/.test(t) && /zniżka 5 z najwyżej 10, cena 15 PD/.test(t), t);
});

await krok("b wykup z czatu", async () => {
  await powtorz(gr, (await stan()).okno.dziennik.at(-1).id);
  const [id, w] = await rzuc(gr, 2);
  const przed = await stan();
  R.ok("b1 „Powtórz” Treningu: ta sama umiejętność, licznik 2", w.nazwa === "Trening: Atletyka 3 → 4" && przed.okno.akcje === 2, w);
  const guzik = li(gr, id).locator("button[data-akcja=wykup]");
  R.ok("b2 przycisk z ceną po zniżce 7", (await guzik.innerText()).trim() === "Wykup poziom 4 za 13 PD", await guzik.innerText());
  await klik(guzik);
  const d = await potwierdz(gr);
  R.ok("b3 pytanie: cena, zniżka, wolne PD", /Cena: 13 PD \(20 PD minus zniżka z Treningu 7\)/.test(d) && d.includes(`teraz ${przed.pd.wolne}, po zakupie ${przed.pd.wolne - 13}`), d);
  const po = await az(async () => { const s = await stan(); return s.atl === 4 && s.pd.zakupy.length && s; }) || await stan();
  R.ok("b4 poziom 4, wydane PD +13, zakup zapisany", po.atl === 4 && po.pd.wydane - przed.pd.wydane === 13 && po.pd.zakupy[0]?.cena === 13 && po.pd.zakupy[0]?.znizka === 7, po.pd);
  const napis = li(gr, id).locator("[data-cofnij=wykup]"); await napis.waitFor();
  R.ok("b5 lista akcji mówi o wykupie", (await az(async () => /wykupiono poziom 4/.test((await wpis(w.id)).wynik))), await wpis(w.id));
  await czekaj(800);
  await motyw(gr, "dark"); await li(gr, id).screenshot({ path: `${OUT}310-czat.png` });
  const kk = await kontrast(li(gr, id).locator(".message-content"));
  R.ok("b6 kontrast karty w ciemnym motywie", kk.min >= 4.5, kk);
  await powiadomienia(gr);
  await prawyKlik(gr, li(gr, id).locator("[data-cofnij=trening]")); await czekaj(900);
  R.ok("b6a zniżki z wykupionej karty nie da się cofnąć przed wykupem", (await stan()).treningi[0]?.pd === 7 && (await stan()).atl === 4, await stan());
  await ustaw({ "system.umiejetnosci.atletyka.poziom": 5 }); await az(async () => (await stan()).atl === 5);
  await prawyKlik(gr, napis); await czekaj(900);
  R.ok("b6b wyższy poziom: prawy klik nic nie zmienia, napis zostaje", (await stan()).pd.zakupy.length === 1 && await napis.count() === 1);
  await ustaw({ "system.umiejetnosci.atletyka.poziom": 4 }); await az(async () => (await stan()).atl === 4);
  await prawyKlik(gr, napis);
  const c = await az(async () => { const s = await stan(); return s.atl === 3 && !s.pd.zakupy.length && s; }) || await stan();
  R.ok("b7 prawy klik cofa zakup, zniżka zostaje", c.atl === 3 && c.pd.wydane === przed.pd.wydane && c.treningi[0]?.pd === 7, c);
  await guzik.waitFor();
});

await krok("c wykup z karty", async () => {
  const przed = await stan();
  let l = await arkusz(gr, "pd");
  await klik(l.locator(".zakladka-pd [data-action=wykup][data-klucz=atletyka]"));
  await potwierdz(gr);
  let s = await az(async () => { const s = await stan(); return s.atl === 4 && s.pd.zakupy.length === 1 && s; });
  R.ok("c1 „Wykup” przy zebranej zniżce", !!s && s.pd.wydane - przed.pd.wydane === 13, s?.pd ?? await stan());
  l = await arkusz(gr, "pd");
  const zd = s.zdolnosci, typ = await gr.evaluate(n => game.actors.getName(n).items.find(i => i.type === "typ").id, N);
  await klik(l.locator(".zakladka-pd button[data-action=wykup]"));
  await wypelnij(gr, { cel: `typ:${typ}` });
  const d = await potwierdz(gr);
  s = await az(async () => { const s = await stan(); return s.typ === 2 && s.pd.zakupy.length === 2 && s.zdolnosci > zd && s; }) || await stan();
  R.ok("c2 poziom typu: 20 PD i nowa zdolność na karcie", s.typ === 2 && s.zdolnosci > zd && /Cena: 20 PD/.test(d) && s.pd.wydane - przed.pd.wydane === 33, [d, s.pd, zd, s.zdolnosci]);
  await czekaj(600);
  l = await arkusz(gr, "pd"); await l.screenshot({ path: `${OUT}310-pd.png` });
  // Darmowy poziom ze zdolności cofanego poziomu typu wraca razem z nią.
  await mg.evaluate(async n => { const a = game.actors.getName(n), typ = a.items.find(i => i.type === "typ");
    const zd = a.items.find(i => i.type === "zdolnosc" && i.system.zrodlo === typ.id && i.system.poziom === 2);
    await zd.update({ "system.efekty": [{ rodzaj: "kosztRozwoju", cel: "darmowyPoziom", umiejetnosc: "atletyka" }], "system.wybor": [{ umiejetnosc: "atletyka", poziom: 5 }] });
    await a.update({ "system.umiejetnosci.atletyka.poziom": 5 }); }, N);
  await az(async () => (await stan()).atl === 5);
  R.info(JSON.stringify(await mg.evaluate(n => game.actors.getName(n).items.filter(i => i.type === "zdolnosc").map(i => i.system.toObject().wybor), N)));
  l = await arkusz(gr, "pd");
  await klik(l.locator("[data-action=cofnijZakup]"));
  s = await az(async () => { const s = await stan(); return s.typ === 1 && s.pd.zakupy.length === 1 && s; }) || await stan();
  await az(async () => (await stan()).atl === 4); s = await stan();
  R.ok("c3 cofnięcie z listy: typ znów 1, darmowy poziom Atletyki wraca, wydane PD jak przed typem", s.typ === 1 && s.pd.zakupy.length === 1 && s.atl === 4 && s.pd.wydane - przed.pd.wydane === 13, s);
  await ustaw({ "system.umiejetnosci.atletyka.poziom": 5 }); await az(async () => (await stan()).atl === 5); await powiadomienia(gr);
  l = await arkusz(gr, "pd"); await klik(l.locator("[data-action=cofnijZakup]")); await czekaj(700);
  const p = JSON.stringify(await powiadomienia(gr));
  R.ok("c4 wyższy poziom: zakup zostaje, ostrzeżenie", (await stan()).pd.zakupy.length === 1 && /wyższy poziom/.test(p), p);
  await ustaw({ "system.umiejetnosci.atletyka.poziom": 3, "system.pd.start": 0, "system.pd.zakupy": [] }); await az(async () => (await stan()).atl === 3);
  l = await arkusz(gr, "pd"); await klik(l.locator(".zakladka-pd button[data-action=wykup]")); await wypelnij(gr, { cel: "atrybut:krzepa" });
  const br = await potwierdz(gr);
  R.ok("c5 bez PD: ostrzega, ale kupuje", /Brakuje \d+ PD/.test(br) && !!(await az(async () => (await stan()).krzepa === 4)), br);
  await ustaw({ "system.pd.start": 700, "system.atrybuty.krzepa.wartosc": 3, "system.pd.zakupy": [] });
});

await krok("d pozostałe akcje", async () => {
  await ustaw({ "system.okno": { akcje: 0, odpoczynek: false, historia: [], dziennik: [] } }); await az(async () => !(await stan()).okno.dziennik.length);
  await akcja(gr, "relacje"); await az(async () => (await stan()).okno.dziennik.length === 1);
  await akcja(gr, "poszukiwania", { rodzaj: "plotkowanie" }); const [, po] = await rzuc(gr, 1);
  await akcja(gr, "praca", { rodzaj: "kradziez" }); await wypelnij(gr, { miejsce: "miasteczko" }).catch(async () => { throw new Error(await oknoCzasu(gr).innerHTML()); });
  const [idp, pr] = await rzuc(gr, 3);
  await akcja(gr, "odpoczynek"); const [, od] = await rzuc(gr, 2);
  let s = await stan();
  R.ok("d1 Relacje, Poszukiwania, Praca i Odpoczynek na liście", s.okno.dziennik.map(w => w.akcja).join() === "relacje,poszukiwania,praca,odpoczynek", s.okno.dziennik.map(w => `${w.nazwa}: ${w.wynik}`));
  R.ok("d2 zarobek na liście", /3 sukcesy, zarobek 30 gr do dodania/.test(pr.wynik), pr);
  await klik(li(gr, idp).locator("button[data-akcja=sakiewka]"));
  R.ok("d3 po „Dodaj do sakiewki” lista to pokazuje", await az(async () => /w sakiewce/.test((await wpis(pr.id)).wynik)), await wpis(pr.id));
  await powtorz(gr, pr.id);
  const o = oknoTestu(gr); await o.waitFor();
  R.ok("d4 „Powtórz” Kradzieży: od razu okno testu, Trudność miejsca", await o.locator("input[name=trudnosc]").inputValue() === "2");
  const [, p2] = await rzuc(gr, 2);
  R.ok("d5 ten sam wybór", JSON.stringify(p2.wybor) === JSON.stringify(pr.wybor) && p2.nazwa === pr.nazwa, p2);
  await powtorz(gr, od.id); await rzuc(gr, 0);
  s = await stan(); R.ok("d6 „Powtórz” Odpoczynku nie zużywa akcji Okna", s.okno.akcje === 4 && s.okno.dziennik.length === 6, s.okno);
  const l0 = await arkusz(gr, "postac"); await l0.locator(".okno-czasu").first().screenshot({ path: `${OUT}310-ramka.png` });
  await klik(l0.locator("button[data-akcja=noweOkno]"));
  s = await az(async () => { const s = await stan(); return s.okno.akcje === 0 && s; }) || await stan();
  R.ok("d7 Nowe Okno: sześć wpisów jako poprzednie, lista rodzajów pusta", s.okno.dziennik.length === 6 && s.okno.dziennik.every(w => w.poprzednie) && !s.okno.historia.length, s.okno);
  await powtorz(gr, po.id); await rzuc(gr, 1);
  s = await stan(); R.ok("d8 nowa akcja wypycha najstarszą (limit 6)", s.okno.dziennik.length === 6 && !s.okno.dziennik.some(w => w.akcja === "relacje"), s.okno.dziennik.map(w => w.nazwa));
  const l = await arkusz(gr, "postac"); await l.locator("[data-id=poprzednie-okna] summary").first().evaluate(e => e.click()); await czekaj(300);
  await l.locator(".okno-czasu").first().screenshot({ path: `${OUT}310-poprzednie.png` });
  await akcja(gr, "opieka", { p0: true }); const [, op] = await rzuc(gr, 1);
  await powtorz(gr, op.id); const [, o2] = await rzuc(gr, 2);
  R.ok("d9 „Powtórz” Opieki: ci sami pacjenci", o2.wybor.opieka?.length === 1 && o2.wybor.opieka[0].nazwa === N, o2);
});

await krok("f ukryty rzut", async () => {
  const w = await gr.evaluate(async ([n, T]) => { const { wynikAkcjiOkna } = await import("/systems/tales-of-eleora/module/czat/karty.mjs");
    const m = game.messages.contents.findLast(m => m.flags[T]?.karta?.okno?.wpis), k = m.flags[T].karta, mg = game.users.find(u => u.isGM);
    return [wynikAkcjiOkna(k, m), wynikAkcjiOkna(k, { blind: true, whisper: [mg.id], author: game.user }), wynikAkcjiOkna(k, { whisper: [mg.id], author: game.user }), wynikAkcjiOkna(k, { whisper: [mg.id], author: mg })]; }, [N, T]);
  R.ok("f1 lista nie zdradza wyniku, którego gracz nie widzi", /sukces/.test(w[0]) && w[1] === "wynik zna MG" && /sukces/.test(w[2]) && w[3] === "wynik zna MG", w);
});

await krok("e nieudany trening i bez MG", async () => {
  await akcja(gr, "trening", { cel: "umiejetnosc:blef" }); const [id0] = await rzuc(gr, 0);
  R.ok("e1 nieudany Trening bez „Wykup”", await li(gr, id0).locator("button[data-akcja=wykup]").count() === 0);
  await mg.evaluate(() => game.logOut?.()).catch(() => {}); await mg.close(); mgObecny = false;
  await az(() => gr.evaluate(() => !game.users.activeGM), 15000);
  await akcja(gr, "trening", { cel: "umiejetnosc:blef" }); const [id] = await rzuc(gr, 1);
  await klik(li(gr, id).locator("button[data-akcja=wykup]")); await potwierdz(gr);
  const s = await az(async () => { const s = await stan(); return s.pd.zakupy.length === 1 && s; }) || await stan();
  R.ok("e2 bez MG gracz kupuje sam: Blef 3 za 14 PD", s.pd.zakupy[0]?.poziom === 3 && s.pd.zakupy[0]?.cena === 14, s.pd);
});

await krok("sprzątanie", async () => {
  await motyw(gr, "light").catch(() => {});
  const p = mgObecny ? mg : await zaloguj(b, "Gamemaster");
  await p.evaluate(async n => { for (const a of game.actors.filter(a => n.includes(a.name))) await a.delete(); }, [N, PAC]);
});
const bledy = [...mg.bledy, ...gr.bledy].filter(t => !/AudioContext/.test(t));
R.ok("brak błędów w konsoli", !bledy.length, bledy.slice(0, 5));
R.podsumuj();
await b.close();
process.exit(0);
