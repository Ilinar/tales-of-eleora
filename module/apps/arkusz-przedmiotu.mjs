/** Arkusz przedmiotu: broń, pancerz, tarcza, przedmiot, cecha (jeden szablon z sekcjami zależnymi od typu). */
import { SYSTEM_ID, ATRYBUTY, UMIEJETNOSCI, UMIEJETNOSCI_BOJOWE, TYPY_OBRAZEN, RODZAJE_BRONI, RODZAJE_CECH, MIEJSCA_PRZEDMIOTU } from "../config.mjs";

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ItemSheetV2 } = foundry.applications.sheets;

const opcje = (obj, f = v => v) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, game.i18n.localize(f(v))]));

export class ArkuszPrzedmiotu extends HandlebarsApplicationMixin(ItemSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["eleora", "arkusz-przedmiotu"],
    position: { width: 520, height: "auto" },
    window: { resizable: true },
    form: { submitOnChange: true },
    actions: {
      dodajWpis: ArkuszPrzedmiotu.#dodajWpis,
      usunWpis: ArkuszPrzedmiotu.#usunWpis
    }
  };

  static PARTS = { arkusz: { template: `systems/${SYSTEM_ID}/templates/item/przedmiot.hbs`, scrollable: [".tresc"] } };

  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const item = this.document;
    const bojowe = Object.fromEntries(UMIEJETNOSCI_BOJOWE.map(k => [k, UMIEJETNOSCI[k]]));
    return Object.assign(ctx, {
      item, s: item.system, typ: item.type, edytowalny: this.isEditable,
      [`typ_${item.type}`]: true,
      opcjeAtrybutow: opcje(ATRYBUTY, v => v.etykieta),
      opcjeUmiejetnosci: { "": game.i18n.localize("EL.Bron.samAtrybut"), ...opcje(bojowe, v => v.etykieta), ...opcje(UMIEJETNOSCI, v => v.etykieta) },
      opcjeTypow: opcje(TYPY_OBRAZEN),
      opcjeTypowZBrakiem: { "": game.i18n.localize("EL.Brak"), ...opcje(TYPY_OBRAZEN) },
      opcjeRodzajow: opcje(RODZAJE_BRONI, v => v.etykieta),
      opcjeKategorii: { lekka: game.i18n.localize("EL.Bron.lekka"), ciezka: game.i18n.localize("EL.Bron.ciezka"), dystansowa: game.i18n.localize("EL.Bron.dystansowa") },
      opcjeCech: opcje(RODZAJE_CECH),
      opcjeMiejsc: opcje(MIEJSCA_PRZEDMIOTU),
      opisHTML: await foundry.applications.ux.TextEditor.implementation.enrichHTML(item.system.opis, { relativeTo: item, secrets: item.isOwner })
    });
  }

  static async #dodajWpis(ev, el) {
    const sciezka = el.dataset.sciezka;
    const pole = this.document.system.schema.getField(sciezka.replace(/^system\./, ""));
    const lista = foundry.utils.deepClone(foundry.utils.getProperty(this.document._source, sciezka) ?? []);
    lista.push(pole.element.getInitialValue());
    await this.document.update({ [sciezka]: lista });
  }

  static async #usunWpis(ev, el) {
    const sciezka = el.dataset.sciezka;
    const lista = foundry.utils.deepClone(foundry.utils.getProperty(this.document._source, sciezka) ?? []);
    lista.splice(Number(el.dataset.indeks), 1);
    await this.document.update({ [sciezka]: lista });
  }
}
