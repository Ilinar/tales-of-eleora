/**
 * Okrzyki na obszar: Sztandar Chorążego i Pieśń Minstrela (obszary `sztandar` i `piesn` z config.OBSZARY).
 *
 * Sztandar (Chorąży 1, 6, 10): okno Okrzyku ma pozycję „Na Sztandar”. Sztandar to obszar `sztandar` bez czasu: trzymany
 * jedzie z żetonem Chorążego, wbity leży w miejscu, które wskazał gracz (pozycja listy akcji „Wbij albo podnieś
 * Sztandar”). Okrzyk na Sztandar bierze za cele wszystkie żetony w obszarze, także Chorążego. Siła Symbolu (5) dokłada
 * przyciski „Nałóż” z kością do Ataku albo Obrony, a Obdarowanie (9) pokazuje jeszcze raz przyciski Okrzyków rzuconych
 * na Sztandar od początku ostatniej tury Chorążego (pamięć walki). Wieczny Sztandar (7): następny Okrzyk na Sztandar po
 * Przygotowaniu wraca kartą „Nałóż” na początku następnej tury Chorążego.
 * Pieśń (Minstrel 2): po udanym teście Występów postać ma efekt „Pieśń” z promieniem; póki trwa, okno Okrzyku ma
 * zaznaczoną pozycję „Pieśń”, a Okrzyk kładzie obszar `piesn` wokół postaci albo wokół żetonu wskazanego przy Pieśni
 * (Celowa Pieśń, 8). Cele to żetony w obszarze bez samego Minstrela (na siebie: „Nałóż na siebie”, Współodczuwanie).
 * System nic nie nakłada sam: efekty nakładają przyciski „Nałóż”.
 */
import { SYSTEM_ID, UMIEJETNOSCI, ATRYBUTY } from "../config.mjs";
import {
  PIESN, metryPiesni, poziomTypuZeSkryptu, nakladanieSilySymbolu, celeZZetonow, poczatekWlasnejTury, dopiszOkrzykSztandaru, okrzykiSztandaru
} from "../rules/okrzyki-obszar.mjs";
import { metryNaPoziom } from "../rules/obszary.mjs";
import { zPamieci, ustawWPamieci } from "../rules/pamiec.mjs";
import { listaNakladania } from "../rules/efekty-czasowe.mjs";
import { efektOkrzyku } from "../rules/magia.mjs";
import { obszaryNaScenie, polozObszar, usunObszar, zetonyWObszarze, zaznaczZetonyObszaru } from "./obszary.mjs";
import { zetonAktora, zetonWWalce } from "./polozenie.mjs";
import { przeprowadzTest, wierszeTestu } from "./testy.mjs";
import { ocenKarte } from "../czat/karty.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const e = s => foundry.utils.escapeHTML(String(s ?? ""));

/** Flaga efektu „Pieśń” na postaci: promień i żeton, od którego rozchodzi się Okrzyk. */
const FLAGA_PIESNI = "piesn";

const skrypt = (aktor, nazwa) => (aktor?.system?.skrypty ?? []).find(s => s.skrypt === nazwa) ?? null;

/** Poziom typu Chorążego (rozmiar Sztandaru: 1 m, od Wielkiego Sztandaru 2 m, od Potęgi Wpływu 3 m). */
const poziomSztandaru = aktor => poziomTypuZeSkryptu(aktor.items.contents, "sztandar");

/** Obszary Sztandaru postaci na bieżącej scenie: najpierw wbity (bez przypięcia do żetonu). */
function sztandaryPostaci(aktor) {
  return obszaryNaScenie({ rodzaj: "sztandar", aktor }).sort((a, b) => Number(!!a.attachment?.token) - Number(!!b.attachment?.token));
}

/** Sztandar trzymany: obszar przypięty do żetonu Chorążego (null, gdy żetonu nie ma na scenie). */
async function sztandarTrzymany(aktor) {
  const zeton = zetonAktora(aktor);
  if (!zeton) {
    ui.notifications.warn(L("EL.Obszar.Sztandar.brakZetonu"));
    return null;
  }
  return polozObszar(aktor, { rodzaj: "sztandar", nazwa: F("EL.Obszar.Sztandar.nazwaObszaru", { nazwa: aktor.name }), zrodlo: skrypt(aktor, "sztandar")?.zrodlo ?? "",
    poziom: poziomSztandaru(aktor), przypnij: zeton, pytaj: false });
}

