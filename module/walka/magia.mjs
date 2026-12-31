/**
 * Zaklęcia i okrzyki.
 *
 * Inkantacja prostego zaklęcia (`zaklecie`, karta Roll20: przycisk „Rzut” przy czarze). Pula = Moc (z rozbiciem na
 * źródła), Trudność = Trudność + dodatek za Wzmocnienia (rules/magia.mjs → trudnoscZaklecia; pole Wzmocnień w oknie
 * przelicza ją na bieżąco).
 * Po rzucie: −1 Akcji albo Reakcji i −1 Koncentracji (MAGIA.spadekZaInkantacje). Koncentracja nie spada, gdy przed
 * Inkantacją użyto reakcji Magiczne Gesty (lista reakcji na zakładce Bitwa, Mag poziom 1; kości Gestów z ustawień
 * magii dochodzą wtedy do puli) albo gdy w oknie zaznaczono „Zachowaj Koncentrację” (ręczne pominięcie).
 *
 * Wspólne zasady magii (docs/MAGIA-PROJEKT.md, część 3): stan trwającego zaklęcia w `system.magia.inkantacja`,
 * spadek Koncentracji w turze bez Inkantacji i Zerwanie na końcu tury (koniecTuryMagii, woła walka/walka.mjs),
 * Zerwanie z kartą skutku według formy (zerwijZaklecie), koniec zaklęcia (koniecZaklecia) i Ofiarowanie.
 * Skutek dla rzucającego (obrażenia, Zmęczenie) nakłada przycisk na karcie czatu, więc MG może go pominąć.
 * Eksperyment z Roll20 to Magia Eksperymentalna Wolnych Magów (poziom 3).
 */
import { ATRYBUTY, UMIEJETNOSCI, MAGIA, SYSTEM_ID, WARUNKI_GDY } from "../config.mjs";
import { warunkiWlasne } from "./polozenie.mjs";
import { przeprowadzTest, wierszeStanow, wierszeTestu, wierszeTestuOkrzykuBestii } from "./testy.mjs";
import { wierszePuliZAtutow, puleAtrybutow, puleIPoziomy, wierszeTrudnosciZAtutow, wymaganePoAtutach, napisTrudnosci, wlaczWarunki } from "../rules/atuty.mjs";
import {
  trudnoscZaklecia, poTurzeMagii, poInkantacji, zmianyKoncaZaklecia, formaZTypuMagii, skutekZerwania, skutekNieudanej
} from "../rules/magia.mjs";
import { wybuchyPoZerwaniu } from "../rules/emocje.mjs";
import { daneNakladania, zadajObrazeniaEfektu, koniecEfektowZaklecia } from "./efekty-czasowe.mjs";
import { naCzat, trescInfo } from "../czat/wiadomosci.mjs";
import { wykonajUMG, zarejestrujWKolejce, uprawniony, autorWiarygodny, wykonawcaMoze, wiadomoscDoZapisu } from "../czat/socket.mjs";
import { zapiszZastosowanie, zarejestrujRodzajCofania, utworzNapis, wpisyZastosowan, cofnijZastosowanie } from "../czat/cofanie.mjs";
import { wierszeUlg, zapiszDzialanie } from "./ulgi.mjs";
import { kosztZWierszy } from "../rules/ulgi.mjs";
import { razyOkrzykuObronnego } from "../rules/okrzyki.mjs";
import { zdarzenieOkrzyku, zdarzenieUzycia, zPamieci, trafieniaOd, kluczTury, okrzykiDoPowtorzenia, ostatnieZdarzenie } from "../rules/pamiec.mjs";
import { wierszeObszaruOkrzyku, obszarOkrzyku, zapamietajOkrzykSztandaru } from "./obszary-okrzyki.mjs";
import { daneObszaruKarty } from "./obszary.mjs";
import {
  efektyZaklecia, wierszeInkantacji, darmoweZWierszy, zachowujeKoncentracje, obnizkaPoziomu, poziomPoObnizce, obszarZaklecia, obszarZKopii, kluczObszaru
} from "../rules/magia-zdolnosci.mjs";
import { oknoDialogu } from "../wyglad.mjs";
import { kompendium } from "../kompendia.mjs";
import { warunkiZaklecia } from "../rules/zdarzenia-magii.mjs";
import { zapiszInkantacje, zapiszKoniecFormuly } from "./zdarzenia-magii.mjs";
import { kluczOkrzyku } from "../rules/znaczniki.mjs";
import { zarejestrujPorazke, zapamietajPorazke, porazkaMagii, przywrocZaklecie, stanPrzedZerwaniem, FLAGA_KONCA } from "./heroizm-magii.mjs";

const wzbogac = (html, item) => foundry.applications.ux.TextEditor.implementation.enrichHTML(html ?? "", { relativeTo: item });

/**
 * Efekty atutów i zdolności w oknie tego zaklęcia (rules/magia-zdolnosci.mjs → efektyZaklecia): bez efektów zawężonych
 * do innych zaklęć.
 * @param {Actor} aktor
 * @param {{forma: string, nazwa?: string, grupy?: string[], rodzajZaklecia?: string}} kontekst  inkantowane zaklęcie
 */
export const efektyDlaZaklecia = (aktor, kontekst) => efektyZaklecia(aktor.system.atuty ?? [], kontekst, puleIPoziomy(aktor.system));

/**
 * Poziom zaklęcia dla tej postaci po efektach `inkantacja: poziom` (Szkoła Iluzji) i napis do okna: „Poziom 3”
 * albo „Poziom 3 (dla ciebie 2)”.
 * @returns {{poziom: number, napis: string}}
 */
export function poziomDlaPostaci(aktor, poziom, kontekst) {
  const nowy = poziomPoObnizce(poziom, obnizkaPoziomu(efektyDlaZaklecia(aktor, kontekst)));
  const napis = `${L("EL.Zaklecie.poziom")} ${poziom}` + (nowy !== Number(poziom) ? ` ${F("EL.Magia.poziomDlaCiebie", { poziom: nowy })}` : "");
  return { poziom: nowy, napis };
}

/** Pole `obszar` zaklęć z kompendiów: uuid wpisu i nazwa z grupą (kluczObszaru) → obszar (wczytajObszaryKompendiow). */
const obszaryKompendiow = new Map();

/**
 * Przy starcie świata (tales-of-eleora.mjs → ready): obszary zaklęć z kompendiów. Postacie mają kopie zaklęć, więc kopia
 * sprzed dodania obszaru nie ma go w danych; bierze go wtedy stąd, a danych świata system nie zmienia.
 */
