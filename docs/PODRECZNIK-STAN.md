# Podręcznik w Foundry: lista kontrolna

Plan i zasady pracy: `docs/PODRECZNIK-PLAN.md`. Pracę zaczyna się od pierwszej nieodhaczonej partii. Po partii
odhacz ją i jej pozycje. Pozycja odhaczona ma w plikach treści działanie albo dopisek „W Foundry: …”.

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
- [ ] Etap 5.2: Arkana (słowa i formuły)
- [ ] Etap 5.3: Wiara (Litanie)
- [ ] Etap 5.4: Dzika Magia, Emanacje, Bard
- [ ] Etap 5.5: zdolności archetypów magicznych i atuty magiczne
- [ ] Przegląd etapu 5
- [ ] Etap 6: czas wolny, podróż, test ciągły, Oddanie inicjatywy
- [ ] Przegląd etapu 6
- [x] Etap 7.1: broń i pancerze ze strony (opisy i reakcje broni słowo w słowo, opisy pancerzy i tarcz)
- [x] Etap 7.2: przedmioty, receptury i okrzyki ze strony (opisy słowo w słowo, 85 receptur z „Nałóż”, 17 nowych pozycji)
- [x] Etap 7.3: wierzchowce i pojazdy (16 przedmiotów, chody i godziny podróży bez Zmęczenia w opisie)
- [ ] Etap 7.4: zioła: strona ich nie opisuje (rozdział „Księga Bestii i Ziół” ma same bestie), czeka na autora
- [x] Etap 7.5: Niezwykła Broń i Artefakty (24 bronie, tarcza Kaczątko, fajka Trupi Dech); Magiczna Księga bądź Modlitewnik przechodzi do etapu 5
- [x] Przegląd etapu 7 (7.4 zioła czeka na autora)
- [ ] Etap 8: obszary na mapie (komputer z Foundry i WFRP4e)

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
  przy zdolności (`module/rules/zdolnosci.mjs` i karta). 3 zdolności: Taniec Stalomiota, Tatuaże Raka i Żółwia.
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

- [x] Strzelec/Stalomiot, poziom 6 – Taniec Stalomiota (`content/archetypy/strzelec/stalomiot.md`)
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

