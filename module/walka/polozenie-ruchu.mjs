/**
 * Położenie żetonów po ruchu (docs/LICZENIE-STAN.md, partia 2.1): karty w czacie, które zależą od drogi żetonu.
 * Woła je hook moveToken z walka/zdarzenia-akcji.mjs (tylko aktywny MG, w trwającej walce sceny żetonu). Liczy z
 * dokumentów sceny ruchu, nie z planszy MG. Na heksach nic nie robi (jak Wojskowe Przygotowanie).
 * - Postawa Czapli: ruch żetonu zapisuje w pamięci walki zdarzenie `ruchZetonu` (warunek `poPrzygotowaniuBezRuchu`).
 * - Przyczajony w dymie (Cień): przeciwnik, który rusza się po obszarze Pyłu postaci, daje kartę z jej Atakiem Okazyjnym.
 * - Postawa Strzelecka (Łowca): po Przygotowaniu Oznaczony przeciwnik w ruchu w zasięgu naładowanej broni dystansowej.
 * - Kontrola (Treser): po Przygotowaniu ruch przeciwnika w zasięgu ataku towarzysza przypomina o Okazji!.
 * - Znienacka (Rzezimieszek): ruch zakończony na Pełnej Flance przeciwnika daje kartę z Atakiem Okazyjnym na niego.
 * - Pogoń (Turak): przeciwnik wychodzi z zasięgu broni białej postaci, czat przypomina o reakcji Pogoń.
 * - Zamęt (Wichrzyciel): pierwszy ruch po reakcji Zamęt wypisuje postacie mijane po drodze.
 * - Pętla (atut): ruch po co najmniej 3 polach obok przeciwnika przypomina o reakcji Pętla.
 * - Zniknięcie (Wargin): pierwszy ruch po Skoku w tej turze, zakończony co najmniej 3 m od najbliższego przeciwnika,
 *   przypomina o teście Ukrywania.
 * - Bezpieczeństwo (Obrońca) i Taktyka Obronna (Mistrz Stada): efekt, który trwa, dopóki postać stoi obok innej,
 *   znika, gdy po ruchu którejkolwiek z nich przestają sąsiadować.
 * - Miraż (Rzezimieszek) i Marsz Ognia (Mazari): walka/zdarzenia-zapisane.mjs.
 * Karty tylko śledzą: niczego nie zużywają i nie blokują.
 */
import { WARUNKI_GDY, SYSTEM_ID } from "../config.mjs";
import { polaDrogi } from "../rules/zdarzenia-akcji.mjs";
import { punktyNaDrodze } from "../rules/obszary-skutki.mjs";
import { wZasiegu, zasiegBroni, zasiegZAtutow, flanka, stronaNastawienia, widoczneZetony, ruchWZasiegu, wyjscieZZasiegu,
  mijaneNaDrodze, polaDrogiObok, sasiaduja, metryMiedzy } from "../rules/polozenie.mjs";
import { bronPrzeladowana } from "../rules/skrypty.mjs";
import { premieStatystyk, puleAtrybutow } from "../rules/atuty.mjs";
import { siatkaSceny, prostokat, przytomny, wrogieNaScenie, uzbrojony } from "./polozenie.mjs";
import { obszaryNaScenie } from "./obszary.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { zdarzeniaPoRuchu } from "./zdarzenia-zapisane.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const e = s => foundry.utils.escapeHTML(String(s ?? ""));
const skrypt = (aktor, klucz) => (aktor?.system?.skrypty ?? []).find(s => s.skrypt === klucz) ?? null;
const dystansowa = i => i.system.kategoria === "dystansowa" || (i.system.rodzaje ?? []).includes("dystansowa");

