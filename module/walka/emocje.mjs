/**
 * Dzika Magia w Foundry (docs/MAGIA-PROJEKT.md, część 2 „Dzika Magia i Emanacje”): Skupienie, Wyładowanie,
 * Rozładowanie, Oczyszczenie i Wybuch Mocy. Zasady (Moc emocji, pasujące Emanacje, Trudność, Wzmocnienia,
 * Przesycenia, Wybuchy po Zerwaniu, limit Rozładowania) są w rules/emocje.mjs; wspólny stan Inkantacji, koszt,
 * Zerwanie i koniec zaklęcia w walka/magia.mjs.
 *
 * Przebieg: A/R przy emocji to Skupienie (test Magii bez Trudności, sukcesy dochodzą do Mocy emocji). A/R przy
 * „Wyładowanie” wybiera Emanację spośród pasujących do Mocy i robi test przeciw Trudności równej tej Mocy. Udane:
 * karta z „Nałóż” (Ile razy = Wzmocnienia), Przesycenia z przebić, wyładowane emocje wracają do 0. Porażka albo brak
 * pasującej Emanacji: Zerwanie, a karta Zerwania ma „Rzuć na Wybuch Mocy” dla każdej skupionej emocji. Zaklęcie trwa,
 * dopóki którakolwiek emocja ma Moc. A/R przy Pieśni Barda to test Magii z Występami przeciw Trudności Pieśni: udana
 * skupia Moc emocji jak Skupienie (rules/bard.mjs → piesn), a karta ma „Nałóż” z liczbą Wzmocnień.
 */
import { MAGIA, FORMY_MAGII, EMOCJE, EMOCJE_PODSTAWOWE, ZDOLNOSCI_EMOCJI, ZDOLNOSCI_BARDA, SYSTEM_ID, SKRYPTY_ATUTOW } from "../config.mjs";
import { przeprowadzTest } from "./testy.mjs";
import { wierszeZaklecia, zerwijZaklecie, koniecZaklecia, kosztInkantacji, obszarNaKarte } from "./magia.mjs";
import { zapiszInkantacje } from "./zdarzenia-magii.mjs";
import { darmoweZWierszy, zachowujeKoncentracje } from "../rules/magia-zdolnosci.mjs";
import { poInkantacji } from "../rules/magia.mjs";
import {
  mocEmocji, czySkupiona, skupienie, inneSkupione, poziomBazowy, poziomPrzypisany, poziomyPrzypisania, pasujeEmanacja,
  pasujaceEmanacje, trudnoscWyladowania, wyladowanie, wzmocnieniaEmanacji, emocjePoWyladowaniu, limitRozladowania, rozladuj,
  czyZlozona, przeciwnaSkupiona, skutekRozladowania, rozladowaniePozycji, najwiecejZPozycji
} from "../rules/emocje.mjs";
import { normalizuj } from "../rules/arkana.mjs";
import { piesn, dodajMoc, emocjePiesni, cosDoNalozenia } from "../rules/bard.mjs";
import { mocNaKoniecTury, MOC_NA_KONIEC_TURY } from "../rules/znaczniki.mjs";
import { archetypyPostaci } from "../postac/rozwoj.mjs";
import { daneNakladania } from "./efekty-czasowe.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { kompendium } from "../kompendia.mjs";
import { wykonaj, zarejestruj, uprawniony } from "../czat/socket.mjs";
import { oknoDialogu } from "../wyglad.mjs";
import { wskazaneDalejNiz, wskazaneNieObok } from "./polozenie.mjs";
import { daneObszaruKarty } from "./obszary.mjs";
import { zarejestrujPorazke, zapamietajPorazke, przywrocZaklecie, stanPrzedZerwaniem, ostatniKoniec, skonczyloSiePo } from "./heroizm-magii.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const esc = t => foundry.utils.escapeHTML(String(t ?? ""));
const wzbogac = (html, item) => foundry.applications.ux.TextEditor.implementation.enrichHTML(html ?? "", { relativeTo: item });
const nazwaEmocji = k => L(`EL.Emocje.${k}`);

/** Czy postać ma zdolność (archetypu, typu albo atut) o tej nazwie. */
export function maZdolnosc(aktor, nazwa) {
  const szukana = normalizuj(nazwa);
  return aktor.items.some(i => ["zdolnosc", "cecha"].includes(i.type) && normalizuj(i.name) === szukana);
}

/** Nazwy zdolności i atutów postaci (limit Rozładowania). */
const nazwyZdolnosci = aktor => aktor.items.filter(i => ["zdolnosc", "cecha"].includes(i.type)).map(i => i.name);

/** Inne trwające zaklęcie (Arkana, Wiara, proste), które Inkantacja Dzikiej Magii zerwie. */
function inneZaklecie(aktor) {
  const ink = aktor.system.magia?.inkantacja;
  return ink?.forma && ink.forma !== "emocje" ? (ink.nazwa || L("EL.Magia.zaklecie")) : "";
}

/** Emanacja jako dane do zasad (rules/emocje.mjs). */
const daneEmanacji = i => ({
  id: i.id, emocja: i.system.emocja, poziom: i.system.poziom, przypisanyPoziom: i.system.przypisanyPoziom,
  wymaganaMoc: i.system.wymaganaMoc
});

/**
 * Koszt Inkantacji Dzikiej Magii po rzucie: Zerwanie innego zaklęcia (gdy trwało), −1 Akcji albo Reakcji i −1
 * Koncentracji (poza Magicznymi Gestami i „Zachowaj Koncentrację”). Potem zapis Inkantacji w pamięci walki i karta
 * Ataku Okazyjnego (walka/zdarzenia-magii.mjs); `opis`: rodzaj Inkantacji i grupy zaklęcia.
 */
async function zaplac(aktor, { koszt, zachowaj = false, gesty = false, inne = "", opis = {} }) {
  if (inne) await zerwijZaklecie(aktor, "nowe");
  const s = aktor.system;
  const zmiany = { ...kosztInkantacji(s, koszt) };
  if (gesty) zmiany["system.magia.gestyGotowe"] = false;
  else if (!zachowaj) zmiany["system.magia.koncentracjaMod"] = s.magia.koncentracjaMod - MAGIA.spadekZaInkantacje;
  await aktor.update(zmiany);
  await zapiszInkantacje(aktor, { forma: "emocje", koszt, ...opis });
}

/**
 * Inkantacja, po której nic nie trwa (Skupienie bez sukcesu, nieudana Pieśń bez Mocy): Koncentracja, którą zabrało
 * `zaplac`, wraca, bo bez trwającego zaklęcia nic by jej potem nie przywróciło.
 */
function oddajKoncentracje(aktor, { zachowaj, gesty }) {
  const m = aktor.system.magia;
  if (zachowaj || gesty || m.inkantacja?.forma) return {};
  return { "system.magia.koncentracjaMod": m.koncentracjaMod + MAGIA.spadekZaInkantacje };
}

/** Stan Inkantacji po kroku Dzikiej Magii: krok dopisany do trwającego zaklęcia albo nowe zaklęcie „Dzika Magia”. */
function inkantacjaPoKroku(aktor, krok) {
  const teraz = aktor.system.magia.inkantacja;
  return poInkantacji(teraz?.forma === "emocje" ? teraz : null, { forma: "emocje", nazwa: L("EL.Emocje.dzikaMagia"), krok }).inkantacja;
}

/**
 * Skupienie (A albo R przy emocji): test Magii bez Trudności, każdy sukces to 1 punkt Mocy tej emocji. Bez
 * Mieszanki Emocji okno ostrzega, gdy inna emocja ma już Moc, a z Wykluczeniem, gdy Moc ma emocja przeciwna; rzut działa.
 * @param {Actor} aktor
 * @param {string} emocja  emocja podstawowa
 * @param {{szybki?: boolean, koszt?: "akcja"|"reakcja"}} [o]
 */
