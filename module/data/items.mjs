/** Modele danych przedmiotów: broń, pancerz, tarcza, przedmiot, cecha. */
import { penetracjaBroni } from "../rules/obrazenia.mjs";
import { stanLadowania } from "../rules/bron.mjs";
import { TURY_KRWAWIENIA } from "../rules/krwawienie.mjs";
import { KONIEC_EFEKTU, domyslnyKoniec } from "../rules/efekty-czasowe.mjs";
import { JEDNORAZOWE } from "../rules/znaczniki.mjs";
import { POCISKI_KOLCZANU, RODZAJE_BRONI, TRWANIE_EFEKTU } from "../config.mjs";
import { migrujTarcze } from "../rules/pochodne.mjs";
import { darmowyAtut, czekaNaAtut } from "../rules/darmowe.mjs";
import { znacznikPoczatku } from "../rules/plemie.mjs";
import { parsujBudowe, rodzajSlowa } from "../rules/arkana.mjs";

const f = foundry.data.fields;
const liczba = (initial = 0, opcje = {}) => new f.NumberField({ required: true, nullable: false, integer: true, initial, ...opcje });
const ulamek = (initial = 0) => new f.NumberField({ required: true, nullable: false, initial, min: 0 });
const tekst = (initial = "") => new f.StringField({ required: true, blank: true, initial });
const html = () => new f.HTMLField({ required: true, blank: true, initial: "" });
/** Opis rzeczy i notatki MG: okno rzeczy pokazuje notatki tylko Mistrzowi Gry, a pliki treści i „Odśwież z kompendium” je pomijają. */
const opisRzeczy = () => ({ opis: html(), notatkaMG: html() });

/**
 * Efekty (punkty zaczepienia, rules/atuty.mjs, config.EFEKTY_ATUTOW): wspólne dla atutu, zdolności i plemienia.
 * `atrybut`: nowy atrybut przy „zamiana”; `atak`: rodzaj ataku przy „bron” (config.WARUNKI_ATAKU, „” = każdy).
 * `nazwa` i `opis`: pozycja na liście akcji przy „reakcja”, „darmowe” (config.DARMOWE_DZIALANIA) i „komenda” (config.KOMENDY);
 * przy „ulga” `nazwa` to nazwa zdolności albo Komendy, której koszt się zmienia, a `opis` to warunek.
 * `zaKazde` i `coIle`: premia zależna od liczby przy „pula” i „bron” (rules/atuty.mjs, wierszZaLiczbe): co się liczy
 * i za ile sztuk jest jedna premia („” = zwykła premia).
 * `prog`, `rodzajBroni`, `coIlePrzebic`: stan po trafieniu (rodzaj „stan”, rules/obrazenia.mjs → stanyZAtutow): od ilu
 * obrażeń, tylko bronią tego rodzaju (config.RODZAJE_BRONI, „” = każdą), +1 poziom za każde tyle Przebić (0 = stały).
 * `silaUnieruchomienia`: przy stanie Unieruchomienie skąd jego Siła (config.SILA_UNIERUCHOMIENIA, „” = Siła unieruchamiającego).
 * `mnoznik`: koszt rozwoju atrybutu (rodzaj „kosztRozwoju”) jako mnoznik × nowy poziom (0 = zwykły).
 * `umiejetnosc`, `nazwaBroni`: inna umiejętność zamiast zwykłej (rodzaj „zamianaUmiejetnosci”) i fragment nazwy broni,
 * przy której działa (`rodzajBroni` też zawęża tę zamianę). `wOkrzyku`: ta zamiana tylko w oknie Okrzyku, nie w zwykłym
 * teście (Prawdziwy Muzyk, Rozdwojony Język).
 */
const efekty = () => new f.ArrayField(new f.SchemaField({
  rodzaj: tekst("pula"), cel: tekst("atak"), wartosc: liczba(1),
  naPoziom: tekst(), typ: tekst(), zawsze: new f.BooleanField({ initial: true }),
  nazwa: tekst(), opis: tekst(), atrybut: tekst(), atak: tekst(), zaKazde: tekst(), coIle: liczba(1, { min: 1 }),
  prog: liczba(0, { min: 0 }), rodzajBroni: tekst(), coIlePrzebic: liczba(0, { min: 0 }), mnoznik: liczba(0, { min: 0 }),
  umiejetnosc: tekst(), nazwaBroni: tekst(), wOkrzyku: new f.BooleanField({ initial: false }),
  silaUnieruchomienia: tekst(), // „stan” z celem „unieruchomienie”: skąd Siła Unieruchomienia (config.SILA_UNIERUCHOMIENIA)
  zasob: tekst(), // „darmowe”: co wydaje użycie (config.ZASOBY)
  koszt: tekst(), // „komenda”: co płaci właściciel (config.KOSZTY_KOMENDY, pusty = akcja); „ulga”: co się zmienia (config.KOSZTY_ULGI)
  okres: tekst(), // „ulga”: działa sama przy pierwszym działaniu w turze albo rundzie (config.OKRESY_ULGI, „” = zawsze)
  towarzysz: tekst(), // efekt działa u Zwierzęcego Towarzysza, nie u właściciela (config.TOWARZYSZ_EFEKTU)
  gdy: tekst(), // automatyczny warunek efektu z „zawsze: false” (config.WARUNKI_GDY)
  rosnie: new f.BooleanField({ initial: false }), // tylko w efekcie nakładanym: mnoży się przez wynik (rules/efekty-czasowe.mjs)
  // Zawężenie efektu zaklęć („inkantacja”, „pula: magia”, „trudnosc: magia”; config.ZAWEZENIA_ZAKLEC): forma magii,
  // grupa (config.GRUPY_ZAWEZENIA), rodzaj zaklęcia (config.RODZAJE_ZAKLEC) i nazwa zaklęcia; „” = każde.
  forma: tekst(), grupa: tekst(), rodzajZaklecia: tekst(), zaklecie: tekst()
}));

/**
 * Obszar zaklęcia na mapie (przycisk „Połóż obszar” na karcie czatu; config.KSZTALTY_ZAKLEC): `ksztalt` („” = bez
 * obszaru), `metry` (promień albo długość bez Wzmocnień), `zaWzmocnienie` (metry więcej za każde Wzmocnienie),
 * `zaPrzesycenie` (metry więcej za każde Przesycenie, tylko Emanacja),
 * `szerokosc` (tylko linia, 0 = 1 m), `szerokoscZaPrzesycenie` (tylko linia, metry szerokości więcej za każde Przesycenie),
 * `pola` (ile osobnych obszarów kładzie gracz z jednej karty, 0 albo 1 = jeden;
 * Deszcz: 10 pól 1 × 1 m) i `polaZaWzmocnienie` (pola więcej za każde Wzmocnienie), `czesci` (z ilu kształtów składa
 * się jeden obszar, 0 albo 1 = z jednego; Szlak: 5), `czesciZaWzmocnienie` (części więcej za każde Wzmocnienie),
 * `czesciPodwaja` (każde Wzmocnienie rozdwaja końcowe części: Błyskawica), `wybor` (po położeniu mag wskazuje, na kogo
 * z obszaru zaklęcie działa), `czeka` (efekt nie działa od razu po położeniu, tylko np. przy ruchu w obszarze, więc „System
 * nakłada sam” go nie nakłada: Żar) i `dla` (config.DLA_KOGO_OBSZAR, „” = dla wszystkich w obszarze).
 */
