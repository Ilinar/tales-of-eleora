/**
 * Opis pól plików treści (content/) i zamiana pliku na dokument Foundry, ze sprawdzaniem po polsku.
 * Korzystają z tego budowanie kompendiów (build-packs.mjs) i import wpisów z Foundry (import-tresci.mjs).
 */
import crypto from "node:crypto";
import yaml from "js-yaml";
import { markdown, podzielPoziomy, podzielPlemie } from "./markdown.mjs";
import { policzPochodneBestii } from "../module/rules/pochodne.mjs";
import { efektyAtutow } from "../module/rules/atuty.mjs";
import { TURY_KRWAWIENIA } from "../module/rules/krwawienie.mjs";
import { KONIEC_EFEKTU, domyslnyKoniec, BEZ_LICZBY, maCzasowy } from "../module/rules/efekty-czasowe.mjs";
import { JEDNORAZOWE, JEDNORAZOWE_BEZ_EFEKTOW } from "../module/rules/znaczniki.mjs";
import {
  ATRYBUTY, UMIEJETNOSCI, TYPY_OBRAZEN, RODZAJE_BRONI, RODZAJE_CECH, MIEJSCA_PRZEDMIOTU, POJEMNIKI, EFEKTY_ATUTOW, IKONY_PRZEDMIOTOW,
  RODZAJE_RECEPTUR, WYWOLANIA, WARUNKI_ATAKU, ATAKI_REAKCJI, maZaKazde, maZawsze, maWarunekAtaku, maNaPoziom, RODZAJE_STALE, ZA_KAZDE_BRONI, KATEGORIE_PANCERZA, STANY, WYMAGANIA_CELU, TRYBY_POCZATKU, ZAKLECIA_POCZATKU,
  SKRYPTY_ATUTOW, WARUNKI_GDY, maGdyCelu, ZASOBY, CELE_OBRONY_PULI, maRodzajBroniPuli, KOSZTY_KOMENDY, TOWARZYSZ_EFEKTU,
  CELOWANIE_BEZ_LICZBY, CELOWANIE_W_ATAKU, KOSZTY_ULGI, OKRESY_ULGI, DARMOWE_DZIALANIA, WARTOSCI_UZYWAJACEGO,
  LICZNIKI_ZDARZEN, zaKazdeTylkoZPamieci, maGdyPolozenia, TYPY_OBRAZEN_NAKLADANYCH, GRUPY_SLOW, FOLDER_FORMUL, RODZAJE_ZAKLEC, FOLDERY_WIARY,
  CELE_OBSZAROW, SILA_UNIERUCHOMIENIA, EMOCJE, EMOCJE_PODSTAWOWE, FOLDER_PIESNI, SYSTEM_ID, LECZENIA, ZDEJMOWANIE, TRWANIE_EFEKTU, WYBORY_ATRYBUTU, RODZAJE_Z_WYBOREM,
  FORMY_MAGII, GRUPY_ZAWEZENIA, ZAWEZENIA_ZAKLEC, maZawezenieZaklec, efektStaly, KSZTALTY_ZAKLEC, DLA_KOGO_OBSZAR, GRUPY_DARMOWEGO_POZIOMU, OKNO_BEZ_LICZBY, CELE_ULGI_Z_NAZWA
} from "../module/config.mjs";
import { parsujBudowe } from "../module/rules/arkana.mjs";
import { parsujKoszt } from "../module/rules/zdolnosci.mjs";
import { MOMENTY_SKUTKOW, POLA_SKUTKU, TYPY_SKUTKU, rodzajSkutku, rodzajTestu } from "../module/rules/obszary-skutki.mjs";

const liczba = { typ: "liczba" };
const tekst = { typ: "tekst" };
const wybor = opcje => ({ typ: "wybor", opcje: Object.keys(opcje) });
const lista = opcje => ({ typ: "lista", opcje: Object.keys(opcje) });
const SKUTKI = { typ: "skutkiObszaru" };

/** Dozwolone pola nagłówka dla każdego typu (poza typ/nazwa/img). Klucz w YAML → pole w system. */
export const POLA = {
  bron: {
    kategoria: { typ: "wybor", opcje: ["lekka", "ciezka", "dystansowa"] },
    umiejetnosc: { ...wybor(UMIEJETNOSCI), pusty: true }, atrybut: wybor(ATRYBUTY),
    obrazenia: liczba, obrazeniaAtrybut: { ...wybor(ATRYBUTY), pusty: true }, typObrazen: { ...wybor(TYPY_OBRAZEN), pole: "typ" },
    drugiTyp: { ...wybor(TYPY_OBRAZEN), pusty: true }, drugieObrazenia: liczba,
    rodzaje: lista(RODZAJE_BRONI), progStanu: liczba, poziomStanu: liczba, penetracjaMod: liczba, nadwyzkaPenetracji: liczba, zasieg: tekst, amunicja: liczba, przeladowanie: liczba, progZaciecia: liczba, modStaly: liczba,
    // Atak w kształcie (walka/atak.mjs): „stozek” albo „linia” i długość stożka w metrach (0 = zasięg broni).
    ksztaltAtaku: { typ: "wybor", opcje: ["stozek", "linia"], pusty: true }, metryKsztaltu: liczba,
    // „obszarowy: true”: atak obszarowy (Garłacz), cele bez Uniku i Parowania (karta ataku ostrzega).
    obszarowy: { typ: "tak/nie" },
    // `skrypt`: klucz z SKRYPTY_ATUTOW, działa tylko przy ataku tą bronią (Srebrny Księżyc: `srebrnyKsiezyc`).
    skrypt: { ...wybor(SKRYPTY_ATUTOW), pusty: true },
    // „wymaganaSila: 4”: okno ataku tą bronią ostrzega, gdy Siła postaci jest niższa (Białe Łuki).
    wymaganaSila: liczba,
    // „atakiNaTure: 2”: tyle akcji Ataku w turze tą bronią białą bez ostrzeżenia (Prawa Łapka). Bez pola: 1.
    atakiNaTure: liczba,
    // „efekty”: działają, dopóki broń jest w Ekwipunku; z „efektyWRece: true” tylko założona (Wąsata: Parowanie).
    efekty: { typ: "efekty" }, efektyWRece: { typ: "tak/nie" },
    reakcje: tekst, cena: tekst, ciezar: liczba, improwizowana: { typ: "tak/nie" }, naturalna: { typ: "tak/nie" },
    // „laknienie: true”: Łaknienie Krwi (Krwiopijca, walka/znaczniki.mjs): premia na broni rośnie z trafieniami.
    laknienie: { typ: "tak/nie" },
    progEfektu: liczba, czasowy: { typ: "czasowy", coIle: true },
    // Premie do zaznaczenia w oknie ataku tą bronią (walka/atak.mjs): lista { nazwa, wartosc } (kości).
    modyfikatory: { typ: "modyfikatory" }
  },
  pancerz: { kategoria: { ...wybor(KATEGORIE_PANCERZA), pusty: true }, obrona: liczba, pancerz: liczba, odpornosc: liczba, ciezar: liczba, cena: tekst },
  tarcza: { zaslona: liczba, parowanie: liczba, ciezar: liczba, cena: tekst, skrypt: { ...wybor(SKRYPTY_ATUTOW), pusty: true } },
  // „pojemnik”: plecak, pas albo kołczan; „naMiejsce”: ile rzeczy z pasa mieści się w jednym miejscu; „medyczny: true”:
  // rzecz pasuje do Pasa Alchemika; „zawartosc”: nazwy rzeczy, na które rozkłada się zestaw (rules/miejsca.mjs).
  przedmiot: { miejsce: wybor(MIEJSCA_PRZEDMIOTU), pojemnik: { ...wybor(POJEMNIKI), pusty: true }, naMiejsce: liczba, medyczny: { typ: "tak/nie" }, zawartosc: { typ: "nazwy" }, ilosc: liczba, splendor: liczba, ciezar: liczba, cena: tekst, efekty: { typ: "efekty" }, stale: { typ: "tak/nie" },
    podroz: liczba, podrozWoznica: liczba, skrypt: { ...wybor(SKRYPTY_ATUTOW), pusty: true } },
  cecha: { rodzaj: wybor(RODZAJE_CECH), koszt: liczba, kosztAkcji: { typ: "koszt" }, wymagania: tekst, warunek: tekst, skrypt: { ...wybor(SKRYPTY_ATUTOW), pusty: true }, warianty: tekst, doNazwy: tekst, okrzyk: tekst, efekty: { typ: "efekty", cecha: true }, czasowy: { typ: "czasowy", coIle: true }, poczatek: { typ: "poczatek" },
    skutkiObszaru: SKUTKI },
  // Archetyp i typ: „czasowy” to lista efektów nakładanych na cel, „skrypty” lista skryptów zdolności, a „warunki”
  // lista nazw sytuacji (przełącznik na karcie przy zdolności), każdy wpis z „odPoziomu” (sprawdzCzasowePoziomow,
  // sprawdzWpisyPoziomow). W typie wpis z „droga” trafia do poziomu tej drogi. Efekty poziomów mogą mieć „zawsze: false”
  // przy stałej premii (cecha: true), bo zdolność ma przełącznik sytuacji jak atut.
  // „przedmioty”: nazwy formuł, modlitw, słów, Emanacji, Pieśni albo zaklęć, które postać dostaje z kompendiów magii
  // po osiągnięciu poziomu „odPoziomu” (Podstawowa Formuła Maga).
  archetyp: { wymagania: tekst, efekty: { typ: "efekty", poziomy: true, cecha: true }, czasowy: { typ: "czasowePoziomow" }, skrypty: { typ: "skryptyPoziomow" },
    warunki: { typ: "warunkiPoziomow" }, przedmioty: { typ: "przedmiotyPoziomow" } },
  typ: { archetyp: { ...tekst, wymagane: true }, wymagania: tekst, efekty: { typ: "efekty", poziomy: true, cecha: true }, czasowy: { typ: "czasowePoziomow" },
    skrypty: { typ: "skryptyPoziomow" }, warunki: { typ: "warunkiPoziomow" }, przedmioty: { typ: "przedmiotyPoziomow" } },
  plemie: { jezyki: tekst, umiejetnosci: { typ: "umiejetnosci" }, premie: { typ: "premie" }, efekty: { typ: "efekty", plemie: true },
    ekwipunek: { typ: "nazwy" }, wyborEkwipunku: { typ: "wyborEkwipunku" }, recepturyPoziom: liczba },
  stan: { koszt: liczba, gryfy: liczba, grosze: liczba, limitGryfow: liczba, ekwipunek: { typ: "nazwy" }, atuty: { typ: "nazwy" },
    umiejetnosci: { typ: "umiejetnosci" }, wyborPoziom: liczba, wyborUmiejetnosci: lista(UMIEJETNOSCI) },
  // „obszar” (słowo, modlitwa, Litania, Emanacja, Pieśń, zaklęcie): kształt i rozmiar obszaru na mapie (sprawdzObszar).
  // „skutkiObszaru” (te typy i receptura): karta w czacie dla postaci w obszarze (sprawdzSkutkiObszaru).
  zaklecie: { typMagii: tekst, poziom: liczba, trudnosc: liczba, wzmocnienia: liczba, mod: liczba, czasowy: { typ: "czasowy" }, obszar: { typ: "obszar" }, skutkiObszaru: SKUTKI },
  // `wybuch`: liczby stref Petardy (rules/wybuch.mjs, sprawdzWybuch niżej).
  receptura: { rodzaj: wybor(RODZAJE_RECEPTUR), poziom: liczba, zatrucie: liczba, ilosc: liczba, odpoczynek: liczba, cena: tekst, czasowy: { typ: "czasowy" }, wybuch: { typ: "wybuch" },
    skutkiObszaru: SKUTKI },
  okrzyk: {
    atrybut: wybor(ATRYBUTY), umiejetnosc: { ...wybor(UMIEJETNOSCI), pusty: true },
    wymagane: liczba, auto: liczba, przeciw: { typ: "wybor", opcje: ["hart"], pusty: true },
    // „przebicia: tak”: w teście spornym efekt rośnie z przebić celu (co „wymagane”); „koszt: reakcja”: reakcja Okrzyku.
    przebicia: { typ: "tak/nie" }, koszt: { typ: "wybor", opcje: ["reakcja"], pusty: true }, czasowy: { typ: "czasowy", koniec: domyslnyKoniec("okrzyk") }
  },
  akcja: { koszt: { typ: "koszt", wymagane: true }, wywolanie: { ...wybor(WYWOLANIA), pusty: true } },
  // Arkana: plik leży w content/arkana/<grupa>/ (GRUPY_SLOW), formuła w content/arkana/formuly/; grupę słowa bierze
  // budowanie z podfolderu (dokument niżej), więc w nagłówku jej nie ma.
  slowo: {
    rodzajZaklecia: { typ: "wybor", opcje: RODZAJE_ZAKLEC, pusty: true }, poziom: liczba, trudnosc: liczba,
    spor: { typ: "wybor", opcje: ["obrona"], pusty: true }, odchylenie: { typ: "tak/nie" }, pozaFormula: { typ: "tak/nie" },
    poSlowach: { typ: "nazwy" }, formuly: { typ: "nazwy" }, wymagaSlow: { typ: "nazwy" }, razyZ: { typ: "wybor", opcje: ["metry"], pusty: true },
    wymagania: tekst, czasowy: { typ: "czasowy" }, obszar: { typ: "obszar" }, skutkiObszaru: SKUTKI
  },
  formula: {
    wymagania: tekst, budowa: { typ: "budowa", wymagane: true },
    wyzwala: { typ: "wybor", opcje: ["alokacja", "projekcja", "intencja"], pusty: true }, przerwanie: { typ: "tak/nie" },
    // Ograniczenia, przy których okno Inkantacji ostrzega (rules/arkana.mjs → uwagiFormuly).
    bezPowtorzen: { typ: "lista", opcje: ["intencja", "projekcja", "alokacja", "wolne", ...Object.keys(GRUPY_SLOW)] },
    projekcje: { typ: "nazwy" }, celRazNaTure: { typ: "wybor", opcje: ["projekcja", "intencja"], pusty: true }
  },
  // Wiara: plik leży w content/wiara/<folder>/ (FOLDERY_WIARY); rodzaj modlitwy i litanii bierze budowanie z folderu.
  modlitwa: {
    rodzajZaklecia: { typ: "wybor", opcje: RODZAJE_ZAKLEC, pusty: true }, poziom: liczba, trudnosc: liczba, wymagania: tekst,
    wezwaniaNaSiebie: { typ: "tak/nie" }, wezwaniaBezOkazji: { typ: "tak/nie" }, wzmacniaWezwania: { typ: "tak/nie" },
    czasowy: { typ: "czasowy", koniec: domyslnyKoniec("modlitwa") }, obszar: { typ: "obszar" }, skutkiObszaru: SKUTKI
  },
  litania: { poziom: liczba, wezwania: { typ: "nazwy", wymagane: true }, czasowy: { typ: "czasowy", koniec: domyslnyKoniec("litania") }, obszar: { typ: "obszar" },
    skutkiObszaru: SKUTKI },
  // Dzika Magia: plik leży w content/dzika-magia/<emocja>/ (config.EMOCJE); emocję bierze budowanie z folderu.
  // `wymaganaMoc`: tylko przy emocji złożonej, punkty obu jej emocji, np. { smutek: 1, gniew: 1 }.
  emanacja: {
    rodzajZaklecia: { typ: "wybor", opcje: RODZAJE_ZAKLEC, pusty: true }, poziom: liczba, wymagania: tekst,
    wymaganaMoc: { typ: "punktyEmocji" }, razyZ: { typ: "wybor", opcje: ["przesycenia"], pusty: true },
    czasowy: { typ: "czasowy", koniec: domyslnyKoniec("emanacja") }, obszar: { typ: "obszar" }, skutkiObszaru: SKUTKI
  },
  // Pieśń Barda: plik leży w content/dzika-magia/piesni-barda/ (config.FOLDER_PIESNI). `skupia`: Moc emocji z udanej
  // Pieśni, np. { radosc: 2 }; `zaWzmocnienie`: Moc za każde Wzmocnienie, np. { gniew: 1 }. Bez `koniec` efekt trwa do
  // końca tury, w której Pieśń zaśpiewano.
  piesn: {
    trudnosc: liczba, skupia: { typ: "punktyEmocji", wymagane: true }, zaWzmocnienie: { typ: "punktyEmocji" }, wymagania: tekst,
    czasowy: { typ: "czasowy", koniec: domyslnyKoniec("piesn") }, obszar: { typ: "obszar" }, skutkiObszaru: SKUTKI
  },
  // Tabela losowania (RollTable, content/tabele/): wyniki to nagłówki „## 1 – Nazwa” z tekstem pod spodem.
  // `formula`: rzut („” = 1k<liczba wyników>); `emocja`: tabela Wybuchu Mocy tej emocji (rules/emocje.mjs).
  tabela: { formula: tekst, emocja: { typ: "wybor", opcje: EMOCJE_PODSTAWOWE, pusty: true } },
  dziennik: {},
  bestia: {} // pola bestii sprawdza dokumentBestii() niżej
};

