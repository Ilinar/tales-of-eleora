// Magia w Foundry: wspólne zasady (Magia 5.1), Arkana 5.2a–c (Słowa Mocy, Formuły, Słowa Alokacji, Słowa Formuły,
// Intencje) i Wiara 5.3a (modlitwy, Litanie, Doksologia, Wywołanie, „Wezwania trwają”). Konta: Gamemaster i Gracz.
// Własna scena „T8G Magia” i własne postacie z przedrostkiem „T8G ”; na końcu wraca scena Arena.
// Uruchomienie: node 107-magia.mjs [wyrażenie regularne z nazwą kroku]. Krok „przygotuj” idzie zawsze (tworzy postacie,
// żetony i scenę), potem można puszczać pojedyncze kroki, np. node 107-magia.mjs "Arkana".
import { przegladarka, zaloguj, Raport, kosci, arkusz, OUT, czekaj, az, eq, karta as kartaPostaci, li, klik, cel, motyw, T, MOD } from "./pom.mjs";

const R = new Raport(), b = await przegladarka(), [mg, gr] = await Promise.all([zaloguj(b, "Gamemaster"), zaloguj(b, "Gracz")]);
const P = "T8G ", SCENA = "T8G Magia", CORE = "tales-of-eleora-core";
const MAG = P + "Mag", KAP = P + "Kapłan", GUS = P + "Guślarz", W = P + "Wróg", WB = P + "Wróg B", BES = P + "Bestia";
const ZETONY = [[MAG, 2, 2], [KAP, 2, 4], [GUS, 2, 6], [W, 6, 2], [WB, 6, 4], [BES, 9, 3]];
const K0 = {};             // Koncentracja wyjściowa postaci (po przygotowaniu)
let ustawienieNakladania = null;

const krok = async (n, f) => {
  if (process.argv[2] && n !== "przygotuj" && !new RegExp(process.argv[2]).test(n)) return;
  console.log(`— ${n}`);
  try { await f(); } catch (e) {
    R.ok(n, false, e.message.slice(0, 400));
    const plik = n.replace(/[^\p{L}\p{N}]+/gu, "-").slice(0, 40);
    await mg.screenshot({ path: OUT + `107-${plik}-mg.png` }).catch(() => {});
    await gr.screenshot({ path: OUT + `107-${plik}-gr.png` }).catch(() => {});
  }
  await zamknijOkna();
};

/* ---------- pomocnicze ---------- */

/** Zamknij okna testów i dialogi u obu (po błędzie albo po kroku). */
const zamknijOkna = async () => {
  for (const p of [mg, gr]) await p.evaluate(async () => {
    for (const a of [...foundry.applications.instances.values()]) {
      if (a.rendered && (a.element?.classList.contains("dialog") || a.element?.classList.contains("eleora-okno-testu"))) await a.close().catch(() => {});
    }
  }).catch(() => {});
};

