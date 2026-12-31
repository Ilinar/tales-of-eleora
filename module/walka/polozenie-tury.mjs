/**
 * Położenie żetonów na początku i na końcu tury. Woła je EleoraCombat
 * (walka/walka.mjs) u aktywnego MG. Liczy z dokumentów sceny żetonu walczącego; bez żetonu albo na heksach nic nie
 * robi, więc gracz zaznacza pozycje sam jak dotąd.
 * - Szkoła Łasicy (warunek `koniecTuryBezPrzeciwnika`): koniec tury bez przeciwnika obok ustawia flagę aktora
 *   `bezPrzeciwnikaNaKoniecTury`; początek jego następnej tury ją zdejmuje.
 * - Smycz (Róża Cieni): początek tury obok postaci pod jej Zaklęciem Umysłu zapisuje Przygotowanie w pamięci walki.
 * - Lęk przed rodzajem broni i typem Bestii: początek tury obok takiego przeciwnika daje kartę z przypomnieniem
 *   o Odskoku (rodzaj albo typ w nawiasie w nazwie atutu, wpisany przy dodaniu atutu do postaci).
 * - Przerażenie: początek tury obok jego źródła daje kartę z przypomnieniem o Odskoku.
 */
import { SYSTEM_ID, RODZAJE_BRONI, RODZAJE_RECEPTUR } from "../config.mjs";
import { sasiaduja, wyborZNazwy, pasujeWybor } from "../rules/polozenie.mjs";
import { siatkaSceny, prostokat, wrogieNaScenie, podZaklecieUmyslu, zetonWWalce } from "./polozenie.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { uuidSwiata } from "../rules/towarzysze.mjs";
import { zrodlaStanu } from "./sprawcy.mjs";

const F = (k, d) => game.i18n.format(k, d);
const e = s => foundry.utils.escapeHTML(String(s ?? ""));
const norm = s => String(s ?? "").trim().toLocaleLowerCase("pl");
export const FLAGA_BEZ_PRZECIWNIKA = "bezPrzeciwnikaNaKoniecTury";

/** Żeton walczącego z siatką jego sceny; null bez żetonu albo na heksach. */
function zetonISiatka(combatant) {
  const zeton = combatant?.token;
  const siatka = zeton?.parent ? siatkaSceny(zeton.parent) : null;
  if (!zeton || !siatka || siatka.typ === "heks") return null;
  return { zeton, siatka, Z: prostokat(zeton, siatka) };
}

/** Przeciwnicy stojący obok żetonu (dokumenty). */
const wrogowieObok = ({ zeton, siatka, Z }) => wrogieNaScenie(zeton).filter(t => sasiaduja(Z, prostokat(t, siatka), siatka));

/**
 * Źródło Przerażenia postaci stojące obok prostokąta `Z` (żeton tej samej sceny); null, gdy go tam nie ma, postać nie jest
 * Przerażona albo źródła system nie zna (stan nałożony ręcznie).
 */
export function zrodloPrzerazeniaObok(aktor, zeton, siatka, Z) {
  if (!aktor?.maStan?.("przerazenie")) return null;
  const zrodla = zrodlaStanu(aktor, "przerazenie");
  return zeton.parent.tokens.find(t => t.id !== zeton.id && !t.hidden && t.actor && zrodla.includes(uuidSwiata(t.actor)) && sasiaduja(Z, prostokat(t, siatka), siatka)) ?? null;
}

/** Lęk przed Alchemią: nazwy do porównania z wyborem (nazwa receptury, jej rodzaj i folder, np. „Petardy”). */
export const nazwyPreparatu = receptura => [receptura.name, RODZAJE_RECEPTUR[receptura.system.rodzaj]?.nazwaFolderu ?? "",
  RODZAJE_RECEPTUR[receptura.system.rodzaj] ? game.i18n.localize(RODZAJE_RECEPTUR[receptura.system.rodzaj].etykieta) : ""].filter(Boolean);

/** Nazwy broni przeciwnika do porównania z wyborem: nazwy założonych broni i etykiety ich rodzajów. */
function nazwyBroni(aktor) {
  return aktor.items.filter(i => i.type === "bron" && i.system.zalozona && !i.system.bezBroni).flatMap(i => [i.name,
    ...(i.system.rodzaje ?? []).map(r => RODZAJE_BRONI[r] ? game.i18n.localize(RODZAJE_BRONI[r].etykieta) : r)]);
}