const obszarZaklecia = () => new f.SchemaField({
  ksztalt: tekst(), metry: ulamek(0), zaWzmocnienie: ulamek(0), zaPrzesycenie: ulamek(0), szerokosc: ulamek(0), szerokoscZaPrzesycenie: ulamek(0),
  pola: liczba(0, { min: 0 }), polaZaWzmocnienie: liczba(0, { min: 0 }),
  czesci: liczba(0, { min: 0 }), czesciZaWzmocnienie: liczba(0, { min: 0 }), czesciPodwaja: new f.BooleanField(), wybor: new f.BooleanField(), czeka: new f.BooleanField(), dla: tekst()
});

/**
 * Skutki obszaru dla postaci, która w nim stoi, wchodzi albo z niego wychodzi (rules/obszary-skutki.mjs; karta w czacie
 * z przyciskami, walka/obszary-skutki.mjs). Listy według chwili (MOMENTY_SKUTKOW), w każdej pozycji jeden skutek:
 * `efekt` (efekt z pola „czasowy”), `stan` + `poziom` (+ `tury`), `obrazenia` + `typ` (+ `nieuniknione`), `test` +
 * `trudnosc`, `zdejmij` (stan) albo sam `opis`; `sasiedzi`: przycisk dla postaci obok tej z efektem. `raz`: skutki wejścia
 * i ruchu dostaje każda postać tylko raz, `razWRundzie`: raz na rundę walki.
 */
const skutekObszaru = () => new f.SchemaField({
  efekt: new f.BooleanField({ initial: false }), stan: tekst(), poziom: liczba(1, { min: 1 }), tury: liczba(0, { min: 0 }),
  obrazenia: liczba(0, { min: 0 }), typ: tekst(), nieuniknione: new f.BooleanField({ initial: false }), sasiedzi: new f.BooleanField({ initial: false }),
  test: tekst(), trudnosc: liczba(0, { min: 0 }), zdejmij: tekst(), opis: tekst()
});
const skutkiObszaru = () => new f.SchemaField({
  wejscie: new f.ArrayField(skutekObszaru()), ruch: new f.ArrayField(skutekObszaru()), poczatekTury: new f.ArrayField(skutekObszaru()),
  koniecTury: new f.ArrayField(skutekObszaru()), wyjscie: new f.ArrayField(skutekObszaru()), poczatekTuryEfektu: new f.ArrayField(skutekObszaru()),
  poczatekTuryUzywajacego: new f.ArrayField(skutekObszaru()), poczatekTuryWlasnej: new f.ArrayField(skutekObszaru()),
  koniecTuryEfektuBezRuchu: new f.ArrayField(skutekObszaru()),
  raz: new f.BooleanField({ initial: false }), razWRundzie: new f.BooleanField({ initial: false })
});

/**
 * Efekt czasowy, który przedmiot nakłada na cel przyciskiem w czacie (rules/efekty-czasowe.mjs): efekty na tyle tur
 * i stany. `tury: 0` = do usunięcia ręcznie, pusta nazwa = nazwa przedmiotu. Stany znikają razem z efektem;
 * tylko Krwawienie ma własny czas (`stany[].tury`). Efekt i stan z `rosnie` mnoży się przez wynik użycia;
 * przy ataku `coIle` mówi, za ile przebić liczy się jeden raz. `koniec`: czyja tura odlicza czas (rules/efekty-czasowe.mjs).
 * `obrazenia`: obrażenia albo leczenie zadawane od razu przy nałożeniu (`typ` z config.TYPY_OBRAZEN_NAKLADANYCH,
 * `nieuniknione`: bez Pancerza i Odporności, `rosnie`: mnoży się przez wynik jak efekt).
 * `jednorazowy` (rules/znaczniki.mjs): efekt znika po użyciu swojej pozycji, po teście albo przy obronie;
 * `wielokrotny`: „Nałóż” działa na ten sam cel wiele razy; `znacznik`: efekt bez liczb, sama nazwa na postaci.
 * `zdejmij`: stany zdejmowane przy nałożeniu (`stan` z config.STANY albo wybór z config.ZDEJMOWANIE, `poziom` 0 = cały
 * stan, `rosnie`: mnoży się przez wynik). `trwaDo` (config.TRWANIE_EFEKTU): efekt trwa do końca zaklęcia albo walki
 * używającego zamiast liczby tur; `trwaZeStanem`: efekt znika, gdy cel straci ten stan (Oliwa: Podpalenie).
 */
