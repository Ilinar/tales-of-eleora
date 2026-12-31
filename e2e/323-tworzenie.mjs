// Tworzenie postaci: darmowe atuty Szlachty i Mieszczanina, Trening Magiczny z zaklęciami, atrybuty z atutów, Krąg Żywiołów,
// drugie Pochodzenie Mieszańca, tryby limitów i PD, które przepadają.
// MG + Gracz, bez mapy: BEZMAPY=1 node 323-tworzenie.mjs [wyrażenie kroku]. Postać „T32 Nowy” powstaje na nowo w każdym kroku.
import fs from "node:fs";
import { przegladarka, zaloguj, Raport, zamknijWybor, czekaj, az, eq, dialog, T, MOD, OUT, motyw } from "./pom.mjs";

fs.mkdirSync(OUT, { recursive: true });
const R = new Raport(), b = await przegladarka();
const [mg, gr] = await Promise.all([zaloguj(b, "Gamemaster"), zaloguj(b, "Gracz")]);
const N = "T32 Nowy", CORE = "tales-of-eleora-core.", CP = "Czytanie i Pisanie";
let blad = 0;
const nowa = () => mg.evaluate(async n => {
  for (const a of game.actors.filter(a => a.name === n)) await a.delete();
  await Actor.create({ name: n, type: "postac", ownership: { default: 0, [game.users.getName("Gracz").id]: 3 } });
}, N);
const krok = async (n, f) => {
  if (process.argv[2] && !new RegExp(process.argv[2]).test(n)) return;
  console.log(`— ${n}`);
  try {
    await nowa(); await az(() => gr.evaluate(n => !!game.actors.getName(n), N));
    await Promise.race([f(), czekaj(120000).then(() => { throw new Error("limit 120 s"); })]);
  } catch (e) {
    R.ok(n, false, e.message.slice(0, 600));
    await gr.screenshot({ path: `${OUT}323-blad-${++blad}.png` }).catch(() => {});
  }
  await gr.evaluate(async () => { for (const a of [...foundry.applications.instances.values()]) if (a.element?.matches?.(".dialog, .kreator-postaci, .sheet")) await a.close(); }).catch(() => {});
};
const dodaj = (pack, nazwa, zastap = false) => gr.evaluate(async ([pack, nazwa, n, zastap]) => {
  const k = game.packs.get(pack), i = (await k.getIndex()).find(x => x.name === nazwa);
  await game.actors.getName(n).createEmbeddedDocuments("Item", [game.items.fromCompendium(await k.getDocument(i._id))], zastap ? { eleoraZastap: true } : {});
}, [CORE + pack, nazwa, N, zastap]);
const usun = nazwa => gr.evaluate(([nazwa, n]) => game.actors.getName(n).items.getName(nazwa).delete(), [nazwa, N]);
const karta = () => gr.evaluate(n => { const a = game.actors.getName(n), s = a.system; return {
  atuty: Object.fromEntries(a.items.filter(i => i.type === "cecha").map(i => [i.name, i.system.koszt])),
  zaklecia: a.items.filter(i => ["slowo", "emanacja", "modlitwa"].includes(i.type)).map(i => i.name).sort(),
  um: Object.fromEntries(Object.entries(s.umiejetnosci).filter(([, u]) => u.poziom).map(([k, u]) => [k, u.poziom])),
  atr: Object.fromEntries(Object.entries(s.atrybuty).map(([k, x]) => [k, x.wartosc])),
  wydane: s.pd.wydane, max: s.pd.max, grosze: s.sakiewka.gryfy * 100 + s.sakiewka.grosze }; }, N);
