/**
 * Użycie pozycji z listy akcji i reakcji (zakładka Bitwa). Zdolność z wbudowanym działaniem (atak, Przygotowanie,
 * Zasłona, rzut Obrony, okrzyk, zaklęcie…) uruchamia istniejący kod, który sam zużywa Akcję albo Reakcję.
 * Pozostałe zużywają koszt (śledzi, nie blokuje) i pokazują opis w czacie.
 */
import { ostrzezenieWymaganiaCelu } from "./wymagania-celu.mjs";
import { SYSTEM_ID, ZASOBY, LECZENIE_DZIALANIA, IKONY_PRZEDMIOTOW, ATRYBUTY } from "../config.mjs";
import { WYCZERPANIE, wyczerpaniePoUzyciu } from "../rules/wyczerpanie.mjs";
import { kompendium } from "../kompendia.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { toAtak, atakOkazyjnyZdolnosci, pozycjaAtakuPogoni, pozycjaAtakuOkazyjnego } from "../rules/zdolnosci.mjs";
import { bronieDoAtaku, bronieZasiegu, bronStrozyciela } from "../rules/bron.mjs";
import { atakuj, rzutObrony, przeladuj } from "./atak.mjs";
import { testStatystyki, testUmiejetnosci, przeprowadzTest, wierszeTestu } from "./testy.mjs";
import { KLUCZ_OBRONY } from "./spor.mjs";
import { rzutZaklecia, rzutOkrzyku, okrzykZPozycji, ofiarowanie, wierszeZaklecia } from "./magia.mjs";
import { rozladowanieMocy, oczyszczenie, rozladowanieZPozycji } from "./emocje.mjs";
import { wywolanie, nalozenieDloni } from "./wiara.mjs";
import { biezacyUczestnik, oddajInicjatywe } from "./oddanie.mjs";
import { daneNakladania } from "./efekty-czasowe.mjs";
import { nakladanieDlaPozycji } from "../rules/efekty-czasowe.mjs";
import { uzyjPreparatu, uzyjReceptury, rzucPreparat } from "./preparaty.mjs";
import { uzyjKomendy } from "./towarzysze.mjs";
import { boom } from "./obszary-petardy.mjs";
import { wybierzKoszt, zapiszDzialanie } from "./ulgi.mjs";
import { wydajZasob, dodajBrawure } from "../rules/heroizm.mjs";
import { zaslonaPrzyZdolnosci } from "../rules/skrypty.mjs";
import { BRUDNE_SZTUCZKI, zdarzeniaBojowe } from "../rules/reakcje-bojowe.mjs";
import { OKRZYK_BESTII } from "../rules/okrzyki.mjs";
import { zdarzenieUzycia } from "../rules/pamiec.mjs";
import { zdarzeniaDzialania } from "../rules/ulgi.mjs";
import { wskazaneNieObok, wskazaneDalejNiz, przeciwnicyWIluzjach, wrogieZetony, sasiadujaZetony } from "./polozenie.mjs";
import { uzyjZdolnosciObszaru } from "./obszary-okrzyki.mjs";

import { czyZdolnoscZObszarem, zdolnoscZObszarem, przedAtakiemZObszarem } from "./obszary-zdolnosci.mjs";
import { oknoDialogu } from "../wyglad.mjs";
import { wyzwolenie } from "./wyzwolenie.mjs";
import { zapiszGuslo, efektyMagow, poWyzwoleniu, przedPowaleniem } from "./zdarzenia-magii.mjs";
import { jestGuslem } from "../rules/zdarzenia-magii.mjs";
import { ostrzezenieWarunku, jakUnik, unikPrzypadlosci, dobycie, wyborPostawySowy } from "./zdarzenia-akcji.mjs";
import { zdarzenieReakcji } from "../rules/zdarzenia-akcji.mjs";
import { ostrzezenieUsciskuRaka } from "./sprawcy.mjs";
import { rzuconeBronie, podniesZListy, trwaPodnoszenie } from "./podnoszenie.mjs";
import { zdejmujePoUzyciu } from "../rules/znaczniki.mjs";
import { normalizuj } from "../rules/arkana.mjs";
import { gniewMorza, odrzucenie, garscPylu } from "./zdarzenia-zapisane.mjs";

let podstawowe = [];

/** Podstawowe akcje z kompendium „Akcje i reakcje” (wczytywane raz, przy `ready`). */
export const podstawoweAkcje = () => podstawowe;

export async function wczytajPodstawoweAkcje() {
  const pakiet = kompendium("akcje");
  try {
    podstawowe = pakiet ? (await pakiet.getDocuments()).sort((a, b) => a.name.localeCompare(b.name, "pl")) : [];
  } catch (e) {
    console.warn(`${SYSTEM_ID} | Nie udało się wczytać kompendium akcji`, e);
    podstawowe = [];
  }
}

/** „Cień, poziom 4”, „Kusza” albo „” (podstawowe akcje). */
export function etykietaZrodla(z) {
  const poziom = z.poziom ? game.i18n.format("EL.Archetyp.poziomN", { numer: z.poziom }).toLowerCase() : "";
  return [z.zrodlo, poziom].filter(Boolean).join(", ");
}

/** Okno wyboru: Akcja czy Reakcja (koszt „akcja lub reakcja”) i broń ataku (gdy jest kilka). */
async function zapytaj(z, { wyborRodzaju, bronie, bezBroni = true }) {
  const L = k => game.i18n.localize(k);
  const e = foundry.utils.escapeHTML;
  const select = bronie
    ? `<label>${L("EL.Zdolnosc.bron")} <select name="bron">${bronie.map(b => `<option value="${b.id}">${e(b.name)}</option>`).join("")}${bezBroni ? `<option value="">${L("EL.Bron.bezBroni")}</option>` : ""}</select></label>`
    : "";
  const tekst = wyborRodzaju ? `<p>${game.i18n.format("EL.Zdolnosc.pytanie", { nazwa: e(z.nazwa) })}</p>` : "";
  const odczytaj = rodzaj => (ev, przycisk) => ({ rodzaj, bronId: przycisk.form?.elements.bron?.value ?? null });
  const buttons = wyborRodzaju
    ? [{ action: "akcja", label: L("EL.Zdolnosc.rodzaj.akcja"), default: true, callback: odczytaj("akcja") },
      { action: "reakcja", label: L("EL.Zdolnosc.rodzaj.reakcja"), callback: odczytaj("reakcja") }]
    : [{ action: "ok", label: L("EL.Zdolnosc.uzyj"), default: true, callback: odczytaj(z.koszt.rodzaj) }];
  return foundry.applications.api.DialogV2.wait(oknoDialogu({
    window: { title: z.nazwa }, content: `${tekst}${select}`, buttons, rejectClose: false
  }));
}

/**
 * Przeładowanie z listy: broń zdolności (Szybkie Przeładowanie łuku) albo wybór spośród broni w ręku, które
 * czekają na ładowanie. Gdy żadna nie czeka, tylko komunikat, bez kosztu.
 */
