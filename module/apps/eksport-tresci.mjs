/**
 * Menu kompendium (prawy przycisk, tylko MG) → „Zapisz do pliku dla Podręcznika”: wszystkie wpisy w jednym pliku JSON,
 * z którego tools/import-tresci.mjs robi pliki w content/.
 */
import { SYSTEM_ID } from "../config.mjs";
import { daneEksportu } from "../rules/eksport.mjs";

export function zarejestrujEksport() {
  Hooks.on("getCompendiumContextOptions", (app, opcje) => {
    opcje.push({
      label: "EL.Eksport.zapisz",
      icon: "fa-solid fa-file-arrow-down",
      visible: li => game.user.isGM && ["Item", "Actor"].includes(game.packs.get(li.dataset.pack)?.documentName),
      onClick: (event, li) => zapisz(game.packs.get(li.dataset.pack))
    });
  });
}

async function zapisz(pack) {
  try {
    // Postacie i BN-i nie trafiają do Podręcznika, więc nie zapisujemy ich danych do pliku.
    const wszystkie = await pack.getDocuments();
    const dokumenty = wszystkie.filter(d => pack.documentName === "Item" || d.type === "bestia");
    if (!dokumenty.length) return void ui.notifications.warn("EL.Eksport.pusto", { localize: true });
    const dane = JSON.stringify(daneEksportu(dokumenty.map(d => d.toObject())), null, 2);
    foundry.utils.saveDataToFile(dane, "application/json", `podrecznik-${pack.metadata.name}.json`);
    ui.notifications.info(game.i18n.format("EL.Eksport.zapisano", { ile: dokumenty.length }));
    const pominiete = wszystkie.length - dokumenty.length;
    if (pominiete) ui.notifications.warn(game.i18n.format("EL.Eksport.pominieto", { ile: pominiete }));
  } catch (e) {
    console.error(`${SYSTEM_ID} | zapis kompendium do pliku`, e);
    ui.notifications.error("EL.Eksport.blad", { localize: true });
  }
}