export async function skupienieMocy(aktor, emocja, { szybki = false, koszt = "akcja" } = {}) {
  if (!EMOCJE_PODSTAWOWE.includes(emocja)) return null;
  const m = aktor.system.magia;
  const inne = inneZaklecie(aktor);
  const pozostale = inneSkupione(m.emocje, emocja);
  // Wykluczenie (cecha Czarownika, skrypt `wykluczenie`): przeciwna emocja ma już Moc. Ostrzeżenie, rzut działa.
  const przeciwna = (aktor.system.skrypty ?? []).some(s => s.skrypt === "wykluczenie") ? przeciwnaSkupiona(m.emocje, emocja) : "";
  const uwagi = [
    przeciwna && F("EL.Emocje.uwagaWykluczenie", { emocja: nazwaEmocji(emocja), przeciwna: nazwaEmocji(przeciwna) }),
    inne && F("EL.Magia.uwagaZerwanie", { nazwa: inne }),
    pozostale.length && !maZdolnosc(aktor, ZDOLNOSCI_EMOCJI.mieszanka)
      && F("EL.Emocje.uwagaMieszanka", { emocje: pozostale.map(nazwaEmocji).join(", ") })
  ];
  const opcje = { zachowaj: false };
  const gesty = !!m.gestyGotowe;
  const wynik = await przeprowadzTest(aktor, {
    tytul: F("EL.Emocje.skupienieTytul", { emocja: nazwaEmocji(emocja) }),
    podtytul: L("EL.Emocje.skupienieOpis"), szybki, trudnosc: false,
    wiersze: wierszeZaklecia(aktor, { system: {} }, { kontekst: { forma: "emocje", nazwa: "", grupy: ["skupienie", emocja], rodzajZaklecia: "" } }),
    uwaga: uwagi.filter(Boolean).join(" "),
    przedRzutem: wybor => { opcje.zachowaj = zachowujeKoncentracje(wybor.wiersze); }
  });
  if (!wynik) return null;
  await zaplac(aktor, { koszt, zachowaj: opcje.zachowaj, gesty, inne, opis: { rodzaj: "skupienie", grupy: ["skupienie", emocja] } });
  const r = skupienie(aktor.system.magia.emocje, emocja, wynik.ocena.sukcesy);
  const krok = { nazwa: L("EL.Emocje.skupienie"), rodzaj: "skupienie", emocja, sukcesy: r.dodane, udany: r.dodane > 0,
    wiadomosc: wynik.message?.id ?? "" };
  const zmiany = { "system.magia.emocje": r.emocje };
  // Bez sukcesów nic się nie skupia, więc zaklęcie się nie zaczyna (trwające dostaje krok, bo była Inkantacja).
  const nieZaczete = !czySkupiona(r.emocje);
  if (!nieZaczete) zmiany["system.magia.inkantacja"] = inkantacjaPoKroku(aktor, krok);
  const oddane = nieZaczete ? oddajKoncentracje(aktor, { zachowaj: opcje.zachowaj, gesty }) : {};
  Object.assign(zmiany, oddane);
  await aktor.update(zmiany);
  await zapamietajPorazke(wynik.message, { rodzaj: "skupienie", aktor: aktor.uuid, emocja, nieZaczete,
      bezKosztu: foundry.utils.isEmpty(oddane), koniec: ostatniKoniec(aktor) });
  await naCzat(`<p>${esc(F("EL.Emocje.kartaSkupienia", { nazwa: aktor.name, emocja: nazwaEmocji(emocja), ile: r.dodane, razem: r.razem }))}</p>`, { aktor });
  return wynik;
}

/**
 * Moc dopisana po Kości Heroizmu wydanej na Skupienie albo nieudaną Pieśń. Krok tej Inkantacji musi nadal trwać i być
 * po ostatnim Wyładowaniu; gdy bez sukcesów zaklęcie się nie zaczęło (`nieZaczete`), zaczyna się teraz i kosztuje
 * Koncentrację, jeśli wtedy ją oddano (`bezKosztu`: nie). Po końcu zaklęcia Moc nie rośnie, a gracz dostaje ostrzeżenie.
 * @param {object} krok  krok z nowym wynikiem
 * @returns {Promise<boolean>}
 */
async function mocPoKosci(aktor, message, p, emocje, krok) {
  const m = aktor.system.magia;
  const ink = m.inkantacja;
  const kroki = ink?.forma === "emocje" ? ink.kroki ?? [] : [];
  const nr = kroki.findIndex(k => k.wiadomosc === message.id);
  if (nr >= 0 && !kroki.slice(nr + 1).some(k => k.rodzaj === "wyladowanie")) {
    await aktor.update({ "system.magia.emocje": emocje, "system.magia.inkantacja.kroki": kroki.map((k, i) => i === nr ? { ...k, ...krok } : k) });
    return true;
  }
  if (nr < 0 && p.nieZaczete && !skonczyloSiePo(aktor, message, p) && (!ink?.forma || ink.forma === "emocje")) {
    await aktor.update({ "system.magia.emocje": emocje, "system.magia.inkantacja": inkantacjaPoKroku(aktor, krok),
      ...(p.bezKosztu ? {} : { "system.magia.koncentracjaMod": m.koncentracjaMod - MAGIA.spadekZaInkantacje }) });
    await zapamietajPorazke(message, { ...p, nieZaczete: false });
    return true;
  }
  ui.notifications.warn(F("EL.Emocje.heroizmPoZakleciu", { nazwa: aktor.name }));
  return false;
}

/** Kość Heroizmu na Skupieniu: każdy dodatkowy sukces to punkt Mocy, także gdy Skupienie się udało. */
zarejestrujPorazke("skupienie", async (aktor, message, p, { przed, po }) => {
  const ile = Math.max(0, po.sukcesy) - Math.max(0, przed.sukcesy);
  if (ile <= 0) return null;
  const r = skupienie(aktor.system.magia.emocje, p.emocja, ile);
  const krok = { nazwa: L("EL.Emocje.skupienie"), rodzaj: "skupienie", emocja: p.emocja, sukcesy: po.sukcesy, udany: true, wiadomosc: message.id };
  if (!(await mocPoKosci(aktor, message, p, r.emocje, krok))) return null;
  return naCzat(`<p>${esc(F("EL.Emocje.kartaSkupienia", { nazwa: aktor.name, emocja: nazwaEmocji(p.emocja), ile: r.dodane, razem: r.razem }))}</p>`, { aktor });
});

/** „Radość 2 · Gniew 1”: punkty emocji (pola `skupia` i `zaWzmocnienie` Pieśni, Moc dodana przez Pieśń). */
const napisPunktow = punkty => EMOCJE_PODSTAWOWE.filter(k => (punkty?.[k] ?? 0) > 0).map(k => `${nazwaEmocji(k)} ${punkty[k]}`).join(" · ");

/**
 * Pieśń Barda (A albo R przy Pieśni): test Magii z Występami zamiast umiejętności magii, przeciw Trudności Pieśni
 * (pytanie 28 do autora). Ciągłość Pieśni dodaje kości, gdy poprzednia Inkantacja była tą samą Pieśnią; Mistrzostwo
 * Pieśni dodaje darmowe Wzmocnienia. Udana: Moc emocji rośnie o `skupia` i `zaWzmocnienie` za każde Wzmocnienie
 * (przebicie), karta z „Nałóż” (Ile razy = Wzmocnienia). Nieudana nic nie skupia i nie wywołuje Wybuchu Mocy.
 * @param {Actor} aktor
 * @param {Item} item  Pieśń
 * @param {{szybki?: boolean, koszt?: "akcja"|"reakcja"}} [o]
 */
