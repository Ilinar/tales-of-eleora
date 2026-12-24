/**
 * Wiara w Foundry (docs/MAGIA-PROJEKT.md, część 2 „Wiara”): Inkantacja Inwokacji i Wezwań, Doksologia, Wywołanie
 * Guślarza i karta „Wezwania trwają” na początku tury Kapłana. Zasady (Wzmocnienia z sukcesów, Trudności, powtórzone
 * Wezwanie, pasujące Litanie, ponowienie) są w rules/wiara.mjs; wspólny stan Inkantacji, koszt, Zerwanie i koniec
 * zaklęcia w walka/magia.mjs.
 *
 * Przebieg: A/R przy Inwokacji zaczyna Litanię (Inwokacja w trakcie Litanii zrywa poprzednią), A/R przy Wezwaniu
 * dopisuje je do Litanii, „Doksologia” przy Litanii i „Wywołanie” (Guślarz) ją kończą. Każda Inkantacja to test Mocy
 * przeciw Trudności, bez pola Wzmocnień: Wzmocnienia liczy system z sukcesów. Po rzucie: −1 Akcji albo Reakcji,
 * −1 Koncentracji, krok zapisany w `system.magia.inkantacja`. Udana Inkantacja daje kartę z „Nałóż” (pole „Ile razy”
 * ma Wzmocnienia z sukcesów); nieudana to Świętokradztwo: Zerwanie i przycisk „Przyjmij Zmęczenie”.
 */
import { MAGIA, FORMY_MAGII, RODZAJE_MODLITW } from "../config.mjs";
import { przeprowadzTest } from "./testy.mjs";
import { wierszeZaklecia, zerwijZaklecie, koniecZaklecia, kosztInkantacji, poziomDlaPostaci, obszarNaKarte } from "./magia.mjs";
import { darmoweZWierszy, zachowujeKoncentracje } from "../rules/magia-zdolnosci.mjs";
import { poInkantacji } from "../rules/magia.mjs";
import {
  wzmocnieniaWiary, trudnoscModlitwy, trudnoscDoksologii, trudnoscWywolania, ocenModlitwe, pasujeLitania, wezwaniaLitanii,
  wypowiedzianeWezwania, trzymaKolejnosc, wezwaniaDoPonowienia, czyWezwanie, razyNalozeniaDloni
} from "../rules/wiara.mjs";
import { normalizuj } from "../rules/arkana.mjs";
import { archetypyPostaci } from "../postac/rozwoj.mjs";
import { daneNakladania } from "./efekty-czasowe.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { zapiszInkantacje } from "./zdarzenia-magii.mjs";
import { wzmocnieniaZInwokacji } from "../rules/zdarzenia-magii.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const esc = t => foundry.utils.escapeHTML(String(t ?? ""));
const wzbogac = (html, item) => foundry.applications.ux.TextEditor.implementation.enrichHTML(html ?? "", { relativeTo: item });

/** Nazwa zdolności Guślarza, która daje przycisk „Wywołanie”. */
export const ZDOLNOSC_WYWOLANIA = "Wywołanie";

/** Czy postać trzyma kolejność Wezwań (Kapłan, FORMY_MAGII.wiara.kolejnosc). */
export function jestKaplanem(aktor) {
  return trzymaKolejnosc(archetypyPostaci(aktor).map(w => w.archetyp?.name ?? "").filter(Boolean));
}

/** Czy postać ma zdolność Wywołanie (Guślarz, poziom 1). */
export const maWywolanie = aktor => aktor.items.some(i => i.type === "zdolnosc" && normalizuj(i.name) === normalizuj(ZDOLNOSC_WYWOLANIA));

/** Trwająca Litania: kroki albo pusta lista, gdy nic z Wiary nie trwa. */
function krokiLitanii(aktor) {
  const ink = aktor.system.magia?.inkantacja;
  return ink?.forma === "wiara" ? ink.kroki ?? [] : [];
}

