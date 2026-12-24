/**
 * Karty w czacie dla postaci, która stoi w obszarze na mapie, wchodzi do niego albo z niego wychodzi (Pył Śnieżny,
 * Ognista Oliwa, Oliwa z Szamury, Mina, Żar). Karta wypisuje skutki z przyciskami „Nałóż” (walka/efekty-czasowe.mjs),
 * testami, „Zdejmij” i „Wybuch”, a MG albo gracz klika, jeśli skutek działa. System nic nie nakłada sam (śledzi, nie
 * blokuje). Co komu się należy: rules/obszary-skutki.mjs; skutki obszaru są we fladze Regionu (`skutki`).
 *
 * Kartę wysyła tylko aktywny MG:
 * - na początku i na końcu tury uczestnika walki (walka/walka.mjs): obszary, w których stoi jego żeton, zdolności
 *   właścicieli obszarów (Dusząca Mieszanka, Topienie, Uchwyt Wody), Pył po wyjściu z Wysokim Stężeniem i efekty,
 *   które działają na początku tury (Oliwa z Cykuty; osobna karta). Druga tura bestii, powrót po oddaniu inicjatywy,
 *   tura przeskoczona przez Foundry i tura pokonanego karty nie dają;
 * - po ruchu żetonu (hook moveToken, bez cofnięcia ruchu Ctrl+Z): obszary, do których wszedł, w których się poruszał
 *   i z których wyszedł (droga z Foundry, więc przejście przez obszar też się liczy), oraz wejście na pole Miny.
 *   Ruchy idą po kolei przez jedną kolejkę, więc lista `dotknieci` (Żar) nie gubi zapisów przy kilku ruchach naraz.
 * Moduł zapisuje się sam przy imporcie (walka/walka.mjs): hooki, kolejka zastosowań i cofanie.
 */
import { SYSTEM_ID, STANY, ATRYBUTY, UMIEJETNOSCI } from "../config.mjs";
import {
  skutkiDoFlagi, skutkiZFlagi, maSkutkiRuchu, dotknieciPo, dotknieciRundaPo, ruchWzgledemObszaru, punktyNaDrodze, wchodziNaPole, turaDajeKarte,
  zdejmowanie, skutkiZdolnosci, przyciskiSkutkow, rodzajTestu, kluczPrzycisku, efektTrwa, przedmiotPostaci, SKUTKI_ZDOLNOSCI
} from "../rules/obszary-skutki.mjs";
import { przywrocenieZdjetych } from "../rules/cofanie.mjs";
import { stronaNastawienia, sasiaduja } from "../rules/polozenie.mjs";
import { prostokat, siatkaSceny } from "./polozenie.mjs";
import { srodekKsztaltu } from "../rules/obszary.mjs";
import { flagaRegionu, obszaryNaScenie, wObszarze } from "./obszary.mjs";
import { wybuchMiny } from "./obszary-petardy.mjs";
import { przeprowadzTest, wierszeTestu, testAtrybutu } from "./testy.mjs";
import { pierwszaTuraId } from "./druga-tura.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { wykonajUMG, zarejestrujWKolejce, uprawniony, autorWiarygodny, wykonawcaMoze, wiadomoscDoZapisu } from "../czat/socket.mjs";
import { zapiszZastosowanie, zarejestrujRodzajCofania, utworzNapis } from "../czat/cofanie.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const e = s => foundry.utils.escapeHTML(String(s ?? ""));

/** Flaga wiadomości z przyciskami karty skutków i lista zrobionych przycisków. */
const FLAGA = "skutkiObszaru";
const ZROBIONE = "skutkiObszaruZrobione";
/** Flaga żetonu: Pyły, z których wyszedł przy Wysokim Stężeniu właściciela (działają na początku jego tury). */
const PO_WYJSCIU = "pylPoWyjsciu";
/** Skrypt Wysokiego Stężenia (Cień, poziom 8). */
const WYSOKIE_STEZENIE = "wysokieStezenie";

/** Skrypt postaci (pierwszy wpis) albo null. */
const skryptPostaci = (aktor, nazwa) => (aktor?.system?.skrypty ?? []).find(s => s?.skrypt === nazwa) ?? null;

/** Efekty czasowe postaci: klucz i id stanów (do „Zdejmij”). */
const efektyPostaci = aktor => (aktor?.items ?? []).filter(i => i.type === "efekt")
  .map(i => ({ klucz: i.system.klucz, stany: (i.system.stany ?? []).map(s => s.stan) }));

/** Postać z uuid (null, gdy jej nie ma). */
const aktorZUuid = uuid => (uuid && fromUuidSync(uuid, { strict: false })) || null;

/** Obszar przypięty do tego żetonu (aura zaklęcia, Sztandar): jedzie z nim, więc nie działa na samego właściciela. */
// W v14 attachment.token to dokument żetonu (samo id jest tylko w _source), więc przyjmujemy oba.
const przypietyDo = (region, zeton) => (region.attachment?.token?.id ?? region.attachment?.token) === zeton.id;

/** Obszary systemu na scenie żetonu, w których żeton stoi (bez przypiętych do niego). */
function obszaryZetonu(zeton) {
  return obszaryNaScenie({}, zeton.parent).filter(r => !przypietyDo(r, zeton) && wObszarze(zeton, r));
}