export async function inkantujPiesn(aktor, item, { szybki = false, koszt = "akcja" } = {}) {
  if (item?.type !== "piesn") return null;
  const m = aktor.system.magia;
  const z = item.system;
  const inne = inneZaklecie(aktor);
  const ostatni = m.inkantacja?.forma === "emocje" ? m.inkantacja.kroki?.at(-1) : null;
  const wiersze = wierszeZaklecia(aktor, item, { umiejetnosc: "wystepy", kontekst: { forma: "emocje", nazwa: item.name, grupy: ["piesn"], rodzajZaklecia: "" } });
  // Ciągłość Pieśni (Bard 6): zaznaczona sama, gdy poprzednia Inkantacja była tą samą Pieśnią; poza tym do zaznaczenia.
  if (maZdolnosc(aktor, ZDOLNOSCI_BARDA.ciagloscPiesni)) {
    wiersze.push({ etykieta: ZDOLNOSCI_BARDA.ciagloscPiesni, wartosc: MAGIA.bard.ciagloscPiesni,
      aktywne: ostatni?.rodzaj === "piesn" && ostatni.przedmiot === item.id, opis: L("EL.Piesn.ciagloscOpis") });
  }
  // Mistrzostwo Pieśni po nazwie zdolności; darmowe Wzmocnienia z efektów `inkantacja: wzmocnienie` dochodzą w oknie.
  const mistrzostwo = maZdolnosc(aktor, ZDOLNOSCI_BARDA.mistrzostwoPiesni) ? MAGIA.bard.mistrzostwoPiesni : 0;
  const opcje = { zachowaj: false, darmowe: 0 };
  const gesty = !!m.gestyGotowe;
  const opis = [await wzbogac(z.opis, item)];
  const adnotacje = m.adnotacje?.trim();
  if (adnotacje) opis.push(`<p><em>${esc(adnotacje)}</em></p>`);
  const wynik = await przeprowadzTest(aktor, {
    tytul: F("EL.Piesn.tytul", { nazwa: item.name }), szybki,
    podtytul: [L("EL.Umiejetnosc.wystepy"), napisPunktow(z.skupia)].filter(Boolean).join(" · "),
    wiersze,
    uwaga: inne ? F("EL.Magia.uwagaZerwanie", { nazwa: inne }) : "",
    domyslnaTrudnosc: z.trudnosc,
    przedRzutem: wybor => { opcje.zachowaj = zachowujeKoncentracje(wybor.wiersze); opcje.darmowe = darmoweZWierszy(wybor.wiersze); },
    dodatki: { img: item.img, opis: opis.join("") }
  });
  if (!wynik) return null;
  await zaplac(aktor, { koszt, zachowaj: opcje.zachowaj, gesty, inne, opis: { rodzaj: "piesn", grupy: ["piesn"] } });
  const { sukcesy, trudnosc: wymagana } = wynik.ocena;
  const darmowe = mistrzostwo + opcje.darmowe;
  const r = piesn(sukcesy, wymagana, z, { darmowe });
  const krok = { przedmiot: item.id, nazwa: item.name, rodzaj: "piesn", wzmocnienia: r.wzmocnienia, sukcesy, trudnosc: wymagana,
    udany: r.udana, wiadomosc: wynik.message?.id ?? "" };
  const emocje = dodajMoc(aktor.system.magia.emocje, r.punkty);
  const zmiany = { "system.magia.emocje": emocje };
  // Jak przy Skupieniu: nieudana Pieśń nie zaczyna zaklęcia, a trwające dostaje krok, bo była Inkantacja.
  const nieZaczete = !czySkupiona(emocje);
  if (!nieZaczete) zmiany["system.magia.inkantacja"] = inkantacjaPoKroku(aktor, krok);
  const oddane = nieZaczete ? oddajKoncentracje(aktor, { zachowaj: opcje.zachowaj, gesty }) : {};
  Object.assign(zmiany, oddane);
  await aktor.update(zmiany);
  if (!r.udana) {
    await zapamietajPorazke(wynik.message, { rodzaj: "piesn", aktor: aktor.uuid, przedmiot: item.id, darmowe, mistrzostwo, nieZaczete,
      bezKosztu: foundry.utils.isEmpty(oddane), koniec: ostatniKoniec(aktor) });
    await naCzat(`<p>${esc(F("EL.Piesn.kartaNieudanej", { nazwa: aktor.name, piesn: item.name }))}</p>`, { aktor });
    return wynik;
  }
  await poPiesni(aktor, item, r, emocje, mistrzostwo);
  return wynik;
}

/** Kość Heroizmu zmieniła nieudaną Pieśń w udaną: Moc i karta jak po udanym teście. */
zarejestrujPorazke("piesn", async (aktor, message, p, { przed, po }) => {
  const item = aktor.items.get(p.przedmiot);
  if (!item) return null;
  const wynik = o => piesn(o.sukcesy, o.trudnosc, item.system, { darmowe: p.darmowe });
  const r = wynik(po);
  if (wynik(przed).udana || !r.udana) return null;
  const emocje = dodajMoc(aktor.system.magia.emocje, r.punkty);
  const krok = { przedmiot: item.id, nazwa: item.name, rodzaj: "piesn", wzmocnienia: r.wzmocnienia, sukcesy: po.sukcesy, trudnosc: po.trudnosc,
    udany: true, wiadomosc: message.id };
  return await mocPoKosci(aktor, message, p, emocje, krok) ? poPiesni(aktor, item, r, emocje, p.mistrzostwo) : null;
});

/** Po udanej Pieśni: karta z Mocą, „Nałóż” i obszarem. */
async function poPiesni(aktor, item, r, emocje, mistrzostwo) {
  const z = item.system;
  const dodane = emocjePiesni(z).filter(k => r.punkty[k] > 0)
    .map(k => F("EL.Piesn.emocjaRazem", { emocja: nazwaEmocji(k), ile: r.punkty[k], razem: emocje[k] })).join(", ");
  const tekst = [`<p>${esc(F("EL.Piesn.karta", { nazwa: aktor.name, piesn: item.name, wzmocnienia: r.wzmocnienia, moc: dodane }))}</p>`];
  if (mistrzostwo) tekst.push(`<p><em>${esc(F("EL.Piesn.mistrzostwo", { ile: mistrzostwo }))}</em></p>`);
  const nakladanie = cosDoNalozenia(z.czasowy, r.wzmocnienia) ? daneNakladania(aktor, item, { razy: r.wzmocnienia }) : null;
  const obszar = obszarNaKarte(aktor, item, r.wzmocnienia, nakladanie);
  // `uzycie`: przy ustawieniu „System nakłada sam” efekt trafia na zaznaczone cele bez klikania, jak przy Wyładowaniu.
  return naCzat(tekst.join(""), { aktor, nakladanie: nakladanie ? [{ ...nakladanie, uzycie: true }] : null, flagi: obszar ? { obszar } : {} });
}

/** Okno wyboru Emanacji, gdy pasuje kilka. */
async function wybierzEmanacje(aktor, lista) {
  if (lista.length === 1) return lista[0];
  const opcje = lista.map(i => `<option value="${i.id}">${esc(i.name)} (${esc(nazwaEmocji(i.system.emocja))}, ${esc(L("EL.Zaklecie.poziom"))} ${i.system.poziom})</option>`).join("");
  const id = await foundry.applications.api.DialogV2.wait(oknoDialogu({
    window: { title: L("EL.Emocje.wybierzEmanacje") },
    content: `<label>${esc(L("TYPES.Item.emanacja"))} <select name="emanacja">${opcje}</select></label>`,
    buttons: [{ action: "ok", label: L("EL.Emocje.wyladowanie"), default: true, callback: (ev, b) => b.form?.elements.emanacja?.value ?? null }],
    rejectClose: false
  }));
  return id ? aktor.items.get(id) ?? null : null;
}

