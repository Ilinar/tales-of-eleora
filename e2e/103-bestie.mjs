// Bestiariusz (POSTEPY.md: „Bestie”, „Cały Bestiariusz”, „Bestiariusz (tego automat jeszcze nie sprawdzał)”, docs/BESTIE-STAN.md):
// przegląd całego kompendium (foldery, karty, ikony), przyciski akcji bestii z kosztem i „Nałóż”, dymek czatu,
// premie z cech (Obrona, Zręczność, Percepcja), warunki celu (Krwawi, bestia, Celowanie), Ciemność, Atak Dziobem,
// Zamaszysty Atak i Schwytanie z samych Przebić, premia Leśnego Kamuflażu.
// Konto: Gamemaster. Własna scena „T8B Scena” i aktorzy z prefiksem „T8B ”; na końcu Arena znowu aktywna.
// Uruchomienie: node 103-bestie.mjs [wyrażenie: tylko kroki o pasującej nazwie; „przygotuj” trzeba dopasować też]
import { przegladarka, zaloguj, Raport, kosci, arkusz, OUT, czekaj, az, li, klik, cel, zKompendium, rzut, T } from "./pom.mjs";
import * as P from "./t8-pomoc.mjs";

const R = new Raport(), b = await przegladarka(), mg = await zaloguj(b, "Gamemaster");
const krok = async (n, f) => {
  if (process.argv[2] && !new RegExp(process.argv[2]).test(n)) return;
  console.log(`— ${n}`);
  try { await f(); } catch (e) {
    R.ok(n, false, e.message.slice(0, 400));
    const plik = n.replace(/[^\p{L}\d]+/gu, "-").slice(0, 40);
    await mg.screenshot({ path: OUT + `103-${plik}.png` }).catch(() => {});
    await P.zamknijTesty(mg);
  }
};

const SC = "T8B Scena";
const WILK = "T8B Wilk", WARG = "T8B Warg", CHART = "T8B Chart", KRUK = "T8B Kruk", GRYF = "T8B Gryf", LEW = "T8B Lew";
const BAZ = "T8B Bazyliszek", PIES = "T8B Pies", DAMO = "T8B Damokosz", KOLCZ = "T8B Kolczeń", UTOP = "T8B Utopiec", ZWINNY = "T8B Zwinny";
const CEL1 = "T8B Cel 1", CEL2 = "T8B Cel 2", CEL3 = "T8B Cel 3", SREBRNY = "T8B Srebrnooki";
const BESTIE = [[WILK, "Wilk"], [WARG, "Warg"], [CHART, "Chart Luborski"], [KRUK, "Kruk"], [GRYF, "Gryf"], [LEW, "Lew"], [BAZ, "Bazyliszek"],
  [PIES, "Pies"], [DAMO, "Damokosz"], [KOLCZ, "Kolczeń Leśny"], [UTOP, "Utopiec"], [ZWINNY, "Wilk"]];
const WSZYSCY = [...BESTIE.map(x => x[0]), CEL1, CEL2, CEL3, SREBRNY];

const otworzAtak = (aktor, bron = null) => mg.evaluate(([n, b]) => { const a = game.actors.getName(n); game.eleora.atak.atakuj(a, b ? a.items.getName(b) : null); }, [aktor, bron]);
const otworzTest = (aktor, um) => mg.evaluate(([n, u]) => { game.eleora.testy.testUmiejetnosci(game.actors.getName(n), u); }, [aktor, um]);
/** Okno ataku (albo testu) z f(): odczyt i zamknięcie bez rzutu. */
const odczyt = async f => { await f(); const o = await P.oknoTestu(mg); const r = await P.odczytOkna(o); await P.zamknijTesty(mg); return r; };
const uuidZetonu = n => mg.evaluate(([SC, n]) => { const t = game.scenes.getName(SC).tokens.find(t => t.name === n); return { token: t.uuid, aktor: t.actor.uuid }; }, [SC, n]);
const zaznaczone = w => !!w?.aktywne;

