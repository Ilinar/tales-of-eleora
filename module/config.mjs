/**
 * Stałe systemu Tales of Eleora. Jedno miejsce na listy atrybutów, umiejętności, stanów i rodzajów broni.
 * Plik nie korzysta z globali Foundry, więc używają go też testy w Node.
 * Etykiety są kluczami z lang/pl.json.
 */

export const SYSTEM_ID = "tales-of-eleora";
/** Moduł z treścią zasad (kompendia atutów, archetypów, ekwipunku, bestiariusza…). */
export const CORE_ID = "tales-of-eleora-core";

/** Pula obrony przytomnej postaci nigdy nie spada poniżej tylu kości, niezależnie od modyfikatorów i stanów. */
export const MIN_KOSCI_OBRONY = 2;

/** Atrybuty w kolejności z karty Roll20. `grupa` decyduje, który modyfikator (Fizyczny/Psychiczny) dochodzi do puli. */
export const ATRYBUTY = {
  sila:      { etykieta: "EL.Atrybut.sila",      grupa: "fizyczny" },
  zrecznosc: { etykieta: "EL.Atrybut.zrecznosc", grupa: "fizyczny" },
  krzepa:    { etykieta: "EL.Atrybut.krzepa",    grupa: "fizyczny" },
  wola:      { etykieta: "EL.Atrybut.wola",      grupa: "psychiczny" },
  charyzma:  { etykieta: "EL.Atrybut.charyzma",  grupa: "psychiczny" },
  intuicja:  { etykieta: "EL.Atrybut.intuicja",  grupa: "psychiczny" },
  intelekt:  { etykieta: "EL.Atrybut.intelekt",  grupa: "psychiczny" }
};

/**
 * 25 umiejętności jak na karcie Roll20 (z Obrządkami pod Charyzmą).
 * Zmiana tej listy = zmiana danych postaci (pola w module/data/actor.mjs budują się z niej automatycznie).
 */
export const UMIEJETNOSCI = {
  atletyka:     { atrybut: "sila",      etykieta: "EL.Umiejetnosc.atletyka" },
  bronCiezka:   { atrybut: "sila",      etykieta: "EL.Umiejetnosc.bronCiezka" },
  walkaWrecz:   { atrybut: "sila",      etykieta: "EL.Umiejetnosc.walkaWrecz" },
  akrobatyka:   { atrybut: "zrecznosc", etykieta: "EL.Umiejetnosc.akrobatyka" },
  kradziez:     { atrybut: "zrecznosc", etykieta: "EL.Umiejetnosc.kradziez" },
  ukrywanie:    { atrybut: "zrecznosc", etykieta: "EL.Umiejetnosc.ukrywanie" },
  bronLekka:    { atrybut: "zrecznosc", etykieta: "EL.Umiejetnosc.bronLekka" },
  bieganie:     { atrybut: "krzepa",    etykieta: "EL.Umiejetnosc.bieganie" },
  plywanie:     { atrybut: "krzepa",    etykieta: "EL.Umiejetnosc.plywanie" },
  sterowanie:   { atrybut: "krzepa",    etykieta: "EL.Umiejetnosc.sterowanie" },
  perswazja:    { atrybut: "charyzma",  etykieta: "EL.Umiejetnosc.perswazja" },
  obrzadki:     { atrybut: "charyzma",  etykieta: "EL.Umiejetnosc.obrzadki" },
  blef:         { atrybut: "charyzma",  etykieta: "EL.Umiejetnosc.blef" },
  zastraszanie: { atrybut: "charyzma",  etykieta: "EL.Umiejetnosc.zastraszanie" },
  handel:       { atrybut: "charyzma",  etykieta: "EL.Umiejetnosc.handel" },
  empatia:      { atrybut: "intuicja",  etykieta: "EL.Umiejetnosc.empatia" },
  percepcja:    { atrybut: "intuicja",  etykieta: "EL.Umiejetnosc.percepcja" },
  wystepy:      { atrybut: "intuicja",  etykieta: "EL.Umiejetnosc.wystepy" },
  zwierzeta:    { atrybut: "intuicja",  etykieta: "EL.Umiejetnosc.zwierzeta" },
  alchemia:     { atrybut: "intelekt",  etykieta: "EL.Umiejetnosc.alchemia" },
  etykieta:     { atrybut: "intelekt",  etykieta: "EL.Umiejetnosc.etykieta" },
  wiedza:       { atrybut: "intelekt",  etykieta: "EL.Umiejetnosc.wiedza" },
  arkana:       { atrybut: "intelekt",  etykieta: "EL.Umiejetnosc.arkana" },
  medycyna:     { atrybut: "intelekt",  etykieta: "EL.Umiejetnosc.medycyna" },
  natura:       { atrybut: "intelekt",  etykieta: "EL.Umiejetnosc.natura" }
};

/** Umiejętności, którymi można atakować (wybór w broni). */
export const UMIEJETNOSCI_BOJOWE = ["bronLekka", "bronCiezka", "walkaWrecz"];

/** Typy obrażeń jak na karcie Roll20. */
export const TYPY_OBRAZEN = {
  fizyczne:   "EL.Obrazenia.fizyczne",
  obuchowe:   "EL.Obrazenia.obuchowe",
  podpalenie: "EL.Obrazenia.podpalenie",
  krwawienie: "EL.Obrazenia.krwawienie",
  zatrucie:   "EL.Obrazenia.zatrucie"
};

/**
 * Rodzaje leczenia w efekcie nakładanym (rules/efekty-rodzaje.mjs → zastosujLeczenie): `magiczne` dolicza się do
 * Magicznego Leczenia i nie leczy ponad jego limit; `tylko: "obuchowe"` leczy same Obrażenia Ogłuszające (na karcie:
 * Obuchowe), bez niego najpierw Fizyczne; `zatrucie` zmniejsza Zatrucie. `leczenie` (magia) liczy dawna funkcja
 * rules/magia.mjs → leczenieMagiczne. Mikstury nie są magią, więc leczą bez limitu Magicznego Leczenia.
 */
export const LECZENIA = {
  leczenie:                    { magiczne: true },
  leczenieOgluszajacych:       { magiczne: true, tylko: "obuchowe" },
  leczenieZwykle:              {},
  leczenieZwykleOgluszajacych: { tylko: "obuchowe" },
  odtrucie:                    { zatrucie: true },
  // Nie leczenie, tylko utrata punktów Koncentracji celu (Niepojęty Majestacie): spadają jak przy Inkantacji
  // (system.magia.koncentracjaMod), więc wracają z końcem albo Zerwaniem jego zaklęcia; Koncentracja nie spada poniżej 0.
  utrataKoncentracji:          { koncentracja: true }
};

/** Typy obrażeń w efekcie nakładanym (pole `czasowy.obrazenia`): typy z TYPY_OBRAZEN i rodzaje leczenia z LECZENIA. */
export const TYPY_OBRAZEN_NAKLADANYCH = [...Object.keys(TYPY_OBRAZEN), ...Object.keys(LECZENIA)];

/**
 * Zdejmowanie w efekcie nakładanym (pole `czasowy.zdejmij`, rules/efekty-rodzaje.mjs → planZdejmowania): oprócz stanu
 * z STANY pozycja może mieć jeden z tych kluczy. `wybor`: klikający „Nałóż” wybiera z Przypadłości celu (wszystkich
 * albo negatywnych), `poziom` mówi ile; `efekty`: zdejmuje efekty receptur tego rodzaju (Napar ze Słonego Czystka).
 */
export const ZDEJMOWANIE = {
  wybrany:   { wybor: "wszystkie" },
  negatywny: { wybor: "negatywne" },
  mikstury:  { efekty: "mikstura" }
};

/** Przypadłości, które pomagają postaci: wybór negatywnej Przypadłości ich nie pokazuje. */
export const STANY_POZYTYWNE = ["inspiracja"];

/**
 * Stany, których wybór negatywnej Przypadłości (`zdejmij: negatywny`) i podniesienie posiadanych (`podnies: posiadane`)
 * nie biorą: Przypadłości pomocne, Szał (postać zwykle wybiera go sama i daje premię) oraz Flankowanie i Osaczenie
 * (wynikają z ustawienia na mapie). Odporność „negatywne” liczy tylko STANY_POZYTYWNE.
 */
export const STANY_POZA_NEGATYWNYMI = [...STANY_POZYTYWNE, "szal", "flankowanie", "osaczenie"];

/**
 * Jak długo trwa efekt nakładany oprócz tur (pole `trwaDo`; rules/efekty-rodzaje.mjs → trwanieEfektu): `zaklecie` do
 * końca zaklęcia tego, kto użył (zerwanie, Zamknięcie, Doksologia), `walka` do końca walki. Gdy w chwili „Nałóż”
 * zaklęcie albo walka nie trwa, efekt liczy zwykłe tury.
 */
export const TRWANIE_EFEKTU = ["", "zaklecie", "walka"];

/**
 * Cele efektu `poziomAtrybutu` i `atrybutRowny`, które wybiera klikający „Nałóż” (rules/efekty-rodzaje.mjs →
 * zastosujWyborAtrybutow): `jeden` — jeden atrybut z listy dla całej wartości (Łaska, Zerwanie Barier), `liczby` —
 * liczba przy każdym atrybucie z listy (Wzmocniona Przemiana: poziomy z Wzmocnień; Kształt Bestii: atrybuty bestii).
 */
const FIZYCZNE = Object.keys(ATRYBUTY).filter(k => ATRYBUTY[k].grupa === "fizyczny");
export const WYBORY_ATRYBUTU = {
  wybrany:         { tryb: "jeden", atrybuty: Object.keys(ATRYBUTY) },
  wybranyFizyczny: { tryb: "jeden", atrybuty: FIZYCZNE },
  fizyczneLiczby:  { tryb: "liczby", atrybuty: FIZYCZNE }
};
/** Rodzaje efektu, w których cel może być wyborem z WYBORY_ATRYBUTU (`pula`: kości do testów z wybranym atrybutem). */
export const RODZAJE_Z_WYBOREM = ["poziomAtrybutu", "atrybutRowny", "pula"];

/**
 * Odporność na stan (efekt `odpornoscNaStan`, rules/efekty-rodzaje.mjs → odpornoscNaStan): oprócz stanu z STANY cel
 * `negatywne` chroni przed każdą Przypadłością spoza STANY_POZYTYWNE (Litania Lotu Raroga).
 */
export const ODPORNOSCI_ZBIORCZE = ["negatywne"];

/**
 * Rodzaje (cechy) broni z karty Roll20. Pola liczbowe są używane przez automatykę:
 * - penetracja: punkty Pancerza ignorowane przy obrażeniach Fizycznych,
 * - stan + prog + poziom: po trafieniu za co najmniej `prog` obrażeń karta proponuje nałożenie `poziom` poziomów stanu
 *   (broń i atuty mogą to zmienić: pole „poziomStanu”, efekt atutu „bron”),
 * - bezParowania: obrońca nie może Parować,
 * - koscAtaku: domyślna premia/kara do puli ataku (do odznaczenia w oknie ataku).
 */
export const RODZAJE_BRONI = {
  drzewcowa:      { etykieta: "EL.Rodzaj.drzewcowa" },
  dwureczna:      { etykieta: "EL.Rodzaj.dwureczna" },
  dystansowa:     { etykieta: "EL.Rodzaj.dystansowa" },
  kawaleryjska:   { etykieta: "EL.Rodzaj.kawaleryjska" },
  kolna:          { etykieta: "EL.Rodzaj.kolna", penetracja: 1 },
  krotka:         { etykieta: "EL.Rodzaj.krotka" },
  miotana:        { etykieta: "EL.Rodzaj.miotana" },
  obuchowa:       { etykieta: "EL.Rodzaj.obuchowa", stan: "oszolomienie", prog: 4, poziom: 1 },
  palna:          { etykieta: "EL.Rodzaj.palna", penetracja: 2, zaciecie: 3 },
  poltorareczna:  { etykieta: "EL.Rodzaj.poltorareczna" },
  rzemieniowa:    { etykieta: "EL.Rodzaj.rzemieniowa", bezParowania: true },
  sieczna:        { etykieta: "EL.Rodzaj.sieczna", stan: "krwawienie", prog: 4, poziom: 1 },
  szermiercza:    { etykieta: "EL.Rodzaj.szermiercza" },
  uniwersalna:    { etykieta: "EL.Rodzaj.uniwersalna" }
};

/**
 * Przypadłości (stany) z karty Roll20. `max` > 1 oznacza stan z poziomami.
 * `kosci`: kara/premia do puli za poziom, `zakres`: do jakich testów (wszystkie, fizyczne, psychiczne, atak, obrona,
 * percepcja). Opisy są w lang/pl.json (EL.Stan.<id>.opis).
 * `koniec`: jak kończy się stan nałożony bez własnego czasu (odpowiedzi graczy, gracze 9, docs/ODPOWIEDZI-GRACZY.md):
 * „wyzwolenie” = trwa do Wyzwolenia, także gdy sprawca zginie; „wlasny” = opis stanu podaje, kiedy znika (test, atak,
 * akcja, tury Krwawienia). Bez pola: trwa, dopóki postać go nie usunie (rules/koniec-stanu.mjs).
 * `zuzywa`: test zdejmuje jeden znacznik. `znikaPoTurze`: niewykorzystane znaczniki znikają na końcu tury postaci
 * (documents/actor.mjs → zdejmijZnacznikiPoTurze). `wyzwolenie`: Trudność testu Hartu, który kończy stan.
 * `odpornosc`: stany, które nie wchodzą na postać, dopóki ma ten stan (actor.zrodlaOdpornosci).
 */
export const STANY = {
  // Flankowanie (Omamienie): każdy atak na postać liczy się jak z Pełnej Flanki (walka/atak.mjs).
  flankowanie:     { max: 1, ikona: "icons/svg/combat.svg" },
  inspiracja:      { max: 3, ikona: "icons/svg/sun.svg", koniec: "wlasny", znikaPoTurze: true, kosci: [{ zakres: "wszystkie", wartosc: 1, zuzywa: true }] },
  krwawienie:      { max: 3, ikona: "icons/svg/blood.svg", koniec: "wlasny" },
  nieprzytomnosc:  { max: 1, ikona: "icons/svg/unconscious.svg" },
  odsloniecie:     { max: 3, ikona: "icons/svg/target.svg", koniec: "wlasny" },
  osaczenie:       { max: 1, ikona: "icons/svg/net.svg", kosci: [{ zakres: "obrona", wartosc: -2 }] },
  oslabienie:      { max: 3, ikona: "icons/svg/degen.svg", koniec: "wlasny", znikaPoTurze: true, kosci: [{ zakres: "wszystkie", wartosc: -1, zuzywa: true }] },
  oszolomienie:    { max: 1, ikona: "icons/svg/daze.svg" },
  oslepienie:      { max: 1, ikona: "icons/svg/blind.svg" },
  paraliz:         { max: 1, ikona: "icons/svg/paralysis.svg" },
  podpalenie:      { max: 99, ikona: "icons/svg/fire.svg", koniec: "wlasny" },
  powalenie:       { max: 1, ikona: "icons/svg/falling.svg", koniec: "wlasny", kosci: [{ zakres: "fizyczne", wartosc: -2 }, { zakres: "obrona", wartosc: -2 }] },
  przerazenie:     { max: 1, ikona: "icons/svg/terror.svg", koniec: "wyzwolenie", wyzwolenie: 2 },
  rozkojarzenie:   { max: 1, ikona: "icons/svg/stoned.svg", kosci: [{ zakres: "psychiczne", wartosc: -2 }] },
  rozproszenie:    { max: 1, ikona: "icons/svg/sleep.svg", koniec: "wlasny" },
  szal:            { max: 1, ikona: "icons/svg/explosion.svg", koniec: "wyzwolenie", wyzwolenie: 3, kosci: [{ zakres: "atak", wartosc: 2 }], odpornosc: ["przerazenie"] },
  unieruchomienie: { max: 3, ikona: "icons/svg/trap.svg", koniec: "wyzwolenie", kosci: [{ zakres: "fizyczne", wartosc: -1 }, { zakres: "obrona", wartosc: -1 }] },
  uraza:           { max: 1, ikona: "icons/svg/hazard.svg" },
  zaskoczenie:     { max: 1, ikona: "icons/svg/mystery-man.svg" },
  zmrozenie:       { max: 3, ikona: "icons/svg/frozen.svg", koniec: "wlasny", kosci: [{ zakres: "obrona", wartosc: -1 }] },
  zmeczenie:       { max: 5, ikona: "icons/svg/downgrade.svg", kosci: [{ zakres: "wszystkie", wartosc: -1 }] }
};

/**
 * Skąd Siła Unieruchomienia (pole `silaUnieruchomienia` efektu „stan” i stanu w efekcie nakładanym): „przebicia” =
 * Przebicia ataku (Przyszpilenie: „Siłą Unieruchomienia są twoje Przebicia”), „opis” = podaje ją opis źródła (Chwyt:
 * siła zaklęcia). Puste: źródło jej nie podaje, więc to Siła unieruchamiającego (odpowiedzi graczy, gracze 9,
 * docs/ODPOWIEDZI-GRACZY.md).
 */
export const SILA_UNIERUCHOMIENIA = ["przebicia", "opis"];

/**
 * Stałe modyfikatory rzutów z zasad, które postać może zmienić na zakładce „Ustawienia” (system.modDomyslne).
 * `grupa`: ramka na karcie. Kary i premie stanów zależne od poziomu są w STANY (`kosci`) i mają osobne pola.
 */
export const MODYFIKATORY_DOMYSLNE = {
  ciemnosc:         { grupa: "okolicznosci", wartosc: -2, etykieta: "EL.ModDomyslne.ciemnosc" },
  przeszkoda:       { grupa: "okolicznosci", wartosc: -3, etykieta: "EL.Walka.przeszkoda" },
  plaz:             { grupa: "okolicznosci", wartosc: -3, etykieta: "EL.Walka.plaz" },
  dystans:          { grupa: "okolicznosci", wartosc: -1, etykieta: "EL.ModDomyslne.dystans" },
  celowanie:        { grupa: "okolicznosci", wartosc: 1,  etykieta: "EL.ModDomyslne.celowanie" },
  precyzja:         { grupa: "okolicznosci", wartosc: 1,  etykieta: "EL.ModDomyslne.precyzja" },
  drugaBronCiezka:  { grupa: "bron", wartosc: -3, etykieta: "EL.ModDomyslne.drugaBronCiezka" },
  drugaBronLekka:   { grupa: "bron", wartosc: -2, etykieta: "EL.ModDomyslne.drugaBronLekka" },
  drugaBronKrotka:  { grupa: "bron", wartosc: -1, etykieta: "EL.ModDomyslne.drugaBronKrotka" },
  improwizowana:    { grupa: "bron", wartosc: -2, etykieta: "EL.Walka.improwizowana" },
  szermiercza:      { grupa: "bron", wartosc: 2,  etykieta: "EL.Rodzaj.szermiercza" },
  kawaleryjska:     { grupa: "bron", wartosc: -5, etykieta: "EL.Walka.pieszo" },
  drzewcowa:        { grupa: "bron", wartosc: -2, etykieta: "EL.Walka.sasiedniePole" },
  poltorareczna:    { grupa: "bron", wartosc: 1,  etykieta: "EL.ModDomyslne.poltorareczna" },
  uraza:            { grupa: "stany", wartosc: -2, etykieta: "EL.Walka.uraza" }
};

/** Tabela trafionej części ciała (k6). */
export const CZESCI_CIALA = {
  1: "EL.Cialo.glowa", 2: "EL.Cialo.tulow", 3: "EL.Cialo.prawaReka",
  4: "EL.Cialo.lewaReka", 5: "EL.Cialo.prawaNoga", 6: "EL.Cialo.lewaNoga"
};

/** Grupa tabeli ran dla wyniku k6 trafionej części ciała (ręce i nogi mają wspólną tabelę). */
export const GRUPY_CIALA = { 1: "glowa", 2: "tulow", 3: "rece", 4: "rece", 5: "nogi", 6: "nogi" };

/** Sposoby naliczania Zdrowia z karty Roll20 (do Krzepy² dochodzi baza). */
export const SPOSOBY_ZDROWIA = {
  czlowiek:     "EL.Zdrowie.sposob.czlowiek",
  bestia:       "EL.Zdrowie.sposob.bestia",
  czlowiekSowa: "EL.Zdrowie.sposob.czlowiekSowa",
  bestiaSowa:   "EL.Zdrowie.sposob.bestiaSowa"
};

/**
 * Statystyki z własnym rzutem (karta Roll20: „Wyzwolenie” i Bieg). `grupa` wybiera modyfikator i stany
 * (fizyczne/psychiczne), `reakcja`: rzut zużywa Reakcję, `akcja`: Akcję. Bieg to test Krzepy z Bieganiem + modyfikator Biegu.
 */
export const STATYSTYKI_TESTU = {
  hart:     { etykieta: "EL.Hart.nazwa",     grupa: "psychiczny" },
  zwinnosc: { etykieta: "EL.Zwinnosc.nazwa", grupa: "fizyczny" },
  odskok:   { etykieta: "EL.Odskok.nazwa",   grupa: "fizyczny", reakcja: true },
  bieg:     { etykieta: "EL.Bieg.nazwa",     grupa: "fizyczny", akcja: true }
};

/** Umiejętności dodawane do Mocy (lista „Umiejętność dodawana do mocy magicznej” z Roll20). */
export const UMIEJETNOSCI_MAGII = ["arkana", "obrzadki", "empatia", "wystepy", "alchemia"];

/**
 * Grupy umiejętności do wyboru przy darmowym poziomie (efekt `kosztRozwoju: darmowyPoziom` z polem `umiejetnosc`):
 * `bojowa` (Trening Bojowy) i `charyzma` (Wzrost Mocy Herolda: umiejętności Charyzmy bez umiejętności Magii).
 */
export const GRUPY_DARMOWEGO_POZIOMU = {
  bojowa: ["alchemia", "bronCiezka", "bronLekka", "walkaWrecz"],
  charyzma: Object.keys(UMIEJETNOSCI).filter(k => UMIEJETNOSCI[k].atrybut === "charyzma" && !UMIEJETNOSCI_MAGII.includes(k))
};

/**
 * Rodzaje receptur alchemicznych (lista „Typ receptury” z Roll20). `folder`: podfolder w content/receptury
 * i nazwa folderu w kompendium „Receptury”.
 */
export const RODZAJE_RECEPTUR = {
  mikstura: { etykieta: "EL.Receptura.rodzaj.mikstura", folder: "mikstury", nazwaFolderu: "Mikstury", ikona: "icons/consumables/potions/potion-tube-corked-red.webp" },
  masc:     { etykieta: "EL.Receptura.rodzaj.masc",     folder: "masci",    nazwaFolderu: "Maści", ikona: "icons/consumables/potions/potion-jar-corked-green.webp" },
  oliwa:    { etykieta: "EL.Receptura.rodzaj.oliwa",    folder: "oliwy",    nazwaFolderu: "Oliwy", ikona: "icons/consumables/potions/bottle-round-corked-yellow.webp" },
  trucizna: { etykieta: "EL.Receptura.rodzaj.trucizna", folder: "trucizny", nazwaFolderu: "Trucizny", ikona: "icons/consumables/potions/bottle-conical-corked-labeled-skull-poison-green.webp" },
  pyl:      { etykieta: "EL.Receptura.rodzaj.pyl",      folder: "pyly",     nazwaFolderu: "Pyły", ikona: "icons/commodities/materials/bowl-powder-grey.webp" },
  zastrzyk: { etykieta: "EL.Receptura.rodzaj.zastrzyk", folder: "zastrzyki", nazwaFolderu: "Zastrzyki" },
  petarda:  { etykieta: "EL.Receptura.rodzaj.petarda",  folder: "petardy",  nazwaFolderu: "Petardy", ikona: "icons/weapons/thrown/bomb-fuse-brown.webp" },
  raca:     { etykieta: "EL.Receptura.rodzaj.raca",     folder: "race",     nazwaFolderu: "Race" },
  inne:     { etykieta: "EL.Receptura.rodzaj.inne",     folder: "inne",     nazwaFolderu: "Inne" }
};

/** Skąd „+” na karcie bierze listę do wyboru: typ przedmiotu → kompendium i pola `system` potrzebne na liście. */
export const KOMPENDIA_DO_WYBORU = {
  bron:      { pack: "bron",       pola: ["cena"] },
  pancerz:   { pack: "pancerze",   pola: ["cena"] },
  tarcza:    { pack: "pancerze",   pola: ["cena"] },
  przedmiot: { pack: "przedmioty", pola: ["cena"] },
  cecha:     { pack: "atuty",      pola: ["rodzaj", "koszt", "warianty"] },
  zaklecie:  { pack: "zaklecia",   pola: ["typMagii", "poziom"] },
  slowo:     { pack: "arkana",     pola: ["grupa", "poziom"] },
  formula:   { pack: "arkana",     pola: ["budowa"] },
  // `poleRodzaju`: pole, po którym „+” z `data-rodzaj` zawęża listę (Inwokacje, Błogosławieństwa, Przekleństwa).
  modlitwa:  { pack: "wiara",      pola: ["rodzajModlitwy", "poziom"], poleRodzaju: "rodzajModlitwy" },
  litania:   { pack: "wiara",      pola: ["rodzajLitanii", "poziom"] },
  emanacja:  { pack: "dzika-magia", pola: ["emocja", "poziom"] },
  piesn:     { pack: "dzika-magia", pola: ["trudnosc"] },
  receptura: { pack: "receptury",  pola: ["rodzaj", "poziom"] },
  okrzyk:    { pack: "okrzyki",    pola: ["umiejetnosc"] },
  typ:       { pack: "archetypy",  pola: ["archetyp"] }
};

/** Ikony nowych przedmiotów tworzonych z karty (pliki z rdzenia Foundry). */
export const IKONY_PRZEDMIOTOW = {
  plemie: "icons/environment/people/group.webp",
  stan: "icons/commodities/treasure/crown-gold-satin-gems-red.webp",
  archetyp: "icons/sundries/flags/banner-standard-blue.webp",
  typ: "icons/commodities/treasure/medal-ribbon-gold-blue.webp",
  zaklecie: "icons/magic/symbols/rune-sigil-green-purple.webp",
  slowo: "icons/svg/sun.svg",
  formula: "icons/svg/book.svg",
  modlitwa: "icons/svg/angel.svg",
  litania: "icons/svg/holy-shield.svg",
  emanacja: "icons/svg/fire.svg",
  piesn: "icons/svg/sound.svg",
  okrzyk: "icons/magic/sonic/scream-wail-shout-teal.webp",
  receptura: "icons/consumables/potions/bottle-bulb-corked-green.webp",
  akcja: "icons/svg/clockwork.svg",
  zdolnosc: "icons/svg/upgrade.svg",
  efekt: "icons/svg/aura.svg",
  ciagly: "icons/sundries/misc/hourglass-wood.webp"
};

/**
 * Wbudowane działania, które może uruchomić akcja z listy (pole „wywolanie” akcji z content/akcje/).
 * Bez wywołania akcja tylko zużywa Akcję albo Reakcję i pokazuje opis w czacie.
 */
