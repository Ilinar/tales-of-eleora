# Obowiązujące decyzje

Tu jest to, co Ilinar (właściciel projektu) postanowił o działaniu i wyglądzie systemu, i założenia, na których stoi
kod. Bez zgody Ilinara tego nie zmieniamy. Sprawy, w których system działa według rozsądnego wyboru, ale decyzji
jeszcze nie ma, są w `docs/DO-DECYZJI.md`. Pytania o zasady gry: `docs/PYTANIA-DO-AUTORA.md`, a odpowiedzi graczy:
`docs/ODPOWIEDZI-GRACZY.md`.

Gdy decyzja się zmienia, przepisz ją tutaj na nowo. Starej wersji nie zostawiaj obok.

## Cały system

- To system Foundry, nie moduł. Działa na samym Foundry v14, bez żadnych dodatkowych modułów.
- Obsługa jest wzorowana na systemie WFRP4e: okno testu z listą modyfikatorów, karta wyniku w czacie, test sporny
  i obrażenia przyciskiem, stany z poziomami na żetonie. Wzorujemy się na działaniu, kodu nie kopiujemy.
- **System śledzi, nie blokuje.** Przekroczone limity, brak Akcji albo niespełnione wymagania podświetla albo ostrzega
  o nich, ale pozwala grać dalej.
- **System nie nakłada efektów sam.** Pokazuje przycisk „Nałóż”, a klika gracz albo MG. Ustawienie świata „Nakładanie
  efektów i stanów” może to zmienić. Wyjątki, które system nakłada sam: Osaczenie w trwającej walce, Krwawienie postaci,
  która spadła do 0 Zdrowia, i Paraliż Bojowy na początku walki.
- Ruchu żetonów system nie wykonuje. Sąsiedztwo, flankę i zasięg broni białej sprawdza na mapie i zaznacza w oknie,
  a gracz może to odznaczyć.
- Teksty zasad ma móc zmieniać autor, który nie zna JavaScriptu ani Foundry. Dlatego treść jest w `content/`, a rodzaj
  efektu, z którego korzysta wiele wpisów, da się dodać i zmienić także w oknie przedmiotu w Foundry.
- Treść pochodzi ze strony https://talesofeleora.com, słowo w słowo. Karta z Roll20 jest wzorem układu i wyliczeń, nie treści.

## Testy i walka

- Obrona ma dwa tryby w ustawieniach świata: „Rzut sporny” (domyślny) i „Stały próg”. Remis wygrywa atakujący, a 0 : 0
  to chybienie. Przytomna postać broni się zawsze co najmniej 2 kośćmi, nieprzytomna wcale. Obronę można rzucić z karty także bez ataku.
- W trybie progu modyfikatory i stany zmieniają próg tak samo, jak w trybie spornym zmieniają liczbę kości.
- Drugi rodzaj obrażeń nazywa się **Obuchowe**, choć strona pisze „Ogłuszające”.
- Obuchowe zadane Oszołomionemu najpierw zmniejsza Odporność, a potem liczą się jako Fizyczne.
- Zaskoczony cel dostaje +1 obrażenie tylko wtedy, gdy w chwili obrony nie ma wolnej Reakcji. Tak samo każdy, kto broni się jak
  Zaskoczony (Rozproszony, Oślepiony atakowany z daleka, cel Ataku z Zaskoczenia).
- Zmrożenie zmniejsza Ruch na karcie o 1 m za każde nałożenie, a przy Powaleniu Ruch to najwyżej 1 m.
- Udane Wyzwolenie zdejmuje przyciskiem na czacie Unieruchomienia od jednej postaci, Przerażenie albo Szał. Nieudane, także
  Hartem i Percepcją, obniża zapisaną Trudność o liczbę sukcesów.
- Broń bez podanego typu zadaje obrażenia Obuchowe, gdy jest Obuchowa i nie jest Sieczna ani Kolna. W innych
  przypadkach Fizyczne.