/**
 * Pola nagłówka bestii (content/bestiariusz/*.md). Wzór: content/bestiariusz/wilk.md.
 * - atrybuty: sila, zrecznosc, krzepa, wola, charyzma, intelekt, intuicja (brakujące = 0);
 * - typBestii, wystepowanie (tekst), trudnosc, akcje, reakcje, pancerz, odpornosc (liczby);
 * - premie: lista { umiejetnosc, nazwa, wartosc } – nazwane premie do zaznaczenia w oknie testu;
 * - cechy: lista { nazwa, rodzaj, opis, img } i pola działania atutu z POLA_CECHY_BESTII (efekty, warunek, skrypt,
 *   czasowy, kosztAkcji); rodzaj „akcja” trafia do Akcji dodatkowych, a z „kosztAkcji” także na listę akcji;
 * - sprawdz: opcjonalne wartości z bloku w podręczniku (atak, obrazenia, obrona, pancerz, odpornosc, ruch, zycie,
 *   poziomUmiejetnosci). Budowanie liczy je samo, razem z efektami cech, i zgłasza błąd, gdy coś się nie zgadza
 *   (łapie literówki w atrybutach i premie liczone dwa razy: w polu „pancerz” i w efekcie cechy).
 */
export const POLA_BESTII = ["typBestii", "wystepowanie", "trudnosc", "atrybuty", "akcje", "reakcje", "pancerz", "odpornosc", "premie", "cechy", "sprawdz"];
/** Pola cechy bestii poza nazwa, rodzaj, opis i img: te same co w atucie (POLA.cecha), bez kosztu w PD, wymagań i początku gry. */
export const POLA_CECHY_BESTII = ["efekty", "warunek", "skrypt", "czasowy", "kosztAkcji", "skutkiObszaru"];
/** Grupy Księgi Bestii: podfolder content/bestiariusz → folder w kompendium (i grupa bestii z pliku w katalogu głównym). */
export const GRUPY_BESTII = {
  gady: "Gady", psowate: "Psowate", kotowate: "Kotowate", ptaki: "Ptaki", robactwo: "Robactwo",
  naznaczeni: "Naznaczeni", hybrydy: "Hybrydy", odmience: "Odmieńce"
};
const SPRAWDZANE = {
  atak: s => s.bestia.atak, obrazenia: s => s.bestia.obrazenia, obrona: s => s.obrona.wartosc,
  pancerz: s => s.pancerz.wartosc, odpornosc: s => s.odpornosc.wartosc,
  ruch: s => s.ruch.wartosc, zycie: s => s.zdrowie.max, poziomUmiejetnosci: s => s.bestia.poziomUmiejetnosci
};

/** Stały identyfikator z nazwy pliku (ten sam przy każdym budowaniu, więc linki do pozycji nie pękają). */
export const id = s => crypto.createHash("sha1").update(s).digest("base64").replace(/[^a-zA-Z0-9]/g, "").slice(0, 16);

/** Tekst pliku treści → { naglowek, opis }. */
export function rozbierz(tekst) {
  const tekstPliku = tekst.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(tekstPliku);
  if (!m) throw new Error("brak nagłówka: plik musi zaczynać się linią „---”, potem pola, potem znowu „---”");
  let naglowek;
  try { naglowek = yaml.load(m[1]) ?? {}; } catch (e) { throw new Error(`błąd w nagłówku (linia ${e.mark?.line + 2}): ${e.reason}`); }
  return { naglowek, opis: m[2] };
}

function sprawdzPole(klucz, def, wartosc) {
  if (wartosc === null || wartosc === undefined) return def.typ === "liczba" ? 0 : "";
  switch (def.typ) {
    case "liczba":
      if (typeof wartosc !== "number" || !isFinite(wartosc)) throw new Error(`pole „${klucz}” musi być liczbą (jest: ${JSON.stringify(wartosc)})`);
      return wartosc;
    case "tekst": return String(wartosc);
    case "koszt":
      if (!parsujKoszt(wartosc)) throw new Error(`pole „${klucz}”: „${wartosc}” to nie koszt. Wzór: „akcja”, „akcja Ruchu”, „reakcja”, „reakcja Ataku Okazyjnego”, „akcja lub reakcja Ataku”, „darmowa akcja”`);
      return String(wartosc);
    case "tak/nie":
      if (typeof wartosc !== "boolean") throw new Error(`pole „${klucz}” musi mieć wartość true albo false`);
      return wartosc;
    case "wybor":
      if (def.pusty && wartosc === "") return "";
      if (!def.opcje.includes(wartosc)) throw new Error(`pole „${klucz}”: nieznana wartość „${wartosc}”. Dozwolone: ${def.opcje.join(", ")}`);
      return wartosc;
    case "efekty": return sprawdzEfekty(wartosc, def);
    case "budowa": {
      const { bledy } = parsujBudowe(String(wartosc));
      if (bledy.length) throw new Error(`pole „${klucz}”: ${bledy[0]}`);
      return String(wartosc);
    }
    case "czasowy": return sprawdzCzasowy(wartosc, def);
    case "wybuch": return sprawdzWybuch(wartosc);
    case "punktyEmocji": {
      // „wymaganaMoc: { smutek: 1, gniew: 1 }”, „skupia: { radosc: 2 }” → wszystkie cztery emocje podstawowe, brakujące = 0
      if (typeof wartosc !== "object" || Array.isArray(wartosc)) throw new Error(`pole „${klucz}” zapisz w nawiasach { }, np. { smutek: 1, gniew: 1 }`);
      const zle = Object.keys(wartosc).find(k => !EMOCJE_PODSTAWOWE.includes(k));
      if (zle) throw new Error(`${klucz}: nieznana emocja „${zle}”. Dozwolone: ${EMOCJE_PODSTAWOWE.join(", ")}`);
      return Object.fromEntries(EMOCJE_PODSTAWOWE.map(k => {
        const v = wartosc[k] ?? 0;
        if (!Number.isInteger(v) || v < 0) throw new Error(`${klucz}.${k} musi być liczbą całkowitą od 0 (jest: ${JSON.stringify(v)})`);
        return [k, v];
      }));
    }
    case "czasowePoziomow": return sprawdzCzasowePoziomow(wartosc);
    case "skryptyPoziomow": return sprawdzWpisyPoziomow(wartosc, WPISY_POZIOMOW.skrypty);
    case "warunkiPoziomow": return sprawdzWpisyPoziomow(wartosc, WPISY_POZIOMOW.warunki);
    case "przedmiotyPoziomow": return sprawdzWpisyPoziomow(wartosc, WPISY_POZIOMOW.przedmioty);
    case "obszar": return sprawdzObszar(klucz, wartosc);
    case "skutkiObszaru": return sprawdzSkutkiObszaru(klucz, wartosc);
    case "poczatek": return sprawdzPoczatek(wartosc);
    case "umiejetnosci": {
      // „umiejetnosci:” i pod spodem wcięte „  plywanie: 1” → [{ umiejetnosc, poziom }]
      if (typeof wartosc !== "object" || Array.isArray(wartosc)) throw new Error(`pole „${klucz}” musi mieć pod sobą wcięte wiersze, np. „  plywanie: 1”`);
      return Object.entries(wartosc).map(([u, poziom]) => {
        if (!UMIEJETNOSCI[u]) throw new Error(`${klucz}: nieznana umiejętność „${u}”. Dozwolone: ${Object.keys(UMIEJETNOSCI).join(", ")}`);
        return { umiejetnosc: u, poziom: sprawdzPole(`${klucz}.${u}`, liczba, poziom) };
      });
    }
    case "atrybuty":
      // „atrybuty:” i pod spodem wcięte „  zrecznosc: 2” → [{ atrybut, poziom }]
      if (typeof wartosc !== "object" || Array.isArray(wartosc)) throw new Error(`pole „${klucz}” musi mieć pod sobą wcięte wiersze, np. „  zrecznosc: 2”`);
      return Object.entries(wartosc).map(([atrybut, poziom]) => {
        if (!Object.hasOwn(ATRYBUTY, atrybut)) throw new Error(`${klucz}: nieznany atrybut „${atrybut}”. Dozwolone: ${Object.keys(ATRYBUTY).join(", ")}`);
        if (!Number.isInteger(poziom) || poziom < 1) throw new Error(`${klucz}.${atrybut} musi być liczbą całkowitą, co najmniej 1`);
        return { atrybut, poziom };
      });
    case "premie": {
      // lista { umiejetnosc, nazwa, wartosc }: premie do zaznaczenia w oknie testu
      if (!Array.isArray(wartosc)) throw new Error(`pole „${klucz}” musi być listą: każda pozycja zaczyna się od „- umiejetnosc: …”`);
      return wartosc.map((p, i) => {
        const gdzie = `${klucz}, pozycja ${i + 1}`;
        if (!UMIEJETNOSCI[p?.umiejetnosc]) throw new Error(`${gdzie}: nieznana umiejętność „${p?.umiejetnosc}”. Dozwolone: ${Object.keys(UMIEJETNOSCI).join(", ")}`);
        if (!p.nazwa) throw new Error(`${gdzie}: brak „nazwa”`);
        return { umiejetnosc: p.umiejetnosc, nazwa: String(p.nazwa), wartosc: sprawdzPole(`${gdzie}: wartosc`, liczba, p.wartosc ?? 1) };
      });
    }
    case "modyfikatory": {
      // lista { nazwa, wartosc }: pozycje okna ataku bronią, niezaznaczone, wartosc = kości (domyślnie 1)
      if (!Array.isArray(wartosc)) throw new Error(`pole „${klucz}” musi być listą: każda pozycja zaczyna się od „- nazwa: …”`);
      return wartosc.map((m, i) => {
        const gdzie = `${klucz}, pozycja ${i + 1}`;
        const zle = Object.keys(m ?? {}).filter(k => !["nazwa", "wartosc"].includes(k));
        if (zle.length) throw new Error(`${gdzie}: nieznane pole „${zle[0]}”. Dozwolone: nazwa, wartosc`);
        if (!m?.nazwa) throw new Error(`${gdzie}: brak „nazwa”`);
        return { nazwa: String(m.nazwa), wartosc: sprawdzPole(`${gdzie}: wartosc`, liczba, m.wartosc ?? 1) };
      });
    }
    case "nazwy":
      if (!Array.isArray(wartosc)) throw new Error(`pole „${klucz}” musi być listą w nawiasach [ ], np. ["Nóż", "Zestaw Podróżny"]`);
      return wartosc.map(String);
    case "wyborEkwipunku": {
      // lista { nazwa, opcje: [nazwy], gdy }: gracz wybiera jeden przedmiot; „gdy” = cecha, którą trzeba najpierw wybrać
      if (!Array.isArray(wartosc)) throw new Error(`pole „${klucz}” musi być listą: każda pozycja zaczyna się od „- nazwa: …”`);
      return wartosc.map((w, i) => {
        const gdzie = `${klucz}, pozycja ${i + 1}`;
        const zle = Object.keys(w ?? {}).filter(k => !["nazwa", "opcje", "gdy"].includes(k));
        if (zle.length) throw new Error(`${gdzie}: nieznane pole „${zle[0]}”. Dozwolone: nazwa, opcje, gdy`);
        if (!w?.nazwa) throw new Error(`${gdzie}: brak „nazwa”`);
        const opcje = sprawdzPole(`${gdzie}: opcje`, { typ: "nazwy" }, w.opcje);
        if (!opcje.length) throw new Error(`${gdzie}: podaj „opcje”, np. ["Łuk Krótki", "Łuk Długi"]`);
        return { nazwa: String(w.nazwa), gdy: String(w.gdy ?? ""), opcje };
      });
    }
    case "lista": {
      if (!Array.isArray(wartosc)) throw new Error(`pole „${klucz}” musi być listą w nawiasach [ ], np. [kolna, sieczna]`);
      const zle = wartosc.filter(v => !def.opcje.includes(v));
      if (zle.length) throw new Error(`pole „${klucz}”: nieznane wartości ${zle.join(", ")}. Dozwolone: ${def.opcje.join(", ")}`);
      return wartosc;
    }
  }
}

/**
 * Efekty atutu, archetypu, typu albo plemienia (punkty zaczepienia, config.EFEKTY_ATUTOW). Każda pozycja listy ma
 * jeden klucz rodzaju z celem, np. „- statystyka: pancerz” + „wartosc: 1”. Reakcja: „- reakcja: Nazwa reakcji” + „opis: …”,
 * a „atak: okazyjny”, gdy ta reakcja to Atak Okazyjny (przycisk otwiera okno ataku i zużywa Reakcję, np. Kontra), albo
 * „atak: wrecz|dystans”, gdy to atak za Reakcję, który nie jest Atakiem Okazyjnym (Pikujący Sokół). Działa w atucie,
 * przedmiocie, archetypie i typie (także w drodze Mazari), nie w plemieniu.
 * Darmowe działanie: „- darmowe: atakOkazyjny” + opcjonalnie „nazwa: …” (pozycja na liście akcji), „opis: …” (kiedy wolno)
 * i „zasob: brawura|lza” (użycie wydaje 1 Kość Brawury albo 1 Łzę Svara).
 * Komenda Zwierzęcego Towarzysza: „- komenda: atak|atakBezLimitu|atakOkazyjny|obrona|przeczucie|opis” + „nazwa: …”
 * (pozycja na liście akcji właściciela; ramka o tej nazwie w treści daje opis), „koszt: akcja|reakcja|darmowa” i „opis”.
 * Darmowy Okrzyk (`darmowe: okrzyk|okrzykReakcja`): opcjonalnie „umiejetnosc” (lista wyboru tylko Okrzyków tej umiejętności).
 * Inny koszt działania: „- ulga: okrzyk|zdolnosc|akcja|unik|parowanie|obrona|komenda|szybkaKomenda|reakcjaBojowa” + „koszt:
 * reakcja|darmowa|bezAkcji|bezReakcji” (config.KOSZTY_ULGI), „nazwa” (zdolność i podstawowa akcja: obowiązkowo, Komenda:
 * opcjonalnie), „okres: tura|runda|walka” (tylko pierwsze takie działanie w okresie, a z „coIle: N” co N-te), „zawsze: false” (do zaznaczenia,
 * warunek w „opis”).
 * Efekt dla Zwierzęcego Towarzysza: „towarzysz: rzut” (pula, bron, stan w oknach rzutu towarzysza) albo „towarzysz: bronSie”
 * (statystyka, pula, ochrona w efekcie Komendy Broń się); właściciel z niego nie korzysta.
 * Stan po trafieniu: „- stan: krwawienie” + opcjonalnie wartosc (poziom), prog (najmniej obrażeń), typ (typ obrażeń
 * trafienia), atak, rodzajBroni (np. sieczna), coIlePrzebic (+1 poziom za każde tyle Przebić) i zawsze; przy
 * Unieruchomieniu także silaUnieruchomienia (przebicia albo opis; bez pola: Siła unieruchamiającego).
 * Celowanie: „- celowanie: oznaczenie|obrazenia|penetracja|wyrwanie|obrona” + wartosc (i zawsze, przy celach okna ataku
 * także atak), „- celowanie: precyzja|wieleOznaczen|drugiCel” (bez liczby, działają zawsze) albo „- celowanie: jedenZnacznik”
 * (bez liczby, zwykle z „zawsze: false” i „gdy: celZaskoczony”); limit Celowania na jednym przeciwniku: „- limit: celowanie”.
 * Koszt rozwoju: „- kosztRozwoju: krzepa” + wartosc (PD więcej za każdy poziom) i/lub mnoznik (zamiast 10 × nowy
 * poziom); „- kosztRozwoju: nowaUmiejetnosc” + wartosc (PD więcej za naukę umiejętności od zera); „- kosztRozwoju:
 * darmowyPoziom” + umiejetnosc (grupa bojowa|charyzma albo jedna umiejętność; bez liczby, tylko w poziomie archetypu
 * i typu): jeden poziom umiejętności bez PD, gracz podnosi go przyciskiem „Podnieś” przy zdolności.
 * Reakcja obronna innym atrybutem: „- zamiana: unik|parowanie” + atrybut albo umiejetnosc (sukcesy osobnego testu).
 * Inna umiejętność zamiast zwykłej: „- zamianaUmiejetnosci: walkaWrecz” (albo „atak”: każdy atak bronią) + umiejetnosc
 * (którą testujesz zamiast niej), opcjonalnie rodzajBroni i nazwaBroni (fragment nazwy broni), wOkrzyku (true: tylko
 * w oknie Okrzyku) i zawsze.
 * Pola dodatkowe: wartosc (liczba), naPoziom (atrybut, przy statystyka i pula; w „czasowy” także parowanie, zaslona, zaslonaPolowa używającego), typ (typ obrażeń, obrazenia i stan),
 * zawsze (true/false: false = do zaznaczenia w oknie rzutu), atrybut (nowy atrybut, tylko zamiana),
 * atak (rodzaj ataku: bron, stan, pula i celowanie w oknie ataku; przy reakcji „okazyjny”, „wrecz” albo „dystans”), odPoziomu (1–10, tylko archetyp i typ), droga (nazwa
 * drogi Mazari: efekt poziomu tej drogi, tylko typ), rosnie (true/false, tylko w „czasowy”:
 * mnoży się przez wynik użycia), nazwa (darmowe, komenda, ulga; przy pula dopisek do etykiety wiersza: „Leorianie: Współpraca”), okres (tylko ulga), zaKazde i coIle (premia zależna od liczby: pula i bron
 * bez Krwawienia i Oszołomienia).
 * @param {object[]} lista
 * @param {{poziomy?: boolean, plemie?: boolean, nakladany?: boolean}} [def]  poziomy: archetyp albo typ (wolno „odPoziomu”);
 *   plemie: bez „reakcja” (reakcję opisuje się ramką w treści, trafia sama na listę akcji);
 *   nakladany: efekt nakładany na cel (wolno „rosnie”);
 *   cecha: atut albo poziom archetypu i typu (stała premia może mieć „zawsze: false”, bo włącza ją przełącznik
 *   sytuacji na karcie)
 */
