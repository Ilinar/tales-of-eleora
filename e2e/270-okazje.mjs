// Atak Okazyjny za Przeładowanie i za krytyczną porażkę: przyciski w czacie u MG i gracza, wyjątki Strzelca i Zwiadowcy.
// Konta Gamemaster + Gracz; postacie „T22 O …”, scena „T22 Liczenie”. Uruchomienie: node 270-okazje.mjs [wyrażenie z nazwą kroku]
import { start, utworz, scena, postaw, przesun, walka, bezWalki, reset, ileW, wiad, stan, uzyj, zListy, okno, wyslijOkno,
  oknoAtaku, obrona, kosci, czekaj, az, li, motyw, T, OUT, P } from "./pomoc-230.mjs";
import { menu } from "./pom.mjs";

const { R, mg, gr, krok, koniec } = await start("270", { gracz: true });
const KUS = P + "O Kusznik", STR = P + "O Strzelec", ZWI = P + "O Zwiadowca", ORK = P + "O Ork", BEZ = P + "O Bezbronny", WILK = P + "O Wilk";
const WSZYSCY = [KUS, STR, ZWI, ORK, BEZ, WILK];
const arch = (typ, poziom) => [["archetypy", "Strzelec", {}, "archetyp"], ["archetypy", typ, { system: { poziom } }, "typ"]];
const bron = n => ["bron", n, { system: { zalozona: true, naladowanie: 0, zacieta: false } }];

/** Reszta stoi daleko od siebie, wymienieni na swoich polach [nazwa, x, y]; walka w podanej kolejności. */
async function uklad(lista, kolej = null) {
  await bezWalki(mg);
  let i = 0;
  for (const n of WSZYSCY) if (!lista.some(l => l[0] === n)) await postaw(mg, n, 1 + 3 * i++, 11);
  for (const [n, x, y] of lista) await postaw(mg, n, x, y);
  await reset(mg, WSZYSCY);
  await mg.evaluate(async l => { for (const n of l) { const a = game.actors.getName(n); for (const b of a.items.filter(i => i.type === "bron" && i.system.przeladowanie)) await b.update({ "system.naladowanie": 0, "system.zacieta": false }); } }, [KUS, STR, ZWI]);
  if (kolej) await walka(mg, kolej.map((n, j) => [n, 30 - j]));
  await czekaj(600);
}
/** Teksty widocznych przycisków Ataku Okazyjnego w wiadomości. */
const przyciski = (p, id) => p.evaluate(id => [...document.querySelectorAll(`.chat-log li[data-message-id="${id}"] button`)]
  .filter(b => b.offsetParent && b.textContent.includes("Atak Okazyjny")).map(b => b.textContent.trim()), id);
