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
  PROG_OSACZENIA, metryNaPoleSceny, widoczneZetony, wZasiegu, stronaNastawienia, naLiniiMiedzy, wStozku } from "../rules/polozenie.mjs";
import { wlascicieleTowarzysza, uuidSwiata, aktorSwiata } from "../rules/towarzysze.mjs";
import { WARUNKI_GDY } from "../config.mjs";
import { obszaryNaScenie, flagaRegionu, wObszarze, zetonyWObszarze } from "./obszary.mjs";
import { zPamieci } from "../rules/pamiec.mjs";
import { odpornoscNaStan } from "../rules/efekty-rodzaje.mjs";

/* ---------- Obszary o nazwie (Mgła, Pyły, Osamotnienie) ---------- */

const norm = s => String(s ?? "").trim().toLocaleLowerCase("pl");

/**
 * Nazwy obszarów na mapie (flaga regionu `nazwa`, małymi literami), w których stoi żeton. Obszar z karty Emanacji,
 * Inkantacji albo rzutu preparatem nosi nazwę zaklęcia albo receptury (walka/obszary.mjs → daneObszaruKarty).
 * @param {TokenDocument|Token|null} zeton
 * @returns {Set<string>}
 */
export function nazwyObszarowZetonu(zeton) {
  const d = zeton?.document ?? zeton;
  if (!d?.parent) return new Set();
  return new Set(obszaryNaScenie({}, d.parent).filter(r => wObszarze(d, r)).map(r => norm(flagaRegionu(r)?.nazwa)).filter(Boolean));
}

/** Czy żeton stoi w obszarze o tej nazwie (bez względu na wielkość liter). */
export const wObszarzeONazwie = (zeton, nazwa) => nazwyObszarowZetonu(zeton).has(norm(nazwa));

/** Osamotnienie (Dzika Magia, Smutek): postać w tym obszarze nie flankuje i nie osacza. */
export const OSAMOTNIENIE = "Osamotnienie";
const osamotniony = t => wObszarzeONazwie(t, OSAMOTNIENIE);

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
  // Osamotnienie: atakujący w obszarze tej Emanacji nie flankuje, a sojusznik w nim nie daje flanki.
  const samotnyAtakujacy = wrecz && osamotniony(moj);
  if (wrecz && !samotnyAtakujacy) {
    const sojusznicy = strony(moj, [jego]).sojusznicy.filter(t => uzbrojony(t.actor) && !osamotniony(t));
    const f = flanka(A, C, sojusznicy.map(t => prostokat(t.document, siatka)), siatka);
    if (f.rodzaj) { rodzaj = f.rodzaj; opis = sojusznicy[f.ktory]?.name ?? ""; }
    // Okrążenie (Szkoła Latającego Koguta): pole ataku tworzy flankę z polem, z którego postać zaczęła turę.
    const okrazenie = skrypt(aktor, "okrazenie");
    const start = okrazenie ? polePoczatkuTury(moj, siatka) : null;
    if (start && rodzaj !== "pelna" && !naTymPolu(start, A, siatka)) {
      const f2 = flanka(A, C, [start], siatka).rodzaj;
      if (f2 && lepszaFlanka(rodzaj, f2) !== rodzaj) { rodzaj = lepszaFlanka(rodzaj, f2); opis = okrazenie.zrodlo; }
    }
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
    flanka: rodzaj, flankaOpis: opis, nieObokNaPoczatku: nieObokNaPoczatku(moj, C, siatka), siatka, A, C,
    ...(samotnyAtakujacy ? { osamotnienie: true } : {}) };
}

/** Pole żetonu na początku tury: pierwszy punkt drogi w tej turze (Foundry czyści historię ruchu na początku tury); null bez ruchu. */
function polePoczatkuTury(moj, siatka) {
  const start = moj.document.movementHistory?.[0];
  return start ? prostokat({ x: start.x, y: start.y, width: start.width ?? moj.document.width, height: start.height ?? moj.document.height }, siatka) : null;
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
  // Obszary o nazwie (WARUNKI_GDY z polem `obszar`): Mgła, Flakon Oddechu, Pył z Czarnej Stali.
  const nazwy = nazwyObszarowZetonu(zetonAktora(aktor));
  const obszary = Object.fromEntries(Object.entries(WARUNKI_GDY).filter(([, w]) => w.obszar && !w.cel).map(([k, w]) => [k, nazwy.has(norm(w.obszar))]));
  // Pary sojuszników obok (Bezpieczna Opoka: darmowe Wzmocnienie za każdych dwóch).
  const pary = Object.fromEntries(Object.entries(WARUNKI_GDY).filter(([, w]) => w.sojusznicyObok).map(([k, w]) => [k, p.sojusznicyObok >= w.sojusznicyObok]));
  return { spelnione: { samotny: p.samotny, przeciwnikObok: p.przeciwnikObok, flankujesz: p.flankowaniPrzeciwnicy > 0, ...obszary, ...pary },
    liczby: { sojusznicyObok: p.sojusznicyObok, flankowaniPrzeciwnicy: p.flankowaniPrzeciwnicy } };
}

