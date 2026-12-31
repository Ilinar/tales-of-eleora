// „Odśwież z kompendium”: stara postać z rzeczami z wydania 0.16 (dane/tresc-016.json), zmiany gracza, początek gry u gotowej
// i tworzonej postaci, bestia, wszystkie karty naraz. MG + Gracz, bez mapy: BEZMAPY=1 node 324-odswiezanie.mjs [wyrażenie kroku].
import fs from "node:fs";
import { przegladarka, zaloguj, Raport, zamknijWybor, czekaj, az, eq, T, MOD, OUT, motyw } from "./pom.mjs";

const STARE = JSON.parse(fs.readFileSync(process.env.TRESC ?? new URL("./dane/tresc-016.json", import.meta.url), "utf8"));
const R = new Raport(), b = await przegladarka();
const [mg, gr] = await Promise.all([zaloguj(b, "Gamemaster"), zaloguj(b, "Gracz")]);
const N = "T33 Stara", TYT = "Odśwież z kompendium";
let blad = 0;
const usunPostacie = () => mg.evaluate(async () => { for (const a of game.actors.filter(a => a.name.startsWith("T33 "))) await a.delete(); });
/** Postać z podanymi rzeczami od razu przy tworzeniu, więc bez skrótów i bez pytań, tak jak karta ze starego świata. */
const GOTOWA = { tworzenie: { zakonczone: true } };
const stara = (rzeczy, system = GOTOWA, zmien = {}) => mg.evaluate(async ([n, items, system]) => {
  await Actor.create({ name: n, type: "postac", system, items, ownership: { default: 0, [game.users.getName("Gracz").id]: 3 } });
}, [N, rzeczy.map(k => foundryKopia(STARE[k], zmien[k])), system]).then(() => az(() => gr.evaluate(n => !!game.actors.getName(n), N)));
function foundryKopia(w, zmiana = {}) { const k = structuredClone(w); Object.assign(k.system, zmiana.system); return { ...k, ...zmiana, system: k.system }; }
const krok = async (n, f) => {
  if (process.argv[2] && !new RegExp(process.argv[2]).test(n)) return;
  console.log(`— ${n}`);
  try { await usunPostacie(); await Promise.race([f(), czekaj(150000).then(() => { throw new Error("limit 150 s"); })]); } catch (e) {
    R.ok(n, false, e.message.slice(0, 600)); await gr.screenshot({ path: `${OUT}324-blad-${++blad}.png` }).catch(() => {}); await mg.screenshot({ path: `${OUT}324-blad-${blad}-mg.png` }).catch(() => {});
  }
  for (const p of [mg, gr]) await p.evaluate(async () => { for (const a of [...foundry.applications.instances.values()]) if (a.element?.matches?.(".dialog, .sheet, .kreator-postaci")) await a.close(); }).catch(() => {});
};
const okno = (p, tytul = TYT) => p.locator(".application.dialog", { has: p.locator(".window-title", { hasText: tytul }) }).last();
/** Otwórz listę przyciskiem na karcie i odczytaj ją; null, gdy wszystko jest aktualne. */
async function otworz(p = gr, n = N) {
  await p.evaluate(async n => { ui.notifications.clear(); const s = game.actors.getName(n).sheet; s.zakladka = "ustawienia"; await s.render(true); }, n);
  const k = p.locator(".sheet button[data-akcja=odswiezKompendium]").last(); await k.waitFor(); await k.evaluate(e => e.click());
  const co = await az(async () => await okno(p).count() ? "lista" : await p.locator("#notifications", { hasText: "Wszystko jest aktualne" }).count() ? "aktualne" : null, 15000);
  return co === "lista" ? lista(p) : co === "aktualne" ? null : `nic: ${co}`;
}
const lista = p => okno(p).locator(".odswiez-pozycja").evaluateAll(l => l.map(e => ({ nazwa: e.querySelector(".nazwa").textContent.trim(), jest: e.querySelector("input").checked,
  uwaga: e.querySelector(".dopisek")?.textContent.trim() ?? "", tekst: [...e.querySelectorAll("ul > li")].map(x => (x.querySelector("summary") ?? x).textContent.replace(/\s+/g, " ").trim()).join(" | ") })));
