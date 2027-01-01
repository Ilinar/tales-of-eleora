// "Zadano…" labels and right-click undo in chat (docs/POSTEPY.md, "Poprawki po testach
// automatem", from "Karta ataku: po „Zadaj obrażenia”…" to the end).
// Accounts: Gamemaster and Gracz (no passwords). Own scene "T14 Cofanie" (shown only to the GM page) and actors with the
// "T14 " prefix; created and removed by this suite. World settings it changes (trybObrony, tabelaRan,
// nakladanieEfektow) are restored at the end. Messages created by the suite are deleted at the end.
// The step "bez MG" logs the GM out (it runs last; the GM logs in again for cleanup).
// Usage: node 131-cofanie.mjs [regex: only steps with a matching name; "przygotuj" and "sprzątanie" always run]
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import { przegladarka, zaloguj, kosci, czekaj, az, li, klik, rzut, menu, T, MOD } from "./pom.mjs";
import { wynikKarty } from "./t8-pomoc.mjs";
import {
  Raport131, esc, scenaTestu, pokazScene, celuj, nowyAktor, ustawMaxZdrowie, reset, stan, lapPowiadomienia, powiadomienia,
  ileWiadomosci, wiadomosciOd, czekajNaWpis, napisKlucz, napisTekst, przyciskRamki, kliknij, podpowiedz, prawyKlik,
  trafieniaWPamieci, zamknijOkna
} from "./pomoc-131.mjs";

const OUT = fileURLToPath(new URL("./out/", import.meta.url));
fs.mkdirSync(OUT, { recursive: true });

const R = new Raport131(), b = await przegladarka();
let [mg, gr] = await Promise.all([zaloguj(b, "Gamemaster"), zaloguj(b, "Gracz")]);
const stare = []; // console errors of the GM page closed in the "bez MG" step
const bledy = () => [...stare, ...mg.bledy, ...gr.bledy].filter(t => !/AudioContext encountered an error/.test(t));

const SC = "T14 Cofanie";
const NAP = "T14 Napastnik";   // postać owned by Gracz; the GM rolls its attacks (card author = GM)
const CEL = "T14 Cel";         // postać owned by Gracz, Zdrowie 10, no armour
const BAN = "T14 Bandyta";     // BN owned by the GM
const BRON = "T14 Szabla";     // sieczna + obuchowa: "Nałóż: Krwawienie" and "Nałóż: Oszołomienie" from 4 damage
const BRON_ZNAK = "T14 Szabla Znaku"; // the same plus a timed effect "T14 Rana" on every hit
const ATUT = "T14 Znak";       // atut with a timed effect (frames "Nałóż: …", "Nałóż na siebie", "Nałóż na zaznaczone cele")
const WSZYSCY = [NAP, CEL, BAN];
const GM = "Gamemaster", GRACZ = "Gracz";