async function przeladujZListy(aktor, z, item, { szybki }) {
  const czeka = i => i.type === "bron" && i.system.ladowanie.laduje && !i.system.ladowanie.naladowana;
  const bronie = item?.type === "bron" ? [item].filter(czeka)
    : aktor.items.filter(i => czeka(i) && i.system.zalozona);
  if (!bronie.length) return ui.notifications.info(game.i18n.localize("EL.Uwaga.nicDoPrzeladowania"));
  let rodzaj = z.koszt.rodzaj === "wybor" ? "akcja" : z.koszt.rodzaj;
  let bron = bronie[0];
  if (!szybki && (z.koszt.rodzaj === "wybor" || bronie.length > 1)) {
    const odp = await zapytaj(z, { wyborRodzaju: z.koszt.rodzaj === "wybor", bronie: bronie.length > 1 ? bronie : null, bezBroni: false });
    if (!odp) return null;
    rodzaj = odp.rodzaj;
    if (odp.bronId) bron = aktor.items.get(odp.bronId) ?? bron;
  }
  // Przeładowanie w Biegu (Zwiadowca): Ataki Okazyjne z pola, na którym zaczął się ruch.
  return przeladuj(aktor, bron, { koszt: rodzaj, nazwa: z.nazwa, odStartu: item?.system?.skrypt === "przeladowanieWBiegu" });
}

/** Efekt nakładany przez zdolność. Efekt broni dokłada sam atak, więc tu go nie ma. */
const nakladanieZdolnosci = (aktor, item, opcje = {}) => item?.type === "bron" ? null : daneNakladania(aktor, item, opcje);

/**
 * Karta czatu zdolności: nazwa, koszt, źródło, opis; `dopisek`: tekst pod opisem (np. ile jest Kości Brawury);
 * `ulga`: źródło innego kosztu (efekt „ulga”, np. Wieczny Zamęt), wtedy koszt to „Wieczny Zamęt: Darmowa”;
 * `nakladanie`: dodatkowe efekty z przyciskiem „Nałóż” (daneNakladania), np. z atutu przy Komendzie (Pomocne Przeczucie);
 * `flagi`: dodatkowe flagi wiadomości (przyciski po podniesieniu broni, walka/cechy-podnoszenia.mjs).
 */
/**
 * Oddanie inicjatywy (walka/oddanie.mjs): tylko w turze tej postaci w trwającej walce. Wybór uczestnika, który działa
 * jeszcze po niej, koszt (Reakcja) i karta w czacie dopiero po ponownym sprawdzeniu tury, a na końcu zapis w walce:
 * tracker przestawia postać zaraz za wybranym i zaczyna turę następnego. Poza swoją turą tylko ostrzeżenie, bez kosztu.
 * Tak samo działa przycisk MG w trackerze (oddanieZTrackera woła tę pozycję listy akcji).
 */
async function oddanieInicjatywy(aktor, z, rodzaj, { ulga = "" } = {}) {
  const walka = game.combat;
  let karta = null;
  const cel = await oddajInicjatywe(walka, biezacyUczestnik(aktor, walka), async wybrany => {
    if (rodzaj === "akcja") await aktor.uzyjAkcji();
    else if (rodzaj === "reakcja") await aktor.uzyjReakcji();
    karta = await kartaZdolnosci(aktor, z, rodzaj, { ulga, dopisek: game.i18n.format("EL.Oddanie.dopisek", { cel: wybrany.name }) });
  });
  return cel ? karta : null;
}

export async function kartaZdolnosci(aktor, z, rodzaj = z.koszt.rodzaj, { dopisek = "", ulga = "", nakladanie: dodatkowe = [], razy = null, flagi = {} } = {}) {
  const e = foundry.utils.escapeHTML;
  const koszt = ulga ? game.i18n.format("EL.Ulga.wiersz", { zrodlo: ulga, koszt: game.i18n.localize(`EL.Zdolnosc.rodzaj.${rodzaj}`) })
    : z.koszt.rodzaj === "wybor" ? game.i18n.localize(`EL.Zdolnosc.rodzaj.${rodzaj}`) : z.koszt.tekst;
  // Wydany zasób (Brawurowy Popis, Łza Svara): „Kość Brawury −1, zostało 2”.
  const zasob = ZASOBY[z.zasob] && game.i18n.format("EL.Zasob.wydano", {
    zasob: game.i18n.localize(ZASOBY[z.zasob].etykieta), zostalo: aktor.system.heroizm?.[ZASOBY[z.zasob].pole] ?? 0 });
  const info = [koszt, zasob, etykietaZrodla(z)].filter(Boolean).join(" · ");
  const opis = z.opis ? await foundry.applications.ux.TextEditor.implementation.enrichHTML(z.opis, { relativeTo: aktor }) : "";
  // Obrażenia z polem `pozycja` tylko na karcie tej pozycji (Duszenie i Ugryzienie: jeden poziom, dwie Komendy).
  // `razy`: „Ile razy” z działania pozycji (Uzdrowienie Mnicha: rozładowane punkty Radości).
  const nakladanie = [nakladanieDlaPozycji(nakladanieZdolnosci(aktor, aktor.items.get(z.itemId), { razy }), z.nazwa), ...dodatkowe].filter(Boolean).map(d => ({ ...d, uzycie: true }));
  // `uzycie`: to użycie zdolności, a nie sam opis wysłany na czat (liczy się przy samoczynnym nakładaniu).
  // Jeden efekt jako obiekt, jak w starszych wiadomościach; kilka jako lista.
  return naCzat(`<h3>${e(z.nazwa)}</h3><p><em>${e(info)}</em></p>${opis}${dopisek ? `<p>${e(dopisek)}</p>` : ""}`,
    { aktor, nakladanie: nakladanie.length > 1 ? nakladanie : nakladanie[0] ?? null, flagi });
}

/** Wbudowane działania, które same piszą w czacie (bez karty zdolności z informacją o wydanym zasobie). */
/**
 * Wbudowane działania bez pytania o koszt z efektów „ulga”: płacą same (Unik i Parowanie: pozycje w oknie obrony),
 * nie mają kosztu albo nie są działaniem w turze.
 */
const BEZ_ULG = ["unik", "parowanie", "odskok", "wyzwolenie", "bieg", "przygotowanie", "magiczneGesty", "rozladowanie", "oczyszczenie", "wywolanie", "wylaczenie"];

const WLASNY_KOMUNIKAT = ["przygotowanie", "zaslona", "zaslonaPrzeciw", "celowanie", "oznaczenie", "oznaczenieWszystkich", "magiczneGesty", "precyzja", "poteznyAtak", "zamach"];

/**
 * Użyj zdolności z listy.
 * @param {Actor} aktor
 * @param {object} z         pozycja z `zdolnosciPostaci` (rules/zdolnosci.mjs)
 * @param {{szybki?: boolean, wariant?: string|null}} [o]  Shift: bez okien (Akcja, pierwsza broń);
 *   `wariant`: statystyka rzutu Wyzwolenia (hart | zwinnosc); `rzecz`: id broni albo tarczy wskazanej do Dobycia
 */
export async function uzyjZdolnosci(aktor, z, { szybki = false, wariant = null, rzecz = "" } = {}) {
  const item = z.itemId ? aktor.items.get(z.itemId) : null;
  const wynik = await uzyjPozycji(aktor, z, item, { szybki, wariant, rzecz });
  // Jednorazowy znacznik z Litanii (Boska Moc, Wieczny Stróż…): efekt znika po użyciu swojej pozycji (rules/znaczniki.mjs).
  if (zdejmujePoUzyciu(item, wynik, { wywolanie: z.wywolanie, wariant }) && aktor.items.get(item.id)) {
    await item.delete();
    await naCzat(`<p>${foundry.utils.escapeHTML(game.i18n.format("EL.Znacznik.zdjety", { nazwa: aktor.name, efekt: item.name }))}</p>`, { aktor });
  }
  return wynik;
}