const POLA_EFEKTU = ["wartosc", "naPoziom", "typ", "zawsze", "nazwa", "opis", "atrybut", "atak", "zaKazde", "coIle",
  "prog", "rodzajBroni", "coIlePrzebic", "silaUnieruchomienia", "mnoznik", "odPoziomu", "rosnie",
  "umiejetnosc", "nazwaBroni", "wOkrzyku", "gdy", "zasob", "koszt", "towarzysz", "droga", "opcja", "okres", ...ZAWEZENIA_ZAKLEC];
function sprawdzEfekty(lista, def = {}) {
  if (!Array.isArray(lista)) throw new Error("pole „efekty” musi być listą: każda pozycja zaczyna się od „- ”, np. „- statystyka: pancerz”");
  return lista.map((e, i) => {
    const gdzie = `efekty, pozycja ${i + 1}`;
    if (!e || typeof e !== "object") throw new Error(`${gdzie}: zapis musi wyglądać np. tak: „- pula: atak” i pod spodem „  wartosc: 1”`);
    const rodzaje = Object.keys(e).filter(k => k in EFEKTY_ATUTOW);
    if (rodzaje.length !== 1) throw new Error(`${gdzie}: podaj dokładnie jeden rodzaj efektu: ${Object.keys(EFEKTY_ATUTOW).join(", ")}`);
    const rodzaj = rodzaje[0];
    const zle = Object.keys(e).filter(k => k !== rodzaj && !POLA_EFEKTU.includes(k));
    if (zle.length) throw new Error(`${gdzie}: nieznane pole „${zle[0]}”. Dozwolone: ${POLA_EFEKTU.join(", ")}`);
    const wynik = { rodzaj, cel: "", wartosc: 1, naPoziom: "", typ: "", zawsze: true, nazwa: "", opis: "", atrybut: "", atak: "" };
    // W plemieniu „reakcja” tylko z „gdy”: warunek dla ramki o tej nazwie z treści (Gniew Morza w pierwszej rundzie).
    if (rodzaj === "reakcja" && def.plemie && !e.gdy) {
      throw new Error(`${gdzie}: „reakcja” w plemieniu działa tylko z „gdy” (warunek ramki o tej nazwie). Samą reakcję opisz w treści ramką „> **Nazwa** (reakcja)”, a sama trafi na listę akcji`);
    }
    if (rodzaj === "komenda" && def.plemie) throw new Error(`${gdzie}: „komenda” nie działa w plemieniu (Komendy mają Władca Bestii i atuty)`);
    if (def.nakladany && ["celowanie", "kosztRozwoju", "hartPrzeciwnika", "poteznyAtak", "trudnosc", "pierwszyStan", "pierwszeTrafienie", "zamach", "mutacja", "komenda", "inkantacja", "okno"].includes(rodzaj)) {
      throw new Error(`${gdzie}: „${rodzaj}” nie działa w efekcie nakładanym na cel (pole „czasowy”), tylko u tego, kto ma atut`);
    }
    const cele = EFEKTY_ATUTOW[rodzaj].cele;
    if (cele) {
      if (!cele.includes(e[rodzaj])) throw new Error(`${gdzie}: „${rodzaj}: ${e[rodzaj]}” – nieznany cel. Dozwolone: ${cele.join(", ")}`);
      wynik.cel = e[rodzaj];
      // Wybór atrybutu przy nałożeniu (config.WYBORY_ATRYBUTU) i atrybut równy liczbie istnieją tylko w efekcie nakładanym.
      if (!def.nakladany && (rodzaj === "atrybutRowny" || (RODZAJE_Z_WYBOREM.includes(rodzaj) && wynik.cel in WYBORY_ATRYBUTU))) {
        throw new Error(`${gdzie}: „${rodzaj}: ${wynik.cel}” działa tylko w efekcie nakładanym na cel (pole „czasowy”), bo atrybut wybiera się przy nałożeniu`);
      }
      // Rozmiar i czas obszarów na mapie liczą się u tego, kto kładzie obszar (walka/obszary.mjs), nie u celu.
      if (def.nakladany && rodzaj === "statystyka" && wynik.cel === "zatrucieMikstur") {
        throw new Error(`${gdzie}: „statystyka: zatrucieMikstur” działa tylko u postaci, która używa albo podaje preparat (atut, zdolność), nie w efekcie nakładanym na cel (pole „czasowy”)`);
      }
      if (def.nakladany && rodzaj === "statystyka" && CELE_OBSZAROW.includes(wynik.cel)) {
        throw new Error(`${gdzie}: „statystyka: ${wynik.cel}” działa tylko u postaci, która kładzie obszar (atut, zdolność), nie w efekcie nakładanym na cel (pole „czasowy”)`);
      }
    } else {
      if (!e[rodzaj]) throw new Error(`${gdzie}: podaj nazwę reakcji, np. „- reakcja: Okrzyk”`);
      wynik.nazwa = String(e[rodzaj]);
    }
    if (e.wartosc !== undefined) wynik.wartosc = sprawdzPole(`${gdzie}: wartosc`, liczba, e.wartosc);
    if (e.zawsze !== undefined) wynik.zawsze = sprawdzPole(`${gdzie}: zawsze`, { typ: "tak/nie" }, e.zawsze);
    if (e.rosnie !== undefined) {
      if (!def.nakladany) throw new Error(`${gdzie}: „rosnie” działa tylko w efekcie nakładanym na cel (pole „czasowy”)`);
      // Darmowe Celowanie: `rosnie` dodaje 1 znacznik za każdy raz (Prowadzący do Celu).
      if (BEZ_LICZBY.includes(rodzaj) && !(rodzaj === "darmowe" && wynik.cel === "celowanie")) throw new Error(`${gdzie}: „rosnie” działa tylko przy efekcie z liczbą („wartosc”)`);
      wynik.rosnie = sprawdzPole(`${gdzie}: rosnie`, { typ: "tak/nie" }, e.rosnie);
    }
    if (e.opis !== undefined) wynik.opis = String(e.opis);
    const ulgaZNazwa = rodzaj === "ulga" && CELE_ULGI_Z_NAZWA.includes(wynik.cel);
    if (e.nazwa !== undefined) {
      if (!["darmowe", "komenda", "pula"].includes(rodzaj) && !ulgaZNazwa) throw new Error(`${gdzie}: „nazwa” działa tylko przy „darmowe”, „komenda”, „pula” i „ulga: zdolnosc|akcja|komenda|reakcjaBojowa” (w reakcji nazwa stoi po dwukropku: „- reakcja: Nazwa”)`);
      wynik.nazwa = String(e.nazwa);
    }
    if (["darmowe", "komenda", "ulga"].includes(rodzaj) && e.wartosc !== undefined) throw new Error(`${gdzie}: „${rodzaj}” nie ma liczby, usuń „wartosc”`);
    if (rodzaj === "ulga") {
      // Inny koszt działania (rules/ulgi.mjs): zdolność po nazwie pozycji listy akcji, z czego na co, w jakim okresie.
      if (wynik.cel === "zdolnosc" && !wynik.nazwa.trim()) throw new Error(`${gdzie}: przy „ulga: zdolnosc” podaj „nazwa”: nazwę pozycji z listy akcji, np. „Pomocna Dłoń”`);
      if (wynik.cel === "akcja" && !wynik.nazwa.trim()) throw new Error(`${gdzie}: przy „ulga: akcja” podaj „nazwa”: nazwę podstawowej akcji, np. „Ruch” albo „Interakcja”`);
      if (e.koszt === undefined) throw new Error(`${gdzie}: przy „ulga” podaj „koszt”: ${Object.keys(KOSZTY_ULGI).join(", ")}`);
      if (e.okres !== undefined) wynik.okres = sprawdzPole(`${gdzie}: okres`, wybor(Object.fromEntries(OKRESY_ULGI.map(k => [k, k]))), e.okres);
      if (e.coIle !== undefined) {
        if (!wynik.okres) throw new Error(`${gdzie}: „coIle” przy „ulga” działa tylko z „okres” (np. co trzeci Okrzyk w turze)`);
        if (!Number.isInteger(e.coIle) || e.coIle < 2) throw new Error(`${gdzie}: „coIle” musi być liczbą całkowitą od 2 (jest: ${JSON.stringify(e.coIle)})`);
        wynik.coIle = e.coIle;
      }
      // Przy uldze tylko warunek pamięci walki (np. „gdy: poPrzygotowaniu”); inny warunek opisz w „opis”.
      if (e.gdy !== undefined && WARUNKI_GDY[e.gdy] && !WARUNKI_GDY[e.gdy].pamiec) {
        throw new Error(`${gdzie}: przy „ulga” działa tylko warunek pamięci walki (${Object.keys(WARUNKI_GDY).filter(k => WARUNKI_GDY[k].pamiec).join(", ")}); inny warunek opisz w „opis” i daj „zawsze: false”`);
      }
    } else if (e.okres !== undefined) throw new Error(`${gdzie}: „okres” działa tylko przy „ulga”`);
    if (e.umiejetnosc !== undefined && rodzaj === "darmowe") {
      if (DARMOWE_DZIALANIA[wynik.cel]?.wywolanie !== "okrzyk") throw new Error(`${gdzie}: „umiejetnosc” przy „darmowe” działa tylko przy celach okrzyk i okrzykReakcja`);
      wynik.umiejetnosc = sprawdzPole(`${gdzie}: umiejetnosc`, wybor(UMIEJETNOSCI), e.umiejetnosc);
    }
    if (rodzaj === "komenda" && e.zawsze !== undefined) throw new Error(`${gdzie}: „komenda” działa zawsze, usuń „zawsze”`);
    if (e.towarzysz !== undefined) {
      if (def.plemie || def.nakladany) throw new Error(`${gdzie}: „towarzysz” działa tylko w atucie, przedmiocie, archetypie i typie (i w zdolności z ich poziomu), nie w plemieniu ani w efekcie czasowym`);
      const tryb = sprawdzPole(`${gdzie}: towarzysz`, wybor(TOWARZYSZ_EFEKTU), e.towarzysz);
      if (!TOWARZYSZ_EFEKTU[tryb].includes(rodzaj)) throw new Error(`${gdzie}: „towarzysz: ${tryb}” działa tylko przy ${TOWARZYSZ_EFEKTU[tryb].map(r => `„${r}”`).join(", ")}`);
      wynik.towarzysz = tryb;
    }
    if (e.koszt !== undefined) {
      if (!["komenda", "ulga"].includes(rodzaj)) throw new Error(`${gdzie}: „koszt” działa tylko przy „komenda” i „ulga”`);
      const koszty = rodzaj === "ulga" ? Object.keys(KOSZTY_ULGI) : KOSZTY_KOMENDY;
      wynik.koszt = sprawdzPole(`${gdzie}: koszt`, wybor(Object.fromEntries(koszty.map(k => [k, k]))), e.koszt);
    }
    if (e.zasob !== undefined) {
      if (rodzaj !== "darmowe") throw new Error(`${gdzie}: „zasob” działa tylko przy „darmowe”`);
      if (!ZASOBY[e.zasob]) throw new Error(`${gdzie}: „zasob: ${e.zasob}” – nieznany zasób. Dozwolone: ${Object.keys(ZASOBY).join(", ")}`);
      wynik.zasob = e.zasob;
    }
    if (e.mnoznik !== undefined) {
      if (rodzaj !== "kosztRozwoju" || ["nowaUmiejetnosc", "darmowyPoziom"].includes(wynik.cel)) throw new Error(`${gdzie}: „mnoznik” działa tylko przy „kosztRozwoju” z atrybutem`);
      if (!Number.isInteger(e.mnoznik) || e.mnoznik < 0) throw new Error(`${gdzie}: „mnoznik” musi być liczbą całkowitą od 0 (jest: ${JSON.stringify(e.mnoznik)})`);
      wynik.mnoznik = e.mnoznik;
      if (e.wartosc === undefined) wynik.wartosc = 0;
    }
    if (rodzaj === "kosztRozwoju" && e.zawsze !== undefined) throw new Error(`${gdzie}: „kosztRozwoju” działa zawsze, usuń „zawsze”`);
    // Darmowy poziom umiejętności (Trening Bojowy, Wzrost Mocy): grupa albo jedna umiejętność, bez liczby.
    if (rodzaj === "kosztRozwoju" && wynik.cel === "darmowyPoziom") {
      if (!def.poziomy) throw new Error(`${gdzie}: „kosztRozwoju: darmowyPoziom” działa tylko w poziomie archetypu albo typu (przycisk „Podnieś” jest przy zdolności z poziomu)`);
      if (e.wartosc !== undefined) throw new Error(`${gdzie}: „kosztRozwoju: darmowyPoziom” nie ma liczby, usuń „wartosc” (każdy taki efekt to jeden poziom)`);
      if (e.umiejetnosc === undefined) throw new Error(`${gdzie}: przy „kosztRozwoju: darmowyPoziom” podaj „umiejetnosc”: grupę (${Object.keys(GRUPY_DARMOWEGO_POZIOMU).join(", ")}) albo jedną umiejętność`);
      wynik.umiejetnosc = sprawdzPole(`${gdzie}: umiejetnosc`, wybor({ ...GRUPY_DARMOWEGO_POZIOMU, ...UMIEJETNOSCI }), e.umiejetnosc);
    }
    if (rodzaj === "inkantacja" && wynik.cel === "bezKoncentracji" && e.wartosc !== undefined) throw new Error(`${gdzie}: „inkantacja: bezKoncentracji” nie ma liczby, usuń „wartosc”`);
    // Zawężenie do zaklęć (rules/magia-zdolnosci.mjs → pasujeZawezenie): forma, grupa, rodzaj zaklęcia, nazwa.
    const zawezenie = ZAWEZENIA_ZAKLEC.filter(k => e[k] !== undefined);
    if (zawezenie.length && !maZawezenieZaklec(wynik)) {
      throw new Error(`${gdzie}: „${zawezenie[0]}” działa tylko przy „inkantacja”, „pula: magia” i „trudnosc: magia”`);
    }
    if (e.forma !== undefined) wynik.forma = sprawdzPole(`${gdzie}: forma`, wybor(FORMY_MAGII), e.forma);
    if (e.grupa !== undefined) wynik.grupa = sprawdzPole(`${gdzie}: grupa`, { typ: "wybor", opcje: GRUPY_ZAWEZENIA }, e.grupa);
    if (e.rodzajZaklecia !== undefined) wynik.rodzajZaklecia = sprawdzPole(`${gdzie}: rodzajZaklecia`, { typ: "wybor", opcje: RODZAJE_ZAKLEC }, e.rodzajZaklecia);
    if (e.zaklecie !== undefined) {
      if (typeof e.zaklecie !== "string" || !e.zaklecie.trim()) throw new Error(`${gdzie}: „zaklecie” to nazwa słowa, modlitwy, Emanacji albo zaklęcia, np. „Wyłączenie”`);
      wynik.zaklecie = e.zaklecie.trim();
    }
    if (rodzaj === "celowanie" && CELOWANIE_BEZ_LICZBY.includes(wynik.cel)) {
      if (e.wartosc !== undefined) throw new Error(`${gdzie}: „celowanie: ${wynik.cel}” nie ma liczby, usuń „wartosc”`);
      if (e.zawsze !== undefined && !maZawsze(wynik, { cecha: true })) throw new Error(`${gdzie}: „celowanie: ${wynik.cel}” działa zawsze, usuń „zawsze”`);
    }
    if (e.naPoziom !== undefined) {
      // Premia równa atrybutowi (statystyka, pula, bron z liczbą), a przy „pula” także poziomowi umiejętności
      // (Specjalizacja w Broni: Uniwersalna: poziom Broni Ciężkiej do ataku Bronią Lekką).
      if (!maNaPoziom(wynik)) {
        throw new Error(`${gdzie}: „naPoziom” działa tylko przy „statystyka”, „pula”, „zamiastZbroi”, „statystykaCoNajmniej”, „bron: ${ZA_KAZDE_BRONI.filter(c => c !== "zaciecie").join("|")}”, „trudnosc: magia” i „inkantacja: wzmocnienie|poziom”`);
      }
      // W efekcie nakładanym przy „statystyka” i „pula” także Parowanie albo Zasłona używającego (Obrona, Rozbicie).
      const uzywajacego = def.nakladany && ["statystyka", "pula", "statystykaCoNajmniej"].includes(rodzaj) ? WARTOSCI_UZYWAJACEGO : {};
      wynik.naPoziom = sprawdzPole(`${gdzie}: naPoziom`, wybor({ ...ATRYBUTY, ...(rodzaj === "pula" ? UMIEJETNOSCI : {}), ...uzywajacego }), e.naPoziom);
    }
    if (rodzaj === "obrazenia") {
      if (e.typ === undefined) throw new Error(`${gdzie}: przy „obrazenia” podaj „typ” (${Object.keys(TYPY_OBRAZEN).join(", ")})`);
      wynik.typ = sprawdzPole(`${gdzie}: typ`, wybor(TYPY_OBRAZEN), e.typ);
    } else if (rodzaj === "stan" && e.typ !== undefined) wynik.typ = sprawdzPole(`${gdzie}: typ`, wybor(TYPY_OBRAZEN), e.typ);
    else if (e.typ !== undefined) throw new Error(`${gdzie}: „typ” działa tylko przy „obrazenia” i „stan”`);
    if (rodzaj === "stan") {
      // Stan po trafieniu (rules/atuty.mjs → wierszeStanowZAtutow, rules/obrazenia.mjs → stanyZAtutow).
      const calkowita = (pole, min) => {
        const v = e[pole];
        if (!Number.isInteger(v) || v < min) throw new Error(`${gdzie}: „${pole}” musi być liczbą całkowitą od ${min} (jest: ${JSON.stringify(v)})`);
        return v;
      };
      if (e.wartosc !== undefined) {
        wynik.wartosc = calkowita("wartosc", 1);
        if (wynik.wartosc > STANY[wynik.cel].max) throw new Error(`${gdzie}: „${wynik.cel}” ma najwyżej ${STANY[wynik.cel].max} poziom(y), a „wartosc” to ${wynik.wartosc}`);
      }
      if (e.prog !== undefined) wynik.prog = calkowita("prog", 0);
      if (e.coIlePrzebic !== undefined) wynik.coIlePrzebic = calkowita("coIlePrzebic", 0);
      if (e.silaUnieruchomienia !== undefined) wynik.silaUnieruchomienia = silaUnieruchomienia(gdzie, wynik.cel, e.silaUnieruchomienia);
      if (e.rodzajBroni !== undefined) wynik.rodzajBroni = sprawdzPole(`${gdzie}: rodzajBroni`, wybor(RODZAJE_BRONI), e.rodzajBroni);
    } else if (rodzaj === "bron" && wynik.cel === "penetracjaPrzebic") {
      // Czyste Cięcia: przebicie Pancerza „wartosc” za każde „coIlePrzebic” Przebić (bez pola: za każde).
      if (e.coIlePrzebic !== undefined && (!Number.isInteger(e.coIlePrzebic) || e.coIlePrzebic < 1)) {
        throw new Error(`${gdzie}: „coIlePrzebic” musi być liczbą całkowitą od 1 (jest: ${JSON.stringify(e.coIlePrzebic)})`);
      }
      wynik.coIlePrzebic = e.coIlePrzebic ?? 1;
      if (e.prog !== undefined) throw new Error(`${gdzie}: „prog” działa tylko przy „stan” i przy „pula” z „atak: celowanie” (od ilu poziomów Celowania)`);
      if (e.silaUnieruchomienia !== undefined) throw new Error(`${gdzie}: „silaUnieruchomienia” działa tylko przy „stan: unieruchomienie”`);
      if (e.rodzajBroni !== undefined) wynik.rodzajBroni = sprawdzPole(`${gdzie}: rodzajBroni`, wybor(RODZAJE_BRONI), e.rodzajBroni);
    } else {
      if (e.coIlePrzebic !== undefined) throw new Error(`${gdzie}: „coIlePrzebic” działa tylko przy „stan” i „bron: penetracjaPrzebic”`);
      if (e.silaUnieruchomienia !== undefined) throw new Error(`${gdzie}: „silaUnieruchomienia” działa tylko przy „stan: unieruchomienie”`);
      if (e.prog !== undefined) {
        // Przy „pula” z „atak: celowanie”: od ilu poziomów Celowania (Orle Oko: 3).
        if (rodzaj !== "pula" || e.atak !== "celowanie") throw new Error(`${gdzie}: „prog” działa tylko przy „stan” i przy „pula” z „atak: celowanie” (od ilu poziomów Celowania)`);
        if (!Number.isInteger(e.prog) || e.prog < 1) throw new Error(`${gdzie}: „prog” musi być liczbą całkowitą od 1 (jest: ${JSON.stringify(e.prog)})`);
        wynik.prog = e.prog;
      }
      if (e.rodzajBroni !== undefined) {
        if (!["zamianaUmiejetnosci", "pula", "bron"].includes(rodzaj) && !(rodzaj === "poteznyAtak" && wynik.cel === "pelnaSila") && !(rodzaj === "statystyka" && wynik.cel === "zasiegWrecz")) {
          throw new Error(`${gdzie}: „rodzajBroni” działa tylko przy „stan”, „pula”, „bron”, „zamianaUmiejetnosci”, „poteznyAtak: pelnaSila” i „statystyka: zasiegWrecz”`);
        }
        if (rodzaj === "pula" && !maRodzajBroniPuli(wynik)) throw new Error(`${gdzie}: „rodzajBroni” nie działa przy „pula: ${wynik.cel}”: ten rzut nie jest atakiem ani obroną`);
        if (rodzaj !== "zamianaUmiejetnosci") wynik.rodzajBroni = sprawdzPole(`${gdzie}: rodzajBroni`, wybor(RODZAJE_BRONI), e.rodzajBroni);
      }
    }
    // Akcje Okna (walka/okno.mjs): liczbę ma tylko „okno: sukcesAlchemii” (ile darmowych sukcesów).
    if (rodzaj === "okno" && OKNO_BEZ_LICZBY.includes(wynik.cel) && e.wartosc !== undefined) {
      throw new Error(`${gdzie}: „okno: ${wynik.cel}” nie ma liczby, usuń „wartosc”`);
    }
    if (rodzaj === "ciemnosc" && wynik.cel === "bezKary" && e.wartosc !== undefined) {
      throw new Error(`${gdzie}: „ciemnosc: bezKary” nie ma liczby, usuń „wartosc” (mniejszą karę daje „ciemnosc: mniejszaKara” z „wartosc”)`);
    }
    if (rodzaj === "poteznyAtak") {
      if (e.wartosc !== undefined) throw new Error(`${gdzie}: „poteznyAtak” nie ma liczby, usuń „wartosc”`);
      if (e.zawsze !== undefined) throw new Error(`${gdzie}: „poteznyAtak” działa zawsze, usuń „zawsze”`);
    }
    if (rodzaj === "zamianaUmiejetnosci") {
      // Inna umiejętność zamiast zwykłej: „- zamianaUmiejetnosci: walkaWrecz” + „umiejetnosc: akrobatyka”.
      if (e.umiejetnosc === undefined) throw new Error(`${gdzie}: przy „zamianaUmiejetnosci” podaj „umiejetnosc”, którą testujesz zamiast zwykłej (${Object.keys(UMIEJETNOSCI).join(", ")})`);
      wynik.umiejetnosc = sprawdzPole(`${gdzie}: umiejetnosc`, wybor(UMIEJETNOSCI), e.umiejetnosc);
      if (wynik.umiejetnosc === wynik.cel) throw new Error(`${gdzie}: „umiejetnosc” musi być inna niż zwykła („${wynik.cel}”)`);
      if (e.wartosc !== undefined) throw new Error(`${gdzie}: „zamianaUmiejetnosci” nie ma liczby, usuń „wartosc”`);
      if (e.rodzajBroni !== undefined) wynik.rodzajBroni = sprawdzPole(`${gdzie}: rodzajBroni`, wybor(RODZAJE_BRONI), e.rodzajBroni);
      // Atrybut podany wprost w opisie atutu („Atrybut+Umiejętność”); bez niego test idzie atrybutem nowej umiejętności.
      if (e.atrybut !== undefined) wynik.atrybut = sprawdzPole(`${gdzie}: atrybut`, wybor(ATRYBUTY), e.atrybut);
      if (e.nazwaBroni !== undefined) {
        if (typeof e.nazwaBroni !== "string" || !e.nazwaBroni.trim()) throw new Error(`${gdzie}: „nazwaBroni” to fragment nazwy broni, np. „Szabla”`);
        wynik.nazwaBroni = e.nazwaBroni.trim();
      }
      // Zamiana tylko w oknie Okrzyku (Prawdziwy Muzyk): zwykłe testy tej umiejętności jej nie pokazują.
      if (e.wOkrzyku !== undefined) {
        if (sprawdzPole(`${gdzie}: wOkrzyku`, { typ: "tak/nie" }, e.wOkrzyku)) wynik.wOkrzyku = true;
        if (wynik.wOkrzyku && (wynik.cel === "atak" || e.rodzajBroni !== undefined || e.nazwaBroni !== undefined)) throw new Error(`${gdzie}: „wOkrzyku” nie łączy się z bronią („atak”, „rodzajBroni”, „nazwaBroni”)`);
      }
      if (wynik.cel === "atak" && !wynik.rodzajBroni && !wynik.nazwaBroni) throw new Error(`${gdzie}: „zamianaUmiejetnosci: atak” zmienia każdy atak; podaj „rodzajBroni” albo „nazwaBroni”`);
    } else if (e.nazwaBroni !== undefined && ["bron", "stan"].includes(rodzaj)) {
      // Działanie broni i stan po trafieniu tylko przy ataku bronią o tej nazwie (Dotknięty Mgłą: Rogi).
      if (typeof e.nazwaBroni !== "string" || !e.nazwaBroni.trim()) throw new Error(`${gdzie}: „nazwaBroni” to fragment nazwy broni, np. „Rogi”`);
      wynik.nazwaBroni = e.nazwaBroni.trim();
      if (e.wOkrzyku !== undefined) throw new Error(`${gdzie}: „wOkrzyku” działa tylko przy „zamianaUmiejetnosci”`);
      if (e.umiejetnosc !== undefined) throw new Error(`${gdzie}: „umiejetnosc” nie działa przy „${rodzaj}”`);
    } else {
      if (e.nazwaBroni !== undefined) throw new Error(`${gdzie}: „nazwaBroni” działa tylko przy „zamianaUmiejetnosci”, „bron” i „stan”`);
      if (e.wOkrzyku !== undefined) throw new Error(`${gdzie}: „wOkrzyku” działa tylko przy „zamianaUmiejetnosci”`);
      if (e.umiejetnosc !== undefined && !(rodzaj === "zamiana" && ["unik", "parowanie"].includes(wynik.cel)) && rodzaj !== "darmowe"
        && !(rodzaj === "kosztRozwoju" && wynik.cel === "darmowyPoziom")) {
        throw new Error(`${gdzie}: „umiejetnosc” działa tylko przy „zamianaUmiejetnosci”, „zamiana: unik|parowanie”, „darmowe: okrzyk|okrzykReakcja” i „kosztRozwoju: darmowyPoziom”`);
      }
    }
    if (rodzaj === "zamiana" && wynik.cel === "szermiercza") {
      // Premia broni Szermierczej zastąpiona atrybutem (Łabędzie Skrzydła: Intuicja).
      if (e.atrybut === undefined) throw new Error(`${gdzie}: przy „zamiana: szermiercza” podaj „atrybut”, który zastępuje premię Szermierczej`);
      if (e.zawsze !== undefined) throw new Error(`${gdzie}: „zamiana: szermiercza” działa zawsze, usuń „zawsze”`);
      wynik.atrybut = sprawdzPole(`${gdzie}: atrybut`, wybor(ATRYBUTY), e.atrybut);
    } else if (rodzaj === "zamiana" && ["unik", "parowanie"].includes(wynik.cel)) {
      // Reakcja obronna: „- zamiana: unik” + „atrybut: intelekt” albo „umiejetnosc: akrobatyka” (sukcesy osobnego testu).
      if ((e.atrybut === undefined) === (e.umiejetnosc === undefined)) throw new Error(`${gdzie}: przy „zamiana: ${wynik.cel}” podaj „atrybut” (inny atrybut) albo „umiejetnosc” (sukcesy osobnego testu), jedno z nich`);
      if (e.atrybut !== undefined) wynik.atrybut = sprawdzPole(`${gdzie}: atrybut`, wybor(ATRYBUTY), e.atrybut);
      else wynik.umiejetnosc = sprawdzPole(`${gdzie}: umiejetnosc`, wybor(UMIEJETNOSCI), e.umiejetnosc);
    } else if (rodzaj === "zamiana") {
      // Zamiana atrybutu: „- zamiana: walkaWrecz” + „atrybut: zrecznosc”.
      if (e.atrybut === undefined) throw new Error(`${gdzie}: przy „zamiana” podaj „atrybut”, którym testujesz umiejętność (${Object.keys(ATRYBUTY).join(", ")})`);
      wynik.atrybut = sprawdzPole(`${gdzie}: atrybut`, wybor(ATRYBUTY), e.atrybut);
      if (UMIEJETNOSCI[wynik.cel]?.atrybut === wynik.atrybut) throw new Error(`${gdzie}: „${wynik.cel}” już jest testowana atrybutem „${wynik.atrybut}”. Podaj inny atrybut`);
      // Okno rzutu dolicza tylko różnicę pul, a modyfikator grupy i kary stanów zostają ze starego atrybutu.
      // Dlatego na razie zamiana tylko w tej samej grupie (fizyczny albo psychiczny).
      const stary = UMIEJETNOSCI[wynik.cel]?.atrybut;
      if (stary && ATRYBUTY[stary].grupa !== ATRYBUTY[wynik.atrybut].grupa) throw new Error(`${gdzie}: zamiana „${stary}” na „${wynik.atrybut}” zmienia grupę atrybutu (fizyczny/psychiczny); system obsługuje na razie tylko zamianę w tej samej grupie`);
    } else if (e.atrybut !== undefined && rodzaj !== "zamianaUmiejetnosci") throw new Error(`${gdzie}: „atrybut” działa tylko przy „zamiana” i „zamianaUmiejetnosci”`);
    if (e.atak !== undefined && rodzaj === "reakcja") {
      // Reakcja, która jest Atakiem Okazyjnym (Kontra, Bum…) albo atakiem za Reakcję (Pikujący Sokół): przycisk otwiera
      // okno ataku i zużywa Reakcję.
      if (!ATAKI_REAKCJI.includes(e.atak)) throw new Error(`${gdzie}: przy „reakcja” pole „atak” może mieć wartość „okazyjny” (reakcja to Atak Okazyjny), „wrecz” albo „dystans” (atak za Reakcję, który nie jest Atakiem Okazyjnym)`);
      wynik.atak = e.atak;
    } else if (e.atak !== undefined) {
      if (!["bron", "stan", "pula", "celowanie"].includes(rodzaj)) throw new Error(`${gdzie}: „atak” działa tylko przy „bron”, „stan”, „pula”, „celowanie” i „reakcja”`);
      if (rodzaj === "celowanie" && !maWarunekAtaku(wynik)) throw new Error(`${gdzie}: „atak” przy „celowanie” działa tylko przy celach okna ataku: ${CELOWANIE_W_ATAKU.join(", ")}`);
      if (!maWarunekAtaku(wynik)) throw new Error(CELE_OBRONY_PULI.includes(wynik.cel)
        ? `${gdzie}: „atak” nie działa przy kościach do obrony („pula: ${wynik.cel}”): okno obrony nie wie, jaki to atak`
        : `${gdzie}: „atak” nie działa przy „pula: ${wynik.cel}”: ten rzut nie jest atakiem`);
      wynik.atak = sprawdzPole(`${gdzie}: atak`, { typ: "wybor", opcje: WARUNKI_ATAKU }, e.atak);
    }
    if (e.zaKazde !== undefined || (e.coIle !== undefined && rodzaj !== "ulga")) {
      // Premia zależna od liczby: gracz wpisuje w oknie rzutu, ile tego ma (rules/atuty.mjs, wierszZaLiczbe).
      if (!maZaKazde(wynik)) {
        throw new Error(`${gdzie}: „zaKazde” działa tylko przy „pula”, „statystyka” i przy „bron: ${ZA_KAZDE_BRONI.join("|")}”`);
      }
      // Stała premia nie ma okna do wpisania liczby: tylko liczba, którą system zna sam.
      if (zaKazdeTylkoZPamieci(wynik) && (!LICZNIKI_ZDARZEN[e.zaKazde] || LICZNIKI_ZDARZEN[e.zaKazde].polozenie || LICZNIKI_ZDARZEN[e.zaKazde].okno)) {
        throw new Error(`${gdzie}: przy „statystyka” w „zaKazde” podaj liczbę, którą system liczy sam z karty: ${Object.keys(LICZNIKI_ZDARZEN).filter(k => !LICZNIKI_ZDARZEN[k].polozenie && !LICZNIKI_ZDARZEN[k].okno).join(", ")} (liczby z mapy i z Okrzyków działają tylko przy kościach i broni)`);
      }
      if (!e.zaKazde) throw new Error(`${gdzie}: przy „coIle” podaj też „zaKazde”: co się liczy, np. „metry Szarży”`);
      if (e.naPoziom !== undefined) throw new Error(`${gdzie}: „zaKazde” i „naPoziom” nie działają razem`);
      wynik.zaKazde = String(e.zaKazde);
      if (e.coIle !== undefined) {
        if (!Number.isInteger(e.coIle) || e.coIle < 1) throw new Error(`${gdzie}: „coIle” musi być liczbą całkowitą od 1 (jest: ${JSON.stringify(e.coIle)})`);
        wynik.coIle = e.coIle;
      }
    }
    // Efekt opcji wyboru plemienia trafia do cechy na postaci, a ta ma przełącznik sytuacji jak atut.
    const jakCecha = def.cecha || (def.plemie && e.opcja !== undefined);
    if (wynik.zawsze === false && !maZawsze(wynik, { cecha: jakCecha })) {
      throw new Error(efektStaly(wynik) && !jakCecha
        ? `${gdzie}: „zawsze: false” przy „${rodzaj}” działa tylko w atucie i w zdolności archetypu albo typu (przełącznik sytuacji na karcie postaci); tu usuń „zawsze”`
        : `${gdzie}: „${rodzaj}: ${wynik.cel}” działa zawsze, usuń „zawsze”`);
    }
    if (e.gdy !== undefined) {
      // Automatyczny warunek: zaznacza pozycję albo włącza premię, która bez niego jest do zaznaczenia.
      if (!WARUNKI_GDY[e.gdy]) throw new Error(`${gdzie}: „gdy: ${e.gdy}” – nieznany warunek. Dozwolone: ${Object.keys(WARUNKI_GDY).join(", ")}`);
      // Pozycja listy akcji („darmowe”, „reakcja”) z warunkiem pamięci walki albo własnym warunkiem postaci (położenie jej
      // żetonu, metry w turze): lista podświetla przycisk, gdy warunek jest spełniony (walka/zdarzenia-akcji.mjs), więc
      // „zawsze: false” nie jest potrzebne. Warunku celu ataku lista nie zna.
      const pozycjaListy = ["darmowe", "reakcja"].includes(rodzaj);
      if (pozycjaListy && (WARUNKI_GDY[e.gdy].cel || WARUNKI_GDY[e.gdy].zaklecie || WARUNKI_GDY[e.gdy].stan)) throw new Error(`${gdzie}: przy „${rodzaj}” działa tylko warunek pamięci walki albo warunek samej postaci (bez celu ataku i zaklęcia)`);
      if (wynik.zawsze !== false && !pozycjaListy) throw new Error(`${gdzie}: „gdy” działa tylko razem z „zawsze: false”`);
      if (WARUNKI_GDY[e.gdy].cel && !maGdyCelu(wynik)) {
        throw new Error(`${gdzie}: „gdy: ${e.gdy}” sprawdza cel ataku, więc działa tylko przy efektach okna ataku (pula poza obroną, bron, stan, obrazenia, celowanie)`);
      }
      if (WARUNKI_GDY[e.gdy].polozenie && !maGdyPolozenia(wynik)) {
        throw new Error(`${gdzie}: „gdy: ${e.gdy}” sprawdza położenie żetonów w oknie rzutu, więc działa tylko przy „pula”, „bron”, „stan”, „obrazenia”, Celowaniu w ataku, pozycjach listy akcji („darmowe”, „reakcja”) i „inkantacja”`);
      }
      if (WARUNKI_GDY[e.gdy].zaklecie && !maZawezenieZaklec(wynik)) {
        throw new Error(`${gdzie}: „gdy: ${e.gdy}” sprawdza inkantowane zaklęcie, więc działa tylko przy „inkantacja” i przy „pula” albo „trudnosc” z celem „magia”`);
      }
      wynik.gdy = e.gdy;
    }
    if (e.odPoziomu !== undefined) {
      if (!def.poziomy) throw new Error(`${gdzie}: „odPoziomu” działa tylko w archetypie i typie (atut i plemię nie mają poziomów)`);
      const od = e.odPoziomu;
      if (!Number.isInteger(od) || od < 1 || od > 10) throw new Error(`${gdzie}: „odPoziomu” musi być liczbą całkowitą od 1 do 10 (jest: ${JSON.stringify(od)})`);
      wynik.odPoziomu = od;
    }
    if (e.droga !== undefined) {
      if (!def.poziomy) throw new Error(`${gdzie}: „droga” działa tylko w typie z drogami (Mazari)`);
      wynik.droga = sprawdzDroge(gdzie, e.droga);
    }
    if (e.opcja !== undefined) {
      if (!def.plemie) throw new Error(`${gdzie}: „opcja” działa tylko w plemieniu (cecha do wyboru, „### Nazwa” pod „## Wybór – …”)`);
      if (typeof e.opcja !== "string" || !e.opcja.trim()) throw new Error(`${gdzie}: „opcja” to nazwa cechy do wyboru z nagłówka „### Nazwa”`);
      wynik.opcja = e.opcja.trim();
    }
    return wynik;
  });
}