/** Początek tury walczącego: Szkoła Łasicy (zdjęcie flagi), Smycz, Lęk przed bronią i Bestią. */
export async function poczatekTuryPolozenia(combatant) {
  const aktor = combatant?.actor;
  if (!aktor) return;
  if (aktor.getFlag(SYSTEM_ID, FLAGA_BEZ_PRZECIWNIKA) !== undefined) await aktor.unsetFlag(SYSTEM_ID, FLAGA_BEZ_PRZECIWNIKA);
  const m = zetonISiatka(combatant);
  if (!m) return;
  const skrypty = aktor.system.skrypty ?? [];
  const smycz = skrypty.find(s => s.skrypt === "smycz");
  if (smycz && aktor.pamiec) {
    const obok = podZaklecieUmyslu(aktor, m.zeton).find(t => sasiaduja(m.Z, prostokat(t, m.siatka), m.siatka));
    if (obok) {
      await aktor.zapiszZdarzenia(["przygotowanie"], { wszystkie: true });
      await naCzat(`<p>${e(F("EL.Polozenie.smycz", { kto: aktor.name, cel: obok.name, zrodlo: smycz.zrodlo }))}</p>`, { aktor });
    }
  }
  const straszny = zrodloPrzerazeniaObok(aktor, m.zeton, m.siatka, m.Z);
  if (straszny) await naCzat(`<p>${e(F("EL.Polozenie.przerazenieObok", { kto: aktor.name, zrodlo: straszny.name }))}</p>`, { aktor });
  const leki = skrypty.filter(s => s.skrypt === "lekPrzedBronia" || s.skrypt === "lekPrzedBestia");
  if (!leki.length) return;
  const obok = wrogowieObok(m);
  for (const s of leki) {
    const wybor = wyborZNazwy(s.zrodlo);
    if (!wybor) continue;
    const kto = obok.find(t => s.skrypt === "lekPrzedBronia" ? pasujeWybor(wybor, nazwyBroni(t.actor))
      : t.actor.type === "bestia" && pasujeWybor(wybor, [t.actor.system.typ ?? "", t.actor.name]));
    if (kto) await naCzat(`<p>${e(F("EL.Polozenie.lek", { kto: aktor.name, przeciwnik: kto.name, zrodlo: s.zrodlo }))}</p>`, { aktor });
  }
}

/** Koniec tury walczącego: Szkoła Łasicy (flaga, gdy nikt z przeciwników nie stoi obok). */
export async function koniecTuryPolozenia(combatant) {
  const aktor = combatant?.actor;
  if (!aktor || !(aktor.system.atuty ?? []).some(x => x.gdy === "koniecTuryBezPrzeciwnika")) return;
  const m = zetonISiatka(combatant);
  if (!m) return;
  if (!wrogowieObok(m).length) await aktor.setFlag(SYSTEM_ID, FLAGA_BEZ_PRZECIWNIKA, true);
  else if (aktor.getFlag(SYSTEM_ID, FLAGA_BEZ_PRZECIWNIKA) !== undefined) await aktor.unsetFlag(SYSTEM_ID, FLAGA_BEZ_PRZECIWNIKA);
}

/**
 * Lęk przed Magią i Lęk przed Alchemią: postacie stojące obok żetonu `aktor` albo obok żetonów `miejsca` (uuid żetonów
 * celów rzutu preparatem), które mają skrypt `skrypt` z wyborem w nawiasie nazwy atutu pasującym do którejś z `nazwy`.
 * Czat przypomina każdej z nich o Ucieczce. Liczy na scenie żetonu postaci (przy `bezSiebie` na scenie pierwszego celu),
 * nie na scenie oglądanej przez klienta; bez żetonu albo na heksach nic nie robi. Ta sama para (bojący się i sprawca) dostaje przypomnienie
 * najwyżej raz na LEK_PRZERWA_MS, bo każde Słowo formuły Arkanów to osobna Inkantacja.
 * @param {Actor} aktor  kto wyzwala magię albo używa preparatu
 * @param {"lekPrzedMagia"|"lekPrzedAlchemia"} skrypt
 * @param {string[]} nazwy  nazwy rodzaju magii albo preparatu do porównania z wyborem
 * @param {{miejsca?: string[], co?: string, bezSiebie?: boolean}} [o]  `co`: nazwa zaklęcia albo preparatu do wiadomości;
 *   `bezSiebie`: liczą się tylko `miejsca` (preparat rzucony w cele), nie pole tego, kto go używa
 */
const LEK_PRZERWA_MS = 60_000;
const ostatnieLeki = new Map();

export async function przypomnijLek(aktor, skrypt, nazwy, { miejsca = [], co = "", bezSiebie = false } = {}) {
  try {
    const moj = bezSiebie ? null : zetonWWalce(aktor);
    const cele = miejsca.map(u => fromUuidSync(u, { strict: false })).filter(d => d?.parent);
    const scena = moj?.parent ?? cele[0]?.parent ?? null;
    const siatka = scena ? siatkaSceny(scena) : null;
    if (!siatka || siatka.typ === "heks") return;
    const zrodla = [moj, ...cele.filter(d => d.parent === scena)].filter(Boolean);
    if (!zrodla.length) return;
    const P = zrodla.map(d => ({ id: d.id, R: prostokat(d, siatka) }));
    for (const t of scena.tokens) {
      const a = t.actor;
      if (!a || a === aktor || t.hidden || a.maStan?.("nieprzytomnosc")) continue;
      const lek = (a.system.skrypty ?? []).find(s => s.skrypt === skrypt && pasujeWybor(wyborZNazwy(s.zrodlo), nazwy));
      if (!lek) continue;
      const R = prostokat(t, siatka);
      if (!P.some(p => p.id !== t.id && sasiaduja(R, p.R, siatka))) continue;
      const klucz = `${skrypt}|${t.uuid}|${aktor.uuid}`;
      if (Date.now() - (ostatnieLeki.get(klucz) ?? 0) < LEK_PRZERWA_MS) continue;
      ostatnieLeki.set(klucz, Date.now());
      await naCzat(`<p>${e(F("EL.Polozenie.lekUcieczka", { kto: t.name, sprawca: aktor.name, co: co || nazwy[0] || "", zrodlo: lek.zrodlo }))}</p>`, { aktor: a });
    }
  } catch (err) {
    console.error(`${SYSTEM_ID} | Lęk przed Magią albo Alchemią`, err);
  }
}
