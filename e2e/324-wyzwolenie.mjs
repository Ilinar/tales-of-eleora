// Zaskoczenie bez Reakcji, Ruch przy Zmrożeniu i Powaleniu, Wyzwolenie z zapisaną Trudnością (Hart, Zwinność, Percepcja),
// kilka trzymających postaci, cofanie. MG + Gracz, z mapą: node 324-wyzwolenie.mjs [wyrażenie kroku].
import { start, utworz, scena, celuj, oknoAtaku, obrona, uzyj, okno, pytanie, wyslijOkno, przycisk, walka, bezWalki, reset, stan,
  ileW, wiad, kosci, zamknijOknoTestu, czekaj, az, li, ile, P, OUT, T, MOD, motyw } from "./pomoc-240.mjs";
import { prawyKlikNapis } from "./pomoc-243.mjs";

const { R, mg, gr, krok, koniec } = await start("324", { gracz: true });
const OLA = P + "Ola", GRYF = P + "Kat", PIES = P + "Pies", WILK = P + "Wilk";
const WSZYSCY = [OLA, GRYF, PIES, WILK], MIECZ = "Miecz", U = "unieruchomienie";

/** Grupy trzymających: { imię albo „?”: Siła }. */
const grupy = (n, id) => mg.evaluate(([n, id]) => Object.fromEntries(game.actors.getName(n).grupyStanu(id).map(g => [fromUuidSync(g.sprawca || "", { strict: false })?.name ?? "?", g.sila])), [n, id]);
const naloz = (n, id, autor, sila) => mg.evaluate(([n, id, autor, sila]) => game.actors.getName(n).zmienStan(id, 1, { autor: autor ? `Actor.${game.actors.getName(autor).id}` : "", sila }), [n, id, autor, sila]);
const ruch = n => mg.evaluate(n => game.actors.getName(n).system.ruch.wartosc, n);
const ustaw = (n, id, p) => mg.evaluate(([n, id, p]) => game.actors.getName(n).ustawStan(id, p), [n, id, p]);
const reakcje = async n => (await stan(mg, n)).R;

/** Test Wyzwolenia z listy: `wybor` = tekst opcji w oknie wyboru, `trudnosc` = liczba wpisana w oknie. */
async function wyzwolenie(wariant, sukcesy, { wybor = null, trudnosc = null, zrzut = null } = {}) {
  await kosci(gr, ile(sukcesy));
  const n0 = await ileW(gr);
  await uzyj(gr, OLA, { wywolanie: "wyzwolenie", wariant });
  let opcje = null;
  if (wybor) {
    const p = pytanie(gr); await p.waitFor({ timeout: 8000 }); await czekaj(300);
    opcje = await p.locator("label").allInnerTexts();
    if (zrzut) await p.screenshot({ path: OUT + zrzut });
    await p.locator("label", { hasText: wybor }).first().click();
    await p.locator("button[data-action=ok]").click();
  }
  const o = okno(gr); await o.waitFor({ timeout: 8000 }); await czekaj(400);
  const tr = Number(await o.locator("input[name=trudnosc]").inputValue());
  const uwaga = await o.innerText();
  if (trudnosc !== null) await o.locator("input[name=trudnosc]").fill(String(trudnosc));
  await o.locator("button[data-action=ok]").click();
  const id = await az(() => gr.evaluate(([n0, T]) => game.messages.contents.slice(n0).find(m => m.getFlag(T, "karta"))?.id, [n0, T]), 8000);
  await czekaj(900);
  const przyciski = (await wiad(gr, 0)).find(m => m.id === id)?.przyciski ?? [];
  return { id, tr, opcje, przyciski, uwaga };
}
const NIZSZA = "Zapisz niższą Trudność";

await krok("przygotuj", async () => {
  await bezWalki(mg).catch(() => {});
  const brak = await utworz(mg, [
    { name: OLA, gracz: true, items: [["bron", MIECZ, { system: { zalozona: true } }]], atr: { krzepa: 5 } },
    { name: GRYF, disp: -1, items: [["bron", MIECZ, { system: { zalozona: true } }]] },
    { name: PIES, disp: -1 }, { name: WILK, bestia: "Wilk" }
  ]);
  R.ok("wszystkie wpisy są w kompendiach", !brak.length, brak);
  await scena(mg, gr, [[OLA, 4, 4], [GRYF, 5, 4], [PIES, 4, 5], [WILK, 8, 8]]);
});

