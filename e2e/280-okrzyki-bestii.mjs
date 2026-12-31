// Okrzyki bestii: ramka „Okrzyki” na karcie, kości równe Atakowi, Rozpraszający Krzyk Gryfa i przycisk „Brudne Sztuczki”.
// Konta Gamemaster + Gracz; postacie „T280 …”, scena „T280 Okrzyki”. Uruchomienie: node 280-okrzyki-bestii.mjs [wyrażenie z nazwą kroku]
import { start, utworz, celuj, okno, wyslijOkno, zamknijOknoTestu, stan, reset, ileW, wiad, przycisk, odczytOkna, ile,
  kosci, czekaj, az, li, motyw, T, OUT } from "./pomoc-230.mjs";

const { R, mg, gr, krok, koniec } = await start("280", { gracz: true });
const P = "T280 ", S = P + "Okrzyki";
const WILK = P + "Wilk", GRYF = P + "Gryf", HER = P + "Herold", SMI = P + "Śmiałek", ORK = P + "Ork";
const WSZYSCY = [WILK, GRYF, HER, SMI, ORK];
/** Stan świata sprzed zestawu, do przywrócenia. */
let przedtem = null;

/** Usuwa postacie, sceny i walki tego zestawu (także po przerwanym uruchomieniu). */
const usunSwoje = () => mg.evaluate(async ([P, S]) => {
  for (const s of game.scenes.filter(s => s.name === S)) {
    for (const c of game.combats.filter(c => c.scene?.id === s.id)) await c.delete();
    await s.delete();
  }
  for (const a of game.actors.filter(a => a.name.startsWith(P))) await a.delete();
}, [P, S]);

/** Otwiera kartę bestii i czeka na ramkę „Okrzyki”. */
async function karta(n) {
  await mg.evaluate(async n => { await game.actors.getName(n).sheet.render(true); }, n);
  const jest = await az(() => mg.evaluate(n => !!game.actors.getName(n).sheet.element?.querySelector(".okrzyki-bestii"), n), 10000);
  if (!jest) throw new Error(`karta ${n} nie ma ramki „Okrzyki”`);
  await czekaj(400);
}
/** Klik elementu na otwartej karcie; `tekst`: początek napisu na przycisku. */
async function klikKarty(n, sel, tekst = "") {
  const ok = await az(() => mg.evaluate(([n, sel, tekst]) => {
    const b = [...(game.actors.getName(n).sheet.element?.querySelectorAll(sel) ?? [])].find(b => b.textContent.trim().startsWith(tekst));
    if (!b) return false;
    b.click(); return true;
  }, [n, sel, tekst]));
  if (!ok) throw new Error(`na karcie ${n} nie ma „${sel}” ${tekst}`);
}
const atak = n => mg.evaluate(n => game.actors.getName(n).system.bestia.atak, n);
const przedmiot = (n, nazwa) => mg.evaluate(([n, nazwa]) => game.actors.getName(n).items.getName(nazwa)?.id ?? null, [n, nazwa]);
const wOkrzykach = (id, koszt) => `.okrzyki-bestii li[data-item-id="${id}"] button[data-action=rzutOkrzyku][data-koszt=${koszt}]`;
/** Otwarte okno testu: wiersze, suma i ostrzeżenia. */
async function odczyt() { const o = okno(mg); await o.waitFor({ timeout: 10000 }); await czekaj(400); return odczytOkna(o); }
/** „Rzuć” w otwartym oknie z tyloma sukcesami; zwraca id karty rzutu. */
async function rzuc(sukcesy) {
  const n0 = await ileW(mg);
  await kosci(mg, ile(sukcesy)); await wyslijOkno(mg); await kosci(mg, []);
  const id = await az(() => mg.evaluate(([n0, T]) => game.messages.contents.slice(n0).find(m => m.getFlag(T, "karta")?.okrzyk)?.id, [n0, T]), 9000);
  if (!id) throw new Error("po rzucie nie ma karty okrzyku");
  return id;
}
const cele = id => mg.evaluate(([id, T]) => (game.messages.get(id).getFlag(T, "karta").spor?.cele ?? []).map(c => ({ nazwa: c.nazwa, odpowiedz: !!c.odpowiedz })), [id, T]);
/** Cel odpowiada Hartem na stronie `p` (bez okna) z tyloma sukcesami. */
async function odpowiedz(p, id, nazwa, sukcesy) {
  const i = (await cele(id)).findIndex(c => c.nazwa === nazwa);
  if (i < 0) throw new Error(`na karcie nie ma celu ${nazwa}`);
  await kosci(p, ile(sukcesy));
  const ok = await az(() => p.evaluate(([id, i]) => {
    const b = document.querySelector(`.chat-log li[data-message-id="${id}"] button[data-akcja=spor][data-cel="${i}"]`);
    if (!b) return false;
    b.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, shiftKey: true })); return true;
  }, [id, i]), 8000);
  if (!ok) throw new Error(`${nazwa} nie ma przycisku odpowiedzi`);
  if (!await az(async () => (await cele(id))[i].odpowiedz, 10000)) throw new Error(`odpowiedź ${nazwa} nie zapisała się na karcie`);
  await kosci(p, []); await czekaj(900);
}
/** Przyciski „Nałóż: …” na karcie u MG. */
const nalozenia = async id => ((await wiad(mg, 0)).find(m => m.id === id)?.przyciski ?? []).filter(t => t.startsWith("Nałóż: "));
const maStan = async (n, klucz) => (await stan(mg, n)).efekty.some(e => e.stany.some(s => s.startsWith(klucz + ":")));
const zamknijKarty = () => mg.evaluate(async () => { for (const a of [...foundry.applications.instances.values()]) if (a.document instanceof Actor) await a.close(); });

