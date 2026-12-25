# Odpowiedzi doświadczonych graczy

Gracze, którzy znają sposób prowadzenia sesji przez autora, odpowiedzieli na pytania 1–36 z listy dla autora.
Traktujemy te odpowiedzi jak ustalone zasady. Tu jest pełny zapis: przy następnym przeglądzie podręcznika ten plik
mówi, skąd się wzięła dana zasada w systemie. Pytania zadane w opisach wydań są spoza tej listy i mają osobną część
„Pytania z wydań”.

**Numery.** Gracze odpowiadali na wersję listy zapisaną w `docs/LISTA-DLA-AUTORA-GRACZE.md`. Każdy wpis ma trzy
oznaczenia: numer graczy, numer w `docs/LISTA-DLA-AUTORA.md` (od 10 o 1 większy) i stały kod ze spisu
`docs/LISTA-DLA-AUTORA-SPIS.md`. „Robocza lista” to `docs/PYTANIA-DO-AUTORA.md`; tam pytanie zostaje pod swoim
numerem z dopiskiem „Rozstrzygnięte (odpowiedzi graczy…)”.

**Jak czytać wpis.** Pytanie jednym zdaniem; odpowiedź graczy prawie dosłownie; co to znaczy w systemie; co zostaje
otwarte. „System już tak działa” znaczy, że kod się nie zmienił, a w komentarzu i opisie jest to źródło.

## Zasady

### Gracze 1 · lista 1 · ZO-2 · Uproszczona tabela trudności
- Pytanie: jak używać tabeli skutków (1 Porażka, 2 Niepełny Sukces, 4 Pełen Sukces), gdy MG ustali Trudność?
- Gracze: tabela jest przestarzała i „z dupy”. Bajarz jej używa, ale każdy inny MG sam określa próg sukcesu i to,
  czy są rzuty obronne albo sporne.
- System: już tak działa. Liczy sukcesy wobec Trudności, którą ustala MG; tabeli skutków nie używa.
- Robocza lista: Zasady 1.

### Gracze 2 · lista 2 · ZO-5 · Modyfikatory Inicjatywy
- Pytanie: czy na Inicjatywę rzuca się kośćmi z Intuicji, a modyfikatory dodaje do wyniku?
- Gracze: rzucasz tyloma kośćmi, ile masz Intuicji, potem do wyniku dodajesz modyfikatory.
- System: już tak działa (`module/rules/inicjatywa.mjs`, tryb „podręcznik”).
- Otwarte: zdanie w Walce („tyloma kośćmi, ile wynosi poziom Inicjatywy”) to błąd strony.
- Robocza lista: Zasady 3, Błędy „Inicjatywa”.

### Gracze 3 · lista 3 · ZO-9 · Celowanie przy ataku na kilka celów
- Pytanie: jeden rzut na wszystkie cele czy osobno, i jak liczyć Celowanie, gdy jest tylko na jednym celu?
- Gracze: Nacięcie to osobny test na każdego. Zamach to jeden test ataku porównany z Obroną każdego celu, ale premię
  z Celowania liczymy tylko przy celu, na którym było Celowanie; przy pozostałych „po prostu kostki ostatnie odjąć”.
- System: zmiana. Przy ataku jednym testem na kilka celów (Zamach, Młyniec, Szpica i podobne) kości z Celowania
  pierwszego celu rzucają się na końcu puli, a wobec pozostałych celów karta je pomija. Nacięcie rzuca osobno na
  każdy cel, z Celowaniem tego celu.
- Robocza lista: Zasady 6, Atuty 90.

### Gracze 4 · lista 4 · RE-6 · Jak długo trwa stan z okrzyku
- Pytanie: czy stan z okrzyku (Szał z Obelgi, Przerażenie z Groźby, Uraza z Zagrożenia) trwa tyle co okrzyk?
- Gracze: efekt trwa do początku kolejnej tury krzyczącego. Szał z Obelgi też mija, nawet jeśli postać już
  zaatakowała: to obelga, a nie cecha postaci.
