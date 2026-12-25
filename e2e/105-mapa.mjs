// Mapa: flanka, sąsiedztwo, Osaczenie, zasięg broni białej, ukryte żetony, duży żeton, siatka kwadratowa, heksy,
// scena bez siatki i scena z polem 2 m; ataki na kilka celów (Młyniec, Szpica, Przeszywające Pchnięcie, Nacięcie,
// Na Przestrzał) i „Rzuć” przy preparatach. Konto: Gamemaster. Własne sceny „T8M …” (pokazywane tylko tej stronie),
// własne postacie z przedrostkiem „T8M ”. Uruchomienie: node 105-mapa.mjs [wyrażenie z nazwą kroku]
import { przegladarka, zaloguj, Raport, kosci, arkusz, OUT, czekaj, az, eq, karta, kartaId, rzut, li, klik, akt, T, MOD } from "./pom.mjs";
import { scena, pokaz, zetony, bezCelow, postac, bestia, zaloz, czytajOkno, wiersz, okno, zamknij, atakBronia, oknoObrony, zdolnosc, zamknijOkna, zrzut } from "./pomoc-105-106.mjs";

const R = new Raport(), b = await przegladarka(), mg = await zaloguj(b, "Gamemaster");
const LIMIT_KROKU = 60000;
/** Krok z limitem czasu: po przekroczeniu zgłasza błąd, a krok() zamyka okna (to zwalnia czekające wywołania) i idzie dalej. */
const zLimitem = (f, ms = LIMIT_KROKU) => { let t; return Promise.race([f(), new Promise((_, nie) => { t = setTimeout(() => nie(new Error(`krok przekroczył ${ms / 1000} s`)), ms); })]).finally(() => clearTimeout(t)); };
/** Błędy konsoli bez szumu przeglądarki bez dźwięku (AudioContext). */
const bezSzumu = l => l.filter(x => !/AudioContext encountered an error/.test(x));
const krok = async (n, f) => {
  if (process.argv[2] && !new RegExp(process.argv[2]).test(n) && n !== "przygotuj") return;
  console.log(`— ${n}`);
  try { await zLimitem(f); } catch (e) { R.ok(n, false, e.message.slice(0, 400)); await zrzut(mg, "105-" + n.replace(/[^\wąćęłńóśźż]+/gi, "-").slice(0, 40)); }
  await zamknijOkna(mg).catch(() => {});
};

const P = "T8M ";
const A = P + "Atakujący", S = P + "Sojusznik", SL = P + "Łucznik", D = P + "Obrońca", O = P + "Ogr";
const W = P + "Wróg", W2 = P + "Wróg 2", W3 = P + "Wróg 3", W4 = P + "Wróg 4";
const BER = P + "Berserker", GW = P + "Gwardzista", EL = P + "Elear", TR = P + "Truciciel", ST = P + "Strzelec", AL = P + "Alchemik";
const WB = P + "Treser", PIES = P + "Pies";
const KW = P + "kwadraty", HX = P + "heksy", BS = P + "bez siatki", M2 = P + "pole 2 m";

/** Cele w podanej kolejności (pierwszy = główny przy Na Przestrzał, Szpicy, Przeszywającym Pchnięciu). */
const cele = (...nazwy) => mg.evaluate(n => {
  for (const t of [...game.user.targets]) t.setTarget(false, { releaseOthers: false });
  for (const x of n) canvas.tokens.placeables.find(t => t.name === x)?.setTarget(true, { releaseOthers: false });
  return [...game.user.targets].map(t => t.name);
}, nazwy);
/** Okno ataku bronią postaci (otwiera i czyta; zamyka, gdy zamknijPo). */
const oknoAtaku = async (aktor, bron, zamknijPo = true) => {
  const { o, dane } = await okno(mg, () => atakBronia(mg, aktor, bron));
  if (zamknijPo) await zamknij(o);
  return { o, dane };
};
/** Okno ataku z pozycji listy akcji (Młyniec, Szpica…). */
const oknoZdolnosci = async (aktor, nazwa) => {
  const { o, dane } = await okno(mg, () => zdolnosc(mg, aktor, nazwa));
  await zamknij(o);
  return dane;
};
const flanki = d => ({ flanka: wiersz(d, "Flanka"), pol: wiersz(d, "Pół flanka") });
const L = s => s.replace(/\s+/g, " ").trim();
const reakcje = (...n) => mg.evaluate(n => Promise.all(n.map(x => game.actors.getName(x).update({ "system.reakcje.wartosc": 1, "system.akcje.wartosc": 2 }))), n);

let poprzedniaScena = null;

