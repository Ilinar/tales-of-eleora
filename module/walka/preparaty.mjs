/**
 * Preparaty alchemiczne w walce z atutów (config.PREPARATY_ATUTOW): Podpalona Broń, Tatuaż Mazari: Salamandra i Ropucha.
 * Użycie atutu z listy akcji pyta o recepturę i zakłada na postać efekt czasowy z polem `preparat`. Póki trwa, okno
 * ataku ma pozycję preparatu (karta ataku pokazuje jego efekt na celu), a po obronie czat pokazuje efekt na atakującym.
 * Obliczenia: rules/skrypty.mjs.
 */
import { IKONY_PRZEDMIOTOW, PREPARATY_ATUTOW, RODZAJE_RECEPTUR, PREPARATY_RZUCANE } from "../config.mjs";
import { preparatyPostaci, preparatyObroncy } from "../rules/skrypty.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { daneNakladania } from "./efekty-czasowe.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const e = s => foundry.utils.escapeHTML(s ?? "");

/** Opis receptury jako zwykły tekst (karta czatu ataku pokazuje go bez HTML). */
function samTekst(html) {
  const div = document.createElement("div");
  div.innerHTML = html ?? "";
  return div.textContent.replace(/\s+/g, " ").trim();
}

/** Okno wyboru receptury (gdy postać zna kilka pasujących). */
async function wybierzRecepture(atut, receptury) {
  const opcje = receptury.map(r => `<option value="${r.id}">${e(r.name)}</option>`).join("");
  return foundry.applications.api.DialogV2.wait({
    window: { title: atut.name },
    content: `<label>${L("EL.Preparat.wybierz")} <select name="receptura">${opcje}</select></label>`,
    buttons: [{ action: "ok", label: L("EL.Zdolnosc.uzyj"), default: true, callback: (ev, przycisk) => przycisk.form?.elements.receptura?.value ?? null }],
    rejectClose: false
  });
}

/**
 * Użycie atutu z preparatem: wybór receptury, koszt (śledzi, nie blokuje), efekt czasowy na postaci i wiadomość w czacie.
 * Ten sam atut użyty ponownie zastępuje poprzedni preparat.
 * @param {Actor} aktor
 * @param {Item} atut  atut ze skryptem z PREPARATY_ATUTOW
 * @param {{koszt?: "akcja"|"reakcja"|"darmowa", szybki?: boolean}} [o]
 */
export async function uzyjPreparatu(aktor, atut, { koszt = "akcja", szybki = false } = {}) {
  const cfg = PREPARATY_ATUTOW[atut?.system?.skrypt];
  if (!cfg) return null;
  const receptury = aktor.items.filter(i => i.type === "receptura" && i.system.rodzaj === cfg.rodzaj)
    .sort((a, b) => a.name.localeCompare(b.name, "pl"));
  if (!receptury.length) {
    ui.notifications.warn(F("EL.Preparat.brak", { rodzaj: L(RODZAJE_RECEPTUR[cfg.rodzaj]?.etykieta ?? "") }));
    return null;
  }
  let receptura = receptury[0];
  if (!szybki && receptury.length > 1) {
    const id = await wybierzRecepture(atut, receptury);
    if (!id) return null;
    receptura = aktor.items.get(id) ?? receptura;
  }
  if (koszt === "akcja") await aktor.uzyjAkcji();
  else if (koszt === "reakcja") await aktor.uzyjReakcji();

  const klucz = `preparat:${atut.id}`;
  const stare = aktor.items.filter(i => i.type === "efekt" && i.system.klucz === klucz).map(i => i.id);
  if (stare.length) await aktor.deleteEmbeddedDocuments("Item", stare);
  const preparat = { skrypt: atut.system.skrypt, zrodlo: atut.name, nazwa: receptura.name, opis: samTekst(receptura.system.opis), receptura: receptura.id };
  // „Do końca tury”: tury liczy ten, kto teraz ma turę w walce postaci (Podpalona Broń jako reakcja w cudzej turze).
  const walka = game.combats.find(c => c.started && c.combatants.some(x => x.actor?.uuid === aktor.uuid));
  const liczacy = (cfg.turaBiezaca && walka?.combatant?.actor?.uuid) || aktor.uuid;
  await aktor.createEmbeddedDocuments("Item", [{
    name: `${atut.name}: ${receptura.name}`, type: "efekt", img: receptura.img || IKONY_PRZEDMIOTOW.efekt,
    system: { efekty: [], stany: [], tury: cfg.tury, swiezy: false, zrodlo: `${aktor.name}: ${atut.name}`, klucz, aktywna: true,
      koniec: cfg.koniec, uzywajacy: liczacy, preparat }
  }]);
  const czas = cfg.tury > 0 ? F("EL.Efekt.ileTur", { ile: cfg.tury }) : L("EL.Efekt.bezLimitu");
  return naCzat(`<h3>${e(atut.name)}: ${e(receptura.name)}</h3><p><em>${e(L(`EL.Zdolnosc.rodzaj.${koszt}`))} · ${e(czas)}</em></p>`
    + `<p>${e(F("EL.Preparat.czat", { nazwa: aktor.name, preparat: receptura.name }))}</p>${preparat.opis ? `<p>${e(preparat.opis)}</p>` : ""}`, { aktor });
}

