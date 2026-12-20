# Ile pracy kosztują atuty i zdolności

Ten dokument ocenia, które atuty ze strony zasad i które zdolności archetypów, typów i plemion Foundry policzy
małym kosztem, a które wymagają dużo nowego kodu. Pomaga wybrać, co robić najpierw. Jak dodać atut krok po kroku,
opisuje `docs/ATUTY-PROGRAMISTA.md`, a tabela rodzajów efektów jest w `CONTRIBUTING.md` (sekcja „Atuty”).

Źródła: lista atutów ze strony https://talesofeleora.com/postac/#atuty (cała strona pobrana i przeczytana)
oraz zdolności z poziomów w `content/archetypy/` i `content/plemiona/`.

## Co znaczą poziomy

Każdy atut może od razu trafić na kartę jako sam opis. Akcja albo reakcja zapisana w opisie w ramce
`> **Nazwa** (koszt)` od razu staje się przyciskiem na liście akcji i reakcji. Poziom mówi, ile pracy trzeba, żeby
Foundry samo policzyło skutek atutu.

| Poziom | Co znaczy |
|---|---|
| **0** | Wystarczy nagłówek pliku z treścią (YAML) i rodzaje efektów, które kod już zna. Premia „w jakiejś sytuacji” to pozycja do zaznaczenia w oknie rzutu (`zawsze: false`). Do 0 liczę też zasady, w których nie ma czego liczyć: gracz sam przesuwa żeton albo nakłada stan, a akcja lub reakcja w ramce daje przycisk. |
| **1** | Trzeba dopisać mały nowy rodzaj efektu albo nowy cel istniejącego rodzaju. Jeden taki dodatek obsługuje wiele atutów. |
| **2** | Średnia praca: efekt działa na rzuty innej postaci (przeciwnika albo sojusznika), system musi coś pamiętać przez kilka tur, albo atak kończy się inaczej niż zwykle. |
| **3** | Nowa większa część systemu: Zwierzęcy Towarzysze, Kości Brawury i Łzy Svara, ataki na wiele celów, obszary na mapie (Pył, Oliwy, Miny, Sztandar), pełne liczenie mutacji i kalectw. |
| **M** | Magia. Autor przebudowuje magię, więc tych pozycji nie ruszamy. |
| **T** | Działa tylko przy tworzeniu postaci (start z umiejętnością, pieniędzmi, przedmiotem). Pieniądze, rzeczy i umiejętności startowe ustawia się w polu `poczatek`; atrybuty i zaklęcia na start wymagają jeszcze kodu. |
| **F** | Bez kodu: zasada fabularna, czas gry poza walką (tydzień, Okno, sesja), majątek albo rzemiosło. |

Do poziomu 0 liczę też efekty w archetypach, typach i plemionach
(pole `odPoziomu`), `zamiana` (umiejętność testowana innym atrybutem) i `bron: obrazenia` (+N obrażeń, opcjonalnie
tylko dla ataku bez broni, wręcz albo dystansowego).

Atut z wariantami (np. Rzemiosło, Stado, Zaszczytne Blizny) ma jeden wiersz. W podsumowaniu liczę go według
najdroższego wariantu, a w wierszu podaję poziomy wariantów.

## Podsumowanie

### Atuty ze strony zasad

| Kategoria | Razem | 0 | 1 | 2 | 3 | M | T | F |
|---|---|---|---|---|---|---|---|---|
| Cechy pozytywne | 35 | 9 | 6 | 2 | 1 | 5 | 10 | 2 |
| Cechy plemienne | 12 | 1 | 3 | 4 | 3 | 0 | 1 | 0 |
| Cechy negatywne | 43 | 12 | 11 | 0 | 1 | 1 | 4 | 14 |
| Zdolności ogólne | 34 | 26 | 3 | 0 | 0 | 0 | 0 | 5 |
| Zdolności bojowe | 96 | 58 | 23 | 2 | 10 | 0 | 0 | 3 |
| Zdolności magiczne | 46 | 0 | 1 | 0 | 0 | 44 | 0 | 1 |
| Szkoły Fechtunku (13 szkół i 52 techniki) | 65 | 26 | 33 | 5 | 1 | 0 | 0 | 0 |
| **Razem** | **331** | **132** | **80** | **13** | **16** | **50** | **15** | **25** |

W skrócie: prawie dwie piąte atutów (132) to sam nagłówek pliku, a kolejna jedna czwarta (80) potrzebuje
tylko małych dodatków, z których każdy obsługuje wiele atutów. Drogich (3) jest 16, a większość z nich to
Zwierzęcy Towarzysze, ataki na wiele celów i obszary alchemiczne.

### Zdolności archetypów, typów i plemion

| | Razem | 0 | 1 | 2 | 3 | M | T | F |
|---|---|---|---|---|---|---|---|---|
| Archetypy i typy (11 archetypów, 56 typów, z drogami Mazari) | 728 | 226 | 130 | 25 | 110 | 218 | 0 | 19 |
| Cechy plemion (9 plemion) | 36 | 19 | 5 | 1 | 3 | 0 | 1 | 7 |

Zdolności z poziomów oceniałem po kolei, ale tylko w zestawieniu według archetypu, więc liczby dla nich to
szacunek z dokładnością do kilku pozycji.

## Atuty według kategorii

### Cechy pozytywne

