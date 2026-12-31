// Atuty sprawdzane pierwszy raz w Foundry (docs/POSTEPY.md: „Atuty (jeszcze niesprawdzone w Foundry)” i „Atuty z nowymi
// mechanizmami”). Konta: Gamemaster i Gracz. Własne postacie z przedrostkiem „T8A ”, żetony na scenie Arena.
// Uruchomienie: node 101-atuty.mjs [wyrażenie regularne z nazwą kroku]; krok „przygotuj” jest zawsze potrzebny raz
// (tworzy postacie i żetony), potem można puszczać pojedyncze kroki.
import { przegladarka, zaloguj, Raport, kosci, arkusz, rzucWOknie, OUT, czekaj, az, karta, kartaId, li, klik, cel, menu, T, MOD } from "./pom.mjs";

const R = new Raport(), b = await przegladarka(), [mg, gr] = await Promise.all([zaloguj(b, "Gamemaster"), zaloguj(b, "Gracz")]);
const P = "T8A ";
const G = P + "Gracz", W = P + "Wróg", WB = P + "Wróg B", WC = P + "Wróg C";
const L_ = P + "Leorianin", BR = P + "Bereg", M = P + "Mag", U = P + "Mutant", RZ = P + "Rozwój";
const ZETONY = [G, W, WB, WC];

const krok = async (n, f) => {
  if (process.argv[2] && n !== "przygotuj" && !new RegExp(process.argv[2]).test(n)) return;
  console.log(`— ${n}`);
  try { await f(); } catch (e) {
    R.ok(n, false, e.message.slice(0, 400));
    const plik = n.replace(/[^\p{L}\p{N}]+/gu, "-").slice(0, 40);
    await mg.screenshot({ path: OUT + `101-${plik}-mg.png` }).catch(() => {});
    await gr.screenshot({ path: OUT + `101-${plik}-gr.png` }).catch(() => {});
  }
  await zamknijOkna();
};

/* ---------- pomocnicze ---------- */

/** Napis z pl.json (przez Foundry, więc zgodny z tym, co widzi gracz). */
const L = k => mg.evaluate(k => game.i18n.localize(k), k);
const F = (k, d) => mg.evaluate(([k, d]) => game.i18n.format(k, d), [k, d]);

/** Zamknij okna testów i dialogi u obu (po błędzie albo po kroku). */
const zamknijOkna = async () => {
  for (const p of [mg, gr]) await p.evaluate(async () => {
    for (const a of [...foundry.applications.instances.values()]) {
      if (a.rendered && (a.element?.classList.contains("dialog") || a.element?.classList.contains("eleora-okno-testu"))) await a.close().catch(() => {});
    }
  }).catch(() => {});
};

/** Przedmioty z kompendiów modułu treści po dokładnej nazwie; postać traci wcześniejsze przedmioty. Broń jest założona. */
const wyposaz = (n, o = {}) => mg.evaluate(async ([n, o]) => {
  const a = game.actors.getName(n);
  await a.deleteEmbeddedDocuments("Item", a.items.map(i => i.id));
  const z = async (pack, nazwa) => {
    const p = game.packs.get(`tales-of-eleora-core.${pack}`);
    const i = (await p.getIndex()).find(x => x.name === nazwa);
    if (!i) throw new Error(`brak w kompendium ${pack}: ${nazwa}`);
    return (await p.getDocument(i._id)).toObject();
  };
  const lista = [];
  for (const x of o.atuty ?? []) lista.push(await z("atuty", x));
  for (const x of o.bron ?? []) { const b = await z("bron", x); b.system.zalozona = true; lista.push(b); }
  for (const x of o.przedmioty ?? []) lista.push(await z("przedmioty", x));
  for (const x of o.receptury ?? []) lista.push(await z("receptury", x));
  lista.push(...(o.inne ?? []));
  if (lista.length) await a.createEmbeddedDocuments("Item", lista, { eleoraBezPytan: true });
  return a.items.map(i => i.name);
}, [n, o]);

/** Dane postaci potrzebne w krokach. */
const sys = (p, n) => p.evaluate(n => {
  const a = game.actors.getName(n), s = a.system;
  return { A: s.akcje.wartosc, R: s.reakcje.wartosc, hp: s.zdrowie.value, hpMax: s.zdrowie.max, fiz: s.zdrowie.fizyczne, obu: s.zdrowie.obuchowe,
    splendor: s.splendor.wartosc, sila: s.atrybuty.sila.pula, obrona: s.obrona.wartosc, zatrucie: s.zatrucie.max, pancerz: s.pancerz.wartosc,
    odpornosc: s.odpornosc.wartosc, heroizm: s.heroizm.wartosc, sesji: s.heroizm.sesji, sesjiMax: s.heroizm.sesjiMax,
    brawura: s.heroizm.brawura, brawuraMax: s.heroizm.brawuraMax, lzy: s.heroizm.lzy, lzyMax: s.heroizm.lzyMax, zamach: !!s.walka.zamach,
    cele: (s.walka.cele ?? []).map(c => ({ nazwa: c.nazwa, poziom: c.poziom })), krwawienie: a.stany.krwawienie ?? 0, podpalenie: a.stany.podpalenie ?? 0,
    efekty: a.items.filter(i => i.type === "efekt").map(i => ({ n: i.name, koniec: i.system.koniec, e: i.system.efekty.map(e => `${e.cel}${e.wartosc}`) })),
    koszty: Object.fromEntries((s.pd.koszty ?? []).map(g => [g.klucz, { razem: g.razem, pozycje: g.pozycje.map(x => x.nazwa ?? x.klucz) }])) };
}, n);

/** Lista akcji z zakładki Bitwa: { "Akcje": [...], "Reakcje": [...], "Darmowe": [...] } (nazwy bez ikony kosztu).
 *  Otwiera kartę (bez niej `sheet.element` jest pusty) i czeka, aż karta przerysuje się po zmianie przedmiotów:
 *  `oczekiwane` to pary [kolumna, nazwa], które mają się pojawić (po 5 s zwraca to, co jest). */
const listaAkcji = async (p, n, oczekiwane = []) => {
  await arkusz(p, n);
  const czytaj = () => p.evaluate(n => {
    const el = game.actors.getName(n).sheet.element, w = {};
    if (!el) return w;
    for (const k of el.querySelectorAll(".kolumna-zdolnosci")) {
      const h = k.querySelector(":scope > h4")?.textContent.trim();
      const nazwy = [...k.querySelectorAll("button[data-akcja=zdolnosc]:not(.wariant)")].map(b => b.textContent.replace(/\s+/g, " ").trim().replace(/^\S+\s/, ""));
      w[h] = [...new Set([...(w[h] ?? []), ...nazwy])];
    }
    return w;
  }, n);
  return await az(async () => { const w = await czytaj(); return w["Akcje"] && oczekiwane.every(([k, x]) => (w[k] ?? []).includes(x)) && w; }, 5000) || await czytaj();
};

/** Kliknij pozycję listy akcji w danej kolumnie (jak gracz na karcie). */
const uzyj = async (p, n, kolumna, nazwa) => {
  await arkusz(p, n);
  const ok = await az(() => p.evaluate(([n, kolumna, nazwa]) => {
    const el = game.actors.getName(n).sheet.element;
    for (const k of el.querySelectorAll(".kolumna-zdolnosci")) {
      if (k.querySelector(":scope > h4")?.textContent.trim() !== kolumna) continue;
      const b = [...k.querySelectorAll("button[data-akcja=zdolnosc]:not(.wariant)")]
        .find(b => b.textContent.replace(/\s+/g, " ").trim().replace(/^\S+\s/, "") === nazwa);
      if (b) { b.click(); return true; }
    }
    return false;
  }, [n, kolumna, nazwa]), 4000);
  if (!ok) throw new Error(`brak pozycji „${nazwa}” w kolumnie ${kolumna} (${JSON.stringify(await listaAkcji(p, n))})`);
};

/** Kliknij element karty postaci (przycisk z data-akcja, link testu…). */
const naKarcie = async (p, n, sel) => {
  await arkusz(p, n);
  const ok = await az(() => p.evaluate(([n, sel]) => { const e = game.actors.getName(n).sheet.element.querySelector(sel); if (!e) return false; e.click(); return true; }, [n, sel]), 4000);
  if (!ok) throw new Error(`na karcie ${n} nie ma ${sel}`);
};

/** Wartość pola „wyliczone” obok etykiety na karcie (Pancerz, Odporność, Zdrowie…). */
const naKarcieStat = (p, n, etykieta) => p.evaluate(([n, etykieta]) => {
  const el = game.actors.getName(n).sheet.element;
  const s = [...el.querySelectorAll(".stat")].find(s => s.querySelector("label")?.textContent.trim() === etykieta);
  return s?.querySelector(".wyliczone")?.textContent.replace(/\s+/g, " ").trim() ?? null;
}, [n, etykieta]);

/** Otwarte okno testu: tytuł, pula, uwaga, Trudność i wiersze. */
const okno = async p => {
  const o = p.locator(".eleora-okno-testu").last(); await o.waitFor(); await czekaj(300);
  return o.evaluate(el => ({
    tytul: el.querySelector(".window-title")?.textContent.trim() ?? "",
    suma: Number(el.querySelector("strong[data-suma]")?.textContent),
    uwaga: el.querySelector("p.uwaga")?.textContent.replace(/\s+/g, " ").trim() ?? "",
    trudnosc: el.querySelector("input[name=trudnosc]")?.value ?? null,
    wiersze: [...el.querySelectorAll("table.zrodla tbody tr")].map((tr, i) => {
      const td = tr.querySelector("td.nazwa"), opis = td?.querySelector(".opis")?.textContent.trim() ?? "", premia = tr.querySelector(".premia")?.textContent.trim() ?? "";
      return { i, nazwa: (td?.textContent ?? "").replace(opis, "").replace(/\s+/g, " ").trim(), opis: [opis, premia].filter(Boolean).join(", "), akt: !!tr.querySelector("input[type=checkbox]")?.checked,
        v: tr.querySelector(`input[name=w${i}v]`)?.value ?? null, n: tr.querySelector(`input[name=w${i}n]`)?.value ?? null };
    })
  }));
};
const wiersz = (o, nazwa, opis) => o.wiersze.find(w => (nazwa instanceof RegExp ? nazwa.test(w.nazwa) : w.nazwa === nazwa) && (!opis || opis.test(w.opis)));
const wiersze = (o, nazwa) => o.wiersze.filter(w => w.nazwa === nazwa);
/** Zaznacz albo odznacz wiersz okna; zwraca nową pulę. */
const przelacz = async (p, i, stan) => {
  const o = p.locator(".eleora-okno-testu").last(), cb = o.locator(`input[name=w${i}a]`);
  if (await cb.isChecked() !== stan) await cb.click();
  await czekaj(250); return (await okno(p)).suma;
};
/** Zamknij okno testu krzyżykiem (bez rzutu). */
const anuluj = async p => {
  const o = p.locator(".eleora-okno-testu").last();
  await o.locator("[data-action=close]").first().click();
  await az(async () => await p.locator(".eleora-okno-testu").count() === 0, 4000);
};
/** Rzuć w otwartym oknie i zwróć nową kartę postaci `n`. */
const zatwierdz = async (p, n, ustaw) => {
  const przed = (await karta(p, n))?.id;
  const o = p.locator(".eleora-okno-testu").last(); await o.waitFor();
  if (ustaw) await ustaw(o);
  await o.locator("button[data-action=ok]").click();
  return az(async () => { const k = await karta(p, n); return k?.id !== przed && k; });
};
/** Otwórz okno ataku bronią (jak przycisk w tabeli ataków). */
const atak = (p, n, bron) => p.evaluate(([n, bron]) => { const a = game.actors.getName(n); game.eleora.atak.atakuj(a, bron ? a.items.getName(bron) : null); }, [n, bron]);
const zaklecie = (p, n, z) => p.evaluate(async ([n, z, M]) => { const m = await import(M + "walka/magia.mjs"), a = game.actors.getName(n); m.rzutZaklecia(a, a.items.getName(z)); }, [n, z, MOD]);
/** Obrona celu nr i na karcie ataku; przy reakcji z rzutem zatwierdza okno. */
const obron = async (p, id, i, reakcja, kostki) => {
  if (kostki) await kosci(p, kostki);
  await li(p, id).waitFor();
  await klik(p, id, `[data-akcja=obrona][data-cel="${i}"][data-reakcja=${reakcja}]`);
  if (reakcja !== "brak") await rzucWOknie(p);
  return az(async () => (await kartaId(p, id)).k.atak.cele[i]?.obrona);
};
/** Wynik celu z karty ataku (czat/karty.mjs → wynikCelu). */
const wynik = (p, id, i = 0) => p.evaluate(async ([id, i, M]) => {
  const m = await import(M + "czat/karty.mjs"), k = game.messages.get(id).getFlag("tales-of-eleora", "karta");
  const w = m.wynikCelu(k, k.atak.cele[i]);
  return w && { trafienie: !!w.trafienie, przebicie: w.przebicie, pudlo: !!w.pudlo, celowanie: !!w.celowanie,
    obrazenia: (w.obrazenia ?? []).map(o => ({ wynik: o.wynik, typ: o.typDocelowy ?? o.typ })) };
}, [id, i, MOD]);
/** „Zadaj obrażenia” na karcie ataku (klika MG, właściciel celów). */
const zadaj = async (id, i = 0) => {
  await klik(mg, id, `[data-akcja=obrazenia][data-cel="${i}"]`);
  return az(async () => (await kartaId(mg, id)).k.atak.cele[i]?.zastosowano?.obrazenia, 6000);
};
/** Wiadomości czatu po danym indeksie (tekst bez znaczników). */
const ileWiad = p => p.evaluate(() => game.messages.size);
const wiadOd = (p, od) => p.evaluate(od => game.messages.contents.slice(od).map(m => ({ id: m.id, t: m.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(), html: m.content })), od);
/** Przycisk „Nałóż” w wiadomości. */
const ramka = (p, id, tekst) => li(p, id).locator(".eleora-nakladanie button", { hasText: tekst });

