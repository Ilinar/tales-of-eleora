/**
 * Akcje i reakcje w pamięci walki: klej Foundry do czystych reguł
 * z rules/zdarzenia-akcji.mjs.
 * - Pozycje listy akcji z warunkiem z pamięci (pole `gdy` przy efektach „darmowe” i „reakcja”): podświetlenie na liście
 *   i ostrzeżenie przy użyciu bez warunku (śledzi, nie blokuje).
 * - Po ruchu żetonu (hook moveToken, aktywny MG): metry z całej rundy (Zawsze w ruchu), karta z przyciskiem Ataku
 *   Okazyjnego dla postaci po Wojskowym Przygotowaniu (Mam cię!: także wejście w zasięg) i Ruch jako ostatnie
 *   działanie we własnej turze (Nadpobudliwość).
 * - Broń wzięta do ręki po Zgarnięciu (Przewaga): zapis jej id w pamięci walki.
 * - Działania z listy: Mignięcie (jakby Unik), Dobycie (wybór rzeczy do ręki), Postawa Sowy (wybrany typ akcji).
 * Moduł zapisuje hooki sam przy imporcie (walka/walka.mjs).
 */
import { warunkiCelowania } from "../rules/wymagania-celu.mjs";
import { SYSTEM_ID, WARUNKI_GDY, TRUDNOSC_UNIKU_PRZYPADLOSCI, ZDARZENIE_UNIKU_PRZYPADLOSCI } from "../config.mjs";
import { zdarzenieUzycia, zPamieci } from "../rules/pamiec.mjs";
import { polaDrogi, prowokacjaRuchu, dodajMetry, przedmiotyDobycia, limitDobycia, ruchJakoDzialanie, DZIALANIE_RUCHU } from "../rules/zdarzenia-akcji.mjs";
import { wZasiegu, zasiegBroni, zasiegZAtutow, metryZJednostekSceny, poSzarzy } from "../rules/polozenie.mjs";
import { dzialaPrzedmiot } from "../rules/atuty.mjs";
import { warunkiBroni } from "../rules/bron.mjs";
import { zmianaReki } from "../rules/miejsca.mjs";
import { punktyNaDrodze } from "../rules/obszary-skutki.mjs";
import { siatkaSceny, prostokat, przytomny, wrogieNaScenie, warunkiWlasne } from "./polozenie.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { znajdzWpis } from "../rules/celowanie.mjs";
import { polozeniePoRuchu, cofnijRuch } from "./polozenie-ruchu.mjs";
import { oknoDialogu } from "../wyglad.mjs";
import { kartaPodniesienia, opisRzuconej } from "./podnoszenie.mjs";
import { pierwszaRundaWalki } from "./druga-tura.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const e = s => foundry.utils.escapeHTML(String(s ?? ""));
const skrypt = (aktor, klucz) => (aktor?.system?.skrypty ?? []).find(s => s.skrypt === klucz) ?? null;

/* ---------- Lista akcji: warunek pozycji ---------- */

/**
 * Warunek pozycji listy akcji z pamięci walki (pole `gdy`): funkcja z => true | false | null. null: pozycja bez
 * warunku albo postać poza walką (lista wygląda jak dotąd). Pozycja „darmowa” zużywa swój warunek: po jej użyciu
 * warunek wraca dopiero z nowym zdarzeniem (Płynny Ruch raz po każdym Dobyciu).
 */
