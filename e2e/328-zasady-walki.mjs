// Zasady walki, których pilnuje system: drugi atak tą samą bronią w turze, Paraliż, Szał i Przerażenie, jedna pozycja
// obrażeń w oknie ataku, ikony bestii. Zrzuty przy ciemnym motywie.
// MG + Gracz, z mapą: node 328-zasady-walki.mjs [wyrażenie kroku]. Postacie „T24 …” powstają na nowo.
import { start, utworz, scena, walka, bezWalki, reset, stan, celuj, czekaj, az, motyw, kontrast, okno, oknoAtaku, nastepna, doTury, czekajWiad, ileW, wyslijOkno, zamknijOknoTestu, P, OUT } from "./pomoc-240.mjs";

const { R, mg, gr, krok, koniec } = await start("328", { gracz: true });
const N = P + "Szermierz", CEL = P + "Cel", BESTIA = P + "Bestia";
const DRUGI = /już zaatakowała w tej turze/;
/** Okno ataku otwarte bez wysyłania: cały tekst okna. */
const tekstOkna = async (bron, f = null) => {
  await celuj(gr, CEL);
  await gr.evaluate(([n, b]) => { game.eleora.atak.atakuj(game.actors.getName(n), b ? game.actors.getName(n).items.getName(b) : null); }, [N, bron]);
  const o = okno(gr); await o.waitFor(); await czekaj(500);
  const t = await o.innerText(); if (f) await f(o);
  await gr.evaluate(async () => { for (const a of [...foundry.applications.instances.values()]) if (a.element?.classList.contains("eleora-okno-testu")) await a.close(); });
  await czekaj(300); return t;
};
const atak = async bron => { await celuj(gr, CEL); return oknoAtaku(gr, N, bron, { wyslij: true }); };
const ostrzezenia = p => p.evaluate(() => [...document.querySelectorAll("#notifications .notification")].map(x => x.textContent));
const zrzut = async (l, nazwa) => { await motyw(gr, "dark"); await czekaj(400); await l.screenshot({ path: `${OUT}328-${nazwa}.png` });
  const k = await kontrast(l); R.ok(`${nazwa}: kontrast w ciemnym motywie`, k.min >= 4.5, k); };

await krok("przygotuj", async () => {
  const brak = await utworz(mg, [{ name: N, gracz: true, items: [["bron", "Szabla"], ["bron", "Sztylet"], ["bron", "Prawa Łapka"]] }, { name: CEL, typ: "bn", disp: -1 }, { name: BESTIA, typ: "bestia", disp: -1 }]);
  R.ok("wszystkie wpisy są w kompendiach", !brak.length, brak);
  await scena(mg, gr, [[N, 3, 3], [CEL, 4, 3], [BESTIA, 3, 4]]);
  await reset(mg, [N, CEL]); await walka(mg, [[N, 20], [CEL, 10], [BESTIA, 5]]); await czekaj(800);
});

await krok("a drugi atak tą samą bronią", async () => {
  R.ok("a1 pierwszy atak bez ostrzeżenia", !DRUGI.test(await tekstOkna("Szabla")));
  await atak("Szabla");
  R.ok("a2 drugi atak Szablą ostrzega", DRUGI.test(await tekstOkna("Szabla", o => zrzut(o, "drugi-atak"))));
  R.ok("a3 Sztylet i atak bez broni nie ostrzegają", !DRUGI.test(await tekstOkna("Sztylet")) && !DRUGI.test(await tekstOkna(null)));
  await atak("Prawa Łapka");
  R.ok("a4 Prawa Łapka: drugi atak bez ostrzeżenia", !/najwyżej 2 razy/.test(await tekstOkna("Prawa Łapka")));
  await atak("Prawa Łapka");
  R.ok("a5 Prawa Łapka: trzeci atak ostrzega", /najwyżej 2 razy/.test(await tekstOkna("Prawa Łapka")));
  await nastepna(mg); await doTury(mg, N);
  R.ok("a6 w następnej turze znów bez ostrzeżenia", !DRUGI.test(await tekstOkna("Szabla")));
});

await krok("b Paraliż", async () => {
  await reset(mg, [N]);
  await mg.evaluate(n => game.actors.getName(n).zmienStan("paraliz", 1, { reczny: true }), N); await czekaj(500);
  const s = await stan(mg, N);
  R.ok("b1 Paraliż w trakcie tury nie zmienia liczników", s.A === 2 && s.R === 1, s);
  await gr.evaluate(n => { ui.notifications.clear?.(); return game.actors.getName(n).uzyjAkcji(); }, N);
  R.ok("b2 użycie Akcji ostrzega", await az(async () => (await ostrzezenia(gr)).some(t => /Paraliżu/.test(t))), await ostrzezenia(gr));
  const przed = (await stan(mg, N)).R;
  const rzut = await gr.evaluate(async n => !!await game.eleora.testy.testStatystyki(game.actors.getName(n), "hart", { szybki: true, reakcja: true }), N); await czekaj(500);
  R.ok("b2a Wyzwolenie Hartem przy Paraliżu nie zużywa Reakcji", rzut && (await stan(mg, N)).R === przed, { rzut, przed });
  await nastepna(mg); const n0 = await ileW(mg); await doTury(mg, N);
  const po = await stan(mg, N);
  R.ok("b3 tura zaczyna się bez Akcji i Reakcji", po.A === 0 && po.R === 0, po);
  R.ok("b4 czat o tym pisze", !!await czekajWiad(mg, n0, /w tej turze nie ma Akcji ani Reakcji/));
  await mg.evaluate(n => game.actors.getName(n).ustawStan("paraliz", 0), N);
  await nastepna(mg); await doTury(mg, N);
  const wolny = await stan(mg, N);
  R.ok("b5 po zdjęciu następna tura jest zwykła", wolny.A === 2 && wolny.R === 1, wolny);
});

