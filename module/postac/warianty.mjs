/**
 * Pusty atut przy dodaniu do postaci (CechaData._preCreate w data/items.mjs), jak umiejętności „(Dowolna)” w WFRP4e:
 * - atut z `warianty`: okno z wariantami z kompendium „Atuty” i ze świata; wybrany wariant zastępuje cały pusty atut
 *   (nazwa, ikona, pola, efekty), więc dalej hook createItem (postac/rozwoj.mjs) widzi już wariant. „Wpisz własny”
 *   (albo grupa bez wariantów) daje atut z opisem pustego atutu i nazwą „Grupa: tekst”;
 * - atut z `doNazwy`: okno z pytaniem, odpowiedź trafia do nazwy w nawiasie.
 * Zamknięcie okna przerywa dodanie. Pytanie dostaje tylko użytkownik, który dodaje atut; kopia aktora, dodawanie z kodu
 * (opcje eleoraBezPytan, eleoraSynchronizacja, eleoraBezWariantu) i bestie nie pytają.
 */
import { listaWyboru, oknoListy, infoNaLiscie, WLASNY_WPIS } from "./rozwoj.mjs";
import {
  wariantyZListy, nazwaZDopiskiem, nazwaWlasnegoWariantu, tekstWariantu, kosztWlasnego, opisWlasnegoWariantu
} from "../rules/warianty.mjs";
import { oknoDialogu } from "../wyglad.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const { DialogV2 } = foundry.applications.api;

/** Czy dodanie ma zapytać: atut na postaci albo BN-ie, dodaje go ten użytkownik, nie z kodu. */
function trzebaPytac(item, opcje, user) {
  const aktor = item.parent;
  if (!(aktor instanceof Actor) || aktor.type === "bestia") return false;
  if ((user?.id ?? user) !== game.user.id) return false;
  return !(opcje?.eleoraBezPytan || opcje?.eleoraSynchronizacja || opcje?.eleoraBezWariantu);
}

/**
 * Pytanie o wariant albo dopisek do nazwy; zmienia dane tworzonego atutu.
 * @param {Item} item  tworzony atut (jeszcze nie zapisany)
 * @returns {Promise<false|void>}  false: użytkownik zamknął okno, atut nie powstaje
 */
export async function pytajOWariant(item, opcje, user) {
  if (!trzebaPytac(item, opcje, user)) return;
  const przedrostek = item.system.warianty.trim();
  if (przedrostek) {
    const wynik = await wybierzWariant(item, przedrostek, opcje);
    if (wynik === false) return false;
  }
  const pytanie = item.system.doNazwy.trim();
  if (!pytanie) return;
  const tekst = await zapytajOTekst(item.name, pytanie);
  if (tekst === null) return false;
  // Bez pytania na postaci: kopia atutu przeciągnięta na inną kartę nie zapyta drugi raz.
  item.updateSource({ name: nazwaZDopiskiem(item.name, tekst), "system.doNazwy": "" });
}

/**
 * Okno z wariantami grupy; wybrany wariant albo własny wpis zastępuje pusty atut. Warianty wybrane już przy tym samym
 * dodawaniu (kilka pustych atutów naraz) zapisuje `opcje.eleoraWybraneWarianty`, żeby się nie powtórzyły.
 */
async function wybierzWariant(item, przedrostek, opcje) {
  const lista = await listaWyboru("atuty", "cecha", ["koszt", "rodzaj", "warianty"]);
  const wszystkie = wariantyZListy(lista, przedrostek);
  const wybrane = (opcje.eleoraWybraneWarianty ??= []);
  const posiadane = [...item.parent.items.filter(i => i.type === "cecha").map(i => i.name), ...wybrane];
  const doWyboru = wariantyZListy(lista, przedrostek, posiadane).map(x => ({ ...x, info: infoNaLiscie("cecha", x.system) }));

  let uuid = doWyboru.length
    ? await oknoListy({ tytul: F("EL.Warianty.tytul", { nazwa: item.name }), lista: doWyboru, wlasny: true, etykietaWlasnego: "EL.Warianty.wlasny" })
    : WLASNY_WPIS;
  if (!uuid) return false;

  if (uuid === WLASNY_WPIS) {
    const tekst = await zapytajOTekst(item.name, L(doWyboru.length ? "EL.Warianty.wpisz" : "EL.Warianty.brak"));
    const nazwa = tekst === null ? "" : nazwaWlasnegoWariantu(przedrostek, tekstWariantu(przedrostek, tekst), wszystkie.map(x => x.nazwa));
    if (!nazwa) return false;
    // Wpisana nazwa istniejącego wariantu daje ten wariant, a nie jego kopię z opisem pustego atutu.
    const istniejacy = wszystkie.find(x => x.nazwa.toLocaleLowerCase("pl") === nazwa.toLocaleLowerCase("pl"));
    if (!istniejacy) {
      const koszt = kosztWlasnego(wszystkie);
      item.updateSource({
        name: nazwa, "system.warianty": "", "system.opis": opisWlasnegoWariantu(item.system.opis),
        ...(koszt === null ? {} : { "system.koszt": koszt })
      });
      if (koszt === null && !opcje.eleoraZaDarmo) ui.notifications.info(F("EL.Warianty.ustawKoszt", { nazwa }));
      wybrane.push(nazwa);
      return;
    }
    uuid = istniejacy.uuid;
  }

  const wariant = await fromUuid(uuid);
  if (!wariant) return false;
  const dane = game.items.fromCompendium(wariant);
  item.updateSource({
    name: dane.name, img: dane.img, system: { ...dane.system, notatkaMG: dane.system.notatkaMG || item.system.notatkaMG }, effects: dane.effects ?? [], flags: dane.flags ?? {},
    _stats: { compendiumSource: dane._stats?.compendiumSource ?? null, duplicateSource: dane._stats?.duplicateSource ?? null }
  });
  wybrane.push(dane.name);
}

/** Okno z jednym polem tekstowym; null po zamknięciu. */
async function zapytajOTekst(tytul, pytanie) {
  const wynik = await DialogV2.prompt(oknoDialogu({
    window: { title: tytul },
    classes: ["eleora"],
    position: { width: 380 },
    content: `<label class="eleora-pytanie">${foundry.utils.escapeHTML(pytanie)}<input type="text" name="tekst" autofocus></label>`,
    rejectClose: false,
    ok: { label: L("EL.Warianty.ok"), icon: "fa-solid fa-check", callback: (ev, przycisk) => przycisk.form.elements.tekst.value }
  }));
  return wynik ?? null;
}
