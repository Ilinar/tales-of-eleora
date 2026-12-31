/**
 * Zdarzenia magii w walce. Czyste reguły są w rules/zdarzenia-magii.mjs, tu zapis
 * w pamięci walki i karty w czacie:
 * - po każdej Inkantacji (walka/magia.mjs, arkana.mjs, wiara.mjs, emocje.mjs → zapiszInkantacje): zdarzenia
 *   „inkantacja…”, zapamiętane wartości (ostatnie słowo, Wezwanie, cele Intencji…) i karta Ataku Okazyjnego, gdy obok
 *   inkantującego stoi uzbrojony przeciwnik (z przyciskiem dla każdego albo z nazwą zdolności, która go wyklucza);
 *   Swoboda Działania oddaje Akcję, Święty Ferwor daje przycisk Ataku Okazyjnego;
 * - karta efektów formuły (poKarcieEfektow): wyzwolenie formuły, trafienia Projekcją (Siła Pływu), Iluzje Pustej Formuły;
 * - koniec formuły (zapiszKoniecFormuly): Domknięcie;
 * - początek tury (poczatekTuryZdarzenMagii): Echo i przypomnienie o Iluzjach;
 * - Wyzwolenie (poWyzwoleniu): Zaciskające się więzy i Ostatni Rozkaz;
 * - Gusła (zapiszGuslo) i reakcja Powalenie (przedPowaleniem).
 * Bez walki nic się nie zapisuje, a bez żetonów na mapie karta Ataku Okazyjnego nie powstaje (śledzi, nie blokuje).
 */
import { SYSTEM_ID, SLOWO_LANCUCHA, FORMULA_ILUZJI, SLOWO_PODTRZYMANIA } from "../config.mjs";
import {
  zdarzeniaInkantacji, WARUNEK_UKRYCIA, prowokacjaInkantacji, uwagiReakcjiInkantacji, pasujePoSlowie, powtorzeniCele,
  dopiszAlokacje, trafieniAlokacja, echoWezwania, jestGuslem, trafieniaProjekcja, intencjaPowalenia, obrazeniaWiezow
} from "../rules/zdarzenia-magii.mjs";
import { kluczTury, zPamieci, zdarzenieUzycia } from "../rules/pamiec.mjs";
import { uuidSwiata } from "../rules/towarzysze.mjs";
import { przyciskiSkutkow } from "../rules/obszary-skutki.mjs";
import { wrogieZetony, sasiadujaZetony, uzbrojeniObok, zetonAktora } from "./polozenie.mjs";
import { przypomnijLek } from "./polozenie-tury.mjs";
import { daneNakladania } from "./efekty-czasowe.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { wykonaj } from "../czat/socket.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const esc = t => foundry.utils.escapeHTML(String(t ?? ""));
const norm = t => String(t ?? "").replace(/\s+/g, " ").trim().toLocaleLowerCase("pl");
/** Zdarzenie pamięci walki po słowie Podtrzymanie (SKRYPTY_ATUTOW.nieustajaceOmamy). */
const ZDARZENIE_PODTRZYMANIA = "podtrzymanie";
const skrypt = (aktor, nazwa) => (aktor?.system?.skrypty ?? []).find(s => s.skrypt === nazwa);

/** Klucz bieżącej tury walki postaci (rules/pamiec.mjs → kluczTury); null poza walką. */
const turaAktora = aktor => kluczTury(game.combats?.get(aktor.pamiec?.walka ?? ""));

/** Cele wskazane klawiszem T: [{aktor, nazwa, token}]. */
const wskazaneCele = () => [...(game.user?.targets ?? [])].filter(t => t.actor).map(t => ({ aktor: t.actor.uuid, nazwa: t.name, token: t.document.uuid }));

/** Lęk przed Magią: nazwy rodzaju Magii dla formy Inkantacji (zwykłe zaklęcie z karty nie ma rodzaju, więc go pomija). */
const LEK_MAGII = { arkana: ["Magia Arkaniczna", "Arkana"], wiara: ["Magia Święta", "Wiara"], emocje: ["Magia Dzika", "Emocje"] };

