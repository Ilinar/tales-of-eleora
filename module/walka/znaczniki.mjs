/**
 * Znaczniki i wybory w walce (rules/znaczniki.mjs): jednorazowy znacznik obrony (Litania Uświęcenia 5), Moc po
 * rozstrzygniętym Ataku (Empatyczne Skupienie), Łaknienie Krwi Krwiopijcy i przeciwnik Analizy (Alchemik 4).
 */
import { SYSTEM_ID } from "../config.mjs";
import {
  znacznikiJednorazowe, emocjeEmpatyczne, emocjeZAtaku, relacjaZetonow, laknieniePoAtaku, celAnalizy, dodajAnalize, LAKNIENIE_MAX
} from "../rules/znaczniki.mjs";
import { normalizuj } from "../rules/arkana.mjs";
import { zetonAktora, sasiadujaZetony } from "./polozenie.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { wykonaj, zarejestruj } from "../czat/socket.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const esc = t => foundry.utils.escapeHTML(String(t ?? ""));

/** Flaga broni z premią Łaknienia Krwi (Krwiopijca). */
export const FLAGA_LAKNIENIA = "laknienie";

/**
 * Obrona przed Atakiem: jednorazowy znacznik obrony (Litania Uświęcenia 5: „automatycznie unikają następnego Ataku”)
 * znika, a czat przypomina, że ten Atak chybia. Obrona idzie dalej zwykłym trybem; skutek Ataku pomija MG albo gracz.
 * @returns {Promise<string[]>}  nazwy zdjętych znaczników
 */
export async function znacznikObrony(aktor) {
  const znaczniki = znacznikiJednorazowe(aktor.items ?? [], "obrona");
  if (!znaczniki.length) return [];
  const nazwy = znaczniki.map(i => i.name);
  await aktor.deleteEmbeddedDocuments("Item", znaczniki.map(i => i.id));
  await naCzat(`<p>${esc(F("EL.Znacznik.obronaCzat", { nazwa: aktor.name, efekt: nazwy.join(", ") }))}</p>`, { aktor });
  return nazwy;
}

/** Nazwy zdolności i atutów aktora. */
const nazwyZdolnosci = aktor => [...(aktor?.items ?? [])].filter(i => ["zdolnosc", "cecha"].includes(i.type)).map(i => i.name);

/**
 * Empatyczne Skupienie po rozstrzygniętym Ataku: obrońca ze Strachem, gdy go trafiono, i postacie z atutem, których
 * żeton stoi obok obrońcy (Gniew: przeciwnik nie trafiony, Radość: sojusznik nie trafiony, Smutek: sojusznik trafiony).
 * Moc dopisuje właściciel postaci albo MG (walka/emocje.mjs → dodajMocZdarzenia). Bez mapy liczy się tylko Strach.
 * @param {Actor} obronca
 * @param {boolean} trafiony
 */
export async function mocPoAtaku(obronca, trafiony) {
  const kandydaci = new Map();
  kandydaci.set(obronca.uuid, { aktor: obronca, ja: true });
  const zeton = zetonAktora(obronca);
  if (zeton) {
    for (const t of canvas.tokens.placeables) {
      if (!t.actor || t === zeton || kandydaci.has(t.actor.uuid)) continue;
      if (!emocjeEmpatyczne(nazwyZdolnosci(t.actor)).length) continue;
      if (!sasiadujaZetony(t.actor, zeton.document.uuid)) continue;
      kandydaci.set(t.actor.uuid, { aktor: t.actor, ja: false, strona: relacjaZetonow(t.document.disposition, zeton.document.disposition) });
    }
  }
  for (const { aktor, ja, strona = "" } of kandydaci.values()) {
    const emocje = emocjeEmpatyczne(nazwyZdolnosci(aktor));
    if (!emocje.length || !aktor.system?.magia?.emocje) continue;
    for (const emocja of emocjeZAtaku({ emocje, trafiony, ja, obok: !ja, strona })) {
      await wykonaj("dodajMoc", { aktor: aktor.uuid, emocja, ile: 1, zrodlo: zrodloEmpatii(emocja) }, aktor.isOwner);
    }
  }
}

const zrodloEmpatii = emocja => F("EL.Znacznik.empatyczne", { emocja: L(`EL.Emocje.${emocja}`) });

/* ---------- Łaknienie Krwi (Krwiopijca) ---------- */