export const WYWOLANIA = {
  atak: "EL.Zdolnosc.wywolanie.atak",
  przygotowanie: "EL.Zdolnosc.wywolanie.przygotowanie",
  zaslona: "EL.Zdolnosc.wywolanie.zaslona",
  zaslonaPrzeciw: "EL.Zdolnosc.wywolanie.zaslonaPrzeciw",
  celowanie: "EL.Zdolnosc.wywolanie.celowanie",
  oznaczenie: "EL.Zdolnosc.wywolanie.oznaczenie",
  unik: "EL.Zdolnosc.wywolanie.unik",
  parowanie: "EL.Zdolnosc.wywolanie.parowanie",
  odskok: "EL.Zdolnosc.wywolanie.odskok",
  bieg: "EL.Zdolnosc.wywolanie.bieg",
  przeladowanie: "EL.Zdolnosc.wywolanie.przeladowanie",
  wyzwolenie: "EL.Zdolnosc.wywolanie.wyzwolenie",
  magiczneGesty: "EL.Zdolnosc.wywolanie.magiczneGesty",
  precyzja: "EL.Zdolnosc.wywolanie.precyzja",
  poteznyAtak: "EL.Zdolnosc.wywolanie.poteznyAtak",
  zamach: "EL.Zdolnosc.wywolanie.zamach",
  brudneSztuczki: "EL.Zdolnosc.wywolanie.brudneSztuczki",
  pelneCelowanie: "EL.Zdolnosc.wywolanie.pelneCelowanie",
  oznaczenieWszystkich: "EL.Zdolnosc.wywolanie.oznaczenieWszystkich",
  szal: "EL.Zdolnosc.wywolanie.szal",
  leczenie: "EL.Zdolnosc.wywolanie.leczenie",
  brawura: "EL.Zdolnosc.wywolanie.brawura",
  okrzyk: "EL.Zdolnosc.wywolanie.okrzyk",
  uzyciePreparatu: "EL.Zdolnosc.wywolanie.uzyciePreparatu",
  ofiarowanie: "EL.Zdolnosc.wywolanie.ofiarowanie",
  atakZaReakcje: "EL.Zdolnosc.wywolanie.atakZaReakcje",
  pogon: "EL.Zdolnosc.wywolanie.pogon",
  taranowanie: "EL.Zdolnosc.wywolanie.taranowanie",
  akcjaZaReakcje: "EL.Zdolnosc.wywolanie.akcjaZaReakcje",
  oddanieInicjatywy: "EL.Zdolnosc.wywolanie.oddanieInicjatywy",
  // Dobycie: okno wyboru broni i tarcz do ręki (walka/zdarzenia-akcji.mjs).
  dobycie: "EL.Zdolnosc.wywolanie.dobycie",
  jakUnik: "EL.Zdolnosc.wywolanie.jakUnik",
  // +1 Akcja (darmowa akcja z Litanii Boskiej Mocy, walka/zdolnosci.mjs).
  dodatkowaAkcja: "EL.Zdolnosc.wywolanie.dodatkowaAkcja",
  // Test Hartu przed Przypadłością (Najwierniejsi, walka/zdarzenia-akcji.mjs → unikPrzypadlosci).
  unikPrzypadlosci: "EL.Zdolnosc.wywolanie.unikPrzypadlosci"
};

/** Unik przed Przypadłością (Najwierniejsi): Trudność testu Hartu i zdarzenie w pamięci walki (z „:udany” przy zdanym). */
export const TRUDNOSC_UNIKU_PRZYPADLOSCI = 2;
export const ZDARZENIE_UNIKU_PRZYPADLOSCI = "unikPrzypadlosci";

/** Zdrowie odzyskiwane działaniem „leczenie” (Łza Życia). */
export const LECZENIE_DZIALANIA = 2;

/**
 * Zasoby, które wydaje pozycja „darmowe” z polem `zasob` (1 sztuka za użycie, walka/zdolnosci.mjs): Kości Brawury
 * (Brawurowy Popis) i Łzy Svara (warianty Łez). `pole`: ile zostało (wyliczone dla Łez), `zuzyte`: zapisywany licznik
 * wydanych (Łzy: pełne od początku, wydanie go podnosi); bez `zuzyte` wydanie zmniejsza `pole`. Oba w `system.heroizm`.
 */
export const ZASOBY = {
  brawura: { etykieta: "EL.Zasob.brawura", pole: "brawura" },
  lza: { etykieta: "EL.Zasob.lza", pole: "lzy", zuzyte: "lzyZuzyte" }
};

/** Nazwa przedmiotu z Łzą Svara: ich liczba na karcie to najwięcej Łez do wydania (rules/heroizm.mjs → liczbaLez). */
export const NAZWA_LZY_SVARA = "Łza Svara";

/** Rodzaje cech (Item „cecha”): sekcje Cechy i Zdolności z karty Roll20. */
export const RODZAJE_CECH = {
  plemienna:  "EL.Cecha.plemienna",
  pozytywna:  "EL.Cecha.pozytywna",
  negatywna:  "EL.Cecha.negatywna",
  uzytkowa:   "EL.Cecha.uzytkowa",
  bojowa:     "EL.Cecha.bojowa",
  magiczna:   "EL.Cecha.magiczna",
  akcja:     "EL.Cecha.akcja"      // Akcje dodatkowe bestii (Schwytanie, Rozszarpanie…)
};

/**
 * Działania dostępne bestii zależnie od Intelektu (Księga Bestii, „Statystyki Bestii”).
 * Klucz = najniższy Intelekt, od którego obowiązuje opis. Tylko informacja na karcie, niczego nie blokuje.
 */
export const DZIALANIA_BESTII = { 1: "EL.Bestia.dzialania1", 2: "EL.Bestia.dzialania2", 3: "EL.Bestia.dzialania3" };
/** Podstawowe akcje (nazwy z content/akcje/) dostępne dla bestii z Intelektem 1 i 2; od 3 wszystkie. */
export const AKCJE_BESTII = { 1: ["Atak", "Ruch", "Atak Okazyjny"], 2: ["Atak", "Ruch", "Atak Okazyjny", "Zasłona", "Unik"] };

/** Ile miejsc na broń i na przedmioty użytkowe ma postać i ile mieści Plecak (zasady: „Noszenie Przedmiotów”, „Plecak”). */
export const MIEJSCA_NA_RZECZY = { uzbrojenie: 3, uzytkowe: 3, plecak: 3 };
/** Ile pocisków mieści Kołczan. */
export const POCISKI_KOLCZANU = 20;

/** Co przedmiot mieści w sobie (rules/miejsca.mjs). „pasBroni” to Pas Stalomiota, „pasPreparatow” Pas Alchemika. */
export const POJEMNIKI = {
  plecak:        "EL.Pojemnik.plecak",
  pasBroni:      "EL.Pojemnik.pasBroni",
  pasPreparatow: "EL.Pojemnik.pasPreparatow",
  kolczan:       "EL.Pojemnik.kolczan"
};

/** Miejsce broni i tarczy. „rzucona” leży na ziemi: nie zajmuje miejsca i nic nie waży. */
export const MIEJSCA_BRONI = {
  uzbrojenie: "EL.Miejsce.uzbrojenie",
  plecak:     "EL.Miejsce.plecak",
  pas:        "EL.Miejsce.pas",
  schowek:    "EL.Przedmiot.schowek",
  rzucona:    "EL.Miejsce.rzucona"
};

/** Miejsce przechowywania przedmiotu. Schowek nie wlicza się do ciężaru. */
export const MIEJSCA_PRZEDMIOTU = {
  podreczny: "EL.Przedmiot.podreczny",
  plecak:    "EL.Miejsce.plecak",
  pas:       "EL.Miejsce.pas",
  schowek:   "EL.Przedmiot.schowek",
  ubior:     "EL.Przedmiot.ubior",
  ozdoba:    "EL.Przedmiot.ozdoba"
};

/** Typ pancerza z tabeli w podręczniku. Sama informacja; mogą się do niej odwoływać atuty. */
export const KATEGORIE_PANCERZA = {
  lekki:  "EL.Pancerz.lekki",
  sredni: "EL.Pancerz.sredni",
  ciezki: "EL.Pancerz.ciezki"
};

/** Limity ekonomii akcji. */
export const AKCJE_NA_TURE = 2;
export const REAKCJE_NA_TURE = 1;

/**
 * Co atut pozwala zrobić za darmo (cel efektu „darmowe”; `oznaczenieReakcja` kosztuje Reakcję). `koszt`: tekst kosztu w zapisie ramki z treści
 * (rules/zdolnosci.mjs, parsujKoszt), `wywolanie`: wbudowane działanie (WYWOLANIA); bez niego sama karta w czacie.
 */
export const DARMOWE_DZIALANIA = {
  atak:          { koszt: "darmowa akcja Ataku", wywolanie: "atak" },
  atakOkazyjny:  { koszt: "darmowy Atak Okazyjny", wywolanie: "atak" },
  celowanie:     { koszt: "darmowa akcja Celowania", wywolanie: "celowanie" },
  oznaczenie:    { koszt: "darmowe Oznaczenie", wywolanie: "oznaczenie" },
  // Oznaczenie w ramach reakcji (Polowanie): pozycja z kosztem Reakcji, nie darmowa.
  oznaczenieReakcja: { koszt: "reakcja Celowania", wywolanie: "oznaczenie" },
  // Oznaczenie wszystkich wskazanych przeciwników naraz, bez znacznika Celowania (Widzę was: po Zasłonie sąsiadujących).
  oznaczenieWszystkich: { koszt: "darmowe Oznaczenie", wywolanie: "oznaczenieWszystkich" },
  precyzja:      { koszt: "darmowa reakcja Precyzji", wywolanie: "precyzja" },
  poteznyAtak:   { koszt: "darmowy Potężny Atak", wywolanie: "poteznyAtak" },
  zaslona:       { koszt: "darmowa Zasłona", wywolanie: "zaslona" },
  // Zasłona tylko przeciw postaci wskazanej klawiszem T (Przyjęcie; okno obrony liczy ją przy ataku tej postaci).
  zaslonaPrzeciw: { koszt: "darmowa Zasłona", wywolanie: "zaslonaPrzeciw" },
  przeladowanie: { koszt: "darmowe Przeładowanie", wywolanie: "przeladowanie" },
  zamach:        { koszt: "darmowy Zamach", wywolanie: "zamach" },
  // Celowanie od razu do limitu na wybranym przeciwniku (Brawurowy Popis: Widzę twój słaby punkt!).
  pelneCelowanie: { koszt: "darmowe Celowanie", wywolanie: "pelneCelowanie" },
  // Stan Szał na postaci (Łza Wściekłości), odzyskane Zdrowie (Łza Życia), +1 Kość Brawury (Akt Brawury).
  szal:          { koszt: "darmowe działanie", wywolanie: "szal" },
  leczenie:      { koszt: "darmowe działanie", wywolanie: "leczenie" },
  brawura:       { koszt: "darmowe działanie", wywolanie: "brawura" },
  // Okrzyk z karty postaci (wybór w oknie, pole `umiejetnosc` efektu zawęża listę): za darmo (Drwina) albo w ramach
  // reakcji (Wybrany Okrzyk, Prowokacja). Nazwa pozycji liczy się jako zdolność dla efektu „ulga” (Wyzywająca Postawa).
  okrzyk:        { koszt: "darmowy Okrzyk", wywolanie: "okrzyk" },
  okrzykReakcja: { koszt: "reakcja Okrzyku", wywolanie: "okrzyk" },
  // Preparat z panelu Alchemii w ramach reakcji (Zawsze pod ręką): wybór receptury bez rzucanych (PREPARATY_RZUCANE).
  preparatReakcja: { koszt: "reakcja Interakcji", wywolanie: "uzyciePreparatu" },
  // Akcja w ramach reakcji (Dziki Ruch, plemię Turianie): −1 Reakcja, +1 Akcja i 1 poziom Zmęczenia w efekcie
  // „Wyczerpanie” do końca następnej tury postaci (rules/wyczerpanie.mjs).
  akcjaZaReakcje: { koszt: "reakcja", wywolanie: "akcjaZaReakcje" },
  // Postać jest traktowana tak, jakby wykonała Unik (Mignięcie przy Wymuszonym Ruchu): zdarzenie „unik” w pamięci walki
  // bez rzutu i bez Reakcji (Gibkość, Rytm).
  jakUnik:       { koszt: "darmowy Unik", wywolanie: "jakUnik" },
  // Test Hartu o Trudności 2 przed Przypadłością (Najwierniejsi): zdarzenia „unikPrzypadlosci” i „…:udany” liczą karę.
  unikPrzypadlosci: { koszt: "darmowe działanie", wywolanie: "unikPrzypadlosci" },
  // Preparat z panelu Alchemii bez zużycia akcji (Szkolenie Mazari: po Dobyciu preparatu).
  preparat:      { koszt: "darmowe działanie", wywolanie: "uzyciePreparatu" },
  // Jednorazowe znaczniki z Litanii (pole czasowy.jednorazowy: uzycie): +1 Akcja (Boska Moc), Przygotowanie bez Akcji
  // (Wieczny Stróż), Wyzwolenie bez Reakcji (Zrzucenie Kajdanów).
  dodatkowaAkcja: { koszt: "darmowe działanie", wywolanie: "dodatkowaAkcja" },
  przygotowanie: { koszt: "darmowe Przygotowanie", wywolanie: "przygotowanie" },
  wyzwolenie:    { koszt: "darmowe Wyzwolenie", wywolanie: "wyzwolenie" },
  inne:          { koszt: "darmowe działanie", wywolanie: null }
};

/** Cele efektu „darmowe”, które kosztują Reakcję (pozycja w grupie reakcji, nie darmowych). */
export const DARMOWE_ZA_REAKCJE = ["oznaczenieReakcja", "okrzykReakcja", "preparatReakcja", "akcjaZaReakcje"];

/**
 * Okrzyk bez zdolności: zasięg w metrach i liczba celów (rules/okrzyki.mjs). Więcej dają `statystyka: zasiegOkrzyku`
 * i `limit: celeOkrzyku`; okno Okrzyku tylko ostrzega.
 */
export const OKRZYK = { zasieg: 3, cele: 1 };

/** Rodzaje receptur, których preparat się rzuca (wymaga Ataku): nie ma ich na liście „Zawsze pod ręką”. */
export const PREPARATY_RZUCANE = ["pyl", "petarda", "raca"];

/**
 * Obszary kładzione na mapie (walka/obszary.mjs, obliczenia w rules/obszary.mjs). Rozmiary preparatów: podręcznik,
 * Receptury alchemiczne: Oliwa 3 × 3 pola, Pył 5 × 5, Petarda 5 × 5 w strefach pole wybuchu / 1 kratka / 2 kratki.
 * Część czasów to wybór (wpis w docs/DO-DECYZJI.md); liczby są tu, w jednym miejscu, a gracz zmienia rozmiar przy kładzeniu.
 * - `ksztalt`: `kolo` (pole i pola w promieniu `metry`, na kratce kwadrat 3 × 3 przy 1 m), `emanacja` (wokół żetonu
 *   postaci, jedzie razem z nim), `stozek` (od punktu, długość `metry`, kąt `kat`), `linia` (długość `metry`,
 *   szerokość `szerokosc`), `ciecie` (punkt i `metry` po obu jego stronach), `kwadrat` (bok `metry` od punktu w rogu),
 *   `trojzab` i `gwiazda` (3 albo 8 promieni o długości `metry`); na kratce kwadratowej stożek, linia i te cztery to pola
 *   z rules/obszary.mjs → polaKsztaltu;
 * - `metry`: promień albo długość w metrach; `metryNaPoziom`: promień według poziomu zdolności (od najwyższego progu);
 * - `strefy`: promienie stref w metrach od środka (Petarda: strefa 1 to samo pole wybuchu, promień 0); obszar ma promień
 *   największej strefy;
 * - `tury`: ile tur rzucającego trwa obszar; odlicza się na początku jego tury, 1 = do początku jego następnej tury,
 *   0 = obszar zostaje, aż ktoś go usunie;
 * - `premiaRozmiaru`, `premiaStref`, `premiaCzasu`: cel efektu `statystyka` postaci, który dodaje metry albo tury;
 * - `kolor`: kolor obszaru na mapie; `koniec`: klucz wpisu w czacie, gdy czas minie.
 */
export const OBSZARY = {
  // Pył 5 × 5 pól (promień 2 m), Oliwa 3 × 3 (promień 1 m).
  pyl:      { ksztalt: "kolo", metry: 2, tury: 1, kolor: "#8f8a7a", premiaRozmiaru: "obszarPylu", premiaCzasu: "czasPylu",
    etykieta: "EL.Obszar.Pyl.nazwa", koniec: "EL.Obszar.Pyl.koniec" },
  oliwa:    { ksztalt: "kolo", metry: 1, tury: 3, kolor: "#e0601c", premiaRozmiaru: "obszarOliwy", premiaCzasu: "czasOliwy",
    etykieta: "EL.Obszar.Oliwa.nazwa", koniec: "EL.Obszar.Oliwa.koniec" },
  // Petarda wybucha od razu; obszar zostaje do początku następnej tury rzucającego, żeby było widać, kogo objął wybuch.
  // Strefy Petardy i Miny: 0 = samo pole wybuchu, 1 = pola o 1 kratkę dalej, 2 = o 2 kratki (razem 5 × 5 pól).
  petarda:  { ksztalt: "kolo", strefy: [0, 1, 2], tury: 1, kolor: "#c0392b", premiaStref: "strefyPetardy",
    etykieta: "EL.Obszar.Petarda.nazwa", koniec: "EL.Obszar.Petarda.koniec" },
  // Mina (Saper): petarda zostawiona na polu, czeka na wybuch, widoczna dla wszystkich.
  mina:     { ksztalt: "kolo", strefy: [0, 1, 2], tury: 0, kolor: "#7a4b2a", premiaStref: "strefyPetardy",
    etykieta: "EL.Obszar.Mina.nazwa", koniec: "EL.Obszar.Mina.koniec" },
  // Sztandar (Chorąży): 1 m od poziomu 1, 2 m od Wielkiego Sztandaru (6), 3 m od Potęgi Wpływu (10).
  sztandar: { ksztalt: "emanacja", metry: 1, metryNaPoziom: [[10, 3], [6, 2], [1, 1]], tury: 0, kolor: "#2f6fbf",
    etykieta: "EL.Obszar.Sztandar.nazwa", koniec: "EL.Obszar.Sztandar.koniec" },
  piesn:    { ksztalt: "emanacja", metry: 1, tury: 1, kolor: "#8e44ad", etykieta: "EL.Obszar.Piesn.nazwa", koniec: "EL.Obszar.Piesn.koniec" },
  // Zionięcie, Trujący Rzyg: długość równa sukcesom (podaje ją zdolność), kąt nieznany ze strony.
  stozek:   { ksztalt: "stozek", metry: 3, kat: 90, tury: 1, kolor: "#e67e22", etykieta: "EL.Obszar.Stozek.nazwa", koniec: "EL.Obszar.Stozek.koniec" },
  // Język Płomieni: 1 m za każde 2 sukcesy, szerokość jednego pola.
  linia:    { ksztalt: "linia", metry: 2, szerokosc: 1, tury: 1, kolor: "#d35400", etykieta: "EL.Obszar.Linia.nazwa", koniec: "EL.Obszar.Linia.koniec" },
  // Obszary zaklęć (pole `obszar` słowa, modlitwy, Litanii, Emanacji, Pieśni i zaklęcia; KSZTALTY_ZAKLEC): rozmiar
  // podaje zaklęcie, czas to jedna tura rzucającego (gracz zmienia go w okienku przed położeniem).
  zaklecieKolo:   { ksztalt: "kolo", metry: 1, tury: 1, kolor: "#5b6fd6", etykieta: "EL.Obszar.Zaklecie.kolo", koniec: "EL.Obszar.Zaklecie.koniec" },
  zaklecieAura:   { ksztalt: "emanacja", metry: 1, tury: 1, kolor: "#5b6fd6", etykieta: "EL.Obszar.Zaklecie.aura", koniec: "EL.Obszar.Zaklecie.koniec" },
  zaklecieStozek: { ksztalt: "stozek", metry: 2, kat: 90, tury: 1, kolor: "#5b6fd6", etykieta: "EL.Obszar.Zaklecie.stozek", koniec: "EL.Obszar.Zaklecie.koniec" },
  zaklecieLinia:  { ksztalt: "linia", metry: 1, szerokosc: 1, tury: 1, kolor: "#5b6fd6", etykieta: "EL.Obszar.Zaklecie.linia", koniec: "EL.Obszar.Zaklecie.koniec" },
  zaklecieCiecie:  { ksztalt: "ciecie", metry: 1, tury: 1, kolor: "#5b6fd6", etykieta: "EL.Obszar.Zaklecie.ciecie", koniec: "EL.Obszar.Zaklecie.koniec" },
  zaklecieKwadrat: { ksztalt: "kwadrat", metry: 3, tury: 1, kolor: "#5b6fd6", etykieta: "EL.Obszar.Zaklecie.kwadrat", koniec: "EL.Obszar.Zaklecie.koniec" },
  zaklecieTrojzab: { ksztalt: "trojzab", metry: 3, tury: 1, kolor: "#5b6fd6", etykieta: "EL.Obszar.Zaklecie.trojzab", koniec: "EL.Obszar.Zaklecie.koniec" },
  zaklecieGwiazda: { ksztalt: "gwiazda", metry: 3, tury: 1, kolor: "#5b6fd6", etykieta: "EL.Obszar.Zaklecie.gwiazda", koniec: "EL.Obszar.Zaklecie.koniec" }
};

/**
 * Kształt obszaru zaklęcia (pole `obszar.ksztalt`) → rodzaj w OBSZARY. `kolo`: koło o promieniu `metry` (Sfera),
 * `aura`: wokół żetonu rzucającego, `stozek`: stożek o długości `metry` (kąt 90°), `linia`: linia o długości `metry`
 * i szerokości `szerokosc` (Wiązka, Fala), `ciecie`: punkt i `metry` po obu jego stronach, `kwadrat`: bok `metry`,
 * `trojzab` i `gwiazda`: promienie o długości `metry`.
 */
export const KSZTALTY_ZAKLEC = { kolo: "zaklecieKolo", aura: "zaklecieAura", stozek: "zaklecieStozek", linia: "zaklecieLinia",
  ciecie: "zaklecieCiecie", kwadrat: "zaklecieKwadrat", trojzab: "zaklecieTrojzab", gwiazda: "zaklecieGwiazda" };

/**
 * Kogo dotyczy obszar zaklęcia (pole `obszar.dla`): puste: wszystkich, którzy w nim stoją; `sojusznicy`: rzucającego
 * i postaci z tym samym nastawieniem żetonu; `przeciwnicy`: postaci z innym nastawieniem; `inni`: wszystkich oprócz
 * rzucającego.
 */
export const DLA_KOGO_OBSZAR = ["sojusznicy", "przeciwnicy", "inni"];

/**
 * Cele efektu `statystyka`, które zmieniają obszary (OBSZARY: premiaRozmiaru, premiaStref, premiaCzasu). Działają tylko
 * u postaci, która kładzie obszar (atut, zdolność), nie w efekcie nakładanym na cel.
 */
export const CELE_OBSZAROW = ["obszarPylu", "obszarOliwy", "strefyPetardy", "czasPylu", "czasOliwy"];

/** Rodzaj obszaru dla rzucanego preparatu (przycisk „Połóż obszar” na karcie rzutu). */
export const OBSZAR_PREPARATU = { pyl: "pyl", oliwa: "oliwa", petarda: "petarda" };

/**
 * Inny koszt działania (efekt „ulga”, rules/ulgi.mjs): pole `koszt` efektu mówi, co się zmienia. `z`: przy jakim zwykłym
 * koszcie efekt działa, `na`: koszt po zmianie. `reakcja`: Akcja zamienia się w Reakcję; `darmowa`: Akcja albo Reakcja
 * przestaje kosztować; `bezAkcji`: tylko Akcja („nie zużywa akcji”, Przemowa); `bezReakcji`: tylko Reakcja (Wir Pięści).
 */
export const KOSZTY_ULGI = {
  reakcja:    { z: ["akcja"], na: "reakcja" },
  darmowa:    { z: ["akcja", "reakcja"], na: "darmowa" },
  bezAkcji:   { z: ["akcja"], na: "darmowa" },
  bezReakcji: { z: ["reakcja"], na: "darmowa" }
};
/**
 * Pole `okres` efektu „ulga”: działa samo przy pierwszym takim działaniu w turze, rundzie albo całej walce (z `coIle`:
 * co które).
 */
export const OKRESY_ULGI = ["tura", "runda", "walka"];

/** Cele efektu „ulga”, które mają nazwę działania w polu `nazwa` (zdolność, podstawowa akcja, Komenda, reakcja broni). */
export const CELE_ULGI_Z_NAZWA = ["zdolnosc", "akcja", "komenda", "reakcjaBojowa"];

/**
 * Komendy Zwierzęcego Towarzysza (cel efektu „komenda”, walka/towarzysze.mjs): co robi przycisk na liście akcji
 * właściciela. Koszt (pole `koszt` efektu, KOSZTY_KOMENDY) płaci właściciel, nie towarzysz.
 * - `atak`: okno ataku towarzysza; jeden atak tego towarzysza na turę z tej Komendy (Atakuj), więcej ostrzega;
 * - `atakBezLimitu`: okno ataku towarzysza bez tego limitu (Oślepienie, Kopnięcie, Kleszcze, Szybkie Komendy z Atakiem);
 * - `atakOkazyjny`: Atak Okazyjny towarzyszem (Teraz);
 * - `obrona`: Obrona towarzysza + jego Intuicja do początku następnej tury właściciela (Broń się);
 * - `przeczucie`: Obrona towarzysza + Intuicja właściciela na jeden atak, pozycja do zaznaczenia w oknie obrony towarzysza;
 * - `opis`: sama karta w czacie (Ruszaj, Znikaj, Rozmieszczenie).
 */
export const KOMENDY = {
  atak:          { atak: true, limit: true },
  atakBezLimitu: { atak: true },
  atakOkazyjny:  { atak: true, okazyjny: true },
  obrona:        {},
  przeczucie:    {},
  opis:          {}
};
/** Koszt Komendy dla właściciela (pole `koszt` efektu „komenda”; pusty = akcja). */
export const KOSZTY_KOMENDY = ["akcja", "reakcja", "darmowa"];

/**
 * Efekt właściciela, który działa u jego Zwierzęcego Towarzysza (pole efektu `towarzysz`, rules/towarzysze.mjs):
 * `rzut`: pozycja w oknach ataku, obrony i testu towarzysza (Sokole Oko, Pazury, Bezpieczny ruch);
 * `bronSie`: dochodzi do efektu czasowego Komendy Broń się (Napięcie: +2 Pancerza). Wartość: dozwolone rodzaje efektu.
 * Właściciel sam z takiego efektu nie korzysta.
 */
export const TOWARZYSZ_EFEKTU = { rzut: ["pula", "bron", "stan"], bronSie: ["statystyka", "pula", "ochrona"] };
/** Czy efekt działa u towarzysza: pole `towarzysz` z trybem, który pasuje do rodzaju (stare pole po zmianie rodzaju nie). */
export const dlaTowarzysza = e => !!TOWARZYSZ_EFEKTU[e?.towarzysz]?.includes(e?.rodzaj);

/** Archetyp, który ma na karcie miejsce „Towarzysze” także bez Komend (np. archetyp przeciągnięty przed ich dodaniem). */
export const ARCHETYP_TOWARZYSZY = "Władca Bestii";

/**
 * Liczby i tryby magii w jednym miejscu (docs/MAGIA-PROJEKT.md, część 4; opis dla autora w CONTRIBUTING.md).
 * Wartości to stan strony zasad. Zmiany zapowiedziane przez autora włącza się tutaj, bez zmiany kodu.
 */
