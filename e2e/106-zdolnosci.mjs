// Zdolności archetypów i typów: po 1–2 przedstawicieli z partii 1.1–2.6, 3.2 i 4.10a planu podręcznika, Wściekły Atak
// Berserkera, co najmniej jedna zdolność z każdego archetypu walczącego (Wojownik, Łotr, Strzelec, Kawalerzysta, Herold,
// Alchemik, Władca Bestii), cechy plemion i odświeżenie archetypu z kompendium. Ataki specjalne (3.3) i „Rzuć” (3.2)
// sprawdza 105-mapa.mjs. Konta: Gamemaster i Gracz. Własna scena „T8Z scena” (pokazywana tylko tej stronie), własne
// postacie z przedrostkiem „T8Z ”, własna walka tylko na tej scenie.
// Uruchomienie: node 106-zdolnosci.mjs [wyrażenie z nazwą kroku]. Nie uruchamiać równolegle z 92-czas.mjs (kasuje walki).
import { przegladarka, zaloguj, Raport, kosci, arkusz, czekaj, az, karta, kartaId, li, klik, akt, dialog } from "./pom.mjs";
import { scena, pokaz, zetony, bezCelow, cele, postac, bestia, zaloz, wiersz, okno, zamknij, rzuc, atakBronia,
  karta as kartaPostaci, zamknijOkna, czatOd, ileWiadomosci, zrzut } from "./pomoc-105-106.mjs";

const R = new Raport(), b = await przegladarka();
const mg = await zaloguj(b, "Gamemaster"), gr = await zaloguj(b, "Gracz");
const LIMIT_KROKU = 60000;
/** Krok z limitem czasu: po przekroczeniu zgłasza błąd, a krok() zamyka okna (to zwalnia czekające wywołania) i idzie dalej. */
const zLimitem = (f, ms = LIMIT_KROKU) => { let t; return Promise.race([f(), new Promise((_, nie) => { t = setTimeout(() => nie(new Error(`krok przekroczył ${ms / 1000} s`)), ms); })]).finally(() => clearTimeout(t)); };
/** Błędy konsoli bez szumu przeglądarki bez dźwięku (AudioContext). */
const bezSzumu = l => l.filter(x => !/AudioContext encountered an error/.test(x));
const krok = async (n, f) => {
  if (process.argv[2] && !new RegExp(process.argv[2]).test(n) && n !== "przygotuj") return;
  console.log(`— ${n}`);
  try { await zLimitem(f); } catch (e) { R.ok(n, false, e.message.slice(0, 400)); await zrzut(mg, "106-" + n.replace(/[^\wąćęłńóśźż]+/gi, "-").slice(0, 40)); }
  await kosci(mg, []).catch(() => {});
  await zamknijOkna(mg).catch(() => {}); await zamknijOkna(gr).catch(() => {});
};

const P = "T8Z ";
const SC = P + "scena";
const W = P + "Wróg", W2 = P + "Wróg 2", SO = P + "Sojusznik";
const HD = P + "Dowódca", MZ = P + "Mazari", ZB = P + "Zabójca", OB = P + "Obrońca", ZW = P + "Zwiadowca", SW = P + "Strzelec Wyborowy";
const BER = P + "Berserker", RZ = P + "Rzezimieszek", SP = P + "Saper", STM = P + "Stalomiot", TU = P + "Turak", TS = P + "Treser", PIES = P + "Pies";
const PAN = P + "Panorianin", RZE = P + "Rzeczniak", WET = P + "Weteran";
const L = s => (s ?? "").replace(/\s+/g, " ").trim();