- System: już tak działa.
- Robocza lista: „Stan z okrzyku” w części o okrzykach, Atuty 57 (Utrata Woli: kara trwa tyle co okrzyk).

### Gracze 5 · lista 5 · ZO-6 (a) · Tabela okaleczeń: skrajne wiersze
- Pytanie: który wiersz przy dokładnie 0 Zdrowia, a który poniżej −6?
- Gracze: kto jest na zero, ten jest na zero i nic się nie dzieje; kto ma −6, umiera.
- Doprecyzowanie Ilinara: przy 0 postać dalej traci przytomność i krwawi, tylko nie dostaje rany z tabeli.
- System: zmiana. Wiersz to liczba punktów poniżej zera: 0 to brak rany, −1 wiersz 1, −6 i niżej wiersz 6 (Śmierć).
- Robocza lista: Zasady 4.

### Gracze 6 · lista 6 · ZO-6 (b) · Krwawienie umierającej postaci
- Pytanie: czy Krwawienie umierającego trwa 3 tury, czy do zatamowania?
- Gracze: strona jest tu niespójna; krwawienie trwa bez limitu, do pomocy medycznej.
- System: już tak działa.
- Robocza lista: Zasady 4.

### Gracze 7 · lista 7 · ZO-12 (a) · Tamowanie kilku Krwawień
- Pytanie: czy jeden test Medycyny tamuje wszystkie Krwawienia?
- Gracze: jeden test tamuje wszystkie. Przy 1 Krwawieniu potrzeba 2 sukcesów Medycyny, przy 2: 3, przy 3: 4.
- System: zmiana. Trudność 2, 3, 4 już się zgadzała; doszedł przycisk „Zatamuj”, który zdejmuje wszystkie Krwawienia.
- Robocza lista: Zasady 8.

### Gracze 8 · lista 8 · ZO-12 (b) · Obrażenia z kilku Krwawień
- Pytanie: czy każde Krwawienie zadaje osobny punkt na turę?
- Gracze (z poprawką Ilinara): każde Krwawienie liczy się osobno, z własnym czasem; tamuje się je razem.
- System: już tak działa (osobne wpisy, razem najwyżej 3 obrażenia na turę).
- Robocza lista: Zasady 8.

### Gracze 9 · lista 9 · AT-111 · Ogólny czas przypadłości a stany z własnym zakończeniem
- Pytanie: czy stan z własnymi zasadami końca (np. Unieruchomienie z Pętli) i tak kończy się z końcem następnej tury
  tego, kto go wywołał?
- Gracze: stany trwają zależnie od źródła. Unieruchomienie nie znika do Wyzwolenia (można się nawet spierać, że
  wilk, który ugryzł i unieruchomił, po śmierci dalej ma zaciśnięte szczęki). Stan, który ma określony sposób
  wyzwolenia albo zakończenia, nie kończy się z końcem następnej tury; tę zasadę mają tylko okrzyki, reszta
  indywidualnie. Gdzie czas jest niejasny, stan trwa, aż postać go sama usunie, z komunikatem w czacie. Siła
  Unieruchomienia, jeśli nie jest podana, to twoja Siła.
- System: działanie stanów bez zmian. Zmiana: przy nałożeniu stanu bez czasu czat pisze, jak się kończy, a przy
  Unieruchomieniu bez podanej Siły podaje Siłę unieruchamiającego.
- Otwarte: ogólne zdanie o czasie Przypadłości na stronie wymaga poprawki (dotyczy tylko okrzyków).
- Robocza lista: Zasady 9, Atuty 5 (część o Sile), Błędy „Czas Przypadłości” i „Poziom Unieruchomienia”.

## Postać

### Gracze 10 · lista 11 · AR-6 · Premie plemion bez nazwy umiejętności
- Pytanie: których umiejętności dotyczą premie typu „testy w czasie długich marszów”?
- Gracze: to nowe zdania przy nazwanych cechach plemion i są dobrze opisane. Czy premia się liczy, decyduje MG,
  np. podczas marszu rzucasz na Percepcję, MG uznaje, że możesz jej użyć, więc dodajesz premię.