/** Czy broń ma Łaknienie Krwi (pole `laknienie`). */
export const maLaknienie = item => !!item?.system?.laknienie;

/** Premia Łaknienia Krwi zapisana na broni. */
export const premiaLaknienia = item => Math.min(LAKNIENIE_MAX, Math.max(0, Number(item?.getFlag?.(SYSTEM_ID, FLAGA_LAKNIENIA)) || 0));

/**
 * Pozycja okna ataku bronią z Łaknieniem Krwi: premia zapisana na broni, zaznaczona, gdy jest większa od 0.
 * @returns {object[]}
 */
export function wierszLaknienia(item) {
  if (!maLaknienie(item)) return [];
  const premia = premiaLaknienia(item);
  return [{ etykieta: L("EL.Znacznik.laknienie"), wartosc: premia, aktywne: premia > 0, opis: F("EL.Znacznik.laknienieOpis", { ile: premia, max: LAKNIENIE_MAX }) }];
}

/**
 * Po obronie przed atakiem bronią z Łaknieniem Krwi: trafienie dodaje 1 do premii, chybienie ją zeruje; przy premii
 * co najmniej 5 czat ogłasza atak sztyletu na właściciela. Zapis robi właściciel broni albo MG.
 */
export async function laknieniePoObronie(atakujacy, itemId, trafienie) {
  const item = atakujacy?.items?.get(itemId);
  if (!maLaknienie(item)) return;
  await wykonaj("laknienie", { aktor: atakujacy.uuid, item: itemId, trafienie: !!trafienie }, atakujacy.isOwner);
}

async function zapiszLaknienie({ aktor: uuid, item: id, trafienie }) {
  const aktor = await fromUuid(uuid);
  const item = aktor?.items?.get(id);
  if (!maLaknienie(item)) return;
  const przed = premiaLaknienia(item);
  const { premia, glod } = laknieniePoAtaku(przed, { trafienie });
  if (premia !== przed) await item.setFlag(SYSTEM_ID, FLAGA_LAKNIENIA, premia);
  const tekst = glod ? F("EL.Znacznik.laknienieGlod", { bron: item.name, nazwa: aktor.name, ile: glod })
    : F(trafienie ? "EL.Znacznik.laknienieRosnie" : "EL.Znacznik.laknienieZnika", { bron: item.name, ile: premia });
  if (glod || premia !== przed) await naCzat(`<p>${esc(tekst)}</p>`, { aktor });
}

/* ---------- Analiza (Alchemik 4) ---------- */

const ANALIZA = normalizuj("Analiza");

/**
 * Pokazanie Analizy na czacie (zakładka Archetyp): wskazany przeciwnik trafia do zapamiętanych przeciwników Analizy.
 * Ten sam drugi raz albo brak wskazanego: tylko ostrzeżenie (śledzi, nie blokuje).
 */
export async function zapiszAnalize(aktor, nazwa) {
  if (normalizuj(nazwa) !== ANALIZA || !aktor.system?.wybory) return;
  const cel = [...(game.user.targets ?? [])].map(t => t.actor).find(a => a && a !== aktor);
  if (!cel) return ui.notifications.warn(L("EL.Znacznik.analizaBezCelu"));
  const { lista, powtorka } = dodajAnalize(aktor.system.wybory.analiza ?? [], cel.uuid);
  if (powtorka) ui.notifications.warn(F("EL.Znacznik.analizaPowtorka", { cel: cel.name }));
  await aktor.update({ "system.wybory.analiza": lista });
  await naCzat(`<p>${esc(F("EL.Znacznik.analizaCzat", { nazwa: aktor.name, cel: cel.name }))}</p>`, { aktor });
}

/** Wiersze okna obrony: pozycja „Analiza” zaznacza się sama, gdy atakuje przeciwnik bieżącej Analizy. */
export function zaznaczAnalize(aktor, wiersze, atakujacyUuid) {
  const cel = celAnalizy(aktor.system?.wybory?.analiza ?? []);
  if (!cel || !atakujacyUuid || cel !== atakujacyUuid) return wiersze;
  return wiersze.map(w => typeof w.etykieta === "string" && /(^|: )Analiza$/.test(w.etykieta) && w.atut
    ? { ...w, aktywne: true, opis: [w.opis, L("EL.Znacznik.analizaZaznaczona")].filter(Boolean).join(" · ") } : w);
}

export function zarejestrujZnaczniki() {
  zarejestruj("laknienie", zapiszLaknienie);
}