/**
 * Wspólny przebieg Inkantacji Wiary: okno testu z Mocą i Trudnością (bez pola Wzmocnień), potem Zerwanie innego
 * zaklęcia (gdy trwało), koszt (Akcja albo Reakcja, Koncentracja) i Świętokradztwo przy porażce.
 * @param {Actor} aktor
 * @param {object} o
 * @param {Item|null} o.item  modlitwa albo litania (do puli i opisu); przy Wywołaniu null
 * @param {string} o.tytul
 * @param {string} o.podtytul
 * @param {number} o.trudnosc
 * @param {string[]} o.uwagi  ostrzeżenia w oknie testu
 * @param {"nowe"|"inwokacja"|null} o.zerwij  powód Zerwania trwającego zaklęcia po rzucie
 * @param {boolean} [o.koncentracja=true]  czy Inkantacja odejmuje Koncentrację (bez trwającej Litanii Doksologia nie)
 * @param {object} [o.kontekst]  inkantowane zaklęcie dla efektów zawężonych (walka/magia.mjs → efektyDlaZaklecia)
 * @param {string} [o.litaniaBezOkazji]  trwająca Inwokacja, której Wezwania nie prowokują Ataku Okazyjnego
 * @returns {Promise<{wynik: object, zdany: boolean, sukcesy: number, trudnosc: number, darmowe: number}|null>}  null: okno
 *   zamknięto albo Inkantacja się nie udała (Świętokradztwo już rozliczone); `darmowe`: darmowe Wzmocnienia z okna
 */
async function inkantacjaWiary(aktor, { item, tytul, podtytul, trudnosc, uwagi = [], zerwij = null, koncentracja = true, szybki = false, koszt = "akcja",
  kontekst = { forma: "wiara" }, litaniaBezOkazji = "" }) {
  const m = aktor.system.magia;
  const gesty = !!m.gestyGotowe;
  const opcje = { zachowaj: false, darmowe: 0 };
  const opis = item ? [await wzbogac(item.system.opis, item)] : [];
  const adnotacje = m.adnotacje?.trim();
  if (adnotacje) opis.push(`<p><em>${esc(adnotacje)}</em></p>`);
  const wynik = await przeprowadzTest(aktor, {
    tytul, podtytul, szybki,
    wiersze: wierszeZaklecia(aktor, item ?? { system: {} }, { kontekst }),
    uwaga: uwagi.filter(Boolean).join(" "),
    domyslnaTrudnosc: trudnosc,
    przedRzutem: wybor => { opcje.zachowaj = zachowujeKoncentracje(wybor.wiersze); opcje.darmowe = darmoweZWierszy(wybor.wiersze); },
    dodatki: { img: item?.img, opis: opis.join("") }
  });
  if (!wynik) return null;

  const { sukcesy, trudnosc: wymagana, zdany } = wynik.ocena;
  // Inne zaklęcie albo poprzednia Litania (nowa Inwokacja): najpierw Zerwanie, potem koszt tej Inkantacji.
  if (zerwij) await zerwijZaklecie(aktor, zerwij);
  const s = aktor.system;
  const zmiany = { ...kosztInkantacji(s, koszt) };
  if (gesty) zmiany["system.magia.gestyGotowe"] = false;
  else if (!opcje.zachowaj && koncentracja) zmiany["system.magia.koncentracjaMod"] = s.magia.koncentracjaMod - MAGIA.spadekZaInkantacje;
  await aktor.update(zmiany);
  // Pamięć walki (walka/zdarzenia-magii.mjs): Inkantacja, Wezwanie (Święty Ferwor), ostatnie udane Wezwanie (Echo)
  // i karta Ataku Okazyjnego. Rodzaj to pierwsza grupa kontekstu: rodzaj modlitwy, „doksologia” albo „wywolanie”.
  const rodzaj = kontekst.grupy?.[0] ?? "";
  await zapiszInkantacje(aktor, { forma: "wiara", rodzaj, rodzajZaklecia: kontekst.rodzajZaklecia ?? "", koszt, litaniaBezOkazji,
    ostatnie: zdany && item && czyWezwanie(rodzaj) ? { wezwanie: { przedmiot: item.id, nazwa: item.name } } : null });
  // Świętokradztwo: każda nieudana Inkantacja Wiary zrywa zaklęcie, a rzucający dostaje Zmęczenie (przycisk w czacie).
  if (!zdany) {
    await zerwijZaklecie(aktor, "swietokradztwo", { forma: "wiara" });
    return null;
  }
  return { wynik, zdany, sukcesy, trudnosc: wymagana, darmowe: opcje.darmowe };
}