/** Przycisk listy akcji i reakcji o dokładnie tej nazwie (bez ikony kosztu); null, gdy go nie ma. */
async function przycisk(aktor, nazwa) {
  const a = await kartaPostaci(mg, aktor, "bitwa");
  const l = a.locator(".ramka.zdolnosci .zdolnosc button[data-akcja=zdolnosc]:not(.wariant)");
  const nazwy = await l.evaluateAll(bs => bs.map(b => [...b.childNodes].filter(x => x.nodeType === 3).map(x => x.textContent).join("").replace(/\s+/g, " ").trim()));
  const i = nazwy.indexOf(nazwa);
  return i < 0 ? null : l.nth(i);
}
const nazwyPrzyciskow = async aktor => {
  const a = await kartaPostaci(mg, aktor, "bitwa");
  return a.locator(".ramka.zdolnosci .zdolnosc button[data-akcja=zdolnosc]:not(.wariant)")
    .evaluateAll(bs => bs.map(b => [...b.childNodes].filter(x => x.nodeType === 3).map(x => x.textContent).join("").replace(/\s+/g, " ").trim()));
};
/** Kliknij pozycję listy po nazwie (rzuca błąd, gdy jej nie ma). */
async function uzyj(aktor, nazwa) {
  const b = await przycisk(aktor, nazwa);
  if (!b) throw new Error(`brak pozycji „${nazwa}” na liście akcji postaci ${aktor}`);
  await b.evaluate(e => e.click());
}
/** Okno testu otwarte pozycją listy akcji. */
const oknoZListy = (aktor, nazwa) => okno(mg, () => uzyj(aktor, nazwa));
/** Akcje 2 i Reakcja 1 (oraz opcjonalnie inne pola) przed krokiem. */
const swieze = (...n) => mg.evaluate(n => Promise.all(n.map(x => game.actors.getName(x).update({ "system.reakcje.wartosc": 1, "system.akcje.wartosc": 2 }))), n);
/** Nowa karta ataku tej postaci po kliknięciu „Rzuć” w oknie. */
async function rzucIKarta(o, aktor) {
  const przed = (await karta(mg, aktor))?.id;
  await rzuc(o);
  return az(async () => { const k = await karta(mg, aktor); return k?.id !== przed && k; }, 10000);
}
/** Obrońca na karcie ataku: przycisk reakcji (obrona, unik, parowanie, brak) przy celu nr i. */
const obronaNaKarcie = (id, i, reakcja) => klik(mg, id, `[data-akcja=obrona][data-cel="${i}"][data-reakcja=${reakcja}]`);
/** Walka na scenie testu z tymi postaciami (żetony muszą już stać); tura postaci `kto`. Stare walki tej sceny kasuje. */
const walka = (kto, ...n) => mg.evaluate(async ([scena, kto, n]) => {
  const s = game.scenes.getName(scena);
  for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete();
  const c = await Combat.create({ scene: s.id, active: true });
  const tok = s.tokens.filter(t => n.includes(t.name));
  await c.createEmbeddedDocuments("Combatant", tok.map(t => ({ tokenId: t.id, sceneId: s.id, actorId: t.actorId })));
  await c.startCombat();
  const i = c.turns.findIndex(t => t.token?.name === kto || t.actor?.name === kto);
  if (i > 0) await c.update({ turn: i });
  return c.id;
}, [SC, kto, n]).then(async id => { await czekaj(800); return id; });
const bezWalki = () => mg.evaluate(async scena => {
  const s = game.scenes.getName(scena);
  for (const c of game.combats.filter(c => c.scene?.id === s?.id)) await c.delete();
}, SC);
/** Pole liczby z przedmiotu aktora. */
const zAktora = (n, f) => mg.evaluate(`(${f.toString()})(game.actors.getName(${JSON.stringify(n)}))`);

let poprzedniaScena = null;

await krok("przygotuj", async () => {
  poprzedniaScena = await mg.evaluate(() => canvas.scene?.id ?? null);
  for (const n of [W, W2]) await postac(mg, n, { bronie: ["Miecz"] });
  await postac(mg, SO, { bronie: ["Miecz", "Łuk Długi"] });
  await postac(mg, HD, { archetyp: "Herold", typ: "Dowódca", poziom: 4 });
  await postac(mg, MZ, { archetyp: "Alchemik", typ: "Mazari", poziom: 3, droga: "Żółw" });
  await postac(mg, ZB, { bronie: ["Sztylet"], archetyp: "Łotr", typ: "Zabójca", poziom: 10 });
  await postac(mg, OB, { bronie: ["Miecz"], archetyp: "Wojownik", typ: "Obrońca", poziom: 2 });
  await postac(mg, ZW, { bronie: ["Łuk Długi"], archetyp: "Strzelec", typ: "Zwiadowca", poziom: 2 });
  await postac(mg, SW, { bronie: ["Łuk Długi"], archetyp: "Strzelec", typ: "Strzelec Wyborowy", poziom: 6 });
  await postac(mg, BER, { bronie: ["Miecz"], archetyp: "Wojownik", typ: "Berserker", poziom: 9 });
  await postac(mg, RZ, { bronie: ["Miecz"], archetyp: "Łotr", typ: "Rzezimieszek", poziom: 9 });
  await postac(mg, SP, { archetyp: "Alchemik", typ: "Saper", poziom: 3, receptury: [{ n: "Bomba Odłamkowa", ilosc: 3 }] });
  await postac(mg, STM, { bronie: ["Sztylet"], archetyp: "Strzelec", typ: "Stalomiot", poziom: 5 });
  await postac(mg, TU, { bronie: ["Miecz"], archetyp: "Kawalerzysta", typ: "Turak", poziom: 8 });
  await postac(mg, TS, { bronie: ["Miecz"], archetyp: "Władca Bestii", typ: "Treser", poziom: 4 });
  const pies = await bestia(mg, "Pies", PIES);
  await mg.evaluate(([n, id]) => game.actors.getName(n).update({ "system.towarzysze": [`Actor.${id}`] }), [TS, pies]);
  await postac(mg, PAN, { bronie: ["Miecz"], inne: [{ pack: "plemiona", n: "Panorianie" }] });
  await postac(mg, RZE, { bronie: ["Miecz"] });
  const skrypty = await mg.evaluate(n => Object.fromEntries(n.map(x => [x, (game.actors.getName(x).system.skrypty ?? []).map(s => s.skrypt)])), [OB, ZW, ZB, RZ, SW, BER]);
  R.ok("postacie mają skrypty zdolności (Zatrzymanie, Wspólny Cel, Niewyczuwalna obecność, Wystawienie, Odrzucenie, Młyniec)",
    skrypty[OB].includes("dwaSztychy") && skrypty[ZW].includes("wspolneOznaczenie") && skrypty[ZB].includes("niewyczuwalnaObecnosc")
    && skrypty[RZ].includes("wystawienie") && skrypty[SW].includes("odrzucenie") && skrypty[BER].includes("mlyniec"), skrypty);
  await scena(mg, SC, { type: 1 });
  R.ok("scena testu istnieje", await mg.evaluate(n => !!game.scenes.getName(n), SC));
});