| Atut | Poziom | Dlaczego |
|---|---|---|
| Bliźniacze Drogi | T | Start z dwoma Tatuażami Mazari; same tatuaże ocenia wiersz „Tatuaż Mazari”. |
| Bliźniacze Szkoły | T | Start z dwiema szkołami; same szkoły ocenia tabela Szkół Fechtunku. |
| Bogaty | T | Już jest w kompendium (`poczatek`: zakupy +20 Gryfów). |
| Dziecko Dziczy | T | Start z wyższą Intuicją i umiejętnościami. |
| Dziecko Ulicy | T | Start z wyższą Zręcznością i umiejętnościami. |
| Gruba Skóra | 0 | Już jest w kompendium (`statystyka: pancerz`). |
| Jak na psie… | F | Leczenie raz w tygodniu; kod nie śledzi czasu gry. |
| Krąg Żywiołów | M | Słowa żywiołów i wzmocnienia zaklęć. |
| Licencjonowany Mag | T | Start z Magią i Słowami Mocy; licencja jest fabularna. |
| Licencjonowany Bard | T | Start z Emanacjami; licencja jest fabularna. |
| Mentor | F | Nauka w Oknach, poza walką. |
| Młodość | 1 | Trzeba dopisać Splendor jako cel stałej premii (−1); darmowy trening w Oknie liczy się przy stole. |
| Mocna głowa | 0 | Już jest w kompendium (`ochrona: obuchowe`). |
| Nerwy na wodzy | M | Emanacje i testy Skupienia. |
| Nieokiełznana Emocja | M | Emanacje i testy Skupienia. |
| Oburęczność | 0 | Już jest w kompendium (premia do ataku do zaznaczenia). |
| Odmieniony | 3 | Znosi kary z mutacji, więc zależy od pełnego liczenia mutacji (zob. Dotknięty Mgłą). |
| Popisowy Numer | M | Obniża poziom receptury albo zaklęcia. |
| Piękny Głos | 0 | `pula: charyzma` +1; głos przy Występach do zaznaczenia. |
| Przedsiębiorczy | 0 | `pula: handel` +2 do zaznaczenia. |
| Przekonujący | 1 | Trzeba dopisać obniżenie Hartu przeciwnika w teście spornym. |
| Rzemiosło | 2 | Warianty: start z umiejętnością T; Aktor 0; Cyrulik i Dorożkarz 1 (trudność testu −1); Rusznikarz 1 (próg Zacięcia); Garbarz, Płatnerz i Miecznik 2 (premia tylko przy pierwszym trafieniu, system musi to zapamiętać); Aptekarz, Balwierz, Cieśla, Krawiec, Ślusarz, Zielarz F; Skryba T. |
| Skory do bitki | 0 | `pula: test` +1 do zaznaczenia w pierwszej rundzie. |
| Straszny | 1 | Obniżenie Hartu przeciwnika w teście spornym (jak Przekonujący). |
| Szabla po dziadku | T | Już jest w kompendium (`poczatek`: umiejętność i Szabla). |
| Szczęściarz | 1 | Dodatkowa kość Heroizmu na sesję poza limitem z Woli; trzeba dopisać osobny licznik. |
| Szkoła Fechtunku | 0 | Wybór szkoły to dodanie cechy tej szkoły; koszt samej szkoły podaje tabela Szkół Fechtunku. |
| Trening Magiczny | T | Start ze Specjalizacją Magiczną i zaklęciami. |
| Wiarygodny | 1 | Obniżenie Hartu przeciwnika w teście spornym (jak Przekonujący). |
| Wychowanek Akademii | 2 | Warianty: Sowa i Wąż 0 (premie do zaznaczenia); Lira T; Salamandra F (czas palenia oliw); Kryg i Żagiew 2 (premie dla preparatów i Więcej Prochu, czyli alchemia w walce). |
| Wytrzymały | 0 | `statystyka: zatrucie` +2. |
| Wyższe Wykształcenie | T | Start z umiejętnościami Intelektu na poziomie 2: wystarczy `poczatek`. |
| Uświęcony | M | Trudność Uświęcenia. |
| Zastępcze Zmysły | 1 | Podniesienie Intuicji to wybór gracza; trzeba dopisać zniesienie kary z Kalectwa Ślepota dla Percepcji. |
| Z Innej Gliny | 0 | Już jest w kompendium (`statystyka: zdrowie`, `naPoziom: krzepa`). |

### Cechy plemienne

| Atut | Poziom | Dlaczego |
|---|---|---|
| Czekota | 2 | Warianty: Bruzda, Dłuższy Trzonek, Hak (reakcja w ramce), Taniec z Czekotą, Opowieść z Tołhaju 0; Wyostrzony Czek 1 (niższy próg Krwawienia); Wymach 2 (Pchnięcie, które działa na następny atak). |
| Akt Brawury | 3 | Nowy zasób: Kości Brawury i warunki ich odzyskiwania. |
| Brawurowy Popis | 3 | Wydawanie Kości Brawury na specjalne ruchy. |
| Łabędziej Krwi | 1 | Inny koszt rozwoju Intuicji w PD. |
| Łzy Svara | 3 | Nowy zasób: Łzy z różnymi sposobami użycia. |
| Mieszaniec | T | Drugie pochodzenie przy tworzeniu postaci. |
| Srebrnooki | 0 | Mniejsza kara w ciemności jako premia do zaznaczenia. |
| Smolne Maski | 1 | Warianty: Lekka, Stalowa, Straszna, Niespecjalna, Żeglarza 0; Zdobna 1 (Splendor jako cel premii). Maska to przedmiot, ale efekty mają dziś tylko atuty, więc każda maska to osobny atut. |
| Stado | 1 | Warianty: Czeredosz, Hyżar, Nastrok, Sfałkan 0; Widymar T; Turog 1 (Splendor); Rosoch i Zoriat 1 (test inną umiejętnością zamiast zwykłej). |
| Tatuaż Mazari | 2 | 13 tatuaży: Baran, Motyl, Skorpion, Sokół, Żaba, Żmija 0; Czapla 1 (przebicie Pancerza równe Intelektowi); Rak, Żółw 1 (premia stała tylko pod działaniem maści); Tygrys 1 (pięści jak broń sieczna, własny próg Krwawienia); Wąż F; Ropucha, Salamandra 2 (efekt trucizny albo oliwy przy cudzym ataku). |
| Trofeum | 2 | Efekty trofeów są w Księdze Bestii; trofea Luborian z `content/przedmioty` to 0–2 (Ryś, Jeleń 1; Niedźwiedź 2). Wybór 3 noszonych to włączanie i wyłączanie atutów. |
| Zaszczytne Blizny | 2 | Warianty: Straszne Cięcie, Śmiertelna Rana, Ślady Pazurów, Ślad po Stryczku, Złamany Nos, Ukąszenie Żmii, Czyste Cięcie 0; Pierwsza Blizna 1 (Inicjatywa jako cel premii); Pręgi po Batogu F; Krwawa Dziura i Spalona Skóra 2 (ignoruje pierwszy poziom stanu w każdej walce, system musi to pamiętać). |

### Cechy negatywne