const tryb = { typ: "wybor", opcje: TRYBY_POCZATKU };
const POLA_POCZATKU = {
  sakiewka: tryb, gryfy: liczba, grosze: liczba, zakupy: tryb, limitGryfow: liczba, umiejetnosci: { typ: "umiejetnosci" },
  daje: { typ: "nazwy" }, zabiera: { typ: "nazwy" }, bezEkwipunku: { typ: "tak/nie" }, bezUmiejetnosciStanu: { typ: "tak/nie" },
  atuty: { typ: "nazwy" }, zabieraAtuty: { typ: "nazwy" }, atrybuty: { typ: "atrybuty" }, slowa: { typ: "nazwy" },
  zaklecia: liczba, rodzajeZaklec: lista(ZAKLECIA_POCZATKU), drugiWybor: tekst, bezOpcji: { typ: "nazwy" }
};

/** Co atut daje albo zabiera na początku gry (pole „poczatek”, module/rules/poczatek.mjs). */
function sprawdzPoczatek(wartosc) {
  if (typeof wartosc !== "object" || Array.isArray(wartosc)) throw new Error("pole „poczatek” musi mieć pod sobą wcięte wiersze, np. „  daje: [\"Szabla\"]”");
  const zle = Object.keys(wartosc).find(k => !Object.hasOwn(POLA_POCZATKU, k));
  if (zle) throw new Error(`poczatek: nieznane pole „${zle}”. Dozwolone: ${Object.keys(POLA_POCZATKU).join(", ")}`);
  const puste = Object.keys(wartosc).find(k => wartosc[k] === null);
  if (puste) throw new Error(`poczatek: pole „${puste}” jest puste. Wpisz wartość albo usuń tę linię`);
  const wynik = Object.fromEntries(Object.entries(wartosc).map(([k, v]) => [k, sprawdzPole(`poczatek.${k}`, POLA_POCZATKU[k], v)]));
  for (const k of ["gryfy", "grosze", "limitGryfow"]) {
    if (k in wynik && !Number.isInteger(wynik[k])) throw new Error(`pole „poczatek.${k}” musi być liczbą całkowitą`);
  }
  if ("zaklecia" in wynik && (!Number.isInteger(wynik.zaklecia) || wynik.zaklecia < 1)) throw new Error("pole „poczatek.zaklecia” musi być liczbą całkowitą, co najmniej 1");
  if (wynik.rodzajeZaklec && !wynik.zaklecia) throw new Error("poczatek: przy „rodzajeZaklec” podaj też „zaklecia”, czyli ile ich gracz wybiera");
  if (wynik.bezOpcji && !wynik.drugiWybor) throw new Error("poczatek: „bezOpcji” działa tylko razem z „drugiWybor”");
  for (const [pole, kwoty] of [["sakiewka", ["gryfy", "grosze"]], ["zakupy", ["limitGryfow"]]]) {
    const kwota = kwoty.find(k => k in wynik);
    if (kwota && !wynik[pole]) throw new Error(`poczatek: przy „${kwota}” podaj też „${pole}: dodaj” albo „${pole}: ustaw”`);
    if (wynik[pole] && !kwota) throw new Error(`poczatek: przy „${pole}” podaj kwotę (${kwoty.join(", ")})`);
    if (wynik[pole]) for (const k of kwoty) wynik[k] ??= 0;
  }
  return wynik;
}