const trwaDo = () => new f.StringField({ required: true, blank: true, initial: "", choices: TRWANIE_EFEKTU });
const koniec = (initial = "turaCelu") => new f.StringField({ required: true, blank: false, initial, choices: KONIEC_EFEKTU });
const czasowy = (typ = "") => new f.SchemaField({
  nazwa: tekst(), tury: liczba(1, { min: 0 }), koniec: koniec(domyslnyKoniec(typ)), efekty: efekty(), coIle: liczba(1, { min: 1 }),
  stany: new f.ArrayField(new f.SchemaField({
    stan: tekst("krwawienie"), poziom: liczba(1, { min: 1 }), tury: liczba(TURY_KRWAWIENIA, { min: 1 }), rosnie: new f.BooleanField({ initial: false }),
    // Przy Unieruchomieniu: skąd jego Siła (config.SILA_UNIERUCHOMIENIA, „” = Siła unieruchamiającego), Siła podana
    // liczbą (`sila`, 0 = nie podano), ile Siły więcej za każde Wzmocnienie (`silaRosnie`) i czy przy celu już
    // Unieruchomionym Siła rośnie zamiast nowego poziomu stanu (`silaDodaj`: Pętanie, Poprawa Chwytu).
    silaUnieruchomienia: tekst(), sila: liczba(0, { min: 0 }), silaRosnie: liczba(0, { min: 0 }), silaDodaj: new f.BooleanField({ initial: false }),
    // Krwawienie: podnosi poziom Krwawienia, które cel już ma (do 3), zamiast nowego; przy 3 poziomach nic (Rozszarpanie wilka).
    podnosi: new f.BooleanField({ initial: false })
  })),
  obrazenia: new f.ArrayField(new f.SchemaField({
    typ: tekst("fizyczne"), wartosc: liczba(1, { min: 0 }),
    rosnie: new f.BooleanField({ initial: false }), nieuniknione: new f.BooleanField({ initial: false }),
    // Wartość razy atrybut używającego (`naPoziom`, Rozerwanie: Siła) albo razy poziom stanu celu (`zaStanCelu`, Litania
    // Świętego Ognia); `gdyStanCelu` + `gdyPoziomCelu`: pozycja liczy się tylko przy celu z tyloma poziomami stanu
    // (Rozszarpanie wilka). Poziomy sprzed nałożenia (rules/efekty-czasowe.mjs → obrazeniaDlaCelu).
    naPoziom: tekst(), zaStanCelu: tekst(), gdyStanCelu: tekst(), gdyPoziomCelu: liczba(0, { min: 0 }),
    // Pozycja listy akcji, przy której ta pozycja się liczy („” = przy każdej; Duszenie i Ugryzienie na jednym poziomie;
    // walka/zdolnosci.mjs → kartaZdolnosci).
    pozycja: tekst()
  })),
  jednorazowy: new f.StringField({ required: true, blank: true, initial: "", choices: ["", ...JEDNORAZOWE] }),
  wielokrotny: new f.BooleanField({ initial: false }), znacznik: new f.BooleanField({ initial: false }),
  zdejmij: new f.ArrayField(new f.SchemaField({
    stan: tekst("zmeczenie"), poziom: liczba(0, { min: 0 }), rosnie: new f.BooleanField({ initial: false })
  })),
  // Stany celu podnoszone o `poziom` przy nałożeniu (`stan` z config.STANY albo „posiadane”: każda jego Przypadłość
  // z poziomami; rules/efekty-rodzaje.mjs → planPodnoszenia).
  podnies: new f.ArrayField(new f.SchemaField({
    stan: tekst("posiadane"), poziom: liczba(1, { min: 1 }), rosnie: new f.BooleanField({ initial: false })
  })),
  trwaDo: trwaDo(), trwaZeStanem: tekst(),
  // Skrypty (config.SKRYPTY_ATUTOW), które działają u celu, dopóki trwa efekt (data/actor.mjs; Litanie Nieudolnych,
  // Walki z Olbrzymami, Nieuniknionego Ognia, Wypalonej Ziemi).
  skrypty: new f.ArrayField(tekst()),
  // Warunek celu przy użyciu (rules/wymagania-celu.mjs): stan z config.STANY (co najmniej `wymagaPoziomu` poziomów)
  // albo klucz z config.WYMAGANIA_CELU; wskazany cel bez niego daje ostrzeżenie (śledzi, nie blokuje).
  wymagaCelu: tekst(), wymagaPoziomu: liczba(0, { min: 0 })
});

/** Wspólne pola ekwipunku. */
const ekwipunek = () => ({ ...opisRzeczy(), cena: tekst(), ciezar: ulamek(0) });

export class BronData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...ekwipunek(),
      kategoria: tekst("lekka"),                // lekka | ciezka | dystansowa (grupa z listy broni)
      umiejetnosc: tekst("bronLekka"),          // klucz z UMIEJETNOSCI albo „” (sam atrybut)
      atrybut: tekst("zrecznosc"),              // klucz z ATRYBUTY
      obrazenia: liczba(1, { min: 0 }),
      obrazeniaAtrybut: tekst(""),              // klucz z ATRYBUTY: do obrażeń dochodzi pula atrybutu (Szczypce: Siła); „” = brak
      typ: tekst("fizyczne"),
      drugiTyp: tekst(""),                      // „” = brak
      drugieObrazenia: liczba(0, { min: 0 }),
      rodzaje: new f.ArrayField(new f.StringField({ required: true, blank: false })),
      progStanu: liczba(0, { min: 0 }),         // 0 = próg domyślny rodzaju (4)
      poziomStanu: liczba(0, { min: 0 }),       // ile poziomów stanu nakłada trafienie (0 = z rodzaju, zwykle 1)
      penetracjaMod: liczba(),                  // przebicie Pancerza ponad rodzaje (Kolna 1, Palna 2)
      nadwyzkaPenetracji: liczba(0, { min: 0 }), // obrażenia za każdy punkt przebicia ponad Pancerz celu (0 = brak)
      zasieg: tekst("1"),
      // Atak w kształcie (walka/atak.mjs → uwagiKsztaltu): „stozek” (Garłacz, Kosa: stożek 90° w stronę pierwszego celu,
      // długość `metryKsztaltu`, 0 = zasięg broni) albo „linia” (Błyskawica: postacie na linii strzału do celu); „” = zwykły atak.
      ksztaltAtaku: tekst(), metryKsztaltu: ulamek(0),
      // Atak obszarowy (Garłacz): cele nie Unikają ani nie Parują; karta ataku o tym pisze, a Unik i Parowanie tylko ostrzegają.
      obszarowy: new f.BooleanField({ initial: false }),
      // `skrypt`: klucz z config.SKRYPTY_ATUTOW, działa tylko przy ataku tą bronią (Srebrny Księżyc, walka/atak.mjs).
      skrypt: tekst(),
      // Wymagana Siła (Białe Łuki: 4): okno ataku ostrzega, gdy Siła postaci jest niższa (0 = bez wymagania).
      wymaganaSila: liczba(0, { min: 0 }),
      atakiNaTure: liczba(0, { min: 0 }),       // ile akcji Ataku w turze bez ostrzeżenia (0 = 1, jak w zasadach; Prawa Łapka: 2)
      // Efekty broni (rules/atuty.mjs): działają, dopóki broń jest w Ekwipunku (Skalpel, Karabela), a z `efektyWRece`
      // tylko założona (Wąsata).
      efekty: efekty(), efektyWRece: new f.BooleanField({ initial: false }),
      amunicja: liczba(0, { min: 0 }),          // 0 = broń bez amunicji
      przeladowanie: liczba(0, { min: 0 }),     // ile akcji trwa Przeładowanie (0 = broń się nie ładuje)
      naladowanie: liczba(0, { min: 0 }),       // ile akcji ładowania już wykonano (nowa broń: 0, nienaładowana)
      zacieta: new f.BooleanField({ initial: false }),  // broń palna zacięta: potrzebne dodatkowe Przeładowanie
      progZaciecia: liczba(0, { min: 0 }),      // Palna zacina się poniżej tylu sukcesów (0 = 3, jak w zasadach)
      modStaly: liczba(),
      modyfikatory: new f.ArrayField(new f.SchemaField({ nazwa: tekst(), wartosc: liczba() })),
      reakcje: tekst(),                         // opis reakcji broni (Potężny Atak, Precyzja…)
      improwizowana: new f.BooleanField({ initial: false }),
      ataki: liczba(0, { min: 0 }),             // ataki bronią improwizowaną (rozpada się po 3)
      miejsce: tekst("uzbrojenie"),             // klucz z config.MIEJSCA_BRONI; w ręku może być tylko z uzbrojenia i z pasa
      zalozona: new f.BooleanField({ initial: true }),  // w ręku: tylko taką broń atakuje się z karty i listy akcji
      bezBroni: new f.BooleanField({ initial: false }), // atak bez broni (Pięści, kopniak): działa jak atak bez broni z zasad
      // Łaknienie Krwi (Krwiopijca, walka/znaczniki.mjs): premia rośnie z trafieniami, zapis we fladze broni.
      laknienie: new f.BooleanField({ initial: false }),
      naturalna: new f.BooleanField({ initial: false }), // część ciała z mutacji (Kły, Szczypce, Niedźwiedzia Łapa): atak bez broni białej
      czasowy: czasowy(),                       // efekt nakładany na trafiony cel
      progEfektu: liczba(0, { min: 0 }),        // od ilu zadanych obrażeń (0 = po każdym trafieniu)
      // Trucizna nałożona na broń (rules/trucizny.mjs): stan tej postaci, a nie treść broni, więc bez pola w tools/pola.mjs.
      trucizna: new f.SchemaField({ receptura: tekst(), nazwa: tekst(), dawki: liczba(0, { min: 0 }) }),
      // Gdzie jest broń po rzucie (rules/rzucona.mjs): też stan postaci. Rzut preparatem ma w tym polu `rodzaj` (rules/rzut.mjs).
      rzut: new f.SchemaField({ karta: tekst(), dalsze: new f.ArrayField(new f.StringField({ required: true, blank: false })),
        cel: tekst(), token: tekst(), nazwa: tekst(), stan: tekst() })
    };
  }

  prepareDerivedData() {
    this.penetracja = Math.max(0, penetracjaBroni(this.rodzaje, this.penetracjaMod));
    this.bezParowania = this.rodzaje.some(r => RODZAJE_BRONI[r]?.bezParowania);
    this.ladowanie = stanLadowania(this);
    if (this.bezBroni) this.zalozona = true; // pięści nie da się odłożyć do plecaka
  }
}