/** Użycie pozycji listy akcji (uzyjZdolnosci bez zdejmowania jednorazowego znacznika). */
async function uzyjPozycji(aktor, z, item, { szybki = false, wariant = null, rzecz = "" } = {}) {
  // Dobycie broni miotanej (Specjalizacja: Miotana) i Odebranie: podnoszą rzuconą broń, a koszt i zapis Dobycia robi samo
  // Dobycie (walka/podnoszenie.mjs). Bez rzuconej broni zostaje zwykłe ogłoszenie pozycji.
  const podnosi = { wyrwanieMiotanej: "reakcja", odebranie: "darmowa" }[item?.system?.skrypt];
  if (podnosi && trwaPodnoszenie(aktor)) return null;
  if (podnosi && podnosi === z.koszt?.rodzaj && rzuconeBronie(aktor).length) return podniesZListy(aktor, { nazwa: z.nazwa, koszt: podnosi, szybki });
  // Pozycja z warunkiem z pamięci walki (Płynny Ruch po Dobyciu): bez warunku tylko ostrzeżenie.
  ostrzezenieWarunku(aktor, z);
  // Wskazany cel bez stanu albo warunku z `czasowy.wymagaCelu` (Rozszarpanie hieny, Obrona): tylko ostrzeżenie.
  ostrzezenieWymaganiaCelu(aktor, item);
  // Uścisk Raka: ile razy w turze, według nałożonych Unieruchomień (walka/sprawcy.mjs).
  if (item?.system?.skrypt === "usciskRaka") ostrzezenieUsciskuRaka(aktor, z);
  if (z.uzycie === "okrzyk") return item && rzutOkrzyku(aktor, item, { szybki });
  if (z.uzycie === "zaklecie") return item && rzutZaklecia(aktor, item, { szybki });
  // Okrzyk z pozycji (Wybrany Okrzyk, Drwina, ramka Zamęt): wybór Okrzyku i rzut z kosztem pozycji.
  if (z.wywolanie === "okrzyk") return okrzykZPozycji(aktor, z, { szybki, koszt: z.koszt.rodzaj === "wybor" ? "akcja" : z.koszt.rodzaj });

  if (z.wywolanie === "przeladowanie") return przeladujZListy(aktor, z, item, { szybki });
  // Komenda Zwierzęcego Towarzysza (efekt „komenda”): działa towarzysz, właściciel płaci koszt.
  if (z.wywolanie === "komenda") return uzyjKomendy(aktor, z, { szybki });
  // Podpalenie (Piroman) i Zmyłka (Saper): rzut preparatem z pozycji listy akcji (walka/preparaty.mjs).
  const skryptRzutu = item?.system?.skrypt;
  if (skryptRzutu === "podpalenie" || skryptRzutu === "zmylka") {
    const podpalenie = skryptRzutu === "podpalenie";
    return rzucPreparat(aktor, { rodzaj: podpalenie ? "oliwa" : "petarda", z, podpalenie, zmylka: !podpalenie, szybki,
      koszt: ["akcja", "reakcja", "darmowa"].includes(z.koszt?.rodzaj) ? z.koszt.rodzaj : "akcja" });
  }
  // Zionięcie, Trujący Rzyg, Język Płomieni: test, potem stożek albo linia na mapie (walka/obszary-zdolnosci.mjs).
  if (czyZdolnoscZObszarem(skryptRzutu)) return zdolnoscZObszarem(aktor, z, skryptRzutu, { szybki });

  // Rozpraszający Krzyk Gryfa: Akcja Dodatkowa bestii, która jest Okrzykiem przeciw Hartowi wszystkich w zasięgu.
  if (skryptRzutu === "okrzykBestii") {
    return rzutOkrzyku(aktor, item, { szybki, koszt: z.koszt?.rodzaj === "reakcja" ? "reakcja" : "akcja", pozycja: z.nazwa, grupa: z.grupa, pola: OKRZYK_BESTII });
  }

  // Pozycja, która wydaje Kość Brawury albo Łzę Svara: bez zasobu tylko komunikat. Atak i Celowanie płacą dopiero
  // po wykonaniu (przerwane okno nic nie zabiera), reszta od razu.
  const brakZasobu = () => ui.notifications.warn(game.i18n.format("EL.Zasob.brak", { zasob: game.i18n.localize(ZASOBY[z.zasob].etykieta) }));
  if (ZASOBY[z.zasob] && !wydajZasob(aktor.system.heroizm, z.zasob)) return brakZasobu();
  // Wydatek liczony przy zapłacie z bieżących danych: kość wydana w czasie otwartego okna nie wraca.
  const zaplac = async () => {
    if (!ZASOBY[z.zasob]) return;
    const wydatek = wydajZasob(aktor.system.heroizm, z.zasob);
    if (wydatek) await aktor.update({ [wydatek.pole]: wydatek.wartosc });
    else brakZasobu();
  };

  const atak = toAtak(z);
  // Zdolność broni atakuje tą bronią; inaczej wybór spośród założonych broni postaci (atak za Reakcję z rodzajem,
  // np. Atak Wręcz Pikującego Sokoła: tylko broń tego rodzaju).
  const { bronie, pytaj, wbudowane } = bronieDoAtaku(atak && item?.type !== "bron" ? bronieZasiegu(aktor.items.filter(i => i.type === "bron"), z.zasieg) : []);
  let rodzaj = z.koszt.rodzaj;
  let bron = item?.type === "bron" ? item : bronie[0] ?? null;
  const wyborRodzaju = rodzaj === "wybor";
  if (!szybki && (wyborRodzaju || pytaj)) {
    const odp = await zapytaj(z, { wyborRodzaju, bronie: pytaj ? bronie : null, bezBroni: wbudowane && z.zasieg !== "dystans" });
    if (!odp) return null;
    rodzaj = odp.rodzaj;
    if (odp.bronId !== null) bron = aktor.items.get(odp.bronId) ?? null;
  } else if (wyborRodzaju) rodzaj = "akcja";

  if (atak) {
    // Podstawowy Atak nie potrzebuje opisu na karcie; zdolność (Jedno Kłucie…) daje swój tytuł i opis.
    // `skrypt`: skrypt atutu, z którego jest ramka (Tysiąc Cięć zmienia pulę i obrażenia ataku).
    const zdolnosc = z.grupa === "podstawowe" ? null
      : { nazwa: z.nazwa, opis: z.opis, nakladanie: nakladanieZdolnosci(aktor, item), skrypt: item?.system?.skrypt ?? "", itemId: item?.id ?? "" };
    // Prószenie, Taniec Motyla: Pył na mapie (walka/obszary-zdolnosci.mjs).
    if (zdolnosc && !(await przedAtakiemZObszarem(aktor, zdolnosc, bron, { szybki }))) return null;
    // Atak Okazyjny: wydana Reakcja albo darmowy Atak Okazyjny z atutu (atuty z warunkiem „okazyjny”, np. Kolce);
    // atak za Reakcję (Mordercze Tempo, Pikujący Sokół) nim nie jest.
    const okazyjny = atakOkazyjnyZdolnosci(z, rodzaj);
    // Zdolność z listy (Grad Ciosów): ulgi kosztu tej zdolności jako pozycje w oknie ataku (Wir Pięści).
    // Podstawowy Atak i Atak Okazyjny to „akcja” o swojej nazwie (Litania Natychmiastowej Odpowiedzi: Atak Okazyjny
    // bez Reakcji).
    const ulgi = zdolnosc ? [{ cel: "zdolnosc", nazwa: z.nazwa, grupa: z.grupa }] : z.grupa === "podstawowe" ? [{ cel: "akcja", nazwa: z.nazwa }] : [];
    const wynik = await atakuj(aktor, bron, { szybki, koszt: rodzaj, zdolnosc, okazyjny, ulgi, zasieg: z.zasieg ?? "" });
    if (wynik) await zaplac();
    // Prószenie: co czwarta garść zmniejsza Ilość Pyłu (walka/zdarzenia-zapisane.mjs).
    if (wynik && zdolnosc?.pylProszenia) await garscPylu(aktor, zdolnosc.pylProszenia);
    return wynik;
  }

  // Inny koszt z efektu „ulga” (Błyskawiczna Pomoc, Wieczny Zamęt…): sam albo do wyboru w oknie. Podstawowa akcja
  // (Ruch, Zasłona, Interakcja…) to też „akcja” o swojej nazwie (Napad: pierwszy Ruch w walce bez Akcji).
  // Reakcja broni w ręku to też „reakcjaBojowa” o swojej nazwie (Szybkie Unieruchomienie: pierwsze w turze darmowe).
  const co = [{ cel: "zdolnosc", nazwa: z.nazwa, grupa: z.grupa }, ...(z.grupa === "podstawowe" ? [{ cel: "akcja", nazwa: z.nazwa }] : []),
    ...(item?.type === "bron" && z.koszt?.rodzaj === "reakcja" ? [{ cel: "reakcjaBojowa", nazwa: z.nazwa }] : [])];
  let ulga = "";
  if ((rodzaj === "akcja" || rodzaj === "reakcja") && !BEZ_ULG.includes(z.wywolanie)) {
    const wybrany = await wybierzKoszt(aktor, co, rodzaj, { szybki });
    if (!wybrany) return null;
    rodzaj = wybrany.koszt;
    ulga = wybrany.zrodlo;
  }
  // Zapis w pamięci walki po działaniu (która to Pomocna Dłoń w turze), tylko dla postaci z efektem „ulga”.
  // null albo false: działanie przerwane (zamknięte okno), więc się nie liczy.
  // Do tego użycie pozycji po nazwie („uzycie:ruch”: Ruch, Sterowanie, Rozbicie dla pamięci zdarzeń).
  // Gusła zapamiętane dla Echa (Lirnik, walka/zdarzenia-magii.mjs).
  const zapisz = async wynik => {
    if (wynik !== null && wynik !== false) {
      // Reakcja po nazwie (Sowia Strategia: dwie takie same reakcje w turze; Nadpobudliwość).
      await zapiszDzialanie(aktor, co, [zdarzenieUzycia(z.nazwa), ...(rodzaj === "reakcja" ? [zdarzenieReakcji(z.nazwa)] : []), ...zdarzeniaBojowe(z, item?.type)]);
      await zapiszGuslo(aktor, z);
    }
    return wynik;
  };

  // Nałożenie Dłoni (Kapelan): test Magii jako Inkantacja Wiary i karta leczenia za sukcesy (walka/wiara.mjs).
  if (item?.system?.skrypt === "nalozenieDloni") return zapisz(await nalozenieDloni(aktor, item, { szybki, koszt: ["reakcja", "darmowa"].includes(rodzaj) ? rodzaj : "akcja" }));
  // Preparat w ramach reakcji (Zawsze pod ręką): wybór receptury, zużycie i karta z przyciskiem „Nałóż”.
  if (z.wywolanie === "uzyciePreparatu") return zapisz(await uzyjReceptury(aktor, z, { koszt: rodzaj, szybki, ulga }));

  switch (z.wywolanie) {
    // Widzę twój słaby punkt!: 3 znaczniki Celowania naraz (najwyżej limit Celowania).
    case "pelneCelowanie": {
      const ok = await aktor.celuj({ koszt: rodzaj, ile: 3 });
      if (ok) await zaplac();
      return zapisz(ok);
    }
    // Pozostałe działania z zasobem (Łzy, Akt Brawury): efekt na postaci i karta z opisem w czacie.
    case "szal": await zaplac(); await aktor.zmienStan("szal", 1, { otrzymany: false }); return zapisz(await kartaZdolnosci(aktor, z, rodzaj, { ulga }));
    case "leczenie":
      await zaplac();
      await aktor.modifyTokenAttribute("zdrowie", LECZENIE_DZIALANIA, true);
      return zapisz(await kartaZdolnosci(aktor, z, rodzaj, { ulga }));
    case "brawura": {
      const h = aktor.system.heroizm ?? {};
      const brawura = dodajBrawure(h.brawura, h.brawuraMax);
      await aktor.update({ "system.heroizm.brawura": brawura });
      return zapisz(await kartaZdolnosci(aktor, z, rodzaj, { ulga, dopisek: game.i18n.format("EL.Zasob.zdobytaBrawura", { ile: brawura }) }));
    }
  }
  // Działania z własnym komunikatem (Mam Was!: Zamach, Nigdy mnie nie trafisz!: Zasłona) nie mówią o zasobie: dopisek.
  const zaplacZDopiskiem = async () => {
    await zaplac();
    if (ZASOBY[z.zasob] && WLASNY_KOMUNIKAT.includes(z.wywolanie)) {
      await naCzat(`<p>${foundry.utils.escapeHTML(z.nazwa)}: ${foundry.utils.escapeHTML(game.i18n.format("EL.Zasob.wydano", {
        zasob: game.i18n.localize(ZASOBY[z.zasob].etykieta), zostalo: aktor.system.heroizm?.[ZASOBY[z.zasob].pole] ?? 0 }))}</p>`, { aktor });
    }
  };
  // Celowanie, Oznaczenie i Precyzja pytają o cel: zasób płaci się dopiero po wyborze (zamknięte okno nic nie zabiera).
  const poCelu = { celowanie: {}, oznaczenie: { oznaczenie: true }, oznaczenieWszystkich: { wszystkie: true } };
  if (z.wywolanie in poCelu || z.wywolanie === "precyzja") {
    // Widzę was (oznaczenieWszystkich): Oznaczenie wszystkich wskazanych przeciwników, bez znacznika Celowania. Z mapy
    // system sam wskazuje przytomnych przeciwników, którzy sąsiadują z postacią; bez żetonów zostają wskazani przez gracza.
    if (z.wywolanie === "oznaczenieWszystkich") wskazSasiednichPrzeciwnikow(aktor);
    const ok = z.wywolanie === "precyzja" ? await aktor.precyzja({ koszt: rodzaj }) : await aktor.celuj({ ...poCelu[z.wywolanie], ...(z.ile > 1 ? { ile: z.ile } : {}), koszt: rodzaj });
    if (ok) await zaplacZDopiskiem();
    return zapisz(ok);
  }
  // Przyjęcie: Zasłona przeciw postaci wskazanej klawiszem T; bez wskazanej nic nie zabiera.
  const celZaslony = z.wywolanie === "zaslonaPrzeciw" ? [...(game.user.targets ?? [])].map(t => t.actor).find(Boolean) : null;
  if (z.wywolanie === "zaslonaPrzeciw" && !celZaslony) return ui.notifications.warn(game.i18n.localize("EL.Efekt.brakCelu"));
  // Rozładowanie z pozycji (Radosna Pomoc, Oczyszczenie, Uzdrowienie Mnicha): Moc emocji schodzi sama, a przy Uzdrowieniu
  // wybrana liczba punktów trafia do „Ile razy” na karcie (walka/emocje.mjs → rozladowanieZPozycji). Zamknięte okno nic nie zabiera.
  const rozladowanie = await rozladowanieZPozycji(aktor, item);
  if (rozladowanie === null) return null;
  await zaplacZDopiskiem();

  // Ofiarowanie: Koncentracja rośnie przed Inkantacją; wynik dopisany do karty zdolności poniżej.
  let dopisekMagii = rozladowanie.dopisek ?? "";
  // Dobycie rzuconej broni: przyciski z cech postaci na karcie.
  let podniesione = null;
  switch (z.wywolanie) {
    case "ofiarowanie": dopisekMagii = await ofiarowanie(aktor); break;
    // Darmowe Przygotowanie (Litania Wiecznego Stróża): +1 Reakcja bez Akcji.
    case "przygotowanie": await aktor.przygotowanie({ akcja: rodzaj !== "darmowa" }); return true;
    // Darmowa akcja (Litania Boskiej Mocy): +1 Akcja.
    case "dodatkowaAkcja":
      await aktor.update({ "system.akcje.wartosc": aktor.system.akcje.wartosc + 1 });
      return zapisz(await kartaZdolnosci(aktor, z, rodzaj, { ulga, dopisek: game.i18n.format("EL.Znacznik.dodatkowaAkcja", { nazwa: aktor.name }) }));
    // Wyłączenie (atut): Rozładowanie, a karta mówi, ile postaci wyłączyć z Wyładowania zamiast skutku Rozładowania.
    case "wylaczenie": return zapisz(await rozladowanieMocy(aktor, { wylaczenie: z.nazwa }));
    // Jeden zapis pamięci: „zaslona” razem z ulgami i użyciem pozycji.
    case "zaslona": return aktor.uzyjZaslony({ koszt: rodzaj, zdarzenia: [...zdarzeniaDzialania(co), zdarzenieUzycia(z.nazwa)] });
    case "zaslonaPrzeciw": return aktor.uzyjZaslonyPrzeciw({ koszt: rodzaj, cel: celZaslony, zdarzenia: [...zdarzeniaDzialania(co), zdarzenieUzycia(z.nazwa)] });
    case "magiczneGesty": return aktor.magiczneGesty();
    // Magia: działania same płacą Reakcję albo Akcję i piszą w czacie.
    case "rozladowanie": return rozladowanieMocy(aktor);
    case "oczyszczenie": return oczyszczenie(aktor);
    case "wywolanie": return wywolanie(aktor, { szybki, koszt: rodzaj === "reakcja" ? "reakcja" : "akcja" });
    case "poteznyAtak": return zapisz(await aktor.poteznyAtak({ koszt: rodzaj }));
    case "zamach": return zapisz(await aktor.zamach({ koszt: rodzaj }));
    case "brudneSztuczki": return zapisz(await brudneSztuczki(aktor, z, rodzaj, { szybki, ulga }));
    // Unieruchomienie z broni, atutu (Owinięcie) albo Gryfa: przygotowuje następny atak.
    case "unieruchomienie":
      await aktor.update({ "system.walka.unieruchomienie": true, ...kosztReakcji(aktor, rodzaj) });
      return zapisz(await kartaZdolnosci(aktor, z, rodzaj, { ulga, dopisek: game.i18n.localize("EL.Walka.unieruchomienieGotowe") }));
    case "falujacaZaslona": return zapisz(await falujacaZaslona(aktor, z, item, rodzaj, { szybki }));
    case "pogon": return zapisz(await pogon(aktor, z, rodzaj, { szybki }));
    case "taranowanie": return zapisz(await taranowanie(aktor, rodzaj, { szybki }));
    case "atakAtrybutem": return zapisz(await atakAtrybutem(aktor, z, item, rodzaj, { szybki }));
    case "kontrczarowanie": return zapisz(await kontrczarowanie(aktor, z, item, rodzaj, { szybki }));
    case "akcjaZaReakcje": return zapisz(await akcjaZaReakcje(aktor, z, rodzaj, { ulga }));
    case "oddanieInicjatywy": return zapisz(await oddanieInicjatywy(aktor, z, rodzaj, { ulga }));
    // Sztandar (Wbij albo podnieś), Pieśń, Obdarowanie: obszary Okrzyków (walka/obszary-okrzyki.mjs).
    case "sztandar": case "piesn": case "obdarowanie": return zapisz(await uzyjZdolnosciObszaru(aktor, z, rodzaj, { szybki }));
    // Boom! (Saper): wybór Miny postaci na scenie i karta wybuchu (walka/obszary-petardy.mjs).
    case "boom": return zapisz(await boom(aktor, z, rodzaj, { szybki }));
    case "unik": case "parowanie": return rzutObrony(aktor, z.wywolanie, { szybki });
    // Odskok płaci Reakcję po rzucie; ulgi (Czmychnięcie, Trofeum z Jelenia) to pozycje kosztu w oknie rzutu.
    case "odskok": return testStatystyki(aktor, "odskok", { szybki, ulgi: co.filter(c => c.cel === "akcja"), uwaga: uwagaOdskoku(aktor) });
    // Mignięcie: jakby Unik (zdarzenie „unik” w pamięci walki), bez rzutu i bez Reakcji.
    case "jakUnik": return jakUnik(aktor, z, dopisek => kartaZdolnosci(aktor, z, rodzaj, { ulga, dopisek }));
    case "unikPrzypadlosci": return unikPrzypadlosci(aktor, z, dopisek => kartaZdolnosci(aktor, z, rodzaj, { ulga, dopisek }));
    // Dobycie: wybór broni i tarcz do ręki (Podwójne Dobycie: dwie rzeczy).
    case "dobycie": {
      podniesione = await dobycie(aktor, z, { szybki, rzecz });
      if (!podniesione) return null;
      dopisekMagii = podniesione.opis;
      break;
    }
    // Preparat w walce (Podpalona Broń, Tatuaż Mazari): wybór receptury i efekt na postaci.
    case "preparat": return item && zapisz(await uzyjPreparatu(aktor, item, { koszt: rodzaj, szybki }));
    case "wyzwolenie":
      // Przyciski Hart / Zwinność / Percepcja (walka/wyzwolenie.mjs); klik w samą nazwę tylko pokazuje opis.
      // Wyzwolenie spod Łańcucha albo Zaklęcia Umysłu maga: Zaciskające się więzy, Ostatni Rozkaz (walka/zdarzenia-magii.mjs).
      if (["hart", "zwinnosc", "percepcja"].includes(wariant)) {
        // Darmowe Wyzwolenie (Litania Zrzucenia Kajdanów) nie zużywa Reakcji.
        // Efekty sprzed testu: przy „System nakłada sam” udany test może je zdjąć, zanim ruszą zdolności maga.
        const przed = efektyMagow(aktor);
        const wynik = await wyzwolenie(aktor, wariant, { szybki, reakcja: rodzaj !== "darmowa" });
        await poWyzwoleniu(aktor, wynik, wariant, przed);
        return wynik;
      }
      break;
    // Akcję zabiera sam rzut (testStatystyki).
    case "bieg": return testStatystyki(aktor, "bieg", { szybki });
  }

  // Postawa Sowy: wybór typu akcji, który prowokuje Atak Okazyjny (pamięć walki, do twojej następnej tury).
  if (item?.system?.skrypt === "postawaSowy" && !z.wywolanie) {
    const typ = await wyborPostawySowy(aktor, z, { szybki });
    if (!typ) return null;
    dopisekMagii = game.i18n.format("EL.ZdarzeniaAkcji.postawaSowyDopisek", { typ });
  }
  // Zdolność na postać obok (skrypt `celObok`, Obrona): ostrzeżenie, gdy wskazana postać nie stoi obok (śledzi, nie blokuje).
  // Powalenie (Granatowi Magowie): cele ostatniej Intencji wskazane same, ostrzeżenie przy innej Intencji.
  if (item?.system?.skrypt === "powalenieIntencji") przedPowaleniem(aktor);
  // Przerażające Wizje (Szarzy Magowie): przeciwnicy w obszarach Iluzji postaci; z Koszmarem wskazani wszyscy.
  if (item?.system?.skrypt === "przerazajaceWizje") dopisekMagii = [dopisekMagii, przerazajaceWizje(aktor, z)].filter(Boolean).join(" ");
  if (item?.system?.skrypt === "celObok") {
    // Stróżyciel w ręku (skrypt broni `strozyciel`): reakcja Obrona sięga sojusznika w zasięgu tej broni.
    const strozyciel = normalizuj(z.nazwa) === normalizuj("Obrona") ? bronStrozyciela(aktor.items.contents ?? [...aktor.items]) : null;
    const zasieg = strozyciel ? Math.max(1, Number.parseFloat(strozyciel.system.zasieg) || 1) : 0;
    if (strozyciel) for (const cel of wskazaneDalejNiz(aktor, zasieg)) ui.notifications.warn(game.i18n.format("EL.Uwaga.celPozaZasiegiemBroni", { zrodlo: z.nazwa, cel, bron: strozyciel.name, zasieg }));
    else for (const cel of wskazaneNieObok(aktor)) ui.notifications.warn(game.i18n.format("EL.Uwaga.celNieObok", { zrodlo: z.nazwa, cel }));
  }
  // Gniew Morza (Beregowie, Rzeczniacy z Beregu): Szał w efekcie, który mija po rundzie bez ataku; Odrzucenie (Granatowi
  // Magowie): Pchnięcie po Przygotowaniu wskazuje postacie na wszystkich polach wokół (walka/zdarzenia-zapisane.mjs).
  if (normalizuj(z.nazwa) === normalizuj("Gniew Morza")) dopisekMagii = [dopisekMagii, await gniewMorza(aktor)].filter(Boolean).join(" ");
  if (normalizuj(z.nazwa) === normalizuj("Pchnięcie")) dopisekMagii = [dopisekMagii, odrzucenie(aktor)].filter(Boolean).join(" ");
  if (rodzaj === "akcja") await aktor.uzyjAkcji();
  else if (rodzaj === "reakcja") await aktor.uzyjReakcji();
  // Bezpieczne Rozbicie: Rozbicie liczy się jak użycie Zasłony (premia w oknie obrony do następnej tury; kolejna się dodaje).
  const zaslona = zaslonaPrzyZdolnosci(aktor.system.skrypty ?? [], z.nazwa);
  if (zaslona) await aktor.update({ "system.zaslona.ile": (aktor.system.zaslona.ile ?? 0) + 1 });
  // Dodatkowy Głos (Szeptun 2): przycisk „Nałóż” Szeptów na dodatkowy cel i lista postaci, które mają już Szepty.
  const glos = z.wywolanie === "dodatkowyGlos" ? dodatkowyGlos(aktor) : null;
  if (glos?.dopisek) dopisekMagii = [dopisekMagii, glos.dopisek].filter(Boolean).join(" ");
  // Krwawe Gusła (Szeptun 7): karta Guseł ma też „Nałóż” z efektem tej zdolności (obrażenia od Krwawienia celu).
  const krwawe = jestGuslem(z) ? (aktor.system.skrypty ?? []).filter(x => x.skrypt === "krwaweGusla")
    .map(x => daneNakladania(aktor, aktor.items.get(x.id))).filter(Boolean) : [];
  return zapisz(await kartaZdolnosci(aktor, z, rodzaj, { ulga, razy: rozladowanie.razy, nakladanie: [...(glos?.nakladanie ?? []), ...krwawe, ...(podniesione?.nakladanie ?? [])], flagi: podniesione?.flagi ?? {},
    dopisek: [zaslona ? game.i18n.format("EL.Atut.skrypty.zaslonaPrzyZdolnosci", { zrodlo: zaslona.zrodlo, wartosc: aktor.system.zaslona.ile > 1 ? aktor.system.zaslona.laczna : aktor.system.zaslona.wartosc }) : "", dopisekMagii]
      .filter(Boolean).join(" ") }));
}