await krok("a Zaskoczony", async () => {
  const obrazenia = async reakcja => {
    await reset(mg, WSZYSCY); await ustaw(OLA, "zaskoczenie", 1);
    await mg.evaluate(([n, r]) => game.actors.getName(n).update({ "system.reakcje.wartosc": r }), [OLA, reakcja]);
    await celuj(mg, OLA);
    const { id } = await oknoAtaku(mg, GRYF, MIECZ, { wyslij: true, kosc: [1, ...ile(4)] });
    await obrona(gr, id, 0, "obrona", ile(1));
    return mg.evaluate(async ([id, T, MOD]) => {
      const { wynikCelu, kartaZWiadomosci } = await import(MOD + "czat/karty.mjs"); const k = kartaZWiadomosci(game.messages.get(id));
      return { o: wynikCelu(k, k.atak.cele[0]).obrazenia[0].surowe, zask: k.atak.cele[0].obrona.zaskoczony, tekst: document.querySelector(`.chat-log li[data-message-id="${id}"]`).textContent.includes("Zaskoczony") };
    }, [id, T, MOD]);
  };
  const z = await obrazenia(1), bez = await obrazenia(0);
  R.ok("a1 bez wolnej Reakcji o 1 obrażenie więcej niż z nią", bez.o - z.o === 1 && z.zask && bez.zask, { z, bez });
  R.ok("a2 napis „Zaskoczony” jest w obu przypadkach", z.tekst && bez.tekst);
});

await krok("b Ruch", async () => {
  await reset(mg, WSZYSCY);
  for (const [n, nr] of [[OLA, 1], [WILK, 2]]) {
    const r0 = await ruch(n);
    await ustaw(n, "zmrozenie", 2); const r1 = await ruch(n);
    R.ok(`b${nr} ${n}: Zmrożenie 2 odejmuje 2 m`, r1 === Math.max(0, r0 - 2), { r0, r1 });
    await mg.evaluate(n => game.actors.getName(n).sheet.render(true), n); await czekaj(1500);
    const dymek = await mg.evaluate(n => [...game.actors.getName(n).sheet.element.querySelectorAll("[data-tooltip]")].map(e => e.dataset.tooltip).find(t => t.startsWith("Bez stanów")), n);
    R.ok(`b${nr} ${n}: dymek mówi, ile bez stanów`, dymek?.includes(`${r0} m`), dymek);
    await ustaw(n, "zmrozenie", 0); await ustaw(n, "powalenie", 1);
    R.ok(`b${nr} ${n}: Powalenie zostawia 1 m`, await ruch(n) === 1);
    await ustaw(n, "powalenie", 0);
    R.ok(`b${nr} ${n}: po zdjęciu Ruch wraca`, await ruch(n) === r0);
    await mg.evaluate(n => game.actors.getName(n).sheet.close(), n);
  }
});