/**
 * Wyładowanie (A albo R): wybór Emanacji spośród pasujących do Mocy, test przeciw Trudności równej tej Mocy. Udane:
 * karta z „Nałóż” (Wzmocnienia z przypisanego poziomu), Przesycenia, wyładowane emocje wracają do 0, a gdy żadna
 * emocja nie ma już Mocy, zaklęcie się kończy. Porażka albo brak pasującej Emanacji: Zerwanie z Wybuchem Mocy.
 * @param {Actor} aktor
 * @param {{szybki?: boolean, koszt?: "akcja"|"reakcja"}} [o]
 */
export async function wyladowanieMocy(aktor, { szybki = false, koszt = "akcja" } = {}) {
  const m = aktor.system.magia;
  if (!czySkupiona(m.emocje)) { ui.notifications.warn(L("EL.Emocje.brakMocy")); return null; }
  const emanacje = aktor.items.filter(i => i.type === "emanacja");
  const pasujace = emanacje.filter(i => pasujeEmanacja(m.emocje, daneEmanacji(i)));
  if (!pasujace.length) {
    // „Gdy do poziomu skupionej mocy nie ma dopasowanej żadnej Emanacji … następuje Wybuch Mocy.”
    const ok = await foundry.applications.api.DialogV2.confirm(oknoDialogu({
      window: { title: L("EL.Emocje.wyladowanie") }, content: `<p>${esc(L("EL.Emocje.brakEmanacji"))}</p>`, rejectClose: false
    }));
    if (!ok) return null;
    await aktor.update(kosztInkantacji(aktor.system, koszt));
    await zapiszInkantacje(aktor, { forma: "emocje", rodzaj: "wyladowanie", koszt });
    await zerwijZaklecie(aktor, "brakEmanacji", { forma: "emocje" });
    return null;
  }
  const item = await wybierzEmanacje(aktor, pasujace);
  if (!item) return null;
  const z = item.system;
  const trudnosc = trudnoscWyladowania(m.emocje, daneEmanacji(item));
  const inne = inneZaklecie(aktor);
  const opcje = { zachowaj: false, darmowe: 0 };
  const gesty = !!m.gestyGotowe;
  const opis = [await wzbogac(z.opis, item)];
  const adnotacje = m.adnotacje?.trim();
  if (adnotacje) opis.push(`<p><em>${esc(adnotacje)}</em></p>`);
  // Zawężenie efektów: „wyladowanie”, emocja Emanacji i jej składniki (złożona), rodzaj zaklęcia, nazwa.
  const kontekst = { forma: "emocje", nazwa: item.name, rodzajZaklecia: z.rodzajZaklecia ?? "",
    grupy: ["wyladowanie", z.emocja, ...(EMOCJE[z.emocja]?.z ?? [])].filter(Boolean) };
  const wynik = await przeprowadzTest(aktor, {
    tytul: F("EL.Emocje.wyladowanieTytul", { nazwa: item.name }), szybki,
    podtytul: [nazwaEmocji(z.emocja), `${L("EL.Zaklecie.poziom")} ${poziomPrzypisany(z)}`].join(" · "),
    // Radosna Ofiara (Mnich): po Ofiarowaniu gracz może zaznaczyć, że Wyładowanie dotyczy tylko sojuszników.
    wiersze: [...wierszeZaklecia(aktor, item, { kontekst }), ...(maZdolnosc(aktor, ZDOLNOSCI_EMOCJI.radosnaOfiara)
      ? [{ etykieta: ZDOLNOSCI_EMOCJI.radosnaOfiara, wartosc: 0, bezLiczby: true, aktywne: false, bezWarunku: true, tylkoSojusznicy: true, opis: L("EL.Emocje.radosnaOfiaraOpis") }] : [])],
    uwaga: inne ? F("EL.Magia.uwagaZerwanie", { nazwa: inne }) : "",
    domyslnaTrudnosc: trudnosc,
    przedRzutem: wybor => {
      opcje.zachowaj = zachowujeKoncentracje(wybor.wiersze); opcje.darmowe = darmoweZWierszy(wybor.wiersze);
      opcje.tylkoSojusznicy = wybor.wiersze.some(w => w.tylkoSojusznicy && w.aktywne);
    },
    dodatki: { img: item.img, opis: opis.join("") }
  });
  if (!wynik) return null;
  await zaplac(aktor, { koszt, zachowaj: opcje.zachowaj, gesty, inne,
    opis: { rodzaj: "wyladowanie", grupy: kontekst.grupy, rodzajZaklecia: kontekst.rodzajZaklecia } });
  const { sukcesy, trudnosc: wymagana } = wynik.ocena;
  const r = wyladowanie({ sukcesy, trudnosc: wymagana, emanacja: item });
  if (!r.udane) {
    const przed = { ...stanPrzedZerwaniem(aktor), emocje: { ...mocEmocji(aktor.system.magia.emocje) } };
    const zerwanie = await zerwijZaklecie(aktor, "nieudana", { forma: "emocje", emanacja: { emocja: z.emocja }, zwrot: wynik.message?.id ?? "" });
    await zapamietajPorazke(wynik.message, { rodzaj: "wyladowanie", aktor: aktor.uuid, przedmiot: item.id, darmowe: opcje.darmowe,
      tylkoSojusznicy: !!opcje.tylkoSojusznicy, zerwanie: zerwanie?.id ?? "", konczy: !czySkupiona(emocjePoWyladowaniu(przed.emocje, z)), ...przed });
    return wynik;
  }
  await poWyladowaniu(aktor, item, r, { ...opcje, sukcesy, trudnosc: wymagana, wiadomosc: wynik.message?.id ?? "" });
  return wynik;
}

/** Kość Heroizmu zmieniła nieudane Wyładowanie w udane: zaklęcie i Moc wracają, a Emanacja działa jak po udanym teście. */
zarejestrujPorazke("wyladowanie", async (aktor, message, p, { przed, po }) => {
  const item = aktor.items.get(p.przedmiot);
  if (!item) return null;
  const wynik = o => wyladowanie({ sukcesy: o.sukcesy, trudnosc: o.trudnosc, emanacja: item });
  const r = wynik(po);
  if (wynik(przed).udane || !r.udane) return null;
  if (!(await przywrocZaklecie(aktor, message, p, "EL.Magia.heroizmUdana"))) return null;
  return poWyladowaniu(aktor, item, r, { darmowe: p.darmowe, tylkoSojusznicy: p.tylkoSojusznicy, sukcesy: po.sukcesy, trudnosc: po.trudnosc, wiadomosc: message.id });
});

/**
 * Po udanym Wyładowaniu: wyładowane emocje do 0, karta z „Nałóż” i obszarem, a bez Mocy koniec zaklęcia.
 * @param {{udane: boolean, przesycenia: number}} r
 */
