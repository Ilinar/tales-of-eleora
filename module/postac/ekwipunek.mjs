/**
 * Rzeczy w Ekwipunku: przenoszenie między miejscami, dobywanie z kafelka, „Zwróć”, „Rozpakuj” i wyrzucanie sztuk.
 * Reguły liczy rules/miejsca.mjs, tu są zapisy i komunikaty. System ostrzega, ale na wszystko pozwala.
 */
import { SYSTEM_ID } from "../config.mjs";
import { rozlozEkwipunek, rzeczyEkwipunku, rodzajPojemnika, pasujeDoPasa, podzialSztuk, miejscaSztuk, przeniesSztuke, usunSztuke, miejscePoUpuszczeniu,
  zmianaReki } from "../rules/miejsca.mjs";
import { PUSTY_RZUT } from "../rules/rzucona.mjs";
import { zdolnosciPostaci, parsujKoszt } from "../rules/zdolnosci.mjs";
import { uzyjZdolnosci, podstawoweAkcje } from "../walka/zdolnosci.mjs";
import { rozpakowanyZestaw } from "./rozwoj.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const TYPY = ["bron", "pancerz", "tarcza", "przedmiot", "receptura"];
const poleReki = item => ({ bron: "zalozona", tarcza: "uzywana" })[item.type] ?? "";

export function zarejestrujEkwipunek() {
  // Broń i tarcza odłożona do plecaka, pasa albo schowka wychodzi z ręki, także gdy miejsce zmieniono na arkuszu przedmiotu.
  Hooks.on("preUpdateItem", (item, zmiany) => {
    if (item.type === "receptura") return przytnijSztuki(item, zmiany);
    const pole = poleReki(item), miejsce = foundry.utils.getProperty(zmiany, "system.miejsce");
    // Broń, która przestaje być rzucona (podniesiona, zwrócona, przeciągnięta, zmieniona na arkuszu), nie pamięta już rzutu.
    if (item.type === "bron" && item._source.system.miejsce === "rzucona" && miejsce !== undefined && miejsce !== "rzucona") {
      foundry.utils.setProperty(zmiany, "system.rzut", { ...PUSTY_RZUT, dalsze: [] });
    }
    if (!pole || miejsce === undefined || miejsce === "uzbrojenie" || miejsce === item._source.system.miejsce) return;
    const doReki = foundry.utils.getProperty(zmiany, `system.${pole}`) === true && item._source.system[pole] !== true;
    if (!doReki) foundry.utils.setProperty(zmiany, `system.${pole}`, false);
  });
  // Nowa rzecz staje na końcu, więc to ona, a nie noszona wcześniej, bywa ponad limit.
  Hooks.on("preCreateItem", item => {
    if (!TYPY.includes(item.type) || !item.parent || item.parent.type === "bestia") return;
    const pole = poleReki(item);
    // Kopia rzuconej broni na innej postaci: tamten rzut jej nie dotyczy, więc trafia do uzbrojenia.
    const rzucil = item.type === "bron" && item._source.system.miejsce === "rzucona"
      ? game.messages.get(item._source.system.rzut?.karta)?.getFlag(SYSTEM_ID, "karta")?.aktor : null;
    if (rzucil && rzucil !== item.parent.uuid) item.updateSource({ system: { miejsce: "uzbrojenie", zalozona: false, rzut: { ...PUSTY_RZUT, dalsze: [] } } });
    item.updateSource({ sort: naKoncu(item.parent), ...(pole && item._source.system.miejsce !== "uzbrojenie" ? { [`system.${pole}`]: false } : {}) });
  });
}

/** Zużyte sztuki preparatu schodzą też z zapisu miejsc, żeby nowo zrobione trafiały pod rękę, a nie tam, gdzie leżały stare. */
function przytnijSztuki(item, zmiany) {
  const ilosc = foundry.utils.getProperty(zmiany, "system.ilosc");
  if (ilosc === undefined) return;
  for (const [pole, ile] of Object.entries(miejscaSztuk({ ...item._source.system, ilosc }))) {
    if (foundry.utils.getProperty(zmiany, pole) === undefined && foundry.utils.getProperty(item._source, pole) !== ile) foundry.utils.setProperty(zmiany, pole, ile);
  }
}

const naKoncu = aktor => Math.max(0, ...rzeczyEkwipunku(aktor.items).map(i => Number(i.sort) || 0)) + CONST.SORT_INTEGER_DENSITY;

/**
 * Nowa kolejność rzeczy po upuszczeniu jednej na drugą: idąca w dół staje za nią, idąca w górę przed nią.
 * @returns {object[]}  zmiany `sort` dla updateEmbeddedDocuments
 */