- Krwawienie nakłada się najwyżej 3 razy, każde z własnym poziomem i czasem. Razem zadają najwyżej 3 obrażenia na koniec tury.
- Bonus do Inicjatywy dodaje się do wyniku, a nie do liczby kości. Remis rozstrzyga Intuicja, potem Zręczność, potem los.
- Zaskoczenie wszystkich na początku walki to zasada domowa, domyślnie wyłączona.
- **Rany:** wiersz tabeli zależy od tego, jak głęboko Zdrowie spadło poniżej 0. Postać na 0 od obrażeń Fizycznych krwawi do
  zatamowania albo uleczenia i dopiero potem sprawdza się tabelę. Same Obuchowe dają tylko Nieprzytomność.
  Śmierć oznacza MG przyciskiem na karcie rany; system tylko podaje wynik. Gdy ustawienie „Tabela ran” jest
  wyłączone, system od razu oznacza postać jako martwą.
- **Atak obszarowy i Odskok:** atak obszarowy nie nakłada obrażeń ani stanów, zanim postać zdąży odskoczyć. Także przy
  ustawieniu „System nakłada sam” i po położeniu obszaru na mapie czeka na kliknięcie „Nałóż”. Zaklęcie jest atakiem
  obszarowym, gdy ma obszar i zadaje obrażenia. Karta pokazuje tylko, o ile metrów postać może się ruszyć. O tym, czy
  wyszła z obszaru, decyduje miejsce żetonu po przesunięciu. Ocenia to MG, a system tylko pokazuje „Nałóż” przy tych,
  którzy stoją w obszarze.
- **Test sporny poza walką:** dwa gotowe rzuty łączy menu prawego przycisku na czacie, a wynik jest na karcie pierwszego.
  Przed testem umiejętności na cel można się bronić tak jak przed atakiem.
- **Wspieranie:** pomocnik rzuca po teście, przyciskiem „Wesprzyj”. Domyślnie pomaga jedna postać.
- **Celowanie** jest osobno na każdego przeciwnika. Przepada tylko przy ataku na niego, a lista znika po walce.
  Przeciwnik trafia na nią przez wskazanie żetonu i „Celuj” albo przeciągnięcie na kartę. Przy ataku jednym rzutem na
  kilka celów kości z Celowania liczą się tylko wobec pierwszego. Nacięcie rzuca osobno na każdy cel, z jego własnym
  Celowaniem.
- **Skrzydła (Mazari):** gracz zaznacza w oknie ataku, którymi broniami rzuca. Każda liczy się na karcie osobno, ze swoimi
  obrażeniami, i trafia na listę „Rzucone”. Broń z liczbą w polu „Amunicja” zamiast tego traci sztuki.
- **„Podnieś” obsługuje cztery atuty:** Specjalizacja w Broni Miotanej daje na karcie w czacie przycisk obrażeń bez Pancerza, Krwawe
  Wyrwanie przycisk z Krwawieniem, Odruch Obronny przycisk darmowej Zasłony, a Odebranie podnosi broń bez Reakcji.
- **Kości z Precyzji** ustawia się na karcie postaci. Pierwsza to zwykłe Celowanie w limicie 3, następne są ponad limit.
- **Ładowanie broni:** nowa broń jest nienaładowana. Stan zmienia się klikiem na znaczku, bez kosztu. Zacięta broń wymaga
  dwa razy tyle Przeładowania co zwykle; potem jest odblokowana i naładowana. Kość Heroizmu, która podniesie wynik strzału do progu, zdejmuje zacięcie.
- Każda broń ma dwa przyciski: A zużywa Akcję, R Reakcję. R jest zawsze, bez sprawdzania uprawnień.
- Odpoczynek: każdy sukces testu Krzepy zdejmuje 1 punkt Zatrucia i leczy 1 obrażenie Fizyczne. Sukcesy najpierw
  zmniejszają pole „Wyleczone magicznie”, a te nie leczą już obrażeń Fizycznych.

- **Reakcja podczas walki** jest widoczna na żetonie (tarcza w rogu) i na liście walki. MG widzi ją zawsze. Graczom pokazuje ją
  ustawienie świata „Gracze widzą reakcje wszystkich”, domyślnie włączone. Liczbę Akcji przeciwnika gracz widzi tylko wtedy,
  gdy może obejrzeć jego kartę.
- **Bieg** zużywa Akcję po rzucie, z karty i z listy akcji. Zamknięcie okna niczego nie zabiera.
- **Wynik rzutu wpisany ręcznie** (liczba kości i sukcesów): może to zrobić MG i właściciel rzutu, prawym przyciskiem na
  karcie. Karta pokazuje wynik sprzed zmiany. Zadanych obrażeń i rzuconego zaklęcia zmiana nie cofa.