export function warunekPozycjiListy(aktor) {
  if (!aktor?.pamiec) return () => null;
  const warunek = aktor.warunekZdarzen();
  // Warunki spoza pamięci: z metrów w tej turze (Z główki po Szarży) i z położenia żetonu (Prowokacja: przeciwnik obok).
  // Bez żetonu na mapie warunku położenia nie ma, więc pozycja wygląda jak dotąd.
  let inne = null;
  // Celowanie postaci i wskazany cel (Ruchome Cienie, Wyrok, Znak Śmierci; rules/wymagania-celu.mjs).
  // Założona broń: Szabla, walka wręcz, dwuręczna bez własnego Potężnego Ataku (rules/bron.mjs → warunkiBroni).
  const pozaPamiecia = () => inne ??= { ...warunkiWlasne(aktor).spelnione, ...warunkiZMetrow(aktor), ...warunkiWskazanego(aktor), ...warunkiBroni(aktor.items),
    // Pierwsza runda walki, w której jest postać (walka z pamięci, nie `game.combat`; Zawsze przygotowany); zaskoczona
    // postać ma ją w rundzie 2 (walka/druga-tura.mjs).
    pierwszaRunda: pierwszaRundaWalki(game.combats?.get(aktor.pamiec.walka), aktor), turaSojusznika: turaSojusznika(aktor) };
  return z => {
    const d = WARUNKI_GDY[z?.gdy];
    if (!d) return null;
    if (!d.pamiec) return z.gdy in pozaPamiecia() ? !!pozaPamiecia()[z.gdy] : null;
    // Pozycja „darmowe” i warunek „raz na turę” (`bez`): samo użycie kończy warunek.
    return !!warunek(d.pamiec, z.koszt?.rodzaj === "darmowa" || d.pamiec.bez ? [zdarzenieUzycia(z.nazwa)] : []);
  };
}

/** Warunki z Celowania postaci i pierwszego wskazanego celu (klawisz T), rules/wymagania-celu.mjs → warunkiCelowania. */
function warunkiWskazanego(aktor) {
  const t = [...(game.user?.targets ?? [])].find(x => x.actor && x.actor.uuid !== aktor.uuid);
  return warunkiCelowania(aktor.system.walka?.cele ?? [], t ? { stany: t.actor.stany ?? {}, reakcje: t.actor.system?.reakcje?.wartosc ?? 0 } : null);
}

/** Warunki z metrów przebytych w tej turze (`poSzarzy`, `przebyteCzteryMetry`, `ruchWTurze`, `bezRuchuWTurze`), jak przy karcie postaci (data/actor.mjs). */
export function warunkiZMetrow(aktor) {
  const metry = Number(aktor.metryWTurze) || 0;
  const krotka = aktor.items.some(i => i.type === "przedmiot" && i.system?.skrypt === "krotkaSzarza" && dzialaPrzedmiot(i.system));
  // Akcja Ruchu albo przesunięty żeton w tej turze (Bieg Medyka) i tura bez nich (Żółwie Tępo); poza walką warunków nie ma.
  const ruchWTurze = !!aktor.pamiec && (metry > 0 || aktor.licznikZdarzen()("uzycie:ruch", "tura") > 0);
  return { poSzarzy: poSzarzy(metry, { krotka }), przebyteCzteryMetry: metry >= 4, ruchWTurze, bezRuchuWTurze: !!aktor.pamiec && !ruchWTurze };
}

/** Ostrzeżenie przy użyciu pozycji, której warunek nie jest spełniony (gracz i tak może jej użyć). */
export function ostrzezenieWarunku(aktor, z) {
  if (warunekPozycjiListy(aktor)(z) !== false) return;
  ui.notifications.warn(F("EL.ZdarzeniaAkcji.bezWarunku", { nazwa: z.nazwa, warunek: L(WARUNKI_GDY[z.gdy].etykieta) }));
}

/* ---------- Działania z listy ---------- */

/**
 * Mignięcie (Zawadiaka): postać jest traktowana tak, jakby wykonała Unik. Zdarzenie „unik” w pamięci walki bez rzutu
 * i bez Reakcji: Gibkość liczy go w oknie obrony, a Rytm działa po nim jak po Uniku.
 */
export async function jakUnik(aktor, z, karta) {
  await aktor.zapiszZdarzenia(["unik", zdarzenieUzycia(z.nazwa)], { wszystkie: true });
  return karta(F("EL.ZdarzeniaAkcji.jakUnik", { nazwa: aktor.name }));
}

