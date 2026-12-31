// Poprawki zasad według podręcznika (POSTEPY.md, „Poprawki zasad według podręcznika”): tarcze, Charyzmatyczna Obrona,
// Szpony, Ataki Okazyjne z atutów, Wyrwanie, zamiany umiejętności, Trening Magiczny, Lwia Brawura w kreatorze,
// Rozproszenie, Taniec Wiły, druga tura Królowej Kikimor, tabela ran (nogi), Maść z Zakrzypu.
// Konta: Gamemaster i Gracz. Własna scena „T8P Scena” i aktorzy z prefiksem „T8P ”; na końcu Arena znowu aktywna.
// Uruchomienie: node 102-poprawki.mjs [wyrażenie: tylko kroki o pasującej nazwie; „przygotuj” trzeba dopasować też]
import { przegladarka, zaloguj, Raport, zamknijWybor, kosci, arkusz, OUT, czekaj, az, kartaId, rzut, li, klik, cel, zKompendium, rzucWOknie, T, MOD } from "./pom.mjs";
import * as P from "./t8-pomoc.mjs";

const R = new Raport(), b = await przegladarka(), [mg, gr] = await Promise.all([zaloguj(b, "Gamemaster"), zaloguj(b, "Gracz")]);
const krok = async (n, f) => {
  if (process.argv[2] && !new RegExp(process.argv[2]).test(n)) return;
  console.log(`— ${n}`);
  try { await f(); } catch (e) {
    R.ok(n, false, e.message.slice(0, 400));
    const plik = n.replace(/[^\p{L}\d]+/gu, "-").slice(0, 40);
    await mg.screenshot({ path: OUT + `102-${plik}-mg.png` }).catch(() => {});
    await gr.screenshot({ path: OUT + `102-${plik}-gr.png` }).catch(() => {});
    await P.zamknijTesty(mg); await P.zamknijTesty(gr);
  }
};
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const SC = "T8P Scena";
const TARCZA = "T8P Tarcza", PALADYN = "T8P Paladyn", SZPONY = "T8P Szpony", OKAZJA = "T8P Okazja";
const WYRW = "T8P Wyrwanie", CEL = "T8P Cel", DAB = "T8P Dąb";
const SZL = "T8P Szlachcic", LEO = "T8P Leorianin", RZE = "T8P Rzeczniak", LEO2 = "T8P Leorianin Gotowy";
const GRYF = "T8P Gryf", ROZ = "T8P Rozproszony", WILA = "T8P Wiła", KROL = "T8P Królowa", RANNY = "T8P Ranny";

/** Przedmioty z kompendiów (obiekty bez _id); `zm`: zmiany w polach systemu. */
async function zKompendiow(lista) {
  const wynik = [];
  for (const [pack, nazwa, zm] of lista) {
    const o = await zKompendium(mg, pack, nazwa);
    if (!o) throw new Error(`brak „${nazwa}” w kompendium ${pack}`);
    delete o._id; o.system = { ...o.system, ...(zm ?? {}) };
    wynik.push(o);
  }
  return wynik;
}
/** Utwórz przedmioty na aktorze ze strony `p` (bez pytań z rozwoju postaci, chyba że `pytania`). */
const utworz = (p, aktor, obiekty, pytania = false) => p.evaluate(async ([n, o, pytania]) => {
  await game.actors.getName(n).createEmbeddedDocuments("Item", o, pytania ? {} : { eleoraBezPytan: true });
}, [aktor, obiekty, pytania]);
const umiejetnosci = (p, n, klucze) => p.evaluate(([n, k]) => Object.fromEntries(k.map(x => [x, game.actors.getName(n).system.umiejetnosci[x].poziom])), [n, klucze]);
const otworzAtak = (p, aktor, bron) => p.evaluate(([n, b]) => { const a = game.actors.getName(n); game.eleora.atak.atakuj(a, b ? a.items.getName(b) : null); }, [aktor, bron]);
const otworzObrone = (p, aktor, reakcja = "obrona") => p.evaluate(([n, r]) => { game.eleora.atak.rzutObrony(game.actors.getName(n), r); }, [aktor, reakcja]);

/** Walka na scenie zestawu z podanymi inicjatywami; po starcie zwraca [runda, kto ma turę]. */
const walka = ini => mg.evaluate(async ([SC, ini]) => {
  const s = game.scenes.getName(SC);
  for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete();
  const c = await Combat.create({ scene: s.id, active: true });
  await c.createEmbeddedDocuments("Combatant", Object.entries(ini).map(([n, v]) => {
    const t = s.tokens.find(t => t.name === n);
    return { tokenId: t.id, sceneId: s.id, actorId: t.actorId, initiative: v };
  }));
  await c.startCombat();
  return [c.round, c.combatant?.name];
}, [SC, ini]);
const tura = async () => { const r = await mg.evaluate(async () => { await game.combat.nextTurn(); return [game.combat.round, game.combat.combatant?.name]; }); await czekaj(1000); return r; };