/**
 * Po Inkantacji (udanej i nieudanej, po zapłaceniu kosztu). Lęk przed Magią postaci obok działa też poza walką
 * (LEK_MAGII: rodzaj Magii z formy); reszta poza walką nic.
 * @param {Actor} aktor
 * @param {object} o
 * @param {string} o.forma  arkana | wiara | emocje | proste
 * @param {string} [o.rodzaj]  rodzaj słowa, modlitwy („doksologia”, „wywolanie”) albo Inkantacji Dzikiej Magii
 * @param {string} [o.grupa]  grupa słowa
 * @param {string[]} [o.grupy]  grupy zaklęcia (emocja Skupienia i Emanacji)
 * @param {string} [o.rodzajZaklecia]
 * @param {"akcja"|"reakcja"} [o.koszt]
 * @param {string} [o.litaniaBezOkazji]  nazwa trwającej Inwokacji, której Wezwania nie prowokują Ataku Okazyjnego
 * @param {object} [o.ostatnie]  zapamiętane wartości do zapisu razem ze zdarzeniami (rules/pamiec.mjs → ustawWPamieci)
 */
export async function zapiszInkantacje(aktor, { forma, rodzaj = "", grupa = "", grupy = [], rodzajZaklecia = "", koszt = "akcja",
  litaniaBezOkazji = "", ostatnie = null } = {}) {
  try {
    if (LEK_MAGII[forma]) await przypomnijLek(aktor, "lekPrzedMagia", LEK_MAGII[forma]);
    if (!aktor?.pamiec) return;
    const obok = uzbrojeniObok(aktor);
    const wszyscyObok = wrogieZetony(aktor)?.filter(t => sasiadujaZetony(aktor, t.document.uuid)) ?? [];
    const zdarzenia = zdarzeniaInkantacji({ forma, rodzaj, grupa, rodzajZaklecia, obokPrzeciwnika: wszyscyObok.length > 0 });
    // Słowo Podtrzymanie (Nieustające Omamy: po nim postać jest traktowana, jakby wykonała Przygotowanie).
    if (ostatnie?.slowo && norm(ostatnie.slowo.nazwa) === norm(SLOWO_PODTRZYMANIA)) zdarzenia.push(ZDARZENIE_PODTRZYMANIA);
    const licznik = aktor.licznikZdarzen();
    // Stan sprzed tej Inkantacji: Ukrycie bez Inkantacji po nim, pierwsze Słowo Kontroli w turze.
    const ukrycie = aktor.warunekZdarzen()(WARUNEK_UKRYCIA);
    const swoboda = skrypt(aktor, "swobodaDzialania");
    const oddajAkcje = swoboda && forma === "arkana" && grupa === "slowa-kontroli" && koszt === "akcja" && licznik("slowo:slowa-kontroli", "tura") === 0;
    const zmiany = oddajAkcje ? { "system.akcje.wartosc": aktor.system.akcje.wartosc + 1 } : null;
    await aktor.zapiszZdarzenia(zdarzenia, { wszystkie: true, zmiany, ostatnie });
    if (oddajAkcje) await naCzat(`<p>${esc(F("EL.ZdarzeniaMagii.swoboda", { nazwa: aktor.name, zrodlo: swoboda.zrodlo }))}</p>`, { aktor });

    const ferwor = skrypt(aktor, "swietyFerwor");
    if (ferwor && zdarzenia.includes("wezwanie") && aktor.licznikZdarzen()("wezwanie", "tura") === 2) {
      await naCzat(`<p>${esc(F("EL.ZdarzeniaMagii.ferwor", { nazwa: aktor.name, zrodlo: ferwor.zrodlo }))}</p>`, { aktor,
        flagi: { okazjeMagii: { przyciski: [{ kto: aktor.uuid, token: "", etykieta: L("EL.Atak.okazyjny") }] } } });
    }
    if (obok?.length) await kartaOkazji(aktor, obok, { rodzaj, grupy, ukrycie, litaniaBezOkazji });
  } catch (err) {
    console.error(`${SYSTEM_ID} | zdarzenia magii po Inkantacji`, err);
  }
}

/**
 * Przyciski Ataku Okazyjnego na postać, po jednym dla każdego przeciwnika obok: flaga `okazjeMagii` (Inkantacja
 * i Przeładowanie, walka/atak.mjs → przeladuj) albo karta testu (krytyczna porażka, walka/testy.mjs → okazjePorazki).
 * Prowokuje postać „w zasięgu twojego Ataku Wręcz”, więc do wyboru jest tylko broń biała i atak bez broni (`zasieg`).
 * @param {Actor} aktor  kto prowokuje
 * @param {Token[]} obok  uzbrojeni przeciwnicy (polozenie.mjs → uzbrojeniObok)
 */