export async function wczytajObszaryKompendiow() {
  for (const nazwa of ["arkana", "wiara", "dzika-magia"]) {
    const pack = kompendium(nazwa);
    if (!pack) continue;
    for (const wpis of await pack.getIndex({ fields: ["system.obszar", "system.grupa"] })) {
      const obszar = wpis.system?.obszar;
      if (!obszar?.ksztalt) continue;
      obszaryKompendiow.set(wpis.uuid ?? pack.getUuid(wpis._id), obszar);
      obszaryKompendiow.set(kluczObszaru(wpis.name, wpis.system.grupa), obszar);
    }
  }
}

/**
 * Dane przycisku „Połóż obszar” zaklęcia z polem `obszar` (rules/magia-zdolnosci.mjs → obszarZaklecia); null bez
 * obszaru. Rozmiar rośnie z Wzmocnieniami i Przesyceniami, a efekty z „Nałóż” idą razem z obszarem. `pola`: ile osobnych pól kładzie
 * gracz z karty (Deszcz).
 */
export function obszarNaKarte(aktor, item, wzmocnienia = 0, nakladanie = [], przesycenia = 0) {
  const o = obszarZaklecia(obszarZKopii(item, obszaryKompendiow), wzmocnienia, przesycenia);
  if (!o) return null;
  return daneObszaruKarty(aktor, { rodzaj: o.rodzaj, nazwa: item.name, zrodlo: `${aktor.name}: ${item.name}`, nakladanie, metry: o.metry,
    szerokosc: o.szerokosc, przypnij: o.przypnij, skutki: item.system?.skutkiObszaru ?? null, pola: o.pola ?? 0,
    czesci: o.czesci ?? 0, wybor: !!o.wybor, czeka: !!o.czeka, dla: o.dla ?? "" });
}

/**
 * Wiersze puli Inkantacji. Kości Gestów tylko po reakcji Magiczne Gesty; zachowanie Koncentracji do zaznaczenia.
 * `umiejetnosc`: inna umiejętność zamiast umiejętności magii (Pieśń Barda: Występy); wtedy w oknie są też kości
 * z atutów i przedmiotów do tej umiejętności (Instrument, Muzyk), do zaznaczenia jak w teście umiejętności.
 * `kontekst`: inkantowane zaklęcie (efektyDlaZaklecia); efekty zawężone do innych zaklęć nie mają pozycji. Efekty
 * `inkantacja` dają pozycje „bez utraty Koncentracji” i darmowych Wzmocnień (rules/magia-zdolnosci.mjs).
 */
export function wierszeZaklecia(aktor, item, { umiejetnosc = null, kontekst = {} } = {}) {
  const s = aktor.system;
  // Warunki z danych zaklęcia (`gdy` z `zaklecie`, rules/zdarzenia-magii.mjs): Pierwsza Emocja zaznacza się sama.
  // Położenie żetonu (walka/polozenie.mjs → warunkiWlasne): obszar Mgły, Flakonu Oddechu, Pyłu z Czarnej Stali i sojusznicy
  // obok (Bezpieczna Opoka); bez żetonu te pozycje zostają do zaznaczenia.
  const efekty = wlaczWarunki(efektyDlaZaklecia(aktor, kontekst), { ...warunkiWlasne(aktor).spelnione,
    ...warunkiZaklecia(kontekst, { pierwszaEmocja: s.magia?.pierwszaEmocja ?? "" }) });
  const m = s.magia;
  const w = [];
  if (ATRYBUTY[m.atrybut]) w.push({ etykieta: ATRYBUTY[m.atrybut].etykieta, wartosc: s.atrybuty[m.atrybut].pula });
  if (UMIEJETNOSCI[umiejetnosc]) {
    const u = s.umiejetnosci?.[umiejetnosc];
    w.push({ etykieta: UMIEJETNOSCI[umiejetnosc].etykieta, wartosc: (Number(u?.poziom) || 0) + (Number(u?.bonus) || 0) });
  } else if (UMIEJETNOSCI[m.umiejetnosc]) w.push({ etykieta: UMIEJETNOSCI[m.umiejetnosc].etykieta, wartosc: m.umiejetnoscPoziom });
  for (const k of m.atrybuty ?? []) if (ATRYBUTY[k]) w.push({ etykieta: ATRYBUTY[k].etykieta, wartosc: s.atrybuty[k].pula });
  for (const b of m.bonusyMocy ?? []) if (b.nazwa || b.wartosc) w.push({ etykieta: b.nazwa || "EL.Magia.bonusMocy", wartosc: b.wartosc });
  if (m.mocMod) w.push({ etykieta: "EL.Magia.mocMod", wartosc: m.mocMod });
  // Koncentracja w Mocy według MAGIA.koncentracjaWMocy (cała albo tylko kara).
  w.push({ etykieta: "EL.Magia.koncentracja", wartosc: m.koncentracjaWMocy ?? m.koncentracja });
  if (item.system.mod) w.push({ etykieta: "EL.Zaklecie.mod", wartosc: item.system.mod });
  if (s.modyfikatory.psychiczny) w.push({ etykieta: "EL.Mod.psychiczny", wartosc: s.modyfikatory.psychiczny });
  if (s.modyfikatory.globalny) w.push({ etykieta: "EL.Mod.globalny", wartosc: s.modyfikatory.globalny });
  w.push(...wierszeStanow(aktor, ["wszystkie", "psychiczne"]));
  // Kości z atutów do każdego testu i do testów Magii (cel `magia`, np. Siła Mgły), a także atuty, które zmieniają
  // Trudność testów Magii (Uświęcony); okno odejmuje je od Trudności (walka/testy.mjs → trudnoscPoAtutach).
  w.push(...wierszePuliZAtutow(efekty, ["test", "magia", ...(UMIEJETNOSCI[umiejetnosc] ? [umiejetnosc] : [])], puleIPoziomy(s)));
  w.push(...wierszeTrudnosciZAtutow(efekty, ["test", "magia"])
    .map(x => ({ ...x, opis: game.i18n.format(napisTrudnosci(x.ulgaTrudnosci), { ile: Math.abs(x.ulgaTrudnosci) }) })));
  const gesty = (m.gesty ?? []).reduce((a, b) => a + (Number(b.wartosc) || 0), 0);
  if (m.gestyGotowe && gesty) w.push({ etykieta: "EL.Magia.gesty", wartosc: gesty });
  w.push(...wierszeInkantacji(efekty, { gesty: !!m.gestyGotowe, tekst: F }));
  if (!m.gestyGotowe) w.push({ etykieta: "EL.Magia.zachowaj", wartosc: 0, bezLiczby: true, aktywne: false, zachowaj: true, bezWarunku: true, opis: game.i18n.localize("EL.Magia.zachowajOpis") });
  return w;
}