/** Zasięg broni białej w metrach (najdłuższa założona broń z premiami z atutów); null bez broni białej. */
export function zasiegWrecz(aktor) {
  if (aktor.type === "bestia") return 1 + zasiegZAtutow(aktor.system.atuty ?? [], []);
  const bronie = aktor.items.filter(i => i.type === "bron" && i.system.zalozona && !i.system.bezBroni && !dystansowa(i));
  if (!bronie.length) return null;
  return Math.max(...bronie.map(i => (zasiegBroni(i.system.zasieg) ?? 1) + zasiegZAtutow(aktor.system.atuty ?? [], i.system.rodzaje ?? [])));
}

/** Zasięg najdalszej założonej i naładowanej broni dystansowej w metrach; null bez takiej broni. */
function zasiegNaladowanej(aktor) {
  const premia = Math.max(0, premieStatystyk(aktor.system.atuty ?? [], puleAtrybutow(aktor.system)).zasiegDystansowy ?? 0);
  const z = aktor.items.filter(i => i.type === "bron" && i.system.zalozona && dystansowa(i)
    && bronPrzeladowana([{ przeladowanie: i.system.przeladowanie, naladowana: i.system.ladowanie?.naladowana }]))
    .map(i => zasiegBroni(i.system.zasieg) ?? 0).filter(x => x > 1);
  return z.length ? Math.max(...z) + premia : null;
}

/** Czy postać oznaczyła ten żeton (albo jego aktora) jako cel Oznaczenia. */
const oznaczyl = (g, zeton) => (g.system.walka?.cele ?? []).some(w => w.oznaczenie
  && ((!!w.token && w.token === zeton.uuid) || (!!w.aktor && w.aktor === zeton.actor?.uuid)));

/** Żeton towarzysza postaci na scenie żetonu (pierwszy z listy `system.towarzysze`, który tam stoi). */
function zetonyTowarzyszy(g, scena) {
  const uuidy = new Set(g.system.towarzysze ?? []);
  if (!uuidy.size) return [];
  return [...scena.tokens].filter(t => t.actor && przytomny(t) && (uuidy.has(t.actor.uuid) || uuidy.has(`Actor.${t.actorId}`)));
}

/** Czy droga żetonu przechodzi przez region (punkty drogi w pikselach; błąd Foundry znaczy „nie”). */
function drogaPrzezObszar(punkty, region, zeton) {
  return punkty.some(p => {
    try { return region.testPoint({ x: p.x, y: p.y, elevation: Number(zeton.elevation) || 0 }); } catch { return false; }
  });
}

/** Karta z przyciskiem Ataku Okazyjnego postaci `kto` na żeton `cel` (ten sam przycisk co przy Wojskowym Przygotowaniu). */
const kartaOkazji = (tekst, kto, cel) => naCzat(`<p>${e(tekst)}</p>`, {
  aktor: kto, flagi: { okazjeMagii: { przyciski: [{ kto: kto.uuid, token: cel.uuid, etykieta: L("EL.Atak.okazyjny") }] } } });

/**
 * Wszystkie sprawdzenia po ruchu jednego żetonu.
 * @param {TokenDocument} zeton  żeton po ruchu (dokument ma już pozycję końcową)
 * @param {{x: number, y: number}[]} droga  punkty drogi w pikselach (start i kolejne punkty)
 */