| Atut | Poziom | Dlaczego |
|---|---|---|
| Bez grosza przy duszy | T | Już jest w kompendium (`poczatek`). |
| Bezsenność | F | Zmęczenie na początku dnia; gracz nakłada stan sam. |
| Bękart | T | Już jest w kompendium (`poczatek`: majątek i ekwipunek kmiecia). |
| Bractwo Magiczne | F | Śluby i reguła bractwa. |
| Czarciousty | 1 | Splendor −1 jako cel premii; kara do Okrzyków to 0. |
| Delikatny | 1 | Droższy rozwój Krzepy w PD. |
| Dotknięty Mgłą | 3 | Mutacje: Łuski, Szpony, Kozie Nogi, Zrogowaciała Skóra, Olbrzym 0; Kły, Szczypce, Niedźwiedzia Łapa 0 jako broń w ekwipunku (przebicia stają się obrażeniami, gdy broń ma 0 obrażeń podstawowych); Rogi 1 (obrażenia rosną z przebytymi metrami); Mgliste Oczy, Pajęcze Odnóża, Skrzydła F; Macki i Zamaszysty Atak 3 (atak na wiele pól). Każda mutacja może być osobnym atutem; 10 PD i −2 Zdrowia za poziom to 0, Splendor za każde 2 poziomy 1. |
| Niekontrolowany Szał | F | Gracz sam nakłada Szał w 3. turze. |
| Księżycowa Ślepota | 0 | Kara do wszystkich testów do zaznaczenia w świetle słońca. |
| Kalectwo | 1 | Każde kalectwo jako osobny atut: większość to kary do umiejętności albo Ruchu (0); Pęknięta Śledziona i Utrata Nerki 1 (większe obrażenia z trucizn i Krwawienia); Utrata Oka 1 (limit Celowania); Utrata Ręki i Ślepota F (gracz pilnuje sam). |
| Fajtłapa | 1 | Droższy rozwój Zręczności. |
| Kurza Ślepota | 0 | Kara do zaznaczenia w ciemności. |
| Lęk | F | Gracz sam wykonuje wymuszony Odskok albo Ucieczkę. |
| List Gończy | F | Fabuła. |
| Łatka | 0 | Kary −2 do Perswazji, Blefu albo Zastraszania do zaznaczenia w Negocjacjach. |
| Łatwowierny | 1 | Droższy rozwój Woli. |
| Nadpobudliwość | 0 | Kara −2 do zaznaczenia przy powtórzonej akcji. |
| Nałóg | F | Test raz w tygodniu i wydatki. |
| Nieuważny | 1 | Droższy rozwój Intuicji. |
| Niezrzeszony | F | Fabuła (czarowanie jak Dziki Mag). |
| Osłabiona Odporność | 0 | `statystyka: zatrucie` −2. |
| Paraliż Bojowy | F | Gracz nakłada Unieruchomienie na początku walki. |
| Pechowiec | 0 | `statystyka: heroizm` −1 (kod już liczy limit Heroizmu z Woli i efektów). |
| Plotkarz | F | Fabuła. |
| Podatność na Trucizny | 0 | `statystyka: zatrucie` −2. |
| Pokojowy | F | Fabuła. |
| Przygłuchy | 0 | Kara do Percepcji (słuch) do zaznaczenia. |
| Przygłupi | 1 | Droższy rozwój Intelektu. |
| Śluby | F | Fabuła; Ślub Wstrzemięźliwości w Jedzeniu to kara do zaznaczenia (0). |
| Słaby | 1 | Droższy rozwój Siły. |
| Słaby Refleks | 0 | `statystyka: zwinnosc` −1. |
| Słaba głowa | 0 | `ochrona: obuchowe` −1. |
| Siódmy Syn | T | Już jest w kompendium (`poczatek`). |
| Skąpy | F | Fabuła. |
| Stary | 1 | Droższa nauka nowej umiejętności w PD i Splendor +1. |
| Strachliwy | 0 | `statystyka: hart` −1. |
| Śmieszny Akcent | 0 | `pula: zastraszanie` −2. |
| Szpetny | 1 | Droższy rozwój Charyzmy. |
| Wydziedziczony | T | Już jest w kompendium (`poczatek`: ekwipunek kmiecia i Szabla). |
| Wykluczenie | M | Kumulowanie emocji. |
| Zasady | F | Fabuła. |
| Zaściankowy | F | Język. |
| Złe Oczy | 1 | Splendor −1 jako cel premii; kara do Percepcji (wzrok) to 0. |

### Zdolności ogólne

| Atut | Poziom | Dlaczego |
|---|---|---|
| Akrobatyczna Wspinaczka | 1 | Wspinaczka testowana Akrobatyką, czyli inna umiejętność zamiast zwykłej. |
| Argument Siły | 0 | `zamiana`: Zastraszanie testowane Siłą. |
| Charyzmatyczny Występ | 0 | `zamiana`: Występy testowane Charyzmą. |
| Czytanie i Pisanie | F | Umiejętność fabularna. |
| Dedukcja | 0 | `zamiana` do zaznaczenia: Percepcja testowana Intelektem. |
| Dialekt | F | Język. |
| Doliniarz | 0 | Premia do zaznaczenia. |
| Gawędziarz | 0 | Premia do zaznaczenia. |
| Gdzieś o tym słyszałem… | 0 | Premia do zaznaczenia. |
| Łącznik | 0 | Premia do zaznaczenia. |
| Jak ryba w wodzie | 0 | Premia do zaznaczenia (wybrane środowisko w nazwie atutu). |
| Jeździec | 0 | Premia do zaznaczenia. |
| Język | F | Język. |
| Kolekcjoner Plotek | 0 | Premia do zaznaczenia. |
| Linoskoczek | 0 | Premia do zaznaczenia. |
| Łowca | 0 | Premia do zaznaczenia. |
| Medyk z powołania | F | Okno raz w tygodniu. |
| Muzyk | 0 | Premia do zaznaczenia. |
| Mówca | 0 | Premia do zaznaczenia. |
| Naśladowca | 0 | Premia do zaznaczenia. |
| Pieśniarz | F | Głos jako instrument (dotyczy magii bardów, poza walką bez znaczenia). |
| Poeta | 0 | Premia do zaznaczenia. |
| Przecież to… | 0 | Premia do zaznaczenia. |
| Sternik | 0 | Premia do zaznaczenia. |
| Sobowtór | 1 | Występy zamiast Blefu, czyli inna umiejętność zamiast zwykłej. |
| Sprinter | 0 | Premia do zaznaczenia. |
| Szantażysta | 1 | Obniżenie Hartu przeciwnika w teście spornym. |
| Szlachetne Usta | 0 | Premia do zaznaczenia. |
| Szpieg | 0 | Premia do zaznaczenia. |
| Siła Argumentu | 0 | `zamiana`: Perswazja testowana Intelektem. |
| Tropiciel | 0 | Premia do zaznaczenia. |
| To co chcą usłyszeć… | 0 | Test Empatii jest osobny; potem `zamiana` do zaznaczenia (Intuicja do testu Charyzmy). |
| Uwodziciel | 0 | Premia do zaznaczenia. |
| Woźnica | 0 | Premia do zaznaczenia. |

### Zdolności bojowe

