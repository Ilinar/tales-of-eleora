/**
 * Położenie żetonów po ruchu (docs/LICZENIE-STAN.md, partia 2.1): karty w czacie, które zależą od drogi żetonu.
 * Woła je hook moveToken z walka/zdarzenia-akcji.mjs (tylko aktywny MG, w trwającej walce sceny żetonu). Liczy z
 * dokumentów sceny ruchu, nie z planszy MG. Na heksach nic nie robi (jak Wojskowe Przygotowanie).
 * - Postawa Czapli i Zasiek: ruch żetonu zapisuje w pamięci walki zdarzenie `ruchZetonu` (warunki `poPrzygotowaniuBezRuchu`
 *   i `bezRuchuWPoprzedniejTurze`).
 * - Przyczajony w dymie (Cień): przeciwnik, który rusza się po obszarze Pyłu postaci, daje kartę z jej Atakiem Okazyjnym.
 * - Postawa Strzelecka (Łowca): po Przygotowaniu Oznaczony przeciwnik w ruchu w zasięgu naładowanej broni dystansowej.
 * - Kontrola (Treser): po Przygotowaniu ruch przeciwnika w zasięgu ataku towarzysza przypomina o Okazji!.
 * - Znienacka (Rzezimieszek): ruch zakończony na Pełnej Flance przeciwnika daje kartę z Atakiem Okazyjnym na niego.
 * - Pogoń (Turak): przeciwnik wychodzi z zasięgu broni białej postaci, czat przypomina o reakcji Pogoń.
 * - Zamęt (Wichrzyciel): pierwszy ruch po reakcji Zamęt wypisuje postacie mijane po drodze.
 * - Pętla (atut): ruch po co najmniej 3 polach obok przeciwnika przypomina o reakcji Pętla.
 * - Zniknięcie (Wargin): pierwszy ruch po Skoku w tej turze, zakończony co najmniej 3 m od najbliższego przeciwnika,
 *   przypomina o teście Ukrywania.
 * - Bezpieczeństwo (Obrońca): efekt, który trwa, dopóki postać stoi obok innej, znika, gdy po ruchu którejkolwiek
 *   z nich przestają sąsiadować (Taktyka Obronna tylko przy ZDEJMIJ_PO_ODEJSCIU_PRZY). Ctrl+Z ruchu przywraca efekt.
 * - Miraż (Rzezimieszek) i Marsz Ognia (Mazari): walka/zdarzenia-zapisane.mjs.
 * Karty tylko śledzą: niczego nie zużywają i nie blokują.
 */
import { WARUNKI_GDY, SYSTEM_ID } from "../config.mjs";
import { polaDrogi } from "../rules/zdarzenia-akcji.mjs";
import { punktyNaDrodze } from "../rules/obszary-skutki.mjs";
import { wZasiegu, zasiegBroni, zasiegZAtutow, flankaZBliska, stronaNastawienia, widoczneZetony, ruchWZasiegu, wyjscieZZasiegu,
  mijaneNaDrodze, zbierzPolaObok, straznikKart, sasiaduja, naMetry, odleglosc } from "../rules/polozenie.mjs";
import { kluczTury, cofnijZdarzenia } from "../rules/pamiec.mjs";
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
 * Każda karta przychodzi raz na turę dla tej samej pary postaci (ruch klawiaturą to wiele ruchów po jednym polu).
 * @param {{x: number, y: number}[]} droga  punkty drogi w pikselach (start i kolejne punkty)
 * @param {Combat|null} [walka]  walka sceny żetonu (klucz tury)
 */
export async function polozeniePoRuchu(zeton, droga, walka = null) {
  if (!zeton.actor) return;
  // Skutki tego ruchu, które Ctrl+Z ma cofnąć (cofnijRuch): zdejmowane efekty i jednorazowe zapisy pamięci walki.
  const skutki = { zdarzenia: [], efekty: [] };
  try { await skutkiRuchu(zeton, droga, walka, skutki); }
  finally { zapamietajSkutki(zeton, skutki); }
}