/**
 * Unik przed Przypadłością (Najwierniejsi, Smołycze): test Hartu o Trudności TRUDNOSC_UNIKU_PRZYPADLOSCI bez Reakcji.
 * Pamięć walki dostaje „unikPrzypadlosci” i przy zdanym teście „unikPrzypadlosci:udany”: z nich liczy się kara do Hartu
 * do końca walki (LICZNIKI_ZDARZEN). Przypadłość zdejmuje albo pomija gracz.
 */
export async function unikPrzypadlosci(aktor, z, karta) {
  const { testStatystyki } = await import("./testy.mjs");
  const wynik = await testStatystyki(aktor, "hart", { trudnosc: TRUDNOSC_UNIKU_PRZYPADLOSCI, reakcja: false, podtytul: z.nazwa });
  if (!wynik) return null;
  const zdany = !!wynik.ocena?.zdany;
  await aktor.zapiszZdarzenia([ZDARZENIE_UNIKU_PRZYPADLOSCI, ...(zdany ? [`${ZDARZENIE_UNIKU_PRZYPADLOSCI}:udany`] : []), zdarzenieUzycia(z.nazwa)], { wszystkie: true });
  return karta(F(zdany ? "EL.ZdarzeniaAkcji.unikPrzypadlosciUdany" : "EL.ZdarzeniaAkcji.unikPrzypadlosciNieudany", { nazwa: aktor.name }));
}

/** Typy akcji do wyboru przy Postawie Sowy (bez Ataku). */
const TYPY_POSTAWY_SOWY = ["Ruch", "Interakcja", "Inkantacja", "Okrzyk", "Przeładowanie", "Celowanie", "Przygotowanie", "Zasłona", "Komenda", "Bieg"];

/**
 * Postawa Sowy: okno wyboru typu akcji, który prowokuje Atak Okazyjny. Wybór zostaje w pamięci walki do twojej następnej
 * tury; podpowiedź przy reakcji „Postawa Sowy: Atak Okazyjny” go podaje. null: okno zamknięte.
 */
export async function wyborPostawySowy(aktor, z, { szybki = false } = {}) {
  const typ = szybki ? TYPY_POSTAWY_SOWY[0] : await foundry.applications.api.DialogV2.wait(oknoDialogu({
    window: { title: z.nazwa }, rejectClose: false,
    content: `<p>${e(L("EL.ZdarzeniaAkcji.postawaSowyPytanie"))}</p><select name="typ">${TYPY_POSTAWY_SOWY.map(t => `<option>${e(t)}</option>`).join("")}</select>`,
    buttons: [{ action: "ok", label: L("EL.Zdolnosc.uzyj"), default: true, callback: (ev, b) => b.form?.elements.typ?.value ?? TYPY_POSTAWY_SOWY[0] }]
  }));
  if (!typ) return null;
  await aktor.zapiszZdarzenia([], { wszystkie: true, ostatnie: { postawaSowy: typ } });
  return typ;
}

/** Dopisek warunku do podpowiedzi pozycji (Postawa Sowy: wybrany typ akcji). */
export function dopisekWarunku(aktor, z) {
  if (z?.gdy !== "postawaSowy") return "";
  const typ = zPamieci(aktor?.pamiec, "postawaSowy");
  return typ ? F("EL.ZdarzeniaAkcji.postawaSowyTyp", { typ }) : "";
}

/**
 * Czy trwa tura sojusznika (Dowodzenie Polowe): walczący w tej turze walki postaci to ktoś inny, a jego żeton ma to samo
 * nastawienie co żeton postaci. Walkę bierzemy z pamięci postaci, nie z `game.combat`.
 */