// ---------- przygotowanie ----------
await krok("przygotuj: scena, aktorzy i przedmioty T8P", async () => {
  await P.scena(mg, [mg, gr], SC);
  await P.usunAktorow(mg, "T8P ", SC);
  await mg.evaluate(T => game.settings.set(T, "nakladanieEfektow", "recznie"), T);
  await P.nowyAktor(mg, TARCZA, "postac", "Gracz");
  await P.nowyAktor(mg, PALADYN, "postac", "Gracz", { atrybuty: { charyzma: { wartosc: 4, mod: 0 } }, zaslona: { uzyta: true } });
  await P.nowyAktor(mg, SZPONY, "postac", "Gracz");
  await P.nowyAktor(mg, OKAZJA, "postac", "Gracz");
  await P.nowyAktor(mg, WYRW, "postac", "Gracz");
  await P.nowyAktor(mg, CEL, "bn", null, { pancerz: { mod: 1 } });
  await P.nowyAktor(mg, DAB, "postac", "Gracz", { atrybuty: { sila: { wartosc: 4, mod: 0 }, zrecznosc: { wartosc: 2, mod: 0 } },
    umiejetnosci: { bronCiezka: { poziom: 1 }, bronLekka: { poziom: 2 }, walkaWrecz: { poziom: 3 } } });
  await P.nowyAktor(mg, SZL, "postac", "Gracz");
  await P.nowyAktor(mg, LEO, "postac", "Gracz");
  await P.nowyAktor(mg, RZE, "postac", "Gracz");
  await P.nowyAktor(mg, LEO2, "postac", "Gracz", { tworzenie: { zakonczone: true } });
  await P.nowyAktor(mg, ROZ, "postac", "Gracz");
  await P.nowyAktor(mg, RANNY, "postac", "Gracz");
  await P.zBestiariusza(mg, "Gryf", GRYF);
  await P.zBestiariusza(mg, "Wiła", WILA);
  await P.zBestiariusza(mg, "Królowa Kikimor", KROL);
  await utworz(mg, PALADYN, await zKompendiow([["atuty", "Charyzmatyczna Obrona"]]));
  await utworz(mg, SZPONY, await zKompendiow([["atuty", "Dotknięty Mgłą: Szpony"], ["atuty", "Pięściarz"], ["bron", "Kły"], ["bron", "Szczypce"],
    ["bron", "Niedźwiedzia Łapa"], ["bron", "Miecz"]]));
  await utworz(mg, OKAZJA, await zKompendiow([["bron", "Miecz", { zalozona: true }], ["atuty", "Kontra"], ["atuty", "Bum"], ["atuty", "Gotowy do Ataku"],
    ["atuty", "Szkoła Sowy"], ["atuty", "Dotknięty Mgłą: Kły"], ["atuty", "Morderczy Taniec"]]));
  await utworz(mg, WYRW, await zKompendiow([["bron", "Miecz", { zalozona: true }], ["atuty", "Wyrwanie"]]));
  await utworz(mg, DAB, await zKompendiow([["bron", "Szabla", { zalozona: true }], ["bron", "Pałasz", { zalozona: true }], ["bron", "Kastet", { zalozona: true }],
    ["atuty", "Szkoła Dębu"]]));
  await P.zetony(mg, [mg, gr], SC, [[WYRW, 2, 2], [CEL, 3, 2], [GRYF, 6, 2], [ROZ, 7, 2], [WILA, 6, 4], [KROL, 10, 6]]);
  const ile = await mg.evaluate(() => game.actors.filter(a => a.name.startsWith("T8P ")).length);
  R.ok("przygotowanie: 16 aktorów T8P i żetony na scenie T8P", ile === 16, ile);
});

// ---------- tarcze ----------
await krok("tarcze: Zasłona i Parowanie według podręcznika", async () => {
  const stan = () => mg.evaluate(n => { const s = game.actors.getName(n).system; return [s.zaslona.wartosc, s.parowanie.wartosc]; }, TARCZA);
  const bezTarcz = () => mg.evaluate(async n => { const a = game.actors.getName(n); await a.deleteEmbeddedDocuments("Item", a.items.filter(i => i.type === "tarcza").map(i => i.id)); }, TARCZA);
  await bezTarcz();
  const bez = await az(async () => { const s = await stan(); return s[0] === 1 && s[1] === 1 && s; }) || await stan();
  R.ok("bez tarczy: Zasłona 1 i Parowanie 1", bez[0] === 1 && bez[1] === 1, bez);
  for (const [nazwa, z, p] of [["Kałkan", 2, 2], ["Tarcza", 3, 3], ["Pawęż", 4, 4], ["Puklerz", 1, 3]]) {
    await bezTarcz(); await utworz(mg, TARCZA, await zKompendiow([["pancerze", nazwa]]));
    const s = await az(async () => { const s = await stan(); return s[0] === z && s[1] === p && s; }) || await stan();
    R.ok(`${nazwa}: Zasłona ${z} i Parowanie ${p}`, s[0] === z && s[1] === p, s);
  }
  // Karta pokazuje to samo (Puklerz jest ostatni).
  const k = await arkusz(gr, TARCZA); await k.locator("[data-action=zakladka][data-zakladka=bitwa]").click(); await czekaj(400);
  const zas = (await k.locator(".ramka.obrona .stat:has(input[name='system.zaslona.uzyta']) .wyliczone").first().innerText()).trim();
  const par = (await k.locator(".ramka.obrona .stat:has(button[data-reakcja=parowanie]) .wyliczone").first().innerText()).trim();
  await k.locator(".ramka.obrona").screenshot({ path: OUT + "102-tarcza.png" }).catch(() => {});
  R.ok("karta z Puklerzem: Zasłona 1, Parowanie 3", zas === "1" && par === "3", { zas, par });
  await P.zamknijOkna(gr);
});