- **Zły cel** podmienia się na tej samej karcie, bez nowego rzutu. Nie można tego zrobić po zadaniu obrażeń ani po „Nałóż”:
  najpierw trzeba to cofnąć. Reakcji zużytej przez poprzedni cel system nie oddaje.
- **Zaskoczony cel** ma na karcie ataku napis „Zaskoczony” od razu po rzucie.
- **Numery przeciwników** zależą od nazw żetonów na scenie, więc trzy wilki to Wilk (1), Wilk (2) i Wilk (3). Żetonów, które już
  stoją na scenie, system nie przemianowuje.

- **Lista akcji Okna** na karcie zapisuje wyniki rzutów i pozwala powtórzyć akcję. Po „Nowym Oknie” akcje zostają jako starsze.
  Karta trzyma zapis z trzech tygodni: 3 × „Akcje Okna w tygodniu” i 3 darmowe Odpoczynki.

## Karta i lista akcji

- Zakładki jak na Roll20: Postać, Bitwa, Archetyp, Ekwipunek, Doświadczenie i „Wszystko”.
- Umiejętności to stałe pola na karcie, a nie przedmioty.
- Na liczbie Akcji i Reakcji lewy klik odejmuje, a prawy dodaje, tak jak w WFRP4e.
- **Lista akcji i reakcji** liczy się na bieżąco z tego, co postać ma na karcie. Niczego nie zapisuje. Kliknięcie wysyła
  opis na czat i zużywa Akcję albo Reakcję. Podstawowe akcje są osobną grupą, którą autor zmienia w `content/akcje/`.
- Receptur nie ma na liście akcji, bo to przepisy.
- Zaklęcia, okrzyki i receptury to przedmioty przeciągane na kartę. Gracz może też utworzyć własny przyciskiem „+”.
- Skrypty z Roll20 (pasek zdrowia, portret na żeton) celowo pominięte.

## Tworzenie i rozwój postaci

- Cztery limity: Cechy, Zdolności, wspólny i cechy negatywne. Każdy na start 50 PD. Przy każdym wybiera się „PD”, „liczba
  sztuk” albo „bez limitu”; 0 znaczy zero, a nie brak limitu. PD na start (200) i limity ustawia MG dla świata, a w kreatorze
  może je zmienić dla jednej postaci i gracz, i MG. Darmowe atuty nie liczą się ani do PD, ani do sztuk.
- Gdy cechy negatywne dają więcej PD, niż pozwala limit, nadwyżka przepada, a kreator i karta piszą, ile.
- Szlachta daje bez kosztu PD Czytanie i Pisanie oraz Specjalizację w wybranym rodzaju broni, a Mieszczanin wybrane Rzemiosło
  z jego umiejętnością. Trening Magiczny zabiera Specjalizację w broni, daje Specjalizację Magiczną i pyta o 3 zaklęcia.
- „Stwórz postać” na liście aktorów tworzy własną postać i otwiera kreator. Za gracza bez uprawnienia tworzy ją MG, który
  jest w grze. Zwykłe „Utwórz aktora” otwiera kartę bez kreatora.
- Każdy wybór w kreatorze od razu zapisuje się na karcie. Niewydane PD przepadają po zakończeniu; można to odznaczyć.
- „Wykup” za PD podnosi umiejętność, atrybut albo typ o 1 poziom i zapisuje zakup w „Wydane doświadczenie”. Atuty, archetypy
  i zaklęcia dodaje się plusem na karcie.
- Szkoła Proporca kosztuje 30 PD, a technika „Tylko Włócznia” 20 PD, choć strona podaje inaczej.
- Plemię daje cechy i przedmioty bez kosztu PD, ale nie daje broni. Trofeum z narodzin działa zawsze i nie liczy się do trzech noszonych.
- Przedmiot z kompendium albo innej karty trafia do schowka tylko po upuszczeniu na „Schowek”. W innych ramkach zostaje przy
  miejscu ze swojego opisu. Rzeczy z tej samej karty przenoszą się wszędzie.
- Postać ma 3 miejsca na uzbrojenie (broń, tarcze i Kołczan) i 3 na przedmioty użytkowe. Każda rzecz ponad limit daje +1 Ciężaru
  i stoi pod siatką na liście „Ponad limit”, a przy tytule widać np. „4 / 3 · +1 Ciężaru”.