function turaSojusznika(aktor) {
  const k = game.combats?.get(aktor?.pamiec?.walka)?.combatant;
  const moj = (aktor.token ?? aktor.getActiveTokens?.(false, true)?.[0])?.disposition;
  return !!k && !aktor.jestWalczacym(k) && moj !== undefined && k.token?.disposition === moj;
}

/**
 * Dobycie: okno z bronią i tarczami postaci; zaznaczone trafiają do ręki, odznaczone do plecaka (pole „w ręku”
 * w Ekwipunku). Jedna reakcja dobywa jedną rzecz, z Podwójnym Dobyciem dwie; więcej tylko ostrzega. Shift: bez okna,
 * nic się nie zmienia. Zwraca opis zmiany i przyciski na kartę (po podniesieniu rzuconej broni) albo null (okno zamknięte).
 * `rzecz`: id broni albo tarczy wskazanej na kafelku Ekwipunku: trafia do ręki albo ją opuszcza bez okna, a z Podwójnym
 * Dobyciem okno otwiera się z tą zmianą już zaznaczoną. Rzecz z plecaka przypomina o akcji Interakcji. Rzucona broń ma
 * w oknie napis, gdzie jest, a wzięta wraca do uzbrojenia (podnoszenie.mjs).
 * @returns {Promise<{opis: string, nakladanie?: object[], flagi?: object}|null>}
 */
export async function dobycie(aktor, z, { szybki = false, rzecz = "" } = {}) {
  const lista = przedmiotyDobycia(aktor.items.contents ?? [...aktor.items], { miejscaRzeczy: aktor.type !== "bestia" });
  const wskazana = lista.find(p => p.id === rzecz);
  if ((szybki && !wskazana) || !lista.length) return { opis: "" };
  const podwojne = skrypt(aktor, "podwojneDobycie");
  const limit = limitDobycia(!!podwojne);
  const dopisek = p => p.gdzie === "plecak" ? L("EL.Miejsce.zPlecaka") : p.gdzie === "rzucone" ? `(${opisRzuconej(aktor.items.get(p.id))})` : "";
  const content = `<p>${e(F("EL.ZdarzeniaAkcji.dobyciePytanie", { ile: limit }))}</p>` + lista.map(p =>
    `<label><input type="checkbox" name="p" value="${p.id}"${(p === wskazana ? !p.zalozona : p.zalozona) ? " checked" : ""}> ${e(p.nazwa)}${dopisek(p) ? ` <span class="wskazowka">${e(dopisek(p))}</span>` : ""}</label>`).join("<br>");
  const wybrane = wskazana && !podwojne ? lista.filter(p => (p === wskazana ? !p.zalozona : p.zalozona)).map(p => p.id) : await foundry.applications.api.DialogV2.wait(oknoDialogu({
    window: { title: z.nazwa }, content, rejectClose: false,
    buttons: [{ action: "ok", label: L("EL.Zdolnosc.uzyj"), default: true,
      callback: (ev, b) => [...(b.form?.querySelectorAll("input[name=p]:checked") ?? [])].map(x => x.value) }]
  }));
  if (!wybrane) return null;
  const zmiany = lista.filter(p => wybrane.includes(p.id) !== p.zalozona)
    .map(p => zmianaReki(aktor.items.get(p.id), wybrane.includes(p.id), p.gdzie));
  const doReki = zmiany.filter(x => Object.values(x).includes(true)).length;
  if (doReki > limit) ui.notifications.warn(F("EL.ZdarzeniaAkcji.dobycieLimit", { ile: doReki, limit }));
  // Rzecz z plecaka wymaga przed Dobyciem akcji Interakcji: gracz zużywa ją sam, system przypomina.
  const zPlecaka = lista.filter(p => p.gdzie === "plecak" && wybrane.includes(p.id)).map(p => p.nazwa).join(", ");
  if (zPlecaka) ui.notifications.warn(F("EL.Miejsce.interakcja", { co: zPlecaka }));
  const zmienione = lista.filter(p => zmiany.some(x => x._id === p.id));
  // Skąd wraca rzucona broń: po zapisie już tego nie pamięta.
  const podniesione = kartaPodniesienia(aktor, zmienione.filter(p => p.gdzie === "rzucone").map(p => aktor.items.get(p.id)));
  if (zmiany.length) await aktor.updateEmbeddedDocuments("Item", zmiany);
  const nazwy = ok => zmienione.filter(p => p.gdzie !== "rzucone" && wybrane.includes(p.id) === ok).map(p => p.nazwa).join(", ");
  return { nakladanie: podniesione.nakladanie, flagi: podniesione.flagi, opis: [podniesione.opis, nazwy(true) && F("EL.ZdarzeniaAkcji.dobyte", { co: nazwy(true) }), nazwy(false) && F("EL.ZdarzeniaAkcji.schowane", { co: nazwy(false) }),
    zPlecaka && F("EL.Miejsce.interakcja", { co: zPlecaka }),
    podwojne && doReki > 1 ? podwojne.zrodlo : ""].filter(Boolean).join(" ") };
}