export const MAGIA = {
  // Trudność przy Wzmocnieniach: "poziom" = +Poziom zaklęcia za każde Wzmocnienie (strona); "stala" = +wzmocnienieStale
  // za każde (zapowiedź autora: 2). Dotyczy Arkanów i prostych zaklęć; Wiara i Emanacje nie podnoszą Trudności.
  wzmocnienie: "poziom",
  wzmocnienieStale: 2,
  // Koncentracja w Mocy: "cala" = cała Koncentracja, ze znakiem (strona); "ujemna" = tylko kara przy Koncentracji
  // poniżej 0 (zapowiedź autora).
  koncentracjaWMocy: "cala",
  // O ile spada Koncentracja po każdej akcji i reakcji Inkantacji.
  spadekZaInkantacje: 1,
  // O ile spada Koncentracja na końcu tury, w której trwało zaklęcie, a postać nie inkantowała.
  spadekBezInkantacji: 1,
  // O ile rośnie Koncentracja po Ofiarowaniu (Kapłan, Mnich, Biali Magowie).
  ofiarowanie: 2,
  // Arkana: obrażenia za każdy brakujący sukces nieudanego Słowa Mocy; skutek Zerwania: 3 nieuniknione Fizyczne.
  // Słowa Żywiołów w jednej formule: bez atutu i z Mieszaniem Żywiołów (okno ostrzega ponad limit); Poza Granice
  // (Wolni Magowie 10): Poziom niższy o 1 za każde tyle Wzmocnień; Własny Język: tyle sukcesów Kontrczarowania na 1 kość kary;
  // Pocisk: kości w teście Alokacji za każde jego Wzmocnienie.
  arkana: { obrazeniaZaBrak: 1, zerwanie: { obrazenia: 3, typ: "fizyczne", nieuniknione: true },
    slowaZywiolow: 1, slowaZywiolowMieszanie: 2, pozaGranice: 4, wlasnyJezyk: 2, kosciPocisku: 1 },
  // Wiara: Trudność każdej Doksologii; Świętokradztwo: 1 poziom Zmęczenia.
  wiara: { trudnoscDoksologii: 3, zerwanie: { stan: "zmeczenie", poziom: 1 } },
  // Dzika Magia: ile Przesyceń daje jedno Wzmocnienie (Dzika Emanacja, Dziki Mag 3); ile punktów Mocy zdejmuje jedno
  // Rozładowanie bez Upustu Emocji; skutek Zerwania to Wybuch Mocy (rzut 1k6 w tabeli emocji).
  emocje: { przesyceniaNaWzmocnienie: 3, rozladowanie: 2, zerwanie: { wybuch: true } },
  // Bard: kości za Ciągłość Pieśni (ta sama Pieśń co w poprzedniej akcji) i darmowe Wzmocnienia z Mistrzostwa Pieśni.
  bard: { ciagloscPiesni: 2, mistrzostwoPiesni: 2 },
  // Nauka zaklęć: koszt w PD i atrybut, który musi być co najmniej równy poziomowi zaklęcia.
  nauka: { pd: 5, atrybut: { arkana: "intelekt", wiara: "charyzma", emocje: "intuicja" } }
};

/**
 * Podróż (zasady, „Podróż”; rules/podroz.mjs, walka/podroz.mjs). `godzinNaPunkt`: za każde rozpoczęte tyle godzin
 * 1 punkt Zmęczenia; `kmNaGodzine`: przybliżony dystans przy zwykłym tempie. `sposoby`: godziny bez Zmęczenia dla
 * jazdy bez własnego przedmiotu (wierzchowiec i pojazd postaci mają je w polach `podroz` i `podrozWoznica`).
 * `tempa`: Trudność testu Krzepy i mnożnik dystansu (Forsowny Marsz: odcinek czterogodzinny w 3 godziny).
 * `ciezar`: zasada alternatywna, Ciężar liczy się po `poGodzinach` i potem po każdych rozpoczętych `coIle` godzinach.
 */
export const PODROZ = {
  godzinNaPunkt: 4,
  kmNaGodzine: 5,
  sposoby: { pieszo: 0, wierzchem: 4, pasazer: 8, woznica: 4 },
  tempa: {
    zwykle: { trudnosc: 0, mnoznik: 1 },
    forsowny: { trudnosc: 2, mnoznik: 4 / 3 },
    trucht: { trudnosc: 3, mnoznik: 2 },
    bieg: { trudnosc: 4, mnoznik: 4 }
  },
  ciezar: { poGodzinach: 8, coIle: 4 }
};

/**
 * Formy magii (docs/MAGIA-PROJEKT.md, część 2). `archetypy`: archetypy, które pokazują sekcję formy na karcie;
 * `typy`: typy przedmiotów tej formy; `slowa`: fragmenty pola „Typ magii”
 * prostego zaklęcia (`zaklecie`, małe litery), po których system rozpoznaje jego formę (skutek nieudanej Inkantacji
 * i Zerwania); `kolejnosc`: archetyp, który musi trzymać kolejność Wezwań w Litanii (Kapłan; Guślarz nie musi).
 * Forma „proste” to dotychczasowe zaklęcie bez formuły.
 */
export const FORMY_MAGII = {
  arkana: { etykieta: "EL.Magia.forma.arkana", archetypy: ["Mag"], typy: ["slowo", "formula"], slowa: ["arkan"] },
  wiara: { etykieta: "EL.Magia.forma.wiara", archetypy: ["Kapłan", "Guślarz"], typy: ["modlitwa", "litania"],
    slowa: ["wiar", "święt", "swiet", "litani"], kolejnosc: "Kapłan" },
  emocje: { etykieta: "EL.Magia.forma.emocje", archetypy: ["Czarownik"], typy: ["emanacja", "piesn"], slowa: ["dzik", "emocj", "emanac"] },
  proste: { etykieta: "EL.Magia.forma.proste", archetypy: [], typy: ["zaklecie"], slowa: [] }
};

/**
 * Grupy Słów Mocy (Arkana, docs/MAGIA-PROJEKT.md): klucz to podfolder content/arkana/<grupa> i folder w kompendium
 * „arkana” (`nazwaFolderu`). `rodzaj`: jakie miejsce w budowie formuły zajmuje słowo z tej grupy (intencja,
 * projekcja, alokacja) albo „wolne” (Wolne Słowa nie zajmują miejsca). Formuły leżą w podfolderze FOLDER_FORMUL.
 */
export const GRUPY_SLOW = {
  "intencje-destrukcji":     { rodzaj: "intencja",  nazwaFolderu: "Intencje Destrukcji" },
  "intencje-kinetyczne":     { rodzaj: "intencja",  nazwaFolderu: "Intencje Kinetyczne" },
  "intencje-umyslu":         { rodzaj: "intencja",  nazwaFolderu: "Intencje Umysłu" },
  "intencje-bractw":         { rodzaj: "intencja",  nazwaFolderu: "Intencje Bractw" },
  "projekcje-formy":         { rodzaj: "projekcja", nazwaFolderu: "Projekcje Formy" },
  "projekcje-iluzji":        { rodzaj: "projekcja", nazwaFolderu: "Projekcje Iluzji" },
  "projekcje-petajace":      { rodzaj: "projekcja", nazwaFolderu: "Projekcje Pętające" },
  "projekcje-transformacji": { rodzaj: "projekcja", nazwaFolderu: "Projekcje Transformacji" },
  "slowa-wzrostu":           { rodzaj: "projekcja", nazwaFolderu: "Słowa Wzrostu" },
  "slowa-formuly":           { rodzaj: "wolne",     nazwaFolderu: "Słowa Formuły" },
  "slowa-zywiolow":          { rodzaj: "wolne",     nazwaFolderu: "Słowa Żywiołów" },
  "slowa-kontroli":          { rodzaj: "wolne",     nazwaFolderu: "Słowa Kontroli" },
  "slowa-rozkazu":           { rodzaj: "wolne",     nazwaFolderu: "Słowa Rozkazu" },
  "slowa-zaklinania":        { rodzaj: "wolne",     nazwaFolderu: "Słowa Zaklinania" },
  "slowa-wizji":             { rodzaj: "wolne",     nazwaFolderu: "Słowa Wizji" },
  "slowa-rozrostu":          { rodzaj: "wolne",     nazwaFolderu: "Słowa Rozrostu" },
  "slowa-alokacji":          { rodzaj: "alokacja",  nazwaFolderu: "Słowa Alokacji" }
};
/** Podfolder content/arkana z Formułami i nazwa jego folderu w kompendium. */
export const FOLDER_FORMUL = { folder: "formuly", nazwaFolderu: "Formuły" };
/** Rodzaje słów w kolejności sekcji na karcie postaci. */
export const RODZAJE_SLOW = ["intencja", "projekcja", "alokacja", "wolne"];
/** Rodzaje zaklęć ze strony (pole `rodzajZaklecia` słowa): Specjalizacja Magiczna i zdolności liczące rodzaje. */
export const RODZAJE_ZAKLEC = ["destrukcji", "iluzji", "kinetyczne", "umyslu", "wplywu", "formy", "kontroli", "wzrostu", "swiatla"];

/**
 * Foldery Wiary (docs/MAGIA-PROJEKT.md, „Wiara”): klucz to podfolder content/wiara/<folder> i folder w kompendium
 * „wiara” (`nazwaFolderu`). Z folderu budowanie bierze typ przedmiotu (`typ`) i jego rodzaj (`rodzaj`: pole
 * `rodzajModlitwy` modlitwy albo `rodzajLitanii` litanii), więc w pliku ich nie ma.
 */
export const FOLDERY_WIARY = {
  "inwokacje":          { typ: "modlitwa", rodzaj: "inwokacja",        nazwaFolderu: "Inwokacje" },
  "blogoslawienstwa":   { typ: "modlitwa", rodzaj: "blogoslawienstwo", nazwaFolderu: "Błogosławieństwa" },
  "przeklenstwa":       { typ: "modlitwa", rodzaj: "przeklenstwo",     nazwaFolderu: "Przekleństwa" },
  "litanie-uswiecenia": { typ: "litania",  rodzaj: "uswiecenie",       nazwaFolderu: "Litanie Uświęcenia" },
  "litanie-klatwy":     { typ: "litania",  rodzaj: "klatwa",           nazwaFolderu: "Litanie Klątwy" }
};
/** Folder content/wiara dla typu przedmiotu i jego rodzaju (np. modlitwa „przeklenstwo” → „przeklenstwa”). */
export const folderWiary = (typ, rodzaj) => Object.entries(FOLDERY_WIARY).find(([, f]) => f.typ === typ && f.rodzaj === rodzaj)?.[0] ?? null;
/** Rodzaje modlitw: Inwokacja i dwa rodzaje Wezwań. */
export const RODZAJE_MODLITW = ["inwokacja", "blogoslawienstwo", "przeklenstwo"];
/** Rodzaje modlitw, które są Wezwaniami (żadnego nie wolno powtórzyć w jednej Litanii). */
export const RODZAJE_WEZWAN = ["blogoslawienstwo", "przeklenstwo"];
/** Rodzaje Litanii. */
export const RODZAJE_LITANII = ["uswiecenie", "klatwa"];

/**
 * Emocje Dzikiej Magii (docs/MAGIA-PROJEKT.md, „Dzika Magia i Emanacje”). Klucz to podfolder content/dzika-magia/<emocja>
 * i folder w kompendium „dzika-magia” (`nazwaFolderu`); budowanie bierze z folderu emocję Emanacji, więc w pliku jej
 * nie ma. Emocja złożona ma `z`: dwie sąsiednie emocje podstawowe, z których powstaje („Wstręt – Gniew ze Smutkiem”).
 * Postać skupia Moc tylko w emocjach podstawowych (pole `system.magia.emocje`).
 */
export const EMOCJE = {
  gniew:      { nazwaFolderu: "Gniew" },
  smutek:     { nazwaFolderu: "Smutek" },
  strach:     { nazwaFolderu: "Strach" },
  radosc:     { nazwaFolderu: "Radość" },
  wstret:     { nazwaFolderu: "Wstręt",     z: ["gniew", "smutek"] },
  zwatpienie: { nazwaFolderu: "Zwątpienie", z: ["smutek", "strach"] },
  oddanie:    { nazwaFolderu: "Oddanie",    z: ["strach", "radosc"] },
  entuzjazm:  { nazwaFolderu: "Entuzjazm",  z: ["radosc", "gniew"] }
};
/** Emocje, w których postać skupia Moc (pole `system.magia.emocje`), i ich tabele Wybuchu Mocy. */
export const EMOCJE_PODSTAWOWE = ["gniew", "smutek", "strach", "radosc"];
/** Emocje złożone: Emanacja wymaga punktów dwóch emocji podstawowych (pole `wymaganaMoc`). */
export const EMOCJE_ZLOZONE = Object.keys(EMOCJE).filter(k => EMOCJE[k].z);
/**
 * Zdolności Czarownika, które zmieniają sekcję Dzikiej Magii, po nazwie zdolności na karcie (poziom archetypu albo
 * typu). `rozladowanie`: limit punktów jednego Rozładowania (bez żadnej z tych zdolności: MAGIA.emocje.rozladowanie).
 */
export const ZDOLNOSCI_EMOCJI = {
  rozladowanie: "Rozładowanie Mocy",
  mieszanka: "Mieszanka Emocji",
  oczyszczenie: "Oczyszczenie",
  kontrolowanyWybuch: "Kontrolowany Wybuch",
  dzikaEmanacja: "Dzika Emanacja",
  // Mnich 3: pozycja okna Wyładowania „tylko sojusznicy” (walka/emocje.mjs, walka/efekty-czasowe.mjs → naloz).
  radosnaOfiara: "Radosna Ofiara",
  // Dziki Mag 4 i 8: Rozładowanie na wszystkich w odległości 1 m albo 2 m (walka/emocje.mjs → przyciskiRozladowania).
  erupcja: "Erupcja Mocy",
  poteznaErupcja: "Potężna Erupcja",
  limitRozladowania: { "Upust Emocji": 4, "Potężne Rozładowanie": 6 }
};
/** Podfolder content/dzika-magia z Pieśniami Barda (typ `piesn`) i nazwa jego folderu w kompendium „dzika-magia”. */
export const FOLDER_PIESNI = { folder: "piesni-barda", nazwaFolderu: "Pieśni Barda" };
/**
 * Bard (docs/MAGIA-PROJEKT.md, „Bard”), po nazwie zdolności albo atutu na karcie. `muzykaDuszy`: zdolność, z którą
 * premia Instrumentu dochodzi do Koncentracji (rules/bard.mjs → premiaInstrumentu); `glos`: atut, z którym głos jest
 * Instrumentem Prostym; `ciagloscPiesni`, `mistrzostwoPiesni`: zdolności, które zmieniają test Pieśni (liczby
 * w MAGIA.bard).
 */
export const ZDOLNOSCI_BARDA = {
  muzykaDuszy: "Muzyka Duszy",
  glos: "Pieśniarz",
  ciagloscPiesni: "Ciągłość Pieśni",
  mistrzostwoPiesni: "Mistrzostwo Pieśni",
  // Bard 9: postacie obok Barda dostają z Wyładowania jedno Wzmocnienie więcej (walka/efekty-czasowe.mjs → przeliczDlaCelu).
  dzwiekEmocji: "Dźwięk Emocji"
};

/**
 * Efekty atutów (punkty zaczepienia). Atut (Item „cecha”) ma listę efektów {rodzaj, cel, wartosc, …};
 * logika jest w rules/atuty.mjs. `cele` to dozwolone wartości pola `cel` (reakcja: cel = nazwa reakcji).
 */
export const EFEKTY_ATUTOW = {
  // Kości do puli: atak, obrona (każda albo tylko Unik lub Parowanie), każdy test, okrzyki albo test atrybutu lub
  // umiejętności. `naPoziom`: wartość razy pula atrybutu albo poziom umiejętności; `atak`, `rodzajBroni`: tylko przy takim
  // ataku i broni (w obronie: założonej), `prog` przy `atak: celowanie`: od ilu poziomów Celowania (Orle Oko).
  // Cele `hart`, `zwinnosc`, `odskok`: rzut tej statystyki (Hart i Zwinność także w Wyzwoleniu). Cel `magia`: test Magii,
  // czyli okno zaklęcia (walka/magia.mjs), np. Siła Mgły.
  pula:       { cele: ["atak", "obrona", "unik", "parowanie", "test", "okrzyk", "magia", "hart", "zwinnosc", "odskok", "okno", "oknoBezPowtorzen", "odpoczynek", "plotkowanie", ...Object.keys(ATRYBUTY), ...Object.keys(UMIEJETNOSCI), "wybrany", "wybranyFizyczny"] },
  statystyka: { cele: ["pancerz", "odpornosc", "obrona", "zdrowie", "zaslona", "parowanie", "unik", "ruch", "zatrucie", "heroizm", "ciezar", "udzwig", "hart", "zwinnosc", "odskok",
    "splendor", "inicjatywa", "heroizmSesji", "brawura", "ciezarPancerza", "zasiegDystansowy", "zasiegWrecz", "zasiegOkrzyku", "koncentracja",
    // `zatrucieMikstur`: o tyle mniej Zatrucia z mikstur i maści, które postać używa albo podaje (przy „Nałóż” receptury;
    // rules/efekty-czasowe.mjs → zatrucieReceptury), np. Perfekcyjne Podanie.
    "zatrucieMikstur",
    // `zatrucieTatuazu`: o tyle mniej Zatrucia z preparatu, który aktywuje Tatuaż Mazari postaci (Nowy Tatuaż, poziom 8).
    "zatrucieTatuazu",
    // Obszary na mapie (OBSZARY): metry obszaru Pyłu i Oliwy, metry każdej strefy Petardy, tury Pyłu i Oliwy.
    ...CELE_OBSZAROW] },
  // Limit na turę (Akcje, Reakcje), limit Celowania na jednym przeciwniku (Celność +1, Utrata Oka −1; zwykle 3)
  // i `rozladowanie`: o tyle więcej punktów Mocy w jednym Rozładowaniu (Upust Emocji +2, Potężne Rozładowanie jeszcze
  // +2; rules/emocje.mjs → limitRozladowania). `celeOkrzyku`: cele jednego Okrzyku ponad 1; liczy się najwyższa wartość,
  // nie suma (Dwa Słowa 1, Trzecia Komenda 2; rules/okrzyki.mjs → zasiegICeleOkrzyku).
  limit:      { cele: ["akcje", "reakcje", "celowanie", "rozladowanie", "celeOkrzyku"] },
  obrazenia:  { cele: ["bezBroni", "wrecz", "wszystkie"] },
  // Mniej (wartość ujemna: więcej) otrzymanych obrażeń danego typu; Krwawienie i Podpalenie: obrażenia na koniec tury
  // (walka/walka.mjs → stanyNaKoniecTury), np. Utrata Nerki: krwawienie −1.
  ochrona:    { cele: Object.keys(TYPY_OBRAZEN) },
  // Działanie broni: dodatkowe przebicie Pancerza, poziomy stanu z broni, obrażenia za przebicie ponad Pancerz,
  // dodatkowe obrażenia, `zaciecie`: próg Zacięcia broni palnej niższy o `wartosc` (Rusznikarz), `penetracjaPrzebic`:
  // przebicie Pancerza `wartosc` za każde `coIlePrzebic` Przebić w teście Ataku, liczone na karcie ataku po rzucie
  // (Czyste Cięcia; rules/obrazenia.mjs → penetracjaZPrzebic). Pole `atak` (WARUNKI_ATAKU) zawęża efekt do rodzaju
  // ataku, a `rodzajBroni` do rodzaju broni.
  // `nieuniknione` (bez liczby): obrażenia ataku pomijają cały Pancerz i Odporność celu (Litania Niepowstrzymanego Gniewu).
  bron:       { cele: ["penetracja", "krwawienie", "oszolomienie", "nadwyzka", "obrazenia", "zaciecie", "penetracjaPrzebic", "nieuniknione"] },
  reakcja:    { cele: null },
  // Test umiejętności (cel) innym atrybutem (pole `atrybut`), np. Zręczny Pięściarz: Walka Wręcz Zręcznością.
  // Cele `unik` i `parowanie` (rules/atuty.mjs → zamianyObrony): inny atrybut zamiast atrybutu Uniku albo premii
  // Parowania (Wykalkulowany Unik, Zastawa) albo sukcesy osobnego testu umiejętności z pola `umiejetnosc` (Wyślizg).
  // Cel `szermiercza`: atrybut zamiast premii broni Szermierczej (Łabędzie Skrzydła). Cel `zaslona`: atrybut zamiast
  // premii Zasłony z tarcz, w oknie obrony po użyciu Zasłony (rules/atuty.mjs → zamianyZaslony, Charyzmatyczna Obrona).
  zamiana:    { cele: [...Object.keys(UMIEJETNOSCI), "unik", "parowanie", "szermiercza", "zaslona"] },
  // Darmowe działanie (cel z DARMOWE_DZIALANIA): pozycja na liście akcji, która nie zużywa Akcji ani Reakcji.
  // Pola `nazwa` (nazwa pozycji, domyślnie nazwa atutu) i `opis` (kiedy wolno), np. Bum, Kwiat, Odebranie.
  // `zasob` (ZASOBY): użycie wydaje 1 Kość Brawury albo 1 Łzę Svara (Brawurowy Popis, Łzy Svara).
  darmowe:    { cele: Object.keys(DARMOWE_DZIALANIA) },
  // Inny koszt działania, które już jest (rules/ulgi.mjs): okno rzutu albo pytanie przed użyciem ma pozycję kosztu.
  // Cel: `okrzyk` (każdy Okrzyk), `zdolnosc` (pozycja listy akcji o nazwie z pola `nazwa`, np. Grad Ciosów), `unik`,
  // `parowanie`, `obrona` (Unik albo Parowanie), `akcja` (podstawowa akcja z listy o nazwie z pola `nazwa`: Ruch, Zasłona,
  // Brudne Sztuczki, Odskok, Interakcja), `komenda` (każda albo o nazwie z `nazwa`), `szybkaKomenda` (Komenda
  // za Reakcję, liczona osobno dla każdego towarzysza). `koszt` (KOSZTY_ULGI): co się zmienia. `okres` (OKRESY_ULGI):
  // działa samo przy pierwszym takim działaniu w turze albo rundzie, a z `coIle` przy co którymś (Swobodna Melodia);
  // bez okresu działa samo zawsze. `zawsze: false`: gracz zaznacza sam (warunek w `opis`). Bez liczby.
  // `reakcjaBojowa`: reakcja broni w ręku o nazwie z `nazwa` (Sprawność Bojowa: Szybkie Unieruchomienie).
  ulga:       { cele: ["okrzyk", "zdolnosc", "akcja", "unik", "parowanie", "obrona", "komenda", "szybkaKomenda", "reakcjaBojowa"] },
  // Celowanie (rules/atuty.mjs → wierszeCelowaniaZAtutow): `oznaczenie` +kości przy ataku na Oznaczony cel (Wyraźny
  // Znak), `obrazenia`/`penetracja` +wartość za każdy poziom Celowania zużyty w ataku, `odpornosc`: Odporność celu
  // niższa o wartość za każdy taki poziom (Mordercza Celność; z `penetracja` tego samego źródła to jedna pozycja okna),
  // `wyrwanie` osobne obrażenia
  // Fizyczne (wartość za każdy zużyty poziom), które Pancerz zmniejsza osobno od trafienia (Wyrwanie), `obrona` +kości Obrony za każdy
  // poziom Celowania na atakującym (Celna Obrona), `precyzja` (bez liczby): Celowanie działa jak Precyzja, gdy
  // postać ma założoną broń z Precyzją (Wieczna Precyzja). Cele bez liczby (CELOWANIE_BEZ_LICZBY): `wieleOznaczen` (Oznaczenie
  // nie zdejmuje innych, Polowanie, Widzę was), `drugiCel` (akcja Celowania kładzie znacznik na dwóch przeciwnikach,
  // Podzielność Uwagi), `jedenZnacznik` (atak zużywa tylko ostatni znacznik, a premię daje za wszystkie, Wybrana
  // Ofiara; pozycja okna ataku, zwykle z `gdy: celZaskoczony`). Pole `atak` przy celach okna ataku (CELOWANIE_W_ATAKU):
  // tylko przy takim ataku (Okazja do Strzału: `penetracja` z `atak: okazyjny`).
  celowanie:  { cele: ["oznaczenie", "obrazenia", "penetracja", "odpornosc", "wyrwanie", "obrona", "precyzja", "wieleOznaczen", "drugiCel", "jedenZnacznik"] },
  // Koszt rozwoju (rules/rozwoj.mjs → zmianyKosztu): przy atrybucie `wartosc` to PD więcej za każdy poziom (Delikatny),
  // a `mnoznik` zastępuje zwykły mnożnik „× nowy poziom” (Łabędziej Krwi); `nowaUmiejetnosc`: PD więcej za naukę
  // umiejętności od zera; `darmowyPoziom`: jeden poziom umiejętności bez PD (Trening Bojowy, Wzrost Mocy), pole
  // `umiejetnosc` to grupa z GRUPY_DARMOWEGO_POZIOMU albo jedna umiejętność; gracz podnosi ją przyciskiem przy zdolności.
  kosztRozwoju: { cele: [...Object.keys(ATRYBUTY), "nowaUmiejetnosc", "darmowyPoziom"] },
  // Hart przeciwnika niższy o `wartosc`, gdy w teście spornym odpowiada Hartem (walka/spor.mjs). Cel: umiejętność
  // testującego (Przekonujący: perswazja) albo `test` (każdy test, np. Szantażysta).
  hartPrzeciwnika: { cele: ["test", ...Object.keys(UMIEJETNOSCI)] },
  // Stan po trafieniu (cel: stan z STANY, wartosc: poziom), np. Rębacz: Powalenie od 5 obrażeń. Pola: `prog` (od ilu
  // obrażeń, 0 = każde trafienie), `typ` (tylko przy obrażeniach tego typu), `atak`, `rodzajBroni`, `coIlePrzebic`.
  stan:       { cele: Object.keys(STANY) },
  // Inna umiejętność zamiast zwykłej (rules/atuty.mjs → zamianyUmiejetnosciZAtutow): cel to zwykła umiejętność albo
  // `atak` (każdy atak bronią), pole `umiejetnosc` to ta, którą wolno testować zamiast niej (Taniec Ostrzy: bronLekka →
  // wystepy). Zawężenie do broni: `rodzajBroni` (Alchemiczny Strzelec: palna), `nazwaBroni` (Szkoła Dębu: Szabla).
  zamianaUmiejetnosci: { cele: ["atak", ...Object.keys(UMIEJETNOSCI)] },
  // Potężny Atak (rules/atuty.mjs → poteznyAtakZAtutow): `pelnaSila`: premia równa Sile zamiast połowy (z `rodzajBroni`:
  // tylko taką bronią, Specjalizacja: Dwuręczna); `naTure`: premia działa na wszystkie ataki do końca tury.
  poteznyAtak: { cele: ["pelnaSila", "naTure"] },
  // Zamach (reakcja broni: następny atak obejmuje kilka celów, rules/atuty.mjs → limitCelowAtaku): `dodatkowyCel`: o tyle
  // celów więcej (Długie Cięcie), `drugiCel`: drugi cel Zamachu dostaje tyle obrażeń więcej (Rosnąca Siła).
  zamach: { cele: ["dodatkowyCel", "drugiCel"] },
  // Mutacje (Dotknięty Mgłą, rules/atuty.mjs → mutacjeZAtutow): `poziom`: poziom mutacji w `wartosc`; każdy poziom
  // zabiera 2 Zdrowia, a każde 2 poziomy (suma ze wszystkich mutacji) 1 Splendor. `bezKarZdrowia` (Odmieniony): mutacje
  // nie zabierają Zdrowia.
  mutacja: { cele: ["poziom", "bezKarZdrowia"] },
  // Atrybut wyższy (niższy przy ujemnej `wartosc`) o tyle poziomów (rules/atuty.mjs → premieAtrybutow; pole `atrybut` ma już efekt `zamiana`): liczy się do
  // puli i wszystkiego, co z niej wynika (Olbrzym: Siła +1).
  // W efekcie nakładanym cel może być wyborem (WYBORY_ATRYBUTU): klikający „Nałóż” wybiera atrybut albo wpisuje liczby.
  poziomAtrybutu: { cele: [...Object.keys(ATRYBUTY), "wybrany", "wybranyFizyczny", "fizyczneLiczby"] },
  // Atrybut równy `wartosc` zamiast poziomu z karty (rules/atuty.mjs → atrybutyRowne; Kształt Bestii: atrybuty fizyczne
  // bestii). Poziomy z `poziomAtrybutu` dochodzą do niego, a Zdrowie dalej liczy się z Krzepy postaci. Tylko w efekcie
  // nakładanym, zwykle z celem `fizyczneLiczby` (klikający wpisuje liczby).
  atrybutRowny: { cele: [...Object.keys(ATRYBUTY), "fizyczneLiczby"] },
  // Stan nie wchodzi na postać (rules/efekty-rodzaje.mjs → odpornoscNaStan; documents/actor.mjs): stan z STANY albo
  // `negatywne` (ODPORNOSCI_ZBIORCZE). Bez liczby. Stan nałożony ręcznie z HUD żetonu wchodzi mimo to (decyzja MG).
  odpornoscNaStan: { cele: [...Object.keys(STANY), ...ODPORNOSCI_ZBIORCZE] },
  // Pancerz albo Odporność co najmniej `wartosc` (Lojalność: do wartości rzucającego, `naPoziom: pancerz|odpornosc`
  // w efekcie nakładanym; rules/efekty-rodzaje.mjs → statystykiCoNajmniej).
  statystykaCoNajmniej: { cele: ["pancerz", "odpornosc"] },
  // Bez liczby: postać traci cały Pancerz, całą Odporność albo premię do Obrony z pancerzy (Zemsta, Litania Pękniętej
  // Ziemi; rules/efekty-rodzaje.mjs → bezPremii).
  bezPremii: { cele: ["pancerz", "odpornosc", "obronaPancerza"] },
  // Obrażenia zaklęć z przycisku „Nałóż” większe o `wartosc` (Animusz): dochodzą do pierwszej pozycji obrażeń zaklęcia
  // postaci, która ma efekt (walka/efekty-czasowe.mjs → daneNakladania).
  obrazeniaZaklec: { cele: ["wszystkie"] },
  // Ataki postaci w kształcie (walka/atak.mjs → ksztaltAtaku): `stozek` o długości `wartosc` metrów (0: zasięg broni;
  // Uderzenie Fali) albo `linia`: wszystkie postacie między atakującym a celem (Litania Świętej Włóczni). Okno ataku
  // wypisuje, kto jeszcze stoi w kształcie, i nie ogranicza liczby celów.
  atakWKsztalcie: { cele: ["stozek", "linia"] },
  // Trudność testu niższa o `wartosc` (rules/atuty.mjs → wierszeTrudnosciZAtutow): cel to umiejętność (Cyrulik: medycyna)
  // albo `test` (każdy test); `okrzyk`: wzmocnienie okrzyku („za każde N sukcesów”) wymaga o tyle sukcesów mniej,
  // najmniej 1 (Silny Krzyk); `magia`: Trudność w oknie zaklęcia (Uświęcony; ujemna `wartosc` podnosi Trudność).
  trudnosc: { cele: ["test", "okrzyk", "magia", ...Object.keys(UMIEJETNOSCI)] },
  // Pamięć walki (rules/pamiec.mjs): pierwsze `wartosc` poziomów stanu otrzymanych w walce się nie nakłada
  // (Zaszczytne Blizny: Krwawa Dziura, Spalona Skóra).
  pierwszyStan: { cele: ["krwawienie", "podpalenie"] },
  // Pierwsze trafienie w walce: `pancerz` +wartość Pancerza przy pierwszym otrzymanym trafieniu (Garbarz, Płatnerz),
  // `obrazenia` +wartość obrażeń przy pierwszym zadanym (Miecznik). Liczy się trafienie, za które zadano obrażenia.
  pierwszeTrafienie: { cele: ["pancerz", "obrazenia"] },
  // Pancerz zamiast zbroi (rules/atuty.mjs → pancerzZamiastZbroi): Pancerz z założonych pancerzy zastępuje ta wartość,
  // jeśli jest wyższa (nie sumują się). Zwykle w efekcie nakładanym z `naPoziom` (Postawa Róży: Pancerz równy Krzepie).
  zamiastZbroi: { cele: ["pancerz"] },
  // Ciemność (rules/atuty.mjs → karaCiemnosci): pozycja „Ciemność” w oknie ataku i w teście Percepcji. `bezKary` (bez
  // liczby): pozycja nie odejmuje kości (Nocny Łowca); `mniejszaKara`: kara mniejsza o `wartosc`, najwyżej do 0 (Srebrnooki).
  ciemnosc: { cele: ["bezKary", "mniejszaKara"] },
  // Komenda Zwierzęcego Towarzysza (KOMENDY): przycisk na liście akcji właściciela, gdy ma towarzysza. Pola `nazwa`
  // (nazwa przycisku, domyślnie nazwa atutu albo zdolności), `koszt` (KOSZTY_KOMENDY) i `opis`. Ramka w opisie o tej
  // samej nazwie nie robi drugiej pozycji. Bez liczby.
  komenda: { cele: Object.keys(KOMENDY) },
  // Inkantacja każdego zaklęcia (Arkana, Wiara, Dzika Magia, Pieśni, proste; rules/magia-zdolnosci.mjs):
  // `bezKoncentracji` (bez liczby): pozycja „Zachowaj Koncentrację” w oknie zaklęcia (Wolne Słowa); `wzmocnienie`:
  // tyle darmowych Wzmocnień, które nie podnoszą Trudności (Telekineza, Potężna Inwokacja); `poziom`: zaklęcie liczy
  // się jako o `wartosc` poziomów niższe, najniżej 1 (Szkoła Iluzji; z `naPoziom` o tyle, ile ma atrybut). Zawężenie
  // (ZAWEZENIA_ZAKLEC): `forma`, `grupa`, `rodzajZaklecia`, `zaklecie` (nazwa); kilka pól naraz musi pasować razem.
  inkantacja: { cele: ["bezKoncentracji", "wzmocnienie", "poziom"] },
  // Akcje Okna (walka/okno.mjs → praca; rules/okno.mjs → efektOkna). Bez liczby, poza `sukcesAlchemii`:
  // `kradziezBojowa`: Kradzież testem Broni Ciężkiej, Broni Lekkiej, Walki Wręcz albo Alchemii (Tołhaj);
  // `polowanie`: Polowanie wśród rodzajów Pracy, test Percepcji albo Zwierząt, nie zużywa akcji Okna (Luborianie);
  // `pracaWOdpoczynku`: Praca w czasie Odpoczynku z karą 2 kości, nie zużywa akcji Okna (Panorianie);
  // `plotkowanieWPracy`: w ramach Pracy także Plotkowanie, kara 2 kości do obu (Krąg Walki);
  // `sukcesAlchemii`: tyle darmowych sukcesów w Alchemii w Oknie (Bagienna Alchemia);
  // `arcyalchemia`: karta Alchemii w Oknie przypomina, że każdy preparat to dwie sztuki (Alchemik, poziom 10).
  okno: { cele: ["kradziezBojowa", "polowanie", "pracaWOdpoczynku", "plotkowanieWPracy", "sukcesAlchemii", "arcyalchemia"] }
};

