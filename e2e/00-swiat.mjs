// Przygotowuje świeży świat testowy: włącza moduł z treścią zasad, tworzy konta Gracz i Gracz2 (bez haseł) i scenę „Arena”.
// Niczego nie usuwa, więc można go uruchomić drugi raz. Uruchomienie: node 00-swiat.mjs
import { przegladarka, zaloguj, Raport } from "./lib.mjs";

const MODUL = "tales-of-eleora-core";
const R = new Raport(), b = await przegladarka();
let mg = await zaloguj(b, "Gamemaster");

const modul = await mg.evaluate(async id => {
  if (!game.modules.get(id)) return "brak";
  if (game.modules.get(id).active) return "włączony";
  await game.settings.set("core", "moduleConfiguration", { ...game.settings.get("core", "moduleConfiguration"), [id]: true });
  return "włączam";
}, MODUL);
if (modul === "brak") {
  console.error("Foundry nie widzi modułu z treścią zasad. Uruchom „npm run build” w folderze projektu i włącz serwer jeszcze raz.");
  await b.close(); process.exit(1);
}
if (modul === "włączam") { await mg.context().close(); mg = await zaloguj(b, "Gamemaster"); }

const wynik = await mg.evaluate(async id => {
  for (const name of ["Gracz", "Gracz2"]) if (!game.users.getName(name)) await User.create({ name, role: CONST.USER_ROLES.PLAYER });
  const scena = game.scenes.getName("Arena")
    ?? await Scene.create({ name: "Arena", width: 2000, height: 1400, grid: { size: 100 }, backgroundColor: "#335533" });
  await scena.activate();
  return { foundry: game.version, system: `${game.system.id} ${game.system.version}`, modul: game.modules.get(id).active,
    konta: game.users.map(u => u.name), scena: game.scenes.active?.name, bestie: game.packs.get(`${id}.bestiariusz`)?.index.size ?? 0 };
}, MODUL);
R.info(JSON.stringify(wynik));
R.ok("moduł z treścią zasad jest włączony", wynik.modul && wynik.bestie > 0);
R.ok("są konta Gamemaster, Gracz i Gracz2", ["Gamemaster", "Gracz", "Gracz2"].every(n => wynik.konta.includes(n)));
R.ok("scena Arena jest aktywna", wynik.scena === "Arena");
R.podsumuj();
await b.close(); process.exit(0);
