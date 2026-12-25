// Okrzyki z Foundry: kompendium, atut dodaje okrzyk, reakcja Okrzyku, przebicia, stan Flankowanie.
// Konto: Gamemaster. Postacie z przedrostkiem „T12 ”, żetony na scenie Arena.
import { przegladarka, zaloguj, Raport, OUT, czekaj, az, MOD, motyw, cel, akt, rzucWOknie } from "./pom.mjs";

const R = new Raport(), b = await przegladarka(), mg = await zaloguj(b, "Gamemaster");
const H = "T12 Herold", A = "T12 Wróg A", B = "T12 Wróg B";

const krok = async (n, f) => {
  if (process.argv[2] && n !== "przygotuj" && !new RegExp(process.argv[2]).test(n)) return;
  console.log(`— ${n}`);
  try { await f(); } catch (e) {
    R.ok(n, false, e.message.slice(0, 400));
    await mg.screenshot({ path: OUT + `120-${n.replace(/[^\p{L}\p{N}]+/gu, "-").slice(0, 40)}.png` }).catch(() => {});
  }
  await mg.evaluate(async () => {
    for (const a of [...foundry.applications.instances.values()]) if (a.rendered && a.element?.classList.contains("dialog")) await a.close().catch(() => {});
  }).catch(() => {});
};

/** Zaznacz cele i poczekaj, aż mapa ma te żetony zaznaczone (po przygotowaniu mapa rysuje je od nowa). */
const celuj = async (...n) => { const ok = await az(async () => { await cel(mg, ...n); return mg.evaluate(n => [...game.user.targets].filter(t => t.scene && !t.destroyed).map(t => t.name).sort().join("|") === [...n].sort().join("|"), n); }, 15000); if (!ok) throw new Error("cele nie zaznaczone: " + n.join(", ")); };
const kosci = l => mg.evaluate(l => { let i = 0; CONFIG.Dice.randomUniform = () => (6.5 - l[i++ % l.length]) / 6; }, l);
const okrzyki = n => mg.evaluate(n => game.actors.getName(n).items.filter(i => i.type === "okrzyk").map(i => ({ id: i.id, nazwa: i.name, zrodlo: i.system.zrodlo, koszt: i.system.koszt })), n);
const dodajZKompendium = (n, pack, nazwa) => mg.evaluate(async ([n, pack, nazwa]) => {
  const p = game.packs.get(`tales-of-eleora-core.${pack}`); const i = (await p.getIndex()).find(x => x.name === nazwa);
  const [item] = await game.actors.getName(n).createEmbeddedDocuments("Item", [game.items.fromCompendium(await p.getDocument(i._id))]);
  return item.id;
}, [n, pack, nazwa]);
const lista = n => mg.evaluate(async ([n, MOD]) => {
  const { zdolnosciPostaci } = await import(MOD + "rules/zdolnosci.mjs");
  return zdolnosciPostaci({ items: game.actors.getName(n).items.contents }).map(z => ({ nazwa: z.nazwa, grupa: z.grupa, rodzaj: z.koszt.rodzaj, uzycie: z.uzycie, itemId: z.itemId }));
}, [n, MOD]);
/** Okrzyk sporny z listy akcji: okno testu (spór tylko z okna), klik „Rzuć”. Zwraca id nowej wiadomości. */
const zListyWOknie = async (n, nazwa) => {
  await mg.evaluate(async ([n, nazwa, MOD]) => {
    const { zdolnosciPostaci } = await import(MOD + "rules/zdolnosci.mjs");
    const { uzyjZdolnosci } = await import(MOD + "walka/zdolnosci.mjs");
    const a = game.actors.getName(n);
    window.__rzut = uzyjZdolnosci(a, zdolnosciPostaci({ items: a.items.contents }).find(z => z.nazwa === nazwa && z.uzycie === "okrzyk"));
  }, [n, nazwa, MOD]);
  const ok = mg.locator(".eleora-okno-testu").last(); await ok.waitFor({ timeout: 10000 }); await czekaj(500);
  R.info("okno: " + (await ok.innerText()).replace(/\s+/g, " ").slice(0, 160));
  await rzucWOknie(mg);
  await mg.evaluate(() => window.__rzut);
  return mg.evaluate(() => game.messages.contents.at(-1).id);
};
/** Okrzyk z listy akcji tak, jak klik na zakładce Bitwa (Shift: bez okna). Zwraca id nowej wiadomości. */
const zListy = (n, nazwa) => mg.evaluate(async ([n, nazwa, MOD]) => {
  const { zdolnosciPostaci } = await import(MOD + "rules/zdolnosci.mjs");
  const { uzyjZdolnosci } = await import(MOD + "walka/zdolnosci.mjs");
  const a = game.actors.getName(n);
  const z = zdolnosciPostaci({ items: a.items.contents }).find(z => z.nazwa === nazwa && z.uzycie === "okrzyk");
  const przed = game.messages.size;
  await uzyjZdolnosci(a, z, { szybki: true });
  for (let i = 0; i < 50 && game.messages.size === przed; i++) await new Promise(r => setTimeout(r, 100));
  return game.messages.contents.at(-1).id;
}, [n, nazwa, MOD]);
const odpowiedz = async (id, i, wyniki) => {
  await kosci(wyniki);
  const przed = await mg.evaluate(() => game.messages.size);
  await mg.evaluate(([id, i]) => document.querySelector(`.chat-log li[data-message-id="${id}"] button[data-akcja=spor][data-cel="${i}"]`)
    .dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, shiftKey: true })), [id, i]);
  await az(async () => (await mg.evaluate(() => game.messages.size)) > przed, 8000);
  await czekaj(800);
};
const wiadomosc = id => mg.evaluate(id => {
  const m = game.messages.get(id), li = document.querySelector(`.chat-log li[data-message-id="${id}"]`);
  return { k: m.flags["tales-of-eleora"].karta, tekst: li?.innerText.replace(/\s+/g, " ") ?? "",
    ramki: [...(li?.querySelectorAll(".eleora-nakladanie") ?? [])].map(r => ({ opis: r.querySelector("p")?.textContent.trim(), pole: !!r.querySelector(".ile-razy"),
      przyciski: [...r.querySelectorAll("button")].map(b => b.textContent.trim()) })) };
}, id);
const naloz = (id, tekst) => mg.evaluate(([id, tekst]) => {
  const b = [...document.querySelectorAll(`.chat-log li[data-message-id="${id}"] .eleora-nakladanie button`)].find(b => b.textContent.trim() === tekst);
  if (!b) return false; b.click(); return true;
}, [id, tekst]);
const efekty = n => mg.evaluate(n => (canvas.tokens?.placeables.find(t => t.name === n)?.actor ?? game.actors.getName(n)).items.filter(i => i.type === "efekt").map(i => ({ nazwa: i.name, efekty: i.system.efekty.map(e => [e.rodzaj, e.cel, e.wartosc]), stany: i.system.stany?.map(s => s.stan) ?? [] })), n);