/**
 * Rzut prostego zaklęcia z karty. Zaczyna śledzenie Koncentracji (`inkantacja.forma = "proste"`), a kolejny rzut
 * tego samego zaklęcia dopisuje krok. Inne trwające zaklęcie okno ostrzega, a po rzucie jest zerwane. Nieudany rzut
 * ma skutek formy z pola „Typ magii” (rules/magia.mjs → skutekNieudanej): Wiara i Dzika Magia zrywają zaklęcie,
 * Arkana dają przycisk obrażeń za brakujące sukcesy.
 * @param {{szybki?: boolean, koszt?: "akcja"|"reakcja"}} [o]
 */
export async function rzutZaklecia(aktor, item, { szybki = false, koszt = "akcja" } = {}) {
  const z = item.system;
  const gesty = !!aktor.system.magia.gestyGotowe;
  const trwa = aktor.system.magia.inkantacja;
  const inne = !!trwa?.forma && !(trwa.forma === "proste" && trwa.zrodlo === item.id);
  const opcje = { zachowaj: false };
  const info = { id: item.id, wzmocnienia: z.wzmocnienia, gesty };
  const opis = [await wzbogac(z.opis, item)];
  const adnotacje = aktor.system.magia.adnotacje?.trim();
  if (adnotacje) opis.push(`<p><em>${foundry.utils.escapeHTML(adnotacje)}</em></p>`);
  const kontekst = { forma: "proste", nazwa: item.name, grupy: [], rodzajZaklecia: "" };
  // Niższy poziom (Szkoła Iluzji…) zmienia Trudność za każde Wzmocnienie.
  const poziom = poziomDlaPostaci(aktor, z.poziom, kontekst);
  const zp = { ...z, poziom: poziom.poziom };
  const nakladanie = daneNakladania(aktor, item);
  // Obszar na karcie: rozmiar liczony w przedRzutem z Wzmocnień z okna (obiekt zmieniany w miejscu, bo karta go kopiuje).
  const obszar = obszarNaKarte(aktor, item, z.wzmocnienia, nakladanie);

  const wynik = await przeprowadzTest(aktor, {
    tytul: item.name,
    podtytul: [z.typMagii, poziom.napis].filter(Boolean).join(" · "),
    wiersze: wierszeZaklecia(aktor, item, { kontekst }), szybki,
    uwaga: inne ? game.i18n.format("EL.Magia.uwagaZerwanie", { nazwa: trwa.nazwa || L("EL.Magia.zaklecie") }) : "",
    domyslnaTrudnosc: trudnoscZaklecia(zp, z.wzmocnienia),
    wzmocnienia: { wartosc: z.wzmocnienia, poziom: zp.poziom, trudnosc: z.trudnosc },
    przedRzutem: wybor => {
      opcje.zachowaj = zachowujeKoncentracje(wybor.wiersze);
      // Darmowe Wzmocnienia (Telekineza…) dochodzą do wpisanych, ale nie podnoszą Trudności.
      info.darmowe = darmoweZWierszy(wybor.wiersze);
      info.wzmocnienia = (wybor.wzmocnienia ?? z.wzmocnienia) + info.darmowe;
      info.zachowaj = opcje.zachowaj;
      if (obszar) Object.assign(obszar, obszarNaKarte(aktor, item, info.wzmocnienia, nakladanie));
    },
    // `info` jest uzupełniane w przedRzutem, zanim karta powstanie.
    dodatki: { img: item.img, opis: opis.join(""), zaklecie: info, nakladanie, ...(obszar ? { obszar } : {}) }
  });
  if (!wynik) return null;

  const { sukcesy, trudnosc, zdany } = wynik.ocena;
  const krok = { przedmiot: item.id, nazwa: item.name, rodzaj: "zaklecie", wzmocnienia: info.wzmocnienia ?? 0, sukcesy, trudnosc, udany: zdany,
    wiadomosc: wynik.message?.id ?? "" };
  const { zerwij, inkantacja } = poInkantacji(aktor.system.magia.inkantacja, { forma: "proste", zrodlo: item.id, nazwa: item.name, krok });
  // Inne zaklęcie trwało: najpierw jego Zerwanie (Koncentracja wraca), potem koszt tej Inkantacji.
  if (zerwij) await zerwijZaklecie(aktor, "nowe");

  const s = aktor.system;
  const zmiany = { ...kosztInkantacji(s, koszt), "system.magia.inkantacja": inkantacja };
  if (gesty) zmiany["system.magia.gestyGotowe"] = false;
  else if (!opcje.zachowaj) zmiany["system.magia.koncentracjaMod"] = s.magia.koncentracjaMod - MAGIA.spadekZaInkantacje;
  await aktor.update(zmiany);
  // Pamięć walki: Inkantacja (Ciągłość, Błyskawiczne Inkantacje…) i karta Ataku Okazyjnego (walka/zdarzenia-magii.mjs).
  await zapiszInkantacje(aktor, { forma: "proste", rodzajZaklecia: z.rodzajZaklecia ?? "", koszt });

  if (!zdany) {
    const forma = formaZTypuMagii(z.typMagii);
    const skutek = skutekNieudanej(forma, Math.max(0, trudnosc - sukcesy));
    const message = wynik.message;
    if (skutek.zerwanie) {
      const przed = stanPrzedZerwaniem(aktor);
      const zerwanie = await zerwijZaklecie(aktor, "nieudana", { forma, zwrot: message?.id ?? "" });
      await zapamietajPorazke(message, { rodzaj: "proste", aktor: aktor.uuid, zerwanie: zerwanie?.id ?? "", ...przed });
    } else if (skutek.obrazenia) {
      const karta = await kartaObrazenZaBrak(aktor, item.name, skutek.obrazenia);
      await zapamietajPorazke(message, { rodzaj: "brak", aktor: aktor.uuid, nazwa: item.name, karta: karta?.id ?? "" });
    }
  }
  return wynik;
}

/** Krok Inkantacji z tej karty testu z nowym wynikiem (po Kości Heroizmu). */
const krokPoKosci = (kroki, message, po) => (kroki ?? []).map(k => k.wiadomosc === message.id ? { ...k, sukcesy: po.sukcesy, udany: !!po.zdany } : k);

/** Kość Heroizmu zmieniła nieudane proste zaklęcie Wiary albo Dzikiej Magii w udane: zaklęcie trwa dalej. */
zarejestrujPorazke("proste", async (aktor, message, p, { przed, po }) => {
  if (przed.zdany || !po.zdany) return null;
  const inkantacja = { ...p.inkantacja, kroki: krokPoKosci(p.inkantacja.kroki, message, po) };
  return przywrocZaklecie(aktor, message, { ...p, inkantacja }, "EL.Magia.heroizmUdana");
});

/**
 * Kość Heroizmu po nieudanym słowie Arkanów (albo prostym zaklęciu Arkanów): zaklęcie i tak działało, więc zmieniają się
 * tylko obrażenia za brakujące sukcesy, odchylenie i wynik słowa w trwającej formule. Kość, która nie wystarczyła
 * do sukcesu, też zmniejsza obrażenia.
 */