/** Sprzątanie między krokami: walki, efekty, stany, Akcje, Reakcje, Zdrowie, cele (tylko postacie T8A). */
const czysc = async () => {
  await mg.evaluate(async P => {
    for (const c of game.combats.filter(c => !c.combatants.size || c.combatants.every(x => x.name?.startsWith(P)))) await c.delete();
    for (const a of game.actors.filter(a => a.name.startsWith(P))) {
      await a.deleteEmbeddedDocuments("Item", a.items.filter(i => i.type === "efekt").map(i => i.id));
      for (let i = 0; i < 30 && a.effects.some(e => e.getFlag("tales-of-eleora", "efekt")); i++) await new Promise(r => setTimeout(r, 100));
      await a.deleteEmbeddedDocuments("ActiveEffect", a.effects.map(e => e.id));
      await a.update({ "system.reakcje.wartosc": 1, "system.akcje.wartosc": 2, "system.zdrowie.fizyczne": 0, "system.zdrowie.obuchowe": 0,
        "system.walka.zamach": false, "system.walka.cele": [], "system.walka.poteznyAtak": 0, "system.zaslona.uzyta": false, "system.heroizm.wartosc": 5 });
      if (a.getFlag("tales-of-eleora", "pamiec")) await a.unsetFlag("tales-of-eleora", "pamiec");
    }
  }, P);
  for (const p of [mg, gr]) await p.evaluate(() => { game.user.updateTokenTargets?.([]); for (const t of canvas.tokens.placeables) if (t.isTargeted) t.setTarget(false, { releaseOthers: false }); }).catch(() => {});
  await kosci(mg, []); await kosci(gr, []);
};
/** Walka w trackerze z żetonami T8A: Wróg (20), Gracz (15), Wróg B (10), Wróg C (5); po starcie tura Gracza. */
const walka = () => mg.evaluate(async P => {
  for (const c of game.combats.filter(c => !c.combatants.size || c.combatants.every(x => x.name?.startsWith(P)))) await c.delete();
  const s = canvas.scene, ini = { [P + "Wróg"]: 20, [P + "Gracz"]: 15, [P + "Wróg B"]: 10, [P + "Wróg C"]: 5 };
  const c = await Combat.create({ scene: s.id, active: true });
  await c.createEmbeddedDocuments("Combatant", s.tokens.filter(t => t.name.startsWith(P)).map(t => ({ tokenId: t.id, sceneId: s.id, actorId: t.actorId, initiative: ini[t.name] ?? 1 })));
  await c.startCombat(); await c.nextTurn();
  return [c.round, c.combatant?.name];
}, P);
const tura = async () => { const r = await mg.evaluate(async () => { await game.combat.nextTurn(); return [game.combat.round, game.combat.combatant?.name]; }); await czekaj(900); return r; };
/** Stan na postaci przez MG (jak klik w HUD żetonu). */
const stan = (n, id, wl = true) => mg.evaluate(async ([n, id, wl]) => { const a = game.actors.getName(n); if (!!a.maStan(id) !== wl) await a.toggleStatusEffect(id); }, [n, id, wl]);
/** Atut na karcie: przełącznik sytuacji (np. „w Szale”). */
const sytuacja = async (n, atut) => {
  const id = await gr.evaluate(([n, a]) => game.actors.getName(n).items.getName(a)?.id, [n, atut]);
  return naKarcie(gr, n, `li[data-item-id="${id}"] a[data-action=itemPrzelacz][data-pole=sytuacja]`);
};

/* ---------- przygotowanie ---------- */

await krok("przygotuj", async () => {
  const w = await mg.evaluate(async ([P, ZETONY, T]) => {
    for (const c of game.combats.filter(c => c.combatants.some(x => x.name?.startsWith(P)))) await c.delete();
    for (const a of game.actors.filter(a => a.name.startsWith(P))) await a.delete();
    const at = (o = {}) => Object.fromEntries(Object.entries({ sila: 3, zrecznosc: 3, krzepa: 3, wola: 3, charyzma: 2, intuicja: 2, intelekt: 3, ...o }).map(([k, v]) => [k, { wartosc: v, mod: 0 }]));
    const g = game.users.getName("Gracz").id;
    const nowy = (name, type, gracz, system = {}) => Actor.create({ name, type, ownership: { default: 0, ...(gracz ? { [g]: 3 } : {}) },
      system: foundry.utils.mergeObject({ atrybuty: at() }, system), prototypeToken: { actorLink: true, name } });
    await nowy(P + "Gracz", "postac", true, { heroizm: { wartosc: 5 } });
    for (const n of ["Wróg", "Wróg B", "Wróg C"]) await nowy(P + n, "bn", false);
    await nowy(P + "Leorianin", "postac", true, { heroizm: { wartosc: 5 } });
    await nowy(P + "Bereg", "postac", true);
    await nowy(P + "Mag", "postac", true, { magia: { atrybut: "wola" } });
    await nowy(P + "Mutant", "postac", true);
    await nowy(P + "Rozwój", "postac", true, { pd: { start: 300 } });
    const s = game.scenes.getName("Arena");
    if (!s.active) await s.activate();
    await s.deleteEmbeddedDocuments("Token", s.tokens.filter(t => t.name.startsWith(P)).map(t => t.id));
    // Rząd poniżej żetonów innych zestawów: Gracz obok Wroga, Wrogowie B i C dalej.
    const poz = { [P + "Gracz"]: [6, 9], [P + "Wróg"]: [7, 9], [P + "Wróg B"]: [7, 10], [P + "Wróg C"]: [9, 10] }, l = [];
    for (const n of ZETONY) l.push({ ...(await game.actors.getName(n).getTokenDocument()).toObject(), name: n, x: poz[n][0] * s.grid.size, y: poz[n][1] * s.grid.size });
    await s.createEmbeddedDocuments("Token", l);
    await game.settings.set(T, "nakladanieEfektow", "recznie"); await game.settings.set(T, "trybObrony", "sporny");
    return { wersja: [game.version, game.system.version], modul: game.modules.get("tales-of-eleora-core")?.active, zetony: s.tokens.filter(t => t.name.startsWith(P)).length };
  }, [P, ZETONY, T]);
  for (const p of [mg, gr]) await p.waitForFunction(([P, n]) => canvas.ready && canvas.scene?.name === "Arena" && canvas.tokens.placeables.filter(t => t.name.startsWith(P)).length === n, [P, ZETONY.length], { timeout: 20000 });
  R.ok("przygotowanie: moduł z treścią włączony, 4 żetony T8A na Arenie", w.modul && w.zetony === 4, w);
});

/* ---------- karta postaci i kompendium ---------- */

await krok("sekcje karty i foldery kompendium atutów", async () => {
  await czysc();
  await wyposaz(M, { atuty: ["Argument Siły", "Kontrczarowanie", "Czysty Umysł", "Szczęściarz", "Delikatny", "Kontra"] });
  const a = await arkusz(gr, M); await a.locator("[data-action=zakladka][data-zakladka=postac]").click();
  const sekcje = await gr.evaluate(n => {
    const el = game.actors.getName(n).sheet.element, w = [];
    for (const h of el.querySelectorAll("section.ramka.cechy h4")) {
      const ul = h.nextElementSibling;
      w.push({ h: h.textContent.trim(), atuty: ul?.matches("ul.lista-przedmiotow") ? [...ul.querySelectorAll("li[data-item-id] .nazwa")].map(x => x.textContent.trim()) : [] });
    }
    return w;
  }, M);
  await a.locator("section.ramka.cechy").screenshot({ path: OUT + "101-sekcje.png" }).catch(() => {});
  const naz = sekcje.map(s => s.h);
  R.ok("karta ma sekcję „Zdolności ogólne” (nie „Zdolności użytkowe”)", naz.includes("Zdolności ogólne") && !naz.some(x => /użytkowe/i.test(x)), naz);
  R.ok("karta ma sekcję „Zdolności magiczne”", naz.includes("Zdolności magiczne"), naz);
  const w = h => sekcje.find(s => s.h === h)?.atuty ?? [];
  R.ok("Argument Siły (rodzaj „uzytkowa”) jest w „Zdolności ogólne”", w("Zdolności ogólne").includes("Argument Siły"), sekcje);
  R.ok("atuty magiczne (Kontrczarowanie, Czysty Umysł) są w „Zdolności magiczne”", ["Kontrczarowanie", "Czysty Umysł"].every(x => w("Zdolności magiczne").includes(x)), sekcje);
  R.ok("Szczęściarz w „Cechy pozytywne”, Delikatny w „Cechy negatywne”, Kontra w „Zdolności bojowe”",
    w("Cechy pozytywne").includes("Szczęściarz") && w("Cechy negatywne").includes("Delikatny") && w("Zdolności bojowe").includes("Kontra"), sekcje);
  const k = await sys(gr, M);
  R.ok("koszt PD: atut magiczny liczy się do grupy Zdolności (jak w kreatorze)", (k.koszty.zdolnosci?.pozycje ?? []).includes("Kontrczarowanie"), k.koszty);
  const f = await mg.evaluate(async () => {
    const p = game.packs.get("tales-of-eleora-core.atuty"), idx = await p.getIndex({ fields: ["folder"] });
    const folder = n => p.folders.get(idx.find(x => x.name === n)?.folder)?.name ?? null;
    return { foldery: p.folders.map(f => f.name).sort(), kontrczarowanie: folder("Kontrczarowanie"), argument: folder("Argument Siły"), mlyn: folder("Młyn") };
  });
  const oczek = ["Cechy negatywne", "Cechy plemienne", "Cechy pozytywne", "Szkoły Fechtunku", "Zdolności bojowe", "Zdolności magiczne", "Zdolności ogólne"];
  R.ok("kompendium Atuty ma 7 folderów, w tym „Zdolności ogólne” i „Zdolności magiczne”", oczek.every(x => f.foldery.includes(x)) && !f.foldery.some(x => /użytkowe/i.test(x)), f.foldery);
  R.ok("Kontrczarowanie w folderze „Zdolności magiczne”, Argument Siły w „Zdolności ogólne”, Młyn w „Szkoły Fechtunku”",
    f.kontrczarowanie === "Zdolności magiczne" && f.argument === "Zdolności ogólne" && f.mlyn === "Szkoły Fechtunku", f);
  await a.locator("[data-action=close]").first().click();
});