async function skutkiRuchu(zeton, droga, walka, skutki) {
  const aktor = zeton.actor;
  const tura = kluczTury(walka) ?? "";
  const raz = (...czesci) => pierwszyRaz([...czesci, tura].join("|"));
  await ruchCzapli(aktor, skutki);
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
    if (dym && obszaryNaScenie({ rodzaj: "pyl", aktor: g }, zeton.parent).some(r => drogaPrzezObszar(srodki, r, zeton))
      && raz("przyczajonyWDymie", g.uuid, zeton.uuid))
      await kartaOkazji(F("EL.Polozenie.przyczajonyWDymie", { kto: zeton.name, straznik: g.name, zrodlo: dym.zrodlo }), g, zeton);
    const poPrzygotowaniu = g.pamiec ? g.warunekZdarzen()({ po: "przygotowanie", okres: "wlasnaTura" }) : false;
    // Postawa Strzelecka: Oznaczony, naładowana broń dystansowa, ruch w jej zasięgu.
    const postawa = skrypt(g, "postawaStrzelecka");
    if (postawa && poPrzygotowaniu && oznaczyl(g, zeton)) {
      const z = zasiegNaladowanej(g);
      if (z && ruchWZasiegu(zasiegi(z)) && raz("postawaStrzelecka", g.uuid, zeton.uuid))
        await kartaOkazji(F("EL.Polozenie.postawaStrzelecka", { kto: zeton.name, straznik: g.name, zrodlo: postawa.zrodlo }), g, zeton);
    }
    // Kontrola: ruch w zasięgu ataku towarzysza.
    const kontrola = skrypt(g, "kontrola");
    if (kontrola && poPrzygotowaniu) {
      const tow = zetonyTowarzyszy(g, zeton.parent).find(tt => {
        const z = zasiegWrecz(tt.actor);
        return z !== null && ruchWZasiegu(pola.map(p => wZasiegu(p, prostokat(tt, siatka), z, siatka)));
      });
      if (tow && raz("kontrola", g.uuid, zeton.uuid)) await naCzat(`<p>${e(F("EL.Polozenie.kontrola", { kto: zeton.name, straznik: g.name, towarzysz: tow.name, zrodlo: kontrola.zrodlo }))}</p>`, { aktor: g });
    }
    // Pognębienie (Oprawca): Przerażony przeciwnik rusza się w zasięgu broni białej.
    const pognebienie = skrypt(g, "pognebienie");
    if (pognebienie && aktor.maStan?.("przerazenie")) {
      const z = zasiegWrecz(g);
      if (z !== null && ruchWZasiegu(zasiegi(z)) && raz("pognebienie", g.uuid, zeton.uuid))
        await kartaOkazji(F("EL.Polozenie.pognebienie", { kto: zeton.name, straznik: g.name, zrodlo: pognebienie.zrodlo }), g, zeton);
    }
    // Pogoń: wyjście z zasięgu broni białej.
    const pogon = skrypt(g, "pogon");
    if (pogon) {
      const z = zasiegWrecz(g);
      if (z !== null && wyjscieZZasiegu(zasiegi(z)) && raz("pogon", g.uuid, zeton.uuid))
        await naCzat(`<p>${e(F("EL.Polozenie.pogon", { kto: zeton.name, straznik: g.name, zrodlo: pogon.zrodlo }))}</p>`, { aktor: g });
    }
  }
  await znienacka(zeton, siatka, raz);
  await zamet(zeton, pola, siatka, skutki);
  await petla(zeton, pola, siatka, tura, raz);
  await znikniecie(zeton, siatka, skutki);
  // Miraż i Marsz Ognia (walka/zdarzenia-zapisane.mjs).
  await zdarzeniaPoRuchu(zeton, pola, siatka);
  await odejsciaOdSasiada(zeton.parent, siatka, skutki);
}

/** Skutki ostatnich ruchów żetonów (uuid żetonu → lista od najstarszego), u aktywnego MG. */
const historiaRuchow = new Map();
const HISTORIA_RUCHOW = 20;

