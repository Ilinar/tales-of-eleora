// Kompendia systemu i modułu z treścią: wczytanie, liczby, foldery, obrazki, arkusze; ekwipunek ze strony na karcie
// i przełącznik „Noszony”; listy po „+” na kartach BN-a i bestii; „Zapisz do pliku dla Podręcznika”; efekt rosnący
// ze Wzmocnieniami zaklęcia; kontrast nowych elementów w ciemnym i jasnym motywie.
// Uruchomienie: node 108-kompendia.mjs [wyrażenie wybierające kroki po nazwie]. Bez Bestiariusza i Arkanów
// (zmienna POMIN zmienia listę pomijanych kompendiów, domyślnie „bestiariusz,arkana”).
import fs from "node:fs";
import { przegladarka, zaloguj, Raport, kosci, arkusz, OUT, czekaj, az, eq, karta, kartaId, rzut, li, motyw, T, MOD } from "./pom.mjs";
const R = new Raport(), b = await przegladarka(), mg = await zaloguj(b, "Gamemaster");
const TYLKO = process.argv[2];
const krok = async (n, f) => {
  if (TYLKO && !new RegExp(TYLKO).test(n)) return; console.log(`— ${n}`);
  try { await f(); } catch (e) { R.ok(n, false, String(e.message).replace(/\u001b\[\d+m/g, "").slice(0, 500)); await mg.screenshot({ path: OUT + `108-${n.replace(/[^\p{L}\d]+/gu, "_")}.png` }).catch(() => {}); }
};
const P = "T8K ", EK = P + "Ekwipunek", BN = P + "BN", BE = P + "Bestia", MAG = P + "Mag";
const POMIN = (process.env.POMIN ?? "bestiariusz,arkana").split(",").map(s => s.trim()).filter(Boolean);
const PAKIETY = ["tales-of-eleora", "tales-of-eleora-core"];
/** Liczby z docs/POSTEPY.md, część „Kompendia” (archetypy 11 + 56 typów, plemiona 9 + 3 stany). */
const OCZEKIWANE = { archetypy: 67, plemiona: 12, atuty: 484, bron: 65, pancerze: 14, przedmioty: 76, receptury: 108, okrzyki: 13, zaklecia: 0 };
/** Liczba plików w content/ (dla kompendiów, których POSTEPY nie liczy). */
const Z_TRESCI = { akcje: 22, zasady: 3 };
const FOLDER_RODZAJU = { plemienna: "Cechy plemienne", pozytywna: "Cechy pozytywne", negatywna: "Cechy negatywne", uzytkowa: "Zdolności ogólne", bojowa: "Zdolności bojowe", magiczna: "Zdolności magiczne" };
const FOLDER_RECEPTURY = { mikstura: "Mikstury", masc: "Maści", oliwa: "Oliwy", trucizna: "Trucizny", pyl: "Pyły", zastrzyk: "Zastrzyki", petarda: "Petardy", raca: "Race", inne: "Inne" };

/** Dokument z kompendium modułu albo systemu jako dane do createEmbeddedDocuments (jak przeciągnięcie). */
const zPacka = (p, pack, nazwa) => p.evaluate(async ([pack, nazwa]) => {
  const k = game.packs.get(`tales-of-eleora-core.${pack}`) ?? game.packs.get(`tales-of-eleora.${pack}`); if (!k) return null;
  const i = (await k.getIndex()).find(x => x.name === nazwa); return i ? game.items.fromCompendium(await k.getDocument(i._id)) : null;
}, [pack, nazwa]);
const dodajObiekty = (p, aktor, lista) => p.evaluate(async ([n, l]) => { await game.actors.getName(n).createEmbeddedDocuments("Item", l); }, [aktor, lista]);
const nazwyNaKarcie = (l, sel) => l.locator(sel).evaluateAll(e => e.map(x => x.textContent.replace(/\s+/g, " ").trim()));
const zamknijOkna = p => p.evaluate(async () => { for (const a of [...foundry.applications.instances.values()]) if (a.hasFrame && a.rendered && !(a instanceof foundry.applications.sidebar?.Sidebar)) await a.close().catch(() => {}); });
const bezBledow = (p, od) => p.bledy.slice(od);

// ---------- Pomiar kontrastu (jak w 75-wyglad.mjs) ----------
const mierz = l => l.evaluate(root => {
  const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); const rgb = c => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); const d = ctx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const nad = (a, b) => a.slice(0, 3).map((v, i) => v * a[3] + b[i] * (1 - a[3])); const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const tlo = e => { const w = []; for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); const g = s.backgroundSize === "auto" && s.backgroundImage.match(/^linear-gradient\([^)]*?(rgba?\([^)]+\))/); if (g) w.push(rgb(g[1])); const c = rgb(s.backgroundColor); if (c[3]) w.push(c); if (c[3] > .99) break; } return w.reverse().reduce((a, c) => nad(c, a), [20, 20, 25]); };
  const zle = [], uciete = [];
  for (const e of root.querySelectorAll("*")) { if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue; const pole = e.matches("input:not([type=checkbox],[type=radio],[type=range]),select"); const t = pole ? e.value : [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(""); if (!t || e.matches("option,.fa-solid")) continue;
    const s = getComputedStyle(e), b = tlo(e), f = nad(rgb(s.color), b), [x, y] = [lum(f), lum(b)].sort((a, b) => b - a), k = (x + .05) / (y + .05); if (k < 3.5 && !e.closest("[disabled],.nieaktywny")) zle.push([t.slice(0, 30), +k.toFixed(1), e.className || e.tagName]);
    if (e.scrollWidth > e.clientWidth + 2 && s.overflowX !== "visible" && e.clientWidth && s.display !== "inline" && !e.matches("input[type=text]")) uciete.push([t.slice(0, 30), e.className || e.tagName]); }
  return { zle: [...new Map(zle.map(x => [x.join(), x])).values()].slice(0, 15), uciete: uciete.slice(0, 10), jasnoscTla: +lum(tlo(root)).toFixed(3) }; });