/**
 * Widzę was: wskazanie (klawisz T) przytomnych przeciwników, których żetony sąsiadują z żetonem postaci na bieżącej scenie.
 * Bez żetonu postaci albo bez sąsiadującego przeciwnika wskazane zostają jak były (gracz wskazuje sam).
 */
function wskazSasiednichPrzeciwnikow(aktor) {
  const obok = (wrogieZetony(aktor) ?? []).filter(t => sasiadujaZetony(aktor, t.document.uuid) === true);
  if (obok.length) canvas.tokens.setTargets(obok.map(t => t.id));
}

/**
 * Przerażające Wizje: dopisek z przeciwnikami w obszarach Iluzji postaci (walka/polozenie.mjs → przeciwnicyWIluzjach).
 * Jeden przeciwnik albo Koszmar (skrypt `koszmar`: Ucieczka dla wszystkich) wskazuje ich jako cele. Bez żetonu na
 * bieżącej scenie nic (jak dotąd); bez przeciwnika w Iluzji ostrzeżenie (śledzi, nie blokuje).
 */
function przerazajaceWizje(aktor, z) {
  const w = przeciwnicyWIluzjach(aktor);
  if (w === null) return "";
  const F = (k, d) => game.i18n.format(k, d);
  if (!w.length) {
    ui.notifications.warn(F("EL.Iluzja.wizjeNikt", { zrodlo: z.nazwa }));
    return F("EL.Iluzja.wizjeNikt", { zrodlo: z.nazwa });
  }
  const koszmar = (aktor.system.skrypty ?? []).find(s => s.skrypt === "koszmar");
  if (koszmar || w.length === 1) canvas.tokens.setTargets(w.map(d => d.id));
  const kto = w.map(d => d.name).join(", ");
  return koszmar ? F("EL.Iluzja.koszmar", { zrodlo: koszmar.zrodlo, kto }) : F("EL.Iluzja.wizje", { zrodlo: z.nazwa, kto });
}