/* ---------- Kości Brawury, Odpoczynek, Łzy Svara ---------- */

await krok("Kości Brawury: plemię Leorianie, limit 3, Nowy tydzień, +1, Mam Was!", async () => {
  await czysc(); await wyposaz(L_);
  await mg.evaluate(n => game.actors.getName(n).update({ "system.heroizm.brawura": 0 }), L_);
  // Plemię dodaje gracz (tak jak przeciągnięcie albo kreator): hak createItem działa u niego i pyta o darmowy Popis.
  await gr.evaluate(async n => {
    const p = game.packs.get("tales-of-eleora-core.plemiona"), i = (await p.getIndex()).find(x => x.name === "Leorianie");
    await game.actors.getName(n).createEmbeddedDocuments("Item", [(await p.getDocument(i._id)).toObject()]);
  }, L_);
  const wyb = gr.locator(".eleora-okno-wyboru").last(); await wyb.waitFor({ timeout: 15000 });
  const opcje = await wyb.locator("input[name=wybor]").evaluateAll(l => l.map(x => x.value));
  R.ok("okno wyboru pyta o darmowy Brawurowy Popis", opcje.includes("Brawurowy Popis: Mam Was!") && opcje.length >= 2, opcje);
  await wyb.locator('input[name=wybor][value="Brawurowy Popis: Mam Was!"]').check();
  await wyb.locator("button[data-action=ok]").click();
  const popis = await az(() => gr.evaluate(n => game.actors.getName(n).items.getName("Brawurowy Popis: Mam Was!")?.system.koszt ?? null, L_), 8000);
  R.ok("wybrany Popis jest na karcie za 0 PD", popis === 0, popis);
  const s0 = await az(async () => { const s = await sys(gr, L_); return s.brawura === 3 && s; }, 6000) || await sys(gr, L_);
  R.ok("Leorianin zaczyna z 3 Kośćmi Brawury, limit 3", s0.brawura === 3 && s0.brawuraMax === 3, s0);
  const a = await arkusz(gr, L_); await a.locator("[data-action=zakladka][data-zakladka=bitwa]").click();
  const licznik = async () => a.locator("input[name='system.heroizm.brawura']").evaluate(e => [e.value, e.parentElement.querySelector(".wyliczone")?.textContent.trim()]);
  R.ok("licznik na zakładce Bitwa: 3 / 3", JSON.stringify(await licznik()) === JSON.stringify(["3", "/ 3"]), await licznik());
  await mg.evaluate(n => game.actors.getName(n).update({ "system.heroizm.brawura": 1 }), L_);
  await naKarcie(gr, L_, "[data-akcja=odnowBrawure]");
  R.ok("„Nowy tydzień” ustawia dokładnie 3", await az(async () => (await sys(gr, L_)).brawura === 3), await sys(gr, L_));
  await naKarcie(gr, L_, "[data-akcja=zdobadzBrawure]"); await czekaj(800);
  R.ok("„+1” przy pełnych 3 nie przekracza limitu", (await sys(gr, L_)).brawura === 3, await sys(gr, L_));
  await mg.evaluate(n => game.actors.getName(n).update({ "system.heroizm.brawura": 2 }), L_);
  await naKarcie(gr, L_, "[data-akcja=zdobadzBrawure]");
  R.ok("„+1” przy 2 daje 3", await az(async () => (await sys(gr, L_)).brawura === 3), await sys(gr, L_));
  await a.locator(".ramka").filter({ has: gr.locator("input[name='system.heroizm.brawura']") }).first().screenshot({ path: OUT + "101-brawura.png" }).catch(() => {});
  // Brawurowy Popis w kolumnie Darmowe: Mam Was! wydaje Kość Brawury i przygotowuje Zamach.
  const lista = await listaAkcji(gr, L_, [["Darmowe", "Mam Was!"]]);
  R.ok("Mam Was! jest w kolumnie „Darmowe”", (lista["Darmowe"] ?? []).includes("Mam Was!"), lista);
  await uzyj(gr, L_, "Darmowe", "Mam Was!");
  const po = await az(async () => { const s = await sys(gr, L_); return s.zamach && s; }) || await sys(gr, L_);
  R.ok("Mam Was!: Zamach przygotowany, Kość Brawury wydana, Reakcja zostaje", po.zamach && po.brawura === 2 && po.R === 1, po);
  await a.locator("[data-action=close]").first().click();
});

await krok("Kości Brawury: wydanie z menu karty testu", async () => {
  await czysc();
  await mg.evaluate(n => game.actors.getName(n).update({ "system.heroizm.brawura": 3 }), L_);
  await kosci(gr, [1]);
  await naKarcie(gr, L_, "a[data-action=testAtrybutu][data-klucz=sila]");
  const k = await zatwierdz(gr, L_);
  const poz = await menu(gr, k.id);
  R.ok("menu wyniku rzutu ma „Użyj Kości Brawury”", poz.some(x => /Użyj Kości Brawury/.test(x)), poz);
  await kosci(gr, [6]); await menu(gr, k.id, "Użyj Kości Brawury");
  const po = await az(async () => (await sys(gr, L_)).brawura === 2);
  const html = await az(async () => { const h = (await kartaId(gr, k.id)).html; return /Kości Brawury: 1/.test(h) && h; }) || (await kartaId(gr, k.id)).html;
  R.ok("Kość Brawury zabrana z licznika (3 → 2)", !!po, await sys(gr, L_));
  R.ok("karta testu podpisuje kość „Kości Brawury: 1”", /Kości Brawury: 1/.test(html), html.slice(0, 400));
  R.ok("Kość Heroizmu nie została zużyta", (await sys(gr, L_)).heroizm === 5, await sys(gr, L_));
  await li(gr, k.id).screenshot({ path: OUT + "101-brawura-karta.png" }).catch(() => {});
  await mg.evaluate(n => game.actors.getName(n).update({ "system.heroizm.brawura": 0 }), L_);
  await czekaj(500);
  const poz0 = await menu(gr, k.id);
  R.ok("bez Kości Brawury menu jej nie pokazuje", !poz0.some(x => /Kości Brawury/.test(x)), poz0);
});

await krok("Odpoczynek: zamknięte okno nic nie zmienia, rzut odnawia", async () => {
  await czysc();
  await mg.evaluate(n => game.actors.getName(n).update({ "system.heroizm.brawura": 1, "system.zdrowie.obuchowe": 2 }), L_);
  const przed = await ileWiad(gr);
  await naKarcie(gr, L_, "[data-akcja=odpoczynek]");
  const o = await okno(gr);
  R.ok("Odpoczynek otwiera okno testu Krzepy", /Odpoczynek|Krzep/.test(o.tytul) || o.wiersze.some(w => /Krzepa/.test(w.nazwa)), o.tytul);
  await anuluj(gr); await czekaj(1200);
  const s1 = await sys(gr, L_);
  R.ok("zamknięcie okna: Obuchowe i Brawura bez zmian, bez wpisu w czacie", s1.obu === 2 && s1.brawura === 1 && await ileWiad(gr) === przed, { s1, nowe: await wiadOd(gr, przed) });
  await kosci(gr, [6]);
  await naKarcie(gr, L_, "[data-akcja=odpoczynek]");
  await zatwierdz(gr, L_);
  const s2 = await az(async () => { const s = await sys(gr, L_); return s.obu === 0 && s.brawura === 3 && s; }) || await sys(gr, L_);
  R.ok("rzut: Obuchowe 0, Brawura wraca do 3", s2.obu === 0 && s2.brawura === 3, s2);
  // Wpis o odnowie idzie do czatu dopiero po zapisie postaci (walka/testy.mjs:247), więc czekamy na niego.
  const czat = await az(async () => { const t = (await wiadOd(gr, przed)).map(m => m.t).join(" | "); return /Kości Brawury wracają/.test(t) && t; }, 6000) || (await wiadOd(gr, przed)).map(m => m.t).join(" | ");
  R.ok("czat pisze, że Kości Brawury wracają", /Kości Brawury wracają/.test(czat), czat.slice(0, 400));
});

await krok("Łzy Svara: licznik, Łza Życia, Odnów, co drugi Odpoczynek", async () => {
  await czysc();
  await wyposaz(BR, { przedmioty: ["Łza Svara"], atuty: ["Łzy Svara: Łza Życia"] });
  await mg.evaluate(async n => { const a = game.actors.getName(n); await a.update({ "system.heroizm.lzyZuzyte": 0, "system.zdrowie.fizyczne": 3 }); await a.unsetFlag("tales-of-eleora", "odpoczynkiLez"); }, BR);
  const a = await arkusz(gr, BR); await a.locator("[data-action=zakladka][data-zakladka=bitwa]").click();
  const licznik = () => gr.evaluate(n => game.actors.getName(n).sheet.element.querySelector("[data-akcja=wydajLze]")?.closest(".stat")?.querySelector(".wyliczone")?.textContent.trim() ?? null, BR);
  R.ok("zakładka Bitwa: Łzy „1 / 1” (jedna Łza w ekwipunku)", await az(async () => await licznik() === "1 / 1"), await licznik());
  const lista = await listaAkcji(gr, BR, [["Darmowe", "Łza Życia"]]);
  R.ok("Łza Życia jest w kolumnie „Darmowe”", (lista["Darmowe"] ?? []).includes("Łza Życia"), lista);
  await uzyj(gr, BR, "Darmowe", "Łza Życia");
  // Najpierw zapis wydanej Łzy, potem leczenie (walka/zdolnosci.mjs:209-210): czekamy na oba.
  const s1 = await az(async () => { const s = await sys(gr, BR); return s.lzy === 0 && s.fiz === 1 && s; }) || await sys(gr, BR);
  R.ok("Łza Życia wydaje Łzę i leczy 2 (Fizyczne 3 → 1)", s1.lzy === 0 && s1.fiz === 1, s1);
  await uzyj(gr, BR, "Darmowe", "Łza Życia"); await czekaj(1000);
  const s2 = await sys(gr, BR);
  R.ok("bez Łez Łza Życia nic nie robi", s2.lzy === 0 && s2.fiz === 1, s2);
  await naKarcie(gr, BR, "[data-akcja=odnowLzy]");
  R.ok("„Odnów” przywraca Łzę", await az(async () => (await sys(gr, BR)).lzy === 1), await sys(gr, BR));
  await naKarcie(gr, BR, "[data-akcja=wydajLze]");
  R.ok("„−1” wydaje Łzę", await az(async () => (await sys(gr, BR)).lzy === 0), await sys(gr, BR));
  const odpocznij = async () => { await kosci(gr, [6]); await naKarcie(gr, BR, "[data-akcja=odpoczynek]"); await zatwierdz(gr, BR); await czekaj(800); return (await sys(gr, BR)).lzy; };
  const po1 = await odpocznij(), po2 = await odpocznij();
  R.ok("Łzy wracają co drugi Odpoczynek (po 1.: 0, po 2.: 1)", po1 === 0 && po2 === 1, { po1, po2 });
  await a.locator("[data-action=close]").first().click();
});