async function odswiez(p = gr) { const el = await okno(p).elementHandle(); await okno(p).locator("button[data-action=ok]").click(); await p.waitForFunction(e => !e.isConnected, el); }
const gotowe = (p = gr) => az(() => p.locator("#notifications", { hasText: "Odświeżone pozycje" }).count(), 15000);
const zamknij = (p = gr) => okno(p).locator("button[data-action=anuluj]").click();
const item = (nazwa, p = gr) => p.evaluate(([n, k]) => game.actors.getName(n).items.getName(k)?.toObject() ?? null, [N, nazwa]);
const postac = () => gr.evaluate(n => { const a = game.actors.getName(n), s = a.system; return { rzeczy: a.items.map(i => i.name), koszty: Object.fromEntries(a.items.filter(i => i.type === "cecha").map(i => [i.name, i.system.koszt])),
  atr: s.atrybuty.zrecznosc.wartosc, etykieta: s.umiejetnosci.etykieta.poziom, grosze: s.sakiewka.gryfy * 100 + s.sakiewka.grosze, zdolnosci: a.items.filter(i => i.type === "zdolnosc").map(i => [i.system.poziom, i.name]).sort((x, y) => x[0] - y[0]) }; }, N);
const poz = (l, n) => l.find(x => x.nazwa === n);
const wybierzPierwsze = async tytul => { const o = okno(gr, tytul); await o.waitFor({ timeout: 10000 }); await o.locator("label:visible input").first().check(); const el = await o.elementHandle(); await o.locator("button[data-action=ok]").click(); await gr.waitForFunction(e => !e.isConnected, el); };

await krok("świeże rzeczy z każdego kompendium nie mają różnic", async () => {
  await mg.evaluate(n => Actor.create({ name: n, type: "postac", system: { tworzenie: { zakonczone: true } } }), N);
  const w = await mg.evaluate(async ([n, MOD]) => {
    const { kompendium } = await import(MOD + "kompendia.mjs"), { listaOdswiezania } = await import(MOD + "postac/odswiezanie.mjs");
    const a = game.actors.getName(n), dane = [];
    for (const k of ["atuty", "bron", "pancerze", "przedmioty", "archetypy", "arkana", "wiara", "dzika-magia", "receptury", "okrzyki", "akcje"]) {
      for (const d of await kompendium(k).getDocuments()) dane.push(game.items.fromCompendium(d));
    }
    await a.createEmbeddedDocuments("Item", dane, { eleoraSynchronizacja: true, eleoraBezPytan: true });
    await new Promise(r => setTimeout(r, 6000));
    const l = await listaOdswiezania([a]), bez = a.items.filter(i => i._stats.compendiumSource && !i.flags["tales-of-eleora"]?.skroty?.opis).map(i => i.name);
    return { ile: dane.length, rozne: (l[0]?.pozycje ?? []).map(p => [p.nazwa, p.uwaga, p.roznice?.map(r => r.etykieta)]), bez };
  }, [N, MOD]);
  R.ok(`${w.ile} wpisów bez różnic`, w.ile > 1000 && !w.rozne.length, w.rozne.slice(0, 8));
  R.ok("wszystkie dostały skróty", !w.bez.length, w.bez.slice(0, 8));
});

