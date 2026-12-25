// Poprawki po testach automatem (docs/POSTEPY.md, pierwsze 5 punktów części „Poprawki po testach automatem”):
// Łaknienie Krwi przy ranach, Maść z Zakrzypu w Odpoczynku, metry na scenie w stopach,
// Rozproszenie na linii strzału, „System nakłada sam” dla Wiary i Arkanów (bez ponownego nakładania starych słów,
// Wywołanie bez samoczynnego nakładania).
// Konto: Gamemaster. Własne sceny „T13 Pole” (metry) i „T13 Stopy” (pole 5 ft), pokazywane tylko tej stronie;
// własne postacie i bestie z przedrostkiem „T13 ”. Na końcu: sprzątanie, poprzednia scena i ustawienie
// „Nakładanie efektów” wracają.
// Uruchomienie: node 130-poprawki.mjs [wyrażenie z nazwą kroku]; „przygotuj” i „sprzątanie” idą zawsze.
import { przegladarka, zaloguj, Raport, kosci, czekaj, az, karta, li, klik, MOD, T } from "./pom.mjs";
import { zetony, postac, bestia, czytajOkno, okno, zamknij, rzuc, atakBronia, karta as kartaPostaci, zamknijOkna } from "./pomoc-105-106.mjs";
import { OUT130, scena, pokaz, celuj, stan, sumaEfektu, znacznik, nowe, czekajNa, przyciskiNakladania, zeruj, modlitwa, wywolanieApi,
  slowo, slowoZOknem, zaznaczWiersz, ocena, tekstWCzacie, ilosc } from "./pomoc-130.mjs";

const R = new Raport(), b = await przegladarka(), mg = await zaloguj(b, "Gamemaster");
const LIMIT_KROKU = 90000;
const bezSzumu = l => l.filter(x => !/AudioContext encountered an error/.test(x));
const zLimitem = (f, ms = LIMIT_KROKU) => { let t; return Promise.race([f(), new Promise((_, nie) => { t = setTimeout(() => nie(new Error(`krok przekroczył ${ms / 1000} s`)), ms); })]).finally(() => clearTimeout(t)); };
const ZAWSZE = ["przygotuj", "sprzątanie"];
const kroki = [];
const krok = async (n, f) => {
  if (process.argv[2] && !ZAWSZE.includes(n) && !new RegExp(process.argv[2]).test(n)) return;
  console.log(`— ${n}`);
  const od = R.wyniki.length;
  try { await zLimitem(f); } catch (e) {
    R.ok(n, false, e.message.slice(0, 400));
    await mg.screenshot({ path: OUT130 + "130-" + n.replace(/[^\p{L}\p{N}]+/gu, "-").slice(0, 40) + ".png" }).catch(() => {});
  }
  await zamknijOkna(mg).catch(() => {});
  const wyn = R.wyniki.slice(od), zle = wyn.filter(w => !w.ok).length;
  kroki.push([n, !zle]);
  console.log(`${zle ? "BŁĄD" : "OK"} ${n}${zle ? ` (${zle} z ${wyn.length} sprawdzeń)` : ` (${wyn.length} sprawdzeń)`}`);
};

const P = "T13 ";
const POLE = P + "Pole", STOPY = P + "Stopy";
const LEW = P + "Lew", WARGIN = P + "Wargin", KRUGAR = P + "Krugar", KRUK = P + "Kruk";
const RANNY = P + "Ranny", ZDROWY = P + "Zdrowy", OBUCH = P + "Obuchowy";
const ODP = P + "Odpoczynek", LUCZNIK = P + "Łucznik", CEL = P + "Cel";
const STRZ = P + "Strzelec", W = P + "Wróg", W2 = P + "Wróg 2";
const KAP = P + "Kapłan", MAG = P + "Mag";
const MASC = "Maść z Zakrzypu";
let poprzedniaScena = null, ustawienieNakladania = null;

const nakladanie = v => mg.evaluate(([T, v]) => game.settings.set(T, "nakladanieEfektow", v), [T, v]);

/* ---------- przygotowanie ---------- */