| Atut | Poziom | Dlaczego |
|---|---|---|
| Alchemiczny Strzelec | 1 | Atak bronią palną Alchemią, czyli inna umiejętność zamiast zwykłej. |
| Alfa | 3 | Zwierzęcy Towarzysze (Sfora). |
| Akrobatyczne Podniesienie | 0 | Gracz zdejmuje Powalenie po teście Akrobatyki. |
| Bezpieczny Splot | 3 | Zwierzęcy Towarzysz. |
| Bezpieczny Szał | 0 | `pula: obrona` +1 do zaznaczenia w Szale. |
| Bezpośrednie Trafienie | 0 | `bron: obrazenia` +1 do zaznaczenia przy rzucie preparatem. |
| Bum | 1 | Darmowy Atak Okazyjny: trzeba opcji „darmowo” w oknie ataku. |
| Cel, Pal! | 0 | `bron: obrazenia` +1 do zaznaczenia po Celowaniu. |
| Celność | 1 | Limit Celowania 4 zamiast 3 (`MAX_CELOWANIA` w `rules/celowanie.mjs`). |
| Czuły Punkt | 1 | Walka wręcz Medycyną, czyli inna umiejętność zamiast zwykłej. |
| Dobijacz | 0 | Premia do ataku do zaznaczenia na Powalonego. |
| Do pochwy | 0 | Opis; nie ma czego liczyć. |
| Dowódca | 0 | Już jest w kompendium (`reakcja`). |
| Droga Leoryty | 0 | `statystyka: ciezar` −1 jako przybliżenie (dokładnie tylko dla Pawęży i Włóczni). |
| Droga Łańcucha | 0 | Zasięg broni to opis; kod nie mierzy zasięgu ataku wręcz. |
| Druga Skóra | 0 | `statystyka: ciezar` −1 jako przybliżenie (dokładnie tylko dla lekkich pancerzy). |
| Halabardnicze Pchnięcie | 0 | Reakcja w ramce i przebicie Pancerza do zaznaczenia (broń staje się Kolna). |
| Kolczasta Ściana | 0 | Opis: Zasłona działa jak Pchnięcie. |
| Komendy Bojowe | 3 | Zwierzęcy Towarzysz. |
| Kontra | 1 | Darmowy Atak Okazyjny i premia równa przebiciom z Parowania (liczba wpisywana w oknie). |
| Krwawe Wyrwanie | 0 | Gracz nakłada Krwawienie przy wyrwaniu broni. |
| Lekkość | 0 | Premia do Obrony do zaznaczenia. |
| Ukryta Mina | 0 | Opis; miny i tak nie są na mapie. |
| Miecznik | 1 | Darmowa druga reakcja: opcja „darmowo”. |
| Mistrzostwo w Broni | 0 | `pula: atak` +2 do zaznaczenia przy wybranym rodzaju broni. |
| Mistrzostwo w Tarczy | 0 | `statystyka: zaslona` i `parowanie` +1 jako przybliżenie premii z tarczy. |
| Mordercza Szarża | 0 | Premia do zaznaczenia po Szarży. |
| Nożownik | 0 | `bron: obrazenia` +1 do zaznaczenia (noże i sztylety). |
| No to kolejny | 1 | Darmowe Oznaczenie: opcja „darmowo”. |
| Nieruchomy Cel | 0 | `bron: obrazenia` +1 do zaznaczenia na Unieruchomionego. |
| Niespodziewany wypad | 0 | Atak z Zaskoczenia do zaznaczenia. |
| Nieuchwytny | 0 | Opis; Osaczenie nakłada gracz albo MG. |
| Niewrażliwy Szał | 1 | Pancerz i Odporność +1 tylko w Szale: stała premia, którą da się włączyć sytuacją. |
| Odciągnięcie | 0 | Opis; ruch żetonu robi gracz. |
| Odebranie | 1 | Darmowe Dobycie: opcja „darmowo”. |
| Odruch Obronny | 1 | Darmowa Zasłona: opcja „darmowo”. |
| Otwarta Rana | 1 | Krwawienie po trafieniu Chirurgiczną Precyzją: stan po trafieniu. |
| Owinięcie | 1 | Reakcja w ramce; następny atak nakłada Unieruchomienie: stan po trafieniu do zaznaczenia. |
| Parowanie Bronią | 0 | Premia do Obrony do zaznaczenia (za każdą broń). |
| Pewne Oko | 0 | Premia do zaznaczenia, która znosi część kary za zasłonięty cel. |
| Pięściarz | 0 | `bron: obrazenia` +1, `atak: bezBroni` (gotowy przykład w `content/atuty/`). |
| Pijany Mistrz | 0 | Premie do zaznaczenia przy pełnym Zatruciu. |
| Płynny Ruch | 0 | Premia do zaznaczenia. |
| Podpalona Broń | 2 | Efekt oliwy przy ataku bronią; trzeba wpiąć działanie oliw w atak. |
| Podwójne Dobycie | 0 | Opis. |
| Pomoc | 0 | Reakcja Okrzyku w ramce; premię dla drugiej postaci liczy gracz. |
| Pomocne Przeczucie | 3 | Zwierzęcy Towarzysz. |
| Pozycjonowanie | 0 | Ruch o metr robi gracz żetonem; nie ma czego liczyć. |
| Półmiecz | 0 | Precyzja już jest w Celowaniu; Kolna do zaznaczenia przy ataku. |
| Prowokacja | 0 | Reakcja w ramce (gotowy przykład w `content/atuty/`). |
| Przywołanie | 0 | Akcja Okrzyku w ramce. |
| Przewodzenie | 0 | Reakcja Okrzyku w ramce. |
| Przerażenie | 0 | Akcja Okrzyku w ramce. |
| Przerażający Ryk | 0 | Akcja Okrzyku w ramce; MG porównuje wynik z Hartem każdego przeciwnika. |
| Przyszpilenie | 1 | Unieruchomienie z siłą równą przebiciom: stan po trafieniu. |
| Roznoszenie Pyłu | 3 | Obszar Pyłu na mapie. |
| Rozpylanie | 3 | Obszar Pyłu na mapie. |
| Rozsypanie | 0 | Opis (rzut Pyłem bez testu). |
| Samotny Wilk | 0 | `pula` atak i obrona +1 do zaznaczenia (gotowy przykład w `content/atuty/`). |
| Sfora | 3 | Wielu Zwierzęcych Towarzyszy. |
| Sokole Oko | 0 | `bron: penetracja` +2 do zaznaczenia. |
| Specjalizacja w Broni | 2 | 15 wariantów: Dystansowa, Drzewcowa, Kawaleryjska, Kolna, Miotana, Półtoraręczna, Rzemieniowa, Szermiercza 0; Improwizowana F; Dwuręczna 1 (premia równa Sile); Obuchowa i Sieczna 1 (próg stanu 3 zamiast 4); Palna 1 (próg Zacięcia); Uniwersalna 1 (poziom drugiej umiejętności jako premia); Krótka 2 (kara do ataku przeciwnika). |
| Specjalizacja w Pancerzu | 1 | Pancerz i Odporność +1 tylko w wybranym pancerzu: stała premia włączana sytuacją. |
| Specjalizacja w Tarczy | 0 | `statystyka: ciezar` −1 jako przybliżenie. |
| Sprawność Bojowa | 3 | 18 usprawnień reakcji broni, zob. tabela niżej. Najdroższe to Zamach i Język Ognia (wiele celów). |
| Strzał z Przyłożenia | 0 | Opis. |
| Szalona Szarża | 0 | Premia do zaznaczenia. |
| Szarża Strzelecka | 0 | Opis. |
| Szarża z Tarczą | 1 | Atak tarczą w ramach Zasłony: tarcza jako broń i opcja „darmowo”. |
| Szkolenie Hajduka | 0 | Premia do zaznaczenia; Berdysz jako Forkiet to opis. |
| Szkolenie Gwardzisty | 0 | Opis (zawieszona tarcza, ciężar). |
| Szkolenie Strażnika | 0 | Premia do zaznaczenia. |
| Szkolenie Sokolego Strzelca | 0 | Premia do zaznaczenia po Ruchu i Przeładowaniu. |
| Szybka Zmiana | 0 | Zamiana miejsc to ruch żetonów; opis. |
| Śmiertelne Zaskoczenie | 0 | `bron: obrazenia` +1 do zaznaczenia. |
| Taniec Ostrzy | 1 | Atak Bronią Lekką Występami, czyli inna umiejętność zamiast zwykłej. |
| Tam! | 0 | Akcja Okrzyku w ramce; Odsłonięcie już jest stanem. |
| Tygrysie Pasy | 1 | Premia równa liczbie maści: liczba wpisywana w oknie. |
| Tylko na Chwilę | 0 | Opis: gracz nie zaznacza kary za drugą broń. |
| Uderz i Strzel | 0 | Premia do zaznaczenia. |
| W Ogniu Walki | 1 | Premia za każdego flankowanego przeciwnika: liczba wpisywana w oknie. |
| Własna Trucizna | F | Codzienna trucizna w ekwipunku. |
| Włócznia Kietliczy | 1 | Darmowy Atak Okazyjny: opcja „darmowo”. |
| Wszystko pod kontrolą | 0 | Premia do zaznaczenia. |
| Wybrany Przeciwnik | 0 | Premia do Obrony do zaznaczenia przeciw temu przeciwnikowi. |
| Wybuch | 3 | Obszar Pyłu i Oliwy na mapie. |
| Wyczulone Zmysły | 0 | Opis. |
| Wykalkulowany Unik | 1 | Unik dodaje Intelekt zamiast Zręczności: inny atrybut w Obronie. |
| Wystarczy Kropla | F | Dawki trucizny w ekwipunku. |
| Wyraźny Znak | 1 | Oznaczenie daje +1 kość: zmiana w `rules/celowanie.mjs`. |
| Zasłona Lewakiem | 1 | +2 punkty Obrony przy Zasłonie tylko z nożem w drugiej ręce: stała premia włączana sytuacją. |
| Zasłona Towarzysza | 3 | Zwierzęcy Towarzysz. |
| Zatrute Szpony | F | Trucizna na szponach. |
| Zręczne Parowanie | 1 | Zręczność do Parowania: inny atrybut w Obronie. |
| Zręczny Pięściarz | 0 | `zamiana`: Walka Wręcz testowana Zręcznością. |
| Żołnierski Krok | 0 | `statystyka: ruch` +1. |

