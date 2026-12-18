/** Arkusz przedmiotu: broń, pancerz, tarcza, przedmiot, cecha, archetyp, typ, plemię, stan (jeden szablon z sekcjami zależnymi od typu). */
import {
  SYSTEM_ID, ATRYBUTY, UMIEJETNOSCI, UMIEJETNOSCI_BOJOWE, TYPY_OBRAZEN, RODZAJE_BRONI, RODZAJE_CECH, MIEJSCA_PRZEDMIOTU, EFEKTY_ATUTOW,
  RODZAJE_RECEPTUR, WYWOLANIA, WARUNKI_ATAKU, KATEGORIE_PANCERZA
} from "../config.mjs";
import { zapamietajEdytory, przywrocEdytory } from "./edytor-opisu.mjs";
import { parsujKoszt } from "../rules/zdolnosci.mjs";

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ItemSheetV2 } = foundry.applications.sheets;

const opcje = (obj, f = v => v) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, game.i18n.localize(f(v))]));

/** Etykieta celu efektu atutu: atrybut, umiejętność albo EL.Atut.cel.<klucz>. */
export const etykietaCelu = cel => ATRYBUTY[cel]?.etykieta ?? UMIEJETNOSCI[cel]?.etykieta ?? `EL.Atut.cel.${cel}`;

/** Wiersze efektów atutu do edycji: opcje celu zależą od rodzaju, pola dodatkowe tylko tam, gdzie mają sens. */
function efektyDoEdycji(efekty) {
  return efekty.map(e => {
    const def = EFEKTY_ATUTOW[e.rodzaj] ?? EFEKTY_ATUTOW.pula;
    return {
      ...e,
      opcjeCelu: def.cele ? Object.fromEntries(def.cele.map(c => [c, game.i18n.localize(etykietaCelu(c))])) : null,
      reakcja: e.rodzaj === "reakcja",
      maWartosc: !["reakcja", "obrazenia", "zamiana"].includes(e.rodzaj),
      maNaPoziom: e.rodzaj === "statystyka" || e.rodzaj === "pula",
      maTyp: e.rodzaj === "obrazenia",
      maAtrybut: e.rodzaj === "zamiana",
      maAtak: e.rodzaj === "bron",
      maZawsze: ["pula", "obrazenia", "bron", "zamiana"].includes(e.rodzaj)
    };
  });
}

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
      opcjePancerza: { "": game.i18n.localize("EL.Brak"), ...opcje(KATEGORIE_PANCERZA) },
      opcjeCech: opcje(RODZAJE_CECH),
      opcjeEfektow: Object.fromEntries(Object.keys(EFEKTY_ATUTOW).map(k => [k, game.i18n.localize(`EL.Atut.rodzaj.${k}`)])),
      opcjeAtakuEfektu: Object.fromEntries(["", ...WARUNKI_ATAKU].map(k => [k, game.i18n.localize(`EL.Atut.atak.${k || "kazdy"}`)])),
      opcjeAtrybutowZBrakiem: { "": game.i18n.localize("EL.Brak"), ...opcje(ATRYBUTY, v => v.etykieta) },
      efekty: item.type === "cecha" ? efektyDoEdycji(item.system.efekty) : [],
      opcjeMiejsc: opcje(MIEJSCA_PRZEDMIOTU),
      opcjeReceptur: opcje(RODZAJE_RECEPTUR, v => v.etykieta),
      opcjeUmiejetnosciZBrakiem: { "": game.i18n.localize("EL.Bron.samAtrybut"), ...opcje(UMIEJETNOSCI, v => v.etykieta) },
      opcjePrzeciw: { "": game.i18n.localize("EL.Okrzyk.zwykly"), hart: game.i18n.localize("EL.Okrzyk.przeciwHart") },
      opcjeWywolan: { "": game.i18n.localize("EL.Brak"), ...opcje(WYWOLANIA) },
      kosztPoprawny: item.type !== "akcja" || !!parsujKoszt(item.system.koszt),
      opcjeWszystkichUmiejetnosci: opcje(UMIEJETNOSCI, v => v.etykieta),
      ekwipunekPrzedmiotu: ["bron", "pancerz", "tarcza", "przedmiot"].includes(item.type),
      maPoziomy: item.type === "archetyp" || item.type === "typ",
      poziomyEdycja: (item.system.poziomy ?? []).map((p, i) => ({ ...p, numer: i + 1 })),
      opcjeDrog: item.type === "typ" && item.system.drogi.length
        ? { "": game.i18n.localize("EL.Brak"), ...Object.fromEntries(item.system.drogi.map(d => [d.nazwa, d.nazwa])) } : null,
      opisHTML: await foundry.applications.ux.TextEditor.implementation.enrichHTML(item.system.opis, { relativeTo: item, secrets: item.isOwner })
    });
  }

  _preSyncPartState(partId, nowy, poprzedni, stan) {
    super._preSyncPartState(partId, nowy, poprzedni, stan);
    zapamietajEdytory(poprzedni, stan);
  }

  _syncPartState(partId, nowy, poprzedni, stan) {
    super._syncPartState(partId, nowy, poprzedni, stan);
    przywrocEdytory(this, nowy, stan);
  }

  /** Po zmianie rodzaju efektu jego cel może nie pasować: ustaw wtedy pierwszy dozwolony. */
  _prepareSubmitData(event, form, formData, updateData) {
    const dane = super._prepareSubmitData(event, form, formData, updateData);
    const efekty = dane.system?.efekty;
    if (efekty && typeof efekty === "object") {
      for (const e of Object.values(efekty)) {
        const cele = EFEKTY_ATUTOW[e?.rodzaj]?.cele;
        if (cele && !cele.includes(e.cel)) e.cel = cele[0];
      }
    }
    return dane;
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