/** Cele efektu „okno” bez liczby (wszystkie poza darmowymi sukcesami w Alchemii). */
export const OKNO_BEZ_LICZBY = ["kradziezBojowa", "polowanie", "pracaWOdpoczynku", "plotkowanieWPracy", "arcyalchemia"];

/** Praca w Oknie (zasady, „Praca”): grosze za sukces w Pracy Zarobkowej i w Walkach. */
export const ZAROBEK_OKNA = { praca: 5, walki: 10 };

/**
 * Kradzież w Oknie (zasady, tabela „Kradzież”): nagroda w groszach za sukces, Trudność i kara za niezdany test.
 * Kary: `chlosta` (obrażenia Fizyczne: połowa Zdrowia maksymalnego w dół), `wiezienie` (`okien` Okien za każdy brakujący
 * sukces), `reka` (Kalectwo „Utrata ręki”: dodaje MG).
 */
export const MIEJSCA_KRADZIEZY = {
  wies: { nagroda: 5, trudnosc: 1, kara: "chlosta" },
  miasteczko: { nagroda: 10, trudnosc: 2, kara: "wiezienie", okien: 1 },
  miasto: { nagroda: 20, trudnosc: 3, kara: "wiezienie", okien: 2 },
  dwor: { nagroda: 30, trudnosc: 4, kara: "reka" }
};

/** Narzędzia Alchemiczne (zasady, „Narzędzia Alchemiczne”): przedmiot o tej nazwie daje tyle kości do Alchemii w Oknie. */
export const NARZEDZIA_ALCHEMII = [{ nazwa: "Zestaw Alchemiczny", kosci: 2 }, { nazwa: "Pracownia Alchemiczna", kosci: 5 }];

/**
 * Pola zawężenia efektów zaklęć (`inkantacja`, `pula: magia`, `trudnosc: magia`; rules/magia-zdolnosci.mjs →
 * pasujeZawezenie). `forma`: klucz FORMY_MAGII; `grupa`: jedna z GRUPY_ZAWEZENIA (grupa albo rodzaj Słowa, rodzaj
 * modlitwy, Doksologia i rodzaj Litanii, Wywołanie, a w Dzikiej Magii Skupienie, Pieśń, Wyładowanie albo emocja);
 * `rodzajZaklecia`: RODZAJE_ZAKLEC; `zaklecie`: nazwa słowa, modlitwy, Litanii, Emanacji, Pieśni albo zaklęcia.
 */
export const ZAWEZENIA_ZAKLEC = ["forma", "grupa", "rodzajZaklecia", "zaklecie"];

/** Wartości pola `grupa` w zawężeniu efektów zaklęć (ZAWEZENIA_ZAKLEC). */
export const GRUPY_ZAWEZENIA = [...Object.keys(GRUPY_SLOW), ...RODZAJE_SLOW, ...RODZAJE_MODLITW, "wezwanie", "doksologia", ...RODZAJE_LITANII,
  "wywolanie", "skupienie", "piesn", "wyladowanie", ...Object.keys(EMOCJE)];

/** Cele efektu „bron”, które mogą rosnąć z liczbą (pole `zaKazde`); poziomy stanu nie. */
export const ZA_KAZDE_BRONI = ["obrazenia", "penetracja", "nadwyzka", "zaciecie"];

/**
 * Wartości używającego dla `naPoziom` w efekcie nakładanym (pole `czasowy`, tylko `statystyka` i `pula`):
 * premia równa jego Parowaniu, Zasłonie albo połowie Zasłony (w górę) w chwili użycia, np. Obrona, Osłanianie,
 * Bezpieczeństwo, Rozbicie (rules/efekty-czasowe.mjs → wartosciUzywajacego).
 */
export const WARTOSCI_UZYWAJACEGO = {
  parowanie: { etykieta: "EL.Efekt.wartoscUzywajacego.parowanie" },
  zaslona: { etykieta: "EL.Efekt.wartoscUzywajacego.zaslona" },
  zaslonaPolowa: { etykieta: "EL.Efekt.wartoscUzywajacego.zaslonaPolowa" },
  pancerz: { etykieta: "EL.Efekt.wartoscUzywajacego.pancerz" },
  odpornosc: { etykieta: "EL.Efekt.wartoscUzywajacego.odpornosc" }
};

/** Czy efekt może mieć premię zależną od liczby (`zaKazde`, rules/atuty.mjs → wierszZaLiczbe). */
/** Cele efektu „celowanie” bez liczby; wszystkie poza `jedenZnacznik` działają zawsze (bez `zawsze: false`). */
export const CELOWANIE_BEZ_LICZBY = ["precyzja", "wieleOznaczen", "drugiCel", "jedenZnacznik"];
const CELOWANIE_ZAWSZE = ["precyzja", "wieleOznaczen", "drugiCel"];
/** Cele efektu „celowanie”, które są pozycjami okna ataku (mogą mieć `atak` i warunek celu `gdy`). */
export const CELOWANIE_W_ATAKU = ["oznaczenie", "obrazenia", "penetracja", "odpornosc", "wyrwanie", "jedenZnacznik"];

/** Rodzaje efektów ze stałą premią na karcie: przy `zawsze: false` działają tylko przy włączonej sytuacji atutu albo zdolności postaci. */
/**
 * Ataki z akcji w kształcie (skrypt zdolności → kształt): `ksztalt` jak pole broni `ksztaltAtaku` („stozek”, „linia”),
 * `metry`: długość stożka, `obrazenia`: stałe obrażenia zamiast podstawowych obrażeń broni (walka/atak.mjs → ksztaltAtaku).
 */
export const KSZTALTY_ZDOLNOSCI = {
  stozekJadu: { ksztalt: "stozek", metry: 3, obrazenia: 2 }
};

export const RODZAJE_STALE = ["statystyka", "ochrona", "limit", "pierwszeTrafienie"];

const RODZAJE_Z_ZAWSZE = ["pula", "obrazenia", "bron", "zamiana", "stan", "hartPrzeciwnika", "zamianaUmiejetnosci", "trudnosc", "ulga", "inkantacja", ...RODZAJE_STALE];

/**
 * Czy efekt działa jak stała premia: przy `zawsze: false` włącza go tylko przełącznik sytuacji na karcie. To RODZAJE_STALE
 * i `inkantacja: poziom`, bo poziom zaklęcia system liczy przed otwarciem okna.
 */
export const efektStaly = e => RODZAJE_STALE.includes(e.rodzaj) || (e.rodzaj === "inkantacja" && e.cel === "poziom");

/**
 * Czy efekt może mieć `zawsze: false` (pozycja do zaznaczenia w oknie rzutu). Stałe premie (RODZAJE_STALE) tylko
 * w atucie i zdolności (`cecha`: także poziom archetypu i typu), bo włącza je przełącznik sytuacji na karcie; gdzie
 * indziej (przedmiot, plemię, efekt nakładany) nigdy by nie działały.
 * `zamiana: szermiercza` i cele `celowanie` z CELOWANIE_ZAWSZE (Wieczna Precyzja, Polowanie) działają zawsze.
 */
export const maZawsze = (e, { cecha = false } = {}) =>
  (RODZAJE_Z_ZAWSZE.includes(e.rodzaj) || (e.rodzaj === "celowanie" && !CELOWANIE_ZAWSZE.includes(e.cel)))
  && !(e.rodzaj === "zamiana" && e.cel === "szermiercza")
  && (cecha || !efektStaly(e));

/**
 * Automatyczny warunek efektu z `zawsze: false` (pole `gdy`, rules/atuty.mjs → wlaczWarunki): gdy jest spełniony, efekt
 * działa jak zawsze (pozycja w oknie rzutu zaznaczona, stała premia włączona); gdy nie, zostaje do zaznaczenia.
 * `cel`: warunek dotyczy pierwszego celu ataku, więc działa tylko przy efektach okna ataku (maGdyCelu).
 */