function kolejnosc(aktor, item, cel) {
  const rzeczy = rzeczyEkwipunku(aktor.items);
  const wDol = rzeczy.indexOf(item) < rzeczy.indexOf(cel);
  const siblings = rzeczy.filter(i => i !== item);
  return foundry.utils.performIntegerSort(item, { target: cel, siblings, sortBefore: !wDol }).map(({ target, update }) => ({ _id: target.id, ...update }));
}

/**
 * Rzecz upuszczona na ramkę Ekwipunku. Rzecz, która nie ma tam sensu, zostaje na swoim miejscu. Niepasująca do pasa
 * trafia do niego z ostrzeżeniem. Preparat przenosi się po jednej sztuce, inna rzecz w całości.
 * @param {Actor} aktor
 * @param {Item} item
 * @param {string} ramka   rules/miejsca.mjs → RAMKI
 * @param {{skad?: string, cel?: Item|null}} [o]  `skad`: skąd bierze się sztuka preparatu; `cel`: rzecz, na którą upuszczono
 */
export async function przenies(aktor, item, ramka, { skad = "", cel = null } = {}) {
  const uklad = rozlozEkwipunek(aktor.items);
  const gdzie = uklad.miejsca.get(item.id) ?? "";
  const sort = cel && cel !== item && TYPY.includes(cel.type) ? kolejnosc(aktor, item, cel) : [];
  const zapisz = (zmiana = {}) => {
    const zmiany = sort.map(x => x._id === item.id ? { ...x, ...zmiana } : x);
    if (Object.keys(zmiana).length && !zmiany.some(x => x._id === item.id)) zmiany.push({ _id: item.id, ...zmiana });
    return zmiany.length ? aktor.updateEmbeddedDocuments("Item", zmiany) : null;
  };
  // Pancerz i broń naturalna zmieniają na karcie tylko kolejność.
  const tuLezy = item.type === "pancerz" ? "naSobie" : gdzie === "bezMiejsca" ? "uzbrojenie" : "";
  if (tuLezy && tuLezy === ramka) return zapisz();
  // Rzucona broń upuszczona na listę „Rzucone” (stoi w ramce Uzbrojenia) dalej jest rzucona.
  if (gdzie === "rzucone" && cel && uklad.miejsca.get(cel.id) === "rzucone") return zapisz();
  const miejsce = miejscePoUpuszczeniu(item, ramka);
  if (!miejsce) return ui.notifications.info(F("EL.Miejsce.nieTu", { nazwa: item.name }));
  if ((ramka === "pasBroni" || ramka === "pasPreparatow") && miejsce === "pas" && !pasujeDoPasa(item, ramka)) {
    ui.notifications.warn(F("EL.Miejsce.niePasuje", { nazwa: item.name, pas: uklad[ramka]?.pojemnik.name ?? L(`EL.Pojemnik.${ramka}`) }));
  }
  const przypomnij = () => ui.notifications.info(F("EL.Miejsce.interakcja", { co: item.name }));

  if (item.type === "receptura") {
    const podzial = podzialSztuk(item.system);
    const z = podzial[skad] > 0 ? skad : ["reka", "pas", "plecak", "schowek"].find(k => podzial[k] > 0);
    const zmiana = z && przeniesSztuke(item.system, z, miejsce);
    if (!zmiana) return zapisz();
    if (z === "plecak" && miejsce !== "schowek") przypomnij();
    return zapisz(zmiana);
  }

  const rodzaj = rodzajPojemnika(item), pas = rodzaj === "pasBroni" || rodzaj === "pasPreparatow";
  // Pas upuszczony na „Na sobie” jest zdjęty, a na każdą inną ramkę założony.
  const zalozony = pas && miejsce === "podreczny" ? ramka !== "naSobie" : null;
  const zmiana = {
    ...(item._source.system.miejsce === miejsce ? {} : { "system.miejsce": miejsce }),
    ...(zalozony === null || item.system.aktywna === zalozony ? {} : { "system.aktywna": zalozony })
  };
  if (!Object.keys(zmiana).length) return zapisz();
  if (gdzie === "plecak" && miejsce !== "schowek" && miejsce !== "plecak") przypomnij();
  // Rzecz bez wskazanego sąsiada staje na końcu, żeby nie wypchnąć ponad limit tej, która już tam jest.
  if (!sort.length) zmiana.sort = naKoncu(aktor);
  await zapisz(zmiana);
  // Pas odłożony do schowka zabiera z ręki broń, którą z niego dobyto.
  if (rodzaj === "pasBroni" && miejsce === "schowek") {
    const zPasa = (uklad.pasBroni?.pojemnik === item ? [...uklad.pasBroni.kafelki, ...uklad.pasBroni.ponad] : []).map(k => k.rzecz)
      .filter(i => i._source.system[poleReki(i)]);
    if (zPasa.length) await aktor.updateEmbeddedDocuments("Item", zPasa.map(i => ({ _id: i.id, [`system.${poleReki(i)}`]: false })));
  }
}