const czekajNa = async (nazwa, f) => { const w = await az(async () => { const k = await karta(); return f(k) && k; }); R.ok(nazwa, w, w ? "" : await karta()); await czekaj(250); return w; };
const okno = tytul => gr.locator(".application.dialog", { has: gr.locator(".window-title", { hasText: tytul }) }).last();
/** Wybierz pozycję w oknie o tym tytule (bez nazwy: pierwszą) i poczekaj, aż okno zniknie. */
async function wybierz(tytul, nazwa = null) {
  const o = okno(tytul); await o.waitFor({ timeout: 10000 });
  const l = nazwa ? o.locator("label", { has: gr.locator(".nazwa", { hasText: nazwa }) }).first() : o.locator("label:visible").first();
  const n = (await l.locator(".nazwa").innerText()).trim();
  await l.locator("input").check();
  const el = await o.elementHandle(); await o.locator("button[data-action=ok]").click();
  await gr.waitForFunction(e => !e.isConnected, el, { timeout: 10000 }); await czekaj(300);
  return n;
}
async function wpisz(tytul, tekst) {
  const o = okno(tytul); await o.waitFor({ timeout: 10000 }); await o.locator("input[name=tekst]").fill(tekst);
  const el = await o.elementHandle(); await o.locator("button[data-action=ok]").click();
  await gr.waitForFunction(e => !e.isConnected, el, { timeout: 10000 }); await czekaj(300);
}
async function kreator(k) {
  await gr.evaluate(async ([n, M]) => { const { KreatorPostaci } = await import(M + "apps/kreator-postaci.mjs"); KreatorPostaci.otworz(game.actors.getName(n)); }, [N, MOD]);
  const kr = gr.locator(".kreator-postaci").last(); await kr.waitFor(); await kr.locator(`.kreator-kroki [data-krok=${k}]`).click(); await czekaj(900);
  return kr;
}
const sb = k => Object.keys(k.atuty).filter(n => n.startsWith("Specjalizacja w Broni"));

await krok("Szlachta: Czytanie i Pisanie i wybrana Specjalizacja za 0 PD", async () => {
  await dodaj("plemiona", "Szlachta"); const t = await dialog(gr, "yes");
  R.ok("okno stanu wymienia atuty", /Czytanie i Pisanie, Specjalizacja w Broni/.test(t), t);
  await zamknijWybor(gr, "Specjalizacja w Broni");
  await czekajNa("zamknięte okno: Czytanie jest, Specjalizacji nie ma", k => k.atuty[CP] === 0 && !sb(k).length);
  const kr = await kreator("koniec"); const uwagi = (await kr.locator(".uwagi li").allInnerTexts()).join(" | ");
  R.ok("uwaga mówi, czego brakuje", /Szlachta: do wyboru zostało: Specjalizacja w Broni/.test(uwagi), uwagi);
  await kr.locator(".kreator-kroki [data-krok=stan]").click(); await czekaj(900); await gr.screenshot({ path: OUT + "323-stan.png" });
  await kr.locator("[data-action=wyborDarmowych]").click(); await wybierz("Specjalizacja w Broni", "Kolna");
  const k = await czekajNa("Specjalizacja: Kolna za 0 PD, wydane tylko 60 za stan", k => k.atuty["Specjalizacja w Broni: Kolna"] === 0 && k.wydane === 60);
  R.ok("sakiewka 1 Gryf", k?.grosze === 100, k?.grosze);
  await az(async () => await kr.locator("[data-action=wyborDarmowych]").count() === 0);
  R.ok("przycisk zniknął", await kr.locator("[data-action=wyborDarmowych]").count() === 0);
  await kr.locator(".kreator-kroki [data-krok=atuty]").click(); await czekaj(1200);
  R.ok("krok Atuty nie proponuje Czytania i Pisania", await kr.locator(".grupa-atutow [data-action=dodajAtut]").count() > 50 && await kr.locator(".grupa-atutow li", { hasText: CP }).filter({ has: gr.locator("[data-action=dodajAtut]") }).filter({ has: gr.locator(".nazwa", { hasText: CP }) }).count() === 0);
  await dodaj("plemiona", "Kmieć", true); await dialog(gr, "no");
  await czekajNa("po zmianie stanu atuty znikają", k => !(CP in k.atuty) && !sb(k).length);
});

await krok("okno otwarte za długo i atut przeciągnięty na inną postać", async () => {
  await dodaj("plemiona", "Szlachta"); await dialog(gr, "yes"); await okno("Specjalizacja w Broni").waitFor();
  await dodaj("atuty", "Trening Magiczny"); await zamknijWybor(gr, "Specjalizacja Magiczna");
  await wybierz("Specjalizacja w Broni", "Kolna"); await czekaj(1500);
  R.ok("Trening zabrał Specjalizację, więc stare okno jej nie daje", !sb(await karta()).length, (await karta()).atuty);
  const w = await mg.evaluate(async n => {
    const b = await Actor.create({ name: "T32 Próba", type: "postac" }), a = game.actors.getName(n);
    await b.createEmbeddedDocuments("Item", [a.items.getName("Czytanie i Pisanie").toObject()]);
    await new Promise(r => setTimeout(r, 1000));
    const i = b.items.getName("Czytanie i Pisanie"), w = [i?.system.koszt, i?.flags["tales-of-eleora"]?.odPoczatku ?? null]; await b.delete(); return w;
  }, N);
  R.ok("na innej karcie Czytanie i Pisanie kosztuje 20 PD", eq(w, [20, null]), w);
});

