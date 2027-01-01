// Zakładka Ekwipunek z miejscami na rzeczy: limit i „Ponad limit”, plecak, oba pasy, Dobycie z kafelka za Reakcję i z Shiftem,
// strzał z Kołczanu i oddanie pocisku, rozpakowanie zestawu, wygląd przy ciemnym motywie.
// MG + Gracz, z mapą: node 325-ekwipunek.mjs [wyrażenie kroku]. Postacie „T24 Tragarz” i „T24 Cel” powstają na nowo.
import { start, utworz, scena, celuj, oknoAtaku, reset, stan, czekaj, az, eq, li, motyw, kontrast, ile, P, OUT } from "./pomoc-240.mjs";

const { R, mg, gr, krok, koniec } = await start("325", { gracz: true });
const N = P + "Tragarz", CEL = P + "Cel";
const klik = (l, opcje = {}) => l.first().evaluate((e, o) => e.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, ...o })), opcje);

async function karta(zakladka = "ekwipunek") {
  const id = await gr.evaluate(async n => { const a = game.actors.getName(n); await a.sheet.render(true); return a.sheet.id; }, N);
  const l = gr.locator(`[id="${id}"]`); await l.waitFor();
  await klik(l.locator(`[data-action=zakladka][data-zakladka=${zakladka}]`)); await czekaj(500);
  return l;
}
/** Co widać na zakładce: ramka → licznik, nazwy na kafelkach, wolne miejsca, nazwy na liście „Ponad limit”. */
const widok = async () => (await karta()).locator("[data-ramka-miejsca]").evaluateAll(l => Object.fromEntries(l.map(r => {
  const swoje = s => [...r.querySelectorAll(s)].filter(e => e.closest("[data-ramka-miejsca]") === r);
  const t = e => e?.textContent.replace(/\s+/g, " ").trim() ?? "";
  return [r.dataset.ramkaMiejsca, { licznik: t(swoje(".licz")[0]), kafelki: swoje(".eq-miejsce:not(.puste) .nazwa").map(t), zajete: swoje(".eq-miejsce.zajete .nazwa").map(t),
    wolne: swoje(".eq-miejsce.puste").length, ponad: swoje(".ponad li .nazwa").map(t), lista: swoje("li .nazwa").map(t) }];
})));
const rzecz = nazwa => gr.evaluate(([n, k]) => { const i = game.actors.getName(n).items.getName(k); return i ? { id: i.id, uuid: i.uuid, ...i.system.toObject() } : null; }, [N, nazwa]);
const ciezar = () => gr.evaluate(n => game.actors.getName(n).system.ciezar.wartosc, N);
/** Upuść rzecz z karty na ramkę; `skad`: z którego miejsca idzie sztuka preparatu. */
async function upusc(nazwa, ramka, skad = "") {
  const l = await karta(), { uuid } = await rzecz(nazwa);
  await l.locator(`[data-ramka-miejsca=${ramka}]`).first().evaluate((el, dane) => {
    const dt = new DataTransfer(); dt.setData("text/plain", JSON.stringify(dane));
    for (const typ of ["dragover", "drop"]) el.dispatchEvent(new DragEvent(typ, { bubbles: true, cancelable: true, dataTransfer: dt }));
  }, { type: "Item", uuid, skad });
  await czekaj(900);
}
const powiadomienie = tekst => az(() => gr.evaluate(t => [...document.querySelectorAll("#notifications .notification")].some(e => e.textContent.includes(t)), tekst), 5000);
const czysc = () => gr.evaluate(() => ui.notifications.clear());
/** Nowa postać gracza z podanymi rzeczami; broń nie jest w ręku. */
async function postac(items, dodatkowe = []) {
  for (const p of [mg, gr]) await p.evaluate(async n => { await game.actors.getName(n)?.sheet?.close(); }, N);
  const brak = await utworz(mg, [{ name: N, gracz: true, system: { tworzenie: { zakonczone: true } },
    items: items.map(([pack, nazwa, system = {}]) => [pack, nazwa, { system: { ...(pack === "bron" ? { zalozona: false } : {}), ...system } }]) }, ...dodatkowe]);
  R.ok("wszystkie wpisy są w kompendiach", !brak.length, brak);
  await az(() => gr.evaluate(([n, ile]) => game.actors.getName(n)?.items.size >= ile, [N, items.length])); await czekaj(500); await czysc();
}
const zrzut = async nazwa => {
  for (const m of ["dark", "light"]) { await motyw(gr, m); await czekaj(500); await (await karta()).screenshot({ path: `${OUT}325-${nazwa}-${m}.png` }); }
  await motyw(gr, "dark"); await czekaj(400);
  const k = await kontrast((await karta()).locator(".zakladka-ekwipunek")); R.ok(`${nazwa}: kontrast w ciemnym motywie`, k.min >= 4.5, k);
};