await krok("przygotuj", async () => {
  const w = await mg.evaluate(async ([H, A, B]) => {
    await ChatMessage.deleteDocuments(game.messages.map(m => m.id));
    for (const a of game.actors.filter(a => /^T12 /.test(a.name))) await a.delete();
    const at = v => Object.fromEntries(["sila", "zrecznosc", "krzepa", "wola", "charyzma", "intuicja", "intelekt"].map(k => [k, { wartosc: v, mod: 0 }]));
    const nowy = (name, type, extra = {}) => Actor.create({ name, type, system: { atrybuty: at(type === "postac" ? 4 : 1), ...extra }, prototypeToken: { actorLink: type === "postac", name } });
    await nowy(H, "postac"); await nowy(A, "bn"); await nowy(B, "bn");
    await game.actors.getName(H).update({ "system.umiejetnosci.zastraszanie.poziom": 3, "system.umiejetnosci.perswazja.poziom": 3, "system.umiejetnosci.blef.poziom": 3 });
    const s = game.scenes.getName("Arena"); await s.activate();
    await s.deleteEmbeddedDocuments("Token", s.tokens.map(t => t.id));
    const l = []; let x = 500;
    for (const n of [H, A, B]) { l.push({ ...(await game.actors.getName(n).getTokenDocument()).toObject(), name: n, x, y: 500 }); x += s.grid.size; }
    await s.createEmbeddedDocuments("Token", l);
    await game.settings.set("tales-of-eleora", "nakladanieEfektow", "recznie");
    return s.tokens.size;
  }, [H, A, B]);
  await mg.waitForFunction(() => canvas.ready && canvas.tokens.placeables.length >= 3, null, { timeout: 30000 });
  await motyw(mg, "dark");
  R.ok("trzy żetony na Arenie", w === 3, w);
});