export function przyciskiOkazji(aktor, obok) {
  const token = zetonAktora(aktor)?.document.uuid ?? "";
  return obok.map(t => ({ kto: t.actor.uuid, token, zasieg: "wrecz", etykieta: F("EL.ZdarzeniaMagii.okazjaPrzycisk", { nazwa: t.name }) }));
}

/**
 * Karta Ataku Okazyjnego po Inkantacji obok uzbrojonych przeciwników: przy każdym przycisk „Atak Okazyjny”, który
 * wskazuje inkantującego i otwiera okno ataku przeciwnika; gdy Inkantacja nie prowokuje, sama informacja dlaczego.
 */
async function kartaOkazji(aktor, obok, { rodzaj, grupy, ukrycie, litaniaBezOkazji }) {
  const p = prowokacjaInkantacji(aktor.system.skrypty ?? [], { rodzaj, grupy, ukrycie, litaniaBezOkazji,
    pierwszaEmocja: aktor.system.magia?.pierwszaEmocja ?? "" });
  const nazwy = obok.map(t => t.name).join(", ");
  const tekst = [`<p>${esc(F("EL.ZdarzeniaMagii.okazjaObok", { nazwa: aktor.name, przeciwnicy: nazwy }))}</p>`];
  if (!p.prowokuje) {
    tekst.push(`<p><em>${esc(F("EL.ZdarzeniaMagii.okazjaWykluczona", { zrodlo: p.zrodla.join(", ") }))}</em></p>`);
    return naCzat(tekst.join(""), { aktor });
  }
  tekst.push(`<p>${esc(L("EL.ZdarzeniaMagii.okazjaProwokuje"))}</p>`);
  if (p.przedOkazja) tekst.push(`<p><em>${esc(F("EL.ZdarzeniaMagii.okazjaPo", { zrodlo: p.przedOkazja }))}</em></p>`);
  return naCzat(tekst.join(""), { aktor, flagi: { okazjeMagii: { przyciski: przyciskiOkazji(aktor, obok) } } });
}

/**
 * Klik przycisku z przyciskiOkazji: wskazuje żeton tego, kto prowokuje, i otwiera okno Ataku Okazyjnego postaci `kto`.
 * Przyciski z innych kart (Postawa Strzelecka) nie mają pola `zasieg`: tam można wybrać każdą broń.
 * Pognębienie Oprawcy z Rzeźnią (`pognebienie`): pierwsze w turze idzie pozycją „Rzeźnia”, czyli bez Reakcji i poza
 * limitem Ataków Okazyjnych (walka/atak.mjs → atakuj).
 * @param {{kto: string, token: string, zasieg?: "wrecz", pognebienie?: boolean}} p
 */
export async function wykonajOkazje(p, { szybki = false } = {}) {
  const kto = fromUuidSync(p?.kto ?? "", { strict: false });
  if (!kto?.isOwner) return ui.notifications.warn(L("EL.Uwaga.brakUprawnien"));
  const zeton = p.token ? fromUuidSync(p.token, { strict: false })?.object : null;
  if (zeton) zeton.setTarget(true, { releaseOthers: true, groupSelection: false });
  else if (p.token) ui.notifications.warn(L("EL.Uwaga.okazyjnyBezZetonu"));
  const { atakOkazyjny, uzyjPozycjiZNazwy } = await import("./zdolnosci.mjs");
  const rzeznia = p.pognebienie ? skrypt(kto, "rzeznia") : null;
  if (rzeznia && !kto.licznikZdarzen()(zdarzenieUzycia(rzeznia.zrodlo), "tura")) return uzyjPozycjiZNazwy(kto, rzeznia.zrodlo, { szybki, zasieg: p.zasieg ?? "" });
  return atakOkazyjny(kto, { szybki, zasieg: p.zasieg ?? "" });
}