/**
 * Strona żetonu właściciela obszaru: jego żeton na tej scenie, a bez niego nastawienie z prototypu. Do sprawdzenia,
 * czy postać w obszarze to przeciwnik (Dusząca Mieszanka).
 */
function stronaWlasciciela(aktor, scena) {
  const zeton = scena?.tokens.find(t => t.actor?.uuid === aktor?.uuid);
  return stronaNastawienia(zeton?.disposition ?? aktor?.prototypeToken?.disposition);
}

/* ---------- Wpisy karty ---------- */

/**
 * Wpis karty z obszaru: nagłówek (nazwa obszaru) i skutki z flagi.
 * @returns {{tytul: string, aktor: string, klucz: string, skutki: object[], nakladanie: object[]}|null}
 */
function wpisObszaru(region, flaga, skutki) {
  if (!skutki.length) return null;
  return { tytul: region.name || flaga.nazwa, aktor: flaga.aktor, klucz: `obszar:${flaga.klucz || region.id}`, skutki, nakladanie: flaga.nakladanie ?? [] };
}

/** Wpisy ze zdolności właścicieli obszarów (Dusząca Mieszanka, Topienie, Uchwyt Wody). */
function wpisyZdolnosci(zeton, regiony, moment) {
  const obszary = regiony.map(r => ({ id: r.id, flaga: flagaRegionu(r) })).filter(o => o.flaga);
  const strona = stronaNastawienia(zeton.disposition);
  const wlasciciele = {};
  for (const uuid of new Set(obszary.map(o => o.flaga.aktor).filter(Boolean))) {
    const aktor = aktorZUuid(uuid);
    const skrypty = (aktor?.system?.skrypty ?? []).filter(s => SKUTKI_ZDOLNOSCI[s?.skrypt]);
    if (!skrypty.length || uuid === zeton.actor?.uuid) continue;
    const jego = stronaWlasciciela(aktor, zeton.parent);
    wlasciciele[uuid] = { skrypty, wrog: !!strona && !!jego && strona !== jego };
  }
  return skutkiZdolnosci(obszary, wlasciciele, moment).map(z => {
    const zrodlo = z.zrodlo || L(`EL.Atut.skrypty.${z.skrypt}`);
    return { tytul: zrodlo, aktor: z.aktor, klucz: `zdolnosc:${z.skrypt}:${z.aktor}`, skutki: z.skutki, nakladanie: [],
      opis: [F("EL.Obszar.Skutki.wObszarach", { obszary: z.obszary.join(", ") }), z.warunek ? L(`EL.Obszar.Skutki.warunek.${z.skrypt}`) : ""].filter(Boolean).join(" ") };
  });
}

/**
 * Postacie, których żetony stoją obok żetonu (bez niego samego i bez żetonów bez postaci). Liczy z dokumentów sceny
 * żetonu, więc karta jest ta sama, gdy MG ogląda inną scenę.
 */
function sasiedziZetonu(zeton) {
  if (!zeton?.parent) return [];
  const siatka = siatkaSceny(zeton.parent);
  const A = prostokat(zeton, siatka);
  return zeton.parent.tokens.filter(t => t.id !== zeton.id && t.actor && sasiaduja(A, prostokat(t, siatka), siatka ?? {}))
    .map(t => ({ aktor: t.actor.uuid, nazwa: t.name }));
}

/**
 * Wpisy z efektów na postaci, które działają na początku jej tury (pole `skutkiObszaru.poczatekTuryEfektu` źródła
 * efektu, np. Oliwa z Cykuty). Efekt znika po ugaszeniu, więc karta też. Skutki z `sasiedzi` (Nosiciel) mają
 * przyciski dla postaci obok jej żetonu.
 */
function wpisyEfektow(aktor, zeton, moment = "poczatekTuryEfektu") {
  const wpisy = [];
  for (const i of aktor.items) {
    if (i.type !== "efekt" || !i.system.klucz) continue;
    // „Do momentu ugaszenia”: efekt ze stanami działa, dopóki postać ma choć jeden z nich (Podpalenie).
    if (!efektTrwa(i.system.stany ?? [], s => !!aktor.maStan?.(s))) continue;
    const zrodlo = aktorZUuid(i.system.klucz);
    const lista = skutkiDoFlagi(zrodlo?.system?.skutkiObszaru)?.[moment] ?? [];
    if (!lista.length || wpisy.some(w => w.klucz === `efekt:${i.system.klucz}`)) continue;
    wpisy.push({ tytul: i.name, aktor: i.system.uzywajacy || zrodlo.parent?.uuid || "", klucz: `efekt:${i.system.klucz}`, skutki: lista, nakladanie: [],
      ...(lista.some(s => s.sasiedzi) ? { sasiedzi: sasiedziZetonu(zeton) } : {}) });
  }
  return wpisy;
}

/** Czy postać nie ruszyła się w tej turze: droga żetonu 0 m i bez akcji Ruchu w pamięci walki. */
const bezRuchuWTurze = aktor => !(Number(aktor.metryWTurze) > 0) && !(aktor.licznikZdarzen?.()("uzycie:ruch", "tura") > 0);