async function poWyladowaniu(aktor, item, r, { darmowe, tylkoSojusznicy, sukcesy, trudnosc, wiadomosc }) {
  const z = item.system;
  const wz = wzmocnieniaEmanacji(z, r.przesycenia);
  // Darmowe Wzmocnienia z atutów i zdolności (efekt `inkantacja: wzmocnienie`) dochodzą do Wzmocnień Emanacji.
  wz.wzmocnienia += darmowe;
  const emocje = emocjePoWyladowaniu(aktor.system.magia.emocje, z);
  const krok = { przedmiot: item.id, nazwa: item.name, rodzaj: "wyladowanie", emocja: z.emocja, wzmocnienia: wz.wzmocnienia,
    sukcesy, trudnosc, udany: true, wiadomosc };
  await aktor.update({ "system.magia.emocje": emocje, "system.magia.inkantacja": inkantacjaPoKroku(aktor, krok) });

  const tekst = [`<p>${esc(F("EL.Emocje.kartaWyladowania", { nazwa: aktor.name, emanacja: item.name, wzmocnienia: wz.wzmocnienia, przesycenia: r.przesycenia }))}</p>`];
  if (wz.mozliwe > 0 && maZdolnosc(aktor, ZDOLNOSCI_EMOCJI.dzikaEmanacja)) {
    tekst.push(`<p><em>${esc(F("EL.Emocje.dzikaEmanacja", { co: MAGIA.emocje.przesyceniaNaWzmocnienie, ile: wz.mozliwe }))}</em></p>`);
  }
  // Rosnąca część efektu mnoży się przez Wzmocnienia, a przy `razyZ: przesycenia` przez Przesycenia (Żywa Woda).
  const nakladanie0 = daneNakladania(aktor, item, { razy: z.razyZ === "przesycenia" ? r.przesycenia : wz.wzmocnienia });
  // Dźwięk Emocji (Bard): cele obok Barda dostają jedno Wzmocnienie więcej; Radosna Ofiara: tylko sojusznicy. Efekt, który
  // rośnie z Przesyceń (Żywa Woda), od Wzmocnienia nie rośnie, więc bez tej premii.
  const nakladanie = nakladanie0 ? { ...nakladanie0,
    ...(maZdolnosc(aktor, ZDOLNOSCI_BARDA.dzwiekEmocji) && z.razyZ !== "przesycenia" ? { wzmocnienieSasiadow: ZDOLNOSCI_BARDA.dzwiekEmocji } : {}),
    ...(tylkoSojusznicy ? { tylkoSojusznicy: true } : {}) } : null;
  if (!nakladanie) tekst.push(`<p><em>${esc(L("EL.Wiara.bezEfektu"))}</em></p>`);
  const obszar = obszarNaKarte(aktor, item, wz.wzmocnienia, nakladanie, r.przesycenia);
  // `uzycie`: przy ustawieniu „System nakłada sam” efekt trafia na zaznaczone cele bez klikania, jak w Wierze. Bez tego
  // znacznika zostaje efekt, który działa dopiero później (`obszar.czeka`: Senność po reakcji postaci).
  await naCzat(tekst.join(""), { aktor, nakladanie: nakladanie ? [{ ...nakladanie, ...(item.system.obszar?.czeka ? {} : { uzycie: true }) }] : null, flagi: obszar ? { obszar } : {} });
  if (!czySkupiona(emocje)) await koniecZaklecia(aktor);
}

/** Okno wyboru emocji ze skupioną Mocą i (przy Rozładowaniu) liczby punktów. */
async function wybierzEmocje(aktor, { tytul, limit = 0 }) {
  const m = mocEmocji(aktor.system.magia.emocje);
  const skupione = EMOCJE_PODSTAWOWE.filter(k => m[k] > 0);
  if (!skupione.length) { ui.notifications.warn(L("EL.Emocje.brakMocy")); return null; }
  const opcje = skupione.map(k => `<option value="${k}">${esc(nazwaEmocji(k))} (${m[k]})</option>`).join("");
  const ile = limit ? `<label>${esc(F("EL.Emocje.ilePunktow", { limit }))} <input type="number" name="ile" min="1" max="${limit}" value="${limit}"></label>` : "";
  return foundry.applications.api.DialogV2.wait(oknoDialogu({
    window: { title: tytul },
    content: `<label>${esc(L("EL.Emocje.emocja"))} <select name="emocja">${opcje}</select></label>${ile}`,
    buttons: [{ action: "ok", label: tytul, default: true,
      callback: (ev, b) => ({ emocja: b.form?.elements.emocja?.value, ile: Number(b.form?.elements.ile?.value) || 0 }) }],
    rejectClose: false
  }));
}

/** Zasięg Rozładowania Radości w metrach: zwykły i z Duchowym wsparciem (Mnich, poziom 7). */
export const ZASIEG_RADOSCI = { zwykly: 3, wsparcie: 10 };

/**
 * Rozładowanie (reakcja Czarownika 1): zdejmuje do limitu punktów Mocy jednej emocji, a karta podaje efekt tej emocji
 * (Gniew obrażenia Ogłuszające, Strach kości Obrony, Radość ruch, Smutek Unieruchomienie). Gniew, Strach i Smutek mają
 * „Nałóż”, a Gniew, jako atak obszarowy, także „Połóż obszar” i „Odskok” (walka/odskok.mjs). Ruch Radości robi gracz.
 * @param {Actor} aktor
 */
export async function rozladowanieMocy(aktor, { wylaczenie = "" } = {}) {
  const limit = limitRozladowania(nazwyZdolnosci(aktor), aktor.system.atuty ?? []);
  const wybor = await wybierzEmocje(aktor, { tytul: L("EL.Emocje.rozladowanie"), limit });
  if (!wybor?.emocja) return null;
  const r = rozladuj(aktor.system.magia.emocje, wybor.emocja, wybor.ile, limit);
  if (!r.zdjete) return null;
  await aktor.update({ "system.magia.emocje": r.emocje, ...kosztInkantacji(aktor.system, "reakcja") });
  // Wyłączenie (atut): za każdy rozładowany punkt jedna postać wyłączona z Wyładowania zamiast skutku Rozładowania.
  // Radość: wskazana postać w zasięgu 3 m, z Duchowym wsparciem (Mnich, skrypt `duchoweWsparcie`) 10 m (śledzi, nie blokuje).
  const wsparcie = wybor.emocja === "radosc" ? (aktor.system.skrypty ?? []).find(s => s.skrypt === "duchoweWsparcie") : null;
  if (wybor.emocja === "radosc" && !wylaczenie) ostrzezZasiegRadosci(aktor, wsparcie);
  const skutek = wylaczenie ? F("EL.Znacznik.wylaczenie", { zrodlo: wylaczenie, ile: r.zdjete })
    : [F(`EL.Emocje.skutekRozladowania.${wybor.emocja}`, { ile: r.zdjete, obrazenia: 2 * r.zdjete }),
      wsparcie ? F("EL.Emocje.duchoweWsparcie", { zrodlo: wsparcie.zrodlo, zasieg: ZASIEG_RADOSCI.wsparcie }) : ""].filter(Boolean).join(" ");
  await naCzat(`<p>${esc(F("EL.Emocje.kartaRozladowania", { nazwa: aktor.name, emocja: nazwaEmocji(wybor.emocja), ile: r.zdjete }))}</p>`
    + `<p>${esc(skutek)}</p>`, { aktor, ...(wylaczenie ? {} : przyciskiRozladowania(aktor, wybor.emocja, r.zdjete)) });
  if (!czySkupiona(r.emocje) && aktor.system.magia.inkantacja?.forma === "emocje") await koniecZaklecia(aktor);
  return r;
}

/** Ikony efektów Rozładowania na karcie celu. */
const IKONY_ROZLADOWANIA = { gniew: "icons/svg/daze.svg", smutek: "icons/svg/trap.svg", strach: "icons/svg/shield.svg" };
/** Zasięg Rozładowania Smutku i Potężnej Erupcji (Dziki Mag 8) w metrach. */
const ZASIEG_SMUTKU = 3, ZASIEG_POTEZNEJ_ERUPCJI = 2;