/* ---------- Ruch żetonów ---------- */

/** Zasięg broni białej postaci w metrach (najdłuższa założona broń z premiami z atutów); null bez broni białej. */
function zasiegWrecz(aktor) {
  if (aktor.type === "bestia") return 1 + zasiegZAtutow(aktor.system.atuty ?? [], []);
  const bronie = aktor.items.filter(i => i.type === "bron" && i.system.zalozona && !i.system.bezBroni
    && i.system.kategoria !== "dystansowa" && !(i.system.rodzaje ?? []).includes("dystansowa"));
  if (!bronie.length) return null;
  return Math.max(...bronie.map(i => (zasiegBroni(i.system.zasieg) ?? 1) + zasiegZAtutow(aktor.system.atuty ?? [], i.system.rodzaje ?? [])));
}

/**
 * Wojskowe Przygotowanie: przeciwnicy ruszającego się żetonu, którzy w swojej ostatniej turze wykonali Przygotowanie,
 * dostają kartę z przyciskiem Ataku Okazyjnego, gdy droga prowadzi po polach w zasięgu ich broni białej albo z niego
 * wychodzi; z Mam cię! także wtedy, gdy wchodzi w zasięg. Tylko siatka kwadratowa i bez siatki (heksy jak dotąd).
 */
async function prowokacjeRuchu(zeton, droga) {
  // Siatka i żetony z dokumentu sceny ruchu, nie z planszy MG (MG może oglądać inną scenę).
  const siatka = zeton.parent ? siatkaSceny(zeton.parent) : null;
  if (!siatka || siatka.typ === "heks") return;
  const size = siatka.rozmiar;
  const pola = polaDrogi(punktyNaDrodze(droga, size / 2).map(p => ({ x: p.x / size, y: p.y / size })))
    .map(p => ({ x: p.x, y: p.y, w: Number(zeton.width) || 1, h: Number(zeton.height) || 1 }));
  if (pola.length < 2) return;
  for (const t of wrogieNaScenie(zeton)) {
    const g = t.actor;
    if (!g || g === zeton.actor || !przytomny(t) || !skrypt(g, "wojskowePrzygotowanie") || !g.pamiec) continue;
    if (!g.warunekZdarzen()({ po: "przygotowanie", okres: "wlasnaTura" })) continue;
    const bazowy = zasiegWrecz(g);
    if (bazowy === null) continue;
    // Wypad (Fechmistrz): 1 m więcej za każde 2 znaczniki Celowania strażnika na ruszającym się, jak w oknie ataku.
    const zasieg = bazowy + (skrypt(g, "wypad") ? Math.floor((znajdzWpis(g.system.walka?.cele ?? [], { token: zeton.uuid, aktor: zeton.actor?.uuid ?? "" })?.poziom ?? 0) / 2) : 0);
    const G = prostokat(t, siatka);
    const mamCie = skrypt(g, "mamCie");
    const powod = prowokacjaRuchu(pola.map(p => wZasiegu(p, G, zasieg, siatka)), { wejscie: !!mamCie });
    if (!powod) continue;
    const zrodlo = powod === "wejscie" ? mamCie.zrodlo : skrypt(g, "wojskowePrzygotowanie").zrodlo;
    await naCzat(`<p>${e(F(`EL.ZdarzeniaAkcji.prowokacja.${powod}`, { kto: zeton.name, straznik: g.name, zrodlo }))}</p>`, {
      aktor: g, flagi: { okazjeMagii: { przyciski: [{ kto: g.uuid, token: zeton.uuid, etykieta: L("EL.Atak.okazyjny") }] } } });
  }
}

