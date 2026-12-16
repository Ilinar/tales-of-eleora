# Tales of Eleora w Foundry: postępy dla testerów

Ostatnia aktualizacja: 16 grudnia 2026 · wersja 0.1.0 (etap 1a)

## W skrócie

Mamy pierwszą wersję systemu do gry w Foundry VTT. Zawiera kartę postaci przeniesioną z Roll20, rzuty z oknem
modyfikatorów oraz walkę, w której obronę i obrażenia załatwia się przyciskami w czacie. Nie trzeba już liczyć
pancerza ani Przebicia w pamięci.

**Ta wersja nie była jeszcze uruchomiona w Foundry.** Zasady są sprawdzone testami automatycznymi, ale pierwsza sesja
testowa będzie pierwszym prawdziwym uruchomieniem. Spodziewajcie się błędów, także takich, które blokują kartę albo
przycisk. Właśnie po to są te testy.

## Instalacja

Instaluje tylko MG, w Foundry v13 lub v14:
1. Na ekranie startowym Foundry otwórz **Systemy gry** i kliknij **Zainstaluj system**.
2. Na dole okna, w polu **Adres URL manifestu**, wklej
   `https://github.com/Ilinar/tales-of-eleora/releases/latest/download/system.json`
3. Kliknij **Zainstaluj** i utwórz nowy świat z systemem **Tales of Eleora**.

Gracze niczego nie instalują. Gdy wyjdzie nowa wersja, Foundry pokaże ją jako aktualizację systemu.

## Co już jest

### Karta postaci
- Zakładki jak na Roll20: **Postać, Bitwa, Archetyp, Ekwipunek, Doświadczenie**, a do tego „Wszystko” (cała karta
  na jednej stronie).
- 7 atrybutów i 25 umiejętności (z Obrządkami pod Charyzmą). Do każdej umiejętności można dopisać nazwane premie
  sytuacyjne, np. „+1 w górach”.
- Karta sama liczy Zdrowie, Zatrucie, Obronę, Zasłonę, Parowanie, Unik, Pancerz, Odporność, Prędkość, Ciężar, Splendor,
  Heroizm i poziom z PD. Wzory pochodzą z karty Roll20.
- Ekwipunek przeciąga się z kompendiów. Broń, pancerz i tarczę zakłada się przełącznikiem.
- Sekcja „Specjalne Rzuty” mieści nietypowe rzuty postaci.
- Długą zakładkę przewija się w dół, a nagłówek z zakładkami zostaje na górze. W widoku „Wszystko” przewija się
  cała karta.
- BN-i używają tej samej karty.

### Rzuty
- Kliknięcie umiejętności albo atrybutu otwiera **okno testu**. Widać w nim, z czego składa się pula: atrybut,
  umiejętność, premie, modyfikatory i stany. Każdą pozycję można odznaczyć albo zmienić. Ustawiacie tam też Trudność,
  Wsparcie i dodatkowe kości.
- **Shift + klik** rzuca od razu, bez okna.
- Test samego atrybutu rzuca podwójną pulą.
- Wynik w czacie pokazuje kości, sukcesy, Przebicie oraz krytyczny sukces albo porażkę.
- Przycisk **„Kość Heroizmu”** pod wynikiem dodaje sukcesy równe Woli i zabiera 1 Heroizm.

### Walka
1. Zaznaczacie cel (klawisz T na tokenie) i klikacie broń na zakładce Bitwa.
2. W oknie ataku zaznaczacie okoliczności: flanka, szarża, dystans, płaz, druga broń, broń improwizowana i tak dalej.
3. Pod wynikiem ataku właściciel celu (gracz albo MG) dostaje przyciski **Obrona, Unik, Parowanie, Bez obrony**.
4. Po obronie w tej samej wiadomości widać trafienie albo chybienie, Przebicie, obrażenia z rozpisaniem (np. „5 − 2 Pancerz”)
   i miejsce trafienia.
5. Przycisk **„Zadaj obrażenia”** wpisuje obrażenia na kartę celu. Jeśli broń to wywołuje, pojawia się też
   „Nałóż Oszołomienie” albo „Nałóż Krwawienie”.

Pozostałe zasady walki:
- Obrażenia Fizyczne zmniejsza Pancerz, a Obuchowe Odporność. Broń Kolna i Palna przebija pancerz. Obuchowe zadane
  Oszołomionemu liczą się jako Fizyczne.
- Gdy Zdrowie spadnie do 0, postać dostaje stan Nieprzytomność, a w czacie pojawia się wpis.
- Akcje (2) i Reakcja (1) są widoczne na karcie i w trackerze walki. Wracają same na początku tury. System tylko
  podświetla przekroczenie limitu, niczego nie blokuje.