await krok("przygotuj", async () => {
  poprzedniaScena = await mg.evaluate(() => canvas.scene?.id ?? null);
  await postac(mg, A, { bronie: ["Miecz", "Halabarda", "Łuk Długi"] });
  await postac(mg, S, { bronie: ["Miecz"] });
  await postac(mg, SL, { bronie: ["Łuk Długi"] });
  for (const n of [W, W2, W3, W4, O, D]) await postac(mg, n, { bronie: ["Miecz"] });
  await postac(mg, BER, { bronie: ["Miecz"], archetyp: "Wojownik", typ: "Berserker", poziom: 5 });
  await postac(mg, GW, { bronie: ["Halabarda"], archetyp: "Wojownik", typ: "Gwardzista", poziom: 5 });
  await postac(mg, EL, { bronie: ["Miecz", "Lanca"], archetyp: "Kawalerzysta", typ: "Elear", poziom: 8 });
  await postac(mg, TR, { bronie: ["Sztylet"], archetyp: "Alchemik", typ: "Truciciel", poziom: 5 });
  await postac(mg, ST, { bronie: ["Łuk Długi"], archetyp: "Strzelec", typ: "Łowca", poziom: 8 });
  await postac(mg, AL, { receptury: [{ n: "Ognista Oliwa", ilosc: 2 }, { n: "Mikstura Lecząca", ilosc: 1 }] });
  await postac(mg, WB, { bronie: ["Miecz"], archetyp: "Władca Bestii", typ: "Treser", poziom: 7 });
  const pies = await bestia(mg, "Pies", PIES);
  await mg.evaluate(([n, id]) => game.actors.getName(n).update({ "system.towarzysze": [`Actor.${id}`] }), [WB, pies]);
  const skrypty = await mg.evaluate(n => Object.fromEntries(n.map(x => [x, (game.actors.getName(x).system.skrypty ?? []).map(s => s.skrypt)])), [BER, GW, EL, TR, ST, WB]);
  R.ok("postacie z typami mają skrypty zdolności (Młyniec, Szpica, Przeszywające Pchnięcie, Nacięcie, Na Przestrzał, Zwierzęca Flanka)",
    skrypty[BER].includes("mlyniec") && skrypty[GW].includes("szpica") && skrypty[EL].includes("przeszywajacePchniecie")
    && skrypty[TR].includes("naciecie") && skrypty[ST].includes("naPrzestrzal") && skrypty[WB].includes("zwierzecaFlanka"), skrypty);
  await scena(mg, HX, { type: 2 });
  await scena(mg, BS, { type: 0 });
  await scena(mg, M2, { type: 1, distance: 2 });
  await scena(mg, KW, { type: 1 });
  R.ok("cztery sceny testu istnieją", await mg.evaluate(n => n.every(x => game.scenes.getName(x)), [KW, HX, BS, M2]));
});

// ---------- Siatka kwadratowa ----------
await krok("kwadraty: Pełna Flanka z mapy", async () => {
  await pokaz(mg, KW); await zaloz(mg, A, "Miecz");
  await zetony(mg, [{ n: A, r: 5, c: 5, d: 1 }, { n: W, r: 5, c: 6 }, { n: S, r: 5, c: 7, d: 1 }]);
  await cele(W); const { dane } = await oknoAtaku(A, "Miecz"); const f = flanki(dane);
  R.ok("sojusznik naprzeciw: „Flanka” zaznaczona sama, opis „z mapy: T8M Sojusznik”", f.flanka?.on && f.flanka.opis === `z mapy: ${S}` && !f.pol?.on, f);
  R.ok("cel obok: bez ostrzeżenia o zasięgu", !/poza zasięgiem/.test(dane.uwaga), dane.uwaga);
});

await krok("kwadraty: Półflanka z mapy", async () => {
  await pokaz(mg, KW); await zaloz(mg, A, "Miecz");
  await zetony(mg, [{ n: A, r: 5, c: 5, d: 1 }, { n: W, r: 5, c: 6 }, { n: S, r: 4, c: 7, d: 1 }]);
  await cele(W); const f = flanki((await oknoAtaku(A, "Miecz")).dane);
  R.ok("sojusznik na skos za celem: „Pół flanka” zaznaczona, „Flanka” nie", f.pol?.on && f.pol.opis === `z mapy: ${S}` && !f.flanka?.on, f);
});

await krok("kwadraty: sojusznik obok celu, ale z boku", async () => {
  await pokaz(mg, KW); await zaloz(mg, A, "Miecz");
  await zetony(mg, [{ n: A, r: 5, c: 5, d: 1 }, { n: W, r: 5, c: 6 }, { n: S, r: 4, c: 6, d: 1 }]);
  await cele(W); const f = flanki((await oknoAtaku(A, "Miecz")).dane);
  R.ok("sojusznik nad celem (z boku): żadna flanka nie jest zaznaczona", f.flanka && f.pol && !f.flanka.on && !f.pol.on, f);
});

await krok("kwadraty: Pełna Flanka po skosie", async () => {
  await pokaz(mg, KW); await zaloz(mg, A, "Miecz");
  await zetony(mg, [{ n: A, r: 4, c: 5, d: 1 }, { n: W, r: 5, c: 6 }, { n: S, r: 6, c: 7, d: 1 }]);
  await cele(W); const f = flanki((await oknoAtaku(A, "Miecz")).dane);
  R.ok("atakujący i sojusznik na przeciwnych rogach celu: „Flanka” zaznaczona", f.flanka?.on && !f.pol?.on, f);
});

