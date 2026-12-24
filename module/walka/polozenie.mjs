/**
 * Klej położenia żetonów z Foundry (canvas, żetony, strony) do czystych funkcji z rules/polozenie.mjs. Wszystko działa
 * na bieżącej scenie; bez żetonu postaci (albo celu) funkcje zwracają null, a okna rzutu zostawiają pozycje do
 * zaznaczenia jak dotąd. System niczego nie przesuwa i niczego nie blokuje (śledzi, nie blokuje).
 *
 * Strony: sojusznicy to żetony o tym samym nastawieniu (disposition) co postać, przeciwnicy to żetony o nastawieniu
 * przeciwnym (wrogie wobec przyjaznych i odwrotnie; nastawienie „ukryte” liczy się jak wrogie). Neutralni nie mają ani
 * sojuszników, ani przeciwników. Nieprzytomni się nie liczą, a żetony ukryte przez MG tylko jako atakujący albo wskazany
 * cel (rules/polozenie.mjs → widoczneZetony).
 * Odległość: metry na pole z jednostek sceny (rules/polozenie.mjs → metryNaPoleSceny).
 */
import { SIATKA_KWADRATOWA, sasiaduja, naTymPolu, odleglosc, metryMiedzy, naMetry, flanka, lepszaFlanka, ileObok, osaczenie, ileFlankowanych,
  PROG_OSACZENIA, metryNaPoleSceny, widoczneZetony, wZasiegu, stronaNastawienia } from "../rules/polozenie.mjs";
import { wlascicieleTowarzysza, uuidSwiata, aktorSwiata } from "../rules/towarzysze.mjs";

/**
 * Siatka sceny: kwadratowa albo „brak” (bez siatki i heksy liczą się od środków żetonów). Bez argumentu bieżąca scena
 * (plansza klienta); ze sceną jej siatka z dokumentu, więc liczy się też scena, której klient nie ogląda.
 * `rozmiar`, `sizeX`, `sizeY`: piksele pola (prostokat).
 * @param {Scene|null} [scena]
 */
export function siatkaSceny(scena = null) {
  const g = scena ? scena.grid : canvas?.grid;
  if (!g) return null;
  const typ = g.type === CONST.GRID_TYPES.SQUARE ? SIATKA_KWADRATOWA : g.type === CONST.GRID_TYPES.GRIDLESS ? "brak" : "heks";
  const zrodlo = scena ?? canvas?.scene;
  const metryNaPole = metryNaPoleSceny(g.distance ?? zrodlo?.grid?.distance, g.units ?? zrodlo?.grid?.units);
  return { typ, metryNaPole, jednostka: jednostkaSiatki(g, typ), rozmiar: g.size, sizeX: g.sizeX ?? g.size, sizeY: g.sizeY ?? g.size };
}

/** Piksele na jedno pole: na heksach odległość środków sąsiednich pól, gdzie indziej rozmiar pola. */
function jednostkaSiatki(g, typ) {
  if (typ !== "heks") return g.size;
  try {
    const a = g.getCenterPoint({ i: 0, j: 0 }), sasiad = g.getAdjacentOffsets({ i: 0, j: 0 })[0];
    const b = g.getCenterPoint(sasiad);
    return Math.hypot(b.x - a.x, b.y - a.y) || g.size;
  } catch { return g.size; }
}

/**
 * Prostokąt żetonu w polach `{x, y, w, h}`. Na heksach z środka żetonu (rules/polozenie.mjs liczy wtedy od środków).
 * @param {{x: number, y: number, width: number, height: number}} d  dokument żetonu albo punkt drogi ruchu
 */
export function prostokat(d, siatka = siatkaSceny()) {
  const size = siatka?.rozmiar ?? canvas.grid.size, w = Number(d.width) || 1, h = Number(d.height) || 1;
  if (siatka?.typ !== "heks") return { x: d.x / size, y: d.y / size, w, h };
  const cx = d.x + w * (siatka.sizeX ?? size) / 2, cy = d.y + h * (siatka.sizeY ?? size) / 2;
  return { x: cx / siatka.jednostka - w / 2, y: cy / siatka.jednostka - h / 2, w, h };
}