- System: już tak działa (gracz dolicza kość).
- Robocza lista: Archetypy „Plemiona”, Atuty 92 (Dzieci Stepu).

### Gracze 11 · lista 12 · AT-60 · Limit Kości Brawury
- Gracze: limit 3.
- System: już tak działa.
- Robocza lista: Atuty 27.

### Gracze 12 · lista 13 · AT-62 · Łzy Svara: Kość Heroizmu z użytej Łzy
- Pytanie: czy użyta w alternatywny sposób, jeszcze nieodnowiona Łza daje na początku przygody Kość Heroizmu?
- Gracze: to stare brzmienie. Łzy to Kości Heroizmu poza limitem, jak Brawura, coś obok. Łza użyta w alternatywny
  sposób zużywa tę Kość Heroizmu (zasób). Cecha pozwala zamiast Kości Heroizmu użyć Łzy w podany sposób, np. Łza
  Życia: +1 do rzutu albo odzyskanie 2 punktów Zdrowia za ładunek.
- System: zmiana. Łzę można wydać jak Kość Heroizmu (poza limitem z Woli), z tego samego licznika co warianty:
  prawy klik na karcie testu w czacie, „Wydaj Łzę Svara”.
- Robocza lista: Atuty 28.

### Gracze 13 · lista 14 · AR-7 · Ta sama umiejętność z plemienia i ze stanu
- Gracze: liczy się wyższy poziom. Można dodać zasadę domową: gracz wybiera inną umiejętność tego samego atrybutu
  albo dostaje PD do wydania równe jej wartości przy tworzeniu postaci.
- System: wyższy poziom już był. Zasada domowa doszła jako ustawienie świata, domyślnie wyłączone (kreator postaci).
- Robocza lista: Archetypy „Umiejętności startowe”.

### Gracze 14 · lista 15 · P3-4 · Większy obszar Oliw i Petard
- Pytanie: o ile powiększają obszar Rozlanie, Pożar i Potężny Wybuch?
- Gracze: o 1 m w każdym kierunku. Przy petardach jest to dobrze opisane. Obszar Oliw jest zrobiony tak, że nie da
  się go zaprogramować: co, gdy rzucę oliwę na ukos?
- System: już tak działa (+1 m).
- Otwarte: kształt obszaru Oliwy przy rzucie na ukos, do błędów strony.
- Robocza lista: Atuty 108, 109.

### Rozmiary obszarów (lista graczy 84, 85 · lista 85, 86 · P3-4)
- Ustalił Ilinar z podręcznika (Receptury alchemiczne): Oliwa ma 3 × 3 pola, Pył 5 × 5. Petarda ma trzy strefy:
  pierwsza to pole wybuchu, druga pola o 1 kratkę dalej, trzecia o 2 kratki dalej, razem 5 × 5. Zapis receptury
  „1 – 5, 2 – 4, 3 – 3” daje obrażenia w strefach 1, 2 i 3.
- System: zmiana. Pył z 3 × 3 na 5 × 5, Petarda i Mina z 7 × 7 na 5 × 5 (strefa 1 to samo pole wybuchu).
- Robocza lista: Atuty 33 (część o obszarach).

### Gracze 15 · lista 16 · P3-3 · Czy ból z więzi wraca
- Gracze: nie wraca, obrażenia są jednostronne; brzmienie na stronie trzeba zmienić i doprecyzować.
- System: już tak działa.
- Otwarte: zdanie o więzi do błędów strony.
- Robocza lista: Atuty 33 (Zwierzęcy Towarzysze).

### Gracze 16 · lista 17 · ZT-2 · Śmierć drugiej strony więzi
- Gracze: obrażenia Ogłuszające (Obuchowe), nieuniknione.
- System: zmiana. Przycisk zadaje 5 nieuniknionych obrażeń Ogłuszających zamiast Fizycznych.
- Robocza lista: Zwierzęcy Towarzysze „Śmierć drugiej strony więzi”.