await krok("tarcze: stara tarcza bez premii Parowania dostaje ją po wczytaniu", async () => {
  const fun = await mg.evaluate(async M => { const { migrujTarcze } = await import(M + "rules/pochodne.mjs");
    return [migrujTarcze({ zaslona: 3, parowanie: 0 }).parowanie, migrujTarcze({ zaslona: 1, parowanie: 3 }).parowanie, migrujTarcze({ zaslona: 0, parowanie: 0 }).parowanie]; }, MOD);
  R.ok("poprawka danych: Zasłona 3 i Parowanie 0 → Parowanie 3; Puklerz bez zmian; pusta tarcza bez zmian", fun[0] === 3 && fun[1] === 3 && fun[2] === 0, fun);
  await mg.evaluate(async n => { const a = game.actors.getName(n); await a.deleteEmbeddedDocuments("Item", a.items.filter(i => i.type === "tarcza").map(i => i.id));
    await a.createEmbeddedDocuments("Item", [{ name: "T8P Stara Tarcza", type: "tarcza", system: { zaslona: 3, parowanie: 3 } }]); }, TARCZA);
  // Zapis na serwerze jak sprzed poprawki: Parowanie 0.
  const zapis = await mg.evaluate(async n => { const i = game.actors.getName(n).items.getName("T8P Stara Tarcza"); await i.update({ "system.parowanie": 0 }); return i._source.system.parowanie; }, TARCZA);
  R.info(`po zapisie Parowania 0 przedmiot ma w pamięci: ${zapis}`);
  await gr.reload(); await gr.waitForFunction(() => window.game?.ready === true, null, { timeout: 90000 });
  await gr.evaluate(() => { ui.sidebar.expand?.(); ui.sidebar.changeTab?.("chat", "primary"); });
  await gr.waitForFunction(n => canvas.ready && canvas.scene?.name === n, SC, { timeout: 30000 });
  const po = await gr.evaluate(n => { const a = game.actors.getName(n); const i = a.items.getName("T8P Stara Tarcza"); return { tarcza: i.system.parowanie, postac: a.system.parowanie.wartosc }; }, TARCZA);
  R.ok("po wczytaniu świata stara tarcza (Zasłona 3) ma Parowanie 3 i postać Parowanie 3", po.tarcza === 3 && po.postac === 3, po);
});

await krok("Charyzmatyczna Obrona: z tarczą i bez tarczy ta sama pula", async () => {
  const pomiar = async () => {
    await otworzObrone(gr, PALADYN); const o = await P.oknoTestu(gr); const r = await P.odczytOkna(o); await P.zamknijTesty(gr); return r;
  };
  await utworz(mg, PALADYN, await zKompendiow([["pancerze", "Tarcza"]]));
  await az(async () => (await mg.evaluate(n => game.actors.getName(n).system.zaslona.wartosc, PALADYN)) === 3);
  const z = await pomiar();
  await mg.evaluate(async n => { const a = game.actors.getName(n); await a.deleteEmbeddedDocuments("Item", a.items.filter(i => i.type === "tarcza").map(i => i.id)); }, PALADYN);
  await az(async () => (await mg.evaluate(n => game.actors.getName(n).system.zaslona.wartosc, PALADYN)) === 1);
  const bez = await pomiar();
  const zZ = P.wiersz(z, "Zasłona"), zC = P.wiersz(z, "Charyzmatyczna Obrona"), bZ = P.wiersz(bez, "Zasłona"), bC = P.wiersz(bez, "Charyzmatyczna Obrona");
  R.ok("z Tarczą: Zasłona 3 i zaznaczona Charyzmatyczna Obrona +1", zZ?.wartosc === 3 && zC?.aktywne && zC?.wartosc === 1, { zZ, zC });
  R.ok("bez tarczy: Zasłona 1 i zaznaczona Charyzmatyczna Obrona +3", bZ?.wartosc === 1 && bC?.aktywne && bC?.wartosc === 3, { bZ, bC });
  R.ok("pula Obrony z Tarczą i bez tarczy jest taka sama", z.suma === bez.suma && Number.isFinite(z.suma), { z: z.suma, bez: bez.suma });
});

await krok("Szpony: +1 do pięści i części ciała, Pięściarz tylko do pięści", async () => {
  await P.bezCelow(gr);
  const wynik = {};
  for (const bron of [null, "Kły", "Szczypce", "Niedźwiedzia Łapa", "Miecz"]) {
    await otworzAtak(gr, SZPONY, bron); const o = await P.oknoTestu(gr); const r = await P.odczytOkna(o); await P.zamknijTesty(gr);
    wynik[bron ?? "pięści"] = { szpony: P.wiersz(r, "Dotknięty Mgłą: Szpony"), piesciarz: P.wiersz(r, "Pięściarz") };
  }
  const ma = w => !!w?.aktywne && /\+1 obrażenie/.test(w.opis);
  for (const n of ["pięści", "Kły", "Szczypce", "Niedźwiedzia Łapa"]) R.ok(`Szpony: ${n} mają zaznaczone „+1 obrażenie”`, ma(wynik[n].szpony), wynik[n]);
  R.ok("Szpony: Miecz nie ma tej pozycji", !wynik.Miecz.szpony, wynik.Miecz);
  R.ok("Pięściarz: jest przy pięściach", ma(wynik["pięści"].piesciarz), wynik["pięści"]);
  R.ok("Pięściarz: nie ma go przy Kłach, Szczypcach, Łapie ani Mieczu", ["Kły", "Szczypce", "Niedźwiedzia Łapa", "Miecz"].every(n => !wynik[n].piesciarz),
    Object.fromEntries(Object.entries(wynik).map(([k, v]) => [k, !!v.piesciarz])));
});