/** Strona żetonu: 1 przyjazny, −1 wrogi (także ukryty), 0 neutralny. */
const strona = t => stronaNastawienia(t.document?.disposition);

/** Żeton aktora na bieżącej scenie (żeton niepowiązany to sam aktor). */
export function zetonAktora(aktor) {
  if (!canvas?.ready || !aktor) return null;
  return aktor.getActiveTokens?.(true).find(t => t.scene === canvas.scene) ?? null;
}

/** Czy postać żetonu (albo uczestnika walki: też ma `actor`) jest przytomna. */
export const przytomny = t => !t.actor?.maStan?.("nieprzytomnosc");

/**
 * Czy postać ma dobytą broń białą (warunek liczenia do flanki): założona broń inna niż dystansowa, bez Pięści
 * i części ciała z mutacji. Bestia walczy kłami i pazurami, więc zawsze się liczy; Pięściarz (skrypt `flankaBezBroni`)
 * flankuje bez broni.
 */
export function uzbrojony(aktor) {
  if (!aktor) return false;
  if (aktor.type === "bestia") return true;
  if ((aktor.system?.skrypty ?? []).some(x => x.skrypt === "flankaBezBroni")) return true;
  return aktor.items.some(i => i.type === "bron" && i.system.zalozona && !i.system.bezBroni && !i.system.naturalna
    && i.system.kategoria !== "dystansowa" && !(i.system.rodzaje ?? []).includes("dystansowa"));
}

/** Żetony bieżącej sceny z aktorem, bez podanych i bez ukrytych przez MG. */
const zetonySceny = (bez = []) => widoczneZetony(canvas?.tokens?.placeables ?? []).filter(t => t.actor && !bez.includes(t));

/** Sojusznicy (to samo nastawienie) i przeciwnicy (przeciwne) żetonu, przytomni. */
function strony(ja, bez = []) {
  const s = strona(ja);
  const inni = zetonySceny([ja, ...bez]).filter(przytomny);
  return { sojusznicy: s ? inni.filter(t => strona(t) === s) : [], przeciwnicy: s ? inni.filter(t => strona(t) === -s) : [] };
}

const skrypt = (aktor, nazwa) => (aktor?.system?.skrypty ?? []).find(x => x.skrypt === nazwa) ?? null;

/** Żetony Zwierzęcych Towarzyszy postaci na scenie. */
function zetonyTowarzyszy(aktor) {
  const lista = aktor?.system?.towarzysze ?? [];
  if (!lista.length || !game.actors) return [];
  return zetonySceny().filter(t => lista.includes(uuidSwiata(aktorSwiata(t.actor, game.actors))));
}

/** Właściciele bestii (aktorzy świata) i ich żetony na scenie. */
function wlasciciele(bestia) {
  if (bestia?.type !== "bestia" || !game.actors) return [];
  return wlascicieleTowarzysza(uuidSwiata(aktorSwiata(bestia, game.actors)), game.actors.contents)
    .map(a => ({ aktor: a, zeton: zetonAktora(a) }));
}

/**
 * Położenie atakującego wobec celu ataku. null bez żetonu atakującego albo celu na bieżącej scenie.
 * @param {Actor} aktor
 * @param {{token: string}} cel  cel ataku (uuid żetonu)
 * @param {{wrecz: boolean}} o   atak wręcz: tylko on flankuje
 * @returns {null|{obok: boolean, pola: number, metry: number, metryMiedzy: number, flanka: "pelna"|"pol"|null,
 *   flankaOpis: string, nieObokNaPoczatku: boolean, siatka: object, A: object, C: object}}  A i C: prostokąty żetonów
 */