/**
 * Przyciski Ataku Okazyjnego na kartach zdarzeń magii, ruchu i Przeładowania (flaga `okazjeMagii`): widzi je MG
 * i właściciel atakującego. Klik wskazuje żeton tego, kto prowokuje (gdy jest) i otwiera okno Ataku Okazyjnego, które zużywa Reakcję.
 */
export function podepnijOkazjeMagii(message, html) {
  const dane = message.getFlag(SYSTEM_ID, "okazjeMagii");
  if (!dane?.przyciski?.length) return;
  const rzad = document.createElement("div");
  rzad.className = "przyciski";
  for (const p of dane.przyciski) {
    const kto = fromUuidSync(p.kto, { strict: false });
    if (!kto || !(game.user.isGM || kto.isOwner)) continue;
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = p.etykieta || L("EL.Atak.okazyjny");
    b.addEventListener("click", async ev => {
      ev.preventDefault();
      b.disabled = true;
      try { await wykonajOkazje(p, { szybki: ev.shiftKey }); }
      finally { b.disabled = false; }
    });
    rzad.append(b);
  }
  if (!rzad.childElementCount) return;
  const div = document.createElement("div");
  div.className = "eleora-nakladanie";
  div.append(rzad);
  (html.querySelector(".eleora-info") ?? html.querySelector(".message-content") ?? html).append(div);
}

/* ---------- Arkana: okno słowa, zapamiętane wartości, karta efektów, koniec formuły ---------- */

/**
 * Ostrzeżenia w oknie Inkantacji Słowa Mocy (śledzi, nie blokuje): Inkantacja za Reakcję ze zdolności z warunkiem
 * (Błyskawiczne Inkantacje, Namacalne Iluzje, Ostatni Rozkaz, Podtrzymanie Złudzeń), słowo, które pada tylko po innych
 * (pole `poSlowach`, Wodne Oko), i Alokacja na cel, który ta formuła trafiła już w tej turze (Formuła Bryzara). Formuła
 * z polem `celRazNaTure` (Mokoszy: `projekcja`) sprawdza tak samo cele słowa tego rodzaju (pamięć `celeRazNaTure`).
 * @returns {string[]}
 */
export function uwagiSlowa(aktor, item, { koszt = "akcja", formula = null, rodzaj = "" } = {}) {
  const z = item.system;
  const pamiec = aktor.pamiec;
  const licznik = aktor.licznikZdarzen();
  const tura = turaAktora(aktor);
  const uwagi = uwagiReakcjiInkantacji(aktor.system.skrypty ?? [], {
    koszt, grupa: z.grupa, nazwa: item.name, formula: formula?.name ?? "",
    inkantacjeTura: licznik("inkantacja", "tura"), wyzwoleniaTura: licznik("wyzwolenieSpodZaklecia", "tura"),
    iluzje: zPamieci(pamiec, "iluzjeDoPodtrzymania") ?? [], rodzaj
  }).map(u => F(u.klucz, u.dane));
  if (z.poSlowach?.length && pamiec) {
    const o = zPamieci(pamiec, "slowo");
    const ostatnie = o?.tura === tura ? o.nazwa : "";
    if (!pasujePoSlowie(z.poSlowach, ostatnie)) uwagi.push(F("EL.ZdarzeniaMagii.poSlowach", { nazwa: item.name, slowa: z.poSlowach.join(", ") }));
  }
  if (rodzaj === "alokacja" && formula && pamiec) {
    const powtorzeni = powtorzeniCele(wskazaneCele(), trafieniAlokacja(zPamieci(pamiec, "alokacje"), { tura, formula: formula.id }));
    if (powtorzeni.length) uwagi.push(F("EL.ZdarzeniaMagii.alokacjaPowtorzona", { cele: powtorzeni.join(", ") }));
  }
  if (rodzaj && formula && pamiec && formula.system?.celRazNaTure === rodzaj) {
    const powtorzeni = powtorzeniCele(wskazaneCele(), trafieniAlokacja(zPamieci(pamiec, "celeRazNaTure"), { tura, formula: formula.id }));
    if (powtorzeni.length) uwagi.push(F("EL.ZdarzeniaMagii.celRazNaTure", { cele: powtorzeni.join(", "), formula: formula.name }));
  }
  return uwagi;
}