export const WARUNKI_GDY = {
  szal: { etykieta: "EL.Atut.gdy.szal", stan: "szal" },
  celPowalony: { etykieta: "EL.Atut.gdy.celPowalony", stan: "powalenie", cel: true },
  celUnieruchomiony: { etykieta: "EL.Atut.gdy.celUnieruchomiony", stan: "unieruchomienie", cel: true },
  // Unieruchomienie celu nałożył z karty ataku twój Zwierzęcy Towarzysz albo (u towarzysza) ktoś z jego Sfory
  // (sprawcy zapisani w stanie, rules/sprawcy.mjs; Wystawienie, Alfa). Nałożone ręcznie się nie liczy.
  celUnieruchomionyPrzezTowarzysza: { etykieta: "EL.Atut.gdy.celUnieruchomionyPrzezTowarzysza", cel: true },
  celKrwawi: { etykieta: "EL.Atut.gdy.celKrwawi", stan: "krwawienie", cel: true },
  // Cel ataku ma jakiekolwiek obrażenia Fizyczne albo Obuchowe (rules/rany.mjs → maRany; Łaknienie Krwi bestii).
  celZraniony: { etykieta: "EL.Atut.gdy.celZraniony", cel: true },
  celZaskoczony: { etykieta: "EL.Atut.gdy.celZaskoczony", stan: "zaskoczenie", cel: true },
  // Atakujący ma Urazę, a pierwszy cel nie jest jej źródłem (rules/sprawcy.mjs → celPozaUraza; Obelga: większa kara Urazy).
  celPozaUraza: { etykieta: "EL.Atut.gdy.celPozaUraza", cel: true },
  // Cel ataku jest bestią (aktor typu „bestia”, Polowanie).
  celBestia: { etykieta: "EL.Atut.gdy.celBestia", cel: true },
  // Atakujący ma na pierwszym celu znacznik Celowania (Kruczy Spryt, Sokoli Wzrok).
  celCelowanie: { etykieta: "EL.Atut.gdy.celCelowanie", cel: true },
  // Postać użyła Zasłony (do początku swojej następnej tury): Zasłona ciałem, Świadoma Zasłona.
  zaslona: { etykieta: "EL.Atut.gdy.zaslona", zaslona: true },
  // Pamięć zdarzeń w walce (rules/pamiec.mjs → warunekPamieci): `po` zaszło w tej turze albo rundzie (`okres`), a od tej
  // chwili nie zaszło nic z `przed` („następny Okrzyk”, „pierwszy Atak po Przygotowaniu”); `wczesniej`: przed `po` zaszło też
  // to zdarzenie; `ile`: tyle razy zaszło już `po` (Czwarta Nuta: 3 Okrzyki, więc ten jest czwarty). Przy „ulga” `przed`
  // obejmuje też samo tańsze działanie: po Przygotowaniu tylko pierwsza Pieśń jest darmowa.
  poPrzygotowaniu: { etykieta: "EL.Atut.gdy.poPrzygotowaniu", pamiec: { po: "przygotowanie", okres: "tura" } },
  przygotowanieWRundzie: { etykieta: "EL.Atut.gdy.przygotowanieWRundzie", pamiec: { po: "przygotowanie", okres: "runda" } },
  pierwszyAtakPoPrzygotowaniu: { etykieta: "EL.Atut.gdy.pierwszyAtakPoPrzygotowaniu", pamiec: { po: "przygotowanie", okres: "tura", przed: ["atak"] } },
  pierwszyOkrzykPoPrzygotowaniu: { etykieta: "EL.Atut.gdy.pierwszyOkrzykPoPrzygotowaniu", pamiec: { po: "przygotowanie", okres: "tura", przed: ["okrzyk"] } },
  pierwszyOkrzykPoAtaku: { etykieta: "EL.Atut.gdy.pierwszyOkrzykPoAtaku", pamiec: { po: "atak", okres: "tura", przed: ["okrzyk"] } },
  zaslonaWRundzie: { etykieta: "EL.Atut.gdy.zaslonaWRundzie", pamiec: { po: "zaslona", okres: "runda" } },
  // `wlasnaTura`: twoja ostatnia tura; trwa w cudzych turach, w których się bronisz (Zasłona działa do twojej następnej tury).
  zaslonaPoAtaku: { etykieta: "EL.Atut.gdy.zaslonaPoAtaku", pamiec: { po: "zaslona", okres: "wlasnaTura", wczesniej: "atak" } },
  // Brudna Sztuczka z listy reakcji, z okna ataku bez broni (Zbir, poziom 3) albo z Z Bara! (Kombinacja).
  brudneSztuczkiWRundzie: { etykieta: "EL.Atut.gdy.brudneSztuczkiWRundzie", pamiec: { po: ["uzycie:brudne sztuczki", "uzycie:z bara!"], okres: "runda" } },
  pierwszyAtakPoAnalizie: { etykieta: "EL.Atut.gdy.pierwszyAtakPoAnalizie", pamiec: { po: "uzycie:analiza", okres: "tura", przed: ["atak"] } },
  czwartyOkrzyk: { etykieta: "EL.Atut.gdy.czwartyOkrzyk", pamiec: { po: "okrzyk", okres: "tura", ile: 3 } },
  // Trofeum z Rysia użyte w tej walce mniej niż 3 razy (`max`: także wcale).
  trofeumRysia: { etykieta: "EL.Atut.gdy.trofeumRysia", pamiec: { po: "uzycie:trofeum z rysia", okres: "walka", max: 3 } },
  // Pozycja „darmowe” nie była jeszcze użyta w tej turze (`bez` z samym użyciem; Atak Żmii, Szybkie sterowanie).
  razNaTure: { etykieta: "EL.Atut.gdy.razNaTure", pamiec: { bez: [], okres: "tura" } },
  // To samo raz na rundę (Najwierniejsi).
  razNaRunde: { etykieta: "EL.Atut.gdy.razNaRunde", pamiec: { bez: [], okres: "runda" } },
  // Co najmniej dwa Okrzyki (Tu jestem) albo dwa Ataki (Mordercze Tempo) w tej turze.
  dwaOkrzykiWTurze: { etykieta: "EL.Atut.gdy.dwaOkrzykiWTurze", pamiec: { po: "okrzyk", okres: "tura", min: 2 } },
  dwaAtakiWTurze: { etykieta: "EL.Atut.gdy.dwaAtakiWTurze", pamiec: { po: "atak", okres: "tura", min: 2 } },
  // Pchnięcie z listy reakcji w tej turze: do następnego Ataku (zwykłe Pchnięcie) albo do końca tury (Długie Pchnięcie).
  poPchnieciu: { etykieta: "EL.Atut.gdy.poPchnieciu", pamiec: { po: "uzycie:pchnięcie", okres: "tura", przed: ["atak"] } },
  pchniecieWTurze: { etykieta: "EL.Atut.gdy.pchniecieWTurze", pamiec: { po: "uzycie:pchnięcie", okres: "tura" } },
  // Zasłona w tej turze, jeszcze bez Ataku po niej (Kolczasta Ściana: następny atak jak po Pchnięciu).
  poZaslonieDoAtaku: { etykieta: "EL.Atut.gdy.poZaslonieDoAtaku", pamiec: { po: "zaslona", okres: "tura", przed: ["atak"] } },
  // Trzy Ataki w tej turze (Ślizg).
  trzyAtakiWTurze: { etykieta: "EL.Atut.gdy.trzyAtakiWTurze", pamiec: { po: "atak", okres: "tura", min: 3 } },
  // Świetlisty Znak z listy akcji w tej turze, jeszcze bez Inkantacji po nim (Biali Magowie: +3 kości do następnej).
  poSwietlistymZnaku: { etykieta: "EL.Atut.gdy.poSwietlistymZnaku", pamiec: { po: "uzycie:świetlisty znak", okres: "tura", przed: ["inkantacja"] } },
  // Co najmniej dwa znaczniki Celowania położone w tej turze (documents/actor.mjs → celuj; Magiczne Celowanie).
  dwaZnacznikiCelowania: { etykieta: "EL.Atut.gdy.dwaZnacznikiCelowania", pamiec: { po: "znacznikCelowania", okres: "tura", min: 2 } },
  // Dwa Krwawe Skoki na różnych przeciwników w tej turze (walka/atak.mjs zapisuje „uzycie:<zdolność>@<cel>”; Krwawy Zew).
  dwaKrwaweSkoki: { etykieta: "EL.Atut.gdy.dwaKrwaweSkoki", pamiec: { rozne: "uzycie:krwawy skok@", okres: "tura", min: 2 } },
  // Bez Ruchu w poprzedniej własnej turze (akcja Ruchu z listy albo przesunięty żeton), pozycja jeszcze nieużyta w tej
  // (Zasiek). Wpis każdej własnej tury zapisuje się na jej początku (walka/walka.mjs), więc tura bez zdarzeń też się liczy.
  bezRuchuWPoprzedniejTurze: { etykieta: "EL.Atut.gdy.bezRuchuWPoprzedniejTurze", pamiec: { bez: ["uzycie:ruch", "ruchZetonu"], okres: "poprzedniaWlasnaTura", teraz: "tura" } },
  // Był już Okrzyk w tej walce, a od niego pozycja nieużyta; `okrzyk: "inny"`: okno wyboru ostrzega, gdy to ten sam Okrzyk
  // co poprzedni (walka/magia.mjs → okrzykZPozycji; Wolność Artystyczna).
  innyOkrzyk: { etykieta: "EL.Atut.gdy.innyOkrzyk", pamiec: { po: "okrzyk", okres: "walka" }, okrzyk: "inny" },
  // Preparat użyty w tej turze (zdarzenie „preparat”: rzut, natarcie, podanie, trucizna, Mina; Wycofanie).
  poPreparacie: { etykieta: "EL.Atut.gdy.poPreparacie", pamiec: { po: "preparat", okres: "tura" } },
  // Sterowanie (też Szybkie sterowanie, ZDARZENIA_POCHODNE) w tej rundzie: efekt dla towarzysza zaznaczony w jego oknie
  // (Wyczucie Sterowania, data/actor.mjs → atutyTowarzysza).
  poSterowaniu: { etykieta: "EL.Atut.gdy.poSterowaniu", pamiec: { po: "uzycie:sterowanie", okres: "runda" } },
  // Twój atak zatruł przeciwnika w tej turze (zdarzenie „trucizna”, walka/trucizny.mjs → poNalozeniuTrucizny), a Atak
  // Okazyjny jeszcze nie padł (Moment Słabości).
  poZatruciuCelu: { etykieta: "EL.Atut.gdy.poZatruciuCelu", pamiec: { po: "trucizna", okres: "tura", przed: ["atakOkazyjny"] } },
  // Przygotowanie w ostatniej turze postaci, do początku następnej (Szermiercze Skupienie).
  przygotowanieDoNastepnejTury: { etykieta: "EL.Atut.gdy.przygotowanieDoNastepnejTury", pamiec: { po: "przygotowanie", okres: "wlasnaTura" } },
  // Przeciwnik stracił przytomność od ataku postaci w tej walce (zdarzenie „nokaut”, walka/pamiec.mjs → poTrafieniu). Przy
  // „ulga” działa raz po każdym takim nokaucie: do następnego tańszego działania (Napad, Odruch). `pytaj`: ulga z tym
  // warunkiem jest tylko wtedy, gdy warunek jest spełniony, a wtedy działanie pyta o koszt z nią zaznaczoną (zasada daje
  // ją raz na walkę, więc przy kolejnym nokaucie gracz wybiera zwykły koszt; rules/ulgi.mjs → ulgiKosztu).
  poNokaucie: { etykieta: "EL.Atut.gdy.poNokaucie", pamiec: { po: "nokaut", okres: "walka", pytaj: true } },
  // Inkantacje zapisane w pamięci walki (walka/zdarzenia-magii.mjs): ta Inkantacja jest drugą w rundzie (Ciągłość Inkantacji).
  drugaInkantacjaWRundzie: { etykieta: "EL.Atut.gdy.drugaInkantacjaWRundzie", pamiec: { po: "inkantacja", okres: "runda", ile: 1 } },
  // Akcje i reakcje zapisane w pamięci walki (walka/zdarzenia-akcji.mjs). Przy efektach „darmowe” i „reakcja” warunek
  // podświetla przycisk na liście akcji, a użycie bez niego tylko ostrzega; pozycja „darmowe” kończy swój warunek
  // (Płynny Ruch raz po każdym Dobyciu).
  // Dobycie, Zgarnięcie, Szybka Wymiana albo Zawsze przygotowany w tej turze (Płynny Ruch).
  poDobyciu: { etykieta: "EL.Atut.gdy.poDobyciu", pamiec: { po: ["uzycie:dobycie", "uzycie:zgarnięcie", "uzycie:szybka wymiana", "uzycie:zawsze przygotowany"], okres: "tura" } },
  // Łabędzi Taniec w tej rundzie i od niego jeszcze bez Ataku Okazyjnego (Morderczy Taniec).
  poLabedzimTancu: { etykieta: "EL.Atut.gdy.poLabedzimTancu", pamiec: { po: "uzycie:łabędzi taniec", okres: "runda", przed: ["atakOkazyjny"] } },
  // Postawa Sowy w twojej ostatniej turze (trwa do twojej następnej tury).
  postawaSowy: { etykieta: "EL.Atut.gdy.postawaSowy", pamiec: { po: "uzycie:postawa sowy", okres: "wlasnaTura" } },
  // Dwie takie same reakcje w tej turze (Sowia Strategia; zdarzenia „reakcja:<nazwa>”).
  dwieTakieSameReakcje: { etykieta: "EL.Atut.gdy.dwieTakieSameReakcje", pamiec: { powtorzenie: "reakcja:", min: 2, okres: "tura" } },
  // Postawa Róży użyta drugi raz w twojej turze (premia trwa do twojej następnej tury).
  drugaPostawaRozy: { etykieta: "EL.Atut.gdy.drugaPostawaRozy", pamiec: { po: "uzycie:postawa róży", okres: "wlasnaTura", min: 2 } },
  // Atak z zaznaczonym „W drzazgi!” w tej turze (Mocne uderzenia: darmowa Reakcja Bojowa).
  poWDrzazgach: { etykieta: "EL.Atut.gdy.poWDrzazgach", pamiec: { po: "wDrzazgi", okres: "tura" } },
  // Akcja wybrana przy atucie (nazwa w nawiasie, rules/zdarzenia-akcji.mjs → warunekWyboru) w tej turze (Komendy Bojowe).
  poWybranejAkcji: { etykieta: "EL.Atut.gdy.poWybranejAkcji", pamiec: { wybor: true, okres: "tura" } },
  // Warunki okna zaklęcia (rules/zdarzenia-magii.mjs → warunkiZaklecia): sprawdza je okno Inkantacji z danych zaklęcia, więc
  // działają tylko przy efektach magii (maZawezenieZaklec). `pierwszaEmocja`: zaklęcie tej emocji, którą postać wybrała
  // jako Pierwszą Emocję (pole w sekcji Dzika Magia).
  pierwszaEmocja: { etykieta: "EL.Atut.gdy.pierwszaEmocja", zaklecie: true },
  // Położenie żetonów na mapie (rules/polozenie.mjs, walka/polozenie.mjs): okno rzutu sprawdza je samo, gdy postać
  // (i cel) mają żetony na bieżącej scenie; bez mapy pozycja zostaje do zaznaczenia. Działa tylko przy efektach okna
  // rzutu (maGdyPolozenia). `cel`: położenie wobec pierwszego celu ataku (tylko okno ataku).
  flanka: { etykieta: "EL.Atut.gdy.flanka", polozenie: true, cel: true },
  pelnaFlanka: { etykieta: "EL.Atut.gdy.pelnaFlanka", polozenie: true, cel: true },
  celObok: { etykieta: "EL.Atut.gdy.celObok", polozenie: true, cel: true },
  celNieObok: { etykieta: "EL.Atut.gdy.celNieObok", polozenie: true, cel: true },
  // Cel nie stał obok na początku tury atakującego (początek drogi żetonu w tej turze; Wojna Podjazdowa).
  celNieObokNaPoczatku: { etykieta: "EL.Atut.gdy.celNieObokNaPoczatku", polozenie: true, cel: true },
  // Żaden sojusznik nie stoi obok postaci (Samotny Wilk).
  samotny: { etykieta: "EL.Atut.gdy.samotny", polozenie: true },
  przeciwnikObok: { etykieta: "EL.Atut.gdy.przeciwnikObok", polozenie: true },
  // Postać flankuje któregoś przeciwnika (Wszystko pod kontrolą).
  flankujesz: { etykieta: "EL.Atut.gdy.flankujesz", polozenie: true },
  // Obszary na mapie (walka/polozenie.mjs → warunkiWlasne): żeton postaci stoi w obszarze o tej nazwie. Obszar z karty
  // Emanacji, Inkantacji albo rzutu preparatem nosi nazwę zaklęcia albo receptury. Bez żetonu pozycja zostaje do zaznaczenia.
  wMgle: { etykieta: "EL.Atut.gdy.wMgle", polozenie: true, obszar: "Mgła" },
  wFlakonieOddechu: { etykieta: "EL.Atut.gdy.wFlakonieOddechu", polozenie: true, obszar: "Flakon Oddechu" },
  wPyleCzarnejStali: { etykieta: "EL.Atut.gdy.wPyleCzarnejStali", polozenie: true, obszar: "Pył z Czarnej Stali" },
  // Co najmniej tylu sojuszników stoi obok postaci (Bezpieczna Opoka: jedno darmowe Wzmocnienie za każdych dwóch).
  dwochSojusznikowObok: { etykieta: "EL.Atut.gdy.dwochSojusznikowObok", polozenie: true, sojusznicyObok: 2 },
  czterechSojusznikowObok: { etykieta: "EL.Atut.gdy.czterechSojusznikowObok", polozenie: true, sojusznicyObok: 4 },
  szesciuSojusznikowObok: { etykieta: "EL.Atut.gdy.szesciuSojusznikowObok", polozenie: true, sojusznicyObok: 6 },
  osmiuSojusznikowObok: { etykieta: "EL.Atut.gdy.osmiuSojusznikowObok", polozenie: true, sojusznicyObok: 8 },
  // `postac`: warunek ze stanu postaci, który liczy karta postaci (data/actor.mjs) i lista akcji.
  // Metry przebyte w tej turze (droga żetonu, data/actor.mjs; rules/polozenie.mjs → poSzarzy): co najmniej 5 m (z Trofeum
  // z Dzika 3 m) to Szarża, co najmniej 4 m to rozpęd Rogów. System nie sprawdza linii prostej ani tego, czy cel stoi obok.
  poSzarzy: { etykieta: "EL.Atut.gdy.poSzarzy", postac: true },
  przebyteCzteryMetry: { etykieta: "EL.Atut.gdy.przebyteCzteryMetry", postac: true },
  // Tura bez akcji Ruchu i bez przesunięcia żetonu (Żółwie Tępo; tylko lista akcji, walka/zdarzenia-akcji.mjs → warunkiZMetrow).
  bezRuchuWTurze: { etykieta: "EL.Atut.gdy.bezRuchuWTurze", postac: true },
  // Akcja Ruchu albo przesunięty żeton w tej turze (Bieg Medyka; tylko lista akcji).
  ruchWTurze: { etykieta: "EL.Atut.gdy.ruchWTurze", postac: true },
  // Postać skończyła swoją ostatnią turę bez przeciwnika na sąsiednim polu (zapis MG na końcu tury, walka/polozenie-tury.mjs;
  // Szkoła Łasicy). Trwa do początku jej następnej tury.
  koniecTuryBezPrzeciwnika: { etykieta: "EL.Atut.gdy.koniecTuryBezPrzeciwnika", postac: true },
  // Celowanie postaci i wskazany cel (walka/zdarzenia-akcji.mjs → warunekPozycjiListy, rules/wymagania-celu.mjs): tylko
  // pozycje listy akcji, w walce. Masz na którymś przeciwniku 3 znaczniki Celowania (Ruchome Cienie, Wyrok); wskazany cel
  // jest Zaskoczony, Rozproszony albo bez Reakcji (Znak Śmierci).
  przeciwnikZTrzemaCelowaniami: { etykieta: "EL.Atut.gdy.przeciwnikZTrzemaCelowaniami", postac: true },
  wskazanyZaskoczonyLubBezReakcji: { etykieta: "EL.Atut.gdy.wskazanyZaskoczonyLubBezReakcji", postac: true },
  // Zatrucie postaci sięga maksimum (walka/testy.mjs → wierszeTestu, rules/rany.mjs → pelneZatrucie; Gawędziarz).
  pelneZatrucie: { etykieta: "EL.Atut.gdy.pelneZatrucie", postac: true },
  // Premia nie jest teraz u innej postaci (Analiza Bitewna; flaga `oddanePremie`, walka/efekty-czasowe.mjs → zapiszOddanie).
  premiaNieOddana: { etykieta: "EL.Atut.gdy.premiaNieOddana", postac: true },
  // Użyta reakcja broni Unieruchomienie, jeszcze przed atakiem (data/actor.mjs; Potężne Unieruchomienie). Działa też poza walką.
  poUnieruchomieniu: { etykieta: "EL.Atut.gdy.poUnieruchomieniu", postac: true },
  // Założona broń (rules/bron.mjs → warunkiBroni; tylko pozycje listy akcji, w walce): Szabla (Potężne Cięcie), broń biała
  // albo żadna (Pazury Mazari), dwuręczna bez własnej reakcji Potężny Atak (Specjalizacja w Broni: Dwuręczna).
  zSzabla: { etykieta: "EL.Atut.gdy.zSzabla", postac: true },
  // Trwa efekt maści (receptura rodzaju „masc”), a postać nie używa tarczy (data/actor.mjs; Tatuaż Raka). Działa też poza walką.
  mascBezTarczy: { etykieta: "EL.Atut.gdy.mascBezTarczy", postac: true },
  // Żadna emocja nie ma skupionej Mocy w sekcji Dzika Magia (data/actor.mjs; Czysty Umysł). Działa też poza walką.
  bezSkupionejEmocji: { etykieta: "EL.Atut.gdy.bezSkupionejEmocji", postac: true },
  walkaWrecz: { etykieta: "EL.Atut.gdy.walkaWrecz", postac: true },
  dwurecznaBezPoteznego: { etykieta: "EL.Atut.gdy.dwurecznaBezPoteznego", postac: true },
  // Pierwsza runda walki postaci (walka/zdarzenia-akcji.mjs; tylko pozycje listy akcji; Zawsze przygotowany).
  pierwszaRunda: { etykieta: "EL.Atut.gdy.pierwszaRunda", postac: true },
  // Tura innego walczącego o tym samym nastawieniu żetonu (walka/zdarzenia-akcji.mjs; Dowodzenie Polowe).
  turaSojusznika: { etykieta: "EL.Atut.gdy.turaSojusznika", postac: true },
  // Trafienie przeciwnika z co najmniej 3 Celowania sprzed ataku w tej turze (zdarzenie „trafienie:celowanie3”, walka/pamiec.mjs;
  // Płynne ładowanie, Atak i Obrona). Pozycja „darmowa” zużywa warunek: raz po każdym takim trafieniu.
  poTrafieniuZCelowaniem: { etykieta: "EL.Atut.gdy.poTrafieniuZCelowaniem", pamiec: { po: "trafienie:celowanie3", okres: "tura" } },
  // Dwa ataki dystansowe w tej turze (zdarzenie „atak:dystans”, walka/atak.mjs; Pikujący Sokół).
  // Atak Szablą i atak Puklerzem w tej rundzie (zdarzenia „atak:mlyn:…”, rules/bron.mjs → zdarzeniaMlyna; Kołowrót).
  kolowrot: { etykieta: "EL.Atut.gdy.kolowrot", pamiec: { rozne: "atak:mlyn:", min: 2, okres: "runda" } },
  dwaAtakiDystansowe: { etykieta: "EL.Atut.gdy.dwaAtakiDystansowe", pamiec: { po: "atak:dystans", okres: "tura", min: 2 } },
  // Przygotowanie w twojej ostatniej turze i od niego bez Ruchu (akcja Ruchu albo przesunięty żeton; Postawa Czapli).
  poPrzygotowaniuBezRuchu: { etykieta: "EL.Atut.gdy.poPrzygotowaniuBezRuchu", pamiec: { po: "przygotowanie", okres: "wlasnaTura", przed: ["uzycie:ruch", "ruchZetonu"] } }
};

/**
 * Liczby z pamięci walki i ze stanu postaci dla pola `zaKazde` (rules/pamiec.mjs → liczbaZPamieci): okno rzutu i karta
 * wpisują je same, a gracz może je poprawić w oknie. Inny tekst w `zaKazde` to opis liczby, którą wpisuje gracz.
 * - `zdarzenia` i `okres`: ile razy zaszło któreś z tych zdarzeń w tej turze, rundzie, twojej ostatniej turze albo walce;
 * - `odAtaku`: ile było w tym okresie Reakcji Bojowych od ostatniego ataku (rules/reakcje-bojowe.mjs): zdarzenia z tym początkiem;
 * - `rozne`: ile różnych zdarzeń z tym początkiem (różni trafieni przeciwnicy, różne Okrzyki);
 * - `postac`: liczba ze stanu postaci (metry przebyte w tej turze, stracone Zdrowie, przeciwnicy z Celowaniem).
 */
export const LICZNIKI_ZDARZEN = {
  atakTura: { etykieta: "EL.Atut.liczniki.atakTura", zdarzenia: ["atak"], okres: "tura" },
  atakRunda: { etykieta: "EL.Atut.liczniki.atakRunda", zdarzenia: ["atak"], okres: "runda" },
  atakWlasnaTura: { etykieta: "EL.Atut.liczniki.atakWlasnaTura", zdarzenia: ["atak"], okres: "wlasnaTura" },
  unikRunda: { etykieta: "EL.Atut.liczniki.unikRunda", zdarzenia: ["unik"], okres: "runda" },
  // Użycia i udane użycia Najwierniejszych w tej walce (walka/zdarzenia-akcji.mjs → unikPrzypadlosci): kara do Hartu.
  unikPrzypadlosciWalka: { etykieta: "EL.Atut.liczniki.unikPrzypadlosciWalka", zdarzenia: ["unikPrzypadlosci"], okres: "walka" },
  udanyUnikPrzypadlosciWalka: { etykieta: "EL.Atut.liczniki.udanyUnikPrzypadlosciWalka", zdarzenia: ["unikPrzypadlosci:udany"], okres: "walka" },
  zaslonaParowanieRunda: { etykieta: "EL.Atut.liczniki.zaslonaParowanieRunda", zdarzenia: ["zaslona", "parowanie"], okres: "runda" },
  przeladowanieRunda: { etykieta: "EL.Atut.liczniki.przeladowanieRunda", zdarzenia: ["przeladowanie"], okres: "runda" },
  // Reakcje Bojowe od ostatniego ataku: wszystkie w tej rundzie (Trofeum z Niedźwiedzia) i jedna wybrana w tej turze (Sprawności
  // Bojowe). Więcej Prochu w całej walce, bo opis mówi o następnym ataku, a strzał bywa dopiero w następnej turze.
  reakcjeBojoweRunda: { etykieta: "EL.Atut.liczniki.reakcjeBojoweRunda", odAtaku: "bojowa:", okres: "runda" },
  szybkiePrzeladowanieTura: { etykieta: "EL.Atut.liczniki.szybkiePrzeladowanieTura", odAtaku: "bojowa:szybkie przeładowanie", okres: "tura" },
  pchniecieTura: { etykieta: "EL.Atut.liczniki.pchniecieTura", odAtaku: "bojowa:pchnięcie", okres: "tura" },
  precyzjaTura: { etykieta: "EL.Atut.liczniki.precyzjaTura", odAtaku: "bojowa:precyzja", okres: "tura" },
  wiecejProchu: { etykieta: "EL.Atut.liczniki.wiecejProchu", odAtaku: "bojowa:więcej prochu", okres: "walka" },
  ruchTura: { etykieta: "EL.Atut.liczniki.ruchTura", zdarzenia: ["uzycie:ruch"], okres: "tura", ruch: true },
  ruchWlasnaTura: { etykieta: "EL.Atut.liczniki.ruchWlasnaTura", zdarzenia: ["uzycie:ruch"], okres: "wlasnaTura", ruch: true },
  trafieniPrzeciwnicyTura: { etykieta: "EL.Atut.liczniki.trafieniPrzeciwnicyTura", rozne: "trafienie@", okres: "tura" },
  trafienieDystansWalka: { etykieta: "EL.Atut.liczniki.trafienieDystansWalka", zdarzenia: ["trafienie:dystans"], okres: "walka" },
  sojusznicyOkrzykuTura: { etykieta: "EL.Atut.liczniki.sojusznicyOkrzykuTura", zdarzenia: ["sojusznikOkrzyku"], okres: "tura" },
  inneOkrzykiTura: { etykieta: "EL.Atut.liczniki.inneOkrzykiTura", rozne: "okrzyk:", okres: "tura" },
  // Okrzyki z wcześniejszych tur aż do powtórzenia, bez tych z tej tury (liczy je inneOkrzykiTura; Improwizacja).
  okrzykiDoPowtorzenia: { etykieta: "EL.Atut.liczniki.okrzykiDoPowtorzenia", zaplatanie: true },
  // Przygotowania po Analizie w tej rundzie (ZDARZENIA_POCHODNE; Ofensywna Analiza).
  przygotowaniaPoAnalizie: { etykieta: "EL.Atut.liczniki.przygotowaniaPoAnalizie", zdarzenia: ["przygotowaniePoAnalizie"], okres: "runda" },
  metryTura: { etykieta: "EL.Atut.liczniki.metryTura", postac: "metry" },
  // Metry z całej rundy: ruchy żetonu zapisane w pamięci walki (walka/zdarzenia-akcji.mjs; Zawsze w ruchu).
  metryRunda: { etykieta: "EL.Atut.liczniki.metryRunda", postac: "metryRunda" },
  // Różni przeciwnicy Powaleni w tej rundzie przez kogokolwiek (walka/sprawcy.mjs zapisuje „powalony@<uuid>”; Łowy).
  powaleniPrzeciwnicyRunda: { etykieta: "EL.Atut.liczniki.powaleniPrzeciwnicyRunda", rozne: "powalony@", okres: "runda" },
  // Przeciwnicy Powaleni z kart twoich kolejnych ataków (Seria Snajpera, rules/sprawcy.mjs). `pamiec`: liczba ze stanu
  // postaci, ale postać i tak zapisuje zdarzenia w pamięci walki.
  powaleniaSeria: { etykieta: "EL.Atut.liczniki.powaleniaSeria", postac: "powaleniaSeria", pamiec: true },
  // Tatuaże Mazari na karcie i te z nich, które działają (rules/tatuaze.mjs).
  tatuazeMazari: { etykieta: "EL.Atut.liczniki.tatuazeMazari", postac: "tatuazeMazari" },
  tatuazeAktywne: { etykieta: "EL.Atut.liczniki.tatuazeAktywne", postac: "tatuazeAktywne" },
  straconeZdrowie: { etykieta: "EL.Atut.liczniki.straconeZdrowie", postac: "straconeZdrowie" },
  // Używane tarcze z Ciężarem (data/actor.mjs): Specjalizacja w Tarczy zmniejsza Ciężar każdej o 1.
  tarczeZCiezarem: { etykieta: "EL.Atut.liczniki.tarczeZCiezarem", postac: "tarczeZCiezarem" },
  koscPancerza: { etykieta: "EL.Atut.liczniki.koscPancerza", postac: "koscPancerza" },
  skupioneEmocje: { etykieta: "EL.Atut.liczniki.skupioneEmocje", postac: "skupioneEmocje" },
  przeciwnicyZCelowaniem: { etykieta: "EL.Atut.liczniki.przeciwnicyZCelowaniem", postac: "celowanie" },
  // Podstawowe obrażenia założonej broni improwizowanej (rules/bron.mjs → obrazeniaImprowizowanej). `rozpad`: zaznaczona
  // pozycja niszczy tę broń, więc po rzucie czat o tym przypomina (W drzazgi!).
  obrazeniaImprowizowanej: { etykieta: "EL.Atut.liczniki.obrazeniaImprowizowanej", postac: "obrazeniaImprowizowanej", rozpad: true },
  // Z położenia żetonów (rules/polozenie.mjs): okno rzutu wpisuje je samo, gdy jest mapa; tylko przy kościach i działaniu
  // broni, nie przy stałej premii na karcie.
  metryDoCelu: { etykieta: "EL.Atut.liczniki.metryDoCelu", polozenie: true },
  sojusznicyObok: { etykieta: "EL.Atut.liczniki.sojusznicyObok", polozenie: true },
  flankowaniPrzeciwnicy: { etykieta: "EL.Atut.liczniki.flankowaniPrzeciwnicy", polozenie: true },
  // Z efektów Okrzyków na postaciach (rules/okrzyki.mjs → okrzykiNaPostaci, sojusznicyZOkrzykiem): okno rzutu wpisuje je
  // samo (`okno`), także bez mapy; tylko przy kościach i działaniu broni. `cel`: twoje Okrzyki na celu ataku, a w oknie
  // obrony z karty ataku na atakującym. `okrzyk`: inne postacie na scenie z twoim Okrzykiem o tej nazwie.
  twojeOkrzykiNaCelu: { etykieta: "EL.Atut.liczniki.twojeOkrzykiNaCelu", okno: true, cel: true },
  sojusznicyZOkrzykiemDoAtaku: { etykieta: "EL.Atut.liczniki.sojusznicyZOkrzykiemDoAtaku", okno: true, okrzyk: "Do Ataku" },
  sojusznicyZOkrzykiemDoObrony: { etykieta: "EL.Atut.liczniki.sojusznicyZOkrzykiemDoObrony", okno: true, okrzyk: "Do Obrony" },
  // Poziom Podpalenia pierwszego celu ataku (walka/atak.mjs; Litania Palącego Wrogów). Tylko okno ataku.
  podpalenieCelu: { etykieta: "EL.Atut.liczniki.podpalenieCelu", okno: true, cel: true }
};

/**
 * Warunki celu spoza stanów dla pola `czasowy.wymagaCelu` (rules/wymagania-celu.mjs): ostrzeżenie przy użyciu, gdy
 * wskazany cel go nie spełnia. `bezReakcjiObronnej`: cel nie wykonał w tej turze Uniku, Parowania ani Zasłony (Obrona).
 */
export const WYMAGANIA_CELU = {
  bezReakcjiObronnej: { etykieta: "EL.WymaganiaCelu.bezReakcjiObronnej" }
};

/** Okresy pamięci zdarzeń: tura, runda, ostatnia własna tura postaci (trwa w cudzych turach) i cała walka. */
export const OKRESY_PAMIECI = ["tura", "runda", "wlasnaTura", "walka"];

/** Czy efekt może mieć warunek celu ataku (`gdy: celPowalony`…): tylko efekty, z których korzysta okno ataku. */
export const maGdyCelu = e => ["pula", "bron", "stan", "obrazenia", "celowanie"].includes(e.rodzaj)
  && !(e.rodzaj === "pula" && CELE_OBRONY_PULI.includes(e.cel)) && !(e.rodzaj === "celowanie" && !CELOWANIE_W_ATAKU.includes(e.cel));

/**
 * Czy efekt może mieć warunek położenia żetonów (WARUNKI_GDY z `polozenie`): tylko efekty okna rzutu (kości, działanie
 * broni, stan po trafieniu, Celowanie w ataku), bo położenie sprawdza okno, a nie karta postaci; do tego pozycje listy
 * akcji (`darmowe`, `reakcja`), które lista podświetla, gdy warunek jest spełniony (walka/zdarzenia-akcji.mjs), i darmowe
 * Wzmocnienia w oknie zaklęcia (`inkantacja`, Bezpieczna Opoka).
 */
export const maGdyPolozenia = e => ["pula", "bron", "stan", "obrazenia", "darmowe", "reakcja", "inkantacja"].includes(e.rodzaj) || (e.rodzaj === "celowanie" && CELOWANIE_W_ATAKU.includes(e.cel));

/** Czy efekt może mieć `naPoziom` (wartość razy atrybut albo poziom umiejętności). */
export const maNaPoziom = e => ["statystyka", "pula", "zamiastZbroi", "statystykaCoNajmniej"].includes(e.rodzaj) || (e.rodzaj === "bron" && e.cel !== "zaciecie" && ZA_KAZDE_BRONI.includes(e.cel))
  // Zaklęcia: Trudność albo poziom niższe o atrybut (Intuicyjna Przemiana), darmowe Wzmocnienia równe atrybutowi.
  || (e.rodzaj === "trudnosc" && e.cel === "magia") || (e.rodzaj === "inkantacja" && e.cel !== "bezKoncentracji");

/** Czy efekt może mieć zawężenie do zaklęć (ZAWEZENIA_ZAKLEC): `inkantacja`, `pula: magia` i `trudnosc: magia`. */
export const maZawezenieZaklec = e => e.rodzaj === "inkantacja" || (["pula", "trudnosc"].includes(e.rodzaj) && e.cel === "magia");

export const maZaKazde = e => ["pula", "statystyka"].includes(e.rodzaj) || (e.rodzaj === "bron" && ZA_KAZDE_BRONI.includes(e.cel));

/** Stała premia (`statystyka`) rośnie tylko z liczbą z pamięci (LICZNIKI_ZDARZEN): karta nie ma pola do wpisania liczby. */
export const zaKazdeTylkoZPamieci = e => e.rodzaj === "statystyka";

/** Co atut robi z sakiewką i kwotą na zakupy na początku gry (rules/poczatek.mjs); pusty tryb = bez zmian. */
export const TRYBY_POCZATKU = ["dodaj", "ustaw"];

/**
 * Zaklęcia, których gracz może nauczyć się na początku gry (pole `rodzajeZaklec` atutu): kompendium, typ przedmiotu
 * i atrybut, który musi mieć poziom co najmniej równy poziomowi zaklęcia.
 */
export const ZAKLECIA_POCZATKU = {
  slowo:    { pack: "arkana",      typ: "slowo",    atrybut: "intelekt", etykieta: "EL.Poczatek.rodzajZaklecia.slowo" },
  emanacja: { pack: "dzika-magia", typ: "emanacja", atrybut: "intuicja", etykieta: "EL.Poczatek.rodzajZaklecia.emanacja" },
  wezwanie: { pack: "wiara",       typ: "modlitwa", atrybut: "charyzma", etykieta: "EL.Poczatek.rodzajZaklecia.wezwanie" }
};

/**
 * Rodzaje ataku dla pola `atak` w efektach „bron” i „stan” (rules/atuty.mjs, pasujeDoAtaku); „okazyjny”: Atak Okazyjny,
 * „celowanie”: atak, który zużywa Celowanie (Szkoła Orła).
 */