export async function polozeniePoRuchu(zeton, droga) {
  const aktor = zeton.actor;
  if (!aktor) return;
  await ruchCzapli(aktor);
  const siatka = zeton.parent ? siatkaSceny(zeton.parent) : null;
  if (!siatka || siatka.typ === "heks") return;
  const size = siatka.rozmiar;
  const w = Number(zeton.width) || 1, h = Number(zeton.height) || 1;
  const punkty = punktyNaDrodze(droga, size / 2);
  const pola = polaDrogi(punkty.map(p => ({ x: p.x / size, y: p.y / size }))).map(p => ({ x: p.x, y: p.y, w, h }));
  if (pola.length < 2) return;
  // Środki żetonu na drodze w pikselach (obszar Pyłu sprawdza się po punktach, nie po polach).
  const srodki = pola.map(p => ({ x: (p.x + w / 2) * size, y: (p.y + h / 2) * size }));
  for (const t of wrogieNaScenie(zeton)) {
    const g = t.actor;
    if (!g || g === aktor || !przytomny(t)) continue;
    const G = prostokat(t, siatka);
    const zasiegi = z => pola.map(p => wZasiegu(p, G, z, siatka));
    // Przyczajony w dymie: droga przez obszar Pyłu tej postaci.
    const dym = skrypt(g, "przyczajonyWDymie");
    if (dym && obszaryNaScenie({ rodzaj: "pyl", aktor: g }, zeton.parent).some(r => drogaPrzezObszar(srodki, r, zeton)))
      await kartaOkazji(F("EL.Polozenie.przyczajonyWDymie", { kto: zeton.name, straznik: g.name, zrodlo: dym.zrodlo }), g, zeton);
    const poPrzygotowaniu = g.pamiec ? g.warunekZdarzen()({ po: "przygotowanie", okres: "wlasnaTura" }) : false;
    // Postawa Strzelecka: Oznaczony, naładowana broń dystansowa, ruch w jej zasięgu.
    const postawa = skrypt(g, "postawaStrzelecka");
    if (postawa && poPrzygotowaniu && oznaczyl(g, zeton)) {
      const z = zasiegNaladowanej(g);
      if (z && ruchWZasiegu(zasiegi(z)))
        await kartaOkazji(F("EL.Polozenie.postawaStrzelecka", { kto: zeton.name, straznik: g.name, zrodlo: postawa.zrodlo }), g, zeton);
    }
    // Kontrola: ruch w zasięgu ataku towarzysza.
    const kontrola = skrypt(g, "kontrola");
    if (kontrola && poPrzygotowaniu) {
      const tow = zetonyTowarzyszy(g, zeton.parent).find(tt => {
        const z = zasiegWrecz(tt.actor);
        return z !== null && ruchWZasiegu(pola.map(p => wZasiegu(p, prostokat(tt, siatka), z, siatka)));
      });
      if (tow) await naCzat(`<p>${e(F("EL.Polozenie.kontrola", { kto: zeton.name, straznik: g.name, towarzysz: tow.name, zrodlo: kontrola.zrodlo }))}</p>`, { aktor: g });
    }
    // Pognębienie (Oprawca): Przerażony przeciwnik rusza się w zasięgu broni białej.
    const pognebienie = skrypt(g, "pognebienie");
    if (pognebienie && aktor.maStan?.("przerazenie")) {
      const z = zasiegWrecz(g);
      if (z !== null && ruchWZasiegu(zasiegi(z)))
        await kartaOkazji(F("EL.Polozenie.pognebienie", { kto: zeton.name, straznik: g.name, zrodlo: pognebienie.zrodlo }), g, zeton);
    }
    // Pogoń: wyjście z zasięgu broni białej.
    const pogon = skrypt(g, "pogon");
    if (pogon) {
      const z = zasiegWrecz(g);
      if (z !== null && wyjscieZZasiegu(zasiegi(z)))
        await naCzat(`<p>${e(F("EL.Polozenie.pogon", { kto: zeton.name, straznik: g.name, zrodlo: pogon.zrodlo }))}</p>`, { aktor: g });
    }
  }
  await znienacka(zeton, siatka);
  await zamet(zeton, pola, siatka);
  await petla(zeton, pola, siatka);
  await znikniecie(zeton, siatka);
  // Miraż i Marsz Ognia (walka/zdarzenia-zapisane.mjs).
  await zdarzeniaPoRuchu(zeton, pola, siatka);
  await odejsciaOdSasiada(zeton.parent, siatka);
}

/** Pętla: tyle różnych pól drogi obok przeciwnika wystarcza do reakcji (atut Pętla). */
export const PETLA_POLA = 3;