await krok("atut kupiony wcześniej staje się darmowy i znów kosztuje", async () => {
  await dodaj("atuty", CP); await czekajNa("kupiony za 20 PD", k => k.atuty[CP] === 20);
  await dodaj("plemiona", "Szlachta"); await dialog(gr, "yes"); await zamknijWybor(gr, "Specjalizacja w Broni");
  await czekajNa("darmowy, bez drugiej sztuki", k => k.atuty[CP] === 0 && k.wydane === 60);
  await usun("Szlachta"); await czekajNa("bez stanu znów 20 PD", k => k.atuty[CP] === 20 && k.wydane === 20);
});

await krok("Mieszczanin: Rzemiosło ze swoją umiejętnością; Skryba daje Czytanie i Pisanie", async () => {
  await dodaj("plemiona", "Mieszczanin"); await dialog(gr, "yes"); await wybierz("Rzemiosło", "Skryba");
  await czekajNa("Skryba, Wiedza 2 i Czytanie za 0 PD", k => k.atuty["Rzemiosło: Skryba"] === 0 && k.atuty[CP] === 0 && k.um.wiedza === 2 && k.wydane === 30);
  await usun("Mieszczanin"); await czekajNa("po usunięciu stanu znika wszystko", k => !Object.keys(k.atuty).length && !k.um.wiedza && k.wydane === 0);
});

await krok("Trening Magiczny: zabiera Specjalizację w Broni, daje Magiczną i 3 zaklęcia", async () => {
  await dodaj("plemiona", "Szlachta"); await dialog(gr, "yes"); await wybierz("Specjalizacja w Broni", "Kolna"); await czekajNa("Szlachta gotowa", k => sb(k).length === 1);
  await dodaj("atuty", "Trening Magiczny"); await wpisz("Specjalizacja Magiczna", "Iluzje");
  await okno("zaklęcie 1 z 3").waitFor(); await gr.screenshot({ path: OUT + "323-zaklecia.png" });
  R.ok("lista pisze o za niskim atrybucie", /za niski atrybut/.test(await okno("zaklęcie 1 z 3").innerText()));
  await wybierz("zaklęcie 1 z 3"); await wybierz("zaklęcie 2 z 3"); await zamknijWybor(gr, "zaklęcie 3 z 3");
  await czekajNa("Specjalizacja Magiczna 0 PD, bez Specjalizacji w Broni, 2 zaklęcia", k => k.atuty["Specjalizacja Magiczna (Iluzje)"] === 0 && !sb(k).length && k.atuty[CP] === 0 && k.zaklecia.length === 2 && !k.um.etykieta);
  const kr = await kreator("atuty"); await gr.screenshot({ path: OUT + "323-atuty.png" });
  await kr.locator("[data-action=wyborDarmowych]").first().click(); await wybierz("zaklęcie 3 z 3");
  await czekajNa("trzecie zaklęcie", k => k.zaklecia.length === 3 && k.wydane === 70);
  await usun("Trening Magiczny"); await wybierz("Specjalizacja w Broni", "Palna");
  await czekajNa("po usunięciu: Specjalizacja w Broni wraca, zaklęcia znikają", k => sb(k).length === 1 && !k.zaklecia.length && k.um.etykieta === 2 && !("Specjalizacja Magiczna (Iluzje)" in k.atuty));
});

await krok("atrybuty z atutów i Krąg Żywiołów", async () => {
  await dodaj("atuty", "Dziecko Ulicy"); await czekajNa("Zręczność 2 bez kosztu", k => k.atr.zrecznosc === 2 && k.wydane === 30);
  const kr = await kreator("atrybuty"); R.ok("minus przy Zręczności wyłączony", await kr.locator("[data-atrybut=zrecznosc][data-zmiana='-1']").isDisabled());
  await kr.locator("[data-atrybut=zrecznosc][data-zmiana='1']").click(); await czekajNa("poziom 3 za 30 PD", k => k.atr.zrecznosc === 3 && k.wydane === 60);
  await kr.locator("[data-atrybut=zrecznosc][data-zmiana='-1']").click(); await czekajNa("z powrotem 2", k => k.atr.zrecznosc === 2);
  await usun("Dziecko Ulicy"); await czekajNa("po usunięciu Zręczność 1", k => k.atr.zrecznosc === 1 && k.wydane === 0);
  await dodaj("atuty", "Krąg Żywiołów"); await czekajNa("cztery słowa żywiołów", k => eq(k.zaklecia, ["Ogień", "Powietrze", "Woda", "Ziemia"]));
  await usun("Krąg Żywiołów"); await czekajNa("i znikają", k => !k.zaklecia.length);
});

