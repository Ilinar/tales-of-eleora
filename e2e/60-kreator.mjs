import { przegladarka, zaloguj, Raport, arkusz, dialog, OUT } from "./lib.mjs";
const R = new Raport(), b = await przegladarka(), mg = await zaloguj(b, "Gamemaster"), p = await zaloguj(b, "Gracz");
const N = "Kreatorek", ID = "tales-of-eleora";
process.on("uncaughtException", async e => { console.log(String(e).slice(0, 1200)); await p.screenshot({ path: OUT + "awaria.png" }).catch(() => {}); process.exit(1); });
const czek = (ms = 600) => p.waitForTimeout(ms);
const sys = (n = N) => p.evaluate(n => { const s = game.actors.getName(n).system; return { start: s.pd.start, wartosc: s.pd.wartosc, wydane: s.pd.wydane, rozchody: s.pd.rozchody.map(r => [r.nazwa, r.wartosc]), t: { ...s.tworzenie } }; }, n);
const items = typ => p.evaluate(([n, t]) => game.actors.getName(n).items.filter(i => i.type === t).map(i => i.name), [N, typ]);

// Ustawienia świata: istniejąca postać bez zmian, nowa dostaje, import zachowuje swoje
const stara = await mg.evaluate(async ([ID, N]) => {
  for (const n of [N, "Stara", "Import", "BNek"]) await game.actors.getName(n)?.delete();
  const st = await Actor.create({ name: "Stara", type: "postac" });
  await game.settings.set(ID, "pdStart", 250); await game.settings.set(ID, "limitCech", 30);
  const gracz = game.users.getName("Gracz");
  const a = await Actor.create({ name: N, type: "postac", ownership: { default: 0, [gracz.id]: 3 } });
  const bn = await Actor.create({ name: "BNek", type: "bn" });
  const im = await Actor.create({ ...st.toObject(), name: "Import" });
  return [st, a, bn, im].map(x => [x.system.pd.start, x.system.tworzenie.limitCech]);
}, [ID, N]);
R.ok("stara 200/50, nowa i BN 250/30, import 200/50", JSON.stringify(stara) === "[[200,50],[250,30],[250,30],[200,50]]", stara);
await czek(1000);

const k = await arkusz(p, N);
await k.locator("[data-action=kreator]").first().click(); await czek(1000);
const kr = p.locator(".kreator-postaci");
const krok = async n => { await kr.locator(`.kreator-kroki [data-krok=${n}]`).click(); await czek(700); };
const zostalo = async () => Number(await kr.locator("[data-suma=zostalo]").innerText());
R.ok("otwarty, zostało 250", await zostalo() === 250, await zostalo());
await kr.screenshot({ path: OUT + "1-punkty.png" });
await kr.locator("input[name='system.pd.start']").fill("300"); await p.keyboard.press("Tab"); await czek();
R.ok("PD na start zmienione na postaci", (await sys()).start === 300 && await zostalo() === 300);
await kr.locator("input[name='system.tworzenie.limitCech']").fill(""); await p.keyboard.press("Tab"); await czek();
R.ok("puste pole = 0", (await sys()).t.limitCech === 0, (await sys()).t);
await kr.locator("input[name='system.tworzenie.limitCech']").fill("30"); await p.keyboard.press("Tab"); await czek();

const wiersz = n => kr.locator(".lista-przedmiotow li", { hasText: n }).last();
await krok("plemie"); await kr.screenshot({ path: OUT + "2-plemie.png" });
await wiersz("Beregowie").locator("button").click(); await czek(1200);
await wiersz("Kharowie").locator("button").click(); await czek(1200);
R.ok("plemię zamienione", JSON.stringify(await items("plemie")) === '["Kharowie"]', await items("plemie"));
await krok("stan"); await wiersz("Mieszczanin").locator("button").click(); await dialog(p, "yes").catch(() => {});
await dialog(p, "ok"); await czek(1500);
R.ok("Rzemiosło Mieszczanina za 0 PD", await p.evaluate(n => game.actors.getName(n).items.filter(i => i.type === "cecha" && /^Rzemiosło: /.test(i.name) && i.system.koszt === 0).length === 1, N), await items("cecha"));
R.ok("stan 30 PD", await zostalo() === 270, await zostalo());
await kr.screenshot({ path: OUT + "3-stan.png" });
await krok("typ");
const grupa = n => kr.locator(`details[data-id="${n}"]`);
await grupa("typ-Wojownik").locator("summary").click(); await grupa("typ-Wojownik").locator("li", { hasText: "Berserker" }).locator("button").click(); await czek(1500);
await grupa("typ-Wojownik").locator("li", { hasText: "Fechmistrz" }).locator("button").click(); await czek(1500);
R.ok("typ zamieniony bez pytania", JSON.stringify(await items("typ")) === '["Fechmistrz"]' && JSON.stringify(await items("archetyp")) === '["Wojownik"]', [await items("typ"), await items("archetyp")]);
await grupa("typ-Alchemik").locator("summary").click(); const drugi = grupa("typ-Alchemik").locator("li button").first();
R.ok("drugi archetyp za 50 PD", /50 PD/.test(await drugi.innerText()), await drugi.innerText());
await drugi.click(); await czek(1500);
R.ok("po dodaniu −50", await zostalo() === 220, await zostalo());
await kr.screenshot({ path: OUT + "4-typ.png" });
await kr.locator(".wybrane li", { hasText: "Alchemik" }).locator("[data-action=usun]").click(); await czek(1500);
R.ok("usunięcie typu z archetypem", await zostalo() === 270 && (await items("archetyp")).length === 1 && (await items("zdolnosc")).length === 2, [await zostalo(), await items("archetyp"), await items("zdolnosc")]);