const nowa = (p, n0, re) => az(async () => (await wiad(p, n0)).find(m => re.test(m.t)) ?? null, 9000);
const PRZ = /Przeładowanie: /;
/** Klik A albo R przy broni na karcie postaci. */
const naladuj = async (p, n, koszt) => {
  await zListy(p, n, "Przeładowanie", { klik: false });
  await p.evaluate(([n, koszt]) => {
    const el = game.actors.getName(n).sheet.element.querySelector(`[data-action=naladuj][data-koszt=${koszt}]`);
    if (!el) throw new Error(`brak przycisku ładowania (${koszt}) na karcie ${n}`);
    el.click();
  }, [n, koszt]);
};
const zamknijKarty = async () => { for (const p of [mg, gr]) await p.evaluate(async () => { for (const a of [...foundry.applications.instances.values()]) if (a.document instanceof Actor) await a.close(); }); };
const cele = p => p.evaluate(() => [...game.user.targets].map(t => t.name));
/** Klik przycisku w wiadomości, potem okno ataku: tytuł, cele, zapłacona Reakcja. */
async function klikOkazji(p, id, kto, naKogo, opis, bron = "Szabla") {
  const przed = (await stan(p, kto)).R;
  await p.evaluate(([id, t]) => [...document.querySelectorAll(`.chat-log li[data-message-id="${id}"] button`)].find(b => b.textContent.trim() === t).click(), [id, `Atak Okazyjny: ${kto}`]);
  const o = okno(p); await o.waitFor({ timeout: 10000 }); await czekaj(500);
  const okienko = (await o.innerText()).replace(/\s+/g, " ").slice(0, 160);
  R.ok(`${opis}: klik wskazuje „${naKogo}” i otwiera okno Ataku Okazyjnego bronią „${bron}”`, (await cele(p)).join() === naKogo && okienko.startsWith(`Atak Okazyjny: ${bron}`), [await cele(p), okienko]);
  await kosci(p, [6]); await wyslijOkno(p);
  R.ok(`${opis}: atak zabiera Reakcję postaci „${kto}”`, await az(async () => (await stan(p, kto)).R === przed - 1), [przed, (await stan(p, kto)).R]);
  await kosci(p, []);
}
/** Test Percepcji (domyślnie) postaci na stronie `p` z podanymi kośćmi; zwraca id karty. */
async function test(p, n, kosc, um = "percepcja") {
  const n0 = await ileW(p);
  await kosci(p, kosc);
  await p.evaluate(async ([n, um]) => { const a = game.actors.getName(n); (await import("/systems/tales-of-eleora/module/walka/testy.mjs")).testUmiejetnosci(a, um, { szybki: true, spor: false }); }, [n, um]);
  const id = await az(() => p.evaluate(([n0, T]) => game.messages.contents.slice(n0).find(m => m.getFlag(T, "karta"))?.id, [n0, T]), 9000);
  await az(() => mg.evaluate(id => !!document.querySelector(`.chat-log li[data-message-id="${id}"]`), id)); await czekaj(600);
  await kosci(p, []);
  return id;
}
const tresc = (p, id) => p.evaluate(id => document.querySelector(`.chat-log li[data-message-id="${id}"]`)?.innerText.replace(/\s+/g, " ") ?? "", id);

await krok("przygotuj", async () => {
  const brak = await utworz(mg, [
    { name: KUS, gracz: true, items: [bron("Kusza")], system: { heroizm: { wartosc: 3 } } },
    { name: STR, gracz: true, items: [...arch("Łowca", 7), bron("Łuk Krótki")] },
    { name: ZWI, gracz: true, items: [...arch("Zwiadowca", 5), bron("Łuk Długi")] },
    { name: ORK, disp: -1, items: [bron("Szabla")] },
    { name: BEZ, disp: -1, items: [] },
    { name: WILK, bestia: "Wilk Alfa", disp: -1 }
  ]);
  R.ok("wszystkie wpisy są w kompendiach", !brak.length, brak);
  await scena(mg, gr, WSZYSCY.map((n, i) => [n, 1 + 3 * i, 11]));
  await az(async () => (await stan(mg, STR)).skrypty.includes("bezpieczneLadowanie") && (await stan(mg, ZWI)).skrypty.includes("przeladowanieWBiegu"), 12000);
  R.ok("Strzelec 7 ma Bezpieczne Ładowanie, Zwiadowca 5 Przeładowanie w Biegu, ale nie Bezpieczne Ładowanie",
    (await stan(mg, STR)).skrypty.includes("bezpieczneLadowanie") && (await stan(mg, ZWI)).skrypty.includes("przeladowanieWBiegu") && !(await stan(mg, ZWI)).skrypty.includes("bezpieczneLadowanie"),
    [(await stan(mg, STR)).skrypty, (await stan(mg, ZWI)).skrypty]);
});