export function polozenieWobecCelu(aktor, cel, { wrecz = true } = {}) {
  const siatka = siatkaSceny();
  const moj = zetonAktora(aktor);
  const jego = cel?.token ? fromUuidSync(cel.token, { strict: false })?.object : null;
  if (!siatka || !moj || !jego || jego.scene !== canvas.scene) return null;
  const A = prostokat(moj.document, siatka), C = prostokat(jego.document, siatka);
  const obok = sasiaduja(A, C, siatka);
  const pola = odleglosc(A, C, siatka);
  let rodzaj = null, opis = "";
  if (wrecz) {
    const sojusznicy = strony(moj, [jego]).sojusznicy.filter(t => uzbrojony(t.actor));
    const f = flanka(A, C, sojusznicy.map(t => prostokat(t.document, siatka)), siatka);
    if (f.rodzaj) { rodzaj = f.rodzaj; opis = sojusznicy[f.ktory]?.name ?? ""; }
    // Dziura w całym: przeciwnik obok jest w Pełni Flankowany bez sojusznika.
    const dziura = skrypt(aktor, "dziuraWCalym");
    if (dziura && obok && rodzaj !== "pelna") { rodzaj = "pelna"; opis = dziura.zrodlo; }
    // Zwierzęca Flanka: towarzysz stoi obok celu.
    const zwierzeca = skrypt(aktor, "zwierzecaFlanka");
    if (zwierzeca && rodzaj !== "pelna" && zetonyTowarzyszy(aktor).some(t => t !== jego && przytomny(t)
      && sasiaduja(prostokat(t.document, siatka), C, siatka))) { rodzaj = "pelna"; opis = zwierzeca.zrodlo; }
    // Kocia Flanka (skrypt właściciela): towarzysz stoi obok właściciela. Wężowa Flanka: towarzysz stoi na polu właściciela
    // (Opleciony wokół niego).
    for (const w of wlasciciele(aktor)) {
      const kocia = skrypt(w.aktor, "kociaFlanka");
      if (kocia && rodzaj !== "pelna" && w.zeton && sasiaduja(prostokat(w.zeton.document, siatka), A, siatka)) {
        rodzaj = "pelna"; opis = `${kocia.zrodlo} (${w.aktor.name})`;
      }
      const wezowa = skrypt(w.aktor, "wezowaFlanka");
      if (wezowa && rodzaj !== "pelna" && w.zeton && naTymPolu(prostokat(w.zeton.document, siatka), A, siatka)) {
        rodzaj = "pelna"; opis = `${wezowa.zrodlo} (${w.aktor.name})`;
      }
    }
    // Trofeum z Wilka: Półflanka liczy się jak Pełna Flanka.
    const wilk = skrypt(aktor, "polflankaJakPelna");
    if (wilk && rodzaj === "pol") { rodzaj = "pelna"; opis = [opis, wilk.zrodlo].filter(Boolean).join(", "); }
  }
  return { obok, pola, metry: Math.round(naMetry(pola, siatka) * 10) / 10, metryMiedzy: metryMiedzy(A, C, siatka),
    flanka: rodzaj, flankaOpis: opis, nieObokNaPoczatku: nieObokNaPoczatku(moj, C, siatka), siatka, A, C };
}

/**
 * Czy cel nie stał obok na początku tury atakującego: pierwszy punkt drogi żetonu w tej turze (Foundry czyści historię
 * ruchu na początku tury), a bez ruchu obecne pole. Cel mógł się przesunąć; liczymy jego obecne pole.
 */
function nieObokNaPoczatku(moj, C, siatka) {
  const start = moj.document.movementHistory?.[0];
  const d = start ? { x: start.x, y: start.y, width: start.width ?? moj.document.width, height: start.height ?? moj.document.height } : moj.document;
  return !sasiaduja(prostokat(d, siatka), C, siatka);
}

/**
 * Położenie postaci wobec innych (warunki `samotny`, `przeciwnikObok`, liczby `sojusznicyObok`, `flankowaniPrzeciwnicy`).
 * null bez żetonu.
 */