/** Wpisy z cech postaci, które działają na początku jej własnej tury (`poczatekTuryWlasnej`: Śluz Damokosza). */
function wpisyWlasne(aktor) {
  return aktor.items.filter(i => i.type === "cecha" && i.system.aktywna !== false)
    .map(i => ({ i, lista: skutkiDoFlagi(i.system.skutkiObszaru)?.poczatekTuryWlasnej ?? [] }))
    .filter(x => x.lista.length)
    .map(({ i, lista }) => ({ tytul: i.name, aktor: aktor.uuid, klucz: `wlasna:${i.uuid}`, skutki: lista, nakladanie: [] }));
}

/**
 * Początek tury postaci, która nałożyła efekt (`poczatekTuryUzywajacego` źródła: Schwytanie hieny, Oplątanie
 * Damokosza): osobna karta dla każdej postaci na scenie, która ma ten efekt i jego stan.
 */
async function kartyUzywajacego(aktor, zeton) {
  const scena = zeton?.parent ?? game.scenes?.active;
  if (!scena) return;
  for (const t of scena.tokens) {
    const ofiara = t.actor;
    if (!ofiara || ofiara.uuid === aktor.uuid) continue;
    const wpisy = [];
    for (const i of ofiara.items) {
      if (i.type !== "efekt" || !przedmiotPostaci(i.system.klucz, aktor.uuid)) continue;
      if (!efektTrwa(i.system.stany ?? [], s => !!ofiara.maStan?.(s))) continue;
      const lista = skutkiDoFlagi(aktorZUuid(i.system.klucz)?.system?.skutkiObszaru)?.poczatekTuryUzywajacego ?? [];
      if (!lista.length || wpisy.some(w => w.klucz === `uzywajacy:${i.system.klucz}`)) continue;
      wpisy.push({ tytul: i.name, aktor: aktor.uuid, klucz: `uzywajacy:${i.system.klucz}`, skutki: lista, nakladanie: [] });
    }
    if (wpisy.length) await wyslijKarte(t, ofiara, F("EL.Obszar.Skutki.poczatekTuryUzywajacego", { nazwa: zeton?.name ?? aktor.name, cel: t.name }), wpisy);
  }
}

/* ---------- Karta w czacie ---------- */

/**
 * Wyślij kartę skutków dla postaci żetonu: nagłówek, opis każdego wpisu i przyciski. Ukryty żeton: tylko dla MG.
 * @param {TokenDocument|null} zeton
 * @param {Actor} aktor
 * @param {string} naglowek
 * @param {object[]} wpisy  {tytul, aktor, klucz, skutki, nakladanie, opis?, sasiedzi?}
 * @param {{miny?: object[], reakcje?: object[]}} [o]  Miny na drodze: {scena, region, nazwa, aktor}; reakcje właścicieli
 *   obszarów na tę postać (Obdarowanie): {aktor, wywolanie, nazwa, opis, scena, zeton}
 */
async function wyslijKarte(zeton, aktor, naglowek, wpisy, { miny = [], reakcje = [] } = {}) {
  const cel = { aktor: aktor.uuid, nazwa: zeton?.name ?? aktor.name };
  const nakladanie = [], testy = [], zdejmij = [];
  const czesci = [];
  const efekty = efektyPostaci(aktor);
  for (const w of wpisy) {
    const p = przyciskiSkutkow(w.skutki, { cel, nazwa: w.tytul, aktor: w.aktor, klucz: w.klucz, nakladanie: w.nakladanie, sasiedzi: w.sasiedzi ?? [] });
    // „Zdejmij” tylko przy efekcie z tego obszaru; stan z innego źródła zostaje, a karta to mówi.
    const doZdjecia = [];
    for (const z of p.zdejmij) {
      const co = zdejmowanie(z, efekty, !!aktor.maStan?.(z.stan));
      if (co === "przycisk") doZdjecia.push(z);
      else if (co === "uwaga") p.opisy.push(F("EL.Obszar.Skutki.zdejmijInne", { stan: L(`EL.Stan.${z.stan}.nazwa`) }));
    }
    if (!p.nakladanie.length && !p.testy.length && !doZdjecia.length && !p.opisy.length && !w.opis) continue;
    nakladanie.push(...p.nakladanie);
    testy.push(...p.testy.map(t => ({ ...t, wlasciciel: w.aktor })));
    zdejmij.push(...doZdjecia.map(z => ({ ...z, wlasciciel: w.aktor })));
    const opisy = [w.opis, ...p.opisy].filter(Boolean);
    // Sam „Nałóż”: ramka przycisku podaje nazwę obszaru, więc bez osobnego wiersza z tą samą nazwą.
    if (opisy.length || p.testy.length || doZdjecia.length) czesci.push(`<p><strong>${e(w.tytul)}</strong>${opisy.length ? `: ${e(opisy.join(" "))}` : ""}</p>`);
  }
  for (const m of miny) czesci.push(`<p><strong>${e(m.nazwa)}</strong>: ${e(L("EL.Obszar.Skutki.minaOpis"))}</p>`);
  for (const r of reakcje) czesci.push(`<p><strong>${e(r.nazwa)}</strong>: ${e(r.opis)}</p>`);
  if (!czesci.length && !nakladanie.length) return null;
  const tresc = `<h3>${e(naglowek)}</h3>${czesci.join("")}<p><em>${e(L("EL.Obszar.Skutki.wskazowka"))}</em></p>`;
  const przyciski = testy.length || zdejmij.length || miny.length || reakcje.length;
  return naCzat(tresc, {
    aktor, whisper: zeton?.hidden ? game.users.filter(u => u.isGM).map(u => u.id) : null,
    nakladanie: nakladanie.length ? nakladanie : null,
    flagi: przyciski ? { [FLAGA]: { cel: cel.aktor, nazwa: cel.nazwa, testy, zdejmij, miny, reakcje } } : {}
  });
}