/**
 * Wartości do zapamiętania po słowie: ostatnie słowo w turze (Wodne Oko), cele Alokacji formuły w tej turze (Formuła
 * Bryzara), Intencja z celami (Powalenie) i Iluzje znowu trwające po Podtrzymaniu (Podtrzymanie Złudzeń). Formuła
 * z obszarem (`obszar`) zapisuje cele dopiero po położeniu, z postaci w obszarze (zapiszTrafieniaObszaru).
 */
export function ostatnieSlowa(aktor, item, { rodzaj = "", formula = null, obszar = false } = {}) {
  const pamiec = aktor.pamiec;
  if (!pamiec) return null;
  const tura = turaAktora(aktor);
  const cele = wskazaneCele();
  const o = { slowo: { nazwa: item.name, tura } };
  if (rodzaj === "alokacja" && formula && !obszar) o.alokacje = dopiszAlokacje(zPamieci(pamiec, "alokacje"), { tura, formula: formula.id, cele });
  if (rodzaj && formula && !obszar && formula.system?.celRazNaTure === rodzaj) {
    o.celeRazNaTure = dopiszAlokacje(zPamieci(pamiec, "celeRazNaTure"), { tura, formula: formula.id, cele });
  }
  if (rodzaj === "intencja") o.intencja = { nazwa: item.name, cele: cele.map(c => c.token), tura };
  if (norm(item.name) === norm(SLOWO_PODTRZYMANIA) && skrypt(aktor, "podtrzymanieZludzen")) {
    const doPodtrzymania = zPamieci(pamiec, "iluzjeDoPodtrzymania") ?? [];
    if (doPodtrzymania.length) {
      o.iluzje = [...new Set([...(zPamieci(pamiec, "iluzje") ?? []), ...doPodtrzymania])];
      o.iluzjeDoPodtrzymania = null;
    }
  }
  return o;
}

/**
 * Zapis na karcie efektów z obszarem (`obszar.trafienia`): które pamięci uzupełnić, gdy obszar już leży, i kogo formuła
 * trafiła w tej turze poprzednimi kartami (`wczesniej`; na pierwszej karcie formuły nikogo). Null poza walką.
 * @param {{nazwa: string, rodzaj?: string}[]} nowe  słowa nowe od poprzedniej karty
 */
export function trafieniaKarty(aktor, formula, nowe = [], { pierwszaKarta = false } = {}) {
  const pamiec = aktor.pamiec, tura = turaAktora(aktor);
  if (!pamiec || !tura) return null;
  const pamieci = [nowe.some(k => k.rodzaj === "alokacja") ? "alokacje" : "",
    formula.system?.celRazNaTure && nowe.some(k => k.rodzaj === formula.system.celRazNaTure) ? "celeRazNaTure" : ""].filter(Boolean);
  const wczesniej = pierwszaKarta ? [] : pamieci.flatMap(p => trafieniAlokacja(zPamieci(pamiec, p), { tura, formula: formula.id }));
  return { tura, formula: formula.id, pamieci, projekcje: nowe.filter(k => k.rodzaj === "projekcja").length, wczesniej: [...new Set(wczesniej)] };
}

/** Siła Pływu: postacie policzone już z tej karty („wiadomość|postać”), żeby pola Deszczu nie liczyły się jak kolejne Projekcje. */
const policzone = new Set();

/**
 * Obszar zaklęcia położony (walka/efekty-czasowe.mjs → nalozPoObszarze, u aktywnego MG): postacie w środku trafiają do
 * pamięci „raz na turę” formuły i do trafień Projekcją. Położony w innej turze niż karta nic nie zapisuje.
 * @param {ChatMessage} message  karta efektów
 * @param {object} obszar  dane przycisku „Połóż obszar” z tej karty
 * @param {{aktor: string, nazwa: string}[]} cele
 */