export class PancerzData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...ekwipunek(),
      kategoria: tekst(),                       // lekki | sredni | ciezki (config.KATEGORIE_PANCERZA), „” = nie podano
      obrona: liczba(0), pancerz: liczba(0), odpornosc: liczba(0),
      zalozony: new f.BooleanField({ initial: true })
    };
  }
}

export class TarczaData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...ekwipunek(),
      zaslona: liczba(0), parowanie: liczba(0),
      miejsce: tekst("uzbrojenie"),             // klucz z config.MIEJSCA_BRONI
      uzywana: new f.BooleanField({ initial: true }),
      // `skrypt`: klucz z config.SKRYPTY_ATUTOW, gdy tarcza jest w użyciu (Kaczątko: `nieOsaczony`).
      skrypt: tekst()
    };
  }

  /** Kałkan, Tarcza i Pawęż sprzed poprawki: Parowanie 0 dostaje premię z Zasłony (rules/pochodne.mjs). */
  static migrateData(dane) {
    migrujTarcze(dane);
    return super.migrateData(dane);
  }
}

export class PrzedmiotData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...ekwipunek(),
      miejsce: tekst("podreczny"),              // klucz z config.MIEJSCA_PRZEDMIOTU
      // Plecak, pasy, Kołczan i zestawy (rules/miejsca.mjs): `pojemnik` to klucz z config.POJEMNIKI albo „”, `naMiejsce`:
      // ile rzeczy z pasa mieści się w jednym miejscu (0 znaczy 1), `medyczny`: pasuje do Pasa Alchemika, `zawartosc`: nazwy rzeczy,
      // na które rozkłada się zestaw, `pociski`: ile pocisków zostało w Kołczanie.
      pojemnik: tekst(), naMiejsce: liczba(0, { min: 0 }), medyczny: new f.BooleanField({ initial: false }),
      zawartosc: new f.ArrayField(new f.StringField({ required: true, blank: false })),
      // Własny pakiet: całe kopie rzeczy przeciągniętych do okna przedmiotu (rules/miejsca.mjs → kopiaDoPakietu). W plikach
      // treści go nie ma: tam zestaw opisuje `zawartosc`. `zrodlo`: adres wpisu kompendium, z którego rzecz pochodzi.
      pakiet: new f.ArrayField(new f.SchemaField({ name: tekst(), type: tekst(), img: tekst(), system: new f.ObjectField(), zrodlo: tekst() })),
      pociski: liczba(POCISKI_KOLCZANU, { min: 0 }),
      ilosc: liczba(1, { min: 0 }),
      splendor: liczba(0),
      efekty: efekty(),                         // działają, gdy przedmiot jest noszony (rules/atuty.mjs, dzialaPrzedmiot)
      skrypt: tekst(),                          // klucz z config.SKRYPTY_ATUTOW, gdy przedmiot jest noszony (Trofeum z Wilka)
      aktywna: new f.BooleanField({ initial: true }),  // noszony
      stale: new f.BooleanField({ initial: false }),   // działa zawsze, bez przełącznika (trofeum z narodzin)
      // Wierzchowiec albo pojazd: godziny podróży bez Zmęczenia (pojazd: pasażer) i dla woźnicy (rules/podroz.mjs).
      podroz: liczba(0, { min: 0 }),
      podrozWoznica: liczba(0, { min: 0 })
    };
  }
}

/** Umiejętności, z którymi postać zaczyna grę (darmowe w PD). */
const umiejetnosciStartowe = () => new f.ArrayField(new f.SchemaField({ umiejetnosc: tekst("atletyka"), poziom: liczba(1, { min: 0 }) }));

/**
 * Co atut daje albo zabiera na początku gry (rules/poczatek.mjs). `sakiewka` i `zakupy` to config.TRYBY_POCZATKU albo „”
 * (bez zmian). `daje` i `zabiera` to nazwy rzeczy; zabiera tylko to, co dał stan albo plemię.
 */
const nazwyRzeczy = () => new f.ArrayField(new f.StringField({ required: true, blank: true, initial: "" }));
const poczatek = () => new f.SchemaField({
  sakiewka: tekst(), gryfy: liczba(), grosze: liczba(), zakupy: tekst(), limitGryfow: liczba(),
  umiejetnosci: umiejetnosciStartowe(),
  daje: nazwyRzeczy(), zabiera: nazwyRzeczy(), bezEkwipunku: new f.BooleanField({ initial: false }),
  // Postać traci umiejętności startowe stanu (Trening Magiczny zamiast Treningu Rycerskiego Szlachty).
  bezUmiejetnosciStanu: new f.BooleanField({ initial: false }),
  // Darmowe atuty, atuty zabrane stanowi i poziomy atrybutów bez kosztu PD.
  atuty: nazwyRzeczy(), zabieraAtuty: nazwyRzeczy(),
  atrybuty: new f.ArrayField(new f.SchemaField({ atrybut: tekst("zrecznosc"), poziom: liczba(2, { min: 1 }) })),
  // Słowa Mocy o tych nazwach i liczba zaklęć, które wybiera gracz (config.ZAKLECIA_POCZATKU; pusta lista rodzajów = każdy).
  slowa: nazwyRzeczy(), zaklecia: liczba(0, { min: 0 }),
  rodzajeZaklec: new f.ArrayField(new f.StringField({ required: true, blank: false })),
  // Mieszaniec: nazwa wyboru w plemieniu, który gracz robi drugi raz, i opcje, których to nie dotyczy.
  drugiWybor: tekst(), bezOpcji: nazwyRzeczy()
});

