import { przegladarka, zaloguj } from "./pom.mjs";
const b = await przegladarka(), p = await zaloguj(b, "Gamemaster");
console.log(await p.evaluate(async () => {
  for (const c of game.combats.contents) await c.delete();
  await ChatMessage.deleteDocuments(game.messages.map(m => m.id));
  for (const a of game.actors.filter(a => /^T7/.test(a.name))) await a.delete();
  const at = v => Object.fromEntries(["sila", "zrecznosc", "krzepa", "wola", "charyzma", "intuicja", "intelekt"].map(k => [k, { wartosc: v, mod: 0 }]));
  const g = game.users.getName("Gracz").id, g2 = game.users.getName("Gracz2").id;
  const nowy = (name, type, u, extra = {}) => Actor.create({ name, type, ownership: { default: 0, ...(u ? { [u]: 3 } : {}) }, system: { atrybuty: at(3), ...extra }, prototypeToken: { actorLink: type === "postac", name } });
  await nowy("T7 Gracz", "postac", g, { heroizm: { wartosc: 5 } }); await nowy("T7 Wróg", "bn"); await nowy("T7 Wróg B", "bn");
  await nowy("T7 Broń", "postac", g2); await nowy("T7 Rozwój", "postac", g2, { pd: { start: 200 } }); await nowy("T7 Bestia", "bestia", g2);
  const s = game.scenes.getName("Arena"); await s.activate(); await s.deleteEmbeddedDocuments("Token", s.tokens.map(t => t.id));
  const l = []; let x = 500; for (const n of ["T7 Gracz", "T7 Wróg", "T7 Wróg B"]) { l.push({ ...(await game.actors.getName(n).getTokenDocument()).toObject(), name: n, x, y: 500 }); x += s.grid.size; }
  await s.createEmbeddedDocuments("Token", l);
  await game.settings.set("tales-of-eleora", "nakladanieEfektow", "recznie"); await game.settings.set("tales-of-eleora", "trybObrony", "sporny");
  return [game.version, game.system.version, s.tokens.size, game.modules.get("tales-of-eleora-core")?.active];
})); await b.close(); process.exit(0);