/**
 * „Nałóż” i obszar karty Rozładowania: Gniew i Smutek na wskazanych, Strach na samej postaci (z Erupcją Mocy także na
 * wskazanych). Gniew nie ma znacznika `uzycie`: także przy ustawieniu „System nakłada sam” obrażenia czekają na
 * kliknięcie, żeby cel zdążył odskoczyć. Cel poza zasięgiem dostaje samo ostrzeżenie (śledzi, nie blokuje).
 */
function przyciskiRozladowania(aktor, emocja, ile) {
  const skutek = skutekRozladowania(emocja, ile);
  if (!skutek) return {};
  const wskazani = [...game.user.targets].filter(t => t.actor && t.actor !== aktor).map(t => ({ aktor: t.actor.uuid, nazwa: t.name }));
  const potezna = maZdolnosc(aktor, ZDOLNOSCI_EMOCJI.poteznaErupcja), erupcja = potezna || maZdolnosc(aktor, ZDOLNOSCI_EMOCJI.erupcja);
  const cele = emocja === "strach" ? [{ aktor: aktor.uuid, nazwa: aktor.name }, ...(erupcja ? wskazani : [])] : wskazani;
  const nazwa = F("EL.Emocje.nazwaRozladowania", { emocja: nazwaEmocji(emocja) });
  const d = { nazwa, img: IKONY_ROZLADOWANIA[emocja], klucz: `rozladowanie:${emocja}:${aktor.uuid}`, aktor: aktor.uuid, zrodlo: `${aktor.name}: ${nazwa}`,
    liczy: skutek.koniec === "turaBiezaca" ? "" : aktor.uuid, coIle: 1, ...skutek, cele };
  if (emocja !== "gniew") {
    const dalej = emocja === "smutek" ? wskazaneDalejNiz(aktor, ZASIEG_SMUTKU) : [];
    if (dalej.length) ui.notifications.warn(F("EL.Emocje.smutekPozaZasiegiem", { zasieg: ZASIEG_SMUTKU, cele: dalej.join(", ") }));
    return { nakladanie: { ...d, uzycie: true } };
  }
  const dalej = potezna ? wskazaneDalejNiz(aktor, ZASIEG_POTEZNEJ_ERUPCJI) : wskazaneNieObok(aktor);
  if (dalej.length) ui.notifications.warn(F(potezna ? "EL.Emocje.gniewPozaErupcja" : "EL.Emocje.gniewNieObok", { zasieg: ZASIEG_POTEZNEJ_ERUPCJI, cele: dalej.join(", ") }));
  return { nakladanie: d, flagi: { odskok: { pomin: aktor.uuid, cele },
    obszar: daneObszaruKarty(aktor, { rodzaj: "zaklecieKolo", nazwa, zrodlo: d.zrodlo, nakladanie: d, metry: 0 }) } };
}

/** Ostrzeżenie, gdy wskazana postać stoi poza zasięgiem Rozładowania Radości (3 m, z Duchowym wsparciem 10 m). */
function ostrzezZasiegRadosci(aktor, wsparcie) {
  const zasieg = wsparcie ? ZASIEG_RADOSCI.wsparcie : ZASIEG_RADOSCI.zwykly;
  const dalej = wskazaneDalejNiz(aktor, zasieg);
  if (dalej.length) ui.notifications.warn(F("EL.Emocje.radoscPozaZasiegiem", { zasieg, cele: dalej.join(", ") }));
}

/**
 * Rozładowanie z pozycji listy akcji (skrypt zdolności z polem `rozladowanie`, config.SKRYPTY_ATUTOW: Radosna Pomoc,
 * Oczyszczenie i Uzdrowienie Mnicha). Stała liczba punktów schodzi bez okna; przy za małej Mocy ostrzeżenie, a pozycja
 * działa dalej (śledzi, nie blokuje). `ile: 0`: okno z liczbą punktów (najwyżej limit Rozładowania i Moc emocji), a
 * zdjęte punkty idą do „Ile razy” na karcie zdolności. Reakcję płaci pozycja listy, nie ta funkcja.
 * @returns {Promise<{dopisek?: string, razy?: number}|null>}  null: okno zamknięte; pusty obiekt: pozycja bez skryptu
 */
export async function rozladowanieZPozycji(aktor, item) {
  const s = SKRYPTY_ATUTOW[item?.system?.skrypt]?.rozladowanie;
  if (!s || !aktor.system.magia?.emocje) return {};
  const emocje = aktor.system.magia.emocje;
  const limit = limitRozladowania(nazwyZdolnosci(aktor), aktor.system.atuty ?? []);
  let wybrane = 0;
  if (!(s.ile > 0)) {
    const najwiecej = najwiecejZPozycji(emocje, s.emocja, limit);
    if (najwiecej > 0) {
      const odp = await foundry.applications.api.DialogV2.wait(oknoDialogu({
        window: { title: item.name },
        content: `<label>${esc(F("EL.Emocje.ilePunktowEmocji", { emocja: nazwaEmocji(s.emocja), limit: najwiecej }))} <input type="number" name="ile" min="1" max="${najwiecej}" value="${najwiecej}"></label>`,
        buttons: [{ action: "ok", label: L("EL.Emocje.rozladowanie"), default: true,
          callback: (ev, b) => Number(b.form?.elements.ile?.value) || 0 }],
        rejectClose: false
      }));
      if (!odp) return null;
      wybrane = odp;
    }
  }
  const r = rozladowaniePozycji(emocje, s, { wybrane, limit });
  if (r.brakuje > 0 || (!(s.ile > 0) && !r.zdjete)) {
    ui.notifications.warn(F("EL.Emocje.zaMaloMocy", { zrodlo: item.name, emocja: nazwaEmocji(s.emocja), ile: s.ile > 0 ? s.ile : 1 }));
  }
  if (r.zdjete) await aktor.update({ "system.magia.emocje": r.emocje });
  if (s.emocja === "radosc") ostrzezZasiegRadosci(aktor, (aktor.system.skrypty ?? []).find(x => x.skrypt === "duchoweWsparcie"));
  if (r.zdjete && !czySkupiona(r.emocje) && aktor.system.magia.inkantacja?.forma === "emocje") await koniecZaklecia(aktor);
  return { dopisek: F("EL.Emocje.rozladowanieZPozycji", { emocja: nazwaEmocji(s.emocja), ile: r.zdjete, zostalo: mocEmocji(r.emocje)[s.emocja] ?? 0 }),
    ...(s.ile > 0 ? {} : { razy: r.zdjete }) };
}

/**
 * Oczyszczenie (reakcja Czarownika 5): Moc wybranej emocji wraca do 0 bez Wybuchu.
 * @param {Actor} aktor
 */
export async function oczyszczenie(aktor) {
  const wybor = await wybierzEmocje(aktor, { tytul: L("EL.Emocje.oczyszczenie") });
  if (!wybor?.emocja) return null;
  const emocje = { ...mocEmocji(aktor.system.magia.emocje), [wybor.emocja]: 0 };
  await aktor.update({ "system.magia.emocje": emocje, ...kosztInkantacji(aktor.system, "reakcja") });
  await naCzat(`<p>${esc(F("EL.Emocje.kartaOczyszczenia", { nazwa: aktor.name, emocja: nazwaEmocji(wybor.emocja) }))}</p>`, { aktor });
  if (!czySkupiona(emocje) && aktor.system.magia.inkantacja?.forma === "emocje") await koniecZaklecia(aktor);
  return emocje;
}