/**
 * Cecha, zdolność albo atut. `efekty` to punkty zaczepienia (rules/atuty.mjs, config.EFEKTY_ATUTOW);
 * `aktywna: false` wyłącza wszystkie efekty atutu bez usuwania go z karty. `warunek`: sytuacja, w której działają efekty
 * z `zawsze: false` (np. „pod działaniem maści”); `sytuacja`: przełącznik na karcie postaci, że ta sytuacja trwa
 * (rules/atuty.mjs → efektyAtutow). `kosztAkcji`: koszt z nawiasu („reakcja”, „akcja Ataku”, rules/zdolnosci.mjs →
 * parsujKoszt) dla Akcji dodatkowych bestii; cecha z nim jest pozycją listy akcji (pusty = brak).
 * `warianty`: początek nazwy wariantów („Sprawność Bojowa”); niepusty = pusty atut, który przy dodaniu do postaci pyta
 * o wariant. `doNazwy`: pytanie, którego odpowiedź trafia do nazwy w nawiasie (rules/warianty.mjs, postac/warianty.mjs).
 */
export class CechaData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...opisRzeczy(), rodzaj: tekst("pozytywna"),
      // `skrypt`: klucz z config.SKRYPTY_ATUTOW („” = bez skryptu), rules/skrypty.mjs.
      koszt: liczba(0), kosztAkcji: tekst(), wymagania: tekst(), warunek: tekst(), skrypt: tekst(),
      warianty: tekst(), doNazwy: tekst(),
      // `okrzyk`: nazwa okrzyku z kompendium „Okrzyki”, który atut dodaje na kartę postaci (postac/rozwoj.mjs).
      okrzyk: tekst(),
      aktywna: new f.BooleanField({ initial: true }), sytuacja: new f.BooleanField({ initial: false }),
      // `skutkiObszaru`: karta w czacie na początku tury (cecha bestii: Śluz Damokosza, Schwytanie hieny).
      efekty: efekty(), czasowy: czasowy(), poczatek: poczatek(), skutkiObszaru: skutkiObszaru()
    };
  }

  /** Pusty atut i atut z `doNazwy` pytają przy dodaniu do postaci; zamknięcie okna przerywa dodanie. */
  async _preCreate(dane, opcje, user) {
    if ((await super._preCreate(dane, opcje, user)) === false) return false;
    if (this.warianty.trim() || this.doNazwy.trim()) {
      // Import w chwili użycia: okna wyboru zależą od kodu postaci, który ładuje modele danych.
      const { pytajOWariant } = await import("../postac/warianty.mjs");
      if ((await pytajOWariant(this.parent, opcje, user)) === false) return false;
    }
    // Darmowy atut od stanu albo innego atutu (postac/rozwoj.mjs → dodajDarmowyAtut): na końcu, bo wariant zastępuje
    // koszt i flagi. Gdy w czasie pytania zniknęło to, co go daje, albo ktoś już go dodał, atut nie powstaje.
    const znacznik = opcje?.eleoraZaDarmo, przedmioty = this.parent.parent?.items;
    if (!znacznik) {
      // Darmowy atut przeciągnięty z innej postaci: tu nic go nie daje, więc znów kosztuje PD.
      if (przedmioty && darmowyAtut(this.parent) && !przedmioty.has(znacznikPoczatku(this.parent).zrodlo)) {
        const { zdejmijDarmowy } = await import("../postac/rozwoj.mjs");
        await zdejmijDarmowy(this.parent);
      }
      return;
    }
    if (!czekaNaAtut(przedmioty?.get(znacznik.zrodlo), znacznik.wybor, przedmioty)) return false;
    this.parent.updateSource({ "system.koszt": 0, "flags.tales-of-eleora.odPoczatku": znacznik });
  }
}

/**
 * Zaklęcie (karta Roll20: wiersz listy czarów). `typMagii` grupuje listę na karcie (Arkana, Wiara…).
 * Trudność Inkantacji = `trudnosc` + `poziom` × Wzmocnienia (rules/magia.mjs).
 */
export class ZaklecieData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...opisRzeczy(), typMagii: tekst(),
      poziom: liczba(1, { min: 0 }), trudnosc: liczba(1, { min: 0 }),
      wzmocnienia: liczba(0, { min: 0 }), mod: liczba(), czasowy: czasowy(), obszar: obszarZaklecia(), skutkiObszaru: skutkiObszaru()
    };
  }
}

/**
 * Słowo Mocy (Arkana, docs/MAGIA-PROJEKT.md). `grupa`: klucz z GRUPY_SLOW (config.mjs), z niego rodzaj słowa
 * (intencja, projekcja, alokacja, wolne) i folder w kompendium; budowanie bierze go z podfolderu content/arkana.
 * `trudnosc`: 0 = równa Poziomowi; `spor`: „obrona” = test sporny przeciw Obronie celu (Na Kogoś); `odchylenie`:
 * brakujące sukcesy znoszą zaklęcie o metr (Na Kogoś, Na Miejsce); `pozaFormula`: słowo inkantowane bez formuły
 * (Słowa Rozkazu). `czasowy`: efekt słowa nakładany przyciskiem „Nałóż”, część z `rosnie` rośnie z Wzmocnieniami.
 * Pochodne: `rodzaj` (rules/arkana.mjs → rodzajSlowa).
 */
export class SlowoData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...opisRzeczy(), grupa: tekst(), rodzajZaklecia: tekst(), wymagania: tekst(),
      poziom: liczba(1, { min: 0 }), trudnosc: liczba(0, { min: 0 }), spor: tekst(),
      odchylenie: new f.BooleanField({ initial: false }), pozaFormula: new f.BooleanField({ initial: false }),
      // Słowo, które pada tylko zaraz po jednym z tych (Wodne Oko po Spojrzeniu albo Wizji): okno Inkantacji ostrzega.
      poSlowach: new f.ArrayField(new f.StringField({ required: true, blank: true })),
      // Słowo tylko w tych formułach (Słowa Zaklinania: Formuła Zaklinająca) i słowo, przed którym w tej samej formule
      // musiało paść jedno z podanych (Przez Wodę: Spojrzenie). Okno Inkantacji ostrzega (rules/arkana.mjs → uwagiFormuly).
      formuly: new f.ArrayField(new f.StringField({ required: true, blank: true })),
      wymagaSlow: new f.ArrayField(new f.StringField({ required: true, blank: true })),
      // `razyZ: metry`: część efektu z `rosnie` rośnie za każdy metr, który wpisuje gracz, nie za Wzmocnienie (Słowa Nastii).
      razyZ: tekst(),
      czasowy: czasowy(), obszar: obszarZaklecia(), skutkiObszaru: skutkiObszaru()
    };
  }

  prepareDerivedData() {
    this.rodzaj = rodzajSlowa({ nazwa: this.parent?.name ?? "", grupa: this.grupa });
  }
}