/** Id ostatniej wiadomości (znacznik, od którego szukamy nowych). */
const znacznik = p => p.evaluate(() => game.messages.contents.at(-1)?.id ?? null);
/** Wiadomości po znaczniku: tekst, mówca i flagi magii. */
const nowe = (p, od) => p.evaluate(od => {
  const l = game.messages.contents, i = od ? l.findIndex(m => m.id === od) : -1;
  return l.slice(i + 1).map(m => {
    const f = m.flags["tales-of-eleora"] ?? {};
    // Znaczniki w linii (strong, em) znikają bez spacji, żeby „<strong>Cięcie</strong>:” dało „Cięcie:”.
    const t = m.content.replace(/<\/?(strong|em|b|i|span|a)\b[^>]*>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    return { id: m.id, alias: m.speaker?.alias ?? "", t, html: m.content,
      karta: !!f.karta, skutek: f.skutekMagii ?? null, nak: f.nakladanie ?? null };
  });
}, od);
/** Czekaj na nową wiadomość po znaczniku z tekstem pasującym do wyrażenia. */
const czekajNa = (p, od, re, ms = 7000) => az(async () => (await nowe(p, od)).find(m => re.test(m.t)) ?? null, ms);

/** Napis z pl.json przez Foundry. */
const L = k => mg.evaluate(k => game.i18n.localize(k), k);

/** Dane postaci do asercji. */
const st = (p, n) => p.evaluate(n => {
  const t = canvas.tokens?.placeables.find(t => t.name === n), a = t?.actor ?? game.actors.getName(n), s = a.system, m = s.magia;
  return { A: s.akcje.wartosc, R: s.reakcje.wartosc, fiz: s.zdrowie.fizyczne, obu: s.zdrowie.obuchowe, zdMagia: s.zdrowie.magia, zdMax: s.zdrowie.max,
    odp: s.odpornosc?.wartosc ?? 0, pancerz: s.pancerz?.wartosc ?? 0,
    moc: m.moc, kon: m.koncentracja, konMod: m.koncentracjaMod, forma: m.inkantacja.forma, nazwa: m.inkantacja.nazwa, wTurze: m.inkantacja.wTurze,
    kroki: m.inkantacja.kroki.map(k => ({ n: k.nazwa, r: k.rodzaj, m: k.miejsce, wz: k.wzmocnienia, ok: k.udany })), kartaKroki: m.inkantacja.karta,
    flagaFormuly: a.getFlag("tales-of-eleora", "formulaArkanow") ?? null,
    stany: Object.fromEntries(Object.entries(a.stany ?? {}).filter(([, v]) => v)),
    efekty: a.items.filter(i => i.type === "efekt").map(i => ({ n: i.name, e: i.system.efekty.map(e => `${e.cel}${e.wartosc}`), s: i.system.stany.map(x => x.stan), koniec: i.system.koniec })) };
}, n);

/** Wyzeruj postać: nic nie trwa, Koncentracja wyjściowa, Akcje, Reakcje, zdrowie, bez efektów i stanów. */
const zeruj = (...nazwy) => mg.evaluate(async ([nazwy, M]) => {
  const { pustaInkantacja } = await import(M + "rules/magia.mjs");
  for (const n of nazwy) {
    const a = game.actors.getName(n);
    await a.deleteEmbeddedDocuments("Item", a.items.filter(i => i.type === "efekt").map(i => i.id));
    for (let i = 0; i < 30 && a.effects.some(e => e.getFlag("tales-of-eleora", "efekt")); i++) await new Promise(r => setTimeout(r, 100));
    await a.deleteEmbeddedDocuments("ActiveEffect", a.effects.map(e => e.id));
    await a.update({ "system.magia.inkantacja": pustaInkantacja(), "system.magia.koncentracjaMod": 0, "system.magia.gestyGotowe": false,
      "system.akcje.wartosc": 2, "system.reakcje.wartosc": 1, "system.zdrowie.fizyczne": 0, "system.zdrowie.obuchowe": 0, "system.zdrowie.magia": 0 });
  }
}, [nazwy, MOD]);

/** Walki na scenie zestawu: usuń. */
const usunWalki = () => mg.evaluate(async SCENA => {
  const s = game.scenes.getName(SCENA);
  for (const c of game.combats.filter(c => c.scene?.id === s?.id)) await c.delete();
}, SCENA);

/** Nowa walka na scenie zestawu z podanymi inicjatywami; zwraca id. Czeka na drugą turę bestii (hook MG). */
const walka = (ini, ileUczestnikow) => mg.evaluate(async ([SCENA, ini, ile]) => {
  const s = game.scenes.getName(SCENA);
  const c = await Combat.create({ scene: s.id, active: true });
  await c.createEmbeddedDocuments("Combatant", s.tokens.filter(t => t.name in ini).map(t => ({ tokenId: t.id, sceneId: s.id, actorId: t.actorId, initiative: ini[t.name] })));
  for (let i = 0; i < 50 && c.combatants.size < ile; i++) await new Promise(r => setTimeout(r, 100));
  await c.startCombat();
  return c.id;
}, [SCENA, ini, ileUczestnikow]);
/** Następna tura w walce o tym id: [runda, nazwa uczestnika]. */
const tura = async id => { const r = await mg.evaluate(async id => { const c = game.combats.get(id); await c.nextTurn(); return [c.round, c.combatant?.name]; }, id); await czekaj(900); return r; };
const terazTura = id => mg.evaluate(id => { const c = game.combats.get(id); return [c.round, c.combatant?.name]; }, id);

/** Otwórz kartę postaci na zakładce Bitwa w panelu Magia. */
async function panelMagii(p, n) {
  await arkusz(p, n);
  await p.evaluate(async n => {
    const a = game.actors.getName(n);
    const z = a.sheet.element.querySelector("[data-action=zakladka][data-zakladka=bitwa]");
    if (z && !z.classList.contains("aktywna")) { z.click(); await new Promise(r => setTimeout(r, 400)); }
    const pm = a.sheet.element.querySelector("[data-action=panelWalki][data-panel=magia]");
    if (pm && !pm.classList.contains("aktywna")) pm.click();
  }, n);
  const ok = await az(() => p.evaluate(n => !!game.actors.getName(n).sheet.element?.querySelector(".panel.magia:not(.ukryta)"), n));
  if (!ok) throw new Error(`panel Magia na karcie ${n} się nie pokazał`);
}

/** Kliknij element w panelu Magia (opcjonalnie w wierszu przedmiotu o tej nazwie). */
async function naKarcie(p, n, sel, przedmiot = null) {
  const ok = await az(() => p.evaluate(([n, sel, przedmiot]) => {
    const a = game.actors.getName(n), el = a.sheet?.element;
    if (!el) return false;
    let root = el.querySelector(".panel.magia");
    if (przedmiot) {
      const i = a.items.getName(przedmiot);
      root = i && root?.querySelector(`[data-item-id="${i.id}"]`);
    }
    const e = root?.querySelector(sel);
    if (!e) return false;
    e.click();
    return true;
  }, [n, sel, przedmiot]), 4000);
  if (!ok) throw new Error(`na karcie ${n} nie ma ${sel}${przedmiot ? ` przy „${przedmiot}”` : ""}`);
}

/** Otwarte okno testu: tytuł, uwaga, pula, Trudność, Wzmocnienia, spór i wiersze. */
const odczytOkna = okno => okno.evaluate(el => ({
  tytul: el.querySelector(".window-title")?.textContent.trim() ?? "",
  uwaga: el.querySelector("p.uwaga")?.textContent.replace(/\s+/g, " ").trim() ?? "",
  suma: Number(el.querySelector("strong[data-suma]")?.textContent),
  trudnosc: el.querySelector("input[name=trudnosc]") ? Number(el.querySelector("input[name=trudnosc]").value) : null,
  wzmocnienia: el.querySelector("input[name=wzmocnienia]") ? Number(el.querySelector("input[name=wzmocnienia]").value) : null,
  spor: el.querySelector("fieldset.spor")?.textContent.replace(/\s+/g, " ").trim() ?? "",
  wiersze: [...el.querySelectorAll("table.zrodla td.nazwa")].map(td => td.firstChild?.textContent.trim() ?? "")
}));

/** Ustaw liczbę w polu okna testu (wzmocnienia, dodatkowe, trudnosc) i odczytaj Trudność po zmianie. */
const pole = async (okno, nazwa, v) => { const l = okno.locator(`input[name=${nazwa}]`); await l.fill(String(v)); await l.dispatchEvent("input"); await czekaj(150); };
/** Zaznacz wiersz okna testu po nazwie. */
async function zaznacz(okno, nazwa) {
  const ok = await okno.evaluate((el, nazwa) => {
    const tr = [...el.querySelectorAll("table.zrodla tr")].find(tr => tr.querySelector("td.nazwa")?.firstChild?.textContent.trim() === nazwa);
    const cb = tr?.querySelector("td.cb input");
    if (!cb) return false;
    cb.checked = true; cb.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, nazwa);
  if (!ok) throw new Error(`w oknie testu nie ma wiersza „${nazwa}”`);
}

/**
 * Inkantacja z karty postaci (panel Magia): klik `sel` w wierszu `przedmiot`, okno testu, opcjonalne `ustaw(okno)`,
 * „Rzuć”. Zwraca odczyt okna przed rzutem i nową kartę rzutu postaci. `zamknij`: zamknij okno bez rzutu.
 */
async function inkantuj(p, n, przedmiot, { sel = "a[data-action=inkantujSlowo]:not([data-koszt])", ustaw = null, k = [6], zamknij = false } = {}) {
  await kosci(p, k);
  const przed = (await kartaPostaci(p, n))?.id;
  const zasoby = async () => p.evaluate(n => { const s = game.actors.getName(n).system; return s.akcje.wartosc + s.reakcje.wartosc; }, n);
  const zasobyPrzed = await zasoby();
  await panelMagii(p, n);
  await naKarcie(p, n, sel, przedmiot);
  const okno = p.locator(".eleora-okno-testu").last();
  await okno.waitFor({ timeout: 10000 });
  await czekaj(250);
  if (ustaw) await ustaw(okno);
  const odczyt = await odczytOkna(okno);
  if (zamknij) { await zamknijOkna(); return { okno: odczyt, karta: null }; }
  await okno.locator("button[data-action=ok]").click();
  const k2 = await az(async () => { const x = await kartaPostaci(p, n); return x?.id !== przed && x; });
  if (!k2) throw new Error(`po rzucie „${przedmiot ?? sel}” nie ma karty w czacie`);
  // Karta powstaje przed Zerwaniem poprzedniego zaklęcia i przed zapisem kosztu i kroku: czekamy na koszt (Akcja albo
  // Reakcja mniej), potem na krok z tą kartą (Doksologia, Wywołanie, koniec formuły i porażka Wiary go nie mają),
  // a na koniec na przerysowanie karty postaci, żeby następne kliknięcie nie trafiło w stary przycisk.
  await az(async () => await zasoby() < zasobyPrzed, 5000);
  await az(() => p.evaluate(([n, id]) => game.actors.getName(n).system.magia.inkantacja.kroki.some(x => x.wiadomosc === id), [n, k2.id]), 1500);
  await czekaj(400);
  return { okno: odczyt, karta: k2 };
}
const MODLITWA = "a[data-action=inkantujModlitwe]:not([data-koszt])";

/** Ocena karty rzutu (sukcesy, zdany) liczona funkcją systemu. */
const ocena = (p, id) => p.evaluate(async ([id, M]) => {
  const { ocenKarte } = await import(M + "czat/karty.mjs");
  const k = game.messages.get(id)?.flags["tales-of-eleora"]?.karta;
  return k ? { ...ocenKarte(k), podtytul: k.podtytul ?? "", trudnoscKarty: k.trudnosc, wzm: k.zaklecie?.wzmocnienia ?? null, spor: k.spor ?? null } : null;
}, [id, MOD]);

/** Przyciski ramek pod wiadomością (Nałóż, Przyjmij…) z pola „Ile razy” / „Obrażenia”. */
const ramki = (p, id) => p.evaluate(id => {
  const el = document.querySelector(`.chat-log li[data-message-id="${id}"]`);
  return [...(el?.querySelectorAll(".eleora-nakladanie") ?? [])].map(r => ({
    nazwa: r.querySelector("p strong")?.textContent.trim() ?? "", opis: r.querySelector("p")?.textContent.replace(/\s+/g, " ").trim() ?? "",
    pole: r.querySelector("input[type=number]")?.value ?? null,
    przyciski: [...r.querySelectorAll("button")].map(b => ({ t: b.textContent.trim(), off: b.disabled }))
  }));
}, id);
/** Kliknij przycisk w ramce wiadomości: ramka po nazwie efektu (albo pierwsza), przycisk po początku tekstu. */
async function wRamce(p, id, nazwaEfektu, tekst, ile = null) {
  const ok = await az(() => p.evaluate(([id, nazwaEfektu, tekst, ile]) => {
    const el = document.querySelector(`.chat-log li[data-message-id="${id}"]`);
    const r = [...(el?.querySelectorAll(".eleora-nakladanie") ?? [])].find(r => !nazwaEfektu || r.querySelector("p strong")?.textContent.trim() === nazwaEfektu);
    const bt = r && [...r.querySelectorAll("button")].find(b => b.textContent.trim().startsWith(tekst) && !b.disabled);
    if (!bt) return false;
    if (ile !== null) { const i = r.querySelector("input[type=number]"); i.value = String(ile); i.dispatchEvent(new Event("input", { bubbles: true })); }
    bt.click();
    return true;
  }, [id, nazwaEfektu, tekst, ile]), 6000);
  if (!ok) throw new Error(`w wiadomości nie ma przycisku „${tekst}”${nazwaEfektu ? ` przy „${nazwaEfektu}”` : ""}: ${JSON.stringify(await ramki(p, id))}`);
  await czekaj(700);
}

/** Sekcja Arkana i pasek „Trwa” z karty postaci (DOM). */
const arkanaNaKarcie = (p, n) => p.evaluate(n => {
  const el = game.actors.getName(n).sheet?.element, s = el?.querySelector(".panel.magia section.arkana");
  const txt = e => e?.textContent.replace(/\s+/g, " ").trim() ?? "";
  return {
    trwa: el?.querySelector(".panel.magia .trwa-zaklecie span") ? txt(el.querySelector(".panel.magia .trwa-zaklecie span")) : null,
    licznik: txt(el?.querySelector("[data-action=panelWalki][data-panel=magia] .liczba")),
    naglowki: [...(s?.querySelectorAll(":scope > h4") ?? [])].map(txt),
    wskazowki: [...(s?.querySelectorAll(".wskazowka") ?? [])].map(txt),
    formuly: Object.fromEntries([...(s?.querySelectorAll(".formula-arkanow") ?? [])].map(f => [txt(f.querySelector(".nazwa")), {
      trwa: f.classList.contains("trwa"), wybrana: f.classList.contains("wybrana"),
      przyciski: [...f.querySelectorAll(".naglowek-formuly button")].map(txt),
      miejsca: [...f.querySelectorAll(".miejsca-formuly > li")].map(l => ({ m: txt(l.querySelector(".miejsce")), nast: l.classList.contains("nastepne"),
        slowa: [...l.querySelectorAll(".slowo")].map(x => txt(x) + (x.classList.contains("nieudane") ? " ✗" : "")) })),
      wolne: txt(f.querySelector(".wolne-slowa"))
    }])),
    rodzaje: [...(s?.querySelectorAll("h5") ?? [])].map(txt),
    slowa: Object.fromEntries([...(s?.querySelectorAll(".slowa-mocy > li") ?? [])].map(l => [txt(l.querySelector(".nazwa")), { info: txt(l.querySelector(".info")), nie: l.classList.contains("nie-pasuje") }]))
  };
}, n);

/** Sekcja Wiara z karty postaci (DOM). */
const wiaraNaKarcie = (p, n) => p.evaluate(n => {
  const el = game.actors.getName(n).sheet?.element, s = el?.querySelector(".panel.magia section.wiara");
  const txt = e => e?.textContent.replace(/\s+/g, " ").trim() ?? "";
  const wl = s?.querySelector(".trwa-litania button[data-action=wywolanie]");
  return {
    jest: !!s, trwaZaklecie: el?.querySelector(".panel.magia .trwa-zaklecie span") ? txt(el.querySelector(".panel.magia .trwa-zaklecie span")) : null,
    litania: s?.querySelector(".trwa-litania span") ? txt(s.querySelector(".trwa-litania span")) : null,
    wywolanie: wl ? { t: txt(wl), off: wl.disabled } : null,
    naglowki: [...(s?.querySelectorAll(":scope > h4") ?? [])].map(txt),
    modlitwy: Object.fromEntries([...(s?.querySelectorAll(".modlitwy > li[data-item-id]") ?? [])].map(l => [txt(l.querySelector(".nazwa")), { info: txt(l.querySelector(".info")), szare: l.classList.contains("nie-pasuje"), podp: l.dataset.tooltip ?? "" }])),
    litanie: Object.fromEntries([...(s?.querySelectorAll(".litanie > li[data-item-id]") ?? [])].map(l => [txt(l.querySelector(".nazwa")), { pasuje: l.classList.contains("pasuje"),
      padly: [...l.querySelectorAll(".wezwania-litanii li")].map(x => x.classList.contains("padlo")), podp: l.querySelector("button.doksologia")?.dataset.tooltip ?? "" }]))
  };
}, n);

/** Zacznij formułę przyciskiem „Zacznij” przy jej nazwie. */
async function zacznij(n, formula) {
  await panelMagii(gr, n);
  const ok = await az(() => gr.evaluate(([n, formula]) => {
    const a = game.actors.getName(n), i = a.items.getName(formula);
    const b = a.sheet.element.querySelector(`.formula-arkanow[data-item-id="${i?.id}"] button[data-action=zacznijFormule]`);
    if (!b) return false; b.click(); return true;
  }, [n, formula]), 4000);
  if (!ok) throw new Error(`brak „Zacznij” przy ${formula}`);
  await az(async () => (await st(gr, n)).flagaFormuly === await gr.evaluate(([n, f]) => game.actors.getName(n).items.getName(f).id, [n, formula]));
}

/* ---------- przygotowanie ---------- */

await krok("przygotuj", async () => {
  // Własna scena bez mgły i widzenia, aktywna u obu.
  await mg.evaluate(async SCENA => {
    let s = game.scenes.getName(SCENA);
    if (!s) s = await Scene.create({ name: SCENA, width: 1400, height: 900, padding: 0, grid: { size: 100, type: 1 }, tokenVision: false, fog: { exploration: false } });
    await s.activate();
  }, SCENA);
  for (const p of [mg, gr]) await p.waitForFunction(n => canvas.ready && canvas.scene?.name === n, SCENA, { timeout: 30000 });
  await usunWalki();
  ustawienieNakladania = await mg.evaluate(T => game.settings.get(T, "nakladanieEfektow"), T);
  await mg.evaluate(T => game.settings.set(T, "nakladanieEfektow", "recznie"), T);

  // Postacie: atrybuty 3, Mag i kapłani należą do Gracza; Wrogowie i bestia do MG.
  await mg.evaluate(async ([P, lista]) => {
    for (const a of game.actors.filter(a => a.name.startsWith(P))) await a.delete();
    const u = game.users.getName("Gracz");
    const at = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { wartosc: v, mod: 0 }]));
    for (const [nazwa, typ, gracz, atr] of lista) {
      await Actor.create({ name: nazwa, type: typ, ownership: { default: 0, ...(gracz ? { [u.id]: 3 } : {}) },
        system: { atrybuty: at({ sila: 3, zrecznosc: 3, krzepa: 3, wola: 3, charyzma: 2, intuicja: 2, intelekt: 3, ...atr }),
          magia: { atrybut: "intelekt", mocMod: 4 } },
        prototypeToken: { actorLink: true, name: nazwa, width: 1, height: 1 } });
    }
  }, [P, [[MAG, "postac", true, {}], [KAP, "postac", true, {}], [GUS, "postac", true, {}], [W, "bn", false, {}], [WB, "bn", false, {}], [BES, "bestia", false, { intuicja: 6, wola: 3 }]]]);

  // Przedmioty: z kompendiów Arkana i Wiara po nazwie, archetypy z kompendium Archetypy, reszta tworzona tu.
  const brak = await mg.evaluate(async ([CORE, MAG, KAP, GUS, BES]) => {
    const brak = [];
    const z = async (pack, nazwa, typ = null) => {
      const p = game.packs.get(`${CORE}.${pack}`);
      // „Cięcie” to i Intencja, i Projekcja: bierzemy Intencję.
      const intencja = x => Number(/^intencje/.test(x.system?.grupa ?? ""));
      const i = (await p.getIndex({ fields: ["system.grupa"] })).filter(x => x.name === nazwa && (!typ || x.type === typ)).sort((a, b) => intencja(b) - intencja(a))[0];
      if (!i) { brak.push(`${pack}: ${nazwa}`); return null; }
      return (await p.getDocument(i._id)).toObject();
    };
    const archetyp = async n => (await z("archetypy", n, "archetyp")) ?? { name: n, type: "archetyp" };
    const zaklecie = (name, typMagii, poziom, trudnosc, czasowy = undefined) => ({ name, type: "zaklecie", system: { typMagii, poziom, trudnosc, ...(czasowy ? { czasowy } : {}) } });
    const wezwanie = name => ({ name, type: "modlitwa", system: { rodzajModlitwy: "blogoslawienstwo", poziom: 1 } });
    const dodaj = async (n, lista) => game.actors.getName(n).createEmbeddedDocuments("Item", lista.filter(Boolean), { eleoraBezPytan: true });
    const ark = async nazwy => Promise.all(nazwy.map(x => z("arkana", x)));
    await dodaj(MAG, [
      ...await ark(["Podstawowa Formuła", "Pusta Formuła", "Formuła Zaklinająca", "Formuła Rarogona", "Formuła Mokoszy",
        "Cięcie", "Uderzenie", "Wystrzał", "Rozdrażnienie", "Chwyt", "Pocisk", "Na Siebie", "Na Kogoś", "Na Dłoń", "Zamknięcie", "Poszerzenie"]),
      zaklecie("T8G Iskra", "Arkana", 1, 1),
      zaklecie("T8G Drugie", "Arkana", 1, 1),
      zaklecie("T8G Grom", "Arkana", 1, 1, { tury: 0, obrazenia: [{ typ: "fizyczne", wartosc: 2 }, { typ: "fizyczne", wartosc: 1, rosnie: true }] }),
      zaklecie("T8G Kojenie", "Arkana", 1, 1, { tury: 0, obrazenia: [{ typ: "leczenie", wartosc: 2 }] }),
      zaklecie("T8G Modły", "Wiara", 1, 1),
      zaklecie("T8G Szept", "", 1, 1)
    ]);
    const wiara = await Promise.all(["Podstawowa Inwokacja", "Bieżący Wśród Błękitu", "Płynący Powoli", "Litania Niepowstrzymanego Wędrowca"].map(x => z("wiara", x)));
    await dodaj(KAP, [await archetyp("Kapłan"), ...wiara, wezwanie("Ukazujący Prawdę"), wezwanie("Pokonujący Przeszkody")]);
    await dodaj(GUS, [await archetyp("Guślarz"), ...wiara.map(x => x && foundry.utils.deepClone(x)), wezwanie("Ukazujący Prawdę"), wezwanie("Pokonujący Przeszkody"),
      { name: "Wywołanie", type: "zdolnosc" }]);
    await dodaj(BES, [zaklecie("T8G Pazur Mocy", "Arkana", 1, 1)]);
    // Archetyp z kompendium mógł zmienić ustawienia magii: wracamy do Intelektu i premii Mocy +4 (pula zawsze wystarczy).
    for (const n of [MAG, KAP, GUS]) await game.actors.getName(n).update({ "system.magia.atrybut": "intelekt", "system.magia.mocMod": 4, "system.magia.umiejetnosc": "" });
    return brak;
  }, [CORE, MAG, KAP, GUS, BES]);
  R.ok("przygotuj: wszystkie przedmioty są w kompendiach", !brak.length, brak);

  // Żetony na scenie zestawu.
  await mg.evaluate(async ([SCENA, lista]) => {
    const s = game.scenes.getName(SCENA), g = s.grid.size, nazwy = lista.map(l => l[0]);
    await s.deleteEmbeddedDocuments("Token", s.tokens.filter(t => nazwy.includes(t.name)).map(t => t.id));
    const dane = [];
    for (const [n, x, y] of lista) dane.push({ ...(await game.actors.getName(n).getTokenDocument()).toObject(), name: n, x: x * g, y: y * g, width: 1, height: 1, hidden: false });
    await s.createEmbeddedDocuments("Token", dane);
  }, [SCENA, ZETONY]);
  for (const p of [mg, gr]) await p.waitForFunction(n => n.every(x => canvas.tokens.placeables.some(t => t.name === x)), ZETONY.map(z => z[0]), { timeout: 15000 });
  await zeruj(MAG, KAP, GUS, W, WB, BES);
  for (const n of [MAG, KAP, GUS, BES]) K0[n] = (await st(mg, n)).kon;
  R.info(`Koncentracja wyjściowa: ${JSON.stringify(K0)}`);
  R.ok("przygotuj: Koncentracja wyjściowa = Wola 3", K0[MAG] === 3 && K0[BES] === 3, K0);
});