/* ---------- Początek i koniec tury ---------- */

/**
 * Początek albo koniec tury uczestnika walki (woła aktywny MG, walka/walka.mjs): karta skutków obszarów, w których stoi
 * jego żeton, zdolności właścicieli tych obszarów, a na początku tury także Pyłu po wyjściu (Wysokie Stężenie)
 * i efektów, które działają na początku tury (osobna karta „zaczyna turę z efektem”, bo postać nie musi stać
 * w obszarze). Druga tura bestii karty nie daje: obszar działa raz na jej rundę. Tura przeskoczona przez Foundry
 * (`context.skipped`) i tura pokonanego też nie.
 * @param {Combatant} uczestnik
 * @param {"poczatekTury"|"koniecTury"} moment
 * @param {{skipped?: boolean}} [context]  kontekst Combat#_onStartTurn i _onEndTurn
 */
export async function skutkiTury(uczestnik, moment = "poczatekTury", context = {}) {
  if (!game.user.isActiveGM || pierwszaTuraId(uczestnik) || !turaDajeKarte(context, !!uczestnik.isDefeated)) return null;
  const aktor = uczestnik.actor;
  if (!aktor) return null;
  const zeton = uczestnik.token ?? null;
  const nazwa = zeton?.name ?? aktor.name;
  const wpisy = [];
  if (zeton?.parent) {
    const regiony = obszaryZetonu(zeton);
    for (const r of regiony) {
      const f = flagaRegionu(r);
      const w = wpisObszaru(r, f, skutkiZFlagi(f, moment, aktor.uuid));
      if (w) wpisy.push(w);
    }
    wpisy.push(...wpisyZdolnosci(zeton, regiony, moment));
  }
  // Koniec tury bez ruchu (żeton nie przebył drogi, w pamięci nie ma akcji Ruchu): efekty z `koniecTuryEfektuBezRuchu`
  // (Redest: Rozkojarzenie).
  if (moment === "koniecTury" && bezRuchuWTurze(aktor)) wpisy.push(...wpisyEfektow(aktor, zeton, "koniecTuryEfektuBezRuchu"));
  const klucz = moment === "koniecTury" ? "EL.Obszar.Skutki.koniecTury" : "EL.Obszar.Skutki.poczatekTury";
  const karta = wpisy.length ? await wyslijKarte(zeton, aktor, F(klucz, { nazwa }), wpisy) : null;
  if (moment !== "poczatekTury") return karta;
  // Karty dla postaci, na które ta postać nałożyła efekt (Schwytanie hieny), idą osobno, każda do swojej postaci.
  await kartyUzywajacego(aktor, zeton);
  const zEfektu = [...wpisyEfektow(aktor, zeton), ...wpisyWlasne(aktor), ...(zeton ? await pylPoWyjsciu(zeton) : [])];
  if (!zEfektu.length) return karta;
  const efekty = [...new Set(zEfektu.map(w => w.tytul))].join(", ");
  return await wyslijKarte(zeton, aktor, F("EL.Obszar.Skutki.poczatekTuryEfekt", { nazwa, efekty }), zEfektu) ?? karta;
}

/** Wysokie Stężenie: Pyły, z których żeton wyszedł, działają raz na początku jego tury; zapis na żetonie znika. */
async function pylPoWyjsciu(zeton) {
  const lista = zeton.getFlag(SYSTEM_ID, PO_WYJSCIU) ?? [];
  if (!lista.length) return [];
  await zeton.unsetFlag(SYSTEM_ID, PO_WYJSCIU);
  return lista.map(p => ({ tytul: p.nazwa, aktor: p.aktor, klucz: p.klucz, skutki: [{ efekt: true }], nakladanie: p.nakladanie ?? [],
    opis: F("EL.Obszar.Skutki.wysokieStezenie", { zrodlo: p.zrodlo }) }));
}

/* ---------- Ruch żetonu ---------- */

/**
 * Reakcja Obdarowanie (Chorąży, poziom 7) właściciela Sztandaru z jego listy akcji: {aktor, wywolanie, nazwa} albo
 * null, gdy jej nie ma. Import w chwili użycia, jak w walka/oddanie.mjs (lista akcji zależy od kodu postaci).
 */