// ---------- przygotowanie ----------
await krok("przygotuj: scena, bestie i cele T8B", async () => {
  await P.scena(mg, [mg], SC);
  await P.usunAktorow(mg, "T8B ", SC);
  await mg.evaluate(T => game.settings.set(T, "nakladanieEfektow", "recznie"), T);
  for (const [nowa, nazwa] of BESTIE) await P.zBestiariusza(mg, nazwa, nowa);
  for (const n of [CEL1, CEL2, CEL3]) await P.nowyAktor(mg, n, "bn");
  await P.nowyAktor(mg, SREBRNY, "postac");
  const srebrnooki = await zKompendium(mg, "atuty", "Srebrnooki");
  if (!srebrnooki) throw new Error("brak atutu „Srebrnooki” w kompendium atuty");
  delete srebrnooki._id;
  await mg.evaluate(async ([n, o]) => { await game.actors.getName(n).createEmbeddedDocuments("Item", [o], { eleoraBezPytan: true }); }, [SREBRNY, srebrnooki]);
  // Żadna bestia z Księgi nie ma kości do Zręczności z cechy, więc test dokłada własną cechę.
  await mg.evaluate(async n => { await game.actors.getName(n).createEmbeddedDocuments("Item", [{ name: "T8B Zwinne Łapy", type: "cecha",
    system: { rodzaj: "bojowa", efekty: [{ rodzaj: "pula", cel: "zrecznosc", wartosc: 1, zawsze: true }] } }]); }, ZWINNY);
  // Lew i Bazyliszek stoją na tym samym polu, a trzy cele obok nich (w tym po skosie).
  await P.zetony(mg, [mg], SC, [[LEW, 3, 3], [BAZ, 3, 3], [CEL1, 4, 2], [CEL2, 4, 3], [CEL3, 4, 4],
    [WILK, 1, 7], [WARG, 2, 7], [CHART, 3, 7], [KRUK, 4, 7], [GRYF, 5, 7], [PIES, 6, 7], [DAMO, 7, 7], [KOLCZ, 8, 7], [UTOP, 9, 7],
    [ZWINNY, 10, 7], [SREBRNY, 11, 7]]);
  const ile = await mg.evaluate(() => game.actors.filter(a => a.name.startsWith("T8B ")).length);
  R.ok("przygotowanie: 16 aktorów T8B i żetony na scenie T8B", ile === 16, ile);
});