await krok("bestie prosto z Bestiariusza nie mają różnic", async () => {
  const w = await mg.evaluate(async MOD => {
    const { kompendium } = await import(MOD + "kompendia.mjs"), { listaOdswiezania } = await import(MOD + "postac/odswiezanie.mjs");
    const docs = await kompendium("bestiariusz").getDocuments();
    const a = await Actor.createDocuments(docs.map(d => ({ ...game.actors.fromCompendium(d), name: `T33 ${d.name}` })));
    const l = await listaOdswiezania(a), w = { ile: a.length, l: l.map(g => [g.aktor.name, g.pozycje.map(p => p.nazwa)]) };
    await new Promise(r => setTimeout(r, 3000)); // zapis skrótów bestii
    await Actor.deleteDocuments(a.map(x => x.id)); return w;
  }, MOD);
  R.ok(`${w.ile} bestii bez różnic`, w.ile > 20 && !w.l.length, w.l.slice(0, 5));
});

await krok("stara postać: lista, odświeżenie i pusta lista", async () => {
  await stara(["Szkoła Proporca", "Tylko Włócznia", "Trofeum z Niedźwiedzia", "Sprawność Bojowa: W Punkt", "Falująca Zasłona", "Herold", "Chorąży", "Obelga", "Groźba", "Kharowie"], undefined,
    { "Chorąży": { system: { poziom: 8 } }, "Trofeum z Niedźwiedzia": { system: { ilosc: 3, aktywna: false, stale: true } }, "Falująca Zasłona": { system: { aktywna: false } } });
  await mg.evaluate(async ([n, MOD]) => { const a = game.actors.getName(n); const { uzgodnijZdolnosci } = await import(MOD + "postac/rozwoj.mjs"); await uzgodnijZdolnosci(a);
    await a.createEmbeddedDocuments("Item", [{ name: "Czekota", type: "bron", system: { obrazenia: 9 } }]); }, [N, MOD]);
  await az(async () => (await postac()).zdolnosci.length >= 8); await czekaj(800);
  const l = await otworz(); console.log(JSON.stringify(l, null, 1));
  R.ok("Szkoła Proporca: koszt 20 → 30, zaznaczona, nie wiadomo kto", /koszt PD: 20 → 30/.test(poz(l, "Szkoła Proporca")?.tekst) && poz(l, "Szkoła Proporca").jest && /nie wiadomo/.test(poz(l, "Szkoła Proporca").uwaga), poz(l, "Szkoła Proporca"));
  R.ok("Chorąży: widać zmienione poziomy", /poziom 7: Wieczny Sztandar/.test(poz(l, "Chorąży")?.tekst) && /poziom 8/.test(poz(l, "Chorąży").tekst), poz(l, "Chorąży"));
  R.ok("własna Czekota jest odznaczona", poz(l, "Czekota")?.jest === false && /ręcznie/.test(poz(l, "Czekota").uwaga), poz(l, "Czekota"));
  R.ok("są wszystkie zmienione rzeczy", ["Trofeum z Niedźwiedzia", "Sprawność Bojowa: W Punkt", "Falująca Zasłona", "Obelga", "Groźba", "Kharowie"].every(n => poz(l, n)?.jest), l.map(x => [x.nazwa, x.jest]));
  // W wydaniu 0.16 ten atut kosztował 0, a zera gracze wpisywali też sami, więc jest odznaczony.
  R.ok("Tylko Włócznia z kosztem 0: odznaczona", poz(l, "Tylko Włócznia")?.jest === false && /koszt PD: 0 → 20/.test(poz(l, "Tylko Włócznia").tekst), poz(l, "Tylko Włócznia"));
  await okno(gr).locator("details").first().evaluate(e => { e.open = true; });
  for (const m of ["dark", "light"]) { await motyw(gr, m); await czekaj(500); await okno(gr).screenshot({ path: `${OUT}324-lista-${m}.png` }); }
  await okno(gr).locator("[data-zaznacz=nie]").click(); R.ok("„Odznacz wszystkie”", !(await lista(gr)).some(x => x.jest));
  await okno(gr).locator("[data-zaznacz=tak]").click(); R.ok("„Zaznacz wszystkie”", (await lista(gr)).every(x => x.jest));
  await okno(gr).locator(".odswiez-pozycja", { has: gr.locator(".nazwa", { hasText: /^\s*Czekota\s*$/ }) }).locator("input").uncheck();
  await okno(gr).locator(".odswiez-pozycja", { hasText: "Tylko Włócznia" }).locator("input").uncheck();
  await odswiez(); await gotowe(); await czekaj(800);
  const p = await postac(), tr = await item("Trofeum z Niedźwiedzia");
  R.ok("koszty po zmianie", p.koszty["Szkoła Proporca"] === 30 && p.koszty["Tylko Włócznia"] === 0, p.koszty);
  R.ok("sztuki i przełączniki zostały", tr.system.ilosc === 3 && !tr.system.aktywna && tr.system.stale && !(await item("Falująca Zasłona")).system.aktywna, tr.system.ilosc);
  R.ok("poziom Chorążego i zdolności: 7 Wieczny Sztandar, 8 nowa", (await item("Chorąży")).system.poziom === 8 && p.zdolnosci.some(z => z[0] === 7 && z[1] === "Wieczny Sztandar") && p.zdolnosci.filter(z => z[0] === 8).length >= 1, p.zdolnosci);
  R.ok("Czekota zostaje z 9 obrażeniami", (await item("Czekota"))?.system.obrazenia === 9);
  const l2 = await otworz(); R.ok("na liście zostają odznaczone Czekota i Tylko Włócznia", eq(l2?.map?.(x => [x.nazwa, x.jest]), [["Czekota", false], ["Tylko Włócznia", false]]), l2); if (l2) await zamknij();
});