/* ---------- mutacje, kalectwa, blizny, koszt rozwoju ---------- */

// Olbrzym (poziom 3) + Łuski (1) + Szczypce (2) = 6 poziomów: Zdrowie −12, Splendor −3 (rules/atuty.mjs:535).
await krok("Dotknięty Mgłą: Olbrzym, Łuski i Szczypce (6 poziomów), broń Szczypce", async () => {
  await czysc(); await wyposaz(U);
  const s0 = await sys(gr, U);
  await wyposaz(U, { atuty: ["Dotknięty Mgłą: Olbrzym", "Dotknięty Mgłą: Łuski", "Dotknięty Mgłą: Szczypce"], bron: ["Szczypce"] });
  const s1 = await az(async () => { const s = await sys(gr, U); return s.sila !== s0.sila && s; }) || await sys(gr, U);
  const d = { zdrowie: s1.hpMax - s0.hpMax, splendor: s1.splendor - s0.splendor, sila: s1.sila - s0.sila, obrona: s1.obrona - s0.obrona };
  R.ok("Zdrowie −12, Splendor −3, Siła +1, Obrona −1", d.zdrowie === -12 && d.splendor === -3 && d.sila === 1 && d.obrona === -1, { d, s0, s1 });
  const a = await arkusz(gr, U); await a.locator("[data-action=zakladka][data-zakladka=bitwa]").click();
  const zdrowie = await gr.evaluate(n => { const el = game.actors.getName(n).sheet.element.querySelector("section.ramka.zdrowie"); return { stat: el?.querySelector(".stat.duzy .wyliczone")?.textContent.trim(), uwaga: el?.querySelector("p.uwaga")?.textContent.trim() ?? "" }; }, U);
  R.ok("karta: Zdrowie pokazuje nowe maksimum i notkę o mutacjach", zdrowie.stat === `${s1.hp} / ${s1.hpMax}` && /suma poziomów: 6\b/.test(zdrowie.uwaga) && /−12/.test(zdrowie.uwaga), zdrowie);
  await a.locator("section.ramka.zdrowie").screenshot({ path: OUT + "101-mutacje.png" }).catch(() => {});
  const tabela = await gr.evaluate(n => [...game.actors.getName(n).sheet.element.querySelectorAll(".tabela-atakow tbody tr")].map(tr => tr.innerText.replace(/\s+/g, " ").trim()).find(t => /Szczypce/.test(t)) ?? "", U);
  R.ok(`tabela ataków: Szczypce zadają tyle, ile Siły (${s1.sila})`, tabela.includes(`${s1.sila} + Przebicie`), tabela);
  await kosci(gr, [6]); await atak(gr, U, "Szczypce");
  const k = await zatwierdz(gr, U);
  R.ok("karta ataku: obrażenia Szczypiec = Siła", k.k.atak?.bron?.obrazenia === s1.sila, k.k.atak?.bron);
  const s2 = await sys(gr, U); await wyposaz(U);
  const s3 = await sys(gr, U);
  R.ok("po usunięciu mutacji wartości wracają", s3.hpMax === s0.hpMax && s3.splendor === s0.splendor && s3.sila === s0.sila && s3.obrona === s0.obrona, { s2, s3 });
  await a.locator("[data-action=close]").first().click();
});

await krok("Kalectwo: Zapadnięte Płuco (test Siły i atak bronią ciężką)", async () => {
  await czysc(); await wyposaz(U, { atuty: ["Kalectwo: Zapadnięte Płuco"], bron: ["Miecz"] });
  await naKarcie(gr, U, "a[data-action=testAtrybutu][data-klucz=sila]");
  const o1 = await okno(gr), w1 = wiersz(o1, "Kalectwo: Zapadnięte Płuco");
  R.ok("okno testu Siły: zaznaczona pozycja −2", w1?.akt && w1.v === "-2", o1.wiersze);
  await anuluj(gr);
  await atak(gr, U, "Miecz");
  const o2 = await okno(gr), w2 = wiersz(o2, "Kalectwo: Zapadnięte Płuco");
  R.ok("okno ataku Mieczem (broń ciężka, Siła): zaznaczona pozycja −2", w2?.akt && w2.v === "-2", o2.wiersze);
  await anuluj(gr);
});

await krok("Zaszczytne Blizny: Ślad po Stryczku (Hart i Zwinność)", async () => {
  await czysc(); await wyposaz(U, { atuty: ["Zaszczytne Blizny: Ślad po Stryczku"] });
  for (const [klucz, nazwa] of [["hart", "Hartu"], ["zwinnosc", "Zwinności"]]) {
    await naKarcie(gr, U, `[data-action=testStatystyki][data-klucz=${klucz}]`);
    const o = await okno(gr), w = wiersz(o, "Zaszczytne Blizny: Ślad po Stryczku");
    R.ok(`okno rzutu ${nazwa} ma pozycję +2 kości`, w?.v === "2", o.wiersze);
    if (w) { const s0 = await przelacz(gr, w.i, false), s1 = await przelacz(gr, w.i, true); R.ok(`pozycja zmienia pulę ${nazwa} o 2`, s1 - s0 === 2, { s0, s1 }); }
    await anuluj(gr);
  }
});

await krok("koszt rozwoju: Delikatny i Stary", async () => {
  await czysc(); await wyposaz(RZ);
  await mg.evaluate(n => game.actors.getName(n).update({ "system.umiejetnosci.perswazja.poziom": 1 }), RZ);
  const k0 = await sys(gr, RZ);
  await wyposaz(RZ, { atuty: ["Delikatny"] });
  const k1 = await az(async () => { const s = await sys(gr, RZ); return s.koszty.atrybuty?.razem !== k0.koszty.atrybuty?.razem && s; }) || await sys(gr, RZ);
  R.ok("Delikatny: Krzepa 3 kosztuje 10 PD więcej (+5 za każdy z 2 poziomów)", k1.koszty.atrybuty.razem - k0.koszty.atrybuty.razem === 10, { przed: k0.koszty.atrybuty, po: k1.koszty.atrybuty });
  await wyposaz(RZ, { atuty: ["Stary"] });
  const k2 = await az(async () => { const s = await sys(gr, RZ); return s.koszty.umiejetnosci?.razem !== k0.koszty.umiejetnosci?.razem && s; }) || await sys(gr, RZ);
  R.ok("Stary: nowa umiejętność (Perswazja 1) kosztuje 5 PD więcej", k2.koszty.umiejetnosci.razem - k0.koszty.umiejetnosci.razem === 5, { przed: k0.koszty.umiejetnosci, po: k2.koszty.umiejetnosci });
  R.ok("Stary: Splendor +1", k2.splendor - k0.splendor === 1, [k0.splendor, k2.splendor]);
  const a = await arkusz(gr, RZ); await a.locator("[data-action=zakladka][data-zakladka=pd]").click();
  const ui = await gr.evaluate(n => game.actors.getName(n).sheet.element.querySelector("details.koszty-pd[data-id=pd-umiejetnosci] summary strong")?.textContent.trim(), RZ);
  R.ok("zakładka Doświadczenie pokazuje sumę umiejętności z dopłatą", Number(ui) === k2.koszty.umiejetnosci.razem, ui);
  await a.locator("[data-action=close]").first().click();
});

/* ---------- nowe mechanizmy na karcie ---------- */

await krok("Kontra: przycisk w Reakcjach, pole na liczbę Przebić, zużyta Reakcja", async () => {
  await czysc(); await wyposaz(G, { atuty: ["Kontra"], bron: ["Miecz"] });
  const lista = await listaAkcji(gr, G, [["Reakcje", "Kontra"]]);
  R.ok("Kontra jest w kolumnie „Reakcje”", (lista["Reakcje"] ?? []).includes("Kontra"), lista);
  await cel(gr, W);
  await uzyj(gr, G, "Reakcje", "Kontra");
  const o = await okno(gr), w = wiersz(o, "Kontra");
  R.ok("okno ataku ma pozycję „Kontra” z polem na liczbę", !!w && w.n !== null, o.wiersze);
  const pole = gr.locator(".eleora-okno-testu").last().locator(`input[name=w${w.i}n]`);
  await pole.fill("2"); await pole.dispatchEvent("input"); await pole.dispatchEvent("change"); await czekaj(300);
  const o2 = await okno(gr);
  R.ok("2 Przebicia dodają 2 kości", o2.suma - o.suma === 2, { przed: o.suma, po: o2.suma });
  await kosci(gr, [6]);
  const k = await zatwierdz(gr, G);
  const s = await az(async () => { const s = await sys(gr, G); return s.R === 0 && s; }) || await sys(gr, G);
  R.ok("po rzucie Reakcja zużyta (Atak Okazyjny)", s.R === 0 && s.A === 2, s);
  R.ok("karta ataku ma pozycję Kontra: 2", (k.k.wiersze ?? []).some(x => x.nazwa === "Kontra" && x.wartosc === 2), k.k.wiersze);
});

await krok("Niewrażliwy Szał i Bezpieczny Szał: pole sytuacji i stan Szał", async () => {
  await czysc(); await wyposaz(G, { atuty: ["Niewrażliwy Szał", "Bezpieczny Szał"] });
  const a = await arkusz(gr, G); await a.locator("[data-action=zakladka][data-zakladka=postac]").click();
  const pole = await gr.evaluate(n => { const a = game.actors.getName(n), i = a.items.getName("Niewrażliwy Szał"); return a.sheet.element.querySelector(`li[data-item-id="${i.id}"] .sytuacja-atutu`)?.textContent.trim() ?? null; }, G);
  R.ok("przy Niewrażliwym Szale jest pole sytuacji „w Szale”", pole === "w Szale", pole);
  const [lp, lo] = [await L("EL.Pancerz.nazwa"), await L("EL.Odpornosc")];
  const s0 = await sys(gr, G);
  await sytuacja(G, "Niewrażliwy Szał");
  const s1 = await az(async () => { const s = await sys(gr, G); return s.pancerz !== s0.pancerz && s; }) || await sys(gr, G);
  R.ok("zaznaczone „w Szale”: Pancerz +1 i Odporność +1", s1.pancerz - s0.pancerz === 1 && s1.odpornosc - s0.odpornosc === 1, { s0, s1 });
  R.ok("karta (Bitwa) pokazuje nowy Pancerz i Odporność", await naKarcieStat(gr, G, lp) === String(s1.pancerz) && await naKarcieStat(gr, G, lo) === String(s1.odpornosc),
    [await naKarcieStat(gr, G, lp), await naKarcieStat(gr, G, lo)]);
  await sytuacja(G, "Niewrażliwy Szał");
  const s2 = await az(async () => { const s = await sys(gr, G); return s.pancerz === s0.pancerz && s; }) || await sys(gr, G);
  R.ok("odznaczone: premie znikają", s2.pancerz === s0.pancerz && s2.odpornosc === s0.odpornosc, s2);
  await stan(G, "szal", true);
  const s3 = await az(async () => { const s = await sys(gr, G); return s.pancerz !== s0.pancerz && s; }) || await sys(gr, G);
  R.ok("stan Szał bez zaznaczania: Pancerz +1 i Odporność +1", s3.pancerz - s0.pancerz === 1 && s3.odpornosc - s0.odpornosc === 1, s3);
  await naKarcie(gr, G, "[data-akcja=rzutObrony][data-reakcja=obrona]");
  const o = await okno(gr), w = wiersz(o, "Bezpieczny Szał");
  R.ok("w Szale okno obrony ma zaznaczony Bezpieczny Szał (+1)", w?.akt && w.v === "1", o.wiersze);
  await anuluj(gr);
  await stan(G, "szal", false); await czekaj(500);
  await naKarcie(gr, G, "[data-akcja=rzutObrony][data-reakcja=obrona]");
  const o2 = await okno(gr), w2 = wiersz(o2, "Bezpieczny Szał");
  R.ok("bez Szału Bezpieczny Szał jest do zaznaczenia", !!w2 && !w2.akt, o2.wiersze);
  await anuluj(gr);
  await a.locator("[data-action=close]").first().click();
});