await krok("a limit miejsc", async () => {
  await postac([["bron", "Szabla"], ["bron", "Łuk Krótki"], ["przedmioty", "Kołczan"], ["przedmioty", "Plecak"], ["przedmioty", "Lina z kotwiczką"]]);
  await mg.evaluate(n => game.actors.getName(n).items.getName("Lina z kotwiczką").update({ img: "icons/svg/item-bag.svg" }), N); await czekaj(400);
  const w = await widok(), c0 = await ciezar();
  R.ok("a1 broń i Kołczan zajmują 3 miejsca", w.uzbrojenie.licznik === "3 / 3" && w.uzbrojenie.kafelki.length === 3 && !w.uzbrojenie.ponad.length, w.uzbrojenie);
  R.ok("a2 Plecak zajmuje miejsce użytkowe i ma 3 wolne w środku", w.podreczny.licznik === "2 / 3" && w.podreczny.wolne === 1 && w.plecak?.wolne === 3, [w.podreczny, w.plecak]);
  await mg.evaluate(async n => { const p = game.packs.get("tales-of-eleora-core.bron"), d = await p.getDocument((await p.getIndex()).find(x => x.name === "Nóż")._id);
    await game.actors.getName(n).createEmbeddedDocuments("Item", [game.items.fromCompendium(d)]); }, N);
  await az(async () => !!await rzecz("Nóż")); await czekaj(700);
  const p = await widok(), noz = await rzecz("Nóż");
  R.ok("a3 czwarta broń stoi na liście „Ponad limit”", p.uzbrojenie.kafelki.length === 3 && eq(p.uzbrojenie.ponad, ["Nóż"]) && p.uzbrojenie.licznik.startsWith("4 / 3") && /\+1 Ciężaru/.test(p.uzbrojenie.licznik), p.uzbrojenie);
  R.ok("a4 Ciężar rośnie o 1", await ciezar() === c0 + noz.ciezar + 1, [c0, noz.ciezar, await ciezar()]);
  await zrzut("limit");
});

await krok("b plecak i schowek", async () => {
  await postac([["przedmioty", "Plecak"], ["przedmioty", "Lina z kotwiczką"], ["bron", "Szabla", { zalozona: true }]]);
  await upusc("Lina z kotwiczką", "plecak");
  let w = await widok(); R.ok("b1 lina leży w plecaku", eq(w.plecak.kafelki, ["Lina z kotwiczką"]) && w.podreczny.licznik === "1 / 3", w);
  await czysc(); await upusc("Lina z kotwiczką", "podreczny");
  R.ok("b2 wyjęcie przypomina o Interakcji", await powiadomienie("Interakcji"));
  await upusc("Szabla", "plecak");
  const s = await rzecz("Szabla"); R.ok("b3 broń w plecaku wychodzi z ręki", s.miejsce === "plecak" && s.zalozona === false, [s.miejsce, s.zalozona]);
  await upusc("Szabla", "schowek"); w = await widok();
  R.ok("b4 broń w schowku nie zajmuje miejsca", w.schowek.lista.includes("Szabla") && w.uzbrojenie.licznik === "0 / 3", w.uzbrojenie);
  await upusc("Szabla", "uzbrojenie"); w = await widok(); R.ok("b5 i wraca do Uzbrojenia", w.uzbrojenie.kafelki.includes("Szabla"), w.uzbrojenie);
});

await krok("c Pas Stalomiota", async () => {
  await postac([["przedmioty", "Pas Stalomiota"], ["bron", "Nóż"], ["bron", "Sztylet"], ["bron", "Miecz"]]);
  let w = await widok(); R.ok("c1 pas ma ramkę i nie zajmuje miejsca", !!w.pasBroni && w.uzbrojenie.licznik === "3 / 3" && w.podreczny.licznik === "0 / 3", w);
  await upusc("Nóż", "pasBroni"); await upusc("Sztylet", "pasBroni"); w = await widok();
  R.ok("c2 broń z pasa zajmuje miejsca użytkowe", w.uzbrojenie.licznik === "1 / 3" && w.podreczny.licznik === "2 / 3" && w.podreczny.zajete.length === 2 && w.pasBroni.kafelki.length === 2, w);
  await czysc(); await upusc("Miecz", "pasBroni");
  R.ok("c3 Miecz: ostrzeżenie, ale trafia do pasa", await powiadomienie("nie mieści takich rzeczy") && (await rzecz("Miecz")).miejsce === "pas", (await rzecz("Miecz")).miejsce);
  await zrzut("pas-stalomiota");
  await klik((await karta()).locator("[data-ramka-miejsca=pasBroni] .glowka [data-action=itemPrzelacz]")); await czekaj(900); w = await widok();
  R.ok("c4 po zdjęciu pasa broń wraca do Uzbrojenia", !w.pasBroni && w.uzbrojenie.licznik === "3 / 3" && w.naSobie.lista.includes("Pas Stalomiota"), w);
});

