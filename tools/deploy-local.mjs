/**
 * Kopiuje system do lokalnego Foundry (zwykła kopia, bez linków):
 * %LOCALAPPDATA%\FoundryVTT\Data\systems\tales-of-eleora
 * Inną ścieżkę danych można podać zmienną FOUNDRY_DATA (folder „Data”).
 */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";

const KORZEN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = process.env.FOUNDRY_DATA ?? path.join(process.env.LOCALAPPDATA ?? path.join(os.homedir(), "AppData", "Local"), "FoundryVTT", "Data");
const CEL = path.join(DATA, "systems", "tales-of-eleora");
const ELEMENTY = ["system.json", "module", "templates", "styles", "lang", "packs", "LICENSE", "README.md"];

if (!fs.existsSync(path.join(DATA, "systems"))) {
  console.error(`Nie znaleziono folderu ${path.join(DATA, "systems")}. Ustaw FOUNDRY_DATA.`);
  process.exit(1);
}
fs.rmSync(CEL, { recursive: true, force: true });
fs.mkdirSync(CEL, { recursive: true });
for (const e of ELEMENTY) {
  const z = path.join(KORZEN, e);
  if (!fs.existsSync(z)) { console.warn(`Pomijam brakujące: ${e}`); continue; }
  fs.cpSync(z, path.join(CEL, e), { recursive: true, filter: s => !/[\\/](LOCK|LOG|LOG\.old)$/.test(s) });
}
console.log(`Skopiowano do ${CEL}`);