await krok("Szczęściarz: kość na sesję, Nowa sesja, wydawanie i usunięcie", async () => {
  await czysc(); await wyposaz(G, { atuty: ["Szczęściarz"] });
  await mg.evaluate(n => game.actors.getName(n).update({ "system.heroizm.sesji": 0, "system.heroizm.wartosc": 5 }), G);
  const a = await arkusz(gr, G); await a.locator("[data-action=zakladka][data-zakladka=bitwa]").click();
  const widac = () => gr.evaluate(n => !!game.actors.getName(n).sheet.element.querySelector("input[name='system.heroizm.sesji']"), G);
  R.ok("zakładka Bitwa pokazuje Kości na sesję i „Nowa sesja”", await widac() && await a.locator("[data-akcja=heroizmSesji]").count() === 1);
  await naKarcie(gr, G, "[data-akcja=heroizmSesji]");
  R.ok("„Nowa sesja” daje 1 kość na sesję", await az(async () => (await sys(gr, G)).sesji === 1), await sys(gr, G));
  await kosci(gr, [1]); await naKarcie(gr, G, "a[data-action=testAtrybutu][data-klucz=sila]");
  const k = await zatwierdz(gr, G);
  await kosci(gr, [6]); await menu(gr, k.id, "Użyj Kości Heroizmu");
  const s1 = await az(async () => { const s = await sys(gr, G); return s.sesji === 0 && s; }) || await sys(gr, G);
  R.ok("Kość Heroizmu idzie najpierw z puli na sesję (zwykłe 5 bez zmian)", s1.sesji === 0 && s1.heroizm === 5, s1);
  await naKarcie(gr, G, "[data-akcja=heroizmSesji]"); await az(async () => (await sys(gr, G)).sesji === 1);
  await wyposaz(G);
  R.ok("po usunięciu Szczęściarza licznik sesji znika z karty", await az(async () => !(await widac())), await sys(gr, G));
  await kosci(gr, [1]); await naKarcie(gr, G, "a[data-action=testAtrybutu][data-klucz=sila]");
  const k2 = await zatwierdz(gr, G);
  await kosci(gr, [6]); await menu(gr, k2.id, "Użyj Kości Heroizmu");
  const s2 = await az(async () => { const s = await sys(gr, G); return s.heroizm === 4 && s; }) || await sys(gr, G);
  R.ok("bez Szczęściarza wydana jest zwykła Kość Heroizmu (5 → 4)", s2.heroizm === 4, s2);
  await a.locator("[data-action=close]").first().click();
});

await krok("okno atutu: pole Skrypt i lista warunków „gdy”", async () => {
  await czysc(); await wyposaz(G, { atuty: ["Wybicie", "Specjalizacja w Broni: Krótka", "Niewrażliwy Szał", "Rozpruwanie", "Tysiąc Cięć"] });
  const pokaz = async atut => {
    const id = await gr.evaluate(async ([n, atut]) => { const i = game.actors.getName(n).items.getName(atut); await i.sheet.render(true); await new Promise(r => setTimeout(r, 600)); return i.sheet.id; }, [G, atut]);
    const o = gr.locator("#" + id);
    const w = await o.evaluate(el => {
      const s = el.querySelector("select[name='system.skrypt']"), g = el.querySelector("select[name='system.efekty.0.gdy']"), z = el.querySelector("input[name='system.efekty.0.zawsze']");
      return { skrypt: s?.value ?? null, opcje: s?.options.length ?? 0, gdy: g?.value ?? null, gdyTekst: g?.selectedOptions[0]?.textContent.trim() ?? null, gdyOpcje: g ? [...g.options].map(x => x.textContent.trim()) : [], zawsze: z ? z.checked : null };
    });
    await o.screenshot({ path: OUT + `101-okno-${atut.replace(/\W+/g, "")}.png` }).catch(() => {});
    await o.locator("[data-action=close]").first().click();
    return w;
  };
  const oczek = { "Wybicie": "poUdanymParowaniu", "Specjalizacja w Broni: Krótka": "karaBroniKrotkiej", "Rozpruwanie": "rozpruwanie", "Tysiąc Cięć": "tysiacCiec" };
  for (const [atut, s] of Object.entries(oczek)) {
    const w = await pokaz(atut);
    R.ok(`${atut}: pole „Skrypt” to lista z wybranym „${s}”`, w.opcje > 3 && w.skrypt === s, w);
  }
  const ns = await pokaz("Niewrażliwy Szał");
  R.ok("Niewrażliwy Szał: przy odznaczonym „zawsze” lista warunków z „Gdy postać jest w Szale”",
    ns.zawsze === false && ns.gdy === "szal" && ns.gdyTekst === "Gdy postać jest w Szale" && ns.gdyOpcje.includes("Bez warunku (zaznaczasz sam)"), ns);
});

await krok("Wybicie: po udanym Parowaniu „Nałóż” dla atakującego", async () => {
  await czysc(); await wyposaz(G, { atuty: ["Wybicie"], bron: ["Miecz"] }); await wyposaz(W, { bron: ["Miecz"] });
  await cel(mg, G); await kosci(mg, [1]);
  await atak(mg, W, "Miecz"); const k = await zatwierdz(mg, W);
  const przed = await ileWiad(gr);
  await obron(gr, k.id, 0, "parowanie", [6]);
  const w = await wynik(gr, k.id);
  R.ok("Parowanie się udało (atak chybił)", w && !w.trafienie, w);
  const msg = await az(async () => (await wiadOd(gr, przed)).find(m => /<h3>Wybicie<\/h3>/.test(m.html)), 6000);
  R.ok("czat pokazuje wiadomość Wybicia", !!msg, (await wiadOd(gr, przed)).map(m => m.t.slice(0, 120)));
  if (msg) {
    const btn = ramka(gr, msg.id, W);
    R.ok("wiadomość ma przycisk „Nałóż: T8A Wróg”", await az(async () => await btn.count() === 1), (await li(gr, msg.id).innerText()).slice(0, 300));
    await btn.first().click();
    const e = await az(async () => (await sys(mg, W)).efekty.find(x => /Wybicie/.test(x.n)));
    R.ok("atakujący dostaje efekt Wybicia (−2 kości Obrony)", !!e && e.e.some(x => /obrona-2/.test(x)), await sys(mg, W));
    await li(gr, msg.id).screenshot({ path: OUT + "101-wybicie.png" }).catch(() => {});
  }
  // Trafienie mimo Parowania: Wybicia nie ma.
  await czysc(); await cel(mg, G); await kosci(mg, [6]);
  await atak(mg, W, "Miecz"); const k2 = await zatwierdz(mg, W);
  const przed2 = await ileWiad(gr);
  await obron(gr, k2.id, 0, "parowanie", [1]); await czekaj(1500);
  R.ok("nieudane Parowanie: bez wiadomości Wybicia", !(await wiadOd(gr, przed2)).some(m => /<h3>Wybicie<\/h3>/.test(m.html)), (await wiadOd(gr, przed2)).map(m => m.t.slice(0, 100)));
});

await krok("Specjalizacja w Broni: Krótka: kara dla atakującego bronią inną niż Krótka", async () => {
  await czysc(); await wyposaz(W, { atuty: ["Specjalizacja w Broni: Krótka"], bron: ["Sztylet"] }); await wyposaz(G, { bron: ["Miecz", "Sztylet"] });
  await cel(gr, W);
  await atak(gr, G, "Miecz");
  const o1 = await okno(gr), w1 = wiersz(o1, `Specjalizacja w Broni: Krótka (${W})`);
  R.ok("atak Mieczem na postać ze Sztyletem: zaznaczona pozycja −1", w1?.akt && w1.v === "-1", o1.wiersze);
  await anuluj(gr);
  await atak(gr, G, "Sztylet");
  const o2 = await okno(gr);
  R.ok("atak Sztyletem (Krótka): bez kary", !wiersz(o2, /Specjalizacja w Broni: Krótka/), o2.wiersze);
  await anuluj(gr);
  await cel(gr, W, WB); await atak(gr, G, "Miecz");
  const o3 = await okno(gr), w3 = wiersz(o3, `Specjalizacja w Broni: Krótka (${W})`);
  R.ok("przy dwóch celach kara jest do zaznaczenia", !!w3 && !w3.akt, o3.wiersze);
  await anuluj(gr);
});

/* ---------- ataki na kilka celów ---------- */

await krok("Zamach z Miecza Dwuręcznego: dwa cele, osobna obrona", async () => {
  await czysc(); await wyposaz(G, { bron: ["Miecz Dwuręczny"], atuty: ["Miecznik"] });
  const lista = await listaAkcji(gr, G, [["Reakcje", "Zamach"], ["Darmowe", "Miecznik: Potężny Atak"], ["Darmowe", "Miecznik: Precyzja"], ["Darmowe", "Miecznik: Zamach"]]);
  R.ok("reakcja Zamach jest w kolumnie „Reakcje”", (lista["Reakcje"] ?? []).includes("Zamach"), lista);
  R.ok("Miecznik: Potężny Atak, Precyzja i Zamach w kolumnie „Darmowe”", ["Miecznik: Potężny Atak", "Miecznik: Precyzja", "Miecznik: Zamach"].every(x => (lista["Darmowe"] ?? []).includes(x)), lista["Darmowe"]);
  await uzyj(gr, G, "Reakcje", "Zamach");
  const s = await az(async () => { const s = await sys(gr, G); return s.zamach && s; }) || await sys(gr, G);
  R.ok("Zamach: następny atak przygotowany, Reakcja zużyta", s.zamach && s.R === 0, s);
  await cel(gr, W, WB); await atak(gr, G, "Miecz Dwuręczny");
  const o = await okno(gr), zam = await L("EL.Walka.zamach");
  R.ok("okno ataku ma pozycję Zamach i nie ostrzega przy 2 celach", !!wiersz(o, zam) && !/celów/.test(o.uwaga), { uwaga: o.uwaga, w: o.wiersze.map(x => x.nazwa) });
  await kosci(gr, [6]);
  const k = await zatwierdz(gr, G);
  R.ok("jeden rzut, karta ataku z 2 celami", k.k.atak?.cele?.length === 2, k.k.atak?.cele?.map(c => c.nazwa));
  await obron(mg, k.id, 0, "brak");
  const po1 = (await kartaId(mg, k.id)).k.atak.cele;
  R.ok("obrona pierwszego celu nie rozstrzyga drugiego", !!po1[0].obrona && !po1[1].obrona, po1.map(c => !!c.obrona));
  await obron(mg, k.id, 1, "obrona", [1]);
  const w0 = await wynik(mg, k.id, 0), w1 = await wynik(mg, k.id, 1);
  R.ok("każdy cel ma własny wynik (oba trafione)", w0?.trafienie && w1?.trafienie, { w0, w1 });
  await li(gr, k.id).screenshot({ path: OUT + "101-zamach.png" }).catch(() => {});
  R.ok("Zamach zużyty po ataku", !(await sys(gr, G)).zamach, await sys(gr, G));
  // Miecznik: darmowy Zamach i ostrzeżenie przy 3 celach.
  await uzyj(gr, G, "Darmowe", "Miecznik: Zamach");
  const s2 = await az(async () => { const s = await sys(gr, G); return s.zamach && s; }) || await sys(gr, G);
  R.ok("Miecznik: Zamach nie zużywa Reakcji", s2.zamach && s2.R === 0, s2);
  await cel(gr, W, WB, WC); await atak(gr, G, "Miecz Dwuręczny");
  const o3 = await okno(gr), oczek = await F("EL.Atak.zaDuzoCelow", { ile: 3, limit: 2 });
  R.ok("3 cele przy Zamachu: okno ostrzega", o3.uwaga.includes(oczek), { uwaga: o3.uwaga, oczek });
  await anuluj(gr);
});

