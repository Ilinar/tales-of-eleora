# Podręcznik w Foundry: lista kontrolna

Plan i zasady pracy: `docs/PODRECZNIK-PLAN.md`. Po partii odhacz ją i jej pozycje. Pozycja odhaczona ma w plikach
treści działanie albo dopisek „W Foundry: …”.

**Kolejność dalszej pracy.** Kod robi jeden agent naraz: reszta partii 4.10 i przegląd etapu 4, potem etap 6 (porcje z przerwą na testy w Foundry). Obok kodu idą partie samej treści, każda w swoim folderze, razem najwyżej trzech agentów. Przegląd etapu 4 obejmuje też 4.10, przegląd
etapu 5 całą magię.

## Etapy i partie

- [x] Etap 0: ocena zdolności typów bez magii (wypełnia części „Partie etapów 1–4” i „Zdolności według partii”)
- [x] Etap 0: lektura magii i projekt `docs/MAGIA-PROJEKT.md`
- [x] Etap 1: małe nowe rodzaje efektów (partie z etapu 0)
- [x] Przegląd etapu 1
- [x] Etap 2: dodatki średnie (partie z etapu 0)
- [x] Przegląd etapu 2
- [x] Etap 3.1: położenie żetonów (sąsiedztwo, flanka, zasięg broni białej)
- [x] Etap 3.2: „Rzuć” przy preparatach
- [x] Etap 3.3: ataki specjalne
- [x] Przegląd etapu 3
- [x] Etap 4: zdolności bez nowego kodu (partia na archetyp)
- [ ] Etap 4.10: dodatki w kodzie dla zdolności, które w etapie 4 zostały opisem (część „Kandydaci do nowego kodu z etapu 4”)
- [ ] Przegląd etapu 4
- [x] Etap 5.1: wspólne zasady magii
- [x] Etap 5.2a: Arkana: kod (typy Słowo Mocy i Formuła, sekcja Arkana na karcie, narzędzie `magia-ze-strony`)
- [x] Etap 5.2b: Arkana: 10 Formuł, Słowa Alokacji i Słowa Formuły
- [x] Etap 5.2c: Arkana: Intencje (43 słowa)
- [x] Etap 5.2d: Arkana: Projekcje Formy, Iluzji i Pętające (36 słów)
- [x] Etap 5.2e: Arkana: Projekcje Transformacji, Słowa Wzrostu i Rozrostu (40 słów)
- [x] Etap 5.2f: Arkana: Słowa Żywiołów, Kontroli, Rozkazu, Zaklinania i Wizji (24 słowa)
- [x] Etap 5.3a: Wiara: kod (typy modlitwa i litania, sekcja Wiara na karcie, forma `wiara` w `magia-ze-strony`)
- [x] Etap 5.3b–c: Wiara: treść (5 Inwokacji, 60 Wezwań, 60 Litanii w `content/wiara/`)
- [x] Etap 5.4a: Dzika Magia: kod (typ Emanacja, sekcja Dzika Magia na karcie, tabele Wybuchu Mocy)
- [x] Etap 5.4b–c: Emanacje: treść (70 podstawowych, 61 złożonych)
- [x] Etap 5.4d: Bard (Pieśni z Występami, premia Instrumentu do Koncentracji)
- [x] Etap 5.5: zdolności archetypów magicznych i atuty magiczne (kod, Mag, Kapłan, Guślarz, Czarownik, 50 atutów, obszary zaklęć)
- [x] Przegląd etapu 5
- [ ] Etap 6: czas wolny, podróż, test ciągły, Oddanie inicjatywy
- [ ] Przegląd etapu 6
- [x] Etap 7.1: broń i pancerze ze strony (opisy i reakcje broni słowo w słowo, opisy pancerzy i tarcz)
- [x] Etap 7.2: przedmioty, receptury i okrzyki ze strony (opisy słowo w słowo, 85 receptur z „Nałóż”, 17 nowych pozycji)
- [x] Etap 7.3: wierzchowce i pojazdy (16 przedmiotów, chody i godziny podróży bez Zmęczenia w opisie)
- [ ] Etap 7.4: zioła: strona ich nie opisuje (rozdział „Księga Bestii i Ziół” ma same bestie), czeka na autora
- [x] Etap 7.5: Niezwykła Broń i Artefakty (24 bronie, tarcza Kaczątko, fajka Trupi Dech); Magiczna Księga i Modlitewnik w `content/przedmioty/` (+2 kości do zaznaczenia w oknie Inkantacji)
- [x] Przegląd etapu 7 (7.4 zioła czeka na autora)
- [x] Etap 8: obszary na mapie (komputer z Foundry i WFRP4e)
- [x] Przegląd etapu 8

## Partie etapów 1–4

Partia to jeden dodatek w kodzie razem ze zdolnościami, które z niego korzystają. Zdolność stoi w partii
najdroższego mechanizmu, którego potrzebuje; gdy potrzebuje kilku, dopisek przy niej mówi, których. Etap 4 obejmuje
zdolności, które da się zapisać tym, co już działa, i te, które zostają opisem z dopiskiem „W Foundry”.

Zasady oceny:

- Premię zależną od tego, co postać zrobiła wcześniej w turze lub rundzie („po Przygotowaniu”, „za każdy Atak
  w tej rundzie”, „traktowany tak, jakbyś wykonał Przygotowanie”), system liczy sam z pamięci zdarzeń: partia 2.6.
  Premia zależna od stanu, który system już zna (Szał, stan celu, aktywna maść), zostaje w swojej partii.
- Atak z Zaskoczenia: gracz nakłada na cel stan Zaskoczenie, a premie mają warunek `gdy: celZaskoczony` (poziom 0).
- Atak Okazyjny, który zdolność pozwala wykonać, gracz robi przyciskiem broni; system nie sprawdza warunku.
- Ruch i zamianę miejsc żetonów robi gracz. Zasięgu i liczby celów okrzyku system nie sprawdza: „Nałóż” trafia
  w zaznaczone żetony.
- Zatrucia z preparatu system nie nalicza sam, więc „o 1 mniej Zatrucia” zostaje opisem.
- Okrzyki, których zdolność uczy (Do Obrony!, Do Ataku!, Trafna Obelga), trafiają do kompendium okrzyków
  (`content/okrzyki/`), a Do Sztandaru! do etapu 8.

### Etap 1: małe dodatki

- **1.1 Efekty nakładane na poziomach archetypu i typu.** Kod walki już pokazuje „Nałóż” i „Nałóż na siebie” przy
  zdolności, ale pliku poziomu nie da się w tym zapisać: dopisać pole `czasowy` poziomu w `tools/pola.mjs`
  (`POLA.archetyp`, `POLA.typ`) i w `tools/import-tresci.mjs`. 8 zdolności: premie do Pancerza i Obrony na siebie
  oraz Zmęczenie i kary na trafionego.
- **1.2 Efekty na poziomach Dróg Mazari.** Schemat ma `efekty` i `czasowy` przy poziomach dróg, ale
  `efektyDoPoziomow` w `tools/pola.mjs` wypełnia tylko `system.poziomy`, a `import-tresci` pomija efekty dróg.
  6 zdolności tutaj; korzystają z niego też zdolności Dróg z partii 1.3, 1.6, 2.2, 2.6 i 3.1.
- **1.3 Skrypty w zdolnościach.** `module/documents/actor.mjs` czyta skrypty tylko z atutów
  (`skryptyAtutow` na przedmiotach `cecha`); dopisać zdolności z poziomów. 7 zdolności z istniejącymi skryptami:
  `dwaSztychy` (obrażenia równe Przebiciom), `zamaszystyAtakBestii` (trzy cele), `salamandra`.
- **1.4 Zasięg broni dystansowej i ciężar pancerza.** Nowe cele efektu `statystyka`: zasięg broni dystansowej
  (kara za odległość w `module/rules/bron.mjs`) i ciężar każdego pancerza (`module/rules/pochodne.mjs`).
  2 zdolności: Dystans i Pancerny.
- **1.5 Efekty wybranego pochodzenia plemienia.** Efekty plemienia działają na całe plemię, a wybór (pochodzenie
  Rzeczniaków) ma tylko nazwę i opis: dopisać efekty wariantu wyboru w `module/rules/plemie.mjs` i w plikach plemion.
  2 zdolności tutaj; korzystają też Trofeum i Ławica z partii 3.1.
- **1.6 Stałe premie z sytuacją w zdolnościach.** Stała premia (`statystyka`) z `zawsze: false` działa dziś tylko
  w atucie, bo włącza ją przełącznik sytuacji na karcie (`maZawsze` w `module/config.mjs`). Dodać taki przełącznik
  przy zdolności (`module/rules/zdolnosci.mjs` i karta). 2 zdolności: Tatuaże Raka i Żółwia.
- **1.7 Celowanie i Oznaczenie.** W `module/rules/celowanie.mjs` i `actor.celuj`: wiele Oznaczeń naraz
  (`dodajCelowanie` zna już `wieleOznaczen`, ale `actor.celuj` tego nie przekazuje), pole `atak` w efekcie
  `celowanie`, znacznik na dwóch przeciwnikach jedną akcją i zużycie tylko ostatniego znacznika. 5 zdolności.
- **1.8 Premie do zaznaczenia w broni.** Model broni ma pole `modyfikatory` (wiersze do zaznaczenia w oknie ataku,
  `module/walka/atak.mjs`), ale pliki treści go nie znają: dopisać je w `tools/pola.mjs` i `tools/import-tresci.mjs`.
  Potem premie Niezwykłej Broni, które dziś są opisem: Pióro, Szaszka, Wąsata, Rohatyna, Krwiopijca, Kietlicz.
  Premie do Parowania i Medycyny (Wąsata, Skalpel, Stróżyciel) wymagają więcej i mogą zostać opisem.

### Etap 2: dodatki średnie

- **2.1 Darmowe działania i inny koszt.** Nowe cele efektu `darmowe` i koszt przy rzucie: okrzyk jako reakcja
  albo darmowy (`rzutOkrzyku` w `module/walka/magia.mjs` zawsze odejmuje Akcję), darmowa reakcja z ramki („pierwsza
  w turze darmowa”), darmowa Komenda (`module/walka/towarzysze.mjs`), Preparat jako reakcja
  (`module/walka/preparaty.mjs`). 28 zdolności, najwięcej u Herolda i Władcy Bestii. Do tego czasu gracz oddaje
  Akcję albo Reakcję na karcie.
- **2.2 Inny wynik ataku.** Karta ataku i obrony liczy obrażenia inaczej niż zwykle: obrażenia z Parowania albo
  z Przebić obrony, przekierowanie ataku, Przebicia zamiast obrażeń, podwójne Przebicia, obrażenia kilku broni
  (`module/walka/atak.mjs`, `module/czat/menu-sporu.mjs`). 7 zdolności.
- **2.3 Premia dla sojusznika o wartości z rzutu.** „Nałóż” przenosi stały efekt; tu wartość bierze się z rzutu
  albo stanu postaci (wynik Parowania, połowa Zasłony, premia z Analizy, znaczniki Celowania właściciela)
  (`module/walka/efekty-czasowe.mjs`). 11 zdolności.
- **2.4 Kara i zmiana u przeciwnika.** Okno obrony przeciwnika uwzględnia efekt atakującego: kara równa premii
  z Zasłony, utrata premii z Intuicji, znaczniki Celowania obrońcy na atakującym. 4 zdolności; Pojedynek jest jedyną
  zdolnością, która wymaga, by okno obrony znało atakującego, i może zostać opisem.
- **2.5 Ataki Okazyjne innych postaci.** Karta czatu daje sąsiadującym sojusznikom i towarzyszom przycisk Ataku
  Okazyjnego na wskazanego przeciwnika. 3 zdolności.
- **2.6 Pamięć zdarzeń w turze i rundzie.** System zapamiętuje w walce, co postać zrobiła w tej turze i rundzie,
  a premia w oknie rzutu albo na karcie włącza się sama z właściwą liczbą; gracz może ją odznaczyć albo poprawić
  liczbę. 49 zdolności. Do dopisania:
  - Pamięć (`module/rules/pamiec.mjs`) zna dziś tylko trafienia otrzymane od każdego atakującego w turze (`tura`),
    pierwsze poziomy stanów, pierwsze trafienie i Tysiąc Cięć; zapis robi `module/walka/pamiec.mjs` po zadaniu
    obrażeń z karty ataku. Dodać we fladze aktora licznik zdarzeń własnych z kluczem tury i rundy (`kluczTury` jest,
    klucz rundy trzeba dodać).
  - Zdarzenia i miejsca zapisu: Atak (okno ataku, `module/walka/atak.mjs`), trafienie zadane z rozróżnieniem
    przeciwnika i broni (dopisać atakującemu w `poTrafieniu`), Przygotowanie (`actor.przygotowanie`), Zasłona,
    udane Parowanie i Unik (wynik sporu, `module/czat/menu-sporu.mjs`), Przeładowanie, okrzyk z nazwą i liczbą
    dotkniętych sojuszników (`rzutOkrzyku` i „Nałóż”), użyty preparat i nałożona maść (`module/walka/preparaty.mjs`),
    akcja Ruchu z listy akcji, przeciwnik Powalony albo pozbawiony przytomności twoim atakiem, trafienie tego samego
    przeciwnika przez ciebie i towarzysza (`module/walka/towarzysze.mjs`). Metry przebyte w turze: sprawdzić przy
    partii, czy Foundry v14 podaje drogę żetonu w turze; jeśli nie, liczba zostaje do wpisania.
  - Efekt w pliku: pole `zaKazde` ma dziś tylko opis liczby, którą gracz wpisuje (`wierszZaLiczbe`, `policzWiersz`
    w `module/rules/atuty.mjs`, z `coIle`). Gdy `zaKazde` jest kluczem zdarzenia (np. `atakRunda`, `zaslonaRunda`,
    `metryTura`), okno samo wpisuje liczbę z pamięci. Warunek „po zdarzeniu” to nowe wartości `gdy`
    (`WARUNKI_GDY` w `module/config.mjs`, np. `poPrzygotowaniu`, `poPrzeladowaniu`), które zaznaczają pozycję same.
    Stała premia z liczbą (Pancerz z Zasłony ciałem, Parowanie z Ciągłego Parowania) bierze liczbę z pamięci przy
    liczeniu karty, zamiast wielokrotnego „Nałóż”.
  - „Jesteś traktowany tak, jakbyś wykonał Przygotowanie” zapisuje w pamięci Przygotowanie bez zmiany Akcji
    i Reakcji, więc włącza zdolności „po Przygotowaniu”.

### Etap 3: duże części systemu

- **3.1 Położenie żetonów.** Sąsiedztwo, flanka, odległość i zasięg broni białej (`module/walka/atak.mjs`) oraz
  nowy cel `statystyka` dla zasięgu broni białej. 20 zdolności, w tym flanki Władcy Bestii, Osaczenie i Trofeum
  Przewodnika (wariant Wilk).
- **3.2 „Rzuć” przy preparatach** (`module/walka/preparaty.mjs`, panel Alchemii). 8 zdolności Piromana i Sapera.
- **3.3 Ataki specjalne:** Na Przestrzał, Młyniec, Szpica, Przeszywające Pchnięcie, Na Wylot, Nacięcie i zdolności
  oparte na Na Przestrzał. 9 zdolności.

### Etap 4: zdolności bez nowego kodu

- **4.1 Wojownik** (33), **4.2 Łotr** (42), **4.3 Strzelec** (35), **4.4 Kawalerzysta** (28), **4.5 Herold** (36),
  **4.6 Alchemik** bez Mazari (26), **4.7 Mazari** z Drogami (36), **4.8 Cechy plemion** (41), **4.9 Władca
  Bestii**: zdolności, które zostały opisem w `docs/BESTIE-STAN.md`, i atut Sfora (28).

### Etap 8: obszary na mapie

33 zdolności: Sztandar Chorążego, Pieśń Minstrela, Pył Cienia, Oliwy Piromana, Miny i pole rażenia Sapera,
Droga Motyla, obszarowe zdolności Salamandry i Trujący Rzyg Żaby. Lista jest w części „Zdolności według partii”.

### Podsumowanie

| Etap | Zdolności |
|---|---|
| 1 | 33 |
| 2 | 102 |
| 3 | 37 |
| 4 | 305 |
| 8 | 33 |
| Razem | 510 |

Do liczby wchodzą też cztery atuty Władcy Bestii z listy w `docs/BESTIE-STAN.md`. Poziomy 8 i 9 Chorążego są puste
na stronie i w pliku, więc ich nie liczę.

## Zdolności według partii

### 1.1 Efekty nakładane na poziomach archetypu i typu

- [x] Łotr/Rzezimieszek, poziom 2 – Miraż (`content/archetypy/lotr/rzezimieszek.md`): „Nałóż” na siebie i na sojusznika
- [x] Łotr/Rzezimieszek, poziom 6 – W punkt (`content/archetypy/lotr/rzezimieszek.md`): Zmęczenie przez „Nałóż” na trafionego
- [x] Strzelec/Strzelec Wyborowy, poziom 1 – Pewne Ładowanie (`content/archetypy/strzelec/strzelec-wyborowy.md`)
- [x] Strzelec/Strzelec Wyborowy, poziom 9 – Wybicie z rytmu (`content/archetypy/strzelec/strzelec-wyborowy.md`): Zmęczenie przez „Nałóż” na trafionego
- [x] Strzelec/Zwiadowca, poziom 10 – Strzał Otwierający (`content/archetypy/strzelec/zwiadowca.md`): „Nałóż” na trafionego
- [x] Kawalerzysta/Turak, poziom 4 – Turacka Zasłona (`content/archetypy/kawalerzysta/turak.md`)
- [x] Herold/Oprawca, poziom 4 – Utrata Woli (`content/archetypy/herold/oprawca.md`): „Nałóż” na cele okrzyku
- [x] Herold, poziom 4 – Okrzyk Obronny (`content/archetypy/herold/_archetyp.md`)

### 1.2 Efekty na poziomach Dróg Mazari