/* ---------- Kompendia i okna przedmiotów ---------- */

await krok("kompendia Arkana i Wiara: przedmioty, foldery, budowy", async () => {
  const k = await mg.evaluate(async CORE => {
    const w = {};
    for (const n of ["arkana", "wiara"]) {
      const p = game.packs.get(`${CORE}.${n}`);
      if (!p) { w[n] = null; continue; }
      const docs = await p.getDocuments();
      const ile = {};
      for (const d of docs) ile[d.name] = (ile[d.name] ?? 0) + 1;
      w[n] = { liczba: docs.length, typy: [...new Set(docs.map(d => d.type))].sort(), foldery: p.folders.map(f => f.name).sort(),
        bezFolderu: docs.filter(d => !d.folder).map(d => d.name),
        formuly: docs.filter(d => d.type === "formula").map(d => ({ n: d.name, miejsca: d.system.miejsca?.length ?? 0, bledy: d.system.bledyBudowy ?? [] })),
        slowaBezGrupy: docs.filter(d => d.type === "slowo" && !d.system.grupa).map(d => d.name),
        powtorzone: Object.entries(ile).filter(([, v]) => v > 1).map(([k]) => k),
        modlitwy: docs.filter(d => d.type === "modlitwa").map(d => [d.name, d.system.rodzajModlitwy]),
        litanie: docs.filter(d => d.type === "litania").map(d => [d.name, d.system.wezwania.length, d.system.rodzajLitanii]) };
    }
    return w;
  }, CORE);
  const a = k.arkana, wi = k.wiara;
  R.ok("kompendium Arkana: 69 pozycji (10 Formuł, 59 Słów Mocy)", a?.liczba === 69 && eq(a.typy, ["formula", "slowo"]) && a.formuly.length === 10, a && { liczba: a.liczba, typy: a.typy, formuly: a.formuly.length });
  const foldery = ["Formuły", "Intencje Bractw", "Intencje Destrukcji", "Intencje Kinetyczne", "Intencje Umysłu", "Projekcje Formy", "Słowa Alokacji", "Słowa Formuły"];
  R.ok("Arkana: foldery grup, nic poza folderem", foldery.every(f => a?.foldery.includes(f)) && !a.bezFolderu.length, { foldery: a?.foldery, bezFolderu: a?.bezFolderu });
  R.ok("Arkana: każda z 10 budów formuł się czyta (miejsca, bez błędów)", a?.formuly.every(f => f.miejsca > 0 && !f.bledy.length), a?.formuly.filter(f => !f.miejsca || f.bledy.length));
  R.ok("Arkana: każde słowo ma grupę z folderu", !a?.slowaBezGrupy.length, a?.slowaBezGrupy);
  if (a?.powtorzone.length) R.info(`Arkana: ta sama nazwa w dwóch grupach: ${a.powtorzone.join(", ")} (wybór po nazwie jest niejednoznaczny)`);
  R.ok("kompendium Wiara: 4 wzory, typy modlitwa i litania", wi?.liczba === 4 && eq(wi.typy, ["litania", "modlitwa"]), wi);
  R.ok("Wiara: rodzaj modlitwy z folderu", eq([...(wi?.modlitwy ?? [])].sort(), [["Bieżący Wśród Błękitu", "blogoslawienstwo"], ["Płynący Powoli", "przeklenstwo"], ["Podstawowa Inwokacja", "inwokacja"]].sort()), wi?.modlitwy);
  R.ok("Wiara: Litania ma 3 Wezwania i rodzaj Uświęcenie", wi?.litanie[0]?.[1] === 3 && wi.litanie[0][2] === "uswiecenie", wi?.litanie);
});

await krok("okna przedmiotów: Słowo, Formuła, Modlitwa, Litania", async () => {
  const pola = (n, item, sel) => gr.evaluate(async ([n, item, sel]) => {
    const i = game.actors.getName(n).items.getName(item);
    await i.sheet.render(true); await new Promise(r => setTimeout(r, 600));
    const el = i.sheet.element;
    el.querySelectorAll("details").forEach(d => { d.open = true; });
    const w = Object.fromEntries(sel.map(s => { const e = el.querySelector(s); return [s, e ? (e.value ?? e.textContent.trim()) : null]; }));
    w.uwaga = el.querySelector("p.uwaga")?.textContent.replace(/\s+/g, " ").trim() ?? "";
    return w;
  }, [n, item, sel]);
  const zamknijArkusz = (n, item) => gr.evaluate(async ([n, item]) => game.actors.getName(n).items.getName(item)?.sheet.close(), [n, item]);
  const s = await pola(MAG, "Cięcie", ["select[name='system.grupa']", "input[name='system.poziom']", "select[name='system.czasowy.obrazenia.0.typ']", "input[name='system.czasowy.obrazenia.1.wartosc']"]);
  await gr.evaluate(n => game.actors.getName(n).items.getName("Cięcie").sheet.element.scrollIntoView(), MAG).catch(() => {});
  await gr.screenshot({ path: OUT + "107-okno-slowa.png" }).catch(() => {});
  R.ok("Słowo Cięcie: grupa Intencje Destrukcji, Poziom 1, obrażenia Fizyczne w efekcie nakładanym", s["select[name='system.grupa']"] === "intencje-destrukcji" && s["input[name='system.poziom']"] === "1"
    && s["select[name='system.czasowy.obrazenia.0.typ']"] === "fizyczne" && s["input[name='system.czasowy.obrazenia.1.wartosc']"] === "1", s);
  await zamknijArkusz(MAG, "Cięcie");
  const f = await pola(MAG, "Podstawowa Formuła", ["input[name='system.budowa']"]);
  R.ok("Formuła: budowa „Intencja > Projekcja > Alokacja”, bez ostrzeżenia", f["input[name='system.budowa']"] === "Intencja > Projekcja > Alokacja" && !f.uwaga, f);
  await zamknijArkusz(MAG, "Podstawowa Formuła");
  // Zła budowa: okno przedmiotu i sekcja Arkana mówią, co jest nie tak.
  await gr.evaluate(n => game.actors.getName(n).createEmbeddedDocuments("Item", [{ name: "T8G Zła Formuła", type: "formula", system: { budowa: "Intencja > Smok" } }]), MAG);
  const z = await pola(MAG, "T8G Zła Formuła", []);
  await panelMagii(gr, MAG);
  const sek = await arkanaNaKarcie(gr, MAG);
  R.ok("zła budowa: ostrzeżenie w oknie formuły i na karcie", /Smok/.test(z.uwaga) && sek.wskazowki.some(t => /Smok/.test(t)), { okno: z.uwaga, karta: sek.wskazowki });
  await zamknijArkusz(MAG, "T8G Zła Formuła");
  await gr.evaluate(n => { const a = game.actors.getName(n); return a.deleteEmbeddedDocuments("Item", [a.items.getName("T8G Zła Formuła").id]); }, MAG);
  const m = await pola(KAP, "Podstawowa Inwokacja", ["select[name='system.rodzajModlitwy']", "input[name='system.poziom']"]);
  R.ok("Modlitwa: rodzaj Inwokacja, Poziom 2", m["select[name='system.rodzajModlitwy']"] === "inwokacja" && m["input[name='system.poziom']"] === "2", m);
  await zamknijArkusz(KAP, "Podstawowa Inwokacja");
  const l = await pola(KAP, "Litania Niepowstrzymanego Wędrowca", ["input[name=wezwaniaTekst]"]);
  R.ok("Litania: trzy Wezwania w polu tekstowym", l["input[name=wezwaniaTekst]"] === "Ukazujący Prawdę, Pokonujący Przeszkody, Bieżący Wśród Błękitu", l);
  await zamknijArkusz(KAP, "Litania Niepowstrzymanego Wędrowca");
});

/* ---------- Magia 5.1: wspólne zasady ---------- */

await krok("panel Magia: sekcja Arkana z miejscami na słowa", async () => {
  await zeruj(MAG); await gr.evaluate(n => game.actors.getName(n).unsetFlag("tales-of-eleora", "formulaArkanow"), MAG);
  await panelMagii(gr, MAG);
  const s = await az(async () => { const x = await arkanaNaKarcie(gr, MAG); return Object.keys(x.formuly).length ? x : null; });
  R.ok("nagłówki „Formuły Arkanów” i „Słowa Mocy”", s?.naglowki.some(t => /^Formuły Arkanów/.test(t)) && s.naglowki.some(t => /^Słowa Mocy/.test(t)), s?.naglowki);
  R.ok("5 formuł, przy każdej „Zacznij”, nic nie trwa", Object.keys(s.formuly).length === 5 && Object.values(s.formuly).every(f => f.przyciski.includes("Zacznij") && !f.trwa) && s.trwa === null, s.formuly);
  R.ok("Podstawowa Formuła: miejsca Intencja, Projekcja, Alokacja", eq(s.formuly["Podstawowa Formuła"]?.miejsca.map(m => m.m), ["Intencja", "Projekcja", "Alokacja"]), s.formuly["Podstawowa Formuła"]);
  R.ok("Rarogona: Intencja (+) jako pierwsze miejsce", s.formuly["Formuła Rarogona"]?.miejsca[0]?.m === "Intencja (+)", s.formuly["Formuła Rarogona"]?.miejsca);
  R.ok("Zaklinająca: miejsce „Alokacja Na Dłoń”", s.formuly["Formuła Zaklinająca"]?.miejsca[1]?.m === "Alokacja Na Dłoń", s.formuly["Formuła Zaklinająca"]?.miejsca);
  R.ok("słowa według rodzaju: Intencje, Projekcje, Alokacje, Wolne Słowa", eq(s.rodzaje, ["Intencje", "Projekcje", "Alokacje", "Wolne Słowa"]), s.rodzaje);
  R.ok("Na Kogoś: „przeciw Obronie celu”; Chwyt: Trudność 6; Wystrzał: Trudność 2 (= Poziom)", /przeciw Obronie celu/.test(s.slowa["Na Kogoś"]?.info) && /Trudność 6/.test(s.slowa["Chwyt"]?.info) && /Trudność 2/.test(s.slowa["Wystrzał"]?.info), { k: s.slowa["Na Kogoś"], c: s.slowa["Chwyt"], w: s.slowa["Wystrzał"] });
  R.ok("Cięcie: grupa i poziom w wierszu", /Intencje Destrukcji · Poziom 1 · Trudność 1/.test(s.slowa["Cięcie"]?.info), s.slowa["Cięcie"]);
  R.ok("licznik panelu Magia liczy zaklęcia, słowa i formuły (6 + 11 + 5)", s.licznik === "22", s.licznik);
  const w = await (async () => { await panelMagii(gr, KAP); return wiaraNaKarcie(gr, KAP); })();
  R.ok("Kapłan: sekcja Wiara z Inwokacjami, Błogosławieństwami, Przekleństwami i Litaniami", w.jest && ["Inwokacje", "Błogosławieństwa", "Przekleństwa", "Litanie"].every(h => w.naglowki.some(t => t.startsWith(h))), w.naglowki);
  const brakWiary = await gr.evaluate(n => !game.actors.getName(n).sheet.element.querySelector("section.wiara"), MAG);
  R.ok("Mag bez modlitw nie ma sekcji Wiara", brakWiary);
});