async function reakcjaObdarowania(uuid) {
  const wlasciciel = aktorZUuid(uuid);
  if (!wlasciciel) return null;
  const { zdolnosciPostaci } = await import("../rules/zdolnosci.mjs");
  const { podstawoweAkcje } = await import("./zdolnosci.mjs");
  const { archetypyPostaci } = await import("../postac/rozwoj.mjs");
  const z = zdolnosciPostaci({ archetypy: archetypyPostaci(wlasciciel), items: wlasciciel.items.contents, podstawowe: podstawoweAkcje() })
    .find(x => x.wywolanie === "obdarowanie");
  return z ? { aktor: uuid, wywolanie: "obdarowanie", nazwa: z.nazwa } : null;
}

/** Odcinki drogi żetonu w obszarze (typy: 1 wejście, −1 wyjście, 0 ruch w środku); błąd Foundry: brak odcinków. */
function odcinki(zeton, region, droga) {
  try { return zeton.segmentizeRegionMovementPath(region, droga).map(s => s.type); } catch { return []; }
}

/**
 * Czy żeton wszedł na pole Miny (środek jej kształtu, samo pole wybuchu): punkty drogi co pół pola, żeton zajmuje
 * prostokąt od punktu (lewy górny róg) na swoją liczbę pól. Zejście z pola Miny, na którym żeton zaczął ruch, i skok
 * teleportem to nie wejście (rules/obszary-skutki.mjs → wchodziNaPole).
 */
function wchodziNaMine(zeton, region, droga) {
  const ksztalt = region.shapes?.[0];
  if (!ksztalt) return false;
  const r = zeton.parent?.grid?.size ?? canvas?.grid?.size ?? 100;
  const c = srodekKsztaltu(typeof ksztalt.toObject === "function" ? ksztalt.toObject() : ksztalt, r);
  const mx = (c.x + 0.5) * r, my = (c.y + 0.5) * r;
  const w = (Number(zeton.width) || 1) * r, h = (Number(zeton.height) || 1) * r;
  return wchodziNaPole(punktyNaDrodze(droga, r / 2), p => p.x <= mx && mx < p.x + w && p.y <= my && my < p.y + h);
}

/** Czy żeton bierze udział w jakiejś walce (uczestnik z tym żetonem na jego scenie). */
const wWalce = zeton => game.combats.some(c => c.combatants.some(k => k.tokenId === zeton.id && k.sceneId === zeton.parent?.id));

/** Czy punkt drogi Foundry to skok (teleport, przesunięcie bez drogi). */
const skok = punkt => !!CONFIG.Token?.movement?.actions?.[punkt?.action]?.teleport;

/**
 * Po ruchu żetonu (hook moveToken, aktywny MG, przez kolejkę ruchów): karta skutków wejścia, ruchu i wyjścia, wejście
 * na pole Miny i zapis Pyłu do Wysokiego Stężenia (tylko żeton w walce). Obszar z `raz` zapamiętuje postać
 * (`dotknieci`); flagę czyta dopiero tutaj, po zapisie poprzedniego ruchu. Petarda i Mina nie dają skutków ruchu
 * z pola `skutkiObszaru` (Petardę rozlicza karta wybuchu, Minę przycisk „Wybuch”).
 * @param {TokenDocument} zeton
 * @param {object} ruch  dane ruchu Foundry (origin, passed.waypoints)
 * @param {Set<string>} [wSrodku]  id obszarów, w których żeton stał zaraz po tym ruchu (kolejka może ruszyć później)
 */