// ---------- przegląd kompendium ----------
await krok("kompendium Bestiariusz: foldery grup, karty bez błędów i ikony", async () => {
  const dane = await mg.evaluate(async CORE => {
    const p = game.packs.get(`${CORE}.bestiariusz`);
    const docs = await p.getDocuments();
    return docs.map(d => ({ id: d.id, nazwa: d.name, folder: d.folder?.name ?? null, img: d.img ?? "", zeton: d.prototypeToken?.texture?.src ?? "",
      przedmioty: d.items.map(i => ({ nazwa: i.name, img: i.img ?? "" })) }));
  }, P.CORE);
  const OCZEK = { Gady: 11, Psowate: 8, Kotowate: 4, Ptaki: 9, Robactwo: 4, Naznaczeni: 3, Hybrydy: 3, "Odmieńce": 1 };
  R.ok("kompendium ma 43 bestie", dane.length === 43, dane.length);
  const bezFolderu = dane.filter(d => !d.folder).map(d => d.nazwa);
  R.ok("każda bestia leży w folderze grupy", bezFolderu.length === 0, bezFolderu);
  const zlyFolder = dane.filter(d => d.folder && !(d.folder in OCZEK)).map(d => `${d.nazwa}: ${d.folder}`);
  R.ok("foldery to tylko grupy Księgi Bestii (Gady, Psowate, Kotowate, Ptaki, Robactwo, Naznaczeni, Hybrydy, Odmieńce)", zlyFolder.length === 0, zlyFolder);
  const liczby = Object.fromEntries(Object.keys(OCZEK).map(k => [k, dane.filter(d => d.folder === k).length]));
  R.ok("liczba bestii w każdej grupie zgadza się z plikami treści", Object.keys(OCZEK).every(k => liczby[k] === OCZEK[k]), liczby);
  R.ok("Wilk leży w folderze Psowate", dane.find(d => d.nazwa === "Wilk")?.folder === "Psowate", dane.find(d => d.nazwa === "Wilk"));

  // Każda karta otwiera się i zamyka bez błędu w konsoli.
  const zleKarty = [];
  for (const d of dane) {
    const przed = mg.bledy.length;
    const ok = await mg.evaluate(async ([CORE, id]) => {
      const doc = await game.packs.get(`${CORE}.bestiariusz`).getDocument(id);
      await doc.sheet.render({ force: true });
      for (let i = 0; i < 50 && !doc.sheet.rendered; i++) await new Promise(r => setTimeout(r, 100));
      const ok = !!doc.sheet.element?.querySelector(".karta-bestii");
      await doc.sheet.close();
      return ok;
    }, [P.CORE, d.id]).catch(e => `wyjątek: ${e.message.slice(0, 120)}`);
    if (ok !== true || mg.bledy.length > przed) zleKarty.push({ bestia: d.nazwa, karta: ok, bledy: mg.bledy.slice(przed, przed + 2) });
  }
  R.ok(`wszystkie ${dane.length} karty bestii otwierają się bez błędów w konsoli`, zleKarty.length === 0, zleKarty.slice(0, 8));

  // Ikony: portret, żeton i ikony cech każdej bestii (zapytanie HEAD do serwera).
  const mapa = new Map();
  const dodajIkone = (src, kto) => { if (!mapa.has(src)) mapa.set(src, []); mapa.get(src).push(kto); };
  for (const d of dane) {
    dodajIkone(d.img, `${d.nazwa} (portret)`);
    if (d.zeton) dodajIkone(d.zeton, `${d.nazwa} (żeton)`);
    for (const i of d.przedmioty) dodajIkone(i.img, `${d.nazwa}: ${i.nazwa}`);
  }
  const brak = await mg.evaluate(async lista => {
    const wynik = [];
    for (const [src, kto] of lista) {
      if (!src) { wynik.push({ src: "(pusto)", kto }); continue; }
      try { const r = await fetch(new URL(src, location.origin + "/"), { method: "HEAD" }); if (!r.ok) wynik.push({ src, status: r.status, kto }); }
      catch (e) { wynik.push({ src, status: "błąd sieci", kto }); }
    }
    return wynik;
  }, [...mapa.entries()]);
  R.info(`sprawdzonych ikon: ${mapa.size}`);
  for (const x of brak) R.info(`brak ikony ${x.src} (${x.status ?? "pusto"}): ${x.kto.join(", ")}`);
  R.ok("każda ikona bestii, żetonu i cechy istnieje na serwerze", brak.length === 0, brak.map(x => `${x.src}: ${x.kto.slice(0, 3).join(", ")}`).slice(0, 10));
  const domyslne = dane.filter(d => d.img === "icons/svg/mystery-man.svg").map(d => d.nazwa);
  R.info(`bestie z domyślnym portretem (bez własnej ikony): ${domyslne.join(", ") || "brak"}`);
  await P.zamknijOkna(mg);
});