await krok("proste zaklęcie: Koncentracja spada przy każdej Inkantacji, pasek „Trwa”", async () => {
  await zeruj(MAG);
  const r1 = await inkantuj(gr, MAG, "T8G Iskra", { sel: "a[data-action=rzutZaklecia]:not([data-koszt])" });
  const s1 = await st(gr, MAG);
  R.ok("pula okna = Moc (Intelekt 3 + premia 4 + Koncentracja 3)", r1.okno.suma === 10 && r1.okno.wiersze.includes("Koncentracja"), r1.okno);
  R.ok("po Inkantacji: −1 Akcji, −1 Koncentracji, zaklęcie trwa", s1.A === 1 && s1.konMod === -1 && s1.kon === K0[MAG] - 1 && s1.forma === "proste" && s1.kroki.length === 1, s1);
  const pasek = await az(async () => { const a = await arkanaNaKarcie(gr, MAG); return a.trwa && /Inkantacje: 1/.test(a.trwa) ? a.trwa : null; });
  R.ok("pasek „Trwa: T8G Iskra (proste zaklęcie) · Inkantacje: 1” z „Zerwij”", /^Trwa: T8G Iskra \(proste zaklęcie\) · Inkantacje: 1$/.test(pasek ?? "")
    && await gr.evaluate(n => !!game.actors.getName(n).sheet.element.querySelector(".trwa-zaklecie button[data-akcja=zerwijZaklecie]"), MAG), pasek);
  const r2 = await inkantuj(gr, MAG, "T8G Iskra", { sel: "a[data-action=rzutZaklecia][data-koszt=reakcja]" });
  const s2 = await st(gr, MAG);
  R.ok("druga Inkantacja jako Reakcja: −1 Reakcji, Koncentracja i Moc niżej, ten sam krok zaklęcia", r2.okno.suma === 9 && !r2.okno.uwaga && s2.R === 0 && s2.A === 1 && s2.konMod === -2 && s2.kroki.length === 2, { okno: r2.okno, s2 });
  const r3 = await inkantuj(gr, MAG, "T8G Iskra", { sel: "a[data-action=rzutZaklecia]:not([data-koszt])", ustaw: o => zaznacz(o, "Zachowaj Koncentrację") });
  const s3 = await st(gr, MAG);
  R.ok("„Zachowaj Koncentrację”: Koncentracja nie spada, krok dopisany", r3.okno.wiersze.includes("Zachowaj Koncentrację") && s3.konMod === -2 && s3.kroki.length === 3, s3);
});

await krok("Zerwij z paska: skutek Arkanów u gracza i u MG", async () => {
  // Zaklęcie trwa z poprzedniego kroku; gdy krok idzie sam, zaczynamy je tutaj.
  if ((await st(gr, MAG)).forma !== "proste") { await zeruj(MAG); await inkantuj(gr, MAG, "T8G Iskra", { sel: "a[data-action=rzutZaklecia]:not([data-koszt])" }); }
  const od = await znacznik(gr), przed = await st(mg, MAG);
  await panelMagii(gr, MAG);
  await naKarcie(gr, MAG, ".trwa-zaklecie button[data-akcja=zerwijZaklecie]");
  const m = await czekajNa(gr, od, /zostaje zerwane/);
  const s = await st(gr, MAG);
  R.ok("czat: „zaklęcie „T8G Iskra” zostaje zerwane. Zerwanie z karty postaci.”", /T8G Iskra” zostaje zerwane\. Zerwanie z karty postaci\./.test(m?.t ?? ""), m?.t);
  R.ok("po Zerwaniu: nic nie trwa, Koncentracja wraca do wyjściowej", s.forma === "" && s.konMod === 0 && s.kon === K0[MAG], s);
  R.ok("pasek „Trwa” znika", await az(async () => (await arkanaNaKarcie(gr, MAG)).trwa === null));
  const ug = await az(async () => (await ramki(gr, m.id))[0]), um = await az(async () => (await ramki(mg, m.id))[0]);
  R.ok("gracz widzi „Przyjmij obrażenia (nieuniknione)” z liczbą 3", ug?.przyciski[0]?.t === "Przyjmij obrażenia (nieuniknione)" && ug.pole === "3", ug);
  R.ok("MG widzi ten sam przycisk", um?.przyciski[0]?.t === "Przyjmij obrażenia (nieuniknione)", um);
  await li(gr, m.id).screenshot({ path: OUT + "107-zerwanie-arkana.png" }).catch(() => {});
  await wRamce(gr, m.id, null, "Przyjmij obrażenia");
  const po = await az(async () => { const x = await st(mg, MAG); return x.fiz > przed.fiz && x; });
  R.ok("gracz klika: 3 nieuniknione Fizyczne mimo Pancerza", po && po.fiz - przed.fiz === 3, { przed: przed.fiz, po: po?.fiz, pancerz: przed.pancerz });
  const um2 = await az(async () => { const r = (await ramki(mg, m.id))[0]; return r?.przyciski[0]?.off && r; });
  R.ok("u MG przycisk z ✓ i wyłączony (drugi raz nie zada)", /✓$/.test(um2?.przyciski[0]?.t ?? ""), um2 ?? await ramki(mg, m.id));
});

await krok("nieudana Inkantacja według formy: Wiara zrywa ze Zmęczeniem, Arkana daje obrażenia, bez typu nic", async () => {
  await zeruj(MAG);
  // Wiara: porażka zrywa zaklęcie, przycisk „Przyjmij Zmęczenie (1)” u obu.
  let od = await znacznik(gr);
  await inkantuj(gr, MAG, "T8G Modły", { sel: "a[data-action=rzutZaklecia]:not([data-koszt])", k: [1] });
  const m = await czekajNa(gr, od, /zostaje zerwane/);
  const s = await st(gr, MAG);
  R.ok("Wiara: „Inkantacja się nie udała.”, zaklęcie zerwane, Koncentracja wraca", /T8G Modły” zostaje zerwane\. Inkantacja się nie udała\./.test(m?.t ?? "") && s.forma === "" && s.konMod === 0, { t: m?.t, s });
  const rg = await az(async () => (await ramki(gr, m.id))[0]), rm = await az(async () => (await ramki(mg, m.id))[0]);
  R.ok("Wiara: „Przyjmij Zmęczenie (1)” u gracza i MG", rg?.przyciski[0]?.t === "Przyjmij Zmęczenie (1)" && rm?.przyciski[0]?.t === "Przyjmij Zmęczenie (1)", { rg, rm });
  await wRamce(mg, m.id, null, "Przyjmij Zmęczenie");
  R.ok("MG klika: postać ma Zmęczenie 1", await az(async () => (await st(mg, MAG)).stany.zmeczenie === 1), (await st(mg, MAG)).stany);
  // Arkana: porażka nie zrywa, karta „brakujące sukcesy” z liczbą do poprawienia.
  await zeruj(MAG); od = await znacznik(gr);
  const r = await inkantuj(gr, MAG, "T8G Iskra", { sel: "a[data-action=rzutZaklecia]:not([data-koszt])", k: [1] });
  const o = await ocena(gr, r.karta.id);
  const b = await czekajNa(gr, od, /się nie udała\. Za brakujące sukcesy/);
  const s2 = await st(gr, MAG);
  R.ok("Arkana: karta brakujących sukcesów, zaklęcie dalej trwa", !!b && s2.forma === "proste" && !(await nowe(gr, od)).some(x => /zostaje zerwane/.test(x.t)), { t: b?.t, s2 });
  const rb = await az(async () => (await ramki(gr, b.id))[0]);
  R.ok("Arkana: pole „Obrażenia” = brakujące sukcesy", rb && Number(rb.pole) === Math.max(0, o.trudnoscKarty - o.sukcesy) && /nieuniknione/.test(rb.przyciski[0].t), { rb, o });
  // Proste zaklęcie bez typu magii: porażka bez skutku.
  await zeruj(MAG); od = await znacznik(gr);
  await inkantuj(gr, MAG, "T8G Szept", { sel: "a[data-action=rzutZaklecia]:not([data-koszt])", k: [1] });
  await czekaj(1500);
  const n3 = (await nowe(gr, od)).filter(x => !x.karta);
  R.ok("bez typu magii: porażka nie zrywa i nie daje skutku", !n3.some(x => x.skutek) && (await st(gr, MAG)).forma === "proste", n3.map(x => x.t));
});

await krok("Inkantacja innego zaklęcia zrywa trwające", async () => {
  await zeruj(MAG);
  await inkantuj(gr, MAG, "T8G Iskra", { sel: "a[data-action=rzutZaklecia]:not([data-koszt])" });
  const od = await znacznik(gr);
  const r = await inkantuj(gr, MAG, "T8G Drugie", { sel: "a[data-action=rzutZaklecia]:not([data-koszt])" });
  R.ok("okno ostrzega: „Trwa zaklęcie „T8G Iskra”. Po tym rzucie zostanie zerwane.”", r.okno.uwaga === "Trwa zaklęcie „T8G Iskra”. Po tym rzucie zostanie zerwane.", r.okno.uwaga);
  const m = await czekajNa(gr, od, /zostaje zerwane/);
  const s = await az(async () => { const x = await st(gr, MAG); return x.nazwa === "T8G Drugie" && x; }) || await st(gr, MAG);
  R.ok("czat: Iskra zerwana, „Postać zaczęła inkantować inne zaklęcie.”", /T8G Iskra” zostaje zerwane\. Postać zaczęła inkantować inne zaklęcie\./.test(m?.t ?? ""), m?.t);
  R.ok("trwa nowe zaklęcie od pierwszego kroku, Koncentracja: powrót i −1", s.nazwa === "T8G Drugie" && s.kroki.length === 1 && s.konMod === -1, s);
});

await krok("„Zakończ zaklęcie” kończy trwające i resetuje Koncentrację", async () => {
  await zeruj(MAG);
  await inkantuj(gr, MAG, "T8G Iskra", { sel: "a[data-action=rzutZaklecia]:not([data-koszt])" });
  const napis = await gr.evaluate(n => game.actors.getName(n).sheet.element.querySelector("button[data-akcja=resetKoncentracji]")?.textContent.trim(), MAG);
  R.ok("przycisk nazywa się „Zakończ zaklęcie”", napis === "Zakończ zaklęcie", napis);
  let od = await znacznik(gr);
  await naKarcie(gr, MAG, "button[data-akcja=resetKoncentracji]");
  const m = await czekajNa(gr, od, /się kończy/);
  const s = await az(async () => { const x = await st(gr, MAG); return x.forma === "" && x; }) || await st(gr, MAG);
  R.ok("czat: „zaklęcie „T8G Iskra” się kończy, Koncentracja wraca…”; bez Zerwania", !!m && !m.skutek && s.forma === "" && s.konMod === 0, { t: m?.t, s });
  od = await znacznik(gr);
  await gr.evaluate(n => game.actors.getName(n).update({ "system.magia.koncentracjaMod": -2 }), MAG);
  await naKarcie(gr, MAG, "button[data-akcja=resetKoncentracji]");
  const m2 = await czekajNa(gr, od, /Koncentracja wraca do wartości wyjściowej/);
  R.ok("bez trwającego zaklęcia: sam reset Koncentracji", !!m2 && (await st(gr, MAG)).konMod === 0, m2?.t);
});

await krok("Ofiarowanie i efekt „Koncentracja”", async () => {
  await zeruj(MAG);
  const d1 = await gr.evaluate(async ([n, M]) => { const m = await import(M + "walka/magia.mjs"); return m.ofiarowanie(game.actors.getName(n)); }, [MAG, MOD]);
  const s1 = await st(gr, MAG);
  R.ok("Ofiarowanie przed Inkantacją: Koncentracja +2 i dopisek", s1.konMod === 2 && /Koncentracja rośnie o 2/.test(d1), { d1, s1 });
  await zeruj(MAG);
  await inkantuj(gr, MAG, "T8G Iskra", { sel: "a[data-action=rzutZaklecia]:not([data-koszt])" });
  const d2 = await gr.evaluate(async ([n, M]) => { const m = await import(M + "walka/magia.mjs"); return m.ofiarowanie(game.actors.getName(n)); }, [MAG, MOD]);
  R.ok("Ofiarowanie w trakcie zaklęcia: tylko ostrzeżenie", /już trwa/.test(d2) && (await st(gr, MAG)).konMod === -1, d2);
  await zeruj(MAG);
  await mg.evaluate(n => game.actors.getName(n).createEmbeddedDocuments("Item", [{ name: "T8G Skupienie", type: "efekt",
    system: { efekty: [{ rodzaj: "statystyka", cel: "koncentracja", wartosc: 1 }], stany: [], tury: 1, aktywna: true, koniec: "turaCelu" } }]), MAG);
  const s3 = await az(async () => { const x = await st(gr, MAG); return x.kon === K0[MAG] + 1 && x; });
  R.ok("efekt „statystyka: koncentracja +1” podnosi Koncentrację i Moc", !!s3 && s3.moc === 11, s3 || await st(gr, MAG));
  await zeruj(MAG);
});