/** Tabela Wybuchu Mocy emocji z kompendium „tabele” (flaga `emocja`); null, gdy jej nie ma. */
async function tabelaWybuchu(emocja) {
  const pack = kompendium("tabele");
  if (!pack) return null;
  const pole = `flags.${SYSTEM_ID}.emocja`;
  const indeks = await pack.getIndex({ fields: [pole] });
  const wpis = indeks.find(e => foundry.utils.getProperty(e, pole) === emocja);
  return wpis ? pack.getDocument(wpis._id) : null;
}

/**
 * Rzut na Wybuch Mocy: losowanie z tabeli emocji (1k6), Skumulowana Moc w opisie karty. Z Kontrolowanym Wybuchem
 * (Czarownik 10) dwa losowania, a gracz wybiera jedno. Bez kompendium z tabelami: sam rzut 1k6.
 * @param {Actor} aktor
 * @param {string} emocja  emocja podstawowa (tabela)
 * @param {number} moc     Skumulowana Moc
 */
export async function rzutWybuchu(aktor, emocja, moc) {
  const tabela = await tabelaWybuchu(emocja);
  const kontrolowany = maZdolnosc(aktor, ZDOLNOSCI_EMOCJI.kontrolowanyWybuch);
  const ile = kontrolowany ? 2 : 1;
  const speaker = ChatMessage.getSpeaker({ actor: aktor });
  for (let i = 1; i <= ile; i++) {
    const flavor = [F("EL.Emocje.wybuchOpis", { emocja: nazwaEmocji(emocja), moc }),
      kontrolowany ? F("EL.Emocje.kontrolowanyWybuch", { numer: i }) : ""].filter(Boolean).join(" ");
    if (tabela) {
      const { roll, results } = await tabela.roll();
      await tabela.toMessage(results, { roll, messageData: { speaker, flavor } });
    } else {
      const roll = await new Roll("1d6").evaluate();
      await roll.toMessage({ speaker, flavor: `${flavor} ${L("EL.Emocje.brakTabeli")}` });
    }
  }
}

/**
 * „Wybuch Mocy” w sekcji: ręczny rzut na tabelę (np. gdy MG zerwał zaklęcie poza systemem). Okno pyta o emocję
 * i Skumulowaną Moc (domyślnie emocja z największą Mocą).
 */
export async function wybuchReczny(aktor) {
  const m = mocEmocji(aktor.system.magia?.emocje);
  const najwieksza = EMOCJE_PODSTAWOWE.reduce((a, k) => (m[k] > m[a] ? k : a), EMOCJE_PODSTAWOWE[0]);
  const opcje = EMOCJE_PODSTAWOWE.map(k => `<option value="${k}"${k === najwieksza ? " selected" : ""}>${esc(nazwaEmocji(k))}</option>`).join("");
  const wybor = await foundry.applications.api.DialogV2.wait(oknoDialogu({
    window: { title: L("EL.Emocje.wybuch") },
    content: `<label>${esc(L("EL.Emocje.emocja"))} <select name="emocja">${opcje}</select></label>`
      + `<label>${esc(L("EL.Emocje.skumulowanaMoc"))} <input type="number" name="moc" min="0" value="${m[najwieksza]}"></label>`,
    buttons: [{ action: "ok", label: L("EL.Emocje.rzucWybuch"), default: true,
      callback: (ev, b) => ({ emocja: b.form?.elements.emocja?.value, moc: Number(b.form?.elements.moc?.value) || 0 }) }],
    rejectClose: false
  }));
  if (!wybor?.emocja) return null;
  return rzutWybuchu(aktor, wybor.emocja, wybor.moc);
}

/**
 * Moc dopisana po zdarzeniu (Empatyczne Skupienie, Spokojne Skupienie, Wolność od Emocji, Nieustająca Radość):
 * `ile` punktów emocji `emocja` i wiersz w czacie. Gdy zaklęcie Dzikiej Magii nie trwało, zaczyna się, tak jak po
 * Skupieniu. Bez Mieszanki Emocji czat ostrzega, gdy inna emocja ma już Moc (śledzi, nie blokuje).
 * @param {Actor} aktor
 * @param {string} emocja  emocja podstawowa
 * @param {number} ile
 * @param {string} zrodlo  nazwa atutu albo zdolności
 */
export async function dodajMocZdarzenia(aktor, emocja, ile, zrodlo) {
  if (!EMOCJE_PODSTAWOWE.includes(emocja) || !(ile > 0) || !aktor?.system?.magia?.emocje) return;
  const m = aktor.system.magia;
  const pozostale = inneSkupione(m.emocje, emocja);
  const r = skupienie(m.emocje, emocja, ile);
  const krok = { nazwa: zrodlo, rodzaj: "skupienie", emocja, sukcesy: r.dodane, udany: r.dodane > 0, wiadomosc: "" };
  await aktor.update({ "system.magia.emocje": r.emocje, "system.magia.inkantacja": inkantacjaPoKroku(aktor, krok) });
  const uwaga = pozostale.length && !maZdolnosc(aktor, ZDOLNOSCI_EMOCJI.mieszanka)
    ? ` ${F("EL.Emocje.uwagaMieszanka", { emocje: pozostale.map(nazwaEmocji).join(", ") })}` : "";
  await naCzat(`<p>${esc(F("EL.Znacznik.mocCzat", { nazwa: aktor.name, zrodlo, emocja: nazwaEmocji(emocja), ile: r.dodane, razem: r.razem }) + uwaga)}</p>`, { aktor });
}

/** Nazwy atutów i zdolności postaci (Empatyczne Skupienie, Spokojne Skupienie…). */
export const nazwyAtutow = aktor => [...(aktor?.items ?? [])].filter(i => ["zdolnosc", "cecha"].includes(i.type)).map(i => i.name);

/**
 * Koniec tury (walka/walka.mjs): Spokojne Skupienie albo Wolność od Emocji dopisują 2 punkty Mocy emocji wybranej
 * w sekcji Dzika Magia (pole `wybory.emocjaSpokoju`), gdy postać nie ma skupionej emocji i w tej turze nie wykonała
 * Skupienia (Wolność: Wyładowania). Bez wyboru czat przypomina, żeby emocję wybrać na karcie.
 */
export async function mocNaKoniecTuryPostaci(aktor) {
  const m = aktor.system?.magia;
  if (!m?.emocje || !aktor.licznikZdarzen) return;
  const atuty = nazwyAtutow(aktor).filter(n => MOC_NA_KONIEC_TURY[n]);
  if (!atuty.length) return;
  const licznik = aktor.licznikZdarzen();
  const w = mocNaKoniecTury({ atuty, skupiona: czySkupiona(m.emocje), licznik: z => licznik(z, "tura"), wybor: aktor.system.wybory?.emocjaSpokoju ?? "" });
  if (!w) return;
  if (!w.emocja) return naCzat(`<p>${esc(F("EL.Znacznik.mocBezWyboru", { nazwa: aktor.name, zrodlo: w.zrodlo, ile: w.ile }))}</p>`, { aktor });
  await dodajMocZdarzenia(aktor, w.emocja, w.ile, w.zrodlo);
}

export function zarejestrujEmocje() {
  // Moc po zdarzeniu u innej postaci (Empatyczne Skupienie obserwatora, Nieustająca Radość rzucającego): wykonuje
  // właściciel albo MG.
  zarejestruj("dodajMoc", async ({ aktor: uuid, emocja, ile, zrodlo }) => {
    const aktor = await fromUuid(uuid);
    if (aktor) await dodajMocZdarzenia(aktor, emocja, ile, zrodlo);
  });
  // Prośba do MG: zapisz na karcie Zerwania, że ten Wybuch już rzucono (przycisk zamienia się w napis).
  zarejestruj("wybuchRzucony", async ({ wiadomosc, numer }, nadawca) => {
    const message = game.messages.get(wiadomosc);
    const dane = message?.getFlag(SYSTEM_ID, "wybuchMocy");
    if (!dane || !uprawniony(nadawca, dane.aktor)) return;
    const rzucone = message.getFlag(SYSTEM_ID, "wybuchyRzucone") ?? [];
    if (!rzucone.includes(numer)) await message.setFlag(SYSTEM_ID, "wybuchyRzucone", [...rzucone, numer]);
  });
}