await krok("Atak Okazyjny z atutów w kolumnie Reakcje zużywa Reakcję, Morderczy Taniec nie", async () => {
  await P.bezCelow(gr);
  const k = await arkusz(gr, OKAZJA); await k.locator("[data-action=zakladka][data-zakladka=bitwa]").click(); await czekaj(400);
  const kolumna = nazwa => k.locator(".ramka.zdolnosci .kolumna-zdolnosci").filter({ has: gr.locator("h4", { hasText: new RegExp(`^${nazwa}$`) }) });
  const sprawdz = async (kol, nazwa, zuzywa) => {
    await mg.evaluate(n => game.actors.getName(n).update({ "system.akcje.wartosc": 2, "system.reakcje.wartosc": 1 }), OKAZJA); await czekaj(400);
    const przycisk = kolumna(kol).locator("button[data-akcja=zdolnosc]", { hasText: new RegExp(`\\s${esc(nazwa)}\\s*$`) }).first();
    if (!await przycisk.count()) return R.ok(`„${nazwa}” jest w kolumnie ${kol}`, false, await kolumna(kol).allInnerTexts());
    R.ok(`„${nazwa}” jest w kolumnie ${kol}`, true);
    const karta = await rzut(gr, OKAZJA, () => przycisk.click(), async okno => {
      const t = (await okno.locator(".window-title").innerText()).trim();
      R.ok(`„${nazwa}”: okno ataku „${nazwa}: Miecz”`, t === `${nazwa}: Miecz`, t);
    });
    const s = await az(async () => { const s = await P.stanAktora(gr, OKAZJA); return (zuzywa ? s.R === 0 : true) && s; });
    R.ok(`„${nazwa}”: ${zuzywa ? "Reakcja zużyta, Akcje bez zmian" : "Reakcja i Akcje bez zmian"}`, s.R === (zuzywa ? 0 : 1) && s.A === 2, { R: s.R, A: s.A });
    R.ok(`„${nazwa}”: atak liczy się jako Atak Okazyjny`, karta?.k?.atak?.efekty?.okazyjny === true, karta?.k?.atak?.efekty);
  };
  for (const n of ["Kontra", "Bum", "Gotowy do Ataku", "Szkoła Sowy: drugi Atak Okazyjny", "Kły: Atak Okazyjny"]) await sprawdz("Reakcje", n, true);
  await sprawdz("Darmowe", "Morderczy Taniec", false);
  await k.locator(".ramka.zdolnosci").screenshot({ path: OUT + "102-okazyjne.png" }).catch(() => {});
  await P.zamknijOkna(gr);
});

await krok("Wyrwanie: osobne obrażenia, Pancerz zmniejsza je osobno, „Zadaj obrażenia” zadaje oba", async () => {
  await P.czyscAktorow(mg, [WYRW, CEL]);
  await mg.evaluate(n => game.actors.getName(n).update({ "system.walka.cele": [{ token: "", aktor: "", nazwa: "", img: "", poziom: 2, oznaczenie: false, precyzja: 0 }] }), WYRW);
  await P.bezCelow(gr); await cel(gr, CEL); await kosci(gr, [6]);
  const karta = await rzut(gr, WYRW, () => otworzAtak(gr, WYRW, "Miecz"), async okno => {
    const r = await P.odczytOkna(okno); const w = P.wiersz(r, "Wyrwanie");
    R.ok("okno ataku ma niezaznaczoną pozycję „Wyrwanie” z opisem osobnych obrażeń", w && !w.aktywne && /osobna pozycja: 2 obrażeń Fizycznych/.test(w.opis), w);
    await P.zaznacz(gr, okno, "Wyrwanie");
  });
  await kosci(gr, []);
  await li(mg, karta.id).waitFor(); await klik(mg, karta.id, "[data-akcja=obrona][data-cel='0'][data-reakcja=brak]");
  const w = await az(async () => { const w = await P.wynikKarty(mg, karta.id); return w.obrona && w.wynik && w; });
  const o = w?.wynik?.obrazenia ?? [];
  const wyr = o.find(x => x.zrodlo === "wyrwanie");
  R.ok("karta ma dwie pozycje obrażeń, druga to Wyrwanie", o.length === 2 && !!wyr, o);
  R.ok("Wyrwanie: 2 obrażenia Fizyczne, Pancerz 1 zdejmuje 1, zostaje 1", wyr?.surowe === 2 && wyr?.redukcja === 1 && wyr?.wynik === 1 && wyr?.typ === "fizyczne", wyr);
  // Miecz ma penetrację Pancerza 1 (Kolna): zdejmuje Pancerz 1 z głównych obrażeń, ale nie z Wyrwania (osobne liczenie).
  R.ok("Pancerz liczony osobno: główne obrażenia z penetracją Miecza 1 bez redukcji, Wyrwanie bez penetracji z redukcją 1",
    o[0]?.penetracjaUzyta === 1 && o[0]?.redukcjaPancerza === 0 && wyr?.penetracjaUzyta === 0 && wyr?.redukcjaPancerza === 1, { glowne: o[0], wyr });
  const html = (await kartaId(mg, karta.id)).html; R.ok("czat pokazuje pozycję „Wyrwanie”", /Wyrwanie/.test(html), html.slice(0, 300));
  const przed = (await P.stanAktora(mg, CEL)).fizyczne, suma = o.reduce((a, x) => a + (x.wynik ?? 0), 0);
  await klik(mg, karta.id, "[data-akcja=obrazenia][data-cel='0']");
  const po = await az(async () => { const s = await P.stanAktora(mg, CEL); return s.fizyczne !== przed && s.fizyczne; }) || (await P.stanAktora(mg, CEL)).fizyczne;
  R.ok("„Zadaj obrażenia” zadaje główne obrażenia i Wyrwanie razem", po - przed === suma, { przed, po, suma });
  await P.bezCelow(gr);
});