/** Kontrast ikon (bez tekstu, więc mierz() ich nie widzi): kolor ikony na tle, próg 3:1 jak dla elementów nietekstowych. */
const ikony = (l, sel) => l.evaluate((root, sel) => {
  const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); const rgb = c => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); const d = ctx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const nad = (a, b) => a.slice(0, 3).map((v, i) => v * a[3] + b[i] * (1 - a[3])); const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const tlo = e => { const w = []; for (let x = e; x; x = x.parentElement) { const st = getComputedStyle(x), g = st.backgroundImage.match(/rgba?\([^)]*\)|color\([^)]*\)/)?.[0], c = rgb(g ?? st.backgroundColor); if (c[3]) w.push(c); if (c[3] > .99) break; } return w.reverse().reduce((a, c) => nad(c, a), [20, 20, 25]); };
  return [...root.querySelectorAll(sel)].filter(e => e.checkVisibility()).map(e => { const b = tlo(e), f = nad(rgb(getComputedStyle(e).color), b), [x, y] = [lum(f), lum(b)].sort((a, b) => b - a); return +((x + .05) / (y + .05)).toFixed(1); });
}, sel);

// ---------- Przygotowanie ----------
await mg.evaluate(async P => {
  for (const a of game.actors.filter(a => a.name.startsWith(P))) await a.delete();
  const moje = game.messages.filter(m => (m.speaker?.alias ?? "").startsWith(P)).map(m => m.id); if (moje.length) await ChatMessage.deleteDocuments(moje);
  for (const p of game.packs.filter(p => p.metadata.packageType === "world" && /^t8k-/.test(p.metadata.name))) await p.deleteCompendium();
  const at = v => Object.fromEntries(["sila", "zrecznosc", "krzepa", "wola", "charyzma", "intuicja", "intelekt"].map(k => [k, { wartosc: v, mod: 0 }]));
  const nowy = (name, type, extra = {}) => Actor.create({ name, type, ownership: { default: 0 }, system: { atrybuty: at(3), ...extra }, prototypeToken: { actorLink: type === "postac", name } });
  await nowy(P + "Ekwipunek", "postac"); await nowy(P + "BN", "bn"); await nowy(P + "Bestia", "bestia");
  await nowy(P + "Mag", "postac", { atrybuty: { ...at(3), wola: { wartosc: 5, mod: 0 } }, magia: { atrybut: "wola" } });
}, P);
R.info(`wersje: ${JSON.stringify(await mg.evaluate(() => [game.version, game.system.version, game.modules.get("tales-of-eleora-core")?.version, game.modules.get("tales-of-eleora-core")?.active]))}`);

// ---------- 1. Kompendia przez API ----------
const pakiety = await mg.evaluate(([PAKIETY, POMIN]) => game.packs.filter(p => PAKIETY.includes(p.metadata.packageName) && !POMIN.includes(p.metadata.name))
  .map(p => ({ id: p.collection, nazwa: p.metadata.name, typ: p.documentName, pakiet: p.metadata.packageName })), [PAKIETY, POMIN]);

await krok("kompendia: wczytanie i liczby", async () => {
  R.ok("moduł z treścią zasad jest włączony", await mg.evaluate(() => !!game.modules.get("tales-of-eleora-core")?.active));
  const wynik = [];
  for (const k of pakiety) {
    const w = await mg.evaluate(async id => {
      const p = game.packs.get(id); const indeks = await p.getIndex();
      try { const d = await p.getDocuments(); return { ok: true, ile: d.length, indeks: indeks.size, zle: [...(p.invalidDocumentIds ?? [])].length }; }
      catch (e) { return { ok: false, blad: String(e.message ?? e).slice(0, 300), indeks: indeks.size }; }
    }, k.id);
    wynik.push({ ...k, ...w });
    R.ok(`${k.id}: wszystkie dokumenty wczytują się bez wyjątku`, w.ok && !w.zle && w.ile === w.indeks, w);
    const ocz = OCZEKIWANE[k.nazwa] ?? Z_TRESCI[k.nazwa];
    if (ocz === undefined) R.info(`${k.id}: ${w.ile} pozycji (POSTEPY nie podaje liczby)`);
    else if (ocz !== w.ile) R.info(`RÓŻNICA ${k.id}: jest ${w.ile}, ${OCZEKIWANE[k.nazwa] !== undefined ? "POSTEPY podaje" : "plików w content/"} ${ocz}`);
    else R.info(`${k.id}: ${w.ile} pozycji, zgodnie z ${OCZEKIWANE[k.nazwa] !== undefined ? "POSTEPY" : "content/"}`);
  }
  const brak = [...Object.keys(OCZEKIWANE), ...Object.keys(Z_TRESCI)].filter(n => !pakiety.some(k => k.nazwa === n));
  R.ok("są wszystkie kompendia wymienione w POSTEPY (poza pominiętymi)", !brak.length, brak);
  R.ok("kompendia z treścią nie są puste (poza Zaklęciami)", wynik.filter(w => w.ok && !w.ile && w.nazwa !== "zaklecia").length === 0, wynik.filter(w => !w.ile).map(w => w.id));
});