/**
 * Dodatkowy Głos: efekt Szeptów rzucającego (modlitwa „Szepty”, znacznik na celu) do nałożenia na dodatkowy cel
 * i postacie, które mają już jego Szepty (efekt o kluczu tej modlitwy). Bez Szeptów na karcie: tylko dopisek.
 * @returns {{nakladanie: object[], dopisek: string}}
 */
function dodatkowyGlos(aktor) {
  const szepty = aktor.items.find(i => i.type === "modlitwa" && normalizuj(i.name) === normalizuj("Szepty"));
  if (!szepty) return { nakladanie: [], dopisek: game.i18n.localize("EL.Znacznik.brakSzeptow") };
  const d = daneNakladania(aktor, szepty);
  const pod = (canvas?.tokens?.placeables ?? []).map(t => t.actor).filter(a => a?.items?.some(i => i.type === "efekt" && i.system.klucz === szepty.uuid));
  const nazwy = [...new Set(pod.map(a => a.name))];
  return { nakladanie: d ? [d] : [],
    dopisek: nazwy.length ? game.i18n.format("EL.Znacznik.podSzeptami", { nazwy: nazwy.join(", ") }) : game.i18n.localize("EL.Znacznik.niktPodSzeptami") };
}

/**
 * Akcja w ramach reakcji (Dziki Ruch): −1 Reakcja (koszt pozycji), +1 Akcja i kolejny poziom Zmęczenia w efekcie
 * „Wyczerpanie” (rules/wyczerpanie.mjs), który trwa do końca następnej tury postaci. Drugie użycie w tej samej turze
 * tylko ostrzega (śledzi, nie blokuje).
 */