await krok("kompendium: 20 okrzyków z nowymi polami", async () => {
  const k = await mg.evaluate(async () => {
    const p = game.packs.get("tales-of-eleora-core.okrzyki"); const d = await p.getDocuments();
    const po = n => d.find(x => x.name === n)?.system;
    return { ile: d.length, pomoc: po("Pomoc")?.koszt, ryk: [po("Przerażający Ryk")?.przebicia, po("Przerażający Ryk")?.wymagane], oma: [po("Omamienie")?.przebicia, po("Omamienie")?.czasowy.stany.map(s => s.stan)],
      grozba: po("Groźba")?.czasowy.nazwa, otucha: po("Otucha")?.czasowy.efekty.map(e => e.cel) };
  });
  R.ok("20 okrzyków", k.ile === 20, k.ile);
  R.ok("Pomoc to reakcja", k.pomoc === "reakcja", k.pomoc);
  R.ok("Przerażający Ryk liczy przebicia, wymagane 1", k.ryk[0] === true && k.ryk[1] === 1, k.ryk);
  R.ok("Omamienie: przebicia i stan Flankowanie", k.oma[0] === true && k.oma[1].includes("flankowanie"), k.oma);
  R.ok("Groźba bez literówki", k.grozba === "Groźba", k.grozba);
  R.ok("Otucha: Hart i Zwinność", JSON.stringify(k.otucha) === '["hart","zwinnosc"]', k.otucha);
});

let pomocAtut = null;
await krok("atut Pomoc dodaje okrzyk, jedna pozycja na liście, reakcja", async () => {
  pomocAtut = await dodajZKompendium(H, "atuty", "Pomoc");
  const o = await az(async () => (await okrzyki(H)).find(x => x.nazwa === "Pomoc"), 8000);
  R.ok("okrzyk Pomoc na karcie, z atutu", !!o && o.zrodlo === pomocAtut, o);
  const l = (await lista(H)).filter(z => z.nazwa === "Pomoc");
  R.ok("na liście jedna Pomoc, jako reakcja Okrzyku", l.length === 1 && l[0].rodzaj === "reakcja" && l[0].uzycie === "okrzyk", l);
  // Arkusz: pozycja na zakładce Bitwa w grupie reakcji.
  const ark = await mg.evaluate(async n => { const a = game.actors.getName(n); await a.sheet.render(true); await new Promise(r => setTimeout(r, 800)); return a.sheet.element.innerText.match(/Pomoc/g)?.length ?? 0; }, H);
  R.info(`„Pomoc” na arkuszu: ${ark} razy`);
});

await krok("reakcja Okrzyku zabiera Reakcję, nie Akcję", async () => {
  await mg.evaluate(n => game.actors.getName(n).update({ "system.akcje.wartosc": 2, "system.reakcje.wartosc": 1 }), H);
  const przed = await akt(mg, H);
  await cel(mg);
  await kosci([6]);
  const id = await zListy(H, "Pomoc");
  await czekaj(800);
  const po = await akt(mg, H), w = await wiadomosc(id);
  R.ok("Reakcja −1, Akcje bez zmian", po.R === przed.R - 1 && po.A === przed.A, { przed: [przed.A, przed.R], po: [po.A, po.R] });
  R.ok("karta Pomocy z Zaliczeniami", /Zaliczenia: \d/.test(w.tekst), w.tekst.slice(0, 200));
});

await krok("usunięcie atutu zabiera okrzyk", async () => {
  await mg.evaluate(([n, id]) => game.actors.getName(n).items.get(id).delete(), [H, pomocAtut]);
  const zniknal = await az(async () => !(await okrzyki(H)).some(x => x.nazwa === "Pomoc"), 8000);
  R.ok("okrzyk Pomoc zniknął", zniknal, await okrzyki(H));
});

