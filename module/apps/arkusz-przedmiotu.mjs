/** Arkusz przedmiotu: broń, pancerz, tarcza, przedmiot, cecha, zdolność, archetyp, typ, plemię, stan (jeden szablon z sekcjami zależnymi od typu). */
import {
  SYSTEM_ID, ATRYBUTY, SILA_UNIERUCHOMIENIA, UMIEJETNOSCI, UMIEJETNOSCI_BOJOWE, TYPY_OBRAZEN, RODZAJE_BRONI, RODZAJE_CECH, MIEJSCA_BRONI, MIEJSCA_PRZEDMIOTU, EFEKTY_ATUTOW,
  RODZAJE_RECEPTUR, WYWOLANIA, WARUNKI_ATAKU, ATAKI_REAKCJI, maZaKazde, maZawsze, maWarunekAtaku, maNaPoziom, ZA_KAZDE_BRONI, KATEGORIE_PANCERZA, STANY, TRYBY_POCZATKU, ZAKLECIA_POCZATKU, SKRYPTY_ATUTOW, WARUNKI_GDY, maGdyCelu, maGdyPolozenia, ZASOBY, maRodzajBroniPuli, KOSZTY_KOMENDY, TOWARZYSZ_EFEKTU,
  KOSZTY_ULGI, OKRESY_ULGI, DARMOWE_DZIALANIA, WARTOSCI_UZYWAJACEGO, TYPY_OBRAZEN_NAKLADANYCH, GRUPY_SLOW, RODZAJE_ZAKLEC, RODZAJE_MODLITW, RODZAJE_LITANII, EMOCJE, EMOCJE_PODSTAWOWE,
  FORMY_MAGII, GRUPY_ZAWEZENIA, maZawezenieZaklec, KSZTALTY_ZAKLEC, DLA_KOGO_OBSZAR, OBSZARY, GRUPY_DARMOWEGO_POZIOMU, CELE_ULGI_Z_NAZWA
} from "../config.mjs";
import { ZDEJMOWANIE, TRWANIE_EFEKTU } from "../config.mjs";
import { nazwaMiejsca } from "../rules/arkana.mjs";
import { zapamietajEdytory, przywrocEdytory, przewijajDoEdytora, zapiszOpis } from "./edytor-opisu.mjs";
import { parsujKoszt } from "../rules/zdolnosci.mjs";
import { maZdolnosc } from "../rules/rozwoj.mjs";
import { maCzasowy, BEZ_LICZBY, KONIEC_EFEKTU, bezLiczby as efektBezLiczby } from "../rules/efekty-czasowe.mjs";
import { scal, zmianaPola } from "../rules/sciezki.mjs";
import { zawartoscZestawu, kopiePakietu, kopiaDoPakietu, czyZestaw, maSztuki, TYPY_W_PAKIECIE } from "../rules/miejsca.mjs";
import { maPoczatek } from "../rules/poczatek.mjs";
import { TYPY_RZECZY, nazwyRzeczy, nazwyAtutow, znajdzWKompendiach } from "../postac/rozwoj.mjs";
import { odnosnikiWymagan } from "../postac/wymagania.mjs";
import { opcjeTestow } from "../walka/spor.mjs";

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ItemSheetV2 } = foundry.applications.sheets;

const opcje = (obj, f = v => v) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, game.i18n.localize(f(v))]));

const opcjeStanow = klucze => Object.fromEntries(klucze.map(k => [k, game.i18n.localize(`EL.Stan.${k}.nazwa`)]));

/**
 * Etykieta celu efektu atutu: stan (rodzaj „stan”), cel Celowania (rodzaj „celowanie”), typ obrażeń (rodzaj „ochrona”),
 * atrybut, umiejętność albo EL.Atut.cel.<klucz>.
 */
export const etykietaCelu = (cel, rodzaj = "") => rodzaj === "stan" || rodzaj === "pierwszyStan" ? `EL.Stan.${cel}.nazwa`
  : rodzaj === "celowanie" ? `EL.Atut.celCelowania.${cel}`
  : rodzaj === "komenda" ? `EL.Atut.celKomendy.${cel}`
  : rodzaj === "ulga" ? `EL.Atut.celUlgi.${cel}`
  : rodzaj === "inkantacja" ? `EL.Atut.celInkantacji.${cel}`
  : rodzaj === "okno" ? `EL.Atut.celOkna.${cel}`
  : rodzaj === "darmowe" && cel === "okrzyk" ? "EL.Atut.cel.okrzykDarmowy"
  : rodzaj === "ochrona" ? `EL.Obrazenia.${cel}`
  // Odporność na stan: stan z listy albo `negatywne` (Litania Lotu Raroga); obrażenia zaklęć: każde zaklęcie (Animusz).
  : rodzaj === "odpornoscNaStan" && cel !== "negatywne" ? `EL.Stan.${cel}.nazwa`
  : rodzaj === "obrazeniaZaklec" ? "EL.Atut.cel.wszystkieZaklecia"
  : rodzaj === "trudnosc" && cel === "okrzyk" ? "EL.Atut.cel.okrzykWzmocnienie"
  : cel === "nowaUmiejetnosc" ? "EL.Atut.cel.nowaUmiejetnosc"
  : ATRYBUTY[cel]?.etykieta ?? UMIEJETNOSCI[cel]?.etykieta ?? `EL.Atut.cel.${cel}`;

/** Rodzaje, które nie mają sensu w efekcie nakładanym na cel (stan po trafieniu i Celowanie działają u atakującego, koszt rozwoju na karcie). */
const NIE_NAKLADANE = ["stan", "celowanie", "kosztRozwoju", "hartPrzeciwnika", "poteznyAtak", "trudnosc", "pierwszyStan", "pierwszeTrafienie", "zamach", "mutacja", "komenda", "inkantacja", "okno"];

/**
 * Atut, cecha bestii i zdolność (także jej poziom w archetypie i typie) mają przełącznik sytuacji na karcie: tylko tam
 * stała premia może być warunkowa.
 */
const przelacznikSytuacji = item => ["cecha", "zdolnosc", "archetyp", "typ"].includes(item.type);