- [x] Alchemik/Mazari, Droga Baran, poziom 1 – Tatuaż (`content/archetypy/alchemik/mazari.md`): darmowa akcja Ruchu (`darmowe: inne`)
- [x] Alchemik/Mazari, Droga Czapla, poziom 10 – Majestat Czapli (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Tygrys, poziom 1 – Tatuaż (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Wąż, poziom 5 – Bolesny Punkt (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Żółw, poziom 3 – Skorupa (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Żółw, poziom 5 – Twardy jak skała (`content/archetypy/alchemik/mazari.md`)

### 1.3 Skrypty w zdolnościach

- [x] Wojownik/Obrońca, poziom 2 – Zatrzymanie (`content/archetypy/wojownik/obronca.md`): skrypt dwaSztychy (obrażenia z Przebić) i Unieruchomienie
- [x] Wojownik/Zbrojny, poziom 5 – Cięcie (`content/archetypy/wojownik/zbrojny.md`): skrypt zamaszystyAtakBestii (3 cele bez kary); sąsiedztwo pól sprawdza gracz
- [x] Strzelec/Strzelec Wyborowy, poziom 5 – Walnięcie Kolbą (`content/archetypy/strzelec/strzelec-wyborowy.md`): skrypt dwaSztychy
- [x] Strzelec/Zwiadowca, poziom 6 – Rozproszenie (`content/archetypy/strzelec/zwiadowca.md`): skrypt dwaSztychy
- [x] Alchemik/Mazari, Droga Salamandra, poziom 1 – Tatuaż (`content/archetypy/alchemik/mazari.md`): skrypt salamandra; także efekty na poziomie Drogi (1.2)
- [x] Alchemik/Mazari, Droga Żaba, poziom 3 – Oplucie (`content/archetypy/alchemik/mazari.md`): skrypt dwaSztychy; także efekty na poziomie Drogi (1.2)
- [x] Alchemik/Mazari, Droga Żmija, poziom 1 – Tatuaż (`content/archetypy/alchemik/mazari.md`): Ugryzienie ze skryptem dwaSztychy; także efekty na poziomie Drogi (1.2)

### 1.4 Zasięg broni dystansowej i ciężar pancerza

- [x] Wojownik, poziom 7 – Pancerny (`content/archetypy/wojownik/_archetyp.md`): ciężar każdego pancerza
- [x] Strzelec, poziom 2 – Dystans (`content/archetypy/strzelec/_archetyp.md`): zasięg broni dystansowej

### 1.5 Efekty wybranego pochodzenia plemienia

- [x] Plemię Rzeczniacy, pochodzenie – Lwia Brawura (Leorianin) (`content/plemiona/rzeczniacy.md`)
- [x] Plemię Rzeczniacy, pochodzenie – Krwią i Blizną (Panorianin) (`content/plemiona/rzeczniacy.md`)

### 1.6 Stałe premie z sytuacją w zdolnościach

- [x] Alchemik/Mazari, Droga Rak, poziom 1 – Tatuaż (`content/archetypy/alchemik/mazari.md`): także efekty na poziomie Drogi (1.2); jak atut Tatuaż Mazari: Rak
- [x] Alchemik/Mazari, Droga Żółw, poziom 1 – Tatuaż (`content/archetypy/alchemik/mazari.md`): także efekty na poziomie Drogi (1.2)

### 1.7 Celowanie i Oznaczenie

- [x] Wojownik/Fechmistrz, poziom 6 – Podzielność Uwagi (`content/archetypy/wojownik/fechmistrz.md`)
- [x] Łotr/Zabójca, poziom 1 – Wybrana Ofiara (`content/archetypy/lotr/zabojca.md`): zużycie tylko ostatniego znacznika
- [x] Strzelec/Łowca, poziom 2 – Polowanie (`content/archetypy/strzelec/lowca.md`): wiele Oznaczeń; Oznaczenie jako reakcja
- [x] Strzelec/Łowca, poziom 9 – Okazja do Strzału (`content/archetypy/strzelec/lowca.md`): pole `atak` w efekcie Celowania
- [x] Strzelec/Strzelec Wyborowy, poziom 6 – Widzę was (`content/archetypy/strzelec/strzelec-wyborowy.md`): wiele Oznaczeń

### 1.8 Premie do zaznaczenia w broni

- [x] Pióro, Szaszka, Wąsata, Rohatyna, Krwiopijca, Kietlicz (`content/bron/`): premie z opisu jako `modyfikatory`; Wąsata (Parowanie) i Kietlicz (obrażenia za Przebicie) zostają opisem
- [x] Skalpel, Stróżyciel (`content/bron/`): premii do Medycyny i Parowania nie da się zapisać, zostają opisem

### 2.1 Darmowe działania i inny koszt: okrzyk, reakcja z ramki, Komenda, Preparat

- [x] Łotr/Zawadiaka, poziom 10 – Odruch (`content/archetypy/lotr/zawadiaka.md`)
- [x] Łotr/Zbir, poziom 10 – Wir Pięści (`content/archetypy/lotr/zbir.md`)
- [x] Herold/Chorąży, poziom 3 – Wybrany Okrzyk (`content/archetypy/herold/chorazy.md`): okrzyk jako reakcja
- [x] Herold/Dowódca, poziom 3 – Dowodzenie Polowe (`content/archetypy/herold/dowodca.md`): okrzyk jako reakcja
- [x] Herold/Dowódca, poziom 7 – Przegrupowanie (`content/archetypy/herold/dowodca.md`): darmowy okrzyk
- [x] Herold/Minstrel, poziom 3 – Wolność Artystyczna (`content/archetypy/herold/minstrel.md`): okrzyk jako reakcja
- [x] Herold/Minstrel, poziom 5 – Swobodna Melodia (`content/archetypy/herold/minstrel.md`)
- [x] Herold/Minstrel, poziom 7 – Przygotowanie Pieśni (`content/archetypy/herold/minstrel.md`): darmowa Pieśń; sama Pieśń jest w etapie 8
- [x] Herold/Oprawca, poziom 1 – Wyzwanie (`content/archetypy/herold/oprawca.md`): okrzyk jako reakcja
- [x] Herold/Oprawca, poziom 7 – Wyzywająca Postawa (`content/archetypy/herold/oprawca.md`)
- [x] Herold/Prowokator, poziom 2 – Prowokacja (`content/archetypy/herold/prowokator.md`): okrzyk jako reakcja
- [x] Herold/Prowokator, poziom 5 – Gotowość (`content/archetypy/herold/prowokator.md`): darmowa reakcja obronna
- [x] Herold/Prowokator, poziom 7 – Przygotowana Prowokacja (`content/archetypy/herold/prowokator.md`)
- [x] Herold/Prowokator, poziom 10 – Drwina (`content/archetypy/herold/prowokator.md`): darmowy okrzyk
- [x] Herold/Wichrzyciel, poziom 2 – Zamęt (`content/archetypy/herold/wichrzyciel.md`): okrzyk jako reakcja; postacie na trasie wskazuje gracz
- [x] Herold/Wichrzyciel, poziom 6 – Wieczny Zamęt (`content/archetypy/herold/wichrzyciel.md`)
- [x] Herold, poziom 10 – Przemowa (`content/archetypy/herold/_archetyp.md`)
- [x] Alchemik/Medyk Bojowy, poziom 10 – Błyskawiczna Pomoc (`content/archetypy/alchemik/medyk-bojowy.md`)
- [x] Alchemik/Saper, poziom 10 – Mistrz Ognia (`content/archetypy/alchemik/saper.md`): darmowe Więcej Prochu
- [x] Alchemik/Truciciel, poziom 6 – Szybkie (`content/archetypy/alchemik/truciciel.md`)
- [x] Alchemik/Truciciel, poziom 9 – Odruch (`content/archetypy/alchemik/truciciel.md`)
- [x] Alchemik, poziom 2 – Zawsze pod ręką (`content/archetypy/alchemik/_archetyp.md`): Preparat jako reakcja
- [x] Władca Bestii/Sokolnik, poziom 9 – Do nieba (`content/archetypy/wladca-bestii/sokolnik.md`)
- [x] Władca Bestii/Żmijołap, poziom 6 – Powrót (`content/archetypy/wladca-bestii/zmijolap.md`): darmowe Oplecenie
- [x] Władca Bestii, poziom 4 – Trening Obronny (`content/archetypy/wladca-bestii/_archetyp.md`)
- [x] Władca Bestii, poziom 8 – Wyostrzone Zmysły (`content/archetypy/wladca-bestii/_archetyp.md`)
- [x] Władca Bestii, poziom 10 – Bez Słów (`content/archetypy/wladca-bestii/_archetyp.md`): darmowa Komenda
- [x] Władca Bestii, atut – Komendy Bojowe (`content/atuty/komendy-bojowe.md`): darmowa Komenda

### 2.2 Inny wynik ataku

- [x] Wojownik/Obrońca, poziom 5 – Walnięcie Tarczą (`content/archetypy/wojownik/obronca.md`): obrażenia równe Parowaniu po udanym Parowaniu
- [x] Wojownik/Obrońca, poziom 9 – Potężne Walnięcie (`content/archetypy/wojownik/obronca.md`)
- [x] Łotr/Awanturnik, poziom 4 – Przekierowanie (`content/archetypy/lotr/awanturnik.md`)
- [x] Strzelec/Strzelec Wyborowy, poziom 4 – Odrzucenie (`content/archetypy/strzelec/strzelec-wyborowy.md`): Przebicia zamiast obrażeń; ruch żetonu robi gracz
- [x] Alchemik/Mazari, Droga Czapla, poziom 5 – Jedno Kłucie (`content/archetypy/alchemik/mazari.md`): Przebicia podwójnie, gdy atak omija cały Pancerz
- [x] Alchemik/Mazari, Droga Sokół, poziom 10 – Skrzydła (`content/archetypy/alchemik/mazari.md`): obrażenia każdej użytej broni
- [x] Alchemik/Mazari, Droga Żółw, poziom 10 – Żółwia Przewaga (`content/archetypy/alchemik/mazari.md`): obrażenia z Przebić w teście Obrony

### 2.3 Premia dla sojusznika o wartości z rzutu

- [x] Wojownik/Obrońca, poziom 1 – Obrona (`content/archetypy/wojownik/obronca.md`): premia równa wynikowi Parowania
- [x] Wojownik/Obrońca, poziom 8 – Bezpieczeństwo (`content/archetypy/wojownik/obronca.md`): połowa premii z Zasłony
- [x] Wojownik/Obrońca, poziom 10 – Mistrzowska Obrona (`content/archetypy/wojownik/obronca.md`)
- [x] Strzelec/Zwiadowca, poziom 2 – Wspólny Cel (`content/archetypy/strzelec/zwiadowca.md`): sojusznicy liczą jedno Celowanie na celu
- [x] Kawalerzysta/Elear, poziom 4 – Osłanianie (`content/archetypy/kawalerzysta/elear.md`): premia Zasłony dla Wierzchowca
- [x] Alchemik/Medyk Bojowy, poziom 4 – Wsparcie (`content/archetypy/alchemik/medyk-bojowy.md`): „Nałóż” z liczbą kości wpisaną przez gracza; sama Analiza zostaje opisem
- [x] Alchemik/Medyk Bojowy, poziom 7 – Analiza Bitewna (`content/archetypy/alchemik/medyk-bojowy.md`): pozycja Obrony zaznaczona, gracz ją odznacza po przekazaniu premii
- [x] Władca Bestii/Mistrz Stada, poziom 4 – Taktyka Obronna (`content/archetypy/wladca-bestii/mistrz-stada.md`)
- [x] Władca Bestii/Sokolnik, poziom 1 – Wspólny Cel (`content/archetypy/wladca-bestii/sokolnik.md`): premia ze znaczników właściciela w oknie ataku ptaka
- [x] Władca Bestii, atut – Bezpieczny Splot (`content/atuty/bezpieczny-splot.md`): premia Broń się dla oplatanej postaci
- [x] Władca Bestii, atut – Pomocne Przeczucie (`content/atuty/pomocne-przeczucie.md`): premia z Przeczucia dla oplatanego sojusznika

### 2.4 Kara i zmiana u przeciwnika

- [x] Wojownik/Fechmistrz, poziom 8 – Pojedynek (`content/archetypy/wojownik/fechmistrz.md`): okno obrony musi znać atakującego; jedyna zdolność z tym mechanizmem, pozycja w oknie Parowania przy obronie z karty ataku
- [x] Wojownik/Zbrojny, poziom 4 – Rozbicie (`content/archetypy/wojownik/zbrojny.md`): kara równa premii z Zasłony u przeciwnika
- [x] Wojownik/Zbrojny, poziom 6 – Bezpieczne Rozbicie (`content/archetypy/wojownik/zbrojny.md`)
- [x] Łotr/Zabójca, poziom 10 – Niewyczuwalna obecność (`content/archetypy/lotr/zabojca.md`): przeciwnik traci premię z Intuicji w obronie

### 2.5 Ataki Okazyjne innych postaci

- [x] Łotr/Rzezimieszek, poziom 9 – Wystawienie (`content/archetypy/lotr/rzezimieszek.md`)
- [x] Władca Bestii/Mistrz Stada, poziom 8 – Kontratak (`content/archetypy/wladca-bestii/mistrz-stada.md`)
- [x] Władca Bestii/Treser, poziom 9 – Trening Towarzysza (`content/archetypy/wladca-bestii/treser.md`)

Przycisk Ataku Okazyjnego na karcie ataku widzi każdy gracz; sąsiedztwa i Przygotowania nie sprawdza.

### 2.6 Pamięć zdarzeń w turze i rundzie

- [x] Wojownik/Berserker, poziom 1 – Rozpęd (`content/archetypy/wojownik/berserker.md`): liczba Ataków w rundzie; licznik atakRunda
- [x] Wojownik/Berserker, poziom 4 – Zasłona ciałem (`content/archetypy/wojownik/berserker.md`): liczba Ataków w turze; licznik Ataków z ostatniej własnej tury (trwa w cudzych turach)
- [x] Wojownik/Berserker, poziom 7 – Zgniatające Ciosy (`content/archetypy/wojownik/berserker.md`): według strony: liczba Ataków w turze; tekst ze strony
- [x] Wojownik/Berserker, poziom 9 – Brak czucia (`content/archetypy/wojownik/berserker.md`): pierwsze Przygotowanie w turze; warunek przygotowanieWRundzie
- [x] Wojownik/Fechmistrz, poziom 4 – Świadoma Zasłona (`content/archetypy/wojownik/fechmistrz.md`): liczba przeciwników z twoim znacznikiem Celowania
- [x] Wojownik/Obrońca, poziom 6 – Potrzask (`content/archetypy/wojownik/obronca.md`): zapisuje Przygotowanie po pierwszej Zasłonie
- [x] Wojownik/Obrońca, poziom 7 – Ciągłe Parowanie (`content/archetypy/wojownik/obronca.md`): liczba Zasłon i Parowań w rundzie
- [x] Wojownik/Zbrojny, poziom 1 – Balans (`content/archetypy/wojownik/zbrojny.md`): Zasłona albo Atak w turze; druga część liczy ostatnią własną turę
- [x] Wojownik/Zbrojny, poziom 8 – Ogłuszenie (`content/archetypy/wojownik/zbrojny.md`): pierwszy Atak po Przygotowaniu; przycisk Oszołomienia, koniec stanu zdejmuje gracz
- [x] Wojownik/Zbrojny, poziom 10 – Rozbrajacz (`content/archetypy/wojownik/zbrojny.md`): zapisuje Przygotowanie po Rozbiciu
- [x] Strzelec/Stalomiot, poziom 6 – Taniec Stalomiota (`content/archetypy/strzelec/stalomiot.md`): Obrona +1 za każdy ruch w ostatniej własnej turze; licznik ruchWlasnaTura
- [x] Łotr/Rzezimieszek, poziom 7 – Chwila wytchnienia (`content/archetypy/lotr/rzezimieszek.md`): zapisuje Przygotowanie po pierwszym Mirażu; Miraż liczy się po pokazaniu na czacie
- [x] Łotr/Zabójca, poziom 7 – Cieniste przygotowanie (`content/archetypy/lotr/zabojca.md`): zapisuje Przygotowanie, gdy przeciwnik traci przytomność
- [x] Łotr/Zawadiaka, poziom 4 – Gibkość (`content/archetypy/lotr/zawadiaka.md`): liczba Uników w rundzie
- [x] Łotr/Zawadiaka, poziom 5 – Rytm (`content/archetypy/lotr/zawadiaka.md`): zapisuje Przygotowanie po Ataku Okazyjnym po Uniku
- [x] Łotr/Zbir, poziom 1 – Kombinacja (`content/archetypy/lotr/zbir.md`): Brudna Sztuczka w rundzie; Brudnej Sztuczki atakiem bez broni system nie widzi
- [x] Łotr/Zbir, poziom 7 – Błyskawiczne ciosy (`content/archetypy/lotr/zbir.md`): zapisuje Przygotowanie po dwóch Atakach w rundzie
- [x] Łotr/Zbir, poziom 9 – Rozgromienie (`content/archetypy/lotr/zbir.md`): liczba trafionych przeciwników w turze
- [x] Strzelec/Łowca, poziom 1 – Natychmiastowy Strzał (`content/archetypy/strzelec/lowca.md`): Przeładowanie w rundzie
- [x] Strzelec/Łowca, poziom 10 – Łowy (`content/archetypy/strzelec/lowca.md`): liczba przeciwników Powalonych w rundzie; Powaleń system nie liczy, liczbę wpisuje gracz
- [x] Strzelec/Snajper, poziom 3 – Seria (`content/archetypy/strzelec/snajper.md`): liczba przeciwników powalonych w Serii; Powaleń system nie liczy, liczbę wpisuje gracz
- [x] Strzelec/Stalomiot, poziom 4 – Krwawe Rany (`content/archetypy/strzelec/stalomiot.md`): drugie trafienie tego samego przeciwnika w rundzie
- [x] Strzelec/Stalomiot, poziom 9 – W Punkt (`content/archetypy/strzelec/stalomiot.md`): trzecie trafienie w rundzie; osobne obrażenia bez Pancerza
- [x] Strzelec/Strzelec Wyborowy, poziom 7 – Przygotowanie do Strzału (`content/archetypy/strzelec/strzelec-wyborowy.md`): zapisuje Przygotowanie po dwóch Przeładowaniach w turze
- [x] Strzelec/Zwiadowca, poziom 1 – Zawsze w ruchu (`content/archetypy/strzelec/zwiadowca.md`): metry przebyte w rundzie; metry tylko z bieżącej tury (Foundry czyści drogę żetonu co turę), resztę dopisuje gracz
- [x] Kawalerzysta, poziom 5 – Chwila namysłu (`content/archetypy/kawalerzysta/_archetyp.md`): zapisuje Przygotowanie po Sterowaniu
- [x] Kawalerzysta, poziom 8 – Impet (`content/archetypy/kawalerzysta/_archetyp.md`): metry przebyte w turze; Wierzchowca zaznacza gracz
- [x] Kawalerzysta, poziom 10 – Śmiertelna Prędkość (`content/archetypy/kawalerzysta/_archetyp.md`): liczba akcji Ruchu w turze
- [x] Kawalerzysta/Elear, poziom 9 – Morderczy Impet (`content/archetypy/kawalerzysta/elear.md`): metry przebyte w turze
- [x] Kawalerzysta/Harcownik, poziom 9 – Rozerwanie (`content/archetypy/kawalerzysta/harcownik.md`): dwa trafienia z broni palnej w tego samego przeciwnika w turze; osobne obrażenia bez Pancerza
- [x] Kawalerzysta/Turak, poziom 9 – Raz za razem (`content/archetypy/kawalerzysta/turak.md`): liczba Ataków w turze
- [x] Herold, poziom 7 – Przygotowanie Głosu (`content/archetypy/herold/_archetyp.md`): pierwszy okrzyk po Przygotowaniu
- [x] Herold/Dowódca, poziom 1 – Świeć Przykładem (`content/archetypy/herold/dowodca.md`): pierwszy okrzyk po Ataku
- [x] Herold/Dowódca, poziom 9 – Siła grupy (`content/archetypy/herold/dowodca.md`): liczba sojuszników dotkniętych okrzykiem w turze; liczy „Nałóż” Okrzyku na sojuszników
- [x] Herold/Minstrel, poziom 6 – Zaplatanie Melodii (`content/archetypy/herold/minstrel.md`): liczba różnych okrzyków w turze; przy powtórzonym Okrzyku gracz zmniejsza liczbę o 1
- [x] Herold/Minstrel, poziom 9 – Improwizacja (`content/archetypy/herold/minstrel.md`): różne okrzyki do pierwszego powtórzenia, także przez kilka tur; zostaje dopiskiem: gracz poprawia liczbę Zaplatania
- [x] Herold/Minstrel, poziom 10 – Czwarta Nuta (`content/archetypy/herold/minstrel.md`): czwarty okrzyk w turze
- [x] Alchemik, poziom 8 – Ofensywna Analiza (`content/archetypy/alchemik/_archetyp.md`): Analiza i kolejne Przygotowania w rundzie; Analiza liczy się po pokazaniu na czacie, kości za kolejne Przygotowania dodaje gracz
- [x] Alchemik/Cień, poziom 9 – Rozmycie (`content/archetypy/alchemik/cien.md`): zapisuje Przygotowanie po Grze Cieni; zostaje opisem: nie ma reakcji Gra Cieni
- [x] Alchemik/Mazari, poziom 6 – Wyostrzone Zmysły (`content/archetypy/alchemik/mazari.md`): zapisuje Przygotowanie po pierwszym Tatuażu w turze; zostaje opisem: system nie widzi aktywacji Tatuażu
- [x] Alchemik/Mazari, poziom 9 – Alchemiczna Skóra (`content/archetypy/alchemik/mazari.md`): liczba aktywnych Tatuaży; zostaje opisem: system nie liczy aktywnych Tatuaży
- [x] Alchemik/Medyk Bojowy, poziom 3 – Chirurgiczna Precyzja (`content/archetypy/alchemik/medyk-bojowy.md`): sukcesy z testu jako premia do końca tury; sukcesy wpisuje gracz w oknie ataku
- [x] Alchemik/Mazari, Droga Czapla, poziom 1 – Tatuaż (`content/archetypy/alchemik/mazari.md`): preparat użyty w turze; także efekty na poziomie Drogi (1.2); bez zmian, zostaje przycisk „Baran: Ruch” (tekst na stronie należy do Drogi Baran)
- [x] Alchemik/Mazari, Droga Sokół, poziom 7 – Pióra (`content/archetypy/alchemik/mazari.md`): liczba trafień atakiem dystansowym; także 1.2
- [x] Alchemik/Mazari, Droga Tygrys, poziom 10 – Tygrysia Skóra (`content/archetypy/alchemik/mazari.md`): liczba maści nałożonych na siebie; także 1.2; liczbę maści wpisuje gracz
- [x] Alchemik/Mazari, Droga Żółw, poziom 7 – Żółwie Tępo (`content/archetypy/alchemik/mazari.md`): tura bez akcji Ruchu; także 1.2; przycisk darmowej Zasłony, brak Ruchu sprawdza gracz
- [x] Władca Bestii/Asan, poziom 6 – Z dwóch nóg (`content/archetypy/wladca-bestii/asan.md`): dwa trafienia towarzysza w tego samego przeciwnika w turze; wpis w czacie, stan nakłada gracz
- [x] Władca Bestii/Pan Kotów, poziom 10 – Kleszcze (`content/archetypy/wladca-bestii/pan-kotow.md`): ty i towarzysz trafiliście tego samego przeciwnika w turze; darmowy Skok (2.1); wpis w czacie, Reakcję oddaje gracz
- [x] Władca Bestii/Psubrat, poziom 10 – Gotowość! (`content/archetypy/wladca-bestii/psubrat.md`): zapisuje Przygotowanie, gdy oba ataki Kleszczy trafią
- [x] Władca Bestii/Sokolnik, poziom 7 – Przynęta (`content/archetypy/wladca-bestii/sokolnik.md`): twój Atak trafił w tej turze

### 3.1 Położenie żetonów

- [x] Wojownik/Fechmistrz, poziom 5 – Wypad (`content/archetypy/wojownik/fechmistrz.md`): zasięg broni białej; także liczba znaczników Celowania
- [x] Wojownik/Gwardzista, poziom 1 – Druga linia (`content/archetypy/wojownik/gwardzista.md`): odległość do przeciwnika
- [x] Wojownik/Gwardzista, poziom 10 – Daleki Zasięg (`content/archetypy/wojownik/gwardzista.md`): zasięg broni białej
- [x] Łotr/Rzezimieszek, poziom 8 – Osaczenie (`content/archetypy/lotr/rzezimieszek.md`)
- [x] Łotr/Rzezimieszek, poziom 10 – Dziura w całym (`content/archetypy/lotr/rzezimieszek.md`)
- [x] Łotr, poziom 1 – Cios w Plecy (`content/archetypy/lotr/_archetyp.md`): flanka; atak z Zaskoczenia jak w etapie 4
- [x] Strzelec, poziom 4 – Nogi za pas (`content/archetypy/strzelec/_archetyp.md`): sąsiedztwo
- [x] Kawalerzysta/Elear, poziom 10 – Ciężka Kawaleria (`content/archetypy/kawalerzysta/elear.md`): zasięg broni białej
- [x] Kawalerzysta/Harcownik, poziom 4 – Zasłona za towarzyszem (`content/archetypy/kawalerzysta/harcownik.md`): sąsiadujący sojusznicy na Wierzchowcach
- [x] Kawalerzysta/Turak, poziom 2 – Wojna Podjazdowa (`content/archetypy/kawalerzysta/turak.md`): sąsiedztwo na początku tury
- [x] Alchemik/Mazari, Droga Czapla, poziom 3 – Szyja Czapli (`content/archetypy/alchemik/mazari.md`): zasięg broni białej
- [x] Alchemik/Mazari, Droga Czapla, poziom 7 – Przyczajona Czapla (`content/archetypy/alchemik/mazari.md`): brak sąsiedztwa
- [x] Alchemik/Mazari, Droga Skorpion, poziom 5 – Natura Skorpiona (`content/archetypy/alchemik/mazari.md`): Pełna Flanka
- [x] Władca Bestii/Pan Kotów, poziom 7 – Kocia Flanka (`content/archetypy/wladca-bestii/pan-kotow.md`)
- [x] Władca Bestii/Psubrat, poziom 7 – Osaczenie (`content/archetypy/wladca-bestii/psubrat.md`)
- [x] Władca Bestii/Treser, poziom 7 – Odsłonienie (`content/archetypy/wladca-bestii/treser.md`): flanka towarzysza; kara Obrony przez „Nałóż” (2.4)
- [x] Władca Bestii, poziom 7 – Zwierzęca Flanka (`content/archetypy/wladca-bestii/_archetyp.md`)
- [x] Plemię Luborianie – Trofeum Przewodnika (`content/plemiona/luborianie.md`): najdroższy wariant Wilk (Półflanka jak Pełna Flanka); pozostałe trofea poziom 0 albo opis; lista trofeów jest tylko na stronie
- [x] Plemię Rzeczniacy, pochodzenie – Trofeum Przewodnika (Luborianin) (`content/plemiona/rzeczniacy.md`): jak Trofeum Przewodnika Luborian; także efekty wyboru (1.5)
- [x] Plemię Rzeczniacy, pochodzenie – Ławica (Starorzeczny) (`content/plemiona/rzeczniacy.md`): sąsiadujący sojusznicy; także efekty wyboru (1.5)

### 3.2 „Rzuć” przy preparatach

- [x] Alchemik/Piroman, poziom 2 – Podpalenie (`content/archetypy/alchemik/piroman.md`)
- [x] Alchemik/Piroman, poziom 4 – Chlust (`content/archetypy/alchemik/piroman.md`): trzy cele jak skrypt zamaszystyAtakBestii
- [x] Alchemik/Piroman, poziom 6 – Fala Gorąca (`content/archetypy/alchemik/piroman.md`)
- [x] Alchemik/Piroman, poziom 10 – Wybuch Ognia (`content/archetypy/alchemik/piroman.md`)
- [x] Alchemik/Saper, poziom 3 – Więcej Prochu (`content/archetypy/alchemik/saper.md`): ramka reakcji; premia przy rzucie Petardą
- [x] Alchemik/Saper, poziom 4 – Pełna Moc (`content/archetypy/alchemik/saper.md`)
- [x] Alchemik/Saper, poziom 7 – Zmyłka (`content/archetypy/alchemik/saper.md`)
- [x] Alchemik/Saper, poziom 9 – Bombardowanie (`content/archetypy/alchemik/saper.md`)

### 3.3 Ataki specjalne

- [x] Wojownik/Berserker, poziom 5 – Młyniec (`content/archetypy/wojownik/berserker.md`)
- [x] Wojownik/Gwardzista, poziom 5 – Szpica (`content/archetypy/wojownik/gwardzista.md`)
- [x] Strzelec/Łowca, poziom 8 – Po nogach (`content/archetypy/strzelec/lowca.md`)
- [x] Strzelec/Snajper, poziom 8 – Na Wylot (`content/archetypy/strzelec/snajper.md`)
- [x] Strzelec/Stalomiot, poziom 8 – Krwawe Dziury (`content/archetypy/strzelec/stalomiot.md`)
- [x] Strzelec/Zwiadowca, poziom 8 – Strzały z bliska (`content/archetypy/strzelec/zwiadowca.md`)
- [x] Strzelec, poziom 8 – Na Przestrzał (`content/archetypy/strzelec/_archetyp.md`)
- [x] Kawalerzysta/Elear, poziom 8 – Przeszywające Pchnięcie (`content/archetypy/kawalerzysta/elear.md`)
- [x] Alchemik/Truciciel, poziom 5 – Nacięcie (`content/archetypy/alchemik/truciciel.md`)

### 4.1 Wojownik

- [x] Wojownik/Berserker, poziom 3 – Wściekły Atak (`content/archetypy/wojownik/berserker.md`): według strony Atak Okazyjny na tego samego przeciwnika (tekst już przepisany ze strony)
- [x] Wojownik/Berserker, poziom 2 – Wywołanie Furii (`content/archetypy/wojownik/berserker.md`)
- [x] Wojownik/Berserker, poziom 6 – Rozpęd (`content/archetypy/wojownik/berserker.md`)
- [x] Wojownik/Berserker, poziom 8 – Wściekłe Parowanie (`content/archetypy/wojownik/berserker.md`)
- [x] Wojownik/Berserker, poziom 10 – Postrach Bitwy (`content/archetypy/wojownik/berserker.md`)
- [x] Wojownik/Fechmistrz, poziom 1 – Perfekcyjna Celność (`content/archetypy/wojownik/fechmistrz.md`)
- [x] Wojownik/Fechmistrz, poziom 2 – Szermiercze Skupienie (`content/archetypy/wojownik/fechmistrz.md`)
- [x] Wojownik/Fechmistrz, poziom 3 – Finta (`content/archetypy/wojownik/fechmistrz.md`)
- [x] Wojownik/Fechmistrz, poziom 7 – Atak i Obrona (`content/archetypy/wojownik/fechmistrz.md`)
- [x] Wojownik/Fechmistrz, poziom 9 – Zakończenie (`content/archetypy/wojownik/fechmistrz.md`)
- [x] Wojownik/Fechmistrz, poziom 10 – Mistrzowska Szermierka (`content/archetypy/wojownik/fechmistrz.md`)
- [x] Wojownik/Gwardzista, poziom 2 – Mam cię! (`content/archetypy/wojownik/gwardzista.md`)
- [x] Wojownik/Gwardzista, poziom 3 – Krok w tył (`content/archetypy/wojownik/gwardzista.md`)
- [x] Wojownik/Gwardzista, poziom 4 – Przyjęcie (`content/archetypy/wojownik/gwardzista.md`)
- [x] Wojownik/Gwardzista, poziom 6 – Odepchnięcie (`content/archetypy/wojownik/gwardzista.md`)
- [x] Wojownik/Gwardzista, poziom 7 – Bezpieczny Dystans (`content/archetypy/wojownik/gwardzista.md`)
- [x] Wojownik/Gwardzista, poziom 8 – Długie Pchnięcia (`content/archetypy/wojownik/gwardzista.md`)
- [x] Wojownik/Gwardzista, poziom 9 – Przebijanie (`content/archetypy/wojownik/gwardzista.md`)
- [x] Wojownik/Obrońca, poziom 3 – Zawiązanie Walką (`content/archetypy/wojownik/obronca.md`)
- [x] Wojownik/Obrońca, poziom 4 – Ruchoma twierdza (`content/archetypy/wojownik/obronca.md`)
- [x] Wojownik/Zbrojny, poziom 2 – Metoda (`content/archetypy/wojownik/zbrojny.md`)
- [x] Wojownik/Zbrojny, poziom 3 – Odpowiedź (`content/archetypy/wojownik/zbrojny.md`)
- [x] Wojownik/Zbrojny, poziom 7 – Szybka Zasłona (`content/archetypy/wojownik/zbrojny.md`)
- [x] Wojownik/Zbrojny, poziom 9 – Czyste Cięcia (`content/archetypy/wojownik/zbrojny.md`)
- [x] Wojownik, poziom 1 – Zawsze przygotowany (`content/archetypy/wojownik/_archetyp.md`)
- [x] Wojownik, poziom 2 – Wojskowe Przygotowanie (`content/archetypy/wojownik/_archetyp.md`)
- [x] Wojownik, poziom 3 – Trening Bojowy (`content/archetypy/wojownik/_archetyp.md`)
- [x] Wojownik, poziom 4 – Pewne Parowanie (`content/archetypy/wojownik/_archetyp.md`)
- [x] Wojownik, poziom 5 – Ulubiony Oręż (`content/archetypy/wojownik/_archetyp.md`)
- [x] Wojownik, poziom 6 – Trening Bojowy (`content/archetypy/wojownik/_archetyp.md`)
- [x] Wojownik, poziom 8 – Pewne Parowanie (`content/archetypy/wojownik/_archetyp.md`)
- [x] Wojownik, poziom 9 – Trening Bojowy (`content/archetypy/wojownik/_archetyp.md`)
- [x] Wojownik, poziom 10 – Mistrz Wojny (`content/archetypy/wojownik/_archetyp.md`)

### 4.2 Łotr

- [x] Łotr/Awanturnik, poziom 1 – Przedłużenie Pięści (`content/archetypy/lotr/awanturnik.md`)
- [x] Łotr/Awanturnik, poziom 2 – Zgarnięcie (`content/archetypy/lotr/awanturnik.md`)
- [x] Łotr/Awanturnik, poziom 3 – W drzazgi! (`content/archetypy/lotr/awanturnik.md`)
- [x] Łotr/Awanturnik, poziom 5 – Wszystko jest bronią! (`content/archetypy/lotr/awanturnik.md`)
- [x] Łotr/Awanturnik, poziom 6 – Mocne uderzenia (`content/archetypy/lotr/awanturnik.md`)
- [x] Łotr/Awanturnik, poziom 7 – Tym też potrafię! (`content/archetypy/lotr/awanturnik.md`)
- [x] Łotr/Awanturnik, poziom 8 – Przewaga (`content/archetypy/lotr/awanturnik.md`)
- [x] Łotr/Awanturnik, poziom 9 – Szybka Wymiana (`content/archetypy/lotr/awanturnik.md`)
- [x] Łotr/Awanturnik, poziom 10 – Płynny Ruch (`content/archetypy/lotr/awanturnik.md`)
- [x] Łotr/Rzezimieszek, poziom 1 – Podstępny Atak (`content/archetypy/lotr/rzezimieszek.md`)
- [x] Łotr/Rzezimieszek, poziom 3 – Okazja (`content/archetypy/lotr/rzezimieszek.md`)
- [x] Łotr/Rzezimieszek, poziom 4 – Czmychnięcie (`content/archetypy/lotr/rzezimieszek.md`)
- [x] Łotr/Rzezimieszek, poziom 5 – Znienacka (`content/archetypy/lotr/rzezimieszek.md`)
- [x] Łotr/Zabójca, poziom 2 – Wyjście z cienia (`content/archetypy/lotr/zabojca.md`)
- [x] Łotr/Zabójca, poziom 3 – Zabójstwo (`content/archetypy/lotr/zabojca.md`)
- [x] Łotr/Zabójca, poziom 4 – Wyczucie Momentu (`content/archetypy/lotr/zabojca.md`)
- [x] Łotr/Zabójca, poziom 5 – Ruchome Cienie (`content/archetypy/lotr/zabojca.md`)
- [x] Łotr/Zabójca, poziom 6 – Głębokie Rany (`content/archetypy/lotr/zabojca.md`)
- [x] Łotr/Zabójca, poziom 8 – Mordercza Celność (`content/archetypy/lotr/zabojca.md`)
- [x] Łotr/Zabójca, poziom 9 – Zmysł Zabójcy (`content/archetypy/lotr/zabojca.md`)
- [x] Łotr/Zawadiaka, poziom 1 – Zamiana (`content/archetypy/lotr/zawadiaka.md`)
- [x] Łotr/Zawadiaka, poziom 2 – Wymuszenie (`content/archetypy/lotr/zawadiaka.md`)
- [x] Łotr/Zawadiaka, poziom 3 – Riposta (`content/archetypy/lotr/zawadiaka.md`)
- [x] Łotr/Zawadiaka, poziom 6 – Mignięcie (`content/archetypy/lotr/zawadiaka.md`)
- [x] Łotr/Zawadiaka, poziom 7 – Rozproszenie (`content/archetypy/lotr/zawadiaka.md`)
- [x] Łotr/Zawadiaka, poziom 8 – Zawadiacki Przygotowanie (`content/archetypy/lotr/zawadiaka.md`)
- [x] Łotr/Zawadiaka, poziom 9 – Moja Kolej (`content/archetypy/lotr/zawadiaka.md`)
- [x] Łotr/Zbir, poziom 2 – Z Bara! (`content/archetypy/lotr/zbir.md`)
- [x] Łotr/Zbir, poziom 3 – Brudne Sztuczki (`content/archetypy/lotr/zbir.md`)
- [x] Łotr/Zbir, poziom 4 – Garda (`content/archetypy/lotr/zbir.md`)
- [x] Łotr/Zbir, poziom 5 – Grad Ciosów (`content/archetypy/lotr/zbir.md`)
- [x] Łotr/Zbir, poziom 6 – Przepychanie (`content/archetypy/lotr/zbir.md`)
- [x] Łotr/Zbir, poziom 8 – Zaskakujący Cios (`content/archetypy/lotr/zbir.md`)
- [x] Łotr, poziom 2 – Przemykanie (`content/archetypy/lotr/_archetyp.md`)
- [x] Łotr, poziom 3 – Szybkie Stopy (`content/archetypy/lotr/_archetyp.md`)
- [x] Łotr, poziom 4 – Niezwykły Instynkt (`content/archetypy/lotr/_archetyp.md`)
- [x] Łotr, poziom 5 – Zasadzka (`content/archetypy/lotr/_archetyp.md`)
- [x] Łotr, poziom 6 – Szybkie Stopy (`content/archetypy/lotr/_archetyp.md`)
- [x] Łotr, poziom 7 – Zaskakujący Atak (`content/archetypy/lotr/_archetyp.md`)
- [x] Łotr, poziom 8 – Niezwykły Instynkt (`content/archetypy/lotr/_archetyp.md`)
- [x] Łotr, poziom 9 – Szybkie Stopy (`content/archetypy/lotr/_archetyp.md`)
- [x] Łotr, poziom 10 – Cios znikąd (`content/archetypy/lotr/_archetyp.md`)

### 4.3 Strzelec

- [x] Strzelec/Łowca, poziom 3 – Postawa Strzelecka (`content/archetypy/strzelec/lowca.md`)
- [x] Strzelec/Łowca, poziom 4 – Wyczekanie (`content/archetypy/strzelec/lowca.md`)
- [x] Strzelec/Łowca, poziom 5 – Błyskawiczne Ładowanie (`content/archetypy/strzelec/lowca.md`)
- [x] Strzelec/Łowca, poziom 6 – Oszołomienie (`content/archetypy/strzelec/lowca.md`)
- [x] Strzelec/Łowca, poziom 7 – Płynne ładowanie (`content/archetypy/strzelec/lowca.md`)
- [x] Strzelec/Snajper, poziom 1 – Snajperskie Przeładowanie (`content/archetypy/strzelec/snajper.md`)
- [x] Strzelec/Snajper, poziom 2 – Znak Śmierci (`content/archetypy/strzelec/snajper.md`)
- [x] Strzelec/Snajper, poziom 4 – Zmiana Pozycji (`content/archetypy/strzelec/snajper.md`)
- [x] Strzelec/Snajper, poziom 5 – Idealny Moment (`content/archetypy/strzelec/snajper.md`)
- [x] Strzelec/Snajper, poziom 6 – Punkt Witalny (`content/archetypy/strzelec/snajper.md`)
- [x] Strzelec/Snajper, poziom 7 – Odruch (`content/archetypy/strzelec/snajper.md`)
- [x] Strzelec/Snajper, poziom 9 – Snajperska Precyzja (`content/archetypy/strzelec/snajper.md`)
- [x] Strzelec/Snajper, poziom 10 – Niespodziewany Strzał (`content/archetypy/strzelec/snajper.md`)
- [x] Strzelec/Stalomiot, poziom 1 – Żonglerka Żelazem (`content/archetypy/strzelec/stalomiot.md`)
- [x] Strzelec/Stalomiot, poziom 2 – Wybadany Grunt (`content/archetypy/strzelec/stalomiot.md`)
- [x] Strzelec/Stalomiot, poziom 3 – Pozycjonowanie (`content/archetypy/strzelec/stalomiot.md`)
- [x] Strzelec/Stalomiot, poziom 5 – Mordercze Tempo (`content/archetypy/strzelec/stalomiot.md`)
- [x] Strzelec/Stalomiot, poziom 7 – Podwójne Ładowanie (`content/archetypy/strzelec/stalomiot.md`)
- [x] Strzelec/Stalomiot, poziom 10 – Mordercze strzały (`content/archetypy/strzelec/stalomiot.md`)
- [x] Strzelec/Strzelec Wyborowy, poziom 2 – Odpowiedz strzałem! (`content/archetypy/strzelec/strzelec-wyborowy.md`)
- [x] Strzelec/Strzelec Wyborowy, poziom 3 – Zasiek (`content/archetypy/strzelec/strzelec-wyborowy.md`)
- [x] Strzelec/Strzelec Wyborowy, poziom 8 – Odrzucający Strzał (`content/archetypy/strzelec/strzelec-wyborowy.md`)
- [x] Strzelec/Strzelec Wyborowy, poziom 10 – Powalające strzały (`content/archetypy/strzelec/strzelec-wyborowy.md`)
- [x] Strzelec/Zwiadowca, poziom 3 – Dobijający strzał (`content/archetypy/strzelec/zwiadowca.md`)
- [x] Strzelec/Zwiadowca, poziom 4 – Szybki Odskok (`content/archetypy/strzelec/zwiadowca.md`)
- [x] Strzelec/Zwiadowca, poziom 5 – Przeładowanie w Biegu (`content/archetypy/strzelec/zwiadowca.md`)
- [x] Strzelec/Zwiadowca, poziom 7 – Przemieszczenie (`content/archetypy/strzelec/zwiadowca.md`)
- [x] Strzelec/Zwiadowca, poziom 9 – Pełne Rozproszenie (`content/archetypy/strzelec/zwiadowca.md`)
- [x] Strzelec, poziom 1 – Oznaczenie (`content/archetypy/strzelec/_archetyp.md`)
- [x] Strzelec, poziom 3 – Trening Bojowy (`content/archetypy/strzelec/_archetyp.md`)
- [x] Strzelec, poziom 5 – W ogniu bitwy (`content/archetypy/strzelec/_archetyp.md`)
- [x] Strzelec, poziom 6 – Trening Bojowy (`content/archetypy/strzelec/_archetyp.md`)
- [x] Strzelec, poziom 7 – Bezpieczne Ładowanie (`content/archetypy/strzelec/_archetyp.md`)
- [x] Strzelec, poziom 9 – Trening Bojowy (`content/archetypy/strzelec/_archetyp.md`)
- [x] Strzelec, poziom 10 – Mordercze strzały (`content/archetypy/strzelec/_archetyp.md`)

### 4.4 Kawalerzysta

- [x] Kawalerzysta/Elear, poziom 1 – Na Wroga! (`content/archetypy/kawalerzysta/elear.md`)
- [x] Kawalerzysta/Elear, poziom 2 – Kopiejnik (`content/archetypy/kawalerzysta/elear.md`)
- [x] Kawalerzysta/Elear, poziom 3 – Taranowanie (`content/archetypy/kawalerzysta/elear.md`)
- [x] Kawalerzysta/Elear, poziom 5 – Niepowstrzymana Szarża (`content/archetypy/kawalerzysta/elear.md`)
- [x] Kawalerzysta/Elear, poziom 6 – Wyparowanie (`content/archetypy/kawalerzysta/elear.md`)
- [x] Kawalerzysta/Elear, poziom 7 – Przygotowanie do Natarcia (`content/archetypy/kawalerzysta/elear.md`)
- [x] Kawalerzysta/Harcownik, poziom 1 – Nabij i jedź! (`content/archetypy/kawalerzysta/harcownik.md`)
- [x] Kawalerzysta/Harcownik, poziom 2 – Oczyszczenie (`content/archetypy/kawalerzysta/harcownik.md`)
- [x] Kawalerzysta/Harcownik, poziom 3 – Ładowanie (`content/archetypy/kawalerzysta/harcownik.md`)
- [x] Kawalerzysta/Harcownik, poziom 5 – Karakol (`content/archetypy/kawalerzysta/harcownik.md`)
- [x] Kawalerzysta/Harcownik, poziom 6 – Ucieczka (`content/archetypy/kawalerzysta/harcownik.md`)
- [x] Kawalerzysta/Harcownik, poziom 7 – Przygotowanie do ładowania (`content/archetypy/kawalerzysta/harcownik.md`)
- [x] Kawalerzysta/Harcownik, poziom 8 – Ognia (`content/archetypy/kawalerzysta/harcownik.md`)
- [x] Kawalerzysta/Harcownik, poziom 10 – Ognista Jazda (`content/archetypy/kawalerzysta/harcownik.md`)
- [x] Kawalerzysta/Turak, poziom 1 – Wymiana rynsztunku (`content/archetypy/kawalerzysta/turak.md`)
- [x] Kawalerzysta/Turak, poziom 3 – W ruchu (`content/archetypy/kawalerzysta/turak.md`)
- [x] Kawalerzysta/Turak, poziom 5 – Błyskawiczne Natarcie (`content/archetypy/kawalerzysta/turak.md`)
- [x] Kawalerzysta/Turak, poziom 6 – Luźny Szyk (`content/archetypy/kawalerzysta/turak.md`)
- [x] Kawalerzysta/Turak, poziom 7 – Na Odlew (`content/archetypy/kawalerzysta/turak.md`)
- [x] Kawalerzysta/Turak, poziom 8 – Pogoń (`content/archetypy/kawalerzysta/turak.md`)
- [x] Kawalerzysta/Turak, poziom 10 – Lekka Jazda (`content/archetypy/kawalerzysta/turak.md`)
- [x] Kawalerzysta, poziom 1 – Szybkie sterowanie (`content/archetypy/kawalerzysta/_archetyp.md`)
- [x] Kawalerzysta, poziom 2 – Kawalerzysta (`content/archetypy/kawalerzysta/_archetyp.md`)
- [x] Kawalerzysta, poziom 3 – Trening Bojowy (`content/archetypy/kawalerzysta/_archetyp.md`)
- [x] Kawalerzysta, poziom 4 – W Locie (`content/archetypy/kawalerzysta/_archetyp.md`)
- [x] Kawalerzysta, poziom 6 – Trening Bojowy (`content/archetypy/kawalerzysta/_archetyp.md`)
- [x] Kawalerzysta, poziom 7 – Przewaga (`content/archetypy/kawalerzysta/_archetyp.md`)
- [x] Kawalerzysta, poziom 9 – Trening Bojowy (`content/archetypy/kawalerzysta/_archetyp.md`)

### 4.5 Herold

- [x] Herold/Dowódca, poziom 2 – Natarcie (`content/archetypy/herold/dowodca.md`)
- [x] Herold/Dowódca, poziom 4 – Do Obrony! (`content/archetypy/herold/dowodca.md`)
- [x] Herold/Dowódca, poziom 5 – Do Ataku! (`content/archetypy/herold/dowodca.md`)
- [x] Herold/Dowódca, poziom 6 – Odwrót (`content/archetypy/herold/dowodca.md`)
- [x] Herold/Dowódca, poziom 8 – Blask Odbity (`content/archetypy/herold/dowodca.md`)
- [x] Herold/Dowódca, poziom 10 – Trzecia Komenda (`content/archetypy/herold/dowodca.md`)
- [x] Herold/Minstrel, poziom 1 – Prawdziwy Muzyk (`content/archetypy/herold/minstrel.md`)
- [x] Herold/Minstrel, poziom 4 – Współodczuwanie (`content/archetypy/herold/minstrel.md`)
- [x] Herold/Oprawca, poziom 2 – Raban (`content/archetypy/herold/oprawca.md`)
- [x] Herold/Oprawca, poziom 3 – Pognębienie (`content/archetypy/herold/oprawca.md`)
- [x] Herold/Oprawca, poziom 5 – Ryk (`content/archetypy/herold/oprawca.md`)
- [x] Herold/Oprawca, poziom 6 – Rozjuszenie (`content/archetypy/herold/oprawca.md`)
- [x] Herold/Oprawca, poziom 8 – Pogoń (`content/archetypy/herold/oprawca.md`)
- [x] Herold/Oprawca, poziom 9 – Dorżnięcie (`content/archetypy/herold/oprawca.md`)
- [x] Herold/Oprawca, poziom 10 – Rzeźnia (`content/archetypy/herold/oprawca.md`)
- [x] Herold/Prowokator, poziom 1 – Trafna Obelga (`content/archetypy/herold/prowokator.md`)
- [x] Herold/Prowokator, poziom 3 – Karniak (`content/archetypy/herold/prowokator.md`)
- [x] Herold/Prowokator, poziom 4 – Rozegranie (`content/archetypy/herold/prowokator.md`)
- [x] Herold/Prowokator, poziom 6 – Poskromienie (`content/archetypy/herold/prowokator.md`)
- [x] Herold/Prowokator, poziom 8 – Tu jestem (`content/archetypy/herold/prowokator.md`)
- [x] Herold/Prowokator, poziom 9 – Tu cię mam (`content/archetypy/herold/prowokator.md`)
- [x] Herold/Wichrzyciel, poziom 1 – Rozdwojony Język (`content/archetypy/herold/wichrzyciel.md`)
- [x] Herold/Wichrzyciel, poziom 3 – Szansa (`content/archetypy/herold/wichrzyciel.md`)
- [x] Herold/Wichrzyciel, poziom 4 – Zagubienie (`content/archetypy/herold/wichrzyciel.md`)
- [x] Herold/Wichrzyciel, poziom 5 – Podtrzymanie (`content/archetypy/herold/wichrzyciel.md`)
- [x] Herold/Wichrzyciel, poziom 7 – Przygotowanie do Ruchu (`content/archetypy/herold/wichrzyciel.md`)
- [x] Herold/Wichrzyciel, poziom 8 – Połączenie (`content/archetypy/herold/wichrzyciel.md`)
- [x] Herold/Wichrzyciel, poziom 9 – Zawsze w Ruchu (`content/archetypy/herold/wichrzyciel.md`)
- [x] Herold/Wichrzyciel, poziom 10 – Rozbrojenie (`content/archetypy/herold/wichrzyciel.md`)
- [x] Herold, poziom 1 – Doniosły Głos (`content/archetypy/herold/_archetyp.md`)
- [x] Herold, poziom 2 – Przybycie (`content/archetypy/herold/_archetyp.md`)
- [x] Herold, poziom 3 – Wzrost Mocy (`content/archetypy/herold/_archetyp.md`)
- [x] Herold, poziom 5 – Silny Krzyk (`content/archetypy/herold/_archetyp.md`)
- [x] Herold, poziom 6 – Wzrost Mocy (`content/archetypy/herold/_archetyp.md`)
- [x] Herold, poziom 8 – Dwa Słowa (`content/archetypy/herold/_archetyp.md`)
- [x] Herold, poziom 9 – Wzrost Mocy (`content/archetypy/herold/_archetyp.md`)

### 4.6 Alchemik

- [x] Alchemik/Cień, poziom 6 – Zniknąć w Pyle (`content/archetypy/alchemik/cien.md`)
- [x] Alchemik/Cień, poziom 10 – Cień (`content/archetypy/alchemik/cien.md`)
- [x] Alchemik/Medyk Bojowy, poziom 1 – Pomocna dłoń (`content/archetypy/alchemik/medyk-bojowy.md`)
- [x] Alchemik/Medyk Bojowy, poziom 2 – Bieg Medyka (`content/archetypy/alchemik/medyk-bojowy.md`)
- [x] Alchemik/Medyk Bojowy, poziom 5 – Szpital Polowy (`content/archetypy/alchemik/medyk-bojowy.md`)
- [x] Alchemik/Medyk Bojowy, poziom 6 – Szybkie Szwy (`content/archetypy/alchemik/medyk-bojowy.md`)
- [x] Alchemik/Medyk Bojowy, poziom 8 – Ocucenie (`content/archetypy/alchemik/medyk-bojowy.md`)
- [x] Alchemik/Medyk Bojowy, poziom 9 – Perfekcyjne Podanie (`content/archetypy/alchemik/medyk-bojowy.md`)
- [x] Alchemik/Piroman, poziom 1 – Oleum (`content/archetypy/alchemik/piroman.md`)
- [x] Alchemik/Saper, poziom 1 – Hukówka (`content/archetypy/alchemik/saper.md`)
- [x] Alchemik/Saper, poziom 6 – Szybkie dosypywanie (`content/archetypy/alchemik/saper.md`)
- [x] Alchemik/Truciciel, poziom 1 – Ukłucie (`content/archetypy/alchemik/truciciel.md`)
- [x] Alchemik/Truciciel, poziom 2 – Szybkie Trucie (`content/archetypy/alchemik/truciciel.md`)
- [x] Alchemik/Truciciel, poziom 3 – Do Krwiobiegu (`content/archetypy/alchemik/truciciel.md`)
- [x] Alchemik/Truciciel, poziom 4 – Ostrożne Zatruwanie (`content/archetypy/alchemik/truciciel.md`)
- [x] Alchemik/Truciciel, poziom 7 – Przestudiowany efekt (`content/archetypy/alchemik/truciciel.md`)
- [x] Alchemik/Truciciel, poziom 8 – Wstrząs (`content/archetypy/alchemik/truciciel.md`)
- [x] Alchemik/Truciciel, poziom 10 – Mistrz Trucia (`content/archetypy/alchemik/truciciel.md`)
- [x] Alchemik, poziom 1 – Receptura testowa (`content/archetypy/alchemik/_archetyp.md`)
- [x] Alchemik, poziom 3 – Czeladnicza Receptura (`content/archetypy/alchemik/_archetyp.md`)
- [x] Alchemik, poziom 4 – Analiza (`content/archetypy/alchemik/_archetyp.md`)
- [x] Alchemik, poziom 5 – Druga Receptura (`content/archetypy/alchemik/_archetyp.md`)
- [x] Alchemik, poziom 6 – Mistrzowska Receptura (`content/archetypy/alchemik/_archetyp.md`)
- [x] Alchemik, poziom 7 – Wycofanie (`content/archetypy/alchemik/_archetyp.md`)
- [x] Alchemik, poziom 9 – Eksperymentalna Receptura (`content/archetypy/alchemik/_archetyp.md`)
- [x] Alchemik, poziom 10 – Arcyalchemia (`content/archetypy/alchemik/_archetyp.md`)

### 4.7 Mazari

- [x] Alchemik/Mazari, poziom 1 – Droga Mazari (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, poziom 2 – Szkolenie Mazari (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Wąż, poziom 1 – Tatuaż (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Żaba, poziom 1 – Tatuaż (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, poziom 3 – Droga Mazari (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, poziom 4 – Nowy Tatuaż (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, poziom 5 – Droga Mazari (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, poziom 7 – Droga Mazari (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, poziom 8 – Nowy Tatuaż (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, poziom 10 – Droga Mazari (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Baran, poziom 3 – Barania Szarża (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Baran, poziom 5 – Z główki (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Baran, poziom 7 – Rogi (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Baran, poziom 10 – Rozpędzony Baran (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Rak, poziom 3 – Chwyt Raka (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Rak, poziom 5 – Uścisk Raka (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Rak, poziom 7 – Krok w Bok (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Rak, poziom 10 – Rozerwanie (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Salamandra, poziom 3 – Żywe Paliwo (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Skorpion, poziom 1 – Tatuaż (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Skorpion, poziom 3 – Szczypce (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Skorpion, poziom 7 – Żądło (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Skorpion, poziom 10 – Jednomierne nakładanie (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Sokół, poziom 1 – Tatuaż (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Sokół, poziom 3 – Szybowanie (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Sokół, poziom 5 – Pikujący Sokół (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Tygrys, poziom 3 – Pazury (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Tygrys, poziom 5 – Krwawy Skok (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Tygrys, poziom 7 – Krwawy Zew (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Wąż, poziom 3 – Pełna Pomoc (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Wąż, poziom 7 – Śliskie Nakładanie (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Wąż, poziom 10 – Medycyna Węża (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Żaba, poziom 5 – Żabi Skok (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Żaba, poziom 7 – Żabie Wycofanie (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Żmija, poziom 3 – Atak Żmii (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Żmija, poziom 5 – Moment Słabości (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Żmija, poziom 7 – Jad (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Żmija, poziom 10 – Gruczoły Jadowe (`content/archetypy/alchemik/mazari.md`)

### 4.8 Cechy plemion

- [x] Plemię Beregowie – Dzieci Morza (`content/plemiona/beregowie.md`)
- [x] Plemię Beregowie – Portowe życie (`content/plemiona/beregowie.md`)
- [x] Plemię Beregowie – Krąg Walki (`content/plemiona/beregowie.md`)
- [x] Plemię Beregowie – Gniew Morza (`content/plemiona/beregowie.md`)
- [x] Plemię Beregowie – Łzy Svara (`content/plemiona/beregowie.md`)
- [x] Plemię Kharowie – Obozowisko (`content/plemiona/kharowie.md`)
- [x] Plemię Kharowie – Zbójecka Gęba (`content/plemiona/kharowie.md`)
- [x] Plemię Kharowie – Tołhaj (`content/plemiona/kharowie.md`)
- [x] Plemię Kharowie – Napad (`content/plemiona/kharowie.md`)
- [x] Plemię Leorianie – Marsz Legionów (`content/plemiona/leorianie.md`)
- [x] Plemię Leorianie – Leorskie Fajki (`content/plemiona/leorianie.md`)
- [x] Plemię Leorianie – Współpraca (`content/plemiona/leorianie.md`)
- [x] Plemię Leorianie – Lwia Brawura (`content/plemiona/leorianie.md`)
- [x] Plemię Luborianie – Wieczne Łowy (`content/plemiona/luborianie.md`)
- [x] Plemię Luborianie – W punkt (`content/plemiona/luborianie.md`)
- [x] Plemię Luborianie – Polowanie (`content/plemiona/luborianie.md`)
- [x] Plemię Mazowie – Znawcy Trzęsawisk (`content/plemiona/mazowie.md`)
- [x] Plemię Mazowie – Żabia Wredota (`content/plemiona/mazowie.md`)
- [x] Plemię Mazowie – Bagienna Alchemia (`content/plemiona/mazowie.md`)
- [x] Plemię Mazowie – Odruch (`content/plemiona/mazowie.md`)
- [x] Plemię Panorianie – Pańskie Konie (`content/plemiona/panorianie.md`)
- [x] Plemię Panorianie – Panorskie Zwyczaje (`content/plemiona/panorianie.md`)
- [x] Plemię Panorianie – Trochę boli, ale dam radę… (`content/plemiona/panorianie.md`)
- [x] Plemię Panorianie – Krwią i Blizną (`content/plemiona/panorianie.md`)
- [x] Plemię Rzeczniacy – Pewna Noga (`content/plemiona/rzeczniacy.md`)
- [x] Plemię Rzeczniacy – Rzeczniackim Targiem (`content/plemiona/rzeczniacy.md`)
- [x] Plemię Rzeczniacy – A co u ciebie? (`content/plemiona/rzeczniacy.md`)
- [x] Plemię Rzeczniacy – Pochodzenie (`content/plemiona/rzeczniacy.md`)
- [x] Plemię Rzeczniacy, pochodzenie – Gniew Rzeki (Bereg) (`content/plemiona/rzeczniacy.md`)
- [x] Plemię Rzeczniacy, pochodzenie – Napad (Khar) (`content/plemiona/rzeczniacy.md`)
- [x] Plemię Rzeczniacy, pochodzenie – Odruch (Mazar) (`content/plemiona/rzeczniacy.md`)
- [x] Plemię Rzeczniacy, pochodzenie – Najwierniejsi (Smołycz) (`content/plemiona/rzeczniacy.md`)
- [x] Plemię Rzeczniacy, pochodzenie – Dziki Ruch (Turianin) (`content/plemiona/rzeczniacy.md`)
- [x] Plemię Smołycze – Przyzwyczajenie (`content/plemiona/smolycze.md`)
- [x] Plemię Smołycze – Maski Smołyczy (`content/plemiona/smolycze.md`)
- [x] Plemię Smołycze – Milczący Słuchacze (`content/plemiona/smolycze.md`)
- [x] Plemię Smołycze – Najwierniejsi (`content/plemiona/smolycze.md`)
- [x] Plemię Turianie – Dzieci Stepu (`content/plemiona/turianie.md`)
- [x] Plemię Turianie – Uparty jak byk (`content/plemiona/turianie.md`)
- [x] Plemię Turianie – Niespokojna dusza (`content/plemiona/turianie.md`)
- [x] Plemię Turianie – Dziki Ruch (`content/plemiona/turianie.md`)

### 4.9 Władca Bestii

- [x] Władca Bestii/Asan, poziom 4 – Na grzbiet (`content/archetypy/wladca-bestii/asan.md`)
- [x] Władca Bestii/Asan, poziom 8 – Przygotowany Bieg (`content/archetypy/wladca-bestii/asan.md`)
- [x] Władca Bestii/Asan, poziom 9 – Rozgniatanie (`content/archetypy/wladca-bestii/asan.md`)
- [x] Władca Bestii/Mistrz Stada, poziom 1 – Więź Stada (`content/archetypy/wladca-bestii/mistrz-stada.md`)
- [x] Władca Bestii/Mistrz Stada, poziom 6 – Wspólny Trening (`content/archetypy/wladca-bestii/mistrz-stada.md`)
- [x] Władca Bestii/Mistrz Stada, poziom 9 – Trening Stada (`content/archetypy/wladca-bestii/mistrz-stada.md`)
- [x] Władca Bestii/Pan Kotów, poziom 2 – Odskok (`content/archetypy/wladca-bestii/pan-kotow.md`)
- [x] Władca Bestii/Pan Kotów, poziom 3 – Zespół (`content/archetypy/wladca-bestii/pan-kotow.md`)
- [x] Władca Bestii/Pan Kotów, poziom 6 – Znikające (`content/archetypy/wladca-bestii/pan-kotow.md`)
- [x] Władca Bestii/Pan Kotów, poziom 8 – Przygotowane Natarcie (`content/archetypy/wladca-bestii/pan-kotow.md`)
- [x] Władca Bestii/Psubrat, poziom 2 – Podmiana (`content/archetypy/wladca-bestii/psubrat.md`)
- [x] Władca Bestii/Psubrat, poziom 3 – Goń! (`content/archetypy/wladca-bestii/psubrat.md`)
- [x] Władca Bestii/Psubrat, poziom 4 – Karcenie (`content/archetypy/wladca-bestii/psubrat.md`)
- [x] Władca Bestii/Psubrat, poziom 8 – Przygotowany Atak (`content/archetypy/wladca-bestii/psubrat.md`)
- [x] Władca Bestii/Psubrat, poziom 9 – Krwawa Pogoń (`content/archetypy/wladca-bestii/psubrat.md`)
- [x] Władca Bestii/Sokolnik, poziom 6 – Wyrok (`content/archetypy/wladca-bestii/sokolnik.md`)
- [x] Władca Bestii/Sokolnik, poziom 8 – Lot śmierci (`content/archetypy/wladca-bestii/sokolnik.md`)
- [x] Władca Bestii/Sokolnik, poziom 10 – Kleszcze z nieba (`content/archetypy/wladca-bestii/sokolnik.md`)
- [x] Władca Bestii/Treser, poziom 8 – Kontrola (`content/archetypy/wladca-bestii/treser.md`)
- [x] Władca Bestii/Treser, poziom 10 – Rozproszenie (`content/archetypy/wladca-bestii/treser.md`)
- [x] Władca Bestii/Żmijołap, poziom 4 – Skrycie (`content/archetypy/wladca-bestii/zmijolap.md`)
- [x] Władca Bestii/Żmijołap, poziom 7 – Wężowa Flanka (`content/archetypy/wladca-bestii/zmijolap.md`)
- [x] Władca Bestii/Żmijołap, poziom 8 – Uścisk (`content/archetypy/wladca-bestii/zmijolap.md`)
- [x] Władca Bestii/Żmijołap, poziom 10 – Pożarcie (`content/archetypy/wladca-bestii/zmijolap.md`)
- [x] Władca Bestii, poziom 3 – Trening Towarzysza (`content/archetypy/wladca-bestii/_archetyp.md`)
- [x] Władca Bestii, poziom 6 – Trening Towarzysza (`content/archetypy/wladca-bestii/_archetyp.md`)
- [x] Władca Bestii, poziom 9 – Trening Towarzysza (`content/archetypy/wladca-bestii/_archetyp.md`)
- [x] Władca Bestii, atut – Sfora (`content/atuty/sfora.md`)

### Etap 8: obszary na mapie

- [x] Herold/Chorąży, poziom 1 – Sztandar (`content/archetypy/herold/chorazy.md`): „Na Sztandar” w oknie Okrzyku, akcja „Wbij albo podnieś Sztandar”
- [x] Herold/Chorąży, poziom 2 – Do Sztandaru! (`content/archetypy/herold/chorazy.md`): okrzyk w kompendium, ruch robi gracz (dopisek)
- [x] Herold/Chorąży, poziom 4 – Zasłona Sztandarem (`content/archetypy/herold/chorazy.md`): przełącznik „korzystam ze Sztandaru”
- [x] Herold/Chorąży, poziom 5 – Siła Symbolu (`content/archetypy/herold/chorazy.md`): ramki „Nałóż” Atak i Obrona
- [x] Herold/Chorąży, poziom 6 – Wielki Sztandar (`content/archetypy/herold/chorazy.md`)
- [x] Herold/Chorąży, poziom 7 – Obdarowanie (`content/archetypy/herold/chorazy.md`): reakcja, Okrzyki na Sztandar z pamięci walki
- [x] Herold/Chorąży, poziom 10 – Potęga Wpływu (`content/archetypy/herold/chorazy.md`)
- [x] Herold/Minstrel, poziom 2 – Pieśń (`content/archetypy/herold/minstrel.md`): test Występów, efekt z promieniem, obszar przy Okrzyku
- [x] Herold/Minstrel, poziom 8 – Celowa Pieśń (`content/archetypy/herold/minstrel.md`): obszar od wskazanego żetonu
- [x] Alchemik/Cień, poziom 1 – Podtrzymanie (`content/archetypy/alchemik/cien.md`)
- [x] Alchemik/Cień, poziom 2 – Bomba Dymna (`content/archetypy/alchemik/cien.md`)
- [x] Alchemik/Cień, poziom 3 – Przyczajony w dymie (`content/archetypy/alchemik/cien.md`)
- [x] Alchemik/Cień, poziom 4 – Niosący Pył (`content/archetypy/alchemik/cien.md`)
- [x] Alchemik/Cień, poziom 5 – Ostrze Pyłu (`content/archetypy/alchemik/cien.md`)
- [x] Alchemik/Cień, poziom 7 – Dusząca Mieszanka (`content/archetypy/alchemik/cien.md`)
- [x] Alchemik/Cień, poziom 8 – Wysokie Stężenie (`content/archetypy/alchemik/cien.md`)
- [x] Alchemik/Mazari, Droga Motyl, poziom 1 – Tatuaż (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Motyl, poziom 3 – Prószenie (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Motyl, poziom 5 – Lot motyla (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Motyl, poziom 7 – Taniec Motyla (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Motyl, poziom 10 – Efekt Motyla (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Salamandra, poziom 5 – Język Płomieni (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Salamandra, poziom 7 – Marsz Ognia (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Salamandra, poziom 10 – Wybuch (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Żaba, poziom 10 – Trujący Rzyg (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Piroman, poziom 3 – Rozlanie (`content/archetypy/alchemik/piroman.md`)
- [x] Alchemik/Piroman, poziom 5 – Połykacz Ognia (`content/archetypy/alchemik/piroman.md`)
- [x] Alchemik/Piroman, poziom 7 – Niebezpieczna Mieszanka (`content/archetypy/alchemik/piroman.md`)
- [x] Alchemik/Piroman, poziom 8 – Niegasnące Płomienie (`content/archetypy/alchemik/piroman.md`)
- [x] Alchemik/Piroman, poziom 9 – Pożar (`content/archetypy/alchemik/piroman.md`)
- [x] Alchemik/Saper, poziom 2 – Mina (`content/archetypy/alchemik/saper.md`)
- [x] Alchemik/Saper, poziom 5 – Opóźniony zapłon (`content/archetypy/alchemik/saper.md`)
- [x] Alchemik/Saper, poziom 8 – Potężny Wybuch (`content/archetypy/alchemik/saper.md`)

## Kandydaci do nowego kodu z etapu 4

Zdolności, które w etapie 4 zostały opisem, bo potrzebują nowego kodu. Partie 4.10a, 4.10b… idą po kolei, od
najtańszej, a każda ma test czystej funkcji w `test/`. Po partii zdolność dostaje działanie i nowy dopisek
„W Foundry”; partia, która zmienia dane aktorów albo przedmiotów, mówi o tym w opisie.

### 4.10a Reakcje, które otwierają atak

Efekt `reakcja` działa też na poziomach archetypu, typu i dróg Mazari (`tools/pola.mjs`, `tools/import-tresci.mjs`;
w plemieniu nadal nie). Przy `atak: okazyjny` daje Atak Okazyjny jak dziś, a przy `atak: wrecz` albo `dystans` nowe
wywołanie `atakZaReakcje`: okno ataku, które zużywa Reakcję, ale nie liczy się jako Atak Okazyjny (`okazyjny`
w `uzyjZdolnosci`, `module/walka/zdolnosci.mjs`); to samo wywołanie dostaje ramka Mordercze Tempo
w `WYWOLANIA_ZDOLNOSCI`. Ramka Pogoń dostaje wywołanie `pogon`: test Sterowania, a po nim okno Ataku Okazyjnego bez
drugiej Reakcji. Warunków (dwa ataki w turze, zatruty cel) system nie sprawdza, przypomina je opis pozycji. Mały.

- [x] Alchemik/Mazari, Droga Żmija, poziom 5 – Moment Słabości (`content/archetypy/alchemik/mazari.md`)
- [x] Alchemik/Mazari, Droga Sokół, poziom 5 – Pikujący Sokół (`content/archetypy/alchemik/mazari.md`)
- [x] Strzelec/Stalomiot, poziom 5 – Mordercze Tempo (`content/archetypy/strzelec/stalomiot.md`)
- [x] Kawalerzysta/Turak, poziom 8 – Pogoń (`content/archetypy/kawalerzysta/turak.md`)

### 4.10b Pancerz, Odporność i Przebicia w karcie ataku

Nowy cel `bron: penetracjaPrzebic` z `coIlePrzebic` (Czyste Cięcia: 1 punkt przebicia Pancerza za każde 2 Przebicia)
dolicza karta ataku w `wynikCelu` (`module/czat/karty.mjs`), bo Przebicia są znane dopiero po rzucie. Nowy cel
`celowanie: odpornosc` zmniejsza Odporność celu o wartość za każdy zużyty poziom Celowania, a `policzObrazenia`
(`module/rules/obrazenia.mjs`) dostaje parametr zmniejszenia Odporności. Nowy skrypt `zabiSkok`: w ataku z tej
zdolności pozycja Odrzucenia (`odrzucenie`) jest od razu zaznaczona, a karta pisze, o ile metrów może się ruszyć
atakujący, a nie cel. Mały.

- [x] Wojownik/Zbrojny, poziom 9 – Czyste Cięcia (`content/archetypy/wojownik/zbrojny.md`)
- [x] Łotr/Zabójca, poziom 8 – Mordercza Celność (`content/archetypy/lotr/zabojca.md`)
- [x] Alchemik/Mazari, Droga Żaba, poziom 5 – Żabi Skok (`content/archetypy/alchemik/mazari.md`)

### 4.10c Zasłona przeciw jednej postaci

Nowe pole aktora `system.zaslona.przeciw` (uuid postaci, domyślnie puste, zeruje się razem z `uzyta`) i nowy cel
`darmowe: zaslonaPrzeciw`: Zasłona tylko przeciw postaci wskazanej klawiszem T. Okno obrony dodaje taką Zasłonę samo,
gdy zna atakującego (obrona przyciskiem z karty ataku) i to ta postać; bez atakującego pozycja czeka na zaznaczenie.
Zmienia dane aktora: nowe pole ma wartość domyślną, więc bez migracji. Mały.

- [x] Wojownik/Gwardzista, poziom 4 – Przyjęcie (`content/archetypy/wojownik/gwardzista.md`)

### 4.10d Broń improwizowana

Nowy skrypt `przedluzeniePiesci`: w ataku bronią z polem `improwizowana` okno ataku ma pozycję Walki Wręcz
(zaznaczoną, gdy nie pogarsza testu) i pomija karę za broń improwizowaną (`wierszeAtaku`, `module/walka/atak.mjs`), bez zmiany ustawień na karcie. Nowy licznik
`obrazeniaImprowizowanej` w `LICZNIKI_ZDARZEN` podaje podstawowe obrażenia założonej broni improwizowanej, więc
pozycja „W drzazgi!” w oknie ataku i obrony wypełnia się sama. Po zaznaczeniu tej pozycji karta w czacie przypomina,
że broń się rozpadła. Mały.

- [x] Łotr/Awanturnik, poziom 1 – Przedłużenie Pięści (`content/archetypy/lotr/awanturnik.md`)
- [x] Łotr/Awanturnik, poziom 3 – W drzazgi! (`content/archetypy/lotr/awanturnik.md`)

### 4.10e Okno Okrzyku: zasięg, liczba celów i umiejętność

Nowe cele `statystyka: zasiegOkrzyku` (metry ponad zwykłe 3 m) i `limit: celeOkrzyku` (zwykle 1 cel). Okno Okrzyku
ostrzega, gdy zaznaczonych celów jest więcej niż limit albo cel stoi dalej niż zasięg (odległość żetonów
z `module/rules/polozenie.mjs`); niczego nie blokuje, a „Nałóż” dalej trafia w zaznaczone żetony. Nowe pole efektu
`wOkrzyku: true` przy `zamianaUmiejetnosci` pokazuje zamianę tylko w oknie Okrzyku, a nie w zwykłych testach. Mały.

- [x] Herold, poziom 1 – Doniosły Głos (`content/archetypy/herold/_archetyp.md`)
- [x] Herold, poziom 8 – Dwa Słowa (`content/archetypy/herold/_archetyp.md`)
- [x] Herold/Dowódca, poziom 10 – Trzecia Komenda (`content/archetypy/herold/dowodca.md`)
- [x] Herold/Minstrel, poziom 1 – Prawdziwy Muzyk (`content/archetypy/herold/minstrel.md`)
- [x] Herold/Wichrzyciel, poziom 1 – Rozdwojony Język (`content/archetypy/herold/wichrzyciel.md`)

### 4.10f Ulga dla akcji podstawowych

Nowy cel `ulga: akcja` z polem `nazwa` (Ruch, Zasłona, Brudne Sztuczki, Odskok, Interakcja): `uzyjZdolnosci` opisuje
pozycję z grupy „podstawowe” jako `{cel: "akcja", nazwa}`, a `pasuje` w `module/rules/ulgi.mjs` ją przyjmuje;
Odskok, który dziś nie pyta o koszt (`BEZ_ULG`), dostaje pozycje kosztu w oknie rzutu (`testStatystyki`,
`module/walka/testy.mjs`). Nowy okres `walka` w `OKRESY_ULGI` (pierwsze takie działanie w walce) i nowy warunek
`poNokaucie` w `WARUNKI_GDY` (pamięć: `nokaut` w tej walce). Napad to ulga Ruchu z okresem `walka` i druga
z `gdy: poNokaucie`, Odruch tak samo przy Interakcji, a Szybka Zasłona zamiast przycisku darmowej Zasłony dostaje
Zasłonę za Reakcję w pytaniu o koszt. Mały do średniego.

- [x] Herold/Wichrzyciel, poziom 9 – Zawsze w Ruchu (`content/archetypy/herold/wichrzyciel.md`)
- [x] Plemię Kharowie – Napad (`content/plemiona/kharowie.md`)
- [x] Plemię Rzeczniacy, pochodzenie – Napad (Khar) (`content/plemiona/rzeczniacy.md`)
- [x] Plemię Mazowie – Odruch (`content/plemiona/mazowie.md`)
- [x] Plemię Rzeczniacy, pochodzenie – Odruch (Mazar) (`content/plemiona/rzeczniacy.md`)
- [x] Łotr/Zbir, poziom 3 – Brudne Sztuczki (`content/archetypy/lotr/zbir.md`)
- [x] Alchemik/Mazari, Droga Baran, poziom 3 – Barania Szarża (`content/archetypy/alchemik/mazari.md`)
- [x] Wojownik/Zbrojny, poziom 7 – Szybka Zasłona (`content/archetypy/wojownik/zbrojny.md`)
- [x] Łotr/Rzezimieszek, poziom 4 – Czmychnięcie (`content/archetypy/lotr/rzezimieszek.md`)
- [x] Przedmiot – Trofeum z Jelenia (`content/przedmioty/trofeum-z-jelenia.md`)

### 4.10g Darmowe działania z plemienia: Dziki Ruch

Plemię trafia na listę akcji tak jak atut (`zEfektow` zamiast `zOpisu` w `module/rules/zdolnosci.mjs`), a
`tools/pola.mjs` przestaje blokować `darmowe` w plemieniu. Nowy cel `darmowe: akcjaZaReakcje` odejmuje Reakcję,
oddaje Akcję i nakłada na siebie efekt „Wyczerpanie” ze stałym kluczem. Każde użycie dodaje w nim 1 poziom Zmęczenia
i odnawia czas do końca następnej tury postaci, a gdy efekt się skończy, znikają wszystkie poziomy naraz. Mały do
średniego.

- [ ] Plemię Turianie – Dziki Ruch (`content/plemiona/turianie.md`)
- [ ] Plemię Rzeczniacy, pochodzenie – Dziki Ruch (Turianin) (`content/plemiona/rzeczniacy.md`)

### 4.10h Celowanie na wszystkich przeciwnikach i wiadomość po nokaucie

Czysta funkcja wybiera wrogów postaci według nastawienia żetonów (jak `strony` w `module/walka/polozenie.mjs`). Nowy
skrypt `mistrzowskaSzermierka`: `startCombat` w `module/walka/walka.mjs` kładzie 1 znacznik Celowania na każdym
wrogim uczestniku walki. Gdy `poTrafieniu` (`module/walka/pamiec.mjs`) zapisze `nokaut`, atakujący dostaje wiadomość
w czacie z działaniami swoich skryptów: `postrachBitwy` (system oddaje 1 Reakcję, przycisk Ataku Okazyjnego),
`zmyslZabojcy` (przycisk „Celowanie na wszystkich”: 1 znacznik na każdym wrogim żetonie sceny, zamiast obecnego
przycisku na jeden cel) i `znikajace` (przypomnienie o Skoku, także gdy przytomność odebrał towarzysz). Średni.

- [x] Wojownik/Fechmistrz, poziom 10 – Mistrzowska Szermierka (`content/archetypy/wojownik/fechmistrz.md`)
- [x] Łotr/Zabójca, poziom 9 – Zmysł Zabójcy (`content/archetypy/lotr/zabojca.md`)
- [x] Wojownik/Berserker, poziom 10 – Postrach Bitwy (`content/archetypy/wojownik/berserker.md`)
- [x] Władca Bestii/Pan Kotów, poziom 6 – Znikające (`content/archetypy/wladca-bestii/pan-kotow.md`)

### 4.10i Atak Okazyjny z karty po ataku i obronie

`atakiOkazyjne` i `okazjeObroncy` (`module/rules/skrypty.mjs`, użycie w `module/czat/karty.mjs`) dostają nowe
skrypty: `wscieklyAtak` (po akcji Ataku, przeciw temu samemu celowi), `finta` (chybienie celu z co najmniej
2 poziomami Celowania sprzed ataku), `mistrzWojny` (trafienie; nowe `przeciw: "dowolny"`, atak na zaznaczony żeton),
`riposta` (obrońca: udany Unik), `odpowiedz` (obrońca z użytą Zasłoną), `karcenie` (właściciel towarzysza z efektem
Komendy Broń się, klucz `komenda:<uuid>:obrona`) i `przygotowanyAtak` (trafienie psa po Przygotowaniu właściciela
w tej turze). Do ostatniego potrzebne są skrypty właściciela atakującego, tak jak dziś skrypty właściciela obrońcy.
Karta pokazuje przycisk „Atak Okazyjny” z nazwą zdolności, jak przy Kontrataku, i nie sprawdza zasięgu. Średni.

- [x] Wojownik/Berserker, poziom 3 – Wściekły Atak (`content/archetypy/wojownik/berserker.md`)
- [x] Wojownik/Fechmistrz, poziom 3 – Finta (`content/archetypy/wojownik/fechmistrz.md`)
- [x] Wojownik, poziom 10 – Mistrz Wojny (`content/archetypy/wojownik/_archetyp.md`)
- [x] Łotr/Zawadiaka, poziom 3 – Riposta (`content/archetypy/lotr/zawadiaka.md`)
- [x] Wojownik/Zbrojny, poziom 3 – Odpowiedź (`content/archetypy/wojownik/zbrojny.md`)
- [x] Władca Bestii/Psubrat, poziom 4 – Karcenie (`content/archetypy/wladca-bestii/psubrat.md`)
- [x] Władca Bestii/Psubrat, poziom 8 – Przygotowany Atak (`content/archetypy/wladca-bestii/psubrat.md`)

### 4.10j Atak z Zaskoczenia, flanka i Oznaczenie z przebiegu walki

Skrypt dostaje nowe pole `zaskoczenie`: warunek, który `polozenieAtaku` (`module/walka/atak.mjs`) sprawdza obok
`ciosWPlecy`: pierwszy atak w turze (Cios znikąd), atak z ramki o danej nazwie (Grad Ciosów), warunek pamięci (po
Błyskawicznym Natarciu przed kolejnym atakiem, po Zgarnięciu w tej turze przy broni improwizowanej) albo pierwszy atak
na ten cel w walce (nowe zdarzenie pamięci `atak@<uuid celu>`). Skrypty właściciela działają w ataku towarzysza:
`lotSmierci` i `skrycie` (Komenda Pikuj albo Broń się zapisuje zdarzenie w pamięci towarzysza, a jego następny atak
jest z Zaskoczenia) oraz `wezowaFlanka` (żeton węża na polu właściciela daje Pełną Flankę). Skrypt `morderczeStrzaly`
sprawia, że Krwawiący cel liczy się jak Oznaczony przez tę postać; wszystkie te pozycje okna zaznaczają się same,
a stanu Zaskoczenie z HUD-u nie trzeba już kłaść. Średni.

- [ ] Łotr, poziom 10 – Cios znikąd (`content/archetypy/lotr/_archetyp.md`)
- [ ] Łotr/Awanturnik, poziom 8 – Przewaga (`content/archetypy/lotr/awanturnik.md`)
- [ ] Łotr/Zbir, poziom 8 – Zaskakujący Cios (`content/archetypy/lotr/zbir.md`)
- [ ] Strzelec/Snajper, poziom 10 – Niespodziewany Strzał (`content/archetypy/strzelec/snajper.md`)
- [ ] Kawalerzysta/Turak, poziom 5 – Błyskawiczne Natarcie (`content/archetypy/kawalerzysta/turak.md`)
- [ ] Władca Bestii/Sokolnik, poziom 8 – Lot śmierci (`content/archetypy/wladca-bestii/sokolnik.md`)
- [ ] Władca Bestii/Żmijołap, poziom 4 – Skrycie (`content/archetypy/wladca-bestii/zmijolap.md`)
- [ ] Władca Bestii/Żmijołap, poziom 7 – Wężowa Flanka (`content/archetypy/wladca-bestii/zmijolap.md`)
- [ ] Strzelec/Stalomiot, poziom 10 – Mordercze strzały (`content/archetypy/strzelec/stalomiot.md`)

### 4.10k Atak Okazyjny dla postaci spoza ataku

Przy karcie ataku czysta funkcja przegląda widoczne żetony sceny (`widoczneZetony`, `module/rules/polozenie.mjs`)
i szuka postaci ze skryptami: `zawiazanieWalka` (stoi obok atakującego, nie jest celem i ma użytą Zasłonę),
`odpowiedzStrzalem` (atakujący jest przez nią Oznaczony) i `dobijajacyStrzal` (po trafieniu: cel do 10 m od niej,
trafiony przez kogoś innego). Karta dostaje przycisk „Atak Okazyjny” z nazwą zdolności i postaci, który atakuje
zaznaczonym żetonem gracza, jak dziś (`atakOkazyjnyZKarty`). Naładowanie broni sprawdza z karty broni (`naladowanie`
i `przeladowanie`), a zasięg tylko ostrzeżeniem okna ataku. Średni.

- [ ] Wojownik/Obrońca, poziom 3 – Zawiązanie Walką (`content/archetypy/wojownik/obronca.md`)
- [ ] Strzelec/Strzelec Wyborowy, poziom 2 – Odpowiedz strzałem! (`content/archetypy/strzelec/strzelec-wyborowy.md`)
- [ ] Strzelec/Zwiadowca, poziom 3 – Dobijający strzał (`content/archetypy/strzelec/zwiadowca.md`)

### 4.10l Liczniki twoich Okrzyków na celu

Czysta funkcja liczy efekty Okrzyków na postaci: twoje (efekt, którego `klucz` to uuid Okrzyku z twojej karty)
i różne (różne nazwy Okrzyków od każdego Herolda). Nowe liczniki w `LICZNIKI_ZDARZEN` z nowym znacznikiem `cel`:
`twojeOkrzykiNaCelu` liczy je na atakowanym (Poskromienie) i na atakującym w oknie obrony z karty ataku (Rozegranie),
a `sojusznicyZOkrzykiem` z polem `nazwa` liczy sojuszników na scenie z twoim Okrzykiem Do Ataku albo Do Obrony
(Blask Odbity). Obecne pozycje z liczbą do wpisania wypełniają się same, a okno ataku z przycisku „Tu cię mam” pisze,
ile różnych Okrzyków ma cel. Średni.

- [ ] Herold/Prowokator, poziom 4 – Rozegranie (`content/archetypy/herold/prowokator.md`)
- [ ] Herold/Prowokator, poziom 6 – Poskromienie (`content/archetypy/herold/prowokator.md`)
- [ ] Herold/Dowódca, poziom 8 – Blask Odbity (`content/archetypy/herold/dowodca.md`)
- [ ] Herold/Prowokator, poziom 9 – Tu cię mam (`content/archetypy/herold/prowokator.md`)

### 4.10m Skutki Okrzyków po nałożeniu i po trafieniu

Po „Nałóż” z karty Okrzyku (`module/walka/efekty-czasowe.mjs`, tam gdzie dziś zapisuje się `sojusznikOkrzyku`)
skrypty Herolda sprawdzają cel funkcją z partii 4.10l: `zagubienie` ustawia Osłabienie równe liczbie twoich Okrzyków
na celu (najwyżej 3), `rozbrojenie` przy 4 różnych Okrzykach nakłada Oszołomienie, a `dorzniecie` przy dwóch różnych
twoich Okrzykach z tej tury pisze wiadomość z przyciskiem darmowego ataku (raz na turę). Skrypt `podtrzymanie`: po
trafieniu (`poTrafieniu`) efekty twoich Okrzyków na wszystkich postaciach trwają o turę dłużej. Zmiany na kartach
cudzych postaci idą tą samą drogą co dziś „Nałóż”. Średni.

- [ ] Herold/Wichrzyciel, poziom 4 – Zagubienie (`content/archetypy/herold/wichrzyciel.md`)
- [ ] Herold/Wichrzyciel, poziom 10 – Rozbrojenie (`content/archetypy/herold/wichrzyciel.md`)
- [ ] Herold/Oprawca, poziom 9 – Dorżnięcie (`content/archetypy/herold/oprawca.md`)
- [ ] Herold/Wichrzyciel, poziom 5 – Podtrzymanie (`content/archetypy/herold/wichrzyciel.md`)

### 4.10n Okrzyki dodawane z poziomem

Nowe pole poziomu `okrzyk` w nagłówku archetypu i typu: nazwa Okrzyku z kompendium okrzyków (`tools/pola.mjs`,
`module/data/items.mjs`, `tools/import-tresci.mjs`). `uzgodnij` w `module/postac/rozwoj.mjs` dodaje kopię Okrzyku
z kompendium (przez `kompendium()`) z flagą poziomu, gdy postać go osiągnie, i usuwa ją przy cofnięciu; Okrzyku
dodanego ręcznie nie rusza. Zmienia dane: nowe pole poziomów ma wartość domyślną, więc bez migracji, ale postacie
zrobione wcześniej dostaną Okrzyk dopiero po ponownym przeciągnięciu typu na kartę. Średni.

- [ ] Herold/Dowódca, poziom 4 – Do Obrony! (`content/archetypy/herold/dowodca.md`)
- [ ] Herold/Dowódca, poziom 5 – Do Ataku! (`content/archetypy/herold/dowodca.md`)
- [ ] Herold/Prowokator, poziom 1 – Trafna Obelga (`content/archetypy/herold/prowokator.md`)

### 4.10o Ataki z obrażeniami z Siły

Nowy skrypt `rogi`: w ataku bez broni okno ma pozycję do zaznaczenia (z opisem „tylko z Szarży”), która zastępuje
obrażenia broni podwojoną Siłą. Ramka „Uścisk raka” dostaje w `WYWOLANIA_ZDOLNOSCI` nowe wywołanie `atakAtrybutem`:
zamiast okna ataku test Siły (`module/walka/testy.mjs`), którego karta ma „Zadaj obrażenia” zaznaczonemu celowi: tyle
obrażeń Obuchowych, ile sukcesów (pytanie 52). Limitu użyć w turze system nie liczy. Średni.

- [ ] Alchemik/Mazari, Droga Baran, poziom 7 – Rogi (`content/archetypy/alchemik/mazari.md`)
- [ ] Alchemik/Mazari, Droga Rak, poziom 5 – Uścisk Raka (`content/archetypy/alchemik/mazari.md`)

### 4.10p Darmowy poziom umiejętności

Nowy cel `kosztRozwoju: darmowyPoziom` z polem `umiejetnosc`: grupa `bojowa` (Alchemia, Broń Ciężka, Broń Lekka,
Walka Wręcz), grupa `charyzma` (umiejętności Charyzmy bez umiejętności magicznej) albo jedna umiejętność
(Kawalerzysta: dwa efekty, `bronCiezka` i `bronLekka`). Zakładka Archetyp ma przy takiej zdolności wybór umiejętności
i przycisk „Podnieś”, który podnosi ją o 1 i zapisuje umiejętność i nowy poziom w nowym polu przedmiotu zdolności
`wybor` (`uzgodnij` go nie nadpisuje); `kosztPostaci` w `module/rules/rozwoj.mjs` odejmuje 5 PD razy zapisany
poziom, a limitu z atrybutu nie sprawdza. Zmienia dane: nowe pole przedmiotu zdolności ma wartość domyślną, więc bez
migracji; ten sam cel obsłuży Wzrost Mocy archetypów magicznych (stała umiejętność) w etapie 5.5. Średni.

- [ ] Wojownik, poziom 3 – Trening Bojowy (`content/archetypy/wojownik/_archetyp.md`)
- [ ] Wojownik, poziom 6 – Trening Bojowy (`content/archetypy/wojownik/_archetyp.md`)
- [ ] Wojownik, poziom 9 – Trening Bojowy (`content/archetypy/wojownik/_archetyp.md`)
- [ ] Strzelec, poziom 3 – Trening Bojowy (`content/archetypy/strzelec/_archetyp.md`)
- [ ] Strzelec, poziom 6 – Trening Bojowy (`content/archetypy/strzelec/_archetyp.md`)
- [ ] Strzelec, poziom 9 – Trening Bojowy (`content/archetypy/strzelec/_archetyp.md`)
- [ ] Kawalerzysta, poziom 3 – Trening Bojowy (`content/archetypy/kawalerzysta/_archetyp.md`)
- [ ] Kawalerzysta, poziom 6 – Trening Bojowy (`content/archetypy/kawalerzysta/_archetyp.md`)
- [ ] Kawalerzysta, poziom 9 – Trening Bojowy (`content/archetypy/kawalerzysta/_archetyp.md`)
- [ ] Herold, poziom 3 – Wzrost Mocy (`content/archetypy/herold/_archetyp.md`)
- [ ] Herold, poziom 6 – Wzrost Mocy (`content/archetypy/herold/_archetyp.md`)
- [ ] Herold, poziom 9 – Wzrost Mocy (`content/archetypy/herold/_archetyp.md`)

### 4.10q Zatrucie z preparatów przy „Nałóż”

`daneNakladania` (`module/walka/efekty-czasowe.mjs`) dodaje do „Nałóż” receptury jej Zatrucie (pole `zatrucie`) jako
obrażenia typu Zatrucie, także przy recepturze bez innych efektów, więc przycisk ma każda receptura z Zatruciem. Nowy
cel `statystyka: zatrucieMikstur` zmniejsza Zatrucie z mikstur i maści, które ta postać używa albo podaje (nie poniżej
0). Zmienia grę wszystkim graczom: Zatrucia z preparatów nie trzeba już wpisywać ręcznie. Średni.

- [ ] Alchemik/Medyk Bojowy, poziom 9 – Perfekcyjne Podanie (`content/archetypy/alchemik/medyk-bojowy.md`)
- [ ] Alchemik/Mazari, Droga Wąż, poziom 10 – Medycyna Węża (`content/archetypy/alchemik/mazari.md`)

### 4.10r Dawki trucizny na broni i dłoniach

Panel Alchemii dostaje przy truciźnie przycisk „Nałóż na broń”: wybór założonej broni białej albo dłoni, a broń (albo
dłoń w danych aktora) zapisuje recepturę i liczbę dawek. Okno ataku taką bronią ma pozycję trucizny, a karta po
trafieniu z co najmniej 1 Obrażeniem Fizycznym ma „Nałóż” trucizny razem z jej Zatruciem (partia 4.10q) i zużywa
dawkę; zdolności zmieniają liczbę dawek albo dodają skutek, np. Wstrząs: przycisk 3 obrażeń Obuchowych po dwóch
różnych truciznach w turze. Zmienia dane: nowe pole trucizny w broni i nowe pole dłoni w aktorze, oba z wartością
domyślną, więc bez migracji. Duży.

- [ ] Alchemik/Truciciel, poziom 1 – Ukłucie (`content/archetypy/alchemik/truciciel.md`)
- [ ] Alchemik/Truciciel, poziom 3 – Do Krwiobiegu (`content/archetypy/alchemik/truciciel.md`)
- [ ] Alchemik/Truciciel, poziom 8 – Wstrząs (`content/archetypy/alchemik/truciciel.md`)
- [ ] Alchemik/Truciciel, poziom 10 – Mistrz Trucia (`content/archetypy/alchemik/truciciel.md`)
- [ ] Alchemik/Mazari, Droga Skorpion, poziom 3 – Szczypce (`content/archetypy/alchemik/mazari.md`)
- [ ] Alchemik/Mazari, Droga Skorpion, poziom 7 – Żądło (`content/archetypy/alchemik/mazari.md`)
- [ ] Alchemik/Mazari, Droga Skorpion, poziom 10 – Jednomierne nakładanie (`content/archetypy/alchemik/mazari.md`)
- [ ] Alchemik/Mazari, Droga Żmija, poziom 7 – Jad (`content/archetypy/alchemik/mazari.md`)

### Zostają opisem

- Wojownik/Gwardzista, poziom 3 – Krok w tył (`content/archetypy/wojownik/gwardzista.md`): system nie widzi ruchu
  żetonu jako zdarzenia, a przycisk „Atak Okazyjny” z listy reakcji robi resztę.
- Strzelec/Łowca, poziom 3 – Postawa Strzelecka (`content/archetypy/strzelec/lowca.md`): system nie widzi ruchu
  przeciwnika, a przycisk „Atak Okazyjny” z listy reakcji robi resztę.
- Kawalerzysta, poziom 4 – W Locie (`content/archetypy/kawalerzysta/_archetyp.md`): kod mógłby tylko przypomnieć
  o dwóch Ruchach, bo sam atak i tak robi przycisk „Atak Okazyjny”.
- Kawalerzysta/Elear, poziom 5 – Niepowstrzymana Szarża (`content/archetypy/kawalerzysta/elear.md`): przycisk ramki
  i przycisk „Atak Okazyjny” już robią całość, kod oszczędziłby jedno kliknięcie.
- Kawalerzysta, poziom 1 – Szybkie sterowanie (`content/archetypy/kawalerzysta/_archetyp.md`): zasada nie mówi, czym
  różni się od zwykłego Sterowania (pytanie 98), a przycisk „Sterowanie” już działa.
- Strzelec/Strzelec Wyborowy, poziom 8 – Odrzucający Strzał (`content/archetypy/strzelec/strzelec-wyborowy.md`):
  karta ataku pokazuje Przebicia, a przeciwnika i tak przesuwa gracz.
- Kawalerzysta/Elear, poziom 6 – Wyparowanie (`content/archetypy/kawalerzysta/elear.md`): metry to Przebicia testu
  Parowania, a przeciwnika i tak przesuwa gracz.
- Wojownik/Gwardzista, poziom 6 – Odepchnięcie (`content/archetypy/wojownik/gwardzista.md`): zasada nie podaje
  odległości, a przeciwnika przesuwa gracz.
- Herold/Wichrzyciel, poziom 7 – Przygotowanie do Ruchu (`content/archetypy/herold/wichrzyciel.md`): 2 metry już
  działają, a Ataków Okazyjnych przy ruchu system nie wywołuje, więc nie ma czego wyłączać.
- Łotr/Awanturnik, poziom 7 – Tym też potrafię! (`content/archetypy/lotr/awanturnik.md`): pole „Broń improwizowana”
  w oknie broni wystarcza.
- Wojownik, poziom 1 – Zawsze przygotowany (`content/archetypy/wojownik/_archetyp.md`): działa przyciskiem wśród
  darmowych działań, a ulga przy Dobyciu dałaby to samo.
- Kawalerzysta/Turak, poziom 1 – Wymiana rynsztunku (`content/archetypy/kawalerzysta/turak.md`): działa przyciskiem
  wśród darmowych działań, a ulga przy Dobyciu dałaby to samo.
- Herold/Wichrzyciel, poziom 8 – Połączenie (`content/archetypy/herold/wichrzyciel.md`): przycisk potrzebowałby okna
  wyboru Okrzyku i celów do rzadkiej sytuacji, a MG przeciąga efekt w kilka sekund.
- Alchemik/Mazari, poziom 8 – Nowy Tatuaż (`content/archetypy/alchemik/mazari.md`): system nie wie, kiedy preparat
  aktywuje tatuaż, więc nie ma od czego odjąć Zatrucia; Wytrzymałość +2 już działa.

### Do etapu 6

Zdolności okien czasu wolnego dostaną działanie razem z oknami w etapie 6.

- [ ] Plemię Kharowie – Tołhaj (`content/plemiona/kharowie.md`)
- [ ] Plemię Luborianie – Polowanie (`content/plemiona/luborianie.md`)
- [ ] Plemię Leorianie – Współpraca (`content/plemiona/leorianie.md`)
- [ ] Plemię Panorianie – Trochę boli, ale dam radę… (`content/plemiona/panorianie.md`)
- [ ] Plemię Rzeczniacy – A co u ciebie? (`content/plemiona/rzeczniacy.md`)
- [ ] Plemię Turianie – Niespokojna dusza (`content/plemiona/turianie.md`)
- [ ] Plemię Beregowie – Krąg Walki (`content/plemiona/beregowie.md`)
- [ ] Plemię Mazowie – Bagienna Alchemia (`content/plemiona/mazowie.md`)
- [ ] Alchemik, poziom 1 – Receptura testowa (`content/archetypy/alchemik/_archetyp.md`)
- [ ] Alchemik, poziom 3 – Czeladnicza Receptura (`content/archetypy/alchemik/_archetyp.md`)
- [ ] Alchemik, poziom 5 – Druga Receptura (`content/archetypy/alchemik/_archetyp.md`)
- [ ] Alchemik, poziom 6 – Mistrzowska Receptura (`content/archetypy/alchemik/_archetyp.md`)
- [ ] Alchemik, poziom 9 – Eksperymentalna Receptura (`content/archetypy/alchemik/_archetyp.md`)
- [ ] Alchemik, poziom 10 – Arcyalchemia (`content/archetypy/alchemik/_archetyp.md`)
- [x] Alchemik/Piroman, poziom 1 – Oleum (`content/archetypy/alchemik/piroman.md`)
- [ ] Alchemik/Saper, poziom 1 – Hukówka (`content/archetypy/alchemik/saper.md`)

### Wybory z projektu 4.10

Po zrobieniu partii przenieś jej wpis do `docs/DO-DECYZJI.md` (część „Zdolności typów”), jeśli kod działa tak, jak
wpis mówi. Po 4.10i usuń tam wpis „Karcenie (Psubrat) zostaje opisem”, po 4.10j wpis „Twoje ataki są z Zaskoczenia”,
po 4.10p wpis „Wzrost Mocy” (z Treningiem Bojowym), a po 4.10q popraw w części „Partie etapów 1–4” zdanie
„Zatrucia z preparatu system nie nalicza sam”.

- (4.10g) **Dziki Ruch**: znacznik Wyczerpania to 1 poziom Zmęczenia w jednym efekcie; każde użycie dodaje poziom i odnawia czas do końca następnej tury postaci, a na końcu znikają wszystkie poziomy naraz; liczą się do omdlenia przy 5 Zmęczenia. Inna możliwość: osobny licznik bez skutków Zmęczenia. Zmiana: darmowe działanie `akcjaZaReakcje`.
- (4.10j) **Niespodziewany Strzał**: „nowy przeciwnik” to taki, którego postać w tej walce jeszcze nie atakowała. Inna możliwość: także przeciwnik, który dopiero dołączył do walki. Zmiana: zdarzenie `atak@<uuid celu>` w `module/rules/pamiec.mjs`.
- (4.10j) **Wężowa Flanka**: wąż jest „Opleciony wokół ciebie”, gdy jego żeton stoi na polu właściciela. Inna możliwość: przełącznik na karcie. Zmiana: skrypt `wezowaFlanka` w `polozenieAtaku`, `module/walka/atak.mjs`.
- (4.10l) **„Różne Okrzyki”** w Tu cię mam i Rozbrojeniu to efekty Okrzyków o różnych nazwach od każdego Herolda; Rozegranie, Poskromienie i Zagubienie liczą tylko twoje Okrzyki; Blask Odbity liczy sojuszników na scenie z twoim Okrzykiem po nazwie (Do Ataku, Do Obrony). Inna możliwość: wszędzie tylko twoje Okrzyki. Zmiana: funkcja liczników Okrzyków.
- (4.10n) **Okrzyki z poziomu** (Do Obrony!, Do Ataku!, Trafna Obelga) trafiają na kartę po osiągnięciu poziomu i znikają przy jego cofnięciu; postacie zrobione wcześniej dostaną je po ponownym przeciągnięciu typu. Inna możliwość: migracja, która doda je wszystkim. Zmiana: `uzgodnij` w `module/postac/rozwoj.mjs`.
- (4.10p) **Darmowy poziom umiejętności** (Trening Bojowy, Wzrost Mocy): przycisk „Podnieś” przy zdolności podnosi umiejętność o 1, a koszt PD maleje o 5 razy poziom po podniesieniu; limitu z atrybutu system nie sprawdza. Inna możliwość: podnosić poziom startowy umiejętności, co daje mniejszy rabat. Zmiana: `kosztPostaci` w `module/rules/rozwoj.mjs`.
- (4.10q) **Zatrucie z preparatów**: „Nałóż” każdej receptury z Zatruciem dolicza je celowi; przycisk dostaje też receptura bez innych efektów. Inna możliwość: karta tylko przypomina o Zatruciu. Zmiana: `daneNakladania` w `module/walka/efekty-czasowe.mjs`.
- (4.10r) **Dawki trucizny** to największa partia i idzie na końcu; nawet po niej skutki wielu trucizn zadaje się ręcznie, bo receptury trucizn nie mają efektów do „Nałóż”. Inna możliwość: zostawić opis.

## Etap 6: partie

Partie 6.1, 6.2… idą po kolei, od najtańszej; każda partia kodu ma test czystej funkcji w `test/`. Po partii wybory
z jej wpisu trafiają do `docs/DO-DECYZJI.md`, do części „Czas wolny i podróż”. Pytania do autora z tego projektu są
w `docs/PYTANIA-DO-AUTORA.md`, część „Zasady ogólne, walka i magia”, numery 79–93.

### Kolejność i rozmiar

| Partia | Co | Rozmiar |
|---|---|---|
| 6.1 | Tekst ze strony: czas wolny, podróż, test ciągły, Oddanie inicjatywy | mały (sama treść) |
| 6.2 | Podróż i Zmęczenie z wierzchowcem i pojazdem | mały do średniego |
| 6.3 | Ramka „Czas wolny”: tydzień, Odpoczynek według strony, Relacje, Poszukiwania, Opieka Medyczna | mały do średniego |
| 6.4 | Test ciągły w oknie testu | średni |
| 6.5 | Praca: Praca Zarobkowa, Walki, Kradzież, Alchemia (zarobek do sakiewki) | średni |
| 6.6 | Trening (zniżka PD) | średni |
| 6.7 | Oddanie inicjatywy w trackerze walki | średni, największe ryzyko |

6.7 idzie na końcu, choć nie jest największa: zmienia `module/walka/walka.mjs`, który zmieniają teraz partie 4.10,
i jako jedyna wchodzi w przebieg tur Foundry. Po zamknięciu 4.10 i przeglądu etapu 4 może pójść wcześniej.
Partię 6.1 może robić osobny agent obok kodu (inne pliki); partie kodu idą po kolei, bo 6.3–6.6 zmieniają te same
pliki (`arkusz-postaci.mjs`, karta czatu, `lang/pl.json`).


### 6.1 Tekst ze strony: czas wolny, podróż, test ciągły, Oddanie inicjatywy

Sama treść, bez kodu. Trzy nowe dzienniki w kompendium `zasady` (system), słowo w słowo ze strony, tabele jako
HTML `<table>`, przykłady ze strony kursywą jak na stronie. Na końcu każdej części, która dostanie działanie w etapie 6,
dopisek *W Foundry: …*; dopóki partia kodu nie jest zrobiona, dopisek mówi, co robi gracz albo MG ręcznie,
a partia kodu go potem poprawia. Etykieta kompendium w `system.json` zmienia się z „Zasady: stany i rodzaje broni”
na „Zasady” (zmienia się tylko etykieta, `name: zasady` zostaje, więc powiązania w światach się nie zrywają).

Pliki i fragmenty strony:
- `content/zasady/czas-wolny.md`, `nazwa: Czas wolny (Okna)`: z `i-zasady` część „Okna” (3 akapity i zdanie „Oto
  akcje…”), „Odpoczynek” (2 akapity), „Trening” (3 akapity), „Relacje” (2 akapity), „Poszukiwania” z podczęściami
  „Szukanie przedmiotów”, „Szperanie w księgach”, „Plotkowanie”, „Praca” z podczęściami „Praca Zarobkowa” (z dwoma
  przykładami), „Alchemia” (z przykładem), „Kradzież” (tabela Typ / Nagroda / Trudność / Kara i przykład), „Walki”
  (z przykładem), „Opieka Medyczna”, a z „Obrona i Życie” akapit „Magiczne Leczenie” (Odpoczynek najpierw leczy
  obrażenia zapisane jako wyleczone magicznie). Nagłówki: `###` dla akcji (Odpoczynek, Trening…), `####` dla
  podczęści Poszukiwań i Pracy, tak jak h3 i h4 na stronie. Do tego z `postac` dwa zdania
  o Oknach z „Narzędzia Alchemiczne” (premia Zestawu +2 i Pracowni +5 „gdy tworzysz preparaty podczas Okien”)
  jako cytat z dopiskiem, skąd jest; inna możliwość: zostawić je tylko w opisach przedmiotów.
- `content/zasady/podroz.md`, `nazwa: Podróż i obozowisko`: z `i-zasady` część „Podróż” w całości (akapit o trudach,
  akapit o 8 godzinach, wierzchowcach i pojazdach, „Zasada Alternatywna”, akapit o Forsownym Marszu, tabela
  Nazwa / Dystans 4 Godzinny / Dystans Godzinny / Trudność, akapit o przeprawach z listą trzech testów, akapit
  o nagłych wydarzeniach) i „Obozowisko” (3 akapity i ostatni o pogodzie; jest tam test Woli przy więcej niż dwóch
  punktach Zmęczenia). Bez „Eksploracji”, „Zwiadu” i „Zagadek”: nie mają zasad, które system mógłby liczyć.
  Na koniec z `postac` zdanie z „Udźwig i Ciężar” („Postać może nosić tyle Ciężaru… tymczasowy punkt Zmęczenia”),
  bo odsyła do niego Zasada Alternatywna; tabele wierzchowców i pojazdów zostają w przedmiotach.
- `content/zasady/test-ciagly.md`, `nazwa: Test Ciągły`: z `i-zasady` część „Rodzaje Testów → Test Ciągły” (4 akapity,
  trzeci to przykład kursywą). Inna możliwość: dziennik „Rodzaje testów” z całą częścią (Test Trudności z tabelą,
  Test Sporny, Test Ciągły, Wspieranie); tabela trudności jest według odpowiedzi graczy przestarzała
  (`docs/ZASADY-NOTATKI.md:11`), więc wtedy z dopiskiem.
- `content/akcje/oddanie-inicjatywy.md`: opis zastępuje tekst ze strony, słowo w słowo: „Po użyciu tej reakcji gracz
  może obniżyć swoją Inicjatywę do końca swojej Rundy. Jeśli ją wykonasz, przesuń pozostałą część swojej Tury za
  wybraną przez siebie postać.” Dopisek *W Foundry* zostaje (MG przestawia ręcznie) do partii 6.7. Plik zostaje
  w miejscu (identyfikator wpisu powstaje ze ścieżki).

Czego nie robić: akcji Okna nie zapisywać jako `typ: akcja` w `content/akcje/`, bo to kompendium buduje listę akcji
walki na zakładce Bitwa (koszt z nagłówka staje się przyciskiem).

- [x] Dziennik „Czas wolny (Okna)” (`content/zasady/czas-wolny.md`)
- [x] Dziennik „Podróż i obozowisko” (`content/zasady/podroz.md`)
- [x] Dziennik „Test Ciągły” (`content/zasady/test-ciagly.md`)
- [x] Tekst dosłowny Oddania inicjatywy (`content/akcje/oddanie-inicjatywy.md`)
- [x] Etykieta kompendium „Zasady” w `system.json`; w `docs/PLAN.md` odhaczyć „najpierw przeczytać jej tekst dosłownie”

**Wybory (6.1)**
- **Gdzie tekst**: trzy dzienniki w kompendium `zasady` systemu. Inna możliwość: kompendium w module `core/`
  (tam leży reszta treści zasad), ale przeniesienie istniejącego kompendium zrywa powiązania, a nowe obok starego
  rozbija zasady na dwa miejsca. Zmiana: `system.json`, `content/zasady/`.
- **Jeden dziennik na temat, jedna strona**: tak buduje `tools/pola.mjs`. Inna możliwość: jeden dziennik „Czas wolny”
  z osobną stroną na akcję, co wymaga zmiany `dziennik` w `tools/pola.mjs` (podział po nagłówkach jak w archetypach).


### 6.2 Podróż i Zmęczenie z wierzchowcem i pojazdem

Gracz albo MG klika na karcie postaci przycisk „Podróż” (ramka Zdrowie na zakładce Bitwa, obok „Odpoczynek”;
po 6.3 także w ramce „Czas wolny”). Okno pyta o: liczbę godzin podróży, sposób (pieszo / wierzchem / pojazdem jako
pasażer / pojazdem jako woźnica), tempo (zwykłe / Forsowny Marsz / Trucht / Bieg) i, gdy włączona zasada
alternatywna, czy liczyć Ciężar. Wierzchowce i pojazdy postaci (przedmioty z nowym polem) są na liście sposobów pod
własną nazwą, np. „Kolaska (8 godzin bez Zmęczenia)”, a pozycje bez przedmiotu zostają dla jazdy cudzym koniem.
Okno pokazuje od razu, ile Zmęczenia wyjdzie, i przybliżony dystans (5 km na godzinę, przy szybszym tempie więcej).

Po zatwierdzeniu: przy zwykłym tempie karta czatu „Podróż: 9 godzin pieszo, 3 punkty Zmęczenia” z przyciskiem
„Przyjmij Zmęczenie” (tak jak przy Świętokradztwie Wiary; MG może go pominąć, prawy klik cofa). Przy Forsownym Marszu,
Truchcie i Biegu najpierw zwykłe okno testu Krzepy z Trudnością 2, 3 albo 4, a karta dolicza brakujące sukcesy do
Zmęczenia z podróży. Przyjęcie Zmęczenia idzie przez `zmienStan("zmeczenie", +n)`, więc 5. punkt sam daje utratę
przytomności. System niczego nie blokuje.

Pola, funkcje, pliki:
- Nowe pole przedmiotu `przedmiot.podroz` (godziny bez Zmęczenia, domyślnie 0) i `podrozWoznica` (dla pojazdów: 4);
  dopisane w `module/data/items.mjs`, `tools/pola.mjs`, `templates/item/przedmiot.hbs` (pole liczby), `lang/pl.json`,
  `CONTRIBUTING.md` (część „Przedmiot”). W 8 plikach wierzchowców `podroz: 4`, w 8 plikach pojazdów `podroz: 8`
  i `podrozWoznica: 4`; dopiski *W Foundry* dostają zdanie o oknie „Podróż”.
- Czysta funkcja w nowym `module/rules/podroz.mjs` z testem `test/podroz.test.mjs`:
  `zmeczeniePodrozy({ godziny, bezZmeczenia })` = 1 punkt za każde rozpoczęte 4 godziny ponad godziny bez Zmęczenia;
  `trudnoscTempa(tempo)`; `dystans(godziny, tempo)`; `ciezarWPodrozy({ godziny, nadwyzka })` dla zasady
  alternatywnej (nadwyżka Ciężaru po 8 godzinach i po każdych kolejnych rozpoczętych 4).
  Liczby (4 godziny na punkt, 5 km na godzinę, tabela tempa) w jednym miejscu: `PODROZ` w `module/config.mjs`.
- Przebieg w nowym `module/walka/podroz.mjs` (okno `templates/okna/podroz.hbs`, test Krzepy przez `testAtrybutu`
  z `domyslnaTrudnosc`, karta z polem `podroz`), przycisk w `templates/actor/bitwa.hbs`, `case "podroz"`
  w `module/apps/arkusz-postaci.mjs`, przycisk „Przyjmij Zmęczenie” w `module/czat/karty.mjs`
  i `templates/czat/karta.hbs` (najpierw sprawdzić, czy da się użyć przycisku z `module/walka/magia.mjs:316`).
- Ustawienie świata „Podróż: Ciężar po 8 godzinach (zasada alternatywna)”, domyślnie wyłączone.
- Dane: nowe pola przedmiotu mają wartość domyślną, więc bez migracji. Przedmioty już leżące w światach dostaną
  wartość dopiero po ponownym przeciągnięciu z kompendium; do tego czasu gracz wybiera sposób z listy bez przedmiotu.

- [ ] Okno „Podróż” z wyliczeniem Zmęczenia i kartą czatu
- [ ] Forsowny Marsz, Trucht i Bieg: test Krzepy, brakujące sukcesy do Zmęczenia
- [ ] Pola `podroz` i `podrozWoznica` w 16 przedmiotach (`content/przedmioty/wierzchowce/`, `content/przedmioty/pojazdy/`)
- [ ] Zasada alternatywna z Ciężarem (ustawienie świata)
- [ ] Dopisek *W Foundry* w `content/zasady/podroz.md`

**Wybory (6.2)**
- **Godziny wpisuje gracz albo MG**, i są to godziny w drodze, a nie dystans. Inna możliwość: dystans w kilometrach
  albo w „godzinach drogi”, z którego okno wylicza czas. Zmiana: `module/rules/podroz.mjs`.
- **Wierzchowiec z pola przedmiotu** (`podroz`), a nie po nazwie czy folderze. Inna możliwość: osobny rodzaj
  przedmiotu „wierzchowiec” z chodami i Wytrzymałością w polach (`docs/DO-DECYZJI.md`, część „Ekwipunek i zioła”,
  wpis „Wierzchowce i pojazdy”); droższe, a podróż potrzebuje tylko liczby godzin. Zmiana: `module/data/items.mjs`.
- **Forsowny Marsz: jeden test na całą podróż wpisaną w oknie**, a Zmęczenie z tempa dochodzi do zwykłego (1 punkt
  za 4 godziny). Inna możliwość: test na każdy odcinek czterogodzinny albo tempo zamiast zwykłego Zmęczenia.
  Zmiana: `module/walka/podroz.mjs`.
- **Okno dla jednej postaci.** Inna możliwość: „Podróż drużyny” dla wszystkich zaznaczonych żetonów naraz (MG
  wpisuje godziny raz, każda postać dostaje swoją kartę). Zmiana: `module/walka/podroz.mjs`.
- **Zmęczenia po podróży system nie zdejmuje**; strona nie mówi, kiedy znika. Zdejmuje MG albo gracz (stan w HUD).
  Inna możliwość: Odpoczynek albo nocleg zdejmuje Zmęczenie. Zmiana: `odpoczynek()` w `module/walka/testy.mjs`.


### 6.3 Ramka „Czas wolny”: tydzień, Odpoczynek według strony, Relacje, Poszukiwania, Opieka Medyczna

Na zakładce Postać (pod „Specjalnymi Rzutami”) nowa ramka „Czas wolny (Okno)”. Gracz widzi: licznik „Akcje Okna
w tym tygodniu: 0 / 1”, znacznik „Odpoczynek w tym tygodniu: tak / nie”, przycisk „Nowy tydzień” i przyciski akcji:
Odpoczynek, Relacje, Poszukiwania, Opieka Medyczna (Praca i Trening dochodzą w 6.5 i 6.6), a po 6.2 także Podróż.
Każda akcja Okna podnosi licznik; gdy przekroczy limit, karta czatu pisze „to kolejna akcja Okna w tym tygodniu”,
ale niczego nie blokuje. Limit akcji ustawia MG w ustawieniach świata (domyślnie 1, bo strona pozwala MG dać 2 albo
więcej). Odpoczynek liczy się osobno: raz w tygodniu jest darmowy i nie zużywa akcji Okna.

- **Nowy tydzień** zeruje oba liczniki i robi to, co dziś przycisk „Nowy tydzień” przy Kościach Brawury (Kości do
  limitu). Stary przycisk przy Brawurze zostaje i robi to samo.
- **Odpoczynek według strony**: ten sam przebieg co dziś, ale przycisk na karcie leczy też Zatrucie („Wylecz
  N Fizycznych i N Zatrucia”), a opis w `lang/pl.json` traci „założenie do potwierdzenia”. Strona („Magiczne
  Leczenie”) każe najpierw wyleczyć obrażenia zapisane w oknie Magicznego Leczenia; na karcie to pole
  `system.zdrowie.magia` („Wyleczone magicznie”), którego dziś Odpoczynek nie rusza. Sukcesy najpierw zmniejszają to
  pole, a reszta leczy obrażenia Fizyczne. Odpoczynek z ramki i z zakładki Bitwa ustawia znacznik tygodnia.
- **Relacje**: bez testu. Karta czatu z opisem akcji i przyciskiem „Dodaj Kość Heroizmu” (prawy klik cofa). Ponad
  limit Kości karta ostrzega, ale dodaje.
- **Poszukiwania**: okno wyboru „Szukanie przedmiotów” (test Handlu), „Szperanie w księgach” (test Wiedzy; MG może
  zmienić umiejętność w oknie testu) albo „Plotkowanie” (test Blefu); potem zwykłe okno testu z tytułem akcji.
  Trudność wpisuje MG albo gracz. Nic więcej system nie liczy.
- **Opieka Medyczna**: test Medycyny. Karta pisze, ile punktów można rozdzielić, i ma przycisk „Wylecz 1” przy każdym
  celu wskazanym klawiszem T; każdy klik zmniejsza pulę do rozdania i leczy 1 obrażenie Fizyczne wskazanej postaci.

Pola, funkcje, pliki:
- Nowe pole aktora `system.okno` = `{ akcje: 0, odpoczynek: false }` w `module/data/actor.mjs` (postać i BN, bez
  bestii). Ustawienie świata `akcjeOkna` (liczba, domyślnie 1) w `module/tales-of-eleora.mjs`.
- Czyste funkcje w nowym `module/rules/okno.mjs` z testem `test/okno.test.mjs`: `poAkcjiOkna(okno, limit)` (nowy
  licznik i czy przekroczony), `nowyTydzien(...)`, `rozdzielLeczenie(pula, kliknięte)`; `leczenieOdpoczynku`
  w `module/rules/odpoczynek.mjs` zwraca też Zatrucie.
- Przebiegi w nowym `module/walka/okno.mjs`; ramka w `templates/actor/postac.hbs` (kolory pergaminu tylko w arkuszu);
  przyciski w `module/apps/arkusz-postaci.mjs`; przyciski kart w `module/czat/karty.mjs` i `templates/czat/karta.hbs`
  z cofaniem przez `zapiszZmiany` i `zapiszZastosowanie` (jak „Wylecz”); `lang/pl.json` (`EL.Okno.*`).
- Dane: nowe pole aktora z wartością domyślną, bez migracji.

- [ ] Ramka „Czas wolny (Okno)”, licznik akcji, znacznik Odpoczynku, „Nowy tydzień”
- [ ] Odpoczynek leczy też Zatrucie i najpierw zmniejsza „Wyleczone magicznie”; opis bez „założenia” (`lang/pl.json`)
- [ ] Relacje (+1 Kość Heroizmu)
- [ ] Poszukiwania (trzy skróty testów)
- [ ] Opieka Medyczna (pula leczenia do rozdania)
- [ ] Dopiski *W Foundry* w `content/zasady/czas-wolny.md`

**Wybory (6.3)**
- **Ramka na zakładce Postać.** Inna możliwość: zakładka Bitwa (tam są Odpoczynek i Kości Heroizmu) albo osobna
  zakładka „Czas wolny”. Zmiana: `templates/actor/postac.hbs`.
- **Limit akcji Okna w ustawieniach świata**, wspólny dla wszystkich postaci. Inna możliwość: pole na karcie każdej
  postaci. Zmiana: `module/tales-of-eleora.mjs`.
- **Odpoczynek nie zużywa akcji Okna**, choć strona wymienia go wśród akcji. Inna możliwość: Odpoczynek ponad
  darmowy w tygodniu liczy się jako akcja Okna. Zmiana: `module/rules/okno.mjs`.
- **Odpoczynek leczy tyle samo Fizycznych i Zatrucia** (każde po N). Inna możliwość: N do rozdzielenia między jedno
  i drugie. Zmiana: `leczenieOdpoczynku` w `module/rules/odpoczynek.mjs`.
- **Wariant szybkiej kampanii** (akcja przy każdym noclegu, bez Pracy) zostaje tekstem w dzienniku; MG naciska
  „Nowy tydzień” albo poprawia licznik. Inna możliwość: ustawienie świata, które zamienia tydzień na nocleg.
- **Opieka Medyczna leczy obrażenia Fizyczne** („jeden punkt życia”). Inna możliwość: gracz wybiera Fizyczne albo
  Ogłuszające przy każdym kliknięciu.


### 6.4 Test ciągły w oknie testu

Wzór WFRP4e (tam „Extended Test” to przedmiot na karcie, który zbiera wyniki kolejnych rzutów). Nowy rodzaj
przedmiotu „Test ciągły”: MG albo gracz dodaje go na kartę (ramka „Testy ciągłe” na zakładce Postać, przycisk „+”),
wpisuje nazwę („Szukanie w bibliotece”), test (umiejętność albo atrybut), ile sukcesów trzeba („Cel”) i ile trwa
jedna próba („1 dzień”). Ramka pokazuje postęp „7 / 15”, liczbę prób i przycisk kości.

- Przycisk kości przy teście ciągłym otwiera zwykłe okno testu tej umiejętności z wszystkimi pozycjami puli. Pole
  Trudności znika (Trudnością jest cel całego testu), a pod listą jest napis „Test ciągły: 7 / 15 sukcesów, próba 4
  (1 dzień)”.
- Zwykły test umiejętności albo atrybutu z karty, gdy postać ma test ciągły na tę umiejętność, ma w oknie pole
  „Dolicz do testu ciągłego” z listą jej testów ciągłych (domyślnie „nie”). To jest „test ciągły w oknie testu”.
- Karta czatu ma wiersz „Test ciągły „Szukanie w bibliotece”: +4, razem 11 / 15”, a po dojściu do celu „Cel
  osiągnięty”. Sukcesy dopisują się do przedmiotu od razu przy rzucie. Kość Heroizmu wydana później na tej karcie
  dopisuje różnicę (tak jak dziś zdejmuje zacięcie broni: `odblokujZaciecie` w `module/czat/karty.mjs:393`);
  prawy klik na wierszu cofa dopisanie.
- Krytyczna porażka (0 sukcesów): karta pisze „Krytyczna porażka: zwykle stracony okres próby; MG może kazać zacząć
  od nowa” i ma przycisk „Zacznij od nowa” (widzi go MG), który zeruje sumę.
- Test nie przerywa się sam i nie znika po dojściu do celu; usuwa go gracz albo MG.

Pola, funkcje, pliki:
- Nowy typ przedmiotu `ciagly`: pola `test` (klucz umiejętności albo atrybutu, jak w `kluczTestu`), `cel`, `suma`,
  `proby`, `okres` (tekst), `opis`. `system.json` (`documentTypes.Item`), `module/data/items.mjs` (model),
  rejestracja w `module/tales-of-eleora.mjs`, `tools/pola.mjs` (nowe pola), `templates/item/przedmiot.hbs` (część
  dla tego typu), `module/config.mjs` (ikona typu), `lang/pl.json` (nazwa typu i pola), `CONTRIBUTING.md`.
- Czyste funkcje w nowym `module/rules/ciagly.mjs` z testem `test/ciagly.test.mjs`: `postepCiaglego({ suma, cel },
  sukcesy)` → nowa suma, czy osiągnięty; `doliczPoZmianie(sukcesyPrzed, sukcesyPo)`.
- `module/walka/testy.mjs` (`przeprowadzTest`: dodatki `ciagly`, bez Trudności), `module/apps/okno-testu.mjs`
  i `templates/okna/test.hbs` (pole wyboru testu ciągłego, sprawdzić czytelność w ciemnym motywie), `module/czat/karty.mjs`
  i `templates/czat/karta.hbs` (wiersz i przycisk), ramka w `templates/actor/postac.hbs`, `module/apps/arkusz-postaci.mjs`.
- Dane: nowy typ przedmiotu, istniejących danych nie zmienia, bez migracji. Bestie nie dostają ramki.

- [ ] Typ przedmiotu „Test ciągły” i ramka „Testy ciągłe” na karcie
- [ ] Rzut z ramki: okno testu bez Trudności, karta z postępem
- [ ] Pole „Dolicz do testu ciągłego” w zwykłym oknie testu
- [ ] Kość Heroizmu na karcie dopisuje różnicę; cofanie
- [ ] Krytyczna porażka: napis i „Zacznij od nowa” dla MG
- [ ] Dopisek *W Foundry* w `content/zasady/test-ciagly.md`

**Wybory (6.4)**
- **Test ciągły to przedmiot** (jak w WFRP4e). Inna możliwość: lista we fladze aktora z małym oknem do wpisania
  nazwy i celu, bez nowego typu przedmiotu (taniej, ale MG nie przygotuje testu w kompendium ani nie przeciągnie go
  na kartę). Zmiana: `module/data/items.mjs`, `system.json`.
- **Trudność to łączna liczba sukcesów** (przykład ze strony: 15 sukcesów), a pojedyncza próba nie ma Trudności.
  Inna możliwość: każda próba ma też własną Trudność i liczą się tylko Przebicia. Zmiana: `module/rules/ciagly.mjs`.
- **Sukcesy dopisują się same przy rzucie.** Inna możliwość: przycisk „Dolicz” na karcie (MG decyduje, czy próba się
  liczy). Zmiana: `module/czat/karty.mjs`.
- **Po Krytycznej porażce suma zostaje**, a zerowanie to przycisk MG. Inna możliwość: pytanie przy każdej
  Krytycznej porażce. Zmiana: `module/czat/karty.mjs`.


### 6.5 Praca: Praca Zarobkowa, Walki, Kradzież, Alchemia

W ramce „Czas wolny” przycisk „Praca” otwiera okno wyboru: Praca Zarobkowa, Walki, Kradzież, Alchemia (Opieka
Medyczna jest już w 6.3). Każda liczy się jako akcja Okna.

- **Praca Zarobkowa**: wybór umiejętności niebojowej (wszystkie poza Bronią Lekką, Bronią Ciężką i Walką Wręcz),
  potem zwykłe okno testu z dodatkową pozycją „Rzemiosło: zarobek ×2” bez kości, zaznaczoną samą, gdy postać ma atut
  Rzemiosło z tą umiejętnością w `poczatek.umiejetnosci`. Karta: „Zarobek: 5 sukcesów × 5 groszy = 25 groszy” i
  przycisk „Dodaj do sakiewki”.
- **Walki**: wybór umiejętności bojowej (Broń Ciężka, Broń Lekka, Walka Wręcz), test. Karta: zarobek 10 groszy
  za sukces i obrażenia Fizyczne za każdą kość bez sukcesu; przyciski „Dodaj do sakiewki” i „Przyjmij N obrażeń
  Fizycznych” (bez Pancerza i Odporności).
- **Kradzież**: wybór miejsca z tabeli (Przedmieścia/Wieś, Miasteczko, Miasto, Bogata dzielnica/Dwór), test
  Kradzieży z Trudnością z tabeli. Zdany: zarobek „nagroda × sukcesy” (jak w przykładzie: 4 sukcesy w miasteczku to
  40 groszy) i „Dodaj do sakiewki”. Niezdany: karta podaje karę z tabeli: przy Chłoście przycisk „Przyjmij N obrażeń
  Fizycznych” (połowa Zdrowia maksymalnego), przy Więzieniu liczbę Okien (1 albo 2 za brakujący sukces), przy
  Obcięciu Ręki napis, że MG dodaje Kalectwo ręcznie.
- **Alchemia**: test Alchemii. Okno ma pozycje „Zestaw Alchemiczny (+2)” i „Pracownia Alchemiczna (+5)”, gdy postać ma
  przedmiot o tej nazwie gdziekolwiek, także w schowku (zaznaczone, gdy go ma). Karta: „Możesz wykonać substancje
  o łącznym poziomie N (np. 4 substancje 1 poziomu albo jedną 4 poziomu)”; system nie tworzy preparatów ani nie
  zabiera reagentów.

Pola, funkcje, pliki:
- Liczby w jednym miejscu w `module/config.mjs`: `ZAROBEK_OKNA = { praca: 5, walki: 10 }` (grosze za sukces),
  `MIEJSCA_KRADZIEZY` (nagroda, Trudność, kara dla 4 miejsc), `NARZEDZIA_ALCHEMII` (nazwa i kości).
- Czyste funkcje w `module/rules/okno.mjs` z testem: `zarobekPracy(sukcesy, rzemioslo)`, `walki(wyniki, prog)` →
  zarobek i obrażenia, `kradziez(miejsce, sukcesy)` → udana, zarobek, kara, brakujące sukcesy,
  `rzemiosloDla(umiejetnosc, atuty)`, `dodajDoSakiewki(sakiewka, grosze)`.
- `module/walka/okno.mjs` (przebiegi), `module/czat/karty.mjs` i `templates/czat/karta.hbs` (przyciski z cofaniem),
  `lang/pl.json`, `content/zasady/czas-wolny.md` (dopiski).
- Pozycja Zestawu w oknie Alchemii nie może się dublować z jego efektem `pula: alchemia` (przedmiot podręczny):
  okno pomija własną pozycję, gdy efekt już jest na liście.
- Dane: bez nowych pól (sakiewka i Zdrowie już są), bez migracji.

- [ ] Praca Zarobkowa z Rzemiosłem ×2
- [ ] Walki: zarobek i obrażenia za kości bez sukcesu
- [ ] Kradzież: tabela miejsc, zarobek albo kara
- [ ] Alchemia: Zestaw i Pracownia w oknie, poziomy substancji na karcie
- [ ] „Dodaj do sakiewki” z cofaniem

**Wybory (6.5)**
- **Grosze ponad 100 zamieniają się w Gryfy** przy dodawaniu do sakiewki. Inna możliwość: zarobek trafia tylko do
  groszy, a zamienia gracz. Zmiana: `dodajDoSakiewki` w `module/rules/okno.mjs`.
- **Rzemiosło rozpoznane po umiejętności z atutu** (`poczatek.umiejetnosci`). Inna możliwość: pozycja zawsze
  odznaczona, gracz zaznacza sam. Zmiana: `rzemiosloDla`.
- **Kość Heroizmu w Walkach nie zmniejsza obrażeń**: obrażenia liczą się z rzuconych kości bez sukcesu. Inna
  możliwość: sukces z Kości Heroizmu odejmuje 1 obrażenie. Zmiana: `walki` w `module/rules/okno.mjs`.
- **Kradzież: zarobek za każdy sukces**, nie za Przebicia (tak liczy przykład ze strony). Inna możliwość: sama nagroda
  z tabeli raz. Zmiana: `kradziez`.
- **Chłosta to obrażenia Fizyczne**, połowa Zdrowia maksymalnego w dół. Inna możliwość: Ogłuszające albo zaokrąglenie
  w górę. Zmiana: `MIEJSCA_KRADZIEZY`.
- **Alchemia nie tworzy preparatów.** Inna możliwość: przycisk „Wykonaj” z listą receptur postaci, który zwiększa ich
  liczbę sztuk do łącznego poziomu N. Zmiana: `module/walka/okno.mjs`.


### 6.6 Trening

W ramce „Czas wolny” przycisk „Trening”. Okno pyta, co postać trenuje:
- **umiejętność albo atrybut**: lista z obecnym poziomem, kosztem następnego poziomu i tym, ile zniżki już zebrano
  (np. „Atletyka 3 → 4: 20 PD, zniżka 3 z najwyżej 10”). Potem zwykłe okno testu tej umiejętności albo atrybutu.
  Karta: „Trening Atletyki: −4 PD, razem −7 z najwyżej −10”; przy 0 sukcesów „trening się nie udaje”. Zniżka trafia
  do poprawek PD (`system.pd.rozchody`) jako jeden wpis na cel, np. „Trening: Atletyka 4” z wartością ujemną;
  kolejny trening tego samego celu zwiększa ten wpis aż do limitu;
- **nowa zdolność, zaklęcie albo receptura**: bez testu, karta czatu „Trening: nauka …” z nazwą wpisaną przez gracza.

Każdy trening to akcja Okna (licznik z 6.3). System nie sprawdza, czy postać ma już PD na poziom ani czy podniosła go
w Oknie; to tylko przypomina karta.

Pola, funkcje, pliki:
- Czysta funkcja w nowym `module/rules/trening.mjs` z testem `test/trening.test.mjs`: `znizkaTreningu({ koszt,
  dotychczas, sukcesy })` → nowa zniżka, nie większa niż połowa kosztu poziomu. Koszt jednego poziomu z
  `module/rules/rozwoj.mjs` (nowa funkcja `kosztNastepnegoPoziomu` z tymi samymi zmianami kosztu z atutów co
  `kosztAtrybutu` i `kosztUmiejetnosci`).
- `module/walka/okno.mjs` (okno i przebieg), `lang/pl.json`, `content/zasady/czas-wolny.md` (dopisek).
- Dane: wpis w istniejącym polu `pd.rozchody`, bez nowych pól i bez migracji.

- [ ] Trening umiejętności i atrybutu: zniżka PD z limitem połowy kosztu
- [ ] Trening nowej zdolności, zaklęcia albo receptury: karta czatu
- [ ] Dopisek *W Foundry* w `content/zasady/czas-wolny.md`

**Wybory (6.6)**
- **Zniżka od razu w poprawkach PD**, jeden wpis na umiejętność i poziom. Inna możliwość: zniżka czeka we fladze
  postaci i przechodzi do PD dopiero po podniesieniu poziomu (dokładniej, ale więcej kodu). Zmiana:
  `module/walka/okno.mjs`.
- **Połowa kosztu w górę**: przy koszcie 15 PD najwyżej 7 zniżki. Inna możliwość: w dół (8 zniżki). Zmiana:
  `znizkaTreningu`.
- **Zniżka liczy się od kosztu następnego poziomu** w chwili treningu. Inna możliwość: gracz wybiera poziom,
  na który trenuje (trening na zapas). Zmiana: `module/walka/okno.mjs`.


### 6.7 Oddanie inicjatywy w trackerze walki

W swojej turze gracz klika na liście akcji „Oddanie inicjatywy”. Okno pokazuje uczestników walki, którzy w tej rundzie
działają jeszcze po nim; gracz wybiera jednego. System zużywa Reakcję, tracker przestawia postać zaraz za wybraną
i od razu zaczyna turę następnego uczestnika. Gdy kolejka dojdzie do postaci, ta kończy swoją turę z tym, co jej
zostało (Akcje nie wracają, efekty na początek tury nie liczą się drugi raz). W następnej rundzie postać wraca na swoje
miejsce według rzutu. W trackerze przy takiej postaci jest ikona z podpowiedzią „Oddał inicjatywę: po …”. MG może
zrobić to samo przyciskiem przy uczestniku w trackerze.

Jak to działa w Foundry v14 (sprawdzone w kodzie Foundry w `C:\Program Files\Foundry Virtual Tabletop\resources\app\
client\documents\combat.mjs`): `setupTurns` zachowuje numer tury, a nie uczestnika, więc gdy bieżący uczestnik zmieni
miejsce w kolejce, na jego numer wchodzi następny i Foundry wywołuje `_onEndTurn` dla oddającego i `_onStartTurn`
dla następnego (gałąź „turn order changed” w `#triggerTurnEvents`). Dlatego:
- kolejność zmienia flaga uczestnika `oddanie: { za: <id uczestnika>, runda }`, a nie liczba inicjatywy:
  `_sortCombatants` w `EleoraCombat` (w obu trybach inicjatywy) porównuje oddającego tak, jakby miał miejsce
  wybranej postaci, i stawia go zaraz za nią. Liczba inicjatywy w trackerze się nie zmienia, a hook drugiej tury
  bestii (`module/walka/druga-tura.mjs`, reaguje na zmianę `initiative`) nie przesuwa drugiej tury;
- `_onEndTurn` przy oddaniu pomija koniec tury (Krwawienie, Podpalenie, efekty „do końca tury”, spadek Koncentracji
  z `koniecTuryMagii`), bo tura jeszcze trwa; robi go dopiero po dokończonej turze;
- `_onStartTurn` przy powrocie pomija `nowaTura` (Akcje i Reakcja) oraz efekty, obszary, magię i Wiarę z początku tury;
- na początku nowej rundy aktywny MG zdejmuje flagi `oddanie`; usunięcie walki albo uczestnika też je czyści;
- łańcuch (A za B, potem B za C) liczy się po kolei, z ochroną przed pętlą.

Pola, funkcje, pliki:
- Czyste funkcje w `module/rules/inicjatywa.mjs` z testem w `test/rules.test.mjs` (tam są testy inicjatywy):
  `kolejnoscZOddaniem(uczestnicy)` albo `kluczPoOddaniu(c, uczestnicy)`, `mozeOddacZa(oddajacy, cel, kolejka)`.
- `module/walka/walka.mjs`: `_sortCombatants`, `_onStartTurn`, `_onEndTurn`, początek rundy, ikona i przycisk
  w `licznikiWTrackerze`.
- Nowe wywołanie `oddanieInicjatywy` w `WYWOLANIA` (`module/config.mjs`) i w `module/walka/zdolnosci.mjs`;
  `wywolanie: oddanieInicjatywy` i nowy dopisek *W Foundry* w `content/akcje/oddanie-inicjatywy.md`; `lang/pl.json`.
- Dane: flaga uczestnika walki, bez zmian aktorów i przedmiotów, bez migracji.
- Bez aktywnego MG kolejność w trackerze się zmieni, ale Foundry nie wywoła zdarzeń tur (tak jak przy całej
  automatyce walki).

- [ ] Wywołanie `oddanieInicjatywy`: wybór postaci, zużycie Reakcji, flaga uczestnika
- [ ] Kolejność w trackerze z oddaniem (oba tryby inicjatywy, druga tura bestii, łańcuch)
- [ ] Koniec i początek tury pominięte przy oddaniu i powrocie
- [ ] Powrót na swoje miejsce w następnej rundzie; ikona w trackerze
- [ ] Oddanie inicjatywy (`content/akcje/oddanie-inicjatywy.md`): działanie i dopisek

**Wybory (6.7)**
- **Flaga uczestnika zamiast zmiany liczby inicjatywy.** Inna możliwość: inicjatywa wybranej postaci minus 0,5
  (widać w trackerze, ale zmiana uruchamia hook drugiej tury bestii, a starą wartość trzeba gdzieś zapamiętać).
  Zmiana: `module/walka/walka.mjs`.
- **Powrót na swoje miejsce w następnej rundzie** („do końca swojej Rundy”). Inna możliwość: postać zostaje na nowym
  miejscu do końca walki. Zmiana: początek rundy w `module/walka/walka.mjs`.
- **Wybór tylko spośród postaci, które w tej rundzie działają po oddającym.** Inna możliwość: także postacie, które
  już działały (oddanie przechodzi wtedy na następną rundę). Zmiana: `mozeOddacZa`.
- **Kolejność**: partia idzie po zamknięciu 4.10, bo obie zmieniają `walka.mjs`. Inna możliwość: wcześniej,
  jeśli 4.10 skończy się przed 6.3.

### Ryzyka etapu 6

- **6.7 w przebiegu tur Foundry.** Zmiana kolejności bieżącego uczestnika wywołuje koniec i początek tur
  w nieoczywistym miejscu; błąd w pominięciu końca tury da podwójne Krwawienie albo utracone Akcje. Partia wymaga
  testu w Foundry (MG i gracz, druga tura bestii, oba tryby inicjatywy) i koliduje z trwającymi zmianami 4.10
  w `module/walka/walka.mjs`.
- **6.4 dodaje nowy typ przedmiotu**: dotyka `system.json`, modeli, okna przedmiotu i karty; trzeba sprawdzić listy
  przedmiotów, które grupują po typie (zakładka „Wszystko”, kreator, eksport treści), żeby nowy typ nie wpadł tam,
  gdzie nie powinien.
- **Dużo pytań bez odpowiedzi** (Forsowny Marsz, Zmęczenie po podróży, Kradzież, Trening). Liczby trzymane
  w `module/config.mjs` ograniczają koszt późniejszej zmiany.
- **Przedmioty już w światach** (wierzchowce, pojazdy) nie dostaną pól `podroz` bez ponownego przeciągnięcia
  z kompendium.

## Różnice ekwipunku ze stroną

Wypełnia etap 7.