async function akcjaZaReakcje(aktor, z, rodzaj, { ulga = "" } = {}) {
  const stary = aktor.items.find(i => i.type === "efekt" && i.system.klucz === WYCZERPANIE.klucz);
  const walka = game.combat;
  const wTurze = !!walka?.started && walka.combatant?.actor?.uuid === aktor.uuid;
  if (wTurze && stary?.system.swiezy) ui.notifications.warn(game.i18n.format("EL.Wyczerpanie.drugiRaz", { zrodlo: z.nazwa }));
  const dane = wyczerpaniePoUzyciu(stary?.system ?? null, { wTurze });
  const zmiany = { "system.akcje.wartosc": aktor.system.akcje.wartosc + 1 };
  if (rodzaj === "reakcja") zmiany["system.reakcje.wartosc"] = aktor.system.reakcje.wartosc - 1;
  await aktor.update(zmiany);
  if (stary) {
    await stary.update({ "system.stany": dane.stany, "system.tury": dane.tury, "system.swiezy": dane.swiezy, "system.aktywna": true });
  } else {
    await aktor.createEmbeddedDocuments("Item", [{
      name: game.i18n.localize("EL.Wyczerpanie.nazwa"), type: "efekt", img: IKONY_PRZEDMIOTOW.efekt,
      system: { efekty: [], stany: dane.stany, tury: dane.tury, swiezy: dane.swiezy, koniec: dane.koniec, zrodlo: `${aktor.name}: ${z.nazwa}`,
        klucz: WYCZERPANIE.klucz, aktywna: true, uzywajacy: "" }
    }]);
  }
  return kartaZdolnosci(aktor, z, rodzaj, { ulga, dopisek: game.i18n.format("EL.Wyczerpanie.dopisek", { nazwa: aktor.name, poziom: dane.stany[0].poziom }) });
}