await krok("przygotuj", async () => {
  await usunSwoje();
  przedtem = await mg.evaluate(T => ({ scena: game.scenes.active?.id ?? null, ui: foundry.utils.deepClone(game.settings.get("core", "uiConfig")),
    nakladanie: game.settings.get(T, "nakladanieEfektow"), wiadomosci: game.messages.map(m => m.id) }), T);
  await mg.evaluate(T => game.settings.set(T, "nakladanieEfektow", "recznie"), T);
  const brak = await utworz(mg, [
    { name: WILK, bestia: "Wilk" }, { name: GRYF, bestia: "Gryf" },
    { name: HER, items: [["okrzyki", "Groźba"]], system: { umiejetnosci: { zastraszanie: { poziom: 2 } } } },
    { name: SMI, gracz: true }, { name: ORK, atr: { intelekt: 5, wola: 5 } }
  ]);
  await mg.evaluate(async ([S]) => {
    const s = await Scene.create({ name: S, width: 2000, height: 1200, padding: 0, grid: { size: 100, type: 1, distance: 1, units: "m" }, tokenVision: false, fog: { exploration: false } });
    await s.activate();
  }, [S]);
  for (const p of [mg, gr]) await p.waitForFunction(S => canvas.ready && canvas.scene?.name === S, S, { timeout: 30000 });
  await mg.evaluate(async ([S, lista]) => {
    const s = game.scenes.getName(S), dane = [];
    for (const [n, x, y] of lista) dane.push({ ...(await game.actors.getName(n).getTokenDocument()).toObject(), name: n, x: x * 100, y: y * 100, width: 1, height: 1, hidden: false, actorLink: true });
    await s.createEmbeddedDocuments("Token", dane);
  }, [S, [[WILK, 5, 5], [SMI, 6, 5], [HER, 5, 6], [GRYF, 7, 6], [ORK, 8, 6]]]);
  for (const p of [mg, gr]) await p.waitForFunction(([S, n]) => canvas.ready && canvas.scene?.name === S && n.every(x => canvas.tokens.placeables.some(t => t.name === x && !t.destroyed)), [S, WSZYSCY], { timeout: 20000 });
  await motyw(mg, "dark"); await czekaj(500); await mg.waitForFunction(() => canvas.ready);
  R.ok("wpisy z kompendiów są na miejscu", !brak.length, brak);
});

let grozba = null;
await krok("okrzyk z listy: „+” na karcie Wilka dodaje Groźbę", async () => {
  await reset(mg, WSZYSCY); await karta(WILK);
  const pusta = await mg.evaluate(n => game.actors.getName(n).sheet.element.querySelector(".okrzyki-bestii .wskazowka")?.textContent.trim() ?? "", WILK);
  R.ok("bestia zaczyna bez okrzyków, a ramka mówi, jak je dodać", /^Brak okrzyków/.test(pusta), pusta);
  await klikKarty(WILK, ".okrzyki-bestii [data-action=itemDodaj][data-typ=okrzyk]");
  const w = mg.locator(".eleora-okno-wyboru").last(); await w.waitFor({ timeout: 10000 });
  await w.locator("label:visible").filter({ has: mg.locator(".nazwa", { hasText: /^\s*Groźba\s*$/ }) }).first().locator("input").check();
  await w.locator("button[data-action=ok]").click(); await w.waitFor({ state: "detached" });
  grozba = await az(() => przedmiot(WILK, "Groźba"), 8000);
  const wiersz = await az(() => mg.evaluate(([n, id]) => game.actors.getName(n).sheet.element.querySelector(`.okrzyki-bestii li[data-item-id="${id}"] .info`)?.textContent.trim() ?? null, [WILK, grozba]));
  R.ok("wiersz okrzyku podaje liczbę kości Ataku i „przeciw Hartowi”", wiersz === `${await atak(WILK)}k · przeciw Hartowi`, wiersz);
});