/** Efekt „Pieśń” na postaci (null, gdy nie trwa). */
const efektPiesni = aktor => aktor?.items?.find(i => i.type === "efekt" && i.system?.aktywna !== false && i.getFlag(SYSTEM_ID, FLAGA_PIESNI)) ?? null;

/** Żeton, od którego rozchodzi się Pieśń: wskazany przy Celowej Pieśni (na bieżącej scenie) albo żeton postaci. */
function zetonPiesni(aktor, dane) {
  const wskazany = dane?.cel ? fromUuidSync(dane.cel, { strict: false }) : null;
  if (wskazany && wskazany.parent === canvas?.scene) return wskazany;
  return zetonAktora(aktor)?.document ?? null;
}

/**
 * Pozycje okna Okrzyku: „Na Sztandar” (do zaznaczenia, postać ze skryptem `sztandar`) i „Pieśń” (zaznaczona, póki
 * trwa efekt Pieśni). Pole `obszarOkrzyku` mówi, który obszar położyć przed rzutem.
 */
export function wierszeObszaruOkrzyku(aktor) {
  const w = [];
  if (skrypt(aktor, "sztandar")) {
    const wbity = sztandaryPostaci(aktor).some(r => !r.attachment?.token);
    w.push({ etykieta: "EL.Obszar.Sztandar.naSztandar", wartosc: 0, bezLiczby: true, aktywne: false, obszarOkrzyku: "sztandar",
      opis: F(wbity ? "EL.Obszar.Sztandar.naSztandarWbity" : "EL.Obszar.Sztandar.naSztandarOpis", { metry: metryNaPoziom("sztandar", poziomSztandaru(aktor)) }) });
  }
  const piesn = efektPiesni(aktor);
  if (piesn) {
    const dane = piesn.getFlag(SYSTEM_ID, FLAGA_PIESNI);
    const zeton = zetonPiesni(aktor, dane);
    w.push({ etykieta: "EL.Obszar.Piesn.wiersz", wartosc: 0, bezLiczby: true, aktywne: true, bezWarunku: true, obszarOkrzyku: "piesn",
      opis: F("EL.Obszar.Piesn.wierszOpis", { metry: dane.metry, cel: zeton?.name ?? aktor.name }) });
  }
  return w;
}

/**
 * Przed rzutem Okrzyku (okno już zamknięte): obszar zaznaczonej pozycji i cele „Nałóż” z żetonów w nim. `nakladanie`
 * to lista z danych karty, zmieniana w miejscu (cele, przyciski Siły Symbolu).
 * @param {Actor} aktor
 * @param {Item} item  Okrzyk
 * @param {object[]} wiersze  wiersze okna po wyborze
 * @param {object[]} nakladanie
 * @returns {Promise<{rodzaj: string, region: RegionDocument}|null>}
 */
export async function obszarOkrzyku(aktor, item, wiersze, nakladanie) {
  const wybrane = new Set(wiersze.filter(w => w.aktywne && w.obszarOkrzyku).map(w => w.obszarOkrzyku));
  // Sztandar ma pierwszeństwo: jeden Okrzyk działa na jeden obszar.
  const rodzaj = wybrane.has("sztandar") ? "sztandar" : wybrane.has("piesn") ? "piesn" : null;
  if (!rodzaj) return null;
  const naCele = lista => lista.filter(t => t.actor).map(t => ({ aktor: t.actor.uuid, nazwa: t.name }));
  let region = null, cele = [];
  if (rodzaj === "sztandar") {
    region = sztandaryPostaci(aktor)[0] ?? await sztandarTrzymany(aktor);
    if (!region) return null;
    zaznaczZetonyObszaru(region);
    // Chorąży trzymający Sztandar też jest w obszarze; „i ty” w Sile Symbolu.
    cele = celeZZetonow(naCele(zetonyWObszarze(region)));
    const sila = skrypt(aktor, "silaSymbolu");
    if (sila) {
      const zdolnosc = aktor.items.find(i => i.type === "zdolnosc" && i.system?.skrypt === "silaSymbolu");
      nakladanie.push(...nakladanieSilySymbolu(nakladanie[0] ?? null, {
        nazwa: sila.zrodlo, img: zdolnosc?.img ?? "", klucz: zdolnosc?.uuid ?? `${aktor.uuid}#silaSymbolu`, aktor: aktor.uuid,
        zrodlo: `${aktor.name}: ${sila.zrodlo}`, etykiety: { atak: L("EL.Obszar.Sztandar.atak"), obrona: L("EL.Obszar.Sztandar.obrona") }
      }));
    }
  } else {
    const dane = efektPiesni(aktor)?.getFlag(SYSTEM_ID, FLAGA_PIESNI);
    const zeton = zetonPiesni(aktor, dane);
    if (!dane || !zeton) {
      ui.notifications.warn(L("EL.Obszar.Sztandar.brakZetonu"));
      return null;
    }
    region = await polozObszar(aktor, { rodzaj: "piesn", nazwa: F("EL.Obszar.Piesn.nazwaObszaru", { okrzyk: item.name }), zrodlo: item.name,
      nakladanie: nakladanie.slice(), metry: dane.metry, przypnij: zeton, pytaj: false });
    if (!region) return null;
    cele = celeZZetonow(naCele(zetonyWObszarze(region)), { bez: [aktor.uuid] });
  }
  for (const d of nakladanie) d.cele = cele.map(c => ({ ...c }));
  return { rodzaj, region };
}