/** Zawsze w ruchu: metry tego ruchu dopisane do metrów rundy w pamięci walki (licznik `metryRunda`). */
async function metryRundy(zeton, droga) {
  const aktor = zeton.actor;
  if (!aktor || !(aktor.system.atuty ?? []).some(x => x.zaKazde === "metryRunda")) return;
  const pamiec = aktor.pamiec;
  if (!pamiec) return;
  let metry = 0;
  try {
    const g = zeton.parent?.grid ?? {};
    metry = metryZJednostekSceny(Number(zeton.measureMovementPath(droga).distance) || 0, g.distance, g.units);
  } catch { return; }
  if (!metry) return;
  const runda = aktor._kluczeZdarzen(pamiec).runda;
  await aktor.zapiszZdarzenia([], { wszystkie: true, ostatnie: { metryRundy: dodajMetry(zPamieci(pamiec, "metryRundy"), runda, metry) } });
}

/**
 * Nadpobudliwość: przesunięcie żetonu we własnej turze zapisuje Ruch jako ostatnie działanie, tak jak przycisk „Ruch”
 * z listy akcji, więc atak, ruch, atak nie dostaje kary za dwa ataki z rzędu.
 */
async function ruchNadpobudliwosci(zeton, walka) {
  const aktor = zeton.actor;
  const pamiec = aktor?.pamiec;
  if (!pamiec) return;
  const k = walka?.combatant;
  const wlasnaTura = !!k && k.tokenId === zeton.id && k.sceneId === zeton.parent?.id;
  if (!ruchJakoDzialanie({ nadpobudliwosc: !!skrypt(aktor, "nadpobudliwosc"), wlasnaTura, ostatnie: zPamieci(pamiec, "dzialanie") })) return;
  await aktor.zapiszZdarzenia([], { wszystkie: true, ostatnie: { dzialanie: DZIALANIE_RUCHU } });
}

let kolejka = Promise.resolve();

/**
 * Trwająca walka żetonu: na jego scenie albo z nim wśród walczących (walka bez sceny). Samo game.combat to walka
 * sceny, którą MG akurat ogląda, więc się nie liczy.
 */
const walkaZetonu = zeton => game.combats?.find(c => c.started && (c.scene?.id ?? c.scene) === zeton.parent?.id)
  ?? game.combats?.find(c => c.started && c.combatants.some(k => k.tokenId === zeton.id && k.sceneId === zeton.parent?.id));

Hooks.on("moveToken", (zeton, ruch) => {
  if (!game.user.isActiveGM) return;
  // Ctrl+Z: cofnij skutki ostatniego ruchu tego żetonu (efekty po odejściu od sąsiada, jednorazowe zapisy pamięci).
  if (ruch?.method === "undo") {
    kolejka = kolejka.then(() => cofnijRuch(zeton)).catch(err => console.error(`${SYSTEM_ID} | cofnięcie ruchu`, err));
    return;
  }
  const walka = walkaZetonu(zeton);
  if (!walka) return;
  if (!ruch?.passed?.waypoints?.length || !zeton.actor) return;
  const droga = [ruch.origin, ...ruch.passed.waypoints].filter(Boolean);
  kolejka = kolejka.then(async () => {
    await metryRundy(zeton, droga);
    await ruchNadpobudliwosci(zeton, walka);
    await prowokacjeRuchu(zeton, droga);
    // Położenie po ruchu: Postawa Czapli, Przyczajony w dymie, Postawa Strzelecka, Kontrola, Znienacka, Pogoń, Zamęt.
    await polozeniePoRuchu(zeton, droga, walka);
  }).catch(err => console.error(`${SYSTEM_ID} | akcje po ruchu`, err));
});