zarejestrujPorazke("brak", async (aktor, message, p, { przed, po }) => {
  if ((przed.zdany && po.zdany) || po.sukcesy === przed.sukcesy) return null;
  const ink = aktor.system.magia.inkantacja;
  if (ink?.kroki?.some(k => k.wiadomosc === message.id)) await aktor.update({ "system.magia.inkantacja.kroki": krokPoKosci(ink.kroki, message, po) });
  return wykonajUMG("zmienBrak", { test: message.id, sukcesy: po.sukcesy, trudnosc: po.trudnosc });
});

/** Koszt Inkantacji: Akcja albo Reakcja (śledzi, nie blokuje). */
export function kosztInkantacji(s, koszt) {
  // Darmowa (ulga, np. Nałożenie Dłoni z darmowym kosztem): bez Akcji i Reakcji.
  if (koszt === "darmowa") return {};
  return koszt === "reakcja" ? { "system.reakcje.wartosc": s.reakcje.wartosc - 1 } : { "system.akcje.wartosc": s.akcje.wartosc - 1 };
}

/* ---------- Trwające zaklęcie: koniec, Zerwanie, tura, Ofiarowanie ---------- */

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const esc = t => foundry.utils.escapeHTML(String(t ?? ""));

/**
 * Forma, której skutek Zerwania dotyczy rzucającego: forma trwającego zaklęcia, a przy prostym zaklęciu forma z jego
 * pola „Typ magii” (rules/magia.mjs → formaZTypuMagii).
 */
function formaSkutku(aktor, inkantacja) {
  if (inkantacja?.forma !== "proste") return inkantacja?.forma ?? "";
  return formaZTypuMagii(aktor.items.get(inkantacja.zrodlo)?.system?.typMagii ?? "");
}

/**
 * Zerwij zaklęcie: stan Inkantacji czyszczony, Koncentracja wraca do wyjściowej (przy Dzikiej Magii także Moc emocji
 * wraca do 0), a czat pokazuje kartę Zerwania z przyciskiem skutku formy (MAGIA.<forma>.zerwanie). Wołają je: przycisk
 * „Zerwij”, koniec tury przy Koncentracji poniżej 0, nowa Inkantacja innego zaklęcia i nieudana Inkantacja Wiary albo
 * Dzikiej Magii. Kolejne formy (zła kolejność słów, nowa Inwokacja) wołają je z własnym powodem.
 * @param {Actor} aktor
 * Przy Dzikiej Magii karta ma przyciski „Rzuć na Wybuch Mocy” (walka/emocje.mjs → podepnijWybuchMocy): po jednym dla
 * każdej skupionej emocji, a dla Emanacji złożonej, która się nie udała, jeden z wyborem tabeli (rules/emocje.mjs →
 * wybuchyPoZerwaniu).
 * @param {"reczne"|"koncentracja"|"nowe"|"nieudana"|"kolejnosc"|"brakEmanacji"} powod
 * @param {{forma?: string, emanacja?: {emocja: string}|null}} [o]  forma skutku, gdy nie wynika ze stanu (nieudana
 *   Inkantacja bez trwającego zaklęcia); emanacja: Emanacja z nieudanego Wyładowania; zwrot: id karty testu, który Kość
 *   Heroizmu może odwrócić (walka/efekty-czasowe.mjs → koniecEfektowZaklecia)
 */
export async function zerwijZaklecie(aktor, powod = "reczne", { forma = null, emanacja = null, zwrot = "" } = {}) {
  const m = aktor.system.magia;
  if (!m) return null;
  const ink = m.inkantacja ?? {};
  const doSkutku = forma ?? formaSkutku(aktor, ink);
  // Moc emocji przed wyzerowaniem: Wybuch Mocy dla każdej skupionej emocji.
  const emocje = { ...(m.emocje ?? {}) };
  await aktor.update(zmianyKoncaZaklecia(ink.forma || doSkutku));
  await zapiszKoniecFormuly(aktor, ink);
  // Efekty „do końca zaklęcia” (Gwałtowny Wzrost, Kształt Bestii) znikają razem z zaklęciem.
  if (ink.forma) await koniecEfektowZaklecia(aktor, zwrot);
  const skutek = skutekZerwania(doSkutku);
  const nazwa = ink.nazwa || L("EL.Magia.zaklecie");
  const tekst = [`<p>${F("EL.Magia.zerwanieCzat", { nazwa: esc(aktor.name), zaklecie: esc(nazwa) })} ${esc(L(`EL.Magia.powod.${powod}`))}</p>`];
  const wybuchy = skutek?.wybuch ? wybuchyPoZerwaniu(emocje, { emanacja }) : [];
  if (wybuchy.length) tekst.push(`<p>${esc(L("EL.Magia.skutekWybuch"))}</p>`);
  const flagi = ink.forma ? { [FLAGA_KONCA]: aktor.uuid } : {};
  if (skutek && (skutek.obrazenia || skutek.stan)) flagi.skutekMagii = { aktor: aktor.uuid, obrazenia: skutek.obrazenia, stan: skutek.stan };
  if (wybuchy.length) flagi.wybuchMocy = { aktor: aktor.uuid, wybuchy };
  return naCzat(tekst.join(""), { aktor, flagi });
}

/**
 * Koniec zaklęcia (rzucone, Doksologia, Wywołanie, ostatnie Wyładowanie albo przycisk „Zakończ zaklęcie”): stan
 * czyszczony, Koncentracja wraca do wyjściowej. Bez trwającego zaklęcia tylko reset Koncentracji, jak dotąd.
 */
export async function koniecZaklecia(aktor) {
  const ink = aktor.system.magia?.inkantacja ?? {};
  await aktor.update(zmianyKoncaZaklecia(ink.forma));
  await zapiszKoniecFormuly(aktor, ink);
  if (ink.forma) await koniecEfektowZaklecia(aktor);
  const tekst = ink.forma ? F("EL.Magia.koniecCzat", { nazwa: esc(aktor.name), zaklecie: esc(ink.nazwa || L("EL.Magia.zaklecie")) })
    : F("EL.Czat.resetKoncentracji", { nazwa: esc(aktor.name) });
  return naCzat(tekst, { aktor, flagi: ink.forma ? { [FLAGA_KONCA]: aktor.uuid } : {} });
}

/** Początek tury postaci (walka/walka.mjs): nowa tura, więc jeszcze bez Inkantacji. */
export async function poczatekTuryMagii(aktor) {
  if (aktor.system.magia?.inkantacja?.wTurze) await aktor.update({ "system.magia.inkantacja.wTurze": false });
}