- [ ] Herold/Chorąży, poziom 1 – Sztandar (`content/archetypy/herold/chorazy.md`)
- [ ] Herold/Chorąży, poziom 2 – Do Sztandaru! (`content/archetypy/herold/chorazy.md`): okrzyk do kompendium okrzyków, ruch do Sztandaru
- [ ] Herold/Chorąży, poziom 4 – Zasłona Sztandarem (`content/archetypy/herold/chorazy.md`)
- [ ] Herold/Chorąży, poziom 5 – Siła Symbolu (`content/archetypy/herold/chorazy.md`)
- [ ] Herold/Chorąży, poziom 6 – Wielki Sztandar (`content/archetypy/herold/chorazy.md`)
- [ ] Herold/Chorąży, poziom 7 – Obdarowanie (`content/archetypy/herold/chorazy.md`)
- [ ] Herold/Chorąży, poziom 10 – Potęga Wpływu (`content/archetypy/herold/chorazy.md`)
- [ ] Herold/Minstrel, poziom 2 – Pieśń (`content/archetypy/herold/minstrel.md`)
- [ ] Herold/Minstrel, poziom 8 – Celowa Pieśń (`content/archetypy/herold/minstrel.md`)
- [ ] Alchemik/Cień, poziom 1 – Podtrzymanie (`content/archetypy/alchemik/cien.md`)
- [ ] Alchemik/Cień, poziom 2 – Bomba Dymna (`content/archetypy/alchemik/cien.md`)
- [ ] Alchemik/Cień, poziom 3 – Przyczajony w dymie (`content/archetypy/alchemik/cien.md`)
- [ ] Alchemik/Cień, poziom 4 – Niosący Pył (`content/archetypy/alchemik/cien.md`)
- [ ] Alchemik/Cień, poziom 5 – Ostrze Pyłu (`content/archetypy/alchemik/cien.md`)
- [ ] Alchemik/Cień, poziom 7 – Dusząca Mieszanka (`content/archetypy/alchemik/cien.md`)
- [ ] Alchemik/Cień, poziom 8 – Wysokie Stężenie (`content/archetypy/alchemik/cien.md`)
- [ ] Alchemik/Mazari, Droga Motyl, poziom 1 – Tatuaż (`content/archetypy/alchemik/mazari.md`)
- [ ] Alchemik/Mazari, Droga Motyl, poziom 3 – Prószenie (`content/archetypy/alchemik/mazari.md`)
- [ ] Alchemik/Mazari, Droga Motyl, poziom 5 – Lot motyla (`content/archetypy/alchemik/mazari.md`)
- [ ] Alchemik/Mazari, Droga Motyl, poziom 7 – Taniec Motyla (`content/archetypy/alchemik/mazari.md`)
- [ ] Alchemik/Mazari, Droga Motyl, poziom 10 – Efekt Motyla (`content/archetypy/alchemik/mazari.md`)
- [ ] Alchemik/Mazari, Droga Salamandra, poziom 5 – Język Płomieni (`content/archetypy/alchemik/mazari.md`)
- [ ] Alchemik/Mazari, Droga Salamandra, poziom 7 – Marsz Ognia (`content/archetypy/alchemik/mazari.md`)
- [ ] Alchemik/Mazari, Droga Salamandra, poziom 10 – Wybuch (`content/archetypy/alchemik/mazari.md`)
- [ ] Alchemik/Mazari, Droga Żaba, poziom 10 – Trujący Rzyg (`content/archetypy/alchemik/mazari.md`)
- [ ] Alchemik/Piroman, poziom 3 – Rozlanie (`content/archetypy/alchemik/piroman.md`)
- [ ] Alchemik/Piroman, poziom 5 – Połykacz Ognia (`content/archetypy/alchemik/piroman.md`)
- [ ] Alchemik/Piroman, poziom 7 – Niebezpieczna Mieszanka (`content/archetypy/alchemik/piroman.md`)
- [ ] Alchemik/Piroman, poziom 8 – Niegasnące Płomienie (`content/archetypy/alchemik/piroman.md`)
- [ ] Alchemik/Piroman, poziom 9 – Pożar (`content/archetypy/alchemik/piroman.md`)
- [ ] Alchemik/Saper, poziom 2 – Mina (`content/archetypy/alchemik/saper.md`)
- [ ] Alchemik/Saper, poziom 5 – Opóźniony zapłon (`content/archetypy/alchemik/saper.md`)
- [ ] Alchemik/Saper, poziom 8 – Potężny Wybuch (`content/archetypy/alchemik/saper.md`)

## Kandydaci do nowego kodu z etapu 4

Zdolności, które w etapie 4 zostały opisem z dopiskiem, bo potrzebują kodu. Partia 4.10 ocenia, które warto zrobić;
po zrobieniu zdolność dostaje działanie, a jej dopisek się zmienia.

- Przycisk Ataku Okazyjnego na karcie ataku, na ten sam cel albo po zdarzeniu: Wściekły Atak, Postrach Bitwy, Finta,
  Mistrz Wojny, W Locie, Zawiązanie Walką, Odpowiedź, Odpowiedz strzałem!, Dobijający strzał, Postawa Strzelecka,
  Krok w tył, Przygotowany Atak (Psubrat, trafienie psa po Przygotowaniu), Riposta (po udanym Uniku).
- Reakcja z poziomu archetypu albo typu bez ramki w tekście (efekt `reakcja` działa dziś tylko w atucie i przedmiocie):
  Moment Słabości (Atak Okazyjny za Reakcję), Pikujący Sokół (Atak Wręcz za Reakcję).
- Ramka, która od razu otwiera atak (jak Oplucie): Mordercze Tempo, Pogoń, Niepowstrzymana Szarża.
- Ulga dla działań podstawowych (dziś ulga działa tylko na zdolności z ramek): Ruch w Napadzie (Kharowie, Rzeczniacy)
  i w Zawsze w Ruchu, Brudne Sztuczki (Zbir, Barania Szarża), Zasłona za Reakcję (Szybka Zasłona), darmowe Dobycie
  (Zawsze przygotowany, Wymiana rynsztunku), darmowy Odskok (Trofeum z Jelenia, Czmychnięcie).