/**
 * Stado Hyżar: okno Odskoku w twojej turze przypomina, że atut pozwala na Odskok w dowolnym momencie tury (Ucieczka
 * ze strony to Odskok, docs/DO-DECYZJI.md).
 */
export function uwagaOdskoku(aktor) {
  const s = (aktor.system.skrypty ?? []).find(x => x.skrypt === "stadoHyzar");
  const walczacy = game.combat?.started ? game.combat.combatant : null;
  return s && walczacy && aktor.jestWalczacym?.(walczacy) ? game.i18n.format("EL.ZdarzeniaAkcji.stadoHyzar", { zrodlo: s.zrodlo }) : "";
}

/** Zmiana danych postaci za koszt pozycji (śledzi, nie blokuje). */
const kosztReakcji = (aktor, rodzaj) => rodzaj === "akcja" ? { "system.akcje.wartosc": aktor.system.akcje.wartosc - 1 }
  : rodzaj === "reakcja" ? { "system.reakcje.wartosc": aktor.system.reakcje.wartosc - 1 } : {};

/**
 * Brudne Sztuczki: wybór efektu, który zastąpi obrażenia od Przebić następnego ataku bez broni (rules/reakcje-bojowe.mjs).
 * Zamknięte okno nic nie zabiera; Shift: Odepchnięcie bez pytania.
 */
async function brudneSztuczki(aktor, z, rodzaj, { szybki = false, ulga = "" } = {}) {
  const L = k => game.i18n.localize(k), e = foundry.utils.escapeHTML;
  const [domyslna] = Object.keys(BRUDNE_SZTUCZKI);
  const wybor = szybki ? domyslna : await foundry.applications.api.DialogV2.wait(oknoDialogu({
    window: { title: z.nazwa }, rejectClose: false,
    content: `<p>${e(L("EL.BrudnaSztuczka.pytanie"))}</p>${Object.entries(BRUDNE_SZTUCZKI).map(([k, s]) =>
      `<label class="ulga"><input type="radio" name="sztuczka" value="${k}"${k === domyslna ? " checked" : ""}> <strong>${e(L(s.nazwa))}</strong>: ${e(L(s.opis))}</label>`).join("<br>")}`,
    buttons: [{ action: "ok", label: L("EL.Zdolnosc.uzyj"), default: true, callback: (ev, b) => b.form?.elements.sztuczka?.value || domyslna }]
  }));
  if (!BRUDNE_SZTUCZKI[wybor]) return null;
  await aktor.update({ "system.walka.brudnaSztuczka": wybor, ...kosztReakcji(aktor, rodzaj) });
  return kartaZdolnosci(aktor, z, rodzaj, { ulga, dopisek: game.i18n.format("EL.BrudnaSztuczka.gotowa", { nazwa: L(BRUDNE_SZTUCZKI[wybor].nazwa) }) });
}

/**
 * Falująca Zasłona (Szkoła Proporca): test Występów, a „Nałóż na siebie” daje 1 punkt Obrony za każdy sukces do początku
 * następnej tury (pole `czasowy` atutu, rules/efekty-czasowe.mjs → ileRazy). Liczy się jak Zasłona dla pamięci walki, ale
 * zwykłej premii z Zasłony nie włącza. Atut dodany przed tą zmianą nie ma pola `czasowy`: zostaje sam test.
 */
async function falujacaZaslona(aktor, z, item, rodzaj, { szybki = false } = {}) {
  const d = item ? daneNakladania(aktor, item) : null;
  const atrybut = "intuicja", umiejetnosc = "wystepy";
  const test = await przeprowadzTest(aktor, {
    tytul: z.nazwa, podtytul: game.i18n.localize("EL.FalujacaZaslona.podtytul"), wiersze: wierszeTestu(aktor, { atrybut, umiejetnosc }), szybki, trudnosc: false,
    uwaga: game.i18n.localize(d ? "EL.FalujacaZaslona.uwaga" : "EL.FalujacaZaslona.uwagaStara"),
    dodatki: { test: { atrybut, umiejetnosc }, falujacaZaslona: true, ...(d ? { nakladanie: [{ ...d, mimoPorazki: true, cele: [] }] } : {}) }
  });
  if (!test) return null;
  await aktor.zaslonaBezPremii({ koszt: rodzaj, nazwa: z.nazwa });
  return test;
}