export const POLA_WYBUCHU = ["obrazenia", "typ", "penetracja", "razy", "tury"];
/** Typy obrażeń wybuchu: te, które odejmują Zdrowie (Fizyczne i Ogłuszające). */
const TYPY_WYBUCHU = ["fizyczne", "obuchowe"];

/**
 * Wybuch Petardy (pole receptury „wybuch”, rules/wybuch.mjs): liczby dla stref 1, 2 i 3. Każda z list „obrazenia”,
 * „razy” i „tury” to jedna liczba (ta sama w każdej strefie) albo lista do trzech liczb, np. [6, 5, 4].
 * „typ”: fizyczne (domyślnie) albo obuchowe; „penetracja”: punkty Pancerza, które wybuch przebija.
 * „razy” mnoży część efektu z „rosnie: true” w polu „czasowy”, a „tury” zmienia czas tego efektu w strefie.
 */
function sprawdzWybuch(wartosc) {
  if (typeof wartosc !== "object" || wartosc === null || Array.isArray(wartosc)) {
    throw new Error("pole „wybuch” musi mieć pod sobą wcięte wiersze, np. „  obrazenia: [6, 5, 4]”");
  }
  const zle = Object.keys(wartosc).find(k => !POLA_WYBUCHU.includes(k));
  if (zle) throw new Error(`wybuch: nieznane pole „${zle}”. Dozwolone: ${POLA_WYBUCHU.join(", ")}`);
  const liczbyStref = k => {
    const v = wartosc[k];
    if (v === undefined || v === null) return [];
    const l = Array.isArray(v) ? v : [v];
    if (l.length > 3 || l.some(x => !Number.isInteger(x) || x < 0)) {
      throw new Error(`wybuch: „${k}” to jedna liczba całkowita (co najmniej 0) albo lista do trzech takich liczb, np. [6, 5, 4] (jest: ${JSON.stringify(v)})`);
    }
    return l;
  };
  const typ = wartosc.typ ?? "fizyczne";
  if (!TYPY_WYBUCHU.includes(typ)) throw new Error(`wybuch: nieznany typ „${typ}”. Dozwolone: ${TYPY_WYBUCHU.join(", ")}`);
  const penetracja = wartosc.penetracja ?? 0;
  if (!Number.isInteger(penetracja) || penetracja < 0) throw new Error(`wybuch: „penetracja” musi być liczbą całkowitą, co najmniej 0 (jest: ${JSON.stringify(penetracja)})`);
  const w = { obrazenia: liczbyStref("obrazenia"), typ, penetracja, razy: liczbyStref("razy"), tury: liczbyStref("tury") };
  if (!w.obrazenia.length && !w.razy.length && !w.tury.length) throw new Error("wybuch: podaj „obrazenia”, „razy” albo „tury”, bo bez nich wybuch nic nie zmienia");
  return w;
}

const POLA_CZASOWEGO = ["nazwa", "tury", "koniec", "coIle", "efekty", "stany", "obrazenia", "jednorazowy", "wielokrotny", "znacznik", "zdejmij", "podnies", "trwaDo", "trwaZeStanem", "wymagaCelu", "wymagaPoziomu", "skrypty"];
const POLA_PODNIES = ["stan", "poziom", "rosnie"];
const POLA_ZDEJMIJ = ["stan", "poziom", "rosnie"];
const POLA_STANU = ["stan", "poziom", "tury", "rosnie", "silaUnieruchomienia", "sila", "silaRosnie", "silaDodaj", "podnosi"];

/** Skąd Siła Unieruchomienia (config.SILA_UNIERUCHOMIENIA): pole tylko przy stanie Unieruchomienie. */
function silaUnieruchomienia(gdzie, stan, wartosc) {
  if (stan !== "unieruchomienie") throw new Error(`${gdzie}: „silaUnieruchomienia” działa tylko przy stanie unieruchomienie`);
  return sprawdzPole(`${gdzie}: silaUnieruchomienia`, { typ: "wybor", opcje: SILA_UNIERUCHOMIENIA }, wartosc);
}
const POLA_OBRAZEN = ["typ", "wartosc", "rosnie", "nieuniknione", "naPoziom", "zaStanCelu", "gdyStanCelu", "gdyPoziomCelu", "pozycja"];

/**
 * Efekt nakładany na cel (pole „czasowy”): nazwa, liczba tur (0 = do usunięcia ręcznie), efekty jak w atucie i stany.
 * Efekt albo stan z „rosnie: true” mnoży się przez wynik; „coIle”: przy ataku za ile przebić liczy się raz.
 * „koniec”: czyja tura odlicza czas (rules/efekty-czasowe.mjs, KONIEC_EFEKTU); bez niego domyślny dla typu (`def.koniec`).
 * „obrazenia”: lista obrażeń albo leczenia przy nałożeniu: typ (TYPY_OBRAZEN_NAKLADANYCH), wartosc, rosnie, nieuniknione,
 * naPoziom (razy atrybut używającego), zaStanCelu (razy poziom stanu celu), gdyStanCelu + gdyPoziomCelu (tylko przy celu
 * z tyloma poziomami stanu).
 * „jednorazowy” (rules/znaczniki.mjs, JEDNORAZOWE): efekt znika po użyciu swojej pozycji (uzycie), po następnym teście
 * (test) albo przy następnej obronie przed Atakiem (obrona); „test” i „obrona” działają bez efektów.
 * „wielokrotny: true”: „Nałóż” działa na ten sam cel wiele razy (kilka wybuchów, igieł, odbić).
 * „znacznik: true”: efekt bez liczb, sama nazwa na postaci (Łaska, Szepty), więc działa bez efektów i stanów.
 * „zdejmij”: lista stanów zdejmowanych przy nałożeniu: stan (z STANY albo wybór z ZDEJMOWANIE), poziom (0 = cały stan), rosnie.
 * „trwaDo” (TRWANIE_EFEKTU): efekt trwa do końca zaklęcia albo walki używającego; „trwaZeStanem”: znika razem z tym stanem.
 * „podnies”: lista stanów celu podnoszonych o poziom przy nałożeniu: stan (z STANY albo „posiadane”: każda Przypadłość
 * celu z poziomami), poziom, rosnie.
 * Przy stanie unieruchomienie: „sila” (Siła Unieruchomienia zapisana w stanie), „silaRosnie” (tyle Siły za każde „Ile
 * razy”; oba pola także przy przerazenie i szal: Trudność Wyzwolenia Hartem) i „silaDodaj: true” (cel już Unieruchomiony: Siła rośnie zamiast nowego stanu). Przy krwawienie: „podnosi: true”
 * (podnosi Krwawienie, które cel już ma, zamiast nowego).
 * „skrypty”: lista skryptów (SKRYPTY_ATUTOW), które działają u celu, dopóki trwa efekt. Przy obrażeniach „pozycja”:
 * pozycja listy akcji, po której ta pozycja się liczy (dwie Komendy jednego poziomu).
 */