- Plecak zajmuje 1 miejsce użytkowe i ma 3 miejsca w środku. Przy wyjęciu z niego system przypomina o akcji Interakcji.
- Pas Stalomiota i Pas Alchemika mają własne ramki i same nie zajmują miejsca. Broń z Pasa Stalomiota zajmuje miejsca na
  przedmioty użytkowe, a preparaty i rzeczy medyczne z Pasa Alchemika miejsca na broń. Ile rzeczy z pasa mieści się w jednym
  miejscu, mówi jedna liczba w pliku pasa.
- Każda sztuka preparatu zajmuje osobne miejsce. Receptury bez gotowych sztuk nie ma na zakładce Ekwipunek.
- Pancerz, ubiór i ozdoby nie zajmują miejsc. Schowek, także na broń, tarcze i preparaty, nie ma Ciężaru ani limitu.
- Dobycie i schowanie broni albo tarczy zużywa Reakcję. Bez Reakcji system ostrzega, ale pozwala.
- Kołczan mieści 20 pocisków, a każdy strzał z broni dystansowej zabiera jeden. Bez pocisków okno ataku ostrzega. Broń miotana
  Kołczanu nie potrzebuje.
- Zestaw Podróżny rozkłada się na Plecak, Koce i Skóry i Zestaw Obozowy. Nowa postać dostaje od razu te trzy rzeczy, a na starszej
  karcie robi to przycisk „Rozpakuj”.
- Zwykłe przedmioty i receptury mają ikony z Foundry, a nie wspólną ikonę worka.
- Zakupy liczą się do limitu ze stanu, także rzeczy dodane ręcznie. Sakiewka jest osobno.
- Atut może na początku gry dać albo zabrać pieniądze, rzeczy i umiejętności. U gotowej postaci system najpierw pyta.
- Poziom typu kosztuje 10 × nowy poziom, z opcją 5 × w ustawieniach. Archetyp ma poziom swojego typu. Zmiana typu w tym
  samym archetypie zachowuje poziom.

- **„Odśwież z kompendium”** pokazuje, czym rzeczy na karcie różnią się od kompendium, i przenosi tylko zaznaczone. Rzecz zmieniona
  ręcznie jest odznaczona. Rzecz ze starej karty, o której nie wiadomo, kto ją zmienił, jest **zaznaczona** z dopiskiem
  „nie wiadomo, kto to zmienił”. Przełączników, liczby sztuk, poziomów i kosztu darmowych atutów przycisk nie zmienia.
  MG ma to samo dla wszystkich kart naraz.
- **To, co atut albo stan daje na początku gry**, jest na tej liście osobną pozycją. Gotowa postać dostaje tylko to, co doszło,
  bez zmian w sakiewce.

## Atuty

- W kompendium są wszystkie atuty ze strony. Czego system nie liczy, mówi dopisek „W Foundry: …”.
- Atut o rozbudowanym, jednorazowym działaniu ma własny kod (pole `skrypt`). Okno atutu pokazuje tylko, który.
- Każdy wariant to osobny atut, np. „Tatuaż Mazari: Żaba”. Grupa wariantów poza Szkołami Fechtunku ma też pusty atut,
  który po dodaniu pyta o wariant.
- Tatuaż Skorpiona zostaje pod nazwą ze strony, więc pusty atut „Tatuaż Mazari” go nie pokazuje.
- Atut, który pozwala rzucać inną umiejętnością (Taniec Ostrzy, Szkoła Dębu), zastępuje w oknie zwykły atrybut i umiejętność.
  Odznaczenie jego pozycji przywraca zwykły rzut.
- Nazwy w wymaganiach, które mają swój wpis (atut, archetyp, typ, plemię, stan), są odnośnikami do opisu.
- Premia zależna od sytuacji to pozycja do zaznaczenia w oknie rzutu. Sam zaznacza się tylko warunek, który system zna.

## Magia

- Magia działa według obecnej strony. Autor zapowiedział zmiany (każde Wzmocnienie podnosi Trudność o 2, Koncentracja
  zmniejsza Moc tylko wtedy, gdy jest ujemna, inne liczby w zaklęciach). Nie wprowadzamy ich, ale te liczby są w jednym
  miejscu w `module/config.mjs`, a liczby zaklęć w plikach treści.