/** Ostrzeżenie o innym trwającym zaklęciu (proste, Arkana…), które ta Inkantacja zerwie. */
function inneZaklecie(aktor) {
  const ink = aktor.system.magia?.inkantacja;
  return ink?.forma && ink.forma !== "wiara" ? (ink.nazwa || L("EL.Magia.zaklecie")) : "";
}

/**
 * Inkantacja Inwokacji albo Wezwania z karty (A albo R przy modlitwie).
 * @param {Actor} aktor
 * @param {Item} item  modlitwa
 * @param {{szybki?: boolean, koszt?: "akcja"|"reakcja"}} [o]
 */
export async function inkantujModlitwe(aktor, item, { szybki = false, koszt = "akcja" } = {}) {
  const z = item.system;
  const ink = aktor.system.magia.inkantacja;
  const kroki = krokiLitanii(aktor);
  const trwa = ink?.forma === "wiara";
  const inwokacja = z.rodzajModlitwy === "inwokacja";
  const ocena = ocenModlitwe(kroki, { nazwa: item.name, rodzaj: z.rodzajModlitwy });
  const inne = inneZaklecie(aktor);
  const uwagi = [
    inne && F("EL.Magia.uwagaZerwanie", { nazwa: inne }),
    ocena.zrywa && F("EL.Wiara.uwagaNowaInwokacja", { nazwa: ink.nazwa }),
    ocena.powtorzone && L("EL.Wiara.uwagaPowtorzone"),
    !inwokacja && ocena.bezInwokacji && L("EL.Wiara.uwagaBezInwokacji")
  ];
  const rodzaj = RODZAJE_MODLITW.includes(z.rodzajModlitwy) ? L(`EL.Wiara.rodzajModlitwy.${z.rodzajModlitwy}`) : "";
  // Zawężenie efektów (Potężna Inwokacja, Głos Boga): rodzaj modlitwy, „wezwanie”, rodzaj zaklęcia, nazwa.
  const kontekst = { forma: "wiara", nazwa: item.name, rodzajZaklecia: z.rodzajZaklecia ?? "",
    grupy: [z.rodzajModlitwy, czyWezwanie(z.rodzajModlitwy) ? "wezwanie" : ""].filter(Boolean) };
  const poziom = poziomDlaPostaci(aktor, z.poziom, kontekst);
  // Inwokacja trwającej Litanii, która zmienia jej Wezwania (Inwokacja Bojowa: pola wezwaniaNaSiebie,
  // wezwaniaBezOkazji, wzmacniaWezwania).
  const inw = trwa && !inwokacja && !inne && czyWezwanie(z.rodzajModlitwy) ? aktor.items.get(ink.zrodlo) : null;
  const zInwokacji = inw?.type === "modlitwa" ? inw : null;
  const r = await inkantacjaWiary(aktor, {
    item, tytul: item.name, szybki, koszt, uwagi, kontekst, litaniaBezOkazji: zInwokacji?.system.wezwaniaBezOkazji ? zInwokacji.name : "",
    podtytul: [rodzaj, poziom.napis].filter(Boolean).join(" · "),
    trudnosc: trudnoscModlitwy({ ...z, poziom: poziom.poziom }),
    zerwij: inne ? "nowe" : ocena.zrywa ? "inwokacja" : null
  });
  if (!r) return null;

  // Wzmocnienia z sukcesów (według poziomu dla tej postaci) i darmowe z atutów i zdolności.
  const zLitanii = wzmocnieniaZInwokacji(zInwokacji ? aktor.system.magia.inkantacja : null, !!zInwokacji?.system.wzmacniaWezwania);
  const wzmocnienia = wzmocnieniaWiary(r.sukcesy, poziom.poziom) + r.darmowe + zLitanii;
  const krok = { przedmiot: item.id, nazwa: item.name, rodzaj: z.rodzajModlitwy, miejsce: 0, wzmocnienia, sukcesy: r.sukcesy,
    trudnosc: r.trudnosc, udany: true, wiadomosc: r.wynik.message?.id ?? "" };
  // Inwokacja zaczyna nową Litanię; Wezwanie dopisuje się do trwającej (bez niej zaczyna Litanię bez Inwokacji).
  const teraz = aktor.system.magia.inkantacja;
  const dalej = !inwokacja && trwa && !inne && teraz?.forma === "wiara";
  const { inkantacja } = poInkantacji(dalej ? teraz : null, {
    forma: "wiara", zrodlo: dalej ? teraz.zrodlo : inwokacja ? item.id : "",
    nazwa: dalej ? teraz.nazwa : inwokacja ? item.name : L("EL.Wiara.litania"), krok
  });
  await aktor.update({ "system.magia.inkantacja": inkantacja });

  const naglowek = inwokacja ? F("EL.Wiara.kartaInwokacji", { nazwa: aktor.name, inwokacja: item.name })
    : F("EL.Wiara.kartaWezwania", { nazwa: aktor.name, wezwanie: item.name });
  let nakladanie = daneNakladania(aktor, item, { razy: wzmocnienia });
  // Wezwanie w Litanii Inwokacji, która działa tylko na rzucającego: „Nałóż” tylko na niego, bez wyboru celu.
  const naSiebie = !!zInwokacji?.system.wezwaniaNaSiebie;
  if (nakladanie && naSiebie) nakladanie = { ...nakladanie, cele: [{ aktor: aktor.uuid, nazwa: aktor.name }], tylkoCele: true };
  const dopiski = [
    zLitanii ? F("EL.ZdarzeniaMagii.inwokacjaWzmacnia", { ile: zLitanii, inwokacja: zInwokacji.name }) : "",
    naSiebie ? F("EL.ZdarzeniaMagii.inwokacjaNaSiebie", { inwokacja: zInwokacji.name }) : ""
  ].filter(Boolean).join(" ");
  await kartaWiary(aktor, [naglowek, F("EL.Wiara.wzmocnienia", { ile: wzmocnienia }), dopiski].filter(Boolean).join(" "),
    [nakladanie], { bezEfektuOpis: !inwokacja, obszar: obszarNaKarte(aktor, item, wzmocnienia, nakladanie) });
  return r.wynik;
}