await krok("ręczny okrzyk zostaje po usunięciu atutu", async () => {
  await dodajZKompendium(H, "okrzyki", "Otucha");
  const at = await dodajZKompendium(H, "atuty", "Tam!");
  await az(async () => (await okrzyki(H)).some(x => x.nazwa === "Tam!"), 8000);
  await mg.evaluate(([n, id]) => game.actors.getName(n).items.get(id).delete(), [H, at]);
  await az(async () => !(await okrzyki(H)).some(x => x.nazwa === "Tam!"), 8000);
  const o = await okrzyki(H);
  R.ok("Otucha (ręczna) jest, Tam! zniknął razem z atutem", o.some(x => x.nazwa === "Otucha" && !x.zrodlo) && !o.some(x => x.nazwa === "Tam!"), o);
});

await krok("Przerażający Ryk: spór z dwoma celami, przebicia przy każdym", async () => {
  await dodajZKompendium(H, "atuty", "Przerażający Ryk");
  await az(async () => (await okrzyki(H)).some(x => x.nazwa === "Przerażający Ryk"), 8000);
  await mg.evaluate(n => game.actors.getName(n).update({ "system.akcje.wartosc": 2 }), H);
  await celuj(A, B);
  await kosci([6]);
  const id = await zListyWOknie(H, "Przerażający Ryk");
  let w = await wiadomosc(id);
  const suk = w.k.wyniki.filter(x => x >= 4).length;
  R.ok("test sporny z dwoma celami", w.k.spor?.cele.length === 2, w.k.spor?.cele.map(c => c.nazwa));
  R.ok("karta mówi, że efekt rośnie z przebić, bez Zaliczeń", /rośnie z przebić/.test(w.tekst) && !/Zaliczenia:/.test(w.tekst), w.tekst.slice(0, 300));
  await odpowiedz(id, 0, [1]);
  await odpowiedz(id, 1, [6]);
  w = await wiadomosc(id);
  const odp = w.k.spor.cele.map(c => c.odpowiedz?.sukcesy);
  const pA = suk - odp[0], pB = suk - odp[1];
  R.info(`Herold ${suk} sukcesów, odpowiedzi ${JSON.stringify(odp)}`);
  R.ok("przy każdym celu „Przebicia”", (w.tekst.match(/Przebicia: \d+/g) ?? []).length === 2, w.tekst.match(/Przebicia: \d+/g));
  R.ok(`Wróg A: Przebicia: ${pA}`, w.tekst.includes(`Przebicia: ${pA}`), w.tekst);
  const r = w.ramki[0];
  R.ok("opis ramki rozpisany na cele", r && r.opis.includes(A) && (pB <= 0 || r.opis.includes(B)), r);
  await mg.screenshot({ path: OUT + "120-ryk-karta.png" });
  R.ok("„Nałóż: T12 Wróg A”", await naloz(id, `Nałóż: ${A}`));
  const e = await az(async () => (await efekty(A)).find(x => x.efekty.some(f => f[1] === "odskok")), 8000);
  R.ok(`Wróg A: Odskok +${pA}`, e?.efekty.some(f => f[1] === "odskok" && f[2] === pA), e);
  if (pB > 0) {
    await naloz(id, `Nałóż: ${B}`);
    const eb = await az(async () => (await efekty(B)).find(x => x.efekty.some(f => f[1] === "odskok")), 8000);
    R.ok(`Wróg B: Odskok +${pB}`, eb?.efekty.some(f => f[1] === "odskok" && f[2] === pB), eb);
  }
});