await krok("Szkoła Dębu, Uniwersalna i Krótka: Siła zamiast atrybutu broni", async () => {
  await P.bezCelow(gr);
  const okno = async bron => { await otworzAtak(gr, DAB, bron); const o = await P.oknoTestu(gr); const r = await P.odczytOkna(o); await P.zamknijTesty(gr); return r; };
  const sz = await okno("Szabla"), pa = await okno("Pałasz"), ka = await okno("Kastet");
  const dab = P.wiersz(sz, "Szkoła Dębu");
  R.ok("Szabla ze Szkołą Dębu: „rzut: Siła + Broń Ciężka”, +1 kość, zaznaczone", dab?.aktywne && dab.wartosc === 1 && /rzut: Siła \+ Broń Ciężka/.test(dab.opis), dab ?? sz.wiersze);
  const uni = P.wiersz(pa, "Uniwersalna: jako broń Ciężka");
  R.ok("Pałasz: „Uniwersalna: jako broń Ciężka” z opisem „Siła zamiast atrybutu broni”, +1", uni?.wartosc === 1 && /Siła zamiast atrybutu broni/.test(uni.opis), uni ?? pa.wiersze);
  const kr = P.wiersz(ka, "Krótka: test Walki Wręcz");
  R.ok("Kastet: „Krótka: test Walki Wręcz” z opisem „Siła zamiast atrybutu broni”, +3", kr?.wartosc === 3 && /Siła zamiast atrybutu broni/.test(kr.opis), kr ?? ka.wiersze);
  R.ok("Szkoły Dębu nie ma przy Pałaszu ani Kastecie", !P.wiersz(pa, "Szkoła Dębu") && !P.wiersz(ka, "Szkoła Dębu"));
});

await krok("Trening Magiczny zabiera umiejętności Szlachty i oddaje je po usunięciu", async () => {
  const K = ["sterowanie", "etykieta", "bronCiezka"];
  const [szlachta] = await zKompendiow([["plemiona", "Szlachta"]]), [tm] = await zKompendiow([["atuty", "Trening Magiczny"]]);
  await utworz(gr, SZL, [szlachta], true);
  const okno = gr.locator(".application.dialog").filter({ has: gr.locator("select[name=umiejetnosc]") }).last(); await okno.waitFor({ timeout: 10000 });
  await okno.locator("select[name=umiejetnosc]").selectOption("bronCiezka");
  const ekw = okno.locator("input[name=ekwipunek]"); if (await ekw.count()) await ekw.uncheck();
  await okno.locator("button[data-action=yes]").click();
  await zamknijWybor(gr, "Specjalizacja w Broni");
  let u = await az(async () => { const u = await umiejetnosci(gr, SZL, K); return K.every(k => u[k] === 2) && u; }) || await umiejetnosci(gr, SZL, K);
  R.ok("Szlachta: Sterowanie 2, Etykieta 2 i wybrana Broń Ciężka 2", K.every(k => u[k] === 2), u);
  await utworz(gr, SZL, [tm], true);
  await zamknijWybor(gr, "Specjalizacja Magiczna");
  u = await az(async () => { const u = await umiejetnosci(gr, SZL, K); return K.every(k => u[k] === 0) && u; }) || await umiejetnosci(gr, SZL, K);
  R.ok("tworzona postać: Trening Magiczny bez pytania zeruje Sterowanie, Etykietę i Broń Ciężką", K.every(k => u[k] === 0), u);
  await gr.evaluate(n => { const a = game.actors.getName(n); a.items.getName("Trening Magiczny").delete(); }, SZL);
  await zamknijWybor(gr, "Specjalizacja w Broni");
  u = await az(async () => { const u = await umiejetnosci(gr, SZL, K); return K.every(k => u[k] === 2) && u; }) || await umiejetnosci(gr, SZL, K);
  R.ok("po usunięciu Treningu Magicznego umiejętności wracają do 2", K.every(k => u[k] === 2), u);
  await gr.evaluate(n => game.actors.getName(n).update({ "system.tworzenie.zakonczone": true }), SZL); await czekaj(400);
  await utworz(gr, SZL, [tm], true);
  const dl = gr.locator(".application.dialog:not(.eleora-okno-testu)").last(); await dl.waitFor({ timeout: 10000 });
  const tekst = (await dl.innerText()).replace(/\s+/g, " ");
  R.ok("gotowa postać: okno pyta i mówi, że umiejętności od stanu przestaną być darmowe", /Umiejętności od stanu przestaną być darmowe/.test(tekst) && /Sterowanie 2/.test(tekst), tekst.slice(0, 300));
  await dl.locator("button[data-action=yes]").click();
  await zamknijWybor(gr, "Specjalizacja Magiczna");
  u = await az(async () => { const u = await umiejetnosci(gr, SZL, K); return K.every(k => u[k] === 0) && u; }) || await umiejetnosci(gr, SZL, K);
  R.ok("gotowa postać po „Tak”: umiejętności od stanu wracają do 0", K.every(k => u[k] === 0), u);
});