await krok("Mieszaniec: drugie Pochodzenie", async () => {
  const pochodzenie = async (tytul, nazwa) => { const o = okno(tytul); await o.waitFor(); const opcje = await o.locator("input[name=wybor]").evaluateAll(l => l.map(e => e.value)); await o.locator(`input[value="${nazwa}"]`).check(); const el = await o.elementHandle(); await o.locator("button[data-action=ok]").click(); await gr.waitForFunction(e => !e.isConnected, el); return opcje; };
  await dodaj("plemiona", "Rzeczniacy"); await pochodzenie("Pochodzenie", "Napad (Khar)");
  await czekajNa("pierwsze Pochodzenie", k => "Napad (Khar)" in k.atuty);
  await dodaj("atuty", "Mieszaniec"); const opcje = await pochodzenie("drugi wybór", "Dziki Ruch (Turianin)");
  R.ok("bez Khara i Starorzecznego", opcje.length === 7 && !opcje.includes("Napad (Khar)") && !opcje.includes("Ławica (Starorzeczny)"), opcje);
  await czekajNa("oba Pochodzenia, płatny tylko Mieszaniec", k => "Dziki Ruch (Turianin)" in k.atuty && k.wydane === 40);
  await usun("Mieszaniec"); await czekajNa("zostaje pierwsze", k => "Napad (Khar)" in k.atuty && !("Dziki Ruch (Turianin)" in k.atuty));
});

await krok("limity: sztuki, bez limitu i PD, które przepadają", async () => {
  await gr.evaluate(n => game.actors.getName(n).createEmbeddedDocuments("Item", [["A", "negatywna", 40], ["B", "negatywna", 20], ["C", "pozytywna", 60]].map(([name, rodzaj, koszt]) => ({ name, type: "cecha", system: { rodzaj, koszt } }))), N);
  await czekajNa("z 60 PD liczy się 50", k => k.max === 250);
  const kr = await kreator("punkty"), budzet = async () => (await kr.locator(".kreator-budzet").innerText()).replace(/\s+/g, " ");
  R.ok("kreator pisze, że przepada 10 PD", /Przepada 10 PD/.test(await budzet()), await budzet());
  const tryb = async (k, t) => { await kr.locator(`[name='system.tworzenie.tryb${k}']`).selectOption(t); await czekaj(900); };
  await tryb("Negatywnych", "brak"); R.ok("bez limitu: 60 PD, bez uwagi i bez pola liczby", (await karta()).max === 260 && !/Przepada/.test(await budzet()) && await kr.locator("[name='system.tworzenie.limitNegatywnych']").count() === 0);
  await tryb("Negatywnych", "sztuki"); await kr.locator("[name='system.tworzenie.limitNegatywnych']").fill("1"); await gr.keyboard.press("Tab"); await czekaj(900);
  R.ok("1 sztuka: wszystkie PD i ostrzeżenie", (await karta()).max === 260 && /Cechy negatywne: jest ich 2, a limit to 1/.test(await budzet()), await budzet());
  await tryb("Cech", "sztuki"); R.ok("Cechy w sztukach", /60 PD, 1 \/ 50 szt\./.test(await budzet()), await budzet());
  for (const m of ["dark", "light"]) { await motyw(gr, m); await czekaj(500); await gr.screenshot({ path: `${OUT}323-limity-${m}.png` }); }
  const ust = await mg.evaluate(async T => { await game.settings.set(T, "trybAtutow", "brak"); const a = await Actor.create({ name: "T32 Próba", type: "postac" }), w = a.system.tworzenie.trybAtutow; await a.delete(); await game.settings.set(T, "trybAtutow", "pd"); return w; }, T);
  R.ok("nowa postać bierze tryb ze świata", ust === "brak", ust);
});

await mg.evaluate(async n => { for (const a of game.actors.filter(a => a.name === n)) await a.delete(); }, N);
R.ok("bez błędów w konsoli", ![...mg.bledy, ...gr.bledy].length, [...mg.bledy, ...gr.bledy].slice(0, 5));
R.podsumuj(); await b.close(); process.exit(0);