await krok("kompendia: foldery i podfoldery", async () => {
  const dane = async nazwa => mg.evaluate(async nazwa => {
    const p = game.packs.get(`tales-of-eleora-core.${nazwa}`); if (!p) return null; const d = await p.getDocuments();
    const nazwaF = id => p.folders.get(id)?.name ?? null;
    return { foldery: p.folders.map(f => ({ n: f.name, rodzic: f.folder?.name ?? (typeof f.folder === "string" ? nazwaF(f.folder) : null) })),
      docs: d.map(x => ({ n: x.name, t: x.type, f: nazwaF(x._source.folder), r: x.system?.rodzaj })) };
  }, nazwa);
  const wFolderze = (d, nazwa) => d.docs.find(x => x.n === nazwa)?.f;
  const ile = (d, f) => d.docs.filter(x => x.f === f).length;
  const bron = await dane("bron");
  R.info(`broń: foldery ${JSON.stringify(bron.foldery)}, Niezwykła Broń ${ile(bron, "Niezwykła Broń")}, Artefakty ${ile(bron, "Artefakty")}, bez folderu ${ile(bron, null)}`);
  R.ok("broń: foldery „Niezwykła Broń” i „Artefakty”", ["Niezwykła Broń", "Artefakty"].every(n => bron.foldery.some(f => f.n === n)), bron.foldery);
  R.ok("broń: Czarna Szabla w „Niezwykła Broń”, Biały Łuk w „Artefakty”, Miecz bez folderu",
    wFolderze(bron, "Czarna Szabla") === "Niezwykła Broń" && wFolderze(bron, "Biały Łuk") === "Artefakty" && wFolderze(bron, "Miecz") === null,
    [wFolderze(bron, "Czarna Szabla"), wFolderze(bron, "Biały Łuk"), wFolderze(bron, "Miecz")]);
  const prz = await dane("przedmioty");
  R.info(`przedmioty: foldery ${JSON.stringify(prz.foldery)}, Wierzchowce ${ile(prz, "Wierzchowce")}, Pojazdy ${ile(prz, "Pojazdy")}, Artefakty ${ile(prz, "Artefakty")}`);
  R.ok("przedmioty: foldery „Wierzchowce”, „Pojazdy” i „Artefakty”", ["Wierzchowce", "Pojazdy", "Artefakty"].every(n => prz.foldery.some(f => f.n === n)), prz.foldery);
  R.ok("przedmioty: Koń Panorski w Wierzchowcach, Bryczka w Pojazdach, Trupi Dech w Artefaktach",
    wFolderze(prz, "Koń Panorski") === "Wierzchowce" && wFolderze(prz, "Bryczka") === "Pojazdy" && wFolderze(prz, "Trupi Dech") === "Artefakty",
    [wFolderze(prz, "Koń Panorski"), wFolderze(prz, "Bryczka"), wFolderze(prz, "Trupi Dech")]);
  const atu = await dane("atuty");
  const oczekiwane = [...Object.values(FOLDER_RODZAJU), "Szkoły Fechtunku"].sort();
  // Atut z wariantami (Rzemiosło, Kalectwo…) ma podfolder w folderze swojego rodzaju.
  const rodzicA = Object.fromEntries(atu.foldery.map(f => [f.n, f.rodzic]));
  R.ok("atuty: foldery według rodzaju (z „Zdolności ogólne” i „Zdolności magiczne”) i „Szkoły Fechtunku”", eq([...new Set(atu.foldery.filter(f => !f.rodzic).map(f => f.n))].sort(), oczekiwane), atu.foldery);
  R.ok("atuty: każdy atut leży w folderze", ile(atu, null) === 0, atu.docs.filter(x => !x.f).map(x => x.n).slice(0, 10));
  const zle = atu.docs.filter(x => x.f && x.f !== "Szkoły Fechtunku" && (rodzicA[x.f] ?? x.f) !== FOLDER_RODZAJU[x.r ?? "pozytywna"]);
  R.ok("atuty: folder zgadza się z rodzajem atutu", !zle.length, zle.slice(0, 10));
  R.info(`atuty w folderach: ${JSON.stringify(Object.fromEntries(oczekiwane.map(f => [f, ile(atu, f)])))}`);
  const rec = await dane("receptury");
  const zleR = rec.docs.filter(x => x.f !== FOLDER_RECEPTURY[x.r ?? "inne"]);
  R.ok("receptury: każda w folderze swojego rodzaju (Mikstury, Maści, Oliwy…)", !zleR.length, zleR.slice(0, 10));
  const arc = await dane("archetypy");
  const bezArchetypu = arc.foldery.filter(f => arc.docs.filter(x => x.f === f.n && x.t === "archetyp").length !== 1).map(f => f.n);
  R.ok("archetypy: 11 folderów, w każdym jeden archetyp", arc.foldery.length === 11 && !bezArchetypu.length, { foldery: arc.foldery.length, bezArchetypu });
  const ple = await dane("plemiona");
  R.ok("plemiona: folder „Plemiona” (same plemiona) i „Stany” (same stany)", ple.docs.every(x => x.f === (x.t === "plemie" ? "Plemiona" : x.t === "stan" ? "Stany" : "?")), ple.docs.filter(x => x.f !== (x.t === "plemie" ? "Plemiona" : "Stany")).slice(0, 5));
  const zagniezdzone = [bron, prz, atu, rec, arc, ple].flatMap(d => d.foldery.filter(f => f.rodzic));
  R.info(`foldery zagnieżdżone w innych: ${JSON.stringify(zagniezdzone)}`);
});