// ---------- Lwia Brawura w kreatorze ----------
const kreator = async aktor => {
  await gr.evaluate(async ([n, M]) => { const { KreatorPostaci } = await import(M + "apps/kreator-postaci.mjs"); KreatorPostaci.otworz(game.actors.getName(n)); }, [aktor, MOD]);
  const kr = gr.locator(".kreator-postaci").last(); await kr.waitFor({ timeout: 10000 });
  await kr.locator("[data-action=krok][data-krok=plemie]").first().click(); await czekaj(800);
  return kr;
};
const wybierzWOknie = async (wartosc, tytul) => {
  const o = gr.locator(".eleora-okno-wyboru").last(); await o.waitFor({ timeout: 10000 });
  const t = (await o.locator(".window-title").innerText()).trim();
  if (tytul) R.ok(`okno wyboru „${t}”`, tytul.test(t), t);
  await o.locator(`input[name=wybor][value="${wartosc}"]`).check();
  // Zamykane okno zostaje chwilę w DOM: czekamy, aż zniknie, żeby następne „.last()” nie trafiło w nie.
  const el = await o.elementHandle();
  await o.locator("button[data-action=ok]").click();
  await gr.waitForFunction(e => !e.isConnected, el, { timeout: 10000 }).catch(() => {}); await czekaj(300);
  return t;
};
const popis = (n, nazwa) => gr.evaluate(([n, nazwa]) => { const i = game.actors.getName(n).items.find(i => i.type === "cecha" && i.name === nazwa); return i ? { koszt: i.system.koszt } : null; }, [n, nazwa]);

await krok("Leorianin w kreatorze: pytanie o darmowy Brawurowy Popis za 0 PD", async () => {
  const kr = await kreator(LEO);
  await kr.locator(".kreator-tresc li").filter({ has: gr.locator(".nazwa", { hasText: /^Leorianie/ }) }).locator("button[data-action=wybierz]").first().click();
  await wybierzWOknie("Brawurowy Popis: Nigdy mnie nie trafisz!", /Leorianie: Darmowy Brawurowy Popis/);
  const p = await az(() => popis(LEO, "Brawurowy Popis: Nigdy mnie nie trafisz!"));
  R.ok("wybrany Popis jest na karcie z kosztem 0 PD", p?.koszt === 0, p);
  await kr.screenshot({ path: OUT + "102-kreator-leo.png" }).catch(() => {});
  await P.zamknijOkna(gr);
});

await krok("Rzeczniak leorskiego pochodzenia: Lwia Brawura i darmowy Popis", async () => {
  const kr = await kreator(RZE);
  await kr.locator(".kreator-tresc li").filter({ has: gr.locator(".nazwa", { hasText: /^Rzeczniacy/ }) }).locator("button[data-action=wybierz]").first().click();
  const tytuly = [];
  for (let i = 0; i < 3; i++) {
    const o = gr.locator(".eleora-okno-wyboru").last();
    if (!await o.waitFor({ timeout: 6000 }).then(() => true).catch(() => false)) break;
    const t = (await o.locator(".window-title").innerText()).trim();
    if (/Brawurowy/.test(t)) tytuly.push(await wybierzWOknie("Brawurowy Popis: A masz!"));
    else if (await o.locator('input[name=wybor][value="Lwia Brawura (Leorianin)"]').count()) tytuly.push(await wybierzWOknie("Lwia Brawura (Leorianin)"));
    else { tytuly.push(`nieznane okno: ${t}`); const el = await o.elementHandle(); await o.locator("button[data-action=ok]").click();
      await gr.waitForFunction(e => !e.isConnected, el, { timeout: 10000 }).catch(() => {}); }
  }
  R.ok("okna wyboru: pochodzenie, potem darmowy Brawurowy Popis", tytuly.length === 2 && /Brawurowy/.test(tytuly[1]), tytuly);
  const lwia = await popis(RZE, "Lwia Brawura (Leorianin)"), p = await az(() => popis(RZE, "Brawurowy Popis: A masz!"));
  const brawura = await gr.evaluate(n => game.actors.getName(n).system.heroizm?.brawura, RZE);
  R.ok("na karcie jest Lwia Brawura (Leorianin) i Popis za 0 PD", !!lwia && p?.koszt === 0, { lwia, p });
  R.ok("postać ma 3 Kości Brawury", brawura === 3, brawura);
  await P.zamknijOkna(gr);
});