- Na karcie są przyciski Przygotowanie, Zasłona, Celowanie, Odpoczynek i Nowa tura.
- Krwawienie i Podpalenie zadają obrażenia na koniec tury.
- Obronę można też rzucić prosto z karty, bez ataku: kostka przy Obronie, Uniku i Parowaniu na zakładce Bitwa albo
  kliknięcie wartości Obrony w nagłówku. To zwykły rzut w czacie, nie podpina się pod żaden atak. Unik i Parowanie
  zużywają Reakcję.

Inicjatywa i początek walki:
- Rzut na Inicjatywę (kostka przy Inicjatywie na zakładce Bitwa albo z trackera) to suma tylu k6, ile wynosi Intuicja,
  plus bonus z karty. Remis rozstrzyga w trackerze wyższa Intuicja, potem Zręczność, a na końcu los.
- Po kliknięciu „Rozpocznij walkę” wszyscy uczestnicy dostają stan Zaskoczenie. Każdy traci go na początku swojej
  pierwszej tury (zasada: kto nie miał jeszcze tury, jest traktowany jak Zaskoczony). Zaskoczenie nałożone ręcznie
  zostaje na miejscu.
- **Tura Zaskoczenia:** MG włącza ją ikoną błyskawicy w trackerze przed startem walki i znacznikiem przy uczestniku
  oznacza tych, którzy byli nieprzygotowani. Runda 1 jest wtedy Turą Zaskoczenia: przygotowani mają 1 Akcję
  i 1 Reakcję, nieprzygotowani nic nie robią i zostają Zaskoczeni. Od rundy 2 walka toczy się normalnie.

**Ustawienia świata (dla MG):** Obrona jako rzut sporny (domyślnie, jak na Roll20) albo jako stały próg.
Inicjatywa według podręcznika (domyślnie) albo jak w Roll20, czyli z remisami rozstrzyganymi przez części dziesiętne wyniku.
Krytyczny sukces można włączyć lub wyłączyć, tak samo obrażenia ze stanów na koniec tury.

### Stany
20 stanów z karty Roll20 (Krwawienie, Oszołomienie, Zmęczenie, Inspiracja, Powalenie…), do tego znacznik „Martwy”.
Stan nakłada się z menu tokena (prawy klik na tokenie, potem ikona stanu). **Lewy klik** na ikonie dodaje poziom,
**prawy** go odejmuje. Kary ze stanów same wchodzą do rzutów. Inspiracja i Osłabienie zużywają się przy teście.

### Bestie
Bestie mają osobny typ aktora („Bestia”) i własną kartę, ułożoną jak blok statystyk z Księgi Bestii. Karta sama liczy
wartości z atrybutów według zasad z Bestiariusza:
- Atak (pula kości) = Siła + Zręczność, Obrażenia = Siła (+ Przebicie), typ Fizyczne;
- Obrona = Zręczność + Intuicja, Ruch = Krzepa (w metrach), Życie = Krzepa²;
- Poziom Umiejętności = Intelekt, więc pula każdej umiejętności to atrybut + Intelekt;
- Akcje i Reakcje na turę bierze z bloku bestii; „Nowa tura” przywraca właśnie te liczby.

MG może poprawić Atak i Obrażenia małymi polami pod wartościami, gdy chce bestię silniejszą albo słabszą od typowej.
Atak działa tak samo jak u postaci: zaznaczacie cel i klikacie wartość Ataku, a obrońca dostaje przyciski obrony.
Na karcie jest linijka „Dostępne działania”, która przypomina, co bestia potrafi przy swoim Intelekcie. Nic nie jest
blokowane.

**Cechy i Akcje dodatkowe** bestii (np. Schwytanie, Rozszarpanie, Nocny Łowca) są na razie opisami. Ikona dymka
wysyła opis do czatu, a stany (Unieruchomienie, Krwawienie) MG nakłada ręcznie z menu tokena. Wyjątek: Tropienie
wilka jest nazwaną premią +3 przy Percepcji, którą zaznacza się w oknie testu.

### Kompendia
- Broń: 37 pozycji.
- Pancerze i tarcze: 13 pozycji.
- Przedmioty: 36 pozycji.
- Bestiariusz: na razie jedna bestia do testów, Wilk z Księgi Bestii.
- Zasady: opisy stanów i rodzajów broni.

Broń, pancerze i przedmioty pochodzą z karty Roll20.

## Jak przyjęliśmy niejasne zasady