await krok("c Hart", async () => {
  await reset(mg, WSZYSCY); await ustaw(OLA, "przerazenie", 1);
  const t1 = await wyzwolenie("hart", 1);
  R.ok("c1 Trudność 2, po porażce przycisk niższej Trudności", t1.tr === 2 && t1.przyciski.join() === NIZSZA, t1);
  R.ok("c2 Reakcja zużyta", await reakcje(OLA) === 0);
  await przycisk(gr, t1.id, NIZSZA);
  R.ok("c3 zapisana Trudność 1", (await grupy(OLA, "przerazenie"))["?"] === 1, await grupy(OLA, "przerazenie"));
  await prawyKlikNapis(gr, t1.id, "Zapisano"); await czekaj(1200);
  R.ok("c4 prawy klik przywraca Trudność 2", (await grupy(OLA, "przerazenie"))["?"] === 2, (await wiad(mg, 0)).at(-1)?.t);
  await przycisk(gr, t1.id, NIZSZA);
  const t2 = await wyzwolenie("hart", 1);
  R.ok("c5 następne okno ma Trudność 1, po sukcesie przycisk „Zdejmij: Przerażenie”", t2.tr === 1 && t2.przyciski.join() === "Zdejmij: Przerażenie", t2);
  await motyw(gr, "dark").catch(() => {});
  await li(gr, t2.id).screenshot({ path: OUT + "324-hart-sukces.png" });
  await przycisk(gr, t2.id, "Zdejmij: Przerażenie");
  R.ok("c6 Przerażenie zniknęło", await az(async () => !(await stan(mg, OLA)).stany.przerazenie), (await stan(mg, OLA)).stany);
  await prawyKlikNapis(gr, t2.id, "Zdjęto"); await czekaj(1200);
  R.ok("c7 cofnięcie przywraca Przerażenie z Trudnością 1", (await grupy(OLA, "przerazenie"))["?"] === 1, await grupy(OLA, "przerazenie"));
  await ustaw(OLA, "przerazenie", 0); await naloz(OLA, "przerazenie", GRYF, 0);
  R.ok("c8 nałożone ponownie ma znów Trudność 2", Object.values(await grupy(OLA, "przerazenie")).join() === "2");
  await ustaw(OLA, "szal", 1);
  const t3 = await wyzwolenie("hart", 3, { wybor: "Szał" });
  R.ok("c9 przy obu stanach okno pyta, spod czego; Szał ma Trudność 3", t3.opcje?.length === 2 && t3.tr === 3, t3);
  await przycisk(gr, t3.id, "Zdejmij: Szał");
  const s = (await stan(mg, OLA)).stany;
  R.ok("c10 znika Szał, Przerażenie zostaje", !s.szal && s.przerazenie, s);
});

await krok("d dwie postacie trzymają", async () => {
  await reset(mg, WSZYSCY); await naloz(OLA, U, GRYF, 4); await naloz(OLA, U, PIES, 2);
  R.ok("d1 dwie grupy, poziom 2", JSON.stringify(await grupy(OLA, U)) === JSON.stringify({ [GRYF]: 4, [PIES]: 2 }) && (await stan(mg, OLA)).stany[U] === 2, await grupy(OLA, U));
  const flaga = await mg.evaluate(([n, T, U]) => game.actors.getName(n).efektStanu(U).flags[T].zrodla, [OLA, T, U]);
  R.ok("d2 źródła zapisane jako lista z pełnym adresem", Array.isArray(flaga) && flaga.every(z => /^Actor\.\w+$/.test(z.sprawca)), flaga);
  await motyw(gr, "dark").catch(() => {});
  const t1 = await wyzwolenie("zwinnosc", 1, { wybor: GRYF, zrzut: "324-okno-wyboru.png" });
  R.ok("d3 okno pyta, komu się wyrywa; Trudność 4", t1.opcje?.length === 2 && t1.tr === 4, t1);
  await li(gr, t1.id).screenshot({ path: OUT + "324-porazka.png" });
  await przycisk(gr, t1.id, NIZSZA);
  R.ok("d4 spada tylko Siła wybranej postaci", JSON.stringify(await grupy(OLA, U)) === JSON.stringify({ [GRYF]: 3, [PIES]: 2 }), await grupy(OLA, U));
  const t2 = await wyzwolenie("zwinnosc", 3, { wybor: GRYF });
  await przycisk(gr, t2.id, "Zdejmij");
  R.ok("d5 zostaje Unieruchomienie od drugiej postaci", await az(async () => JSON.stringify(await grupy(OLA, U)) === JSON.stringify({ [PIES]: 2 })) && (await stan(mg, OLA)).stany[U] === 1, await grupy(OLA, U));
  await prawyKlikNapis(gr, t2.id, "Zdjęto"); await czekaj(1200);
  R.ok("d6 cofnięcie przywraca obie", JSON.stringify(await grupy(OLA, U)) === JSON.stringify({ [GRYF]: 3, [PIES]: 2 }) && (await stan(mg, OLA)).stany[U] === 2, await grupy(OLA, U));
  // Zamknięte okno wyboru.
  await mg.evaluate(n => game.actors.getName(n).update({ "system.reakcje.wartosc": 1 }), OLA);
  await uzyj(gr, OLA, { wywolanie: "wyzwolenie", wariant: "zwinnosc" });
  await pytanie(gr).waitFor({ timeout: 8000 }); await pytanie(gr).locator("button[data-action=close]").first().click(); await czekaj(800);
  R.ok("d7 zamknięte okno nie zużywa Reakcji", await reakcje(OLA) === 1 && !await okno(gr).isVisible());
});