export async function zapiszTrafieniaObszaru(message, obszar, cele) {
  const t = obszar?.trafienia;
  const aktor = t ? fromUuidSync(obszar.aktor, { strict: false }) : null;
  const pamiec = aktor?.pamiec;
  if (!pamiec || !cele.length || turaAktora(aktor) !== t.tura) return;
  try {
    const ostatnie = Object.fromEntries((t.pamieci ?? []).map(p => [p, dopiszAlokacje(zPamieci(pamiec, p), { tura: t.tura, formula: t.formula, cele })]));
    const plyw = skrypt(aktor, "silaPlywu");
    const nowi = cele.filter(c => !policzone.has(`${message.id}|${c.aktor}`));
    for (const c of nowi) policzone.add(`${message.id}|${c.aktor}`);
    const r = plyw && t.projekcje ? trafieniaPlywu(pamiec, t.tura, nowi, t.projekcje) : null;
    if (r) ostatnie.projekcje = r.zapis;
    if (Object.keys(ostatnie).length) await aktor.zapiszZdarzenia([], { wszystkie: true, ostatnie });
    if (r) await kartyPlywu(aktor, plyw, r.drugie);
  } catch (err) {
    console.error(`${SYSTEM_ID} | trafienia z obszaru`, err);
  }
}

/** Siła Pływu: zapis trafień Projekcją i cele trafione drugi raz w turze. */
function trafieniaPlywu(pamiec, tura, cele, projekcje) {
  let zapis = zPamieci(pamiec, "projekcje");
  const drugie = [];
  for (let i = 0; i < projekcje; i++) {
    const r = trafieniaProjekcja(zapis, { tura, cele });
    zapis = r.zapis;
    drugie.push(...r.drugie);
  }
  return { zapis, drugie };
}

/** Siła Pływu: karta z „Nałóż: Powalenie” dla każdego trafionego drugi raz. */
async function kartyPlywu(aktor, plyw, cele) {
  for (const c of cele) {
    const p = przyciskiSkutkow([{ stan: "powalenie" }], { cel: c, nazwa: plyw.zrodlo, aktor: aktor.uuid, klucz: `${aktor.uuid}:silaPlywu` });
    await naCzat(`<p>${esc(F("EL.ZdarzeniaMagii.silaPlywu", { cel: c.nazwa, zrodlo: plyw.zrodlo }))}</p>`, { aktor, nakladanie: p.nakladanie });
  }
}

/**
 * Po karcie efektów formuły (albo słowie poza formułą): zdarzenie „wyzwolenieFormuly” (Taktyka Magiczna), trafienia
 * nowymi Projekcjami (Siła Pływu: drugi raz w turze → karta z „Nałóż: Powalenie”) i Iluzje Pustej Formuły (Podtrzymanie
 * Złudzeń). Cele to żetony wskazane w chwili karty, tak jak przy „Nałóż”; karta z obszarem (`obszar`) liczy trafienia
 * dopiero po położeniu (zapiszTrafieniaObszaru).
 * @param {{nazwa: string, rodzaj?: string}[]} nowe  słowa nowe od poprzedniej karty
 */
export async function poKarcieEfektow(aktor, formula, nowe = [], { obszar = false } = {}) {
  try {
    const pamiec = aktor?.pamiec;
    if (!pamiec) return;
    const tura = turaAktora(aktor);
    const ostatnie = {};
    const plyw = skrypt(aktor, "silaPlywu");
    const projekcje = nowe.filter(k => k.rodzaj === "projekcja").length;
    let drugie = [];
    if (plyw && projekcje && !obszar) {
      const r = trafieniaPlywu(pamiec, tura, wskazaneCele(), projekcje);
      ostatnie.projekcje = r.zapis;
      drugie = r.drugie;
    }
    if (formula && norm(formula.name) === norm(FORMULA_ILUZJI) && skrypt(aktor, "podtrzymanieZludzen") && nowe.length) {
      ostatnie.iluzje = [...new Set([...(zPamieci(pamiec, "iluzje") ?? []), ...nowe.map(k => k.nazwa)])];
    }
    await aktor.zapiszZdarzenia(["wyzwolenieFormuly"], { wszystkie: true, ostatnie });
    await kartyPlywu(aktor, plyw, drugie);
  } catch (err) {
    console.error(`${SYSTEM_ID} | zdarzenia magii po karcie efektów`, err);
  }
}

/** Koniec albo Zerwanie formuły Arkanów: zdarzenie „koniecFormuly” (Domknięcie: jak Przygotowanie). */
export async function zapiszKoniecFormuly(aktor, inkantacja) {
  if (inkantacja?.forma !== "arkana" || !aktor?.pamiec) return;
  await aktor.zapiszZdarzenia(["koniecFormuly"]).catch(err => console.error(`${SYSTEM_ID} | koniec formuły`, err));
}