function zapamietajSkutki(zeton, skutki) {
  const lista = historiaRuchow.get(zeton.uuid) ?? [];
  lista.push(skutki);
  if (lista.length > HISTORIA_RUCHOW) lista.shift();
  historiaRuchow.set(zeton.uuid, lista);
}

/** Jednorazowy zapis pamięci walki przy ruchu (Postawa Czapli, Zasiek, Zamęt, Zniknięcie) z kluczami do cofnięcia. */
async function zapiszRuch(aktor, zdarzenie, skutki) {
  const klucze = aktor._kluczeZdarzen(aktor.pamiec);
  await aktor.zapiszZdarzenia([zdarzenie], { wszystkie: true });
  skutki?.zdarzenia.push({ aktor: aktor.uuid, zdarzenie, klucze });
}

/**
 * Ctrl+Z ruchu żetonu (hook moveToken z method "undo", walka/zdarzenia-akcji.mjs): cofa skutki ostatniego ruchu tego
 * żetonu. Efekty zdjęte po odejściu od sąsiada (Bezpieczeństwo, Taktyka Obronna) wracają z wpisem w czacie, a zapisy
 * pamięci walki z tego ruchu znikają. Karty w czacie zostają.
 */
export async function cofnijRuch(zeton) {
  const skutki = historiaRuchow.get(zeton.uuid)?.pop();
  if (!skutki) return;
  for (const { aktor: uuid, zdarzenie, klucze } of skutki.zdarzenia) {
    const a = fromUuidSync(uuid, { strict: false });
    const pamiec = a?.pamiec;
    if (pamiec) await a.zapiszPamiec(cofnijZdarzenia(pamiec, [zdarzenie], klucze));
  }
  for (const { aktor: uuid, dane } of skutki.efekty) {
    const a = fromUuidSync(uuid, { strict: false });
    if (!a || a.items.get(dane._id)) continue;
    await a.createEmbeddedDocuments("Item", [dane], { keepId: true });
    await naCzat(`<p>${e(F("EL.Polozenie.powrotEfektu", { kto: a.name, efekt: dane.name }))}</p>`, { aktor: a });
  }
}

/** Strażnik kart po ruchu (u aktywnego MG, w pamięci przeglądarki): ta sama karta raz na turę. */
const pierwszyRaz = straznikKart();

/** Pola obok przeciwnika zebrane w turze (Pętla): klucz postać|przeciwnik|tura. */
const polaPetli = new Map();

/** Pętla: tyle różnych pól drogi obok przeciwnika wystarcza do reakcji (atut Pętla). */
export const PETLA_POLA = 3;

/**
 * Pętla: ruch po co najmniej PETLA_POLA polach sąsiadujących z przeciwnikiem w jednej turze. Pola z kilku ruchów
 * żetonu w tej samej turze sumują się (docs/DO-DECYZJI.md, „Liczenie: położenie”); karta przychodzi raz.
 */
async function petla(zeton, pola, siatka, tura, raz) {
  const aktor = zeton.actor;
  const s = skrypt(aktor, "petla");
  if (!s) return;
  for (const t of wrogieNaScenie(zeton)) {
    if (!t.actor || !przytomny(t)) continue;
    if (polaPetli.size > 500) polaPetli.clear();
    const ile = zbierzPolaObok(polaPetli, [aktor.uuid, t.uuid, tura].join("|"), pola, prostokat(t, siatka), siatka);
    if (ile >= PETLA_POLA && raz("petla", aktor.uuid, t.uuid)) await naCzat(`<p>${e(F("EL.Polozenie.petla", { kto: aktor.name, cel: t.name, ile, zrodlo: s.zrodlo }))}</p>`, { aktor });
  }
}

/** Zniknięcie: najmniejsza odległość do najbliższego przeciwnika po Skoku (pełna odległość: pole obok to 1 m, jak Niespodziewany wypad). */
export const ZNIKNIECIE_METRY = 3;