/* ---------- Przewaga: broń wzięta po Zgarnięciu ---------- */

/**
 * Broń dodana albo wzięta do ręki w turze ze Zgarnięciem (Przewaga): id broni w pamięci walki (`zgarnieta`, z kluczem
 * tury). Okno ataku zaznacza Atak z Zaskoczenia tylko przy tej broni (walka/atak.mjs). Zapisuje klient, który zmienił broń.
 */
async function poBroni(item, wReku, userId) {
  if (userId !== game.user.id || item.type !== "bron" || !wReku) return;
  const aktor = item.parent;
  if (!(aktor instanceof Actor) || !skrypt(aktor, "przewaga")) return;
  const pamiec = aktor.pamiec;
  if (!pamiec || !aktor.warunekZdarzen()({ po: "uzycie:zgarnięcie", okres: "tura" })) return;
  const tura = aktor._kluczeZdarzen(pamiec).tura;
  const stary = zPamieci(pamiec, "zgarnieta");
  const id = [...(stary?.tura === tura ? stary.id ?? [] : []), item.id];
  await aktor.zapiszZdarzenia([], { wszystkie: true, ostatnie: { zgarnieta: { tura, id } } });
}

Hooks.on("createItem", (item, opcje, userId) => { poBroni(item, item.system?.zalozona !== false, userId).catch(() => {}); });
Hooks.on("updateItem", (item, zmiany, opcje, userId) => {
  if (foundry.utils.getProperty(zmiany, "system.zalozona") === true) poBroni(item, true, userId).catch(() => {});
});

/**
 * Czy atak tą bronią może dostać Przewagę: bez zapisu z tej tury tak jak dotąd (każda Broń Improwizowana), z zapisem
 * tylko broń wzięta po Zgarnięciu.
 */
export function bronPrzewagi(aktor, item) {
  const pamiec = aktor?.pamiec;
  const zapis = zPamieci(pamiec, "zgarnieta");
  if (!zapis || zapis.tura !== aktor._kluczeZdarzen(pamiec).tura) return true;
  return (zapis.id ?? []).includes(item?.id);
}

/* ---------- Nadpobudliwość ---------- */

/**
 * Nadpobudliwość: gdy działanie w oknie rzutu jest takie samo jak ostatnie działanie postaci (pamięć walki,
 * rules/zdarzenia-akcji.mjs → kluczDzialania), pozycje kary z tego atutu są zaznaczone, a okno pisze dlaczego.
 * @param {string|null} dzialanie  klucz działania tego rzutu („atak”, „reakcja:unik”, „inkantacja”…)
 */
export function nadpobudliwosc(aktor, wiersze, dzialanie) {
  const s = skrypt(aktor, "nadpobudliwosc");
  if (!s || !dzialanie || zPamieci(aktor.pamiec, "dzialanie") !== dzialanie) return { wiersze, uwaga: "" };
  const zAtutu = w => w.etykieta === s.zrodlo || String(w.etykieta ?? "").startsWith(`${s.zrodlo}:`);
  return { wiersze: wiersze.map(w => zAtutu(w) ? { ...w, aktywne: true } : w), uwaga: F("EL.ZdarzeniaAkcji.nadpobudliwosc", { zrodlo: s.zrodlo }) };
}