/* ---------- Początek tury, Gusła, Wyzwolenie, Powalenie ---------- */

/**
 * Początek tury postaci (walka/walka.mjs, klient MG). Echo (Lirnik): gdy od początku poprzedniej tury padły dwa różne
 * Gusła, karta z ostatnim Wezwaniem i „Nałóż” (Wibrujące Echo: 1 Wzmocnienie w polu „Ile razy”); lista Guseł zaczyna
 * się od nowa. Podtrzymanie Złudzeń: przypomnienie o trwających Iluzjach, które bez Podtrzymania w tej turze wygasną.
 */
export async function poczatekTuryZdarzenMagii(aktor) {
  const pamiec = aktor?.pamiec;
  if (!pamiec) return;
  const ostatnie = {};
  const echo = skrypt(aktor, "echo");
  if (echo) {
    const wezwanie = echoWezwania(zPamieci(pamiec, "gusla") ?? [], zPamieci(pamiec, "wezwanie"));
    const item = wezwanie ? aktor.items.get(wezwanie.przedmiot) : null;
    if (item) {
      const wibrujace = skrypt(aktor, "wibrujaceEcho");
      const d = daneNakladania(aktor, item, { razy: wibrujace ? 1 : 0 });
      const tekst = [`<p>${esc(F("EL.ZdarzeniaMagii.echo", { nazwa: aktor.name, wezwanie: item.name, zrodlo: echo.zrodlo }))}</p>`];
      if (wibrujace) tekst.push(`<p><em>${esc(F("EL.ZdarzeniaMagii.wibrujaceEcho", { zrodlo: wibrujace.zrodlo }))}</em></p>`);
      if (!d) tekst.push(`<p><em>${esc(L("EL.Wiara.bezEfektu"))}</em></p>`);
      await naCzat(tekst.join(""), { aktor, nakladanie: d ? [{ ...d, cele: [] }] : null });
    }
    if (zPamieci(pamiec, "gusla")) ostatnie.gusla = null;
  }
  const zludzenia = skrypt(aktor, "podtrzymanieZludzen");
  if (zludzenia) {
    const iluzje = zPamieci(pamiec, "iluzje") ?? [];
    if (iluzje.length) {
      await naCzat(`<p>${esc(F("EL.ZdarzeniaMagii.iluzje", { nazwa: aktor.name, iluzje: iluzje.join(", "), slowo: SLOWO_PODTRZYMANIA, zrodlo: zludzenia.zrodlo }))}</p>`, { aktor });
      ostatnie.iluzjeDoPodtrzymania = iluzje;
      ostatnie.iluzje = null;
    } else if (zPamieci(pamiec, "iluzjeDoPodtrzymania")) ostatnie.iluzjeDoPodtrzymania = null;
  }
  if (Object.keys(ostatnie).length) await aktor.zapiszZdarzenia([], { wszystkie: true, ostatnie });
}

/** Po użyciu pozycji z listy (walka/zdolnosci.mjs): Gusła zapamiętane dla Echa (nazwa = rodzaj Guseł). */
export async function zapiszGuslo(aktor, z) {
  if (!jestGuslem(z) || !skrypt(aktor, "echo") || !aktor.pamiec) return;
  const gusla = [...(zPamieci(aktor.pamiec, "gusla") ?? []), z.nazwa];
  await aktor.zapiszZdarzenia([], { wszystkie: true, ostatnie: { gusla } });
}

/** Efekty innych postaci na tej postaci i poziom jej Unieruchomienia, zapamiętane przed Wyzwoleniem (poWyzwoleniu). */
export const efektyMagow = aktor => ({ efekty: aktor.items.filter(i => i.type === "efekt" && i.system.uzywajacy), poziom: aktor.stany?.unieruchomienie ?? 1 });