await krok("Młyn: atak na 2 cele z listy akcji", async () => {
  await czysc(); await wyposaz(G, { atuty: ["Młyn"], bron: ["Miecz"] });
  const lista = await listaAkcji(gr, G, [["Akcje", "Młyn"]]);
  R.ok("Młyn jest w kolumnie „Akcje”", (lista["Akcje"] ?? []).includes("Młyn"), lista);
  await cel(gr, W, WB); await uzyj(gr, G, "Akcje", "Młyn");
  const o = await okno(gr);
  R.ok("okno ataku Młynem nie ostrzega przy 2 celach", !/celów/.test(o.uwaga), o.uwaga);
  await kosci(gr, [6]);
  const k = await zatwierdz(gr, G);
  R.ok("karta ataku Młynem z 2 celami", k.k.atak?.cele?.length === 2, k.k.atak?.cele?.map(c => c.nazwa));
  await obron(mg, k.id, 0, "brak"); await obron(mg, k.id, 1, "brak");
  const c = (await kartaId(mg, k.id)).k.atak.cele;
  R.ok("oba cele obronione osobno", c.every(x => x.obrona), c.map(x => !!x.obrona));
  await cel(gr, W, WB, WC); await uzyj(gr, G, "Akcje", "Młyn");
  const o3 = await okno(gr), oczek = await F("EL.Atak.zaDuzoCelow", { ile: 3, limit: 2 });
  R.ok("Młyn na 3 cele: okno ostrzega", o3.uwaga.includes(oczek), { uwaga: o3.uwaga, oczek });
  await anuluj(gr);
});

/* ---------- pamięć walki ---------- */

await krok("pamięć walki: Rzemiosło: Miecznik (pierwsze trafienie w walce)", async () => {
  await czysc(); await wyposaz(G, { atuty: ["Rzemiosło: Miecznik"], bron: ["Miecz"] });
  await sytuacja(G, "Rzemiosło: Miecznik");
  await az(() => gr.evaluate(n => game.actors.getName(n).items.getName("Rzemiosło: Miecznik").system.sytuacja, G));
  const pt = await L("EL.Pamiec.pierwszeTrafienie");
  await walka(); await cel(gr, W);
  await atak(gr, G, "Miecz"); const o1 = await okno(gr);
  R.ok("w walce okno ataku ma „Pierwsze trafienie w walce”", !!wiersz(o1, pt), o1.wiersze.map(x => x.nazwa));
  await kosci(gr, [6]); const k = await zatwierdz(gr, G);
  await obron(mg, k.id, 0, "brak"); await zadaj(k.id);
  R.ok("premia doliczona do obrażeń karty", (k.k.atak?.efekty?.premiaPierwszego ?? 0) === 1, k.k.atak?.efekty);
  await czekaj(800); await atak(gr, G, "Miecz"); const o2 = await okno(gr);
  R.ok("po zadaniu obrażeń pozycja znika", !wiersz(o2, pt), o2.wiersze.map(x => x.nazwa));
  await anuluj(gr);
  await walka(); await atak(gr, G, "Miecz"); const o3 = await okno(gr);
  R.ok("w nowej walce pozycja wraca", !!wiersz(o3, pt), o3.wiersze.map(x => x.nazwa));
  await anuluj(gr);
});

await krok("pamięć walki: Zaszczytne Blizny: Krwawa Dziura", async () => {
  await czysc(); await wyposaz(W, { atuty: ["Zaszczytne Blizny: Krwawa Dziura"] });
  await walka();
  const przed = await ileWiad(mg);
  await mg.evaluate(n => game.actors.getName(n).toggleStatusEffect("krwawienie"), W); await czekaj(1200);
  const s1 = await sys(mg, W), czat = (await wiadOd(mg, przed)).map(m => m.t).join(" | ");
  R.ok("pierwsze Krwawienie w walce przepada", s1.krwawienie === 0, s1.krwawienie);
  R.ok("czat: „… Krwawienie przepada (Zaszczytne Blizny: Krwawa Dziura)”", /przepada/.test(czat) && /Krwawa Dziura/.test(czat), czat.slice(0, 300));
  await mg.evaluate(n => game.actors.getName(n).toggleStatusEffect("krwawienie"), W);
  R.ok("drugie Krwawienie się nakłada", await az(async () => (await sys(mg, W)).krwawienie === 1), (await sys(mg, W)).krwawienie);
  await czysc(); await walka();
  await mg.evaluate(n => game.actors.getName(n).toggleStatusEffect("krwawienie"), W); await czekaj(1200);
  R.ok("w nowej walce pierwsze Krwawienie znów przepada", (await sys(mg, W)).krwawienie === 0, (await sys(mg, W)).krwawienie);
});

await krok("pamięć walki: Rozpruwanie (drugie trafienie w turze)", async () => {
  await czysc(); await wyposaz(G, { atuty: ["Rozpruwanie"], bron: ["Miecz"] }); await wyposaz(W);
  R.ok("walka: tura Gracza", (await walka())[1] === G);
  await cel(gr, W);
  const trafienie = async () => { await kosci(gr, [6]); await atak(gr, G, "Miecz"); const k = await zatwierdz(gr, G); await obron(mg, k.id, 0, "brak"); await zadaj(k.id); await czekaj(800); return k; };
  await trafienie();
  const k1 = (await sys(mg, W)).krwawienie, przed = await ileWiad(mg);
  await trafienie();
  const k2 = await az(async () => { const s = await sys(mg, W); return s.krwawienie > k1 && s.krwawienie; }) || (await sys(mg, W)).krwawienie;
  const czat = (await wiadOd(mg, przed)).map(m => m.t).join(" | ");
  R.ok("drugie „Zadaj obrażenia” w tej turze nakłada Krwawienie", k2 === k1 + 1, { k1, k2 });
  R.ok("czat: „drugie trafienie w tej turze, … zaczyna Krwawić”", /drugie trafienie w tej turze/.test(czat), czat.slice(0, 300));
});

await krok("pamięć walki: Tysiąc Cięć (+1 za kolejne trafienie)", async () => {
  await czysc(); await wyposaz(G, { atuty: ["Tysiąc Cięć"], bron: ["Miecz"] }); await wyposaz(W);
  await walka(); await cel(gr, W);
  const nazwaObr = await L("EL.Atut.skrypty.tysiacCiecObrazenia"), intu = await L("EL.Atrybut.intuicja");
  const raz = async () => {
    await uzyj(gr, G, "Akcje", "Tysiąc Cięć");
    // Koszt „akcja Ataku bądź Ataku Okazyjnego”: okno wyboru Akcja / Reakcja.
    if (await gr.locator(".application.dialog:not(.eleora-okno-testu) button[data-action=akcja]").count()) await gr.locator(".application.dialog button[data-action=akcja]").last().click();
    return okno(gr);
  };
  const o1 = await raz();
  const wi = wiersz(o1, intu, /Tysiąc Cięć/), wo = wiersz(o1, nazwaObr);
  R.ok("okno ataku: Intuicja z Tysiąca Cięć i pozycja obrażeń", !!wi && !!wo && wi.v === "2", o1.wiersze);
  R.ok("pierwszy Tysiąc Cięć: +0 za wcześniejsze trafienia", /\+0/.test(wo?.opis ?? ""), wo);
  await kosci(gr, [6]); const k1 = await zatwierdz(gr, G);
  R.ok("obrażenia broni 0 (zerujBron)", !!k1.k.atak?.efekty?.zerujBron, k1.k.atak?.efekty);
  await obron(mg, k1.id, 0, "brak"); await zadaj(k1.id); await czekaj(800);
  const o2 = await raz(), wo2 = wiersz(o2, nazwaObr);
  R.ok("drugi Tysiąc Cięć w ten sam cel: +1 obrażenie", /\+1/.test(wo2?.opis ?? ""), wo2);
  await kosci(gr, [6]); const k2 = await zatwierdz(gr, G);
  R.ok("karta drugiego ataku: premia obrażeń 1", k2.k.atak?.efekty?.premiaObrazen === 1, k2.k.atak?.efekty);
});

/* ---------- inny wynik ataku ---------- */

await krok("Przytłaczająca Siła: chybienie zadaje Obuchowe", async () => {
  await czysc(); await wyposaz(G, { atuty: ["Przytłaczająca Siła"], bron: ["Miecz"] }); await wyposaz(W);
  await cel(gr, W); await atak(gr, G, "Miecz");
  const o = await okno(gr), w = wiersz(o, "Przytłaczająca Siła");
  R.ok("okno ataku ma pozycję Przytłaczającej Siły (przy chybieniu 2 Obuchowych)", !!w && /2 Obuchowych/.test(w.opis), w ?? o.wiersze);
  await kosci(gr, [1]); const k = await zatwierdz(gr, G);
  await obron(mg, k.id, 0, "obrona", [6]);
  const wy = await wynik(mg, k.id);
  R.ok("chybiony atak ma obrażenia Obuchowe na karcie", wy && !wy.trafienie && wy.pudlo && wy.obrazenia[0]?.wynik === 2, wy);
  R.ok("karta ma „Zadaj obrażenia” przy chybieniu", await li(mg, k.id).locator('[data-akcja=obrazenia][data-cel="0"]').count() >= 1, (await kartaId(mg, k.id)).html.slice(0, 300));
  await zadaj(k.id);
  R.ok("cel dostaje 2 Obuchowe", await az(async () => (await sys(mg, W)).obu === 2), await sys(mg, W));
  await li(mg, k.id).screenshot({ path: OUT + "101-przytlaczajaca.png" }).catch(() => {});
});