// ---------- 1.1 Efekt nakładany z poziomu archetypu (Herold) ----------
await krok("1.1 Herold: Okrzyk Obronny „Nałóż na siebie” z polem Ile razy", async () => {
  await bezCelow(mg);
  const przed = await akt(mg, HD);
  const a = await kartaPostaci(mg, HD, "archetyp");
  const od = await ileWiadomosci(mg);
  const herold = await mg.evaluate(n => game.actors.getName(n).items.find(i => i.type === "archetyp" && i.name === "Herold").id, HD);
  await a.locator(`details.poziom-archetypu[data-item-id="${herold}"] a[data-action=poziomNaCzat][data-numer="4"]`).first().evaluate(e => e.click());
  const id = await az(async () => (await ileWiadomosci(mg)) > od && mg.evaluate(() => game.messages.contents.at(-1).id), 8000);
  const ramka = li(mg, id).locator(".eleora-nakladanie");
  await ramka.waitFor({ timeout: 8000 });
  R.ok("czat: ramka efektu „Okrzyk Obronny” z polem „Ile razy”", /Okrzyk Obronny/.test(await ramka.innerText()) && await ramka.locator("label.ile-razy input").count() === 1, L(await ramka.innerText()));
  await ramka.locator("label.ile-razy input").fill("2");
  await ramka.locator("button", { hasText: "Nałóż na siebie" }).click();
  const po = await az(async () => { const x = await akt(mg, HD); return x.efekty.some(e => e[0] === "Okrzyk Obronny") && x; }, 8000);
  R.ok("na postaci jest efekt „Okrzyk Obronny”", !!po, po?.efekty);
  R.ok("Obrona wzrosła o 2 (pole Ile razy = 2)", po && po.obrona === przed.obrona + 2, { przed: przed.obrona, po: po?.obrona });
});

// ---------- 1.2 i 1.6 Droga Mazari i przełącznik sytuacji ----------
await krok("1.2/1.6 Mazari Żółw: przełącznik „pod działaniem maści”", async () => {
  const przed = await akt(mg, MZ);
  const a = await kartaPostaci(mg, MZ, "archetyp");
  const sw = a.locator(".sytuacja-zdolnosci a[data-action=itemPrzelacz][data-pole=sytuacja]", { hasText: "pod działaniem maści" }).first();
  R.ok("przy Tatuażu (Żółw) jest przełącznik „pod działaniem maści”", await sw.count() === 1);
  const skorupa = await a.locator(".sytuacja-zdolnosci a", { hasText: "maść i Zasłona bez Tarczy" }).count();
  R.ok("przy Skorupie (Żółw) jest przełącznik „maść i Zasłona bez Tarczy”", skorupa === 1, skorupa);
  await sw.evaluate(e => e.click());
  const po = await az(async () => { const x = await akt(mg, MZ); return x.obrona !== przed.obrona && x; }, 6000);
  R.ok("po zaznaczeniu Obrona +1", po && po.obrona === przed.obrona + 1, { przed: przed.obrona, po: po?.obrona });
  await (await kartaPostaci(mg, MZ, "archetyp")).locator(".sytuacja-zdolnosci a", { hasText: "pod działaniem maści" }).first().evaluate(e => e.click());
  const wroc = await az(async () => { const x = await akt(mg, MZ); return x.obrona === przed.obrona && x; }, 6000);
  R.ok("po odznaczeniu Obrona wraca", !!wroc, wroc?.obrona);
});

await krok("1.6 Łotr: Zasadzka „w turze Zaskoczenia” daje trzecią Akcję", async () => {
  const max = () => zAktora(ZB, a => a.system.akcje.max);
  const przed = await max();
  const a = await kartaPostaci(mg, ZB, "archetyp");
  const sw = a.locator(".sytuacja-zdolnosci a", { hasText: "w turze Zaskoczenia" }).first();
  R.ok("przy Zasadzce jest przełącznik „w turze Zaskoczenia”", await sw.count() === 1);
  await sw.evaluate(e => e.click());
  const po = await az(async () => { const m = await max(); return m !== przed && m; }, 6000);
  R.ok("limit Akcji rośnie z 2 do 3", przed === 2 && po === 3, { przed, po });
  await (await kartaPostaci(mg, ZB, "archetyp")).locator(".sytuacja-zdolnosci a", { hasText: "w turze Zaskoczenia" }).first().evaluate(e => e.click());
  R.ok("po odznaczeniu limit wraca do 2", await az(async () => (await max()) === 2, 6000));
});

// ---------- 1.3 Skrypt w zdolności: Zatrzymanie ----------
await krok("1.3 Obrońca: Zatrzymanie (reakcja, obrażenia z Przebić, Unieruchomienie)", async () => {
  await pokaz(mg, SC); await swieze(OB, W);
  await zetony(mg, [{ n: OB, r: 5, c: 5, d: 1 }, { n: W, r: 5, c: 6 }]);
  await cele(mg, W); await kosci(mg, [6]);
  const { o, dane } = await oknoZListy(OB, "Zatrzymanie");
  R.ok("okno „Zatrzymanie: Miecz”", dane.tytul === "Zatrzymanie: Miecz", dane.tytul);
  const z = wiersz(dane, "Zatrzymanie");
  R.ok("pozycja „Zatrzymanie” zaznaczona", !!z?.on, dane.wiersze.map(w => w.n));
  const k = await rzucIKarta(o, OB);
  const s = await akt(mg, OB);
  R.ok("zużyta Reakcja, Akcje bez zmian", s.R === 0 && s.A === 2, s);
  await obronaNaKarcie(k.id, 0, "brak");
  const naloz = li(mg, k.id).locator(".eleora-nakladanie button", { hasText: `Nałóż: ${W}` });
  await naloz.waitFor({ timeout: 8000 });
  await naloz.click();
  const w = await az(async () => { const x = await akt(mg, W); return x.stany.unieruchomienie && x; }, 8000);
  R.ok("trafiony Wróg ma Unieruchomienie po „Nałóż”", !!w, (await akt(mg, W)).stany);
});