await krok("c Szał i Przerażenie", async () => {
  await reset(mg, [N]); const n0 = await ileW(mg);
  await mg.evaluate(async n => { const a = game.actors.getName(n); await a.zmienStan("szal", 1); await a.zmienStan("przerazenie", 1); }, N);
  const s = await stan(mg, N);
  R.ok("c1 Przerażenie nie wchodzi", s.stany.szal === 1 && !s.stany.przerazenie, s.stany);
  R.ok("c2 czat pisze dlaczego", !!await czekajWiad(mg, n0, /nie dostaje stanu Przerażenie.*Szał/));
  await mg.evaluate(n => game.actors.getName(n).toggleStatusEffect("przerazenie"), N);
  R.ok("c3 ręcznie z menu żetonu wchodzi", await az(async () => (await stan(mg, N)).stany.przerazenie === 1));
});

await krok("d obrażenia w jednej pozycji", async () => {
  await reset(mg, [N]);
  await mg.evaluate(n => game.actors.getName(n).createEmbeddedDocuments("Item", [{ name: "Święty Młot", type: "efekt", system: { aktywna: true, tury: 0,
    efekty: [{ rodzaj: "bron", cel: "obrazenia", wartosc: 2 }, { rodzaj: "bron", cel: "obrazenia", wartosc: 4 }, { rodzaj: "stan", cel: "oszolomienie", wartosc: 1, prog: 4 }] } }]), N);
  await czekaj(500);
  const t = await tekstOkna("Sztylet", o => zrzut(o, "swiety-mlot"));
  R.ok("d1 dwie pozycje: suma obrażeń i Oszołomienie", (t.match(/Święty Młot/g) ?? []).length === 2 && /\+6/.test(t), t.slice(0, 900));
});

await krok("e ikony bestii", async () => {
  const ikony = await mg.evaluate(async () => { const p = game.packs.get("tales-of-eleora-core.bestiariusz"), i = await p.getIndex({ fields: ["img"] });
    const nazwy = ["Puchacz", "Puszczyk", "Sokół Turiański", "Orzeł", "Orzeł Biały – Srebrzyc", "Kruk", "Krugar", "Bazyliszek", "Strzyga", "Płanetnik"];
    return Promise.all(nazwy.map(async n => { const img = i.find(x => x.name === n)?.img ?? ""; return [n, img, (await fetch("/" + img)).ok]; })); });
  R.ok("e1 dziesięć bestii ma własną ikonę, a plik istnieje", ikony.every(([, img, jest]) => jest && /creatures/.test(img)), ikony);
});

await krok("f drugi Atak Okazyjny", async () => {
  await reset(mg, [N, BESTIA]);
  /** Dwa ataki o tym koszcie z rzędu: uwaga z okna drugiego. */
  const drugi = async (p, kto, cel, bron, koszt) => {
    let t = "";
    for (const wyslij of [true, false]) {
      await celuj(p, cel);
      await p.evaluate(([n, b, koszt]) => { const a = canvas.tokens.placeables.find(t => t.name === n)?.actor ?? game.actors.getName(n);
        game.eleora.atak.atakuj(a, b ? a.items.getName(b) : null, { koszt, okazyjny: true }); }, [kto, bron, koszt]);
      const o = okno(p); await o.waitFor(); await czekaj(500); t = await o.innerText();
      if (wyslij) await wyslijOkno(p); else await zamknijOknoTestu(p);
    }
    return t;
  };
  const OKAZJA = /wykonała już Atak Okazyjny w tej rundzie/;
  R.ok("f1 bestia: bez ostrzeżenia", !OKAZJA.test(await drugi(mg, BESTIA, N, null, "reakcja")));
  await mg.evaluate(n => game.actors.getName(n).createEmbeddedDocuments("Item", [{ name: "Litania Walki z Olbrzymami", type: "efekt",
    system: { aktywna: true, tury: 0, skrypty: ["okazjaPoChybieniu"] } }]), N);
  await czekaj(500);
  R.ok("f2 skrypt Litanii działa na postaci", (await stan(mg, N)).skrypty.length > 0 || await mg.evaluate(n => game.actors.getName(n).system.skrypty.some(s => s.skrypt === "okazjaPoChybieniu"), N));
  R.ok("f3 darmowe z Litanii: bez ostrzeżenia", !OKAZJA.test(await drugi(gr, N, CEL, "Szabla", "darmowa")));
  R.ok("f4 zwykły Atak Okazyjny: ostrzega przy drugim", OKAZJA.test(await drugi(gr, N, CEL, "Szabla", "reakcja")));
});

await krok("sprzątanie", async () => { await bezWalki(mg); await mg.evaluate(async P => { for (const a of game.actors.filter(a => a.name.startsWith(P))) await a.delete(); }, P); });
await koniec();
