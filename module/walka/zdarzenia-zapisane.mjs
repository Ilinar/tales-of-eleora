/**
 * Zdolności liczone z zapisanych zdarzeń, które zmieniają postać albo wskazują cele: Gniew Morza (Beregowie,
 * Rzeczniacy z Beregu), Odrzucenie (Granatowi Magowie), Prószenie i Marsz Ognia (Mazari), Miraż (Rzezimieszek). Obliczenia w rules/zdarzenia-zapisane.mjs.
 */
import { SYSTEM_ID, IKONY_PRZEDMIOTOW } from "../config.mjs";
import { efektGniewuMorza, gniewMorzaMija, KLUCZ_GNIEWU_MORZA, celeOdrzucenia, poGarsci, PROSZENIE_CO_ILE, przemykaniNaDrodze,
  nowiDlaMirazu } from "../rules/zdarzenia-zapisane.mjs";
import { mijaneNaDrodze, stronaNastawienia, widoczneZetony } from "../rules/polozenie.mjs";
import { preparatyPostaci } from "../rules/skrypty.mjs";
import { zdarzenieUzycia, zPamieci } from "../rules/pamiec.mjs";
import { zetonyWokol, prostokat, przytomny, wrogieNaScenie } from "./polozenie.mjs";
import { daneNakladania } from "./efekty-czasowe.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { pierwszaRundaWalki } from "./druga-tura.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const e = s => foundry.utils.escapeHTML(String(s ?? ""));

/** Efekt Gniewu Morza na postaci albo null. */
const efektGniewu = aktor => aktor?.items?.find(i => i.type === "efekt" && i.system?.klucz === KLUCZ_GNIEWU_MORZA) ?? null;

/** Ataki postaci w tej walce (pamięć walki; 0 poza walką). */
const atakiWWalce = aktor => aktor.licznikZdarzen?.()("atak", "walka") ?? 0;

/** Czy postać miała już w tej rundzie swoją turę (jej walczący stoi w kolejce przed bieżącym). */
const mialTure = (walka, aktor) => !!walka?.started && (walka.turns ?? []).some((c, i) => i < walka.turn && aktor.jestWalczacym?.(c));

/**
 * Reakcja Gniew Morza: postać wpada w Szał (efekt „Gniew Morza” bez limitu tur, zamiast poprzedniego). Efekt mija sam
 * na początku tury postaci, gdy przez rundę nie zaatakowała (poczatekTuryGniewuMorza). Zwraca dopisek do karty.
 */
export async function gniewMorza(aktor) {
  const walka = game.combats?.get(aktor.idWalki ?? "");
  const stary = efektGniewu(aktor);
  if (stary) await stary.delete();
  await aktor.createEmbeddedDocuments("Item", [efektGniewuMorza({ nazwa: L("EL.ZdarzeniaZapisane.gniewMorza"),
    zrodlo: `${aktor.name}: ${L("EL.ZdarzeniaZapisane.gniewMorza")}`, img: IKONY_PRZEDMIOTOW.efekt, runda: walka?.round ?? 0, ataki: atakiWWalce(aktor),
    poTurze: mialTure(walka, aktor) })]);
  return F(walka && !pierwszaRundaWalki(walka, aktor) ? "EL.ZdarzeniaZapisane.gniewMorzaNiePierwsza" : "EL.ZdarzeniaZapisane.gniewMorzaSzal", { nazwa: aktor.name });
}

/**
 * Początek tury postaci (walka/walka.mjs, aktywny MG): Gniew Morza mija, gdy od zapisu minęła runda bez ataku
 * postaci; inaczej zapis przesuwa się na tę turę. Karta w czacie przy końcu.
 */
export async function poczatekTuryGniewuMorza(walka, aktor) {
  const efekt = efektGniewu(aktor);
  if (!efekt) return;
  const zapis = efekt.getFlag(SYSTEM_ID, "gniewMorza") ?? { runda: 0, ataki: 0 };
  const teraz = { runda: walka.round, ataki: atakiWWalce(aktor) };
  if (gniewMorzaMija(zapis, teraz)) {
    await efekt.delete();
    await naCzat(`<p>${e(F("EL.ZdarzeniaZapisane.gniewMorzaKoniec", { nazwa: aktor.name }))}</p>`, { aktor });
  } else if (teraz.runda !== zapis.runda || zapis.poTurze) await efekt.setFlag(SYSTEM_ID, "gniewMorza", { ...teraz, poTurze: false });
}

/**
 * Odrzucenie (skrypt `odrzuceniePchnieciem`): Pchnięcie po Przygotowaniu w tej turze działa na wszystkie pola wokół postaci.
 * Wskazuje (klawisz T) postacie na sąsiednich polach i zwraca dopisek do karty; "" bez skryptu albo Przygotowania.
 */
export function odrzucenie(aktor) {
  const s = (aktor.system?.skrypty ?? []).find(x => x.skrypt === "odrzuceniePchnieciem");
  if (!s || !(aktor.licznikZdarzen?.()("przygotowanie", "tura") > 0)) return "";
  const wokol = zetonyWokol(aktor);
  if (!wokol) return F("EL.ZdarzeniaZapisane.odrzucenieBezMapy", { zrodlo: s.zrodlo });
  const cele = celeOdrzucenia(wokol.A, wokol.zetony, wokol.siatka);
  const zetony = cele.map(c => fromUuidSync(c.token, { strict: false })?.object).filter(Boolean);
  if (zetony.length) zetony.forEach((t, i) => t.setTarget(true, { releaseOthers: i === 0, groupSelection: true }));
  return cele.length ? F("EL.ZdarzeniaZapisane.odrzucenie", { zrodlo: s.zrodlo, cele: cele.map(c => c.nazwa).join(", ") })
    : F("EL.ZdarzeniaZapisane.odrzucenieNikogo", { zrodlo: s.zrodlo });
}