await krok("Przeładowanie obok wrogów: przyciski z A, R i listy akcji", async () => {
  await uklad([[KUS, 5, 5], [ORK, 6, 5], [WILK, 5, 6], [BEZ, 4, 5]], [KUS, ORK, WILK, BEZ]);
  const drogi = [["A przy broni", () => naladuj(gr, KUS, "akcja")], ["R przy broni", () => naladuj(gr, KUS, "reakcja")]];
  let id = null;
  for (const [nazwa, f] of drogi) {
    const n0 = await ileW(gr); await f();
    const m = await nowa(mg, n0, PRZ); await czekaj(500);
    const u = await przyciski(mg, m?.id);
    R.ok(`${nazwa}: MG ma przyciski Orka i Wilka, bez Bezbronnego`, u.length === 2 && u.includes(`Atak Okazyjny: ${ORK}`) && u.includes(`Atak Okazyjny: ${WILK}`), [m?.t, u]);
    R.ok(`${nazwa}: gracz nie widzi przycisków wrogów`, !(await przyciski(gr, m?.id)).length);
    id ??= m?.id;
  }
  // Naładowana kusza nie czeka na Przeładowanie, więc lista akcji dostaje pustą.
  await mg.evaluate(n => game.actors.getName(n).items.getName("Kusza").update({ "system.naladowanie": 0 }), KUS);
  const n0 = await ileW(gr); await uzyj(gr, KUS, { nazwa: "Przeładowanie", szybki: true });
  const m = await nowa(mg, n0, PRZ); await czekaj(500);
  R.ok("lista akcji: przyciski są", (await przyciski(mg, m?.id)).length === 2, m?.t);
  const n1 = await ileW(gr);
  await zListy(gr, KUS, "Przeładowanie", { klik: false });
  await gr.evaluate(n => game.actors.getName(n).sheet.element.querySelector("[data-action=ladowanie]").click(), KUS); await czekaj(1200);
  R.ok("licznik ładowania na karcie: bez wiadomości", (await ileW(gr)) === n1);
  await zamknijKarty();
  await li(mg, m.id).scrollIntoViewIfNeeded(); await li(mg, m.id).screenshot({ path: OUT + "270-przeladowanie.png" });
  await klikOkazji(mg, id, ORK, KUS, "Przeładowanie");
});

await krok("Przeładowanie: bez przycisku, gdy wróg jest dalej, bez broni albo nie ma walki", async () => {
  const sprawdz = async (opis, lista, zWalka) => {
    await uklad(lista, zWalka ? [KUS, ORK, BEZ] : null);
    const n0 = await ileW(gr); await uzyj(gr, KUS, { nazwa: "Przeładowanie", szybki: true });
    const m = await nowa(mg, n0, PRZ); await czekaj(700);
    R.ok(`${opis}: karta bez Ataku Okazyjnego`, !!m && !/Okazyjn/.test(m.t) && !(await przyciski(mg, m.id)).length, m?.t);
  };
  await sprawdz("wróg dwa pola dalej", [[KUS, 5, 5], [ORK, 7, 5]], true);
  await sprawdz("wróg bez broni", [[KUS, 5, 5], [BEZ, 6, 5]], true);
  await sprawdz("bez walki", [[KUS, 5, 5], [ORK, 6, 5]], false);
});

await krok("Strzelec: Bezpieczne Ładowanie", async () => {
  await uklad([[STR, 5, 5], [ORK, 6, 5]], [STR, ORK]);
  const n0 = await ileW(gr); await uzyj(gr, STR, { nazwa: "Przeładowanie", szybki: true });
  const m = await nowa(mg, n0, PRZ); await czekaj(500);
  R.ok("karta pisze, że Przeładowanie nie prowokuje (Bezpieczne Ładowanie), bez przycisku",
    /nie prowokuje Ataku Okazyjnego \(Bezpieczne Ładowanie\)/.test(m?.t ?? "") && !(await przyciski(mg, m?.id)).length, m?.t);
});

await krok("Zwiadowca: Przeładowanie w Biegu liczy pole startu", async () => {
  const wBiegu = async () => { const n0 = await ileW(gr); const u = await uzyj(gr, ZWI, { nazwa: "Przeładowanie w Biegu", szybki: true }); const m = await nowa(mg, n0, PRZ); await czekaj(500); return { u, m, p: await przyciski(mg, m?.id) }; };
  await uklad([[ZWI, 5, 5], [ORK, 6, 5]], [ZWI, ORK]);
  await przesun(mg, ZWI, [4, 5], [3, 5], [2, 5]);
  const a = await wBiegu();
  R.ok("odbiegł od Orka: przycisk jest, karta mówi o polu startu", a.p.length === 1 && /z którego postać ruszyła/.test(a.m?.t ?? ""), [a.u, a.m?.t, a.p]);
  await li(mg, a.m.id).scrollIntoViewIfNeeded(); await li(mg, a.m.id).screenshot({ path: OUT + "270-w-biegu.png" });
  const n0 = await ileW(gr); await uzyj(gr, ZWI, { nazwa: "Przeładowanie", szybki: true });
  const m = await nowa(mg, n0, PRZ); await czekaj(500);
  R.ok("zwykłe Przeładowanie w tym samym miejscu: bez przycisku", !!m && !(await przyciski(mg, m.id)).length, m?.t);
  await uklad([[ZWI, 2, 5], [ORK, 6, 5]], [ZWI, ORK]);
  await przesun(mg, ZWI, [3, 5], [4, 5], [5, 5]);
  const b = await wBiegu();
  R.ok("dopiero podbiegł do Orka: bez przycisku", !!b.m && !b.p.length && !/Okazyjn/.test(b.m.t), [b.m?.t, b.p]);
});

