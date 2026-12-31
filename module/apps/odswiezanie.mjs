/** Okno „Odśwież z kompendium”: lista różnic z polami do zaznaczenia, dla jednej karty albo (u MG) dla wszystkich. */
import { SYSTEM_ID } from "../config.mjs";
import { oknoDialogu } from "../wyglad.mjs";
import { listaOdswiezania, odswiezPozycje } from "../postac/odswiezanie.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const { DialogV2 } = foundry.applications.api;

/** Lista jest już otwarta albo zapis trwa: drugie okno pokazałoby to samo. */
let trwa = false;

/** @param {Actor[]} aktorzy  jedna karta albo wszystkie karty świata */
export async function oknoOdswiezania(aktorzy) {
  if (trwa) return ui.notifications.info(L("EL.Odswiez.trwa"));
  trwa = true;
  try {
    const lista = await listaOdswiezania(aktorzy.filter(a => a.isOwner));
    if (!lista.length) return ui.notifications.info(L("EL.Odswiez.aktualne"));
    const wybrane = await zapytaj(lista, aktorzy.length > 1);
    if (!wybrane?.size) return;
    let ile = 0, bledy = 0;
    const pominiete = [];
    for (const { aktor } of lista) {
      if (!wybrane.has(aktor.uuid)) continue;
      // Błąd na jednej karcie nie zatrzymuje pozostałych.
      try {
        const w = await odswiezPozycje(aktor, wybrane.get(aktor.uuid));
        ile += w.ile;
        pominiete.push(...w.pominiete.map(n => `${n} (${aktor.name})`));
      } catch (e) {
        bledy++;
        console.error(`${SYSTEM_ID} | odświeżanie z kompendium`, aktor.name, e);
      }
    }
    if (ile || !bledy) ui.notifications.info(F("EL.Odswiez.gotowe", { ile }));
    if (bledy) ui.notifications.error(L("EL.Odswiez.blad"));
    if (pominiete.length) ui.notifications.warn(F("EL.Odswiez.pominiete", { lista: pominiete.join(", ") }));
  } catch (e) {
    console.error(`${SYSTEM_ID} | odświeżanie z kompendium`, e);
    ui.notifications.error(L("EL.Odswiez.blad"));
  } finally {
    trwa = false;
  }
}

/** @returns {Promise<Map<string, Map<string, string>>|null>}  uuid postaci → (klucz pozycji → odcisk) */
async function zapytaj(lista, zImionami) {
  const pola = okno => [...okno.querySelectorAll("input[data-klucz]")];
  return DialogV2.wait(oknoDialogu({
    window: { title: L("EL.Odswiez.tytul"), resizable: true },
    classes: ["eleora", "eleora-odswiez"],
    position: { width: 620 },
    rejectClose: false,
    content: await foundry.applications.handlebars.renderTemplate(`systems/${SYSTEM_ID}/templates/okna/odswiez.hbs`, {
      zImionami, poczatek: lista.some(g => g.pozycje.some(p => p.poczatek)),
      grupy: lista.map(({ aktor, pozycje }) => ({ uuid: aktor.uuid, nazwa: aktor.name, pozycje }))
    }),
    buttons: [
      { action: "ok", label: L("EL.Odswiez.ok"), icon: "fa-solid fa-rotate", default: true, callback: (ev, przycisk) => {
        const wynik = new Map();
        for (const p of pola(przycisk.form).filter(p => p.checked)) {
          if (!wynik.has(p.dataset.aktor)) wynik.set(p.dataset.aktor, new Map());
          wynik.get(p.dataset.aktor).set(p.dataset.klucz, p.dataset.odcisk);
        }
        return wynik;
      } },
      { action: "anuluj", label: L("EL.Odswiez.anuluj"), icon: "fa-solid fa-xmark", callback: () => null }
    ],
    render: (ev, okno) => {
      for (const b of okno.element.querySelectorAll("[data-zaznacz]")) {
        b.addEventListener("click", () => { for (const p of pola(okno.element)) p.checked = b.dataset.zaznacz === "tak"; });
      }
    }
  }));
}