/**
 * Prószenie (Mazari, Motyl 3): każda garść liczy się we fladze receptury Pyłu, a co PROSZENIE_CO_ILE garść ubywa
 * 1 sztuki (Ilość w panelu Alchemii). Wiadomość w czacie, gdy ubyło albo Pyłu nie było.
 */
export async function garscPylu(aktor, recepturaId) {
  const receptura = aktor.items.get(recepturaId);
  if (!receptura || !receptura.isOwner) return;
  const po = poGarsci(receptura.getFlag(SYSTEM_ID, "proszenia"), receptura.system.ilosc);
  await receptura.update({ [`flags.${SYSTEM_ID}.proszenia`]: po.licznik, ...(po.ubylo ? { "system.ilosc": po.ilosc } : {}) });
  if (po.licznik % PROSZENIE_CO_ILE !== 0) return;
  await naCzat(`<p>${e(F(po.ubylo ? "EL.ZdarzeniaZapisane.proszenieUbylo" : "EL.ZdarzeniaZapisane.proszenieBrak",
    { nazwa: aktor.name, pyl: receptura.name, ile: po.ilosc, co: PROSZENIE_CO_ILE }))}</p>`, { aktor });
}

const skrypt = (aktor, klucz) => (aktor?.system?.skrypty ?? []).find(s => s.skrypt === klucz) ?? null;

/**
 * Po ruchu żetonu (walka/polozenie-ruchu.mjs, aktywny MG, kwadratowa siatka): Miraż i Marsz Ognia.
 * @param {TokenDocument} zeton
 * @param {object[]} pola  pola drogi (prostokąty)
 * @param {object} siatka
 */
export async function zdarzeniaPoRuchu(zeton, pola, siatka) {
  await miraz(zeton, pola, siatka);
  await marszOgnia(zeton, pola, siatka);
}

/**
 * Miraż (Rzezimieszek 2, skrypt `miraz`): droga przez pole przytomnego sojusznika (to samo nastawienie żetonu) daje
 * kartę Mirażu z „Nałóż” dla tych sojuszników i „Nałóż na siebie”. Za jednego sojusznika raz na rundę (pamięć walki,
 * zapis „miraz”). Pamięć dostaje też użycie Mirażu (Chwila wytchnienia).
 */
async function miraz(zeton, pola, siatka) {
  const aktor = zeton.actor;
  const s = skrypt(aktor, "miraz");
  const strona = stronaNastawienia(zeton.disposition);
  if (!s || !strona || !aktor.pamiec) return;
  const inne = widoczneZetony([...zeton.parent.tokens]).filter(t => t.id !== zeton.id && t.actor && przytomny(t)
    && stronaNastawienia(t.disposition) === strona);
  const przez = przemykaniNaDrodze(pola, inne.map(t => prostokat(t, siatka)), siatka).map(i => inne[i]);
  if (!przez.length) return;
  const runda = aktor._kluczeZdarzen(aktor.pamiec).runda ?? "";
  const { nowi, zapis } = nowiDlaMirazu(zPamieci(aktor.pamiec, "miraz"), runda, przez.map(t => t.actor.uuid));
  if (!nowi.length) return;
  const zdolnosc = aktor.items.get(s.id);
  await aktor.zapiszZdarzenia([zdarzenieUzycia(zdolnosc?.name ?? s.zrodlo)], { wszystkie: true, ostatnie: { miraz: zapis } });
  const nakladanie = zdolnosc ? daneNakladania(aktor, zdolnosc) : null;
  const cele = przez.filter(t => nowi.includes(t.actor.uuid));
  if (nakladanie) nakladanie.cele = cele.map(t => ({ aktor: t.actor.uuid, nazwa: t.name }));
  await naCzat(`<p>${e(F("EL.ZdarzeniaZapisane.miraz", { kto: zeton.name, zrodlo: s.zrodlo, cele: cele.map(t => t.name).join(", ") }))}</p>`,
    { aktor, ...(nakladanie ? { nakladanie } : {}) });
}

/**
 * Marsz Ognia (Mazari, Salamandra 7, skrypt `marszOgnia`): postać natarta Oliwą (preparat Salamandry) mija po drodze
 * przytomnych przeciwników, więc karta ma „Nałóż” tej Oliwy na każdego z nich.
 */
async function marszOgnia(zeton, pola, siatka) {
  const aktor = zeton.actor;
  const s = skrypt(aktor, "marszOgnia");
  if (!s) return;
  const p = preparatyPostaci(aktor.items.contents ?? [...aktor.items]).find(x => x.skrypt === "salamandra" && x.receptura);
  if (!p) return;
  const wrogie = wrogieNaScenie(zeton);
  const mijani = mijaneNaDrodze(pola, wrogie.map(t => prostokat(t, siatka)), siatka).map(i => wrogie[i]);
  if (!mijani.length) return;
  const { nakladanieReceptury } = await import("./preparaty.mjs");
  const nakladanie = nakladanieReceptury(aktor, p.receptura, mijani.map(t => ({ aktor: t.actor.uuid, nazwa: t.name })));
  await naCzat(`<p>${e(F("EL.ZdarzeniaZapisane.marszOgnia", { kto: zeton.name, zrodlo: s.zrodlo, oliwa: p.nazwa, cele: mijani.map(t => t.name).join(", ") }))}</p>`,
    { aktor, ...(nakladanie ? { nakladanie } : {}) });
}