**Sprawność Bojowa: usprawnienia reakcji broni**

| Reakcja | Usprawnienia i poziomy |
|---|---|
| Szybkie Przeładowanie | Wyczekane Ładowanie 0, Szybki Krok 0, Szybki Strzał 0 (`bron: obrazenia` do zaznaczenia). |
| Pchnięcie | Długie Pchnięcie 0, W Punkt 0 (przebicie do zaznaczenia), Szarża z Wypadem 1 (darmowe Pchnięcie). |
| Potężny Atak | Niegasnąca Potęga 1 (premia z Siły), Precyzyjna Siła 1 (darmowe Celowanie), Potężny Zamach 3 (cel i wszyscy wokół). |
| Precyzja | Wyczekana Precyzja 0, Pełna Precyzja 0 (przebicie do zaznaczenia), Wieczna Precyzja 1 (Celowanie działa jak Precyzja). |
| Unieruchomienie | Szybkie Unieruchomienie 1 (darmowe), Potężne Unieruchomienie 1 (poziom z przebić), Obalenie 1 (Powalenie po trafieniu). |
| Więcej Prochu | Przebijająca Moc 0, Ostrożne Dosypywanie 1 (próg Zacięcia), Język Ognia 3 (trzy cele na linii strzału). |
| Zamach | Długie Cięcie 3, Szeroki Zamach 3, Rosnąca Siła 3 (wszystkie dotyczą drugiego celu). |

### Zdolności magiczne

Prawie wszystkie zależą od zasad magii, które autor przebudowuje, więc mają poziom **M**: Bezpieczna Opoka,
Chowaniec (do tego Zwierzęcy Towarzysz, czyli 3), Empatyczne Skupienie, Forma Podróżna, Furia, Gnany Radością,
Intencja Żywiołu, Intuicyjne Czarowanie, Kontrczarowanie, Kontrola Łańcucha, Latający Oręż, Lewitacja, Magiczne
Celowanie, Magiczny Strzelec, Magiczne Sztuczki, Miotacz, Mieszanie Żywiołów, Napędzony Szałem, Niezwykłe Gusła,
Nosiciel Nieszczęść, Niszczycielska Siła, Oczy Lirnika, Okazyjna Alokacja, Pieśń Klingi, Pięść Bryzara, Prawdziwa
Siła, Przyjazny Splot, Potępiony Cel, Ruchome Iluzje, Siewca Paniki, Siła Mgły, Specjalizacja Magiczna, Czysty
Umysł, Wolność od Emocji, Spokojne Skupienie, Siła Spokoju, Świetlista Lanca, Szkolenie Bojowe, Szybkie Czarowanie,
To mój czar…, Uderzenie Gniewu, Własny Język, Wyłączenie, Znawca Zwierząt (razem 44).

Dwa wyjątki:

| Atut | Poziom | Dlaczego |
|---|---|---|
| Charyzmatyczna Obrona | 1 | Zasłona dodaje Charyzmę zamiast premii z tarczy: inny atrybut w Obronie, bez magii. |
| Grimuar | F | Przedmiot fabularny. |

### Szkoły Fechtunku

Strona podaje 13 szkół, każda ma cechę (premię szkoły) i 4 techniki. Zasada „premia tylko z bronią szermierczą
w głównej dłoni” to na start pozycja do zaznaczenia w oknie rzutu, więc sama szkoła nie potrzebuje osobnego
podsystemu.