/** Pole „Działa u” efektu: właściciel albo Zwierzęcy Towarzysz (config.TOWARZYSZ_EFEKTU); null, gdy rodzaj go nie ma. */
function opcjeTowarzysza(rodzaj) {
  const tryby = Object.keys(TOWARZYSZ_EFEKTU).filter(t => TOWARZYSZ_EFEKTU[t].includes(rodzaj));
  return tryby.length ? { "": game.i18n.localize("EL.Atut.towarzysz.wlasciciel"), ...Object.fromEntries(tryby.map(t => [t, game.i18n.localize(`EL.Atut.towarzysz.${t}`)])) } : null;
}

/** Wiersze efektów atutu do edycji: opcje celu zależą od rodzaju, pola dodatkowe tylko tam, gdzie mają sens. */
function efektyDoEdycji(efekty, nakladany = false, cecha = false) {
  const rodzaje = Object.keys(EFEKTY_ATUTOW).filter(k => !nakladany || !NIE_NAKLADANE.includes(k) || efekty.some(e => e.rodzaj === k));
  const opcjeRodzaju = Object.fromEntries(rodzaje.map(k => [k, game.i18n.localize(`EL.Atut.rodzaj.${k}`)]));
  return efekty.map(e => {
    const def = EFEKTY_ATUTOW[e.rodzaj] ?? EFEKTY_ATUTOW.pula;
    const bezLiczby = efektBezLiczby(e);
    return {
      ...e,
      opcjeRodzaju,
      opcjeCelu: def.cele ? Object.fromEntries(def.cele.map(c => [c, game.i18n.localize(etykietaCelu(c, e.rodzaj))])) : null,
      reakcja: e.rodzaj === "reakcja",
      // Darmowe działanie: nazwa pozycji na liście akcji (pusta = nazwa atutu) i opis, kiedy wolno go użyć.
      darmowe: e.rodzaj === "darmowe",
      // Komenda towarzysza: nazwa pozycji (pusta = nazwa atutu), koszt właściciela i opis (pusty = ramka z opisu).
      komenda: e.rodzaj === "komenda",
      opcjeKosztuKomendy: e.rodzaj === "komenda" ? Object.fromEntries(KOSZTY_KOMENDY.map(k => [k, game.i18n.localize(`EL.Zdolnosc.rodzaj.${k}`)])) : null,
      // Darmowy Okrzyk: lista wyboru tylko Okrzyków tej umiejętności (pusta = wszystkie).
      maUmiejetnoscOkrzyku: e.rodzaj === "darmowe" && DARMOWE_DZIALANIA[e.cel]?.wywolanie === "okrzyk",
      // Inny koszt działania: nazwa (zdolność, Komenda), z czego na co, okres i co które działanie (config.KOSZTY_ULGI).
      ulga: e.rodzaj === "ulga",
      maNazweUlgi: e.rodzaj === "ulga" && CELE_ULGI_Z_NAZWA.includes(e.cel),
      opcjeKosztuUlgi: e.rodzaj === "ulga" ? Object.fromEntries(Object.keys(KOSZTY_ULGI).map(k => [k, game.i18n.localize(`EL.Atut.kosztUlgi.${k}`)])) : null,
      opcjeOkresu: e.rodzaj === "ulga" ? { "": game.i18n.localize("EL.Atut.okres.zawsze"),
        ...Object.fromEntries(OKRESY_ULGI.map(k => [k, game.i18n.localize(`EL.Atut.okres.${k}`)])) } : null,
      // Efekt dla Zwierzęcego Towarzysza (nie w efekcie nakładanym): tryby, które dopuszczają ten rodzaj.
      opcjeTowarzysza: nakladany ? null : opcjeTowarzysza(e.rodzaj),
      maOpis: ["reakcja", "darmowe", "komenda", "ulga"].includes(e.rodzaj),
      podpowiedzOpisu: { darmowe: "EL.Atut.opisDarmowego", komenda: "EL.Atut.opisKomendy", ulga: "EL.Atut.opisUlgi" }[e.rodzaj] ?? "EL.Atut.opisReakcji",
      // Darmowe działanie może wydawać Kość Brawury albo Łzę Svara (config.ZASOBY).
      opcjeZasobu: e.rodzaj === "darmowe" ? { "": game.i18n.localize("EL.Zasob.bezZasobu"),
        ...Object.fromEntries(Object.entries(ZASOBY).map(([k, z]) => [k, game.i18n.localize(z.etykieta)])) } : null,
      maWartosc: !bezLiczby,
      // „× poziom” i „za każde” nie działają razem: przy wpisanym „za każde” pole poziomu znika.
      maNaPoziom: maNaPoziom(e) && !(e.zaKazde && maZaKazde(e)),
      // Przy kościach do puli „× poziom” może wskazać też umiejętność (Specjalizacja w Broni: Uniwersalna).
      // W efekcie nakładanym przy statystyce i kościach także Parowanie albo Zasłona używającego (Obrona, Rozbicie).
      opcjeNaPoziom: { "": game.i18n.localize("EL.Brak"), ...opcje(ATRYBUTY, v => v.etykieta), ...(e.rodzaj === "pula" ? opcje(UMIEJETNOSCI, v => v.etykieta) : {}),
        ...(nakladany && ["statystyka", "pula"].includes(e.rodzaj) ? opcje(WARTOSCI_UZYWAJACEGO, v => v.etykieta) : {}) },
      // Kości do puli i pełna Siła Potężnego Ataku tylko przy broni tego rodzaju; próg Celowania przy „zużywa Celowanie”.
      maRodzajBroni: maRodzajBroniPuli(e) || e.rodzaj === "bron" || (e.rodzaj === "poteznyAtak" && e.cel === "pelnaSila")
        || (e.rodzaj === "statystyka" && e.cel === "zasiegWrecz"),
      maProgCelowania: e.rodzaj === "pula" && e.atak === "celowanie",
      maTyp: e.rodzaj === "obrazenia" || e.rodzaj === "stan",
      // Przy stanie pusty typ znaczy „obrażenia każdego typu”, przy zmianie typu obrażeń: „brak”.
      opcjeTypu: { "": game.i18n.localize(e.rodzaj === "stan" ? "EL.Atut.typKazdy" : "EL.Brak"), ...opcje(TYPY_OBRAZEN) },
      // Stan po trafieniu: próg obrażeń, rodzaj broni i poziom więcej za każde tyle Przebić.
      stan: e.rodzaj === "stan",
      // Przebicie Pancerza za Przebicia (Czyste Cięcia): za ile Przebić jeden raz.
      maCoIlePrzebicBroni: e.rodzaj === "bron" && e.cel === "penetracjaPrzebic",
      // Przy innej umiejętności: atrybut podany wprost w opisie atutu; pusty = atrybut tej umiejętności.
      maAtrybut: ["zamiana", "zamianaUmiejetnosci"].includes(e.rodzaj),
      // Inna umiejętność zamiast zwykłej: którą, i przy jakiej broni (rodzaj, fragment nazwy).
      zamianaUmiejetnosci: e.rodzaj === "zamianaUmiejetnosci",
      // Unik i Parowanie innym atrybutem albo sukcesami osobnego testu (pole umiejętności).
      maTestObrony: e.rodzaj === "zamiana" && ["unik", "parowanie"].includes(e.cel),
      maAtak: maWarunekAtaku(e),
      // Reakcja może być Atakiem Okazyjnym (Kontra, Bum) albo atakiem za Reakcję (Pikujący Sokół): przycisk otwiera okno
      // ataku i zużywa Reakcję.
      opcjeAtakuReakcji: e.rodzaj === "reakcja" ? Object.fromEntries(["", ...ATAKI_REAKCJI].map(k => [k, game.i18n.localize(`EL.Atut.atakReakcji.${k || "brak"}`)])) : null,
      // Koszt rozwoju atrybutu: mnożnik „× nowy poziom” zamiast zwykłego (0 = zwykły).
      maMnoznik: e.rodzaj === "kosztRozwoju" && !["nowaUmiejetnosc", "darmowyPoziom"].includes(e.cel),
      // Darmowy poziom umiejętności (Trening Bojowy, Wzrost Mocy): grupa umiejętności albo jedna umiejętność.
      opcjeDarmowegoPoziomu: e.rodzaj === "kosztRozwoju" && e.cel === "darmowyPoziom" ? {
        ...Object.fromEntries(Object.keys(GRUPY_DARMOWEGO_POZIOMU).map(k => [k, game.i18n.localize(`EL.Rozwoj.grupaDarmowego.${k}`)])),
        ...opcje(UMIEJETNOSCI, v => v.etykieta) } : null,
      // Premia zależna od liczby: co się liczy i za ile sztuk jest jedna premia (gracz wpisuje liczbę w oknie rzutu).
      maZaKazde: maZaKazde(e),
      // Stała premia (statystyka, ochrona…) z „zawsze” odznaczonym działa tylko w atucie, z przełącznikiem sytuacji na karcie.
      maZawsze: maZawsze(e, { cecha }),
      // Automatyczny warunek przy odznaczonym „zawsze”: Szał wszędzie, stan celu tylko przy efektach okna ataku.
      // Ulga kosztu: tylko warunki pamięci walki (po Przygotowaniu…).
      maGdy: maZawsze(e, { cecha }) && e.zawsze === false,
      opcjeGdy: { "": game.i18n.localize("EL.Atut.gdy.brak"),
        ...Object.fromEntries(Object.entries(WARUNKI_GDY).filter(([, w]) => (!w.cel || maGdyCelu(e)) && (!w.polozenie || maGdyPolozenia(e)) && (e.rodzaj !== "ulga" || w.pamiec))
          .map(([k, w]) => [k, game.i18n.localize(w.etykieta)])) },
      // Tylko efekt nakładany na cel może rosnąć z wynikiem, i tylko wtedy, gdy ma liczbę.
      maRosnie: nakladany && !bezLiczby,
      // Efekt magii (inkantacja, kości i Trudność magii) można zawęzić do formy, grupy, rodzaju albo nazwy zaklęcia.
      maZawezenie: maZawezenieZaklec(e)
    };
  });
}