await krok("„Nałóż” z obrażeniami (Wzmocnienia z karty) i leczeniem z limitem", async () => {
  await zeruj(MAG, W); await cel(gr, W);
  const r = await inkantuj(gr, MAG, "T8G Grom", { sel: "a[data-action=rzutZaklecia]:not([data-koszt])", ustaw: async o => { await pole(o, "wzmocnienia", 2); } });
  R.ok("okno: Wzmocnienia 2 podnoszą Trudność o Poziom za każde (1 + 2×1 = 3)", r.okno.wzmocnienia === 2 && r.okno.trudnosc === 3, r.okno);
  const przed = await st(mg, W);
  await wRamce(gr, r.karta.id, "T8G Grom", "Nałóż: " + W);
  const po = await az(async () => { const x = await st(mg, W); return x.fiz !== przed.fiz && x; });
  R.ok("cel dostaje 2 + 2 (Wzmocnienia) Fizyczne", po && po.fiz - przed.fiz === Math.max(0, 4 - przed.pancerz), { przed, po, pancerz: przed.pancerz });
  // Leczenie: Magiczne Leczenie liczy sumę i nie leczy ponad Zdrowie.
  let od = await znacznik(gr);
  const r2 = await inkantuj(gr, MAG, "T8G Kojenie", { sel: "a[data-action=rzutZaklecia]:not([data-koszt])" });
  await wRamce(gr, r2.karta.id, "T8G Kojenie", "Nałóż: " + W);
  const m = await czekajNa(gr, od, /odzyskuje 2 Zdrowia/);
  const s = await st(mg, W);
  R.ok("leczenie: −2 obrażeń, Magiczne Leczenie 2 i wpis w czacie", !!m && s.fiz === Math.max(0, (po?.fiz ?? 0) - 2) && s.zdMagia === 2, { t: m?.t, s });
  await mg.evaluate(n => game.actors.getName(n).update({ "system.zdrowie.magia": game.actors.getName(n).system.zdrowie.max }), W);
  od = await znacznik(gr);
  const r3 = await inkantuj(gr, MAG, "T8G Kojenie", { sel: "a[data-action=rzutZaklecia]:not([data-koszt])" });
  await wRamce(gr, r3.karta.id, "T8G Kojenie", "Nałóż: " + W);
  const m3 = await czekajNa(gr, od, /nie odzyskuje Zdrowia/);
  R.ok("leczenie ponad limit: „nie odzyskuje Zdrowia”, obrażenia bez zmian", !!m3 && (await st(mg, W)).fiz === s.fiz, m3?.t);
  await cel(gr); await zeruj(MAG, W);
});

await krok("tura bez Inkantacji: spadek Koncentracji i zerwanie w walce", async () => {
  await usunWalki(); await zeruj(MAG, W);
  const id = await walka({ [W]: 20, [MAG]: 15 }, 2);
  R.ok("tura Maga w rundzie 1", eq(await tura(id), [1, MAG]));
  await inkantuj(gr, MAG, "T8G Iskra", { sel: "a[data-action=rzutZaklecia]:not([data-koszt])" });
  let od = await znacznik(mg);
  await tura(id);                       // koniec tury Maga z Inkantacją
  R.ok("koniec tury z Inkantacją: Koncentracja bez zmian", (await st(mg, MAG)).konMod === -1 && !(await nowe(mg, od)).some(m => /tura bez Inkantacji/.test(m.t)), await nowe(mg, od));
  R.ok("tura Maga w rundzie 2", eq(await tura(id), [2, MAG]));
  const pasek = await az(async () => { await panelMagii(gr, MAG); const a = await arkanaNaKarcie(gr, MAG); return /w tej turze bez Inkantacji/.test(a.trwa ?? "") && a.trwa; });
  R.ok("pasek „Trwa” mówi „w tej turze bez Inkantacji”", !!pasek, pasek || (await arkanaNaKarcie(gr, MAG)).trwa);
  od = await znacznik(gr);
  await tura(id);                       // koniec tury Maga bez Inkantacji
  const m = await czekajNa(gr, od, /tura bez Inkantacji, Koncentracja spada o 1/);
  R.ok("koniec tury bez Inkantacji: spadek o 1 i wpis w czacie", !!m && (await st(mg, MAG)).konMod === -2 && new RegExp(`teraz ${K0[MAG] - 2}`).test(m.t), m?.t);
  // Koncentracja 0, kolejna tura bez Inkantacji: zerwanie ze skutkiem Arkanów.
  await mg.evaluate(([n, k]) => game.actors.getName(n).update({ "system.magia.koncentracjaMod": -k }), [MAG, K0[MAG]]);
  await tura(id);                       // teraz tura Wroga w rundzie 3, to przechodzi do tury Maga
  od = await znacznik(gr);
  await tura(id);                       // koniec tury Maga bez Inkantacji przy Koncentracji 0
  const z = await czekajNa(gr, od, /zostaje zerwane/);
  R.ok("Koncentracja poniżej 0 bez Inkantacji: Zerwanie „Koncentracja spadła poniżej 0”", /Koncentracja spadła poniżej 0/.test(z?.t ?? "") && !!z?.skutek?.obrazenia && (await st(mg, MAG)).forma === "", z?.t);
  await usunWalki(); await zeruj(MAG, W);
});

await krok("dwie tury bestii: spadek Koncentracji na końcu każdej tury", async () => {
  await usunWalki(); await zeruj(BES, W);
  const id = await walka({ [BES]: 20, [W]: 15 }, 3);
  const kolejka = await mg.evaluate(id => game.combats.get(id).turns.map(c => c.name), id);
  R.ok("bestia z Intuicją 6 ma drugą turę w kolejce", kolejka.length === 3 && kolejka.filter(x => x.startsWith(BES)).length === 2, kolejka);
  R.ok("walka zaczyna się turą bestii", (await terazTura(id))[1] === BES, await terazTura(id));
  await kosci(mg, [6]);
  await mg.evaluate(async ([n, M]) => { const m = await import(M + "walka/magia.mjs"), a = game.actors.getName(n); await m.rzutZaklecia(a, a.items.getName("T8G Pazur Mocy"), { szybki: true }); }, [BES, MOD]);
  await az(async () => (await st(mg, BES)).forma === "proste");
  const slad = [];
  for (let i = 0; i < 4; i++) { const t = await tura(id); const s = await st(mg, BES); slad.push([t.join(":"), s.konMod, s.forma]); }
  // Po turze 1 (z Inkantacją) bez zmian, po drugiej turze bestii −1, po turze 1 w rundzie 2 −1, po drugiej turze zerwanie.
  R.info(JSON.stringify(slad));
  R.ok("spadek po każdej z dwóch tur bestii bez Inkantacji (po turze z Inkantacją i po turze Wroga bez zmian)", slad[0][1] === -1 && slad[1][1] === -1 && slad[2][1] === -2 && slad[3][1] === -3, slad);
  await tura(id); const t5 = await tura(id); const s5 = await st(mg, BES);   // koniec tury Wroga, koniec drugiej tury bestii
  R.ok("przy Koncentracji 0 kolejna tura bez Inkantacji zrywa zaklęcie bestii", s5.forma === "" && s5.konMod === 0, [t5, s5]);
  await usunWalki(); await zeruj(BES);
});

/* ---------- Arkana 5.2a–c ---------- */

await krok("Arkana: formuła wybierana w oknie, gdy nie ma wybranej", async () => {
  await zeruj(MAG); await gr.evaluate(n => game.actors.getName(n).unsetFlag("tales-of-eleora", "formulaArkanow"), MAG);
  await kosci(gr, [6]);
  await panelMagii(gr, MAG);
  await naKarcie(gr, MAG, "a[data-action=inkantujSlowo]:not([data-koszt])", "Cięcie");
  const d = gr.locator(".application.dialog:not(.eleora-okno-testu)").last();
  await d.waitFor();
  const tytul = (await d.locator(".window-title").textContent()).trim();
  const opcje = await d.locator("select[name=formula] option").allTextContents();
  await d.locator("select[name=formula]").selectOption({ label: "Podstawowa Formuła" });
  await d.locator("button[data-action=ok]").click();
  const okno = gr.locator(".eleora-okno-testu").last(); await okno.waitFor();
  R.ok("okno „W której formule wypowiadasz słowo?” z listą 5 formuł", tytul === "W której formule wypowiadasz słowo?" && opcje.length === 5, { tytul, opcje });
  await zamknijOkna();
});

await krok("Arkana: Podstawowa Formuła od pierwszego do ostatniego słowa", async () => {
  await zeruj(MAG, W); await cel(gr);
  await zacznij(MAG, "Podstawowa Formuła");
  let a = await az(async () => { const x = await arkanaNaKarcie(gr, MAG); return x.formuly["Podstawowa Formuła"]?.wybrana && x; });
  R.ok("„Zacznij”: formuła wybrana, pierwsze miejsce podświetlone", a && a.formuly["Podstawowa Formuła"].miejsca[0].nast, a?.formuly["Podstawowa Formuła"]);
  R.ok("przed Intencją słowa Projekcji i Alokacji są wyszarzone", a?.slowa["Pocisk"]?.nie && a.slowa["Na Siebie"]?.nie && !a.slowa["Cięcie"]?.nie, a?.slowa);
  // 1. Intencja z 1 Wzmocnieniem.
  const r1 = await inkantuj(gr, MAG, "Cięcie", { ustaw: o => pole(o, "wzmocnienia", 1) });
  const o1 = await ocena(gr, r1.karta.id);
  R.ok("Cięcie: okno z Trudnością 1 i polem Wzmocnień; 1 Wzmocnienie → Trudność 2", r1.okno.wzmocnienia === 1 && r1.okno.trudnosc === 2, r1.okno);
  R.ok("karta słowa: „Podstawowa Formuła · 1/3: Intencja · Poziom 1”", o1.podtytul === "Podstawowa Formuła · 1/3: Intencja · Poziom 1", o1.podtytul);
  let s = await st(gr, MAG);
  R.ok("po słowie: krok w formule (miejsce 1, Intencja, Wzmocnienia 1), −1 Akcji i Koncentracji", s.forma === "arkana" && eq(s.kroki[0], { n: "Cięcie", r: "intencja", m: 1, wz: 1, ok: true }) && s.A === 1 && s.konMod === -1, s);
  a = await az(async () => { const x = await arkanaNaKarcie(gr, MAG); return x.formuly["Podstawowa Formuła"]?.trwa && x; });
  const f = a?.formuly["Podstawowa Formuła"];
  R.ok("karta: formuła trwa, „Cięcie +1” w pierwszym miejscu, drugie podświetlone, „Zerwij” bez „Zakończ”", f && eq(f.miejsca[0].slowa, ["Cięcie +1"]) && f.miejsca[1].nast && f.przyciski.includes("Zerwij") && !f.przyciski.includes("Zakończ"), f);
  R.ok("pasek „Trwa: Podstawowa Formuła (Arkana) · Inkantacje: 1”", a?.trwa === "Trwa: Podstawowa Formuła (Arkana) · Inkantacje: 1", a?.trwa);
  R.ok("w trakcie formuły nie ma „Zacznij” przy innych", Object.values(a?.formuly ?? {}).every(x => !x.przyciski.includes("Zacznij")), a?.formuly);
  // 2. Projekcja.
  const r2 = await inkantuj(gr, MAG, "Pocisk");
  R.ok("Pocisk: „2/3: Projekcja”", (await ocena(gr, r2.karta.id)).podtytul === "Podstawowa Formuła · 2/3: Projekcja · Poziom 1");
  // 3. Alokacja z zaznaczonym celem: koniec formuły i karta efektów.
  await cel(gr, W);
  const od = await znacznik(gr);
  const r3 = await inkantuj(gr, MAG, "Na Siebie");
  R.ok("Na Siebie: Trudność 2 (= Poziom), „3/3: Alokacja”", r3.okno.trudnosc === 2 && (await ocena(gr, r3.karta.id)).podtytul === "Podstawowa Formuła · 3/3: Alokacja · Poziom 2", r3.okno);
  const k = await czekajNa(gr, od, /wypowiada formułę „Podstawowa Formuła”\. Efekty słów:/);
  R.ok("karta efektów: wszystkie trzy słowa, Cięcie z Wzmocnieniami 1", /Cięcie · Wzmocnienia: 1/.test(k?.t ?? "") && /Pocisk/.test(k.t) && /Na Siebie/.test(k.t), k?.t);
  const rk = await az(async () => { const x = await ramki(gr, k.id); return x.length && x; });
  R.ok("„Nałóż” tylko przy słowie z efektem (Cięcie), pole „Ile razy” = 1", rk?.length === 1 && rk[0].nazwa === "Cięcie" && rk[0].pole === "1" && rk[0].przyciski.some(b => b.t === `Nałóż: ${W}`), rk);
  const koniec = await czekajNa(gr, od, /Podstawowa Formuła” się kończy/);
  s = await st(gr, MAG);
  R.ok("po ostatnim słowie: zaklęcie się kończy, Koncentracja wraca (−3 Akcji po drodze)", !!koniec && s.forma === "" && s.konMod === 0 && s.A === -1, s);
  const przed = await st(mg, W);
  await wRamce(gr, k.id, "Cięcie", "Nałóż: " + W);
  const po = await az(async () => { const x = await st(mg, W); return x.fiz !== przed.fiz && x; });
  R.ok("„Nałóż”: cel dostaje 2 + 1 Fizyczne z Cięcia", po && po.fiz - przed.fiz === Math.max(0, 3 - przed.pancerz), { przed: przed.fiz, po: po?.fiz });
  await li(gr, k.id).screenshot({ path: OUT + "107-karta-efektow.png" }).catch(() => {});
  await cel(gr); await zeruj(MAG, W);
});