await krok("krytyczna porażka: przyciski na karcie testu, klik i Reakcja", async () => {
  await uklad([[KUS, 5, 5], [ORK, 6, 5], [BEZ, 4, 5]], [KUS, ORK, BEZ]);
  const zwykla = await test(gr, KUS, [6, 1, 1, 1, 1, 1, 1, 1]);
  R.ok("test z jednym sukcesem: bez przycisku", !(await przyciski(mg, zwykla)).length && !/prowokuje/.test(await tresc(mg, zwykla)));
  const id = await test(gr, KUS, [1]);
  R.ok("krytyczna porażka: MG ma przycisk Orka, bez Bezbronnego", (await przyciski(mg, id)).join() === `Atak Okazyjny: ${ORK}`, await tresc(mg, id));
  R.ok("gracz widzi zdanie, ale nie przycisk Orka", /prowokuje Atak Okazyjny/.test(await tresc(gr, id)) && !(await przyciski(gr, id)).length, await tresc(gr, id));
  for (const m of ["dark", "light"]) { await motyw(mg, m); await czekaj(500); await mg.waitForFunction(() => canvas.ready); await li(mg, id).scrollIntoViewIfNeeded(); await li(mg, id).screenshot({ path: OUT + `270-porazka-${m}.png` }); }
  await klikOkazji(mg, id, ORK, KUS, "krytyczna porażka");
});

await krok("krytyczna porażka: Kość Heroizmu i Wsparcie zdejmują przycisk", async () => {
  await uklad([[KUS, 5, 5], [ORK, 6, 5]], [KUS, ORK]);
  const id = await test(gr, KUS, [1]);
  R.ok("przed Kością: przycisk jest", (await przyciski(mg, id)).length === 1);
  await menu(gr, id, "Użyj Kości Heroizmu");
  R.ok("po Kości Heroizmu: ani przycisku, ani zdania", await az(async () => !(await przyciski(mg, id)).length && !/prowokuje Atak/.test(await tresc(mg, id))), await tresc(mg, id));
  const id2 = await test(gr, KUS, [1]);
  R.ok("drugi test: przycisk jest", (await przyciski(mg, id2)).length === 1);
  await kosci(gr, [6]);
  await gr.evaluate(async ([id, n]) => {
    const t = canvas.tokens.placeables.find(t => t.name === n); t.control({ releaseOthers: true });
    document.querySelector(`.chat-log li[data-message-id="${id}"] button[data-akcja=wesprzyj]`).dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, shiftKey: true }));
  }, [id2, STR]);
  R.ok("po Wsparciu z sukcesem: przycisku nie ma", await az(async () => !(await przyciski(mg, id2)).length && /Krytyczna/.test(await tresc(mg, id2)) === false, 9000), await tresc(mg, id2));
});

await krok("krytyczna porażka w ataku i w obronie; wróg daje przycisk graczowi", async () => {
  await uklad([[KUS, 5, 5], [ORK, 6, 5]], [KUS, ORK]);
  // Postać gracza ma kuszę i szablę: Atak Okazyjny bierze szablę bez pytania.
  await mg.evaluate(async n => { const a = game.actors.getName(n), p = game.packs.get("tales-of-eleora-core.bron"); if (a.items.getName("Szabla")) return; const d = (await p.getDocument((await p.getIndex()).find(x => x.name === "Szabla")._id)).toObject(); d.system.zalozona = true; await a.createEmbeddedDocuments("Item", [d], { eleoraBezPytan: true }); }, KUS);
  await mg.evaluate(n => canvas.tokens.placeables.find(t => t.name === n).setTarget(true, { releaseOthers: true }), KUS);
  const { id } = await oknoAtaku(mg, ORK, "Szabla", { wyslij: true, kosc: [1] });
  await az(() => gr.evaluate(id => !!document.querySelector(`.chat-log li[data-message-id="${id}"]`), id)); await czekaj(600);
  R.ok("atak Orka bez sukcesu: gracz ma przycisk swojej postaci", (await przyciski(gr, id)).join() === `Atak Okazyjny: ${KUS}`, await tresc(gr, id));
  const n0 = await ileW(gr);
  await obrona(gr, id, 0, "obrona", [1]);
  const o = await az(() => mg.evaluate(([n0, T]) => game.messages.contents.slice(n0).find(m => m.getFlag(T, "karta")?.rodzaj === "obrona")?.id, [n0, T])); await czekaj(500);
  R.ok("obrona bez sukcesu: MG ma przycisk Orka", (await przyciski(mg, o)).includes(`Atak Okazyjny: ${ORK}`), await tresc(mg, o));
  R.ok("karta ataku po obronie: przycisk gracza nadal jest", (await przyciski(gr, id)).includes(`Atak Okazyjny: ${KUS}`), await przyciski(gr, id));
  await klikOkazji(gr, id, KUS, ORK, "krytyczna porażka wroga");
});