await krok("atuty");
const atut = async (g, n) => { const d = grupa(`atuty-${g}`); if (!await d.evaluate(e => e.open)) await d.locator("summary").click(); await d.locator("li", { hasText: n }).locator("button").dblclick(); await czek(900); };
await atut("cechy", "Gruba Skóra"); await atut("cechy", "Wytrzymały"); await atut("zdolnosci", "Dowódca"); await atut("zdolnosci", "Żołnierski Krok"); await atut("negatywne", "Strachliwy");
R.ok("dwuklik nie dubluje", await items("cecha").then(c => ["Gruba Skóra", "Wytrzymały", "Dowódca", "Żołnierski Krok", "Strachliwy"].every(n => c.filter(x => x === n).length === 1)), await items("cecha"));
const czerwone = await kr.locator(".kreator-budzet .przekroczone").allInnerTexts();
R.ok("trzy limity czerwone (50/30, 60/50, 110/50)", czerwone.length === 3 && /50 \/ 30/.test(czerwone[0]) && /60 \/ 50/.test(czerwone[1]) && /110 \/ 50/.test(czerwone[2]), czerwone);
R.ok("zostało 270+20−110", await zostalo() === 180, await zostalo());
await kr.screenshot({ path: OUT + "5-atuty.png" });

await krok("atrybuty");
const plus = (pole, klucz, z = 1) => kr.locator(`[data-action=poziom][data-${pole}=${klucz}][data-zmiana="${z}"]`);
// szybkie klikanie bez czekania na odświeżenie
await p.evaluate(() => { const e = () => document.querySelector(".kreator-postaci [data-umiejetnosc=percepcja][data-zmiana='1']"); for (let i = 0; i < 5; i++) e().click(); }); await czek(2000);
const perc = await p.evaluate(n => game.actors.getName(n).system.umiejetnosci.percepcja.poziom, N);
R.ok("5 szybkich kliknięć = +5", perc === 5, perc);
R.ok("ponad 2× atrybut czerwone", await kr.locator(".wiersz-poziomu.przekroczone", { hasText: "Percepcja" }).count() === 1);
await plus("atrybut", "sila").click(); await czek(); await plus("atrybut", "sila").click(); await czek();
R.ok("poziom startowy nie schodzi", await plus("umiejetnosc", "atletyka", -1).isDisabled());
await kr.screenshot({ path: OUT + "6-atrybuty.png" });
const z = await zostalo(), s1 = await sys();
R.ok("suma jak na karcie", z === s1.wartosc, [z, s1.wartosc]);
await krok("koniec");
const uwagi = await kr.locator(".uwagi li").allInnerTexts(); R.info(uwagi.join(" | "));
R.ok("uwagi: limity, Siła, Percepcja", uwagi.length === 5, uwagi.length);
await kr.screenshot({ path: OUT + "7-koniec.png" });
await kr.locator("[data-action=zakoncz]").click(); await czek(1500);
let s2 = await sys();
R.ok("zakończone, niewydane w poprawkach, zostało 0", s2.t.zakonczone && s2.wartosc === 0 && s2.rozchody.length === 1 && s2.rozchody[0][1] === z, s2);
R.ok("przycisk znika z zakładki Postać", await k.locator(".zakladka-postac [data-action=kreator]").count() === 0);
await k.locator("[data-action=zakladka][data-zakladka=pd]").click(); await czek();
await k.screenshot({ path: OUT + "8-pd.png" });
await k.locator(".zakladka-pd [data-action=kreator]").click(); await czek(900); await krok("koniec");
await kr.locator("[data-action=wznow]").click(); await czek(900); s2 = await sys();
R.ok("wrócenie oddaje PD", !s2.t.zakonczone && s2.wartosc === z && !s2.rozchody.length, s2);
await kr.locator(".przepadaja").uncheck(); await kr.locator("[data-action=zakoncz]").click(); await czek(1200); s2 = await sys();
R.ok("odznaczone: PD zostają", s2.t.zakonczone && s2.wartosc === z, s2);
// ciemny motyw
await p.evaluate(async () => { const c = game.settings.get("core", "uiConfig"); window.__c = foundry.utils.deepClone(c); await game.settings.set("core", "uiConfig", foundry.utils.mergeObject(foundry.utils.deepClone(c), { colorScheme: { applications: "dark", interface: "dark" } })); });
await k.locator(".zakladka-pd [data-action=kreator]").click(); await czek(900);
for (const n of ["punkty", "stan", "atuty", "atrybuty", "koniec"]) { await krok(n); await kr.screenshot({ path: OUT + `ciemny-${n}.png` }); }
await p.evaluate(() => game.settings.set("core", "uiConfig", window.__c));
await mg.evaluate(async ([ID, N]) => { for (const n of [N, "Stara", "Import", "BNek"]) await game.actors.getName(n)?.delete(); await game.settings.set(ID, "pdStart", 200); await game.settings.set(ID, "limitCech", 50); }, [ID, N]);
R.ok("bez błędów w konsoli", ![...p.bledy, ...mg.bledy].length, [...p.bledy, ...mg.bledy].slice(0, 5));
R.podsumuj(); await b.close(); process.exit(0);