// ---------- 1.4 Zasięg broni dystansowej ----------
await krok("1.4 Strzelec: Dystans (+10 m zasięgu w opisie kary)", async () => {
  await bezCelow(mg); await zaloz(mg, SO, "Łuk Długi");
  let d = (await okno(mg, () => atakBronia(mg, ZW, "Łuk Długi"))).dane; await zamknijOkna(mg);
  const dz = wiersz(d, "Dystans");
  R.ok("Zwiadowca (Strzelec 2), bez celu: pozycja Dystans z dopiskiem „zasięg broni +10 m z atutów”", !!dz && dz.opis.includes("zasięg broni +10 m z atutów"), dz);
  d = (await okno(mg, () => atakBronia(mg, SO, "Łuk Długi"))).dane; await zamknijOkna(mg);
  const ds = wiersz(d, "Dystans");
  R.ok("postać bez archetypu: Dystans bez tego dopisku", !!ds && !ds.opis.includes("z atutów"), ds);
  await zaloz(mg, SO, "Miecz");
});

// ---------- 1.5 Plemiona ----------
await krok("1.5 Panorianie: Krwią i Blizną z paska Zdrowia", async () => {
  await bezCelow(mg);
  await mg.evaluate(n => game.actors.getName(n).update({ "system.zdrowie.fizyczne": 4 }), PAN);
  let d = (await okno(mg, () => atakBronia(mg, PAN, "Miecz"))).dane; await zamknijOkna(mg);
  const w = wiersz(d, "Panorianie");
  R.ok("okno ataku: pozycja „Panorianie” z liczbą 4 straconych punktów", !!w && w.v === "4", d.wiersze.map(x => [x.n, x.v]));
  d = (await okno(mg, () => /* bez return: evaluate czekałby na zamknięcie okna obrony */ mg.evaluate(n => { game.eleora.atak.rzutObrony(game.actors.getName(n), "obrona"); }, PAN))).dane; await zamknijOkna(mg);
  const wo = wiersz(d, "Panorianie");
  R.ok("okno obrony: ta sama pozycja", !!wo && wo.v === "4", d.wiersze.map(x => [x.n, x.v]));
  await mg.evaluate(n => game.actors.getName(n).update({ "system.zdrowie.fizyczne": 0 }), PAN);
});

await krok("1.5 Rzeczniacy: wybór pochodzenia przez gracza daje efekt", async () => {
  // Gracz dodaje plemię (haczyk po jego stronie pokazuje okna wyboru).
  await gr.evaluate(async n => {
    const pk = game.packs.get("tales-of-eleora-core.plemiona"); const i = (await pk.getIndex()).find(x => x.name === "Rzeczniacy");
    game.actors.getName(n).createEmbeddedDocuments("Item", [(await pk.getDocument(i._id)).toObject()]);
  }, RZE);
  let wybrano = false;
  for (let k = 0; k < 5; k++) {
    const o = gr.locator(".eleora-okno-wyboru").last();
    if (!await o.waitFor({ timeout: 8000 }).then(() => true).catch(() => false)) break;
    const tytul = L(await o.locator(".window-title").innerText().catch(() => ""));
    if (/Pochodzenie/.test(tytul)) {
      await o.locator(`input[name=wybor][value="Krwią i Blizną (Panorianin)"]`).check();
      wybrano = true;
    }
    await o.locator("button[data-action=ok]").click();
    await o.waitFor({ state: "detached", timeout: 5000 }).catch(() => {});
    await czekaj(600);
  }
  R.ok("gracz zobaczył okno „Rzeczniacy: Pochodzenie” i wybrał Krwią i Blizną (Panorianin)", wybrano);
  const cecha = await az(() => zAktora(RZE, a => a.items.some(i => i.type === "cecha" && i.name === "Krwią i Blizną (Panorianin)")), 8000);
  R.ok("na karcie jest cecha „Krwią i Blizną (Panorianin)”", !!cecha);
  await mg.evaluate(n => game.actors.getName(n).update({ "system.zdrowie.fizyczne": 8 }), RZE);
  await bezCelow(mg);
  const d = (await okno(mg, () => atakBronia(mg, RZE, "Miecz"))).dane;
  const w = d.wiersze.find(x => x.n.startsWith("Krwią i Blizną"));
  R.ok("okno ataku: pozycja „Krwią i Blizną (Panorianin)” z liczbą 8", !!w && w.v === "8", d.wiersze.map(x => [x.n, x.v]));
});