await krok("ukryty żeton nie daje podpowiedzi; BN z osobnym żetonem atakuje", async () => {
  const zeton = zmiana => mg.evaluate(async ([n, z]) => { await canvas.tokens.placeables.find(t => t.name === n).document.update(z); }, zmiana);
  await uklad([[KUS, 5, 5], [ORK, 6, 5]]);
  await zeton([ORK, { actorLink: false }]); await czekaj(800);
  await walka(mg, [[KUS, 30], [ORK, 29]]);
  await zeton([KUS, { hidden: true }]); await czekaj(500);
  const ukryty = await test(mg, KUS, [1]);
  R.ok("żeton rzucającego jest ukryty: krytyczna porażka bez podpowiedzi", /Krytyczna porażka/i.test(await tresc(mg, ukryty)) && !/Okazyjn/.test(await tresc(mg, ukryty)), await tresc(mg, ukryty));
  const n0 = await ileW(mg); await uzyj(mg, KUS, { nazwa: "Przeładowanie", szybki: true });
  const m = await nowa(mg, n0, PRZ); await czekaj(500);
  R.ok("żeton przeładowującego jest ukryty: bez podpowiedzi", !!m && !/Okazyjn/.test(m.t), m?.t);
  await zeton([KUS, { hidden: false }]); await czekaj(500);
  const id = await test(gr, KUS, [1]);
  const reakcje = () => mg.evaluate(n => [canvas.tokens.placeables.find(t => t.name === n).actor.system.reakcje?.wartosc ?? null, game.actors.getName(n).system.reakcje?.wartosc ?? null], ORK);
  const przed = await reakcje();
  await mg.evaluate(id => { const b = [...document.querySelectorAll(`.chat-log li[data-message-id="${id}"] button`)].find(b => b.textContent.includes("Atak Okazyjny")); b.click(); b.click(); }, id);
  await okno(mg).waitFor({ timeout: 10000 }); await czekaj(800);
  const okna = await mg.evaluate(() => [...foundry.applications.instances.values()].filter(a => a.rendered && a.element?.matches(".eleora-okno-testu, :has(.eleora-okno-testu)")).length);
  R.ok("podwójny klik otwiera jedno okno", okna === 1, okna);
  await kosci(mg, [6]); await wyslijOkno(mg); await kosci(mg, []);
  const po = await reakcje();
  R.ok("BN z żetonem niepowiązanym z aktorem: Reakcję traci jego żeton, a nie aktor z listy", po[0] === przed[0] - 1 && po[1] === przed[1], [przed, po]);
  await bezWalki(mg); await zeton([ORK, { actorLink: true }]);
});

await krok("krytyczna porażka poza walką: bez przycisku", async () => {
  await uklad([[KUS, 5, 5], [ORK, 6, 5]]);
  const id = await test(gr, KUS, [1]);
  R.ok("karta ma „Krytyczna porażka”, ale bez Ataku Okazyjnego", /Krytyczna porażka/i.test(await tresc(mg, id)) && !/Okazyjn/.test(await tresc(mg, id)), await tresc(mg, id));
});

await krok("sprzątanie", async () => {
  await bezWalki(mg);
  await mg.evaluate(async l => { for (const n of l) await game.actors.getName(n)?.delete(); }, WSZYSCY);
});
await koniec();