| Szkoła | Cecha szkoły | Techniki |
|---|---|---|
| Czapli | 0 (premia do zaznaczenia do pierwszego ruchu) | Stateczna Zasłona 1 (+2 Obrony włączane sytuacją), Czyste Pchnięcie 1 (Krwawienie po trafieniu), Dwa Sztychy 1 (drugi test jako darmowy atak), Postawa Czapli 0 (zasięg to opis). |
| Dębu | 1 (Broń Ciężka zamiast Lekkiej) | Potężne cięcie 1 (premia z Siły), Przytłaczająca Siła 2 (obrażenia także przy pudle), Zastawa 1 (Siła w Obronie), Rębacz 1 (Powalenie po trafieniu za 5 obrażeń). |
| Dzika | 1 (premia za metry Szarży) | Szable Dzika 0, Dzika Ucieczka 1 (premia za metry), Rozpruwanie 2 (obrażenia przez 3 kolejne tury), Dzikie Cięcia 1 (darmowe Ataki Okazyjne). |
| Latającego Koguta | 1 (premia za liczbę Ruchów) | Lot Koguta 0 (akcja w ramce, ruch robi gracz), Kogucia Szarża 1 (darmowa Precyzja), Odlot 1 (darmowy Lot), Okrążenie 0 (flanka do zaznaczenia). |
| Łabędzia | 0 | Łabędzie Skrzydła 1 (Intuicja zamiast premii szermierczej), Morderczy Taniec 1 (darmowy Atak Okazyjny), Tysiąc Cięć 2 (obrażenia rosną z każdym trafieniem w ten sam cel), Łabędzi Taniec 1 (Obrona za każdą szablę). |
| Łasicy | 0 | Skok Łasicy 0 (reakcja w ramce), Wyślizg 1 (Obrona z sukcesów testu Akrobatyki), Morderczy Skok 1 (darmowy atak), Taniec Śmierci 0 (Zaskoczenie do zaznaczenia). |
| Młyna | 0 | Kołowrót 0, Wybicie 2 (kara do Obrony przeciwnika do końca rundy), Kropla Drąży Skały 1 (premia za liczbę trafionych), Młyn 3 (dwa cele). |
| Orła | 1 (+2 obrażenia, gdy atak zużywa Celowanie) | Rozpoznanie gruntu 1 (trafienie daje Celowanie zamiast obrażeń), Celna Obrona 1 (Obrona równa liczbie Celowań), Orle Oko 1 (Intuicja przy 3 Celowaniach), Gotowy do Ataku 1 (darmowy Atak Okazyjny). |
| Proporca | 0 (gracz dopisuje włóczni rodzaj Szermiercza) | Tylko Włócznia 0, Pętla 0 (reakcja w ramce), Rozwiązanie 0, Falująca Zasłona 1 (Obrona z sukcesów testu Występów). |
| Róży | 0 | Kwiat 1 (darmowa Precyzja), Prawo Róży 1 (darmowe Ataki Okazyjne), Kolce 1 (Krwawienie po Ataku Okazyjnym), Postawa Róży 2 (Pancerz równy Krzepie, liczy się wyższy z pancerzem zbroi). |
| Sowy | 1 (darmowy drugi Atak Okazyjny) | Sowia Strategia 0, Zaplanowana Reakcja 1 (Intelekt do puli), Sowia Pułapka 0, Postawa Sowy 1 (darmowe Ataki Okazyjne). |
| Żelaznego Koguta | 0 | Szpon 0, Żelazna Defilada 0, Wyrwanie 1 (obrażenia równe liczbie Celowań), Żelazne Skrzydła 0. |
| Żmii | 0 (gracz dopisuje sztyletowi rodzaj Szermiercza) | Ślizg 0, Stalowe Kły 0, Błyskawiczny Atak 1 (darmowy Atak Okazyjny), Nagły Atak 0. |

## Wspólne mechanizmy: co się opłaca

Każdy wiersz to jeden dodatek do kodu systemu. Liczba pokazuje, ile atutów (z wariantami i technikami szkół)
i ile zdolności z poziomów korzysta z tego samego dodatku. Liczby zdolności to szacunek.

### Poziom 1: małe dodatki

| Mechanizm | Co trzeba dopisać | Atuty | Zdolności | Przykłady |
|---|---|---|---|---|
| Darmowe działanie | W oknie ataku, akcji i reakcji opcja „darmowo” (nie zużywa akcji ani reakcji). Kod umie to już dla zdolności z ramką „darmowa akcja” (`atakuj(..., { koszt })` w `walka/atak.mjs`). | ok. 25 | ok. 55 | Kontra, Bum, Prawo Róży, Mistrz Wojny, „pierwsze użycie w turze jest darmowe” |
| Premia zależna od liczby | W oknie rzutu pole z liczbą: „+1 kość za każde…” (ataki w rundzie, metry, sojusznicy, maści, Celowania). | ok. 10 | ok. 30 | Tygrysie Pasy, W Ogniu Walki, Szkoła Dzika, Rozpęd (Berserker), Impet |
| Stan po trafieniu | Atut nakłada stan po trafieniu (od progu obrażeń albo do zaznaczenia). Kod ma już `stanyZBroni` w `rules/obrazenia.mjs` dla broni siecznych i obuchowych; trzeba dodać stan i próg z atutu. | ok. 12 | ok. 12 | Specjalizacja w broni Siecznej, Rębacz, Kolce, Głębokie Rany (Zabójca), Punkt Witalny (Snajper) |
| Rozszerzenia Celowania | Limit Celowania z atutu, premia za Oznaczenie, obrażenia i przebicie Pancerza równe liczbie Celowań, premia, gdy atak zużywa Celowanie. Wszystko w `rules/celowanie.mjs`. | 6 | ok. 10 | Celność, Wyraźny Znak, Szkoła Orła, Zabójstwo (Zabójca), Okazja do Strzału (Łowca) |
| Inna umiejętność zamiast zwykłej | Atak albo test inną umiejętnością. Kod ma podobną zamianę dla broni Uniwersalnej i Krótkiej (`zamianyUmiejetnosci` w `rules/bron.mjs`). | 8 | ok. 5 | Taniec Ostrzy, Czuły Punkt, Szkoła Dębu, Przedłużenie Pięści (Awanturnik) |
| Inny atrybut w Obronie | Unik, Parowanie albo Zasłona z innym atrybutem albo z sukcesami osobnego testu. | ok. 6 | ok. 6 | Wykalkulowany Unik, Zręczne Parowanie, Zastawa, Garda (Zbir), Zasłona Sztandarem (Chorąży) |
| Premia równa atrybutowi | `naPoziom` także dla premii do puli i obrażeń (dziś tylko dla stałych premii). | ok. 7 | ok. 6 | Specjalizacja w broni Dwuręcznej, Orle Oko, Majestat Czapli (Mazari) |
| Stała premia włączana sytuacją | `zawsze: false` także dla stałych premii (Pancerz, Obrona): przełącznik na karcie, np. „pod działaniem maści”, „w Szale”. | ok. 7 | ok. 10 | Niewrażliwy Szał, Specjalizacja w Pancerzu, Tatuaż Raka |
| Koszt rozwoju | Atut zmienia koszt rozwoju atrybutu albo nauki umiejętności w PD (`rules/rozwoj.mjs`). | 9 | 0 | Delikatny, Fajtłapa, Słaby, Łabędziej Krwi, Stary |
| Splendor i Inicjatywa jako cel premii | Dwa nowe cele `statystyka` (pole Inicjatywy już jest w danych aktora). | ok. 9 | 0 | Młodość, Złe Oczy, Smolne Maski (Zdobna), Pierwsza Blizna |
| Hart przeciwnika w teście spornym | −1 do Hartu przeciwnika w Negocjacjach (`walka/spor.mjs`). | 4 | 0 | Przekonujący, Straszny, Wiarygodny, Szantażysta |
| Próg Zacięcia | Atut zmienia próg Zacięcia broni palnej (`poStrzale` w `rules/bron.mjs` już przyjmuje próg). | 3 | 1 | Specjalizacja w broni Palnej, Rusznikarz, Ostrożne Dosypywanie |
| Trudność testu i progi wzmocnień | Atut obniża trudność danego testu albo liczbę sukcesów na wzmocnienie Okrzyku (`efektOkrzyku` w `rules/magia.mjs`). | 1 | ok. 3 | Rzemiosło (Cyrulik), Silny Krzyk (Herold), Czwarta Nuta (Minstrel) |
| Większe obrażenia z Krwawienia i trucizn | Nowe cele `ochrona` (także ujemne). | 1 | 1 | Kalectwo (Utrata Nerki, Pęknięta Śledziona) |
| Kość Heroizmu poza limitem | Osobny licznik kości na sesję. | 1 | 0 | Szczęściarz |