// ---------- przyciski akcji bestii ----------
await krok("akcje bestii: przycisk z kosztem zużywa Akcję albo Reakcję i daje „Nałóż”", async () => {
  await P.czyscAktorow(mg, WSZYSCY);
  // [bestia, akcja, znak kosztu, podpowiedź kosztu, zużywa (A/R), stan po „Nałóż”, nazwa efektu na celu]
  const PROBY = [
    [WILK, "Schwytanie", "R", "reakcja", "R", "unieruchomienie", "Schwytanie"],
    [WARG, "Rozszarpanie", "A", "akcja Interakcji", "A", "krwawienie", null],
    [DAMO, "Oplątanie", "R", "reakcja", "R", "unieruchomienie", "Oplątanie"],
    [UTOP, "Chwyt", "R", "reakcja", "R", "unieruchomienie", "Chwyt Utopca"]
  ];
  for (const [bestia, akcja, znak, podp, zuzywa, stan, efekt] of PROBY) {
    await P.czyscAktorow(mg, [bestia, CEL1]);
    await P.bezCelow(mg); await cel(mg, CEL1);
    const k = await arkusz(mg, bestia);
    const przycisk = P.przyciskBestii(mg, k, akcja);
    if (!await przycisk.count()) { R.ok(`${bestia}: „${akcja}” ma przycisk`, false, await k.locator(".lista-przedmiotow li .nazwa").allInnerTexts()); continue; }
    const z = (await przycisk.locator("span.koszt").innerText()).trim(), t = await przycisk.getAttribute("data-tooltip");
    const klasa = await przycisk.locator("span.koszt").getAttribute("class");
    R.ok(`${bestia}: „${akcja}” ma przycisk z kosztem „${znak}” (${podp})`, z === znak && t === podp && klasa.includes(`koszt-${podp.startsWith("reakcja") ? "reakcja" : "akcja"}`), { z, t, klasa });
    const przed = await P.stanAktora(mg, bestia);
    const id = await P.nowaWiadomosc(mg, () => przycisk.click());
    const po = await az(async () => { const s = await P.stanAktora(mg, bestia); return s[zuzywa] === przed[zuzywa] - 1 && s; }) || await P.stanAktora(mg, bestia);
    R.ok(`${bestia}: „${akcja}” zużywa ${zuzywa === "R" ? "Reakcję" : "Akcję"}`, po[zuzywa] === przed[zuzywa] - 1 && po[zuzywa === "R" ? "A" : "R"] === przed[zuzywa === "R" ? "A" : "R"], { przed: [przed.A, przed.R], po: [po.A, po.R] });
    const naloz = P.nakladanie(mg, id, CEL1);
    const jest = await az(async () => await naloz.count() === 1);
    R.ok(`${bestia}: karta „${akcja}” w czacie ma przycisk „Nałóż: ${CEL1}”`, !!jest, await li(mg, id).innerText().catch(() => ""));
    if (!jest) continue;
    await naloz.click();
    const s = await az(async () => { const s = await P.stanAktora(mg, CEL1); return s.stany[stan] > 0 && s; }) || await P.stanAktora(mg, CEL1);
    R.ok(`${bestia}: „Nałóż” daje celowi stan ${stan}${efekt ? ` i efekt „${efekt}”` : ""}`, s.stany[stan] > 0 && (!efekt || s.efekty.includes(efekt)), { stany: s.stany, efekty: s.efekty });
    await P.zamknijOkna(mg);
  }
  await P.czyscAktorow(mg, [CEL1]);
});

await krok("akcja Ataku bestii otwiera okno ataku (Rozszarpanie Wilka)", async () => {
  await P.czyscAktorow(mg, [WILK]); await P.bezCelow(mg); await cel(mg, CEL1);
  const k = await arkusz(mg, WILK);
  const przycisk = P.przyciskBestii(mg, k, "Rozszarpanie");
  R.ok("Rozszarpanie Wilka ma przycisk „A” (akcja Ataku)", (await przycisk.locator("span.koszt").innerText()).trim() === "A" && await przycisk.getAttribute("data-tooltip") === "akcja Ataku");
  await przycisk.click();
  const o = await P.oknoTestu(mg); const r = await P.odczytOkna(o); await P.zamknijTesty(mg);
  R.ok("okno ataku „Rozszarpanie: Atak naturalny”", r.tytul === "Rozszarpanie: Atak naturalny", r.tytul);
  const s = await P.stanAktora(mg, WILK);
  R.ok("zamknięte okno ataku nie zabiera Akcji", s.A === 2, s.A);
  await P.zamknijOkna(mg);
});

await krok("dymek czatu cechy: Tropienie Wilka idzie do czatu z opisem", async () => {
  const k = await arkusz(mg, WILK);
  const id = await P.nowaWiadomosc(mg, () => P.cechaBestii(mg, k, "Tropienie").locator("a[data-action=itemPostuj]").click());
  const t = await az(async () => { const t = await li(mg, id).innerText().catch(() => ""); return /Tropienie/.test(t) && t; }) || await li(mg, id).innerText().catch(() => "");
  R.ok("wiadomość ma nazwę „Tropienie” i opis „3 kostki premii do testów Percepcji”", /Tropienie/.test(t) && /3 kostki premii/.test(t), t.slice(0, 200));
  await P.zamknijOkna(mg);
});