/**
 * Formuła (Arkana). `budowa`: zapis ze strony, np. „Projekcja > Alokacja > Intencja (+) > Zamknięcie”; `wyzwala`:
 * po słowie jakiego rodzaju powstaje karta efektów („” = alokacja); `przerwanie`: formułę wolno skończyć w dowolnym
 * miejscu (Pusta Formuła). Ograniczenia, przy których okno Inkantacji ostrzega (rules/arkana.mjs → uwagiFormuly):
 * `bezPowtorzen`: rodzaje słów albo grupy (GRUPY_SLOW), które nie mogą paść drugi raz w formule; `projekcje`: jedyne
 * dozwolone Projekcje; `celRazNaTure`: rodzaj słowa, przy którym okno ostrzega o celu trafionym już w tej turze przez
 * tę formułę (Mokoszy: Projekcja; przy Alokacji okno ostrzega zawsze). Pochodne: `miejsca` i `bledyBudowy`
 * (rules/arkana.mjs → parsujBudowe).
 */
export class FormulaData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...opisRzeczy(), wymagania: tekst(), budowa: tekst(), wyzwala: tekst(),
      przerwanie: new f.BooleanField({ initial: false }),
      bezPowtorzen: new f.ArrayField(new f.StringField({ required: true, blank: true })),
      projekcje: new f.ArrayField(new f.StringField({ required: true, blank: true })),
      celRazNaTure: tekst()
    };
  }

  prepareDerivedData() {
    const { miejsca, bledy } = parsujBudowe(this.budowa);
    this.miejsca = miejsca;
    this.bledyBudowy = bledy;
  }
}

/**
 * Modlitwa (Wiara, docs/MAGIA-PROJEKT.md): Inwokacja albo Wezwanie. `rodzajModlitwy`: „inwokacja”, „blogoslawienstwo”
 * albo „przeklenstwo” (config.RODZAJE_MODLITW); budowanie bierze go z podfolderu content/wiara. `trudnosc`: 0 = równa
 * Poziomowi. `czasowy`: efekt Wezwania na jedną rundę (domyślnie do początku następnej tury rzucającego), a przy
 * Inwokacji efekt aury, jeśli jest; część z `rosnie` rośnie z Wzmocnieniami, które system liczy z sukcesów.
 */
export class ModlitwaData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...opisRzeczy(), rodzajModlitwy: tekst(), rodzajZaklecia: tekst(), wymagania: tekst(),
      poziom: liczba(1, { min: 0 }), trudnosc: liczba(0, { min: 0 }),
      // Inwokacja, która zmienia Wezwania w swojej Litanii (Inwokacja Bojowa, walka/wiara.mjs): Wezwania działają tylko
      // na rzucającego, nie prowokują Ataku Okazyjnego, a każde Wzmocnienie Inwokacji daje im darmowe Wzmocnienie.
      wezwaniaNaSiebie: new f.BooleanField({ initial: false }), wezwaniaBezOkazji: new f.BooleanField({ initial: false }),
      wzmacniaWezwania: new f.BooleanField({ initial: false }),
      czasowy: czasowy("modlitwa"), obszar: obszarZaklecia(), skutkiObszaru: skutkiObszaru()
    };
  }
}

/**
 * Litania (Wiara). `rodzajLitanii`: „uswiecenie” albo „klatwa” (z podfolderu content/wiara); `wezwania`: nazwy
 * Wezwań w kolejności ze strony; `opis`: tekst Doksologii; `czasowy`: efekt Doksologii. Trudność Doksologii jest
 * jedna dla wszystkich (config.MAGIA.wiara.trudnoscDoksologii).
 */
export class LitaniaData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...opisRzeczy(), rodzajLitanii: tekst(), poziom: liczba(1, { min: 0 }),
      wezwania: new f.ArrayField(new f.StringField({ required: true, blank: true })),
      czasowy: czasowy("litania"), obszar: obszarZaklecia(), skutkiObszaru: skutkiObszaru()
    };
  }
}

/**
 * Emanacja (Dzika Magia, docs/MAGIA-PROJEKT.md). `emocja`: klucz z config.EMOCJE (budowanie bierze go z podfolderu
 * content/dzika-magia); `wymaganaMoc`: przy emocji złożonej ile punktów Mocy każdej z dwóch emocji trzeba skupić
 * (przy podstawowej same zera, wymaga Mocy równej poziomowi). `przypisanyPoziom`: poziom, który postać przypisała
 * Emanacji (0 = jej własny); różnica z `poziom` to Wzmocnienia (rules/emocje.mjs). `czasowy`: efekt nakładany po
 * udanym Wyładowaniu, część z `rosnie` rośnie z Wzmocnieniami.
 */
export class EmanacjaData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...opisRzeczy(), emocja: tekst(), rodzajZaklecia: tekst(), wymagania: tekst(),
      wymaganaMoc: new f.SchemaField({
        gniew: liczba(0, { min: 0 }), smutek: liczba(0, { min: 0 }),
        strach: liczba(0, { min: 0 }), radosc: liczba(0, { min: 0 })
      }),
      poziom: liczba(1, { min: 0 }), przypisanyPoziom: liczba(0, { min: 0 }),
      // `razyZ: przesycenia`: część efektu z `rosnie` rośnie za każde Przesycenie, nie za Wzmocnienie (Żywa Woda).
      razyZ: tekst(),
      czasowy: czasowy("emanacja"), obszar: obszarZaklecia(), skutkiObszaru: skutkiObszaru()
    };
  }
}

/** Punkty Mocy czterech emocji podstawowych (Pieśń Barda: `skupia`, `zaWzmocnienie`). */
const punktyEmocji = () => new f.SchemaField({
  gniew: liczba(0, { min: 0 }), smutek: liczba(0, { min: 0 }), strach: liczba(0, { min: 0 }), radosc: liczba(0, { min: 0 })
});

/**
 * Pieśń Barda (Dzika Magia, docs/MAGIA-PROJEKT.md, „Bard”). `trudnosc`: Trudność testu Pieśni; `skupia`: ile Mocy
 * każdej emocji skupia udana Pieśń; `zaWzmocnienie`: ile Mocy dochodzi za każde Wzmocnienie (przebicie Trudności);
 * `czasowy`: efekt nakładany po udanej Pieśni, część z `rosnie` rośnie z Wzmocnieniami (rules/bard.mjs).
 */
export class PiesnData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...opisRzeczy(), wymagania: tekst(), trudnosc: liczba(1, { min: 0 }),
      skupia: punktyEmocji(), zaWzmocnienie: punktyEmocji(),
      czasowy: czasowy("piesn"), obszar: obszarZaklecia(), skutkiObszaru: skutkiObszaru()
    };
  }
}