await krok("okrzyk Wilka: kości Ataku, koszt A i R, Przerażenie", async () => {
  grozba ??= await przedmiot(WILK, "Groźba");
  await reset(mg, WSZYSCY); await karta(WILK); await celuj(mg, SMI);
  const przed = await stan(mg, WILK);
  await klikKarty(WILK, wOkrzykach(grozba, "akcja"));
  const o = await odczyt();
  R.ok("okno: tyle kości, ile Ataku, z Siły i Zręczności", o.suma === await atak(WILK) && o.wiersze.map(w => w.n).join() === "Siła,Zręczność", { suma: o.suma, wiersze: o.wiersze });
  const id = await rzuc(4);
  const poA = await az(async () => { const s = await stan(mg, WILK); return s.A === przed.A - 1 && s; });
  R.ok("przycisk A zabiera Akcję, a nie Reakcję", !!poA && poA.R === przed.R, [przed.A, przed.R, poA?.A, poA?.R]);
  R.ok("karta ma podpis „Atak”", await mg.evaluate(id => document.querySelector(`.chat-log li[data-message-id="${id}"] .podtytul`)?.textContent.trim(), id) === "Atak");
  R.ok("przed odpowiedzią celu nie ma „Nałóż”", !(await nalozenia(id)).length, await nalozenia(id));
  await odpowiedz(gr, id, SMI, 0);
  R.ok("po przegranym Harcie jest „Nałóż” na cel", (await nalozenia(id)).join() === `Nałóż: ${SMI}`, await nalozenia(id));
  await przycisk(mg, id, `Nałóż: ${SMI}`);
  R.ok("cel jest Przerażony", await az(() => maStan(SMI, "przerazenie")), (await stan(mg, SMI)).efekty);

  await reset(mg, WSZYSCY); await celuj(mg, SMI);
  await klikKarty(WILK, wOkrzykach(grozba, "reakcja")); await odczyt();
  const id2 = await rzuc(1);
  const poR = await az(async () => { const s = await stan(mg, WILK); return s.R === przed.R - 1 && s; });
  R.ok("przycisk R zabiera Reakcję, a nie Akcję", !!poR && poR.A === przed.A, [przed.A, przed.R, poR?.A, poR?.R]);
  await odpowiedz(gr, id2, SMI, 5);
  R.ok("cel, który wygrał Hartem, nie ma „Nałóż”", !(await nalozenia(id2)).length, await nalozenia(id2));
});

await krok("poprawka MG do Ataku zmienia też okrzyk", async () => {
  grozba ??= await przedmiot(WILK, "Groźba");
  await reset(mg, WSZYSCY); await karta(WILK); await celuj(mg, SMI);
  const przed = await atak(WILK);
  await mg.evaluate(n => game.actors.getName(n).update({ "system.bestia.modAtaku": 2 }), WILK); await czekaj(500);
  await klikKarty(WILK, wOkrzykach(grozba, "akcja"));
  const o = await odczyt();
  R.ok("okno ma 2 kości więcej, w osobnym wierszu", o.suma === przed + 2 && o.wiersze.some(w => w.n === "Poprawka Ataku (MG)"), { suma: o.suma, wiersze: o.wiersze });
  await zamknijOknoTestu(mg);
  await mg.evaluate(n => game.actors.getName(n).update({ "system.bestia.modAtaku": 0 }), WILK);
});

await krok("Rozpraszający Krzyk Gryfa: test sporny z dwoma celami", async () => {
  await reset(mg, WSZYSCY); await karta(GRYF); await celuj(mg, SMI, ORK);
  const przed = await stan(mg, GRYF), krzyk = await przedmiot(GRYF, "Rozpraszający Krzyk");
  await klikKarty(GRYF, `li[data-item-id="${krzyk}"] button.akcja-bestii`);
  const o = await odczyt();
  R.ok("okno: tyle kości, ile Ataku", o.suma === await atak(GRYF), { suma: o.suma, wiersze: o.wiersze });
  R.ok("dwa cele obok: bez ostrzeżeń o liczbie celów i zasięgu", !/celów|Dalej niż/.test(o.uwaga), o.uwaga);
  R.ok("test sporny wymienia oba cele", o.spor.includes(SMI) && o.spor.includes(ORK), o.spor);
  const id = await rzuc(3);
  const po = await az(async () => { const s = await stan(mg, GRYF); return s.A === przed.A - 1 && s; });
  R.ok("Krzyk zabiera jedną Akcję", !!po && po.R === przed.R, [przed.A, przed.R, po?.A, po?.R]);
  R.ok("3 sukcesy dają 1 Zaliczenie", (await li(mg, id).innerText()).includes("Zaliczenia: 1"));
  await odpowiedz(gr, id, SMI, 0); await odpowiedz(mg, id, ORK, 8);
  R.ok("„Nałóż” jest tylko na przegranego", (await nalozenia(id)).join() === `Nałóż: ${SMI}`, await nalozenia(id));
  await przycisk(mg, id, `Nałóż: ${SMI}`);
  R.ok("przegrany jest Rozproszony, a wygrany nie", await az(() => maStan(SMI, "rozproszenie")) && !await maStan(ORK, "rozproszenie"), [(await stan(mg, SMI)).efekty, (await stan(mg, ORK)).efekty]);
  await li(mg, id).screenshot({ path: OUT + "280-krzyk-czat.png" });
});