async function poRuchu(zeton, ruch, wSrodku = null) {
  const aktor = zeton.actor;
  const scena = zeton.parent;
  if (!aktor || !scena || !ruch?.passed?.waypoints?.length) return;
  const droga = [ruch.origin, ...ruch.passed.waypoints].filter(Boolean);
  const naMine = droga.map((p, i) => (i && skok(p) ? { x: p.x, y: p.y, skok: true } : p));
  const wejscia = [], wyjscia = [], miny = [], poWyjsciu = [], reakcje = [];
  // Runda walki na tej scenie (Grzęzawisko: „po raz pierwszy w rundzie”); poza walką pusta, więc bez limitu.
  const walka = game.combats?.find(c => c.started && (c.scene?.id ?? c.scene) === scena.id) ?? (game.combat?.started ? game.combat : null);
  const runda = walka ? `${walka.id}:${walka.round}` : "";
  for (const r of obszaryNaScenie({}, scena)) {
    if (przypietyDo(r, zeton)) continue;
    const f = flagaRegionu(r);
    if (f.rodzaj === "mina") {
      if (wchodziNaMine(zeton, r, naMine)) miny.push({ scena: scena.id, region: r.id, nazwa: r.name, aktor: f.aktor });
      continue;
    }
    if (f.rodzaj === "petarda") continue;
    const wysokie = f.rodzaj === "pyl" && skryptPostaci(aktorZUuid(f.aktor), WYSOKIE_STEZENIE);
    const obdarowanie = f.rodzaj === "sztandar" && f.aktor !== aktor.uuid ? await reakcjaObdarowania(f.aktor) : null;
    if (!maSkutkiRuchu(f) && !wysokie && !obdarowanie) continue;
    const typy = odcinki(zeton, r, droga);
    if (!typy.length) continue;
    const co = ruchWzgledemObszaru(typy, wSrodku ? wSrodku.has(r.id) : wObszarze(zeton, r));
    if (obdarowanie && co.wejscie) reakcje.push({ ...obdarowanie, scena: scena.id, zeton: zeton.id, obszar: r.name,
      opis: F("EL.Obszar.Skutki.obdarowanieOpis", { kto: aktorZUuid(f.aktor)?.name ?? "", nazwa: zeton.name ?? aktor.name }) });
    const momenty = [];
    // Wejście i ruch w obszarze to jedna karta: przy `raz` (Żar) liczą się razem.
    const naWejscie = [...(co.wejscie ? skutkiZFlagi(f, "wejscie", aktor.uuid, runda) : []), ...(co.ruch ? skutkiZFlagi(f, "ruch", aktor.uuid, runda) : [])];
    if (co.wejscie) momenty.push("wejscie");
    if (co.ruch) momenty.push("ruch");
    const w = wpisObszaru(r, f, naWejscie);
    if (w) wejscia.push({ ...w, weszla: co.wejscie });
    const dotknieci = w ? dotknieciPo(f, aktor.uuid, momenty) : null;
    if (dotknieci) await r.update({ [`flags.${SYSTEM_ID}.obszar.dotknieci`]: dotknieci });
    const wRundzie = w ? dotknieciRundaPo(f, aktor.uuid, momenty, runda) : null;
    if (wRundzie) await r.update({ [`flags.${SYSTEM_ID}.obszar.dotknieciRunda`]: wRundzie });
    if (co.wyjscie) {
      const wy = wpisObszaru(r, f, skutkiZFlagi(f, "wyjscie", aktor.uuid));
      if (wy) wyjscia.push(wy);
      if (wysokie && f.nakladanie?.length) poWyjsciu.push({ nazwa: r.name, aktor: f.aktor, klucz: `obszar:${f.klucz || r.id}`,
        nakladanie: f.nakladanie, zrodlo: wysokie.zrodlo || L(`EL.Atut.skrypty.${WYSOKIE_STEZENIE}`) });
    }
  }
  // Wysokie Stężenie działa na początku tury, więc zapis tylko dla żetonu w walce (po walce znika: deleteCombat).
  if (poWyjsciu.length && wWalce(zeton)) {
    const stare = (zeton.getFlag(SYSTEM_ID, PO_WYJSCIU) ?? []).filter(p => !poWyjsciu.some(x => x.klucz === p.klucz));
    await zeton.setFlag(SYSTEM_ID, PO_WYJSCIU, [...stare, ...poWyjsciu]);
  }
  const nazwa = zeton.name ?? aktor.name;
  if (wejscia.length || miny.length || reakcje.length) {
    const obszary = [...wejscia.map(w => w.tytul), ...miny.map(m => m.nazwa), ...reakcje.map(r => r.obszar)].filter(Boolean).join(", ");
    const klucz = miny.length || reakcje.length || wejscia.some(w => w.weszla) ? "EL.Obszar.Skutki.wejscie" : "EL.Obszar.Skutki.ruch";
    await wyslijKarte(zeton, aktor, F(klucz, { nazwa, obszary }), wejscia, { miny, reakcje });
  }
  if (wyjscia.length) await wyslijKarte(zeton, aktor, F("EL.Obszar.Skutki.wyjscie", { nazwa, obszary: wyjscia.map(w => w.tytul).join(", ") }), wyjscia);
}

/* ---------- Przyciski: test, „Zdejmij”, „Wybuch” ---------- */

/** Nazwa testu: atrybut albo umiejętność. */
const nazwaTestu = test => L(rodzajTestu(test) === "atrybut" ? ATRYBUTY[test].etykieta : UMIEJETNOSCI[test].etykieta);

/** Test z karty: rzuca właściciel postaci (albo MG) u siebie, z Trudnością ze skutku do zmiany w oknie. */
async function rzucTest(aktor, t) {
  const tytul = `${nazwaTestu(t.test)}${t.zrodlo ? `: ${t.zrodlo}` : ""}`;
  if (rodzajTestu(t.test) === "atrybut") return testAtrybutu(aktor, t.test, { domyslnaTrudnosc: t.trudnosc, podtytul: t.zrodlo });
  const atrybut = UMIEJETNOSCI[t.test].atrybut;
  return przeprowadzTest(aktor, { tytul, podtytul: L(ATRYBUTY[atrybut].etykieta), domyslnaTrudnosc: t.trudnosc,
    wiersze: wierszeTestu(aktor, { atrybut, umiejetnosc: t.test }), dodatki: { test: { atrybut, umiejetnosc: t.test } } });
}

/** Efekty postaci z tego obszaru (klucze z przycisku „Zdejmij”), które mają ten stan. */
const efektyDoZdjecia = (aktor, z) => (aktor?.items ?? []).filter(i => i.type === "efekt" && (z.klucze ?? []).includes(i.system.klucz)
  && (i.system.stany ?? []).some(x => x.stan === z.stan));