await krok("kwadraty: sojusznik bez broni białej i ukryty nie flankują", async () => {
  await pokaz(mg, KW); await zaloz(mg, A, "Miecz");
  await zetony(mg, [{ n: A, r: 5, c: 5, d: 1 }, { n: W, r: 5, c: 6 }, { n: SL, r: 5, c: 7, d: 1 }]);
  await cele(W); let f = flanki((await oknoAtaku(A, "Miecz")).dane);
  R.ok("sojusznik z samym łukiem naprzeciw: bez flanki", f.flanka && !f.flanka.on && !f.pol.on, f);
  await zetony(mg, [{ n: A, r: 5, c: 5, d: 1 }, { n: W, r: 5, c: 6 }, { n: S, r: 5, c: 7, d: 1, ukryty: true }]);
  await cele(W); f = flanki((await oknoAtaku(A, "Miecz")).dane);
  R.ok("sojusznik ukryty przez MG naprzeciw: bez flanki", f.flanka && !f.flanka.on && !f.pol.on, f);
});

await krok("kwadraty: odznaczanie flanki", async () => {
  await pokaz(mg, KW); await zaloz(mg, A, "Miecz");
  await zetony(mg, [{ n: A, r: 5, c: 5, d: 1 }, { n: W, r: 5, c: 6 }, { n: S, r: 5, c: 7, d: 1 }]);
  await cele(W); await kosci(mg, [6]);
  const przed = (await karta(mg, A))?.id;
  const { o, dane } = await oknoAtaku(A, "Miecz", false);
  const iF = dane.wiersze.findIndex(w => w.n === "Flanka"), iP = dane.wiersze.findIndex(w => w.n === "Pół flanka");
  const wartosc = Number(dane.wiersze[iF]?.v);
  await o.locator(`input[name=w${iP}a]`).click();
  const poPol = await czytajOkno(o);
  R.ok("zaznaczenie „Pół flanka” odznacza „Flanka” (wykluczają się)", poPol.wiersze[iP].on && !poPol.wiersze[iF].on, poPol.wiersze.filter(w => /lanka/.test(w.n)));
  await o.locator(`input[name=w${iP}a]`).click();
  const bez = await czytajOkno(o);
  R.ok("po odznaczeniu obu pula spada o wartość Flanki", !bez.wiersze[iF].on && !bez.wiersze[iP].on && bez.suma === dane.suma - wartosc, { przed: dane.suma, po: bez.suma, wartosc });
  await o.locator("button[data-action=ok]").click();
  const k = await az(async () => { const k = await karta(mg, A); return k?.id !== przed && k; });
  const nazwy = (k?.k.wiersze ?? []).map(w => w.nazwa);
  R.ok("karta ataku nie ma pozycji flanki", !!k && !nazwy.some(n => /lanka/.test(n)), nazwy);
  await kosci(mg, []);
});

await krok("kwadraty: Drzewcowa, zasięg broni białej, łuk obok", async () => {
  await pokaz(mg, KW); await zaloz(mg, A, "Halabarda");
  await zetony(mg, [{ n: A, r: 5, c: 5, d: 1 }, { n: W, r: 5, c: 6 }]);
  await cele(W); let d = (await oknoAtaku(A, "Halabarda")).dane; let dz = wiersz(d, "Drzewcowa: cel na sąsiednim polu");
  R.ok("Halabarda na cel obok: „Drzewcowa: cel na sąsiednim polu” zaznaczona, opis „z mapy”", dz?.on && dz.opis === "z mapy", dz);
  await zetony(mg, [{ n: A, r: 5, c: 5, d: 1 }, { n: W, r: 5, c: 7 }]);
  await cele(W); d = (await oknoAtaku(A, "Halabarda")).dane; dz = wiersz(d, "Drzewcowa: cel na sąsiednim polu");
  R.ok("Halabarda na cel 2 pola dalej: bez kary Drzewcowej i bez ostrzeżenia o zasięgu", dz && !dz.on && !/poza zasięgiem/.test(d.uwaga), { dz, uwaga: d.uwaga });
  await zaloz(mg, A, "Miecz");
  await cele(W); d = (await oknoAtaku(A, "Miecz")).dane;
  R.ok("Miecz na cel 2 pola dalej: ostrzeżenie „(zasięg 1 m, odległość 2 m)”",
    d.uwaga.includes(`${W} stoi poza zasięgiem twojej broni (zasięg 1 m, odległość 2 m).`), d.uwaga);
  await zaloz(mg, A, "Łuk Długi");
  await zetony(mg, [{ n: A, r: 5, c: 5, d: 1 }, { n: W, r: 5, c: 6 }]);
  await cele(W); d = (await oknoAtaku(A, "Łuk Długi")).dane;
  R.ok("łuk na cel obok: ostrzeżenie o ataku dystansowym na sąsiada", d.uwaga.includes(`${W} stoi obok ciebie, a ataku dystansowego nie wykonuje się na sąsiadującą postać.`), d.uwaga);
  await zaloz(mg, A, "Miecz");
});