await krok("„Brudne Sztuczki” na karcie bestii", async () => {
  await reset(mg, WSZYSCY); await karta(WILK);
  const przed = await stan(mg, WILK), n0 = await ileW(mg);
  const ileP = await mg.evaluate(n => [...game.actors.getName(n).sheet.element.querySelectorAll("button")].filter(b => b.textContent.trim() === "Brudne Sztuczki").length, WILK);
  R.ok("karta ma jeden taki przycisk", ileP === 1, ileP);
  await klikKarty(WILK, ".statystyka.akcje button[data-akcja=zdolnosc]", "Brudne Sztuczki");
  const o = mg.locator(".application.dialog", { hasText: "Oślepienie" }).last(); await o.waitFor();
  await o.locator("input[value=powalenie]").check(); await o.locator("button[data-action=ok]").click();
  const m = await az(async () => (await wiad(mg, n0)).find(m => /Brudne Sztuczki/.test(m.t)));
  R.ok("czat podaje wybrany efekt", /Przygotowany efekt: Powalenie/.test(m?.t ?? ""), m?.t);
  const po = await az(async () => { const s = await stan(mg, WILK); return s.R === przed.R - 1 && s; });
  R.ok("przycisk zabiera Reakcję, a nie Akcję", !!po && po.A === przed.A, [przed.A, przed.R, po?.A, po?.R]);
});

await krok("zwykła postać liczy okrzyk po staremu", async () => {
  await zamknijKarty(); await reset(mg, WSZYSCY); await celuj(mg, SMI);
  await mg.evaluate(n => { const a = canvas.tokens.placeables.find(t => t.name === n).actor; import("/systems/tales-of-eleora/module/walka/magia.mjs").then(m => m.rzutOkrzyku(a, a.items.getName("Groźba"))); }, HER);
  const o = await odczyt();
  R.ok("okno: Charyzma 3 i Zastraszanie 2, razem 5 kości", o.suma === 5 && o.wiersze.map(w => w.n).join() === "Charyzma,Zastraszanie", { suma: o.suma, wiersze: o.wiersze });
  await zamknijOknoTestu(mg);
});

await krok("wygląd karty bestii w ciemnym motywie", async () => {
  await zamknijKarty(); await karta(WILK);
  const plik = async (n, nazwa) => { const el = await mg.evaluateHandle(n => game.actors.getName(n).sheet.element, n); await el.asElement().screenshot({ path: OUT + nazwa }); };
  await plik(WILK, "280-wilk-gora.png");
  const w = await mg.evaluate(n => {
    const r = game.actors.getName(n).sheet.element.querySelector(".okrzyki-bestii"); r.scrollIntoView({ block: "center" });
    return { szer: r.scrollWidth <= r.clientWidth + 1, wys: r.offsetHeight };
  }, WILK);
  await czekaj(400); await plik(WILK, "280-wilk-okrzyki.png");
  R.ok("ramka „Okrzyki” mieści się na szerokość karty", w.szer && w.wys > 0, w);
  await zamknijKarty();
});

await krok("sprzątanie", async () => {
  await zamknijKarty();
  if (przedtem) await mg.evaluate(async ([T, d]) => {
    for (const t of [...game.user.targets]) t.setTarget(false, { releaseOthers: false });
    if (d.scena && game.scenes.has(d.scena)) await game.scenes.get(d.scena).activate();
    await game.settings.set("core", "uiConfig", d.ui);
    await game.settings.set(T, "nakladanieEfektow", d.nakladanie);
    const nowe = game.messages.filter(m => !d.wiadomosci.includes(m.id)).map(m => m.id);
    if (nowe.length) await ChatMessage.deleteDocuments(nowe);
  }, [T, przedtem]);
  await czekaj(1500);
  await usunSwoje();
  R.ok("nie zostały postacie ani scena zestawu", await mg.evaluate(P => !game.actors.some(a => a.name.startsWith(P)) && !game.scenes.some(s => s.name.startsWith(P)), P));
});
await koniec();