await krok("przygotuj", async () => {
  poprzedniaScena = await mg.evaluate(() => canvas.scene?.id ?? null);
  ustawienieNakladania = await mg.evaluate(T => game.settings.get(T, "nakladanieEfektow"), T);
  await nakladanie("recznie");
  await mg.evaluate(async P => { for (const a of game.actors.filter(a => a.name.startsWith(P))) await a.delete(); }, P);
  for (const [wzor, n] of [["Lew", LEW], ["Wargin", WARGIN], ["Krugar", KRUGAR], ["Kruk", KRUK]]) await bestia(mg, wzor, n);
  for (const n of [RANNY, ZDROWY, OBUCH, CEL, W, W2]) await postac(mg, n, { bronie: ["Miecz"] });
  await postac(mg, ODP, { receptury: [{ n: MASC, ilosc: 2 }] });
  await postac(mg, LUCZNIK, { bronie: ["Łuk Długi"] });
  await postac(mg, STRZ, { bronie: ["Łuk Długi"], archetyp: "Strzelec", typ: "Łowca", poziom: 8 });
  // Magia: Intelekt i premia Mocy +4, żeby pula zawsze wystarczyła; przedmioty z kompendiów Wiara i Arkana.
  for (const n of [KAP, MAG]) await postac(mg, n, { system: { magia: { atrybut: "intelekt", mocMod: 4 } } });
  const brak = await mg.evaluate(async ([KAP, MAG]) => {
    const brak = [];
    const z = async (pack, nazwa) => {
      const p = game.packs.get(`tales-of-eleora-core.${pack}`);
      // „Cięcie” to i Intencja, i Projekcja: bierzemy Intencję.
      const i = (await p.getIndex({ fields: ["system.grupa"] })).filter(x => x.name === nazwa).sort((a, b) => Number(/^intencje/.test(b.system?.grupa ?? "")) - Number(/^intencje/.test(a.system?.grupa ?? "")))[0];
      if (!i) { brak.push(`${pack}: ${nazwa}`); return null; }
      return (await p.getDocument(i._id)).toObject();
    };
    const lista = async (pack, nazwy) => (await Promise.all(nazwy.map(n => z(pack, n)))).filter(Boolean);
    await game.actors.getName(KAP).createEmbeddedDocuments("Item", await lista("wiara", ["Podstawowa Inwokacja", "Bieżący Wśród Błękitu"]), { eleoraBezPytan: true });
    await game.actors.getName(MAG).createEmbeddedDocuments("Item", await lista("arkana", ["Formuła Mokoszy", "Cięcie", "Na Siebie", "Pocisk", "Zamknięcie"]), { eleoraBezPytan: true });
    return brak;
  }, [KAP, MAG]);
  R.ok("przygotuj: przedmioty magii są w kompendiach", !brak.length, brak);
  const skr = await mg.evaluate(n => (game.actors.getName(n).system.skrypty ?? []).map(s => s.skrypt), STRZ);
  R.ok("przygotuj: Strzelec (Łowca, poziom 8) ma Na Przestrzał", skr.includes("naPrzestrzal"), skr);
  const masc = await mg.evaluate(([a, n]) => game.actors.getName(a).items.getName(n)?.system, [ODP, MASC]);
  R.ok("przygotuj: Maść z Zakrzypu z kompendium ma pole Odpoczynek 3 i ilość 2", masc?.odpoczynek === 3 && masc?.ilosc === 2, { odpoczynek: masc?.odpoczynek, ilosc: masc?.ilosc });
  await scena(mg, POLE);
  await scena(mg, STOPY, { distance: 5, units: "ft" });
  await pokaz(mg, POLE);
});

/* ---------- 1. Łaknienie Krwi ---------- */