/** Akcja „Dobycie” z zasad (content/akcje/dobycie.md); bez kompendium akcji taka sama pozycja złożona tutaj. */
export function pozycjaDobycia() {
  return zdolnosciPostaci({ podstawowe: podstawoweAkcje() }).find(z => z.wywolanie === "dobycie")
    ?? { klucz: "podstawowe::Dobycie", nazwa: L("EL.Ekwipunek.dobycie"), koszt: parsujKoszt("reakcja Dobycia"), opis: "", zrodlo: "", poziom: null,
      grupa: "podstawowe", itemId: null, wywolanie: "dobycie", uzycie: null };
}

/**
 * „Dobądź” i „W ręku” na kafelku: Dobycie wskazanej rzeczy, które zużywa Reakcję (walka/zdarzenia-akcji.mjs → dobycie).
 * `bezReakcji` (Shift): sama poprawka pomyłki, bez Reakcji i bez karty na czacie.
 */
export async function dobadz(aktor, item, { bezReakcji = false } = {}) {
  const pole = poleReki(item);
  if (!pole) return;
  if (!bezReakcji) return uzyjZdolnosci(aktor, pozycjaDobycia(), { rzecz: item.id });
  const { _id, ...zmiana } = zmianaReki(item, item.system[pole] === false, rozlozEkwipunek(aktor.items).miejsca.get(item.id));
  return item.update(zmiana);
}

/** „Zwróć”: rzucona broń wraca do uzbrojenia bez kosztu, ale nie do ręki. „Podnieś” jest w walka/podnoszenie.mjs. */
export const zwroc = item => item.update({ "system.miejsce": "uzbrojenie", [`system.${poleReki(item)}`]: false, sort: naKoncu(item.parent) });

/** „Rozpakuj” przy zestawie i własnym pakiecie: jeden zestaw zmienia się w swoje rzeczy. */
export async function rozpakuj(aktor, item) {
  if (!(Number(item.system.ilosc) > 0)) return;
  const dane = item.toObject(), brak = [];
  const kilka = (Number(item.system.ilosc) || 0) > 1;
  // Od stanu albo plemienia jest jedna sztuka: znacznik dostają rzeczy z ostatniego zestawu.
  if (kilka) delete dane.flags?.[SYSTEM_ID]?.odPoczatku;
  const rzeczy = await rozpakowanyZestaw(dane, brak);
  if (!rzeczy) {
    if (brak.length) ui.notifications.warn(F("EL.Rozwoj.brakEkwipunku", { lista: brak.join(", ") }));
    return;
  }
  // Preparat dokłada się do receptury, którą postać już ma na karcie, żeby nie było jej dwa razy.
  const nowe = [], dolozone = new Map();
  for (const r of rzeczy) {
    const jest = r.type === "receptura" && aktor.items.find(i => i.type === "receptura" && i.name === r.name);
    if (!jest) { nowe.push(r); continue; }
    const z = dolozone.get(jest.id) ?? { _id: jest.id, "system.ilosc": jest.system.ilosc, "system.wSchowku": jest.system.wSchowku };
    z["system.ilosc"] += r.system.ilosc ?? 0;
    z["system.wSchowku"] += r.system.wSchowku ?? 0;
    dolozone.set(jest.id, z);
  }
  if (dolozone.size) await aktor.updateEmbeddedDocuments("Item", [...dolozone.values()]);
  if (nowe.length) await aktor.createEmbeddedDocuments("Item", nowe);
  if (kilka) await item.update({ "system.ilosc": item.system.ilosc - 1 });
  else await item.delete();
  return naCzat(`<p>${foundry.utils.escapeHTML(F("EL.Ekwipunek.rozpakowany", { nazwa: item.name, lista: rzeczy.map(r => r.system?.ilosc > 1 ? `${r.name} ×${r.system.ilosc}` : r.name).join(", ") }))}</p>`, { aktor });
}

/** Kosz przy preparacie: znika jedna sztuka z tego miejsca, receptura zostaje na karcie. */
export function wyrzucSztuke(item, skad) {
  const zmiana = usunSztuke(item.system, skad);
  return zmiana && item.update(zmiana);
}