await krok("e nieznana Siła i zbicie do 0", async () => {
  await reset(mg, WSZYSCY); await ustaw(OLA, U, 1);
  const t = await wyzwolenie("zwinnosc", 2, { trudnosc: 3 });
  R.ok("e1 stan z menu: Trudność 0 i podpowiedź", t.tr === 0 && t.uwaga.includes("nie zna Siły"), t);
  await przycisk(gr, t.id, NIZSZA);
  R.ok("e2 zapamiętana Trudność 3 − 2 = 1", (await grupy(OLA, U))["?"] === 1, await grupy(OLA, U));
});

await krok("f Iluzja", async () => {
  await reset(mg, WSZYSCY);
  const iluzje = () => mg.evaluate(([n, T]) => game.actors.getName(n).items.filter(i => i.getFlag(T, "trudnoscIluzji")).map(i => i.name), [OLA, T]);
  const t1 = await wyzwolenie("percepcja", 1, { trudnosc: 3 });
  R.ok("f1 test Percepcji z podpowiedzią, Reakcja zużyta", t1.uwaga.includes("Trudność tej Iluzji") && await reakcje(OLA) === 0, t1);
  await przycisk(gr, t1.id, NIZSZA);
  R.ok("f2 wpis „Iluzja (Trudność 2)”", (await iluzje()).join() === "Iluzja (Trudność 2)", await iluzje());
  const t2 = await wyzwolenie("percepcja", 1, { wybor: "Iluzja (Trudność 2)" });
  R.ok("f3 okno wyboru ma zapamiętaną i inną Iluzję, Trudność 2", t2.opcje?.length === 2 && t2.tr === 2, t2);
  await przycisk(gr, t2.id, NIZSZA);
  R.ok("f4 wpis ma Trudność 1", (await iluzje()).join() === "Iluzja (Trudność 1)", await iluzje());
  await prawyKlikNapis(gr, t2.id, "Zapisano"); await czekaj(1200);
  R.ok("f5 cofnięcie przywraca Trudność 2", (await iluzje()).join() === "Iluzja (Trudność 2)", await iluzje());
  const t3 = await wyzwolenie("percepcja", 2, { wybor: "Iluzja (Trudność 2)" });
  await przycisk(gr, t3.id, "Zdejmij: Iluzja");
  R.ok("f6 udany test usuwa wpis", await az(async () => !(await iluzje()).length), await iluzje());
  const t4 = await wyzwolenie("percepcja", 2, { trudnosc: 1 });
  R.ok("f7 udany test bez zapisanej Iluzji: nie ma czego zdjąć, bez przycisku", !t4.przyciski.length, t4);
  // Wynik poprawiony na udany po zapisaniu niższej Trudności (jak Kość Heroizmu).
  const popraw = id => mg.evaluate(async ([id, T]) => {
    const m = game.messages.get(id), k = foundry.utils.deepClone(m.getFlag(T, "karta"));
    k.wyniki = [6, 6, 6, 6, 6, 6]; await m.setFlag(T, "karta", k);
  }, [id, T]);
  const t5 = await wyzwolenie("percepcja", 1, { trudnosc: 5 });
  await przycisk(gr, t5.id, NIZSZA);
  await popraw(t5.id); await czekaj(1200);
  const pr = (await wiad(gr, 0)).find(m => m.id === t5.id).przyciski;
  R.ok("f8 po zmianie wyniku na udany jest „Zdejmij: Iluzja”", pr.includes("Zdejmij: Iluzja"), pr);
  await przycisk(gr, t5.id, "Zdejmij: Iluzja");
  R.ok("f9 i zdejmuje wpis z tej karty", await az(async () => !(await iluzje()).length), await iluzje());
  // Cofnięcie starszej z dwóch prób.
  await przycisk(gr, (await wyzwolenie("percepcja", 1, { trudnosc: 7 })).id, NIZSZA);
  const a = await wyzwolenie("percepcja", 2, { wybor: "Iluzja (Trudność 6)" }); await przycisk(gr, a.id, NIZSZA);
  const b = await wyzwolenie("percepcja", 1, { wybor: "Iluzja (Trudność 4)" }); await przycisk(gr, b.id, NIZSZA);
  await prawyKlikNapis(gr, a.id, "Zapisano"); await czekaj(1200);
  R.ok("f10 cofnięcie starszej próby: jeden wpis, Trudność 3 + 2 = 5", (await iluzje()).join() === "Iluzja (Trudność 5)", await iluzje());
});