/**
 * Zniknięcie (bestia, skrypt `znikniecie`): pierwszy ruch żetonu po Skoku w tej turze (pamięć walki) kończy się co
 * najmniej ZNIKNIECIE_METRY od najbliższego przytomnego przeciwnika, więc czat przypomina o teście Ukrywania.
 */
async function znikniecie(zeton, siatka, skutki) {
  const aktor = zeton.actor;
  const s = skrypt(aktor, "znikniecie");
  if (!s || !aktor.pamiec) return;
  if (!aktor.warunekZdarzen()({ po: "uzycie:skok", okres: "tura", przed: ["ruchZnikniecia"] })) return;
  await zapiszRuch(aktor, "ruchZnikniecia", skutki);
  const A = prostokat(zeton, siatka);
  const wrogie = wrogieNaScenie(zeton).filter(t => t.actor && przytomny(t)).map(t => Math.round(naMetry(odleglosc(A, prostokat(t, siatka), siatka), siatka) * 10) / 10);
  const najblizej = wrogie.length ? Math.min(...wrogie) : Infinity;
  if (najblizej + 1e-6 < ZNIKNIECIE_METRY) return;
  await naCzat(`<p>${e(F("EL.Polozenie.znikniecie", { kto: zeton.name, zrodlo: s.zrodlo, metry: Number.isFinite(najblizej) ? najblizej : "—" }))}</p>`, { aktor });
}

/** Flaga efektu z uuid postaci, przy której efekt nałożono (Taktyka Obronna: wybrany towarzysz). */
export const FLAGA_PRZY = "przy";

/**
 * Czy efekt z flagą FLAGA_PRZY znika, gdy właściciel odejdzie od tej postaci. Taktyka Obronna mówi tylko o sąsiadach
 * w chwili Komendy, więc premia zostaje (docs/DO-DECYZJI.md, „Liczenie: położenie”); true przywraca zdejmowanie.
 */
export const ZDEJMIJ_PO_ODEJSCIU_PRZY = false;

/**
 * Efekty po Zasłonie (skrypt `poZaslonie` nakładającego), które trwają, dopóki właściciel stoi obok nakładającego.
 * Poziom archetypu ma jeden skrypt, a poziom 8 Obrońcy ma już `poZaslonie`, więc rozpoznaje je nazwa efektu.
 */
export const EFEKTY_OBOK_NAKLADAJACEGO = ["Bezpieczeństwo"];

/**
 * Postać, obok której musi stać właściciel efektu: flaga FLAGA_PRZY (gdy ZDEJMIJ_PO_ODEJSCIU_PRZY) albo efekt z EFEKTY_OBOK_NAKLADAJACEGO (wtedy
 * nakładający). null, gdy efekt nie zależy od sąsiedztwa.
 */
function kotwicaEfektu(ef) {
  const przy = ef.getFlag?.(SYSTEM_ID, FLAGA_PRZY);
  if (przy && ZDEJMIJ_PO_ODEJSCIU_PRZY) return { uuid: przy, zrodlo: ef.name };
  const u = ef.system?.uzywajacy;
  const kto = u ? fromUuidSync(u, { strict: false }) : null;
  return EFEKTY_OBOK_NAKLADAJACEGO.includes(ef.name) && skrypt(kto, "poZaslonie") ? { uuid: u, zrodlo: ef.name } : null;
}

/** Żeton postaci o tym uuid na liście (także niepołączony żeton tej postaci ze świata). */
const zetonPostaci = (zetony, uuid) => zetony.find(t => t.actor?.uuid === uuid || `Actor.${t.actorId}` === uuid) ?? null;

/**
 * Bezpieczeństwo: efekt trwa, dopóki jego właściciel stoi obok wskazanej postaci. Po każdym ruchu na
 * scenie zdejmuje efekty tych, którzy przestali sąsiadować, i pisze o tym w czacie. Bez żetonu tej postaci na scenie
 * efekt zostaje.
 */