// ---------- premie z cech ----------
await krok("Potężne Łuski Damokosza: Pancerz 2 sam, Obrona 4, a z „Obrona z Potężnych Łusek” 6", async () => {
  const k = await arkusz(mg, DAMO);
  const pokaz = async () => ({ obrona: (await k.locator(".statystyki-bestii a[data-akcja=rzutObrony]").innerText()).trim(),
    pancerz: (await k.locator(".statystyki-bestii .statystyka").filter({ has: mg.locator("input[name='system.pancerz.mod']") }).locator(".duza").innerText()).trim() });
  let s = await P.stanAktora(mg, DAMO), w = await pokaz();
  R.ok("dane: Pancerz 2 i Obrona 4", s.pancerz === 2 && s.obrona === 4, { pancerz: s.pancerz, obrona: s.obrona });
  R.ok("karta: Obrona „4”, Pancerz / Odporność „2 / 0”", w.obrona === "4" && w.pancerz === "2 / 0", w);
  const przel = P.cechaBestii(mg, k, "Potężne Łuski").locator("a.sytuacja-atutu");
  R.ok("przy cesze jest przełącznik „Obrona z Potężnych Łusek”", (await przel.innerText()).trim() === "Obrona z Potężnych Łusek", await przel.innerText().catch(() => ""));
  await przel.click();
  s = await az(async () => { const s = await P.stanAktora(mg, DAMO); return s.obrona === 6 && s; }) || await P.stanAktora(mg, DAMO);
  await czekaj(400); w = await pokaz();
  R.ok("po zaznaczeniu: Obrona 6 w danych i na karcie, Pancerz dalej 2", s.obrona === 6 && w.obrona === "6" && s.pancerz === 2, { s: [s.obrona, s.pancerz], w });
  await k.locator(".statystyki-bestii").screenshot({ path: OUT + "103-damokosz.png" }).catch(() => {});
  await P.cechaBestii(mg, k, "Potężne Łuski").locator("a.sytuacja-atutu").click();
  s = await az(async () => { const s = await P.stanAktora(mg, DAMO); return s.obrona === 4 && s; }) || await P.stanAktora(mg, DAMO);
  R.ok("po odznaczeniu znowu Obrona 4", s.obrona === 4, s.obrona);
  await P.zamknijOkna(mg);
});

await krok("Zręczność bestii: kość z cechy do Zręczności trafia do ataku", async () => {
  await P.bezCelow(mg);
  const z = await odczyt(() => otworzAtak(ZWINNY)), zw = await odczyt(() => otworzAtak(WILK));
  const wz = P.wiersz(z, "T8B Zwinne Łapy");
  R.ok("atak bestii ma pozycję „Zręczność” (Atak = Siła + Zręczność)", !!P.wiersz(zw, "Zręczność"), zw.wiersze.map(x => x.nazwa));
  R.ok("zaznaczona pozycja „T8B Zwinne Łapy” +1", zaznaczone(wz) && wz.wartosc === 1, wz ?? z.wiersze);
  R.ok("pula ataku jest o 1 większa niż u zwykłego Wilka", z.suma === zw.suma + 1, { zwinny: z.suma, wilk: zw.suma });
});

await krok("Tropienie Wilka: +3 do Percepcji do zaznaczenia; Nocny Łowca: Ciemność 0", async () => {
  await P.bezCelow(mg);
  const r = await odczyt(() => otworzTest(WILK, "percepcja"));
  const tr = P.wiersz(r, "Tropienie (podążanie śladem)"), c = P.wiersz(r, "Ciemność");
  R.ok("Percepcja: niezaznaczona premia „Tropienie (podążanie śladem)” +3", tr && !tr.aktywne && tr.wartosc === 3, tr ?? r.wiersze);
  R.ok("Percepcja: „Ciemność” 0 z opisem „Nocny Łowca”", c?.wartosc === 0 && /Nocny Łowca/.test(c.opis), c ?? r.wiersze);
  const a = await odczyt(() => otworzAtak(WILK));
  const ca = P.wiersz(a, "Ciemność");
  R.ok("atak Wilka: „Ciemność” 0 z opisem „Nocny Łowca”", ca?.wartosc === 0 && /Nocny Łowca/.test(ca.opis), ca ?? a.wiersze);
});