const krok = async (n, f) => {
  if (process.argv[2] && !["przygotuj", "sprzątanie"].includes(n) && !new RegExp(process.argv[2]).test(n)) return;
  console.log(`— ${n}`);
  try { await f(); } catch (e) {
    R.ok(n, false, e.message.replace(/\u001b\[\d+m/g, "").slice(0, 500));
    const plik = n.replace(/[^\p{L}\d]+/gu, "-").slice(0, 40);
    await mg.screenshot({ path: OUT + `131-${plik}-mg.png` }).catch(() => {});
    await gr.screenshot({ path: OUT + `131-${plik}-gr.png` }).catch(() => {});
    await zamknijOkna(mg); await zamknijOkna(gr);
  }
  await kosci(mg, []).catch(() => {}); await kosci(gr, []).catch(() => {});
};

// ---------- helpers bound to the pages ----------
const uuid = n => mg.evaluate(n => game.actors.getName(n).uuid, n);
/** Number of wound table cards (flag "rana") in chat. */
const ileRan = () => mg.evaluate(T => game.messages.filter(m => m.getFlag(T, "rana")).length, T);
const ustawBron = (aktor, bron, zmiany) => mg.evaluate(([a, b, z]) => game.actors.getName(a).items.getName(b).update(z), [aktor, bron, zmiany]);
/** Change the attack card in the GM page (the GM is its author) and save it with the new HTML. */
const zmienKarteMG = (id, co) => mg.evaluate(async ([id, co, M]) => {
  const { kartaZWiadomosci, zapiszKarte, ocenKarte } = await import(M + "czat/karty.mjs");
  const m = game.messages.get(id), k = kartaZWiadomosci(m);
  if (co === "kontra") Object.assign(k.atak.cele[0].obrona, { sukcesy: ocenKarte(k).sukcesy + 3, automatyczne: false, reakcja: "obrona",
    kontra: [{ skrypt: "zolwiaPrzewaga", zrodlo: "T14 Żółwia Przewaga" }] });
  if (co === "celowanie") k.atak.efekty = { ...(k.atak.efekty ?? {}), celowaniePoTrafieniu: true };
  await zapiszKarte(m, k);
}, [id, co, MOD]);

/**
 * Attack rolled by the GM: target, roll (location 6, then one success), "Bez obrony" clicked by the GM.
 * `przedObrona`: card change before the defence (e.g. Celowanie after a hit). Returns {id, d (damage), wynik}.
 */
async function atak(napastnik, cel, bron, { przedObrona = null } = {}) {
  await pokazScene(mg, SC, WSZYSCY);
  await celuj(mg, cel);
  await kosci(mg, [6, 6, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
  const k = await rzut(mg, napastnik, () => mg.evaluate(([n, b]) => { const a = game.actors.getName(n); game.eleora.atak.atakuj(a, a.items.getName(b)); }, [napastnik, bron]));
  if (!k) throw new Error(`brak karty ataku ${napastnik}`);
  if (przedObrona) await zmienKarteMG(k.id, przedObrona);
  const brak = li(mg, k.id).locator("[data-akcja=obrona][data-cel='0'][data-reakcja=brak]");
  await brak.first().waitFor({ state: "attached", timeout: 10000 });
  await kosci(mg, [1]);
  await kliknij(brak);
  const ok = await az(async () => !!(await wynikKarty(mg, k.id)).obrona, 10000);
  if (!ok) throw new Error("obrona nie zapisała się na karcie");
  await kosci(mg, []);
  const w = await wynikKarty(mg, k.id);
  return { id: k.id, w, d: w.wynik?.obrazenia?.[0]?.wynik ?? 0, trafienie: !!w.wynik?.trafienie };
}

/** Hit with exactly `want` damage (the weapon damage is set to want − Przebicie; one correction if the card differs). */
let korekta = 1;
async function trafienie(want, { napastnik = NAP, cel = CEL, bron = BRON } = {}) {
  for (let proba = 0; proba < 3; proba++) {
    const baza = Math.max(0, want - korekta);
    await ustawBron(napastnik, bron, { "system.obrazenia": baza });
    const a = await atak(napastnik, cel, bron);
    if (!a.trafienie) throw new Error("atak nie trafił: " + JSON.stringify(a.w.wynik));
    if (a.d === want) return a;
    korekta = a.d - baza;
    R.info(`karta: ${a.d} obrażeń zamiast ${want}; nowa poprawka ${korekta}`);
  }
  throw new Error(`nie udało się trafić za ${want}`);
}

const PRZ_OBR = "[data-akcja=obrazenia][data-cel='0']";
const przyciskStanu = s => `[data-akcja=stan][data-cel='0'][data-stan=${s}]`;

/** Click a button on the attack card on page p and wait until the label with the key shows there. */
async function zastosuj(p, id, sel, klucz) {
  await li(p, id).locator(sel).first().waitFor({ state: "attached", timeout: 10000 });
  await klik(p, id, sel);
  await napisKlucz(p, id, klucz).first().waitFor({ state: "visible", timeout: 10000 });
}

/**
 * Right click on a label on page p and wait for the chat entry "<kto> cofa: <opis> (<nazwa>)" (read on page `czyt`).
 * Returns {menu, wpis}.
 */
async function cofnij(p, loc, kto, opis, nazwa, czyt = mg) {
  const n = await ileWiadomosci(czyt);
  const { menu: m } = await prawyKlik(p, loc);
  const wpis = await czekajNaWpis(czyt, n, new RegExp(`${esc(kto)} cofa: ${esc(opis)} \\(${esc(nazwa)}\\)`));
  return { menu: m, wpis };
}

/** Info message created by the GM (naCzat) with system flags or effect data. Returns its id. */
const wiadomoscMG = (tresc, { aktor = null, flagi = {}, nakladanie = null } = {}) => mg.evaluate(async ([tresc, aktor, flagi, nakladanie, M]) => {
  const { naCzat } = await import(M + "czat/wiadomosci.mjs");
  const m = await naCzat(tresc, { aktor: aktor ? game.actors.getName(aktor) : null, flagi, nakladanie });
  return m.id;
}, [tresc, aktor, flagi, nakladanie, MOD]);

/** Effect message of atut ATUT used by NAP; `cele`: names of targets in the message ([] = "na zaznaczone cele"). */
const wiadomoscEfektu = cele => mg.evaluate(async ([NAP, ATUT, cele, M]) => {
  const { daneNakladania } = await import(M + "walka/efekty-czasowe.mjs");
  const { naCzat } = await import(M + "czat/wiadomosci.mjs");
  const a = game.actors.getName(NAP);
  const d = daneNakladania(a, a.items.getName(ATUT));
  d.cele = cele.map(n => ({ aktor: game.actors.getName(n).uuid, nazwa: n }));
  return (await naCzat(`<h3>${ATUT}</h3>`, { aktor: a, nakladanie: d })).id;
}, [NAP, ATUT, cele, MOD]);

const czekajNaStan = (n, f, ms = 10000) => az(async () => { const s = await stan(mg, n); return f(s) ? s : null; }, ms);

// ---------- przygotowanie ----------
let startIds = [], ustawienia = {};
await krok("przygotuj", async () => {
  for (const p of [mg, gr]) await lapPowiadomienia(p);
  const w = await mg.evaluate(async ([T, nazwy, SC]) => {
    const ust = Object.fromEntries(["trybObrony", "tabelaRan", "nakladanieEfektow"].map(k => [k, game.settings.get(T, k)]));
    for (const s of game.scenes.filter(s => s.name === SC)) { for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete(); await s.delete(); }
    const ids = game.actors.filter(a => /^T14 /.test(a.name)).map(a => a.id);
    if (ids.length) await Actor.deleteDocuments(ids);
    await game.settings.set(T, "trybObrony", "sporny");
    await game.settings.set(T, "tabelaRan", true);
    await game.settings.set(T, "nakladanieEfektow", "recznie");
    return { ust, ids: game.messages.map(m => m.id), wersja: game.version, system: game.system.version, modul: game.modules.get("tales-of-eleora-core")?.active };
  }, [T, WSZYSCY, SC]);
  ustawienia = w.ust; startIds = w.ids;
  R.info(JSON.stringify({ wersja: w.wersja, system: w.system, modul: w.modul, ustawienia }));
  await nowyAktor(mg, NAP, "postac", [GRACZ]);
  await nowyAktor(mg, CEL, "postac", [GRACZ]);
  await nowyAktor(mg, BAN, "bn", []);
  const max = await ustawMaxZdrowie(mg, CEL, 10);
  await mg.evaluate(async ([NAP, BAN, BRON, BRON_ZNAK, ATUT]) => {
    const bron = (name, extra = {}) => ({ name, type: "bron", system: { kategoria: "lekka", umiejetnosc: "", atrybut: "sila", obrazenia: 4, typ: "fizyczne",
      rodzaje: ["sieczna", "obuchowa"], zalozona: true, ...extra } });
    await game.actors.getName(NAP).createEmbeddedDocuments("Item", [bron(BRON),
      bron(BRON_ZNAK, { czasowy: { nazwa: "T14 Rana", tury: 2, koniec: "turaCelu", coIle: 1, efekty: [{ rodzaj: "pula", cel: "obrona", wartosc: -1 }], stany: [], obrazenia: [] } }),
      { name: ATUT, type: "cecha", system: { rodzaj: "pozytywna",  czasowy: { nazwa: ATUT, tury: 2, koniec: "turaCelu", coIle: 1, efekty: [{ rodzaj: "pula", cel: "obrona", wartosc: -1 }],
        stany: [{ stan: "odsloniecie", poziom: 1, tury: 3 }], obrazenia: [] } } }], { eleoraBezPytan: true });
    await game.actors.getName(BAN).createEmbeddedDocuments("Item", [bron(BRON)], { eleoraBezPytan: true });
  }, [NAP, BAN, BRON, BRON_ZNAK, ATUT]);
  await scenaTestu(mg, SC, [[NAP, 3, 3], [CEL, 4, 3], [BAN, 5, 3]]);
  const s = await stan(mg, CEL);
  R.ok("przygotowanie: trzy postacie T14, żetony na scenie T14 Cofanie, Cel ma 10 Zdrowia bez Pancerza", max === 10 && s.hp === 10, { max, s });
});

// ---------- 1. Karta ataku ----------
await krok("karta ataku: napisy, podpowiedź i cofanie", async () => {
  await reset(mg, WSZYSCY);
  const a = await trafienie(5);
  // The GM clicks "Zadaj obrażenia".
  await zastosuj(mg, a.id, PRZ_OBR, "atak:0:obrazenia");
  const po = await czekajNaStan(CEL, s => s.fiz === 5);
  R.ok("MG klika „Zadaj obrażenia”: Cel dostaje 5 Fizycznych", !!po, await stan(mg, CEL));
  const nGr = napisKlucz(gr, a.id, "atak:0:obrazenia");
  await nGr.first().waitFor({ state: "visible", timeout: 10000 });
  R.ok("przycisk zmienia się w napis „Zadano obrażenia” (u gracza i MG)", (await nGr.first().innerText()).trim() === "Zadano obrażenia"
    && (await napisKlucz(mg, a.id, "atak:0:obrazenia").first().innerText()).trim() === "Zadano obrażenia"
    && await li(gr, a.id).locator(PRZ_OBR).count() === 0);
  const tipMg = await az(async () => { const t = await podpowiedz(napisKlucz(mg, a.id, "atak:0:obrazenia")); return t?.cofalny && t.tip ? t : null; }, 8000);
  R.ok("MG (kliknął) widzi podpowiedź o prawym kliku", !!tipMg, tipMg ?? await podpowiedz(napisKlucz(mg, a.id, "atak:0:obrazenia")));
  await czekaj(800);
  const tipGr = await podpowiedz(nGr);
  R.ok("gracz (nie kliknął, nie MG) nie widzi podpowiedzi na napisie MG", tipGr && !tipGr.cofalny && !tipGr.tip, tipGr);
  // Gracz clicks "Nałóż: Krwawienie".
  await zastosuj(gr, a.id, przyciskStanu("krwawienie"), "atak:0:krwawienie");
  const krw = await czekajNaStan(CEL, s => s.krw === 1);
  R.ok("gracz klika „Nałóż: Krwawienie”: Cel krwawi", !!krw, await stan(mg, CEL));
  const nKrw = napisKlucz(gr, a.id, "atak:0:krwawienie");
  R.ok("napis „Nałożono: Krwawienie”", /^Nałożono: Krwawienie/.test((await nKrw.first().innerText()).trim()), await nKrw.first().innerText());
  const tipKrwGr = await az(async () => { const t = await podpowiedz(nKrw); return t?.cofalny && t.tip ? t : null; }, 8000);
  const tipKrwMg = await az(async () => { const t = await podpowiedz(napisKlucz(mg, a.id, "atak:0:krwawienie")); return t?.cofalny && t.tip ? t : null; }, 8000);
  R.ok("podpowiedź na napisie gracza widzi gracz i MG", !!tipKrwGr && !!tipKrwMg, { tipKrwGr, tipKrwMg });
  R.info(`podpowiedź: ${tipKrwGr?.tip ?? "-"}`);
  await li(gr, a.id).screenshot({ path: OUT + "131-napisy-gracz.png" }).catch(() => {});
  // Gracz undoes his own label.
  const c1 = await cofnij(gr, nKrw, GRACZ, "Nałożono: Krwawienie", CEL);
  const poKrw = await czekajNaStan(CEL, s => s.krw === 0);
  R.ok("gracz cofa „Nałożono: Krwawienie”: Krwawienie znika", !!poKrw, await stan(mg, CEL));
  R.ok("w czacie „Gracz cofa: Nałożono: Krwawienie (T14 Cel)”", !!c1.wpis, c1.wpis);
  R.ok("prawy klik na napisie nie otwiera menu czatu", !c1.menu);
  R.ok("przycisk „Nałóż: Krwawienie” wraca", await az(async () => await li(gr, a.id).locator(przyciskStanu("krwawienie")).count() === 1, 8000));
  // The GM undoes "Zadano obrażenia".
  const c2 = await cofnij(mg, napisKlucz(mg, a.id, "atak:0:obrazenia"), GM, "Zadano obrażenia", CEL);
  const poObr = await czekajNaStan(CEL, s => s.fiz === 0 && s.hp === 10);
  R.ok("MG cofa „Zadano obrażenia”: Zdrowie wraca do 10", !!poObr, await stan(mg, CEL));
  R.ok("w czacie „Gamemaster cofa: Zadano obrażenia (T14 Cel)”", !!c2.wpis, c2.wpis);
  R.ok("przycisk „Zadaj obrażenia” wraca (u gracza)", await az(async () => await li(gr, a.id).locator(PRZ_OBR).count() === 1, 8000));
});

// ---------- 2. Inny gracz ----------
await krok("inny gracz: prawy klik na cudzym napisie", async () => {
  await reset(mg, WSZYSCY);
  const a = await trafienie(5);
  await zastosuj(mg, a.id, PRZ_OBR, "atak:0:obrazenia");
  await czekajNaStan(CEL, s => s.fiz === 5);
  const n = napisKlucz(gr, a.id, "atak:0:obrazenia");
  await n.first().waitFor({ state: "visible", timeout: 10000 });
  await az(async () => mg.evaluate(([id, T]) => (game.messages.get(id).getFlag(T, "zastosowania") ?? []).length > 0, [a.id, T]), 8000);
  const ile = await ileWiadomosci(mg);
  const { menu: m, prawdziwy } = await prawyKlik(gr, n);
  await czekaj(2000);
  const s = await stan(mg, CEL);
  const nowe = await wiadomosciOd(mg, ile);
  R.ok("gracz (właściciel celu, nie klikał): prawy klik na napisie nic nie cofa", s.fiz === 5 && !nowe.some(t => / cofa: /.test(t)), { s, nowe, prawdziwy });
  R.ok("i nie otwiera menu czatu", !m);
  R.ok("napis zostaje", await n.count() === 1);
  const poz = await menu(gr, a.id);
  R.ok("prawy klik w innym miejscu karty otwiera menu z Kością Heroizmu (gracz ma atakującego)", poz.some(x => /Kości Heroizmu/.test(x)), poz);
  const pozMg = await menu(mg, a.id);
  R.info(`menu karty u MG: ${pozMg.join(" | ")}`);
  R.ok("u MG menu karty też się otwiera", pozMg.length > 0, pozMg);
});

// ---------- 3. Trafienie do 0 Zdrowia ----------
await krok("trafienie do 0 Zdrowia cofnięte", async () => {
  await reset(mg, WSZYSCY);
  const a = await trafienie(12);
  await zastosuj(gr, a.id, PRZ_OBR, "atak:0:obrazenia");
  const pad = await czekajNaStan(CEL, s => s.fiz === 12 && s.nieprz && s.umiera && s.krw === 1);
  R.ok("trafienie 12: Cel nieprzytomny, umiera, krwawi (Zdrowie −2)", !!pad && pad.hp === -2, await stan(mg, CEL));
  await zastosuj(gr, a.id, przyciskStanu("krwawienie"), "atak:0:krwawienie");
  await zastosuj(gr, a.id, przyciskStanu("oszolomienie"), "atak:0:oszolomienie");
  const st = await czekajNaStan(CEL, s => s.krw === 2 && s.oszol);
  R.ok("„Nałóż: Krwawienie” i „Nałóż: Oszołomienie” z progów broni: dwa Krwawienia i Oszołomienie", !!st, await stan(mg, CEL));
  const ran0 = await ileRan();
  const c = await cofnij(gr, napisKlucz(gr, a.id, "atak:0:obrazenia"), GRACZ, "Zadano obrażenia", CEL);
  const po = await czekajNaStan(CEL, s => s.fiz === 0 && !s.nieprz && !s.umiera);
  R.ok("cofnięte: Zdrowie 10, przytomny, nie umiera", !!po && po.hp === 10, await stan(mg, CEL));
  R.ok("Krwawienie z umierania znika, Krwawienie z broni zostaje (1)", (await stan(mg, CEL)).krw === 1, await stan(mg, CEL));
  R.ok("wpis o cofnięciu przypomina o tabeli ran", !!c.wpis && /przestaje umierać/.test(c.wpis), c.wpis);
  await czekaj(1500); // a wound card would be created by a hook right after the undo
  R.ok("cofnięcie nie tworzy karty tabeli ran", await ileRan() === ran0, { przed: ran0, po: await ileRan() });
  const c2 = await cofnij(gr, napisKlucz(gr, a.id, "atak:0:krwawienie"), GRACZ, "Nałożono: Krwawienie", CEL);
  const c3 = await cofnij(gr, napisKlucz(gr, a.id, "atak:0:oszolomienie"), GRACZ, "Nałożono: Oszołomienie", CEL);
  const koniec = await czekajNaStan(CEL, s => s.krw === 0 && !s.oszol);
  R.ok("cofnięte Krwawienie i Oszołomienie z progów też znikają", !!koniec && !!c2.wpis && !!c3.wpis, { s: await stan(mg, CEL), c2: c2.wpis, c3: c3.wpis });
});

// ---------- 4. Dwa trafienia, cofnięte pierwsze ----------
await krok("10 Zdrowia: 12 i 15, cofnięte pierwsze", async () => {
  await reset(mg, WSZYSCY);
  const a1 = await trafienie(12);
  await zastosuj(gr, a1.id, PRZ_OBR, "atak:0:obrazenia");
  await czekajNaStan(CEL, s => s.fiz === 12);
  const a2 = await trafienie(15);
  await zastosuj(gr, a2.id, PRZ_OBR, "atak:0:obrazenia");
  const oba = await czekajNaStan(CEL, s => s.fiz === 27);
  R.ok("po obu trafieniach Zdrowie −17", !!oba && oba.hp === -17, await stan(mg, CEL));
  await cofnij(gr, napisKlucz(gr, a1.id, "atak:0:obrazenia"), GRACZ, "Zadano obrażenia", CEL);
  const s = await czekajNaStan(CEL, s => s.fiz === 15);
  R.ok("cofnięte pierwsze: Zdrowie −5", !!s && s.hp === -5, await stan(mg, CEL));
  R.ok("dalej nieprzytomny i umiera (Krwawienie umierania zostaje)", !!s && s.nieprz && s.umiera && s.krw === 1, s);
});

await krok("10 Zdrowia: 6 i 8, cofnięte pierwsze", async () => {
  await reset(mg, WSZYSCY);
  const a1 = await trafienie(6);
  await zastosuj(gr, a1.id, PRZ_OBR, "atak:0:obrazenia");
  await czekajNaStan(CEL, s => s.fiz === 6);
  const a2 = await trafienie(8);
  await zastosuj(gr, a2.id, PRZ_OBR, "atak:0:obrazenia");
  const oba = await czekajNaStan(CEL, s => s.fiz === 14 && s.nieprz && s.umiera && s.krw === 1);
  R.ok("po obu trafieniach Zdrowie −4, nieprzytomny, umiera i krwawi", !!oba && oba.hp === -4 && oba.nieprz && oba.umiera && oba.krw === 1, await stan(mg, CEL));
  const ran0 = await ileRan();
  const c = await cofnij(gr, napisKlucz(gr, a1.id, "atak:0:obrazenia"), GRACZ, "Zadano obrażenia", CEL);
  const s = await czekajNaStan(CEL, s => s.fiz === 8 && !s.nieprz && !s.umiera);
  R.ok("cofnięte pierwsze: Zdrowie 2, przytomny, nie umiera, bez Krwawienia umierania", !!s && s.hp === 2 && s.krw === 0, await stan(mg, CEL));
  R.ok("wpis przypomina o tabeli ran", !!c.wpis && /przestaje umierać/.test(c.wpis), c.wpis);
  await czekaj(1500);
  R.ok("cofnięcie nie tworzy karty tabeli ran", await ileRan() === ran0, { przed: ran0, po: await ileRan() });
});

// ---------- 5. Pamięć walki ----------
await krok("pamięć walki: ponowne zadanie po cofnięciu", async () => {
  await reset(mg, WSZYSCY);
  await mg.evaluate(async ([SC, n]) => {
    const s = game.scenes.getName(SC);
    for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete();
    const c = await Combat.create({ scene: s.id, active: true });
    await c.createEmbeddedDocuments("Combatant", n.map((x, i) => { const t = s.tokens.find(t => t.name === x); return { tokenId: t.id, sceneId: s.id, actorId: t.actorId, initiative: 20 - i }; }));
    await c.startCombat();
  }, [SC, [NAP, CEL]]);
  try {
    const od = await uuid(NAP);
    const a = await trafienie(3);
    await zastosuj(gr, a.id, PRZ_OBR, "atak:0:obrazenia");
    await czekajNaStan(CEL, s => s.fiz === 3);
    const t1 = await az(async () => { const t = await trafieniaWPamieci(mg, CEL, od); return t > 0 ? t : 0; }, 8000);
    R.ok("pierwsze zadanie: trafienie od Napastnika w pamięci walki Celu (1)", t1 === 1, t1);
    await cofnij(gr, napisKlucz(gr, a.id, "atak:0:obrazenia"), GRACZ, "Zadano obrażenia", CEL);
    const s0 = await czekajNaStan(CEL, s => s.fiz === 0);
    R.ok("cofnięte: obrażenia znikają", !!s0, await stan(mg, CEL));
    R.info(`pamięć po cofnięciu: ${await trafieniaWPamieci(mg, CEL, od)}`);
    await zastosuj(gr, a.id, PRZ_OBR, "atak:0:obrazenia");
    const s2 = await czekajNaStan(CEL, s => s.fiz === 3);
    R.ok("drugie kliknięcie po cofnięciu: obrażenia wchodzą znowu (3)", !!s2, await stan(mg, CEL));
    await czekaj(1000);
    const t2 = await trafieniaWPamieci(mg, CEL, od);
    R.ok("trafienie nie liczy się drugi raz w pamięci walki (dalej 1)", t2 === 1, t2);
  } finally {
    await mg.evaluate(async SC => { const s = game.scenes.getName(SC); for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete(); }, SC);
  }
});

// ---------- 6. MG i gracz naraz ----------
await krok("MG i gracz klikają naraz", async () => {
  await reset(mg, WSZYSCY);
  const a = await trafienie(4);
  await Promise.all([mg, gr].map(p => li(p, a.id).locator(PRZ_OBR).first().waitFor({ state: "attached", timeout: 10000 })));
  const ile = await ileWiadomosci(mg);
  await Promise.all([mg, gr].map(p => li(p, a.id).locator(PRZ_OBR).first().evaluate(e => e.click())));
  await czekajNaStan(CEL, s => s.fiz >= 4);
  await czekaj(3000);
  const s = await stan(mg, CEL);
  const wpisy = (await wiadomosciOd(mg, ile)).filter(t => t.startsWith(`${CEL} otrzymuje`));
  R.ok("obrażenia wchodzą raz (4 Fizyczne, jeden wpis o obrażeniach)", s.fiz === 4 && wpisy.length === 1, { s, wpisy });
  R.ok("na karcie napis „Zadano obrażenia”", await napisKlucz(gr, a.id, "atak:0:obrazenia").count() === 1);
});

// ---------- 7. Inne przyciski ----------
await krok("kontra: Zadaj obrażenia atakującemu", async () => {
  await reset(mg, WSZYSCY);
  await ustawBron(BAN, BRON, { "system.obrazenia": 3 });
  const a = await atak(BAN, CEL, BRON);
  // Defence with Żółwia Przewaga that beat the attack (set on the card: the suite does not build the whole defence).
  await zmienKarteMG(a.id, "kontra");
  const w = await wynikKarty(mg, a.id);
  const ile = w.wynik?.kontra?.[0]?.bazowe ?? 0;
  R.ok("karta: chybienie z kontrą dla atakującego", !w.wynik?.trafienie && ile > 0, w.wynik);
  await zastosuj(gr, a.id, "[data-akcja=kontra][data-cel='0']", "atak:0:kontra");
  const s = await czekajNaStan(BAN, s => s.fiz === ile);
  R.ok(`gracz (obrońca) klika „Zadaj obrażenia atakującemu”: Bandyta dostaje ${ile} Fizycznych, napis „Zadano obrażenia”`, !!s
    && (await napisKlucz(gr, a.id, "atak:0:kontra").first().innerText()).trim() === "Zadano obrażenia", await stan(mg, BAN));
  const c = await cofnij(gr, napisKlucz(gr, a.id, "atak:0:kontra"), GRACZ, "Zadano obrażenia", BAN);
  const po = await czekajNaStan(BAN, s => s.fiz === 0);
  R.ok("cofnięte: Bandyta bez obrażeń, przycisk wraca, wpis w czacie", !!po && !!c.wpis
    && await az(async () => await li(gr, a.id).locator("[data-akcja=kontra]").count() === 1, 8000), { s: await stan(mg, BAN), wpis: c.wpis });
});

await krok("Celowanie +1 z karty (Rozpoznanie Gruntu)", async () => {
  await reset(mg, WSZYSCY);
  await ustawBron(NAP, BRON, { "system.obrazenia": 2 });
  const a = await atak(NAP, BAN, BRON, { przedObrona: "celowanie" });
  R.ok("karta: trafienie z przyciskiem Celowania", a.trafienie && !!a.w.wynik?.celowanie, a.w.wynik);
  await zastosuj(gr, a.id, "[data-akcja=celowanie][data-cel='0']", "atak:0:celowanie");
  const s = await czekajNaStan(NAP, s => s.cele.some(c => c.poziom === 1));
  R.ok("gracz klika „Celowanie +1”: Napastnik ma Celowanie 1 na Bandycie, napis „Celowanie dodane”", !!s
    && (await napisKlucz(gr, a.id, "atak:0:celowanie").first().innerText()).trim() === "Celowanie dodane", await stan(mg, NAP));
  const c = await cofnij(gr, napisKlucz(gr, a.id, "atak:0:celowanie"), GRACZ, "Celowanie dodane", NAP);
  const po = await czekajNaStan(NAP, s => !s.cele.some(c => c.poziom > 0));
  R.ok("cofnięte: Celowanie znika, wpis „Celowanie −1”", !!po && !!c.wpis && /Celowanie −1/.test(c.wpis), { s: await stan(mg, NAP), wpis: c.wpis });
  R.ok("przycisk „Celowanie +1” wraca", await az(async () => await li(gr, a.id).locator("[data-akcja=celowanie]").count() === 1, 8000));
});

await krok("Odpoczynek: Wylecz N Fizycznych", async () => {
  await reset(mg, WSZYSCY);
  await mg.evaluate(n => game.actors.getName(n).update({ "system.zdrowie.fizyczne": 6 }), CEL);
  await az(async () => (await stan(gr, CEL))?.fiz === 6, 8000);
  await kosci(gr, [6, 6, 1, 1, 1, 1, 1, 1]);
  const k = await rzut(gr, CEL, () => gr.evaluate(async ([n, M]) => { const { odpoczynek } = await import(M + "walka/testy.mjs"); odpoczynek(game.actors.getName(n)); }, [CEL, MOD]));
  await kosci(gr, []);
  if (!k) throw new Error("brak karty Odpoczynku");
  const b = li(gr, k.id).locator("[data-akcja=wylecz]");
  await b.first().waitFor({ state: "attached", timeout: 10000 });
  const ile = Number((await b.first().innerText()).match(/\d+/)?.[0] ?? 0);
  R.info(`przycisk: ${(await b.first().innerText()).trim()}`);
  await zastosuj(gr, k.id, "[data-akcja=wylecz]", "wylecz");
  const s = await czekajNaStan(CEL, s => s.fiz === Math.max(0, 6 - ile));
  R.ok(`gracz klika „Wylecz ${ile} Fizycznych”: napis „Wyleczono”, Fizyczne 6 → ${Math.max(0, 6 - ile)}`, ile > 0 && !!s
    && /^Wyleczono/.test((await napisKlucz(gr, k.id, "wylecz").first().innerText()).trim()), { ile, s: await stan(mg, CEL) });
  const c = await cofnij(gr, napisKlucz(gr, k.id, "wylecz"), GRACZ, `Wyleczono: Fizyczne ${ile}, Wyleczone magicznie 0, Zatrucie 0`, CEL);
  const po = await czekajNaStan(CEL, s => s.fiz === 6);
  R.ok("cofnięte: Fizyczne znowu 6, przycisk wraca, wpis w czacie", !!po && !!c.wpis
    && await az(async () => await li(gr, k.id).locator("[data-akcja=wylecz]").count() === 1, 8000), { s: await stan(mg, CEL), wpis: c.wpis });
});

await krok("efekt: Nałóż na cel", async () => {
  await reset(mg, WSZYSCY);
  const id = await wiadomoscEfektu([CEL]);
  const b = przyciskRamki(gr, id, `Nałóż: ${CEL}`);
  await b.first().waitFor({ state: "visible", timeout: 10000 });
  await kliknij(b);
  const s = await czekajNaStan(CEL, s => s.efekty.includes(ATUT));
  const n = napisTekst(gr, id, `Nałożono: ${CEL}`);
  await n.first().waitFor({ state: "visible", timeout: 10000 }).catch(() => {});
  R.ok(`gracz klika „Nałóż: ${CEL}”: efekt na Celu, napis „Nałożono: ${CEL}”`, !!s && await n.count() === 1, { s: await stan(mg, CEL) });
  const c = await cofnij(gr, n, GRACZ, `Nałożono: ${ATUT}`, CEL);
  const po = await czekajNaStan(CEL, s => !s.efekty.includes(ATUT) && !s.stany.odsloniecie);
  R.ok("cofnięte: efekt i jego stan znikają, wpis „zdjęte efekty”", !!po && !!c.wpis && /zdjęte efekty: T14 Znak/i.test(c.wpis), { s: await stan(mg, CEL), wpis: c.wpis });
  R.ok(`przycisk „Nałóż: ${CEL}” wraca`, await az(async () => await przyciskRamki(gr, id, `Nałóż: ${CEL}`).count() === 1, 8000));
});

await krok("efekt: Nałóż na siebie", async () => {
  await reset(mg, WSZYSCY);
  const id = await wiadomoscEfektu([CEL]);
  const b = przyciskRamki(gr, id, "Nałóż na siebie");
  await b.first().waitFor({ state: "visible", timeout: 10000 });
  await kliknij(b);
  const s = await czekajNaStan(NAP, s => s.efekty.includes(ATUT));
  const n = napisTekst(gr, id, "Nałożono na siebie");
  await n.first().waitFor({ state: "visible", timeout: 10000 }).catch(() => {});
  R.ok("gracz klika „Nałóż na siebie”: efekt na Napastniku, napis „Nałożono na siebie”", !!s && await n.count() === 1, { s: await stan(mg, NAP) });
  const c = await cofnij(gr, n, GRACZ, `Nałożono: ${ATUT}`, NAP);
  const po = await czekajNaStan(NAP, s => !s.efekty.includes(ATUT));
  R.ok("cofnięte: efekt znika, przycisk wraca", !!po && !!c.wpis && await az(async () => await przyciskRamki(gr, id, "Nałóż na siebie").count() === 1, 8000),
    { s: await stan(mg, NAP), wpis: c.wpis });
});

await krok("efekt: na zaznaczone cele (napis „Nałożono: <postać>”)", async () => {
  await reset(mg, WSZYSCY);
  const id = await wiadomoscEfektu([]);
  await celuj(mg, BAN);
  const b = przyciskRamki(mg, id, "Nałóż na zaznaczone cele");
  await b.first().waitFor({ state: "visible", timeout: 10000 });
  await kliknij(b);
  const s = await czekajNaStan(BAN, s => s.efekty.includes(ATUT));
  const n = napisTekst(mg, id, `Nałożono: ${BAN}`);
  const jest = await az(async () => await n.count() === 1, 8000);
  R.ok(`MG klika „Nałóż na zaznaczone cele”: efekt na Bandycie, w ramce napis „Nałożono: ${BAN}”`, !!s && jest, { s: await stan(mg, BAN) });
  const c = await cofnij(mg, n, GM, `Nałożono: ${ATUT}`, BAN);
  const po = await czekajNaStan(BAN, s => !s.efekty.includes(ATUT));
  R.ok("cofnięte: efekt znika, napis znika", !!po && !!c.wpis && await az(async () => await napisTekst(mg, id, `Nałożono: ${BAN}`).count() === 0, 8000),
    { s: await stan(mg, BAN), wpis: c.wpis });
  await celuj(mg);
});

await krok("Więź Empatyczna: przycisk i cofanie", async () => {
  await reset(mg, WSZYSCY);
  // Message as after damage to the other side of the bond (flag "wiez"); building the whole Beast Master is in suite 104.
  const id = await wiadomoscMG(`${BAN}: T14 obrażenia (więź)`, { aktor: BAN, flagi: { wiez: { od: await uuid(BAN), partnerzy: [{ uuid: await uuid(CEL), nazwa: CEL }] } } });
  const b = przyciskRamki(gr, id, `Zadaj 1 obrażenie Ogłuszające (więź): ${CEL}`);
  await b.first().waitFor({ state: "visible", timeout: 10000 });
  await kliknij(b);
  const s = await czekajNaStan(CEL, s => s.obu === 1);
  const n = napisTekst(gr, id, `Zadano obrażenia (więź): ${CEL}`);
  const jest = await az(async () => await n.count() === 1, 8000);
  R.ok("gracz klika przycisk więzi: 1 Ogłuszające, napis „Zadano obrażenia (więź): T14 Cel”", !!s && jest, { s: await stan(mg, CEL) });
  const c = await cofnij(gr, n, GRACZ, `Zadano obrażenia (więź): ${CEL}`, CEL);
  const po = await czekajNaStan(CEL, s => s.obu === 0);
  R.ok("cofnięte: Ogłuszające znika, przycisk wraca", !!po && !!c.wpis && await az(async () => await przyciskRamki(gr, id, `Zadaj 1 obrażenie Ogłuszające (więź): ${CEL}`).count() === 1, 8000),
    { s: await stan(mg, CEL), wpis: c.wpis });
});

const skutekMagii = async () => wiadomoscMG(`${CEL}: T14 Zerwanie`, { aktor: CEL, flagi: { skutekMagii: { aktor: await uuid(CEL),
  obrazenia: { wartosc: 3, typ: "fizyczne", nieuniknione: true }, stan: { stan: "zmeczenie", poziom: 1 } } } });

await krok("magia: Przyjmij obrażenia", async () => {
  await reset(mg, WSZYSCY);
  const id = await skutekMagii();
  const b = przyciskRamki(gr, id, "Przyjmij obrażenia (nieuniknione)");
  await b.first().waitFor({ state: "visible", timeout: 10000 });
  await kliknij(b);
  const s = await czekajNaStan(CEL, s => s.fiz === 3);
  const n = napisTekst(gr, id, "Przyjęto obrażenia");
  const jest = await az(async () => await n.count() === 1, 8000);
  R.ok("gracz klika „Przyjmij obrażenia (nieuniknione)”: 3 Fizyczne, napis „Przyjęto obrażenia”", !!s && jest, { s: await stan(mg, CEL) });
  const c = await cofnij(gr, n, GRACZ, "Przyjęto obrażenia", CEL);
  const po = await czekajNaStan(CEL, s => s.fiz === 0);
  R.ok("cofnięte: obrażenia znikają, przycisk wraca", !!po && !!c.wpis && await az(async () => await przyciskRamki(gr, id, "Przyjmij obrażenia (nieuniknione)").count() === 1, 8000),
    { s: await stan(mg, CEL), wpis: c.wpis });
});

await krok("magia: Przyjmij Zmęczenie", async () => {
  await reset(mg, WSZYSCY);
  const id = await skutekMagii();
  const b = przyciskRamki(gr, id, "Przyjmij Zmęczenie (1)");
  await b.first().waitFor({ state: "visible", timeout: 10000 });
  await kliknij(b);
  const s = await czekajNaStan(CEL, s => s.zmecz === 1);
  const n = napisTekst(gr, id, "Nałożono: Zmęczenie");
  const jest = await az(async () => await n.count() === 1, 8000);
  R.ok("gracz klika „Przyjmij Zmęczenie (1)”: Zmęczenie 1, napis „Nałożono: Zmęczenie”", !!s && jest, { s: await stan(mg, CEL) });
  const c = await cofnij(gr, n, GRACZ, "Nałożono: Zmęczenie", CEL);
  const po = await czekajNaStan(CEL, s => s.zmecz === 0);
  R.ok("cofnięte: Zmęczenie znika, przycisk wraca", !!po && !!c.wpis && await az(async () => await przyciskRamki(gr, id, "Przyjmij Zmęczenie (1)").count() === 1, 8000),
    { s: await stan(mg, CEL), wpis: c.wpis });
});

const kartaWybuchu = async cel => wiadomoscMG(`<h3>Wybuch: T14 Petarda</h3>`, { aktor: NAP, flagi: { wybuch: { aktor: await uuid(NAP), zrodlo: "T14 Petarda", akademia: "",
  cele: [{ aktor: await uuid(cel), nazwa: cel, strefa: 1, pozycje: [{ klucz: "wybuch", wartosc: 3, typ: "fizyczne", penetracja: 0, bezPancerza: false }] }] } } });

await krok("Petarda: Zadaj N na karcie wybuchu", async () => {
  await reset(mg, WSZYSCY);
  // Explosion card as after the Petarda blows up (flag "wybuch"); placing the area is covered by other suites.
  const id = await kartaWybuchu(CEL);
  const b = przyciskRamki(gr, id, `Zadaj 3: ${CEL}`);
  await b.first().waitFor({ state: "visible", timeout: 10000 });
  await kliknij(b);
  const s = await czekajNaStan(CEL, s => s.fiz === 3);
  const n = napisTekst(gr, id, `Zadano 3: ${CEL}`);
  const jest = await az(async () => await n.count() === 1, 8000);
  R.ok("gracz klika „Zadaj 3: T14 Cel”: 3 Fizyczne, napis „Zadano 3: T14 Cel”", !!s && jest, { s: await stan(mg, CEL) });
  const c = await cofnij(gr, n, GRACZ, `Zadano 3: ${CEL}`, CEL);
  const po = await czekajNaStan(CEL, s => s.fiz === 0);
  R.ok("cofnięte: obrażenia znikają, przycisk wraca", !!po && !!c.wpis && await az(async () => await przyciskRamki(gr, id, `Zadaj 3: ${CEL}`).count() === 1, 8000),
    { s: await stan(mg, CEL), wpis: c.wpis });
});

// ---------- 8. System nakłada sam ----------
await krok("System nakłada sam: cofnięte nie wraca", async () => {
  await reset(mg, WSZYSCY);
  await mg.evaluate(T => game.settings.set(T, "nakladanieEfektow", "samo"), T);
  try {
    await ustawBron(NAP, BRON_ZNAK, { "system.obrazenia": 4 });
    const a = await atak(NAP, CEL, BRON_ZNAK);
    R.ok("trafienie co najmniej 4 (progi Krwawienia i Oszołomienia)", a.trafienie && a.d >= 4, a.w.wynik);
    const s = await czekajNaStan(CEL, s => s.krw === 1 && s.oszol && s.efekty.includes("T14 Rana"), 15000);
    R.ok("system sam nakłada Krwawienie, Oszołomienie i efekt broni „T14 Rana”", !!s, await stan(mg, CEL));
    const nKrw = napisKlucz(mg, a.id, "atak:0:krwawienie"), nOsz = napisKlucz(mg, a.id, "atak:0:oszolomienie"), nEf = napisTekst(mg, a.id, `Nałożono: ${CEL}`);
    await nKrw.first().waitFor({ state: "visible", timeout: 10000 });
    await nOsz.first().waitFor({ state: "visible", timeout: 10000 });
    await nEf.first().waitFor({ state: "visible", timeout: 10000 });
    R.ok("na karcie napisy „Nałożono: Krwawienie”, „Nałożono: Oszołomienie” i „Nałożono: T14 Cel” (efekt)", true);
    await cofnij(mg, nKrw, GM, "Nałożono: Krwawienie", CEL);
    await cofnij(mg, nOsz, GM, "Nałożono: Oszołomienie", CEL);
    await cofnij(mg, nEf, GM, "Nałożono: T14 Rana", CEL);
    const po = await czekajNaStan(CEL, s => s.krw === 0 && !s.oszol && !s.efekty.includes("T14 Rana"));
    R.ok("MG cofa wszystkie trzy: stany i efekt znikają", !!po, await stan(mg, CEL));
    await czekaj(3000);
    let s2 = await stan(mg, CEL);
    R.ok("po 3 s nic nie nałożyło się drugi raz samo", s2.krw === 0 && !s2.oszol && !s2.efekty.includes("T14 Rana"), s2);
    // New page of the GM (forgets what it already tried), then any change of the card starts the automatic pass again.
    await mg.reload(); await mg.waitForFunction(() => window.game?.ready === true, null, { timeout: 90000 });
    await lapPowiadomienia(mg);
    await mg.evaluate(() => { ui.sidebar.expand?.(); ui.sidebar.changeTab?.("chat", "primary"); });
    await pokazScene(mg, SC, WSZYSCY);
    await mg.evaluate(async ([id, M]) => { const { zmienKarte } = await import(M + "czat/karty.mjs"); await zmienKarte(game.messages.get(id), { typ: "pamiecZapisana", cel: 0 }); }, [a.id, MOD]);
    await czekaj(4000);
    s2 = await stan(mg, CEL);
    R.ok("po odświeżeniu strony MG i zmianie karty cofnięte stany i efekt nie wracają", s2.krw === 0 && !s2.oszol && !s2.efekty.includes("T14 Rana"), s2);
    R.ok("przyciski „Nałóż: Krwawienie” i „Nałóż: Oszołomienie” wróciły", await li(mg, a.id).locator(przyciskStanu("krwawienie")).count() === 1
      && await li(mg, a.id).locator(przyciskStanu("oszolomienie")).count() === 1);
  } finally {
    await mg.evaluate(T => game.settings.set(T, "nakladanieEfektow", "recznie"), T).catch(() => {});
  }
});

// ---------- 9. Bez MG (last: logs the GM out) ----------
await krok("bez MG: gracz sam i cudza postać", async () => {
  await reset(mg, WSZYSCY);
  // Prepared with the GM: (A) GM's card, the BN hits the player's character; (A2) the same kind of card written by the
  // player (his character hits his other character); (B) explosion of the player's Petarda on the BN; (C) effect of the
  // player's atut on the BN.
  await ustawBron(BAN, BRON, { "system.obrazenia": 2 });
  const A = await atak(BAN, CEL, BRON);
  await ustawBron(NAP, BRON, { "system.obrazenia": 2 });
  const A0 = await atak(NAP, CEL, BRON);
  const A2 = await mg.evaluate(async ([id, g]) => { const o = game.messages.get(id).toObject(); delete o._id; o.author = game.users.getName(g).id; o.timestamp = Date.now();
    const m = await ChatMessage.create(o); return { id: m.id, autor: m.author?.name }; }, [A0.id, GRACZ]);
  R.ok("kopia karty z autorem Gracz (do sprawdzenia zadawania bez MG)", A2.autor === GRACZ, A2);
  const B = await kartaWybuchu(BAN);
  const C = await wiadomoscEfektu([BAN]);
  for (const id of [A.id, A2.id, B, C]) await li(gr, id).waitFor({ state: "attached", timeout: 10000 });
  // GM logs out.
  stare.push(...mg.bledy);
  await mg.context().close().catch(() => {});
  const bez = await az(async () => gr.evaluate(() => !game.users.activeGM), 20000);
  R.ok("MG wylogowany: gracz nie widzi aktywnego MG", !!bez);
  await powiadomienia(gr);

  // A2: player's own card, own character.
  await zastosuj(gr, A2.id, PRZ_OBR, "atak:0:obrazenia");
  const s1 = await az(async () => { const s = await stan(gr, CEL); return s.fiz === A0.d ? s : null; }, 10000);
  const p1 = await powiadomienia(gr);
  R.ok(`karta gracza: gracz sam zadaje swojej postaci ${A0.d} obrażeń, napis „Zadano obrażenia”, bez komunikatu o MG`, !!s1 && !p1.some(x => /wymaga zalogowanego MG/.test(x)), { s: await stan(gr, CEL), p1 });
  const c = await cofnij(gr, napisKlucz(gr, A2.id, "atak:0:obrazenia"), GRACZ, "Zadano obrażenia", CEL, gr);
  const s1b = await az(async () => { const s = await stan(gr, CEL); return s.fiz === 0 ? s : null; }, 10000);
  R.ok("bez MG gracz cofa swój napis: obrażenia znikają, przycisk wraca", !!s1b && !!c.wpis && await az(async () => await li(gr, A2.id).locator(PRZ_OBR).count() === 1, 8000),
    { s: await stan(gr, CEL), wpis: c.wpis, p: await powiadomienia(gr) });

  // A: GM's card, player's character.
  await li(gr, A.id).locator(PRZ_OBR).first().waitFor({ state: "attached", timeout: 10000 });
  await klik(gr, A.id, PRZ_OBR);
  await czekaj(2000);
  const s2 = await stan(gr, CEL);
  const p2 = await powiadomienia(gr);
  const napis2 = await napisKlucz(gr, A.id, "atak:0:obrazenia").count();
  // Without a GM the player cannot mark the GM's card, so nothing happens (no double damage from a button that stays).
  R.ok("karta MG bez MG: obrażenia nie wchodzą, komunikat „Ta akcja wymaga zalogowanego MG”", s2.fiz === 0 && p2.some(x => /wymaga zalogowanego MG/.test(x)), { s2, p2 });
  R.ok("karta MG bez MG: przycisk zostaje", napis2 === 0 && await li(gr, A.id).locator(PRZ_OBR).count() === 1, { napis2 });

  // B: Petarda on the BN.
  const bB = przyciskRamki(gr, B, `Zadaj 3: ${BAN}`);
  await bB.first().waitFor({ state: "visible", timeout: 10000 });
  await kliknij(bB);
  await czekaj(1500);
  const p3 = await powiadomienia(gr);
  const s3 = await stan(gr, BAN);
  R.ok("cudza postać (Petarda na Bandytę): komunikat „Ta akcja wymaga zalogowanego MG”", p3.some(x => /Ta akcja wymaga zalogowanego MG/.test(x)), p3);
  R.ok("cudza postać: Bandyta bez obrażeń, przycisk zostaje i działa", s3.fiz === 0 && await bB.count() === 1 && !(await bB.first().isDisabled()), { s3 });

  // C: effect on the BN.
  const bC = przyciskRamki(gr, C, `Nałóż: ${BAN}`);
  await bC.first().waitFor({ state: "visible", timeout: 10000 });
  await kliknij(bC);
  await czekaj(1500);
  const p4 = await powiadomienia(gr);
  const s4 = await stan(gr, BAN);
  R.ok("cudza postać (efekt na Bandytę): komunikat o MG, efektu nie ma, przycisk zostaje", p4.some(x => /Ta akcja wymaga zalogowanego MG/.test(x))
    && !s4.efekty.includes(ATUT) && await bC.count() === 1, { p4, s4 });
  await gr.screenshot({ path: OUT + "131-bez-mg-gracz.png" }).catch(() => {});
});

// ---------- sprzątanie ----------
await krok("sprzątanie", async () => {
  const zyje = await Promise.race([mg.evaluate(() => !!game.ready).catch(() => false), czekaj(5000).then(() => false)]);
  if (!zyje) { mg = await zaloguj(b, "Gamemaster"); await czekaj(1000); }
  const w = await mg.evaluate(async ([T, SC, startIds, ust]) => {
    for (const s of game.scenes.filter(s => s.name === SC)) { for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete(); await s.delete(); }
    const ids = game.actors.filter(a => /^T14 /.test(a.name)).map(a => a.id);
    if (ids.length) await Actor.deleteDocuments(ids);
    const stareId = new Set(startIds);
    const nowe = game.messages.filter(m => !stareId.has(m.id)).map(m => m.id);
    if (nowe.length) await ChatMessage.deleteDocuments(nowe);
    for (const [k, v] of Object.entries(ust)) await game.settings.set(T, k, v);
    return { aktorzy: game.actors.filter(a => /^T14 /.test(a.name)).length, wiadomosci: nowe.length,
      ust: Object.fromEntries(Object.keys(ust).map(k => [k, game.settings.get(T, k)])) };
  }, [T, SC, startIds, ustawienia]);
  R.ok("posprzątane: bez aktorów T14 i sceny, wiadomości testu usunięte, ustawienia przywrócone",
    w.aktorzy === 0 && Object.entries(ustawienia).every(([k, v]) => w.ust[k] === v), w);
});

R.ok("bez błędów w konsoli", bledy().length === 0, bledy().slice(0, 5));
R.podsumuj();
console.log("koniec");
await b.close();
process.exit(0);