/** Klucze chwili w walce postaci: id walki, runda, numer tury i numer tury postaci (null poza walką). */
function chwilaWalki(aktor) {
  const pamiec = aktor.pamiec;
  const walka = pamiec ? game.combats.get(pamiec.walka) : null;
  if (!walka?.started) return null;
  const wlasna = walka.turns.findIndex(k => aktor.jestWalczacym?.(k));
  return { pamiec, runda: walka.round, tura: walka.turn ?? 0, wlasna };
}

/** Zdarzenie pamięci walki: Okrzyk na Sztandar (Wieczny Sztandar powtarza pierwszy po Przygotowaniu). */
const ZDARZENIE_SZTANDARU = "okrzykSztandar";

/**
 * Po rzucie Okrzyku na Sztandar: karta trafia do pamięci walki (Obdarowanie), a pierwszy taki Okrzyk po Przygotowaniu
 * także na początek następnej tury (Wieczny Sztandar; przenosi się jeden, najnowszy). Poza walką nic.
 */
export async function zapamietajOkrzykSztandaru(aktor, message, nazwa) {
  if (!message || !skrypt(aktor, "sztandar")) return;
  const c = chwilaWalki(aktor);
  if (!c) return;
  const wieczny = skrypt(aktor, "wiecznySztandar");
  const wraca = wieczny && aktor.warunekZdarzen()({ po: "przygotowanie", okres: "walka", przed: [ZDARZENIE_SZTANDARU] });
  const pamiec = dopiszOkrzykSztandaru(c.pamiec, { wiadomosc: message.id, nazwa }, c);
  await aktor.zapiszPamiec(wraca ? ustawWPamieci(pamiec, { wiecznySztandar: { wiadomosc: message.id, nazwa } }) : pamiec);
  if (wieczny) await aktor.zapiszZdarzenia([ZDARZENIE_SZTANDARU], { wszystkie: true });
}

/**
 * Początek tury Chorążego z Wiecznym Sztandarem (u aktywnego MG, walka/walka.mjs): karta z przyciskami „Nałóż” zapamiętanego
 * Okrzyku dla postaci, które stoją teraz w obszarze Sztandaru. Okrzyk liczy się znowu do Obdarowania. Nieudany nie wraca.
 */
export async function poczatekTurySztandaru(aktor) {
  const c = chwilaWalki(aktor);
  const wpis = c ? zPamieci(c.pamiec, "wiecznySztandar") : null;
  if (!wpis) return null;
  await aktor.zapiszPamiec(dopiszOkrzykSztandaru(ustawWPamieci(c.pamiec, { wiecznySztandar: null }), wpis, c));
  const region = obszaryNaScenie({ rodzaj: "sztandar", aktor }, zetonWWalce(aktor)?.parent)
    .sort((a, b) => Number(!!a.attachment?.token) - Number(!!b.attachment?.token))[0];
  const cele = region ? celeZZetonow(zetonyWObszarze(region).filter(t => t.actor).map(t => ({ aktor: t.actor.uuid, nazwa: t.name }))) : [];
  const nakladanie = nakladanieZKarty(wpis, cele);
  if (!nakladanie) return null;
  return naCzat(`<p>${e(F("EL.Obszar.Sztandar.wieczny", { nazwa: aktor.name, okrzyk: wpis.nazwa, zrodlo: skrypt(aktor, "wiecznySztandar")?.zrodlo ?? "" }))}</p>`,
    { aktor, nakladanie: nakladanie.length ? nakladanie : null });
}