await krok("kwadraty: Osaczenie w oknie obrony", async () => {
  await pokaz(mg, KW);
  const wokol = [{ n: W, r: 4, c: 5 }, { n: W2, r: 6, c: 5 }, { n: W3, r: 5, c: 4 }];
  await zetony(mg, [{ n: D, r: 5, c: 5, d: 1 }, ...wokol, { n: W4, r: 5, c: 6 }]);
  let d = (await okno(mg, () => oknoObrony(mg, D))); await zamknij(d.o); let os = wiersz(d.dane, "Osaczenie");
  R.ok("4 przeciwników obok: „Osaczenie” −2 zaznaczone, opis „z mapy: przeciwnicy obok: 4”", os?.on && os.v === "-2" && os.opis === "z mapy: przeciwnicy obok: 4", os);
  await zetony(mg, [{ n: D, r: 5, c: 5, d: 1 }, ...wokol, { n: W4, r: 5, c: 8 }]);
  d = await okno(mg, () => oknoObrony(mg, D)); await zamknij(d.o);
  R.ok("3 przeciwników obok: bez Osaczenia", !wiersz(d.dane, "Osaczenie"), d.dane.wiersze.map(w => w.n));
  await zetony(mg, [{ n: D, r: 5, c: 5, d: 1 }, ...wokol, { n: W4, r: 5, c: 6, ukryty: true }]);
  d = await okno(mg, () => oknoObrony(mg, D)); await zamknij(d.o);
  R.ok("czwarty przeciwnik ukryty przez MG: bez Osaczenia", !wiersz(d.dane, "Osaczenie"), d.dane.wiersze.map(w => w.n));
  await zetony(mg, [{ n: D, r: 5, c: 5, d: 1 }, ...wokol, { n: W4, r: 5, c: 6, d: 0 }]);
  d = await okno(mg, () => oknoObrony(mg, D)); await zamknij(d.o);
  R.ok("czwarty żeton neutralny: bez Osaczenia", !wiersz(d.dane, "Osaczenie"), d.dane.wiersze.map(w => w.n));
});

await krok("kwadraty: duży żeton 2×2", async () => {
  await pokaz(mg, KW); await zaloz(mg, A, "Miecz");
  // Ogr zajmuje kolumny 6–7 i rzędy 5–6; atakujący stoi na wprost jego lewego boku (rząd 5).
  await zetony(mg, [{ n: A, r: 5, c: 5, d: 1 }, { n: O, r: 5, c: 6, w: 2, h: 2 }, { n: S, r: 5, c: 8, d: 1 }]);
  await cele(O); let f = flanki((await oknoAtaku(A, "Miecz")).dane);
  R.ok("sojusznik na wprost za dużym celem (ten sam rząd): „Flanka”", f.flanka?.on && f.flanka.opis === `z mapy: ${S}`, f);
  await zetony(mg, [{ n: A, r: 5, c: 5, d: 1 }, { n: O, r: 5, c: 6, w: 2, h: 2 }, { n: S, r: 6, c: 8, d: 1 }]);
  await cele(O); f = flanki((await oknoAtaku(A, "Miecz")).dane);
  R.ok("sojusznik za dużym celem rząd niżej: „Pół flanka”", f.pol?.on && !f.flanka?.on, f);
  await zetony(mg, [{ n: A, r: 5, c: 4, d: 1 }, { n: O, r: 5, c: 6, w: 2, h: 2 }]);
  await cele(O); let d = (await oknoAtaku(A, "Miecz")).dane;
  R.ok("Miecz na duży cel 2 pola dalej: ostrzeżenie o zasięgu (odległość 2 m)", d.uwaga.includes(`${O} stoi poza zasięgiem twojej broni (zasięg 1 m, odległość 2 m).`), d.uwaga);
  await zaloz(mg, A, "Halabarda");
  await cele(O); d = (await oknoAtaku(A, "Halabarda")).dane;
  R.ok("Halabarda na ten sam cel: bez ostrzeżenia", !/poza zasięgiem/.test(d.uwaga), d.uwaga);
  await zaloz(mg, A, "Miecz");
});

await krok("kwadraty: Zwierzęca Flanka (Treser, towarzysz obok celu)", async () => {
  await pokaz(mg, KW);
  await zetony(mg, [{ n: WB, r: 5, c: 5, d: 1 }, { n: W, r: 5, c: 6 }, { n: PIES, r: 4, c: 6, d: 1 }]);
  await cele(W); let f = flanki((await oknoAtaku(WB, "Miecz")).dane);
  R.ok("połączony żeton towarzysza obok celu (z boku): „Flanka” z opisem Zwierzęcej Flanki", f.flanka?.on && /Zwierzęca Flanka/.test(f.flanka.opis), f);
  await zetony(mg, [{ n: WB, r: 5, c: 5, d: 1 }, { n: W, r: 5, c: 6 }, { n: PIES, r: 4, c: 6, d: 1, bezPolaczenia: true }]);
  await cele(W); f = flanki((await oknoAtaku(WB, "Miecz")).dane);
  // Kod celowo nie uznaje żetonu niepołączonego za towarzysza (rules/towarzysze.mjs → uuidSwiata); POSTEPY prosi to sprawdzić.
  R.info(`żeton towarzysza NIEpołączony z kartą: Flanka ${f.flanka?.on ? "zaznaczona" : "niezaznaczona"} (${f.flanka?.opis ?? ""}) — do oceny przez ludzi`);
});