await krok("h podniesienie i wzmocnienie stanu", async () => {
  await reset(mg, WSZYSCY); await naloz(OLA, U, GRYF, 4);
  // Karta z „Nałóż” z podanymi polami, jak ze zdolności Psa.
  const karta = pola => mg.evaluate(async ([kto, cel, pola, MOD]) => {
    const { naCzat } = await import(MOD + "czat/wiadomosci.mjs");
    const a = game.actors.getName(kto), c = game.actors.getName(cel);
    const m0 = game.messages.size;
    await naCzat("<h3>Próba</h3>", { aktor: a, nakladanie: { nazwa: "Próba", img: a.img, aktor: a.uuid, klucz: `${a.uuid}:proba${m0}`, zrodlo: a.name, tury: 0, koniec: "turaCelu", coIle: 1,
      efekty: [], stany: [], obrazenia: [], cele: [{ aktor: c.uuid, nazwa: c.name }], ...pola } });
    return game.messages.contents.at(-1).id;
  }, [PIES, OLA, pola, MOD]);
  const k1 = await karta({ podnies: [{ stan: U, poziom: 1 }] });
  await przycisk(mg, k1, "Nałóż"); await czekaj(800);
  R.ok("h1 podniesiony poziom, ta sama postać trzyma z tą samą Siłą", (await stan(mg, OLA)).stany[U] === 2 && JSON.stringify(await grupy(OLA, U)) === JSON.stringify({ [GRYF]: 4 }), [await grupy(OLA, U), (await stan(mg, OLA)).stany]);
  await reset(mg, WSZYSCY); await naloz(OLA, U, "", 3);
  const k2 = await karta({ stany: [{ stan: U, poziom: 1, sila: 2, silaDodaj: true }] });
  await przycisk(mg, k2, "Nałóż"); await czekaj(800);
  R.ok("h2 wzmocnienie nieznanego źródła: jedna grupa z Siłą 5", JSON.stringify(await grupy(OLA, U)) === JSON.stringify({ "?": 5 }), await grupy(OLA, U));
});

await krok("g karta bestii i postaci", async () => {
  await reset(mg, WSZYSCY);
  for (const n of [OLA, WILK]) {
    await mg.evaluate(n => game.actors.getName(n).sheet.render(true), n); await czekaj(1500);
    const w = await mg.evaluate(n => [...game.actors.getName(n).sheet.element.querySelectorAll("[data-wariant]")].map(b => b.dataset.wariant), n);
    R.ok(`g ${n}: przyciski Hart, Zwinność, Percepcja`, ["hart", "zwinnosc", "percepcja"].every(k => w.includes(k)), w);
    await mg.evaluate(n => game.actors.getName(n).sheet.element.querySelector("[data-wariant=percepcja]")?.click(), n);
    R.ok(`g ${n}: Percepcja otwiera okno testu`, await okno(mg).waitFor({ timeout: 6000 }).then(() => true, () => false));
    if (n === WILK) { await zamknijOknoTestu(mg); await mg.locator(".arkusz-bestii").last().screenshot({ path: OUT + "324-bestia.png" }); }
    await zamknijOknoTestu(mg); await okno(mg).waitFor({ state: "hidden", timeout: 5000 });
    await mg.evaluate(n => game.actors.getName(n).sheet.close(), n);
  }
});

await krok("sprzątanie", async () => { await reset(mg, WSZYSCY); });
await koniec();