/** Receptura alchemiczna (karta Roll20: sekcja Alchemia). `ilosc`: ile sztuk postać ma przy sobie. */
export class RecepturaData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...opisRzeczy(), cena: tekst(), rodzaj: tekst("mikstura"),
      poziom: liczba(1, { min: 0 }), zatrucie: liczba(0, { min: 0 }), ilosc: liczba(0, { min: 0 }), czasowy: czasowy(),
      // Ile gotowych sztuk leży w Plecaku, w Pasie Alchemika i w schowku; reszta jest pod ręką (rules/miejsca.mjs → podzialSztuk).
      wPlecaku: liczba(0, { min: 0 }), wPasie: liczba(0, { min: 0 }), wSchowku: liczba(0, { min: 0 }),
      // Skutki obszaru dla postaci, która w nim stoi, wchodzi albo z niego wychodzi (Pył, Oliwa).
      skutkiObszaru: skutkiObszaru(),
      // Dodatkowe Zdrowie przy Odpoczynku (Maść z Zakrzypu): pozycja do zaznaczenia w oknie testu (rules/odpoczynek.mjs).
      odpoczynek: liczba(0, { min: 0 }),
      // Wybuch Petardy w strefach 1, 2, 3 (rules/wybuch.mjs): jedna liczba na listę działa w każdej strefie.
      // `obrazenia`: obrażenia typu `typ`, `penetracja`: punkty Pancerza, które przebija, `razy`: ile razy rośnie
      // część efektu z „rosnie” (pole „Ile razy” przy „Nałóż”), `tury`: czas efektu z pola „czasowy” w strefie.
      wybuch: new f.SchemaField({
        obrazenia: new f.ArrayField(liczba(0, { min: 0 })), typ: tekst("fizyczne"), penetracja: liczba(0, { min: 0 }),
        razy: new f.ArrayField(liczba(0, { min: 0 })), tury: new f.ArrayField(liczba(0, { min: 0 }))
      })
    };
  }
}

/**
 * Okrzyk (karta Roll20: sekcja Okrzyki): test atrybutu z umiejętnością. `wymagane`: „za każde N sukcesów”,
 * `auto`: sukcesy automatyczne, `przeciw: "hart"`: test sporny, cel odpowiada Hartem. `przebicia`: w teście spornym
 * rosnąca część efektu liczy się z przebić celu (co `wymagane`), a nie z sukcesów. `koszt`: „” = akcja Okrzyku,
 * „reakcja” = reakcja Okrzyku. `zrodlo`: id atutu, który dodał okrzyk na kartę (postac/rozwoj.mjs), „” = dodany ręcznie.
 */
export class OkrzykData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...opisRzeczy(), atrybut: tekst("charyzma"), umiejetnosc: tekst("perswazja"),
      wymagane: liczba(3, { min: 0 }), auto: liczba(0, { min: 0 }), przeciw: tekst(""),
      przebicia: new f.BooleanField({ initial: false }), koszt: tekst(""), zrodlo: tekst(""), czasowy: czasowy("okrzyk")
    };
  }
}

/**
 * Akcja z listy akcji i reakcji (podstawowe akcje z zasad albo własna akcja postaci). `koszt` to tekst jak w ramce
 * zdolności („akcja Ruchu”, „reakcja”, „akcja lub reakcja Ataku”), `wywolanie` to klucz z config.WYWOLANIA albo „”.
 */
export class AkcjaData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return { ...opisRzeczy(), koszt: tekst("akcja"), wywolanie: tekst() };
  }
}

/**
 * Zdolność z archetypu albo typu jako osobny przedmiot. `zrodlo` to id archetypu albo typu na tej samej postaci,
 * a `poziom` to numer jego poziomu; obu pilnuje postac/rozwoj.mjs. Puste `zrodlo`: zdolność dodana osobno.
 * `warunek` i `sytuacja` działają jak w atucie: przełącznik na karcie włącza efekty z `zawsze: false` (rules/atuty.mjs).
 * `warunek` przychodzi z poziomu archetypu albo typu, a `sytuacja` to stan przełącznika tej postaci.
 */
export class ZdolnoscData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...opisRzeczy(), aktywna: new f.BooleanField({ initial: true }), efekty: efekty(), czasowy: czasowy(), skrypt: tekst(),
      warunek: tekst(), sytuacja: new f.BooleanField({ initial: false }),
      zrodlo: tekst(), poziom: liczba(0, { min: 0, max: 10 }),
      // Darmowe poziomy umiejętności podniesione przyciskiem „Podnieś” (Trening Bojowy, Wzrost Mocy; rules/rozwoj.mjs →
      // darmowePoziomy): pozycja nr i odpowiada i-temu efektowi `kosztRozwoju: darmowyPoziom`. Stan postaci, nie treść,
      // więc synchronizacja z poziomem go nie nadpisuje, a import treści go pomija.
      wybor: new f.ArrayField(new f.SchemaField({ umiejetnosc: tekst(), poziom: liczba(0, { min: 0 }) }))
    };
  }
}

/**
 * Efekt czasowy na postaci: działa jak atut, ale znika po `tury` turach (0 = do usunięcia ręcznie). Tury liczy
 * właściciel albo `uzywajacy` (uuid aktora, który nałożył efekt), zależnie od `koniec` (rules/efekty-czasowe.mjs, ktoOdlicza).
 * `klucz` to uuid przedmiotu, który go nałożył: to samo zaklęcie drugi raz odnawia efekt, zamiast go sumować.
 * `stany`: postać ma je, dopóki efekt działa (documents/actor.mjs); Krwawienia tu nie ma, bo liczy własne tury.
 */
export class EfektData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...opisRzeczy(), aktywna: new f.BooleanField({ initial: true }), efekty: efekty(),
      // `sila`: Siła Unieruchomienia tego źródła (0 = nieznana; rules/wyzwolenie.mjs), a przy Przerażeniu
      // i Szale Trudność Hartu (0 = zwykła). `sprawca`: uuid świata tego, kto nałożył stan (`uzywajacy` bywa kimś innym:
      // postacią, której tura odlicza efekt).
      // `bezPoziomu`: wpis nie dodaje poziomu do tego stanu z innych efektów, tylko go podtrzymuje (Pętanie na już
      // Unieruchomionym: rośnie Siła, nie poziom; rules/efekty-czasowe.mjs → sumaStanow).
      stany: new f.ArrayField(new f.SchemaField({ stan: tekst("oszolomienie"), poziom: liczba(1, { min: 1 }), sila: liczba(0, { min: 0 }),
        sprawca: tekst(), bezPoziomu: new f.BooleanField({ initial: false }) })),
      tury: liczba(1, { min: 0 }), swiezy: new f.BooleanField({ initial: false }), zrodlo: tekst(), klucz: tekst(),
      koniec: koniec(), uzywajacy: tekst(),
      // Do końca zaklęcia albo walki używającego (config.TRWANIE_EFEKTU) i stan, z którym efekt znika (rules/efekty-rodzaje.mjs).
      trwaDo: trwaDo(), trwaZeStanem: tekst(),
      // Jednorazowy znacznik (rules/znaczniki.mjs): „uzycie”, „test” albo „obrona”; „” = zwykły efekt.
      jednorazowy: tekst(),
      // Preparat alchemiczny nałożony atutem (config.PREPARATY_ATUTOW, walka/preparaty.mjs): skrypt atutu, nazwa
      // i opis receptury (sam tekst) oraz id receptury na postaci (jej efekt nakładany).
      preparat: new f.SchemaField({ skrypt: tekst(), zrodlo: tekst(), nazwa: tekst(), opis: tekst(), receptura: tekst() }),
      // Skrypty z pola `czasowy.skrypty` źródła (config.SKRYPTY_ATUTOW): działają jak skrypty atutu, dopóki trwa efekt.
      skrypty: new f.ArrayField(tekst())
    };
  }
}