/**
 * Skrypty atutów (pole `skrypt` atutu, rules/skrypty.mjs): działanie jednorazowe albo zbyt rozbudowane na efekty.
 * Skrypt nie ma ustawień; atut tylko wybiera go z listy. `etykieta`: nazwa na liście w oknie atutu.
 * - `karaBroniKrotkiej`: kto atakuje postać trzymającą broń Krótką, bronią inną niż Krótka, ma 1 kość mniej
 *   (Specjalizacja w Broni: Krótka);
 * - `poUdanymParowaniu`: po Parowaniu, po którym atak chybił, czat pokazuje przycisk „Nałóż” z efektem nakładanym
 *   atutu (pole `czasowy`) na atakującego (Wybicie);
 * - `poChybieniu`: to samo po każdej obronie, po której atak chybił postać (Wyczucie Momentu);
 * - `nalozPoZranieniu`: efekt nakładany cechy (pole `czasowy`) na karcie każdego ataku postaci, przycisk „Nałóż” na
 *   trafionego, gdy trafienie zadało co najmniej 1 Obrażenie Fizyczne (Trucizna Kikimory);
 * - `nalozPoTrafieniuPreparatem`: to samo przy rzucie preparatem, który trafił cel (Bezpośrednie Trafienie);
 * - `nalozNaOznaczonym`: to samo, gdy trafiony jest Oznaczony przez atakującego (Wybicie z rytmu);
 * - `rozpruwanie`: po drugim trafieniu tego samego przeciwnika w jednej turze przeciwnik dostaje Krwawienie
 *   (poziom 1 na 3 tury); liczą się obrażenia zadane z karty ataku (walka/pamiec.mjs);
 * - `tysiacCiec`: atak z akcji tego atutu: +Intuicja do puli, obrażenia broni 0, +1 obrażenie za każde wcześniejsze
 *   trafienie tego przeciwnika Tysiącem Cięć w tej walce;
 * - `rogi`: w ataku bez broni pozycja okna ataku do zaznaczenia (tylko z Szarży, czego system nie sprawdza), która
 *   zastępuje obrażenia broni podwojoną Siłą (Rogi, Droga Baran);
 * - `przytlaczajacaSila`: atak, który chybił, zadaje obrażenia Obuchowe równe połowie Siły (w górę), z przyciskiem
 *   „Zadaj obrażenia” na karcie ataku;
 * - `dwaSztychy`: atak z akcji tego atutu zadaje obrażenia równe Przebiciom (obrażenia broni 0); wiersz okna ataku
 *   nosi nazwę akcji (Dwa Sztychy, Wczepienie bestii…);
 * - `mlyn`: atak z akcji tego atutu obejmuje 2 cele (Młyn);
 * - `zamaszystyAtak`: atak z akcji tego atutu obejmuje 3 cele i zadaje 2 obrażenia mniej (Niedźwiedzia Łapa);
 * - `zamaszystyAtakBestii`: atak z akcji obejmuje 3 cele, bez kary do obrażeń (Zamaszysty Atak bestii z Księgi Bestii);
 * - `macki`: atak z akcji tego atutu obejmuje dowolnie wiele celów, z karą 2 kości (Macki);
 * - `rozpoznanieGruntu`: atak z akcji tego atutu bez Celowania (nie dodaje go ani nie zużywa); trafienie nie zadaje
 *   obrażeń, a karta ataku ma przycisk „Celowanie +1” na trafionym przeciwniku;
 * - `podpalonaBron`, `salamandra`, `ropucha`: preparat alchemiczny w walce (PREPARATY_ATUTOW);
 * - `walniecieTarcza`: po udanym Parowaniu (atak chybił) karta ataku zadaje atakującemu obrażenia Obuchowe równe
 *   Parowaniu obrońcy; `potezneWalniecie` dokłada do nich 1 za każde 2 Przebicia w teście Parowania (Obrońca);
 * - `zolwiaPrzewaga`: po obronie, po której atak chybił, karta ataku zadaje atakującemu obrażenia Fizyczne równe
 *   Przebiciom w teście Obrony (Mazari, Droga Żółw);
 * - `przekierowanie`: po udanym Uniku karta ataku ma przycisk „Przekieruj atak” na wskazanego przeciwnika (Awanturnik);
 * - `odrzucenie`: pozycja okna ataku: Przebicia nie zwiększają obrażeń, a karta podaje, o ile metrów przeciwnik
 *   się przesuwa (Strzelec Wyborowy);
 * - `jednoKlucie`: atak z akcji tej zdolności bez obrażeń broni; gdy omija cały Pancerz, Przebicia liczą się
 *   podwójnie (Mazari, Droga Czapla);
 * - `przedluzeniePiesci`: w ataku bronią improwizowaną okno ma pozycję testu Walką Wręcz (zaznaczoną, gdy nie jest gorsza)
 *   i nie odejmuje kary za broń improwizowaną (Awanturnik);
 * - `zabiSkok`: atak z akcji tej zdolności ma zaznaczoną pozycję Odrzucenia: Przebicia nie zwiększają obrażeń, a karta
 *   podaje, o ile metrów może się przesunąć atakujący (Mazari, Droga Żaba);
 * - `skrzydla`: przy rzucie okno ataku ma pozycję na każdą inną broń miotaną w ręku (wpis z Amunicją: liczba sztuk):
 *   2 kości kary za każdą rzuconą, a trafienie zadaje podstawowe obrażenia każdą bronią (Mazari, Droga Sokół);
 * - `wyrwanieMiotanej`, `krwaweWyrwanie`, `odruchObronny`: przyciski na karcie Dobycia po podniesieniu rzuconej broni
 *   miotanej: obrażenia broni bez Pancerza, „Nałóż” z efektem atutu, darmowa Zasłona (walka/cechy-podnoszenia.mjs);
 *   `wyrwanieMiotanej` i `odebranie` podnoszą też broń swoją pozycją listy akcji, a `odebranie` drugim przyciskiem
 *   na liście „Rzucone”, bez Reakcji (walka/podnoszenie.mjs);
 * - `poZaslonie`: po Zasłonie czat pokazuje przycisk „Nałóż” z efektem nakładanym zdolności (pole `czasowy`),
 *   np. połowa Zasłony dla sojuszników (Bezpieczeństwo), Zasłona dla Wierzchowca (Osłanianie);
 * - `mistrzowskaObrona`: efekt nakładany zdolności „Obrona” trwa do początku następnej tury używającego (Obrońca);
 * - `pomazaniecBozy`: Łaska nałożona na siebie trwa do końca walki (Paladyn); `nieustajacaLaska`: Łaska nałożona
 *   w czasie zaklęcia (Litanii) trwa do jego końca (Żerca). Pole `przedluzenie` { gdy, trwaDo }:
 *   rules/efekty-rodzaje.mjs → przedluzeniaZeSkryptow i trwanieEfektu;
 * - `bezpieczneRozbicie`: zdolność „Rozbicie” dodaje też Zasłonę do Obrony używającego (Zbrojny);
 * - `wspolneOznaczenie`: kto atakuje przeciwnika Oznaczonego przez tę postać, a nie ma na nim Celowania, dostaje
 *   w oknie ataku pozycję za 1 Celowanie (Zwiadowca, Wspólny Cel);
 * - `celowanieTowarzysza`: okno ataku Zwierzęcego Towarzysza ma pozycję z Celowaniem właściciela na celu; atak
 *   towarzysza go nie zużywa (Sokolnik, Wspólny Cel);
 * - `taktykaObronna`: Komenda Broń się działa też na towarzyszy, których żetony sąsiadują z żetonem wybranego
 *   (Mistrz Stada);
 * - `bezpiecznySplot`: Komenda Broń się daje przycisk „Nałóż” z premią do Obrony dla wskazanej postaci (Żmijołap);
 * - `pomocnePrzeczucie`: Szybka Komenda Przeczucie daje przycisk „Nałóż” z efektem nakładanym atutu (Żmijołap);
 * - `pojedynek`: okno Parowania ma pozycję +2 kości za każdy poziom Celowania obrońcy na atakującym (Fechmistrz);
 * - `niewyczuwalnaObecnosc`: okno obrony przeciwnika ma pozycję „bez Intuicji”, zaznaczoną, gdy jest Zaskoczony
 *   (Zabójca);
 * - `wystawienie`: po trafieniu Atakiem Okazyjnym karta ataku ma przycisk Ataku Okazyjnego na trafionego
 *   (Rzezimieszek);
 * - `kontratak`: gdy ktoś zaatakuje tę postać albo jej Zwierzęcego Towarzysza, karta ataku ma przycisk Ataku
 *   Okazyjnego na atakującego (Mistrz Stada);
 * - `treningTowarzysza`: gdy Atak Okazyjny chybi Zwierzęcego Towarzysza tej postaci, karta ataku ma przycisk Ataku
 *   Okazyjnego na atakującego (Treser);
 * - `wscieklyAtak`: po akcji Ataku karta ataku ma przycisk Ataku Okazyjnego tej postaci na ten sam cel (Berserker);
 * - `finta`: chybienie celu, na którym postać miała przed atakiem co najmniej 2 Celowania, daje przycisk jej Ataku
 *   Okazyjnego na ten cel (Fechmistrz);
 * - `mistrzWojny`: trafienie akcją Ataku daje przycisk Ataku Okazyjnego tej postaci na przeciwnika wskazanego
 *   klawiszem T (Wojownik);
 * - `riposta`: po udanym Uniku postaci karta ataku ma przycisk jej Ataku Okazyjnego na atakującego (Zawadiaka);
 * - `odpowiedz`: atak na postać z użytą Zasłoną daje przycisk jej Ataku Okazyjnego na atakującego (Zbrojny);
 * - `karcenie`: atak na Zwierzęcego Towarzysza z Komendą Broń się tej postaci daje przycisk jej Ataku Okazyjnego na
 *   atakującego (Psubrat);
 * - `przygotowanyAtak`: trafienie Zwierzęcego Towarzysza po Przygotowaniu postaci w tej turze daje przycisk jej Ataku
 *   Okazyjnego na trafionego (Psubrat);
 * - `zawiazanieWalka`: akcja Ataku przeciwnika, przy którym stoi postać z użytą Zasłoną, na kogoś innego daje przycisk
 *   jej Ataku Okazyjnego na atakującego (Obrońca);
 * - `odpowiedzStrzalem`: atak przeciwnika Oznaczonego przez postać z przeładowaną bronią daje przycisk jej Ataku
 *   Okazyjnego na atakującego (Strzelec Wyborowy);
 * - `szansa`: sojusznik postaci trafia przeciwnika, a karta ataku ma przy trafionym przycisk jej Ataku Okazyjnego (Wichrzyciel);
 * - `karniak`: przeciwnik z efektem Okrzyku postaci chybia, a karta ataku ma przycisk jej Ataku Okazyjnego na niego
 *   (Prowokator);
 * - `okazjaFlanki`: sojusznik, z którym postać flankuje cel (mapa), trafia go, a karta ma przycisk jej Ataku Okazyjnego
 *   (Rzezimieszek);
 * - przyciski pozycji z listy akcji (rules/skrypty.mjs → POZYCJE_Z_KARTY): `zabieWycofanie` (Oplucie po Żabim Skoku),
 *   `wyzwanie` i `natarcie` (po trafieniu, na trafionego), `przygotowaneNatarcie` (Natarcie po Przygotowaniu także
 *   przy chybieniu), `drwina` (chybiony atak na postać), `okazjaTresera` (chybiony atak na towarzysza z Komendą Broń się);
 * - skrypty efektu nałożonego (`czasowy.skrypty`): `okazjaPoChybieniu` (darmowy Atak Okazyjny obrońcy na atakującego,
 *   który go chybił), `chybienieProwokuje` (chybienie postaci daje Atak Okazyjny przeciwnikowi), `podpaleniePrzyPudle`
 *   (chybiony atak postaci daje przycisk Podpalenia), `zatruciePoFizycznych` (postać dostaje punkt Zatrucia za każde
 *   Obrażenie Fizyczne z karty ataku);
 * - `kietlicz` (broń): każde Przebicie celu to dodatkowy bijak za 2 obrażenia (najwyżej 3), osobna pozycja bez Pancerza;
 * - `dobijajacyStrzal`: trafienie przeciwnika do 10 m od postaci z przeładowaną bronią, przez kogoś innego, daje przycisk
 *   jej Ataku Okazyjnego na trafionego (Zwiadowca). Te trzy szukają postaci na żetonach bieżącej sceny.
 *   Przyciski pojawiają się po obronie, a zasięgu system nie sprawdza (rules/skrypty.mjs → atakiOkazyjne).
 * Celowanie na wszystkich przeciwnikach i wiadomość po nokaucie (rules/nokaut.mjs, walka/nokaut.mjs; przeciwnik to
 * wrogi żeton według nastawienia, zasięgu wzroku system nie sprawdza):
 * - `mistrzowskaSzermierka`: na starcie walki 1 Celowanie na każdym wrogim uczestniku (Fechmistrz);
 * - `postrachBitwy`: przeciwnik stracił przytomność od ataku postaci: 1 Reakcja wraca, czat ma przycisk Ataku
 *   Okazyjnego (Berserker);
 * - `zmyslZabojcy`: to samo zdarzenie, czat ma przycisk „Celowanie na wszystkich” (Zabójca);
 * - `znikajace`: to samo zdarzenie, także od ataku Zwierzęcego Towarzysza: czat przypomina o Skoku (Pan Kotów).
 * Położenie żetonów (walka/polozenie.mjs, rules/polozenie.mjs); działają, gdy postacie mają żetony na bieżącej scenie:
 * - `ciosWPlecy`: atak wręcz z flanki (Pełnej albo Półflanki) to atak z Zaskoczenia: pozycja okna ataku, zaznaczona
 *   sama; cel broni się jak Zaskoczony (Łotr);
 * - `przyczajonaCzapla`: atak na przeciwnika, który nie stoi obok, to atak z Zaskoczenia (Mazari, Droga Czapla);
 * - `dziuraWCalym`: przeciwnik obok postaci jest dla niej w Pełni Flankowany, także bez sojusznika (Rzezimieszek);
 * - `zwierzecaFlanka`: gdy Zwierzęcy Towarzysz stoi obok celu, atak postaci jest jak z Pełnej Flanki (Władca Bestii);
 * - `kociaFlanka`: gdy Zwierzęcy Towarzysz stoi obok właściciela, atak towarzysza jest jak z Pełnej Flanki (Pan Kotów);
 * - `polflankaJakPelna`: atak z Półflanki liczy się jak z Pełnej Flanki (Trofeum z Wilka, przedmiot);
 * - `flankaBezBroni`: postać liczy się do flanki sojusznika także bez dobytej broni białej (Pięściarz);
 * - `osaczenieZFlanki`: przeciwnik, przy którym postać stoi na Pełnej Flance, jest Osaczony (Rzezimieszek);
 * - `osaczenieZTowarzyszem`: przeciwnik, przy którym postać i jej Zwierzęcy Towarzysz stoją na Pełnej Flance, jest
 *   Osaczony (Psubrat);
 * - `nieuchwytny`: do Osaczenia postaci potrzeba o jednego przeciwnika więcej (Nieuchwytny);
 * - `wypad`: zasięg broni białej +1 m za każde 2 znaczniki Celowania na atakowanym celu (Fechmistrz);
 * - `wezowaFlanka`: gdy żeton Zwierzęcego Towarzysza stoi na polu właściciela (Oplecenie), atak towarzysza jest jak
 *   z Pełnej Flanki (Żmijołap).
 * Atak z Zaskoczenia z przebiegu walki (pole `zaskoczenie`, rules/zaskoczenie.mjs): pozycja okna ataku „Atak
 * z Zaskoczenia”, zaznaczona sama, gdy warunek jest spełniony (bez walki do zaznaczenia):
 * - `ciosZnikad`: pierwszy atak w turze (Łotr);
 * - `przewaga`: atak Bronią Improwizowaną po Zgarnięciu w tej turze (Awanturnik);
 * - `zaskakujacyCios`: atak z ramki Grad Ciosów (Zbir);
 * - `niespodziewanyStrzal`: atak na cel, którego postać jeszcze nie atakowała w tej walce (Snajper);
 * - `blyskawiczneNatarcie`: pierwszy atak po akcji Błyskawiczne Natarcie (Turak);
 * - `lotSmierci`, `skrycie` (`towarzysz`: skrypt właściciela w ataku towarzysza): pierwszy atak towarzysza po Komendzie
 *   Pikuj, a po Komendzie Broń się tylko w tej samej turze (Sokolnik, Żmijołap);
 * - `morderczeStrzaly`: Krwawiący przeciwnik jest dla postaci Oznaczony: kości z atutów przy Oznaczonym celu, Po nogach,
 *   a po ataku zostaje mu 1 znacznik Celowania (Stalomiot).
 * Rzut preparatem (przycisk „Rzuć” w panelu Alchemii, rules/rzut.mjs, walka/preparaty.mjs):
 * - `podpalenie`: pozycja listy akcji to atak Oliwą z ręki (wręcz); Przebicia zadają Obrażenia Fizyczne (Piroman);
 * - `chlust`: Podpalenie obejmuje do 3 celów obok ciebie i obok siebie (Piroman);
 * - `falaGoraca`: trafienie Oliwą daje przycisk „Nałóż” z 1 poziomem Podpalenia za każde 2 Przebicia (Piroman);
 * - `wybuchOgnia`: efekt rzuconej Oliwy ma drugi przycisk „Nałóż” (dwukrotnie, Piroman);
 * - `wiecejProchu`: okno rzutu Petardą ma pozycję +2 obrażeń, zaznaczoną po Więcej Prochu w tej turze (Saper);
 * - `pelnaMoc`: Petardy przebijają 1 punkt Pancerza (Saper);
 * - `zmylka`: pozycja listy akcji to rzut Petardą; trafieni są Zaskoczeni do końca twojej tury (przycisk „Nałóż”, Saper);
 * - `bombardowanie`: drugie trafienie Petardą w rundzie daje na karcie przycisk Powalenia (Saper);
 * - `mina`: przy „Rzuć” Petardą wybór „Zostaw Minę na swoim polu” (obszar Miny, walka/obszary-petardy.mjs, Saper);
 * - `opoznionyZaplon`: przy „Rzuć” Petardą wybór „Rzuć jako Minę”; Miny zadają +2 obrażenia w strefie 1 (Saper);
 * - `akademiaZagwi`: trafienie preparatem zadaje osobne 1 Obrażenie Fizyczne bez Pancerza, a karta wybuchu Oliwy, Pyłu
 *   i Petardy ma „Zadaj 1 bez Pancerza” dla każdego w obszarze (atut Akademia w Żagwi).
 * Ataki specjalne (walka/atak.mjs; podpowiedź celów z mapy, cele wskazuje gracz):
 * - `mlyniec`: atak z ramki na wszystkich w zasięgu broni białej, także sojuszników (Berserker);
 * - `szpica`, `przeszywajacePchniecie`: atak z ramki na wszystkich na linii od ciebie przez pierwszy cel w zasięgu
 *   broni (Gwardzista; Elear: Atak Okazyjny, ostrzeżenie bez broni kawaleryjskiej);
 * - `naciecie`: atak z ramki na sąsiadujących przeciwników w zasięgu z twoim Celowaniem (Truciciel);
 * - `naPrzestrzal`: atak dystansowy na kilka celów: pierwszy to cel główny, pozostali na linii strzału przed nim
 *   dostają 1 obrażenie przez Pancerz bez testu Obrony (Strzelec; rules/linia.mjs);
 * - `poNogach`: Oznaczeni na linii strzału dostają podstawowe obrażenia broni (Łowca);
 * - `krwaweDziury`: drugie trafienie Na Przestrzał w turze daje przycisk Krwawienia (Stalomiot);
 * - `strzalyZBliska`: pozycja okna ataku: Na Przestrzał zadaje 2 obrażenia (główny cel do 10 m, z mapy; Zwiadowca);
 * - `naWylot`: pierwsza postać za głównym celem (do 2 m od niego) dostaje połowę jego obrażeń (Snajper).
 * - `polmiecz`: atak bronią dwuręczną na cel z Precyzją, który nie stoi obok: okno ataku ostrzega (Półmiecz);
 * - `celObok`: zdolność z listy akcji działa na postać obok: lista ostrzega, gdy wskazany żeton nie stoi obok
 *   (Obrońca, Obrona). Ataki ze skryptem `zamaszystyAtak` i `zamaszystyAtakBestii` ostrzegają, gdy cel nie stoi obok
 *   atakującego albo obok innego celu;
 * - `odslonienieTowarzysza`: atak Zwierzęcego Towarzysza z flanki daje na karcie ataku przycisk „Nałóż” z efektem
 *   nakładanym zdolności (pole `czasowy`) na trafionego (Treser, Odsłonienie).
 * Obszary na mapie (walka/obszary-zdolnosci.mjs, rules/obszary-zdolnosci.mjs; obszar kładzie gracz):
 * - `bombaDymna`: reakcja Zawsze pod ręką pozwala wybrać też Pył; wybrany Pył idzie do rzutu preparatem w ramach tej
 *   reakcji (Cień);
 * - `ostrzePylu`: atak postaci, której żeton stoi w obszarze Pyłu, to atak z Zaskoczenia: pozycja okna ataku,
 *   zaznaczona sama (Cień);
 * - `proszenie`: atak z akcji tej zdolności z garścią Pyłu: „Nałóż” efektu Pyłu na trafionym i przycisk „Połóż obszar”
 *   Pyłu na jedno pole (Mazari, Droga Motyl);
 * - `taniecMotyla`: atak z akcji tej zdolności na wszystkich w obszarach Pyłu w zasięgu broni; przed oknem ataku system
 *   sam wskazuje ich jako cele (Mazari, Droga Motyl);
 * - `zioniecie`, `trujacyRzyg`: akcja tej zdolności to test Alchemii z Oliwą albo trucizną, po którym gracz kładzie
 *   stożek o długości równej sukcesom, z przyciskiem „Nałóż” efektu receptury (Piroman; Mazari, Droga Żaba);
 * - `jezykPlomieni`: akcja tej zdolności to test Walki Wręcz, po którym gracz kładzie linię 1 m za każde 2 sukcesy,
 *   z przyciskiem „Nałóż” Oliwy z Tatuażu Salamandry (Mazari, Droga Salamandra);
 * - `wybuchSalamandry`: karta natarcia Oliwą (Tatuaż Salamandry) ma przycisk „Połóż obszar” Oliwy (Mazari, Droga
 *   Salamandra).
 * Karty skutków obszarów (walka/obszary-skutki.mjs, rules/obszary-skutki.mjs → SKUTKI_ZDOLNOSCI; system nic nie nakłada
 * sam, karta ma przyciski):
 * - `duszacaMieszanka`: przeciwnik, który zaczyna turę w dwóch różnych Pyłach postaci, dostaje kartę z 3 obrażeniami
 *   Obuchowymi (Cień);
 * - `wysokieStezenie`: postać, która wyszła z Pyłu, dostaje jego efekt jeszcze raz na początku swojej tury (Cień);
 * - `topienie`: przeciwnik, który kończy turę w obszarze zaklęcia postaci, dostaje kartę z 2 obrażeniami Obuchowymi
 *   i uwagą o Żywiole Wody (Błękitne Czarodziejki);
 * - `uchwytWody`: przeciwnik, który zaczyna turę w obszarze zaklęcia postaci, dostaje kartę z Unieruchomieniem
 *   i uwagą o Słowie Woda (Błękitne Czarodziejki).
 * Dawki trucizny na broni i dłoniach (rules/trucizny.mjs, walka/trucizny.mjs; przycisk „Nałóż na broń” w panelu Alchemii):
 * - `truciznaNaDlonie`: „Nałóż na broń” pozwala wybrać też prawą albo lewą dłoń, a atak bez broni aktywuje truciznę
 *   z dłoni (Mazari, Tatuaż Skorpiona);
 * - `szczypce`: trafienie bez broni aktywuje 2 dawki zamiast 1 (Mazari, Szczypce);
 * - `zadlo`: atak z ramki tej zdolności aktywuje wszystkie dawki dłoni (Mazari, Żądło);
 * - `jednomierne`: trucizna nałożona na jedną dłoń trafia też na drugą w tej samej liczbie dawek (Mazari, Jednomierne
 *   nakładanie);
 * - `jad`: atak, który dobija do 2 dawek tej samej trucizny na jednym celu w turze, daje trzecią (Mazari, Jad);
 * - `uklucie`: +1 aktywowana dawka za każde 2 znaczniki Celowania na celu (Truciciel, Ukłucie);
 * - `doKrwiobiegu`: pierwszy atak z trucizną po reakcji Do Krwiobiegu w tej turze zadaje 2 Zatrucia więcej: pozycja okna
 *   ataku, zaznaczona sama (Truciciel);
 * - `wstrzas`: atak z trucizną inną niż ta, którą cel dostał od ciebie w tej turze, daje drugi przycisk „Nałóż”
 *   z 3 obrażeniami Ogłuszającymi (Truciciel, Wstrząs);
 * - `mistrzTrucia`: aktywacja zużywa o 1 dawkę mniej (Truciciel, Mistrz Trucia).
 * `zdolnosc`: skrypt zmienia zdolność o tej nazwie (pozycję z listy akcji albo efekt nakładany); `koniec`: nowy koniec
 * efektu nakładanego tej zdolności (KONIEC_EFEKTU).
 */
/**
 * Zdarzenia dopisywane przy zapisie (rules/pamiec.mjs → zdarzeniaPochodne): po zdarzeniu z klucza dopisuje `zapisz`,
 * gdy w okresie zaszło już `jesli` (bez `jesli`: zawsze). Ofensywna Analiza: każde Przygotowanie po Analizie w tej rundzie;
 * Szybkie sterowanie liczy się jak Sterowanie (Chwila namysłu, Wyczucie Sterowania).
 */
export const ZDARZENIA_POCHODNE = {
  przygotowanie: [{ jesli: "uzycie:analiza", okres: "runda", zapisz: "przygotowaniePoAnalizie" }],
  "uzycie:szybkie sterowanie": [{ zapisz: "uzycie:sterowanie" }]
};