/**
 * Karta po udanej Inkantacji: tekst i ramki „Nałóż” (pomija przedmioty bez efektu). `bezEfektuOpis`: dopisek, że
 * efekt trzeba zastosować z opisu; `obszar`: przycisk „Połóż obszar” (walka/magia.mjs → obszarNaKarte).
 */
async function kartaWiary(aktor, tekst, nakladanie = [], { bezEfektuOpis = true, samo = true, obszar = null } = {}) {
  // `uzycie`: karta powstaje tylko po udanej Inkantacji (wiadomość bez karty testu), więc przy ustawieniu „System
  // nakłada sam” efekty trafiają na zaznaczone cele bez klikania (walka/efekty-czasowe.mjs → nalozSamo).
  // `samo: false` (Wywołanie): efekty tylko z kliknięcia.
  const lista = nakladanie.filter(Boolean).map(d => (samo ? { ...d, uzycie: true } : d));
  const html = `<p>${esc(tekst)}</p>` + (lista.length || !bezEfektuOpis ? "" : `<p><em>${esc(L("EL.Wiara.bezEfektu"))}</em></p>`);
  return naCzat(html, { aktor, nakladanie: lista.length ? lista : null, flagi: obszar ? { obszar } : {} });
}

/**
 * Doksologia przy Litanii (A albo R): test przeciw Trudności Doksologii (MAGIA.wiara.trudnoscDoksologii). Gdy trzy
 * ostatnie Wezwania nie pasują (u Kapłana także kolejność), okno ostrzega, ale rzut działa. Udana: karta z efektem
 * Doksologii i koniec Litanii.
 * @param {Actor} aktor
 * @param {Item} litania
 * @param {{szybki?: boolean, koszt?: "akcja"|"reakcja"}} [o]
 */
