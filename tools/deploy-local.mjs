/**
 * Kopiuje system i moduł z treścią zasad do lokalnego Foundry (zwykła kopia, bez linków):
 * <Data>/systems/tales-of-eleora i <Data>/modules/tales-of-eleora-core.
 * Domyślny folder Data: Windows %LOCALAPPDATA%\FoundryVTT\Data, macOS ~/Library/Application Support/FoundryVTT/Data,
 * Linux ~/.local/share/FoundryVTT/Data.
 * Inną ścieżkę danych można podać zmienną FOUNDRY_DATA (folder „Data”).
 */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";

const KORZEN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DANE_PROGRAMOW = {
  win32: process.env.LOCALAPPDATA ?? path.join(os.homedir(), "AppData", "Local"),
  darwin: path.join(os.homedir(), "Library", "Application Support")
}[process.platform] ?? process.env.XDG_DATA_HOME ?? path.join(os.homedir(), ".local", "share");
const DATA = process.env.FOUNDRY_DATA ?? path.join(DANE_PROGRAMOW, "FoundryVTT", "Data");

/** Pakiet: skąd, dokąd w Data i które elementy. */
const PAKIETY = [
  { zrodlo: KORZEN, cel: path.join("systems", "tales-of-eleora"),
    elementy: ["system.json", "module", "templates", "styles", "lang", "packs", "LICENSE", "README.md"] },
  { zrodlo: path.join(KORZEN, "core"), cel: path.join("modules", "tales-of-eleora-core"), elementy: ["module.json", "packs"] }
];

for (const katalog of ["systems", "modules"]) {
  if (!fs.existsSync(path.join(DATA, katalog))) {
    console.error(`Nie znaleziono folderu ${path.join(DATA, katalog)}. Ustaw FOUNDRY_DATA.`);
    process.exit(1);
  }
}
for (const { zrodlo, cel, elementy } of PAKIETY) {
  const docelowy = path.join(DATA, cel);
  fs.rmSync(docelowy, { recursive: true, force: true });
  fs.mkdirSync(docelowy, { recursive: true });
  for (const e of elementy) {
    const z = path.join(zrodlo, e);
    if (!fs.existsSync(z)) { console.warn(`Pomijam brakujące: ${e}`); continue; }
    fs.cpSync(z, path.join(docelowy, e), { recursive: true, filter: s => !/[\\/](LOCK|LOG|LOG\.old)$/.test(s) });
  }
  console.log(`Skopiowano do ${docelowy}`);
}