// ---------- Heksy ----------
await krok("heksy: flanka i zasięg", async () => {
  await pokaz(mg, HX); await zaloz(mg, A, "Miecz");
  // Pola wokół celu według kąta przy celu między atakującym a sojusznikiem: 180° Pełna, 120° Pół, 60° żadna.
  const g = await mg.evaluate(() => {
    const G = canvas.grid, C = { i: 5, j: 5 }, sr = o => G.getCenterPoint(o), c = sr(C);
    const sas = G.getAdjacentOffsets(C), A = sas[0], a = sr(A);
    const kat = o => { const p = sr(o), v1 = [a.x - c.x, a.y - c.y], v2 = [p.x - c.x, p.y - c.y];
      return Math.acos((v1[0] * v2[0] + v1[1] * v2[1]) / Math.hypot(...v1) / Math.hypot(...v2)) * 180 / Math.PI; };
    const dalej = G.getAdjacentOffsets(A).map(o => ({ o, d: Math.hypot(sr(o).x - c.x, sr(o).y - c.y) })).sort((x, y) => y.d - x.d)[0].o;
    return { C, A, pelna: sas.find(o => kat(o) > 170), pol: sas.find(o => Math.abs(kat(o) - 120) < 5), brak: sas.find(o => Math.abs(kat(o) - 60) < 5), dalej, typ: G.type };
  });
  const z = (n, o, d = -1) => ({ n, r: o.i, c: o.j, d });
  R.ok("scena heksów ma siatkę heksagonalną", g.typ >= 2, g);
  for (const [opis, pole, oczek] of [["naprzeciw (180°)", g.pelna, "pelna"], ["o jedno pole obok naprzeciwka (120°)", g.pol, "pol"], ["przy atakującym (60°)", g.brak, null]]) {
    await zetony(mg, [z(A, g.A, 1), z(W, g.C), z(S, pole, 1)]);
    await cele(W); const f = flanki((await oknoAtaku(A, "Miecz")).dane);
    const jest = f.flanka?.on ? "pelna" : f.pol?.on ? "pol" : null;
    R.ok(`heksy: sojusznik ${opis} → ${oczek === "pelna" ? "Flanka" : oczek === "pol" ? "Pół flanka" : "bez flanki"}`, jest === oczek, f);
  }
  await zetony(mg, [z(A, g.dalej, 1), z(W, g.C)]);
  await cele(W); const d = (await oknoAtaku(A, "Miecz")).dane;
  R.ok("heksy: Miecz na cel 2 pola dalej: ostrzeżenie (odległość 2 m)", d.uwaga.includes(`${W} stoi poza zasięgiem twojej broni (zasięg 1 m, odległość 2 m).`), d.uwaga);
});

// ---------- Bez siatki ----------
await krok("bez siatki: flanka i zasięg", async () => {
  await pokaz(mg, BS); await zaloz(mg, A, "Miecz");
  const cel = { n: W, x: 1000, y: 1000 }, at = { n: A, x: 900, y: 1000, d: 1 };
  for (const [opis, s, oczek] of [["naprzeciw", { x: 1100, y: 1000 }, "pelna"], ["pod kątem 135°", { x: 1070, y: 930 }, "pol"], ["pod kątem 90°", { x: 1000, y: 900 }, null]]) {
    await zetony(mg, [at, cel, { n: S, ...s, d: 1 }]);
    await cele(W); const f = flanki((await oknoAtaku(A, "Miecz")).dane);
    const jest = f.flanka?.on ? "pelna" : f.pol?.on ? "pol" : null;
    R.ok(`bez siatki: sojusznik ${opis} → ${oczek === "pelna" ? "Flanka" : oczek === "pol" ? "Pół flanka" : "bez flanki"}`, jest === oczek, f);
  }
  await zetony(mg, [{ n: A, x: 800, y: 1000, d: 1 }, cel]);
  await cele(W); let d = (await oknoAtaku(A, "Miecz")).dane;
  R.ok("bez siatki: Miecz z 2 pól: ostrzeżenie (odległość 2 m)", d.uwaga.includes(`${W} stoi poza zasięgiem twojej broni (zasięg 1 m, odległość 2 m).`), d.uwaga);
  await zetony(mg, [{ n: A, x: 850, y: 1000, d: 1 }, cel]);
  await cele(W); d = (await oknoAtaku(A, "Miecz")).dane;
  R.ok("bez siatki: Miecz z 1,5 pola: bez ostrzeżenia (zapas pół pola)", !/poza zasięgiem/.test(d.uwaga), d.uwaga);
});