export const SKRYPTY_ATUTOW = {
  dwaTreningi: { etykieta: "EL.Atut.skrypty.dwaTreningi" },
  karaBroniKrotkiej: { etykieta: "EL.Atut.skrypty.karaBroniKrotkiej" },
  poUdanymParowaniu: { etykieta: "EL.Atut.skrypty.poUdanymParowaniu" },
  poChybieniu: { etykieta: "EL.Atut.skrypty.poChybieniu" },
  nalozPoZranieniu: { etykieta: "EL.Atut.skrypty.nalozPoZranieniu" },
  nalozPoTrafieniuPreparatem: { etykieta: "EL.Atut.skrypty.nalozPoTrafieniuPreparatem" },
  nalozNaOznaczonym: { etykieta: "EL.Atut.skrypty.nalozNaOznaczonym" },
  rozpruwanie: { etykieta: "EL.Atut.skrypty.rozpruwanie" },
  tysiacCiec: { etykieta: "EL.Atut.skrypty.tysiacCiec" },
  przytlaczajacaSila: { etykieta: "EL.Atut.skrypty.przytlaczajacaSila" },
  rogi: { etykieta: "EL.Atut.skrypty.rogi" },
  dwaSztychy: { etykieta: "EL.Atut.skrypty.dwaSztychy" },
  rozpoznanieGruntu: { etykieta: "EL.Atut.skrypty.rozpoznanieGruntu" },
  mlyn: { etykieta: "EL.Atut.skrypty.mlyn" },
  zamaszystyAtak: { etykieta: "EL.Atut.skrypty.zamaszystyAtak" },
  zamaszystyAtakBestii: { etykieta: "EL.Atut.skrypty.zamaszystyAtakBestii" },
  macki: { etykieta: "EL.Atut.skrypty.macki" },
  podpalonaBron: { etykieta: "EL.Atut.skrypty.podpalonaBron" },
  salamandra: { etykieta: "EL.Atut.skrypty.salamandra" },
  ropucha: { etykieta: "EL.Atut.skrypty.ropucha" },
  walniecieTarcza: { etykieta: "EL.Atut.skrypty.walniecieTarcza" },
  potezneWalniecie: { etykieta: "EL.Atut.skrypty.potezneWalniecie" },
  zolwiaPrzewaga: { etykieta: "EL.Atut.skrypty.zolwiaPrzewaga" },
  przekierowanie: { etykieta: "EL.Atut.skrypty.przekierowanie" },
  odrzucenie: { etykieta: "EL.Atut.skrypty.odrzucenie" },
  jednoKlucie: { etykieta: "EL.Atut.skrypty.jednoKlucie" },
  zabiSkok: { etykieta: "EL.Atut.skrypty.zabiSkok" },
  przedluzeniePiesci: { etykieta: "EL.Atut.skrypty.przedluzeniePiesci" },
  skrzydla: { etykieta: "EL.Atut.skrypty.skrzydla" },
  wyrwanieMiotanej: { etykieta: "EL.Atut.skrypty.wyrwanieMiotanej" },
  krwaweWyrwanie: { etykieta: "EL.Atut.skrypty.krwaweWyrwanie" },
  odebranie: { etykieta: "EL.Atut.skrypty.odebranie" },
  odruchObronny: { etykieta: "EL.Atut.skrypty.odruchObronny" },
  poZaslonie: { etykieta: "EL.Atut.skrypty.poZaslonie" },
  mistrzowskaObrona: { etykieta: "EL.Atut.skrypty.mistrzowskaObrona", zdolnosc: "Obrona", koniec: "nastepnaTuraUzywajacego" },
  pomazaniecBozy: { etykieta: "EL.Atut.skrypty.pomazaniecBozy", zdolnosc: "Łaska", przedluzenie: { gdy: "naSiebie", trwaDo: "walka" } },
  nieustajacaLaska: { etykieta: "EL.Atut.skrypty.nieustajacaLaska", zdolnosc: "Łaska", przedluzenie: { gdy: "", trwaDo: "zaklecie" } },
  bezpieczneRozbicie: { etykieta: "EL.Atut.skrypty.bezpieczneRozbicie", zdolnosc: "Rozbicie" },
  wspolneOznaczenie: { etykieta: "EL.Atut.skrypty.wspolneOznaczenie" },
  celowanieTowarzysza: { etykieta: "EL.Atut.skrypty.celowanieTowarzysza" },
  taktykaObronna: { etykieta: "EL.Atut.skrypty.taktykaObronna" },
  bezpiecznySplot: { etykieta: "EL.Atut.skrypty.bezpiecznySplot" },
  pomocnePrzeczucie: { etykieta: "EL.Atut.skrypty.pomocnePrzeczucie" },
  pojedynek: { etykieta: "EL.Atut.skrypty.pojedynek" },
  niewyczuwalnaObecnosc: { etykieta: "EL.Atut.skrypty.niewyczuwalnaObecnosc" },
  wystawienie: { etykieta: "EL.Atut.skrypty.wystawienie" },
  kontratak: { etykieta: "EL.Atut.skrypty.kontratak" },
  treningTowarzysza: { etykieta: "EL.Atut.skrypty.treningTowarzysza" },
  wscieklyAtak: { etykieta: "EL.Atut.skrypty.wscieklyAtak" },
  finta: { etykieta: "EL.Atut.skrypty.finta" },
  mistrzWojny: { etykieta: "EL.Atut.skrypty.mistrzWojny" },
  riposta: { etykieta: "EL.Atut.skrypty.riposta" },
  odpowiedz: { etykieta: "EL.Atut.skrypty.odpowiedz" },
  karcenie: { etykieta: "EL.Atut.skrypty.karcenie" },
  przygotowanyAtak: { etykieta: "EL.Atut.skrypty.przygotowanyAtak" },
  zawiazanieWalka: { etykieta: "EL.Atut.skrypty.zawiazanieWalka" },
  odpowiedzStrzalem: { etykieta: "EL.Atut.skrypty.odpowiedzStrzalem" },
  dobijajacyStrzal: { etykieta: "EL.Atut.skrypty.dobijajacyStrzal" },
  szansa: { etykieta: "EL.Atut.skrypty.szansa" },
  karniak: { etykieta: "EL.Atut.skrypty.karniak" },
  // Przyciski pozycji listy akcji z karty ataku (rules/skrypty.mjs → POZYCJE_Z_KARTY, atakiOkazyjne).
  zabieWycofanie: { etykieta: "EL.Atut.skrypty.zabieWycofanie" },
  wyzwanie: { etykieta: "EL.Atut.skrypty.wyzwanie" },
  drwina: { etykieta: "EL.Atut.skrypty.drwina" },
  natarcie: { etykieta: "EL.Atut.skrypty.natarcie" },
  przygotowaneNatarcie: { etykieta: "EL.Atut.skrypty.przygotowaneNatarcie" },
  okazjaTresera: { etykieta: "EL.Atut.skrypty.okazjaTresera" },
  okazjaFlanki: { etykieta: "EL.Atut.skrypty.okazjaFlanki" },
  // Skrypty efektu nałożonego (pole `czasowy.skrypty`, Litanie): działają u postaci, dopóki trwa efekt.
  okazjaPoChybieniu: { etykieta: "EL.Atut.skrypty.okazjaPoChybieniu" },
  chybienieProwokuje: { etykieta: "EL.Atut.skrypty.chybienieProwokuje" },
  podpaleniePrzyPudle: { etykieta: "EL.Atut.skrypty.podpaleniePrzyPudle" },
  zatruciePoFizycznych: { etykieta: "EL.Atut.skrypty.zatruciePoFizycznych" },
  // Trzecie Oko (Strzyga): atakujący bez Celowania na tej postaci dostaje na karcie ataku przycisk testu Hartu (Trudność 2),
  // a po porażce traci Akcję (walka/atak.mjs → okazjeAtaku, czat/karty.mjs → trzecieOkoZKarty).
  trzecieOko: { etykieta: "EL.Atut.skrypty.trzecieOko" },
  // Kopia (skrypt broni) i Kopiejnik (Elear): po trafieniu kopią przycisk rzutu k6 na złamanie, próg 3 albo 2
  // (rules/skrypty.mjs → PROG_KOPII, czat/karty.mjs → kopiaZKarty).
  kopia: { etykieta: "EL.Atut.skrypty.kopia" },
  kopiejnik: { etykieta: "EL.Atut.skrypty.kopiejnik" },
  // Powrót do zdrowia (Brązowi Magowie): Zamknięcie Formuły Welesa daje kartę „Nałóż” z leczeniem razy Przebicia (walka/arkana.mjs).
  powrotDoZdrowia: { etykieta: "EL.Atut.skrypty.powrotDoZdrowia" },
  // Nałożenie Dłoni (Kapelan): pozycja listy robi test Magii jako Inkantację Wiary (Koncentracja, podtrzymanie Litanii)
  // i kartę „Nałóż” z leczeniem razy sukcesy / 3 (walka/wiara.mjs → nalozenieDloni).
  nalozenieDloni: { etykieta: "EL.Atut.skrypty.nalozenieDloni" },
  // Zaczepienie w sobie, Nieustająca Przemiana, Szybki Prefiks: Na Siebie, Słowo Transformacji albo Wolne Słowo w reakcji
  // bez ostrzeżenia w oknie Inkantacji (rules/zdarzenia-magii.mjs → REAKCJE_SLOW).
  zaczepienieWSobie: { etykieta: "EL.Atut.skrypty.zaczepienieWSobie" },
  nieustajacaPrzemiana: { etykieta: "EL.Atut.skrypty.nieustajacaPrzemiana" },
  szybkiPrefiks: { etykieta: "EL.Atut.skrypty.szybkiPrefiks" },
  // Więź Stada, Sfora: ramka towarzyszy ostrzega o limicie z Intuicji (rules/towarzysze.mjs → limitTowarzyszy).
  wiezStada: { etykieta: "EL.Atut.skrypty.wiezStada" },
  sfora: { etykieta: "EL.Atut.skrypty.sfora" },
  // Szkoła Młyna: Puklerz w ręku nie odbiera premii Szermierczej, a atak bronią o nazwie „Puklerz” ją dostaje (walka/atak.mjs).
  szkolaMlyna: { etykieta: "EL.Atut.skrypty.szkolaMlyna" },
  kietlicz: { etykieta: "EL.Atut.skrypty.kietlicz" },
  // Klucznik (broń): Potężny Atak daje od razu darmową Precyzję (documents/actor.mjs → poteznyAtak).
  klucznik: { etykieta: "EL.Atut.skrypty.klucznik" },
  ciosWPlecy: { etykieta: "EL.Atut.skrypty.ciosWPlecy" },
  przyczajonaCzapla: { etykieta: "EL.Atut.skrypty.przyczajonaCzapla" },
  dziuraWCalym: { etykieta: "EL.Atut.skrypty.dziuraWCalym" },
  zwierzecaFlanka: { etykieta: "EL.Atut.skrypty.zwierzecaFlanka" },
  kociaFlanka: { etykieta: "EL.Atut.skrypty.kociaFlanka" },
  polflankaJakPelna: { etykieta: "EL.Atut.skrypty.polflankaJakPelna" },
  // Położenie żetonów (walka/polozenie.mjs, walka/polozenie-ruchu.mjs, walka/polozenie-tury.mjs):
  // Trofeum z Dzika: Szarża wymaga 3 m zamiast 5 (warunek `poSzarzy`).
  krotkaSzarza: { etykieta: "EL.Atut.skrypty.krotkaSzarza" },
  // Kaczątko (tarcza w użyciu): użytkownik nie może zostać Osaczony (okno obrony nie daje kary Osaczenia), a jego użyta
  // Zasłona daje 1 kość Obrony więcej za każdego przeciwnika obok.
  nieOsaczony: { etykieta: "EL.Atut.skrypty.nieOsaczony" },
  // Okrążenie: pole ataku, które tworzy flankę z polem początku tury, daje flankę w oknie ataku.
  okrazenie: { etykieta: "EL.Atut.skrypty.okrazenie" },
  // Otoczenie (Wilk): atak z flanki po ruchu w tej turze to atak z Zaskoczenia.
  otoczenie: { etykieta: "EL.Atut.skrypty.otoczenie" },
  // Zaskakujący Skok (Pantera, Wargin): pierwszy atak po Skoku w tej turze na przeciwnika obok to atak z Zaskoczenia.
  zaskakujacySkok: { etykieta: "EL.Atut.skrypty.zaskakujacySkok", pamiec: true },
  // Przyczajony w dymie (Cień): przeciwnik, który rusza się po obszarze Pyłu postaci, daje kartę z jej Atakiem Okazyjnym.
  przyczajonyWDymie: { etykieta: "EL.Atut.skrypty.przyczajonyWDymie" },
  // Postawa Strzelecka (Łowca): po Przygotowaniu Oznaczony przeciwnik, który rusza się w zasięgu naładowanej broni
  // dystansowej, daje kartę z Atakiem Okazyjnym.
  postawaStrzelecka: { etykieta: "EL.Atut.skrypty.postawaStrzelecka", pamiec: true },
  // Kontrola (Treser): po Przygotowaniu ruch przeciwnika w zasięgu ataku towarzysza daje kartę z przypomnieniem o Okazji!.
  kontrola: { etykieta: "EL.Atut.skrypty.kontrola", pamiec: true },
  // Znienacka (Rzezimieszek): ruch zakończony na Pełnej Flance przeciwnika daje kartę z Atakiem Okazyjnym na niego.
  znienacka: { etykieta: "EL.Atut.skrypty.znienacka" },
  // Pogoń (Turak): przeciwnik, który wychodzi z zasięgu broni białej postaci, daje kartę z przypomnieniem o Pogoni.
  pogon: { etykieta: "EL.Atut.skrypty.pogon" },
  // Oprawca. Pognębienie: Okrzyk nałożony na przeciwnika daje kartę z Atakiem Okazyjnym na niego (walka/okrzyki.mjs).
  // Rzeźnia: pierwsze Pognębienie w turze bez Reakcji i poza limitem Ataków Okazyjnych (walka/zdarzenia-magii.mjs,
  // walka/atak.mjs). Rozjuszenie: darmowe Wzmocnienie Okrzyku za każde trafienie celu w tej turze (walka/magia.mjs).
  pognebienie: { etykieta: "EL.Atut.skrypty.pognebienie" },
  rzeznia: { etykieta: "EL.Atut.skrypty.rzeznia", pamiec: true },
  rozjuszenie: { etykieta: "EL.Atut.skrypty.rozjuszenie" },
  // Zamęt (Wichrzyciel): pierwszy ruch po reakcji Zamęt wypisuje w czacie postacie mijane po drodze.
  zamet: { etykieta: "EL.Atut.skrypty.zamet", pamiec: true },
  // Smycz (Róża Cieni): początek tury obok postaci pod twoim Zaklęciem Umysłu zapisuje Przygotowanie w pamięci walki.
  smycz: { etykieta: "EL.Atut.skrypty.smycz", pamiec: true },
  // Niewinność (Róża Cieni): okno ataku na postać ostrzega, gdy stoi ona obok postaci pod jej Zaklęciem Umysłu.
  niewinnosc: { etykieta: "EL.Atut.skrypty.niewinnosc" },
  // Stróż (Brzeżyk Stróżujący): sojusznik obok bestii ma w oknie obrony 1 punkt Obrony więcej.
  stroz: { etykieta: "EL.Atut.skrypty.stroz" },
  // Wyczulone Zmysły: Oślepiony atakuje bez ostrzeżenia cele w odległości (w metrach) równej Intuicji.
  wyczuloneZmysly: { etykieta: "EL.Atut.skrypty.wyczuloneZmysly" },
  // Szeroki Zamach: okno ataku z Zamachem ostrzega, gdy między celami stoi inna postać.
  szerokiZamach: { etykieta: "EL.Atut.skrypty.szerokiZamach" },
  // Potężny Zamach: atak po tej reakcji w tej turze wypisuje postacie wokół celu, które dostają te same obrażenia.
  poteznyZamach: { etykieta: "EL.Atut.skrypty.poteznyZamach", pamiec: true },
  // Lęk przed rodzajem broni i typem Bestii: na początku tury obok takiego przeciwnika czat przypomina o Odskoku
  // (rodzaj broni albo typ Bestii w nawiasie w nazwie atutu).
  lekPrzedBronia: { etykieta: "EL.Atut.skrypty.lekPrzedBronia" },
  lekPrzedBestia: { etykieta: "EL.Atut.skrypty.lekPrzedBestia" },
  // Lęk przed Magią i Alchemią (walka/polozenie-tury.mjs → przypomnijLek): Inkantacja tego rodzaju Magii albo użycie
  // takiego preparatu obok postaci (rzut: obok celów) daje kartę z przypomnieniem o Ucieczce (rodzaj w nawiasie w nazwie atutu).
  // Niespodziewany wypad: atak wręcz na cel co najmniej 2 m dalej (zasięg z Wypadu) to atak z Zaskoczenia (walka/atak.mjs).
  niespodziewanyWypad: { etykieta: "EL.Atut.skrypty.niespodziewanyWypad" },
  lekPrzedMagia: { etykieta: "EL.Atut.skrypty.lekPrzedMagia" },
  lekPrzedAlchemia: { etykieta: "EL.Atut.skrypty.lekPrzedAlchemia" },
  // Pętla: ruch po co najmniej 3 polach obok przeciwnika przypomina w czacie o reakcji Pętla (walka/polozenie-ruchu.mjs).
  petla: { etykieta: "EL.Atut.skrypty.petla" },
  // Stożek Jadu (bazyliszek): atak z akcji obejmuje postacie w stożku 3 m i zadaje 2 obrażenia (KSZTALTY_ZDOLNOSCI).
  stozekJadu: { etykieta: "EL.Atut.skrypty.stozekJadu" },
  // W Niebo (Sokolnik): po tej Komendzie okno ataku innego niż dystansowy na ptaka ostrzega, że go nie sięga (walka/atak.mjs).
  wNiebo: { etykieta: "EL.Atut.skrypty.wNiebo", pamiec: true },
  // Przerażające Wizje i Koszmar (Szarzy Magowie): karta reakcji wypisuje przeciwników w obszarach Iluzji postaci,
  // a z Koszmarem wskazuje ich wszystkich (walka/zdolnosci.mjs, walka/polozenie.mjs → przeciwnicyWIluzjach).
  przerazajaceWizje: { etykieta: "EL.Atut.skrypty.przerazajaceWizje" },
  koszmar: { etykieta: "EL.Atut.skrypty.koszmar" },
  // Zniknięcie (Wargin): ruch po Skoku zakończony co najmniej 3 m od przeciwników przypomina o Ukrywaniu (walka/polozenie-ruchu.mjs).
  znikniecie: { etykieta: "EL.Atut.skrypty.znikniecie", pamiec: true },
  // Duchowe wsparcie (Mnich): Rozładowanie Radości sięga 10 m zamiast 3 m (walka/emocje.mjs → rozladowanieMocy).
  duchoweWsparcie: { etykieta: "EL.Atut.skrypty.duchoweWsparcie" },
  // Rozładowanie z pozycji listy akcji (`rozladowanie`: emocja i liczba punktów; `ile: 0` = gracz wpisuje liczbę, a ona
  // trafia do „Ile razy” na karcie): Radosna Pomoc, Oczyszczenie i Uzdrowienie Mnicha (walka/emocje.mjs → rozladowanieZPozycji).
  radosnaPomoc: { etykieta: "EL.Atut.skrypty.radosnaPomoc", rozladowanie: { emocja: "radosc", ile: 1 } },
  radosneOczyszczenie: { etykieta: "EL.Atut.skrypty.radosneOczyszczenie", rozladowanie: { emocja: "radosc", ile: 2 } },
  radosneUzdrowienie: { etykieta: "EL.Atut.skrypty.radosneUzdrowienie", rozladowanie: { emocja: "radosc", ile: 0 } },
  // Okrzyk Obronny (Herold 4): karta każdego Okrzyku ma „Nałóż na siebie” z efektem tego poziomu; „Ile razy” to liczba
  // Okrzyków w tej turze, a w cudzej turze efekt trwa do końca następnej tury postaci (walka/magia.mjs → rzutOkrzyku).
  okrzykObronny: { etykieta: "EL.Atut.skrypty.okrzykObronny", pamiec: true },
  // Paraliż Bojowy (atut): na starcie walki postać dostaje Unieruchomienie z Siłą `sila` (walka/walka.mjs → startCombat).
  paralizBojowy: { etykieta: "EL.Atut.skrypty.paralizBojowy", sila: 3 },
  // Litania Słusznej Odpowiedzi (skrypt efektu Doksologii): okno ataku dotkniętego podnosi Atak (atrybut i umiejętność)
  // do jego Obrony z premią z użytej Zasłony (walka/atak.mjs → wierszeAtaku, rules/skrypty.mjs → atakDoObrony).
  slusznaOdpowiedz: { etykieta: "EL.Atut.skrypty.slusznaOdpowiedz" },
  // Dwugłos (broń): okno ataku ma pozycję podwójnego strzału: drugi raz obrażenia podstawowe broni i jedna Akcja więcej.
  podwojnyStrzal: { etykieta: "EL.Atut.skrypty.podwojnyStrzal" },
  // Stróżyciel (broń, założona): reakcja Obrona sięga sojusznika w zasięgu broni (ostrzeżenie dopiero dalej), a premia
  // z Parowania zostaje w oknie obrony do początku następnej tury postaci (walka/atak.mjs → parowanieStrozyciela).
  strozyciel: { etykieta: "EL.Atut.skrypty.strozyciel" },
  // Pierwszy i Ostatni (skrypt efektu Wezwania): „Nałóż” obniża wynik Inicjatywy celu w trackerze o `inicjatywa` i o 1
  // za każde Wzmocnienie z karty (walka/efekty-czasowe.mjs → obnizInicjatywe, rules/inicjatywa.mjs).
  obnizenieInicjatywy: { etykieta: "EL.Atut.skrypty.obnizenieInicjatywy", inicjatywa: 1 },
  flankaBezBroni: { etykieta: "EL.Atut.skrypty.flankaBezBroni" },
  osaczenieZFlanki: { etykieta: "EL.Atut.skrypty.osaczenieZFlanki" },
  osaczenieZTowarzyszem: { etykieta: "EL.Atut.skrypty.osaczenieZTowarzyszem" },
  nieuchwytny: { etykieta: "EL.Atut.skrypty.nieuchwytny" },
  odslonienieTowarzysza: { etykieta: "EL.Atut.skrypty.odslonienieTowarzysza" },
  wypad: { etykieta: "EL.Atut.skrypty.wypad" },
  polmiecz: { etykieta: "EL.Atut.skrypty.polmiecz" },
  celObok: { etykieta: "EL.Atut.skrypty.celObok" },
  // Tu cię mam (Prowokator): okno Ataku Okazyjnego pisze, ile różnych Okrzyków działa na cel (rules/okrzyki.mjs).
  tuCieMam: { etykieta: "EL.Atut.skrypty.tuCieMam" },
  // Skutki twojego Okrzyku po „Nałóż” na inną postać (walka/okrzyki.mjs → poNalozeniuOkrzyku): Zagubienie (Wichrzyciel)
  // daje Osłabienie równe liczbie twoich Okrzyków na niej (najwyżej 3), Rozbrojenie (Wichrzyciel) Oszołomienie przy
  // 4 Okrzykach o różnych nazwach, a Dorżnięcie (Oprawca) pisze wiadomość z darmowym atakiem, gdy w tej turze
  // dotknąłeś jej dwoma różnymi Okrzykami (raz na turę, z pamięci walki).
  zagubienie: { etykieta: "EL.Atut.skrypty.zagubienie" },
  rozbrojenie: { etykieta: "EL.Atut.skrypty.rozbrojenie" },
  dorzniecie: { etykieta: "EL.Atut.skrypty.dorzniecie", pamiec: true },
  // Podtrzymanie (Wichrzyciel): po trafieniu z karty ataku efekty twoich Okrzyków na wszystkich postaciach trwają o turę
  // dłużej, raz na turę (walka/okrzyki.mjs → podtrzymanieOkrzykow).
  podtrzymanie: { etykieta: "EL.Atut.skrypty.podtrzymanie", pamiec: true },
  wezowaFlanka: { etykieta: "EL.Atut.skrypty.wezowaFlanka" },
  // Atak z Zaskoczenia z przebiegu walki (rules/zaskoczenie.mjs): `pamiec`: warunek pamięci walki (rules/pamiec.mjs →
  // warunekPamieci), `zdolnosc`: tylko atak z ramki o tej nazwie, `improwizowana`: tylko Bronią Improwizowaną,
  // `nowyCel`: cel jeszcze nie atakowany w tej walce. `towarzysz`: skrypt właściciela, warunek z pamięci jego towarzysza.
  ciosZnikad: { etykieta: "EL.Atut.skrypty.ciosZnikad", pamiec: true, zaskoczenie: { pamiec: { po: "atak", okres: "tura", ile: 0 } } },
  przewaga: { etykieta: "EL.Atut.skrypty.przewaga", pamiec: true, zaskoczenie: { improwizowana: true, pamiec: { po: "uzycie:zgarnięcie", okres: "tura" } } },
  zaskakujacyCios: { etykieta: "EL.Atut.skrypty.zaskakujacyCios", zaskoczenie: { zdolnosc: "Grad Ciosów" } },
  niespodziewanyStrzal: { etykieta: "EL.Atut.skrypty.niespodziewanyStrzal", pamiec: true, zaskoczenie: { nowyCel: true } },
  blyskawiczneNatarcie: { etykieta: "EL.Atut.skrypty.blyskawiczneNatarcie", pamiec: true,
    zaskoczenie: { pamiec: { po: "uzycie:błyskawiczne natarcie", okres: "walka", przed: ["atak"] } } },
  lotSmierci: { etykieta: "EL.Atut.skrypty.lotSmierci", towarzysz: true, zaskoczenie: { pamiec: { po: "uzycie:pikuj", okres: "walka", przed: ["atak"] } } },
  skrycie: { etykieta: "EL.Atut.skrypty.skrycie", towarzysz: true, zaskoczenie: { pamiec: { po: "uzycie:broń się", okres: "tura", przed: ["atak"] } } },
  // Warunki celu (rules/zaskoczenie.mjs): `okazyjny`: tylko Atak Okazyjny, `stanCelu`: cel ma ten stan, `obok`: cel stoi
  // obok (z mapy), `celZaslona`: cel użył Zasłony (skrypt broni, pole `skrypt` broni: tylko atak tą bronią).
  naglyAtak: { etykieta: "EL.Atut.skrypty.naglyAtak", zaskoczenie: { okazyjny: true } },
  rozwiazanie: { etykieta: "EL.Atut.skrypty.rozwiazanie", zaskoczenie: { stanCelu: "unieruchomienie" } },
  taniecSmierci: { etykieta: "EL.Atut.skrypty.taniecSmierci", pamiec: true, zaskoczenie: { pamiec: { po: "uzycie:taniec śmierci", okres: "walka", przed: ["atak"] } } },
  sowiaPulapka: { etykieta: "EL.Atut.skrypty.sowiaPulapka", pamiec: true, zaskoczenie: { obok: true, pamiec: { po: "zaslona", okres: "wlasnaTura" } } },
  srebrnyKsiezyc: { etykieta: "EL.Atut.skrypty.srebrnyKsiezyc", zaskoczenie: { celZaslona: true } },
  morderczeStrzaly: { etykieta: "EL.Atut.skrypty.morderczeStrzaly" },
  // „Jesteś traktowany tak, jakbyś wykonał Przygotowanie” (rules/pamiec.mjs → przygotowaniaZeSkryptow): pamięć dostaje
  // Przygotowanie bez zmiany Akcji i Reakcji, gdy zaszło `zdarzenie` (`nr`: tylko to które w `okres`; `jesli`: tylko gdy
  // w tej turze zaszło też to zdarzenie).
  potrzask: { etykieta: "EL.Atut.skrypty.potrzask", przygotowanie: { zdarzenie: "zaslona", okres: "tura", nr: 1 } },
  rozbrajacz: { etykieta: "EL.Atut.skrypty.rozbrajacz", przygotowanie: { zdarzenie: "uzycie:rozbicie" } },
  chwilaWytchnienia: { etykieta: "EL.Atut.skrypty.chwilaWytchnienia", przygotowanie: { zdarzenie: "uzycie:miraż", okres: "tura", nr: 1 } },
  // Efekt Gniewu Morza (walka/zdarzenia-zapisane.mjs): dopóki trwa, postać zapisuje swoje ataki, bo bez ataku przez rundę
  // efekt mija.
  gniewMorza: { etykieta: "EL.Atut.skrypty.gniewMorza", pamiec: true },
  // Miraż (Rzezimieszek) i Marsz Ognia (Mazari): karty po ruchu żetonu (walka/zdarzenia-zapisane.mjs → zdarzeniaPoRuchu).
  miraz: { etykieta: "EL.Atut.skrypty.miraz" },
  marszOgnia: { etykieta: "EL.Atut.skrypty.marszOgnia" },
  // Połączenie (Wichrzyciel): karta Okrzyku z co najmniej dwoma celami ma przycisk kopii efektu (walka/okrzyki.mjs).
  polaczenie: { etykieta: "EL.Atut.skrypty.polaczenie" },
  // Odrzucenie (Granatowi Magowie): Pchnięcie po Przygotowaniu w tej turze wskazuje postacie na wszystkich polach wokół.
  odrzuceniePchnieciem: { etykieta: "EL.Atut.skrypty.odrzuceniePchnieciem" },
  cienistePrzygotowanie: { etykieta: "EL.Atut.skrypty.cienistePrzygotowanie", przygotowanie: { zdarzenie: "nokaut" } },
  rytm: { etykieta: "EL.Atut.skrypty.rytm", przygotowanie: { zdarzenie: "atakOkazyjny", jesli: "unik" } },
  blyskawiczneCiosy: { etykieta: "EL.Atut.skrypty.blyskawiczneCiosy", przygotowanie: { zdarzenie: "atak", okres: "runda", nr: 2 } },
  przygotowanieDoStrzalu: { etykieta: "EL.Atut.skrypty.przygotowanieDoStrzalu", przygotowanie: { zdarzenie: "przeladowanie", okres: "tura", nr: 2 } },
  // Atak Okazyjny za Przeładowanie obok uzbrojonego przeciwnika (walka/atak.mjs → okazjaPrzeladowania): Bezpieczne
  // Ładowanie go wyklucza, a przy Przeładowaniu w Biegu liczą się przeciwnicy obok pola, na którym zaczął się ruch.
  bezpieczneLadowanie: { etykieta: "EL.Atut.skrypty.bezpieczneLadowanie" },
  przeladowanieWBiegu: { etykieta: "EL.Atut.skrypty.przeladowanieWBiegu" },
  chwilaNamyslu: { etykieta: "EL.Atut.skrypty.chwilaNamyslu", przygotowanie: { zdarzenie: "uzycie:sterowanie" } },
  // Nieustające Omamy (Szarzy Magowie): po Inkantacji słowa Podtrzymanie (walka/zdarzenia-magii.mjs → zapiszInkantacje).
  // Turacka Zasłona (Turak, poziom 4): po jej użyciu w tej turze okno ataku ostrzega, że do końca tury nie wolno atakować
  // (walka/atak.mjs → atakuj; pole `zakazAtaku`: warunek pamięci).
  turackaZaslona: { etykieta: "EL.Atut.skrypty.turackaZaslona", pamiec: true, zakazAtaku: { po: "uzycie:turacka zasłona", okres: "tura" } },
  nieustajaceOmamy: { etykieta: "EL.Atut.skrypty.nieustajaceOmamy", przygotowanie: { zdarzenie: "podtrzymanie" } },
  // Gotowość! (Psubrat): po akcji Kleszcze ty i towarzysz trafiliście tego samego przeciwnika (walka/pamiec.mjs).
  gotowosc: { etykieta: "EL.Atut.skrypty.gotowosc", przygotowanie: { zdarzenie: "kleszczeTrafione", okres: "tura", nr: 1, jesli: "uzycie:kleszcze" } },
  // Trafienia zapisane w pamięci trafionego (walka/pamiec.mjs, migawka obrony): skutek na karcie ataku albo w czacie.
  krwaweRany: { etykieta: "EL.Atut.skrypty.krwaweRany" },
  wPunkt: { etykieta: "EL.Atut.skrypty.wPunkt" },
  rozerwanie: { etykieta: "EL.Atut.skrypty.rozerwanie" },
  zDwochNog: { etykieta: "EL.Atut.skrypty.zDwochNog" },
  kleszcze: { etykieta: "EL.Atut.skrypty.kleszcze" },
  przyneta: { etykieta: "EL.Atut.skrypty.przyneta", pamiec: true },
  // Rzut preparatem (rules/rzut.mjs, walka/preparaty.mjs): Podpalenie i Zmyłka to pozycje listy akcji, reszta zmienia rzut.
  podpalenie: { etykieta: "EL.Atut.skrypty.podpalenie" },
  chlust: { etykieta: "EL.Atut.skrypty.chlust" },
  falaGoraca: { etykieta: "EL.Atut.skrypty.falaGoraca" },
  wybuchOgnia: { etykieta: "EL.Atut.skrypty.wybuchOgnia" },
  wiecejProchu: { etykieta: "EL.Atut.skrypty.wiecejProchu", pamiec: true },
  pelnaMoc: { etykieta: "EL.Atut.skrypty.pelnaMoc" },
  zmylka: { etykieta: "EL.Atut.skrypty.zmylka" },
  bombardowanie: { etykieta: "EL.Atut.skrypty.bombardowanie" },
  mina: { etykieta: "EL.Atut.skrypty.mina" },
  opoznionyZaplon: { etykieta: "EL.Atut.skrypty.opoznionyZaplon" },
  akademiaZagwi: { etykieta: "EL.Atut.skrypty.akademiaZagwi" },
  mlyniec: { etykieta: "EL.Atut.skrypty.mlyniec" },
  szpica: { etykieta: "EL.Atut.skrypty.szpica" },
  przeszywajacePchniecie: { etykieta: "EL.Atut.skrypty.przeszywajacePchniecie" },
  naciecie: { etykieta: "EL.Atut.skrypty.naciecie" },
  // Dawki trucizny (rules/trucizny.mjs): Mazari (Skorpion, Żmija) i Truciciel. `pamiec`: warunek z pamięci walki.
  truciznaNaDlonie: { etykieta: "EL.Atut.skrypty.truciznaNaDlonie" },
  szczypce: { etykieta: "EL.Atut.skrypty.szczypce" },
  zadlo: { etykieta: "EL.Atut.skrypty.zadlo" },
  jednomierne: { etykieta: "EL.Atut.skrypty.jednomierne" },
  jad: { etykieta: "EL.Atut.skrypty.jad", pamiec: true },
  uklucie: { etykieta: "EL.Atut.skrypty.uklucie" },
  doKrwiobiegu: { etykieta: "EL.Atut.skrypty.doKrwiobiegu", pamiec: true },
  wstrzas: { etykieta: "EL.Atut.skrypty.wstrzas", pamiec: true },
  mistrzTrucia: { etykieta: "EL.Atut.skrypty.mistrzTrucia" },
  naPrzestrzal: { etykieta: "EL.Atut.skrypty.naPrzestrzal" },
  poNogach: { etykieta: "EL.Atut.skrypty.poNogach" },
  krwaweDziury: { etykieta: "EL.Atut.skrypty.krwaweDziury" },
  strzalyZBliska: { etykieta: "EL.Atut.skrypty.strzalyZBliska" },
  naWylot: { etykieta: "EL.Atut.skrypty.naWylot" },
  // Okrzyki na obszar (walka/obszary-okrzyki.mjs). Sztandar: pozycja „Na Sztandar” w oknie Okrzyku i pozycja listy akcji
  // (`pozycja`: nazwa, koszt w zapisie ramki i wbudowane działanie), która wbija albo podnosi Sztandar.
  // Wieczny Sztandar (Chorąży): po Przygotowaniu następny Okrzyk na Sztandar wraca kartą „Nałóż” na początku następnej
  // tury (walka/obszary-okrzyki.mjs → poczatekTurySztandaru).
  wiecznySztandar: { etykieta: "EL.Atut.skrypty.wiecznySztandar", pamiec: true },
  sztandar: { etykieta: "EL.Atut.skrypty.sztandar", pozycja: { nazwa: "Wbij albo podnieś Sztandar", koszt: "akcja Interakcji", wywolanie: "sztandar" } },
  silaSymbolu: { etykieta: "EL.Atut.skrypty.silaSymbolu" },
  celowaPiesn: { etykieta: "EL.Atut.skrypty.celowaPiesn" },
  mistrzowskaSzermierka: { etykieta: "EL.Atut.skrypty.mistrzowskaSzermierka" },
  postrachBitwy: { etykieta: "EL.Atut.skrypty.postrachBitwy" },
  zmyslZabojcy: { etykieta: "EL.Atut.skrypty.zmyslZabojcy" },
  znikajace: { etykieta: "EL.Atut.skrypty.znikajace" },
  // Obszary na mapie (walka/obszary-zdolnosci.mjs).
  bombaDymna: { etykieta: "EL.Atut.skrypty.bombaDymna" },
  ostrzePylu: { etykieta: "EL.Atut.skrypty.ostrzePylu" },
  proszenie: { etykieta: "EL.Atut.skrypty.proszenie" },
  taniecMotyla: { etykieta: "EL.Atut.skrypty.taniecMotyla" },
  zioniecie: { etykieta: "EL.Atut.skrypty.zioniecie" },
  trujacyRzyg: { etykieta: "EL.Atut.skrypty.trujacyRzyg" },
  jezykPlomieni: { etykieta: "EL.Atut.skrypty.jezykPlomieni" },
  wybuchSalamandry: { etykieta: "EL.Atut.skrypty.wybuchSalamandry" },
  duszacaMieszanka: { etykieta: "EL.Atut.skrypty.duszacaMieszanka" },
  wysokieStezenie: { etykieta: "EL.Atut.skrypty.wysokieStezenie" },
  topienie: { etykieta: "EL.Atut.skrypty.topienie" },
  uchwytWody: { etykieta: "EL.Atut.skrypty.uchwytWody" },
  // Łza Szczęścia: pozycja w oknie każdego testu, która wydaje Łzę Svara i dodaje Wola + 1 sukcesów
  // (rules/heroizm.mjs → wierszLzySzczescia; odpowiedzi graczy, gracze 12 i 35, docs/ODPOWIEDZI-GRACZY.md).
  lzaSzczescia: { etykieta: "EL.Atut.skrypty.lzaSzczescia" },
  // Zdarzenia magii (walka/zdarzenia-magii.mjs, rules/zdarzenia-magii.mjs). Po Inkantacji obok uzbrojonego przeciwnika
  // czat pokazuje kartę Ataku Okazyjnego; te skrypty mówią, że Inkantacja go nie prowokuje (`bezOkazji`: zawsze,
  // `pierwszaEmocja`: Skupienie i Wyładowanie wybranej emocji, `ukrycie`: po akcji Ukrycie w tej turze) albo że jest
  // rozpatrywana przed nim (`przedOkazja`).
  swiadomaInkantacja: { etykieta: "EL.Atut.skrypty.swiadomaInkantacja" },
  szkolenieBojowe: { etykieta: "EL.Atut.skrypty.szkolenieBojowe",
    przygotowanie: { zdarzenie: "inkantacjaObokPrzeciwnika", okres: "tura", nr: 2, archetyp: { nazwa: "Mag", poziom: 7 } } },
  szybkieCzarowanie: { etykieta: "EL.Atut.skrypty.szybkieCzarowanie" },
  ukrytaInkantacja: { etykieta: "EL.Atut.skrypty.ukrytaInkantacja", pamiec: true },
  pierwszaEmocja: { etykieta: "EL.Atut.skrypty.pierwszaEmocja" },
  // Inkantacje liczone w pamięci walki: „jak Przygotowanie” po drugiej Projekcji w turze, drugim wyzwoleniu formuły
  // w turze, drugim słowie Wzrostu w turze i po końcu formuły.
  nowaForma: { etykieta: "EL.Atut.skrypty.nowaForma", przygotowanie: { zdarzenie: "slowo:projekcja", okres: "tura", nr: 2 } },
  taktykaMagiczna: { etykieta: "EL.Atut.skrypty.taktykaMagiczna", przygotowanie: { zdarzenie: "wyzwolenieFormuly", okres: "tura", nr: 2 } },
  spokojLasu: { etykieta: "EL.Atut.skrypty.spokojLasu", przygotowanie: { zdarzenie: "zaklecie:wzrostu", okres: "tura", nr: 2 } },
  domkniecie: { etykieta: "EL.Atut.skrypty.domkniecie", przygotowanie: { zdarzenie: "koniecFormuly" } },
  // Echo (Lirnik): na początku tury karta z ostatnim Wezwaniem, gdy od początku poprzedniej tury padły dwa różne Gusła;
  // Wibrujące Echo dodaje temu Wezwaniu 1 Wzmocnienie.
  echo: { etykieta: "EL.Atut.skrypty.echo", pamiec: true },
  wibrujaceEcho: { etykieta: "EL.Atut.skrypty.wibrujaceEcho" },
  // Krwawe Gusła (Szeptun): karta Guseł ma też przycisk „Nałóż” z efektem nakładanym tej zdolności (obrażenia od
  // Krwawienia celu, walka/zdolnosci.mjs).
  krwaweGusla: { etykieta: "EL.Atut.skrypty.krwaweGusla" },
  // Zaczepienie w Znaku (Biali Magowie): „Nałóż” zaklęcia z Alokacją Na Siebie na postać bez Świetlistego Znaku rzucającego
  // daje wiadomość (walka/efekty-czasowe.mjs → ostrzezenieZaczepienia).
  zaczepienieWZnaku: { etykieta: "EL.Atut.skrypty.zaczepienieWZnaku" },
  // Święty Ferwor (Paladyn): po drugim Wezwaniu w turze czat ma przycisk Ataku Okazyjnego.
  swietyFerwor: { etykieta: "EL.Atut.skrypty.swietyFerwor", pamiec: true },
  // Siła Pływu (Błękitne Czarodziejki): cel trafiony drugą Projekcją w turze dostaje kartę z „Nałóż: Powalenie”.
  silaPlywu: { etykieta: "EL.Atut.skrypty.silaPlywu", pamiec: true },
  // Powalenie (Granatowi Magowie): reakcja wskazuje sama cele ostatniej Intencji i ostrzega, gdy to nie była
  // Intencja z INTENCJE_POWALENIA.
  powalenieIntencji: { etykieta: "EL.Atut.skrypty.powalenieIntencji", pamiec: true },
  // Karmazynowi Magowie: Wyzwolenie spod Łańcucha maga daje kartę z obrażeniami. Róża Cieni: Wyzwolenie spod Zaklęcia
  // Umysłu daje magowi kartę z podpowiedzią o Słowie Rozkazu.
  zaciskajaceWiezy: { etykieta: "EL.Atut.skrypty.zaciskajaceWiezy" },
  ostatniRozkaz: { etykieta: "EL.Atut.skrypty.ostatniRozkaz", pamiec: true },
  // Swoboda Działania (Karmazynowi Magowie): pierwsze Słowo Kontroli w turze oddaje Akcję.
  swobodaDzialania: { etykieta: "EL.Atut.skrypty.swobodaDzialania", pamiec: true },
  // Szarzy Magowie: lista Iluzji z Pustej Formuły i przypomnienie na początku tury; okno Słowa Żywiołu za Reakcję pisze,
  // czy trwa Pusta Formuła. Wolni Magowie: okno Inkantacji za Reakcję pisze, ile Inkantacji było w tej turze.
  podtrzymanieZludzen: { etykieta: "EL.Atut.skrypty.podtrzymanieZludzen", pamiec: true },
  namacalneIluzje: { etykieta: "EL.Atut.skrypty.namacalneIluzje" },
  blyskawiczneInkantacje: { etykieta: "EL.Atut.skrypty.blyskawiczneInkantacje", pamiec: true },
  // Formuły i emocje (walka/arkana.mjs, walka/emocje.mjs, walka/zdolnosci.mjs): Pewny Chwyt (Karmazynowi Magowie 8)
  // i Poza Granice (Wolni Magowie 10); atuty Intencja Żywiołu, Mieszanie Żywiołów, Własny Język, Wykluczenie.
  pewnyChwyt: { etykieta: "EL.Atut.skrypty.pewnyChwyt" },
  pozaGranice: { etykieta: "EL.Atut.skrypty.pozaGranice" },
  intencjaZywiolu: { etykieta: "EL.Atut.skrypty.intencjaZywiolu" },
  mieszanieZywiolow: { etykieta: "EL.Atut.skrypty.mieszanieZywiolow" },
  wlasnyJezyk: { etykieta: "EL.Atut.skrypty.wlasnyJezyk" },
  wykluczenie: { etykieta: "EL.Atut.skrypty.wykluczenie" },
  // Akcje i reakcje w pamięci walki (walka/zdarzenia-akcji.mjs, rules/zdarzenia-akcji.mjs).
  // Rozmycie (Cień): reakcja Gra Cieni liczy się jak Przygotowanie.
  rozmycie: { etykieta: "EL.Atut.skrypty.rozmycie", przygotowanie: { zdarzenie: "uzycie:gra cieni" } },
  // Wojskowe Przygotowanie (Wojownik): po Przygotowaniu w twojej turze ruch przeciwnika w zasięgu twojej broni białej
  // albo wyjście z niego daje kartę z przyciskiem Ataku Okazyjnego; Mam cię! (Gwardzista): także wejście w zasięg i bez
  // ostrzeżenia o drugim Ataku Okazyjnym tą samą bronią w rundzie.
  wojskowePrzygotowanie: { etykieta: "EL.Atut.skrypty.wojskowePrzygotowanie", pamiec: true },
  mamCie: { etykieta: "EL.Atut.skrypty.mamCie" },
  // Brudne Sztuczki atakiem (Zbir): cztery pozycje okna ataku bez broni, z których jedna robi z ataku Brudną Sztuczkę.
  brudnaSztuczkaAtakiem: { etykieta: "EL.Atut.skrypty.brudnaSztuczkaAtakiem", pamiec: true },
  // Chwyt Raka (Mazari, Droga Rak): Schwytanie z Brudnych Sztuczek zadaje też obrażenia z Przebić.
  pelneSchwytanie: { etykieta: "EL.Atut.skrypty.pelneSchwytanie" },
  // Z Bara! (Zbir): okno ataku z tej pozycji ma zaznaczone Odepchnięcie: metry zamiast obrażeń z Przebić.
  zBara: { etykieta: "EL.Atut.skrypty.zBara", pamiec: true },
  // Stado Hyżar: okno Odskoku w twojej turze pisze, że atut na to pozwala.
  stadoHyzar: { etykieta: "EL.Atut.skrypty.stadoHyzar" },
  // Postawa Sowy: użycie pyta o typ akcji i zapamiętuje go w pamięci walki.
  postawaSowy: { etykieta: "EL.Atut.skrypty.postawaSowy", pamiec: true },
  // Nadpobudliwość: okno rzutu zaznacza karę, gdy to samo działanie co ostatnio (pamięć walki).
  nadpobudliwosc: { etykieta: "EL.Atut.skrypty.nadpobudliwosc", pamiec: true },
  // Podwójne Dobycie: Dobycie bierze do ręki dwie rzeczy.
  podwojneDobycie: { etykieta: "EL.Atut.skrypty.podwojneDobycie" },
  // Akcja Dodatkowa bestii z atakiem w ramach tej samej Akcji albo Reakcji (Bycza Szarża, Wzbicie): okno ataku
  // zużywa koszt akcji, a efekt akcji ma przycisk „Nałóż” na karcie ataku.
  atakZAkcji: { etykieta: "EL.Atut.skrypty.atakZAkcji" },
  // To samo dla ataku obszarowego (Wzbicie): atak obejmuje wszystkich wskazanych.
  atakObszarowyZAkcji: { etykieta: "EL.Atut.skrypty.atakObszarowyZAkcji" },
  // Akcja Dodatkowa bestii, która jest Okrzykiem (Rozpraszający Krzyk Gryfa): test sporny Ataku przeciw Hartowi
  // wszystkich wskazanych (rules/okrzyki.mjs → OKRZYK_BESTII, walka/magia.mjs → rzutOkrzyku).
  okrzykBestii: { etykieta: "EL.Atut.skrypty.okrzykBestii" },
  // Uścisk Raka (Mazari, Rak): użycie ostrzega, gdy w tej turze było już tyle Uścisków, ile poziomów Unieruchomienia
  // postać nałożyła na innych (rules/sprawcy.mjs → limitUsciskuRaka).
  usciskRaka: { etykieta: "EL.Atut.skrypty.usciskRaka", pamiec: true },
  // Wyostrzone Zmysły (Mazari): pierwsza w turze aktywacja Tatuażu Mazari liczy się jak Przygotowanie (rules/tatuaze.mjs).
  wyostrzoneZmysly: { etykieta: "EL.Atut.skrypty.wyostrzoneZmysly", przygotowanie: { zdarzenie: "tatuaz", okres: "tura", nr: 1 } },
  // Gruczoły Jadowe (Mazari, Żmija): pozycja ostatniej użytej trucizny w oknie Ugryzienia jest zaznaczona w każdej turze.
  gruczolyJadowe: { etykieta: "EL.Atut.skrypty.gruczolyJadowe" }
};