/**
 * Pętla: ruch po co najmniej PETLA_POLA polach sąsiadujących z przeciwnikiem. Liczy jeden ruch żetonu, nie sumę ruchów
 * w turze (docs/DO-DECYZJI.md, „Liczenie: położenie”).
 */
async function petla(zeton, pola, siatka) {
  const aktor = zeton.actor;
  const s = skrypt(aktor, "petla");
  if (!s) return;
  for (const t of wrogieNaScenie(zeton)) {
    if (!t.actor || !przytomny(t)) continue;
    const ile = polaDrogiObok(pola, prostokat(t, siatka), siatka);
    if (ile >= PETLA_POLA) await naCzat(`<p>${e(F("EL.Polozenie.petla", { kto: aktor.name, cel: t.name, ile, zrodlo: s.zrodlo }))}</p>`, { aktor });
  }
}

/** Zniknięcie: najmniejsza odległość do najbliższego przeciwnika po Skoku (metry między żetonami). */
export const ZNIKNIECIE_METRY = 3;

/**
 * Zniknięcie (bestia, skrypt `znikniecie`): pierwszy ruch żetonu po Skoku w tej turze (pamięć walki) kończy się co
 * najmniej ZNIKNIECIE_METRY od najbliższego przytomnego przeciwnika, więc czat przypomina o teście Ukrywania.
 */
async function znikniecie(zeton, siatka) {
  const aktor = zeton.actor;
  const s = skrypt(aktor, "znikniecie");
  if (!s || !aktor.pamiec) return;
  if (!aktor.warunekZdarzen()({ po: "uzycie:skok", okres: "tura", przed: ["ruchZnikniecia"] })) return;
  await aktor.zapiszZdarzenia(["ruchZnikniecia"], { wszystkie: true });
  const A = prostokat(zeton, siatka);
  const wrogie = wrogieNaScenie(zeton).filter(t => t.actor && przytomny(t)).map(t => metryMiedzy(A, prostokat(t, siatka), siatka));
  const najblizej = wrogie.length ? Math.min(...wrogie) : Infinity;
  if (najblizej + 1e-6 < ZNIKNIECIE_METRY) return;
  await naCzat(`<p>${e(F("EL.Polozenie.znikniecie", { kto: zeton.name, zrodlo: s.zrodlo, metry: Number.isFinite(najblizej) ? najblizej : "—" }))}</p>`, { aktor });
}

/** Flaga efektu z uuid postaci, obok której trzeba stać, żeby efekt trwał (Taktyka Obronna: wybrany towarzysz). */
export const FLAGA_PRZY = "przy";

/**
 * Efekty po Zasłonie (skrypt `poZaslonie` nakładającego), które trwają, dopóki właściciel stoi obok nakładającego.
 * Poziom archetypu ma jeden skrypt, a poziom 8 Obrońcy ma już `poZaslonie`, więc rozpoznaje je nazwa efektu.
 */
export const EFEKTY_OBOK_NAKLADAJACEGO = ["Bezpieczeństwo"];

/**
 * Postać, obok której musi stać właściciel efektu: flaga FLAGA_PRZY albo efekt z EFEKTY_OBOK_NAKLADAJACEGO (wtedy
 * nakładający). null, gdy efekt nie zależy od sąsiedztwa.
 */
function kotwicaEfektu(ef) {
  const przy = ef.getFlag?.(SYSTEM_ID, FLAGA_PRZY);
  if (przy) return { uuid: przy, zrodlo: ef.name };
  const u = ef.system?.uzywajacy;
  const kto = u ? fromUuidSync(u, { strict: false }) : null;
  return EFEKTY_OBOK_NAKLADAJACEGO.includes(ef.name) && skrypt(kto, "poZaslonie") ? { uuid: u, zrodlo: ef.name } : null;
}