/** Atrybut testu w ataku testem atrybutu (Uścisk raka: test Siły). */
const ATRYBUT_ATAKU_ATRYBUTEM = "sila";

/**
 * Atak testem atrybutu (Uścisk raka): test Siły bez okna ataku i bez testu spornego, potem koszt pozycji. Karta testu
 * ma „Nałóż” z efektem zdolności (pole `czasowy`, np. 1 obrażenie Obuchowe z `rosnie`) dla celów zaznaczonych przed
 * testem, pomnożonym przez sukcesy (rules/efekty-czasowe.mjs → ileRazy). Limitu użyć w turze system nie liczy.
 */
async function atakAtrybutem(aktor, z, item, rodzaj, { szybki = false } = {}) {
  const atrybut = ATRYBUT_ATAKU_ATRYBUTEM;
  const d = item ? daneNakladania(aktor, item) : null;
  const test = await przeprowadzTest(aktor, {
    tytul: z.nazwa, podtytul: game.i18n.localize(ATRYBUTY[atrybut].etykieta), wiersze: wierszeTestu(aktor, { atrybut }), szybki,
    dodatki: { test: { atrybut, umiejetnosc: null }, atakAtrybutem: true, ...(d ? { nakladanie: [{ ...d, mimoPorazki: true }] } : {}) }
  });
  if (!test) return null;
  if (rodzaj === "akcja") await aktor.uzyjAkcji();
  else if (rodzaj === "reakcja") await aktor.uzyjReakcji();
  return test;
}

/**
 * Kontrczarowanie (atut Maga): test Magii z puli Mocy (bez Trudności i bez Inkantacji, więc bez zachowania
 * Koncentracji), a „Nałóż” z pola `czasowy` atutu daje zaznaczonemu przeciwnikowi karę: rosnący wpis razy sukcesy
 * (rules/efekty-czasowe.mjs → ileRazy, `kontrczarowanie`; przeciw Własnemu Językowi co 2 sukcesy).
 */
async function kontrczarowanie(aktor, z, item, rodzaj, { szybki = false } = {}) {
  const d = item ? daneNakladania(aktor, item) : null;
  const wiersze = wierszeZaklecia(aktor, { system: {} }, { kontekst: { forma: "", nazwa: z.nazwa, grupy: ["kontrczarowanie"], rodzajZaklecia: "" } })
    .filter(w => !w.zachowaj);
  const test = await przeprowadzTest(aktor, {
    tytul: z.nazwa, podtytul: game.i18n.localize("EL.Kontrczarowanie.podtytul"), wiersze, szybki, trudnosc: false,
    uwaga: game.i18n.localize("EL.Kontrczarowanie.uwaga"),
    dodatki: { kontrczarowanie: true, ...(d ? { nakladanie: [{ ...d, mimoPorazki: true }] } : {}) }
  });
  if (!test) return null;
  if (rodzaj === "akcja") await aktor.uzyjAkcji();
  else if (rodzaj === "reakcja") await aktor.uzyjReakcji();
  return test;
}

/**
 * Pogoń (Turak): test Sterowania (bez sporu, choć uciekający przeciwnik jest wskazany), potem koszt pozycji, okno
 * z liczbą metrów ruchu (gracz przesuwa żeton, okno nie blokuje mapy) i okno Ataku Okazyjnego bez drugiej Reakcji, bo
 * atak należy do Pogoni. Położenie żetonów okno ataku czyta przy otwarciu, więc ruch idzie przed nim. Zasięg broni
 * gracz sprawdza sam; gdy przeciwnik jest za daleko, wybiera „Bez ataku”. Zamknięte okno testu nic nie zabiera.
 */
async function pogon(aktor, z, rodzaj, { szybki = false } = {}) {
  const test = await testUmiejetnosci(aktor, "sterowanie", { szybki, spor: false });
  if (!test) return null;
  if (rodzaj === "akcja") await aktor.uzyjAkcji();
  else if (rodzaj === "reakcja") await aktor.uzyjReakcji();
  const atak = szybki || await foundry.applications.api.DialogV2.confirm(oknoDialogu({
    window: { title: z.nazwa }, modal: false, rejectClose: false,
    content: `<p>${game.i18n.format("EL.Pogon.ruch", { ile: test.ocena?.sukcesy ?? 0 })}</p>`,
    yes: { label: game.i18n.localize("EL.Pogon.atak") }, no: { label: game.i18n.localize("EL.Pogon.bezAtaku") }
  }));
  if (!atak) return test;
  return uzyjZdolnosci(aktor, pozycjaAtakuPogoni(z), { szybki });
}

/**
 * Taranowanie (Elear): test Sterowania, sporny przeciw Obronie wskazanego przeciwnika, potem koszt pozycji. Bez
 * wskazanego przeciwnika zwykły test. Powalenie i obrażenia z Przebić nakłada MG. Zamknięte okno nic nie zabiera.
 */
async function taranowanie(aktor, rodzaj, { szybki = false } = {}) {
  const test = await testUmiejetnosci(aktor, "sterowanie", { szybki, spor: KLUCZ_OBRONY });
  if (!test) return null;
  if (rodzaj === "akcja") await aktor.uzyjAkcji();
  else if (rodzaj === "reakcja") await aktor.uzyjReakcji();
  return test;
}

/**
 * Atak Okazyjny z przycisku na karcie ataku (Wystawienie, Kontratak, Trening Towarzysza): okno ataku, które zużywa
 * Reakcję, z wyborem broni jak przy zwykłym ataku. Cel wskazuje wołający.
 */
export function atakOkazyjny(aktor, { szybki = false, darmowy = false, zasieg = "" } = {}) {
  const nazwa = game.i18n.localize("EL.Atak.okazyjny");
  // Darmowy Atak Okazyjny (Litania Walki z Olbrzymami): okno ataku bez kosztu Reakcji.
  return uzyjZdolnosci(aktor, pozycjaAtakuOkazyjnego(nazwa, { darmowy, zasieg, tekstDarmowy: game.i18n.localize("EL.Karta.okazyjnyDarmowyKoszt") }), { szybki });
}

/**
 * Pozycja z listy akcji postaci po nazwie (przycisk na karcie ataku: Oplucie, Wyzwanie, Drwina, Natarcie, Okazja!),
 * z jej kosztem, oknem i kartą. Cel wskazuje wołający. Bez takiej pozycji tylko komunikat.
 */
export async function uzyjPozycjiZNazwy(aktor, nazwa, { szybki = false, zasieg = "" } = {}) {
  const { zdolnosciPostaci } = await import("../rules/zdolnosci.mjs");
  const { archetypyPostaci } = await import("../postac/rozwoj.mjs");
  const z = zdolnosciPostaci({ archetypy: archetypyPostaci(aktor), items: aktor.items.contents, podstawowe: podstawoweAkcje(),
    towarzysz: (aktor.system.towarzysze ?? []).length > 0 }).find(x => x.nazwa === nazwa);
  if (!z) return ui.notifications.warn(game.i18n.format("EL.Karta.brakPozycji", { nazwa, kto: aktor.name }));
  return uzyjZdolnosci(aktor, zasieg ? { ...z, zasieg } : z, { szybki });
}