// ---------- 1.7 Celowanie i Oznaczenie ----------
await krok("1.7 Strzelec Wyborowy: Widzę was oznacza wszystkich wskazanych", async () => {
  await pokaz(mg, SC); await swieze(SW);
  await zetony(mg, [{ n: SW, r: 5, c: 5, d: 1 }, { n: W, r: 5, c: 6 }, { n: W2, r: 4, c: 6 }]);
  await mg.evaluate(n => game.actors.getName(n).update({ "system.walka.cele": [] }), SW);
  await cele(mg, W, W2);
  await uzyj(SW, "Widzę was");
  const c = await az(async () => { const c = await zAktora(SW, a => a.system.walka.cele.map(c => [c.nazwa, !!c.oznaczenie, Number(c.poziom) || 0])); return c.length === 2 && c; }, 8000);
  R.ok("obaj wskazani mają Oznaczenie", !!c && c.every(x => x[1]), c);
  R.ok("bez znacznika Celowania", !!c && c.every(x => x[2] === 0), c);
  const s = await akt(mg, SW);
  R.ok("darmowe działanie: Akcje i Reakcja bez zmian", s.A === 2 && s.R === 1, s);
});

// ---------- 1.8 Premia do zaznaczenia w broni ----------
await krok("1.8 Szaszka: pozycja „Szaszka jako broń Szermiercza”", async () => {
  await bezCelow(mg);
  await postac(mg, P + "Szermierz", { bronie: ["Szaszka"] });
  const d = (await okno(mg, () => atakBronia(mg, P + "Szermierz", "Szaszka"))).dane;
  const w = wiersz(d, "Szaszka jako broń Szermiercza");
  R.ok("pozycja z 1 kością, niezaznaczona", !!w && w.v === "1" && !w.on, w);
});

// ---------- 2.1 Darmowe działania i inny koszt ----------
await krok("2.1 Wojownik: Zawsze przygotowany nie zużywa Reakcji", async () => {
  await swieze(BER);
  const od = await ileWiadomosci(mg);
  await uzyj(BER, "Zawsze przygotowany");
  await az(async () => (await ileWiadomosci(mg)) > od, 5000);
  const s = await akt(mg, BER);
  R.ok("Akcje i Reakcja bez zmian", s.A === 2 && s.R === 1, s);
  const t = await czatOd(mg, od);
  R.ok("wpis w czacie z nazwą działania", t.some(x => x.includes("Zawsze przygotowany")), t);
});

await krok("2.1 Władca Bestii: Trening Obronny (Szybka Komenda bez Reakcji)", async () => {
  await swieze(TS);
  const od = await ileWiadomosci(mg);
  await uzyj(TS, "Znikaj");
  // Okno wyboru kosztu pojawia się tylko przy uldze warunkowej; tu nie powinno.
  const pyta = await mg.locator(".application.dialog:not(.eleora-okno-testu)").count();
  if (pyta) R.info("pojawiło się okno (koszt albo towarzysz)", L(await dialog(mg, "ok").catch(() => "")));
  await az(async () => (await ileWiadomosci(mg)) > od, 6000);
  const s = await akt(mg, TS);
  R.ok("Reakcja bez zmian dzięki Treningowi Obronnemu", s.R === 1 && s.A === 2, s);
  const t = await czatOd(mg, od);
  R.ok("czat: Znikaj z dopiskiem o Treningu Obronnym", t.some(x => x.includes("Znikaj") && x.includes("Trening Obronny")), t);
});

// ---------- 2.2 Inny wynik ataku ----------
await krok("2.2 Strzelec Wyborowy: Odrzucenie zamiast obrażeń z Przebić", async () => {
  await pokaz(mg, SC); await swieze(SW, W);
  await zetony(mg, [{ n: SW, r: 5, c: 2, d: 1 }, { n: W, r: 5, c: 8 }]);
  await cele(mg, W); await kosci(mg, [6]);
  const { o, dane } = await okno(mg, () => atakBronia(mg, SW, "Łuk Długi"));
  const i = dane.wiersze.findIndex(w => w.n === "Odrzucenie");
  R.ok("okno ataku: pozycja „Odrzucenie” niezaznaczona", i >= 0 && !dane.wiersze[i].on, dane.wiersze.map(w => w.n));
  if (i < 0) return zamknij(o);
  await o.locator(`input[name=w${i}a]`).check();
  const k = await rzucIKarta(o, SW);
  R.ok("karta ataku ma znacznik Odrzucenia", !!k?.k.atak.efekty.odrzucenie, k?.k.atak.efekty);
  await obronaNaKarcie(k.id, 0, "brak");
  const po = await az(async () => { const x = await kartaId(mg, k.id); return x.k.atak.cele[0]?.obrona && x; }, 8000);
  R.info("tekst karty po obronie (opis Odrzucenia)", po?.html.slice(0, 400));
});