export function polozenieWlasne(aktor) {
  const siatka = siatkaSceny();
  const moj = zetonAktora(aktor);
  if (!siatka || !moj) return null;
  const A = prostokat(moj.document, siatka);
  const { sojusznicy, przeciwnicy } = strony(moj);
  const R = l => l.map(t => prostokat(t.document, siatka));
  const sojusznicyObok = ileObok(A, R(sojusznicy), siatka);
  const przeciwnicyObok = ileObok(A, R(przeciwnicy), siatka);
  // Dziura w całym: każdy przeciwnik obok jest w Pełni Flankowany, więc flankujesz wszystkich, przy których stoisz.
  const flankowaniPrzeciwnicy = skrypt(aktor, "dziuraWCalym") ? przeciwnicyObok
    : ileFlankowanych(A, R(przeciwnicy), R(sojusznicy.filter(t => uzbrojony(t.actor))), siatka);
  return { sojusznicyObok, przeciwnicyObok, samotny: sojusznicyObok === 0, przeciwnikObok: przeciwnicyObok > 0, flankowaniPrzeciwnicy };
}

/** Warunki `gdy` i liczby `zaKazde` z położenia postaci (bez celu); puste bez mapy. */
export function warunkiWlasne(aktor) {
  const p = polozenieWlasne(aktor);
  if (!p) return { spelnione: {}, liczby: {} };
  return { spelnione: { samotny: p.samotny, przeciwnikObok: p.przeciwnikObok, flankujesz: p.flankowaniPrzeciwnicy > 0 },
    liczby: { sojusznicyObok: p.sojusznicyObok, flankowaniPrzeciwnicy: p.flankowaniPrzeciwnicy } };
}

/**
 * Osaczenie obrońcy (podręcznik, „Osaczenie”): co najmniej 4 przeciwników obok (Nieuchwytny: 5). Także przeciwnik
 * na Pełnej Flance ze skryptem `osaczenieZFlanki` (Rzezimieszek; z Dziurą w całym każdy przeciwnik obok niego) albo
 * właściciel ze skryptem `osaczenieZTowarzyszem`, którego towarzysz stoi naprzeciw (Psubrat). null bez żetonu.
 * @returns {null|{osaczony: boolean, ile: number, prog: number, zrodlo: string}}
 */
export function osaczenieObroncy(aktor) {
  const siatka = siatkaSceny();
  const moj = zetonAktora(aktor);
  if (!siatka || !moj) return null;
  const D = prostokat(moj.document, siatka);
  const { przeciwnicy } = strony(moj);
  const prog = PROG_OSACZENIA + (skrypt(aktor, "nieuchwytny") ? 1 : 0);
  const o = osaczenie(D, przeciwnicy.map(t => prostokat(t.document, siatka)), siatka, prog);
  if (o.osaczony) return { ...o, prog, zrodlo: "" };
  for (const p of przeciwnicy) {
    const P = prostokat(p.document, siatka);
    if (!sasiaduja(P, D, siatka)) continue;
    const zFlanki = skrypt(p.actor, "osaczenieZFlanki");
    if (zFlanki) {
      const jegoSojusznicy = strony(p, [moj]).sojusznicy.filter(t => uzbrojony(t.actor)).map(t => prostokat(t.document, siatka));
      const f = lepszaFlanka(flanka(P, D, jegoSojusznicy, siatka).rodzaj, skrypt(p.actor, "dziuraWCalym") ? "pelna" : null);
      if (f === "pelna") return { ...o, osaczony: true, prog, zrodlo: `${zFlanki.zrodlo} (${p.name})` };
    }
    const zTowarzyszem = skrypt(p.actor, "osaczenieZTowarzyszem");
    if (zTowarzyszem) {
      const psy = zetonyTowarzyszy(p.actor).filter(t => t !== moj && przytomny(t)).map(t => prostokat(t.document, siatka));
      if (flanka(P, D, psy, siatka).rodzaj === "pelna") return { ...o, osaczony: true, prog, zrodlo: `${zTowarzyszem.zrodlo} (${p.name})` };
    }
  }
  return { ...o, prog, zrodlo: "" };
}