- Każda forma magii ma na karcie własną sekcję i własny przebieg. **Arkana:** każde Słowo Mocy to osobny przedmiot, formuła
  też, a po całej formule karta w czacie ma efekty wszystkich słów. **Wiara** działa już w trakcie wypowiadania.
- **Słowo poza kolejnością formuły:** okno ostrzega, a po rzucie system zrywa zaklęcie albo zaczyna nową formułę, gdy
  słowo pasuje do jej początku. Tak każe strona.
- Słowa o tej samej nazwie (Cięcie, Trzaśnięcie, Wygaszenie, Ściana) zostają pod nazwą ze strony, a na liście rozróżnia je
  grupa obok nazwy.
- Zwykłe zaklęcie bez formuły zostaje, bo mają je starsze światy.
- Magiczne Gesty to reakcja na liście. Kliknięte przed Inkantacją chronią Koncentrację i dodają Kości Gestów; przepadają
  z nową turą.
- „Eksperyment” z karty Roll20 to zdolność Magia Eksperymentalna Wolnych Magów (poziom 3). Osobnego przycisku nie ma.

## Zwierzęcy Towarzysze

- Towarzysz nie ma własnego miejsca w inicjatywie. Działa tylko przez Komendy w turze właściciela, a Komendy są
  przyciskami na liście akcji właściciela.
- Żetonem bestii rusza i rzuca za nią gracz, który jest jej właścicielem.
- Obrażenie z więzi zadaje przycisk „Zadaj”, nie system. Nie wraca ono do pierwszej strony.
- Koszt więzi gracz wpisuje ręcznie w PD.

## Obszary na mapie

- Obszar kładzie na mapie gracz, przyciskiem z karty czatu albo z karty postaci. Żetony w środku stają się celami.
- Efekt nakłada się przyciskiem „Nałóż”, także gdy ktoś wejdzie w obszar później. System liczy czas obszaru i sam go usuwa.
  Mina i Sztandar nie mają limitu czasu.
- Zaklęcie z obszarem działa na postacie w położonym obszarze, a nie na zaznaczone przed rzutem. Przy ustawieniu „System
  nakłada sam” dostają efekt zaraz po położeniu, a prawy klik na karcie go cofa. Wyjątkiem są zaklęcia z obrażeniami:
  zawsze czekają na „Nałóż”.
- Minę widzą wszyscy.
- Rozmiary: Oliwa 3 × 3 pola, Pył 5 × 5, Petarda 5 × 5 w trzech strefach.
- Rozmiary Arkanów, których tekst strony nie podaje albo podaje inaczej niż obrazek: Sfera i Kontrolowana Sfera 1 metr od
  środka (3 × 3 pola). Stożek 2 metry i 2 metry więcej za Wzmocnienie, z układem pól z obrazka. Cięcie to punkt zaczepienia
  i jedno pole po obu jego stronach, a punktem nie musi być mag.

## Bestie

- Gdy liczby bestii na stronie nie zgadzają się z zasadami, nie poprawiamy ich sami. Pytanie idzie do autora.
- Limity Akcji i Reakcji bestii wpisuje MG. Pomysł, żeby rosły z Intuicją, czeka, aż autor opisze to w podręczniku.
- **Okrzyk bestii ma tyle kości, ile jej Atak:** Siła, Zręczność i poprawka Ataku wpisana przez MG. Atrybut i umiejętność
  z okrzyku się nie liczą. Tak rozumiemy Rozpraszający Krzyk Gryfa („test sporny Ataku przeciw Hartowi”). Koszt, Zaliczenia,
  obrona Hartem i „Nałóż” działają jak u postaci.
- Podstawowe okrzyki dodaje bestii MG: przyciskiem „+” w ramce „Okrzyki” albo przeciągając je z kompendium. Na początku
  bestia ich nie ma.
- Karta każdej bestii ma jeden przycisk „Brudne Sztuczki”. Zabiera Reakcję i pyta o efekt, który dostanie następny atak bestii.
- Rozpraszający Krzyk Gryfa sam rzuca test sporny z wszystkimi wskazanymi celami. Skowyt Wilka Alfy zostaje bez rzutu.