await krok("Dwa Sztychy: obrażenia z samych Przebić", async () => {
  await czysc(); await wyposaz(G, { atuty: ["Dwa Sztychy"], bron: ["Miecz"] }); await wyposaz(W);
  const lista = await listaAkcji(gr, G, [["Akcje", "Dwa Sztychy"], ["Darmowe", "Dwa Sztychy: drugi sztych"]]);
  R.ok("Dwa Sztychy w „Akcje”, drugi sztych w „Darmowe”", (lista["Akcje"] ?? []).includes("Dwa Sztychy") && (lista["Darmowe"] ?? []).includes("Dwa Sztychy: drugi sztych"), lista);
  await cel(gr, W);
  for (const [kol, nazwa] of [["Akcje", "Dwa Sztychy"], ["Darmowe", "Dwa Sztychy: drugi sztych"]]) {
    await czysc(); await cel(gr, W);
    await uzyj(gr, G, kol, nazwa);
    const o = await okno(gr), w = wiersz(o, nazwa);
    R.ok(`${nazwa}: pozycja „obrażenia broni 0, zostają Przebicia”`, !!w && /zostają Przebicia/.test(w.opis), w ?? o.wiersze);
    await kosci(gr, [6]); const k = await zatwierdz(gr, G);
    await obron(mg, k.id, 0, "brak");
    const wy = await wynik(mg, k.id);
    R.ok(`${nazwa}: obrażenia = Przebicia (cel bez Pancerza)`, wy?.trafienie && wy.obrazenia[0]?.wynik === wy.przebicie, wy);
    if (kol === "Darmowe") R.ok("drugi sztych nie zużywa Akcji", (await sys(gr, G)).A === 2, await sys(gr, G));
  }
});

await krok("Rozpoznanie Gruntu: bez obrażeń broni, Celowanie +1, bez Celowania w ataku", async () => {
  await czysc(); await wyposaz(G, { atuty: ["Rozpoznanie gruntu"], bron: ["Miecz"] }); await wyposaz(W);
  const lista = await listaAkcji(gr, G, [["Akcje", "Rozpoznanie Gruntu"]]);
  R.ok("Rozpoznanie Gruntu w kolumnie „Akcje”", (lista["Akcje"] ?? []).includes("Rozpoznanie Gruntu"), lista);
  await cel(gr, W); await uzyj(gr, G, "Akcje", "Rozpoznanie Gruntu");
  const nazwa = await L("EL.Atut.skrypty.rozpoznanieGruntuWiersz");
  const o = await okno(gr);
  R.ok("okno ataku: „Rozpoznanie Gruntu: bez obrażeń broni”", !!wiersz(o, nazwa), o.wiersze.map(x => x.nazwa));
  await kosci(gr, [6]); const k = await zatwierdz(gr, G);
  await obron(mg, k.id, 0, "brak");
  const wy = await wynik(gr, k.id);
  R.ok("trafienie: obrażenia = Przebicia, Celowanie po trafieniu", wy?.trafienie && wy.obrazenia[0]?.wynik === wy.przebicie && wy.celowanie, wy);
  const btn = li(gr, k.id).locator("button[data-akcja=celowanie]");
  R.ok("karta ma przycisk „Celowanie +1”", await az(async () => await btn.count() >= 1) && (await btn.first().innerText()).includes("Celowanie +1"));
  await btn.first().evaluate(e => e.click());
  const c = await az(async () => { const s = await sys(gr, G); return s.cele.find(x => x.nazwa === W && x.poziom >= 1); });
  R.ok("atakujący ma Celowanie 1 na trafionym", !!c, (await sys(gr, G)).cele);
  const cw = await L("EL.Walka.celowanie");
  await atak(gr, G, "Miecz"); const o2 = await okno(gr);
  R.ok("zwykły atak liczy to Celowanie", !!wiersz(o2, cw), o2.wiersze.map(x => x.nazwa)); await anuluj(gr);
  await uzyj(gr, G, "Akcje", "Rozpoznanie Gruntu"); const o3 = await okno(gr);
  R.ok("Rozpoznanie Gruntu pomija Celowanie", !wiersz(o3, cw), o3.wiersze.map(x => x.nazwa)); await anuluj(gr);
});

await krok("Postawa Róży: Nałóż na siebie podnosi Pancerz do Krzepy", async () => {
  await czysc(); await wyposaz(G, { atuty: ["Postawa Róży"] });
  const s0 = await sys(gr, G), przed = await ileWiad(gr);
  await uzyj(gr, G, "Akcje", "Postawa Róży");
  const msg = await az(async () => (await wiadOd(gr, przed)).find(m => /Postawa Róży/.test(m.t)));
  R.ok("karta Postawy Róży w czacie", !!msg, (await wiadOd(gr, przed)).map(m => m.t.slice(0, 80)));
  const btn = ramka(gr, msg.id, "Nałóż na siebie");
  await az(async () => await btn.count() >= 1); await btn.first().click();
  const s1 = await az(async () => { const s = await sys(gr, G); return s.efekty.length && s; }) || await sys(gr, G);
  R.ok("Pancerz = Krzepa (3) po nałożeniu", s0.pancerz === 0 && s1.pancerz === 3, { przed: s0.pancerz, po: s1.pancerz });
  R.ok("efekt trwa do początku następnej tury używającego", s1.efekty[0]?.koniec === "nastepnaTuraUzywajacego", s1.efekty);
});

/* ---------- preparaty ---------- */

await krok("Podpalona Broń: reakcja, wybór oliwy, pozycja w ataku, opis na trafionym", async () => {
  await czysc(); await wyposaz(G, { atuty: ["Podpalona Broń"], bron: ["Miecz"], receptury: ["Ognista Oliwa", "Oleum"] }); await wyposaz(W);
  const lista = await listaAkcji(gr, G, [["Reakcje", "Podpalona Broń"]]);
  R.ok("Podpalona Broń w kolumnie „Reakcje”", (lista["Reakcje"] ?? []).includes("Podpalona Broń"), lista);
  await uzyj(gr, G, "Reakcje", "Podpalona Broń");
  const d = gr.locator(".application.dialog:has(select[name=receptura])").last(); await d.waitFor();
  await d.locator("select[name=receptura]").selectOption({ label: "Ognista Oliwa" }); await d.locator("button[data-action=ok]").click();
  const s = await az(async () => { const s = await sys(gr, G); return s.efekty.find(e => e.n === "Podpalona Broń: Ognista Oliwa") && s; }) || await sys(gr, G);
  R.ok("na karcie efekt „Podpalona Broń: Ognista Oliwa”, Reakcja zużyta", s.efekty.some(e => e.n === "Podpalona Broń: Ognista Oliwa") && s.R === 0, s);
  await cel(gr, W); await atak(gr, G, "Miecz");
  const o = await okno(gr), w = wiersz(o, "Ognista Oliwa");
  R.ok("okno ataku: zaznaczona pozycja „Ognista Oliwa” (efekt na trafionym)", w?.akt && /Podpalona Broń/.test(w.opis), w ?? o.wiersze);
  await kosci(gr, [6]); const k = await zatwierdz(gr, G);
  await obron(mg, k.id, 0, "brak");
  const prep = await az(async () => (await li(gr, k.id).locator("p.preparat").allInnerTexts()).join(" | "));
  R.ok("karta ataku pokazuje opis oliwy na trafionym", /Ognista Oliwa/.test(prep || ""), prep);
  await li(gr, k.id).screenshot({ path: OUT + "101-podpalona.png" }).catch(() => {});
});

await krok("Tatuaż Mazari: Salamandra: każdy cel, na atakującym, bez obrażeń od Podpalenia", async () => {
  await czysc(); await wyposaz(G, { atuty: ["Tatuaż Mazari: Salamandra"], bron: ["Miecz"], receptury: ["Ognista Oliwa"] }); await wyposaz(W, { bron: ["Miecz"] });
  const lista = await listaAkcji(gr, G, [["Akcje", "Tatuaż Mazari: Salamandra"]]);
  R.ok("Salamandra w kolumnie „Akcje”", (lista["Akcje"] ?? []).includes("Tatuaż Mazari: Salamandra"), lista);
  await uzyj(gr, G, "Akcje", "Tatuaż Mazari: Salamandra");
  const s = await az(async () => { const s = await sys(gr, G); return s.efekty.find(e => e.n === "Tatuaż Mazari: Salamandra: Ognista Oliwa") && s; }) || await sys(gr, G);
  R.ok("efekt Salamandry z oliwą na karcie, Akcja zużyta", s.efekty.some(e => /Salamandra: Ognista Oliwa/.test(e.n)) && s.A === 1, s);
  await cel(gr, W); await atak(gr, G, "Miecz");
  const o = await okno(gr), w = wiersz(o, "Ognista Oliwa");
  R.ok("okno ataku: pozycja oliwy „na każdym celu ataku”", w?.akt && /każdym celu/.test(w.opis), w ?? o.wiersze);
  await kosci(gr, [1]); const k = await zatwierdz(gr, G);
  await obron(mg, k.id, 0, "obrona", [6]);
  const wy = await wynik(gr, k.id);
  const prep = await az(async () => (await li(gr, k.id).locator("p.preparat").allInnerTexts()).join(" | "));
  R.ok("chybiony cel też ma opis oliwy (Salamandra: każdy cel)", wy && !wy.trafienie && /Ognista Oliwa/.test(prep || ""), { wy, prep });
  // Atak na postać z Salamandrą: opis oliwy na atakującym po obronie.
  // czysc() usuwa efekty, w tym efekt Salamandry, więc Gracz używa jej jeszcze raz przed atakiem Wroga.
  await czysc();
  await uzyj(gr, G, "Akcje", "Tatuaż Mazari: Salamandra");
  await az(async () => (await sys(gr, G)).efekty.some(e => /Salamandra: Ognista Oliwa/.test(e.n)));
  await cel(mg, G); await kosci(mg, [6]);
  await atak(mg, W, "Miecz"); const k2 = await zatwierdz(mg, W);
  const przed = await ileWiad(gr);
  await obron(gr, k2.id, 0, "brak");
  const m = await az(async () => (await wiadOd(gr, przed)).find(x => /Tatuaż Mazari: Salamandra: Ognista Oliwa/.test(x.t)), 6000);
  R.ok("po obronie czat pokazuje oliwę na atakującym", !!m, (await wiadOd(gr, przed)).map(x => x.t.slice(0, 100)));
  // Podpalenie na koniec tury: bez obrażeń, ale rośnie.
  await czysc();
  await uzyj(gr, G, "Akcje", "Tatuaż Mazari: Salamandra"); await az(async () => (await sys(gr, G)).efekty.length);
  const ust = await mg.evaluate(T => game.settings.get(T, "stanyNaKoniecTury"), T);
  await mg.evaluate(T => game.settings.set(T, "stanyNaKoniecTury", true), T);
  try {
    await walka(); await stan(G, "podpalenie", true); await az(async () => (await sys(mg, G)).podpalenie === 1);
    const h0 = await sys(mg, G); await tura(); await czekaj(800);
    const h1 = await sys(mg, G);
    R.ok("z Salamandrą Podpalenie na koniec tury nie zadaje obrażeń", h1.fiz === h0.fiz, { przed: h0.fiz, po: h1.fiz });
    R.ok("Podpalenie dalej rośnie (1 → 2)", h1.podpalenie === 2, h1.podpalenie);
  } finally { await mg.evaluate(([T, u]) => game.settings.set(T, "stanyNaKoniecTury", u), [T, ust]); }
});