function sprawdzCzasowy(wartosc, def = {}) {
  if (typeof wartosc !== "object" || Array.isArray(wartosc)) throw new Error("pole „czasowy” musi mieć pod sobą wcięte wiersze, np. „  tury: 2”");
  const zle = Object.keys(wartosc).find(k => !POLA_CZASOWEGO.includes(k));
  if (zle) throw new Error(`czasowy: nieznane pole „${zle}”. Dozwolone: ${POLA_CZASOWEGO.join(", ")}`);
  // Przebicia ma tylko atak: broń albo atut, który jest atakiem.
  if (wartosc.coIle !== undefined && !def.coIle) throw new Error("czasowy: „coIle” działa tylko w broni i atucie, bo liczy przebicia ataku");
  const calkowita = (gdzie, v, min) => {
    if (!Number.isInteger(v) || v < min) throw new Error(`${gdzie} musi być liczbą całkowitą, co najmniej ${min} (jest: ${JSON.stringify(v)})`);
    return v;
  };
  let efekty;
  try { efekty = sprawdzEfekty(wartosc.efekty ?? [], { nakladany: true }); } catch (e) { throw new Error(`czasowy: ${e.message}`); }
  if (!Array.isArray(wartosc.stany ?? [])) throw new Error("czasowy: „stany” muszą być listą: każda pozycja zaczyna się od „- stan: …”");
  const stany = (wartosc.stany ?? []).map((s, i) => {
    const gdzie = `czasowy: stany, pozycja ${i + 1}`;
    if (!s || !Object.hasOwn(STANY, s.stan ?? "")) throw new Error(`${gdzie}: nieznany stan „${s?.stan}”. Dozwolone: ${Object.keys(STANY).join(", ")}`);
    const obce = Object.keys(s).find(k => !POLA_STANU.includes(k));
    if (obce) throw new Error(`${gdzie}: nieznane pole „${obce}”. Dozwolone: ${POLA_STANU.join(", ")}`);
    if (s.tury !== undefined && s.stan !== "krwawienie") throw new Error(`${gdzie}: „tury” przy stanie ma tylko krwawienie. Inne stany znikają razem z efektem`);
    const poziom = calkowita(`${gdzie}: „poziom”`, s.poziom ?? 1, 1);
    if (poziom > STANY[s.stan].max) throw new Error(`${gdzie}: „${s.stan}” ma najwyżej poziom ${STANY[s.stan].max}`);
    const rosnie = s.rosnie !== undefined && sprawdzPole(`${gdzie}: rosnie`, { typ: "tak/nie" }, s.rosnie);
    const sila = s.silaUnieruchomienia !== undefined && silaUnieruchomienia(gdzie, s.stan, s.silaUnieruchomienia);
    // Siła zapisana w stanie (Pędy, Łańcuch): liczba, rośnie za Wzmocnienie, a przy Unieruchomionym celu się dodaje.
    // Przy przerażeniu i szale „sila” to Trudność Wyzwolenia Hartem inna niż zwykła (Rozdrażnienie, Niebezpieczeństwo).
    for (const k of ["sila", "silaRosnie"]) if (s[k] !== undefined && STANY[s.stan].koniec !== "wyzwolenie") throw new Error(`${gdzie}: „${k}” działa tylko przy stanach unieruchomienie, przerazenie i szal`);
    if (s.silaDodaj !== undefined && s.stan !== "unieruchomienie") throw new Error(`${gdzie}: „silaDodaj” działa tylko przy stanie unieruchomienie`);
    if ((s.sila !== undefined || s.silaRosnie !== undefined) && s.silaUnieruchomienia !== undefined) throw new Error(`${gdzie}: podaj „sila” albo „silaUnieruchomienia”, nie oba`);
    const silaLiczba = s.sila === undefined ? 0 : calkowita(`${gdzie}: „sila”`, s.sila, 0);
    const silaRosnie = s.silaRosnie === undefined ? 0 : calkowita(`${gdzie}: „silaRosnie”`, s.silaRosnie, 0);
    const silaDodaj = s.silaDodaj !== undefined && sprawdzPole(`${gdzie}: silaDodaj`, { typ: "tak/nie" }, s.silaDodaj);
    // Podniesienie Krwawienia, które cel już ma, zamiast nowego (Rozszarpanie wilka).
    if (s.podnosi !== undefined && s.stan !== "krwawienie") throw new Error(`${gdzie}: „podnosi” działa tylko przy stanie krwawienie`);
    const podnosi = s.podnosi !== undefined && sprawdzPole(`${gdzie}: podnosi`, { typ: "tak/nie" }, s.podnosi);
    return { stan: s.stan, poziom, tury: calkowita(`${gdzie}: „tury”`, s.tury ?? TURY_KRWAWIENIA, 1), ...(rosnie && { rosnie }),
      ...(sila && { silaUnieruchomienia: sila }), ...(silaLiczba && { sila: silaLiczba }), ...(silaRosnie && { silaRosnie }), ...(silaDodaj && { silaDodaj }), ...(podnosi && { podnosi }) };
  });
  if (!Array.isArray(wartosc.obrazenia ?? [])) throw new Error("czasowy: „obrazenia” muszą być listą: każda pozycja zaczyna się od „- typ: …”");
  const obrazenia = (wartosc.obrazenia ?? []).map((o, i) => {
    const gdzie = `czasowy: obrazenia, pozycja ${i + 1}`;
    if (!o || typeof o !== "object" || Array.isArray(o)) throw new Error(`${gdzie}: zapis musi wyglądać np. tak: „- typ: obuchowe” i pod spodem „  wartosc: 2”`);
    const obce = Object.keys(o).find(k => !POLA_OBRAZEN.includes(k));
    if (obce) throw new Error(`${gdzie}: nieznane pole „${obce}”. Dozwolone: ${POLA_OBRAZEN.join(", ")}`);
    if (!TYPY_OBRAZEN_NAKLADANYCH.includes(o.typ)) throw new Error(`${gdzie}: nieznany typ „${o.typ}”. Dozwolone: ${TYPY_OBRAZEN_NAKLADANYCH.join(", ")}`);
    const rosnie = o.rosnie !== undefined && sprawdzPole(`${gdzie}: rosnie`, { typ: "tak/nie" }, o.rosnie);
    const nieuniknione = o.nieuniknione !== undefined && sprawdzPole(`${gdzie}: nieuniknione`, { typ: "tak/nie" }, o.nieuniknione);
    if (nieuniknione && (o.typ === "leczenie" || o.typ in LECZENIA)) throw new Error(`${gdzie}: „nieuniknione” działa tylko przy obrażeniach, nie przy leczeniu`);
    // Wartość razy atrybut używającego albo razy poziom stanu celu; pozycja tylko przy celu z tyloma poziomami stanu.
    const naPoziom = o.naPoziom === undefined ? "" : sprawdzPole(`${gdzie}: naPoziom`, wybor(ATRYBUTY), o.naPoziom);
    const zaStanCelu = o.zaStanCelu === undefined ? "" : sprawdzPole(`${gdzie}: zaStanCelu`, wybor(STANY), o.zaStanCelu);
    if (naPoziom && zaStanCelu) throw new Error(`${gdzie}: podaj „naPoziom” albo „zaStanCelu”, nie oba`);
    const gdyStanCelu = o.gdyStanCelu === undefined ? "" : sprawdzPole(`${gdzie}: gdyStanCelu`, wybor(STANY), o.gdyStanCelu);
    if (o.gdyPoziomCelu !== undefined && !gdyStanCelu) throw new Error(`${gdzie}: „gdyPoziomCelu” działa tylko z „gdyStanCelu”`);
    const gdyPoziomCelu = o.gdyPoziomCelu === undefined ? 0 : calkowita(`${gdzie}: „gdyPoziomCelu”`, o.gdyPoziomCelu, 1);
    // Pozycja listy akcji, przy której liczy się ta pozycja (dwie Komendy jednego poziomu: Duszenie i Ugryzienie).
    const pozycja = o.pozycja === undefined ? "" : sprawdzPole(`${gdzie}: pozycja`, { typ: "tekst" }, o.pozycja);
    return { typ: o.typ, wartosc: calkowita(`${gdzie}: „wartosc”`, o.wartosc ?? 1, 0), ...(rosnie && { rosnie }), ...(nieuniknione && { nieuniknione }),
      ...(naPoziom && { naPoziom }), ...(zaStanCelu && { zaStanCelu }), ...(gdyStanCelu && { gdyStanCelu }), ...(gdyPoziomCelu && { gdyPoziomCelu }),
      ...(pozycja && { pozycja }) };
  });
  if (!Array.isArray(wartosc.zdejmij ?? [])) throw new Error("czasowy: „zdejmij” musi być listą: każda pozycja zaczyna się od „- stan: …”");
  const zdejmowalne = [...Object.keys(STANY), ...Object.keys(ZDEJMOWANIE)];
  const zdejmij = (wartosc.zdejmij ?? []).map((z, i) => {
    const gdzie = `czasowy: zdejmij, pozycja ${i + 1}`;
    if (!z || typeof z !== "object" || Array.isArray(z)) throw new Error(`${gdzie}: zapis musi wyglądać np. tak: „- stan: zmeczenie” i pod spodem „  poziom: 1”`);
    const obce = Object.keys(z).find(k => !POLA_ZDEJMIJ.includes(k));
    if (obce) throw new Error(`${gdzie}: nieznane pole „${obce}”. Dozwolone: ${POLA_ZDEJMIJ.join(", ")}`);
    if (!zdejmowalne.includes(z.stan)) throw new Error(`${gdzie}: nieznany stan „${z.stan}”. Dozwolone: ${zdejmowalne.join(", ")}`);
    if (z.stan === "mikstury" && (z.poziom !== undefined || z.rosnie !== undefined)) throw new Error(`${gdzie}: „mikstury” zdejmuje całe efekty mikstur, bez „poziom” i „rosnie”`);
    const poziom = calkowita(`${gdzie}: „poziom”`, z.poziom ?? 0, 0);
    const rosnie = z.rosnie !== undefined && sprawdzPole(`${gdzie}: rosnie`, { typ: "tak/nie" }, z.rosnie);
    if (rosnie && !poziom) throw new Error(`${gdzie}: „rosnie” działa tylko z „poziom” większym od 0`);
    return { stan: z.stan, poziom, ...(rosnie && { rosnie }) };
  });
  if (!Array.isArray(wartosc.podnies ?? [])) throw new Error("czasowy: „podnies” musi być listą: każda pozycja zaczyna się od „- stan: …”");
  const podnoszone = [...Object.keys(STANY), "posiadane"];
  const podnies = (wartosc.podnies ?? []).map((z, i) => {
    const gdzie = `czasowy: podnies, pozycja ${i + 1}`;
    if (!z || typeof z !== "object" || Array.isArray(z)) throw new Error(`${gdzie}: zapis musi wyglądać np. tak: „- stan: posiadane” i pod spodem „  poziom: 1”`);
    const obce = Object.keys(z).find(k => !POLA_PODNIES.includes(k));
    if (obce) throw new Error(`${gdzie}: nieznane pole „${obce}”. Dozwolone: ${POLA_PODNIES.join(", ")}`);
    if (!podnoszone.includes(z.stan)) throw new Error(`${gdzie}: nieznany stan „${z.stan}”. Dozwolone: ${podnoszone.join(", ")}`);
    const rosnie = z.rosnie !== undefined && sprawdzPole(`${gdzie}: rosnie`, { typ: "tak/nie" }, z.rosnie);
    return { stan: z.stan, poziom: calkowita(`${gdzie}: „poziom”`, z.poziom ?? 1, 1), ...(rosnie && { rosnie }) };
  });
  const trwaDo = wartosc.trwaDo === undefined ? "" : sprawdzPole("czasowy: trwaDo", { typ: "wybor", opcje: TRWANIE_EFEKTU.filter(Boolean) }, wartosc.trwaDo);
  const trwaZeStanem = wartosc.trwaZeStanem === undefined ? "" : sprawdzPole("czasowy: trwaZeStanem", { typ: "wybor", opcje: Object.keys(STANY) }, wartosc.trwaZeStanem);
  // Warunek celu przy użyciu (rules/wymagania-celu.mjs): stan albo klucz z WYMAGANIA_CELU, przy stanie najmniejszy poziom.
  const wymagaCelu = wartosc.wymagaCelu === undefined ? "" : sprawdzPole("czasowy: wymagaCelu", { typ: "wybor", opcje: [...Object.keys(STANY), ...Object.keys(WYMAGANIA_CELU)] }, wartosc.wymagaCelu);
  const wymagaPoziomu = wartosc.wymagaPoziomu === undefined ? 0 : calkowita("czasowy: „wymagaPoziomu”", wartosc.wymagaPoziomu, 1);
  const jednorazowy = wartosc.jednorazowy === undefined ? "" : sprawdzPole("czasowy: jednorazowy", { typ: "wybor", opcje: JEDNORAZOWE }, wartosc.jednorazowy);
  const wielokrotny = wartosc.wielokrotny !== undefined && sprawdzPole("czasowy: wielokrotny", { typ: "tak/nie" }, wartosc.wielokrotny);
  const znacznik = wartosc.znacznik !== undefined && sprawdzPole("czasowy: znacznik", { typ: "tak/nie" }, wartosc.znacznik);
  if (jednorazowy === "uzycie" && !efekty.some(e => e.rodzaj === "darmowe" || e.rodzaj === "reakcja")) {
    throw new Error("czasowy: „jednorazowy: uzycie” znika po użyciu pozycji listy akcji, więc efekt musi mieć „darmowe” albo „reakcja”");
  }
  // Skrypty działające u celu, dopóki trwa efekt (SKRYPTY_ATUTOW; data/actor.mjs).
  if (!Array.isArray(wartosc.skrypty ?? [])) throw new Error("czasowy: „skrypty” muszą być listą, np. „skrypty: [okazjaPoChybieniu]”");
  const skrypty = (wartosc.skrypty ?? []).map((k, i) => sprawdzPole(`czasowy: skrypty, pozycja ${i + 1}`, wybor(SKRYPTY_ATUTOW), k));
  const bezEfektow = znacznik || JEDNORAZOWE_BEZ_EFEKTOW.includes(jednorazowy) || skrypty.length > 0;
  if (!efekty.length && !stany.length && !obrazenia.length && !zdejmij.length && !podnies.length && !bezEfektow) throw new Error("czasowy: podaj „efekty”, „stany”, „obrazenia”, „zdejmij”, „podnies” albo „skrypty”, bo bez nich nie ma czego nałożyć na cel");
  const koniec = wartosc.koniec ?? def.koniec ?? "turaCelu";
  if (!KONIEC_EFEKTU.includes(koniec)) throw new Error(`czasowy: nieznana wartość „koniec: ${koniec}”. Dozwolone: ${KONIEC_EFEKTU.join(", ")}`);
  return {
    nazwa: String(wartosc.nazwa ?? ""), tury: calkowita("czasowy: „tury”", wartosc.tury ?? 1, 0), koniec,
    ...(wartosc.coIle !== undefined && { coIle: calkowita("czasowy: „coIle”", wartosc.coIle, 1) }), efekty, stany,
    ...(obrazenia.length && { obrazenia }), ...(jednorazowy && { jednorazowy }), ...(wielokrotny && { wielokrotny }), ...(znacznik && { znacznik }),
    ...(zdejmij.length && { zdejmij }), ...(podnies.length && { podnies }), ...(trwaDo && { trwaDo }), ...(trwaZeStanem && { trwaZeStanem }),
    ...(wymagaCelu && { wymagaCelu }), ...(wymagaPoziomu && { wymagaPoziomu }), ...(skrypty.length && { skrypty })
  };
}

/**
 * Efekty nakładane na cel w archetypie i typie (pole „czasowy”): lista, każda pozycja to „odPoziomu” (wymagane, 1–10)
 * i pola jak w „czasowy” atutu (bez „coIle”). Jeden poziom ma najwyżej jeden taki efekt.
 * @returns {object[]} [{ odPoziomu, nazwa, tury, koniec, efekty, stany }]
 */
function sprawdzCzasowePoziomow(wartosc) {
  if (!Array.isArray(wartosc)) throw new Error("pole „czasowy” w archetypie i typie musi być listą: każda pozycja zaczyna się od „- odPoziomu: …”");
  const zajete = new Set();
  return wartosc.map((c, i) => {
    const gdzie = `czasowy, pozycja ${i + 1}`;
    if (!c || typeof c !== "object" || Array.isArray(c)) throw new Error(`${gdzie}: zapis musi wyglądać np. tak: „- odPoziomu: 2” i pod spodem „  tury: 1”`);
    const { odPoziomu, droga, ...reszta } = c;
    sprawdzPoziomWpisu(gdzie, odPoziomu);
    const d = droga === undefined ? undefined : sprawdzDroge(gdzie, droga);
    const klucz = `${d ?? ""}:${odPoziomu}`;
    if (zajete.has(klucz)) throw new Error(`${gdzie}: poziom ${odPoziomu}${d ? ` drogi „${d}”` : ""} ma już efekt nakładany na cel, a jeden poziom ma najwyżej jeden. Połącz efekty i stany w jednej pozycji`);
    zajete.add(klucz);
    try { return { odPoziomu, ...(d && { droga: d }), ...sprawdzCzasowy(reszta) }; } catch (e) { throw new Error(`${gdzie}: ${e.message}`); }
  });
}

/** „odPoziomu” wpisu listy w archetypie i typie: wymagany, 1–10. */
function sprawdzPoziomWpisu(gdzie, odPoziomu) {
  if (!Number.isInteger(odPoziomu) || odPoziomu < 1 || odPoziomu > 10) throw new Error(`${gdzie}: „odPoziomu” musi być liczbą całkowitą od 1 do 10 (jest: ${JSON.stringify(odPoziomu)})`);
}

/** Nazwa drogi (Mazari) przy wpisie typu: niepusty tekst; czy typ ma taką drogę, sprawdza efektyDoPoziomow. */
function sprawdzDroge(gdzie, droga) {
  if (typeof droga !== "string" || !droga.trim()) throw new Error(`${gdzie}: „droga” to nazwa drogi z nagłówka „## Droga – Nazwa”, np. „droga: Baran”`);
  return droga.trim();
}

/**
 * Listy wpisów poziomów archetypu i typu z jednym polem: „skrypty” (pole „skrypt”, klucz z SKRYPTY_ATUTOW) i „warunki”
 * (pole „warunek”: nazwa sytuacji, np. „pod działaniem maści”). `pole`: nazwa pola wpisu i pola poziomu (Foundry).
 */
const WPISY_POZIOMOW = {
  skrypty: { lista: "skrypty", pole: "skrypt", wzor: "- skrypt: dwaSztychy", co: "skrypt",
    sprawdz: (gdzie, v) => sprawdzPole(`${gdzie}: skrypt`, wybor(SKRYPTY_ATUTOW), v),
    brak: () => `Dozwolone: ${Object.keys(SKRYPTY_ATUTOW).join(", ")}` },
  warunki: { lista: "warunki", pole: "warunek", wzor: "- warunek: pod działaniem maści", co: "warunek",
    sprawdz: (gdzie, v) => typeof v === "string" ? v.trim() : v === undefined ? "" : (() => { throw new Error(`${gdzie}: „warunek” to tekst, np. „pod działaniem maści”`); })(),
    brak: () => "To nazwa sytuacji, np. „pod działaniem maści”" },
  // Przedmioty z kompendiów magii i Okrzyków po osiągnięciu poziomu: jedna nazwa albo lista nazw.
  przedmioty: { lista: "przedmioty", pole: "przedmioty", wzor: "- przedmioty: [Podstawowa Formuła]", co: "listę przedmiotów",
    sprawdz: (gdzie, v) => {
      if (v === undefined) return "";
      const nazwy = (Array.isArray(v) ? v : [v]).map(x => (typeof x === "string" ? x.trim() : x));
      if (!nazwy.length || nazwy.some(x => typeof x !== "string" || !x)) throw new Error(`${gdzie}: „przedmioty” to nazwa albo lista nazw, np. „[Podstawowa Formuła]”`);
      return nazwy;
    },
    brak: () => "To nazwy formuł, modlitw, słów, Emanacji, Pieśni, zaklęć albo Okrzyków z kompendiów, np. „[Podstawowa Formuła]”" }
};

/** Pola obszaru zaklęcia (pole „obszar”, config.KSZTALTY_ZAKLEC). */
const POLA_OBSZARU = ["ksztalt", "metry", "zaWzmocnienie", "zaPrzesycenie", "szerokosc", "szerokoscZaPrzesycenie", "pola", "polaZaWzmocnienie",
  "czesci", "czesciZaWzmocnienie", "czesciPodwaja", "wybor", "czeka", "dla"];

/**
 * Obszar zaklęcia na mapie: „obszar: { ksztalt: linia, metry: 1, zaWzmocnienie: 1 }”. `ksztalt`: kolo, aura, stozek,
 * linia, ciecie, kwadrat, trojzab, gwiazda; `metry`: promień, długość albo bok bez Wzmocnień; `zaWzmocnienie`: metry więcej za każde Wzmocnienie;
 * `zaPrzesycenie`: metry więcej za każde Przesycenie (tylko Emanacja; w pliku tylko wtedy, gdy je podano);
 * `szerokosc`: tylko linia (bez niej 1 m); `szerokoscZaPrzesycenie`: tylko linia, metry szerokości więcej za każde
 * Przesycenie, po połowie z każdego boku; `pola`: ile osobnych obszarów kładzie gracz z jednej karty (Deszcz: 10),
 * `polaZaWzmocnienie`: pola więcej za każde Wzmocnienie; `czesci`: z ilu kształtów składa się jeden obszar (Szlak: 5),
 * `czesciZaWzmocnienie`: części więcej za Wzmocnienie, `czesciPodwaja: true`: każde Wzmocnienie rozdwaja końcowe części
 * (Błyskawica: 3, 7, 15); `wybor: true`: po położeniu mag wskazuje, na kogo zaklęcie działa; `czeka: true`: efektu nie
 * nakłada się sam po położeniu, bo działa dopiero później (Żar); `dla`: sojusznicy,
 * przeciwnicy albo inni (bez rzucającego). Pola od „pola” w dół są w pliku tylko wtedy, gdy je podano.
 */