await krok("kompendia: obrazki", async () => {
  const sciezki = await mg.evaluate(async ids => {
    const s = new Map();
    for (const id of ids) {
      const p = game.packs.get(id);
      for (const d of await p.getDocuments()) {
        const dodaj = (img, gdzie) => { if (img && !/^(data:|https?:)/.test(img)) { if (!s.has(img)) s.set(img, []); s.get(img).push(gdzie); } };
        dodaj(d.img, `${p.metadata.name}: ${d.name}`);
        for (const str of d.pages ?? []) dodaj(str.src, `${p.metadata.name}: ${d.name} / ${str.name}`);
      }
    }
    return [...s];
  }, pakiety.map(k => k.id));
  const brak = await mg.evaluate(async lista => {
    const zle = [];
    await Promise.all(lista.map(async ([img, gdzie]) => {
      const url = new URL(img.replace(/^\//, ""), location.origin + "/").href;
      let r = await fetch(url, { method: "HEAD" }).catch(() => null);
      if (r && r.status === 405) r = await fetch(url).catch(() => null);
      if (!r || !r.ok) zle.push([img, r?.status ?? "błąd sieci", gdzie.slice(0, 3)]);
    }));
    return zle;
  }, sciezki);
  R.info(`sprawdzonych ścieżek obrazków: ${sciezki.length}`);
  R.ok("każdy obrazek z kompendiów istnieje na serwerze", !brak.length, brak.slice(0, 20));
  if (brak.length) fs.writeFileSync(OUT + "108-brakujace-obrazki.json", JSON.stringify(brak, null, 2));
});

await krok("kompendia: próbka arkuszy", async () => {
  const LIMIT = { atuty: 7, archetypy: 4, przedmioty: 5, bron: 4 };
  const probka = await mg.evaluate(async ([ids, LIMIT]) => {
    const wynik = [];
    for (const id of ids) {
      const p = game.packs.get(id), docs = await p.getDocuments(), grupy = new Map();
      for (const d of docs) { const k = `${d._source.folder ?? ""}|${d.type}`; if (!grupy.has(k)) grupy.set(k, d); }
      wynik.push(...[...grupy.values()].slice(0, LIMIT[p.metadata.name] ?? 3).map(d => ({ uuid: d.uuid, n: `${p.metadata.name}: ${d.name} (${d.type ?? p.documentName})` })));
    }
    return wynik;
  }, [pakiety.map(k => k.id), LIMIT]);
  R.info(`arkuszy w próbce: ${probka.length}`);
  const zle = [];
  for (const d of probka) {
    const od = mg.bledy.length;
    const r = await mg.evaluate(async uuid => {
      const doc = await fromUuid(uuid);
      try { await doc.sheet.render({ force: true }); } catch (e) { return { blad: String(e.message ?? e).slice(0, 200) }; }
      for (let i = 0; i < 40 && !doc.sheet.rendered; i++) await new Promise(r => setTimeout(r, 100));
      await new Promise(r => setTimeout(r, 250));
      const ok = doc.sheet.rendered && !!doc.sheet.element?.querySelector(".window-content")?.children.length;
      await doc.sheet.close(); return { ok };
    }, d.uuid);
    if (!r.ok || mg.bledy.length > od) zle.push([d.n, r, bezBledow(mg, od).slice(0, 2)]);
  }
  R.ok("każdy arkusz z próbki otwiera się bez błędu w konsoli", !zle.length, zle.slice(0, 8));
});

// ---------- 2. Ekwipunek ze strony na karcie ----------
await krok("ekwipunek: na karcie we właściwych sekcjach", async () => {
  const od = mg.bledy.length;
  const chce = [["bron", "Miecz"], ["bron", "Czarna Szabla"], ["bron", "Biały Łuk"], ["pancerze", "Kolczuga"], ["pancerze", "Tarcza"], ["pancerze", "Puklerz"],
    ["przedmioty", "Długi Płaszcz"], ["przedmioty", "Sygnet Rodowy"], ["przedmioty", "Ubiór Szlachcica"], ["przedmioty", "Koń Panorski"], ["przedmioty", "Bryczka"],
    ["przedmioty", "Trupi Dech"], ["przedmioty", "Łza Svara"], ["okrzyki", "Groźba"]];
  const obiekty = [], brak = [];
  for (const [pack, n] of chce) { const o = await zPacka(mg, pack, n); if (o) obiekty.push(o); else brak.push(`${pack}: ${n}`); }
  const oliwa = await mg.evaluate(async () => { const k = game.packs.get("tales-of-eleora-core.receptury"); const d = (await k.getDocuments()).find(x => x.system.rodzaj === "oliwa"); return d && game.items.fromCompendium(d); });
  if (oliwa) obiekty.push(oliwa); else brak.push("receptury: jakakolwiek oliwa");
  R.ok("wszystkie wybrane pozycje są w kompendiach", !brak.length, brak);
  await dodajObiekty(mg, EK, obiekty); await czekaj(800);
  const otwarte = await mg.evaluate(() => [...foundry.applications.instances.values()].filter(a => a.rendered && a instanceof foundry.applications.api.DialogV2).map(a => a.title));
  if (otwarte.length) R.info(`po dodaniu otworzyły się okna: ${JSON.stringify(otwarte)}`);
  await zamknijOkna(mg);
  const k = await arkusz(mg, EK); await k.locator(".zakladki [data-zakladka=ekwipunek]").click(); await czekaj(400);
  // Ramka → nazwy z siatki i z listy „Ponad limit”.
  const sekcje = await k.locator(".zakladka-ekwipunek section[data-ramka-miejsca]").evaluateAll(l => l.map(s => [s.dataset.ramkaMiejsca, [...s.querySelectorAll(".nazwa")].map(x => x.textContent.trim())]));
  const w = Object.fromEntries(sekcje); const ma = (s, ...n) => n.every(x => (w[s] ?? []).some(y => y.startsWith(x)));
  R.info(`sekcje ekwipunku: ${JSON.stringify(w)}`);
  R.ok("Broń: Miecz, Czarna Szabla (Niezwykła), Biały Łuk (Artefakt)", ma("uzbrojenie", "Miecz", "Czarna Szabla", "Biały Łuk"), w.uzbrojenie);
  R.ok("Na sobie: Kolczuga; Uzbrojenie: Tarcza i Puklerz", ma("naSobie", "Kolczuga") && ma("uzbrojenie", "Tarcza", "Puklerz") && !w.naSobie.includes("Tarcza"), w);
  R.ok("Przedmioty użytkowe: Długi Płaszcz, Trupi Dech", ma("podreczny", "Długi Płaszcz", "Trupi Dech"), w.podreczny);
  R.ok("Schowek: Koń Panorski i Bryczka (wierzchowiec i pojazd)", ma("schowek", "Koń Panorski", "Bryczka"), w.schowek);
  R.ok("Na sobie: Ubiór Szlachcica i Sygnet Rodowy", ma("naSobie", "Ubiór Szlachcica", "Sygnet Rodowy"), w.naSobie);
  await k.locator(".zakladki [data-zakladka=bitwa]").click(); await czekaj(300);
  await k.locator("[data-action=panelWalki][data-panel=alchemia]").click(); await czekaj(400);
  const alch = await nazwyNaKarcie(k, ".panel.alchemia .nazwa");
  R.ok("Bitwa, Alchemia: oliwa z ikoną „Rzuć”", oliwa && alch.includes(oliwa.name) && await k.locator(".panel.alchemia [data-action=rzucPreparat]").count() > 0, alch);
  await k.locator("[data-action=panelWalki][data-panel=okrzyki]").click(); await czekaj(400);
  R.ok("Bitwa, Okrzyki: Groźba", (await nazwyNaKarcie(k, ".panel.okrzyki .nazwa")).includes("Groźba"));
  R.ok("Łza Svara z ekwipunku daje licznik Łez Svara na Bitwie", await k.locator("[data-action=akcja][data-akcja=odnowLzy]").count() === 1);
  for (const z of ["postac", "archetyp", "pd", "ustawienia", "wszystko"]) { await k.locator(`.zakladki [data-zakladka=${z}]`).click(); await czekaj(250); }
  await k.screenshot({ path: OUT + "108-ekwipunek.png" }).catch(() => {});
  await k.locator("[data-action=close]").first().click();
  R.ok("ekwipunek: bez błędów w konsoli", mg.bledy.length === od, bezBledow(mg, od).slice(0, 4));
});

await krok("ekwipunek: przełącznik „Noszony”", async () => {
  const k = await arkusz(mg, EK); await k.locator(".zakladki [data-zakladka=ekwipunek]").click(); await czekaj(300);
  const wiersz = n => k.locator(".zakladka-ekwipunek [data-item-id]", { has: mg.locator(".nazwa", { hasText: n }) }).first();
  const prz = n => wiersz(n).locator("[data-action=itemPrzelacz][data-pole=aktywna]");
  const spl = () => mg.evaluate(n => game.actors.getName(n).system.splendor.wartosc, EK);
  R.ok("przełącznik jest przy Sygnecie, Ubiorze i Płaszczu (efekt), nie ma go przy koniu w Schowku",
    await prz("Sygnet Rodowy").count() === 1 && await prz("Ubiór Szlachcica").count() === 1 && await prz("Długi Płaszcz").count() === 1 && await prz("Koń Panorski").count() === 0);
  const s1 = await spl(); await prz("Sygnet Rodowy").evaluate(e => e.click()); const s2 = await az(async () => { const s = await spl(); return s !== s1 && s; });
  R.ok("zdjęty Sygnet Rodowy zabiera 2 Splendoru, wiersz jest wyszarzony", s1 - s2 === 2 && await az(async () => /nieaktywny/.test(await wiersz("Sygnet Rodowy").getAttribute("class"))), [s1, s2]);
  await prz("Sygnet Rodowy").click(); R.ok("ponowne założenie oddaje Splendor", await az(async () => await spl() === s1));
  const wierszeTestu = async () => {
    await mg.evaluate(n => { game.eleora.testy.testUmiejetnosci(game.actors.getName(n), "ukrywanie"); }, EK);
    const o = mg.locator(".eleora-okno-testu").last(); await o.waitFor(); const t = (await o.locator("td.nazwa").allInnerTexts()).join(" | ");
    await o.locator("[data-action=close]").first().click(); await czekaj(300); return t;
  };
  const t1 = await wierszeTestu(); await prz("Długi Płaszcz").click(); await az(async () => await mg.evaluate(n => game.actors.getName(n).items.getName("Długi Płaszcz").system.aktywna === false, EK));
  const t2 = await wierszeTestu();
  R.ok("noszony Długi Płaszcz ma pozycję w oknie testu Ukrywania, zdjęty nie", /Długi Płaszcz/.test(t1) && !/Długi Płaszcz/.test(t2), { noszony: t1, zdjety: t2 });
  await prz("Długi Płaszcz").click(); await czekaj(300);
  await mg.evaluate(n => game.actors.getName(n).items.getName("Długi Płaszcz").update({ "system.miejsce": "schowek" }), EK); await czekaj(400);
  const t3 = await wierszeTestu();
  R.ok("Płaszcz w Schowku nie działa (brak pozycji) i nie ma przełącznika", !/Długi Płaszcz/.test(t3) && await prz("Długi Płaszcz").count() === 0, t3);
  await k.locator("[data-action=close]").first().click();
});

// ---------- 3. Listy po „+” na kartach BN-a i bestii ----------
const oknoWyboru = () => mg.locator(".eleora-okno-wyboru").last();
const szukaj = async (o, fraza) => { const pole = o.locator("input.eleora-szukaj"); await pole.fill(fraza); await pole.dispatchEvent("input"); await czekaj(200); };
const widoczne = o => o.locator("label[data-szukany]").evaluateAll(l => l.filter(e => !e.hidden).map(e => e.querySelector(".nazwa").textContent.trim()));
const wybierz = async (o, nazwa) => { await o.locator("label[data-szukany]").filter({ has: mg.locator(".nazwa", { hasText: new RegExp(`^${nazwa}`) }) }).first().click(); await o.locator("button[data-action=ok]").click(); await czekaj(700); };

await krok("listy: karta BN-a", async () => {
  const od = mg.bledy.length; const k = await arkusz(mg, BN);
  await k.locator(".zakladki [data-zakladka=ekwipunek]").click(); await czekaj(300);
  const dodajRzecz = async (ramka, co) => { await k.locator(`[data-action=rzeczDodaj][data-ramka=${ramka}]`).click(); await mg.locator(`.application.dialog button[data-action=${co}]`).last().click(); };
  await dodajRzecz("uzbrojenie", "bron"); const o = oknoWyboru(); await o.waitFor();
  R.ok("BN, broń: okno wyboru ma pole „Szukaj”", await o.locator("input.eleora-szukaj").count() === 1 && /Wybierz broń/.test(await o.locator(".window-title").innerText().catch(() => "")));
  await szukaj(o, "miecz"); const w = await widoczne(o);
  R.ok("„miecz” zostawia tylko pasujące pozycje", w.length > 0 && w.every(x => /miecz/i.test(x)), w);
  await szukaj(o, "zzqxw"); R.ok("bez trafień: „Nic nie pasuje.” i przycisk „Wybierz” nieaktywny", await o.locator(".nic-nie-pasuje").isVisible() && await o.locator("button[data-action=ok]").isDisabled());
  await szukaj(o, "miecz dwu"); await wybierz(o, "Miecz Dwuręczny");
  R.ok("wybrany Miecz Dwuręczny jest na karcie BN-a w Uzbrojeniu", await az(async () => (await nazwyNaKarcie(k, "[data-ramka-miejsca=uzbrojenie] .nazwa")).includes("Miecz Dwuręczny")));
  await dodajRzecz("schowek", "przedmiot"); const o2 = oknoWyboru(); await o2.waitFor(); await szukaj(o2, "kon panorski"); await wybierz(o2, "Koń Panorski");
  R.ok("„+” przy Schowku: Koń Panorski trafia do Schowka (wyszukanie bez polskich znaków)", await az(async () => await mg.evaluate(n => game.actors.getName(n).items.getName("Koń Panorski")?.system.miejsce === "schowek", BN)));
  await k.locator(".zakladki [data-zakladka=postac]").click(); await czekaj(300);
  await k.locator("[data-action=itemDodaj][data-typ=cecha][data-rodzaj=bojowa]").click(); const o3 = oknoWyboru(); await o3.waitFor();
  const rodzaje = await mg.evaluate(async uuids => Promise.all(uuids.map(async u => (await fromUuid(u))?.system.rodzaj)), await o3.locator("input[name=wybor]").evaluateAll(l => l.slice(0, 15).map(e => e.value)));
  R.ok("„+” przy Zdolnościach bojowych pokazuje tylko zdolności bojowe", rodzaje.every(r => r === "bojowa"), rodzaje);
  await o3.locator("button[data-action=wlasny]").click(); await czekaj(800);
  const wlasny = await mg.evaluate(n => { const i = game.actors.getName(n).items.find(i => i.type === "cecha" && i.system.rodzaj === "bojowa"); return i && { n: i.name, otwarty: !!i.sheet.rendered }; }, BN);
  R.ok("„Stwórz własny wpis” tworzy pustą zdolność bojową i otwiera jej okno", wlasny?.otwarty, wlasny);
  await zamknijOkna(mg); R.ok("BN: bez błędów w konsoli", mg.bledy.length === od, bezBledow(mg, od).slice(0, 4));
});

await krok("listy: karta bestii", async () => {
  const od = mg.bledy.length; const k = await arkusz(mg, BE);
  await k.locator("[data-action=itemDodaj][data-typ=cecha][data-pomin=akcja]").click(); const o = oknoWyboru(); await o.waitFor();
  R.ok("bestia, Cechy: okno wyboru ma pole „Szukaj”", await o.locator("input.eleora-szukaj").count() === 1);
  await szukaj(o, "gruba skora"); const w = await widoczne(o); R.ok("„gruba skora” znajduje Grubą Skórę", w.some(x => x.startsWith("Gruba Skóra")), w);
  await wybierz(o, "Gruba Skóra");
  R.ok("Gruba Skóra jest na karcie bestii w ramce Cechy", await az(async () => (await nazwyNaKarcie(k, ".lista-przedmiotow .nazwa")).includes("Gruba Skóra")));
  const akcjeWKompendium = await mg.evaluate(async () => (await game.packs.get("tales-of-eleora-core.atuty").getIndex({ fields: ["system.rodzaj"] })).filter(e => e.system?.rodzaj === "akcja").length);
  R.info(`atutów z rodzajem „akcja” w kompendium: ${akcjeWKompendium}`);
  const ileOkien = await oknoWyboru().count();
  await k.locator("[data-action=itemDodaj][data-typ=cecha][data-rodzaj=akcja]").click(); await czekaj(900);
  if (akcjeWKompendium) {
    const o2 = oknoWyboru(); await o2.waitFor(); R.ok("Akcje dodatkowe: lista z kompendium", await o2.locator("label[data-szukany]").count() === akcjeWKompendium); await o2.locator("button[data-action=wlasny]").click(); await czekaj(800);
  } else R.ok("Akcje dodatkowe przy pustej liście: od razu nowy wpis bez okna wyboru", await oknoWyboru().count() === ileOkien);
  const nowa = await mg.evaluate(n => { const i = game.actors.getName(n).items.find(i => i.type === "cecha" && i.system.rodzaj === "akcja"); return i && { n: i.name, otwarty: !!i.sheet.rendered }; }, BE);
  R.ok("nowa Akcja dodatkowa jest na karcie bestii, okno otwarte", nowa?.otwarty, nowa);
  await k.screenshot({ path: OUT + "108-bestia.png" }).catch(() => {});
  await zamknijOkna(mg); R.ok("bestia: bez błędów w konsoli", mg.bledy.length === od, bezBledow(mg, od).slice(0, 4));
});

// ---------- 4. Zapis kompendium świata do pliku ----------
await krok("zapis do pliku dla Podręcznika", async () => {
  const od = mg.bledy.length;
  const ids = await mg.evaluate(async () => {
    const CC = foundry.documents.collections.CompendiumCollection;
    const pi = await CC.createCompendium({ label: "T8K Podręcznik", name: "t8k-podrecznik", type: "Item" });
    await pi.configure({ ownership: { PLAYER: "OBSERVER", ASSISTANT: "OWNER" } });
    await Item.createDocuments([
      { name: "T8K Okrzyk", type: "okrzyk", img: "icons/magic/sonic/scream-wail-shout-teal.webp", system: { atrybut: "charyzma", umiejetnosc: "perswazja", wymagane: 3 } },
      { name: "T8K Atut", type: "cecha", system: { rodzaj: "uzytkowa", koszt: 2 } }], { pack: pi.collection });
    const pa = await CC.createCompendium({ label: "T8K Bestie", name: "t8k-bestie", type: "Actor" });
    await Actor.createDocuments([
      { name: "T8K Wilk", type: "bestia", items: [{ name: "T8K Kły", type: "cecha", system: { rodzaj: "bojowa" } }], prototypeToken: { width: 2, height: 2, texture: { src: "icons/svg/mystery-man.svg" } } },
      { name: "T8K Strażnik", type: "bn" }], { pack: pa.collection });
    return [pi.collection, pa.collection];
  });
  await mg.evaluate(() => ui.sidebar.changeTab("compendium", "primary")); await czekaj(800);
  const zapisz = async id => {
    const wpis = mg.locator(`#compendium [data-pack="${id}"]`).first(); await wpis.scrollIntoViewIfNeeded(); await wpis.click({ button: "right" });
    const m = mg.locator("#context-menu").last(); await m.waitFor(); await czekaj(250);
    const poz = (await m.locator("li.context-item").allInnerTexts()).map(x => x.trim());
    const pobranie = mg.waitForEvent("download", { timeout: 10000 });
    await m.locator("li.context-item", { hasText: "Zapisz do pliku dla Podręcznika" }).first().click();
    const d = await pobranie; const plik = OUT + "108-" + d.suggestedFilename(); await d.saveAs(plik);
    return { poz, nazwa: d.suggestedFilename(), json: JSON.parse(fs.readFileSync(plik, "utf8")) };
  };
  const a = await zapisz(ids[0]);
  R.ok("menu kompendium świata ma „Zapisz do pliku dla Podręcznika”", a.poz.includes("Zapisz do pliku dla Podręcznika"), a.poz);
  R.ok("pobrany plik nazywa się podrecznik-t8k-podrecznik.json", a.nazwa === "podrecznik-t8k-podrecznik.json", a.nazwa);
  const w = a.json.wpisy ?? [];
  R.ok("plik: format tales-of-eleora/tresc, wersja 1, oba wpisy", a.json.format === "tales-of-eleora/tresc" && a.json.wersja === 1 && w.length === 2, { format: a.json.format, wersja: a.json.wersja, ile: w.length });
  R.ok("wpis ma tylko name, type, img, system (bez _id, uprawnień, flag)", w.every(x => eq(Object.keys(x).sort(), ["img", "name", "system", "type"])), w.map(x => Object.keys(x)));
  const ok = w.find(x => x.name === "T8K Okrzyk"); R.ok("dane okrzyku są w pliku (umiejętność, wymagane)", ok?.system.umiejetnosc === "perswazja" && ok?.system.wymagane === 3, ok?.system);
  R.ok("komunikat: „Liczba wpisów: 2”", await az(async () => /Liczba wpisów: 2/.test(await mg.locator("#notifications").innerText().catch(() => ""))));
  const be = await zapisz(ids[1]); const wb = be.json.wpisy ?? [];
  R.ok("kompendium aktorów: w pliku sama bestia z cechą i żetonem, bez BN-a", wb.length === 1 && wb[0].name === "T8K Wilk" && wb[0].items?.length === 1 && eq(Object.keys(wb[0].items[0]).sort(), ["img", "name", "system", "type"]) && wb[0].zeton?.width === 2 && wb[0].zeton?.img === "icons/svg/mystery-man.svg", wb);
  R.ok("komunikat o pominiętym BN-ie", await az(async () => /Pominięto: 1/.test(await mg.locator("#notifications").innerText().catch(() => ""))));
  const gr = await zaloguj(b, "Gracz");
  await gr.evaluate(() => ui.sidebar.changeTab("compendium", "primary")); await czekaj(800);
  const wg = gr.locator(`#compendium [data-pack="${ids[0]}"]`).first();
  let pozG = ["(gracz nie widzi kompendium)"];
  if (await wg.count()) { await wg.click({ button: "right" }); const m = gr.locator("#context-menu").last(); pozG = await m.waitFor({ timeout: 2500 }).then(async () => (await m.locator("li.context-item").allInnerTexts()).map(x => x.trim())).catch(() => []); }
  R.info(`menu kompendium u gracza: ${JSON.stringify(pozG)}`);
  R.ok("gracz nie ma polecenia „Zapisz do pliku dla Podręcznika”", !pozG.includes("Zapisz do pliku dla Podręcznika") && (await wg.count()) > 0, pozG);
  R.ok("gracz: bez błędów w konsoli", !gr.bledy.length, gr.bledy.slice(0, 3));
  await mg.evaluate(async ids => { for (const id of ids) await game.packs.get(id)?.deleteCompendium(); ui.sidebar.changeTab("chat", "primary"); }, ids);
  R.ok("zapis: bez błędów w konsoli", mg.bledy.length === od, bezBledow(mg, od).slice(0, 4));
});

// ---------- 5. Efekt rosnący ze Wzmocnieniami zaklęcia ----------
const ef = n => mg.evaluate(n => game.actors.getName(n).items.filter(i => i.type === "efekt").map(i => ({ n: i.name, tury: i.system.tury, e: i.system.efekty.map(e => `${e.cel}${e.wartosc}`) })), n);
const czyscEfekty = n => mg.evaluate(async n => { const a = game.actors.getName(n); await a.deleteEmbeddedDocuments("Item", a.items.filter(i => i.type === "efekt" && i.name !== "T8K Efekt").map(i => i.id)); }, n);
const zaklecie = (n, wzm) => rzut(mg, MAG, () => mg.evaluate(async ([A, n, M]) => { const m = await import(M + "walka/magia.mjs"), a = game.actors.getName(A); m.rzutZaklecia(a, a.items.getName(n)); }, [MAG, n, MOD]),
  async o => { const p = o.locator("input[name=wzmocnienia]"); await p.fill(String(wzm)); await p.dispatchEvent("input"); await p.dispatchEvent("change"); await czekaj(200); });
const naSiebie = id => li(mg, id).locator(".eleora-nakladanie button", { hasText: /^Nałóż na siebie/ });

await mg.evaluate(async A => {
  const a = game.actors.getName(A); await game.user.updateTokenTargets?.([]);
  await a.createEmbeddedDocuments("Item", [{ name: "T8K Rosnąca Moc", type: "zaklecie", system: { poziom: 1, trudnosc: 1, czasowy: { tury: 2, efekty: [{ rodzaj: "pula", cel: "atak", wartosc: 1, rosnie: true }, { rodzaj: "statystyka", cel: "obrona", wartosc: 1, rosnie: false }], stany: [] } } }]);
}, MAG);

await krok("zaklęcie: efekt rośnie ze Wzmocnieniami", async () => {
  await mg.evaluate(T => game.settings.set(T, "nakladanieEfektow", "recznie"), T);
  const wyniki = {};
  for (const wzm of [2, 0, 1]) {
    await czyscEfekty(MAG); await kosci(mg, [6]); const k = await zaklecie("T8K Rosnąca Moc", wzm);
    const dane = await kartaId(mg, k.id); wyniki[wzm] = { trudnosc: dane.k.trudnosc, wzm: dane.k.zaklecie?.wzmocnienia };
    await az(async () => await naSiebie(k.id).count() === 1);
    wyniki[wzm].opis = (await li(mg, k.id).locator(".eleora-nakladanie p").innerText().catch(() => "")).replace(/\s+/g, " ");
    await naSiebie(k.id).click(); wyniki[wzm].ef = await az(async () => (await ef(MAG)).find(e => e.n !== "T8K Efekt"));
  }
  R.info(JSON.stringify(wyniki));
  R.ok("karta zapamiętuje liczbę Wzmocnień z okna", wyniki[2].wzm === 2 && wyniki[0].wzm === 0, wyniki);
  R.ok("Trudność rośnie o Poziom zaklęcia za każde Wzmocnienie (1 → 2 → 3)", wyniki[0].trudnosc === 1 && wyniki[1].trudnosc === 2 && wyniki[2].trudnosc === 3, [wyniki[0].trudnosc, wyniki[1].trudnosc, wyniki[2].trudnosc]);
  R.ok("2 Wzmocnienia: Atak +2 (część rosnąca ×2) i Obrona +1 (stała)", eq(wyniki[2].ef?.e, ["atak2", "obrona1"]), wyniki[2].ef);
  R.ok("1 Wzmocnienie: Atak +1 i Obrona +1", eq(wyniki[1].ef?.e, ["atak1", "obrona1"]), wyniki[1].ef);
  R.ok("0 Wzmocnień: tylko stała część (Obrona +1)", eq(wyniki[0].ef?.e, ["obrona1"]), wyniki[0].ef);
  R.ok("opis w czacie przelicza się z Wzmocnieniami", /\+2/.test(wyniki[2].opis) && !/Atak/.test(wyniki[0].opis), [wyniki[2].opis, wyniki[0].opis]);
  await czyscEfekty(MAG);
});

// ---------- 6. Kontrast w obu motywach ----------
let oryginalnyMotyw = null;
await krok("wygląd: przygotowanie postaci", async () => {
  oryginalnyMotyw = await mg.evaluate(() => game.settings.get("core", "uiConfig")?.colorScheme ?? null);
  const magiczna = await mg.evaluate(async () => { const k = game.packs.get("tales-of-eleora-core.atuty"); const d = (await k.getDocuments()).find(x => x.system.rodzaj === "magiczna"); return d && game.items.fromCompendium(d); });
  const ogolna = await mg.evaluate(async () => { const k = game.packs.get("tales-of-eleora-core.atuty"); const d = (await k.getDocuments()).find(x => x.system.rodzaj === "uzytkowa"); return d && game.items.fromCompendium(d); });
  const oliwa = await mg.evaluate(async () => { const k = game.packs.get("tales-of-eleora-core.receptury"); const d = (await k.getDocuments()).find(x => x.system.rodzaj === "oliwa"); return d && game.items.fromCompendium(d); });
  const lza = await zPacka(mg, "przedmioty", "Łza Svara"), miecz = await zPacka(mg, "bron", "Miecz");
  await dodajObiekty(mg, MAG, [magiczna, ogolna, oliwa, lza, { ...miecz, system: { ...miecz.system, zalozona: true } },
    { name: "T8K Lwia Brawura", type: "cecha", system: { rodzaj: "plemienna", efekty: [{ rodzaj: "statystyka", cel: "brawura", wartosc: 3 }] } },
    { name: "T8K Efekt", type: "efekt", system: { tury: 2, efekty: [{ rodzaj: "statystyka", cel: "obrona", wartosc: -1 }], stany: [] } }].filter(Boolean));
  await czekaj(600); await zamknijOkna(mg);
  const s = await mg.evaluate(n => { const h = game.actors.getName(n).system.heroizm; return [h.brawuraMax, h.lzyMax]; }, MAG);
  R.ok("postać ma limit Kości Brawury 3 i 1 Łzę Svara", eq(s, [3, 1]), s);
  const k = await arkusz(mg, MAG); await k.locator(".zakladki [data-zakladka=postac]").click(); await czekaj(300);
  const sek = await k.locator(".ramka.cechy h4").evaluateAll(l => l.map(h => [h.textContent.trim(), [...(h.nextElementSibling?.querySelectorAll(".nazwa") ?? [])].map(x => x.textContent.trim())]));
  const w = Object.fromEntries(sek);
  R.ok("atut magiczny z kompendium trafia do sekcji „Zdolności magiczne”", magiczna && (w["Zdolności magiczne"] ?? []).includes(magiczna.name), w);
  R.ok("atut ogólny trafia do sekcji „Zdolności ogólne”", ogolna && (w["Zdolności ogólne"] ?? []).includes(ogolna.name), w);
  await k.locator("[data-action=close]").first().click();
});

for (const M of ["dark", "light"]) await krok(`wygląd: kontrast (${M})`, async () => {
  const od = mg.bledy.length; await motyw(mg, M); await czekaj(600);
  const ocen = async (n, l) => { const w = await mierz(l); R.ok(`${M}: ${n}: napisy czytelne, nic nie ucięte`, !w.zle.length && !w.uciete.length, w); await l.screenshot({ path: OUT + `108-${M}-${n.replace(/[^\p{L}\d]+/gu, "_")}.png`, timeout: 8000 }).catch(() => R.info("bez zrzutu " + n)); return w; };
  const k = await arkusz(mg, MAG);
  await k.evaluate(e => foundry.applications.instances.get(e.id).setPosition({ width: 860, height: 980, left: 5, top: 5 }));
  await k.locator(".zakladki [data-zakladka=postac]").click(); await czekaj(400);
  await ocen("karta, cechy i zdolności (Zdolności magiczne)", k.locator(".ramka.cechy"));
  await k.locator(".zakladki [data-zakladka=bitwa]").click(); await czekaj(400);
  await ocen("Bitwa, Heroizm z Kośćmi Brawury i Łzami Svara", k.locator(".zakladka-bitwa section.ramka").filter({ has: mg.locator("[name='system.heroizm.brawura']") }).first());
  await ocen("Bitwa, ramka Efekty czasowe", k.locator(".efekty-czasowe"));
  await k.locator("[data-action=panelWalki][data-panel=alchemia]").click(); await czekaj(400);
  await ocen("Bitwa, panel Alchemia", k.locator(".panel.alchemia"));
  const ik = await ikony(k.locator(".panel.alchemia"), "[data-action=rzucPreparat] i");
  R.ok(`${M}: ikona „Rzuć” w Alchemii odróżnia się od tła (co najmniej 3:1)`, ik.length > 0 && ik.every(x => x >= 3), ik);
  await k.locator("[data-action=panelWalki][data-panel=ataki]").click(); await czekaj(200);
  await k.locator("[data-action=close]").first().click();
  // Okno testu i karty czatu mają pergamin także przy ciemnym motywie Foundry.
  await mg.evaluate(n => { game.eleora.testy.testUmiejetnosci(game.actors.getName(n), "ukrywanie"); }, MAG);
  const o = mg.locator(".eleora-okno-testu").last(); await o.waitFor(); const wo = await ocen("okno testu", o);
  if (M === "dark") R.ok("dark: okno testu ma jasne tło pergaminu", wo.jasnoscTla > 0.5, wo.jasnoscTla);
  await o.locator("[data-action=close]").first().click(); await czekaj(300);
  await czyscEfekty(MAG); await kosci(mg, [6]); const kz = await zaklecie("T8K Rosnąca Moc", 1);
  await az(async () => await naSiebie(kz.id).count() === 1); await li(mg, kz.id).locator("details").evaluateAll(l => l.forEach(d => { d.open = true; }));
  const wc = await ocen("karta czatu z przyciskami „Nałóż”", li(mg, kz.id));
  if (M === "dark") R.ok("dark: karta czatu ma jasne tło pergaminu", wc.jasnoscTla > 0.5, wc.jasnoscTla);
  // „Na linii strzału”: atak bez celu, potem karta z dopisanymi celami (jeden na linii strzału), bez żetonów na scenie.
  await kosci(mg, [6, 5, 1]);
  const ka = await rzut(mg, MAG, () => mg.evaluate(n => { const a = game.actors.getName(n); game.eleora.atak.atakuj(a, a.items.getName("Miecz")); }, MAG));
  await mg.evaluate(async ([id, M, BN, BE]) => {
    const { zapiszKarte } = await import(M + "czat/karty.mjs"); const m = game.messages.get(id); const kar = foundry.utils.deepClone(m.flags["tales-of-eleora"].karta);
    const cel = n => { const a = game.actors.getName(n); return { nazwa: a.name, img: a.img, aktor: a.uuid }; };
    kar.atak.cele = [cel(BE), { ...cel(BN), linia: "przestrzal" }]; await zapiszKarte(m, kar);
  }, [ka.id, MOD, BN, BE]);
  R.ok(`${M}: karta ataku pokazuje przycisk „Na linii strzału” (karta zbudowana sztucznie)`, await az(async () => await li(mg, ka.id).locator("button", { hasText: "Na linii strzału" }).count() === 1));
  await ocen("karta czatu z „Na linii strzału”", li(mg, ka.id));
  R.ok(`${M}: bez błędów w konsoli`, mg.bledy.length === od, bezBledow(mg, od).slice(0, 4));
});

await mg.evaluate(async c => { const u = game.settings.get("core", "uiConfig"); await game.settings.set("core", "uiConfig", { ...u, colorScheme: c ?? { applications: "", interface: "" } }); }, oryginalnyMotyw).catch(() => {});
await kosci(mg, []);
R.ok("bez błędów w konsoli (cały zestaw)", !mg.bledy.length, mg.bledy.slice(0, 6)); R.podsumuj(); await b.close(); process.exit(0);