await krok("d Pas Alchemika", async () => {
  const mikstura = await mg.evaluate(async () => [...await game.packs.get("tales-of-eleora-core.receptury").getIndex()].filter(x => x.type === "receptura").map(x => x.name).sort()[0]);
  await postac([["przedmioty", "Pas Alchemika"], ["przedmioty", "Bandaż"], ["receptury", mikstura, { ilosc: 2 }]]);
  let w = await widok(); R.ok("d1 każda sztuka preparatu ma kafelek", w.podreczny.kafelki.filter(x => x.startsWith(mikstura)).length === 2 && w.podreczny.licznik === "3 / 3", w.podreczny);
  await upusc(mikstura, "pasPreparatow", "reka"); await upusc("Bandaż", "pasPreparatow"); w = await widok();
  R.ok("d2 rzeczy z pasa zajmują miejsca na broń", w.uzbrojenie.licznik === "2 / 3" && w.uzbrojenie.zajete.length === 2 && w.podreczny.licznik === "1 / 3", w);
  await zrzut("pas-alchemika");
  await mg.evaluate(([n, m]) => game.actors.getName(n).items.getName(m).update({ "system.ilosc": 0 }), [N, mikstura]); await czekaj(700); w = await widok();
  R.ok("d3 receptury bez sztuk nie ma na zakładce", !JSON.stringify(w).includes(mikstura), w);
});

await krok("e Dobycie z kafelka", async () => {
  await postac([["bron", "Szabla"], ["bron", "Nóż"]]);
  await mg.evaluate(n => game.actors.getName(n).update({ "system.reakcje.wartosc": 1 }), N); await czekaj(400);
  const przycisk = async nazwa => (await karta()).locator("[data-ramka-miejsca=uzbrojenie] .eq-miejsce", { hasText: nazwa }).locator("[data-action=rzeczDobadz]");
  const wReku = async (nazwa, tak) => az(async () => (await rzecz(nazwa)).zalozona === tak, 6000);
  await klik(await przycisk("Szabla")); R.ok("e1 Dobądź: Szabla w ręku, Reakcja zużyta", await wReku("Szabla", true) && await az(async () => (await stan(gr, N)).R === 0), await stan(gr, N));
  await czekaj(800); await czysc(); await klik(await przycisk("Nóż"));
  R.ok("e2 bez Reakcji: Nóż jest w ręku, a licznik R czerwony", await wReku("Nóż", true) && await az(async () => await (await karta()).locator(".licznik-akcji.przekroczone").count() > 0, 4000));
  await czekaj(800); const r = (await stan(gr, N)).R;
  await klik(await przycisk("Nóż"), { shiftKey: true }); R.ok("e3 Shift: Nóż schowany bez Reakcji", await wReku("Nóż", false) && (await stan(gr, N)).R === r, [r, (await stan(gr, N)).R]);
  await mg.evaluate(n => game.actors.getName(n).update({ "system.reakcje.wartosc": 1 }), N); await czekaj(500);
  await klik(await przycisk("Szabla")); R.ok("e4 schowanie też zużywa Reakcję", await wReku("Szabla", false) && await az(async () => (await stan(gr, N)).R === 0), await stan(gr, N));
});