// ---------- 2.3 Premia dla sojusznika: Wspólny Cel ----------
await krok("2.3 Zwiadowca: Oznaczenie daje sojusznikowi „Wspólny Cel”", async () => {
  await pokaz(mg, SC); await swieze(ZW, SO);
  await zetony(mg, [{ n: ZW, r: 5, c: 2, d: 1 }, { n: SO, r: 5, c: 5, d: 1 }, { n: W, r: 5, c: 6 }]);
  await mg.evaluate(n => Promise.all(n.map(x => game.actors.getName(x).update({ "system.walka.cele": [] }))), [ZW, SO]);
  await cele(mg, W);
  await uzyj(ZW, "Oznaczenie");
  const c = await az(async () => { const c = await zAktora(ZW, a => a.system.walka.cele.map(c => [c.nazwa, !!c.oznaczenie])); return c.length && c; }, 8000);
  R.ok("Zwiadowca Oznaczył Wroga", !!c && c[0][0] === W && c[0][1], c);
  R.ok("Oznaczenie zużyło Akcję", (await akt(mg, ZW)).A === 1);
  const d = (await okno(mg, () => atakBronia(mg, SO, "Miecz"))).dane;
  const w = wiersz(d, `Wspólny Cel (${ZW})`);
  R.ok("okno ataku sojusznika: pozycja „Wspólny Cel (T8Z Zwiadowca)” zaznaczona", !!w?.on, d.wiersze.map(x => x.n));
});

// ---------- 2.4 Kara u przeciwnika: Niewyczuwalna obecność ----------
await krok("2.4 Zabójca: Niewyczuwalna obecność w oknie obrony", async () => {
  await pokaz(mg, SC); await swieze(ZB, W);
  await zetony(mg, [{ n: ZB, r: 5, c: 5, d: 1 }, { n: W, r: 5, c: 6 }]);
  await cele(mg, W); await kosci(mg, [6]);
  const { o } = await okno(mg, () => atakBronia(mg, ZB, "Sztylet"));
  const k = await rzucIKarta(o, ZB);
  const w = await okno(mg, () => obronaNaKarcie(k.id, 0, "obrona"));
  const r = wiersz(w.dane, `Niewyczuwalna obecność (${ZB})`);
  R.ok("okno obrony Wroga: pozycja „Niewyczuwalna obecność (T8Z Zabójca)” z karą −2 (Intuicja)", !!r && r.v === "-2", w.dane.wiersze.map(x => [x.n, x.v, x.on]));
  R.ok("bez Zaskoczenia pozycja jest niezaznaczona", r && !r.on, r);
  await zamknij(w.o);
});

// ---------- 2.5 Ataki Okazyjne innych postaci: Wystawienie ----------
await krok("2.5 Rzezimieszek: Wystawienie daje przycisk Ataku Okazyjnego", async () => {
  await pokaz(mg, SC); await swieze(RZ, W);
  await zetony(mg, [{ n: RZ, r: 5, c: 5, d: 1 }, { n: W, r: 5, c: 6 }]);
  await cele(mg, W); await kosci(mg, [6]);
  const { o, dane } = await oknoZListy(RZ, "Atak Okazyjny");
  R.ok("okno „Atak Okazyjny: Miecz”", dane.tytul === "Atak Okazyjny: Miecz", dane.tytul);
  const k = await rzucIKarta(o, RZ);
  R.ok("karta: Atak Okazyjny z Wystawieniem", !!k.k.atak.efekty.okazyjny && !!k.k.atak.efekty.wystawienie, k.k.atak.efekty);
  await obronaNaKarcie(k.id, 0, "brak");
  const b = li(mg, k.id).locator(`[data-akcja=okazyjny][data-cel="0"]`);
  const jest = await az(async () => await b.count() > 0, 8000);
  R.ok("po trafieniu karta ma przycisk Ataku Okazyjnego na Wroga", jest, jest ? L(await b.first().innerText()) : null);
  R.ok("Rzezimieszek zużył Reakcję, nie Akcję", (await akt(mg, RZ)).R === 0 && (await akt(mg, RZ)).A === 2, await akt(mg, RZ));
});

// ---------- 2.6 Pamięć zdarzeń i Wściekły Atak (Berserker) ----------
await krok("2.6 Berserker: Rozpęd liczy Ataki w rundzie, Wściekły Atak za Reakcję", async () => {
  await pokaz(mg, SC);
  await zetony(mg, [{ n: BER, r: 5, c: 5, d: 1 }, { n: W, r: 5, c: 6 }]);
  await walka(BER, BER, W); await swieze(BER, W);
  await cele(mg, W); await kosci(mg, [6]);
  let { o, dane } = await okno(mg, () => atakBronia(mg, BER, "Miecz"));
  const r0 = wiersz(dane, "Rozpęd");
  R.ok("pierwszy Atak w rundzie: Rozpęd z liczbą 0", !r0 || r0.v === "0", r0);
  await rzucIKarta(o, BER);
  ({ o, dane } = await oknoZListy(BER, "Atak Okazyjny"));
  const r1 = wiersz(dane, "Rozpęd");
  R.ok("Wściekły Atak (Atak Okazyjny po Ataku): Rozpęd z liczbą 1", !!r1 && r1.v === "1" && r1.on, dane.wiersze.map(x => [x.n, x.v, x.on]));
  await rzucIKarta(o, BER);
  const s = await akt(mg, BER);
  R.ok("po obu atakach: Akcja −1 i Reakcja −1", s.A === 1 && s.R === 0, s);
});

await krok("2.6 Berserker: Brak czucia po Przygotowaniu w walce", async () => {
  await pokaz(mg, SC);
  await zetony(mg, [{ n: BER, r: 5, c: 5, d: 1 }, { n: W, r: 5, c: 6 }]);
  await walka(BER, BER, W); await swieze(BER);
  const pancerz = () => zAktora(BER, a => a.system.pancerz.wartosc);
  const przed = await pancerz();
  const a = await kartaPostaci(mg, BER, "bitwa");
  await a.locator("button[data-akcja=przygotowanie]").first().evaluate(e => e.click());
  const po = await az(async () => { const p = await pancerz(); return p !== przed && p; }, 6000);
  R.ok("Pancerz +2 po Przygotowaniu", po === przed + 2, { przed, po });
});