await krok("gotowy Leorianin bez Popisu dostaje pytanie po „Dokończ wybór”", async () => {
  const [plemie] = await zKompendiow([["plemiona", "Leorianie"]]);
  await utworz(gr, LEO2, [plemie]); await czekaj(500);
  const kr = await kreator(LEO2);
  const przycisk = kr.locator("button[data-action=wyborPlemienia]");
  R.ok("kreator pokazuje przycisk „Dokończ wybór”", await przycisk.count() === 1 && /Dokończ wybór/.test(await przycisk.innerText()));
  await przycisk.click();
  await wybierzWOknie("Brawurowy Popis: Zaraz cię dorwę!", /Leorianie: Darmowy Brawurowy Popis/);
  const p = await az(() => popis(LEO2, "Brawurowy Popis: Zaraz cię dorwę!"));
  R.ok("gotowa postać: Popis na karcie za 0 PD", p?.koszt === 0, p);
  await P.zamknijOkna(gr);
});

// ---------- Rozproszenie, Taniec Wiły, Królowa ----------
await krok("Rozproszenie: następny atak bez Uniku, +1 obrażenie, znacznik znika po tej obronie", async () => {
  await P.czyscAktorow(mg, [GRYF, ROZ]); await P.bezCelow(mg); await P.bezCelow(gr);
  R.ok("walka: tura Gryfa", JSON.stringify(await walka({ [GRYF]: 20, [ROZ]: 10 })) === JSON.stringify([1, GRYF]));
  await cel(mg, ROZ);
  const k = await arkusz(mg, GRYF);
  const id = await P.nowaWiadomosc(mg, () => P.przyciskBestii(mg, k, "Rozpraszający Krzyk").click());
  await az(async () => await P.nakladanie(mg, id, ROZ).count() === 1); await P.nakladanie(mg, id, ROZ).click();
  R.ok("Nałóż daje Rozproszenie", await az(async () => (await P.stanAktora(mg, ROZ)).stany.rozproszenie > 0), await P.stanAktora(mg, ROZ));
  await kosci(mg, [6]);
  const karta = await rzut(mg, GRYF, () => k.locator(".statystyki-bestii [data-action=atak][data-koszt=akcja]").first().click());
  await kosci(mg, []);
  await li(gr, karta.id).waitFor();
  await klik(gr, karta.id, "[data-akcja=obrona][data-cel='0'][data-reakcja=unik]"); await czekaj(600);
  const pow = await P.powiadomienia(gr), w1 = await P.wynikKarty(gr, karta.id);
  R.ok("Unik odrzucony z komunikatem o Zaskoczonej postaci", !w1.obrona && pow.some(t => /nie może użyć reakcji obronnej/.test(t)), { obrona: w1.obrona, pow });
  R.ok("po odrzuconym Uniku znacznik Rozproszenia zostaje", (await P.stanAktora(gr, ROZ)).stany.rozproszenie > 0);
  await klik(gr, karta.id, "[data-akcja=obrona][data-cel='0'][data-reakcja=brak]");
  const w = await az(async () => { const w = await P.wynikKarty(mg, karta.id); return w.obrona && w; });
  const g = w?.wynik?.obrazenia?.[0], e = w?.efekty ?? {};
  const oczekiwane = (w?.bron?.obrazenia ?? 0) + (e.premiaBroni ?? 0) + (w?.wynik?.przebicie ?? 0) + (e.premiaObrazen ?? 0) + 1;
  R.ok("obrona zapisana jako Zaskoczona", w?.obrona?.zaskoczony === true, w?.obrona);
  R.ok("atak ma +1 obrażenie", g?.surowe === oczekiwane, { surowe: g?.surowe, oczekiwane });
  R.ok("po tej obronie znacznik Rozproszenia znika", await az(async () => !(await P.stanAktora(mg, ROZ)).stany.rozproszenie), await P.stanAktora(mg, ROZ));
  await P.bezWalk(mg, SC);
});

await krok("Rozproszenie bez ataku znika na początku następnej tury Gryfa", async () => {
  await P.czyscAktorow(mg, [GRYF, ROZ]); await P.bezCelow(mg);
  await walka({ [GRYF]: 20, [ROZ]: 10 }); await cel(mg, ROZ);
  const k = await arkusz(mg, GRYF);
  const id = await P.nowaWiadomosc(mg, () => P.przyciskBestii(mg, k, "Rozpraszający Krzyk").click());
  await az(async () => await P.nakladanie(mg, id, ROZ).count() === 1); await P.nakladanie(mg, id, ROZ).click();
  await az(async () => (await P.stanAktora(mg, ROZ)).stany.rozproszenie > 0);
  const slad = [];
  for (let i = 0; i < 2; i++) { const t = await tura(); slad.push([t.join(":"), !!(await P.stanAktora(mg, ROZ)).stany.rozproszenie]); }
  R.ok("trwa w turze Rozproszonego, znika z początkiem tury Gryfa w rundzie 2", JSON.stringify(slad) === JSON.stringify([[`1:${ROZ}`, true], [`2:${GRYF}`, false]]), slad);
  await P.bezWalk(mg, SC);
});