await krok("Łaknienie Krwi: Lew, Wargin, Krugar, Kruk zaznaczone na zranionym celu", async () => {
  await pokaz(mg, POLE);
  await zeruj(mg, RANNY, ZDROWY, OBUCH);
  await mg.evaluate(([r, o]) => Promise.all([game.actors.getName(r).update({ "system.zdrowie.fizyczne": 2 }), game.actors.getName(o).update({ "system.zdrowie.obuchowe": 1 })]), [RANNY, OBUCH]);
  await zetony(mg, [{ n: LEW, r: 1, c: 1 }, { n: WARGIN, r: 3, c: 1 }, { n: KRUGAR, r: 5, c: 1 }, { n: KRUK, r: 7, c: 1 },
    { n: RANNY, r: 4, c: 3, d: 1 }, { n: ZDROWY, r: 4, c: 5, d: 1 }, { n: OBUCH, r: 4, c: 7, d: 1 }]);
  const wiersz = async (bestia, cel) => {
    await celuj(mg, cel);
    const { o, dane } = await okno(mg, () => atakBronia(mg, bestia, null));
    await zamknij(o);
    return { w: dane.wiersze.find(x => /^Łaknienie Krwi/.test(x.n)) ?? null, suma: dane.suma, wszystkie: dane.wiersze.map(x => `${x.n}${x.on ? " ✓" : ""}`) };
  };
  for (const n of [LEW, WARGIN, KRUGAR, KRUK]) {
    const r = await wiersz(n, RANNY);
    R.ok(`${n} → cel z 2 Fizycznymi: „Łaknienie Krwi” +1 zaznaczone`, r.w?.on === true && Number(r.w.v) === 1, r.w ?? r.wszystkie);
    const z = await wiersz(n, ZDROWY);
    R.ok(`${n} → cel bez obrażeń: „Łaknienie Krwi” niezaznaczone`, !!z.w && z.w.on === false, z.w ?? z.wszystkie);
    if (r.w && z.w) R.ok(`${n}: pula przy zranionym celu o 1 większa`, r.suma === z.suma + 1, { zraniony: r.suma, zdrowy: z.suma });
  }
  const ob = await wiersz(LEW, OBUCH);
  R.ok(`${LEW} → cel tylko z 1 Obuchowym: „Łaknienie Krwi” zaznaczone`, ob.w?.on === true, ob.w ?? ob.wszystkie);
});

/* ---------- 2. Maść z Zakrzypu ---------- */