await krok("Omamienie: stan Flankowanie i Pełna Flanka w oknie ataku", async () => {
  await mg.evaluate(async n => { for (const a of n) { const x = canvas.tokens.placeables.find(t => t.name === a)?.actor ?? game.actors.getName(a); await x.deleteEmbeddedDocuments("Item", x.items.filter(i => i.type === "efekt").map(i => i.id)); } }, [A, B]);
  await dodajZKompendium(H, "okrzyki", "Omamienie");
  await mg.evaluate(n => game.actors.getName(n).update({ "system.akcje.wartosc": 2 }), H);
  await celuj(B);
  await kosci([6]);
  const id = await zListyWOknie(H, "Omamienie");
  await odpowiedz(id, 0, [1]);
  const w = await wiadomosc(id);
  const suk = w.k.wyniki.filter(x => x >= 4).length, razy = Math.floor(suk / 3);
  R.ok("„Nałóż: T12 Wróg B”", await naloz(id, `Nałóż: ${B}`), w.ramki);
  const e = await az(async () => (await efekty(B)).find(x => x.nazwa === "Flanka"), 8000);
  const st = await az(async () => (await akt(mg, B)).stany.flankowanie > 0, 8000);
  R.ok("Wróg B ma stan Flankowanie", st, await akt(mg, B));
  R.ok(`Obrona −${razy} (co 3 przebicia z ${suk})`, e?.efekty.some(f => f[0] === "pula" && f[1] === "obrona" && f[2] === -razy), e);
  // Okno ataku Wroga A na Wroga B: Pełna Flanka zaznaczona, opis o Flankowaniu.
  await celuj(B);
  await mg.evaluate(async ([n, MOD]) => { const { atakuj } = await import(MOD + "walka/atak.mjs"); window.__atak = atakuj(game.actors.getName(n)); }, [A, MOD]);
  const okno = mg.locator(".eleora-okno-testu").last(); await okno.waitFor({ timeout: 10000 });
  const fl = await okno.evaluate(o => { const inp = [...o.querySelectorAll("input[type=checkbox]")].find(i => /^\s*Flanka/.test(i.closest("label, li, tr, div")?.textContent ?? ""));
    const w = inp?.closest("label, li, tr, div");
    return { tekst: (w?.textContent ?? "").replace(/\s+/g, " ").trim(), tip: w?.dataset?.tooltip ?? inp?.dataset?.tooltip ?? w?.title ?? "", zaznaczone: inp?.checked ?? null,
      html: inp ? "" : o.innerHTML.match(/.{0,200}Flanka.{0,200}/s)?.[0] }; });
  await okno.screenshot({ path: OUT + "120-atak-flanka.png" });
  R.ok("w oknie ataku Pełna Flanka zaznaczona z opisem Flankowania", fl.zaznaczone === true && /Flankowanie/.test((fl.tekst ?? "") + (fl.tip ?? "")), fl);
  await okno.locator("[data-action=close]").first().click().catch(() => {});
});

await krok("pola okrzyku w arkuszu przedmiotu", async () => {
  const w = await mg.evaluate(async n => {
    const i = game.actors.getName(n).items.find(i => i.name === "Omamienie"); await i.sheet.render(true); await new Promise(r => setTimeout(r, 800));
    const el = i.sheet.element; const t = el.innerText;
    const r = { koszt: !!el.querySelector("select[name='system.koszt']"), przebicia: el.querySelector("input[name='system.przebicia']")?.checked, tekst: /Liczy przebicia/.test(t) };
    await i.sheet.close(); return r;
  }, H);
  R.ok("arkusz okrzyku: Koszt i „Liczy przebicia” zaznaczone", w.koszt && w.przebicia === true && w.tekst, w);
  const a = await mg.evaluate(async () => {
    const p = game.packs.get("tales-of-eleora-core.atuty"); const i = (await p.getIndex()).find(x => x.name === "Pomoc"); const d = await p.getDocument(i._id);
    await d.sheet.render(true); await new Promise(r => setTimeout(r, 800));
    const v = d.sheet.element.querySelector("input[name='system.okrzyk']")?.value; await d.sheet.close(); return v;
  });
  R.ok("arkusz atutu Pomoc: pole „Dodaje okrzyk” = Pomoc", a === "Pomoc", a);
});

await krok("sprzątanie", async () => {
  await mg.evaluate(async () => { for (const a of game.actors.filter(a => /^T12 /.test(a.name))) await a.delete();
    const s = game.scenes.getName("Arena"); await s.deleteEmbeddedDocuments("Token", s.tokens.filter(t => /^T12 /.test(t.name)).map(t => t.id)); });
  R.ok("posprzątane", true);
});

R.ok("bez błędów w konsoli", mg.bledy.length === 0, mg.bledy.slice(0, 5));
R.podsumuj();
await b.close(); process.exit(0);