await krok("Taniec Wiły: Zaskoczenie znika na początku następnej tury Wiły", async () => {
  await P.czyscAktorow(mg, [WILA, ROZ]); await P.bezCelow(mg);
  await walka({ [WILA]: 20, [ROZ]: 10 }); await cel(mg, ROZ);
  const k = await arkusz(mg, WILA);
  const id = await P.nowaWiadomosc(mg, () => P.przyciskBestii(mg, k, "Taniec Wiły").click());
  await az(async () => await P.nakladanie(mg, id, ROZ).count() === 1); await P.nakladanie(mg, id, ROZ).click();
  R.ok("Nałóż daje Zaskoczenie", await az(async () => (await P.stanAktora(mg, ROZ)).stany.zaskoczenie > 0));
  const slad = [];
  for (let i = 0; i < 2; i++) { const t = await tura(); slad.push([t.join(":"), !!(await P.stanAktora(mg, ROZ)).stany.zaskoczenie]); }
  R.ok("trwa w turze celu, znika z początkiem tury Wiły w rundzie 2", JSON.stringify(slad) === JSON.stringify([[`1:${ROZ}`, true], [`2:${WILA}`, false]]), slad);
  await P.bezWalk(mg, SC); await P.zamknijOkna(mg);
});

await krok("Królowa Kikimor: dwie tury, druga z inicjatywą o 10 mniejszą", async () => {
  await P.bezWalk(mg, SC);
  const lista = () => mg.evaluate(() => game.combat?.combatants.map(c => ({ id: c.id, n: c.name, ini: c.initiative, druga: c.getFlag("tales-of-eleora", "drugaTura") ?? null })) ?? []);
  await mg.evaluate(async ([SC, KROL]) => {
    const s = game.scenes.getName(SC), t = s.tokens.find(t => t.name === KROL);
    const c = await Combat.create({ scene: s.id, active: true });
    await c.createEmbeddedDocuments("Combatant", [{ tokenId: t.id, sceneId: s.id, actorId: t.actorId }]);
  }, [SC, KROL]);
  let l = await az(async () => { const l = await lista(); return l.length === 2 && l; }) || await lista();
  const pierwsza = l.find(c => !c.druga), druga = l.find(c => c.druga);
  R.ok("w kolejce są dwie tury, druga „T8P Królowa (druga tura)”", l.length === 2 && druga?.n === `${KROL} (druga tura)` && druga?.druga === pierwsza?.id, l);
  await mg.evaluate(id => game.combat.rollInitiative([id]), pierwsza.id);
  l = await az(async () => { const l = await lista(); const a = l.find(c => !c.druga), b = l.find(c => c.druga); return a?.ini != null && b?.ini === a.ini - 10 && l; }) || await lista();
  const a = l.find(c => !c.druga), d = l.find(c => c.druga);
  R.ok("rzut za pierwszą turę ustawia drugą o 10 mniej", a?.ini != null && d?.ini === a.ini - 10, l);
  await mg.evaluate(id => game.combat.combatants.get(id).delete(), pierwsza.id);
  l = await az(async () => { const l = await lista(); return l.length === 0 && l; }, 5000) || await lista();
  R.ok("usunięcie pierwszej tury usuwa drugą", l.length === 0, l);
  await P.bezWalk(mg, SC);
});

// ---------- rany i receptury ----------
await krok("tabela ran: nogi 3–5 dają Kalectwo", async () => {
  const oczek = { 3: "Kalectwo: Podcięta Stopa", 4: "Kalectwo: Okulawienie", 5: "Kalectwo: Utrata Nogi" };
  for (const miejsce of [5, 6]) for (const [n, tekst] of Object.entries(oczek)) {
    const t = await mg.evaluate(async ([N, miejsce, n, M]) => { const { utworzKarteRany } = await import(M + "czat/rana.mjs");
      const m = await utworzKarteRany(game.actors.getName(N), { miejsce, najnizsze: -Number(n) }); return m.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " "); }, [RANNY, miejsce, n, MOD]);
    R.ok(`rana nogi (k6 = ${miejsce}), wiersz ${n}: „${tekst}”`, t.includes(tekst), t.slice(0, 300));
  }
  for (const nazwa of Object.values(oczek)) R.ok(`kompendium atutów ma „${nazwa}”`, !!await zKompendium(mg, "atuty", nazwa));
});

await krok("Maść z Zakrzypu: opis receptury", async () => {
  const m = await zKompendium(mg, "receptury", "Maść z Zakrzypu");
  const t = (m?.system?.opis ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  R.ok("opis: 3 dodatkowe punkty Zdrowia przy Odpoczynku, bez leczenia Zatruć, a Zdrowie dolicza gracz", /3 dodatkowe punkty Zdrowia/.test(t) && /nie leczysz Zatruć/.test(t) && /dolicz ręcznie/.test(t), t.slice(0, 300));
});

R.ok("bez błędów w konsoli", mg.bledy.length + gr.bledy.length === 0, [...mg.bledy, ...gr.bledy].slice(0, 8));
await P.zamknijOkna(mg); await P.zamknijOkna(gr);
await P.wrocNaArene(mg);
R.podsumuj(); await b.close(); process.exit(0);