/**
 * Koniec tury postaci (walka/walka.mjs): gdy zaklęcie trwa, a w tej turze nie było Inkantacji, Koncentracja spada
 * (rules/magia.mjs → poTurzeMagii), a gdy zejdzie poniżej 0, zaklęcie jest zerwane. Poza walką nic nie dzieje się samo.
 */
export async function koniecTuryMagii(aktor) {
  const m = aktor.system.magia;
  if (!m?.inkantacja?.forma) return;
  const { spadek, zerwanie } = poTurzeMagii({ aktywna: true, wTurze: m.inkantacja.wTurze, koncentracja: m.koncentracja });
  if (!spadek) return;
  if (zerwanie) return zerwijZaklecie(aktor, "koncentracja");
  await aktor.update({ "system.magia.koncentracjaMod": m.koncentracjaMod - spadek });
  await naCzat(F("EL.Magia.spadekCzat", { nazwa: esc(aktor.name), ile: spadek, koncentracja: aktor.system.magia.koncentracja }), { aktor });
}

/**
 * Ofiarowanie (Kapłan 1, Mnich 1, Biali Magowie 1): przed Inkantacją Koncentracja rośnie o MAGIA.ofiarowanie. Gdy
 * zaklęcie już trwa, tylko ostrzeżenie (śledzi, nie blokuje: gracz może poprawić Koncentrację sam).
 * @returns {Promise<string>} dopisek do karty zdolności
 */
export async function ofiarowanie(aktor) {
  const m = aktor.system.magia;
  if (!m) return "";
  if (m.inkantacja?.forma) return F("EL.Magia.ofiarowanieTrwa", { zaklecie: m.inkantacja.nazwa || L("EL.Magia.zaklecie") });
  await aktor.update({ "system.magia.koncentracjaMod": m.koncentracjaMod + MAGIA.ofiarowanie });
  return F("EL.Magia.ofiarowanieDopisek", { ile: MAGIA.ofiarowanie, koncentracja: aktor.system.magia.koncentracja });
}

/** Treść karty z obrażeniami za brakujące sukcesy (`klucz`: inny napis, gdy Kość Heroizmu uzupełniła brak). */
const trescBraku = (aktor, nazwa, ile, klucz = "EL.Magia.brakSukcesow") =>
  `<p>${F(klucz, { nazwa: esc(aktor.name), zaklecie: esc(nazwa), ile })}</p>`;

/** Karta „Brakuje N sukcesów” (Arkana): przycisk „Przyjmij obrażenia” z liczbą do poprawienia. */
export async function kartaObrazenZaBrak(aktor, nazwa, ile) {
  const z = MAGIA.arkana.zerwanie;
  return naCzat(trescBraku(aktor, nazwa, ile), { aktor,
    flagi: { skutekMagii: { aktor: aktor.uuid, obrazenia: { wartosc: ile, typ: z.typ ?? "fizyczne", nieuniknione: !!z.nieuniknione }, stan: null } } });
}

/* ---------- Przyciski skutku na karcie czatu ---------- */

/** Napis po przyjęciu skutku (obrażenia albo stan); prawy klik na nim cofa (czat/cofanie.mjs). */
const napisSkutku = (dane, co) => co === "stan"
  ? game.i18n.format("EL.Karta.stanNalozony", { stan: L(`EL.Stan.${dane.stan.stan}.nazwa`) + (dane.stan.poziom > 1 ? ` (${dane.stan.poziom})` : "") })
  : L("EL.Magia.przyjetoObrazenia");

/**
 * Skutek Zerwania albo nieudanego słowa. Prośby idą przez kolejkę zastosowań u aktywnego MG (czat/socket.mjs), więc dwa
 * kliknięcia naraz nie zadają skutku dwa razy.
 */
async function wykonajSkutek({ wiadomosc, co, ile = null }, nadawca) {
  const message = game.messages.get(wiadomosc);
  const dane = message?.getFlag(SYSTEM_ID, "skutekMagii");
  if (!dane || !["obrazenia", "stan"].includes(co) || !dane[co]) return;
  const zrobione = message.getFlag(SYSTEM_ID, "skutekZrobiony") ?? [];
  if (zrobione.includes(co)) return;
  const aktor = await fromUuid(dane.aktor);
  if (!autorWiarygodny(message, dane.aktor)) return;
  if (!aktor?.zadajObrazenia || !uprawniony(nadawca, dane.aktor) || !wykonawcaMoze(dane.aktor) || !wiadomoscDoZapisu(message)) return;
  await message.setFlag(SYSTEM_ID, "skutekZrobiony", [...zrobione, co]);
  const wartosc = Math.max(0, Math.floor(Number(ile ?? dane.obrazenia?.wartosc) || 0));
  const { zmiany } = await aktor.zapiszZmiany(async () => {
    // Zmęczenie z Zerwania to koszt własny maga: odporność na stan go nie zatrzymuje. Inny stan (np. Podpalenie
    // z nieudanego słowa) przychodzi jak z zewnątrz, więc odporność działa.
    if (co === "stan") return aktor.zmienStan(dane.stan.stan, dane.stan.poziom, { otrzymany: dane.stan.stan !== "zmeczenie" });
    if (wartosc) await zadajObrazeniaEfektu(aktor, { obrazenia: [{ ...dane.obrazenia, wartosc }], zrodlo: L("EL.Magia.nazwa") });
  });
  await zapiszZastosowanie(message, { klucz: `skutek:${co}`, rodzaj: "skutekMagii", kto: nadawca, aktor, zmiany, dane: { co },
    opis: napisSkutku(dane, co) });
}

/**
 * Kość Heroizmu odwróciła nieudany test (walka/heroizm-magii.mjs → przywrocZaklecie), więc Zerwania nie było: przyciski
 * skutku i Wybuchu Mocy znikają z karty Zerwania, przyjęty skutek (Zmęczenie) jest cofany, a zdjęte efekty „do końca
 * zaklęcia” wracają, chyba że udany test sam kończy zaklęcie (`konczy`).
 * Wykonuje aktywny MG: Zmęczenie mógł przyjąć kto inny niż ten, kto wydał Kość.
 * @param {{test: string}} o  id karty testu z flagą `porazkaMagii`
 */