### Poziom 2: średnie

| Mechanizm | Co trzeba dopisać | Atuty | Zdolności | Przykłady |
|---|---|---|---|---|
| Kara dla przeciwnika | Efekt zmienia Obronę, Atak albo Pancerz innej postaci na określony czas. | 3 | ok. 7 | Wybicie, Specjalizacja w broni Krótkiej, Rozbicie (Zbrojny), Strzał Otwierający (Zwiadowca) |
| Premia dla sojuszników | Efekt daje premię innej postaci z drużyny. | 0 | ok. 8 | Obrona i Bezpieczeństwo (Obrońca), Miraż (Rzezimieszek), Wspólny Cel (Zwiadowca) |
| Pamięć przez kilka tur | System pamięta trafienia albo zdarzenia w walce: „pierwszy raz w walce”, „każde kolejne trafienie”, obrażenia przez 3 tury. | 4 | ok. 6 | Rozpruwanie, Tysiąc Cięć, Zaszczytne Blizny (Krwawa Dziura), Pióra (Mazari) |
| Inny wynik ataku | Obrażenia przy pudle, przekierowanie ataku, obrażenia z testu Obrony, Pancerz zastępujący zbroję. | 2 | ok. 3 | Przytłaczająca Siła, Postawa Róży, Przekierowanie (Awanturnik), Żółwia Przewaga (Mazari) |
| Preparaty alchemiczne w walce | Efekt oliwy albo trucizny przy ataku bronią albo przy cudzym ataku. | 3 | ok. 4 | Podpalona Broń, Tatuaż Mazari (Salamandra), Podpalenie (Piroman) |
| Automatyczne warunki | Później zamiast zaznaczania: kod sam sprawdza Szał, Powalony albo Unieruchomiony cel, flankę, broń szermierczą w głównej dłoni, rodzaj broni, reakcję użytą przed atakiem. | ok. 60 | ok. 100 | Dobijacz, Bezpieczny Szał, cechy Szkół Fechtunku, Mistrzostwo w Broni |

Automatyczne warunki to ulepszenie, nie warunek: te atuty działają już przy poziomie 0 jako pozycje do
zaznaczenia. Warto je robić tylko dla najczęstszych przypadków (stany Szał, Powalenie, Unieruchomienie i rodzaj broni).

### Poziom 3: nowe podsystemy

| Podsystem | Atuty | Zdolności | Przykłady |
|---|---|---|---|
| Zwierzęcy Towarzysze (więź z bestią, Komendy zużywające akcje właściciela, premie przechodzące na towarzysza) | 7 (z Chowańcem) | ok. 72 | Sfora, Alfa, Komendy Bojowe; prawie cały Władca Bestii |
| Obszary na mapie (Pył, Oliwy, Miny, Sztandar) | 3 | ok. 26 | Wybuch, Rozpylanie; Cień, Piroman, Saper, Chorąży, Mazari (Motyl) |
| Ataki na wiele celów (jeden test przeciw Obronie kilku postaci) | 3 (Sprawność Bojowa, Młyn, Dotknięty Mgłą) | ok. 12 | Zamach, Język Ognia, Potężny Zamach; Młyniec, Cięcie, Szpica, Na Przestrzał |
| Kości Brawury i Łzy Svara | 3 | 3 (cechy plemion) | Akt Brawury, Brawurowy Popis, Łzy Svara |
| Pełne liczenie mutacji i kalectw (PD za poziomy, utrata Zdrowia i Splendoru, wymagania) | 2 | 0 | Dotknięty Mgłą, Odmieniony |

## Archetypy i typy

Liczby obejmują archetyp i wszystkie jego typy (10 poziomów na każdy). Zdolność „Trening Bojowy” i „Wzrost Mocy”
(podniesienie umiejętności o poziom) liczę jako 0: gracz sam podnosi umiejętność na karcie.