async function odejsciaOdSasiada(scena, siatka, skutki = null) {
  const zetony = [...scena.tokens].filter(t => t.actor);
  for (const t of zetony) {
    for (const ef of t.actor.items.filter(i => i.type === "efekt")) {
      const k = kotwicaEfektu(ef);
      const przy = k ? zetonPostaci(zetony, k.uuid) : null;
      if (!przy || przy === t || sasiaduja(prostokat(t, siatka), prostokat(przy, siatka), siatka)) continue;
      skutki?.efekty.push({ aktor: t.actor.uuid, dane: ef.toObject() });
      await ef.delete();
      await naCzat(`<p>${e(F("EL.Polozenie.odejscie", { kto: t.name, przy: przy.name, efekt: ef.name }))}</p>`, { aktor: t.actor });
    }
  }
}

/** Warunek pamięci, który liczy przesunięcie żetonu jako Ruch (zdarzenie `ruchZetonu` w `przed` albo `bez`). */
const liczyRuchZetonu = gdy => [...(WARUNKI_GDY[gdy]?.pamiec?.przed ?? []), ...(WARUNKI_GDY[gdy]?.pamiec?.bez ?? [])].includes("ruchZetonu");

/** Postawa Czapli i Zasiek: ruch żetonu kończy warunek „bez Ruchu” (zdarzenie `ruchZetonu` w pamięci walki). */
async function ruchCzapli(aktor, skutki) {
  if (!aktor.pamiec || !(aktor.system.atuty ?? []).some(x => liczyRuchZetonu(x.gdy))) return;
  await zapiszRuch(aktor, "ruchZetonu", skutki);
}

/** Znienacka: koniec ruchu na Pełnej Flance przeciwnika (sojusznik z bronią białą po drugiej stronie). */
async function znienacka(zeton, siatka, raz) {
  const aktor = zeton.actor;
  const s = skrypt(aktor, "znienacka");
  if (!s) return;
  const strona = stronaNastawienia(zeton.disposition);
  if (!strona) return;
  const A = prostokat(zeton, siatka);
  const sojusznicy = widoczneZetony([...zeton.parent.tokens]).filter(t => t.id !== zeton.id && t.actor && przytomny(t)
    && stronaNastawienia(t.disposition) === strona && uzbrojony(t.actor)).map(t => prostokat(t, siatka));
  // Pełna Flanka tylko przy przeciwniku w zasięgu własnej broni białej (bez niej: sąsiad).
  const zasieg = zasiegWrecz(aktor) ?? 1;
  for (const t of wrogieNaScenie(zeton)) {
    if (flankaZBliska(A, prostokat(t, siatka), sojusznicy, siatka, zasieg).rodzaj !== "pelna" || !raz("znienacka", aktor.uuid, t.uuid)) continue;
    await kartaOkazji(F("EL.Polozenie.znienacka", { kto: aktor.name, cel: t.name, zrodlo: s.zrodlo }), aktor, t);
  }
}

/** Zamęt: pierwszy ruch po reakcji Zamęt w tej rundzie wypisuje postacie mijane po drodze (bez samej postaci). */
async function zamet(zeton, pola, siatka, skutki) {
  const aktor = zeton.actor;
  const s = skrypt(aktor, "zamet");
  if (!s || !aktor.pamiec) return;
  if (!aktor.warunekZdarzen()({ po: "uzycie:zamęt", okres: "runda", przed: ["ruchZametu"] })) return;
  const inne = [...zeton.parent.tokens].filter(t => t.id !== zeton.id && t.actor && !t.hidden);
  const mijane = mijaneNaDrodze(pola, inne.map(t => prostokat(t, siatka)), siatka).map(i => inne[i].name);
  await zapiszRuch(aktor, "ruchZametu", skutki);
  await naCzat(`<p>${e(F("EL.Polozenie.zamet", { kto: aktor.name, zrodlo: s.zrodlo, mijane: mijane.join(", ") || L("EL.Polozenie.nikt") }))}</p>`, { aktor });
}