/**
 * „Zdejmij” po wyjściu z obszaru (u aktywnego MG, kolejka zastosowań): stan znika z efektu tego obszaru (efekt bez
 * innych stanów i efektów znika cały). Stanu z innego źródła nie dotyka. Dane efektów sprzed zdjęcia idą do zapisu,
 * a prawy klik na napisie przywraca dokładnie zdjęty stan (rules/cofanie.mjs → przywrocenieZdjetych).
 */
async function zdejmijStan({ wiadomosc, nr }, nadawca) {
  const message = game.messages.get(wiadomosc);
  const s = message?.getFlag(SYSTEM_ID, FLAGA);
  const z = s?.zdejmij?.[nr];
  if (!z || !(z.stan in STANY)) return;
  const klucz = kluczPrzycisku("zdejmij", nr);
  const zrobione = message.getFlag(SYSTEM_ID, ZROBIONE) ?? [];
  if (zrobione.includes(klucz) || !autorWiarygodny(message, z.wlasciciel, s.cel)) return;
  const aktor = await fromUuid(s.cel);
  if (!aktor?.usunStanEfektu || !uprawniony(nadawca, s.cel, z.wlasciciel) || !wykonawcaMoze(s.cel) || !wiadomoscDoZapisu(message)) return;
  const efekty = efektyDoZdjecia(aktor, z);
  if (!efekty.length) return;
  const zdjete = efekty.map(i => i.toObject());
  for (const i of efekty) await aktor.usunStanEfektu(i.id, z.stan);
  await message.setFlag(SYSTEM_ID, ZROBIONE, [...zrobione, klucz]);
  await zapiszZastosowanie(message, { klucz: `skutekObszaru:${klucz}`, rodzaj: "skutekObszaru", kto: nadawca, aktor, zmiany: {},
    dane: { klucz, stan: z.stan, zdjete }, opis: F("EL.Obszar.Skutki.zdjeto", { stan: L(`EL.Stan.${z.stan}.nazwa`) }) });
}

/**
 * Cofnięcie „Zdejmij” prawym klikiem (czat/cofanie.mjs, u aktywnego MG): zdjęty stan wraca do efektu, a efekt, który
 * po zdjęciu zniknął, wraca cały. Przycisk „Zdejmij” wraca na kartę.
 * @returns {Promise<string>}  napis do wiadomości o cofnięciu
 */
async function cofnijZdjecie(message, { dane }, aktor) {
  await message.setFlag(SYSTEM_ID, ZROBIONE, (message.getFlag(SYSTEM_ID, ZROBIONE) ?? []).filter(k => k !== dane?.klucz));
  if (!aktor || !dane?.zdjete?.length || !(dane.stan in STANY)) return "";
  const obecne = Object.fromEntries(aktor.items.filter(i => i.type === "efekt")
    .map(i => [i.id, { klucz: i.system.klucz, stany: i.system.toObject().stany ?? [] }]));
  const { utworz, zmien } = przywrocenieZdjetych(dane.zdjete, dane.stan, obecne);
  if (utworz.length) await aktor.createEmbeddedDocuments("Item", utworz, { keepId: true });
  for (const { id, stany } of zmien) await aktor.items.get(id)?.update({ "system.stany": stany });
  return utworz.length || zmien.length ? F("EL.Obszar.Skutki.przywrocono", { stan: L(`EL.Stan.${dane.stan}.nazwa`) }) : "";
}

/**
 * Reakcja właściciela obszaru z karty (Obdarowanie): postać z karty staje się jedynym wskazanym celem klikającego
 * (jak klawisz T), a potem rusza pozycja z listy akcji właściciela, z jej kosztem i kartą w czacie.
 */
async function uzyjReakcji(wlasciciel, r) {
  const zeton = canvas?.scene?.id === r.scena ? canvas.tokens?.get(r.zeton) : null;
  // Bez żetonu na otwartej scenie reakcja by nie miała celu: ostrzeżenie zamiast zużycia Reakcji.
  if (!zeton) return ui.notifications.warn(L("EL.Obszar.Skutki.reakcjaBezZetonu"));
  zeton.setTarget(true, { releaseOthers: true });
  const { zdolnosciPostaci } = await import("../rules/zdolnosci.mjs");
  const { uzyjZdolnosci, podstawoweAkcje } = await import("./zdolnosci.mjs");
  const { archetypyPostaci } = await import("../postac/rozwoj.mjs");
  const z = zdolnosciPostaci({ archetypy: archetypyPostaci(wlasciciel), items: wlasciciel.items.contents, podstawowe: podstawoweAkcje() })
    .find(x => x.wywolanie === r.wywolanie);
  if (z) await uzyjZdolnosci(wlasciciel, z);
}

/** Przycisk karty skutków. */
function przycisk(tekst, podpowiedz, akcja) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = tekst;
  if (podpowiedz) b.dataset.tooltip = podpowiedz;
  b.addEventListener("click", async ev => {
    ev.preventDefault();
    b.disabled = true;
    try { await akcja(); } catch (err) { console.error(err); ui.notifications.error(err.message); } finally { b.disabled = false; }
  });
  return b;
}

/**
 * Hook renderChatMessageHTML: przyciski testów, „Zdejmij” i „Wybuch” karty skutków. Test i „Zdejmij” widzą MG,
 * właściciel postaci z karty i właściciel obszaru; „Wybuch” MG i właściciel Miny.
 */