await krok("zmiana gracza jest odznaczona, a zmiana kompendium nie", async () => {
  await stara([]);
  await gr.evaluate(async n => { const k = game.packs.get("tales-of-eleora-core.atuty"), ix = await k.getIndex(), a = game.actors.getName(n);
    for (const nazwa of ["Szkoła Proporca", "Tylko Włócznia"]) await a.createEmbeddedDocuments("Item", [game.items.fromCompendium(await k.getDocument(ix.find(x => x.name === nazwa)._id))]); }, N);
  await az(async () => (await item("Tylko Włócznia"))?.flags[T]?.skroty); await czekaj(500);
  R.ok("świeże: wszystko aktualne", await otworz() === null);
  await gr.evaluate(n => game.actors.getName(n).items.getName("Szkoła Proporca").update({ name: "Moja Szkoła", "system.koszt": 5 }), N);
  // Udawana zmiana kompendium: dawna treść razem z jej skrótem.
  await gr.evaluate(async ([n, MOD]) => { const { skrot } = await import(MOD + "rules/odswiezanie.mjs"); await game.actors.getName(n).items.getName("Tylko Włócznia").update({ "system.koszt": 11, "flags.tales-of-eleora.skroty.koszt": skrot(11) }); }, [N, MOD]);
  const l = await otworz();
  R.ok("zmienione ręcznie: odznaczone", poz(l, "Moja Szkoła")?.jest === false && poz(l, "Moja Szkoła").uwaga === "zmienione ręcznie", l);
  R.ok("zmienione w kompendium: zaznaczone, bez dopisku", poz(l, "Tylko Włócznia")?.jest === true && !poz(l, "Tylko Włócznia").uwaga, l);
  // W czasie otwartego okna gracz zmienia kartę: ta pozycja zostaje bez zmian.
  await gr.evaluate(n => game.actors.getName(n).items.getName("Tylko Włócznia").update({ "system.koszt": 12 }), N);
  await odswiez(); await gotowe();
  R.ok("zmiana w trakcie: pominięta z ostrzeżeniem", (await item("Tylko Włócznia")).system.koszt === 12 && await gr.locator("#notifications", { hasText: "zmieniły się, gdy lista była otwarta" }).count() > 0);
  R.ok("własna nazwa i koszt zostały", (await item("Moja Szkoła"))?.system.koszt === 5);
});