/**
 * Osaczenie obrońcy (podręcznik, „Osaczenie”): co najmniej 4 przeciwników obok (Nieuchwytny: 5). Także przeciwnik
 * na Pełnej Flance ze skryptem `osaczenieZFlanki` (Rzezimieszek; z Dziurą w całym każdy przeciwnik obok niego) albo
 * właściciel ze skryptem `osaczenieZTowarzyszem`, którego towarzysz stoi naprzeciw (Psubrat). null bez żetonu.
 * @returns {null|{osaczony: boolean, ile: number, prog: number, zrodlo: string}}
 */
export function osaczenieObroncy(aktor) {
  return osaczenieZetonu(zetonAktora(aktor)?.document ?? null);
}

/**
 * Osaczenie żetonu liczone z dokumentów jego sceny, nie z planszy klienta: MG może oglądać inną scenę
 * (walka/osaczenie.mjs). Zasady i wynik jak w osaczenieObroncy.
 * @param {TokenDocument|null} zeton
 */
export function osaczenieZetonu(zeton) {
  const aktor = zeton?.actor;
  const siatka = zeton?.parent ? siatkaSceny(zeton.parent) : null;
  if (!siatka || !aktor) return null;
  const D = prostokat(zeton, siatka);
  // Żeton na innym poziomie sceny (piętro) nie stoi obok, choć ma sąsiednie pole.
  const przeciwnicy = wrogieNaScenie(zeton).filter(t => t.level === zeton.level);
  const prog = PROG_OSACZENIA + (skrypt(aktor, "nieuchwytny") ? 1 : 0);
  // Kaczątko (tarcza w ręku, skrypt `nieOsaczony`): użytkownik nie może zostać Osaczony.
  const kaczatko = tarczaNieOsaczona(aktor);
  if (kaczatko) return { osaczony: false, ile: ileObok(D, przeciwnicy.map(t => prostokat(t, siatka)), siatka), prog, zrodlo: kaczatko };
  // Odporność na Osaczenie (efekt `odpornoscNaStan`): ani stanu, ani kary z mapy.
  const odpornosc = odpornoscNaStan(aktor.system.atuty ?? [], "osaczenie");
  if (odpornosc) return { osaczony: false, ile: ileObok(D, przeciwnicy.map(t => prostokat(t, siatka)), siatka), prog, zrodlo: odpornosc.join(", ") };
  // Osamotnienie: przeciwnik w obszarze tej Emanacji nie osacza.
  const osaczajacy = przeciwnicy.filter(t => !osamotniony(t));
  const o = osaczenie(D, osaczajacy.map(t => prostokat(t, siatka)), siatka, prog);
  if (o.osaczony) return { ...o, prog, zrodlo: "" };
  // Żetony sceny z aktorem, bez ukrytych przez MG: sojusznicy flankującego i Zwierzęcy Towarzysze.
  const inni = widoczneZetony([...zeton.parent.tokens]).filter(t => t.id !== zeton.id && t.level === zeton.level && t.actor && przytomny(t));
  for (const p of osaczajacy) {
    const P = prostokat(p, siatka);
    if (!sasiaduja(P, D, siatka)) continue;
    const zFlanki = skrypt(p.actor, "osaczenieZFlanki");
    if (zFlanki) {
      const jegoSojusznicy = inni.filter(t => t.id !== p.id && stronaNastawienia(t.disposition) === stronaNastawienia(p.disposition)
        && uzbrojony(t.actor)).map(t => prostokat(t, siatka));
      const f = lepszaFlanka(flanka(P, D, jegoSojusznicy, siatka).rodzaj, skrypt(p.actor, "dziuraWCalym") ? "pelna" : null);
      if (f === "pelna") return { ...o, osaczony: true, prog, zrodlo: `${zFlanki.zrodlo} (${p.name})` };
    }
    const zTowarzyszem = skrypt(p.actor, "osaczenieZTowarzyszem");
    if (zTowarzyszem) {
      const towarzysze = p.actor.system?.towarzysze ?? [];
      const psy = inni.filter(t => towarzysze.includes(uuidSwiata(aktorSwiata(t.actor, game.actors)))).map(t => prostokat(t, siatka));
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
 * Uzbrojeni przeciwnicy na polach obok postaci (żetony bieżącej sceny), którzy mogą wykonać Atak Okazyjny za Inkantację,
 * Przeładowanie albo krytyczną porażkę; null bez żetonu postaci i gdy MG go ukrył (karta zdradziłaby, gdzie stoi). Zasięg broni dłuższej niż pole obok nie jest liczony (docs/DO-DECYZJI.md,
 * „Liczenie: zdarzenia magii”).
 * @param {Actor} aktor
 * @param {{odStartu?: boolean}} [o]  `odStartu`: obok pola, na którym żeton zaczął ruch w tej turze (Przeładowanie
 *   w Biegu), a bez ruchu obok obecnego
 * @returns {null|Token[]}
 */
export function uzbrojeniObok(aktor, { odStartu = false } = {}) {
  const siatka = siatkaSceny();
  const moj = zetonAktora(aktor);
  const wrogowie = wrogieZetony(aktor);
  if (!siatka || !moj || moj.document.hidden || !wrogowie) return null;
  const pole = (odStartu ? polePoczatkuTury(moj, siatka) : null) ?? prostokat(moj.document, siatka);
  return wrogowie.filter(t => sasiaduja(pole, prostokat(t.document, siatka), siatka) && uzbrojony(t.actor));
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

/** Nazwa tarczy w ręku postaci, której użytkownik nie może zostać Osaczony (skrypt `nieOsaczony`, Kaczątko); "" bez niej. */
export function tarczaNieOsaczona(aktor) {
  const t = (aktor?.items ?? []).find(i => i.type === "tarcza" && i.system?.uzywana && i.system?.skrypt === "nieOsaczony");
  return t?.name ?? "";
}

/**
 * Stróże obok obrońcy (cecha Stróż, Brzeżyk Stróżujący, skrypt `stroz`): sojusznicze żetony na sąsiednich polach
 * z tym skryptem; każdy daje 1 kość Obrony. null bez żetonu obrońcy na bieżącej scenie.
 * @returns {null|{nazwa: string, zrodlo: string}[]}
 */
export function strozeObok(aktor) {
  const siatka = siatkaSceny();
  const moj = zetonAktora(aktor);
  if (!siatka || !moj) return null;
  const D = prostokat(moj.document, siatka);
  return strony(moj).sojusznicy.filter(t => sasiaduja(prostokat(t.document, siatka), D, siatka))
    .flatMap(t => { const s = skrypt(t.actor, "stroz"); return s ? [{ nazwa: t.name, zrodlo: s.zrodlo }] : []; });
}

/**
 * Postacie i obszary, które zasłaniają atak dystansowy na cel (podręcznik, „Zasłonięcie”): żetony na linii strzału
 * między atakującym a celem (rules/polozenie.mjs → naLiniiMiedzy) i obszar Pyłu Węgielnego, w którym stoi cel.
 * null bez żetonów na bieżącej scenie.
 * @returns {null|{postacie: string[], zetony: {token: string, nazwa: string}[], pyl: boolean, dym: boolean}}  `dym`: cel w Zasłonie Dymnej
 *   (kara dotyczy ataku na postać w obszarze, nie ataku z obszaru)
 */
export function zaslonieciaCelu(aktor, cel) {
  const siatka = siatkaSceny();
  const moj = zetonAktora(aktor);
  const jego = cel?.token ? fromUuidSync(cel.token, { strict: false })?.object : null;
  if (!siatka || !moj || !jego || jego.scene !== canvas.scene) return null;
  const A = prostokat(moj.document, siatka), C = prostokat(jego.document, siatka);
  const inne = zetonySceny([moj, jego]).filter(przytomny).map(t => ({ ...prostokat(t.document, siatka), nazwa: t.name, token: t.document.uuid }));
  const nazwyCelu = nazwyObszarowZetonu(jego);
  const naLinii = naLiniiMiedzy(A, C, inne);
  return { postacie: naLinii.map(t => t.nazwa), zetony: naLinii.map(t => ({ token: t.token, nazwa: t.nazwa })), pyl: nazwyCelu.has(norm("Pył Węgielny")),
    dym: nazwyCelu.has(norm("Zasłona Dymna")) };
}

/**
 * Inne żetony w stożku od postaci w stronę celu (Garłacz, Kosa; rules/polozenie.mjs → wStozku) albo na linii strzału do
 * celu (Błyskawica). null bez żetonów na bieżącej scenie.
 * @param {"stozek"|"linia"} ksztalt
 * @returns {null|{token: string, nazwa: string}[]}
 */
export function zetonyWKsztalcie(aktor, cel, ksztalt, metry) {
  const siatka = siatkaSceny();
  const moj = zetonAktora(aktor);
  const jego = cel?.token ? fromUuidSync(cel.token, { strict: false })?.object : null;
  if (!siatka || !moj || !jego || jego.scene !== canvas.scene) return null;
  const A = prostokat(moj.document, siatka), C = prostokat(jego.document, siatka);
  const inne = zetonySceny([moj, jego]).filter(przytomny).map(t => ({ ...prostokat(t.document, siatka), token: t.document.uuid, nazwa: t.name }));
  const w = ksztalt === "linia" ? naLiniiMiedzy(A, C, inne) : inne.filter(t => wStozku(A, C, t, metry, siatka));
  return w.map(t => ({ token: t.token, nazwa: t.nazwa }));
}

/**
 * Nazwy żetonów stojących na linii między dwoma żetonami (Szeroki Zamach: między celami nie może stać inna postać);
 * null bez obu żetonów na bieżącej scenie.
 */
export function miedzyZetonami(tokenA, tokenB) {
  const siatka = siatkaSceny();
  const a = tokenA ? fromUuidSync(tokenA, { strict: false })?.object : null;
  const b = tokenB ? fromUuidSync(tokenB, { strict: false })?.object : null;
  if (!siatka || !a || !b || a.scene !== canvas.scene || b.scene !== canvas.scene) return null;
  const inne = zetonySceny([a, b]).filter(przytomny).map(t => ({ ...prostokat(t.document, siatka), nazwa: t.name }));
  return naLiniiMiedzy(prostokat(a.document, siatka), prostokat(b.document, siatka), inne).map(t => t.nazwa);
}

/** Nazwy żetonów (bez postaci) stojących obok żetonu celu (Potężny Zamach: obrażenia dla wszystkich wokół celu); null bez mapy. */
export function obokZetonu(aktor, tokenUuid) {
  const siatka = siatkaSceny();
  const moj = zetonAktora(aktor);
  const jego = tokenUuid ? fromUuidSync(tokenUuid, { strict: false })?.object : null;
  if (!siatka || !jego || jego.scene !== canvas.scene) return null;
  const C = prostokat(jego.document, siatka);
  return zetonySceny([jego, ...(moj ? [moj] : [])]).filter(przytomny).filter(t => sasiaduja(prostokat(t.document, siatka), C, siatka)).map(t => t.name);
}

/**
 * Postacie pod Zaklęciem Umysłu rzucającego (Smycz, Niewinność): żetony na scenie żetonu rzucającego z efektem
 * czasowym, którego źródło to „<rzucający>: <zaklęcie>”, a to zaklęcie na karcie rzucającego ma rodzaj „umyslu”.
 * @param {Actor} rzucajacy
 * @param {TokenDocument} zeton  żeton rzucającego (dokument)
 * @returns {TokenDocument[]}
 */
export function podZaklecieUmyslu(rzucajacy, zeton) {
  if (!rzucajacy || !zeton?.parent) return [];
  const umyslu = new Set(rzucajacy.items.filter(i => i.system?.rodzajZaklecia === "umyslu").map(i => `${rzucajacy.name}: ${i.name}`));
  if (!umyslu.size) return [];
  return [...zeton.parent.tokens].filter(t => t.id !== zeton.id && t.actor
    && t.actor.items.some(i => i.type === "efekt" && i.system?.aktywna !== false && umyslu.has(i.system?.zrodlo)));
}

/**
 * Przeciwnicy w obszarach Zaklęć Iluzji postaci na bieżącej scenie (Przerażające Wizje, Koszmar). Obszar Iluzji to obszar
 * tej postaci, którego nazwa albo źródło jest Iluzją z pamięci walki (Pusta Formuła, Podtrzymanie Złudzeń) albo
 * zaklęciem postaci z rodzajem „iluzji” lub Słowem z Projekcji Iluzji. Bez przytomnych i ukrytych. null bez żetonu
 * postaci na bieżącej scenie.
 * @returns {TokenDocument[]|null}
 */
export function przeciwnicyWIluzjach(aktor) {
  const moj = zetonAktora(aktor);
  if (!moj || moj.scene !== canvas.scene) return null;
  const s = stronaNastawienia(moj.document.disposition);
  const nazwy = new Set([...(zPamieci(aktor.pamiec, "iluzje") ?? []),
    ...aktor.items.filter(i => i.system?.rodzajZaklecia === "iluzji" || i.system?.grupa === "projekcje-iluzji").map(i => i.name)]
    .map(x => String(x).trim().toLocaleLowerCase("pl")));
  const iluzji = obszaryNaScenie({ aktor }).filter(r => {
    const f = flagaRegionu(r);
    return [f?.nazwa, f?.zrodlo].some(x => x && nazwy.has(String(x).trim().toLocaleLowerCase("pl")));
  });
  const wynik = new Map();
  for (const r of iluzji) for (const d of zetonyWObszarze(r, { widoczne: true })) {
    if (d.id === moj.document.id || !d.actor || !przytomny(d) || !s || stronaNastawienia(d.disposition) !== -s) continue;
    wynik.set(d.id, d);
  }
  return [...wynik.values()];
}