await krok("Arkana: test sporny „Na Kogoś” i odchylenie", async () => {
  await zeruj(MAG, W); await cel(gr);
  await zacznij(MAG, "Podstawowa Formuła");
  await inkantuj(gr, MAG, "Uderzenie");
  await inkantuj(gr, MAG, "Pocisk");
  await cel(gr, W);
  const od = await znacznik(gr);
  const r = await inkantuj(gr, MAG, "Na Kogoś");
  R.ok("okno: test sporny z T8G Wróg, Trudność 0", new RegExp(W).test(r.okno.spor) && r.okno.trudnosc === 0, r.okno);
  const o = await ocena(gr, r.karta.id);
  R.ok("karta: test sporny, przeciwnik rzuca Zwinność", o.spor?.cele?.length === 1 && o.spor.test === "s:zwinnosc", o.spor);
  const odch = await czekajNa(gr, od, /Na Kogoś: gdy Obrona celu wygra/);
  R.ok("czat: odchylenie przy wygranej Obronie, kierunek z 1k8", /zaklęcie zbacza o 1 m za każdy brakujący sukces, w kierunku: .+ \(1k8: \d\)/.test(odch?.t ?? ""), odch?.t);
  const k = await czekajNa(gr, od, /wypowiada formułę/);
  R.ok("karta efektów po Alokacji: „Nałóż” przy Uderzeniu", (await az(async () => (await ramki(gr, k.id)).find(x => x.nazwa === "Uderzenie"))) != null, await ramki(gr, k?.id));
  R.ok("nieudany spór nie daje od razu obrażeń za brak (bez karty brakujących sukcesów)", !(await nowe(gr, od)).some(m => /Za brakujące sukcesy/.test(m.t)));
  await li(mg, r.karta.id).waitFor();
  await klik(mg, r.karta.id, "[data-akcja=sporObrona][data-reakcja=brak]");
  const wyn = await az(async () => { const x = await ocena(gr, r.karta.id); return x.spor?.cele?.[0]?.odpowiedz && x; });
  const html = await li(gr, r.karta.id).innerText().catch(() => "");
  R.ok("MG: „Bez obrony” rozstrzyga spór, karta u gracza pokazuje zwycięzcę", !!wyn && /Wygrywa T8G Mag/.test(html), { odp: wyn?.spor?.cele?.[0]?.odpowiedz, html: html.replace(/\s+/g, " ").slice(0, 300) });
  const przed = await st(mg, W);
  await wRamce(gr, k.id, "Uderzenie", "Nałóż: " + W);
  const po = await az(async () => { const x = await st(mg, W); return (x.obu + x.fiz) !== (przed.obu + przed.fiz) && x; }, 4000);
  const oczek = Math.max(0, 2 - przed.odp);
  R.ok("Uderzenie: 2 Obuchowe minus Odporność celu", oczek === 0 ? !po : po && (po.obu + po.fiz) - (przed.obu + przed.fiz) === oczek, { przed, po, oczek });
  await li(gr, r.karta.id).screenshot({ path: OUT + "107-na-kogos.png" }).catch(() => {});
  await cel(gr); await zeruj(MAG, W);
});

await krok("Arkana: zła kolejność zrywa, słowo pierwszego miejsca zaczyna od nowa", async () => {
  await zeruj(MAG); await cel(gr);
  await zacznij(MAG, "Podstawowa Formuła");
  await inkantuj(gr, MAG, "Cięcie");
  const a = await az(async () => { const x = await arkanaNaKarcie(gr, MAG); return x.formuly["Podstawowa Formuła"]?.trwa && x; });
  R.ok("po Intencji: Na Dłoń wyszarzona, Pocisk nie", a?.slowa["Na Dłoń"]?.nie && !a.slowa["Pocisk"]?.nie, a?.slowa);
  let od = await znacznik(gr);
  const r = await inkantuj(gr, MAG, "Na Dłoń");
  R.ok("okno: „Formuła „Podstawowa Formuła” czeka teraz na: Projekcja. To słowo zerwie zaklęcie.”", r.okno.uwaga === "Formuła „Podstawowa Formuła” czeka teraz na: Projekcja. To słowo zerwie zaklęcie.", r.okno.uwaga);
  const z = await czekajNa(gr, od, /zostaje zerwane/);
  R.ok("Zerwanie „Słowo padło w złej kolejności.” ze skutkiem Arkanów", /Słowo padło w złej kolejności\./.test(z?.t ?? "") && z?.skutek?.obrazenia?.wartosc === 3 && (await st(gr, MAG)).forma === "", z);
  await inkantuj(gr, MAG, "Cięcie");
  od = await znacznik(gr);
  const r2 = await inkantuj(gr, MAG, "Uderzenie");
  R.ok("druga Intencja: „To słowo nie pasuje do trwającej formuły. Zerwie ją i zacznie „Podstawowa Formuła” od nowa.”", r2.okno.uwaga === "To słowo nie pasuje do trwającej formuły. Zerwie ją i zacznie „Podstawowa Formuła” od nowa.", r2.okno.uwaga);
  const z2 = await czekajNa(gr, od, /zostaje zerwane/);
  const s = await az(async () => { const x = await st(gr, MAG); return x.forma === "arkana" && x; }) || await st(gr, MAG);
  R.ok("poprzednia formuła zerwana, nowa trwa od Uderzenia", !!z2 && s.forma === "arkana" && s.kroki.length === 1 && s.kroki[0].n === "Uderzenie" && s.konMod === -1, s);
  await zeruj(MAG);
});

await krok("Arkana: nieudane słowo daje obrażenia, a formuła trwa", async () => {
  await zeruj(MAG);
  await zacznij(MAG, "Podstawowa Formuła");
  const od = await znacznik(gr);
  const r = await inkantuj(gr, MAG, "Cięcie", { k: [1] });
  const o = await ocena(gr, r.karta.id);
  const b = await czekajNa(gr, od, /Inkantacja „Cięcie” się nie udała/);
  const s = await st(gr, MAG);
  R.ok("porażka: karta brakujących sukcesów, krok zapisany jako nieudany, formuła trwa", !!b && b.skutek?.obrazenia?.wartosc === Math.max(0, o.trudnoscKarty - o.sukcesy) && s.forma === "arkana" && s.kroki[0]?.ok === false, { b: b?.t, s });
  const a = await az(async () => { const x = await arkanaNaKarcie(gr, MAG); return x.formuly["Podstawowa Formuła"]?.miejsca[0].slowa.length && x; });
  R.ok("karta: słowo oznaczone jako nieudane", eq(a?.formuly["Podstawowa Formuła"]?.miejsca[0].slowa, ["Cięcie ✗"]), a?.formuly["Podstawowa Formuła"]);
  const od2 = await znacznik(gr);
  await naKarcie(gr, MAG, ".formula-arkanow.trwa button[data-akcja=zerwijZaklecie]");
  R.ok("„Zerwij” przy formule zrywa ją", !!await czekajNa(gr, od2, /Podstawowa Formuła” zostaje zerwane/) && (await st(gr, MAG)).forma === "");
  await zeruj(MAG);
});

await krok("Arkana: Słowa Formuły (Zamknięcie, Poszerzenie) i Pusta Formuła z „Zakończ”", async () => {
  await zeruj(MAG); await cel(gr);
  // Zamknięcie przed Alokacją: koniec bez efektów i bez Zerwania.
  await zacznij(MAG, "Podstawowa Formuła");
  await inkantuj(gr, MAG, "Cięcie");
  let od = await znacznik(gr);
  const r = await inkantuj(gr, MAG, "Zamknięcie");
  R.ok("Zamknięcie: karta „Zamknięcie” w opisie miejsca", /Podstawowa Formuła · Zamknięcie · Poziom 1/.test((await ocena(gr, r.karta.id)).podtytul), (await ocena(gr, r.karta.id)).podtytul);
  await czekajNa(gr, od, /się kończy/);
  let n = await nowe(gr, od);
  R.ok("Zamknięcie przed Alokacją: koniec bez karty efektów i bez Zerwania", !n.some(m => /Efekty słów/.test(m.t)) && !n.some(m => /zostaje zerwane/.test(m.t)) && (await st(gr, MAG)).forma === "", n.map(m => m.t));
  // Poszerzenie jako Wolne Słowo: nie zajmuje miejsca, karta pokazuje „Wolne Słowa”.
  await inkantuj(gr, MAG, "Cięcie");
  await inkantuj(gr, MAG, "Pocisk");
  const rp = await inkantuj(gr, MAG, "Poszerzenie");
  const s = await st(gr, MAG);
  const a = await az(async () => { const x = await arkanaNaKarcie(gr, MAG); return x.formuly["Podstawowa Formuła"]?.wolne && x; });
  R.ok("Poszerzenie: Wolne Słowo (miejsce 0), na karcie „Wolne Słowa: Poszerzenie”, Alokacja dalej następna", (await ocena(gr, rp.karta.id)).podtytul === "Podstawowa Formuła · Wolne Słowo · Poziom 1"
    && s.kroki[2]?.m === 0 && s.kroki[2]?.r === "wolne" && a?.formuly["Podstawowa Formuła"].wolne === "Wolne Słowa: Poszerzenie" && a.formuly["Podstawowa Formuła"].miejsca[2].nast, { s, f: a?.formuly["Podstawowa Formuła"] });
  od = await znacznik(gr);
  await inkantuj(gr, MAG, "Na Siebie");
  const k = await czekajNa(gr, od, /Efekty słów/);
  R.ok("karta efektów wymienia też Poszerzenie", /Poszerzenie/.test(k?.t ?? ""), k?.t);
  // Pusta Formuła: „Zakończ” od pierwszego słowa.
  await zacznij(MAG, "Pusta Formuła");
  await inkantuj(gr, MAG, "Pocisk");
  const ap = await az(async () => { const x = await arkanaNaKarcie(gr, MAG); return x.formuly["Pusta Formuła"]?.trwa && x; });
  R.ok("Pusta Formuła: po pierwszym słowie jest „Zakończ”", ap?.formuly["Pusta Formuła"].przyciski.includes("Zakończ"), ap?.formuly["Pusta Formuła"]);
  od = await znacznik(gr);
  await naKarcie(gr, MAG, ".formula-arkanow.trwa button[data-action=zakonczFormule]");
  await czekajNa(gr, od, /Pusta Formuła” się kończy/);
  n = await nowe(gr, od);
  R.ok("„Zakończ”: koniec zaklęcia bez Zerwania (bez Alokacji bez karty efektów)", !n.some(m => /zostaje zerwane/.test(m.t)) && !n.some(m => /Efekty słów/.test(m.t)) && (await st(gr, MAG)).forma === "", n.map(m => m.t));
  await zeruj(MAG);
});

await krok("Arkana: Formuła Zaklinająca i Słowo Alokacji Na Dłoń", async () => {
  await zeruj(MAG, W); await cel(gr, W);
  await zacznij(MAG, "Formuła Zaklinająca");
  await inkantuj(gr, MAG, "Rozdrażnienie");
  const a = await az(async () => { const x = await arkanaNaKarcie(gr, MAG); return x.formuly["Formuła Zaklinająca"]?.trwa && x; });
  R.ok("po Intencji pasuje tylko Na Dłoń (Na Siebie i Na Kogoś wyszarzone)", a && !a.slowa["Na Dłoń"].nie && a.slowa["Na Siebie"].nie && a.slowa["Na Kogoś"].nie, a?.slowa);
  const od = await znacznik(gr);
  const r = await inkantuj(gr, MAG, "Na Dłoń", { ustaw: o => pole(o, "wzmocnienia", 1) });
  R.ok("Na Dłoń: 1 Wzmocnienie → Trudność 2", r.okno.trudnosc === 2, r.okno);
  const k = await czekajNa(gr, od, /wypowiada formułę „Formuła Zaklinająca”/);
  const rk = await az(async () => { const x = await ramki(gr, k.id); return x.length === 2 && x; });
  R.ok("karta efektów: ramki Rozdrażnienia i Na Dłoń (z „Nałóż na siebie”, „Ile razy” 1)", rk && rk.some(x => x.nazwa === "Rozdrażnienie" && x.przyciski.some(b => b.t === `Nałóż: ${W}`))
    && rk.some(x => x.nazwa === "Na Dłoń" && x.pole === "1" && x.przyciski.some(b => b.t === "Nałóż na siebie")), rk || await ramki(gr, k?.id));
  await wRamce(gr, k.id, "Rozdrażnienie", "Nałóż: " + W);
  const ew = await az(async () => { const x = await st(mg, W); return x.efekty.find(e => e.n === "Rozdrażnienie"); });
  R.ok("cel ma Rozdrażnienie ze stanem Szał", ew && ew.s.includes("szal"), ew ?? (await st(mg, W)).efekty);
  await wRamce(gr, k.id, "Na Dłoń", "Nałóż na siebie");
  const em = await az(async () => { const x = await st(mg, MAG); return x.efekty.find(e => e.n === "Na Dłoń"); });
  R.ok("Mag ma Na Dłoń: Atak +1 do końca swojej tury", em && eq(em.e, ["atak1"]) && em.koniec === "turaUzywajacego", em ?? (await st(mg, MAG)).efekty);
  await cel(gr); await zeruj(MAG, W);
});