await krok("gotowa postać: Szlachta i atuty z początkiem gry", async () => {
  const flaga = p => ({ flags: { [T]: { naliczone: p } } });
  await stara(["Szlachta", "Dziecko Ulicy", "Krąg Żywiołów", "Rzemiosło: Skryba"], { ...GOTOWA, sakiewka: { gryfy: 7, grosze: 5 }, umiejetnosci: { etykieta: { poziom: 2 } } },
    { Szlachta: flaga(true), "Dziecko Ulicy": flaga(STARE["Dziecko Ulicy"].system.poczatek), "Rzemiosło: Skryba": flaga(true) });
  const l = await otworz(), start = l.filter(x => /na początku gry/.test(x.nazwa)); console.log(JSON.stringify(start, null, 1));
  R.ok("cztery pozycje początku gry", start.length === 4, start.map(x => x.nazwa));
  R.ok("Krąg doda słowa, Szlachta atuty", /Ogień/.test(start.find(x => /Krąg/.test(x.nazwa))?.tekst) && /Czytanie i Pisanie.*Specjalizacja w Broni/.test(start.find(x => /Szlachta/.test(x.nazwa))?.tekst));
  await okno(gr).screenshot({ path: `${OUT}324-poczatek.png` });
  await odswiez(); await wybierzPierwsze("Specjalizacja w Broni"); await gotowe(); await czekaj(800);
  const p = await postac();
  R.ok("darmowe atuty, Zręczność 2 i słowa", p.koszty["Czytanie i Pisanie"] === 0 && Object.entries(p.koszty).some(([k, v]) => k.startsWith("Specjalizacja w Broni: ") && v === 0) && p.atr === 2 && ["Ogień", "Ziemia", "Powietrze", "Woda"].every(x => p.rzeczy.includes(x)), p);
  R.ok("sakiewka bez zmian, jedno Czytanie", p.grosze === 705 && p.rzeczy.filter(x => x === "Czytanie i Pisanie").length === 1, p.grosze);
  R.ok("po odświeżeniu wszystko aktualne", await otworz() === null, await okno(gr).count() ? await lista(gr) : "");
  await gr.evaluate(n => game.actors.getName(n).items.getName("Dziecko Ulicy").delete(), N);
  R.ok("usunięty atut zabiera Zręczność", await az(async () => (await postac()).atr === 1));
});

await krok("gotowa postać: Trening Magiczny u Szlachcica z ręcznie dodaną Specjalizacją", async () => {
  const dawny = STARE["Trening Magiczny"].system.poczatek;
  await stara(["Szlachta", "Trening Magiczny"], { ...GOTOWA, umiejetnosci: { etykieta: { poziom: 2 } } }, { Szlachta: { flags: { [T]: { naliczone: true } } }, "Trening Magiczny": { flags: { [T]: { naliczone: dawny } } } });
  await gr.evaluate(n => game.actors.getName(n).createEmbeddedDocuments("Item", [{ name: "Specjalizacja Magiczna (Iluzje)", type: "cecha", system: { rodzaj: "magiczna", koszt: 0 } }]), N);
  let l = await otworz(); const tm = l.find(x => x.nazwa === "Trening Magiczny: na początku gry");
  R.ok("pozycja odznaczona, bo Specjalizacja już jest", tm?.jest === false && /postać ma już: Specjalizacja Magiczna \(Iluzje\)/.test(tm.uwaga), tm);
  // Bez odświeżonego Treningu Szlachcic dostaje jeszcze pytanie o Specjalizację w Broni; zamykamy je.
  await odswiez(); await zamknijWybor(gr, "Specjalizacja w Broni"); await gotowe(); await czekaj(600);
  R.ok("Szlachta daje Czytanie za 0 PD", (await postac()).koszty["Czytanie i Pisanie"] === 0, (await postac()).koszty);
  await gr.evaluate(n => game.actors.getName(n).items.getName("Specjalizacja Magiczna (Iluzje)").delete(), N);
  l = await otworz(); R.ok("odznaczona pozycja wraca na listę, już zaznaczona", l?.find(x => x.nazwa === "Trening Magiczny: na początku gry")?.jest === true, l);
  await odswiez(); const o = okno(gr, "Specjalizacja Magiczna"); await o.waitFor(); await o.locator("input[name=tekst]").fill("Iluzje"); await o.locator("button[data-action=ok]").click();
  for (const nr of [1, 2]) await wybierzPierwsze(`zaklęcie ${nr} z 3`); await zamknijWybor(gr, "zaklęcie 3 z 3"); await gotowe();
  const p = await postac();
  R.ok("Specjalizacja za 0 PD, 2 zaklęcia, kupiona Etykieta 2 została", p.koszty["Specjalizacja Magiczna (Iluzje)"] === 0 && p.etykieta === 2 && !Object.keys(p.koszty).some(k => k.startsWith("Specjalizacja w Broni")), p);
});