/**
 * Wyzwolenie z listy reakcji spod efektów maga na tej postaci: Łańcuch maga z Zaciskającymi się więzami daje kartę
 * z „Nałóż” obrażeń (1 nieuniknione Obuchowe za poziom Unieruchomienia) przy każdej próbie wyrwania się temu magowi;
 * udane Wyzwolenie spod Zaklęcia Umysłu maga z Ostatnim Rozkazem daje mu kartę i zdarzenie „wyzwolenieSpodZaklecia”
 * (okno Słowa Rozkazu za Reakcję to sprawdza). Percepcja dotyczy Iluzji, więc nie rusza żadnego z nich.
 * @param {Actor} aktor  ten, kto się wyzwala
 * @param {object|null} wynik  wynik testu (null: okno zamknięte), `spod`: { stan, sprawca } (walka/wyzwolenie.mjs)
 * @param {"hart"|"zwinnosc"|"percepcja"} wariant
 * @param {{efekty: Item[], poziom: number}} przed  efektyMagow sprzed testu
 */
export async function poWyzwoleniu(aktor, wynik, wariant, { efekty, poziom } = efektyMagow(aktor)) {
  if (!wynik || wariant === "percepcja") return;
  try {
    const widziani = new Set();
    for (const e of efekty) {
      const mag = fromUuidSync(e.system.uzywajacy, { strict: false });
      if (!mag || mag.uuid === aktor.uuid) continue;
      const zrodlo = e.system.klucz ? fromUuidSync(e.system.klucz, { strict: false }) : null;
      const nazwa = zrodlo?.name ?? e.name;
      // Zwinność wyrywa z rąk jednej postaci; Hart spod zaklęcia na umysł.
      const temuMagowi = wariant === "zwinnosc" && (!wynik.spod || wynik.spod.sprawca === uuidSwiata(mag));
      const wiezy = temuMagowi && skrypt(mag, "zaciskajaceWiezy");
      if (wiezy && norm(nazwa).includes(norm(SLOWO_LANCUCHA)) && !widziani.has(`w:${mag.uuid}`)) {
        widziani.add(`w:${mag.uuid}`);
        const ile = obrazeniaWiezow(poziom) || 1;
        const p = przyciskiSkutkow([{ obrazenia: ile, typ: "obuchowe", nieuniknione: true }],
          { cel: { aktor: aktor.uuid, nazwa: aktor.name }, nazwa: wiezy.zrodlo, aktor: mag.uuid, klucz: `${mag.uuid}:wiezy` });
        await naCzat(`<p>${esc(F("EL.ZdarzeniaMagii.wiezy", { nazwa: aktor.name, ile, zrodlo: wiezy.zrodlo }))}</p>`, { aktor: mag, nakladanie: p.nakladanie });
      }
      const rozkaz = (temuMagowi || wariant === "hart") && skrypt(mag, "ostatniRozkaz");
      if (rozkaz && wynik.ocena?.zdany && zrodlo?.system?.rodzajZaklecia === "umyslu" && !widziani.has(`r:${mag.uuid}`)) {
        widziani.add(`r:${mag.uuid}`);
        await naCzat(`<p>${esc(F("EL.ZdarzeniaMagii.rozkaz", { nazwa: aktor.name, mag: mag.name, zaklecie: nazwa, zrodlo: rozkaz.zrodlo }))}</p>`, { aktor: mag });
        await wykonaj("zapiszZdarzenia", { aktor: mag.uuid, zdarzenia: ["wyzwolenieSpodZaklecia"] }, mag.isOwner);
      }
    }
  } catch (err) {
    console.error(`${SYSTEM_ID} | zdarzenia magii po Wyzwoleniu`, err);
  }
}

/**
 * Reakcja Powalenie (Granatowi Magowie, skrypt `powalenieIntencji`): gdy nikt nie jest wskazany, wskazuje cele ostatniej
 * Intencji z tej tury, żeby „Nałóż” na karcie trafił w nie; ostrzega, gdy ostatnia Intencja nie pozwala na tę reakcję.
 */
export function przedPowaleniem(aktor) {
  const o = zPamieci(aktor.pamiec, "intencja");
  if (!o || o.tura !== turaAktora(aktor)) return ui.notifications.warn(L("EL.ZdarzeniaMagii.powalenieBezIntencji"));
  if (!intencjaPowalenia(o.nazwa)) ui.notifications.warn(F("EL.ZdarzeniaMagii.powalenieZlaIntencja", { nazwa: o.nazwa }));
  if (game.user.targets?.size) return;
  const zetony = (o.cele ?? []).map(u => fromUuidSync(u, { strict: false })?.object).filter(Boolean);
  zetony.forEach((t, i) => t.setTarget(true, { releaseOthers: i === 0, groupSelection: true }));
}