// ---------- 3.2 Więcej Prochu (reakcja Sapera, potem Rzuć petardą) ----------
await krok("3.2 Saper: Więcej Prochu zaznacza pozycję przy rzucie Petardą", async () => {
  await pokaz(mg, SC);
  await zetony(mg, [{ n: SP, r: 5, c: 5, d: 1 }, { n: W, r: 5, c: 8 }]);
  await walka(SP, SP, W); await swieze(SP);
  await cele(mg, W);
  const bomba = await mg.evaluate(n => game.actors.getName(n).items.getName("Bomba Odłamkowa").id, SP);
  const rzucB = async () => {
    const a = await kartaPostaci(mg, SP, "bitwa");
    await a.locator("[data-action=panelWalki][data-panel=alchemia]").first().evaluate(e => e.click()); await czekaj(500);
    await a.locator(`.panel.alchemia li[data-item-id="${bomba}"] a[data-action=rzucPreparat]`).first().evaluate(e => e.click());
  };
  let w = await okno(mg, rzucB);
  const przed = wiersz(w.dane, "Więcej Prochu");
  R.ok("przed reakcją: pozycja „Więcej Prochu” niezaznaczona", !!przed && !przed.on, w.dane.wiersze.map(x => [x.n, x.on]));
  await zamknij(w.o);
  await uzyj(SP, "Więcej Prochu");
  R.ok("Więcej Prochu zużywa Reakcję", await az(async () => (await akt(mg, SP)).R === 0, 6000), await akt(mg, SP));
  w = await okno(mg, rzucB);
  const po = wiersz(w.dane, "Więcej Prochu");
  R.ok("po reakcji w tej turze: pozycja „Więcej Prochu” zaznaczona", !!po?.on, w.dane.wiersze.map(x => [x.n, x.on]));
  await zamknij(w.o);
});

// ---------- 4.10a Reakcje, które otwierają atak ----------
await krok("4.10a Stalomiot: Mordercze Tempo (Reakcja, nie Atak Okazyjny)", async () => {
  await pokaz(mg, SC); await swieze(STM, W);
  await zetony(mg, [{ n: STM, r: 5, c: 5, d: 1 }, { n: W, r: 5, c: 6 }]);
  await bezWalki(); await cele(mg, W); await kosci(mg, [6]);
  const { o, dane } = await oknoZListy(STM, "Mordercze Tempo");
  R.ok("okno „Mordercze Tempo: Sztylet”", dane.tytul === "Mordercze Tempo: Sztylet", dane.tytul);
  const k = await rzucIKarta(o, STM);
  const s = await akt(mg, STM);
  R.ok("zużyta Reakcja, Akcje bez zmian", s.R === 0 && s.A === 2, s);
  R.ok("karta: to nie jest Atak Okazyjny", !k.k.atak.efekty.okazyjny, k.k.atak.efekty);
});

await krok("4.10a Turak: Pogoń (test Sterowania, potem Atak Okazyjny bez drugiej Reakcji)", async () => {
  await pokaz(mg, SC); await swieze(TU, W);
  await zetony(mg, [{ n: TU, r: 5, c: 5, d: 1 }, { n: W, r: 5, c: 6 }]);
  await cele(mg, W); await kosci(mg, [6]);
  const t = await oknoZListy(TU, "Pogoń");
  R.ok("pierwsze okno to test Sterowania", /Sterowani/i.test(t.dane.tytul) || t.dane.wiersze.some(x => /Sterowani/.test(x.n)), t.dane.tytul);
  await rzuc(t.o);
  const a = await okno(mg, async () => { const tekst = await dialog(mg, "yes"); R.ok("pytanie o ruch i Atak Okazyjny", /przesunąć żeton/.test(tekst), tekst.slice(0, 200)); });
  R.ok("okno ataku Pogoni", /Pogoń|Atak Okazyjny/.test(a.dane.tytul), a.dane.tytul);
  await rzucIKarta(a.o, TU);
  const s = await akt(mg, TU);
  R.ok("Reakcja zużyta raz (test i atak razem), Akcje bez zmian", s.R === 0 && s.A === 2, s);
});