await krok("f strzał z Kołczanu", async () => {
  await postac([["bron", "Łuk Krótki", { zalozona: true }], ["bron", "Nóż", { zalozona: true }], ["przedmioty", "Kołczan"]], [{ name: CEL, disp: -1 }]);
  await scena(mg, gr, [[N, 4, 4], [CEL, 7, 4]]); await reset(mg, [N, CEL]);
  const pociski = async () => (await rzecz("Kołczan")).pociski, pole = async () => (await karta()).locator("[data-pociski]").first().inputValue();
  const p0 = Number(await pole()); R.ok("f1 nowy Kołczan ma 20 pocisków", p0 === 20, p0);
  await celuj(gr, CEL);
  const { id } = await oknoAtaku(gr, N, "Łuk Krótki", { wyslij: true, kosc: ile(3) });
  R.ok("f2 strzał zabiera 1 pocisk", await az(async () => await pociski() === 19), await pociski());
  const napis = li(gr, id).locator("[data-cofnij=pocisk]"); await napis.waitFor();
  R.ok("f3 karta ataku pisze, ile zostało", /19/.test(await napis.innerText()), await napis.innerText());
  await li(gr, id).screenshot({ path: `${OUT}325-karta.png` });
  await napis.dispatchEvent("contextmenu"); R.ok("f4 prawy klik oddaje pocisk", await az(async () => await pociski() === 20), await pociski());
  // MG dopisuje swój znacznik zaraz po strzale, tak jak „System nakłada sam”: znacznik pocisku ma przetrwać.
  await mg.evaluate(() => Hooks.once("createChatMessage", m => m.setFlag("tales-of-eleora", "zastosowania", [...(m.getFlag("tales-of-eleora", "zastosowania") ?? []), { klucz: "proba", rodzaj: "proba" }])));
  await celuj(gr, CEL); const drugi = await oknoAtaku(gr, N, "Łuk Krótki", { wyslij: true, kosc: ile(3) });
  await az(async () => await pociski() === 19); await czekaj(800);
  const klucze = await gr.evaluate(id => (game.messages.get(id).getFlag("tales-of-eleora", "zastosowania") ?? []).map(w => w.klucz).sort(), drugi.id);
  R.ok("f7 zapis MG w tej samej chwili nie gubi znacznika pocisku ani swojego", eq(klucze, ["pocisk", "proba"]), klucze);
  await li(gr, drugi.id).locator("[data-cofnij=pocisk]").dispatchEvent("contextmenu"); R.ok("f8 ten pocisk też można oddać", await az(async () => await pociski() === 20), await pociski());
  await mg.evaluate(n => game.actors.getName(n).items.getName("Kołczan").update({ "system.pociski": 0 }), N); await czekaj(500);
  await celuj(gr, CEL); let o = await oknoAtaku(gr, N, "Łuk Krótki");
  R.ok("f5 bez pocisków okno ostrzega", JSON.stringify(o).includes("brakuje Kołczanu"), o);
  await celuj(gr, CEL); o = await oknoAtaku(gr, N, "Nóż"); R.ok("f6 broń miotana Kołczanu nie potrzebuje", !JSON.stringify(o).includes("Kołczanu"));
});

await krok("g Rozpakuj", async () => {
  await postac([["przedmioty", "Zestaw Podróżny"]]);
  await klik((await karta()).locator("[data-action=rzeczRozpakuj]"));
  await az(async () => !!await rzecz("Plecak")); await czekaj(900);
  const w = await widok(); R.ok("g1 Plecak, a w nim Koce i Skóry i Zestaw Obozowy", eq(w.podreczny.kafelki, ["Plecak"]) && eq([...w.plecak.kafelki].sort(), ["Koce i Skóry", "Zestaw Obozowy"]), w);
  R.ok("g2 zestawu już nie ma", !await rzecz("Zestaw Podróżny"));
});

await krok("h wygląd: „Wszystko”, wąska karta, pusta karta", async () => {
  await postac([["bron", "Szabla", { zalozona: true }], ["bron", "Łuk Krótki"], ["bron", "Miecz"], ["bron", "Nóż"], ["przedmioty", "Kołczan"], ["przedmioty", "Plecak"], ["przedmioty", "Bandaż"], ["pancerze", "Kolczuga"]]);
  await motyw(gr, "dark");
  let l = await karta("wszystko"); const z = l.locator(".zakladka-ekwipunek"); await z.scrollIntoViewIfNeeded(); await czekaj(400);
  await l.screenshot({ path: `${OUT}325-wszystko.png` });
  const szerokosc = () => z.evaluate(e => [e.scrollWidth, e.clientWidth]);
  let s = await szerokosc(); R.ok("h1 „Wszystko”: nic nie wystaje", s[0] <= s[1] + 1, s);
  l = await karta(); await gr.evaluate(n => game.actors.getName(n).sheet.setPosition({ width: 560 }), N); await czekaj(500);
  await l.screenshot({ path: `${OUT}325-waska.png` }); s = await szerokosc(); R.ok("h2 wąska karta: nic nie wystaje", s[0] <= s[1] + 1, s);
  await postac([]); await (await karta()).screenshot({ path: `${OUT}325-pusta.png` });
  const w = await widok(); R.ok("h3 pusta karta ma po 3 wolne miejsca", w.uzbrojenie.wolne === 3 && w.podreczny.wolne === 3, w);
});

await krok("sprzątanie", async () => {
  for (const p of [mg, gr]) await motyw(p, "light");
  await mg.evaluate(async n => { for (const a of game.actors.filter(a => n.includes(a.name))) await a.delete(); }, [N, CEL]);
});
await koniec();