await krok("Srebrnooki: Ciemność −1 zamiast −2 w ataku i Percepcji", async () => {
  await P.bezCelow(mg);
  const a = await odczyt(() => otworzAtak(SREBRNY)), p = await odczyt(() => otworzTest(SREBRNY, "percepcja")), bez = await odczyt(() => otworzAtak(CEL1));
  const ca = P.wiersz(a, "Ciemność"), cp = P.wiersz(p, "Ciemność"), cb = P.wiersz(bez, "Ciemność");
  R.ok("bez atutu (T8B Cel 1): „Ciemność” −2", cb?.wartosc === -2, cb ?? bez.wiersze);
  R.ok("Srebrnooki w ataku: „Ciemność” −1 z opisem „Srebrnooki”", ca?.wartosc === -1 && /Srebrnooki/.test(ca.opis), ca ?? a.wiersze);
  R.ok("Srebrnooki w Percepcji: „Ciemność” −1 z opisem „Srebrnooki”", cp?.wartosc === -1 && /Srebrnooki/.test(cp.opis), cp ?? p.wiersze);
});

// ---------- warunki celu ----------
await krok("Łaknienie Krwi Warga: zaznaczone, gdy cel Krwawi, a bez Krwawienia nie", async () => {
  await P.czyscAktorow(mg, [WARG, CEL1]); await P.bezCelow(mg); await cel(mg, CEL1);
  await mg.evaluate(n => game.actors.getName(n).ustawStan("krwawienie", 1), CEL1);
  await az(async () => (await P.stanAktora(mg, CEL1)).stany.krwawienie > 0);
  const z = P.wiersz(await odczyt(() => otworzAtak(WARG)), "Łaknienie Krwi");
  await mg.evaluate(n => game.actors.getName(n).ustawStan("krwawienie", 0), CEL1);
  await az(async () => !(await P.stanAktora(mg, CEL1)).stany.krwawienie);
  const bez = P.wiersz(await odczyt(() => otworzAtak(WARG)), "Łaknienie Krwi");
  R.ok("cel Krwawi: „Łaknienie Krwi” +1 zaznaczone", zaznaczone(z) && z.wartosc === 1, z);
  R.ok("cel bez Krwawienia: „Łaknienie Krwi” jest, ale niezaznaczone", bez && !bez.aktywne, bez);
});

await krok("Polowanie Charta: zaznaczone przeciw bestii, przeciw człowiekowi nie", async () => {
  await P.bezCelow(mg); await cel(mg, WILK);
  const z = P.wiersz(await odczyt(() => otworzAtak(CHART)), "Polowanie");
  await P.bezCelow(mg); await cel(mg, CEL1);
  const bez = P.wiersz(await odczyt(() => otworzAtak(CHART)), "Polowanie");
  R.ok("cel to bestia (T8B Wilk): „Polowanie” +2 zaznaczone", zaznaczone(z) && z.wartosc === 2, z);
  R.ok("cel to BN (T8B Cel 1): „Polowanie” niezaznaczone", bez && !bez.aktywne, bez);
});

await krok("Kruczy Spryt Kruka: zaznaczony, gdy Kruk celuje w cel", async () => {
  await P.czyscAktorow(mg, [KRUK]); await P.bezCelow(mg); await cel(mg, CEL1);
  const u = await uuidZetonu(CEL1);
  await mg.evaluate(([n, u]) => game.actors.getName(n).update({ "system.walka.cele": [{ token: u.token, aktor: u.aktor, nazwa: "T8B Cel 1", img: "", poziom: 1, oznaczenie: false, precyzja: 0 }] }), [KRUK, u]);
  const r = await odczyt(() => otworzAtak(KRUK)); const z = P.wiersz(r, "Kruczy Spryt");
  await P.czyscAktorow(mg, [KRUK]);
  const bez = P.wiersz(await odczyt(() => otworzAtak(KRUK)), "Kruczy Spryt");
  R.ok("Kruk z Celowaniem na celu: „Kruczy Spryt” zaznaczony (+1 obrażenie)", zaznaczone(z), z ?? r.wiersze);
  R.ok("Kruk bez Celowania: „Kruczy Spryt” niezaznaczony", bez && !bez.aktywne, bez);
});