await krok("Arkana: Intencje Kinetyczne i Bractw w Formule Rarogona (Intencja (+))", async () => {
  await zeruj(MAG, W); await cel(gr, W);
  await zacznij(MAG, "Formuła Rarogona");
  const r1 = await inkantuj(gr, MAG, "Wystrzał");
  const r2 = await inkantuj(gr, MAG, "Chwyt", { ustaw: o => pole(o, "dodatkowe", 3) });
  R.ok("Chwyt: Trudność 6 z pliku (nie Poziom)", r2.okno.trudnosc === 6, r2.okno);
  const s = await st(gr, MAG);
  R.ok("dwie Intencje w miejscu z (+): obie w miejscu 1", s.kroki.length === 2 && s.kroki.every(k => k.m === 1) && (await ocena(gr, r2.karta.id)).podtytul === "Formuła Rarogona · 1/3: Intencja · Poziom 2", { s, p1: (await ocena(gr, r1.karta.id)).podtytul });
  await inkantuj(gr, MAG, "Pocisk");
  const od = await znacznik(gr);
  await inkantuj(gr, MAG, "Na Siebie");
  const k = await czekajNa(gr, od, /wypowiada formułę „Formuła Rarogona”/);
  const rk = await az(async () => { const x = await ramki(gr, k.id); return x.length === 2 && x; });
  R.ok("karta efektów: „Nałóż” przy Wystrzale i Chwycie", rk && eq(rk.map(x => x.nazwa).sort(), ["Chwyt", "Wystrzał"]), rk);
  await wRamce(gr, k.id, "Wystrzał", "Nałóż: " + W);
  await wRamce(gr, k.id, "Chwyt", "Nałóż: " + W);
  const ew = await az(async () => { const x = await st(mg, W); return x.efekty.length === 2 && x; });
  R.ok("cel: Wystrzał (Oślepienie do początku tury rzucającego) i Chwyt (Unieruchomienie)", ew && ew.efekty.some(e => e.n === "Wystrzał" && e.s.includes("oslepienie") && e.koniec === "nastepnaTuraUzywajacego")
    && ew.efekty.some(e => e.n === "Chwyt" && e.s.includes("unieruchomienie")), ew?.efekty ?? (await st(mg, W)).efekty);
  await cel(gr); await zeruj(MAG, W);
});

await krok("Arkana: Formuła Mokoszy, karta po każdej Projekcji i Zamknięcie na końcu", async () => {
  await zeruj(MAG); await cel(gr);
  await zacznij(MAG, "Formuła Mokoszy");
  let od = await znacznik(gr);
  await inkantuj(gr, MAG, "Cięcie");
  await inkantuj(gr, MAG, "Na Siebie");
  await czekaj(800);
  R.ok("po Alokacji jeszcze bez karty efektów (wyzwala Projekcja)", !(await nowe(gr, od)).some(m => /Efekty słów/.test(m.t)));
  await inkantuj(gr, MAG, "Pocisk");
  const k1 = await czekajNa(gr, od, /Efekty słów/);
  R.ok("pierwsza karta po Projekcji: trzy słowa, wszystkie nowe (pogrubione)", k1 && (k1.html.match(/<strong>/g) ?? []).length === 3, k1?.html);
  const a = await az(async () => { const x = await arkanaNaKarcie(gr, MAG); return x.formuly["Formuła Mokoszy"]?.trwa && x; });
  R.ok("Projekcja (+): podświetlone dwa miejsca (znów Projekcja albo Zamknięcie)", eq(a?.formuly["Formuła Mokoszy"].miejsca.map(m => m.nast), [false, false, true, true]), a?.formuly["Formuła Mokoszy"]);
  od = await znacznik(gr);
  await inkantuj(gr, MAG, "Pocisk");
  const k2 = await czekajNa(gr, od, /Efekty słów/);
  R.ok("druga karta: cztery słowa, pogrubione tylko nowe", k2 && (k2.t.match(/Pocisk/g) ?? []).length === 2 && (k2.html.match(/<strong>/g) ?? []).length === 1, k2?.html);
  od = await znacznik(gr);
  await inkantuj(gr, MAG, "Zamknięcie");
  await czekajNa(gr, od, /Formuła Mokoszy” się kończy/);
  const n = await nowe(gr, od);
  R.ok("Zamknięcie po karcie: koniec bez nowej karty efektów", !n.some(m => /Efekty słów/.test(m.t)) && (await st(gr, MAG)).forma === "", n.map(m => m.t));
  await zeruj(MAG);
});

/* ---------- Wiara 5.3a ---------- */

await krok("Wiara: Litania Kapłana od Inwokacji do Doksologii", async () => {
  await zeruj(KAP, W); await cel(gr);
  await panelMagii(gr, KAP);
  let w = await wiaraNaKarcie(gr, KAP);
  R.ok("przed Inwokacją Wezwania są wyszarzone z podpowiedzią", w.modlitwy["Bieżący Wśród Błękitu"]?.szare && w.modlitwy["Bieżący Wśród Błękitu"].podp === "EL.Wiara.bezInwokacji" && !w.modlitwy["Podstawowa Inwokacja"]?.szare, w.modlitwy);
  R.ok("Inwokacja: Trudność 2 (= Poziom)", /Poziom 2 · Trudność 2/.test(w.modlitwy["Podstawowa Inwokacja"]?.info), w.modlitwy["Podstawowa Inwokacja"]);
  let od = await znacznik(gr);
  const r = await inkantuj(gr, KAP, "Podstawowa Inwokacja", { sel: MODLITWA });
  R.ok("okno Inwokacji: Trudność 2, bez pola Wzmocnień", r.okno.trudnosc === 2 && r.okno.wzmocnienia === null, r.okno);
  const o = await ocena(gr, r.karta.id), wz = Math.max(0, Math.floor(o.sukcesy / 2) - 1);
  const ki = await czekajNa(gr, od, /inkantuje Inwokację „Podstawowa Inwokacja” i zaczyna Litanię/);
  R.ok(`czat: Wzmocnienia z sukcesów (${o.sukcesy} sukcesów, Poziom 2 → ${wz})`, new RegExp(`Wzmocnienia: ${wz}\\.`).test(ki?.t ?? ""), ki?.t);
  w = await az(async () => { const x = await wiaraNaKarcie(gr, KAP); return x.litania && x; });
  R.ok("pasek „Trwa Litania: Podstawowa Inwokacja” i „Trwa … (Wiara)”", /^Trwa Litania: Podstawowa Inwokacja/.test(w?.litania ?? "") && /\(Wiara\)/.test(w.trwaZaklecie ?? ""), { l: w?.litania, t: w?.trwaZaklecie });
  // Wezwania w kolejności Litanii.
  await cel(gr, W);
  for (const n of ["Ukazujący Prawdę", "Pokonujący Przeszkody"]) await inkantuj(gr, KAP, n, { sel: MODLITWA });
  od = await znacznik(gr);
  const rb = await inkantuj(gr, KAP, "Bieżący Wśród Błękitu", { sel: MODLITWA });
  const ob = await ocena(gr, rb.karta.id), wzb = Math.max(0, ob.sukcesy - 1);
  const kb = await czekajNa(gr, od, /inkantuje Wezwanie „Bieżący Wśród Błękitu”/);
  const rk = await az(async () => (await ramki(gr, kb.id))[0]);
  R.ok("karta Wezwania: „Nałóż” z polem „Ile razy” = Wzmocnienia z sukcesów", rk?.nazwa === "Bieżący Wśród Błękitu" && Number(rk.pole) === wzb && rk.przyciski.some(b => b.t === `Nałóż: ${W}`), { rk, wzb });
  await wRamce(gr, kb.id, "Bieżący Wśród Błękitu", "Nałóż: " + W);
  const ew = await az(async () => (await st(mg, W)).efekty.find(e => e.n === "Bieżący Wśród Błękitu"));
  R.ok("cel: premia do Biegania 1 + Wzmocnienia", ew && ew.e.reduce((s, e) => s + Number(e.replace("bieganie", "")), 0) === 1 + wzb, ew);
  w = await az(async () => { const x = await wiaraNaKarcie(gr, KAP); return x.litanie["Litania Niepowstrzymanego Wędrowca"]?.pasuje && x; });
  const lit = w?.litanie["Litania Niepowstrzymanego Wędrowca"];
  R.ok("Litania pasuje: trzy Wezwania zaznaczone, Doksologia z podpowiedzią „pasują”", lit && eq(lit.padly, [true, true, true]) && lit.podp === "EL.Wiara.doksologiaOpis", lit);
  R.ok("wypowiedziane Wezwanie wyszarzone (już padło)", w?.modlitwy["Bieżący Wśród Błękitu"]?.szare && w.modlitwy["Bieżący Wśród Błękitu"].podp === "EL.Wiara.juzPadlo", w?.modlitwy["Bieżący Wśród Błękitu"]);
  const rp = await inkantuj(gr, KAP, "Bieżący Wśród Błękitu", { sel: MODLITWA, zamknij: true });
  R.ok("powtórzone Wezwanie: okno ostrzega", rp.okno.uwaga === "To Wezwanie już padło w tej Litanii, a tego samego Wezwania nie można inkantować drugi raz.", rp.okno.uwaga);
  od = await znacznik(gr);
  const kon = (await st(gr, KAP)).konMod;
  const rd = await inkantuj(gr, KAP, "Litania Niepowstrzymanego Wędrowca", { sel: "button[data-action=doksologia]" });
  R.ok("Doksologia: okno „Doksologia: Litania…”, Trudność 3, bez ostrzeżeń", rd.okno.tytul === "Doksologia: Litania Niepowstrzymanego Wędrowca" && rd.okno.trudnosc === 3 && !rd.okno.uwaga, rd.okno);
  const kd = await czekajNa(gr, od, /zamyka Litanię Doksologią/);
  await czekajNa(gr, od, /się kończy/);
  const s = await st(gr, KAP);
  R.ok("po Doksologii: karta i koniec Litanii, Koncentracja wraca", !!kd && s.forma === "" && s.konMod === 0 && kon < 0, { kd: kd?.t, s, kon });
  await cel(gr); await zeruj(KAP, W);
});

await krok("Wiara: Kapłan musi trzymać kolejność, Guślarz nie", async () => {
  await zeruj(KAP, GUS); await cel(gr);
  for (const n of [KAP, GUS]) {
    await inkantuj(gr, n, "Podstawowa Inwokacja", { sel: MODLITWA });
    for (const x of ["Bieżący Wśród Błękitu", "Ukazujący Prawdę", "Pokonujący Przeszkody"]) await inkantuj(gr, n, x, { sel: MODLITWA });
  }
  await panelMagii(gr, KAP);
  const wk = await wiaraNaKarcie(gr, KAP);
  const rk = await inkantuj(gr, KAP, "Litania Niepowstrzymanego Wędrowca", { sel: "button[data-action=doksologia]", zamknij: true });
  R.ok("Kapłan, zła kolejność: Litania nie pasuje, okno podaje kolejność", !wk.litanie["Litania Niepowstrzymanego Wędrowca"]?.pasuje
    && rk.okno.uwaga === "Trzy ostatnie Wezwania nie padły w kolejności tej Litanii. Kapłan musi wypowiedzieć: Ukazujący Prawdę › Pokonujący Przeszkody › Bieżący Wśród Błękitu.", { pasuje: wk.litanie, uwaga: rk.okno.uwaga });
  await panelMagii(gr, GUS);
  const wg = await az(async () => { const x = await wiaraNaKarcie(gr, GUS); return x.litanie["Litania Niepowstrzymanego Wędrowca"] && x; });
  R.ok("Guślarz, ta sama kolejność: Litania pasuje", wg?.litanie["Litania Niepowstrzymanego Wędrowca"]?.pasuje, wg?.litanie);
  await zeruj(KAP, GUS);
});

await krok("Wiara: Świętokradztwo i nowa Inwokacja w trakcie Litanii", async () => {
  await zeruj(KAP); await cel(gr);
  await inkantuj(gr, KAP, "Podstawowa Inwokacja", { sel: MODLITWA });
  let od = await znacznik(gr);
  await inkantuj(gr, KAP, "Bieżący Wśród Błękitu", { sel: MODLITWA, k: [1] });
  const z = await czekajNa(gr, od, /zostaje zerwane/);
  const n = await nowe(gr, od);
  R.ok("nieudane Wezwanie: Świętokradztwo, bez karty Wzmocnień", /Świętokradztwo: Inkantacja Wiary się nie udała/.test(z?.t ?? "") && !n.some(m => /inkantuje Wezwanie/.test(m.t)), n.map(m => m.t));
  const s = await st(gr, KAP);
  R.ok("Litania zerwana, Koncentracja wraca", s.forma === "" && s.konMod === 0, s);
  const rg = await az(async () => (await ramki(gr, z.id))[0]), rm = await az(async () => (await ramki(mg, z.id))[0]);
  R.ok("„Przyjmij Zmęczenie (1)” u gracza i u MG", rg?.przyciski[0]?.t === "Przyjmij Zmęczenie (1)" && rm?.przyciski[0]?.t === "Przyjmij Zmęczenie (1)", { rg, rm });
  await wRamce(gr, z.id, null, "Przyjmij Zmęczenie");
  R.ok("gracz klika: Zmęczenie 1", await az(async () => (await st(mg, KAP)).stany.zmeczenie === 1), (await st(mg, KAP)).stany);
  await zeruj(KAP);
  await inkantuj(gr, KAP, "Podstawowa Inwokacja", { sel: MODLITWA });
  od = await znacznik(gr);
  const r = await inkantuj(gr, KAP, "Podstawowa Inwokacja", { sel: MODLITWA });
  R.ok("druga Inwokacja: okno „Trwa Litania „Podstawowa Inwokacja”. Nowa Inwokacja ją zerwie.”", r.okno.uwaga === "Trwa Litania „Podstawowa Inwokacja”. Nowa Inwokacja ją zerwie.", r.okno.uwaga);
  const z2 = await czekajNa(gr, od, /zostaje zerwane/);
  const s2 = await az(async () => { const x = await st(gr, KAP); return x.forma === "wiara" && x; }) || await st(gr, KAP);
  R.ok("Zerwanie „W trakcie Litanii padła nowa Inwokacja.”, nowa Litania trwa od Inwokacji", /W trakcie Litanii padła nowa Inwokacja\./.test(z2?.t ?? "") && s2.forma === "wiara" && s2.kroki.length === 1 && s2.kroki[0].r === "inwokacja", { t: z2?.t, s2 });
  R.info(`skutek Zerwania przy nowej Inwokacji: ${JSON.stringify(z2?.skutek)}`);
  await zeruj(KAP);
});