### Gracze 17 · lista 18 · P3-1 · Własne akcje towarzysza
- Gracze: tylko na Komendy.
- System: już tak działa.
- Robocza lista: Atuty 33 (Zwierzęcy Towarzysze).

### Gracze 18 · lista 19 · P3-2 · Komenda Atakuj przy kilku towarzyszach
- Gracze: atakuje jeden z nich.
- System: śledzi, nie blokuje: gracz atakuje jednym towarzyszem.
- Robocza lista: Atuty 33 (Zwierzęcy Towarzysze).

### Gracze 19 · lista 20 · ZT-1 · Wierzchowiec Asana
- Gracze: statystyk nie ma podanych.
- System: już tak działa (MG tworzy Wierzchowca jak nową bestię).
- Robocza lista: Zwierzęcy Towarzysze „Wierzchowiec Asana”.

### Gracze 20 · lista 21 · ZT-3 · Mistrz Stada: ból z więzi między towarzyszami
- Gracze: brzmienie mówi „każdy”, ale chodzi pewnie o właściciela; gdy obrażenie dostaje właściciel, ból czuje każdy
  towarzysz. Grane jest „ty i zwierzę”, ale trzeba dopytać autora.
- System: już tak działa. Obrażenie towarzysza daje ból tylko właścicielowi, a obrażenie właściciela każdemu
  towarzyszowi.
- Otwarte: zostaje dla autora.
- Robocza lista: Zwierzęcy Towarzysze „Stado Mistrza Stada”.

### Gracze 21 · lista 22 · ZT-6 · Pan Kotów, Kocia Flanka
- Gracze: każdy Koci Towarzysz; „Lwi” to błąd określenia.
- System: już tak działa. Otwarte: błąd strony.
- Robocza lista: Zwierzęcy Towarzysze „Pan Kotów”.

### Gracze 22 · lista 23 · ZT-8 · Sokolnik, Oślepienie
- Gracze: atak zadaje obrażenia równe Przebiciom.
- System: już tak działa.
- Robocza lista: Zwierzęcy Towarzysze „Sokolnik”.

### Gracze 23 · lista 24 · ZT-7 · Treser, Odsłonienie
- Gracze: każdy atak obniża Obronę o 1.
- System: zmiana (każdy taki atak obniża Obronę o kolejny punkt).
- Robocza lista: Zwierzęcy Towarzysze „Treser, Odsłonienie”.

### Gracze 24 · lista 25 · AT-5 · Bogaty
- Gracze: postać może wydać o 20 Gryfów więcej przy tworzeniu, np. Kmieć do 25 zamiast 5.
- System: już tak działa.
- Robocza lista: Atuty 2.

### Gracze 25 · lista 26 · AT-112 · Krąg Żywiołów: darmowe wzmocnienie
- Gracze: uznaje się, że zaklęcie po rzuceniu zostało wzmocnione (więc Trudność nie rośnie).
- System: już tak działa.
- Robocza lista: Atuty 45.

### Gracze 26 · lista 27 · AT-76 · Licencjonowany Mag
- Gracze: Arkana; „Magia” to stare brzmienie po zmianie nazwy.
- System: już tak działa. Otwarte: błąd strony.
- Robocza lista: Atuty 34.

### Gracze 27 · lista 28 · AT-39 · Cyrulik i Dorożkarz: Trudność niższa o 1
- Gracze: spada o 1, więc 1 − 1 daje 0; przy Trudności 0 nie trzeba testować.
- System: zmiana. Trudność może spaść do 0, a okno pisze, że test nie jest potrzebny (rzucić dalej można).
- Robocza lista: Atuty 12.

### Gracze 28 · lista 29 · AT-46 (a) · Garbarz, Płatnerz, Miecznik: które trafienie
- Gracze: do pierwszego trafienia, raz po przygotowaniu.
- System: zmiana. Premia działa raz po przygotowaniu; po pierwszym trafieniu pole „w przygotowanej…” odznacza się samo.
- Robocza lista: Atuty 18.