export async function doksologia(aktor, litania, { szybki = false, koszt = "akcja" } = {}) {
  const z = litania.system;
  const kroki = krokiLitanii(aktor);
  const kaplan = jestKaplanem(aktor);
  const inne = inneZaklecie(aktor);
  const pasuje = pasujeLitania(z, kroki, { kolejnosc: kaplan });
  const uwagi = [
    inne && F("EL.Magia.uwagaZerwanie", { nazwa: inne }),
    !kroki.length ? L("EL.Wiara.uwagaBezLitanii")
      : !pasuje && F(kaplan ? "EL.Wiara.uwagaNiePasujeKaplan" : "EL.Wiara.uwagaNiePasuje", { wezwania: z.wezwania.join(" › ") })
  ];
  const kontekst = { forma: "wiara", nazwa: litania.name, grupy: ["doksologia", z.rodzajLitanii].filter(Boolean), rodzajZaklecia: "" };
  const poziom = poziomDlaPostaci(aktor, z.poziom, kontekst);
  const r = await inkantacjaWiary(aktor, {
    item: litania, tytul: F("EL.Wiara.doksologiaTytul", { nazwa: litania.name }), szybki, koszt, uwagi, kontekst,
    podtytul: [L("EL.Wiara.doksologia"), poziom.napis].join(" · "),
    trudnosc: trudnoscDoksologii(), zerwij: inne ? "nowe" : null, koncentracja: kroki.length > 0
  });
  if (!r) return null;
  const wzmocnienia = wzmocnieniaWiary(r.sukcesy, poziom.poziom) + r.darmowe;
  const nakladanie = daneNakladania(aktor, litania, { razy: wzmocnienia });
  await kartaWiary(aktor, `${F("EL.Wiara.kartaDoksologii", { nazwa: aktor.name, litania: litania.name })} ${F("EL.Wiara.wzmocnienia", { ile: wzmocnienia })}`,
    [nakladanie], { obszar: obszarNaKarte(aktor, litania, wzmocnienia, nakladanie) });
  if (krokiLitanii(aktor).length) await koniecZaklecia(aktor);
  return r.wynik;
}

/**
 * Wywołanie (Guślarz, akcja Inkantacji): zamyka Litanię; Trudność równa liczbie wypowiedzianych Wezwań. Udane: karta
 * z „Nałóż” przy każdym Wezwaniu w podstawowej formie (bez Wzmocnień) i koniec Litanii.
 * @param {Actor} aktor
 * @param {{szybki?: boolean, koszt?: "akcja"|"reakcja"}} [o]
 */