/**
 * Przyciski „Nałóż” z karty zapamiętanego Okrzyku na nowe cele; mnożnik z Zaliczeń karty wypełnia pole „Ile razy”.
 * @returns {object[]|null}  pusta lista: Okrzyk bez efektu do nałożenia; null: nieudany, bez Zaliczeń albo karty już nie ma
 */
function nakladanieZKarty(wpis, cele) {
  const karta = game.messages.get(wpis.wiadomosc)?.getFlag(SYSTEM_ID, "karta");
  if (!karta) return null;
  const ocena = ocenKarte(karta);
  // Okrzyk „przebicia” nie ma Zaliczeń z sukcesów: liczbę wpisuje człowiek przy „Nałóż”.
  const razy = karta.okrzyk?.wymagane > 0 && !karta.okrzyk.przebicia ? efektOkrzyku(ocena.sukcesy, karta.okrzyk.wymagane) : null;
  if (!ocena.zdany || razy === 0) return null;
  return listaNakladania(karta.nakladanie).map(d => ({ ...foundry.utils.deepClone(d), ...(razy !== null ? { razy } : {}), cele: cele.map(x => ({ ...x })), uzycie: true }));
}

/* ---------- Pozycje listy akcji ---------- */

/** Koszt pozycji (śledzi, nie blokuje). */
async function zaplac(aktor, rodzaj) {
  if (rodzaj === "akcja") await aktor.uzyjAkcji();
  else if (rodzaj === "reakcja") await aktor.uzyjReakcji();
}

/** Nagłówek karty pozycji: nazwa i koszt. */
const naglowek = (z, rodzaj) => `<h3>${e(z.nazwa)}</h3><p><em>${e(z.koszt?.rodzaj === "wybor" || rodzaj !== z.koszt?.rodzaj
  ? L(`EL.Zdolnosc.rodzaj.${rodzaj}`) : z.koszt?.tekst ?? "")}</em></p>`;

/**
 * Wbij albo podnieś Sztandar (akcja Interakcji): gdy Sztandar jest wbity, wraca do żetonu Chorążego; inaczej gracz
 * kładzie go na mapie, a trzymany obszar znika. Zamknięte kładzenie nic nie zabiera.
 */
async function przestawSztandar(aktor, z, rodzaj) {
  const stare = sztandaryPostaci(aktor);
  const wbity = stare.some(r => !r.attachment?.token);
  let tekst;
  if (wbity) {
    for (const r of stare) await usunObszar(r);
    await sztandarTrzymany(aktor);
    tekst = F("EL.Obszar.Sztandar.podniesiony", { nazwa: aktor.name });
  } else {
    const region = await polozObszar(aktor, { rodzaj: "sztandar", nazwa: F("EL.Obszar.Sztandar.nazwaObszaru", { nazwa: aktor.name }),
      zrodlo: skrypt(aktor, "sztandar")?.zrodlo ?? "", poziom: poziomSztandaru(aktor), pytaj: false });
    if (!region) return null;
    for (const r of stare) await usunObszar(r);
    tekst = F("EL.Obszar.Sztandar.wbity", { nazwa: aktor.name });
  }
  await zaplac(aktor, rodzaj);
  return naCzat(`${naglowek(z, rodzaj)}<p>${e(tekst)}</p>`, { aktor });
}

/**
 * Pieśń (reakcja): test Występów o trudności 3. Po udanym postać dostaje efekt „Pieśń” do początku swojej następnej
 * tury z promieniem 1 m i 1 m więcej za każde 3 sukcesy. Z Celową Pieśnią obszar rozchodzi się od wskazanego żetonu
 * (jeden wskazany klawiszem T), inaczej od postaci.
 */