/** Nazwy wskazanych żetonów (cele gracza), które według mapy nie stoją obok żetonu postaci; puste bez mapy. */
export function wskazaneNieObok(aktor) {
  return [...(game.user?.targets ?? [])].filter(t => t.actor !== aktor && sasiadujaZetony(aktor, t.document.uuid) === false).map(t => t.name);
}

/**
 * Nazwy wskazanych żetonów (cele gracza bez postaci), które stoją dalej niż `metry` od żetonu postaci (zasięg Okrzyku,
 * rules/polozenie.mjs → wZasiegu); puste bez mapy albo bez żetonu postaci.
 */
export function wskazaneDalejNiz(aktor, metry) {
  const siatka = siatkaSceny();
  const moj = zetonAktora(aktor);
  if (!siatka || !moj) return [];
  const A = prostokat(moj.document, siatka);
  return [...(game.user?.targets ?? [])].filter(t => t.actor !== aktor && t.scene === canvas.scene)
    .filter(t => !wZasiegu(A, prostokat(t.document, siatka), metry, siatka)).map(t => t.name);
}

/**
 * Przytomni przeciwnicy żetonu na jego scenie według nastawienia, bez ukrytych przez MG. Liczy z dokumentów sceny,
 * nie z planszy klienta, więc działa też wtedy, gdy MG ogląda inną scenę (prowokacje ruchu, Łowy). Puste bez żetonu.
 * @param {TokenDocument|null} zeton
 * @returns {TokenDocument[]}
 */
export function wrogieNaScenie(zeton) {
  const s = stronaNastawienia(zeton?.disposition);
  if (!s || !zeton.parent) return [];
  return widoczneZetony([...zeton.parent.tokens])
    .filter(t => t.id !== zeton.id && t.actor && przytomny(t) && stronaNastawienia(t.disposition) === -s);
}

/**
 * Żeton postaci w jej trwającej walce (dokument), niezależnie od sceny oglądanej przez klienta: żeton niepołączony
 * to sam aktor, połączony z walczącego tej walki, a bez walki żeton z bieżącej sceny.
 * @returns {TokenDocument|null}
 */
export function zetonWWalce(aktor) {
  if (!aktor) return null;
  if (aktor.token) return aktor.token;
  const walka = aktor.idWalki ? game.combats?.get(aktor.idWalki) : null;
  const k = walka?.combatants.find(x => aktor.jestWalczacym?.(x));
  return k?.token ?? zetonAktora(aktor)?.document ?? null;
}

/**
 * Przytomni przeciwnicy postaci na bieżącej scenie według nastawienia żetonów, bez ukrytych przez MG (Zmysł Zabójcy).
 * Zasięgu wzroku system nie sprawdza. null bez żetonu postaci.
 * @returns {null|Token[]}
 */
export function wrogieZetony(aktor) {
  const moj = zetonAktora(aktor);
  return moj ? strony(moj).przeciwnicy : null;
}

/** Czy żeton celu sąsiaduje z żetonem obrońcy (Przekierowanie); null bez któregoś z żetonów. */
export function sasiadujaZetony(aktor, tokenUuid) {
  const siatka = siatkaSceny();
  const moj = zetonAktora(aktor);
  const jego = tokenUuid ? fromUuidSync(tokenUuid, { strict: false })?.object : null;
  if (!siatka || !moj || !jego || jego.scene !== canvas.scene) return null;
  return sasiaduja(prostokat(moj.document, siatka), prostokat(jego.document, siatka), siatka);
}

/**
 * Inne przytomne żetony bieżącej sceny z prostokątami (podpowiedź celów: Młyniec, Szpica, Na Przestrzał). null bez
 * żetonu postaci.
 * @returns {null|{siatka: object, A: object, zetony: {token: string, nazwa: string, P: object}[]}}
 */
export function zetonyWokol(aktor) {
  const siatka = siatkaSceny();
  const moj = zetonAktora(aktor);
  if (!siatka || !moj) return null;
  return { siatka, A: prostokat(moj.document, siatka),
    zetony: zetonySceny([moj]).filter(przytomny).map(t => ({ token: t.document.uuid, nazwa: t.name, P: prostokat(t.document, siatka) })) };
}