// ---------- akcje ataku bestii ----------
await krok("Atak Dziobem Gryfa: przycisk otwiera atak z przebiciem Pancerza +1, zwykły atak go nie ma", async () => {
  await P.czyscAktorow(mg, [GRYF]); await P.bezCelow(mg); await cel(mg, CEL1);
  const k = await arkusz(mg, GRYF);
  await P.przyciskBestii(mg, k, "Atak Dziobem").click();
  const o = await P.oknoTestu(mg); const r = await P.odczytOkna(o); await P.zamknijTesty(mg);
  const w = P.wiersz(r, "Atak Dziobem");
  R.ok("okno „Atak Dziobem: Atak naturalny”", r.tytul === "Atak Dziobem: Atak naturalny", r.tytul);
  R.ok("pozycja „Atak Dziobem” zaznaczona, opis „przebicie Pancerza +1”", zaznaczone(w) && /przebicie Pancerza \+1/.test(w.opis), w ?? r.wiersze);
  await k.locator(".statystyki-bestii a[data-action=atak]").click();
  const o2 = await P.oknoTestu(mg); const r2 = await P.odczytOkna(o2); await P.zamknijTesty(mg);
  R.ok("zwykły atak z bloku: okno „Atak: Atak naturalny” bez pozycji „Atak Dziobem”", r2.tytul === "Atak: Atak naturalny" && !P.wiersz(r2, "Atak Dziobem"), { tytul: r2.tytul, wiersze: r2.wiersze.map(x => x.nazwa) });
  await P.zamknijOkna(mg);
});

for (const BESTIA of [LEW, BAZ]) {
  await krok(`Zamaszysty Atak (${BESTIA}): 3 cele bez ostrzeżenia, bez kary obrażeń, obrażenia Obuchowe`, async () => {
    await P.czyscAktorow(mg, [BESTIA, CEL1, CEL2, CEL3]); await P.bezCelow(mg); await cel(mg, CEL1, CEL2, CEL3);
    const k = await arkusz(mg, BESTIA);
    const przycisk = P.przyciskBestii(mg, k, "Zamaszysty Atak");
    R.ok(`${BESTIA}: przycisk „Zamaszysty Atak” z kosztem „A”`, (await przycisk.locator("span.koszt").innerText()).trim() === "A");
    await kosci(mg, [6]);
    const karta = await rzut(mg, BESTIA, () => przycisk.click(), async okno => {
      const r = await P.odczytOkna(okno);
      R.ok(`${BESTIA}: okno „Zamaszysty Atak: Atak naturalny” bez ostrzeżenia`, r.tytul === "Zamaszysty Atak: Atak naturalny" && !r.uwaga, { tytul: r.tytul, uwaga: r.uwaga });
      R.ok(`${BESTIA}: brak pozycji „Zamaszysty Atak: 2 obrażenia mniej”`, !P.wiersz(r, "Zamaszysty Atak: 2 obrażenia mniej"), r.wiersze.map(x => x.nazwa));
      const ob = r.wiersze.find(x => x.nazwa === "Zamaszysty Atak" && /Obuchowe/.test(x.opis));
      R.ok(`${BESTIA}: zaznaczona pozycja „Zamaszysty Atak” z opisem „→ Obuchowe”`, zaznaczone(ob), r.wiersze);
    });
    await kosci(mg, []);
    R.ok(`${BESTIA}: karta ataku ma 3 cele`, karta?.k?.atak?.cele?.length === 3, karta?.k?.atak?.cele?.length);
    const s = await az(async () => { const s = await P.stanAktora(mg, BESTIA); return s.A === 1 && s; }) || await P.stanAktora(mg, BESTIA);
    R.ok(`${BESTIA}: atak zużył jedną Akcję`, s.A === 1, s.A);
    for (const i of [0, 1, 2]) {
      await li(mg, karta.id).waitFor();
      await klik(mg, karta.id, `[data-akcja=obrona][data-cel='${i}'][data-reakcja=brak]`);
      await az(async () => (await P.wynikKarty(mg, karta.id, i)).obrona);
    }
    const wyniki = []; for (const i of [0, 1, 2]) wyniki.push(await P.wynikKarty(mg, karta.id, i));
    R.ok(`${BESTIA}: wszystkie trzy cele dostają obrażenia Obuchowe`, wyniki.every(w => w.wynik?.obrazenia?.[0]?.typ === "obuchowe"), wyniki.map(w => w.wynik?.obrazenia?.[0]));
    R.ok(`${BESTIA}: atak bez kary do obrażeń`, !(wyniki[0].efekty.premiaObrazen < 0), wyniki[0].efekty);
    await P.zamknijOkna(mg);
  });
}