/** Pole „czasowy” (efekt nakładany na cel) do edycji; null, gdy przedmiot go nie ma. */
function czasowyDoEdycji(czasowy, sciezka, nazwaPrzedmiotu) {
  if (!czasowy) return null;
  return { ...czasowy, sciezka: `${sciezka}.czasowy`, efekty: efektyDoEdycji(czasowy.efekty, true), ma: maCzasowy(czasowy), opis: czasowy.nazwa || nazwaPrzedmiotu };
}

export class ArkuszPrzedmiotu extends HandlebarsApplicationMixin(ItemSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["eleora", "themed", "theme-light", "arkusz-przedmiotu"],
    position: { width: 520, height: "auto" },
    window: { resizable: true },
    form: { submitOnChange: true },
    actions: {
      zapiszOpis,
      dodajWpis: ArkuszPrzedmiotu.#dodajWpis,
      usunWpis: ArkuszPrzedmiotu.#usunWpis,
      usunNazweZestawu: ArkuszPrzedmiotu.#usunNazweZestawu
    }
  };

  static PARTS = { arkusz: { template: `systems/${SYSTEM_ID}/templates/item/przedmiot.hbs`, scrollable: [".tresc"] } };

  /** Rozwinięte poziomy (<details data-id>) zachowane między odświeżeniami. */
  #otwarte = new Set();
  #sizeObserver = null;

  /** Otwórz arkusz archetypu albo typu na podanym poziomie (bez numeru: na pierwszym pustym). */
  async pokazPoziom(numer = null) {
    const n = numer ?? this.document.system.poziomy.findIndex(p => !maZdolnosc(p)) + 1;
    if (n) this.#otwarte.add(`poziom-${n}`);
    await this.render({ force: true });
    this.element.querySelector(`details[data-id="poziom-${n}"]`)?.scrollIntoView({ block: "center" });
  }

  /** Archetypy postaci do wyboru w typie: typ wskazuje archetyp nazwą, więc lista chroni przed literówką. */
  #opcjeArchetypow() {
    const item = this.document;
    if (item.type !== "typ" || !item.actor) return null;
    const nazwy = item.actor.items.filter(i => i.type === "archetyp").map(i => i.name);
    return Object.fromEntries([...new Set([item.system.archetyp, ...nazwy])].map(n => [n, n || game.i18n.localize("EL.Brak")]));
  }

  /** Podpowiedzi nazw atutów w oknie stanu i atutu. */
  #podpowiedziAtutow() {
    return { idListyAtutow: `${this.id}-atuty`, nazwyAtutow: nazwyAtutow() };
  }

  /** Część „Na początku gry” atutu: pieniądze, kwota na zakupy, listy rzeczy i atutów z podpowiedziami nazw, zaklęcia. */
  #poczatek() {
    const p = this.document.system.poczatek;
    const lista = pole => ({ sciezka: `system.poczatek.${pole}`, etykieta: `EL.Poczatek.${pole}`, wskazowka: `EL.Poczatek.${pole}Opis`, rzeczy: p[pole],
      podpowiedzi: `${this.id}-rzeczy`, nazwaPola: "EL.Poczatek.nazwaRzeczy" });
    // Atuty, Słowa i opcje plemienia tylko się wpisuje: przeciąganie przyjmuje same przedmioty.
    const wpisywane = (pole, nazwaPola, podpowiedzi = "") => ({ ...lista(pole), podpowiedzi, nazwaPola, bezUpuszczania: true });
    const atuty = pole => wpisywane(pole, "EL.Poczatek.nazwaAtutu", `${this.id}-atuty`);
    return {
      ...this.#podpowiedziAtutow(),
      opcjeZaklecPoczatku: opcje(ZAKLECIA_POCZATKU, v => v.etykieta),
      maPoczatek: maPoczatek(p),
      opcjePoczatku: Object.fromEntries(["", ...TRYBY_POCZATKU].map(k => [k, game.i18n.localize(`EL.Poczatek.tryb.${k || "bezZmian"}`)])),
      listyPoczatku: [lista("daje"), lista("zabiera"), atuty("atuty"), atuty("zabieraAtuty"), wpisywane("slowa", "EL.Poczatek.nazwaSlowa"),
        ...(p.drugiWybor ? [wpisywane("bezOpcji", "EL.Poczatek.nazwaOpcji")] : [])],
      idListyRzeczy: `${this.id}-rzeczy`, nazwyRzeczy: nazwyRzeczy()
    };
  }

  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const item = this.document;
    const czysty = html => foundry.utils.cleanHTML(html ?? "");
    const bojowe = Object.fromEntries(UMIEJETNOSCI_BOJOWE.map(k => [k, UMIEJETNOSCI[k]]));
    return Object.assign(ctx, item.type === "cecha" ? this.#poczatek() : item.type === "stan" ? this.#podpowiedziAtutow() : {}, {
      item, s: item.system, typ: item.type, edytowalny: this.isEditable,
      // Pod polem „Wymagania”: te same wymagania z odnośnikami do opisów.
      wymaganiaOdnosniki: item.system.wymagania ? (await odnosnikiWymagan({ tylkoOdnosniki: true }))(item.system.wymagania) : "",
      [`typ_${item.type}`]: true,
      // Pusty atut i dopisek do nazwy działają przy dodaniu do postaci, więc na postaci ich pola są zbędne.
      naPostaci: item.parent instanceof Actor,
      opcjeAtrybutow: opcje(ATRYBUTY, v => v.etykieta),
      opcjeUmiejetnosci: { "": game.i18n.localize("EL.Bron.samAtrybut"), ...opcje(bojowe, v => v.etykieta), ...opcje(UMIEJETNOSCI, v => v.etykieta) },
      opcjeTypow: opcje(TYPY_OBRAZEN),
      opcjeTypowZBrakiem: { "": game.i18n.localize("EL.Brak"), ...opcje(TYPY_OBRAZEN) },
      opcjeRodzajow: opcje(RODZAJE_BRONI, v => v.etykieta),
      opcjeKategorii: { lekka: game.i18n.localize("EL.Bron.lekka"), ciezka: game.i18n.localize("EL.Bron.ciezka"), dystansowa: game.i18n.localize("EL.Bron.dystansowa") },
      opcjePancerza: { "": game.i18n.localize("EL.Brak"), ...opcje(KATEGORIE_PANCERZA) },
      opcjeCech: opcje(RODZAJE_CECH),
      // Skrypt atutu: tylko wybór z listy, bez ustawień (config.SKRYPTY_ATUTOW).
      opcjeSkryptow: { "": game.i18n.localize("EL.Brak"), ...opcje(SKRYPTY_ATUTOW, v => v.etykieta) },
      opcjeEfektow: Object.fromEntries(Object.keys(EFEKTY_ATUTOW).map(k => [k, game.i18n.localize(`EL.Atut.rodzaj.${k}`)])),
      opcjeAtakuEfektu: Object.fromEntries(["", ...WARUNKI_ATAKU].map(k => [k, game.i18n.localize(`EL.Atut.atak.${k || "kazdy"}`)])),
      // Skąd Siła Unieruchomienia (config.SILA_UNIERUCHOMIENIA; puste: Siła unieruchamiającego, odpowiedzi graczy, gracze 9).
      opcjeSilyUnieruchomienia: Object.fromEntries(["brak", ...SILA_UNIERUCHOMIENIA]
        .map(k => [k === "brak" ? "" : k, game.i18n.localize(`EL.KoniecStanu.zrodloOpcja.${k}`)])),
      opcjeRodzajowBroniEfektu: { "": game.i18n.localize("EL.Atut.rodzajBroniKazda"), ...opcje(RODZAJE_BRONI, v => v.etykieta) },
      opcjeUmiejetnosciZBrakiem: { "": game.i18n.localize("EL.Brak"), ...opcje(UMIEJETNOSCI, v => v.etykieta) },
      // Zawężenie efektu magii: forma, grupa (Słów, modlitw, litanii, emocji…) i rodzaj zaklęcia.
      opcjeFormyMagii: { "": game.i18n.localize("EL.Atut.zawezenie.kazdaForma"), ...Object.fromEntries(Object.entries(FORMY_MAGII).map(([k, v]) => [k, game.i18n.localize(v.etykieta ?? v)])) },
      opcjeGrupyZawezenia: { "": game.i18n.localize("EL.Atut.zawezenie.kazdaGrupa"), ...Object.fromEntries(GRUPY_ZAWEZENIA.map(k => [k, k])) },
      opcjeRodzajuZawezenia: { "": game.i18n.localize("EL.Atut.zawezenie.kazdyRodzaj"), ...Object.fromEntries(RODZAJE_ZAKLEC.map(k => [k, game.i18n.localize(`EL.Arkana.rodzajeZaklec.${k}`)])) },
      opcjeAtrybutowZBrakiem: { "": game.i18n.localize("EL.Brak"), ...opcje(ATRYBUTY, v => v.etykieta) },
      maEfekty: ["cecha", "zdolnosc", "efekt", "przedmiot"].includes(item.type),
      efekty: ["cecha", "zdolnosc", "efekt", "przedmiot"].includes(item.type) ? efektyDoEdycji(item.system.efekty, false, przelacznikSytuacji(item)) : [],
      czasowy: czasowyDoEdycji(item.system.czasowy, "system", item.name),
      // Co mnoży część efektu, która rośnie z wynikiem; przy ataku (broń, atut, zdolność) liczą się przebicia.
      rosnieOpis: `EL.Efekt.rosnieOpis.${item.type === "slowo" ? "zaklecie" : ["modlitwa", "litania"].includes(item.type) ? "wiara" : item.type === "emanacja" ? "emanacja" : item.type === "piesn" ? "piesn" : ["okrzyk", "zaklecie", "bron"].includes(item.type) ? item.type : "inne"}`,
      // Arkana: Słowo Mocy (grupa, rodzaj zaklęcia, spór) i Formuła (podgląd miejsc z budowy).
      opcjeGrupSlow: Object.fromEntries(Object.keys(GRUPY_SLOW).map(k => [k, game.i18n.localize(`EL.Arkana.grupa.${k}`)])),
      opcjeRodzajowZaklec: { "": game.i18n.localize("EL.Brak"), ...Object.fromEntries(RODZAJE_ZAKLEC.map(k => [k, game.i18n.localize(`EL.Arkana.rodzajeZaklec.${k}`)])) },
      // Wiara: rodzaj modlitwy i litanii (zwykle z folderu treści), Wezwania Litanii jako tekst po przecinku.
      opcjeRodzajowModlitwy: { "": game.i18n.localize("EL.Brak"), ...Object.fromEntries(RODZAJE_MODLITW.map(k => [k, game.i18n.localize(`EL.Wiara.rodzajModlitwy.${k}`)])) },
      opcjeRodzajowLitanii: { "": game.i18n.localize("EL.Brak"), ...Object.fromEntries(RODZAJE_LITANII.map(k => [k, game.i18n.localize(`EL.Wiara.rodzajLitanii.${k}`)])) },
      // Dzika Magia: emocja Emanacji (zwykle z folderu treści); przy złożonej wymagana Moc obu jej emocji.
      opcjeEmocji: { "": game.i18n.localize("EL.Brak"), ...Object.fromEntries(Object.keys(EMOCJE).map(k => [k, game.i18n.localize(`EL.Emocje.${k}`)])) },
      emocjaZlozona: !!EMOCJE[item.system.emocja]?.z,
      // Pieśń Barda: punkty emocji za samą Pieśń i za każde Wzmocnienie.
      punktyPiesni: item.type === "piesn" ? ["skupia", "zaWzmocnienie"].map(pole => ({ pole, etykieta: `EL.Piesn.${pole}`, opis: `EL.Piesn.${pole}Opis`,
        emocje: EMOCJE_PODSTAWOWE.map(k => ({ klucz: k, etykieta: `EL.Emocje.${k}`, wartosc: item.system[pole]?.[k] ?? 0 })) })) : [],
      skladnikiEmocji: (EMOCJE[item.system.emocja]?.z ?? []).map(k => ({ klucz: k, etykieta: `EL.Emocje.${k}`, wartosc: item.system.wymaganaMoc?.[k] ?? 0 })),
      // Obszar zaklęcia: kształt, rozmiar i przyrost za Wzmocnienie (przycisk „Połóż obszar” na karcie czatu).
      maObszarZaklecia: ["zaklecie", "slowo", "modlitwa", "litania", "emanacja", "piesn"].includes(item.type),
      opcjeKsztaltuZaklecia: { "": game.i18n.localize("EL.Brak"), ...Object.fromEntries(Object.entries(KSZTALTY_ZAKLEC).map(([k, o]) => [k, game.i18n.localize(OBSZARY[o].etykieta)])) },
      opcjeDlaKogoObszar: Object.fromEntries(["", ...DLA_KOGO_OBSZAR].map(k => [k, game.i18n.localize(`EL.Obszar.Zaklecie.dlaKogo.${k || "wszyscy"}`)])),
      wezwaniaLitanii: item.type === "litania" ? (item.system.wezwania ?? []).join(", ") : "",
      opcjeSporuSlowa: { "": game.i18n.localize("EL.Arkana.sporBrak"), obrona: game.i18n.localize("EL.Arkana.przeciwObronie") },
      opcjeWyzwala: { "": game.i18n.localize("EL.Arkana.wyzwalaZBudowy"), ...Object.fromEntries(["alokacja", "projekcja", "intencja"].map(k => [k, game.i18n.localize(`EL.Arkana.rodzaj.${k}`)])) },
      miejscaFormuly: item.type === "formula" ? (item.system.miejsca ?? []).map(m => `${nazwaMiejsca(m)}${m.wiele ? " (+)" : ""}`) : [],
      maCoIle: ["bron", "cecha", "zdolnosc", "archetyp", "typ"].includes(item.type),
      opcjeStanow: opcjeStanow(Object.keys(STANY)),
      opcjeKonca: Object.fromEntries(KONIEC_EFEKTU.map(k => [k, game.i18n.localize(`EL.Efekt.koniecOpcja.${k}`)])),
      // Obrażenia i leczenie w efekcie nakładanym (pole „czasowy.obrazenia”).
      opcjeObrazenNakladanych: Object.fromEntries(TYPY_OBRAZEN_NAKLADANYCH.map(k => [k, game.i18n.localize(TYPY_OBRAZEN[k] ?? `EL.Leczenie.${k}.nazwa`)])),
      // Zdejmowanie stanów przy nałożeniu (stan albo wybór gracza) i czas trwania efektu do końca zaklęcia albo walki.
      opcjeZdejmowania: { ...opcjeStanow(Object.keys(STANY)), ...Object.fromEntries(Object.keys(ZDEJMOWANIE).map(k => [k, game.i18n.localize(`EL.Zdejmij.${k}`)])) },
      // Podnoszenie stanów celu (Przeklinający Wrogów): stan albo każda Przypadłość celu.
      opcjePodnoszenia: { posiadane: game.i18n.localize("EL.Podnies.posiadane"), ...opcjeStanow(Object.keys(STANY)) },
      opcjeTrwania: Object.fromEntries(TRWANIE_EFEKTU.map(k => [k, game.i18n.localize(`EL.Efekt.trwaDoOpcja.${k || "tury"}`)])),
      opcjeTrwaniaZeStanem: { "": game.i18n.localize("EL.Brak"), ...opcjeStanow(Object.keys(STANY)) },
      // Krwawienie liczy własne tury i ma osobne wpisy, więc nie należy do efektu czasowego.
      opcjeStanowEfektu: opcjeStanow(Object.keys(STANY).filter(k => k !== "krwawienie")),
      zrodloZdolnosci: item.type === "zdolnosc" ? item.actor?.items.get(item.system.zrodlo)?.name : null,
      opcjeArchetypow: this.#opcjeArchetypow(),
      opcjeMiejsc: opcje(item.type === "przedmiot" ? MIEJSCA_PRZEDMIOTU : MIEJSCA_BRONI),
      opcjeReceptur: opcje(RODZAJE_RECEPTUR, v => v.etykieta),
      opcjeUmiejetnosciZBrakiem: { "": game.i18n.localize("EL.Bron.samAtrybut"), ...opcje(UMIEJETNOSCI, v => v.etykieta) },
      opcjePrzeciw: { "": game.i18n.localize("EL.Okrzyk.zwykly"), hart: game.i18n.localize("EL.Okrzyk.przeciwHart") },
      opcjeKosztuOkrzyku: { "": game.i18n.localize("EL.Okrzyk.kosztAkcja"), reakcja: game.i18n.localize("EL.Okrzyk.kosztReakcja") },
      atutOkrzyku: item.type === "okrzyk" && item.system.zrodlo ? item.actor?.items.get(item.system.zrodlo)?.name : null,
      opcjeWywolan: { "": game.i18n.localize("EL.Brak"), ...opcje(WYWOLANIA) },
      kosztPoprawny: item.type !== "akcja" || !!parsujKoszt(item.system.koszt),
      // Test ciągły: umiejętność, sam atrybut albo statystyka (klucz jak w walka/spor.mjs → kluczTestu).
      opcjeTestuCiaglego: item.type === "ciagly" ? opcjeTestow() : null,
      opcjeWszystkichUmiejetnosci: opcje(UMIEJETNOSCI, v => v.etykieta),
      ekwipunekPrzedmiotu: ["bron", "pancerz", "tarcza", "przedmiot"].includes(item.type),
      maPoziomy: item.type === "archetyp" || item.type === "typ",
      poziomyEdycja: (item.system.poziomy ?? []).map((p, i) => ({
        ...p, numer: i + 1, podglad: czysty(p.opis), przedmiotyTekst: (p.przedmioty ?? []).join(", "), efekty: efektyDoEdycji(p.efekty, false, true), sciezka: `system.poziomy.${i}`,
        czasowy: czasowyDoEdycji(p.czasowy, `system.poziomy.${i}`, p.nazwa)
      })),
      drogi: (item.system.drogi ?? []).map(d => ({ ...d, opis: czysty(d.opis), poziomy: d.poziomy.map(p => ({ ...p, opis: czysty(p.opis) })) })),
      cechyPlemienia: (item.system.cechy ?? []).map((c, i) => ({ ...c, podglad: czysty(c.opis), sciezka: `system.cechy.${i}` })),
      wyboryPlemienia: (item.system.wybory ?? []).map(w => ({ nazwa: w.nazwa, opis: czysty(w.opis), opcje: w.opcje.map(o => ({ nazwa: o.nazwa, opis: czysty(o.opis) })) })),
      opcjeDrog: item.type === "typ" && item.system.drogi.length
        ? { "": game.i18n.localize("EL.Brak"), ...Object.fromEntries(item.system.drogi.map(d => [d.nazwa, d.nazwa])) } : null,
      opisHTML: await foundry.applications.ux.TextEditor.implementation.enrichHTML(item.system.opis, { relativeTo: item, secrets: item.isOwner }),
      // Zawartość pakietu: nazwy (zestawy ze strony) i kopie przeciągnięte do okna. Notatek MG rzeczy z pakietu tu nie ma.
      maPakiet: czyZestaw(item),
      nazwyZestawu: zawartoscZestawu(item),
      rzeczyPakietu: kopiePakietu(item).map(r => ({ nazwa: r.name, img: r.img, typ: `TYPES.Item.${r.type}`, sztuki: maSztuki(r), ilosc: r.system.ilosc })),
      // Notatki MG: gracz nie dostaje w oknie ani treści, ani śladu, że są.
      notatkiMG: game.user.isGM ? {
        tekst: item.system.notatkaMG,
        html: await foundry.applications.ux.TextEditor.implementation.enrichHTML(item.system.notatkaMG, { relativeTo: item, secrets: true })
      } : null
    });
  }

  _preSyncPartState(partId, nowy, poprzedni, stan) {
    super._preSyncPartState(partId, nowy, poprzedni, stan);
    zapamietajEdytory(poprzedni, stan);
  }

  _syncPartState(partId, nowy, poprzedni, stan) {
    super._syncPartState(partId, nowy, poprzedni, stan);
    przywrocEdytory(this, nowy, stan);
  }

  _attachPartListeners(partId, html, options) {
    super._attachPartListeners(partId, html, options);
    przewijajDoEdytora(html);
  }

  /** The window grows with its content (opened section, editor): move it back when its bottom leaves the screen. */
  async _onFirstRender(ctx, options) {
    await super._onFirstRender(ctx, options);
    this.#sizeObserver = new ResizeObserver(() => {
      if (this.rendered && !this.minimized && this.element.getBoundingClientRect().bottom > window.innerHeight + 1) this.setPosition();
    });
    this.#sizeObserver.observe(this.element);
  }

  _onClose(options) {
    this.#sizeObserver?.disconnect();
    super._onClose(options);
  }

  _onRender(ctx, options) {
    super._onRender(ctx, options);
    for (const d of this.element.querySelectorAll("details[data-id]")) {
      if (this.#otwarte.has(d.dataset.id)) d.open = true;
      d.addEventListener("toggle", () => { d.open ? this.#otwarte.add(d.dataset.id) : this.#otwarte.delete(d.dataset.id); });
    }
    for (const el of this.element.querySelectorAll("[data-upusc]")) {
      el.addEventListener("dragover", ev => ev.preventDefault());
      el.addEventListener("drop", ev => {
        ev.preventDefault();
        ev.stopPropagation();
        this.#upuscRzecz(foundry.applications.ux.TextEditor.implementation.getDragEventData(ev), el.dataset.upusc);
      });
    }
  }

  /** Przedmiot upuszczony na listę rzeczy dopisuje do niej swoją nazwę, bo po nazwie trafia potem na kartę. */
  async #upuscRzecz(dane, sciezka) {
    if (dane?.type !== "Item" || !this.isEditable) return;
    const item = await fromUuid(dane.uuid);
    if (!item) return;
    if (sciezka === "system.pakiet") return this.#doPakietu(item);
    if (!TYPY_RZECZY.includes(item.type)) return ui.notifications.warn(game.i18n.format("EL.Poczatek.nieRzecz", { nazwa: item.name }));
    if (!await znajdzWKompendiach(item.name)) ui.notifications.warn(game.i18n.format("EL.Poczatek.pozaKompendium", { nazwa: item.name }));
    await this.submit();
    const lista = foundry.utils.getProperty(this.document._source, sciezka).filter(Boolean);
    await this.document.update({ [sciezka]: [...lista, item.name] });
  }

  /** Rzecz upuszczona na „Zawartość pakietu”: trafia tam jej kopia, a oryginał zostaje, gdzie był. */
  async #doPakietu(item) {
    const pakiet = this.document;
    if (!TYPY_W_PAKIECIE.includes(item.type)) return ui.notifications.warn(game.i18n.format("EL.Pakiet.nieRzecz", { nazwa: item.name }));
    if (item.uuid === pakiet.uuid) return ui.notifications.warn(game.i18n.localize("EL.Pakiet.samWSobie"));
    await this.submit();
    const zrodlo = item.pack ? item.uuid : item._stats?.compendiumSource;
    // Zestaw Podróżny ze starszej karty ma zawartość tylko po nazwie: zapisz ją, żeby nie zniknęła przy zmianie nazwy.
    await pakiet.update({ "system.zawartosc": zawartoscZestawu(pakiet), "system.pakiet": [...pakiet.toObject().system.pakiet, kopiaDoPakietu(item.toObject(), zrodlo)] });
  }

  static async #usunNazweZestawu(ev, el) {
    await this.submit();
    await this.document.update({ "system.zawartosc": zawartoscZestawu(this.document).toSpliced(Number(el.dataset.indeks), 1),
      [`flags.${SYSTEM_ID}.wlasnaZawartosc`]: true });
  }

  /**
   * Listy z formularza złożone z zapisanymi danymi (pola, których formularz nie pokazuje, zostają).
   * Po zmianie rodzaju efektu jego cel może nie pasować: wtedy pierwszy dozwolony. Efekt bez liczby nie rośnie.
   */
  _processFormData(event, form, formData) {
    const dane = super._processFormData(event, form, formData);
    const zrodlo = this.document.toObject().system;
    for (const [k, v] of Object.entries(dane.system ?? {})) dane.system[k] = scal(zrodlo[k], v);
    // Litania: Wezwania wpisane w jednym polu, po przecinku.
    if ("wezwaniaTekst" in dane) {
      if (this.document.type === "litania") (dane.system ??= {}).wezwania = String(dane.wezwaniaTekst ?? "").split(",").map(t => t.trim()).filter(Boolean);
      delete dane.wezwaniaTekst;
    }
    const s = dane.system ?? {};
    // Liczba sztuk w pakiecie: puste pole znaczy jedną.
    for (const r of Array.isArray(s.pakiet) ? s.pakiet : []) if (maSztuki(r)) r.system.ilosc = Math.max(1, Math.floor(Number(r.system.ilosc) || 1));
    // Poziom archetypu i typu: przedmioty dodawane po osiągnięciu poziomu, wpisane w jednym polu po przecinku.
    for (const p of Array.isArray(s.poziomy) ? s.poziomy : []) if (p && "przedmiotyTekst" in p) {
      p.przedmioty = String(p.przedmiotyTekst ?? "").split(",").map(t => t.trim()).filter(Boolean);
      delete p.przedmiotyTekst;
    }
    const wlasne = new Set([s, ...(s.poziomy ?? [])].flatMap(x => x.efekty ?? []));
    for (const e of [s, ...(s.poziomy ?? [])].flatMap(x => [...(x.efekty ?? []), ...(x.czasowy?.efekty ?? [])])) {
      const cele = EFEKTY_ATUTOW[e.rodzaj]?.cele;
      if (cele && !cele.includes(e.cel)) e.cel = cele[0];
      // Pole „rośnie z wynikiem” jest ukryte przy efekcie bez liczby, więc nie może zostać zaznaczone.
      if (BEZ_LICZBY.includes(e.rodzaj)) e.rosnie = false;
      // Pole „za każde” jest ukryte tam, gdzie nie działa, więc nie może zostać wypełnione.
      if (!maZaKazde(e)) e.zaKazde = "";
      // Pola stanu po trafieniu są ukryte przy innych rodzajach.
      if (e.rodzaj !== "stan" && !(e.rodzaj === "bron" && e.cel === "penetracjaPrzebic")) e.coIlePrzebic = 0;
      if (e.rodzaj === "bron" && e.cel === "penetracjaPrzebic") e.coIlePrzebic = Math.max(1, Math.floor(Number(e.coIlePrzebic) || 1));
      if (e.rodzaj !== "stan" || e.cel !== "unieruchomienie") e.silaUnieruchomienia = "";
      if (e.rodzaj !== "stan" && !(e.rodzaj === "pula" && e.atak === "celowanie")) e.prog = 0;
      if (!["stan", "zamianaUmiejetnosci", "pula", "bron"].includes(e.rodzaj) && !(e.rodzaj === "poteznyAtak" && e.cel === "pelnaSila")
        && !(e.rodzaj === "statystyka" && e.cel === "zasiegWrecz")) e.rodzajBroni = "";
      if (e.rodzaj === "pula" && !maRodzajBroniPuli(e)) e.rodzajBroni = "";
      if (e.rodzaj !== "zamianaUmiejetnosci") e.nazwaBroni = "";
      if (e.rodzaj !== "zamianaUmiejetnosci" || e.cel === "atak") e.wOkrzyku = false;
      if (!["zamiana", "zamianaUmiejetnosci"].includes(e.rodzaj)) e.atrybut = "";
      if (e.rodzaj !== "darmowe" || !ZASOBY[e.zasob]) e.zasob = "";
      // Automatyczny warunek tylko przy odznaczonym „zawsze”, a warunek celu tylko przy efektach okna ataku.
      if (e.zawsze !== false || !WARUNKI_GDY[e.gdy] || (WARUNKI_GDY[e.gdy].cel && !maGdyCelu(e))
        || (WARUNKI_GDY[e.gdy].polozenie && !maGdyPolozenia(e))) e.gdy = "";
      if (e.rodzaj !== "zamianaUmiejetnosci" && !(e.rodzaj === "zamiana" && ["unik", "parowanie"].includes(e.cel))
        && !(e.rodzaj === "darmowe" && DARMOWE_DZIALANIA[e.cel]?.wywolanie === "okrzyk")
        && !(e.rodzaj === "kosztRozwoju" && e.cel === "darmowyPoziom")) e.umiejetnosc = "";
      if (e.rodzaj === "kosztRozwoju" && e.cel === "darmowyPoziom" && !e.umiejetnosc) e.umiejetnosc = Object.keys(GRUPY_DARMOWEGO_POZIOMU)[0];
      // Koszt: Komenda (pusty = Akcja) albo ulga (pusty = darmowa); okres i nazwa ulgi tylko tam, gdzie są pola.
      if (e.rodzaj === "ulga") {
        if (!KOSZTY_ULGI[e.koszt]) e.koszt = "darmowa";
        if (!CELE_ULGI_Z_NAZWA.includes(e.cel)) e.nazwa = "";
        if (!OKRESY_ULGI.includes(e.okres)) e.okres = "";
        if (!e.okres) e.coIle = 1;
        if (!WARUNKI_GDY[e.gdy]?.pamiec) e.gdy = "";
      } else {
        if (e.rodzaj !== "komenda") e.koszt = "";
        e.okres = "";
      }
      if (e.rodzaj !== "kosztRozwoju" || ["nowaUmiejetnosc", "darmowyPoziom"].includes(e.cel)) e.mnoznik = 0;
      // Zawężenie do zaklęć tylko przy efektach magii.
      if (!maZawezenieZaklec(e)) for (const k of ["forma", "grupa", "rodzajZaklecia", "zaklecie"]) e[k] = "";
      if (!["obrazenia", "stan"].includes(e.rodzaj)) e.typ = "";
      if (!maWarunekAtaku(e) && !(e.rodzaj === "reakcja" && ATAKI_REAKCJI.includes(e.atak))) e.atak = "";
      // Pole „zawsze” jest ukryte tam, gdzie odznaczone by nie działało (stała premia poza atutem, Szermiercza).
      if (!maZawsze(e, { cecha: przelacznikSytuacji(this.document) && wlasne.has(e) })) e.zawsze = true;
      // „× poziom” i „za każde” nie działają razem: zostaje „za każde”.
      if (e.zaKazde) e.naPoziom = "";
      // Poziom stanu po trafieniu najwyżej do maksimum stanu.
      if (e.rodzaj === "stan" && STANY[e.cel]) e.wartosc = Math.max(1, Math.min(STANY[e.cel].max, Number(e.wartosc) || 1));
    }
    return dane;
  }

  /** Najpierw zapis formularza: lista idzie do bazy w całości, więc zmiana sprzed chwili mogłaby zginąć. */
  static async #dodajWpis(ev, el) {
    await this.submit();
    const sciezka = el.dataset.sciezka;
    const pole = this.document.system.schema.getField(sciezka.replace(/^system\./, "").replace(/\.\d+(?=\.)/g, ".element"));
    const lista = foundry.utils.deepClone(foundry.utils.getProperty(this.document._source, sciezka) ?? []);
    lista.push(pole.element.getInitialValue());
    await this.document.update(zmianaPola(this.document.toObject(), sciezka, lista));
  }

  static async #usunWpis(ev, el) {
    await this.submit();
    const sciezka = el.dataset.sciezka;
    const lista = foundry.utils.deepClone(foundry.utils.getProperty(this.document._source, sciezka) ?? []);
    lista.splice(Number(el.dataset.indeks), 1);
    await this.document.update(zmianaPola(this.document.toObject(), sciezka, lista));
  }
}