export async function wywolanie(aktor, { szybki = false, koszt = "akcja" } = {}) {
  const kroki = krokiLitanii(aktor);
  const wezwania = wezwaniaLitanii(kroki);
  if (!wezwania.length) { ui.notifications.warn(L("EL.Wiara.brakWezwan")); return null; }
  const r = await inkantacjaWiary(aktor, {
    item: null, tytul: L("EL.Wiara.wywolanie"), szybki, koszt, kontekst: { forma: "wiara", nazwa: "", grupy: ["wywolanie"], rodzajZaklecia: "" },
    podtytul: wezwania.map(k => k.nazwa).join(" › "),
    trudnosc: trudnoscWywolania(kroki)
  });
  if (!r) return null;
  const nakladanie = wezwania.map(k => {
    const item = aktor.items.get(k.przedmiot);
    return item ? daneNakladania(aktor, item, { razy: 0 }) : null;
  });
  await kartaWiary(aktor, F("EL.Wiara.kartaWywolania", { nazwa: aktor.name, wezwania: wezwania.map(k => k.nazwa).join(", ") }), nakladanie,
    // Wezwania w podstawowej formie zastąpiłyby same mocniejsze efekty z Litanii, więc decyduje gracz.
    { samo: false });
  if (krokiLitanii(aktor).length) await koniecZaklecia(aktor);
  return r.wynik;
}

/**
 * Nałożenie Dłoni (Kapelan, skrypt zdolności `nalozenieDloni`): akcja Inkantacji z testem Magii. Odejmuje Koncentrację
 * jak każda Inkantacja i podtrzymuje trwającą Litanię jak Wezwanie (bez Litanii okno ostrzega, ale rzut działa). Udany
 * test daje kartę „Nałóż” z leczeniem zdolności, „Ile razy” = sukcesy podzielone przez NALOZENIE_DLONI_CO_ILE (w dół).
 * @param {Actor} aktor
 * @param {Item} item  zdolność Nałożenie Dłoni (efekt czasowy z leczeniem)
 * @param {{szybki?: boolean, koszt?: string}} [o]
 */
export async function nalozenieDloni(aktor, item, { szybki = false, koszt = "akcja" } = {}) {
  const trwa = aktor.system.magia?.inkantacja?.forma === "wiara";
  const r = await inkantacjaWiary(aktor, {
    item, tytul: item.name, podtytul: L("EL.Wiara.nalozenieDloniPodtytul"), szybki, koszt, trudnosc: 0,
    uwagi: [trwa ? "" : L("EL.Wiara.nalozenieDloniBezLitanii")],
    kontekst: { forma: "wiara", nazwa: item.name, grupy: ["nalozenieDloni"], rodzajZaklecia: "" }
  });
  if (!r) return null;
  if (trwa) await aktor.update({ "system.magia.inkantacja.wTurze": true });
  const razy = razyNalozeniaDloni(r.sukcesy);
  await kartaWiary(aktor, F("EL.Wiara.kartaNalozeniaDloni", { nazwa: aktor.name, zdolnosc: item.name, sukcesy: r.sukcesy, ile: razy }),
    [daneNakladania(aktor, item, { razy })], { samo: false });
  return r.wynik;
}

/**
 * Początek tury postaci (walka/walka.mjs): Kapłan z trwającą Litanią dostaje kartę „Wezwania trwają” z „Nałóż” przy
 * każdym wypowiedzianym Wezwaniu, w podstawowej formie (bez Wzmocnień). Ten sam efekt nałożony ponownie zastępuje
 * poprzedni, więc się nie sumuje. Celów nie ma (kartę tworzy MG na początku tury): gracz zaznacza żetony i klika
 * „Nałóż na zaznaczone”.
 */
export async function poczatekTuryWiary(aktor) {
  const ink = aktor.system.magia?.inkantacja;
  if (ink?.forma !== "wiara") return null;
  const lista = wezwaniaDoPonowienia(ink, { kaplan: jestKaplanem(aktor) });
  if (!lista.length) return null;
  const nakladanie = lista.map(k => {
    const item = aktor.items.get(k.przedmiot);
    const d = item ? daneNakladania(aktor, item, { razy: 0 }) : null;
    return d ? { ...d, cele: [] } : null;
  });
  return kartaWiary(aktor, F("EL.Wiara.kartaTrwaja", { nazwa: aktor.name, wezwania: lista.map(k => k.nazwa).join(" › ") }), nakladanie);
}