await krok("Wiara: Wezwanie bez Inwokacji i Doksologia bez Litanii", async () => {
  await zeruj(KAP); await cel(gr);
  const r = await inkantuj(gr, KAP, "Płynący Powoli", { sel: MODLITWA });
  R.ok("okno: „Nie padła jeszcze Inwokacja…”", r.okno.uwaga === "Nie padła jeszcze Inwokacja. Wezwanie wymaga jej, żeby miało obszar działania.", r.okno.uwaga);
  const w = await az(async () => { const x = await wiaraNaKarcie(gr, KAP); return x.litania && x; });
  R.ok("pasek: „Trwa Litania (bez Inwokacji) · Wezwania: Płynący Powoli…”", /^Trwa Litania \(bez Inwokacji\) · Wezwania: Płynący Powoli/.test(w?.litania ?? ""), w?.litania);
  await zeruj(KAP);
  const od = await znacznik(gr);
  const rd = await inkantuj(gr, KAP, "Litania Niepowstrzymanego Wędrowca", { sel: "button[data-action=doksologia]" });
  R.ok("Doksologia bez Litanii: okno ostrzega", rd.okno.uwaga === "Nie trwa żadna Litania, więc nie ma czego zamknąć Doksologią.", rd.okno.uwaga);
  await czekajNa(gr, od, /zamyka Litanię Doksologią/);
  const s = await st(gr, KAP);
  R.ok("Doksologia bez Litanii nie odejmuje Koncentracji (Akcja tak)", s.konMod === 0 && s.A === 1, s);
  await zeruj(KAP);
});

await krok("Wiara: Wywołanie Guślarza", async () => {
  await zeruj(GUS); await cel(gr);
  await inkantuj(gr, GUS, "Podstawowa Inwokacja", { sel: MODLITWA });
  let w = await az(async () => { const x = await wiaraNaKarcie(gr, GUS); return x.wywolanie && x; });
  R.ok("pasek Litanii Guślarza: „Wywołanie (Trudność 0)” wyłączone przed Wezwaniem", w?.wywolanie?.t === "Wywołanie (Trudność 0)" && w.wywolanie.off, w?.wywolanie);
  for (const x of ["Pokonujący Przeszkody", "Bieżący Wśród Błękitu"]) await inkantuj(gr, GUS, x, { sel: MODLITWA });
  w = await az(async () => { const x = await wiaraNaKarcie(gr, GUS); return x.wywolanie?.t === "Wywołanie (Trudność 2)" && x; }) || await wiaraNaKarcie(gr, GUS);
  R.ok("po dwóch Wezwaniach: „Wywołanie (Trudność 2)” aktywne", w?.wywolanie?.t === "Wywołanie (Trudność 2)", w?.wywolanie);
  const od = await znacznik(gr);
  const r = await inkantuj(gr, GUS, null, { sel: ".trwa-litania button[data-action=wywolanie]" });
  R.ok("okno Wywołania: Trudność 2", r.okno.tytul === "Wywołanie" && r.okno.trudnosc === 2, r.okno);
  const k = await czekajNa(gr, od, /zamyka Litanię Wywołaniem/);
  const rk = await az(async () => (await ramki(gr, k.id)).find(x => x.nazwa === "Bieżący Wśród Błękitu"));
  R.ok("karta Wywołania: Wezwania bez Wzmocnień, „Nałóż” przy Bieżącym (Ile razy 0)", /ponawia Wezwania bez Wzmocnień: Pokonujący Przeszkody, Bieżący Wśród Błękitu/.test(k?.t ?? "") && rk?.pole === "0", { t: k?.t, rk });
  await czekajNa(gr, od, /się kończy/);
  R.ok("po Wywołaniu Litania się kończy", (await st(gr, GUS)).forma === "");
  const kap = await (async () => { await panelMagii(gr, KAP); return wiaraNaKarcie(gr, KAP); })();
  R.ok("Kapłan nie ma przycisku Wywołanie", !kap.wywolanie);
  await zeruj(GUS);
});

await krok("Wiara: „Wezwania trwają” na początku tury Kapłana, Guślarz bez", async () => {
  await usunWalki(); await zeruj(KAP, GUS, W); await cel(gr);
  const id = await walka({ [W]: 20, [KAP]: 15, [GUS]: 10 }, 3);
  for (const n of [KAP, GUS]) {
    await inkantuj(gr, n, "Podstawowa Inwokacja", { sel: MODLITWA });
    await inkantuj(gr, n, "Bieżący Wśród Błękitu", { sel: MODLITWA });
  }
  let od = await znacznik(gr);
  R.ok("tura Kapłana", (await tura(id))[1] === KAP);
  const k = await czekajNa(gr, od, /Wezwania Litanii trwają i działają ponownie w tej turze: Bieżący Wśród Błękitu/);
  const rk = await az(async () => (await ramki(gr, k.id))[0]);
  R.ok("karta „Wezwania trwają” z „Nałóż na zaznaczone cele” u gracza", rk?.nazwa === "Bieżący Wśród Błękitu" && rk.przyciski.some(b => b.t === "Nałóż na zaznaczone cele"), rk);
  await cel(gr, W);
  await wRamce(gr, k.id, "Bieżący Wśród Błękitu", "Nałóż na zaznaczone cele");
  const ew = await az(async () => (await st(mg, W)).efekty.find(e => e.n === "Bieżący Wśród Błękitu"));
  R.ok("cel dostaje Wezwanie w podstawowej formie (+1 Biegania)", ew && eq(ew.e, ["bieganie1"]), ew);
  od = await znacznik(gr);
  R.ok("tura Guślarza", (await tura(id))[1] === GUS);
  await czekaj(1500);
  R.ok("Guślarz nie dostaje karty „Wezwania trwają”", !(await nowe(gr, od)).some(m => /Wezwania Litanii trwają/.test(m.t) && m.alias === GUS), (await nowe(gr, od)).map(m => m.t));
  await usunWalki(); await cel(gr); await zeruj(KAP, GUS, W);
});

/* ---------- Wygląd ---------- */

/** Kontrast i ucinanie napisów w elemencie (jak w 75-wyglad.mjs). */
const mierz = l => l.evaluate(root => {
  const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); const rgb = c => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); const d = ctx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const nad = (a, b) => a.slice(0, 3).map((v, i) => v * a[3] + b[i] * (1 - a[3])); const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const tlo = e => { const w = []; for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); const g = s.backgroundSize === "auto" && s.backgroundImage.match(/^linear-gradient\([^)]*?(rgba?\([^)]+\))/); if (g) w.push(rgb(g[1])); const c = rgb(s.backgroundColor); if (c[3]) w.push(c); if (c[3] > .99) break; } return w.reverse().reduce((a, c) => nad(c, a), [20, 20, 25]); };
  const zle = [], uciete = [];
  for (const e of root.querySelectorAll("*")) {
    if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const pole = e.matches("input:not([type=checkbox],[type=radio],[type=range]),select");
    const t = pole ? e.value : [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join("");
    if (!t || e.matches("option,.fa-solid")) continue;
    const s = getComputedStyle(e), b = tlo(e), f = nad(rgb(s.color), b), [x, y] = [lum(f), lum(b)].sort((a, b) => b - a), k = (x + .05) / (y + .05);
    if (k < 3.5 && !e.closest("[disabled],.nieaktywny")) zle.push([t.slice(0, 30), +k.toFixed(1), e.className || e.tagName]);
    if (e.scrollWidth > e.clientWidth + 2 && s.overflowX !== "visible" && e.clientWidth && s.display !== "inline" && !e.matches("input[type=text]")) uciete.push([t.slice(0, 30), e.className || e.tagName]);
  }
  return { zle: [...new Map(zle.map(x => [x.join(), x])).values()].slice(0, 15), uciete: uciete.slice(0, 10) };
});

await krok("wygląd: pasek „Trwa”, sekcje Arkana i Wiara, karty czatu w ciemnym i jasnym motywie", async () => {
  await zeruj(MAG, KAP, W); await cel(gr);
  // Stan do obejrzenia: trwająca formuła Maga, trwająca Litania Kapłana i świeże karty czatu.
  const od = await znacznik(gr);
  await zacznij(MAG, "Podstawowa Formuła");
  await inkantuj(gr, MAG, "Cięcie", { ustaw: o => pole(o, "wzmocnienia", 1) });
  await inkantuj(gr, MAG, "Pocisk");
  await inkantuj(gr, MAG, "Cięcie", { k: [1] });                 // „nowa” formuła: Zerwanie + karta skutku
  await inkantuj(gr, MAG, "Pocisk");
  await cel(gr, W);
  await inkantuj(gr, MAG, "Na Kogoś");                             // spór, odchylenie, karta efektów, koniec
  await zacznij(MAG, "Podstawowa Formuła");
  await inkantuj(gr, MAG, "Cięcie", { k: [1] });                 // trwa, słowo nieudane, karta brakujących sukcesów
  await inkantuj(gr, KAP, "Podstawowa Inwokacja", { sel: MODLITWA });
  await inkantuj(gr, KAP, "Bieżący Wśród Błękitu", { sel: MODLITWA });
  await czekaj(800);
  const wiad = (await nowe(gr, od)).filter(m => m.skutek || m.nak || m.karta && /Na Kogoś/.test(m.t));
  const doCzatu = [
    ["czat-zerwanie", wiad.find(m => /zostaje zerwane/.test(m.t))],
    ["czat-brak-sukcesow", wiad.filter(m => /Za brakujące sukcesy/.test(m.t)).at(-1)],
    ["czat-efekty-slow", wiad.find(m => /Efekty słów/.test(m.t))],
    ["czat-spor", wiad.find(m => m.karta)],
    ["czat-wezwanie", wiad.find(m => /inkantuje Wezwanie/.test(m.t))]
  ];
  R.ok("są wszystkie karty czatu do obejrzenia", doCzatu.every(([, m]) => m), doCzatu.map(([n, m]) => [n, !!m]));
  for (const tryb of ["dark", "light"]) {
    await motyw(gr, tryb); await czekaj(600);
    await panelMagii(gr, MAG);
    const kartaMaga = gr.locator("#" + (await gr.evaluate(n => game.actors.getName(n).sheet.id, MAG)));
    await kartaMaga.evaluate(e => foundry.applications.instances.get(e.id).setPosition({ width: 860, height: 980, left: 5, top: 5 }));
    for (const [n, sel] of [["pasek-trwa", ".panel.magia .trwa-zaklecie"], ["sekcja-arkana", ".panel.magia section.arkana"]]) {
      const l = kartaMaga.locator(sel).first();
      const w = await mierz(l);
      R.ok(`${tryb}: ${n} czytelny, nic nie ucięte`, !w.zle.length && !w.uciete.length, w);
      await l.screenshot({ path: OUT + `107-${tryb}-${n}.png` }).catch(() => R.info("bez zrzutu " + n));
    }
    await gr.evaluate(n => game.actors.getName(n).sheet.close(), MAG);
    await panelMagii(gr, KAP);
    const kartaKap = gr.locator("#" + (await gr.evaluate(n => game.actors.getName(n).sheet.id, KAP)));
    await kartaKap.evaluate(e => foundry.applications.instances.get(e.id).setPosition({ width: 860, height: 980, left: 5, top: 5 }));
    for (const [n, sel] of [["pasek-litanii", ".panel.magia .trwa-litania"], ["sekcja-wiara", ".panel.magia section.wiara"]]) {
      const l = kartaKap.locator(sel).first();
      const w = await mierz(l);
      R.ok(`${tryb}: ${n} czytelny, nic nie ucięte`, !w.zle.length && !w.uciete.length, w);
      await l.screenshot({ path: OUT + `107-${tryb}-${n}.png` }).catch(() => R.info("bez zrzutu " + n));
    }
    await gr.evaluate(n => game.actors.getName(n).sheet.close(), KAP);
    for (const [n, m] of doCzatu) {
      if (!m) continue;
      const l = li(gr, m.id);
      await l.scrollIntoViewIfNeeded().catch(() => {});
      await l.locator("details").evaluateAll(x => x.forEach(d => { d.open = true; })).catch(() => {});
      const w = await mierz(l);
      R.ok(`${tryb}: ${n} czytelna, nic nie ucięte`, !w.zle.length && !w.uciete.length, w);
      await l.screenshot({ path: OUT + `107-${tryb}-${n}.png` }).catch(() => R.info("bez zrzutu " + n));
    }
  }
  await motyw(gr, "");
  await cel(gr); await zeruj(MAG, KAP, W);
});

/* ---------- koniec ---------- */

await usunWalki().catch(() => {});
if (ustawienieNakladania) await mg.evaluate(([T, v]) => game.settings.set(T, "nakladanieEfektow", v), [T, ustawienieNakladania]).catch(() => {});
await mg.evaluate(async () => { await game.scenes.getName("Arena")?.activate(); }).catch(() => {});
R.ok("bez błędów w konsoli", ![...mg.bledy, ...gr.bledy].length, [...mg.bledy, ...gr.bledy].slice(0, 6));
R.podsumuj(); await b.close(); process.exit(0);
