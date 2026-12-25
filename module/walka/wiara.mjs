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
import { SYSTEM_ID, MAGIA, FORMY_MAGII, RODZAJE_MODLITW } from "../config.mjs";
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
import { wykonajUMG } from "../czat/socket.mjs";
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
 * @param {string} [o.dalej]  klucz z PO_UDANEJ: co zrobić po udanym teście (zapis dla Kości Heroizmu)
 * @param {number} [o.poziom]  Poziom zaklęcia dla tej postaci (do Wzmocnień po Kości Heroizmu)
 * @returns {Promise<{wynik: object, sukcesy: number, trudnosc: number, darmowe: number, poziom: number, wiadomosc: string}|null>}  null: okno
 *   zamknięto albo Inkantacja się nie udała (Świętokradztwo już rozliczone); `darmowe`: darmowe Wzmocnienia z okna
 */
async function inkantacjaWiary(aktor, { item, tytul, podtytul, trudnosc, uwagi = [], zerwij = null, koncentracja = true, szybki = false, koszt = "akcja",
  kontekst = { forma: "wiara" }, litaniaBezOkazji = "", dalej = "", poziom = 0 }) {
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
    // Stan sprzed Zerwania: Kość Heroizmu wydana na ten test może jeszcze zmienić wynik (dokonczWiare).
    const { inkantacja, koncentracjaMod } = aktor.system.magia;
    const przed = { inkantacja: foundry.utils.deepClone(inkantacja), koncentracjaMod };
    const zwrot = wynik.message?.id ?? "";
    const zerwanie = await zerwijZaklecie(aktor, "swietokradztwo", { forma: "wiara", zwrot });
    if (wynik.message?.isOwner) await wynik.message.setFlag(SYSTEM_ID, "wiaraPorazka", { aktor: aktor.uuid, dalej, przedmiot: item?.id ?? "",
      poziom, darmowe: opcje.darmowe, zerwanie: zerwanie?.id ?? "", ...przed });
    return null;
  }
  return { sukcesy, trudnosc: wymagana, darmowe: opcje.darmowe, poziom, wiadomosc: wynik.message?.id ?? "", wynik };
}

/**
 * Kość Heroizmu (albo Brawury, albo Łza Svara) zmieniła nieudaną Inkantację Wiary w udaną (czat/karty.mjs → uzyjHeroizmu):
 * Litania i Koncentracja wracają do stanu sprzed Zerwania, Świętokradztwo znika, a Inkantacja kończy się tak, jak po
 * udanym teście. Akcja i Koncentracja za test są już zapłacone. Gdy postać zaczęła inne zaklęcie, zostaje ono.
 * @param {ChatMessage} message  karta testu z flagą `wiaraPorazka`
 * @param {{sukcesy: number, trudnosc: number}} ocena  wynik po wydaniu kości
 */
export async function dokonczWiare(message, { sukcesy, trudnosc }) {
  const p = message.getFlag(SYSTEM_ID, "wiaraPorazka");
  const aktor = await fromUuid(p?.aktor ?? "");
  const po = PO_UDANEJ[p?.dalej];
  if (!aktor?.isOwner || !po) return null;
  const item = p.przedmiot ? aktor.items.get(p.przedmiot) : null;
  if (p.przedmiot && !item) return null;
  if (aktor.system.magia.inkantacja?.forma) {
    ui.notifications.warn(F("EL.Wiara.heroizmInneZaklecie", { nazwa: aktor.name }));
    return null;
  }
  await aktor.update({ "system.magia.inkantacja": p.inkantacja, "system.magia.koncentracjaMod": p.koncentracjaMod });
  await wykonajUMG("wycofajZerwanie", { test: message.id });
  await naCzat(`<p>${esc(F("EL.Wiara.heroizmUdana", { nazwa: aktor.name }))}</p>`, { aktor });
  if (item && czyWezwanie(item.system.rodzajModlitwy)) {
    await aktor.zapiszZdarzenia([], { wszystkie: true, ostatnie: { wezwanie: { przedmiot: item.id, nazwa: item.name } } });
  }
  return po(aktor, item, { sukcesy, trudnosc, darmowe: p.darmowe, poziom: p.poziom, wiadomosc: message.id });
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
    item, dalej: "modlitwa", poziom: poziom.poziom, tytul: item.name, szybki, koszt, uwagi, kontekst, litaniaBezOkazji: zInwokacji?.system.wezwaniaBezOkazji ? zInwokacji.name : "",
    podtytul: [rodzaj, poziom.napis].filter(Boolean).join(" · "),
    trudnosc: trudnoscModlitwy({ ...z, poziom: poziom.poziom }),
    zerwij: inne ? "nowe" : ocena.zrywa ? "inwokacja" : null
  });
  if (!r) return null;
  await poModlitwie(aktor, item, r);
  return r.wynik;
}

/**
 * Po udanej Inkantacji Inwokacji albo Wezwania: krok Litanii i karta z „Nałóż” i „Połóż obszar”.
 * @param {{sukcesy: number, trudnosc: number, darmowe: number, poziom: number, wiadomosc: string}} r
 */