// ---------- Pole 2 m ----------
await krok("pole 2 m: zasięg w metrach sceny", async () => {
  await pokaz(mg, M2); await zaloz(mg, A, "Halabarda");
  await zetony(mg, [{ n: A, r: 5, c: 5, d: 1 }, { n: W, r: 5, c: 7 }]);
  await cele(W); let d = (await oknoAtaku(A, "Halabarda")).dane;
  R.ok("pole 2 m: Halabarda na cel 2 pola dalej: ostrzeżenie „(zasięg 2 m, odległość 4 m)”", d.uwaga.includes(`${W} stoi poza zasięgiem twojej broni (zasięg 2 m, odległość 4 m).`), d.uwaga);
  await zaloz(mg, A, "Miecz");
  await zetony(mg, [{ n: A, r: 5, c: 5, d: 1 }, { n: W, r: 5, c: 6 }]);
  await cele(W); d = (await oknoAtaku(A, "Miecz")).dane;
  R.ok("pole 2 m: Miecz na sąsiada: bez ostrzeżenia (sąsiad zawsze w zasięgu)", !/poza zasięgiem/.test(d.uwaga), d.uwaga);
  // Scena w stopach: 1 pole = 1 m.
  await mg.evaluate(async () => { await canvas.scene.update({ "grid.units": "ft", "grid.distance": 5 }); });
  await mg.waitForFunction(() => canvas.ready && canvas.grid.units === "ft", null, { timeout: 15000 }); await czekaj(800);
  await mg.waitForFunction(() => canvas.tokens.placeables.length === 2, null, { timeout: 15000 });
  await zetony(mg, [{ n: A, r: 5, c: 5, d: 1 }, { n: W, r: 5, c: 7 }]);
  await zaloz(mg, A, "Halabarda");
  await cele(W); d = (await oknoAtaku(A, "Halabarda")).dane;
  R.ok("scena w stopach (5 ft): Halabarda na 2 pola: bez ostrzeżenia (1 pole = 1 m)", !/poza zasięgiem/.test(d.uwaga), d.uwaga);
  await zaloz(mg, A, "Miecz");
  await cele(W); d = (await oknoAtaku(A, "Miecz")).dane;
  R.ok("scena w stopach: Miecz na 2 pola: „(zasięg 1 m, odległość 2 m)”", d.uwaga.includes("(zasięg 1 m, odległość 2 m)"), d.uwaga);
  await mg.evaluate(async () => { await canvas.scene.update({ "grid.units": "m", "grid.distance": 2 }); });
  await mg.waitForFunction(() => canvas.ready && canvas.grid.units === "m", null, { timeout: 15000 }).catch(() => {});
});

// ---------- Ataki na kilka celów ----------
await krok("Młyniec: cel poza zasięgiem i niewskazany sojusznik", async () => {
  await pokaz(mg, KW);
  await zetony(mg, [{ n: BER, r: 5, c: 5, d: 1 }, { n: W, r: 5, c: 6 }, { n: W2, r: 5, c: 8 }, { n: S, r: 4, c: 5, d: 1 }]);
  await cele(W, W2); const d = await oknoZdolnosci(BER, "Młyniec");
  R.ok("tytuł okna „Młyniec: Miecz”", d.tytul === "Młyniec: Miecz", d.tytul);
  R.ok("ostrzeżenie: Wróg 2 poza zasięgiem (odległość 3 m)", d.uwaga.includes(`${W2} stoi poza zasięgiem twojej broni (zasięg 1 m, odległość 3 m).`), d.uwaga);
  R.ok("podpowiedź: atak obejmuje też sojusznika obok", d.uwaga.includes(`Młyniec: atak obejmuje też ${S}. Wskaż ich (klawisz T), jeśli mają być celami.`), d.uwaga);
  R.ok("bez ostrzeżenia o zbyt wielu celach", !/Zaznaczone cele:/.test(d.uwaga), d.uwaga);
});

await krok("Szpica: linia od atakującego przez pierwszy cel", async () => {
  await pokaz(mg, KW);
  await zetony(mg, [{ n: GW, r: 5, c: 5, d: 1 }, { n: W, r: 5, c: 6 }, { n: W2, r: 5, c: 7 }, { n: W3, r: 6, c: 6 }, { n: S, r: 4, c: 6, d: 1 }]);
  await cele(W, W3); const d = await oknoZdolnosci(GW, "Szpica");
  R.ok("ostrzeżenie: Wróg 3 nie stoi na linii", d.uwaga.includes(`Szpica: ${W3} nie stoi na linii od ciebie przez pierwszy wskazany cel.`), d.uwaga);
  R.ok("podpowiedź: na linii stoi jeszcze Wróg 2", d.uwaga.includes(`Szpica: atak obejmuje też ${W2}.`), d.uwaga);
  R.ok("sojusznik obok, ale poza linią, nie jest podpowiadany", !d.uwaga.includes(S), d.uwaga);
});