/**
 * Hook renderChatMessageHTML: na karcie Zerwania Dzikiej Magii przyciski „Rzuć na Wybuch Mocy”, po jednym dla każdej
 * skupionej emocji; przy Emanacji złożonej po jednym dla każdej z dwóch tabel (gracz wybiera). Widzą je MG
 * i właściciel rzucającego. Rzucony Wybuch zostaje napisem.
 */
export function podepnijWybuchMocy(message, html) {
  const dane = message.getFlag(SYSTEM_ID, "wybuchMocy");
  if (!dane || !message.isContentVisible) return;
  const aktor = fromUuidSync(dane.aktor, { strict: false });
  if (!aktor || (!game.user.isGM && !aktor.isOwner)) return;
  const rzucone = message.getFlag(SYSTEM_ID, "wybuchyRzucone") ?? [];
  const div = document.createElement("div");
  div.className = "eleora-nakladanie";
  const przyciski = document.createElement("div");
  przyciski.className = "przyciski";
  (dane.wybuchy ?? []).forEach((w, numer) => {
    if (rzucone.includes(numer)) {
      const napis = document.createElement("span");
      napis.className = "napis";
      napis.textContent = F("EL.Emocje.wybuchRzucony", { emocja: nazwaEmocji(w.emocja) });
      return przyciski.append(napis);
    }
    for (const tabela of w.tabele ?? []) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = F(czyZlozona(w.emocja) ? "EL.Emocje.rzucWybuchTabela" : "EL.Emocje.rzucWybuchEmocji",
        { emocja: nazwaEmocji(w.emocja), tabela: nazwaEmocji(tabela), moc: w.moc });
      b.addEventListener("click", async ev => {
        ev.preventDefault();
        for (const x of przyciski.querySelectorAll("button")) x.disabled = true;
        try {
          await rzutWybuchu(aktor, tabela, w.moc);
          await wykonaj("wybuchRzucony", { wiadomosc: message.id, numer }, message.isOwner);
        } catch (err) { console.error(err); ui.notifications.error(err.message); }
      });
      przyciski.append(b);
    }
  });
  if (!przyciski.children.length) return;
  div.append(przyciski);
  (html.querySelector(".eleora-info") ?? html.querySelector(".message-content") ?? html).append(div);
}

/** „Smutek 1 · Gniew 1”: wymagana Moc Emanacji złożonej. */
function napisWymagan(i) {
  return Object.entries(i.system.wymaganaMoc ?? {}).filter(([, v]) => v > 0).map(([k, v]) => `${nazwaEmocji(k)} ${v}`).join(" · ");
}

/**
 * Dane sekcji „Dzika Magia” na karcie postaci: Moc czterech emocji, przyciski zdolności i Lista Emanacji według
 * przypisanego poziomu (z wyborem poziomu od poziomu Emanacji do Intuicji); pasujące do Mocy są wyróżnione.
 */
export function daneSekcjiEmocji(aktor) {
  const m = mocEmocji(aktor.system.magia?.emocje);
  const intuicja = aktor.system.atrybuty?.intuicja?.pula ?? 0;
  const emanacje = aktor.items.filter(i => i.type === "emanacja")
    .sort((a, b) => a.system.poziom - b.system.poziom || a.name.localeCompare(b.name, "pl"))
    .map(i => {
      const przypisany = poziomPrzypisany(i.system);
      return {
        id: i.id, name: i.name, img: i.img, poziom: i.system.poziom, przypisany,
        emocja: EMOCJE[i.system.emocja] ? `EL.Emocje.${i.system.emocja}` : "",
        wymagania: napisWymagan(i),
        wzmocnienia: przypisany - poziomBazowy(i.system),
        // Przypisany poziom zostaje na liście, także gdy Intuicja potem spadła.
        opcje: [...new Set([...poziomyPrzypisania(poziomBazowy(i.system), intuicja), przypisany])].sort((a, b) => a - b)
          .map(p => ({ wartosc: p, wybrane: p === przypisany })),
        pasuje: pasujeEmanacja(m, daneEmanacji(i))
      };
    });
  const poziomy = [...new Set(emanacje.map(e => e.przypisany))].sort((a, b) => a - b)
    .map(p => ({ poziom: p, lista: emanacje.filter(e => e.przypisany === p) }));
  // Pieśni Barda: od najłatwiejszej; przy każdej Trudność, co skupia i co daje Wzmocnienie.
  const piesni = aktor.items.filter(i => i.type === "piesn")
    .sort((a, b) => a.system.trudnosc - b.system.trudnosc || a.name.localeCompare(b.name, "pl"))
    .map(i => ({ id: i.id, name: i.name, img: i.img, trudnosc: i.system.trudnosc, skupia: napisPunktow(i.system.skupia),
      zaWzmocnienie: napisPunktow(i.system.zaWzmocnienie) }));
  const bard = maZdolnosc(aktor, ZDOLNOSCI_BARDA.muzykaDuszy);
  return {
    emocje: EMOCJE_PODSTAWOWE.map(k => ({ klucz: k, etykieta: `EL.Emocje.${k}`, moc: m[k] })),
    skupiona: czySkupiona(m),
    pasujace: pasujaceEmanacje(m, emanacje.map(e => daneEmanacji(aktor.items.get(e.id)))).length,
    rozladowanie: maZdolnosc(aktor, ZDOLNOSCI_EMOCJI.rozladowanie),
    limitRozladowania: limitRozladowania(nazwyZdolnosci(aktor), aktor.system.atuty ?? []),
    oczyszczenie: maZdolnosc(aktor, ZDOLNOSCI_EMOCJI.oczyszczenie),
    poziomy,
    piesni,
    // Lista Pieśni widać u Barda (Muzyka Duszy) i u postaci, która ma choć jedną Pieśń.
    pokazPiesni: bard || piesni.length > 0,
    bard,
    premiaInstrumentu: aktor.system.magia?.premiaInstrumentu ?? 0,
    // Pierwsza Emocja (Dziki Mag 1, skrypt `pierwszaEmocja`): wybór emocji na karcie (rules/zdarzenia-magii.mjs).
    pierwszaEmocja: (aktor.system.skrypty ?? []).some(x => x.skrypt === "pierwszaEmocja")
      ? EMOCJE_PODSTAWOWE.map(k => ({ klucz: k, etykieta: `EL.Emocje.${k}`, wybrane: aktor.system.magia?.pierwszaEmocja === k }))
      : null,
    // Spokojne Skupienie, Wolność od Emocji: emocja, której 2 punkty Mocy dochodzą na końcu tury (mocNaKoniecTuryPostaci).
    emocjaSpokoju: nazwyAtutow(aktor).some(n => MOC_NA_KONIEC_TURY[n])
      ? EMOCJE_PODSTAWOWE.map(k => ({ klucz: k, etykieta: `EL.Emocje.${k}`, wybrane: aktor.system.wybory?.emocjaSpokoju === k }))
      : null
  };
}

/** Czy pokazać sekcję Dzikiej Magii: postać ma Emanację albo archetyp Dzikiej Magii (Czarownik). */
export function maEmocje(aktor) {
  return aktor.items.some(i => FORMY_MAGII.emocje.typy.includes(i.type))
    || archetypyPostaci(aktor).some(w => FORMY_MAGII.emocje.archetypy.includes(w.archetyp?.name));
}
