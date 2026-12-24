/**
 * Położenie żetonów na początku i na końcu tury (docs/LICZENIE-STAN.md, partia 2.1). Woła je EleoraCombat
 * (walka/walka.mjs) u aktywnego MG. Liczy z dokumentów sceny żetonu walczącego; bez żetonu albo na heksach nic nie
 * robi, więc gracz zaznacza pozycje sam jak dotąd.
 * - Szkoła Łasicy (warunek `koniecTuryBezPrzeciwnika`): koniec tury bez przeciwnika obok ustawia flagę aktora
 *   `bezPrzeciwnikaNaKoniecTury`; początek jego następnej tury ją zdejmuje.
 * - Smycz (Róża Cieni): początek tury obok postaci pod jej Zaklęciem Umysłu zapisuje Przygotowanie w pamięci walki.
 * - Lęk przed rodzajem broni i typem Bestii: początek tury obok takiego przeciwnika daje kartę z przypomnieniem
 *   o Odskoku (rodzaj albo typ w nawiasie w nazwie atutu, wpisany przy dodaniu atutu do postaci).
 */
import { SYSTEM_ID, RODZAJE_BRONI } from "../config.mjs";
import { sasiaduja, wyborZNazwy, pasujeWybor } from "../rules/polozenie.mjs";
import { siatkaSceny, prostokat, wrogieNaScenie, podZaklecieUmyslu } from "./polozenie.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";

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