await krok("tworzona postać i atut, którego początku gracz nie przyjął", async () => {
  await stara(["Dziecko Ulicy"], {}, { "Dziecko Ulicy": { flags: { [T]: { naliczone: STARE["Dziecko Ulicy"].system.poczatek } } } });
  await otworz(); await odswiez(); await gotowe(); R.ok("tworzona: Zręczność 2", await az(async () => (await postac()).atr === 2), await postac());
  await usunPostacie(); await stara(["Dziecko Ulicy"]);
  const l = await otworz(); R.ok("gotowa po odmowie: tylko zapis", /tylko jego zapis/.test(poz(l, "Dziecko Ulicy: na początku gry")?.tekst), l);
  await odswiez(); await gotowe(); await czekaj(500); R.ok("Zręczność bez zmian", (await postac()).atr === 1);
});

await krok("bestia, wszystkie karty naraz i uprawnienia", async () => {
  await stara(["Szkoła Proporca"]);
  await mg.evaluate(async g => { await Actor.create({ ...g, name: "T33 Gryf" }); }, STARE.Gryf);
  const l = await otworz(mg, "T33 Gryf"); R.ok("Gryf ma zmienioną cechę", l?.length === 1 && l[0].jest, l);
  await mg.screenshot({ path: `${OUT}324-bestia.png` }); await zamknij(mg);
  await mg.evaluate(async () => { for (const a of [...foundry.applications.instances.values()]) if (a.element?.matches?.(".sheet")) await a.close(); ui.sidebar.changeTab("actors", "primary"); });
  await mg.locator(".eleora-odswiez-karty button").first().click(); await okno(mg).waitFor({ timeout: 60000 });
  const grupy = await okno(mg).locator(".odswiez-lista h3").allInnerTexts();
  R.ok("lista MG ma obie karty", grupy.some(x => /T33 Gryf/i.test(x)) && grupy.some(x => /T33 Stara/i.test(x)), grupy.length);
  await okno(mg).screenshot({ path: `${OUT}324-mg.png` });
  await okno(mg).locator("[data-zaznacz=nie]").click();
  await okno(mg).locator("input[data-klucz]").evaluateAll((l, n) => { const u = game.actors.filter(a => n.includes(a.name)).map(a => a.uuid); for (const e of l) if (u.includes(e.dataset.aktor)) e.checked = true; }, ["T33 Gryf", N]);
  await odswiez(mg); await gotowe(mg);
  R.ok("obie karty odświeżone", (await item("Szkoła Proporca", mg)).system.koszt === 30 && await otworz(mg, "T33 Gryf") === null);
  R.ok("gracz nie ma przycisku dla wszystkich", await gr.locator(".eleora-odswiez-karty").count() === 0);
  await mg.evaluate(async n => { const a = game.actors.getName(n); await a.update({ [`ownership.${game.users.getName("Gracz").id}`]: 2 }); }, N); await czekaj(500);
  await gr.evaluate(async n => { const s = game.actors.getName(n).sheet; s.zakladka = "ustawienia"; await s.render(true); }, N); await gr.locator(".zakladka-ustawienia:not(.ukryta)").waitFor();
  R.ok("bez praw do karty nie ma przycisku", await gr.locator("button[data-akcja=odswiezKompendium]").count() === 0);
});