/**
 * Tatuaże Mazari (rules/tatuaze.mjs): co je aktywuje. Klucz to nazwa drogi (pole „Droga” typu Mazari) i nazwa po
 * dwukropku w atucie „Tatuaż Mazari: …” (Tatuaż Skorpiona to Skorpion).
 * - `receptury`: rodzaje receptur (RODZAJE_RECEPTUR), których „Nałóż” aktywuje tatuaż; `gdzie`: na kim (`siebie`,
 *   `inni` albo `oba`);
 * - `preparat`: preparat atutu (PREPARATY_ATUTOW), który go aktywuje (natarcie Oliwą, wypita trucizna);
 * - `trucizna`: miejsca, gdzie nałożona trucizna go aktywuje (`bron`, `prawa`, `lewa`, `usta`).
 * Tatuaż działa (Alchemiczna Skóra), dopóki trwa efekt takiego preparatu na postaci albo trucizna jest w tym miejscu.
 * Motyl (Pył obok postaci) nie ma tu aktywacji: system jej nie widzi.
 */
export const TATUAZE_MAZARI = {
  Baran: { receptury: ["masc", "mikstura"], gdzie: "siebie" },
  Czapla: { receptury: Object.keys(RODZAJE_RECEPTUR), gdzie: "oba" },
  Rak: { receptury: ["masc"], gdzie: "siebie" },
  "Żółw": { receptury: ["masc"], gdzie: "siebie" },
  Tygrys: { receptury: ["masc"], gdzie: "siebie" },
  "Sokół": { receptury: ["mikstura"], gdzie: "siebie" },
  "Wąż": { receptury: ["masc"], gdzie: "inni" },
  Salamandra: { preparat: "salamandra" },
  Ropucha: { preparat: "ropucha" },
  Skorpion: { trucizna: ["prawa", "lewa"] },
  "Żaba": { trucizna: ["usta"] },
  "Żmija": { trucizna: ["bron", "prawa", "lewa", "usta"] },
  Motyl: {}
};

/**
 * Trucizna w ustach (Mazari, Żaba): atak tą bronią naturalną albo z tej zdolności zużywa dawkę z ust i sięga `zasieg` metrów.
 */
export const TRUCIZNA_W_USTACH = { bronie: ["Kły"], zdolnosci: ["Oplucie"], zasieg: 10 };

/** Ugryzienie Żmii (Mazari, Żmija i atut): okno ataku z tej pozycji listy akcji ma pozycję ostatnio nałożonej trucizny. */
export const UGRYZIENIE_ZMII = ["Ugryzienie", "Żmija: ukąszenie"];

/**
 * Nazwy z zasad, których szukają zdarzenia magii (walka/zdarzenia-magii.mjs): Intencje, po których działa reakcja
 * Powalenie, formuła Iluzji Szarych Magów, Wolne Słowo podtrzymujące Iluzje i Łańcuch Karmazynowych Magów.
 */
export const INTENCJE_POWALENIA = ["Odrzucenie", "Przyciągnięcie", "Przeniesienie"];
export const FORMULA_ILUZJI = "Pusta Formuła";
export const SLOWO_PODTRZYMANIA = "Podtrzymanie";
/** Słowo Formuły, po którym mag wybiera, na kogo z obszaru zaklęcie działa (walka/arkana.mjs → kartaEfektow). */
export const SLOWO_WYLACZENIA = "Wyłączenie";
export const SLOWO_LANCUCHA = "Łańcuch";

/**
 * Preparat alchemiczny w walce (walka/preparaty.mjs): atut ze skryptem z tej listy ma pozycję na liście akcji.
 * Jej użycie pyta o recepturę postaci danego rodzaju i zakłada na postać efekt czasowy z tym preparatem.
 * Póki efekt trwa, efekt preparatu (opis receptury i jej przycisk „Nałóż”, jeśli ma efekt nakładany) wyzwala się:
 * - `przyAtaku`: przy ataku postaci (`kazdy` albo tylko `wrecz`), na trafionym, a z `zawsze` na każdym celu ataku;
 * - `gdyAtakowany`: na atakującym po obronie (`kazdy` atak albo tylko `trafienie`).
 * `koszt`: akcja albo reakcja (śledzi, nie blokuje); `tury` i `koniec`: czas efektu (KONIEC_EFEKTU, 0 = bez limitu);
 * `bezPodpalenia`: póki efekt trwa, Podpalenie nie zadaje obrażeń na koniec tury.
 * `turaBiezaca`: efekt kończy się z końcem tury tego, kto teraz ma turę w walce (reakcja w cudzej turze), a nie
 * z końcem tury używającego.
 */
export const PREPARATY_ATUTOW = {
  // Podpalona Broń: reakcja, do końca tury (bieżącej, także cudzej) ataki wyzwalają efekt oliwy.
  // `uzycia`: tyle ataków z zaznaczonym preparatem, potem efekt znika sam (oliwa starcza na 3 Podpalenia).
  podpalonaBron: { rodzaj: "oliwa", koszt: "reakcja", tury: 1, koniec: "turaUzywajacego", turaBiezaca: true, przyAtaku: "kazdy", uzycia: 3 },
  // Tatuaż Mazari: Salamandra: oliwa działa 3 tury (do początku trzeciej tury używającego).
  salamandra: { rodzaj: "oliwa", koszt: "akcja", tury: 3, koniec: "nastepnaTuraUzywajacego", przyAtaku: "wrecz", zawsze: true,
    gdyAtakowany: "kazdy", bezPodpalenia: true },
  // Tatuaż Mazari: Ropucha: wypita trucizna zatruwa każdego, kto ugryzie postać (czas nieznany: do zdjęcia ręcznie).
  ropucha: { rodzaj: "trucizna", koszt: "akcja", tury: 0, koniec: "turaUzywajacego", gdyAtakowany: "trafienie", warunek: "EL.Preparat.ugryzienie" }
};

// „bezBroniBialej”: atak pięściami albo częścią ciała z mutacji (broń z polem `naturalna`: Kły, Szczypce, Niedźwiedzia
// Łapa), nigdy bronią białą (Dotknięty Mgłą: Szpony).
export const WARUNKI_ATAKU = ["bezBroni", "bezBroniBialej", "wrecz", "dystans", "okazyjny", "celowanie"];

/**
 * Pole `atak` w efekcie „reakcja” (rules/zdolnosci.mjs → pozycjaReakcji): „okazyjny”: reakcja to Atak Okazyjny (Kontra,
 * Moment Słabości); „wrecz” albo „dystans”: atak za Reakcję, który nie jest Atakiem Okazyjnym (Pikujący Sokół), a okno
 * wyboru broni pokazuje tylko broń tego rodzaju.
 */
export const ATAKI_REAKCJI = ["okazyjny", "wrecz", "dystans"];

/** Cele kości do obrony: okno obrony nie zna ataku, więc warunek `atak` przy nich nie działa. */
export const CELE_OBRONY_PULI = ["obrona", "unik", "parowanie"];

/** Cele kości do rzutów, które nie są atakiem (test, okrzyk, test Magii): warunek `atak` i `rodzajBroni` by je wyłączyły. */
export const CELE_PULI_POZA_ATAKIEM = ["test", "okrzyk", "magia"];

/** Czy efekt może mieć warunek `atak` (rodzaj ataku): działanie broni, stan po trafieniu i kości poza obroną i testami. */
export const maWarunekAtaku = e => ["bron", "stan"].includes(e.rodzaj) || (e.rodzaj === "celowanie" && CELOWANIE_W_ATAKU.includes(e.cel))
  || (e.rodzaj === "pula" && !CELE_OBRONY_PULI.includes(e.cel) && !CELE_PULI_POZA_ATAKIEM.includes(e.cel));

/** Czy kości z atutu mogą zależeć od rodzaju broni (`rodzajBroni` przy `pula`): przy ataku i obronie, nie przy testach. */
export const maRodzajBroniPuli = e => e.rodzaj === "pula" && !CELE_PULI_POZA_ATAKIEM.includes(e.cel);
