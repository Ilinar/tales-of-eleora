// Poprawki po przeglądzie listy „Foundry do poprawy”.
import { start, inkantuj, MODLITWA, DOKSOLOGIA, st, ile, znacznik, czekajNa, wRamce, czekaj, az, zeruj, MOD } from "./pomoc-160.mjs";
import { przygotuj, A } from "./160-przygotuj.mjs";
import * as pom from "./pom.mjs";
const { R, mg, gr, krok, koniec } = await start("252");
await krok("przygotuj", async () => { await przygotuj(mg, gr, R); });
await krok("Doksologia po Kości", async () => {
  await zeruj(mg, A.KAP); await mg.evaluate(n => game.actors.getName(n).update({ "system.heroizm.wartosc": 2 }), A.KAP);
  await inkantuj(gr, A.KAP, "Podstawowa Inwokacja", { sel: MODLITWA, k: ile(3), bezKosztu: true });
  R.ok("Litania trwa", await az(async () => (await st(gr, A.KAP)).forma === "wiara"));
  await mg.evaluate(async n => { const a = game.actors.getName(n); await a.createEmbeddedDocuments("Item", [{ name: "T26 trwa", type: "efekt", system: { trwaDo: "zaklecie", uzywajacy: a.uuid } }]); }, A.KAP);
  const od = await znacznik(gr); const { karta } = await inkantuj(gr, A.KAP, null, { sel: DOKSOLOGIA, k: ile(0), bezKosztu: true });
  const z = await czekajNa(gr, od, /Świętokradztwo/); await wRamce(mg, z.id, "", "Przyjmij"); await az(async () => (await st(gr, A.KAP)).stany.zmeczenie === 1);
  const od2 = await znacznik(gr); await pom.menu(gr, karta.id, "Użyj Kości Heroizmu");
  const kom = await czekajNa(gr, od2, /Świętokradztwa nie było/); R.ok("komunikat", !!kom && !/trwa dalej/.test(kom.t), kom?.t);
  R.ok("Zmęczenie cofnięte", await az(async () => !(await st(gr, A.KAP)).stany.zmeczenie)); await czekaj(1500);
  const e = await mg.evaluate(n => game.actors.getName(n).items.filter(i => i.name === "T26 trwa").length, A.KAP);
  R.ok("nic nie trwa, efekt nie wrócił", (await st(gr, A.KAP)).forma === "" && e === 0, e);
});
await krok("Osaczenie", async () => {
  const r = await mg.evaluate(async ([n, M]) => {
    const spij = ms => new Promise(r => setTimeout(r, ms)), P = await import(M + "walka/polozenie.mjs"), { poprawNastawienie } = await import(M + "postac/nastawienie.mjs");
    for (const w of [...game.combats]) await w.delete();
    await canvas.scene.deleteEmbeddedDocuments("Token", canvas.scene.tokens.filter(t => t.name.startsWith("T26")).map(t => t.id)); for (const x of game.actors.filter(x => x.name.startsWith("T26"))) await x.delete();
    { const a = game.actors.getName(n); await a.deleteEmbeddedDocuments("Item", a.items.filter(i => i.name.startsWith("T26")).map(i => i.id)); await a.update({ "system.towarzysze": a.system.towarzysze.filter(u => fromUuidSync(u)) }); }
    const sc = canvas.scene, g = sc.grid.size, a = game.actors.getName(n), k = sc.tokens.find(t => t.name === n), dawni = [...a.system.towarzysze], w = {}, tt = [];
    await k.update({ x: 6*g, y: 6*g, disposition: 1 }, { animate: false });
    for (const [i, q] of [[5,6],[7,6],[6,5],[6,7]].entries()) { const b = await Actor.create({ name: "T26 R" + i, type: "bestia", prototypeToken: { actorLink: i === 3 } }); tt.push((await sc.createEmbeddedDocuments("Token", [(await b.getTokenDocument({ x: q[0]*g, y: q[1]*g })).toObject()]))[0]); }
    w.przed = P.osaczenieZetonu(k);
    // Pies: wrogi towarzysz; jednorazowa zmiana puszczona jeszcze raz.
    const pies = game.actors.get(tt[3].actorId); await a.update({ "system.towarzysze": [pies.uuid] });
    const inni = sc.tokens.filter(t => t.id !== tt[3].id).map(t => [t, t.disposition]);
    await game.settings.set("tales-of-eleora", "nastawieniePoprawione", false); await poprawNastawienie();
    w.pies = [tt[3].disposition, pies.prototypeToken.disposition, tt[0].disposition]; w.zPsem = P.osaczenieZetonu(k);
    // Przeciągnięty na listę: nowa kopia po stronie właściciela.
    await tt[3].update({ disposition: -1 });
    const c = await Combat.create({ scene: sc.id, active: true });
    await c.createEmbeddedDocuments("Combatant", [k, ...tt].map(t => ({ tokenId: t.id, sceneId: sc.id, actorId: t.actorId }))); await c.rollAll(); await c.startCombat(); await spij(1500);
    const ma = () => a.effects.filter(e => e.statuses.has("osaczenie")).length;
    w.start = ma();
    const [od] = await a.createEmbeddedDocuments("Item", [{ name: "T26 odporny", type: "cecha", system: { efekty: [{ rodzaj: "odpornoscNaStan", cel: "negatywne", wartosc: 1 }] } }]);
    w.odporny = P.osaczenieZetonu(k); await c.nextTurn(); await spij(1200); w.poOdpornosci = ma();
    await od.delete(); await c.nextTurn(); await spij(1200); w.bezOdpornosci = ma();
    await c.update({ round: 0, turn: null }); await spij(1200); w.runda0 = ma();
    await c.startCombat(); await spij(1200); w.znow = ma();
    // Stan bez walki: sprząta go ponowne wejście MG.
    await c.delete(); await spij(800); w.koniec = ma();
    await a.ustawStan("osaczenie", 1, { auto: true }); w.sierota = ma(); Hooks.callAll("userConnected", game.user, true); await spij(1000); w.posprzatane = ma();
    // Drugi raz: ręczny zostaje.
    await a.toggleStatusEffect("osaczenie"); Hooks.callAll("userConnected", game.user, true); await spij(800); w.reczny = ma(); await a.toggleStatusEffect("osaczenie");
    await a.update({ "system.towarzysze": dawni }); for (const t of tt) { const b = game.actors.get(t.actorId); await t.delete(); await b?.delete(); }
    return w;
  }, [A.KAP, MOD]);
  R.info(JSON.stringify(r));
  R.ok("4 wrogów osacza", r.przed.osaczony); R.ok("towarzysz przyjazny, obca bestia wroga", r.pies.join() === "1,1,-1", r.pies); R.ok("własny pies nie osacza", !r.zPsem.osaczony && r.zPsem.ile === 3, r.zPsem);
  R.ok("walka: stan", r.start === 1); R.ok("odporny: ani stanu, ani kary", !r.odporny.osaczony && r.poOdpornosci === 0, r); R.ok("po odporności stan wraca", r.bezOdpornosci === 1);
  R.ok("runda 0 zdejmuje, start nakłada", r.runda0 === 0 && r.znow === 1); R.ok("koniec walki zdejmuje", r.koniec === 0); R.ok("osierocony stan sprzątnięty", r.sierota === 1 && r.posprzatane === 0); R.ok("ręczny zostaje", r.reczny === 1);
});
await krok("nowy towarzysz", async () => {
  const d = await mg.evaluate(async n => { const a = game.actors.getName(n), dawni = [...a.system.towarzysze], b = await Actor.create({ name: "T26 Pies", type: "bestia" }); await a.sheet.render(true); await new Promise(r => setTimeout(r, 1000));
    const el = a.sheet.element.querySelector("[data-strefa=towarzysze]"), dt = new DataTransfer(); dt.setData("text/plain", JSON.stringify({ type: "Actor", uuid: b.uuid })); el.dispatchEvent(new DragEvent("drop", { bubbles: true, dataTransfer: dt })); await new Promise(r => setTimeout(r, 2000));
    const nowe = a.system.towarzysze.filter(u => !dawni.includes(u)).map(u => fromUuidSync(u)), w = [a.prototypeToken.disposition, b.prototypeToken.disposition, ...nowe.map(x => x.prototypeToken.disposition)];
    await a.update({ "system.towarzysze": dawni }); for (const x of [...nowe, b]) await x.delete(); await a.sheet.close(); return w; }, A.KAP);
  R.ok("kopia po stronie właściciela", d.length === 3 && d[2] === d[0] && d[1] === -1, d);
});
await koniec();