Te rozstrzygnięcia są wpisane w system. Jeśli przy stole coś działa inaczej, zgłoście to.
- Odpoczynek kasuje obrażenia Obuchowe. Potem jest test Krzepy, w którym każdy sukces leczy 1 obrażenie Fizyczne.
- Krwawienie zadaje 1 obrażenie za każdy poziom na koniec tury. Znika 3 tury po ostatnim nałożeniu.
- Zaskoczony cel dostaje +1 do obrażeń.
- Bonus do Inicjatywy (np. z mikstury) dodaje się do wyniku rzutu, jak na Roll20, a nie do liczby kości.
- Remis w ataku wygrywa atakujący (trafienie z Przebiciem 0). Wyjątek: 0 sukcesów ataku na 0 obrony to chybienie.
- Pula Obrony przytomnej postaci to zawsze co najmniej 2 kości, choćby modyfikatory i stany schodziły niżej
  (w trybie stałego progu: próg co najmniej 2). Nieprzytomny się nie broni: atak trafia automatycznie.

## Co sprawdzić na pierwszej sesji

- [ ] Karta: utworzenie postaci, wpisanie atrybutów, przełączanie zakładek. Czy Zdrowie i Obrona zgadzają się z Roll20?
- [ ] Przeciągnięcie broni i pancerza z kompendium, założenie ich i sprawdzenie, czy zmienia się Pancerz i Obrona.
- [ ] Test umiejętności z Trudnością, potem Kość Heroizmu.
- [ ] Atak na BN-a: każda obrona (Obrona, Unik, Parowanie, Bez obrony), potem „Zadaj obrażenia”.
- [ ] To samo zrobione przez gracza, który nie jest MG, na celu, którego nie jest właścicielem. Ten przypadek wymaga,
      żeby MG był zalogowany.
- [ ] Oba tryby Obrony w ustawieniach.
- [ ] Remis sukcesów w ataku: powinno być trafienie z Przebiciem 0.
- [ ] Obrona postaci z dużymi karami (np. ujemny modyfikator Fizyczny): rzut 2 kośćmi, na karcie wiersz „Minimum puli”.
- [ ] Rzut Obrony, Uniku i Parowania z karty (bez ataku); Unik i Parowanie zmniejszają Reakcje.
- [ ] Przewijanie karty w każdej zakładce i w „Wszystko”; po zmianie pola na dole karta nie skacze na górę.
- [ ] Walka w trackerze: liczniki akcji, ich powrót w nowej turze, Krwawienie i Podpalenie na koniec tury.
- [ ] Inicjatywa: wynik jest liczbą całkowitą (suma k6 Intuicji + bonus). Przy remisie wyżej stoi postać
      z większą Intuicją, a przy równej Intuicji ta z większą Zręcznością.
- [ ] Start walki: wszyscy są Zaskoczeni, a stan znika na początku tury każdego z nich. Po zakończeniu walki
      nie zostaje na nikim.
- [ ] Tura Zaskoczenia (błyskawica w trackerze, znacznik „nieprzygotowany”): w rundzie 1 przygotowani mają A 1 / R 1,
      nieprzygotowani A 0 / R 0. Od rundy 2 jest normalnie.
- [ ] Ustawienie „Tryb Inicjatywy” przełączone na Roll20: wynik znów ma części dziesiętne.
- [ ] Stany z poziomami w menu tokena.
- [ ] Wilk z kompendium Bestiariusz: import, karta (Atak 6, Obrażenia 3, Obrona 5, Ruch 3, Życie 9), token na scenie,
      atak wilka na postać, obrona i „Zadaj obrażenia”, test Percepcji z zaznaczonym Tropieniem, Nowa tura.

**Zgłaszając błąd, napiszcie:** co klikaliście, czego się spodziewaliście i co się stało. Dołączcie zrzut ekranu.
Jeśli pojawił się czerwony komunikat albo coś się nie otwiera, naciśnijcie F12, wybierzcie zakładkę „Console”
i zróbcie zrzut czerwonych linii.

## Czego jeszcze nie ma

- Atutów jako działających mechanik. Na razie można je wpisać jako Cechy z opisem.
- Magii: Arkanów, Wiary, Dzikiej Magii i Emanacji.
- Alchemii i okrzyków.
- Danych archetypów i kreatora tworzenia postaci.
- Testu spornego poza walką oraz Wsparcia z osobnym rzutem pomocnika.
- Reakcji „Oddanie inicjatywy”. Na razie MG może ręcznie przestawić kolejność w trackerze.
- Skryptów z Roll20 (np. portretu na żeton). Pasek Zdrowia tokena bierze dane z karty.

## Plan

1. **Teraz:** pierwsze testy przy stole, poprawki błędów i potwierdzenie zasad z autorem.
2. **Dalej w etapie 1:** atuty jako mechaniki (premie do puli, zmiana typu obrażeń, dodatkowe reakcje), tabela ran
   przy 0 Zdrowia.
3. **Etap 2:** archetypy z poziomami, plemiona, pełniejsze cechy broni i pancerzy, tworzenie postaci.
4. **Etap 3:** magia Arkanów, czyli składanie formuł ze Słów Mocy.
5. **Etap 4:** magia Wiary oraz Dzika Magia i Emanacje.