/**
 * Test ciągły (zasady, „Test Ciągły”; rules/ciagly.mjs): `test` to klucz testu jak w walka/spor.mjs → kluczTestu
 * („u:wiedza”, „a:sila”), `cel` to sukcesy potrzebne do końca, `suma` to sukcesy zebrane dotąd, `proby` to liczba prób,
 * a `okres` to czas jednej próby jako tekst („1 dzień”). Ramka „Testy ciągłe” na zakładce Postać; bestie jej nie mają.
 */
export class CiaglyData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...opisRzeczy(), test: tekst("u:wiedza"), cel: liczba(10, { min: 1 }), suma: liczba(0, { min: 0 }),
      proby: liczba(0, { min: 0 }), okres: tekst("")
    };
  }
}

/**
 * Zdolność wpisana w poziom archetypu, typu albo drogi: nazwa, opis (HTML), efekty, efekt nakładany na cel, skrypt
 * (klucz z config.SKRYPTY_ATUTOW, „” = bez skryptu; rules/skrypty.mjs), warunek (nazwa sytuacji przełącznika na karcie)
 * i przedmioty: nazwy formuł, modlitw, słów, Emanacji, Pieśni albo zaklęć, które postać dostaje z kompendiów po
 * osiągnięciu poziomu (postac/rozwoj.mjs → uzgodnijPrzedmiotyPoziomow).
 */
const zdolnosc = () => ({ nazwa: tekst(), opis: tekst(), efekty: efekty(), czasowy: czasowy(), skrypt: tekst(), warunek: tekst(),
  przedmioty: new f.ArrayField(new f.StringField({ required: true, blank: false })) });

// Puste poziomy bierze ze schematu: ręczna lista pól psuła własny archetyp i typ po dodaniu pola do `czasowy`.
const poziomy = () => {
  const poziom = new f.SchemaField(zdolnosc());
  return new f.ArrayField(poziom, { initial: () => Array.from({ length: 10 }, () => poziom.getInitialValue({})) });
};

/**
 * Archetyp (Alchemik, Mag…): 10 poziomów, w każdym zdolność. Poziom na aktorze bierze się z typu tego archetypu.
 * Archetyp i typ same nic nie liczą: zdolność z osiągniętego poziomu wpada na kartę jako osobny przedmiot.
 */
export class ArchetypData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return { ...opisRzeczy(), wymagania: tekst(), poziomy: poziomy() };
  }
}

/**
 * Typ archetypu (Wolni Magowie, Mazari…): poziom (wspólny z archetypem), 10 poziomów zdolności
 * i opcjonalne drogi (Mazari), których poziomy zastępują poziomy „Droga Mazari”.
 */
export class TypData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...opisRzeczy(), archetyp: tekst(), wymagania: tekst(),
      poziom: liczba(1, { min: 1, max: 10 }),
      poziomy: poziomy(),
      droga: tekst(),
      drogi: new f.ArrayField(new f.SchemaField({
        nazwa: tekst(), opis: tekst(),
        poziomy: new f.ArrayField(new f.SchemaField({ poziom: liczba(1, { min: 1, max: 10 }), ...zdolnosc() }))
      }))
    };
  }
}

/** Cecha plemienna: nazwa i opis (HTML). */
const cechaPlemienia = () => new f.SchemaField({ nazwa: tekst(), opis: tekst() });

/** Opcja wyboru plemienia (pochodzenie Rzeczniaków): jak cecha plemienna, a do tego efekty wybranej cechy na postaci. */
const opcjaWyboru = () => new f.SchemaField({ nazwa: tekst(), opis: tekst(), efekty: efekty() });

/**
 * Plemię: języki, umiejętności startowe, premie do zaznaczenia w oknie testu i stałe premie (`efekty`).
 * `cechy` i wybrana opcja z każdego wpisu `wybory` trafiają na postać jako cechy plemienne (opcja razem ze swoimi
 * `efekty`: działają tylko u postaci, która ją wybrała), `ekwipunek` i wybrana
 * opcja z `wyborEkwipunku` jako przedmioty z kompendiów (po nazwie). `gdy`: cecha, którą trzeba najpierw wybrać.
 * `recepturyPoziom` > 0: postać zna wszystkie receptury tego poziomu.
 */
export class PlemieData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...opisRzeczy(), jezyki: tekst(),
      umiejetnosci: umiejetnosciStartowe(),
      premie: new f.ArrayField(new f.SchemaField({ umiejetnosc: tekst("atletyka"), nazwa: tekst(), wartosc: liczba(1) })),
      efekty: efekty(),
      cechy: new f.ArrayField(cechaPlemienia()),
      wybory: new f.ArrayField(new f.SchemaField({ nazwa: tekst(), opis: tekst(), opcje: new f.ArrayField(opcjaWyboru()) })),
      ekwipunek: new f.ArrayField(new f.StringField({ required: true, blank: true, initial: "" })),
      wyborEkwipunku: new f.ArrayField(new f.SchemaField({
        nazwa: tekst(), gdy: tekst(), opcje: new f.ArrayField(new f.StringField({ required: true, blank: false }))
      })),
      recepturyPoziom: liczba(0, { min: 0 })
    };
  }
}

/**
 * Stan (Kmieć, Mieszczanin, Szlachta): koszt w PD, startowa sakiewka, limit wydatków, ekwipunek z kompendiów
 * i umiejętności startowe. `wyborPoziom` > 0: gracz wybiera jeszcze jedną umiejętność na tym poziomie spośród
 * `wyborUmiejetnosci` (pusta lista = dowolna). Wybrana dopisuje się do `umiejetnosci` stanu na karcie postaci.
 */
export class StanData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...opisRzeczy(), koszt: liczba(0, { min: 0 }),
      gryfy: liczba(0, { min: 0 }), grosze: liczba(0, { min: 0 }), limitGryfow: liczba(0, { min: 0 }),
      umiejetnosci: umiejetnosciStartowe(), wyborPoziom: liczba(0, { min: 0 }),
      wyborUmiejetnosci: new f.ArrayField(new f.StringField({ required: true, blank: false })),
      ekwipunek: new f.ArrayField(new f.StringField({ required: true, blank: true, initial: "" })),
      atuty: nazwyRzeczy()                      // darmowe atuty (rules/darmowe.mjs); pusty atut pyta o wariant
    };
  }
}