async function poModlitwie(aktor, item, r) {
  const z = item.system;
  const inwokacja = z.rodzajModlitwy === "inwokacja";
  // Inwokacja zaczyna nową Litanię; Wezwanie dopisuje się do trwającej (bez niej zaczyna Litanię bez Inwokacji).
  const teraz = aktor.system.magia.inkantacja;
  const dalej = !inwokacja && teraz?.forma === "wiara";
  // Inwokacja trwającej Litanii, która zmienia jej Wezwania (Inwokacja Bojowa).
  const inw = dalej && czyWezwanie(z.rodzajModlitwy) ? aktor.items.get(teraz.zrodlo) : null;
  const zInwokacji = inw?.type === "modlitwa" ? inw : null;
  // Wzmocnienia z sukcesów (według poziomu dla tej postaci) i darmowe z atutów i zdolności.
  const zLitanii = wzmocnieniaZInwokacji(zInwokacji ? teraz : null, !!zInwokacji?.system.wzmacniaWezwania);
  const wzmocnienia = wzmocnieniaWiary(r.sukcesy, r.poziom) + r.darmowe + zLitanii;
  const krok = { przedmiot: item.id, nazwa: item.name, rodzaj: z.rodzajModlitwy, miejsce: 0, wzmocnienia, sukcesy: r.sukcesy,
    trudnosc: r.trudnosc, udany: true, wiadomosc: r.wiadomosc };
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
    item: litania, dalej: "doksologia", poziom: poziom.poziom, tytul: F("EL.Wiara.doksologiaTytul", { nazwa: litania.name }), szybki, koszt, uwagi, kontekst,
    podtytul: [L("EL.Wiara.doksologia"), poziom.napis].join(" · "),
    trudnosc: trudnoscDoksologii(), zerwij: inne ? "nowe" : null, koncentracja: kroki.length > 0
  });
  if (!r) return null;
  await poDoksologii(aktor, litania, r);
  return r.wynik;
}

/** Po udanej Doksologii: karta z jej efektem i koniec Litanii. */
async function poDoksologii(aktor, litania, r) {
  const wzmocnienia = wzmocnieniaWiary(r.sukcesy, r.poziom) + r.darmowe;
  const nakladanie = daneNakladania(aktor, litania, { razy: wzmocnienia });
  await kartaWiary(aktor, `${F("EL.Wiara.kartaDoksologii", { nazwa: aktor.name, litania: litania.name })} ${F("EL.Wiara.wzmocnienia", { ile: wzmocnienia })}`,
    [nakladanie], { obszar: obszarNaKarte(aktor, litania, wzmocnienia, nakladanie) });
  if (krokiLitanii(aktor).length) await koniecZaklecia(aktor);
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
    item: null, dalej: "wywolanie", tytul: L("EL.Wiara.wywolanie"), szybki, koszt, kontekst: { forma: "wiara", nazwa: "", grupy: ["wywolanie"], rodzajZaklecia: "" },
    podtytul: wezwania.map(k => k.nazwa).join(" › "),
    trudnosc: trudnoscWywolania(kroki)
  });
  if (!r) return null;
  await poWywolaniu(aktor);
  return r.wynik;
}

/** Po udanym Wywołaniu: karta z „Nałóż” przy każdym Wezwaniu i koniec Litanii. */
async function poWywolaniu(aktor) {
  const wezwania = wezwaniaLitanii(krokiLitanii(aktor));
  const nakladanie = wezwania.map(k => {
    const item = aktor.items.get(k.przedmiot);
    return item ? daneNakladania(aktor, item, { razy: 0 }) : null;
  });
  await kartaWiary(aktor, F("EL.Wiara.kartaWywolania", { nazwa: aktor.name, wezwania: wezwania.map(k => k.nazwa).join(", ") }), nakladanie,
    // Wezwania w podstawowej formie zastąpiłyby same mocniejsze efekty z Litanii, więc decyduje gracz.
    { samo: false });
  if (krokiLitanii(aktor).length) await koniecZaklecia(aktor);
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
    item, dalej: "nalozenieDloni", tytul: item.name, podtytul: L("EL.Wiara.nalozenieDloniPodtytul"), szybki, koszt, trudnosc: 0,
    uwagi: [trwa ? "" : L("EL.Wiara.nalozenieDloniBezLitanii")],
    kontekst: { forma: "wiara", nazwa: item.name, grupy: ["nalozenieDloni"], rodzajZaklecia: "" }
  });
  if (!r) return null;
  await poNalozeniuDloni(aktor, item, r);
  return r.wynik;
}

/** Po udanym Nałożeniu Dłoni: Litania podtrzymana i karta z leczeniem. */
async function poNalozeniuDloni(aktor, item, r) {
  if (aktor.system.magia?.inkantacja?.forma === "wiara") await aktor.update({ "system.magia.inkantacja.wTurze": true });
  const razy = razyNalozeniaDloni(r.sukcesy);
  await kartaWiary(aktor, F("EL.Wiara.kartaNalozeniaDloni", { nazwa: aktor.name, zdolnosc: item.name, sukcesy: r.sukcesy, ile: razy }),
    [daneNakladania(aktor, item, { razy })], { samo: false });
}

/** Co zrobić po udanym teście: od razu albo po Kości Heroizmu (dokonczWiare). */
const PO_UDANEJ = { modlitwa: poModlitwie, doksologia: poDoksologii, wywolanie: poWywolaniu, nalozenieDloni: poNalozeniuDloni };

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