- Darmowe działanie na początku walki i ponownie po nokaucie: Napad (Ruch), Odruch (preparat; Mazowie, Rzeczniacy).
- Dziki Ruch (Turianie, Rzeczniacy): zamiana Akcji na Reakcję i Wyczerpanie jako znacznik do końca następnej tury.
- Atak z Zaskoczenia bez flanki na mapie, np. warunek „pierwszy atak w turze”: Cios znikąd, Przewaga, Zaskakujący
  Cios, Niespodziewany Strzał, Błyskawiczne Natarcie; następny atak towarzysza jako Atak z Zaskoczenia: Lot śmierci
  (Sokolnik), Skrycie (Żmijołap).
- Kontratak tylko po ataku na towarzysza: Karcenie (Psubrat).
- Flanka, gdy przeciwnik jest Opleciony: Wężowa Flanka (Żmijołap).
- Wiadomość o Skoku po nokaucie: Znikające (Pan Kotów).
- Warunek broni improwizowanej: Przedłużenie Pięści, Tym też potrafię!, W drzazgi! (obrażenia podstawowe i
  zniszczenie broni po ataku).
- Atak z obrażeniami z atrybutu zamiast broni: Rogi (podwójna Siła). Atak, który jest testem atrybutu: Uścisk Raka.
- Darmowy poziom umiejętności z poziomu archetypu: Wzrost Mocy (Herold), Trening Bojowy (Wojownik, Strzelec,
  Kawalerzysta).
- Przebicie Pancerza z Przebić („za każde 2 Przebicia omijasz punkt Pancerza”): Czyste Cięcia.
- Odrzucenie albo ruch przeciwnika z Przebić bez utraty obrażeń: Odrzucający Strzał, Wyparowanie, Odepchnięcie;
  Przebicia jako metry ruchu atakującego: Żabi Skok.
- Zasłona tylko przeciw jednej postaci: Przyjęcie.
- Celowanie na wszystkich wskazanych naraz: Zmysł Zabójcy; na wszystkich przeciwnikach na początku walki:
  Mistrzowska Szermierka.
- Zmiana Oznaczenia, gdy przeciwnik Krwawi: Mordercze strzały (Stalomiot).
- Sterowanie z ramki zapisywane jako Sterowanie (dla zdolności „po Sterowaniu”): Szybkie sterowanie.
- Obniżenie Odporności celu: Mordercza Celność.
- Dawki trucizny na broni i dłoniach: Ukłucie, Szczypce, Żądło, Jednomierne nakładanie, Jad, Mistrz Trucia,
  Do Krwiobiegu. Mniej Zatrucia z preparatów: Perfekcyjne Podanie, Medycyna Węża, Nowy Tatuaż (poziom 8).
  Obrażenia po dwóch różnych truciznach w turze: Wstrząs.
- Okrzyki: dodawane na kartę razem z poziomem (Do Obrony!, Do Ataku!, Trafna Obelga); liczniki Okrzyków na celu
  (Rozegranie, Poskromienie, Blask Odbity, Tu cię mam, Dorżnięcie, Rozbrojenie, Zagubienie); zasięg i limit celów
  (Doniosły Głos, Dwa Słowa, Trzecia Komenda); przedłużanie efektów po trafieniu i kopiowanie ich na inne cele
  (Podtrzymanie, Połączenie); zamiana umiejętności tylko w oknie Okrzyku (Prawdziwy Muzyk, Rozdwojony Język).
- Ruch bez prowokowania Ataków Okazyjnych: Przygotowanie do Ruchu.
- Okna czasu wolnego (etap 6): Tołhaj, Polowanie, Współpraca, Trochę boli, ale dam radę…, A co u ciebie?,
  Niespokojna dusza, Krąg Walki, Bagienna Alchemia, Receptura testowa i jej odmiany, Arcyalchemia, Oleum, Hukówka.

## Różnice ekwipunku ze stroną

Wypełnia etap 7.