export function podepnijSkutkiObszaru(message, html) {
  const s = message.getFlag(SYSTEM_ID, FLAGA);
  if (!s || !message.isContentVisible) return;
  const cel = aktorZUuid(s.cel);
  const mozna = wlasciciel => game.user.isGM || !!cel?.isOwner || !!aktorZUuid(wlasciciel)?.isOwner;
  const zrobione = message.getFlag(SYSTEM_ID, ZROBIONE) ?? [];
  const przyciski = document.createElement("div");
  przyciski.className = "przyciski";
  (s.testy ?? []).forEach(t => {
    if (!rodzajTestu(t.test) || !(game.user.isGM || cel?.isOwner)) return;
    const tekst = t.trudnosc ? F("EL.Obszar.Skutki.test", { test: nazwaTestu(t.test), trudnosc: t.trudnosc }) : F("EL.Obszar.Skutki.testBez", { test: nazwaTestu(t.test) });
    przyciski.append(przycisk(tekst, t.opis || t.zrodlo, async () => {
      const aktor = await fromUuid(s.cel);
      if (aktor) await rzucTest(aktor, t);
    }));
  });
  (s.zdejmij ?? []).forEach((z, nr) => {
    if (!mozna(z.wlasciciel)) return;
    const stan = L(`EL.Stan.${z.stan}.nazwa`);
    const klucz = kluczPrzycisku("zdejmij", nr);
    if (zrobione.includes(klucz)) return przyciski.append(utworzNapis(message, F("EL.Obszar.Skutki.zdjeto", { stan }), `skutekObszaru:${klucz}`));
    przyciski.append(przycisk(F("EL.Obszar.Skutki.zdejmij", { stan, nazwa: s.nazwa }), F("EL.Obszar.Skutki.zdejmijOpis", { zrodlo: z.zrodlo }),
      async () => {
        // Efekt z tego obszaru już zniknął (ugaszony, zdjęty ręcznie): nie ma czego zdejmować.
        if (!efektyDoZdjecia(aktorZUuid(s.cel), z).length) return ui.notifications.info(F("EL.Obszar.Skutki.zdejmijBrak", { stan }));
        return wykonajUMG("zdejmijStanObszaru", { wiadomosc: message.id, nr });
      }));
  });
  (s.miny ?? []).forEach(m => {
    if (!game.user.isGM && !aktorZUuid(m.aktor)?.isOwner) return;
    przyciski.append(przycisk(F("EL.Obszar.Skutki.wybuch", { nazwa: m.nazwa }), L("EL.Obszar.Skutki.wybuchOpis"), async () => {
      const region = game.scenes.get(m.scena)?.regions.get(m.region);
      if (!region) return ui.notifications.warn(L("EL.Obszar.Skutki.brakMiny"));
      await wybuchMiny(region);
    }));
  });
  (s.reakcje ?? []).forEach(r => {
    const wlasciciel = aktorZUuid(r.aktor);
    if (!wlasciciel || !(game.user.isGM || wlasciciel.isOwner)) return;
    przyciski.append(przycisk(r.nazwa, L("EL.Obszar.Skutki.reakcjaOpis"), () => uzyjReakcji(wlasciciel, r)));
  });
  if (!przyciski.children.length) return;
  const div = document.createElement("div");
  div.className = "eleora-nakladanie eleora-obszar-skutki";
  div.append(przyciski);
  (html.querySelector(".eleora-info") ?? html.querySelector(".message-content") ?? html).append(div);
}

/* ---------- Rejestracja ---------- */

zarejestrujWKolejce("zdejmijStanObszaru", zdejmijStan);
// Cofnięcie prawym klikiem (czat/cofanie.mjs): zdjęty stan i przycisk „Zdejmij” wracają.
zarejestrujRodzajCofania("skutekObszaru", cofnijZdjecie);
Hooks.on("renderChatMessageHTML", podepnijSkutkiObszaru);

/** Ruchy żetonów po kolei: kilka żetonów naraz albo szybkie strzałki nie nadpiszą sobie flagi Regionu (Żar). */
let kolejkaRuchow = Promise.resolve();
Hooks.on("moveToken", (zeton, ruch) => {
  // Cofnięcie ruchu (Ctrl+Z) nie daje kart drugi raz i nie zapisuje Wysokiego Stężenia.
  if (!game.user.isActiveGM || ruch?.method === "undo") return;
  const wSrodku = new Set(zeton.parent ? obszaryZetonu(zeton).map(r => r.id) : []);
  kolejkaRuchow = kolejkaRuchow.then(() => poRuchu(zeton, ruch, wSrodku)).catch(err => console.error(`${SYSTEM_ID} | skutki obszarów po ruchu`, err));
});
// Wysokie Stężenie czeka na turę w tej walce: po jej usunięciu zapis na żetonach znika.
Hooks.on("deleteCombat", walka => {
  if (!game.user.isActiveGM) return;
  for (const c of walka.combatants) if (c.token?.getFlag(SYSTEM_ID, PO_WYJSCIU)) c.token.unsetFlag(SYSTEM_ID, PO_WYJSCIU).catch(() => {});
});