async function piesn(aktor, z, rodzaj, { szybki = false } = {}) {
  const umiejetnosc = PIESN.umiejetnosc;
  const atrybut = UMIEJETNOSCI[umiejetnosc].atrybut;
  const celowa = skrypt(aktor, "celowaPiesn");
  const wskazane = [...game.user.targets];
  const cel = celowa && wskazane.length === 1 ? wskazane[0].document : zetonAktora(aktor)?.document ?? null;
  const opis = z.opis ? await foundry.applications.ux.TextEditor.implementation.enrichHTML(z.opis, { relativeTo: aktor }) : "";
  const wynik = await przeprowadzTest(aktor, {
    tytul: z.nazwa, podtytul: `${L(UMIEJETNOSCI[umiejetnosc].etykieta)} · ${L(ATRYBUTY[atrybut].etykieta)}`,
    wiersze: wierszeTestu(aktor, { atrybut, umiejetnosc }), szybki, domyslnaTrudnosc: PIESN.trudnosc,
    uwaga: celowa && wskazane.length > 1 ? L("EL.Obszar.Piesn.jedenCel") : "",
    dodatki: { test: { atrybut, umiejetnosc }, opis }
  });
  if (!wynik) return null;
  await zaplac(aktor, rodzaj);
  if (!wynik.ocena.zdany) return wynik;
  const metry = metryPiesni(wynik.ocena.sukcesy);
  const nazwaCelu = cel && cel.actor?.uuid !== aktor.uuid ? cel.name : "";
  const stare = aktor.items.filter(i => i.type === "efekt" && i.getFlag(SYSTEM_ID, FLAGA_PIESNI)).map(i => i.id);
  if (stare.length) await aktor.deleteEmbeddedDocuments("Item", stare);
  const tekst = F(nazwaCelu ? "EL.Obszar.Piesn.trwaOd" : "EL.Obszar.Piesn.trwa", { nazwa: aktor.name, metry, cel: nazwaCelu });
  await aktor.createEmbeddedDocuments("Item", [{
    name: z.nazwa, type: "efekt", img: aktor.items.get(z.itemId)?.img || undefined,
    system: { opis: `<p>${e(tekst)}</p>`, efekty: [], stany: [], tury: 1, swiezy: false, zrodlo: `${aktor.name}: ${z.nazwa}`,
      klucz: `${aktor.uuid}#piesn`, aktywna: true, koniec: "nastepnaTuraUzywajacego", uzywajacy: aktor.uuid },
    flags: { [SYSTEM_ID]: { [FLAGA_PIESNI]: { metry, cel: nazwaCelu ? cel.uuid : "" } } }
  }]);
  await naCzat(`<p>${e(tekst)}</p>`, { aktor });
  return wynik;
}

/**
 * Obdarowanie (reakcja): karta z przyciskami „Nałóż” wszystkich udanych Okrzyków rzuconych na Sztandar od początku
 * ostatniej tury Chorążego. Cele: żetony wskazane klawiszem T (postać, która weszła w obszar), bez nich „Nałóż na
 * zaznaczone”. Mnożnik z Zaliczeń karty Okrzyku wypełnia pole „Ile razy”.
 */
async function obdarowanie(aktor, z, rodzaj) {
  const c = chwilaWalki(aktor);
  const cele = [...game.user.targets].filter(t => t.actor).map(t => ({ aktor: t.actor.uuid, nazwa: t.name }));
  const nakladanie = [];
  const nazwy = [];
  for (const wpis of c ? okrzykiSztandaru(c.pamiec, poczatekWlasnejTury(c, c.wlasna)) : []) {
    const lista = nakladanieZKarty(wpis, cele);
    if (!lista?.length) continue;
    nazwy.push(wpis.nazwa);
    nakladanie.push(...lista);
  }
  await zaplac(aktor, rodzaj);
  const tekst = nazwy.length ? F("EL.Obszar.Sztandar.obdarowanie", { nazwa: aktor.name, okrzyki: nazwy.join(", ") })
    : F(c ? "EL.Obszar.Sztandar.obdarowanieBrak" : "EL.Obszar.Sztandar.obdarowaniePozaWalka", { nazwa: aktor.name });
  return naCzat(`${naglowek(z, rodzaj)}<p>${e(tekst)}</p>`, { aktor, nakladanie: nakladanie.length ? nakladanie : null });
}

/**
 * Pozycje listy akcji z tego modułu (walka/zdolnosci.mjs, wywołania `sztandar`, `piesn`, `obdarowanie`). Koszt płacą
 * same, po wyborze kosztu z efektów „ulga” (Przygotowanie Pieśni).
 * @returns {Promise<*>} null: przerwane (zamknięte okno), więc nie liczy się jako użycie
 */
export async function uzyjZdolnosciObszaru(aktor, z, rodzaj, { szybki = false } = {}) {
  switch (z.wywolanie) {
    case "sztandar": return przestawSztandar(aktor, z, rodzaj);
    case "piesn": return piesn(aktor, z, rodzaj, { szybki });
    case "obdarowanie": return obdarowanie(aktor, z, rodzaj);
  }
  return null;
}