### Gracze 29 · lista 30 · AT-46 (b) · Karacena
- Gracze: i skórzana, i stalowa; Garbarz wzmacnia nie tylko skóry, ale też Karacenę.
- System: Karacena liczy się dla Garbarza i Płatnerza (opisy atutów i zbroi); z obu atutami premie się sumują.
- Robocza lista: Atuty 18.

### Gracze 30 · lista 31 · AT-43 (a) · Szczęściarz: niewydana kość
- Brak odpowiedzi. Zostaje dla autora.
- Robocza lista: Atuty 15.

### Gracze 31 · lista 32 · AT-43 (b) · Szczęściarz: kolejność wydawania
- Gracze: decyduje gracz, ale w pierwszej kolejności idzie ta darmowa kość ze Szczęściarza.
- System: już tak działa.
- Robocza lista: Atuty 15.

### Gracze 32 · lista 33 · AT-59 · Akademia Wojenna w Żagwi
- Gracze: każdy w obszarze.
- System: już tak działa (punkt dostaje każdy w obszarze wybuchu).
- Robocza lista: Atuty 26.

### Gracze 33 · lista 34 · AT-79 · Zastępcze Zmysły
- Gracze: Ślepota nie daje dziś kary do Percepcji; koszt i działanie cechy do sprawdzenia.
- System: już tak działa (cecha daje Intuicję +1).
- Otwarte: autor ma sprawdzić koszt i działanie.
- Robocza lista: Atuty 35.

### Gracze 34 · lista 35 · AT-65 · Brawurowy Popis: Miałem to przygotowane!
- Gracze: tak, najbliższy Atak, chyba że inna posiadana zdolność mówi inaczej.
- System: już tak działa.
- Robocza lista: Atuty 30.

### Gracze 35 · lista 36 · AT-64 · Łza Szczęścia
- Gracze: tak (sukces liczy się jak wyrzucony). Zamiast dodatkowych sukcesów równych Woli dostajesz sukcesy równe
  Woli + 1.
- Doprecyzowanie Ilinara: Łzę Szczęścia wydaje się przed testem zamiast zwykłej Kości Heroizmu.
- System: zmiana. Pozycja w oknie testu wydaje Łzę i daje Wola + 1 sukcesów.
- Robocza lista: Atuty 29.

### Gracze 36 · lista 37 · AT-83 · Stado Nastrok
- Gracze: do wszystkich testów w czasie tury Zaskoczenia. Ilinar: także do Obrony.
- System: zmiana. Premia +2 kości jest też w oknie obrony.
- Robocza lista: Atuty 36.

## Pytania z wydań

### Wydanie 0.14.0 · Ponawiane Przekleństwa Kapłana
- Pytanie: czy na początku każdej tury Kapłana jego Przekleństwo dokłada celowi kolejny poziom Zmrożenia albo Osłabienia,
  najwyżej do 3, i czy to nie za mocne?
- Gracze: tak grają. Wezwania Kapłana w podstawowej formie działają ponownie na początku jego tury, w obszarze Inwokacji.
  Czy to za mocne, nie wiedzą: od tej zmiany nikt nie grał Kapłanem, a na pewno nie na Przekleństwach.
- System: już tak działa. Karta „Wezwania trwają” i opis Kapłana mówią teraz, że chodzi o postacie w obszarze Inwokacji.
- Otwarte: siła Przekleństw do sprawdzenia przy stole.
- Robocza lista: Magia 257.

## Zostaje dla autora
- 30 Szczęściarz: czy niewydana kość przepada na początku następnej sesji.
- 20 Stado Mistrza Stada: potwierdzenie, jak działa ból z więzi.
- 33 Zastępcze Zmysły: koszt i działanie cechy, skoro Ślepota nie daje kary.
- Błędy strony: Inicjatywa w Walce, ogólny czas Przypadłości (dotyczy tylko okrzyków), kształt Oliwy przy rzucie na
  ukos, zdanie o więzi, „Lwi” w Kociej Flance, „Magia” u Licencjonowanego Maga.