await krok("Przeszywające Pchnięcie: broń kawaleryjska i linia", async () => {
  await pokaz(mg, KW); await zaloz(mg, EL, "Miecz"); await reakcje(EL);
  await zetony(mg, [{ n: EL, r: 5, c: 5, d: 1 }, { n: W, r: 5, c: 6 }, { n: W2, r: 5, c: 7 }, { n: W3, r: 7, c: 5 }, { n: W4, r: 5, c: 8 }]);
  await cele(W); let d = await oknoZdolnosci(EL, "Przeszywające Pchnięcie");
  R.ok("z Mieczem: ostrzeżenie „ta reakcja wymaga broni kawaleryjskiej”", d.uwaga.includes("Przeszywające Pchnięcie: ta reakcja wymaga broni kawaleryjskiej."), d.uwaga);
  await zaloz(mg, EL, "Lanca");
  await cele(W, W3); d = await oknoZdolnosci(EL, "Przeszywające Pchnięcie");
  R.ok("z Lancą: bez ostrzeżenia o broni kawaleryjskiej", !/wymaga broni kawaleryjskiej/.test(d.uwaga), d.uwaga);
  R.ok("z Lancą: Wróg 3 poza linią", d.uwaga.includes(`Przeszywające Pchnięcie: ${W3} nie stoi na linii od ciebie przez pierwszy wskazany cel.`), d.uwaga);
  R.ok("z Lancą (3 m): podpowiedź Wróg 2 i Wróg 4 na linii", d.uwaga.includes(`Przeszywające Pchnięcie: atak obejmuje też ${W2}, ${W4}.`) || d.uwaga.includes(`Przeszywające Pchnięcie: atak obejmuje też ${W4}, ${W2}.`), d.uwaga);
  R.ok("tytuł okna mówi o reakcji z Lancą", d.tytul === "Przeszywające Pchnięcie: Lanca", d.tytul);
});

await krok("Nacięcie: Celowanie i sąsiedztwo celów", async () => {
  await pokaz(mg, KW); await zaloz(mg, TR, "Sztylet");
  await zetony(mg, [{ n: TR, r: 5, c: 5, d: 1 }, { n: W, r: 5, c: 6 }, { n: W3, r: 6, c: 6 }, { n: W2, r: 2, c: 9 }, { n: W4, r: 4, c: 5 }]);
  // Celowanie (1 znacznik) na Wrogu, Wrogu 3 i Wrogu 4; na Wrogu 2 brak.
  await mg.evaluate(async ([tr, n]) => {
    const wpis = x => { const t = canvas.tokens.placeables.find(t => t.name === x); return { token: t.document.uuid, aktor: t.actor.uuid, nazwa: x, img: t.document.texture.src, poziom: 1, oznaczenie: false, precyzja: 0 }; };
    await game.actors.getName(tr).update({ "system.walka.cele": n.map(wpis) });
  }, [TR, [W, W3, W4]]);
  await cele(W, W3, W2); const d = await oknoZdolnosci(TR, "Nacięcie");
  R.ok("ostrzeżenie: brak Celowania na Wrogu 2", d.uwaga.includes(`Nacięcie: nie masz znacznika Celowania na postaci ${W2}.`), d.uwaga);
  R.ok("ostrzeżenie: Wróg 2 nie stoi obok innego celu", d.uwaga.includes(`Nacięcie: ${W2} nie stoi obok żadnego innego celu.`), d.uwaga);
  R.ok("Wróg i Wróg 3 stoją obok siebie: bez tego ostrzeżenia", !d.uwaga.includes(`Nacięcie: ${W} nie stoi obok`) && !d.uwaga.includes(`Nacięcie: ${W3} nie stoi obok`), d.uwaga);
  R.ok("podpowiedź: niewskazany Wróg 4 z Celowaniem w zasięgu", d.uwaga.includes(`Nacięcie: atak obejmuje też ${W4}.`), d.uwaga);
});

await krok("Na Przestrzał: linia strzału i przycisk bez Reakcji", async () => {
  await pokaz(mg, KW); await reakcje(W, W2, W3, ST);
  await zetony(mg, [{ n: ST, r: 5, c: 2, d: 1 }, { n: W, r: 5, c: 8 }, { n: W2, r: 5, c: 5 }, { n: W3, r: 8, c: 5 }]);
  await mg.evaluate(n => { const b = game.actors.getName(n).items.getName("Łuk Długi"); return b.update({ "system.naladowanie": b.system.przeladowanie ?? 2 }).catch(() => {}); }, ST);
  await cele(W, W2, W3);
  const { o, dane } = await oknoAtaku(ST, "Łuk Długi", false);
  R.ok("okno: Wróg 3 nie stoi na linii strzału", dane.uwaga.includes(`${W3} nie stoi na linii strzału, więc jest atakowany zwykle.`), dane.uwaga);
  R.ok("okno: bez ostrzeżenia o zbyt wielu celach", !/Zaznaczone cele:/.test(dane.uwaga), dane.uwaga);
  const przed = (await karta(mg, ST))?.id; await kosci(mg, [6]);
  await o.locator("button[data-action=ok]").click();
  const k = await az(async () => { const k = await karta(mg, ST); return k?.id !== przed && k; });
  const linie = k.k.atak.cele.map(c => [c.nazwa, c.linia ?? null]);
  R.ok("karta: Wróg 2 na linii strzału, Wróg główny, Wróg 3 zwykle", linie[1]?.[1] === "przestrzal" && !linie[2]?.[1], linie);
  const przyc = await li(mg, k.id).locator(`[data-akcja=obrona][data-cel="1"]`).allInnerTexts();
  R.ok("przy Wrogu 2 jest tylko przycisk „Na linii strzału”", przyc.length === 1 && przyc[0].trim() === "Na linii strzału", przyc);
  const zwykle = await li(mg, k.id).locator(`[data-akcja=obrona][data-cel="2"]`).count();
  R.ok("Wróg 3 (poza linią) ma zwykłe przyciski obrony", zwykle >= 3, zwykle);
  await klik(mg, k.id, `[data-akcja=obrona][data-cel="1"]`);
  const po = await az(async () => { const x = await kartaId(mg, k.id); return x.k.atak.cele[1]?.obrona && x; });
  R.ok("po kliknięciu Wróg 2 ma obronę na karcie", !!po, po?.k.atak.cele[1]);
  R.ok("Wróg 2 nie stracił Reakcji", (await akt(mg, W2)).R === 1, await akt(mg, W2));
  await kosci(mg, []);
});