// ---------- Odświeżenie archetypu i typu z kompendium ----------
await krok("odświeżenie: gracz przeciąga nowszy typ i archetyp na kartę", async () => {
  await bezWalki();
  // Postać gracza ze starą kopią: Berserker bez skryptu Młyńca, Wojownik bez efektu Ulubionego Oręża.
  await postac(mg, WET, { bronie: ["Miecz"] });
  await mg.evaluate(async n => {
    const a = game.actors.getName(n);
    const pk = game.packs.get("tales-of-eleora-core.archetypy"); const idx = await pk.getIndex();
    const wez = async x => (await pk.getDocument(idx.find(e => e.name === x)._id)).toObject();
    const woj = await wez("Wojownik"), ber = await wez("Berserker");
    if (woj.system.poziomy?.[4]) woj.system.poziomy[4].efekty = [];
    if (Array.isArray(woj.system.efekty)) woj.system.efekty = woj.system.efekty.filter(e => e.odPoziomu !== 5);
    if (ber.system.poziomy?.[4]) ber.system.poziomy[4].skrypt = "";
    if (Array.isArray(ber.system.skrypty)) ber.system.skrypty = ber.system.skrypty.filter(e => e.odPoziomu !== 5);
    ber.system.poziom = 5;
    await a.createEmbeddedDocuments("Item", [woj, ber], { eleoraBezPytan: true });
  }, WET);
  await czekaj(1500);
  const stan = () => zAktora(WET, a => ({
    mlyniec: (a.system.skrypty ?? []).some(s => s.skrypt === "mlyniec"),
    orez: a.items.find(i => i.type === "zdolnosc" && i.name === "Ulubiony Oręż")?.system.efekty?.length ?? 0,
    poziom: a.items.find(i => i.type === "typ")?.system.poziom ?? 0,
    typy: a.items.filter(i => i.type === "typ").length, archetypy: a.items.filter(i => i.type === "archetyp").length
  }));
  const przed = await stan();
  R.ok("stara kopia: bez skryptu Młyńca i bez efektu Ulubionego Oręża", !przed.mlyniec && przed.orez === 0, przed);

  /** Przeciągnij wpis kompendium na kartę na stronie gracza; gdy upuszczenie nie zadziała, dodaj go jak upuszczenie. */
  const upusc = async nazwa => {
    const a = await arkusz(gr, WET); const id = await a.getAttribute("id");
    const uuid = await gr.evaluate(async n => { const pk = game.packs.get("tales-of-eleora-core.archetypy"); return pk.getUuid?.((await pk.getIndex()).find(e => e.name === n)._id) ?? `Compendium.${pk.collection}.Item.${(await pk.getIndex()).find(e => e.name === n)._id}`; }, nazwa);
    await gr.evaluate(([id, uuid]) => {
      const el = document.getElementById(id).querySelector(".window-content") ?? document.getElementById(id);
      const dt = new DataTransfer(); dt.setData("text/plain", JSON.stringify({ type: "Item", uuid }));
      el.dispatchEvent(new DragEvent("drop", { dataTransfer: dt, bubbles: true, cancelable: true }));
    }, [id, uuid]);
    const ile = () => gr.evaluate(([a, n]) => game.actors.getName(a).items.filter(i => i.name === n).length, [WET, nazwa]);
    const przed = await ile();
    const okno = gr.locator(".application.dialog:not(.eleora-okno-testu)").last();
    if (!await okno.waitFor({ timeout: 5000 }).then(() => true).catch(() => false)) {
      // Upuszczenie dodało przedmiot bez pytania: nie dodawaj drugiego.
      if (await ile() > przed) return "";
      R.info(`upuszczenie „${nazwa}” na kartę nic nie zrobiło; dodaję wpis tak, jak robi to upuszczenie`);
      await gr.evaluate(async ([n, uuid]) => { const d = (await fromUuid(uuid)).toObject(); game.actors.getName(n).createEmbeddedDocuments("Item", [d]); }, [WET, uuid]);
    }
    return dialog(gr, "yes");
  };

  let tekst = await upusc("Berserker");
  R.ok("gracz widzi pytanie „Postać ma już: Berserker. Zastąpić…”", /Postać ma już: Berserker\. Zastąpić to przez „Berserker”\?/.test(tekst), tekst);
  const poTypie = await az(async () => { const s = await stan(); return s.mlyniec && s.typy === 1 && s; }, 10000);
  R.ok("po zastąpieniu: jeden typ, skrypt Młyńca i poziom 5 zachowany", !!poTypie && poTypie.poziom === 5, poTypie || await stan());
  R.ok("na liście akcji jest Młyniec", (await nazwyPrzyciskow(WET)).includes("Młyniec"), await nazwyPrzyciskow(WET));

  tekst = await upusc("Wojownik");
  R.ok("gracz widzi pytanie „Postać ma już: Wojownik. Zastąpić…”", /Postać ma już: Wojownik\./.test(tekst), tekst);
  const poArch = await az(async () => { const s = await stan(); return s.orez > 0 && s.archetypy === 1 && s; }, 10000);
  R.ok("po zastąpieniu: jeden archetyp, Ulubiony Oręż ma efekt", !!poArch, poArch || await stan());
  await bezCelow(mg);
  const d = (await okno(mg, () => atakBronia(mg, WET, "Miecz"))).dane;
  R.ok("okno ataku ma pozycję „Ulubiony Oręż”", !!wiersz(d, "Ulubiony Oręż"), d.wiersze.map(x => x.n));
});

// Sprzątanie: walka tylko z tej sceny; powrót do sceny sprzed testu (tryb wspólny używa tych samych stron).
await bezWalki().catch(() => {});
await mg.evaluate(async id => { const s = (id && game.scenes.get(id)) || game.scenes.active; if (s && canvas.scene?.id !== s.id) await s.view(); }, poprzedniaScena).catch(() => {});
R.ok("bez błędów w konsoli (Gamemaster)", !bezSzumu(mg.bledy).length, bezSzumu(mg.bledy).slice(0, 5));
R.ok("bez błędów w konsoli (Gracz)", !bezSzumu(gr.bledy).length, bezSzumu(gr.bledy).slice(0, 5));
R.podsumuj(); await b.close(); process.exit(0);