async function wycofajZerwanie({ test }, nadawca) {
  const karta = game.messages.get(test);
  const p = porazkaMagii(karta);
  if (!p || !autorWiarygodny(karta, p.aktor) || !uprawniony(nadawca, p.aktor) || !wykonawcaMoze(p.aktor)) return;
  const zerwanie = game.messages.get(p.zerwanie);
  if (zerwanie?.getFlag(SYSTEM_ID, "skutekMagii")?.aktor === p.aktor && wiadomoscDoZapisu(zerwanie)) {
    for (const w of wpisyZastosowan(zerwanie)) await cofnijZastosowanie({ wiadomosc: zerwanie.id, klucz: w.klucz }, w.kto);
    await zerwanie.unsetFlag(SYSTEM_ID, "skutekMagii");
  }
  const wybuch = zerwanie?.getFlag(SYSTEM_ID, "wybuchMocy");
  if (wybuch?.aktor === p.aktor && wiadomoscDoZapisu(zerwanie)) {
    // Bez tabel nie ma przycisku; napis o rzuconym już Wybuchu zostaje.
    await zerwanie.setFlag(SYSTEM_ID, "wybuchMocy", { ...wybuch, wybuchy: wybuch.wybuchy.map(w => ({ ...w, tabele: [] })) });
  }
  if (p.konczy) return;
  for (const { aktor, dane } of karta.getFlag(SYSTEM_ID, "zdjeteEfekty") ?? []) {
    // Flagę karty gracz może zmienić: wraca tylko efekt „do końca zaklęcia” tej postaci.
    if (dane?.type !== "efekt" || dane.system?.trwaDo !== "zaklecie" || dane.system.uzywajacy !== p.aktor) continue;
    const a = await fromUuid(aktor);
    if (a?.isOwner && !a.items.has(dane._id)) await a.createEmbeddedDocuments("Item", [dane], { keepId: true });
  }
}

/**
 * Kość Heroizmu zmieniła liczbę brakujących sukcesów (rodzaj „brak” wyżej): karta obrażeń dostaje nową liczbę, a bez
 * braku traci przycisk; karta odchylenia dostaje nowe metry. Przyjęte już obrażenia są cofane; nową liczbę przyjmuje się jeszcze raz.
 */
async function zmienBrak({ test, sukcesy, trudnosc }, nadawca) {
  const karta = game.messages.get(test);
  const p = porazkaMagii(karta);
  if (!p || !autorWiarygodny(karta, p.aktor) || !uprawniony(nadawca, p.aktor) || !wykonawcaMoze(p.aktor)) return;
  const message = game.messages.get(p.karta);
  // `skutekUzupelniony`: skutek zdjęty, gdy braku już nie było. Wraca, gdy ręczna zmiana znów obniży wynik.
  const dane = message?.getFlag(SYSTEM_ID, "skutekMagii") ?? message?.getFlag(SYSTEM_ID, "skutekUzupelniony");
  const aktor = await fromUuid(p.aktor);
  if (!aktor || dane?.aktor !== p.aktor || !dane.obrazenia || !wiadomoscDoZapisu(message)) return;
  for (const w of wpisyZastosowan(message)) await cofnijZastosowanie({ wiadomosc: message.id, klucz: w.klucz }, w.kto);
  const wynik = { sukcesy: Number(sukcesy) || 0, trudnosc: Number(trudnosc) || 0 };
  const wartosc = skutekNieudanej("arkana", Math.max(0, wynik.trudnosc - wynik.sukcesy)).obrazenia ?? 0;
  if (wartosc) await message.setFlag(SYSTEM_ID, "skutekMagii", { ...dane, obrazenia: { ...dane.obrazenia, wartosc } });
  else {
    await message.setFlag(SYSTEM_ID, "skutekUzupelniony", dane);
    await message.unsetFlag(SYSTEM_ID, "skutekMagii");
  }
  await message.update({ content: trescInfo(trescBraku(aktor, p.nazwa, wartosc, wartosc ? undefined : "EL.Magia.brakUzupelniony")) });
  const odchylenie = game.messages.get(p.odchylenie?.wiadomosc);
  if (!odchylenie || odchylenie.speaker?.actor !== aktor.id || !autorWiarygodny(odchylenie, p.aktor) || !wiadomoscDoZapisu(odchylenie)) return;
  const { trescOdchylenia } = await import("./arkana.mjs");
  await odchylenie.update({ content: trescInfo(trescOdchylenia(p.nazwa, { ...wynik, k8: p.odchylenie.k8 })) });
}

export function zarejestrujMagie() {
  zarejestrujWKolejce("zmienBrak", zmienBrak);
  zarejestrujWKolejce("wycofajZerwanie", wycofajZerwanie);
  zarejestrujWKolejce("skutekMagii", wykonajSkutek);
  // Cofnięcie prawym klikiem (czat/cofanie.mjs): przycisk skutku wraca.
  zarejestrujRodzajCofania("skutekMagii", (message, { dane }) =>
    message.setFlag(SYSTEM_ID, "skutekZrobiony", (message.getFlag(SYSTEM_ID, "skutekZrobiony") ?? []).filter(k => k !== dane.co)));
}

/**
 * Hook renderChatMessageHTML: przyciski skutku Zerwania albo nieudanego słowa („Przyjmij obrażenia” z polem liczby,
 * „Przyjmij Zmęczenie”). Widzą je MG i właściciel rzucającego; system sam nic nie nakłada.
 */
export function podepnijSkutekMagii(message, html) {
  const dane = message.getFlag(SYSTEM_ID, "skutekMagii");
  if (!dane || !message.isContentVisible) return;
  const aktor = fromUuidSync(dane.aktor, { strict: false });
  if (!game.user.isGM && !aktor?.isOwner) return;
  const zrobione = message.getFlag(SYSTEM_ID, "skutekZrobiony") ?? [];
  const div = document.createElement("div");
  div.className = "eleora-nakladanie";
  const przyciski = document.createElement("div");
  przyciski.className = "przyciski";
  const dodaj = (tekst, co, pobierzIle = () => null) => {
    // Po przyjęciu: napis, a prawy klik na nim cofa (czat/cofanie.mjs).
    if (zrobione.includes(co)) return przyciski.append(utworzNapis(message, napisSkutku(dane, co), `skutek:${co}`));
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = tekst;
    b.addEventListener("click", async ev => {
      ev.preventDefault();
      b.disabled = true;
      try { await wykonajUMG("skutekMagii", { wiadomosc: message.id, co, ile: pobierzIle() }); }
      catch (err) { console.error(err); ui.notifications.error(err.message); b.disabled = false; }
    });
    przyciski.append(b);
  };
  if (dane.obrazenia) {
    const pole = document.createElement("input");
    pole.type = "number";
    pole.min = "0";
    pole.value = String(dane.obrazenia.wartosc);
    pole.disabled = zrobione.includes("obrazenia");
    const etykieta = document.createElement("label");
    etykieta.className = "ile-razy";
    etykieta.dataset.tooltip = "EL.Magia.ileObrazenOpis";
    etykieta.append(`${L("EL.Magia.ileObrazen")} `, pole);
    div.append(etykieta);
    dodaj(L(dane.obrazenia.nieuniknione ? "EL.Magia.przyjmijObrazeniaNieuniknione" : "EL.Magia.przyjmijObrazenia"), "obrazenia", () => pole.value);
  }
  if (dane.stan) dodaj(F("EL.Magia.przyjmijStan", { stan: L(`EL.Stan.${dane.stan.stan}.nazwa`), poziom: dane.stan.poziom }), "stan");
  if (!przyciski.children.length) return;
  div.append(przyciski);
  (html.querySelector(".eleora-info") ?? html.querySelector(".message-content") ?? html).append(div);
}