await krok("broń przerobiona przez MG i początek gry zmieniony na karcie są odznaczone", async () => {
  await stara([]);
  await mg.evaluate(async n => { const daj = async (k, nazwa, zmiana) => { const p = game.packs.get(`tales-of-eleora-core.${k}`), d = await p.getDocument((await p.getIndex()).find(x => x.name === nazwa)._id);
      return foundry.utils.mergeObject(game.items.fromCompendium(d), zmiana); };
    await game.actors.getName(n).createEmbeddedDocuments("Item", [await daj("bron", "Czekota", { name: "Topór Gniewu", system: { obrazenia: 5, opis: "" } }), await daj("plemiona", "Szlachta", {})], { eleoraBezPytan: true, eleoraSynchronizacja: true }); }, N);
  await az(async () => (await item("Szlachta"))?.flags[T]?.skroty?.atuty && (await item("Topór Gniewu"))?.flags[T]?.skroty); await czekaj(500);
  await gr.evaluate(n => game.actors.getName(n).items.getName("Szlachta").update({ "system.atuty": [] }), N);
  const l = await otworz();
  R.ok("obie pozycje: zmienione ręcznie", l?.length === 2 && l.every(x => !x.jest && x.uwaga === "zmienione ręcznie"), l); await zamknij();
});

await krok("niepowiązany żeton: własne stają się tylko odświeżone rzeczy", async () => {
  const w = await mg.evaluate(async ([g, MOD]) => {
    const { listaOdswiezania, odswiezPozycje } = await import(MOD + "postac/odswiezanie.mjs");
    const a = await Actor.create({ ...g, name: "T33 Gryf" }), s = await Scene.create({ name: "T33 scena" });
    try {
      const [t] = await s.createEmbeddedDocuments("Token", [(await a.getTokenDocument({ x: 0, y: 0, actorLink: false })).toObject()]);
      const [{ pozycje }] = await listaOdswiezania([t.actor]);
      const r = await odswiezPozycje(t.actor, new Map(pozycje.map(p => [p.klucz, p.odcisk])));
      return { ile: r.ile, delta: t.delta.toObject().items.length, wszystkie: a.items.size, potem: (await listaOdswiezania([t.actor])).length };
    } finally { await s.delete(); }
  }, [STARE.Gryf, MOD]);
  R.ok("tylko jedna rzecz w żetonie", w.ile === 1 && w.delta === 1 && w.wszystkie > 1 && w.potem === 0, w);
});

await krok("wygląd przycisku na karcie", async () => {
  await stara(["Szkoła Proporca"]);
  await gr.evaluate(async n => { const s = game.actors.getName(n).sheet; s.zakladka = "ustawienia"; await s.render(true); }, N); await czekaj(700);
  await gr.locator(".sheet").last().screenshot({ path: `${OUT}324-ustawienia.png` });
  R.ok("przycisk jest", await gr.locator("button[data-akcja=odswiezKompendium]").isVisible());
});

await usunPostacie();
// cycleTokens: samo Foundry przy wyłączonej mapie, gdy zmieniają się prawa gracza do postaci.
const bledy = [...mg.bledy, ...gr.bledy].filter(x => !x.includes("cycleTokens"));
R.ok("bez błędów w konsoli", !bledy.length, bledy.slice(0, 5));
R.podsumuj(); await b.close(); process.exit(0);