await krok("Schwytanie Psa: obrażenia tylko z Przebić, pozycja „Schwytanie”, po trafieniu „Nałóż”", async () => {
  await P.czyscAktorow(mg, [PIES, CEL1]); await P.bezCelow(mg); await cel(mg, CEL1);
  const k = await arkusz(mg, PIES);
  const przycisk = P.przyciskBestii(mg, k, "Schwytanie");
  await kosci(mg, [6]);
  const karta = await rzut(mg, PIES, () => przycisk.click(), async okno => {
    const r = await P.odczytOkna(okno); const w = P.wiersz(r, "Schwytanie");
    R.ok("okno „Schwytanie: Atak naturalny”", r.tytul === "Schwytanie: Atak naturalny", r.tytul);
    R.ok("zaznaczona pozycja „Schwytanie” z opisem „obrażenia broni 0, zostają Przebicia”", zaznaczone(w) && /obrażenia broni 0, zostają Przebicia/.test(w.opis), w ?? r.wiersze);
  });
  await kosci(mg, []);
  await li(mg, karta.id).waitFor(); await klik(mg, karta.id, "[data-akcja=obrona][data-cel='0'][data-reakcja=brak]");
  const w = await az(async () => { const w = await P.wynikKarty(mg, karta.id); return w.obrona && w.wynik && w; });
  const o = w?.wynik?.obrazenia?.[0];
  R.ok("karta zeruje obrażenia broni", w?.efekty?.zerujBron === true, w?.efekty);
  R.ok("obrażenia przed Pancerzem równe liczbie Przebić (większej od 0)", w?.wynik?.przebicie > 0 && o?.surowe === w.wynik.przebicie, { przebicie: w?.wynik?.przebicie, o });
  const naloz = P.nakladanie(mg, karta.id, CEL1);
  const jest = await az(async () => await naloz.count() === 1);
  R.ok("po trafieniu karta ma „Nałóż: T8B Cel 1”", !!jest);
  if (jest) {
    await naloz.click();
    R.ok("„Nałóż” daje Unieruchomienie", !!await az(async () => (await P.stanAktora(mg, CEL1)).stany.unieruchomienie > 0));
  }
  await P.zamknijOkna(mg); await P.czyscAktorow(mg, [CEL1]);
});

await krok("Kolczeń Leśny: premia „Leśny Kamuflaż (w lesie albo w zaroślach)” do Ukrywania", async () => {
  await P.bezCelow(mg);
  const r = await odczyt(() => otworzTest(KOLCZ, "ukrywanie"));
  const w = P.wiersz(r, "Leśny Kamuflaż (w lesie albo w zaroślach)");
  R.ok("test Ukrywania: niezaznaczona premia „Leśny Kamuflaż (w lesie albo w zaroślach)” +3", w && !w.aktywne && w.wartosc === 3, w ?? r.wiersze);
});

R.ok("bez błędów w konsoli", mg.bledy.length === 0, mg.bledy.slice(0, 8));
await P.zamknijOkna(mg);
await P.wrocNaArene(mg);
R.podsumuj(); await b.close(); process.exit(0);