/**
 * Okrzyk (karta Roll20: sekcja Okrzyki). Test atrybutu z umiejętnością, sukcesy automatyczne doliczane do wyniku,
 * karta pokazuje „Zaliczenia: N” = ⌊sukcesy / wymagane⌋. Okrzyk „przeciw Hartowi” z zaznaczonym celem idzie jako test
 * sporny, a cel odpowiada Hartem. Zużywa Akcję albo koszt pozycji listy akcji, z której idzie: Reakcję (Wybrany
 * Okrzyk, Zamęt) albo nic (Drwina). Efekty „ulga” (Przemowa, Swobodna Melodia, Wieczny Zamęt) to wiersze kosztu
 * w oknie (walka/ulgi.mjs); zaznaczony wiersz zmienia to, co ubywa. Bez podanego kosztu: koszt z okrzyku (reakcja
 * Okrzyku: Prowokacja, Pomoc), inaczej Akcja. Okrzyk z „przebicia” liczy efekt z przebić każdego celu sporu.
 * Bestia rzuca tyloma kośćmi, ile ma Ataku, bez atrybutu i umiejętności Okrzyku (walka/testy.mjs →
 * wierszeTestuOkrzykuBestii).
 * @param {{szybki?: boolean, koszt?: string, pozycja?: string, grupa?: string, pola?: object}} [o]  `pozycja`: nazwa pozycji listy
 *   akcji, z której idzie Okrzyk (do ulg zdolności o tej nazwie, np. Wyzywająca Postawa dla Wyzwania); `grupa`: jej grupa;
 *   `pola`: pola Okrzyku dla przedmiotu, który nim nie jest (rules/okrzyki.mjs → OKRZYK_BESTII)
 */
export async function rzutOkrzyku(aktor, item, { szybki = false, koszt = null, pozycja = "", grupa = "", pola = null } = {}) {
  const o = pola ? { ...pola, opis: item.system.opis } : item.system;
  const bestia = aktor.type === "bestia";
  koszt ??= o.koszt === "reakcja" ? "reakcja" : "akcja";

  const atrybut = ATRYBUTY[o.atrybut] ? o.atrybut : "charyzma";
  // Bestia: bez umiejętności, więc bez zamian umiejętności z atutów.
  const umiejetnosc = !bestia && UMIEJETNOSCI[o.umiejetnosc] ? o.umiejetnosc : null;
  // Przebicia są tylko w teście spornym (przeciw Hartowi); bez niego okrzyk liczy Zaliczenia z sukcesów.
  const okrzyk = { wymagane: o.wymagane, auto: o.auto, ...(o.przebicia && o.przeciw === "hart" ? { przebicia: true } : {}),
    ...(o.wszyscy ? { wszyscy: true } : {}) };
  const co = [{ cel: "okrzyk" }, ...(pozycja ? [{ cel: "zdolnosc", nazwa: pozycja, grupa }] : [])];
  const nakladanie = [daneNakladania(aktor, item)].filter(Boolean);
  let obszar = null;
  const wynik = await przeprowadzTest(aktor, {
    tytul: item.name,
    podtytul: game.i18n.localize(bestia ? "EL.Bestia.atak" : umiejetnosc ? UMIEJETNOSCI[umiejetnosc].etykieta : ATRYBUTY[atrybut].etykieta),
    // Kości z atutów dla okrzyków (cel puli „okrzyk”, np. Czarciousty −1).
    // Atuty i zdolności, po których wzmocnienie wymaga mniej sukcesów (Silny Krzyk), też jako wiersze okna.
    wiersze: [...(bestia ? wierszeTestuOkrzykuBestii(aktor) : wierszeTestu(aktor, { atrybut, umiejetnosc })), ...wierszePuliZAtutow(aktor.system.atuty ?? [], ["okrzyk"], puleAtrybutow(aktor.system)),
      ...(o.wymagane > 0 ? wierszeTrudnosciZAtutow(aktor.system.atuty ?? [], ["okrzyk"])
        .map(w => ({ ...w, opis: game.i18n.format(w.ulgaOkrzyku < 0 ? "EL.Okrzyk.wzrostOpis" : "EL.Okrzyk.ulgaOpis", { ile: Math.abs(w.ulgaOkrzyku) }) })) : []),
      ...wierszeUlg(aktor, co, koszt), ...wierszeObszaruOkrzyku(aktor), ...wierszRozjuszenia(aktor, item)],
    szybki, trudnosc: false,
    przedRzutem: async wybor => {
      okrzyk.wymagane = wymaganePoAtutach(o.wymagane, wybor.wiersze);
      // Na Sztandar albo Pieśń: obszar na mapie, a cele „Nałóż” to żetony w nim (walka/obszary-okrzyki.mjs).
      obszar = await obszarOkrzyku(aktor, item, wybor.wiersze, nakladanie);
      // Okrzyk Obronny (Herold 4): „Nałóż na siebie” po obszarze, bo cele z obszaru go nie dotyczą.
      const obronny = nakladanieOkrzykuObronnego(aktor);
      if (obronny) nakladanie.push(obronny);
      if (wybor.wiersze.some(w => w.aktywne && w.rozjuszenie)) dodajRozjuszenie(aktor, nakladanie);
    },
    spor: o.przeciw === "hart" ? "s:hart" : null, umiejetnosc,
    // Lista „Nałóż” zmieniana w miejscu przed rzutem (cele z obszaru, Siła Symbolu).
    dodatki: { img: item.img, opis: await wzbogac(o.opis, item), auto: o.auto, okrzyk, nakladanie }
  });
  if (!wynik) return null;
  if (obszar?.rodzaj === "sztandar") await zapamietajOkrzykSztandaru(aktor, wynik.message, item.name);
  const { koszt: zaplata } = kosztZWierszy(wynik.wybor?.wiersze ?? [], koszt);
  if (zaplata === "akcja") await aktor.uzyjAkcji();
  else if (zaplata === "reakcja") await aktor.uzyjReakcji();
  // Okrzyk z pozycji listy akcji (Zamęt, Wybrany Okrzyk): także użycie tej pozycji.
  // Okrzyki od ostatniego powtórzenia (Improwizacja: LICZNIKI_ZDARZEN.okrzykiDoPowtorzenia).
  await zapiszDzialanie(aktor, co, [zdarzenieOkrzyku(item.name), ...(pozycja ? [zdarzenieUzycia(pozycja)] : [])],
    { ostatnie: { zaplatanie: okrzykiDoPowtorzenia(zPamieci(aktor.pamiec, "zaplatanie") ?? [], item.name) } });
  return wynik;
}