function sprawdzObszar(klucz, wartosc) {
  if (typeof wartosc !== "object" || Array.isArray(wartosc)) throw new Error(`pole „${klucz}” zapisz w nawiasach { }, np. { ksztalt: linia, metry: 1, zaWzmocnienie: 1 }`);
  const zle = Object.keys(wartosc).find(k => !POLA_OBSZARU.includes(k));
  if (zle) throw new Error(`${klucz}: nieznane pole „${zle}”. Dozwolone: ${POLA_OBSZARU.join(", ")}`);
  const ksztalt = sprawdzPole(`${klucz}.ksztalt`, wybor(KSZTALTY_ZAKLEC), wartosc.ksztalt);
  if (!ksztalt) throw new Error(`${klucz}: podaj „ksztalt”: ${Object.keys(KSZTALTY_ZAKLEC).join(", ")}`);
  const metry = k => {
    const v = wartosc[k] ?? 0;
    if (typeof v !== "number" || !isFinite(v) || v < 0) throw new Error(`${klucz}.${k} musi być liczbą od 0 (jest: ${JSON.stringify(v)})`);
    return v;
  };
  for (const k of ["szerokosc", "szerokoscZaPrzesycenie"]) {
    if (wartosc[k] !== undefined && ksztalt !== "linia") throw new Error(`${klucz}: „${k}” działa tylko przy „ksztalt: linia”`);
  }
  const pola = k => {
    if (wartosc[k] === undefined) return {};
    const v = wartosc[k];
    if (!Number.isInteger(v) || v < 0) throw new Error(`${klucz}.${k} musi być liczbą całkowitą od 0 (jest: ${JSON.stringify(v)})`);
    return { [k]: v };
  };
  const tak = k => {
    if (wartosc[k] === undefined) return {};
    if (typeof wartosc[k] !== "boolean") throw new Error(`${klucz}.${k} to „true” albo „false” (jest: ${JSON.stringify(wartosc[k])})`);
    return { [k]: wartosc[k] };
  };
  if (wartosc.dla !== undefined && !DLA_KOGO_OBSZAR.includes(wartosc.dla)) throw new Error(`${klucz}.dla: „${wartosc.dla}”. Dozwolone: ${DLA_KOGO_OBSZAR.join(", ")}`);
  const wieleCzesci = wartosc.czesci !== undefined || wartosc.czesciZaWzmocnienie !== undefined || wartosc.czesciPodwaja;
  if (wieleCzesci && ksztalt === "aura") throw new Error(`${klucz}: aura leży wokół rzucającego, więc nie ma części („czesci”)`);
  if (wieleCzesci && (wartosc.pola ?? 0) > 1) throw new Error(`${klucz}: podaj „pola” (osobne obszary) albo „czesci” (jeden obszar z kilku kształtów), nie oba`);
  if (wartosc.czesciPodwaja && wartosc.czesciZaWzmocnienie) throw new Error(`${klucz}: przy „czesciPodwaja” nie podawaj „czesciZaWzmocnienie”`);
  return { ksztalt, metry: metry("metry"), zaWzmocnienie: metry("zaWzmocnienie"), szerokosc: metry("szerokosc"),
    ...(wartosc.zaPrzesycenie === undefined ? {} : { zaPrzesycenie: metry("zaPrzesycenie") }),
    ...(wartosc.szerokoscZaPrzesycenie === undefined ? {} : { szerokoscZaPrzesycenie: metry("szerokoscZaPrzesycenie") }), ...pola("pola"), ...pola("polaZaWzmocnienie"),
    ...pola("czesci"), ...pola("czesciZaWzmocnienie"), ...tak("czesciPodwaja"), ...tak("wybor"), ...tak("czeka"),
    ...(wartosc.dla === undefined ? {} : { dla: wartosc.dla }) };
}

/**
 * Skutki obszaru (pole „skutkiObszaru”, rules/obszary-skutki.mjs): listy według chwili (MOMENTY_SKUTKOW), „raz: true”
 * i „razWRundzie: true”. Każda pozycja to jeden skutek: „efekt: true”, „stan” (+ „poziom”, „tury”, „opis”), „obrazenia”
 * + „typ” (+ „nieuniknione”), „test” + „trudnosc” (+ „opis”), „zdejmij” albo sam „opis”; „sasiedzi: true” przy stanie,
 * obrażeniach albo samym opisie w „poczatekTuryEfektu”. Wynik ma wszystkie pola schematu.
 */
function sprawdzSkutkiObszaru(klucz, wartosc) {
  if (typeof wartosc !== "object" || wartosc === null || Array.isArray(wartosc)) {
    throw new Error(`pole „${klucz}” musi mieć pod sobą wcięte wiersze, np. „  wejscie:” i pod nim „    - efekt: true”`);
  }
  const zle = Object.keys(wartosc).find(k => !["raz", "razWRundzie"].includes(k) && !MOMENTY_SKUTKOW.includes(k));
  if (zle) throw new Error(`${klucz}: nieznane pole „${zle}”. Dozwolone: ${[...MOMENTY_SKUTKOW, "raz", "razWRundzie"].join(", ")}`);
  for (const k of ["raz", "razWRundzie"]) {
    if (wartosc[k] !== undefined && typeof wartosc[k] !== "boolean") throw new Error(`${klucz}.${k} musi mieć wartość true albo false`);
  }
  const w = { raz: !!wartosc.raz, razWRundzie: !!wartosc.razWRundzie };
  for (const m of MOMENTY_SKUTKOW) {
    const lista = wartosc[m] ?? [];
    if (!Array.isArray(lista)) throw new Error(`${klucz}.${m} musi być listą: każda pozycja zaczyna się od „- ”, np. „- efekt: true”`);
    w[m] = lista.map((s, i) => {
      const gdzie = `${klucz}.${m}, pozycja ${i + 1}`;
      if (!s || typeof s !== "object" || Array.isArray(s)) throw new Error(`${gdzie}: zapis musi wyglądać np. tak: „- stan: oslepienie”`);
      const obce = Object.keys(s).find(k => !POLA_SKUTKU.includes(k));
      if (obce) throw new Error(`${gdzie}: nieznane pole „${obce}”. Dozwolone: ${POLA_SKUTKU.join(", ")}`);
      const rodzaj = rodzajSkutku(s);
      if (!rodzaj) throw new Error(`${gdzie}: podaj „efekt: true”, „stan”, „obrazenia”, „test”, „zdejmij” albo „opis”`);
      if (s.efekt !== undefined && typeof s.efekt !== "boolean") throw new Error(`${gdzie}: „efekt” musi mieć wartość true albo false`);
      // Jedna pozycja to jeden skutek: drugi system by po cichu pominął.
      const rodzaje = [s.efekt && "efekt", s.zdejmij && "zdejmij", s.stan && "stan", s.obrazenia && "obrazenia", s.test && "test"].filter(Boolean);
      if (rodzaje.length > 1) throw new Error(`${gdzie}: jedna pozycja to jeden skutek, a tu są: ${rodzaje.join(", ")}. Każdy zapisz jako osobną pozycję zaczynającą się od „- ”`);
      if (s.typ && !s.obrazenia) throw new Error(`${gdzie}: „typ” to typ obrażeń, więc podaj też „obrazenia”, np. „obrazenia: 2”`);
      if (s.stan && !STANY[s.stan]) throw new Error(`${gdzie}: nieznany stan „${s.stan}”. Dozwolone: ${Object.keys(STANY).join(", ")}`);
      if (s.zdejmij && !STANY[s.zdejmij]) throw new Error(`${gdzie}: nieznany stan „${s.zdejmij}”. Dozwolone: ${Object.keys(STANY).join(", ")}`);
      if (s.zdejmij && m !== "wyjscie") throw new Error(`${gdzie}: „zdejmij” działa tylko w liście „wyjscie”`);
      if (s.typ && !TYPY_SKUTKU.includes(s.typ)) throw new Error(`${gdzie}: nieznany typ obrażeń „${s.typ}”. Dozwolone: ${TYPY_SKUTKU.join(", ")}`);
      if (s.sasiedzi !== undefined && typeof s.sasiedzi !== "boolean") throw new Error(`${gdzie}: „sasiedzi” musi mieć wartość true albo false`);
      if (s.sasiedzi && (m !== "poczatekTuryEfektu" || !["stan", "obrazenia", "opis"].includes(rodzaj))) {
        throw new Error(`${gdzie}: „sasiedzi” działa tylko przy stanie, obrażeniach albo samym opisie w liście „poczatekTuryEfektu”`);
      }
      if (s.test && !rodzajTestu(s.test)) throw new Error(`${gdzie}: „test” to atrybut albo umiejętność, np. wola, atletyka (jest: „${s.test}”)`);
      for (const k of ["poziom", "tury", "obrazenia", "trudnosc"]) {
        if (s[k] !== undefined && (!Number.isInteger(s[k]) || s[k] < 0)) throw new Error(`${gdzie}: „${k}” musi być liczbą całkowitą od 0 (jest: ${JSON.stringify(s[k])})`);
      }
      if (s.nieuniknione !== undefined && typeof s.nieuniknione !== "boolean") throw new Error(`${gdzie}: „nieuniknione” musi mieć wartość true albo false`);
      return {
        efekt: !!s.efekt, stan: s.stan ?? "", poziom: Math.max(1, s.poziom ?? 1), tury: s.tury ?? 0, obrazenia: s.obrazenia ?? 0,
        typ: s.typ ?? "", nieuniknione: !!s.nieuniknione, sasiedzi: !!s.sasiedzi, test: s.test ?? "", trudnosc: s.trudnosc ?? 0, zdejmij: s.zdejmij ?? "",
        opis: String(s.opis ?? "")
      };
    });
  }
  if (!MOMENTY_SKUTKOW.some(m => w[m].length)) throw new Error(`${klucz}: podaj choć jedną listę skutków (${MOMENTY_SKUTKOW.join(", ")})`);
  return w;
}

/**
 * Receptura: skutek „efekt: true” nakłada efekt z pola `czasowy` (albo Zatrucie receptury). Bez nich przycisku
 * „Nałóż” nie byłoby, więc budowa staje z błędem.
 */
function sprawdzEfektSkutkow(system) {
  if (maCzasowy(system.czasowy) || system.zatrucie > 0) return;
  const m = MOMENTY_SKUTKOW.find(k => (system.skutkiObszaru?.[k] ?? []).some(s => s.efekt));
  if (m) throw new Error(`skutkiObszaru.${m}: „efekt: true” nakłada efekt z pola „czasowy”, a ta receptura go nie ma. Dopisz „czasowy” albo zapisz skutek inaczej (np. „stan”)`);
}

/**
 * Wpisy poziomów (WPISY_POZIOMOW): lista, każda pozycja to pole listy, „odPoziomu” (wymagane, 1–10) i w typie
 * z drogami opcjonalnie „droga”. Jeden poziom ma najwyżej jeden wpis danej listy.
 * @returns {{odPoziomu: number, droga?: string}[]}  z polem `rodzaj.pole` (np. `skrypt`)
 */
function sprawdzWpisyPoziomow(wartosc, rodzaj) {
  const { lista, pole, wzor, co, sprawdz, brak } = rodzaj;
  if (!Array.isArray(wartosc)) throw new Error(`pole „${lista}” musi być listą: każda pozycja zaczyna się od „- ${pole}: …”`);
  const zajete = new Set();
  return wartosc.map((w, i) => {
    const gdzie = `${lista}, pozycja ${i + 1}`;
    if (!w || typeof w !== "object" || Array.isArray(w)) throw new Error(`${gdzie}: zapis musi wyglądać np. tak: „${wzor}” i pod spodem „  odPoziomu: 2”`);
    const obce = Object.keys(w).find(k => ![pole, "odPoziomu", "droga"].includes(k));
    if (obce) throw new Error(`${gdzie}: nieznane pole „${obce}”. Dozwolone: ${pole}, odPoziomu, droga`);
    const v = sprawdz(gdzie, w[pole]);
    if (!v) throw new Error(`${gdzie}: podaj „${pole}”. ${brak()}`);
    sprawdzPoziomWpisu(gdzie, w.odPoziomu);
    const d = w.droga === undefined ? undefined : sprawdzDroge(gdzie, w.droga);
    const klucz = `${d ?? ""}:${w.odPoziomu}`;
    if (zajete.has(klucz)) throw new Error(`${gdzie}: poziom ${w.odPoziomu}${d ? ` drogi „${d}”` : ""} ma już ${co}, a jeden poziom ma najwyżej jeden`);
    zajete.add(klucz);
    return { [pole]: v, odPoziomu: w.odPoziomu, ...(d && { droga: d }) };
  });
}

/**
 * Plemię: efekt z polem „opcja” należy do tej cechy do wyboru (pochodzenie) i działa tylko u postaci, która ją wybrała,
 * a reszta efektów do całego plemienia. Opcja musi być w treści („### Nazwa” pod „## Wybór – …”).
 */
function efektyDoOpcji(system) {
  const opcje = system.wybory.flatMap(w => w.opcje);
  for (const o of opcje) o.efekty = [];
  const plemienia = [];
  for (const { opcja, ...e } of system.efekty ?? []) {
    if (!opcja) { plemienia.push(e); continue; }
    const o = opcje.find(x => x.nazwa === opcja);
    if (!o) throw new Error(`efekt z „opcja: ${opcja}”: nie ma takiej cechy do wyboru. Cechy do wyboru: ${opcje.map(x => x.nazwa).join(", ") || "brak"}`);
    o.efekty.push(e);
  }
  if (system.efekty) system.efekty = plemienia;
}

/**
 * Efekty archetypu i typu trafiają do zdolności na poziomie „odPoziomu” (bez niego: na poziomie 1), efekty nakładane
 * na cel (pole „czasowy”) do pola „czasowy”, skrypty (pole „skrypty”) do pola „skrypt”, a warunki (pole „warunki”) do
 * pola „warunek” zdolności z poziomu „odPoziomu”. Wpis z „droga” trafia do poziomu tej drogi zamiast do poziomu typu.
 */
function efektyDoPoziomow(system) {
  // Wpis z „droga” trafia do poziomu „odPoziomu” tej drogi (Mazari), który musi być w treści („### Poziom N – Nazwa”).
  const poziomDrogi = (droga, numer, co) => {
    if (!system.drogi) throw new Error(`${co}: „droga” działa tylko w typie z drogami (Mazari)`);
    const d = system.drogi.find(x => x.nazwa === droga);
    if (!d) throw new Error(`${co}: nie ma drogi „${droga}”. Drogi w treści: ${system.drogi.map(x => x.nazwa).join(", ") || "brak"}`);
    const p = d.poziomy.find(x => x.poziom === numer);
    if (!p) throw new Error(`${co}: droga „${droga}” nie ma w treści poziomu ${numer} („### Poziom ${numer} – Nazwa”)`);
    return p;
  };
  for (const { odPoziomu = 1, droga, ...efekt } of system.efekty ?? []) {
    if (droga) (poziomDrogi(droga, odPoziomu, "efekt").efekty ??= []).push(efekt);
    else system.poziomy[odPoziomu - 1].efekty.push(efekt);
  }
  delete system.efekty;
  const zajete = new Set();
  for (const { odPoziomu, droga, ...c } of system.czasowy || []) {
    if (droga) poziomDrogi(droga, odPoziomu, "czasowy").czasowy = c;
    else {
      system.poziomy[odPoziomu - 1].czasowy = c;
      zajete.add(odPoziomu - 1);
    }
  }
  delete system.czasowy;
  for (const { lista, pole } of Object.values(WPISY_POZIOMOW)) {
    for (const { odPoziomu, droga, [pole]: v } of system[lista] || []) {
      if (droga) poziomDrogi(droga, odPoziomu, lista)[pole] = v;
      else {
        system.poziomy[odPoziomu - 1][pole] = v;
        zajete.add(odPoziomu - 1);
      }
    }
    delete system[lista];
  }
  for (const [i, p] of system.poziomy.entries()) {
    if ((p.efekty.length || zajete.has(i)) && !p.nazwa) throw new Error(`efekt na poziomie ${i + 1}, ale w treści nie ma zdolności z tego poziomu („## Poziom ${i + 1} – Nazwa”)`);
  }
}

const liczbaBestii = (klucz, v, domyslna = 0) => v === undefined || v === null ? domyslna : sprawdzPole(klucz, liczba, v);