/**
 * Preparat z listy akcji (efekt „darmowe: preparatReakcja”, Alchemik: Zawsze pod ręką): wybór receptury postaci poza
 * rzucanymi (config.PREPARATY_RZUCANE: wymagają Ataku), koszt (śledzi, nie blokuje), −1 sztuka, gdy postać ma ich
 * kilka na karcie, i karta w czacie z opisem i przyciskiem „Nałóż” efektu receptury. Na kogo działa, decyduje gracz.
 * @param {Actor} aktor
 * @param {{nazwa: string}} z  pozycja listy akcji
 * @param {{koszt?: "akcja"|"reakcja"|"darmowa", szybki?: boolean, ulga?: string}} [o]  `ulga`: źródło innego kosztu
 * @returns {Promise<ChatMessage|null>}  null: brak receptury albo zamknięte okno
 */
export async function uzyjReceptury(aktor, z, { koszt = "reakcja", szybki = false, ulga = "" } = {}) {
  const receptury = aktor.items.filter(i => i.type === "receptura" && !PREPARATY_RZUCANE.includes(i.system.rodzaj))
    .sort((a, b) => a.name.localeCompare(b.name, "pl"));
  if (!receptury.length) {
    ui.notifications.warn(L("EL.Preparat.brakDoUzycia"));
    return null;
  }
  let receptura = receptury[0];
  if (!szybki && receptury.length > 1) {
    const id = await wybierzRecepture({ name: z.nazwa }, receptury);
    if (!id) return null;
    receptura = aktor.items.get(id) ?? receptura;
  }
  if (koszt === "akcja") await aktor.uzyjAkcji();
  else if (koszt === "reakcja") await aktor.uzyjReakcji();
  // Sztuki przy sobie: 0 znaczy, że postać ich nie liczy (śledzi, nie blokuje), więc nic nie ubywa.
  const ilosc = receptura.system.ilosc ?? 0;
  if (ilosc > 0) await receptura.update({ "system.ilosc": ilosc - 1 });
  const nazwaKosztu = L(`EL.Zdolnosc.rodzaj.${koszt}`);
  const tekstKosztu = ulga ? F("EL.Ulga.wiersz", { zrodlo: ulga, koszt: nazwaKosztu }) : nazwaKosztu;
  const zostalo = ilosc > 0 ? F("EL.Preparat.zostalo", { ile: ilosc - 1 }) : "";
  const opis = samTekst(receptura.system.opis);
  const nakladanie = daneNakladania(aktor, receptura);
  return naCzat(`<h3>${e(z.nazwa)}: ${e(receptura.name)}</h3><p><em>${e([tekstKosztu, zostalo].filter(Boolean).join(" · "))}</em></p>`
    + `<p>${e(F("EL.Preparat.czat", { nazwa: aktor.name, preparat: receptura.name }))}</p>${opis ? `<p>${e(opis)}</p>` : ""}`,
  { aktor, ...(nakladanie ? { nakladanie: { ...nakladanie, uzycie: true } } : {}) });
}

/** Przyciski „Nałóż” z efektem receptury (pole `czasowy`), jeśli go ma. `cele`: na kogo. */
export function nakladanieReceptury(aktor, recepturaId, cele = null) {
  const d = daneNakladania(aktor, aktor.items.get(recepturaId));
  if (d && cele) d.cele = cele;
  return d;
}

/**
 * Po obronie: preparaty obrońcy, które działają na atakującego (Salamandra przy każdym ataku, Ropucha przy trafieniu),
 * jako wiadomość z opisem receptury i jej przyciskiem „Nałóż” na atakującego.
 */
export async function preparatyPoObronie(obronca, atakujacy, { trafienie = false, odnosnik = null, poZmianie = false } = {}) {
  for (const p of preparatyObroncy(preparatyPostaci(obronca.items.contents), { trafienie, tylkoZalezne: poZmianie })) {
    const nakladanie = nakladanieReceptury(obronca, p.receptura, [{ aktor: atakujacy.uuid, nazwa: atakujacy.name }]);
    // Ropucha (tylko przy trafieniu): przycisk liczy trafienie z aktualnej karty ataku.
    if (nakladanie && odnosnik && PREPARATY_ATUTOW[p.skrypt]?.gdyAtakowany === "trafienie") nakladanie.zAtaku = { ...odnosnik, warunek: "trafienie" };
    await naCzat(`<h3>${e(p.zrodlo)}: ${e(p.nazwa)}</h3>`
      + `<p>${e(F("EL.Preparat.naAtakujacego", { nazwa: obronca.name, cel: atakujacy.name, preparat: p.nazwa }))}</p>`
      + (p.warunek ? `<p><em>${e(L(p.warunek))}</em></p>` : "") + (p.opis ? `<p>${e(p.opis)}</p>` : ""),
    { aktor: obronca, ...(nakladanie ? { nakladanie } : {}) });
  }
}