/** Open the Odpoczynek window from the character sheet (Bitwa tab). */
const oknoOdpoczynku = async () => {
  const a = await kartaPostaci(mg, ODP, "bitwa");
  return okno(mg, () => a.locator("[data-akcja=odpoczynek]").first().evaluate(e => e.click()));
};
/** Roll Odpoczynek: returns the new card of the character. */
const odpoczynekRzut = async (zaznacz) => {
  await kosci(mg, [6, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
  const przed = (await karta(mg, ODP))?.id;
  const { o, dane } = await oknoOdpoczynku();
  if (zaznacz) await zaznaczWiersz(o, MASC);
  await rzuc(o);
  const k = await az(async () => { const k = await karta(mg, ODP); return k?.id !== przed && k; }, 10000);
  await kosci(mg, []);
  if (!k) throw new Error("po rzucie Odpoczynku nie ma karty w czacie");
  return { k, dane };
};

await krok("Maść z Zakrzypu: okno Odpoczynku, zamknięte bez rzutu niczego nie zabiera", async () => {
  await zeruj(mg, ODP);
  await mg.evaluate(([a, n]) => Promise.all([game.actors.getName(a).update({ "system.zdrowie.fizyczne": 5, "system.zdrowie.obuchowe": 2 }),
    game.actors.getName(a).items.getName(n).update({ "system.ilosc": 2 })]), [ODP, MASC]);
  const ileWiad = await mg.evaluate(() => game.messages.size);
  const { o, dane } = await oknoOdpoczynku();
  const w = dane.wiersze.find(x => x.n.startsWith(MASC));
  R.ok("pozycja „Maść z Zakrzypu (sztuk: 2)”, niezaznaczona, bez pola kości", w?.n === `${MASC} (sztuk: 2)` && w.on === false && w.v === null, w ?? dane.wiersze);
  R.ok("opis pozycji: +3 Zdrowia przy leczeniu", /\+3 Zdrowia/.test(w?.opis ?? ""), w?.opis);
  await zaznaczWiersz(o, MASC);
  const suma = (await czytajOkno(o)).suma;
  R.ok("zaznaczona maść nie zmienia puli kości", suma === dane.suma, { przed: dane.suma, po: suma });
  await zamknij(o);
  await czekaj(800);
  const s = await stan(mg, ODP);
  R.ok("po zamknięciu: maści nadal 2, Obuchowe nadal 2, bez nowej wiadomości", (await ilosc(mg, ODP, MASC)) === 2 && s.obu === 2 && s.fiz === 5
    && (await mg.evaluate(() => game.messages.size)) === ileWiad, { ilosc: await ilosc(mg, ODP, MASC), s });
});

await krok("Maść z Zakrzypu: rzut z maścią leczy sukcesy + 3 i zabiera jedną sztukę", async () => {
  await zeruj(mg, ODP);
  await mg.evaluate(([a, n]) => Promise.all([game.actors.getName(a).update({ "system.zdrowie.fizyczne": 5 }), game.actors.getName(a).items.getName(n).update({ "system.ilosc": 2 })]), [ODP, MASC]);
  const od = await znacznik(mg);
  const { k } = await odpoczynekRzut(true);
  const oc = await ocena(mg, k.id);
  const leczy = oc.sukcesy + 3;
  R.ok("karta Odpoczynku ma premię maści 3", oc.odpoczynek?.premia === 3, oc.odpoczynek);
  const zostalo = await czekajNa(mg, od, /zostało: 1/);
  R.ok("czat: „Odpoczynek: zużyto Maść z Zakrzypu · zostało: 1”", /zużyto Maść z Zakrzypu/.test(zostalo?.t ?? ""), zostalo?.t);
  R.ok("maści zostaje 1", await az(async () => (await ilosc(mg, ODP, MASC)) === 1, 5000), await ilosc(mg, ODP, MASC));
  const t = await az(async () => { const t = await tekstWCzacie(mg, k.id); return t.includes("Wylecz") && t; }, 5000);
  R.ok(`przycisk „Wylecz ${leczy} Fizycznych” (${oc.sukcesy} sukcesów + 3)`, (t || "").includes(`Wylecz ${leczy} Fizycznych`), t);
  await klik(mg, k.id, "[data-akcja=wylecz]");
  const fiz = await az(async () => { const s = await stan(mg, ODP); return s.fiz !== 5 && s.fiz; }, 6000);
  R.ok(`po kliknięciu: Fizyczne 5 → ${Math.max(0, 5 - leczy)}`, (fiz || 0) === Math.max(0, 5 - leczy) && fiz !== false, { fiz, leczy });
  R.ok("kliknięcie leczenia nie zabiera drugiej sztuki", (await ilosc(mg, ODP, MASC)) === 1, await ilosc(mg, ODP, MASC));
});

await krok("Maść z Zakrzypu: bez zaznaczenia nic nie ubywa, przy ilości 0 premia jest, a sztuk nie ubywa", async () => {
  await zeruj(mg, ODP);
  await mg.evaluate(([a, n]) => Promise.all([game.actors.getName(a).update({ "system.zdrowie.fizyczne": 5 }), game.actors.getName(a).items.getName(n).update({ "system.ilosc": 2 })]), [ODP, MASC]);
  let od = await znacznik(mg);
  const r1 = await odpoczynekRzut(false);
  const o1 = await ocena(mg, r1.k.id);
  const t1 = await az(async () => { const t = await tekstWCzacie(mg, r1.k.id); return t.includes("Wylecz") && t; }, 5000);
  await czekaj(800);
  R.ok(`bez zaznaczenia: „Wylecz ${o1.sukcesy} Fizycznych”, maści nadal 2, bez wpisu o zużyciu`, (t1 || "").includes(`Wylecz ${o1.sukcesy} Fizycznych`)
    && (await ilosc(mg, ODP, MASC)) === 2 && !(await nowe(mg, od)).some(m => /zużyto/.test(m.t)), { t1, ilosc: await ilosc(mg, ODP, MASC) });
  // Ilość 0: postać nie liczy sztuk.
  await mg.evaluate(([a, n]) => game.actors.getName(a).items.getName(n).update({ "system.ilosc": 0 }), [ODP, MASC]);
  const { o, dane } = await oknoOdpoczynku();
  const w = dane.wiersze.find(x => x.n.startsWith(MASC));
  R.ok("ilość 0: pozycja „Maść z Zakrzypu” bez liczby sztuk", w?.n === MASC, w ?? dane.wiersze);
  await zamknij(o);
  od = await znacznik(mg);
  const r2 = await odpoczynekRzut(true);
  const o2 = await ocena(mg, r2.k.id);
  const t2 = await az(async () => { const t = await tekstWCzacie(mg, r2.k.id); return t.includes("Wylecz") && t; }, 5000);
  await czekaj(800);
  R.ok(`ilość 0, zaznaczona: „Wylecz ${o2.sukcesy + 3} Fizycznych”`, (t2 || "").includes(`Wylecz ${o2.sukcesy + 3} Fizycznych`), t2);
  R.ok("ilość 0: maści nie ubywa i nie ma wpisu o zużyciu", (await ilosc(mg, ODP, MASC)) === 0 && !(await nowe(mg, od)).some(m => /zużyto/.test(m.t)),
    { ilosc: await ilosc(mg, ODP, MASC), wiad: (await nowe(mg, od)).map(m => m.t.slice(0, 80)) });
});

/* ---------- 3. Scena w stopach ---------- */

await krok("Scena w stopach: kara za dystans liczy 20 pól jako 20 m", async () => {
  await pokaz(mg, STOPY);
  const g = await mg.evaluate(() => [canvas.grid.distance, canvas.grid.units]);
  R.ok("scena T13 Stopy: pole 5 ft", g[0] === 5 && g[1] === "ft", g);
  await zetony(mg, [{ n: LUCZNIK, r: 2, c: 1, d: 1 }, { n: CEL, r: 2, c: 21 }]);
  await celuj(mg, CEL);
  const zmierzone = await mg.evaluate(([a, c]) => { const t = n => canvas.tokens.placeables.find(x => x.name === n); return canvas.grid.measurePath([t(a).center, t(c).center]).distance; }, [LUCZNIK, CEL]);
  R.info(`Foundry mierzy ${zmierzone} ft między żetonami`);
  // Kara za każde pełne 20 m z zakładki „Ustawienia” postaci (system.modDomyslne.dystans).
  const mod = await mg.evaluate(n => game.actors.getName(n).system.modDomyslne?.dystans ?? null, LUCZNIK);
  let { o, dane } = await okno(mg, () => atakBronia(mg, LUCZNIK, "Łuk Długi"));
  await zamknij(o);
  const d = dane.wiersze.find(x => x.n === "Dystans");
  R.ok("20 pól (100 ft): pozycja „Dystans” z opisem „20 m”, nie „100 m”", !!d && /^20 m/.test(d.opis), d ?? dane.wiersze.map(x => x.n));
  R.ok(`20 m: jedna kara za pełne 20 m (${mod}), a nie pięć`, !!d && Number(d.v) === mod && mod < 0, { d, mod });
  R.info(`uwagi okna: ${dane.uwaga || "(brak)"}`);
  // 15 pól = 15 m: bez kary (przy błędzie 75 m dałoby karę).
  await zetony(mg, [{ n: LUCZNIK, r: 2, c: 1, d: 1 }, { n: CEL, r: 2, c: 16 }]);
  await celuj(mg, CEL);
  ({ o, dane } = await okno(mg, () => atakBronia(mg, LUCZNIK, "Łuk Długi")));
  await zamknij(o);
  const d2 = dane.wiersze.find(x => x.n === "Dystans");
  R.ok("15 pól (75 ft): bez pozycji „Dystans”", !d2, d2);
});

await krok("Scena w stopach: metry przebyte w turze liczą pola, nie stopy", async () => {
  await pokaz(mg, STOPY);
  await zetony(mg, [{ n: LUCZNIK, r: 2, c: 1, d: 1 }, { n: CEL, r: 6, c: 20 }]);
  // Foundry zapisuje historię ruchu tylko w trwającej walce: walka na scenie T13 Stopy, tura Łucznika.
  const usunWalke = () => mg.evaluate(async n => { const s = game.scenes.getName(n); for (const c of game.combats.filter(c => c.scene?.id === s?.id)) await c.delete(); }, STOPY);
  await usunWalke();
  try {
    const tura = await mg.evaluate(async ([SC, kto, inni]) => {
      const s = game.scenes.getName(SC);
      const c = await Combat.create({ scene: s.id, active: true });
      await c.createEmbeddedDocuments("Combatant", [kto, ...inni].map((n, i) => { const t = s.tokens.find(t => t.name === n);
        return { tokenId: t.id, sceneId: s.id, actorId: t.actorId, initiative: 20 - i * 10 }; }));
      await c.startCombat();
      const i = c.turns.findIndex(x => x.name === kto);
      if (c.turn !== i) await c.update({ turn: i });
      return [c.round, c.combatant?.name];
    }, [STOPY, LUCZNIK, [CEL]]);
    R.ok("walka trwa, tura Łucznika", tura[1] === LUCZNIK, tura);
    const w = await mg.evaluate(async n => {
      const t = canvas.tokens.placeables.find(x => x.name === n).document;
      try { await t.clearMovementHistory?.(); } catch {}
      const start = { x: t.x, y: t.y }, cel = { x: t.x + 4 * canvas.grid.size, y: t.y };
      let sposob = "move";
      try { if (typeof t.move === "function") await t.move([{ x: cel.x, y: cel.y }]); else { sposob = "update"; await t.update(cel); } }
      catch (e) { sposob = "update (" + e.message + ")"; await t.update(cel); }
      return { sposob, start, cel };
    }, LUCZNIK);
    const odczyt = () => mg.evaluate(n => { const a = game.actors.getName(n), t = canvas.tokens.placeables.find(x => x.name === n).document;
      return { metry: a.metryWTurze, x: t.x, historia: t.movementHistory?.length ?? null, droga: (() => { try { return t.measureMovementPath(t.movementHistory).distance; } catch { return null; } })() }; }, LUCZNIK);
    // Ruch w v14 idzie krokami (animacja): czekamy, aż żeton stanie na polu docelowym.
    const r = await az(async () => { const r = await odczyt(); return r.metry > 0 && r.x === w.cel.x && r; }, 15000) || await odczyt();
    R.info(`ruch: ${w.sposob} z x=${w.start.x} do x=${w.cel.x}; żeton x=${r.x}; historia: ${r.historia} punktów, droga ${r.droga} ft, metryWTurze ${r.metry}`);
    R.ok("żeton przesunięty o 4 pola", r.x === w.cel.x, r);
    R.ok("historia ruchu zapisana w walce", r.historia > 0, r);
    R.ok("ruch o 4 pola (20 ft): metry w turze 4, nie 20", r.metry === 4, r);
  } finally {
    await usunWalke();
  }
});

/* ---------- 4. Rozproszenie na linii strzału ---------- */

await krok("Rozproszenie: postać na linii strzału Na Przestrzał zachowuje znacznik", async () => {
  await pokaz(mg, POLE);
  await zeruj(mg, W, W2, STRZ);
  await zetony(mg, [{ n: STRZ, r: 5, c: 2, d: 1 }, { n: W, r: 5, c: 8 }, { n: W2, r: 5, c: 5 }]);
  await mg.evaluate(n => { const b = game.actors.getName(n).items.getName("Łuk Długi"); return b.update({ "system.naladowanie": b.system.przeladowanie ?? 2 }).catch(() => {}); }, STRZ);
  await mg.evaluate(n => Promise.all(n.map(x => game.actors.getName(x).ustawStan("rozproszenie", 1))), [W, W2]);
  const maRozpr = async n => !!(await stan(mg, n)).stany.rozproszenie;
  R.ok("obaj Wrogowie mają Rozproszenie", await az(async () => (await maRozpr(W)) && (await maRozpr(W2))), [await stan(mg, W), await stan(mg, W2)]);
  await celuj(mg, W, W2);
  const { o } = await okno(mg, () => atakBronia(mg, STRZ, "Łuk Długi"));
  const przed = (await karta(mg, STRZ))?.id;
  await kosci(mg, [6]);
  await rzuc(o);
  const k = await az(async () => { const k = await karta(mg, STRZ); return k?.id !== przed && k; }, 10000);
  await kosci(mg, []);
  if (!k) throw new Error("brak karty ataku Strzelca");
  const linie = k.k.atak.cele.map(c => [c.nazwa, c.linia ?? null]);
  R.ok("karta: Wróg 2 na linii strzału, Wróg główny", linie[0]?.[0] === W && !linie[0][1] && linie[1]?.[0] === W2 && linie[1][1] === "przestrzal", linie);
  await klik(mg, k.id, `[data-akcja=obrona][data-cel="1"]`);
  const po = await az(async () => mg.evaluate(id => !!game.messages.get(id).flags["tales-of-eleora"].karta.atak.cele[1]?.obrona, k.id), 8000);
  R.ok("Wróg 2 odpowiedział „Na linii strzału”", po);
  await czekaj(800);
  R.ok("Wróg 2 (linia strzału) nadal ma Rozproszenie", await maRozpr(W2), await stan(mg, W2));
  // Dla porównania: główny cel bez obrony traci znacznik.
  await klik(mg, k.id, `[data-akcja=obrona][data-cel="0"][data-reakcja=brak]`);
  await az(async () => mg.evaluate(id => !!game.messages.get(id).flags["tales-of-eleora"].karta.atak.cele[0]?.obrona, k.id), 8000);
  R.ok("główny cel po obronie „brak” traci Rozproszenie (kontrola)", await az(async () => !(await maRozpr(W)), 6000), await stan(mg, W));
  R.ok("Wróg 2 nadal ma Rozproszenie po obronie głównego celu", await maRozpr(W2), await stan(mg, W2));
});

/* ---------- 5. System nakłada sam: Wiara i Arkana ---------- */

const BIEG = "Bieżący Wśród Błękitu";

/** Inwokacja i Bieżący Wśród Błękitu na zaznaczonego Wroga; zwraca wiadomość karty Wezwania i liczbę Wzmocnień. */
async function wezwanieNaWroga() {
  await kosci(mg, [6]);
  await modlitwa(mg, KAP, "Podstawowa Inwokacja");
  const od = await znacznik(mg);
  await modlitwa(mg, KAP, BIEG);
  await kosci(mg, []);
  const m = await czekajNa(mg, od, /inkantuje Wezwanie „Bieżący Wśród Błękitu”/);
  if (!m) throw new Error("brak karty Wezwania: " + JSON.stringify((await nowe(mg, od)).map(x => x.t)));
  return { m, razy: m.nak[0]?.razy ?? null };
}

await krok("System nakłada sam: Wezwanie Wiary trafia na cel z liczbą Wzmocnień", async () => {
  await pokaz(mg, POLE);
  await zeruj(mg, KAP, W);
  await zetony(mg, [{ n: KAP, r: 2, c: 2, d: 1 }, { n: W, r: 2, c: 5 }]);
  await nakladanie("samo");
  await celuj(mg, W);
  const { m, razy } = await wezwanieNaWroga();
  R.ok("karta Wezwania: efekt ze znacznikiem użycia, cel Wróg, Wzmocnienia z rzutu ≥ 1", m.nak[0]?.uzycie === true && m.nak[0].cele.includes(W) && razy >= 1, m.nak);
  const e = await az(async () => { const s = await stan(mg, W); return s.efekty.some(x => x.n === BIEG) && s; }, 8000);
  const suma = e ? sumaEfektu(e, BIEG, "bieganie") : null;
  R.ok(`Wróg dostał sam „${BIEG}”: Bieganie +${1 + (razy ?? 0)} (1 + Wzmocnienia ${razy})`, suma === 1 + razy, e?.efekty ?? await stan(mg, W));
  const pr = await przyciskiNakladania(mg, m.id);
  R.info(`przyciski na karcie: ${JSON.stringify(pr)}`);
  await nakladanie("recznie");
});

await krok("System nakłada sam: Wywołanie nie zastępuje mocniejszego efektu", async () => {
  await pokaz(mg, POLE);
  await zeruj(mg, KAP, W);
  await zetony(mg, [{ n: KAP, r: 2, c: 2, d: 1 }, { n: W, r: 2, c: 5 }]);
  await nakladanie("samo");
  await celuj(mg, W);
  const { razy } = await wezwanieNaWroga();
  const przed = await az(async () => { const s = await stan(mg, W); return s.efekty.some(x => x.n === BIEG) && s; }, 8000);
  if (!przed) throw new Error("Wezwanie nie nałożyło się samo, więc nie ma z czym porównać Wywołania");
  const mocny = sumaEfektu(przed, BIEG, "bieganie");
  await kosci(mg, [6]);
  const od = await znacznik(mg);
  await wywolanieApi(mg, KAP);
  await kosci(mg, []);
  const k = await czekajNa(mg, od, /zamyka Litanię Wywołaniem/);
  R.ok("karta Wywołania: efekty bez znacznika użycia (tylko z kliknięcia)", !!k && k.nak.length >= 1 && k.nak.every(d => !d.uzycie), k?.nak ?? (await nowe(mg, od)).map(x => x.t));
  await czekaj(2500);
  const po = await stan(mg, W);
  R.ok(`po Wywołaniu Wróg nadal ma Bieganie +${mocny} (Wzmocnienia ${razy}), jeden efekt`, sumaEfektu(po, BIEG, "bieganie") === mocny && po.efekty.filter(x => x.n === BIEG).length === 1, po.efekty);
  if (k) {
    const pr = await przyciskiNakladania(mg, k.id);
    R.ok("„Nałóż: T13 Wróg” na karcie Wywołania czeka na kliknięcie (bez ✓)", pr.some(b => b.t === `Nałóż: ${W}` && !b.off), pr);
  }
  await nakladanie("recznie");
});

await krok("System nakłada sam: formuła Arkanów nakłada nowe słowa, starych drugi raz nie", async () => {
  await pokaz(mg, POLE);
  await zeruj(mg, MAG, W);
  await zetony(mg, [{ n: MAG, r: 2, c: 2, d: 1 }, { n: W, r: 2, c: 5 }]);
  await nakladanie("samo");
  await celuj(mg, W);
  await mg.evaluate(([n, T]) => { const a = game.actors.getName(n); return a.setFlag(T, "formulaArkanow", a.items.getName("Formuła Mokoszy").id); }, [MAG, T]);
  await kosci(mg, [6]);
  const od0 = await znacznik(mg);
  const { trudnosc } = await slowoZOknem(mg, MAG, "Cięcie", 1);
  R.info(`Cięcie z 1 Wzmocnieniem, Trudność w oknie: ${trudnosc}`);
  await slowo(mg, MAG, "Na Siebie");
  await czekaj(800);
  R.ok("po Intencji i Alokacji jeszcze bez karty efektów i bez obrażeń", !(await nowe(mg, od0)).some(m => /Efekty słów/.test(m.t)) && (await stan(mg, W)).fiz === 0, (await stan(mg, W)).fiz);
  const s0 = await stan(mg, W);
  const od1 = await znacznik(mg);
  await slowo(mg, MAG, "Pocisk");
  const k1 = await czekajNa(mg, od1, /Efekty słów/);
  const c1 = k1?.nak.find(d => d.nazwa === "Cięcie");
  R.ok("pierwsza karta efektów: Cięcie z Wzmocnieniami 1 i znacznikiem użycia", c1?.razy === 1 && c1.uzycie === true, k1?.nak ?? (await nowe(mg, od1)).map(x => x.t));
  const oczek = Math.max(0, 3 - s0.pancerz);
  const s1 = await az(async () => { const s = await stan(mg, W); return s.fiz !== s0.fiz && s; }, 8000) || await stan(mg, W);
  R.ok(`Wróg dostał sam 2 + 1 (Wzmocnienie) Fizyczne${s0.pancerz ? ` minus Pancerz ${s0.pancerz}` : ""}`, s1.fiz - s0.fiz === oczek, { przed: s0.fiz, po: s1.fiz, pancerz: s0.pancerz });
  const od2 = await znacznik(mg);
  await slowo(mg, MAG, "Pocisk");
  const k2 = await czekajNa(mg, od2, /Efekty słów/);
  const c2 = k2?.nak.find(d => d.nazwa === "Cięcie");
  R.ok("druga karta efektów: Cięcie jest, ale bez znacznika użycia", !!c2 && !c2.uzycie, k2?.nak ?? (await nowe(mg, od2)).map(x => x.t));
  await czekaj(2500);
  const s2 = await stan(mg, W);
  R.ok("po drugiej karcie Wróg nie dostał obrażeń Cięcia drugi raz", s2.fiz === s1.fiz, { po1: s1.fiz, po2: s2.fiz });
  if (k2) {
    const pr = await przyciskiNakladania(mg, k2.id);
    R.ok("„Nałóż: T13 Wróg” przy starym słowie zostaje do kliknięcia", pr.some(b => b.t === `Nałóż: ${W}` && !b.off), pr);
  }
  await slowo(mg, MAG, "Zamknięcie");
  await kosci(mg, []);
  await nakladanie("recznie");
});

/* ---------- sprzątanie ---------- */

await krok("sprzątanie", async () => {
  await kosci(mg, []).catch(() => {});
  await mg.evaluate(async ([P, poprzednia, nazwy]) => {
    const s = poprzednia && game.scenes.get(poprzednia);
    if (s && canvas.scene?.id !== s.id) await s.view();
    for (const n of nazwy) for (const x of game.scenes.filter(x => x.name === n)) await x.delete();
    for (const a of game.actors.filter(a => a.name.startsWith(P))) await a.delete();
  }, [P, poprzedniaScena, [POLE, STOPY]]);
  if (ustawienieNakladania) await nakladanie(ustawienieNakladania);
  const zostalo = await mg.evaluate(P => game.actors.filter(a => a.name.startsWith(P)).length + game.scenes.filter(s => s.name.startsWith(P)).length, P);
  const ust = await mg.evaluate(T => game.settings.get(T, "nakladanieEfektow"), T);
  R.ok("posprzątane: bez aktorów i scen T13, ustawienie nakładania jak przed testem", zostalo === 0 && (!ustawienieNakladania || ust === ustawienieNakladania), { zostalo, ust, bylo: ustawienieNakladania });
});

R.ok("bez błędów w konsoli", bezSzumu(mg.bledy).length === 0, bezSzumu(mg.bledy).slice(0, 6));
R.podsumuj();
console.log(`Kroki: ${kroki.filter(k => k[1]).length}/${kroki.length} zaliczone`);
console.log("koniec");
await b.close(); process.exit(0);