/** Nagłówek bestii → aktor typu „bestia” z cechami jako przedmiotami wbudowanymi. */
function dokumentBestii(_id, nazwa, img, reszta, html) {
  const nieznane = Object.keys(reszta).filter(k => !POLA_BESTII.includes(k));
  if (nieznane.length) throw new Error(`nieznane pole „${nieznane[0]}” dla typu „bestia”. Dozwolone: ${POLA_BESTII.join(", ")}`);

  const atr = reszta.atrybuty ?? {};
  if (typeof atr !== "object" || Array.isArray(atr)) throw new Error("pole „atrybuty” musi mieć pod sobą wcięte wiersze, np. „  sila: 3”");
  const zle = Object.keys(atr).filter(k => !(k in ATRYBUTY));
  if (zle.length) throw new Error(`atrybuty: nieznany atrybut „${zle[0]}”. Dozwolone: ${Object.keys(ATRYBUTY).join(", ")}`);
  const atrybuty = Object.fromEntries(Object.keys(ATRYBUTY).map(k => [k, { wartosc: liczbaBestii(`atrybuty.${k}`, atr[k]), mod: 0 }]));

  const umiejetnosci = {};
  for (const [i, p] of (reszta.premie ?? []).entries()) {
    const gdzie = `premie, pozycja ${i + 1}`;
    if (!UMIEJETNOSCI[p?.umiejetnosc]) throw new Error(`${gdzie}: nieznana umiejętność „${p?.umiejetnosc}”. Dozwolone: ${Object.keys(UMIEJETNOSCI).join(", ")}`);
    if (!p.nazwa) throw new Error(`${gdzie}: brak „nazwa”`);
    const u = umiejetnosci[p.umiejetnosc] ??= { poziom: 0, bonus: 0, bonusy: [] };
    u.bonusy.push({ nazwa: String(p.nazwa), wartosc: liczbaBestii(`${gdzie}: wartosc`, p.wartosc) });
  }

  const system = {
    atrybuty, opis: { tekst: html },
    zdrowie: { sposob: "bestia" }, ruch: { sposob: "krzepa", atrybut: "", bonusy: [] },
    pancerz: { mod: liczbaBestii("pancerz", reszta.pancerz) },
    odpornosc: { mod: liczbaBestii("odpornosc", reszta.odpornosc) },
    bestia: {
      typ: String(reszta.typBestii ?? ""), wystepowanie: String(reszta.wystepowanie ?? ""),
      trudnosc: liczbaBestii("trudnosc", reszta.trudnosc),
      akcje: liczbaBestii("akcje", reszta.akcje, 2), reakcje: liczbaBestii("reakcje", reszta.reakcje, 1),
      modAtaku: 0, modObrazen: 0
    }
  };
  if (Object.keys(umiejetnosci).length) system.umiejetnosci = umiejetnosci;

  if (reszta.cechy !== undefined && !Array.isArray(reszta.cechy)) throw new Error("pole „cechy” musi być listą: każda pozycja zaczyna się od „- nazwa: …”");
  const items = (reszta.cechy ?? []).map((c, i) => {
    const gdzie = `cechy, pozycja ${i + 1}`;
    if (!c?.nazwa) throw new Error(`${gdzie}: brak „nazwa”`);
    const kto = `${gdzie} („${c.nazwa}”)`;
    const rodzaj = c.rodzaj ?? "bojowa";
    if (!(rodzaj in RODZAJE_CECH)) throw new Error(`${kto}: nieznany rodzaj „${rodzaj}”. Dozwolone: ${Object.keys(RODZAJE_CECH).join(", ")}`);
    const dozwolone = ["nazwa", "rodzaj", "opis", "img", ...POLA_CECHY_BESTII];
    const obce = Object.keys(c).find(k => !dozwolone.includes(k));
    if (obce) throw new Error(`${kto}: nieznane pole „${obce}”. Dozwolone: ${dozwolone.join(", ")}`);
    const sys = { opis: markdown(String(c.opis ?? "")), rodzaj };
    // Te same sprawdzenia co w atucie (efekty, efekt nakładany, koszt akcji).
    for (const k of POLA_CECHY_BESTII) {
      if (c[k] === undefined) continue;
      try { sys[k] = sprawdzPole(k, POLA.cecha[k], c[k]); } catch (e) { throw new Error(`${kto}: ${e.message}`); }
    }
    if (sys.kosztAkcji && rodzaj !== "akcja") throw new Error(`${kto}: „kosztAkcji” działa tylko przy rodzaju „akcja” (Akcje dodatkowe)`);
    const iid = id(`${_id}-cecha-${c.nazwa}`);
    return {
      _id: iid, _key: `!actors.items!${_id}.${iid}`, name: String(c.nazwa), type: "cecha",
      img: c.img ?? "icons/svg/item-bag.svg", system: sys
    };
  });

  // Kontrola z podręcznikiem: policz tak, jak policzy Foundry (razem z efektami cech), i porównaj z blokiem.
  if (reszta.sprawdz) {
    if (typeof reszta.sprawdz !== "object" || Array.isArray(reszta.sprawdz)) throw new Error("pole „sprawdz” musi mieć pod sobą wcięte wiersze, np. „  atak: 6”");
    const s = przykladowyStanBestii(system, efektyAtutow(items.map(i => ({ name: i.name, system: i.system }))));
    for (const [k, oczekiwane] of Object.entries(reszta.sprawdz)) {
      if (!SPRAWDZANE[k]) throw new Error(`sprawdz: nieznane pole „${k}”. Dozwolone: ${Object.keys(SPRAWDZANE).join(", ")}`);
      const wyliczone = SPRAWDZANE[k](s);
      if (wyliczone !== oczekiwane) throw new Error(`sprawdz.${k}: w podręczniku ${oczekiwane}, a z atrybutów i efektów cech wychodzi ${wyliczone}. Sprawdź atrybuty, pancerz, efekty cech i wartość w podręczniku`);
    }
  }

  return {
    _id, _key: `!actors!${_id}`, name: nazwa, type: "bestia", img: img ?? "icons/svg/mystery-man.svg", system, items,
    prototypeToken: {
      name: nazwa, actorLink: false, appendNumber: true, disposition: -1, displayName: 20, displayBars: 20,
      bar1: { attribute: "zdrowie" }, bar2: { attribute: null }, texture: { src: img ?? "icons/svg/mystery-man.svg" }
    }
  };
}

/** Pełny `system` bestii z wartościami domyślnymi, policzony jak w Foundry (do kontroli „sprawdz”). */
function przykladowyStanBestii(system, atuty = []) {
  const bonusy = () => [];
  const s = {
    atrybuty: structuredClone(system.atrybuty),
    umiejetnosci: Object.fromEntries(Object.keys(UMIEJETNOSCI).map(k => [k, { poziom: 0, bonus: 0, bonusy: [] }])),
    zdrowie: { fizyczne: 0, obuchowe: 0, sposob: "bestia", atrybuty: [], bonusy: bonusy(), mutacje1: 0, mutacje2: 0 },
    zatrucie: { atrybuty: [], bonusy: bonusy() },
    pancerz: { mod: system.pancerz.mod }, odpornosc: { mod: system.odpornosc.mod }, obrona: { mod: 0 },
    zaslona: { podstawa: 1, mod: 0, atrybuty: [], bonusy: bonusy() },
    parowanie: { podstawa: 1, mod: 0, atrybuty: [], bonusy: bonusy() },
    unik: { atrybut: "zrecznosc", mod: 0, atrybuty: [], bonusy: bonusy() },
    ruch: { sposob: "krzepa", atrybut: "", bonusy: bonusy() },
    ciezar: { wlasny: 0, mod: 0 }, splendor: { bazowy: 0 }, heroizm: { wartosc: 0 },
    pd: { start: 0, bonus: 0, przychody: [], rozchody: [] },
    akcje: { wartosc: 0 }, reakcje: { wartosc: 0 },
    bestia: structuredClone(system.bestia)
  };
  return policzPochodneBestii(s, { atuty });
}

/**
 * Plik treści → dokument Foundry (Item, Actor albo JournalEntry).
 * @param {string} sciezka  ścieżka względem content/, z ukośnikami „/” (z niej powstaje stały identyfikator)
 */
/**
 * Słowo Mocy i Formuła: plik musi leżeć w content/arkana/<grupa>/ (słowo, grupa z GRUPY_SLOW) albo
 * content/arkana/formuly/ (formuła). Zwraca pola do system (grupę słowa).
 */
function miejsceWArkanach(sciezka, typ) {
  const czesci = sciezka.replace(/\\/g, "/").split("/");
  const podfolder = czesci[0] === "arkana" && czesci.length === 3 ? czesci[1] : null;
  if (typ === "formula") {
    if (podfolder !== FOLDER_FORMUL.folder) throw new Error(`formuła musi leżeć w folderze content/arkana/${FOLDER_FORMUL.folder}/`);
    return {};
  }
  if (!GRUPY_SLOW[podfolder]) throw new Error(`Słowo Mocy musi leżeć w folderze grupy: content/arkana/<grupa>/. Grupy: ${Object.keys(GRUPY_SLOW).join(", ")}`);
  return { grupa: podfolder };
}

/**
 * Modlitwa i Litania: plik musi leżeć w podfolderze content/wiara/ swojego typu (FOLDERY_WIARY). Zwraca pole rodzaju
 * do system (`rodzajModlitwy` albo `rodzajLitanii`).
 */
function miejsceWWierze(sciezka, typ) {
  const czesci = sciezka.replace(/\\/g, "/").split("/");
  const folder = czesci[0] === "wiara" && czesci.length === 3 ? FOLDERY_WIARY[czesci[1]] : null;
  const dozwolone = Object.entries(FOLDERY_WIARY).filter(([, f]) => f.typ === typ).map(([k]) => `content/wiara/${k}/`);
  if (folder?.typ !== typ) throw new Error(`${typ === "litania" ? "Litania" : "Modlitwa"} musi leżeć w folderze: ${dozwolone.join(" albo ")}`);
  return typ === "litania" ? { rodzajLitanii: folder.rodzaj } : { rodzajModlitwy: folder.rodzaj };
}

/**
 * Emanacja: plik musi leżeć w content/dzika-magia/<emocja>/ (config.EMOCJE). Zwraca pole `emocja` do system.
 */
function miejsceWDzikiejMagii(sciezka) {
  const czesci = sciezka.replace(/\\/g, "/").split("/");
  const emocja = czesci[0] === "dzika-magia" && czesci.length === 3 ? czesci[1] : null;
  if (!EMOCJE[emocja]) throw new Error(`Emanacja musi leżeć w folderze emocji: content/dzika-magia/<emocja>/. Emocje: ${Object.keys(EMOCJE).join(", ")}`);
  return { emocja };
}

/** Pieśń Barda: plik musi leżeć w content/dzika-magia/piesni-barda/. */
function miejscePiesni(sciezka) {
  const czesci = sciezka.replace(/\\/g, "/").split("/");
  if (czesci[0] !== "dzika-magia" || czesci[1] !== FOLDER_PIESNI.folder || czesci.length !== 3) {
    throw new Error(`Pieśń Barda musi leżeć w folderze content/dzika-magia/${FOLDER_PIESNI.folder}/`);
  }
}

/** Pieśń Barda musi coś skupiać i mieć Trudność. */
function sprawdzPiesn(system) {
  if (!Object.values(system.skupia ?? {}).some(v => v > 0)) throw new Error("Pieśń Barda musi skupiać Moc co najmniej jednej emocji, np. „skupia: { radosc: 2 }”");
  if (!(system.trudnosc > 0)) throw new Error("Pieśń Barda potrzebuje „trudnosc” większej od 0");
}

/** Emanacja złożona wymaga punktów obu swoich emocji (`wymaganaMoc`), podstawowa żadnych. */
function sprawdzWymaganaMoc(system) {
  const wymaga = Object.entries(system.wymaganaMoc ?? {}).filter(([, v]) => v > 0).map(([k]) => k);
  const z = EMOCJE[system.emocja].z;
  if (!z) {
    if (wymaga.length) throw new Error(`Emanacja emocji podstawowej (${system.emocja}) wymaga Mocy równej poziomowi: usuń „wymaganaMoc”`);
    return;
  }
  if (wymaga.length !== 2 || !z.every(k => wymaga.includes(k))) {
    throw new Error(`Emanacja emocji „${system.emocja}” potrzebuje „wymaganaMoc” z obiema jej emocjami, np. { ${z[0]}: 1, ${z[1]}: 1 }`);
  }
}

const WYNIK_TABELI = /^##\s+(\d+)(?:\s*[–—-]\s*(\d+))?\s*[–—.-]\s*(.+)$/;

/**
 * Tabela losowania: tekst przed pierwszym wynikiem to opis, każdy wynik to nagłówek „## 1 – Nazwa” (albo „## 1–2 –
 * Nazwa” dla kilku wyników kości) z tekstem pod spodem. Zwraca RollTable z wynikami tekstowymi.
 */
function dokumentTabeli(_id, nazwa, img, reszta, opis) {
  const flagi = {};
  for (const [k, v] of Object.entries(reszta)) {
    const def = POLA.tabela[k];
    if (!def) throw new Error(`nieznane pole „${k}” dla typu „tabela”. Dozwolone: ${Object.keys(POLA.tabela).join(", ")}`);
    flagi[k] = sprawdzPole(k, def, v);
  }
  const wstep = [];
  const wyniki = [];
  for (const linia of opis.replace(/\r\n/g, "\n").split("\n")) {
    const m = WYNIK_TABELI.exec(linia.trim());
    if (m) wyniki.push({ od: Number(m[1]), do: Number(m[2] ?? m[1]), nazwa: m[3].trim(), linie: [] });
    else if (/^##\s/.test(linia.trim())) throw new Error(`nagłówek „${linia.trim()}” to nie wynik tabeli. Wzór: „## 1 – Nazwa” albo „## 1–2 – Nazwa”`);
    else (wyniki.at(-1)?.linie ?? wstep).push(linia);
  }
  if (!wyniki.length) throw new Error("tabela nie ma wyników: każdy wynik zacznij nagłówkiem „## 1 – Nazwa”");
  let nastepny = 1;
  for (const w of wyniki) {
    if (w.od !== nastepny || w.do < w.od) throw new Error(`wynik „${w.nazwa}”: oczekiwany numer ${nastepny}, a jest ${w.od}${w.do !== w.od ? `–${w.do}` : ""}. Wyniki numeruj po kolei od 1`);
    nastepny = w.do + 1;
  }
  const formula = flagi.formula || `1d${nastepny - 1}`;
  return {
    _id, _key: `!tables!${_id}`, name: nazwa, img: img ?? "icons/svg/d20-grey.svg", description: markdown(wstep.join("\n")),
    formula, replacement: true, displayRoll: true,
    flags: flagi.emocja ? { [SYSTEM_ID]: { emocja: flagi.emocja } } : {},
    results: wyniki.map(w => {
      const rid = id(`${_id}-${w.od}`);
      return {
        _id: rid, _key: `!tables.results!${_id}.${rid}`, type: "text", name: w.nazwa, img: "icons/svg/d20-black.svg",
        description: markdown(w.linie.join("\n")), weight: w.do - w.od + 1, range: [w.od, w.do], drawn: false
      };
    })
  };
}

export function dokument(sciezka, { naglowek, opis }) {
  const { typ, nazwa, img, ...reszta } = naglowek;
  if (!typ || !Object.hasOwn(POLA, typ)) throw new Error(`pole „typ” musi być jednym z: ${Object.keys(POLA).join(", ")}`);
  if (!nazwa) throw new Error("brak pola „nazwa”");
  const _id = id(sciezka);
  const html = markdown(opis);

  if (typ === "bestia") return dokumentBestii(_id, nazwa, img, reszta, html);
  if (typ === "tabela") return dokumentTabeli(_id, nazwa, img, reszta, opis);

  if (typ === "dziennik") {
    const pid = id(_id + "-strona");
    return {
      _id, _key: `!journal!${_id}`, name: nazwa, pages: [{
        _id: pid, _key: `!journal.pages!${_id}.${pid}`, name: nazwa, type: "text", text: { content: html, format: 1 }
      }]
    };
  }
  const system = { opis: html };
  // Archetyp i typ: opis dzielony na poziomy („## Poziom 3 – Nazwa”) i drogi („## Droga – Nazwa”).
  if (typ === "archetyp" || typ === "typ") {
    const { opis: o, poziomy, drogi } = podzielPoziomy(opis);
    Object.assign(system, { opis: o, poziomy: poziomy.map(p => ({ ...p, efekty: [] })) });
    if (typ === "typ") system.drogi = drogi;
    else if (drogi.length) throw new Error("drogi („## Droga – …”) może mieć tylko typ, nie archetyp");
  }
  // Plemię: cechy („## Cecha – Nazwa”) i cechy do wyboru („## Wybór – Nazwa”).
  if (typ === "plemie") Object.assign(system, podzielPlemie(opis));
  if (typ === "slowo" || typ === "formula") Object.assign(system, miejsceWArkanach(sciezka, typ));
  if (typ === "modlitwa" || typ === "litania") Object.assign(system, miejsceWWierze(sciezka, typ));
  if (typ === "emanacja") Object.assign(system, miejsceWDzikiejMagii(sciezka));
  if (typ === "piesn") miejscePiesni(sciezka);
  for (const [k, v] of Object.entries(reszta)) {
    const def = POLA[typ][k];
    if (!def) throw new Error(`nieznane pole „${k}” dla typu „${typ}”. Dozwolone: ${Object.keys(POLA[typ]).join(", ")}`);
    system[def.pole ?? k] = sprawdzPole(k, def, v);
  }
  for (const [k, def] of Object.entries(POLA[typ])) {
    if (def.wymagane && !system[k]) throw new Error(`brak pola „${k}”`);
  }
  if (typ === "litania" && !system.wezwania.filter(Boolean).length) throw new Error("pole „wezwania” nie może być puste: podaj nazwy Wezwań po kolei, np. [Ukazujący Prawdę, Pokonujący Przeszkody, Bieżący Wśród Błękitu]");
  if (typ === "emanacja") sprawdzWymaganaMoc(system);
  if (typ === "receptura") sprawdzEfektSkutkow(system);
  if (typ === "piesn") sprawdzPiesn(system);
  if (typ === "archetyp" || typ === "typ") efektyDoPoziomow(system);
  if (typ === "plemie") efektyDoOpcji(system);
  for (const w of system.wyborEkwipunku ?? []) {
    const cechy = system.wybory.flatMap(x => x.opcje.map(o => o.nazwa));
    if (w.gdy && !cechy.includes(w.gdy)) throw new Error(`wyborEkwipunku „${w.nazwa}”: nie ma cechy do wyboru „${w.gdy}”. Cechy do wyboru: ${cechy.join(", ") || "brak"}`);
  }
  return { _id, _key: `!items!${_id}`, name: nazwa, type: typ, img: img ?? (typ === "receptura" ? RODZAJE_RECEPTUR[system.rodzaj]?.ikona : null) ?? IKONY_PRZEDMIOTOW[typ] ?? "icons/svg/item-bag.svg", system };
}