await krok("Tatuaż Mazari: Ropucha: trucizna na atakującym tylko po trafieniu", async () => {
  await czysc(); await wyposaz(G, { atuty: ["Tatuaż Mazari: Ropucha"], receptury: ["Głupik"] }); await wyposaz(W, { bron: ["Miecz"] });
  const lista = await listaAkcji(gr, G, [["Akcje", "Tatuaż Mazari: Ropucha"]]);
  R.ok("Ropucha w kolumnie „Akcje”", (lista["Akcje"] ?? []).includes("Tatuaż Mazari: Ropucha"), lista);
  await uzyj(gr, G, "Akcje", "Tatuaż Mazari: Ropucha");
  R.ok("efekt „Tatuaż Mazari: Ropucha: Głupik” na karcie", await az(async () => (await sys(gr, G)).efekty.some(e => e.n === "Tatuaż Mazari: Ropucha: Głupik")), (await sys(gr, G)).efekty);
  const atakNaG = async (km, kg, reakcja) => {
    await cel(mg, G); await kosci(mg, km); await atak(mg, W, "Miecz"); const k = await zatwierdz(mg, W);
    const przed = await ileWiad(gr); await obron(gr, k.id, 0, reakcja, kg); await czekaj(1500);
    return (await wiadOd(gr, przed)).find(x => /Tatuaż Mazari: Ropucha: Głupik/.test(x.t));
  };
  const chyb = await atakNaG([1], [6], "obrona");
  R.ok("chybienie: bez wiadomości Ropuchy", !chyb, chyb?.t);
  const traf = await atakNaG([6], null, "brak");
  R.ok("trafienie: czat pokazuje truciznę na atakującym", !!traf, traf?.t);
  R.ok("wiadomość mówi o ugryzieniu (warunek)", traf && traf.t.includes(await L("EL.Preparat.ugryzienie")), traf?.t);
});

await krok("Wychowanek Akademii: Akademia Techniczna w Krygu (broń palna)", async () => {
  await czysc(); await wyposaz(G, { atuty: ["Wychowanek Akademii: Akademia Techniczna w Krygu"], bron: ["Półhak", "Miecz"] });
  await cel(gr, W);
  await atak(gr, G, "Półhak"); const o1 = await okno(gr), w1 = wiersz(o1, "Wychowanek Akademii: Akademia Techniczna w Krygu");
  R.ok("atak Półhakiem: pozycja +1 obrażenia", !!w1 && /1/.test(w1.opis), w1 ?? o1.wiersze); await anuluj(gr);
  await atak(gr, G, "Miecz"); const o2 = await okno(gr);
  R.ok("atak Mieczem: bez tej pozycji", !wiersz(o2, "Wychowanek Akademii: Akademia Techniczna w Krygu"), o2.wiersze.map(x => x.nazwa)); await anuluj(gr);
});

await krok("Nieruchomy Cel: pozycja zaznaczona przy Unieruchomionym celu", async () => {
  await czysc(); await wyposaz(G, { atuty: ["Nieruchomy Cel"], bron: ["Miecz"] }); await wyposaz(W);
  await cel(gr, W);
  await atak(gr, G, "Miecz"); const o1 = await okno(gr), w1 = wiersz(o1, "Nieruchomy Cel");
  R.ok("cel bez stanu: Nieruchomy Cel do zaznaczenia", !!w1 && !w1.akt, w1 ?? o1.wiersze); await anuluj(gr);
  await stan(W, "unieruchomienie", true); await czekaj(600);
  await atak(gr, G, "Miecz"); const o2 = await okno(gr), w2 = wiersz(o2, "Nieruchomy Cel");
  R.ok("cel Unieruchomiony: Nieruchomy Cel już zaznaczony (+1 obrażenie)", w2?.akt, w2 ?? o2.wiersze); await anuluj(gr);
});

/* ---------- magia ---------- */

await krok("okno zaklęcia: atuty magiczne zmieniają pulę i Trudność", async () => {
  await czysc();
  await wyposaz(M, { atuty: ["Siła Mgły", "Specjalizacja Magiczna", "To mój czar…", "Prawdziwa Siła", "Uświęcony", "Nerwy na wodzy", "Nieokiełznana Emocja", "Czysty Umysł"],
    inne: [{ name: "T8A Iskra", type: "zaklecie", system: { poziom: 1, trudnosc: 2 } }] });
  await mg.evaluate(n => game.actors.getName(n).update({ "system.magia.atrybut": "wola", "system.magia.inkantacja": null }), M).catch(() => {});
  const rzuc = async (wlacz, kostki) => {
    await zaklecie(gr, M, "T8A Iskra");
    const o = await okno(gr);
    for (const w of o.wiersze.filter(w => w.opis && /^Trudność [−+]\d/.test(w.opis))) await przelacz(gr, w.i, w.nazwa === wlacz);
    const t0 = Number(o.trudnosc);
    await kosci(gr, kostki); const k = await zatwierdz(gr, M);
    return { t0, t: k.k.trudnosc, o };
  };
  await zaklecie(gr, M, "T8A Iskra");
  const o = await okno(gr);
  for (const [nazwa, v] of [["Siła Mgły", 2], ["Specjalizacja Magiczna", 1], ["To mój czar…", 2], ["Prawdziwa Siła", 3], ["Czysty Umysł", 1]]) {
    const w = wiersz(o, nazwa, /^(?!Trudność)/) ?? wiersz(o, nazwa);
    if (!w) { R.ok(`okno zaklęcia: pozycja ${nazwa}`, false, o.wiersze); continue; }
    const s0 = await przelacz(gr, w.i, false), s1 = await przelacz(gr, w.i, true);
    R.ok(`okno zaklęcia: ${nazwa} do zaznaczenia, zmienia pulę o ${v}`, !w.akt && s1 - s0 === v, { w, s0, s1 });
  }
  const tr = o.wiersze.filter(w => /^Trudność [−+]\d/.test(w.opis)).map(w => `${w.nazwa}: ${w.opis}`);
  R.ok("pozycje Trudności: Uświęcony i Nerwy na wodzy „Trudność −1”, Nieokiełznana Emocja „Trudność +1”",
    ["Uświęcony: Trudność −1", "Nerwy na wodzy: Trudność −1", "Nieokiełznana Emocja: Trudność +1"].every(x => tr.includes(x)), tr);
  await gr.locator(".eleora-okno-testu").last().screenshot({ path: OUT + "101-zaklecie.png" }).catch(() => {});
  await anuluj(gr);
  const u = await rzuc("Uświęcony", [6]);
  R.ok(`Uświęcony zaznaczony: Trudność rzutu ${u.t0} → ${Math.max(1, u.t0 - 1)}`, u.t === Math.max(1, u.t0 - 1), u.t);
  await czysc();
  const e = await rzuc("Nieokiełznana Emocja", [6]);
  R.ok(`Nieokiełznana Emocja zaznaczona: Trudność rzutu ${e.t0} → ${e.t0 + 1}`, e.t === e.t0 + 1, e.t);
});

await krok("Czysty Umysł i Charyzmatyczna Obrona w oknach ataku i obrony", async () => {
  await czysc(); await wyposaz(M, { atuty: ["Czysty Umysł", "Charyzmatyczna Obrona"] });
  await mg.evaluate(n => game.actors.getName(n).update({ "system.atrybuty.charyzma.wartosc": 3 }), M);
  await atak(gr, M, null); const o1 = await okno(gr), w1 = wiersz(o1, "Czysty Umysł");
  R.ok("okno ataku: Czysty Umysł +1 do zaznaczenia", !!w1 && !w1.akt && w1.v === "1", w1 ?? o1.wiersze); await anuluj(gr);
  const przed = await ileWiad(gr);
  await naKarcie(gr, M, "[data-akcja=zaslona]");
  const czat = await az(async () => (await wiadOd(gr, przed)).map(m => m.t).find(t => /Charyzm/.test(t)));
  R.ok("po Zasłonie czat dopisuje, że obrona może policzyć Charyzmę", !!czat, (await wiadOd(gr, przed)).map(m => m.t));
  await naKarcie(gr, M, "[data-akcja=rzutObrony][data-reakcja=obrona]");
  const o2 = await okno(gr), co = wiersz(o2, "Charyzmatyczna Obrona"), cu = wiersz(o2, "Czysty Umysł");
  R.ok("okno obrony: Czysty Umysł +1 do zaznaczenia", !!cu && !cu.akt, cu ?? o2.wiersze);
  R.ok("Charyzma 3 bez tarczy: Charyzmatyczna Obrona zaznaczona, +2 (3 − 1)", co?.akt && co.v === "2", co ?? o2.wiersze);
  await anuluj(gr);
  await mg.evaluate(n => game.actors.getName(n).update({ "system.atrybuty.charyzma.wartosc": 1 }), M); await czekaj(500);
  await naKarcie(gr, M, "[data-akcja=rzutObrony][data-reakcja=obrona]");
  const o3 = await okno(gr), co3 = wiersz(o3, "Charyzmatyczna Obrona");
  R.ok("Charyzma 1: pozycja niezaznaczona (nie daje więcej niż 1)", !!co3 && !co3.akt, co3 ?? o3.wiersze);
  await anuluj(gr);
  await mg.evaluate(n => game.actors.getName(n).update({ "system.atrybuty.charyzma.wartosc": 2, "system.zaslona.uzyta": false }), M);
  await naKarcie(gr, M, "[data-akcja=rzutObrony][data-reakcja=obrona]");
  const o4 = await okno(gr);
  R.ok("bez Zasłony nie ma pozycji Charyzmatycznej Obrony", !wiersz(o4, "Charyzmatyczna Obrona"), o4.wiersze.map(x => x.nazwa));
  await anuluj(gr);
});

await krok("reakcje i darmowe działania atutów magicznych", async () => {
  await czysc();
  await wyposaz(M, { atuty: ["Kontrczarowanie", "Pięść Bryzara", "Przyjazny Splot", "Wyłączenie", "Furia", "Potępiony Cel", "Magiczny Strzelec", "Kontrola Łańcucha"] });
  const l = await listaAkcji(gr, M, [["Reakcje", "Kontrczarowanie"], ["Reakcje", "Wyłączenie"], ["Darmowe", "Furia"], ["Darmowe", "Kontrola Łańcucha"]]);
  R.ok("Reakcje: Kontrczarowanie, Uderzenie, Oplecenie, Wyłączenie", ["Kontrczarowanie", "Uderzenie", "Oplecenie", "Wyłączenie"].every(x => (l["Reakcje"] ?? []).includes(x)), l["Reakcje"]);
  R.ok("Darmowe: Furia, Potępiony Cel, Magiczny Strzelec, Kontrola Łańcucha", ["Furia", "Potępiony Cel", "Magiczny Strzelec", "Kontrola Łańcucha"].every(x => (l["Darmowe"] ?? []).includes(x)), l["Darmowe"]);
  const a = await arkusz(gr, M); await a.locator("[data-action=zakladka][data-zakladka=bitwa]").click();
  await a.locator("section.ramka.zdolnosci").screenshot({ path: OUT + "101-magia-lista.png" }).catch(() => {});
  let przed = await ileWiad(gr);
  await uzyj(gr, M, "Darmowe", "Kontrola Łańcucha");
  const m1 = await az(async () => (await wiadOd(gr, przed)).find(x => /Kontrola Łańcucha/.test(x.t)));
  const s1 = await sys(gr, M);
  R.ok("Kontrola Łańcucha: wpis w czacie, Reakcja i Akcje bez zmian", !!m1 && s1.R === 1 && s1.A === 2, { s1, m: m1?.t });
  przed = await ileWiad(gr);
  await uzyj(gr, M, "Reakcje", "Kontrczarowanie");
  const m2 = await az(async () => (await wiadOd(gr, przed)).find(x => /Kontrczarowanie/.test(x.t)));
  const s2 = await az(async () => { const s = await sys(gr, M); return s.R === 0 && s; }) || await sys(gr, M);
  R.ok("Kontrczarowanie: karta w czacie i zużyta Reakcja", !!m2 && s2.R === 0, { s2, m: m2?.t });
  await a.locator("[data-action=close]").first().click();
});

await czysc();
R.ok("bez błędów w konsoli", ![...mg.bledy, ...gr.bledy].length, [...mg.bledy, ...gr.bledy].slice(0, 8));
R.podsumuj(); await b.close(); process.exit(0);