/** Żeton postaci o tym uuid na liście (także niepołączony żeton tej postaci ze świata). */
const zetonPostaci = (zetony, uuid) => zetony.find(t => t.actor?.uuid === uuid || `Actor.${t.actorId}` === uuid) ?? null;

/**
 * Bezpieczeństwo, Taktyka Obronna: efekt trwa, dopóki jego właściciel stoi obok wskazanej postaci. Po każdym ruchu na
 * scenie zdejmuje efekty tych, którzy przestali sąsiadować, i pisze o tym w czacie. Bez żetonu tej postaci na scenie
 * efekt zostaje.
 */
async function odejsciaOdSasiada(scena, siatka) {
  const zetony = [...scena.tokens].filter(t => t.actor);
  for (const t of zetony) {
    for (const ef of t.actor.items.filter(i => i.type === "efekt")) {
      const k = kotwicaEfektu(ef);
      const przy = k ? zetonPostaci(zetony, k.uuid) : null;
      if (!przy || przy === t || sasiaduja(prostokat(t, siatka), prostokat(przy, siatka), siatka)) continue;
      await ef.delete();
      await naCzat(`<p>${e(F("EL.Polozenie.odejscie", { kto: t.name, przy: przy.name, efekt: ef.name }))}</p>`, { aktor: t.actor });
    }
  }
}

/** Postawa Czapli: ruch żetonu kończy warunek „po Przygotowaniu, bez Ruchu”. */
async function ruchCzapli(aktor) {
  if (!aktor.pamiec || !(aktor.system.atuty ?? []).some(x => x.gdy === "poPrzygotowaniuBezRuchu")) return;
  if (!WARUNKI_GDY.poPrzygotowaniuBezRuchu) return;
  await aktor.zapiszZdarzenia(["ruchZetonu"], { wszystkie: true });
}

/** Znienacka: koniec ruchu na Pełnej Flance przeciwnika (sojusznik z bronią białą po drugiej stronie). */
async function znienacka(zeton, siatka) {
  const aktor = zeton.actor;
  const s = skrypt(aktor, "znienacka");
  if (!s) return;
  const strona = stronaNastawienia(zeton.disposition);
  if (!strona) return;
  const A = prostokat(zeton, siatka);
  const sojusznicy = widoczneZetony([...zeton.parent.tokens]).filter(t => t.id !== zeton.id && t.actor && przytomny(t)
    && stronaNastawienia(t.disposition) === strona && uzbrojony(t.actor)).map(t => prostokat(t, siatka));
  for (const t of wrogieNaScenie(zeton)) {
    if (flanka(A, prostokat(t, siatka), sojusznicy, siatka).rodzaj !== "pelna") continue;
    await kartaOkazji(F("EL.Polozenie.znienacka", { kto: aktor.name, cel: t.name, zrodlo: s.zrodlo }), aktor, t);
  }
}

/** Zamęt: pierwszy ruch po reakcji Zamęt w tej rundzie wypisuje postacie mijane po drodze (bez samej postaci). */
async function zamet(zeton, pola, siatka) {
  const aktor = zeton.actor;
  const s = skrypt(aktor, "zamet");
  if (!s || !aktor.pamiec) return;
  if (!aktor.warunekZdarzen()({ po: "uzycie:zamęt", okres: "runda", przed: ["ruchZametu"] })) return;
  const inne = [...zeton.parent.tokens].filter(t => t.id !== zeton.id && t.actor && !t.hidden);
  const mijane = mijaneNaDrodze(pola, inne.map(t => prostokat(t, siatka)), siatka).map(i => inne[i].name);
  await aktor.zapiszZdarzenia(["ruchZametu"], { wszystkie: true });
  await naCzat(`<p>${e(F("EL.Polozenie.zamet", { kto: aktor.name, zrodlo: s.zrodlo, mijane: mijane.join(", ") || L("EL.Polozenie.nikt") }))}</p>`, { aktor });
}