| Archetyp | Zdolności | 0 | 1 | 2 | 3 | M | F | Najdroższe przykłady |
|---|---|---|---|---|---|---|---|---|
| Alchemik (z 12 Drogami Mazari) | 130 | 45 | 33 | 9 | 24 | 0 | 19 | Cień i Piroman: obszary Pyłu i Oliw (3); Saper: Miny (3); Truciciel, Nacięcie (wiele celów, 3) |
| Czarownik | 40 | 3 | 0 | 0 | 0 | 37 | 0 | Cały archetyp to magia emocji |
| Guślarz | 40 | 3 | 0 | 0 | 0 | 37 | 0 | Cały archetyp to Wezwania i Gusła |
| Herold | 68 | 36 | 24 | 3 | 5 | 0 | 0 | Chorąży: Sztandar i jego obszar (3); Minstrel, Improwizacja (2); Oprawca, Utrata Woli (2) |
| Kapłan | 40 | 3 | 0 | 0 | 0 | 37 | 0 | Cały archetyp to Litanie i Inwokacje |
| Kawalerzysta | 40 | 25 | 14 | 0 | 1 | 0 | 0 | Elear, Przeszywające Pchnięcie (wiele celów, 3); Elear, Kopiejnik (łamanie kopii, 1) |
| Łotr | 60 | 40 | 16 | 4 | 0 | 0 | 0 | Awanturnik, Przekierowanie i W drzazgi! (2); Zabójca, Niewyczuwalna obecność (2) |
| Mag | 110 | 3 | 0 | 0 | 0 | 107 | 0 | Cały archetyp to Arkana |
| Strzelec | 60 | 28 | 23 | 4 | 5 | 0 | 0 | Na Przestrzał i zdolności, które z niej korzystają (3); Zwiadowca, Wspólny Cel (2) |
| Władca Bestii | 80 | 8 | 0 | 0 | 72 | 0 | 0 | Prawie wszystko wymaga Zwierzęcego Towarzysza (3) |
| Wojownik | 60 | 32 | 20 | 5 | 3 | 0 | 0 | Berserker, Młyniec; Gwardzista, Szpica; Zbrojny, Cięcie (wiele celów, 3); Obrońca, Obrona (2) |
| **Razem** | **728** | **226** | **130** | **25** | **110** | **218** | **19** | |

U Chorążego w `content/archetypy/herold/chorazy.md` poziomy 8 i 9 są puste, więc Herold ma 68 zdolności, a nie 70.

### Cechy plemion

| Plemię | Cechy | Poziomy | Najdroższe |
|---|---|---|---|
| Beregowie | 5 | 0 ×3, F ×1, 3 ×1 | Łzy Svara (3); Gniew Morza to reakcja w ramce i stan Szał (0) |
| Kharowie | 4 | 0 ×2, 1 ×2 | Napad (darmowy Ruch, 1); Tołhaj (inna umiejętność, 1) |
| Leorianie | 4 | 0 ×2, F ×1, 3 ×1 | Lwia Brawura (Kości Brawury, 3) |
| Luborianie | 4 | 0 ×2, 1 ×1, F ×1 | Trofeum Przewodnika (1) |
| Mazowie | 4 | 0 ×2, 1 ×1, T ×1 | Odruch (darmowy preparat, 1) |
| Panorianie | 4 | 0 ×2, 1 ×1, F ×1 | Krwią i Blizną (premia za utracone Zdrowie, 1) |
| Rzeczniacy | 3 | 0 ×1, F ×1, 3 ×1 | Pochodzenie: cecha bojowa innego plemienia, w tym Kości Brawury i Łzy Svara (3) |
| Smołycze | 4 | 0 ×3, F ×1 | wszystko tanie |
| Turianie | 4 | 0 ×2, F ×1, 2 ×1 | Dziki Ruch (akcja jako reakcja i znaczniki Wyczerpania, 2) |

Większość cech plemion to premie, które plemiona mają już w nagłówku (`premie`, `umiejetnosci`).

## Zalecana kolejność

Od tego, co daje najwięcej przy najmniejszej pracy:

1. **Atuty i zdolności poziomu 0.** Sam nagłówek pliku: 132 atuty i ok. 245 zdolności z poziomów i plemion. To praca
   nad treścią, bez zmian w kodzie systemu.
2. **Darmowe działanie.** Jedna opcja w oknach ataku i reakcji obsługuje ok. 25 atutów i ok. 55 zdolności, najwięcej
   ze wszystkich dodatków.
3. **Premia zależna od liczby** i **Stan po trafieniu.** Razem ok. 22 atuty i ok. 42 zdolności; oba dodatki
   rozszerzają okno rzutu i istniejące liczenie stanów z broni.
4. **Rozszerzenia Celowania.** Mało atutów, ale dużo zdolności Strzelca, Łotra (Zabójca) i Wojownika (Fechmistrz);
   cała zmiana jest w jednym pliku `rules/celowanie.mjs`.
5. **Koszt rozwoju** (9 cech negatywnych), **Splendor i Inicjatywa** (ok. 9 atutów), **Hart przeciwnika** (4).
   Proste, dobre na pierwsze zadania dla początkującego programisty.
6. Pozostałe dodatki poziomu 1: inna umiejętność, inny atrybut w Obronie, premia równa atrybutowi, stała premia
   włączana sytuacją, próg Zacięcia.
7. **Poziom 2:** kara dla przeciwnika i premia dla sojuszników (głównie Wojownik, Łotr, Strzelec), potem pamięć
   przez kilka tur. Automatyczne warunki tylko dla najczęstszych stanów i rodzaju broni.
8. **Poziom 3, osobno i po decyzji:** ataki na wiele celów (ok. 15 pozycji) wydają się najtańsze z tej grupy;
   Zwierzęcy Towarzysze to najwięcej pracy, ale też jedyna droga do Władcy Bestii (72 zdolności);
   obszary na mapie dotyczą głównie Alchemika; Kości Brawury i Łzy Svara dotyczą trzech plemion.
9. **M** po przebudowie magii przez autora, **T** polem `poczatek`, a atrybuty i zaklęcia na start po dopisaniu kodu. **F** zostają opisami.

## Czego nie odczytałem albo co jest niepewne

- Stronę zasad pobrałem w całości i przeczytałem wszystkie atuty. Strona ma **13** Szkół Fechtunku, a nie 14.
- Na liście zdolności magicznych na stronie jest jeden pusty nagłówek (przed Znawcą Zwierząt); nie liczę go.
- Grupa „Zamach” w Sprawności Bojowej nie ma na stronie własnego nagłówka jak pozostałe reakcje, ale ma te same
  trzy usprawnienia; liczę ją jak resztę.
- Trofeum odsyła do Księgi Bestii, której nie oceniałem; oceniłem tylko trofea Luborian z `content/przedmioty`.
- Liczby zdolności z poziomów to mój szacunek: każdą zdolność przypisałem do poziomu, ale część opisów jest długa
  i przy dokładnym wdrażaniu poziom może się zmienić o jeden w górę albo w dół.
- Nie sprawdzałem, czy rzut preparatem alchemicznym przechodzi dziś przez okno ataku; jeśli nie, atuty z premią
  do rzutu preparatem (np. Bezpośrednie Trafienie) wymagają tego najpierw.