// ---------- „Rzuć” przy preparatach ----------
await krok("Rzuć: ikona bomby, atak Alchemią i rzut w miejsce", async () => {
  await pokaz(mg, KW); await reakcje(AL);
  await zetony(mg, [{ n: AL, r: 5, c: 5, d: 1 }, { n: W, r: 5, c: 9 }]);
  const a = await arkusz(mg, AL);
  await a.locator("[data-action=zakladka][data-zakladka=bitwa]").first().evaluate(e => e.click());
  await a.locator("[data-action=panelWalki][data-panel=alchemia]").first().evaluate(e => e.click()); await czekaj(600);
  const id = n => mg.evaluate(([a, n]) => game.actors.getName(a).items.getName(n).id, [AL, n]);
  const oliwa = await id("Ognista Oliwa"), mikstura = await id("Mikstura Lecząca");
  const bomba = n => a.locator(`.panel.alchemia li[data-item-id="${n}"] a[data-action=rzucPreparat]`);
  R.ok("Ognista Oliwa ma ikonę bomby, Mikstura Lecząca nie", await bomba(oliwa).count() === 1 && await bomba(mikstura).count() === 0, [await bomba(oliwa).count(), await bomba(mikstura).count()]);
  await cele(W);
  let w = await okno(mg, () => bomba(oliwa).evaluate(e => e.click()));
  R.ok("ze wskazanym celem: okno ataku „Rzut preparatem: Ognista Oliwa”", w.dane.tytul === "Rzut preparatem: Ognista Oliwa", w.dane.tytul);
  R.ok("okno ataku liczy Alchemię i Intelekt", w.dane.wiersze.some(x => /Alchemia/.test(x.n)) && w.dane.wiersze.some(x => /Intelekt/.test(x.n)), w.dane.wiersze.map(x => x.n));
  await zamknij(w.o);
  R.ok("zamknięte okno nie zużywa preparatu", (await mg.evaluate(([a, n]) => game.actors.getName(a).items.get(n).system.ilosc, [AL, oliwa])) === 2);
  await bezCelow(mg);
  const przed = await mg.evaluate(() => game.messages.size);
  await kosci(mg, [1]);
  w = await okno(mg, () => bomba(oliwa).evaluate(e => e.click()));
  R.ok("bez celu: test z Trudnością 4", w.dane.trudnosc === "4" && w.dane.tytul === "Ognista Oliwa", { t: w.dane.tytul, tr: w.dane.trudnosc });
  await w.o.locator("button[data-action=ok]").click();
  const tekst = await az(async () => mg.evaluate(n => game.messages.contents.slice(n).map(m => m.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()).find(t => /preparat spada/.test(t)), przed), 10000);
  R.ok("czat: „Ognista Oliwa: preparat spada 4 m dalej, w kierunku: północ (góra mapy) (1k8: 1).”", L(tekst ?? "").includes("Ognista Oliwa : preparat spada 4 m dalej, w kierunku: północ (góra mapy) (1k8: 1).") || L(tekst ?? "").includes("Ognista Oliwa: preparat spada 4 m dalej, w kierunku: północ (góra mapy) (1k8: 1)."), tekst);
  const s = await mg.evaluate(([a, n]) => { const x = game.actors.getName(a); return { A: x.system.akcje.wartosc, ilosc: x.items.get(n).system.ilosc }; }, [AL, oliwa]);
  R.ok("rzut w miejsce zużywa Akcję i jedną sztukę", s.A === 1 && s.ilosc === 1, s);
  await kosci(mg, []);
});

// Powrót do sceny sprzed testu (tryb wspólny używa tej samej strony w kolejnych zestawach).
await mg.evaluate(async id => { const s = (id && game.scenes.get(id)) || game.scenes.active; if (s && canvas.scene?.id !== s.id) await s.view(); }, poprzedniaScena).catch(() => {});
R.ok("bez błędów w konsoli", !bezSzumu(mg.bledy).length, bezSzumu(mg.bledy).slice(0, 5));
R.podsumuj(); await b.close(); process.exit(0);