/** Ile Ataków postaci trafiło ten cel w tej turze (pamięć walki trafionego); 0 poza walką. */
function trafieniaWTurze(aktor, uuid) {
  const cel = fromUuidSync(uuid ?? "", { strict: false });
  const pamiec = cel?.pamiec;
  return pamiec ? trafieniaOd(pamiec, aktor.uuid, { tura: kluczTury(game.combats.get(pamiec.walka)) }).tura : 0;
}

/**
 * Rozjuszenie (Oprawca 6): pozycja okna Okrzyku z darmowymi Wzmocnieniami, po jednym za każdy Atak, którym postać
 * trafiła wskazany cel w tej turze. Pusta lista, gdy takiego trafienia nie było albo Okrzyk nie rośnie z sukcesami.
 */
function wierszRozjuszenia(aktor, item) {
  const s = (aktor.system.skrypty ?? []).find(x => x.skrypt === "rozjuszenie");
  if (!s || !(item.system.wymagane > 0)) return [];
  const cele = [...game.user.targets].filter(t => t.actor).map(t => ({ nazwa: t.name, ile: trafieniaWTurze(aktor, t.actor.uuid) })).filter(c => c.ile > 0);
  return cele.length ? [{ etykieta: s.zrodlo, wartosc: 0, bezLiczby: true, aktywne: true, atut: true, rozjuszenie: true,
    opis: game.i18n.format("EL.Okrzyk.rozjuszenie", { cele: cele.map(c => `${c.nazwa} +${c.ile}`).join(", ") }) }] : [];
}

/** Zapisz przy celach „Nałóż” darmowe Wzmocnienia Rozjuszenia (walka/efekty-czasowe.mjs → przeliczDlaCelu). */
function dodajRozjuszenie(aktor, nakladanie) {
  for (const d of nakladanie.filter(x => !x.tylkoCele)) {
    d.cele = (d.cele ?? []).map(c => {
      const ile = trafieniaWTurze(aktor, c.aktor);
      return ile ? { ...c, wzmocnienia: ile } : c;
    });
  }
}

/**
 * Okrzyk Obronny (Herold 4, skrypt `okrzykObronny`): efekt tej zdolności tylko na Heroldzie, także po nieudanym
 * Okrzyku (każdy użyty Okrzyk się liczy). „Ile razy” to Okrzyki w tej turze z tym (rules/okrzyki.mjs →
 * razyOkrzykuObronnego). Efekt trwa do końca tury Herolda: w cudzej turze to koniec jego następnej tury.
 */
function nakladanieOkrzykuObronnego(aktor) {
  const s = (aktor.system.skrypty ?? []).find(x => x.skrypt === "okrzykObronny");
  const d = s ? daneNakladania(aktor, aktor.items.get(s.id)) : null;
  if (!d) return null;
  return { ...d, razy: razyOkrzykuObronnego(aktor.licznikZdarzen?.()("okrzyk", "tura") ?? 0),
    cele: [{ aktor: aktor.uuid, nazwa: aktor.name }], tylkoCele: true, mimoPorazki: true };
}

/**
 * Okrzyk z pozycji listy akcji (efekt „darmowe: okrzyk | okrzykReakcja”, ramka Zamęt): wybór Okrzyku z karty postaci
 * i rzut z kosztem tej pozycji. `z.umiejetnosc` zawęża listę (Dowodzenie Polowe: Perswazja); gdy nic nie pasuje,
 * lista jest pełna. Shift bierze pierwszy Okrzyk z listy.
 */
export async function okrzykZPozycji(aktor, z, { szybki = false, koszt = z.koszt?.rodzaj ?? "akcja" } = {}) {
  const wszystkie = aktor.items.filter(i => i.type === "okrzyk").sort((a, b) => a.name.localeCompare(b.name, "pl"));
  if (!wszystkie.length) { ui.notifications.warn(game.i18n.localize("EL.Okrzyk.brakNaKarcie")); return null; }
  const pasujace = z.umiejetnosc ? wszystkie.filter(i => i.system.umiejetnosc === z.umiejetnosc) : wszystkie;
  const lista = pasujace.length ? pasujace : wszystkie;
  // Wybrany Okrzyk (Chorąży 3) i inne pozycje z wyborem Okrzyku: okno podsuwa Okrzyk wybrany ostatnio przy tej pozycji
  // (pole `wybory.okrzyki`, rules/znaczniki.mjs), a Shift rzuca nim bez okna.
  const klucz = kluczOkrzyku(z.nazwa);
  const zapamietany = aktor.system.wybory?.okrzyki?.[klucz] ?? "";
  let item = lista.find(i => i.id === zapamietany) ?? lista[0];
  if (!szybki && lista.length > 1) {
    const e = foundry.utils.escapeHTML;
    const opcje = lista.map(i => `<option value="${i.id}"${i.id === item.id ? " selected" : ""}>${e(i.name)}</option>`).join("");
    const id = await foundry.applications.api.DialogV2.wait(oknoDialogu({
      window: { title: z.nazwa || game.i18n.localize("TYPES.Item.okrzyk") },
      content: `<label>${game.i18n.localize("EL.Okrzyk.wybierz")} <select name="okrzyk">${opcje}</select></label>`,
      buttons: [{ action: "ok", label: game.i18n.localize("EL.Okrzyk.rzuc"), default: true,
        callback: (ev, b) => b.form?.elements.okrzyk?.value ?? null }],
      rejectClose: false
    }));
    if (!id) return null;
    item = aktor.items.get(id) ?? item;
  }
  if (aktor.system.wybory && item.id !== zapamietany) await aktor.update({ [`system.wybory.okrzyki.${klucz}`]: item.id });
  // Okrzyk inny niż poprzedni (warunek z `okrzyk: "inny"`, Wolność Artystyczna): ten sam tylko ostrzega.
  if (WARUNKI_GDY[z.gdy]?.okrzyk === "inny" && aktor.pamiec) {
    const k = aktor._kluczeZdarzen(aktor.pamiec);
    if (ostatnieZdarzenie(aktor.pamiec, "okrzyk:", "walka", k) === zdarzenieOkrzyku(item.name))
      ui.notifications.warn(game.i18n.format("EL.Okrzyk.takiSamJakPoprzedni", { nazwa: item.name, zrodlo: z.nazwa ?? "" }));
  }
  return rzutOkrzyku(aktor, item, { szybki, koszt, pozycja: z.nazwa ?? "", grupa: z.grupa ?? "" });
}