/**
 * Dane sekcji „Wiara” na karcie postaci: pasek trwającej Litanii, Inwokacje, Błogosławieństwa i Przekleństwa (Wezwanie
 * już wypowiedziane albo bez Inwokacji jest wyszarzone, ale działa) i Litanie z zaznaczonymi Wezwaniami i aktywną
 * Doksologią, gdy ostatnie Wezwania pasują.
 */
export function daneSekcjiWiary(aktor) {
  const ink = aktor.system.magia?.inkantacja ?? {};
  const kroki = krokiLitanii(aktor);
  const kaplan = jestKaplanem(aktor);
  const inwokacja = kroki.find(k => k.rodzaj === "inwokacja");
  const trwa = ink.forma === "wiara" ? {
    nazwa: ink.nazwa || L("EL.Wiara.litania"), inwokacja: inwokacja?.nazwa ?? "", wzmocnienia: inwokacja?.wzmocnienia ?? 0,
    wezwania: wezwaniaLitanii(kroki).map(k => (k.wzmocnienia ? `${k.nazwa} +${k.wzmocnienia}` : k.nazwa)).join(" › ")
  } : null;
  const modlitwy = aktor.items.filter(i => i.type === "modlitwa")
    .sort((a, b) => a.system.poziom - b.system.poziom || a.name.localeCompare(b.name, "pl"));
  const wiersz = i => {
    const o = ocenModlitwe(kroki, { nazwa: i.name, rodzaj: i.system.rodzajModlitwy });
    const wezwanie = czyWezwanie(i.system.rodzajModlitwy);
    return {
      id: i.id, name: i.name, img: i.img, poziom: i.system.poziom, trudnosc: trudnoscModlitwy(i.system),
      wyszarzone: wezwanie && (o.powtorzone || o.bezInwokacji),
      podpowiedz: wezwanie && o.powtorzone ? "EL.Wiara.juzPadlo" : wezwanie && o.bezInwokacji ? "EL.Wiara.bezInwokacji" : ""
    };
  };
  const grupy = [...RODZAJE_MODLITW, ""].map(r => ({
    rodzaj: r, etykieta: r ? `EL.Wiara.grupa.${r}` : "EL.Wiara.grupa.inne", mozeDodac: !!r,
    lista: modlitwy.filter(i => (RODZAJE_MODLITW.includes(i.system.rodzajModlitwy) ? i.system.rodzajModlitwy : "") === r).map(wiersz)
  })).filter(g => g.rodzaj || g.lista.length);
  const litanie = aktor.items.filter(i => i.type === "litania")
    .sort((a, b) => a.system.poziom - b.system.poziom || a.name.localeCompare(b.name, "pl"))
    .map(i => {
      const padly = wypowiedzianeWezwania(i.system, kroki);
      return {
        id: i.id, name: i.name, img: i.img, poziom: i.system.poziom,
        rodzaj: i.system.rodzajLitanii ? `EL.Wiara.rodzajLitanii.${i.system.rodzajLitanii}` : "",
        wezwania: i.system.wezwania.map((nazwa, j) => ({ nazwa, padlo: padly[j] })),
        pasuje: kroki.length > 0 && pasujeLitania(i.system, kroki, { kolejnosc: kaplan })
      };
    });
  return {
    trwa, kaplan, grupy, litanie,
    wywolanie: !kaplan && maWywolanie(aktor),
    trudnoscWywolania: trudnoscWywolania(kroki)
  };
}

/** Czy pokazać sekcję Wiary: postać ma modlitwę albo litanię, albo archetyp Wiary (Kapłan, Guślarz). */
export function maWiare(aktor) {
  return aktor.items.some(i => FORMY_MAGII.wiara.typy.includes(i.type))
    || archetypyPostaci(aktor).some(w => FORMY_MAGII.wiara.archetypy.includes(w.archetyp?.name));
}
