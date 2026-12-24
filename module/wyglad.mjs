/**
 * Jeden wygląd systemu: klasy naszych okien i haki, które dają pergamin częściom Foundry (dziennik, tabele
 * losowania, kompendia systemu) i każdej wiadomości czatu. Kolory i reguły są w styles/pergamin.css.
 */
import { SYSTEM_ID, CORE_ID } from "./config.mjs";

/** Klasy każdego naszego okna: pergamin i jasny motyw Foundry, niezależnie od motywu interfejsu. */
export const KLASY_OKNA = ["eleora", "themed", "theme-light"];

/**
 * Opcje okna DialogV2 z naszymi klasami. Każde okno systemu otwieraj przez ten pomocnik:
 * `DialogV2.wait(oknoDialogu({ window: …, buttons: … }))`. Klasy podane w opcjach zostają.
 * @param {object} [opcje]
 * @returns {object}
 */
export function oknoDialogu(opcje = {}) {
  const klasy = (opcje.classes ?? []).filter(k => !k.startsWith("theme-"));
  return { ...opcje, classes: [...new Set([...KLASY_OKNA, ...klasy])] };
}

/** Pakiety, których kompendia dostają pergamin. */
const NASZE_PAKIETY = new Set([SYSTEM_ID, CORE_ID]);

/**
 * Czy okno Foundry ma dostać wygląd systemu: dziennik i jego strony, tabela losowania (wszystkie w świecie,
 * bo system ma jeden wygląd) i okno kompendium systemu albo modułu z treścią zasad.
 * @param {foundry.applications.api.ApplicationV2} app
 */
export function czyPergamin(app) {
  const sheets = foundry.applications.sheets;
  const klasy = [sheets?.journal?.JournalEntrySheet, sheets?.journal?.JournalEntryPageSheet, sheets?.RollTableSheet].filter(Boolean);
  if (klasy.some(k => app instanceof k)) return true;
  const Compendium = foundry.applications.sidebar?.apps?.Compendium;
  return !!Compendium && app instanceof Compendium && NASZE_PAKIETY.has(app.collection?.metadata?.packageName);
}

/**
 * Hook preRenderApplicationV2: przed pierwszym rysowaniem okna Foundry podmienia jego motyw na jasny i dodaje
 * klasę pergaminu. Ramka okna powstaje z options.classes, a klasa „themed” sprawia, że Foundry nie przełączy
 * motywu z powrotem po zmianie ustawień interfejsu.
 */
function nadajPergamin(app, _context, options) {
  if (!options?.isFirstRender || !czyPergamin(app)) return;
  const klasy = app.options.classes;
  for (let i = klasy.length - 1; i >= 0; i--) if (klasy[i].startsWith("theme-")) klasy.splice(i, 1);
  for (const k of ["themed", "theme-light", "eleora-pergamin"]) if (!klasy.includes(k)) klasy.push(k);
}

/** Hook renderChatMessageHTML: każda wiadomość w jasnym motywie, żeby części Foundry w treści pasowały do pergaminu. */
function jasnaWiadomosc(_message, html) {
  html?.classList?.add("themed", "theme-light");
}

export function zarejestrujWyglad() {
  Hooks.on("preRenderApplicationV2", nadajPergamin);
  Hooks.on("renderChatMessageHTML", jasnaWiadomosc);
}
