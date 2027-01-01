# Tales of Eleora w Foundry: postępy dla testerów

## W skrócie

System do gry w Foundry VTT v14. Zawiera kartę postaci wzorowaną na Roll20, kreator postaci, rzuty z oknem modyfikatorów
i walkę, w której obronę i obrażenia załatwia się przyciskami w czacie. Treść ze strony zasad (archetypy, atuty, magia,
ekwipunek, bestie) jest w kompendiach.

Co zmieniło się w kolejnych wersjach: https://github.com/Ilinar/tales-of-eleora/releases

„Sprawdzone automatem” znaczy, że program klikał to w prawdziwym Foundry jako MG i gracz. Automat nie zastąpi sesji:
nie sprawdza przeciągania myszą, odczuć z gry ani zdolności opisanych tylko dopiskiem „W Foundry: …”. Zgłaszajcie
wszystko, co działa inaczej niż przy stole. Czego automat jeszcze nie sprawdził, mówi osobna część przy końcu.

## Instalacja

Instaluje tylko MG, w Foundry v14 (v13 obsługiwała tylko wersja 0.2.1):
1. Na ekranie startowym Foundry otwórz **Systemy gry** i kliknij **Zainstaluj system**.
2. Na dole okna, w polu **Adres URL manifestu**, wklej
   `https://github.com/Ilinar/tales-of-eleora/releases/latest/download/system.json`
3. Kliknij **Zainstaluj**.
4. Treść zasad (atuty, archetypy i typy, plemiona i stany, ekwipunek, receptury, okrzyki, bestiariusz) jest w osobnym
   module. Na ekranie startowym otwórz zakładkę z modułami (po angielsku „Add-on Modules”) i kliknij instalację
   modułu („Install Module”). W polu **Adres URL manifestu** wklej
   `https://github.com/Ilinar/tales-of-eleora/releases/latest/download/module.json`
5. Utwórz nowy świat z systemem **Tales of Eleora**, wejdź do niego, otwórz zarządzanie modułami („Manage Modules”)
   i włącz **Tales of Eleora: Podręcznik**. Bez tego modułu nie ma kompendiów z treścią, a Foundry pokazuje MG
   ostrzeżenie. W świecie z wcześniejszej wersji też trzeba go włączyć.

Gracze niczego nie instalują. Gdy wyjdzie nowa wersja, Foundry pokaże ją jako aktualizację systemu i modułu.

## Co już jest

### Karta postaci
- Zakładki jak na Roll20: **Postać, Bitwa, Archetyp, Ekwipunek, Doświadczenie**, a do tego „Wszystko” (cała karta
  na jednej stronie).
- 7 atrybutów i 25 umiejętności (z Obrządkami pod Charyzmą). Do każdej umiejętności można dopisać nazwane premie
  sytuacyjne, np. „+1 w górach”.
- Karta sama liczy Zdrowie, Zatrucie, Obronę, Zasłonę, Parowanie, Unik, Pancerz, Odporność, Prędkość, Ciężar, Splendor,
  Heroizm i poziom z PD. Wzory pochodzą z karty Roll20.
- **Ciężar:** udźwig to Siła (plus poprawka w polu obok i atuty). Przekroczenie jest tylko podświetlone. Atut może
  zmniejszyć ciężar wyposażenia.
- **Dodawanie z listy:** „+” przy broni, pancerzu, tarczy, przedmiotach, cechach, recepturach, okrzykach i zaklęciach
  otwiera listę z kompendium, tak jak przy plemieniu. Długą listę zawęża pole „Szukaj”. Gdy nie ma tego, czego szukacie,
  „Stwórz własny wpis” tworzy pusty. Jeśli lista byłaby pusta (tak jest na razie z zaklęciami), pusty wpis powstaje od razu.
  Przeciąganie z kompendiów nadal działa. (Nowość w wersji 0.9.0, sprawdzona automatem w Foundry.)
- Broń, pancerz i tarczę zakłada się przełącznikiem. Pancerz ma typ: lekki,
  średni albo ciężki. Założone pancerze się sumują, a które wolno nosić razem, pilnuje gracz.
- Sekcja „Specjalne Rzuty” mieści nietypowe rzuty postaci.
- Długą zakładkę przewija się w dół, a nagłówek z zakładkami zostaje na górze. W widoku „Wszystko” przewija się
  cała karta, a u góry zostaje sam pasek zakładek.
- Opis postaci, bestii i przedmiotu widać jako zwykły tekst. Ołówek w rogu otwiera edycję, a przycisk
  „Zapisz opis” pod tekstem (albo dyskietka w pasku) zapisuje ją i zamyka. Okno przedmiotu i zaklęcia można przewijać.
- Zakładka **Ekwipunek** pokazuje miejsca na rzeczy: 3 na uzbrojenie i 3 na przedmioty użytkowe. Każda rzecz ponad limit daje
  +1 Ciężaru i stoi na czerwonej liście „Ponad limit”. Plecak, Pas Stalomiota i Pas Alchemika mają własne ramki. Rzeczy
  przeciąga się myszą między ramkami, a Schowek nie ma Ciężaru ani limitu.
- BN-i używają tej samej karty.
- Zakładka **Ustawienia**: stałe kary i premie tej postaci, np. przeszkoda −3, ciemność −2, druga broń, flanka, kości
  ze stanów. Po zmianie okna rzutów od razu podpowiadają nową wartość, a przy polu widać, ile jest w zasadach. Przycisk
  na dole przywraca wszystkie wartości z zasad. Bestie liczą się zawsze według zasad.
- Okno testu Percepcji ma pozycję „Ciemność” do zaznaczenia, gdy szukany cel jest w ciemności.

### Rzuty
- Kliknięcie umiejętności albo atrybutu otwiera **okno testu**. Widać w nim, z czego składa się pula: atrybut,
  umiejętność, premie, modyfikatory i stany. Każdą pozycję można odznaczyć albo zmienić. Ustawiacie tam też Trudność,
  Wsparcie i dodatkowe kości.
- **Shift + klik** rzuca od razu, bez okna.
- Test samego atrybutu rzuca podwójną pulą.
- Wynik w czacie pokazuje kości, sukcesy, Przebicie oraz krytyczny sukces albo porażkę.
- **Kość Heroizmu:** kliknijcie rzut na czacie prawym przyciskiem i wybierzcie **„Użyj Kości Heroizmu”**. Dodaje
  sukcesy równe Woli i zabiera 1 Heroizm. Przycisku pod wynikiem już nie ma.
- **Test sporny poza walką:** zaznaczcie cel (T) i kliknijcie umiejętność. W oknie testu pojawi się „Test sporny z: …”
  i wybór, czym rzuca przeciwnik (domyślnie tą samą umiejętnością). Właściciel celu dostaje pod wynikiem przycisk
  **„Odpowiedz”**, a karta pokazuje zwycięzcę. Remis wygrywa ten, kto zaczął test (ale 0 : 0 nie). Żeby rzucić
  zwykły test mimo zaznaczonego celu, odznaczcie pole sporu albo użyjcie Shift + klik.
- **Obrona przed testem umiejętności** (sprawdzona automatem): gdy ktoś rzuca na cel np.
  Alchemią, cel ma obok „Odpowiedz” także przyciski **„Obrona”, „Unik”, „Parowanie”** i **„Bez obrony”**, jak przy
  ataku. Unik i Parowanie zabierają Reakcję. Karta pokazuje, kto wygrał, ale nie liczy obrażeń. Przy okrzykach tych
  przycisków nie ma, bo tam cel odpowiada Hartem.
- **Test sporny z dwóch gotowych rzutów** (sprawdzony automatem): kliknijcie prawym
  przyciskiem pierwszy test na czacie i wybierzcie **„Rozpocznij test sporny”**, a potem prawym przyciskiem test
  przeciwnika i **„Broń się tym testem”**. Wynik pokaże karta pierwszego testu. Tak samo można połączyć atak z rzutem
  Obrony, Uniku albo Parowania z karty postaci: karta ataku policzy wtedy trafienie i obrażenia. Połączyć rzuty może MG
  albo właściciel jednej z dwóch postaci. **„Przerwij test sporny”** cofa pierwszy krok.
  Menu działa w otwartej zakładce czatu. Za bestie rzucajcie z karty otwartej z żetonu. Gdy MG połączy swój ukryty rzut
  z jawnym, jego sukcesy staną się widoczne. Przy ustawieniu, w którym system sam nakłada efekty, zaklęcie lub okrzyk
  działa na zaznaczony cel od razu po rzucie, więc późniejsze połączenie z rzutem tego celu efektu nie cofnie.
- **Wspieranie:** pod wynikiem testu jest przycisk **„Wesprzyj”**. Pomocnik zaznacza swój token (albo ma przypisaną
  postać) i klika. Rzuca tą samą umiejętnością, a każdy jego sukces dorzuca 1 kość do testu. Krytyczna porażka
  pomocnika oznacza porażkę całego testu. Domyślnie może pomóc jedna osoba, MG zmienia to w ustawieniach.

### Walka
1. Zaznaczacie cel (klawisz T na tokenie) i klikacie broń na zakładce Bitwa.
2. W oknie ataku zaznaczacie okoliczności: flanka, dystans, płaz, druga broń, broń improwizowana i tak dalej.
3. Pod wynikiem ataku właściciel celu (gracz albo MG) dostaje przyciski **Obrona, Unik, Parowanie, Bez obrony**.
4. Po obronie w tej samej wiadomości widać trafienie albo chybienie, Przebicie, obrażenia z rozpisaniem (np. „5 − 2 Pancerz”)
   i miejsce trafienia.
5. Przycisk **„Zadaj obrażenia”** wpisuje obrażenia na kartę celu. Jeśli broń to wywołuje, pojawia się też
   „Nałóż Oszołomienie” albo „Nałóż Krwawienie”.

Pozostałe zasady walki:
- Gdy licznik Zatrucia jest pełny, każdy kolejny punkt zadaje 1 obrażenie Fizyczne, którego Pancerz nie zmniejsza.
  Działa przy ataku i przy wpisaniu na karcie liczby ponad limit (np. po wypiciu mikstury).
- Obrażenia Fizyczne zmniejsza Pancerz, a Obuchowe Odporność. Broń Kolna i Palna przebija pancerz. Obuchowe zadane
  Oszołomionemu liczą się jako Fizyczne.
- Gdy Zdrowie spadnie do 0, postać dostaje stan Nieprzytomność, a w czacie pojawia się wpis. Jeśli powodem były same
  obrażenia Obuchowe, nic więcej się nie dzieje.
- **Umieranie i tabela ran:** gdy do 0 Zdrowia doprowadziły obrażenia Fizyczne, postać krwawi i umiera. Takie Krwawienie
  nie mija po 3 turach: trwa, dopóki ktoś go nie zdejmie (np. po udanym teście Medycyny) albo nie uleczy postaci
  powyżej 0. Wtedy w czacie pojawia się **karta rany**: część ciała z rzutu przy ataku, wiersz tabeli z najniższego
  Zdrowia, nazwa rany i skutek. MG może przesunąć wiersz strzałkami. Wiersz 6 (−6 Zdrowia i niżej) to Śmierć, ale
  przy włączonej tabeli ran system sam nikogo nie oznacza jako martwego: robi to MG przyciskiem „Oznacz jako martwą” na
  karcie rany. Zdrowie liczy się dalej także poniżej −6, a leczenie podnosi je od tej liczby.
  MG ma też na zakładce Bitwa przycisk „Tabela ran”, który sprawdza ranę od razu.
- Akcje (2) i Reakcja (1) są widoczne na karcie i w trackerze walki. Lewy klik na liczbie odejmuje, prawy dodaje. Wracają same na początku tury. System tylko
  podświetla przekroczenie limitu, niczego nie blokuje.
- Na karcie są przyciski Przygotowanie, Zasłona, Celowanie, Odpoczynek i Nowa tura.
- Krwawienie i Podpalenie zadają obrażenia na koniec tury.
- **Krwawienie ma poziom i czas.** Każde nałożone Krwawienie to osobny wpis w ramce „Efekty czasowe” (zakładka Bitwa,
  u bestii też). Plusy i minusy zmieniają jego poziom i liczbę tur, kosz je usuwa, a kropla w nagłówku ramki dodaje nowe.
  Pod wpisami widać trudność tamowania. W zaklęciu, okrzyku, recepturze, atucie i zdolności można wpisać, jaki poziom
  ma nakładane Krwawienie i ile tur trwa. Krwawienie z broni trwa 3 tury.
- Obronę można też rzucić prosto z karty, bez ataku: kostka przy Obronie, Uniku i Parowaniu na zakładce Bitwa albo
  kliknięcie wartości Obrony w nagłówku. To zwykły rzut w czacie, nie podpina się pod żaden atak. Unik i Parowanie
  zużywają Reakcję.

Inicjatywa i początek walki:
- Rzut na Inicjatywę (kostka przy Inicjatywie na zakładce Bitwa albo z trackera) to suma tylu k6, ile wynosi Intuicja,
  plus bonus z karty. Remis rozstrzyga w trackerze wyższa Intuicja, potem Zręczność, a na końcu los.
- **Zasada domowa „Zaskoczenie na początku walki”** (ustawienie świata, domyślnie wyłączone): po kliknięciu „Rozpocznij
  walkę” wszyscy uczestnicy dostają stan Zaskoczenie i tracą go na początku swojej pierwszej tury. Zaskoczenie nałożone
  ręcznie zostaje na miejscu. Przy wyłączonym ustawieniu start walki nikogo nie zaskakuje.
- **Tura Zaskoczenia:** MG włącza ją ikoną błyskawicy w trackerze przed startem walki i znacznikiem przy uczestniku
  oznacza tych, którzy byli nieprzygotowani. Runda 1 jest wtedy Turą Zaskoczenia: przygotowani mają 1 Akcję
  i 1 Reakcję, nieprzygotowani nic nie robią i są Zaskoczeni do swojej tury w rundzie 2. Działa tak samo
  przy włączonej i wyłączonej zasadzie domowej.

**Ustawienia świata (dla MG):** Obrona jako rzut sporny (domyślnie, jak na Roll20) albo jako stały próg.
Inicjatywa według podręcznika (domyślnie) albo jak w Roll20, czyli z remisami rozstrzyganymi przez części dziesiętne wyniku.
Krytyczny sukces można włączyć lub wyłączyć, tak samo obrażenia ze stanów na koniec tury. „Limit wspierających”
(domyślnie 1). „Tabela ran” (domyślnie włączona); wyłączona to wariant dla początkujących, w którym postać spadająca
do 0 od obrażeń Fizycznych od razu ginie.

### Archetypy, plemię i stan (sprawdzone automatem)
- Nowe kompendia **Archetypy i Typy** (11 archetypów, 56 typów, w folderach według archetypu) oraz **Plemiona i Stany**
  (9 plemion, Kmieć, Mieszczanin, Szlachta). Tekst pochodzi z aktualnej strony zasad.
- Na kartę przeciąga się **typ**: jego archetyp dochodzi sam. Zakładka Archetyp pokazuje obok siebie poziomy archetypu
  i typu. Osiągnięte są wyraźne, następny przygaszony, a dalsze schowane pod „Dalsze poziomy”. Kliknięcie poziomu
  rozwija opis, a dymek wysyła go na czat.
- Poziom typu i archetypu jest wspólny i zmienia się w nagłówku bloku. Mazari mają wybór drogi: poziomy „Droga Mazari”
  zamieniają się w zdolności wybranej drogi.
- **Plemię i stan wybiera się z listy:** kliknijcie „Wybierz plemię” albo „Wybierz stan” na zakładce Postać. Ikona listy
  przy wybranym wpisie pozwala go zmienić. Przeciąganie z kompendium też działa.
- Drugi typ tego samego archetypu albo drugie plemię lub stan przeciągnięte na kartę: system pyta, czy zastąpić stary.
  Po zamianie albo usunięciu plemienia i stanu znikają ich premie i umiejętności startowe, jeśli nikt ich nie rozwinął.
- Po dodaniu **plemienia** postać od razu dostaje umiejętności startowe (podnoszą się tylko niższe), cechy plemienne, przedmioty
  i premie plemienia jako nazwane premie do zaznaczenia w oknie testu (np. „Dzieci Morza: sterowanie statkiem”).
- Po dodaniu **stanu** system proponuje umiejętności startowe (jedną wybiera gracz), startowy ekwipunek z kompendiów
  i sakiewkę. Szlachta dostaje też za 0 PD Czytanie i Pisanie oraz Specjalizację w wybranej broni, a Mieszczanin wybrane
  Rzemiosło z jego umiejętnością. W trakcie tworzenia postaci zmiana stanu zabiera ekwipunek i sakiewkę poprzedniego. Później zostają, chyba że zaznaczycie to pole w oknie. Splendor wynika z ubioru,
  Pieczęci Gildii i Sygnetu Rodowego.
- **Wydane PD liczą się same** z tego, co jest na karcie: atrybuty, umiejętności, atuty i cechy, archetypy, poziomy typów
  i stan. Każdą grupę na zakładce Doświadczenie można rozwinąć. Umiejętności startowe z plemienia i stanu są darmowe.
- **Ręczne poprawki** obok zmieniają tylko liczbę wydanych PD, np. „trening z mistrzem” −20. Tak samo wpisuje się na razie
  naukę słów magii i atuty, które zmieniają koszt rozwoju.
- Cechy negatywne same dodają PD, łącznie najwyżej tyle, ile pozwala limit (na start 50). Atut, który MG daje postaci
  za darmo, powinien mieć wpisany koszt 0. Nowa postać ma 200 PD na start. Karta nie blokuje wydania większej liczby PD.
- **Archetyp i typ zawierają zdolności.** Każda zdolność z osiągniętego poziomu jest na postaci osobnym przedmiotem
  z opisem i efektami. Na zakładce Archetyp nadal widać ją przy jej poziomie; ołówek otwiera ją do edycji, a przełącznik
  wyłącza jej efekty. Gdy poziom spadnie, zdolność znika z karty, a zmiany zostają w archetypie. Usunięcie archetypu albo
  typu usuwa też jego zdolności.
- **Własny archetyp bez kompendium.** Przycisk „Dodaj archetyp” na zakładce Archetyp otwiera listę typów, a „Stwórz własny wpis”
  w tym oknie tworzy nowy archetyp. „+” przy „brak typu” dodaje typ, a „+” nad kolumną otwiera pierwszy pusty poziom,
  w którym wpisuje się nazwę, opis i efekty zdolności.
- Z gotowych zdolności efekty ma na razie Pewne Parowanie Wojownika. Pozostałe to same opisy.
- **Ustawienie świata „Koszt poziomu Typu”:** 10 × nowy poziom (podręcznik) albo 5 × nowy poziom (wariant).

### Reszta starej karty z Roll20 (sprawdzone automatem)
Wszystko, co miała karta Roll20, jest już w Foundry. Zaklęcia, receptury i okrzyki są na zakładce Bitwa.
Przycisk **+** w ramce pozwala wybrać je z listy albo stworzyć własne.
- **Magia:** ramka Magia pokazuje Moc i Koncentrację. W „Ustawieniach magii” wybiera się atrybut magii, umiejętność
  (Arkana, Obrządki, Empatia, Występy, Alchemia), dodatkowe atrybuty, bonusy Mocy i Koncentracji, Kości Gestów i adnotacje.
  Zaklęcie ma typ magii (grupuje listę, np. Arkana), Poziom, Trudność, Wzmocnienia i modyfikator. Rzut otwiera okno
  testu: pole Wzmocnień przelicza Trudność (Trudność + Poziom × Wzmocnienia). Każda Inkantacja zabiera Akcję
  i 1 Koncentracji, a „Zamknięcie formuły” przywraca Koncentrację. **Magiczne Gesty** to reakcja na liście reakcji
  (zakładka Bitwa, widać ją u Maga od poziomu 1 albo gdy są ustawione Kości Gestów): kliknięta przed Inkantacją
  zabiera Reakcję, a najbliższa Inkantacja nie zmniejsza Koncentracji i dostaje Kości Gestów. Drugie kliknięcie
  cofa reakcję. W oknie zostało pole **Zachowaj Koncentrację** do ręcznego pominięcia. Eksperyment z Roll20 to zdolność
  Magia Eksperymentalna Wolnych Magów (poziom 3). Kompendium „Zaklęcia” jest na razie puste.
- **Alchemia:** Poziom Alchemii (Intelekt + Alchemia + modyfikator) i lista receptur według rodzaju, z polem Ilość.
  Kompendium „Receptury alchemiczne”: 108 receptur ze starej karty w folderach (Mikstury, Maści, Oliwy, Pyły,
  Trucizny, Petardy).
- **Okrzyki:** rzut liczy Zaliczenia (jedno za każde 3 sukcesy) i doliczy sukcesy automatyczne. Okrzyki „przeciw Hartowi” (Obelga,
  Groźba…) z zaznaczonym celem są testem spornym, a cel odpowiada Hartem. Kompendium „Okrzyki”: 20 okrzyków.
- **Hart, Zwinność, Odskok, Bieg:** w ramce Obrona i Akcje, z rzutami. Hart = Intelekt + Wola + Splendor, Zwinność =
  Siła + Zręczność, Odskok = Zwinność (zabiera Reakcję), Bieg = Krzepa + Bieganie + modyfikator Biegu. Hart i Zwinność
  można też wybrać jako test przeciwnika w teście spornym.
- **Obrona warunkowa** (Ustawienia Obrony) i **specjalne właściwości ataku** (Szczegóły w ramce Ataki): nazwane
  dodatkowe kości do zaznaczenia w oknie obrony albo ataku. Opis Obrony pojawia się na karcie obrony w czacie.
  Każdy rzut wypisuje na karcie czatu wszystkie zaznaczone w oknie warunki (linia „Warunki”), także bonusy
  umiejętności i atuty, które nie działają zawsze.
- Brawura w ramce Heroizm, notatki schowka na zakładce Ekwipunek. „Resetowanie modyfikatorów” zeruje teraz, jak na
  Roll20, także modyfikatory Obrony, Zasłony, Parowania, Uniku, Pancerza, Odporności, Ataku, Celowania, Hartu,
  Zwinności, Odskoku, Mocy i Koncentracji.

### Lista akcji i reakcji (sprawdzone automatem)
Na zakładce Bitwa jest sekcja **Akcje i reakcje** w trzech kolumnach: Akcje, Reakcje, Darmowe. Lista bierze się z tego,
co postać ma teraz: zdolności z archetypów i typów do osiągniętego poziomu (np. „Niosący Pył”, Cień poziom 4), reakcje
z atutów (Dowódca: „Okrzyk jako reakcja”), reakcje broni (Potężny Atak, Precyzja…), okrzyki, zaklęcia i Magiczne Gesty.
Dodanie broni, atutu albo awans od razu zmienia listę. Przy nazwie jest źródło, opis w podpowiedzi, a filtr w nagłówku
zawęża listę do jednego źródła. Zwinięta grupa **Podstawowe akcje i reakcje** to akcje z zasad (Ruch, Atak,
Przygotowanie, Zasłona, Celowanie, Atak Okazyjny, Unik, Dobycie, Wyzwolenie…, kompendium „Akcje i reakcje”).
- Kliknięcie zużywa Akcję albo Reakcję i pokazuje opis w czacie. Zdolność „akcja lub reakcja” pyta, co wydać.
- Zdolności ataku (np. „Jedno Kłucie”, Atak Okazyjny) otwierają okno ataku; przy kilku broniach okno pyta o broń.
  Atak Okazyjny zużywa Reakcję, nie Akcję.
- Przygotowanie, Zasłona, Celowanie, Unik, Parowanie, Odskok i Bieg z listy działają jak dotychczasowe przyciski.
- Wyzwolenie ma obok nazwy trzy przyciski: **Hart** (efekty na umysł), **Zwinność** (Unieruchomienie) i **Percepcja**
  (Iluzja). Każdy rzuca test i zużywa Reakcję. Klik w samą nazwę pokazuje opis w czacie.
- Shift+klik: bez okien (Akcja, pierwsza broń w ręku).

### Bronie (poprawki z 17 grudnia, sprawdzone automatem)
- **Broń w ręku:** w Ekwipunku przy broni jest przycisk „Dobądź”, a przy trzymanej „W ręku”. Ramka Ataki na
  zakładce Bitwa, reakcje broni na liście i wybór broni przy ataku z listy biorą tylko broń w ręku. Nowa broń
  i broń na starych postaciach jest w ręku.
- **Kolna i Palna** przebijały Pancerz już wcześniej, ale karta nie pokazywała tego wprost. Teraz rozbicie obrażeń
  wygląda tak: „(5 − 2 Pancerz, przebicie 1)”.
- **Precyzja** (reakcja broni, np. Szabla, Kusza): zabiera Reakcję, dodaje 1 Celowanie na wybranym przeciwniku,
  a następny atak na niego omija 1 punkt Pancerza więcej (widać w ramce Celowanie). **Potężny Atak**: zabiera
  Reakcję, a następny atak w tej turze zadaje +połowę Siły (w górę); pole w ramce Ataki. Oba widać w oknie ataku.
  **Więcej kości z Precyzji** (sprawdzone automatem): na zakładce Ustawienia jest pole
  „Precyzja, kości za użycie”. Pierwsza kość to zwykłe Celowanie (najwyżej +3), następne dochodzą ponad ten limit.
- **Działanie broni da się zmieniać:** w oknie broni są pola Próg stanu, Poziomy stanu (np. 3 Krwawienia z Siecznej),
  Dodatkowe przebicie i Obrażenia za przebicie (każdy punkt przebicia ponad Pancerz celu dodaje obrażenia; domyślnie 0).
  Atut może robić to samo efektem „Działanie broni”. Przycisk w czacie pokazuje wtedy np. „Nałóż: Krwawienie (3)”.
- **Okno ataku:** druga broń −3 (ciężka), −2 (lekka), −1 (Krótka); dystans liczy się sam z pozycji żetonów (−1 za
  każde pełne 20 m), a bez żetonów zostaje pole do zaznaczenia; Uniwersalna (atak jako broń Ciężka albo Lekka)
  i Krótka (test Walki Wręcz) do zaznaczenia; broń improwizowana liczy ataki i po 3. pisze w czacie, że się rozpada.

### Atuty
Cechy i zdolności to przedmioty, które przeciąga się na kartę (zakładka Postać, sekcja Cechy i zdolności). Atut może
mieć **efekty**, które działają same:
- kości do ataku, obrony albo testów (stałe albo do zaznaczenia w oknie rzutu, gdy zależą od sytuacji);
- premie do Pancerza, Odporności, Zdrowia, Obrony i innych wartości na karcie;
- więcej Akcji lub Reakcji na turę;
- zmiana typu zadawanych obrażeń (Tatuaż Skorpiona: ataki bez broni zadają Fizyczne);
- mniej otrzymanych obrażeń danego typu;
- nowa reakcja jako przycisk na zakładce Bitwa (Dowódca), który zużywa Reakcję i pisze w czacie.

Atut z efektami ma na karcie przełącznik, który wyłącza go bez usuwania. Efekty edytuje się w oknie atutu.

### Nowe przykładowe atuty i efekty poziomów (część sprawdzona automatem)
Automat sprawdził Argument Siły, Siłę Argumentu, Zręcznego Pięściarza, Charyzmatyczny Występ, Pięściarza, Słabą Głowę
i Pewne Parowanie Wojownika. Pozostałe sprawdźcie przy stole.
- W kompendium atutów jest 17 nowych pozycji, m.in. Wytrzymały, Żołnierski Krok, Strachliwy, Słaba Głowa,
  Przedsiębiorczy, Skory do bitki, Samotny Wilk, Prowokacja, Pięściarz, Nożownik, Zręczny Pięściarz. Premie zależne
  od sytuacji (np. „w Szale”, „przeciw Unieruchomionemu”) pojawiają się w oknie rzutu do zaznaczenia.
- **Argument Siły** i **Siła Argumentu**: w oknie testu Zastraszania albo Perswazji pozycja z tyloma kośćmi, ile
  postać ma Siły albo Intelektu.
- **Zręczny Pięściarz** i **Charyzmatyczny Występ**: w oknie rzutu pozycja „Zręczność zamiast Siły” (albo „Charyzma
  zamiast Intuicji”), która zmienia liczbę kości.
- **Pięściarz** (ataki bez broni) i **Nożownik**: +1 obrażenie, widoczne w rozbiciu obrażeń na karcie w czacie.
- **Słaba Głowa**: +1 otrzymane obrażenie Obuchowe, gdy cokolwiek przejdzie przez Odporność.
- Zdolności i plemiona też mogą mieć efekty. Na razie mają je **Wojownik** (Pewne Parowanie na poziomach 4 i 8: po +1 do
  Parowania i Zasłony) i **Smołycze** (+1 Wytrzymałości). Postać, która ma już Wojownika albo Smołyczy, dostanie te premie
  po ponownym przeciągnięciu archetypu albo plemienia z kompendium. Kto wpisał je wcześniej ręcznie w bonusach, niech je
  usunie, żeby nie liczyły się dwa razy.

### Atuty (sprawdzone automatem w Foundry)
Kompendium **Atuty** ma wszystkie atuty ze strony zasad, w folderach: Cechy pozytywne, Cechy plemienne, Cechy
negatywne, Zdolności ogólne, Zdolności bojowe, Zdolności magiczne i Szkoły Fechtunku. Atut z wariantami (Tatuaż Mazari,
Kalectwo, Dotknięty Mgłą, Sprawność Bojowa…) to kilka osobnych atutów, po jednym na wariant, i jeden pusty atut grupy,
np. „Kalectwo”. Co działa w danym atucie, mówi zdanie „W Foundry: …” na końcu jego opisu; „system tego nie liczy”
znaczy, że pilnuje gracz albo MG.

**Pusty atut (do sprawdzenia):** przeciągnij „Sprawność Bojowa” z kompendium na postać. Okno pokazuje warianty,
a po wyborze na karcie jest wybrany wariant z działaniem; zamknięcie okna nic nie dodaje. Sprawdź „Wpisz własny”
(np. „Lęk” → „Lęk przed pająkami”), „Stado” i „Lęk” (warianty bez dwukropka w nazwie) oraz atut z pytaniem do nazwy:
„Specjalizacja w Pancerzu” pyta o rodzaj i daje „Specjalizacja w Pancerzu (lekki)”. W kreatorze i pod „+” na karcie
każda grupa ma jedną pozycję z zakresem kosztu (Kalectwo: „+10–50 PD”), a wariant przeciągnięty prosto z kompendium
wchodzi bez pytania. W kompendium pusty atut i warianty leżą we wspólnym podfolderze.

**Przygotowanie komputera do testów:** `git pull`, `npm run build-packs`, `npm run deploy`, w świecie włączony moduł
z treścią zasad. Folder „Zdolności użytkowe” nazywa się teraz „Zdolności ogólne” (także sekcja na karcie postaci):
sprawdź, czy stare atuty w świecie nadal są w tej sekcji. Charyzmatyczna Obrona: po Zasłonie czat dopisuje, że obrona
może policzyć Charyzmę, a w oknie obrony pozycja jest zaznaczona tylko wtedy, gdy Charyzma daje więcej niż premia tarczy (bez tarczy: niż podstawowe 1).

**Przed testami:** kto ma postać z plemieniem Leorianie albo z atutem Miecznik sprzed tych zmian, niech usunie je
z karty i przeciągnie jeszcze raz z kompendium. Stara kopia Leorian nie ma limitu Kości Brawury, a stary Miecznik
tylko ogłasza Zamach w czacie.

**Co sprawdzić najpierw** (przykłady):
- Kości Brawury: postać Leorianina z kreatora zaczyna z 3 kośćmi; „Nowy tydzień” ustawia dokładnie 3, a „+1” nie
  przekracza limitu; Kość Brawury wydana na karcie testu jest podpisana „Kości Brawury”.
- Odpoczynek: zamknięcie okna testu Krzepy nic nie zmienia; dopiero rzut kasuje Obuchowe i odnawia Brawurę i Łzy.
- Zamach z Miecza Dwuręcznego i Młyn: zaznacz dwa żetony, rzuć raz i obroń się osobno każdym celem.
- Mutacje: Dotknięty Mgłą: Olbrzym i Łuski na jednej postaci (Zdrowie −8, Splendor −2, Siła +1, Obrona −1);
  broń Szczypce z kompendium Broń zadaje obrażenia równe Sile.
- Kalectwo: Zapadnięte Płuco odejmuje 2 kości w teście Siły i w ataku bronią ciężką.
- Ślad po Stryczku: okno rzutu Hartu i Zwinności ma pozycję +2 kości.

Najważniejsze mechanizmy:
- **Darmowe działania**: lista akcji na zakładce Bitwa ma grupę „Darmowe” (np. darmowy atak albo Celowanie z atutu),
  która nie zużywa Akcji ani Reakcji.
- **Nowe pozycje w oknie rzutu**: premia „za każde…” z polem na liczbę (np. Kontra: za każde Przebicie w Parowaniu), premia równa atrybutowi,
  inna umiejętność albo inny atrybut zamiast zwykłego (także w Uniku i Parowaniu), łatwiejszy test, kara dla
  przeciwnika w teście spornym z Hartem.
- **Stan po trafieniu z atutu**: karta ataku w czacie pokazuje przycisk „Nałóż: …” (np. Krwawienie).
- **Celowanie**: Celność pozwala na 4 poziomy, atuty dają kości przy ataku na Oznaczony cel albo obrażenia za zużyte
  Celowanie.
- **Pole sytuacji na karcie postaci**: przy niektórych atutach (np. Niewrażliwy Szał: „w Szale”) jest pole do
  zaznaczenia. Zaznaczone włącza premię atutu.
- **Kości Heroizmu na sesję** (Szczęściarz): osobny licznik na zakładce Bitwa i przycisk „Nowa sesja”.
- **Kości Brawury (Leorianie)**: licznik na zakładce Bitwa z limitem 3, przyciskami „+1” i „Nowy tydzień”. Kości wracają
  po Odpoczynku; wydaje się je jak Kość Heroizmu z menu prawego przycisku na karcie testu w czacie („Użyj Kości
  Brawury”). Brawurowe Popisy i Akty Brawury to przyciski w grupie „Darmowe”.
- **Łzy Svara (Beregowie)**: licznik „zostało / ile Łez w ekwipunku” na zakładce Bitwa. Warianty Łez (Łza Życia, Łza
  Wściekłości…) to przyciski w grupie „Darmowe”, które wydają Łzę. Łzy wracają co drugi Odpoczynek. Każdą Łzę można też
  wydać jak Kość Heroizmu, ponad limit Woli: prawy klik na karcie testu w czacie, „Wydaj Łzę Svara”. Łza Szczęścia to
  pozycja w oknie testu: zaznaczona przed rzutem wydaje Łzę i dodaje Wola + 1 sukcesów (liczą się też do Przebić).
- **Ataki na kilka celów**: reakcja broni Zamach (Miecz Dwuręczny, Miecznik, Mam Was!) przygotowuje następny atak
  na 2 cele, a Długie Cięcie na 3. Zaznacz żetony celów: jeden rzut, karta ataku pokazuje wynik i obronę dla każdego
  celu. Kości z Celowania pierwszego celu liczą się tylko wobec niego: przy pozostałych celach karta pomija je i pisze,
  ile sukcesów zostało. Młyn atakuje 2 cele. Okno ataku ostrzega, gdy zaznaczysz więcej celów, niż atak obejmuje.
- **Mutacje (Dotknięty Mgłą) i kalectwa**: każda mutacja i każde kalectwo to osobny atut. Karta sama odejmuje
  2 Zdrowia za poziom mutacji i 1 Splendor za każde 2 poziomy, a Odmieniony znosi utratę Zdrowia. Kły, Szczypce,
  Niedźwiedzia Łapa i Rogi to broń w kompendium Broń. Zamaszysty Atak i Macki atakują kilka
  zaznaczonych celów jednym rzutem. Kalectwa dają kary do testów i Ruchu.
- **Koszt rozwoju** (Delikatny): karta liczy wydane PD z dopłatą z atutu.
- **Pole „Skrypt” w oknie atutu**: lista gotowych działań dla atutów, których nie da się opisać efektami
  (Specjalizacja w Broni: Krótka, Wybicie, Rozpruwanie, Tysiąc Cięć).
- **Pamięć walki**: w walce prowadzonej w trackerze Foundry system pamięta pierwszy poziom Krwawienia albo Podpalenia
  (Zaszczytne Blizny) i trafienia w tej samej turze (Rozpruwanie, Tysiąc Cięć). Trafienie liczy się po kliknięciu
  „Zadaj obrażenia”. Z końcem walki pamięć znika.
- **Przygotowana zbroja i broń** (Rzemiosło: Garbarz, Płatnerz, Miecznik): premia działa raz, przy pierwszym trafieniu
  po zaznaczeniu pola przygotowania, także poza trackerem. Po tym trafieniu pole odznacza się samo. Karacena liczy się
  jako zbroja skórzana i stalowa.

### Efekty czasowe (zaklęcia, zdolności, mikstury)
- Zaklęcie, okrzyk, receptura, atut, zdolność i broń mają w arkuszu część **„Efekt nakładany na cel”**: nazwa, ile tur trwa,
  efekty (np. Obrona −4) i stany. Gdy siła efektu zależy od atrybutu, liczy się atrybut rzucającego.
- Po użyciu albo wysłaniu na czat pod kartą są przyciski: „Nałóż: <cel>” dla celów zaznaczonych przed rzutem, „Nałóż na
  siebie”, a bez zaznaczonych celów „Nałóż na zaznaczone cele”. Przy oblanym teście przycisków nie ma. Przy ataku
  i teście spornym cel dostaje przycisk dopiero po trafieniu albo wygranej.
- Cel ma wtedy osobny wpis w ramce **„Efekty czasowe”** (zakładka Bitwa, pod stanami; u bestii też). Widać tam, co robi
  efekt i ile tur zostało. Plus i minus zmieniają liczbę tur, a „+” w nagłówku dodaje efekt ręcznie.
- W walce tury odliczają się same. Pole **„Kończy się”** w „Efekcie nakładanym na cel” mówi, czyja tura liczy czas:
  - **na koniec tury celu** (domyślnie, poza okrzykami): liczy postać, która ma efekt;
  - **na początku następnej tury tego, kto użył** (domyślnie w okrzykach, bo okrzyk trwa do końca rundy): efekt znika,
    gdy zaczyna się tura tego, kto go użył. Okrzyk testera na wilku i Ilinarze znika z obu naraz, gdy znów przychodzi
    kolej testera;
  - **na koniec tury tego, kto użył** („do końca twojej tury”).
- Martwa postać zostaje w inicjatywie, więc jej tury dalej odliczają nałożone przez nią efekty. Gdy MG usunie ją
  z walki, jej efekty liczą tury celu. Na karcie przy efekcie widać np. „tury: 1 (do początku tury postaci Tester)”.
- Po ostatniej turze efekt znika, a w czacie pojawia się wiadomość. To samo zaklęcie rzucone drugi raz odnawia czas,
  a nie sumuje się.

**Efekt rośnie z wynikiem (wersja 0.10.0):**
- Przy każdym efekcie z liczbą i przy każdym stanie w części „Efekt nakładany na cel” jest pole **„rośnie z wynikiem”**.
  Bez zaznaczenia efekt działa raz, tak jak dotąd. Zaznaczony liczy się tyle razy, ile mówi wynik:
  - okrzyk: tyle razy, ile Zaliczeń (np. Obelga z Urazą i Atakiem −1: przy 7 sukcesach cel dostaje Urazę
    i Atak +2);
  - zaklęcie: tyle razy, ile Wzmocnień wybrano w oknie rzutu;
  - atak bronią albo zdolnością, która jest atakiem: raz za każde przebicie na tym celu. Pole „Za każde ile przebić”
    zmienia to np. na co drugie przebicie. Każdy cel ma przy przycisku swój efekt;
  - atut, zdolność i receptura bez rzutu: tyle razy, ile wpiszecie w polu „Ile razy” nad przyciskami „Nałóż”.
- Przy 0 Wzmocnień albo 0 przebić cel dostaje tylko część, która nie rośnie.
- Okrzyk przeciw Hartowi, który wygrał spór, ale dał mniej sukcesów niż jedno Zaliczenie, nakłada samą część stałą.
  Okrzyk bez testu spornego nadal wymaga co najmniej jednego Zaliczenia.
- Kość Heroizmu albo Wsparcie po rzucie od razu zwiększa efekt w czacie. Gdy słabszy był już nałożony, przycisk
  „Nałóż” znów działa i nowy efekt zastępuje stary. Krwawienie nie dochodzi wtedy drugi raz.
- Ustawienie „System nakłada sam” nie nakłada efektu, którego liczbę trzeba wpisać: czeka on na kliknięcie.

**Nowe w wersji 0.6.0, sprawdzone automatem:**
- **Efekt czasowy może dawać stany.** W oknie efektu wybierz z listy stan i jego poziom. Postać ma go, dopóki trwa efekt:
  stan znika po ostatniej turze, po usunięciu efektu i na czas jego wyłączenia.
- **Stan z zaklęcia, okrzyku, receptury, atutu i zdolności też znika razem z efektem.** Wcześniej zostawał na postaci.
  Sprawdźcie liczbę tur tam, gdzie wpisaliście już stan: zwykle jest to 1. Wpiszcie 0, jeśli stan ma trwać, dopóki ktoś
  go nie zdejmie. Krwawienie dalej ma własną liczbę tur.
- **Broń też może nakładać efekt i stan.** Pole „Od ilu obrażeń” mówi, ile obrażeń musi zadać atak; 0 oznacza każde
  trafienie. Przycisk pojawia się pod kartą ataku, gdy warunek jest spełniony.
- **Ustawienie świata „Nakładanie efektów i stanów”.** Domyślnie system tylko podpowiada przyciskiem, a nakłada gracz
  albo MG. Można włączyć, żeby system nakładał sam na cele zaznaczone przed rzutem. Nałożonego efektu nie cofa, np. gdy
  obrońca użyje potem Kości Heroizmu: wtedy usuńcie go z karty.

### Stany
20 stanów z karty Roll20 (Krwawienie, Oszołomienie, Zmęczenie, Inspiracja, Powalenie…), do tego znacznik „Martwy”.
Stan nakłada się z menu tokena (prawy klik na tokenie, potem ikona stanu). **Lewy klik** na ikonie dodaje poziom,
**prawy** go odejmuje. Kary ze stanów same wchodzą do rzutów. Inspiracja i Osłabienie zużywają się przy teście.
Na karcie postaci (zakładka Bitwa) i bestii nałożone stany są zawsze na górze, z przyciskami − i +. Pozostałe
są w zwiniętej liście „Wszystkie stany”: po kliknięciu + stan przechodzi na górę, a po zejściu do zera wraca na listę.

**Oślepienie według nowych zasad** (lista zmian z grudnia 2026): nie ma już kar do kości. Oślepiony broniący się
przed atakiem z niesąsiedniego pola jest traktowany jak Zaskoczony: nie ma Uniku ani Parowania, a gdy nie ma też wolnej
Reakcji, dostaje +1 obrażenie. Oślepiony atakujący cel, z którym nie sąsiaduje, dostaje ostrzeżenie (atak się nie blokuje).
Sąsiedztwo liczy się z pozycji żetonów w chwili ataku. Szarża nie daje już kości za przebyte metry, więc zniknęła
z okna ataku.

### Bestie
Bestie mają osobny typ aktora („Bestia”) i własną kartę, ułożoną jak blok statystyk z Księgi Bestii. Karta sama liczy
wartości z atrybutów według zasad z Bestiariusza:
- Atak (pula kości) = Siła + Zręczność, Obrażenia = Siła (+ Przebicie), typ Fizyczne;
- Obrona = Zręczność + Intuicja, Ruch = Krzepa (w metrach), Życie = Krzepa²;
- Poziom Umiejętności = Intelekt, więc pula każdej umiejętności to atrybut + Intelekt;
- Akcje i Reakcje na turę bierze z bloku bestii; „Nowa tura” przywraca właśnie te liczby.

Na karcie są też rzuty Hartu, Zwinności, Odskoku (zabiera Reakcję) i Biegu (przycisk przy Prędkości). Wolę i Charyzmę
widać zawsze; bestia, która ich nie ma, ma tam 0.

MG może poprawić Atak i Obrażenia małymi polami pod wartościami, gdy chce bestię silniejszą albo słabszą od typowej.
Atak działa tak samo jak u postaci: zaznaczacie cel i klikacie A albo R przy Ataku, a obrońca dostaje przyciski obrony.
Przycisk R to Atak Okazyjny za Reakcję. Obok są też Zasłona i Przygotowanie, które działają tak jak na karcie postaci.
Na karcie jest linijka „Dostępne działania”, która przypomina, co bestia potrafi przy swoim Intelekcie. Nic nie jest
blokowane.

**Akcje dodatkowe** bestii (np. Schwytanie, Rozszarpanie) mają przy nazwie przycisk z kosztem (jeszcze niesprawdzone
w Foundry). Kliknięcie odejmuje bestii Akcję albo Reakcję i wysyła opis do czatu, a akcja Ataku otwiera okno ataku.
Akcje z czasowym stanem (Schwytanie, Oplątanie, Rozszarpanie, Chwyt) dają w czacie przycisk „Nałóż”: sprawdź, że zaznaczony cel dostaje stan. Ikona dymka wysyła opis każdej cechy do czatu.

**Cechy bestii** mogą działać jak atuty: dawać premię do Obrony albo Pancerza, kości do ataku czy stan po trafieniu.
Cecha z sytuacją ma na karcie bestii przełącznik, a każdą cechę da się wyłączyć. Do sprawdzenia: cecha z premią
do Obrony zmienia Obronę na karcie, a cecha z kośćmi do Zręczności dodaje kości do ataku bestii. Tropienie wilka
jest nazwaną premią +3 przy Percepcji, którą zaznacza się w oknie testu.

**Cały Bestiariusz** (jeszcze niesprawdzony w Foundry): kompendium ma wszystkie bestie z Księgi Bestii w folderach grup
(Gady, Psowate, Kotowate, Ptaki, Robactwo, Naznaczeni, Hybrydy, Odmieńce). Cechy liczą to, co się da, a resztę opisuje
dopisek „W Foundry: …” w opisie cechy. Cechy, które dają Obronę (łuski, Gruba Skóra, Chitynowy Pancerz), mają na
karcie bestii przełącznik „Obrona z …”: Pancerz z cechy liczy się zawsze, a Obrona dopiero po zaznaczeniu, bo
podręcznik podaje Obronę bez tej premii. Okno ataku samo zaznacza premie bestii, gdy cel Krwawi, jest Zaskoczony,
jest bestią albo bestia ma na nim znacznik Celowania. Nocny Łowca zdejmuje karę za Ciemność. Wszystkie ikony bestii
istnieją w Foundry. Podobne bestie mają tę samą ikonę, np. wszystkie sowy.

**Okrzyki bestii** (sprawdzone automatem w Foundry). Karta bestii ma ramkę „Okrzyki”. Kliknijcie „+”,
wybierzcie okrzyk, zaznaczcie cel i kliknijcie A (za Akcję) albo R (za Reakcję). Bestia rzuca tyloma kośćmi, ile ma Ataku,
a cel odpowiada Hartem. Obok „Przygotowania” jest przycisk „Brudne Sztuczki”: zabiera Reakcję i pyta o efekt następnego ataku.
**Gryfa, który jest już w waszym świecie, przeciągnijcie jeszcze raz z kompendium,** bo stary nie rzuca na Rozpraszający Krzyk.

- [ ] Groźba u Wilka: okno pokazuje tyle kości, ile Ataku. Gdy cel przegra, „Nałóż” daje Przerażenie.
- [ ] Rozpraszający Krzyk Gryfa: zaznaczcie kilku przeciwników. Każdy odpowiada Hartem, a „Nałóż” z Rozproszeniem
      jest tylko przy przegranych. Krzyk zabiera jedną Akcję.
- [ ] „Zaliczenia” przy Krzyku Gryfa mówią, o ile metrów rośnie zasięg. Czy ktoś jeszcze się w nim mieści, sprawdza MG.
- [ ] Okrzyk zwykłej postaci ma tyle kości co wcześniej.

### Zwierzęcy Towarzysze (sprawdzone automatem w Foundry)

- Postać z archetypem Władca Bestii ma w zakładce Archetyp ramkę **„Zwierzęcy Towarzysze”**. Przeciągnij na nią bestię
  z listy aktorów, ze sceny albo z kompendium Bestiariusz. System robi z niej osobną bestię w świecie, nazwaną imieniem
  bestii i postaci, np. „Wilk (Ala)”, z żetonem połączonym z kartą. Oryginał zostaje bez zmian, więc wrogie wilki
  MG nie dostają premii właściciela ani więzi. Ramka pokazuje portret, imię i Zdrowie bestii, przycisk otwierania karty
  i przycisk zerwania powiązania. Towarzyszy może być kilku.
- Pod bestią jest koszt więzi (Trudność × 5 PD) do wpisania w ręcznych poprawkach PD i ostrzeżenie, gdy postać ma
  za niską umiejętność Zwierzęta. Nic nie jest blokowane.
- Gracz musi mieć prawa właściciela do bestii, żeby nią atakować i przesuwać żeton. Gdy ich nie ma, ramka o tym mówi,
  a MG ma tam przycisk „Nadaj prawa właściciela”.
- Karta bestii pokazuje, czyim jest towarzyszem. Towarzysz nie dostaje miejsca w inicjatywie: działa w turze właściciela.
- Komendy Władcy Bestii są przyciskami na liście akcji właściciela (zakładka Bitwa), tylko gdy postać ma towarzysza:
  Atakuj otwiera okno ataku bestii i zabiera Akcję właściciela, Ruszaj pisze w czacie, Broń się daje bestii efekt czasowy
  „Obrona + Intuicja” do początku następnej tury właściciela. Szybkie Komendy (Przeczucie, Teraz, Znikaj) zabierają
  Reakcję; Teraz otwiera okno Ataku Okazyjnego bestii, a Przeczucie dodaje w oknie obrony bestii pozycję z Intuicją
  właściciela do zaznaczenia. Przy kilku towarzyszach okienko pyta, którego dotyczy Komenda.
- Więź Empatyczna: gdy jedna strona dostanie obrażenia przyciskiem „Zadaj obrażenia”, wiadomość w czacie ma przycisk
  „Zadaj 1 obrażenie Ogłuszające (więź)” dla drugiej strony. Gdy MG oznaczy Zwierzęcego Towarzysza jako martwego, czat pokazuje
  właścicielowi przycisk „Dodaj cechę Osowiały” (Intuicja niższa o 1 poziom). Śmierć właściciela nie daje wiadomości. Przy kilku towarzyszach (Więź Stada)
  obrażenia właściciela bolą każdego towarzysza, a obrażenia towarzysza tylko właściciela; ból nie odbija się z powrotem.
  Odsłonienie Tresera: każdy kolejny atak obniża Obronę o następny 1.
- Zdolności z poziomów Władcy Bestii i jego typów (Asan, Mistrz Stada, Pan Kotów, Psubrat, Sokolnik, Treser,
  Żmijołap) działają w Foundry tam, gdzie się da. Komendy i reakcje z ramek (np. Skok, Przytrzymanie, Oślepienie,
  Okazja!, Oplecenie) są przyciskami na liście akcji; te z Atakiem otwierają okno ataku towarzysza. Premie dla
  towarzysza (np. Pazury, Pęd, Bezpieczny ruch, Zasłona Towarzysza) są pozycjami w jego oknach rzutu, z imieniem
  właściciela w nawiasie. Komenda Broń się u Tresera od poziomu 6 daje też +2 Pancerza. Czego system nie liczy, mówi
  dopisek „W Foundry” przy zdolności. Asan nie ma jeszcze Wierzchowca w Bestiariuszu: MG tworzy go jako nową bestię.

### Wpisy z Foundry do Podręcznika (sprawdzone automatem w Foundry)
- Gracze mogą przygotować zdolności, okrzyki i inne wpisy na karcie postaci. MG zbiera je w kompendium swojego świata,
  klika je prawym przyciskiem i wybiera „Zapisz do pliku dla Podręcznika”. Plik wysyła osobie, która wydaje system.
  Cała droga jest opisana w [CONTRIBUTING.md](../CONTRIBUTING.md).

### Plemię i ekwipunek w kreatorze (sprawdzone automatem w Foundry)
- **Plemię daje cechy plemienne i przedmioty.** Bereg ma Łzę Svara, Leorianin fajkę, Smołycz Maskę Pylarza, a Maz wszystkie
  receptury 1 poziomu. Luborianin wybiera trofeum, Rzeczniak pochodzenie. Broni plemię nie daje.
- **Nowy krok „Ekwipunek”.** Pokazuje ceny rzeczy postaci i porównuje sumę z tym, ile pozwala wydać stan.
- **Przełącznik przy ubiorze i ozdobach.** Zdjęta rzecz nie daje Splendoru ani efektów. Trofeum z narodzin działa zawsze.

### Atuty, które dają albo zabierają rzeczy na początku gry (sprawdzone automatem w Foundry)
- **Nowa część „Na początku gry” w oknie atutu.** Autor ustawia w niej sakiewkę, kwotę na zakupy, umiejętności startowe oraz
  rzeczy, które postać dostaje albo traci. Przedmiot można przeciągnąć z kompendium.
- **W kreatorze karta zmienia się od razu,** a po usunięciu atutu wszystko wraca. Gotowej postaci Foundry najpierw zadaje pytanie.
- **Nowe atuty:** Bogaty, Szabla po dziadku, Bez grosza przy duszy, Bękart, Siódmy Syn, Wydziedziczony.

### Kompendia
- Archetypy i Typy: 11 archetypów, 56 typów. Plemiona i Stany: 9 plemion, 3 stany.
- Atuty: 484 pozycje. Bestiariusz: 43 bestie z Księgi Bestii.
- Broń: 65 pozycji, w tym Niezwykła Broń i Artefakty. Pancerze i tarcze: 14.
- Przedmioty: 78, w tym trofea, wierzchowce i pojazdy. Receptury alchemiczne: 108. Okrzyki: 20.
- Arkana: 168 pozycji, czyli 10 Formuł i 158 Słów Mocy w folderach grup. Wiara: 125 wzorów (5 Inwokacji, 60 Wezwań
  i 60 Litanii). Dzika Magia: 131 Emanacji. Pieśni Barda: 12. Tabele losowania: 4 tabele Wybuchu Mocy. Zaklęcia: puste.
- Akcje (lista akcji i reakcji) i Zasady (stany, rodzaje broni, utrata przytomności i tabela ran).

Treść archetypów, plemion, broni, pancerzy i przedmiotów pochodzi ze strony zasad.

### Zdolności typów, mapa i magia (sprawdzone automatem w Foundry)
- **Zdolności z poziomów** Wojownika, Łotra, Strzelca, Kawalerzysty, Herolda, Alchemika (z Drogami Mazari) i Władcy
  Bestii oraz cechy plemion działają w systemie albo mają dopisek „W Foundry: …”, który mówi, co zrobić przy stole.
  Premie pojawiają się w oknach rzutu, akcje i reakcje z ramek są przyciskami na liście akcji, a część zdolności ma
  w zakładce Archetyp przełącznik sytuacji (np. „w turze Zaskoczenia”). Zdolności z obszarami na mapie opisuje część
  „Obszary na mapie” niżej.
- **Postać zrobiona wcześniej** ma na karcie kopie archetypu, typu i plemienia, więc nowe działania dostanie dopiero po
  ich odświeżeniu. Przeciągnij archetyp i typ z kompendium na kartę jeszcze raz i potwierdź zastąpienie. Plemię
  odświeża się tak samo; po zamianie sprawdź ekwipunek i umiejętności.
- **Mapa.** Gdy postacie mają żetony na scenie, okna ataku i obrony same zaznaczają flankę (Pełną albo Półflankę),
  sąsiedztwo, Osaczenie i inne warunki z położenia, a okno ataku ostrzega o celu poza zasięgiem broni białej. Przy celu poza
  zasięgiem flanka się nie zaznacza. Do flanki liczy się sojusznik z dobytą bronią białą, a bez broni tylko z atutem
  Pięściarz. Każdą pozycję można odznaczyć. Żetony ukryte przez MG się nie liczą. Bez żetonów na scenie pozycje zaznacza gracz.
- **„Rzuć” przy preparatach.** W panelu Alchemii przy Oliwach, Pyłach i Petardach jest ikona bomby. Ze wskazanym
  przeciwnikiem otwiera okno ataku Alchemią; bez celu robi test z Trudnością 4, a czat podaje odchylenie.
- **Ataki na kilka celów** (Młyniec, Szpica, Przeszywające Pchnięcie, Nacięcie, Na Przestrzał): okno ostrzega o celu,
  który nie spełnia warunku, i wymienia postacie, które atak obejmuje, a nie zostały wskazane. Postać na linii strzału
  ma na karcie ataku przycisk „Na linii strzału” i nie traci Reakcji. Nacięcie to osobny rzut i osobna karta ataku na
  każdy wskazany cel, każdy z Celowaniem na tym celu, za jedną Akcję.
- **Magia.** Karta śledzi trwające zaklęcie: każda Inkantacja i każda tura bez Inkantacji obniżają Koncentrację, a gdy
  spadnie poniżej 0, zaklęcie się zrywa. W panelu Magia jest pasek „Trwa” z przyciskiem „Zerwij”, a czat pokazuje skutek
  Zerwania i nieudanej Inkantacji według formy magii. Przycisk „Resetuj Koncentrację” nazywa się teraz „Zakończ
  zaklęcie”. „Nałóż” może też zadawać obrażenia i leczyć.
- **Arkana.** Słowa Mocy i Formuły to przedmioty z kompendium Arkana. Sekcja Arkana w panelu Magia pokazuje formuły
  z miejscami na słowa. Każde słowo to osobna Inkantacja, a po ostatnim czat wymienia efekty wszystkich słów
  z przyciskami „Nałóż”.
- **Wiara.** Inwokacje, Wezwania i Litanie to przedmioty z kompendium Wiara. Sekcja Wiara w panelu Magia ma listy
  Inwokacji, Błogosławieństw, Przekleństw i Litanii. Po udanej Inkantacji czat pokazuje liczbę Wzmocnień (system liczy
  je z sukcesów) i przycisk „Nałóż”. Kapłan na początku każdej swojej tury dostaje kartę „Wezwania trwają”, a Guślarz
  ze zdolnością Wywołanie ma taki przycisk na pasku Litanii. Nieudana Inkantacja Wiary zrywa Litanię i daje przycisk
  „Przyjmij Zmęczenie”.
- **Dzika Magia.** Czarownik i typy Dzikiej Magii mają w panelu Magia sekcję Dzika Magia: Moc czterech emocji
  (Gniew, Smutek, Strach, Radość) z przyciskami Skupienia (Akcja albo Reakcja), przycisk Wyładowania i Listę Emanacji
  według poziomów Mocy. Każdą Emanację z kompendium Dzika Magia przypisuje się do poziomu (od jej poziomu do Intuicji),
  a te, które pasują do skupionej Mocy, są wyróżnione. Udane Wyładowanie daje kartę z liczbą Wzmocnień i przyciskiem
  „Nałóż”. Nieudane albo bez pasującej Emanacji zrywa zaklęcie, a karta ma przyciski „Rzuć na Wybuch Mocy” dla każdej
  skupionej emocji. Postać ze zdolnościami Rozładowanie Mocy i Oczyszczenie ma ich przyciski. Karta Rozładowania ma
  „Nałóż”: Gniew zadaje obrażenia, Smutek Unieruchamia, a Strach dodaje kości do Obrony. Przy Gniewie są też „Połóż
  obszar” i „Odskok”.
- **Pieśni Barda.** Bard ma pod Listą Emanacji listę Pieśni z przyciskami A i R. Pieśń to test Magii z Występami
  zamiast umiejętności magii, przeciw Trudności Pieśni. Udana sama dodaje Moc emocji (z Wzmocnieniami, gdy Pieśń tak
  mówi), a czat pokazuje kartę z przyciskiem „Nałóż”, gdy Pieśń daje efekt (np. Obrona sojuszników do końca tury).
  Nieudana nic nie skupia. Bard z Instrumentem (albo atutem Pieśniarz) ma premię Instrumentu w Koncentracji, a okno
  Pieśni dolicza Ciągłość i Mistrzostwo Pieśni.
- **Zdolności magiczne.** Okno zaklęcia każdej formy pokazuje pozycje ze zdolności: bez utraty Koncentracji (Wolne
  Słowa), darmowe Wzmocnienia doliczane do pola „Liczba Wzmocnień” bez podnoszenia Trudności (Telekineza, Potężna Inwokacja,
  Głos Boga) i niższy poziom zaklęcia (Szkoła Iluzji). Ulubione Słowo to pozycja +2 kości do zaznaczenia. Mag dostaje
  Podstawową Formułę, a Kapłan i Guślarz Podstawową Inwokację, gdy osiągną pierwszy poziom. Upust Emocji i Potężne
  Rozładowanie podnoszą limit Rozładowania, a Rozładowanie, Oczyszczenie i Wywołanie z listy akcji działają od razu.
- **Obszar zaklęcia.** 112 zaklęć i 3 Inwokacje mają na karcie czatu przycisk „Połóż obszar”. Obszar rośnie
  z każdym Wzmocnieniem, a aura Inwokacji idzie razem z żetonem. W oknie przedmiotu zaklęcia można ustawić kształt
  i rozmiar obszaru oraz to, na kogo działa.
- **Sfera, Stożek, Cięcie i inne Projekcje** mają obszar takiego kształtu jak na obrazkach na stronie zasad. Kółko myszy
  z wciśniętym Ctrl obraca go co 45 stopni. Po położeniu „Nałóż” pokazuje postacie, które stoją w obszarze, a nie zaznaczone przed rzutem.
  Przy ustawieniu „System nakłada sam” dostają efekt od razu, ale zaklęcie z obrażeniami czeka na „Nałóż”, żeby postacie
  zdążyły odskoczyć. Magowie, którzy mają te słowa na karcie, nie muszą ich dodawać jeszcze raz.
- **Emanacje i Pieśni** mają obszar takiego kształtu i rozmiaru jak na obrazkach na stronie zasad, np. Żar to pas przed magiem,
  a Kurz stożek. Pas rośnie za Przesycenia także na boki. Pieśni i Emanacje, których opis mówi o sojusznikach albo
  przeciwnikach, działają tylko na nich. Lista zmian i zaklęć, które obszaru jeszcze nie mają:
  `docs/OBSZARY-DZIKIEJ-MAGII.md`.
- **Deszcz.** Karta efektów formuły z Deszczem ma przycisk „Połóż pola”: kładziesz nim po kolei 10 pól metr na metr
  (10 więcej za każde Wzmocnienie). Prawy przycisk przerywa, a następne kliknięcie kładzie brakujące pola. „Nałóż”
  Intencji nakłada efekt na postać tyle razy, na ilu polach stoi jej żeton; kolejne kliknięcie dodaje jedno nałożenie.
- **Sprawdźcie szczególnie:** flankę i zasięg na siatce kwadratowej, na heksach i bez siatki, przy dużych żetonach
  i na scenie z innym rozmiarem pola niż 1 m; zdolności, które liczą metry ruchu w turze (np. Wojna Podjazdowa);
  flanki Władcy Bestii, gdy żeton towarzysza nie jest połączony z kartą; skutek Zerwania u gracza i MG; spadek
  Koncentracji na końcu tury (także przy dwóch turach bestii); formułę Arkanów od pierwszego do ostatniego słowa
  i test sporny „Na Kogoś”; Litanię Kapłana od Inwokacji do Doksologii i kartę „Wezwania trwają”; wygląd przycisku
  „Rzuć”, paska „Trwa”, sekcji Arkana, Wiara i Dzika Magia oraz nowych kart czatu w ciemnym motywie; Skupienie,
  Wyładowanie i rzut na Wybuch Mocy u gracza i MG; Pieśń Barda z Instrumentem i bez niego oraz dwie Pieśni z rzędu
  (Ciągłość Pieśni).
- Jak przyjęliśmy niejasne zasady i wybory działania: [docs/DO-DECYZJI.md](DO-DECYZJI.md) i
  [docs/PYTANIA-DO-AUTORA.md](PYTANIA-DO-AUTORA.md).

### Obszary na mapie (sprawdzone automatem w Foundry)
- **Połóż obszar.** Po rzucie Pyłem, Oliwą albo Petardą karta w czacie ma przycisk „Połóż obszar”. Okienko pozwala
  zmienić rozmiar, potem obszar idzie za myszą: lewy przycisk go kładzie, prawy anuluje, a kółko
  myszy z wciśniętym Ctrl obraca stożek i linię.
  Żetony w obszarze od razu stają się celami, a efekt nakładasz przyciskiem „Nałóż na zaznaczone”. Preparatów system
  nie nakłada sam. Po rzucie w miejsce przycisk „Nałóż” jest także po nieudanym teście, bo preparat i tak spada, tylko
  dalej.
- **Panel „Obszary na mapie”** w zakładce Bitwa pokazuje obszary postaci na bieżącej scenie: „+” kładzie nowy, a przy
  każdym obszarze są „Zaznacz żetony w obszarze” (gdy ktoś wszedł później), „Nałóż na zaznaczone”, „+1 runda” i „Usuń”.
- **Czas.** Pył znika na początku następnej tury rzucającego, Oliwa na początku jego trzeciej tury, a czat o tym pisze.
  Niegasnące Płomienie i Tatuaż Motyla wydłużają ten czas same, a przy Podtrzymaniu kliknij „+1 runda”. Mina i Sztandar zostają, dopóki ktoś ich nie
  usunie. Czas liczy się tylko w walce: poza walką każdy obszar zostaje, dopóki go nie usuniesz.
- **Petardy i Miny.** Po położeniu Petardy czat wypisuje żetony według stref z przyciskami „Zadaj” (obrażenia strefy,
  Pełna Moc Sapera, Akademia Wojenna w Żagwi). Saper może zostawić Minę na swoim polu albo rzucić Petardę jako Minę.
  Minę odpala przycisk „Wybuch” w panelu albo reakcja Boom!.
- **Chorąży i Minstrel.** Okno Okrzyku ma pozycję „Na Sztandar”: obszar 1, 2 albo 3 m wokół Sztandaru, który jedzie
  z żetonem Chorążego, a wbity zostaje na swoim polu. Siła Symbolu daje przyciski „Nałóż” z kością do Ataku albo
  Obrony, a Obdarowanie powtarza Okrzyki rzucone w tej turze na Sztandar. Po Pieśni Okrzyk działa na obszar wokół
  Minstrela albo, z Celową Pieśnią, wokół wskazanego żetonu.
- **Pył, Oliwy, stożki i linie.** Zionięcie i Trujący Rzyg kładą stożek o długości z sukcesów, a Język Płomieni linię.
  Ostrze Pyłu samo zaznacza Zaskoczenie, gdy stoisz w Pyle. Taniec Motyla wskazuje cele w obszarach Pyłu. Bomba Dymna
  pozwala rzucić Pyłem w reakcji Zawsze pod ręką.
- **Rozmiary** według podręcznika (Receptury alchemiczne): Oliwa 3 × 3 pola, Pył 5 × 5, Petarda i Mina 5 × 5 w trzech
  strefach: strefa 1 to samo pole wybuchu, strefa 2 pola o 1 kratkę dalej, strefa 3 o 2 kratki dalej. Potężny Wybuch
  Sapera dodaje każdej strefie 1 kratkę, a Rozlanie i Pożar Piromana po 1 m obszaru Oliwy. Przy kładzeniu można
  rozmiar zmienić.
- **Sprawdźcie szczególnie:** kładzenie obszaru przez gracza i przez MG; obszar u gracza bez prawa tworzenia obszarów
  (prośba idzie do MG); Sztandar jadący z żetonem i wbity; znikanie obszarów na początku tury rzucającego; kartę
  wybuchu Petardy i Minę; stożek i linię; wygląd przycisków i panelu w ciemnym motywie.

### Odskok przed atakiem obszarowym (do sprawdzenia przy stole)

Karta ataku obszarowego ma przycisk „Odskok” dla każdej wskazanej postaci, a po położeniu obszaru dla każdej, która w nim
stoi. Widzą go MG i właściciel postaci. Rzut zużywa Reakcję, a karta pokazuje, o ile metrów postać może się ruszyć. Żeton
przesuwacie sami. Dopiero potem kliknijcie „Nałóż” albo „Zadaj” przy tych, którzy zostali w obszarze.

- [ ] Rozładowanie Gniewu: wskażcie wilka, rozładujcie 1 punkt, kliknijcie „Odskok”, a po rzucie „Nałóż”. Wilk traci
      2 Zdrowia minus Odporność.
- [ ] To samo bez wskazanego celu: po „Połóż obszar” przycisk „Odskok” ma ten, kto stoi na tym polu.
- [ ] Fala Mocy, Petarda, Zionięcie i Garłacz: każda postać w obszarze ma „Odskok”, także z konta gracza.
- [ ] Pieśń i czar leczący z obszarem: przycisku „Odskok” nie ma.
- [ ] Formuła z Uderzeniem i Sferą: postacie w położonej Sferze mają „Odskok”, a kto z niej wyjdzie, traci swój przycisk „Nałóż”.
- [ ] Ustawienie „System nakłada sam”: Rozładowanie Gniewu, Fala Mocy i Garłacz niczego nie nakładają, dopóki nie klikniecie.

Automat sprawdził w Foundry pierwsze trzy punkty (na Wilku Alfa, Fali Mocy, Petardzie, Zionięciu i Garłaczu), Pieśń
i ustawienie „System nakłada sam” na Fali Mocy. Nie sprawdził: tego ustawienia przy Rozładowaniu Gniewu i Garłaczu, czaru
leczącego, Trującego Rzygu, Języka Płomieni, Oliwy, Pyłu, Miny i Wzbicia Gryfa.

### Obszary przypominają o skutkach
- **Karta w czacie zamiast szukania efektu.** Gdy żeton wchodzi do obszaru (albo przez niego przechodzi), wychodzi
  z niego albo w walce zaczyna lub kończy w nim turę, czat pokazuje kartę „Bandyta zaczyna turę w obszarze” z nazwą
  obszaru i przyciskami. Nic nie nakłada się samo: kliknij przycisk, jeśli skutek działa.
- **Przyciski na karcie:** „Nałóż na …” nakłada efekt obszaru, stan albo obrażenia na tę postać (prawy klik na
  napisie po nałożeniu cofa). Przycisk testu (Pył z Rusałki: test Woli o Trudności 3) widzi gracz tej postaci i MG.
  „Zdejmij Oślepienie” przychodzi po wyjściu z dymu Szamury i zdejmuje tylko Oślepienie z tego dymu; prawy klik na
  napisie „Zdjęto” przywraca je. Oślepienie z innego źródła zostaje, a karta to pisze. „Wybuch” przychodzi, gdy żeton
  wejdzie na pole Miny albo przez nie przejdzie (nie przy zejściu z pola, na którym stał); widzą go MG i Saper.
- **Oliwa, która pali dalej** (Cykuta, Kleszcznik, Szara Śmierć, Wodraczeń): osobna karta „Bandyta zaczyna turę
  z efektem: Oliwa z Cykuty”, także poza obszarem.
- **Panel „Obszary na mapie”:** przy Pyle i Oliwie okno pyta o recepturę postaci, a obszar dostaje jej efekt
  i skutki jak z karty rzutu.
- **Stare wpisy na kartach:** receptury, Żar i zdolności Cienia i Błękitnych Czarodziejek dodane na karty postaci
  przed tą wersją nie mają skutków obszaru. Usuńcie je z karty i przeciągnijcie jeszcze raz z kompendium.
- **Gdzie to działa:** Pył Śnieżny (początek tury), Pyły z Kleszcznika, Lebiody i Bylicy, z Szamury (wejście),
  Pył z Rusałki i Miękinog (wejście i początek tury), wszystkie Oliwy oprócz Oleum (wejście i początek tury),
  Oliwa z Cykuty, z Kleszcznika, Szara Śmierć i Wodraczeń (początek każdej tury, dopóki postać się pali, także poza
  obszarem), Żar (pierwszy ruch w obszarze, raz na postać), Mina. Do tego zdolności: Dusząca Mieszanka i Wysokie
  Stężenie Cienia oraz Topienie i Uchwyt Wody Błękitnych Czarodziejek (karta pisze, kiedy działają).
- **Emanacje i iluzje z obszarem:** Kurz / Piach w Oczy i Wulkan (wejście i początek tury), Popiół, Gorączka
  i Przygniatający Presja (początek tury), Grzęzawisko Osłabienia i Trujące Błota (początek tury, a wejście raz na
  rundę), Miecz Gniewu (wejście w aurę i ruch w niej: przycisk 4 Obrażeń Fizycznych, jeśli ostrze trafi), Zbrojny,
  Oddział i Bestia (początek tury w kole wokół iluzji).
- **Zaklęcia, maść i bestie bez obszaru:** po „Nałóż” postać ma efekt zaklęcia, a na początku każdej jej tury w walce
  przychodzi karta: Mdłości (3 punkty Zatrucia), Ukochani i Rozproszenie (znacznik Rozproszenia), Nosiciel (Zatrucie dla
  postaci obok), Śluz Damokosza i Maść ze Śluzu Damokosza (leczenie), Przerażenie i Sokole Oczy (przypomnienie). Hiena
  i Warg na początku swojej tury dostają kartę obrażeń dla każdego Schwytanego, a Damokosz kartę leczenia dla siebie
  i dla każdego Oplecionego. Gdy zaklęcie się skończy, usuńcie efekt z karty postaci.
- **Obdarowanie Chorążego:** gdy postać wejdzie w obszar cudzego Sztandaru, karta ma przycisk „Obdarowanie”. Klika go
  MG albo gracz Chorążego: przycisk wskazuje tę postać jako cel i używa reakcji.
- **Czego nie ma:** karty nie dostaje żeton, pod który obszar położono albo przeciągnięto (efekt nałóż przyciskiem na
  karcie rzutu albo w panelu „Obszary na mapie”). Druga tura bestii, tura pominiętego pokonanego i cofnięcie ruchu
  (Ctrl+Z) nie dają karty. Kartę ukrytego żetonu widzi tylko MG. Wysokie Stężenie zapamiętuje wyjście z Pyłu tylko
  w walce. Żeton większy niż jedno pole wchodzi do obszaru i wychodzi z niego dopiero wtedy, gdy granicę przekroczy
  jego środek (tak liczy Foundry).
- **Sprawdźcie szczególnie:** przejście żetonu przez Pył i Oliwę (karta wejścia i wyjścia), początek tury w Oliwie,
  Żar przy drugim ruchu (karta nie wraca) i przy kilku żetonach przesuniętych naraz, przejście przez pole Miny i obok
  niego, zejście Sapera z pola świeżo zostawionej Miny (karty nie ma), „Zdejmij” i jego cofnięcie prawym klikiem,
  kartę u gracza i u MG, drugie wejście w Grzęzawisko w tej samej rundzie (karta nie wraca), Nosiciela bez nikogo obok
  (karty nie ma), Schwytanie hieny po zdjęciu Unieruchomienia (karty nie ma), przycisk „Obdarowanie” u gracza Chorążego.

### System pamięta czary w walce
- **Atak Okazyjny za Inkantację.** Gdy mag inkantuje (zaklęcie, Słowo, Formuła, modlitwa, Emocja) obok uzbrojonego
  wroga, czat pokazuje kartę z przyciskiem „Atak Okazyjny” dla każdego takiego wroga. Przycisk widzą MG i gracz
  tej postaci. Ze Świadomą Inkantacją karta nie przychodzi, z Ukrytą Inkantacją przychodzi tylko wtedy, gdy mag
  jest widoczny. Bez żetonów na mapie karty nie ma. Do wyboru jest tylko broń biała i atak bez broni.
- **Zdolności, które same się zaznaczają:** Ciągłość (druga Inkantacja w rundzie), Pierwsza Emocja (wybierasz
  ją na karcie w sekcji Emocji), Szkolenie Bojowe i Szybkie Czarowanie (zaliczają się jak Przygotowanie, czat to
  pisze), Nowa Forma, Taktyka Magiczna, Spokój Lasu i Domknięcie. Odznaczysz je w oknie testu jak zwykle.
- **Karty i ostrzeżenia:** Echo na początku tury po dwóch Gusłach, Święty Ferwor, Siła Pływu (przycisk powalenia
  po kilku trafieniach Projekcją), Zaciskające Więzy i Ostatni Rozkaz po Wyzwoleniu Formuły, przypomnienie
  o podtrzymaniu Iluzji. Okno testu ostrzega, gdy Słowo przyszło po złym Słowie (Wodne Oko), gdy Bryzar trafia
  dwa razy ten sam cel albo gdy Powalenie nie ma pasującej Intencji. Swoboda Działania oddaje Akcję.
- **Inwokacja Bojowa:** Wezwania tylko na siebie, bez Ataku Okazyjnego, a dodatkowe Wzmocnienia z Inwokacji
  liczą się same.
- **Sprawdźcie szczególnie:** kartę Ataku Okazyjnego u gracza i u MG, Ciągłość przy drugiej Inkantacji, Echo
  po dwóch Gusłach, Wyzwolenie Formuły z Łańcuchem i oddaną Akcję przy Swobodzie.

### System pamięta akcje i reakcje w walce
- **Przyciski, które się podświetlają:** Płynny Ruch po Dobyciu albo Zgarnięciu, Morderczy Taniec po Łabędzim Tańcu,
  „Postawa Sowy: Atak Okazyjny” po Postawie Sowy (podpowiedź podaje wybrany typ akcji) i Sowia Strategia po dwóch
  takich samych reakcjach. Użyte bez warunku tylko ostrzegają.
- **Atak Okazyjny po ruchu wroga:** Wojownik po Przygotowaniu dostaje kartę z przyciskiem, gdy wróg rusza się w zasięgu
  jego broni albo z niego wychodzi; Gwardzista z Mam cię! także przy wejściu w zasięg. Okno Ataku Okazyjnego ostrzega
  przed drugim takim atakiem tą samą bronią w rundzie.
- **Dobycie** z listy reakcji otwiera okno z bronią i tarczami i przełącza je w Ekwipunku (z Podwójnym Dobyciem dwie).
  To samo robi „Dobądź” przy broni w Ekwipunku: zużywa Reakcję. Shift+klik poprawia pomyłkę bez Reakcji.
- **Same się liczą:** Kombinacja po Brudnej Sztuczce atakiem i po Z Bara!, Mocne uderzenia (darmowe Brudne Sztuczki po
  „W drzazgi!”), Przewaga tylko bronią wziętą po Zgarnięciu, Mignięcie jako Unik, Zawsze w ruchu z całej rundy,
  Komendy Bojowe po wybranej akcji, druga Postawa Róży (+1 Pancerza), Nadpobudliwość przy powtórzonym działaniu,
  Rozmycie z nową reakcją Gra Cieni. Z Bara! i Brudna Sztuczka mają pozycję, która zamienia obrażenia z Przebić
  na metry Odepchnięcia.
- **Bestie:** Bycza Szarża Czarta i Wzbicie Gryfa otwierają okno ataku i zużywają tylko koszt tej akcji.
- **Sprawdźcie szczególnie:** kartę Ataku Okazyjnego po ruchu wroga (u MG i gracza), okno Dobycia, metry Zawsze w ruchu
  po ruchach w kilku turach i podświetlenie przycisków na liście akcji.

### System pamięta, kto powalił i kto unieruchomił
- **Same się liczą:** Łowy (różni przeciwnicy Powaleni w tej rundzie) i Seria Snajpera (Powalenia z kolejnych ataków).
  Wystawienie Psubrata i premia Alfy zaznaczają się tylko wtedy, gdy Unieruchomienie nałożył Zwierzęcy Towarzysz
  przyciskiem stanu na karcie swojego ataku. Uścisk Raka ostrzega, gdy w turze użyjesz go więcej razy, niż nałożyłeś
  poziomów Unieruchomienia. Szybkie Unieruchomienie: pierwsza reakcja broni „Unieruchomienie” w turze nie zużywa Reakcji.
- **Sprawdźcie szczególnie:** Powalenie z karty ataku i z HUD-u (Łowy liczą oba, Seria tylko z karty) oraz Wystawienie
  przy stanie nałożonym przez psa i ręcznie.

### Tatuaże Mazari i trucizny
- **Same się liczą:** Wytrzymałość +2 za każdy Tatuaż Mazari na karcie, Pancerz za każdy działający tatuaż, o 1 mniej
  Zatrucia z preparatu, który aktywuje tatuaż (poziom 8), i aktywacja tatuażu jak Przygotowanie (Wyostrzone Zmysły).
- **Trucizna w ustach (Żaba):** „Nałóż na broń” pozwala wybrać usta. Atak Kłami albo Oplucie zużywa dawkę i sięga 10 m,
  a Trujący Rzyg bierze truciznę z ust i je opróżnia. Ugryzienie Żmii ma pozycję ostatnio nałożonej trucizny.
- **Szkolenie Mazari:** po Dobyciu wśród darmowych działań podświetla się przycisk preparatu bez Akcji.
- **Podpalona Broń:** po trzecim ataku z oliwą efekt znika sam.
- **Sprawdźcie szczególnie:** Wytrzymałość i Pancerz Mazari po dodaniu atutu tatuażu, dawki w ustach w ramce Ataki,
  zasięg Kłów z trucizną i zniknięcie Podpalonej Broni po trzech atakach.

### Litanie, powtórne „Nałóż” i Moc po zdarzeniu
- **Litanie Uświęcenia:** „Nałóż” po Doksologii daje przyciski, które znikają po użyciu: darmowa Akcja (Boska Moc),
  Ruch (Niesiony na Skrzydłach), Przygotowanie bez Akcji (Wieczny Stróż), Wyzwolenie bez Reakcji (Zrzucenie Kajdanów).
  Wiekuista Obecność przypomina o sukcesie w następnym teście, a Litania z poziomu 5 przy następnej obronie mówi, że
  Atak chybia. Natychmiastowa Odpowiedź i Zagrzewający do Boju zwalniają z Reakcji, Zrzucenie Kajdan daje Atak Okazyjny.
- **Kilka trafień w ten sam cel:** przy Wybuchu, Drzazdze, Igłach, Odpadach i Błyskawicy przycisk „Nałóż” zostaje
  po kliknięciu, a napis liczy nałożenia.
- **Moc sama rośnie:** Empatyczne Skupienie po obronie przed Atakiem, Spokojne Skupienie i Wolność od Emocji na końcu
  tury (emocję wybierasz w sekcji Dzika Magia), Nieustająca Radość po „Nałóż” Emanacji na sojusznika. Wyłączenie
  odejmuje rozładowane punkty.
- **System pamięta wybory:** Wybrany Okrzyk, Łaskę Kapłana (darmowe Wzmocnienie Wezwania dla Kapelana i Żercy),
  Szepty (Dodatkowy Głos pokazuje, kto je ma), przeciwnika Analizy i premię Łaknienia Krwi Krwiopijcy.
- **Sprawdźcie szczególnie:** znikanie przycisków Litanii po użyciu, liczbę Akcji i Reakcji po nich, Moc po obronie
  z żetonami obok i bez nich, Łaskę przy Wezwaniu i Łaknienie po trafieniu i pudle.

### Położenie żetonów na mapie
- **Szarża z drogi żetonu:** gdy żeton przebył w tej turze co najmniej 5 m (z Trofeum z Dzika 3 m), same zaznaczają się
  Rogi (Baran), Z główki i pozycje „po Szarży”. Rogi z mutacji dostają 1 obrażenie za każde 2 m i Powalenie od 4 m.
  Szkoła Dzika wpisuje metry sama.
- **Flanka, sojusznicy i obszary z mapy:** Okrążenie, Otoczenie wilków, Kaczątko (Osaczenie i sąsiedzi), Stróż Brzeżyka,
  Bezpieczna Opoka (sojusznicy obok), Siła Mgły i Pyły (Węgielny, Czarna Stal, Flakon Oddechu, Zasłona Dymna) zaznaczają
  pozycje w oknie same.
- **Ataki w kształcie:** Garłacz i Kosa wypisują postacie w stożku, a Błyskawica na linii strzału; postać wskazana
  na linii Błyskawicy ma przycisk „Na linii” z 4 obrażeniami. Karta ataku Garłaczem pisze, że ataku nie da się Unikać
  ani Parować.
- **Zaskoczenie z położenia:** Zaskakujący Skok, Niespodziewany wypad (cel co najmniej 2 m dalej), a Oślepiony
  z Wyczulonymi Zmysłami broni się zwykle przed atakiem z odległości równej Intuicji.
- **Karty po ruchu i na początku tury:** karty w czacie po ruchu wroga (Przyczajony w dymie, Postawa Strzelecka,
  Kontrola, Znienacka, Pogoń, Wojskowe Przygotowanie), Zamęt z mijanymi postaciami, Smycz, przypomnienie o Odskoku
  z Lęku przed bronią i Bestią, a o Ucieczce z Lęku przed Magią i Alchemią, gdy ktoś obok inkantuje albo użyje
  preparatu. Zasięg broni sprawdzają też Odpowiedz strzałem!, Dobijający strzał, Karcenie i Mistrz Wojny, a bestie
  z Dalekim Zasięgiem sięgają 2 m.
- **Efekty, które trwają tylko obok kogoś:** Bezpieczeństwo (Obrońca) i premia Broń się z Taktyki Obronnej znikają same,
  gdy po ruchu żetonu postać nie stoi już obok, a czat o tym pisze.
- **Więcej przypomnień z mapy:** Pętla po 3 polach obok przeciwnika, Zniknięcie Wargina po Skoku z dala od wrogów,
  Znikające (czy stoisz w zasięgu Ruchu kota), Przerażające Wizje i Koszmar (przeciwnicy w obszarach Iluzji), zasięg
  Rozładowania Radości (3 m, z Duchowym wsparciem 10 m), W Niebo (ptak w powietrzu), Idealny Moment (3 znaczniki
  Celowania) i Stożek Jadu bazyliszka (stożek 3 m, 2 obrażenia).
- **Sprawdźcie szczególnie:** Szarżę po 3 i 5 metrach z Trofeum z Dzika i bez; Rogi po 2 i 4 metrach; obronę
  przed Garłaczem Unikiem (ostrzeżenie) i przycisk „Na linii” po strzale Błyskawicą; atak na Oślepionego z Wyczulonymi
  Zmysłami z bliska i z daleka; przypomnienie o Ucieczce przy formule Arkanów (raz, nie przy każdym Słowie) i przy
  Petardzie rzuconej w cel obok bojącego się; karty po ruchu u MG oglądającego inną scenę; zdjęcie Bezpieczeństwa,
  gdy odejdzie sojusznik albo sam Obrońca; Przerażające Wizje z obszarem Iluzji położonym z karty Pustej Formuły.

### Limity rozwoju i wolne PD przy Treningu
- **Darmowy poziom ponad limit:** umiejętność może mieć najwyżej 2 × poziom swojego atrybutu. Gdy „Podnieś” (Trening
  Bojowy, Wzrost Mocy i podobne) przekroczy ten limit, przycisk ma znak ostrzeżenia, opcja w oknie wyboru ma dopisek,
  a po kliknięciu karta ostrzega. Poziom i tak rośnie.
- **Trening w Oknie:** lista poziomów pisze, ile PD brakuje na dany poziom, a karta w czacie po teście porównuje wolne
  PD z ceną po zniżce. Trening można zacząć bez PD.
- **Sprawdźcie szczególnie:** znak przy „Podnieś” u postaci z niskim atrybutem, okno wyboru z kilkoma umiejętnościami
  i kartę Treningu u postaci, której brakuje PD, i u takiej, która ma ich dość.

### Formuły Arkanów i emocje
- **Okno Inkantacji ostrzega** (słowo i tak możesz inkantować): powtórzona Intencja w Formule Rarogona, Pętającej
  i Wolnej, powtórzona Projekcja w Formule Mokoszy, powtórzone Słowo Transformacji (Welesa) i Słowo Zaklinania
  (Zaklinająca), Projekcja inna niż Łańcuch albo Pole Łańcuchów (Pętająca), Słowo Zaklinania poza Formułą
  Zaklinającą, Przez Wodę bez Spojrzenia, drugie Słowo Żywiołów w formule (z Mieszaniem Żywiołów trzecie) i cel,
  który Formuła Mokoszy trafiła już w tej turze.
- **Same się liczą:** Intencja Żywiołu (Słowo Żywiołu zajmuje miejsce Intencji), Pewny Chwyt (cel Na Kogoś broni się
  bez Uniku i Parowania), Poza Granice (Trudność od niższego Poziomu co 4 Wzmocnienia), kość obrony za każde
  Przesycenie Żywej Wody. Wykluczenie ostrzega przy Skupieniu przeciwnej emocji.
- **Kontrczarowanie** z listy reakcji otwiera test Magii; „Nałóż” na karcie daje przeciwnikowi karę kości w teście
  Magii do końca tury (przeciw Własnemu Językowi 1 kość za 2 sukcesy).
- **Sprawdźcie szczególnie:** Słowo Żywiołu z Intencją Żywiołu i bez, Pewny Chwyt z obroną celu u innego gracza,
  Trudność w oknie przy 4 i 8 Wzmocnieniach z Poza Granice, Kontrczarowanie nałożone, zanim przeciwnik otworzy okno
  zaklęcia, i Parowanie po Żywej Wodzie z Przesyceniami.

### Efekty zmieniają atrybuty, leczą i zdejmują stany
- **Atrybut z efektu:** błogosławieństwa, maści i mikstury, które podnoszą atrybut (Pot Jaryły, Potęgo Nieopisana,
  Łaska Kapłana i inne), podnoszą go na karcie, a pule, Unik, Udźwig i Zdrowie liczą się z nowej wartości. Po końcu
  efektu wszystko wraca. Gdy atrybut wybiera gracz, „Nałóż” otwiera okienko wyboru. Kształt Bestii i Wzmocniona
  Przemiana pytają o liczby dla Siły, Zręczności i Krzepy, a efekt znika z końcem albo zerwaniem zaklęcia.
- **Leczenie i odtrucie z przycisku:** mikstury lecznicze, Antidotum, Kojący Zmierzch i inne leczą albo zmniejszają
  Zatrucie, a czat pisze, ile cel odzyskał. Mikstury nie liczą się do limitu Magicznego Leczenia.
- **Zdejmowanie stanów:** „Nałóż” zdejmuje Zmęczenie, Krwawienie, Podpalenie, wybraną Przypadłość albo efekty mikstur
  (Napar ze Słonego Czystka). Prawy klik na napisie „Nałożono” przywraca zdjęte stany.
- **Paladyn i Żerca:** Łaska nałożona na siebie w walce trwa do końca walki (Pomazaniec Boży), a nałożona w czasie
  Litanii do jej końca (Nieustająca Łaska). Oliwy znikają, gdy zgaśnie ich Podpalenie.
- **Sprawdźcie szczególnie:** okienka wyboru atrybutu i stanu przy jasnym i ciemnym motywie, pule i Zdrowie po końcu
  Potu Jaryły, zniknięcie Kształtu Bestii po słowie Zamknięcia, leczenie u postaci z pełnym Zdrowiem, cofanie
  zdjęcia Krwawienia i efektów mikstur prawym klikiem oraz zniknięcie Oliwy po zgaszeniu Podpalenia.

### Odporność na stany, Siła Unieruchomienia i inne efekty
- **Odporność na stan:** Maść ze Śluzu Salamandry Ognistej, Nadzieja Żaka, Litanie Gładzącego Rany, Lotu Raroga
  i Światła w Mroku chronią przed stanem: postać go nie dostaje (z „Nałóż”, ataku ani końca tury), a czat to pisze.
  Kliknięcie ikony na karcie i w HUD działa dalej, żeby MG mógł poprawić stan ręcznie.
- **Siła Unieruchomienia:** Słowa i Projekcje Pętające, Pędy, Stój, Bazyleum, Petarda Uklejcowa i inne zapisują
  w Unieruchomieniu Siłę, którą widać na karcie efektu. Test Zwinności Unieruchomionego ma tę Trudność, a jego karta
  ma przycisk „Zdejmij” albo „Zapisz niższą Trudność” (Siła maleje o sukcesy, przy 0 stan znika). Pętanie i Poprawa
  Chwytu na już Unieruchomionym podnoszą Siłę.
- **Koncentracja i inne:** Maści z Korzenia Życia i z Wszechleka podnoszą Koncentrację, Niepojęty Majestacie ją
  zabiera. Animusz dodaje obrażenia broni i zaklęć, Lojalność daje Pancerz i Odporność co najmniej równe liczbie,
  Zemsta i Litania Pękniętej Ziemi je zerują, a ataki z Litanią Niepowstrzymanego Gniewu pomijają Pancerz i Odporność.
  Przeklinający Wrogów podnosi stany, które cel już ma. Wszystko cofa prawy klik na „Nałożono”, także efekt, który
  zniknął w całości (Bazyleum po Wyzwoleniu).
- **Gdy efekt podnoszący Krzepę się skończy** i Zdrowie spadnie do 0 albo niżej, MG dostaje szeptem przypomnienie,
  żeby rozstrzygnął przytomność.
- **Ataki w kształcie z efektu:** z Uderzeniem Fali ataki idą stożkiem (długość to zasięg broni), a z Litanią Świętej
  Włóczni obejmują też postacie między atakującym a celem. Okno ataku wypisuje, kogo jeszcze nie wskazano.
- **Wyładowanie Barda i Mnicha:** z Dźwiękiem Emocji postać obok Barda dostaje efekt z jednym Wzmocnieniem więcej,
  a z pozycją „Radosna Ofiara” efekt Wyładowania trafia tylko na sojuszników Mnicha.
- **Sprawdźcie szczególnie:** czat odporności przy ataku z Krwawieniem; cofnięcie Wyzwolenia z Bazyleum (efekt wraca);
  koniec Potu Jaryły przy niskim Zdrowiu (wiadomość dla MG); okno ataku z Uderzeniem Fali i z Litanią Świętej Włóczni;
  „Nałóż” Wyładowania Barda na postać obok i dalej; Radosną Ofiarę na zaznaczonych sojusznikach i przeciwnikach; przyciski Wyzwolenia pod testem Zwinności
  i Siłę po nieudanym; Pętanie na już Unieruchomionym; strefy Petardy Uklejcowej; Koncentrację po cofnięciu
  Niepojętego; Pancerz i Odporność na karcie z Lojalnością i Zemstą; atak z Gniewem; cofnięcie Przeklinającego.

### Podróż (sprawdzona automatem w Foundry poza Ciężarem w podróży i woźnicą)
- **Przycisk „Podróż”** na zakładce Bitwa, w ramce Zdrowie obok „Odpoczynku”. Okno pyta o godziny w drodze, sposób
  (pieszo, cudzym koniem, pojazdem jako pasażer albo woźnica, a także wierzchowce i pojazdy z ekwipunku postaci pod
  własną nazwą) i tempo. Od razu pokazuje, ile Zmęczenia wyjdzie i jaki to mniej więcej dystans.
- **Zwykłe tempo:** karta w czacie z przyciskiem „Przyjmij Zmęczenie”. **Forsowny Marsz, Trucht i Bieg:** najpierw
  test Krzepy z Trudnością 2, 3 albo 4, a karta testu dolicza brakujące sukcesy. Prawy klik na napisie po przyjęciu cofa
  Zmęczenie. Zmęczenia po podróży system nie zdejmuje.
- **Zasada alternatywna z Ciężarem** jest w ustawieniach świata, domyślnie wyłączona.
- **Sprawdźcie szczególnie:** listę sposobów u postaci z koniem i wozem (wierzchowce i pojazdy trzeba przeciągnąć
  z kompendium od nowa, bo stare kopie w świecie nie mają liczby godzin); przyjęcie Zmęczenia przez gracza i przez MG;
  Kość Heroizmu po teście tempa; 5. punkt Zmęczenia razem z Wyczerpaniem (utrata przytomności); wygląd okna w ciemnym motywie.

### Czas wolny (Okna) (sprawdzony automatem w Foundry)
- **Ramka „Czas wolny (Okno)”** na zakładce Postać: licznik akcji Okna w tym tygodniu (limit ustawia MG w ustawieniach
  świata, domyślnie 1), znacznik Odpoczynku w tym tygodniu i lista akcji. Licznik niczego nie blokuje:
  akcja ponad limit tylko ostrzega w czacie. „Nowy tydzień” zeruje licznik i znacznik i odnawia Kości Brawury, a „Nowe
  Okno” przenosi też akcje z listy do poprzednich Okien. W ramce są też przyciski Odpoczynek i Podróż.
- **Relacje** dodają 1 Kość Heroizmu. **Poszukiwania** pytają o rodzaj i rzucają test Handlowania, Wiedzy albo Blefu.
  **Opieka Medyczna** pyta o pacjentów (postacie z żetonem na oglądanej scenie i wskazane klawiszem T) i rzuca test Medycyny, a na karcie w czacie każdy pacjent ma przycisk „Wylecz 1”,
  dopóki starcza sukcesów; prawy klik na „−1” cofa punkt. W oknie każdej akcji jest pole „Licz jako akcję Okna”.
- **Odpoczynek według strony:** każdy sukces leczy 1 obrażenie Fizyczne i 1 punkt Zatrucia, a leczenie najpierw
  zmniejsza pole „Wyleczone magicznie”. Drugi Odpoczynek w tygodniu przypomina, że nie jest darmowy.
- **Cechy plemion:** Współpraca (Leorianie), Niespokojna dusza (Turianie) i A co u ciebie? (Rzeczniacy) to pozycje do
  zaznaczenia w oknie testu.
- **Sprawdźcie szczególnie:** Opiekę Medyczną z pacjentem innego gracza (z MG i bez MG); cofanie punktu; Odpoczynek
  postaci leczonej magicznie; ostrzeżenie ponad limit; wygląd ramki na karcie i karty Opieki w ciemnym motywie; pozycje Współpraca (Leorianie) i Niespokojna dusza (Turianie) w testach Pracy i Treningu.

### Lista akcji Okna i wykup za PD (sprawdzone automatem w Foundry)
- **Lista akcji** w ramce „Czas wolny (Okno)” pokazuje, co postać robiła i co wyrzuciła, np. „Trening: Atletyka 3 → 4: 3 sukcesy,
  zniżka −3 PD”. Kość Heroizmu wydana po rzucie poprawia wynik na liście. Karta trzyma akcje z trzech tygodni: trzy razy
  tyle, ile pozwala ustawienie „Akcje Okna w tygodniu”, i trzy Odpoczynki.
- **„Powtórz”** otwiera od razu okno testu z tym samym wyborem. Trening idzie na następny poziom, a Relacje pytają jak zwykle.
- **Zebrane zniżki** z Treningu są w tej ramce i na zakładce Doświadczenie, z ceną poziomu i przyciskiem „Wykup”.
- **Wykup po rzucie:** karta Treningu w czacie ma przycisk „Wykup poziom 4 za 17 PD”. Zapisuje zniżkę i podnosi poziom.
- **„Wykup za PD”** na zakładce Doświadczenie: lista umiejętności, atrybutów i typów z cenami. Przed zakupem okno pokazuje cenę
  i wolne PD. Gdy brakuje PD albo umiejętność przekroczy 2 × atrybut, ostrzega, ale pozwala kupić.
- **Wykupione poziomy** są zapisane w „Wydane doświadczenie”. Strzałka przy wpisie cofa zakup, tak samo prawy klik na napisie w czacie.

Do odhaczenia:
- [ ] Zróbcie każdą akcję Okna i sprawdźcie, czy wynik na liście zgadza się z czatem. Potem „Powtórz” i „Nowe Okno”.
- [ ] Trening, Kość Heroizmu, „Wykup poziom”: poziom rośnie o 1, a wydane PD dokładnie o cenę z pytania przed zakupem.
- [ ] Kupcie poziom typu: na karcie pojawia się zdolność z tego poziomu. Cofnijcie zakup: PD wracają.

### Praca w Oknie (sprawdzona automatem w Foundry)
- **Przycisk „Praca”** w ramce „Czas wolny (Okno)” pyta o rodzaj: Praca Zarobkowa, Walki, Kradzież albo Alchemia,
  potem o umiejętność, a przy Kradzieży o miejsce. Praca liczy się jako akcja Okna.
- **Praca Zarobkowa:** umiejętność niebojowa, 5 groszy za sukces. Gdy postać ma Rzemiosło z tą umiejętnością, okno
  testu ma zaznaczoną pozycję z nazwą tego Rzemiosła, np. „Rzemiosło: Cieśla: zarobek ×2”. Przycisk „Dodaj do sakiewki” na karcie w czacie dopisuje zarobek, a każde 100 groszy zamienia się w 1 Gryfa.
- **Walki:** 10 groszy za sukces i 1 obrażenie Fizyczne za każdą kość bez sukcesu. Przycisk „Przyjmij obrażenia
  Fizyczne” zadaje je bez Pancerza i Odporności.
- **Kradzież:** Trudność z tabeli jest już wpisana. Udana daje nagrodę za każdy sukces, a nieudana karę: Chłostę
  z przyciskiem obrażeń, Więzienie z liczbą Okien albo przypomnienie, że Kalectwo dodaje MG.
- **Alchemia:** Zestaw Alchemiczny (+2) i Pracownia Alchemiczna (+5) są zaznaczone w oknie testu, gdy postać ma taki
  przedmiot, także w schowku. Karta podaje łączny poziom substancji, a preparaty gracz dopisuje sam.
- **Cechy plemion:** Tołhaj (Kradzież umiejętnością bojową albo Alchemią), Polowanie (darmowa Praca), Trochę boli, ale
  dam radę… (Praca w czasie Odpoczynku), Krąg Walki (Plotkowanie po Pracy) i Bagienna Alchemia (darmowy sukces).
  Arcyalchemia Alchemika ma przypomnienie na karcie Alchemii.
- Prawy klik na napisie po kliknięciu przycisku cofa zmianę sakiewki albo obrażenia.
- **Sprawdźcie szczególnie:** zarobek po Kości Heroizmu wydanej po rzucie; cofanie sakiewki; Chłostę u postaci
  z Pancerzem; Krąg Walki (dwa okna testu po kolei); wygląd karty Pracy w ciemnym motywie; pozycje Współpraca (Leorianie) i Niespokojna dusza (Turianie) w testach Pracy i Treningu.

### Oddanie inicjatywy (sprawdzone automatem w Foundry)
- **Reakcja „Oddanie inicjatywy”** na liście akcji działa w turze postaci. Okno pokazuje uczestników, którzy w tej
  rundzie działają jeszcze po niej (przed jej drugą turą, jeśli to bestia z dwiema turami). Po wyborze postać traci
  Reakcję, tracker stawia ją zaraz za wybraną postacią i zaczyna turę następnego uczestnika.
- Gdy znów przyjdzie kolej na tę postać, dokańcza turę z tym, co jej zostało: Akcje nie wracają, a Krwawienie,
  Podpalenie i efekty końca tury liczą się raz, po dokończonej turze.
- Przy takiej postaci tracker pokazuje klepsydrę z podpowiedzią „Oddał inicjatywę: po …”. W następnej rundzie postać
  wraca na swoje miejsce według rzutu. Liczba inicjatywy się nie zmienia.
- MG ma przy uczestniku, który ma teraz turę, przycisk ze strzałką: to samo oddanie inicjatywy za tego uczestnika.
- Gdy wybraną postać usunięto z walki, oddający zostaje za tym, kto stał przed nią. Gdy MG w trakcie wyboru przesunie
  turę, oddanie się nie udaje i Reakcja zostaje. Oddania nie da się cofnąć: po pomyłce MG ustawia kolejność ręcznie.
- **Sprawdźcie szczególnie:** Krwawienie u postaci, która oddała inicjatywę (ma zadać obrażenia raz); Akcje po
  powrocie; bestię z dwiema turami; oba tryby inicjatywy w ustawieniach; oddanie przez gracza i przez MG; nową rundę, także „następną rundę” w środku
  rundy i przy „pomijaj pokonanych”; usunięcie wybranej postaci z walki.

### Trening w Oknie (sprawdzony automatem w Foundry)
- **Przycisk „Trening”** w ramce „Czas wolny (Okno)” pyta, co postać trenuje. Lista pokazuje każdą umiejętność
  i atrybut z następnym poziomem, jego kosztem i zebraną zniżką, np. „Atletyka 3 → 4: 20 PD, zniżka 3 z najwyżej 10”.
  Trening liczy się jako akcja Okna.
- Po teście karta w czacie podaje zniżkę z tego treningu i ile zebrano razem. Przy 0 sukcesów trening się nie udaje.
  Koszt nie spada poniżej połowy, więc przy 15 PD zniżka wynosi najwyżej 7.
- **„Zapisz zniżkę”** na karcie zapisuje ją na postaci. Koszt na zakładce Doświadczenie maleje dopiero wtedy, gdy
  postać ma ten poziom, a pozycja pokazuje „zniżka z Treningu”. Trening przed zdobyciem PD po prostu czeka.
- Gdy postać dostanie ten sam poziom za darmo (Trening Bojowy, Wzrost Mocy), zniżka z Treningu nie działa (poziom
  i tak nic nie kosztuje), a wraca, gdy cofniecie darmowy poziom.
- **Nauka** nowej zdolności, zaklęcia albo receptury: wpisz nazwę, a karta w czacie przypomni, żeby dodać ją na
  karcie postaci. Bez testu.
- Prawy klik na napisie „Zapisano zniżkę” cofa zniżkę. Cofnięcie „Dodaj do sakiewki” przy Pracy zabiera grosze
  z sakiewki.
- **Sprawdźcie szczególnie:** zniżkę po Kości Heroizmu wydanej po rzucie; dwa treningi tego samego poziomu; podniesienie
  umiejętności i koszt na zakładce Doświadczenie; trening Woli (20 PD × nowy poziom); cofanie zniżki i sakiewki.

### Test ciągły (sprawdzony automatem w Foundry)
- **Ramka „Testy ciągłe”** na zakładce Postać. Przycisk „+” dodaje nowy test ciągły. W jego oknie wpisz nazwę, wybierz
  test (umiejętność, atrybut albo statystykę), cel (ile sukcesów razem) i czas jednej próby, np. „1 dzień”. MG może też
  przeciągnąć gotowy test ciągły na kartę gracza.
- **Kość przy teście** otwiera zwykłe okno testu bez Trudności, z wierszem „Test ciągły: 7 / 15 sukcesów, próba 4
  (1 dzień)”. Sukcesy dopisują się od razu, a karta w czacie pokazuje „+4, razem 11 / 15” i „Cel osiągnięty”.
- **Zwykły test** tej samej umiejętności, atrybutu albo statystyki ma w oknie pole „Dolicz do testu ciągłego”.
- Kość Heroizmu wydana później dopisuje różnicę. Prawy klik na wierszu testu ciągłego w czacie cofa próbę, drugi prawy
  klik przywraca ją. Po Krytycznej porażce karta przypomina o zasadzie, a MG ma przycisk „Zacznij od nowa”, który
  zeruje sumę. Test ciągły nie znika sam po osiągnięciu celu: usuń go z karty, gdy przestanie być potrzebny.
- Testów ciągłych nie ma w Podręczniku. Przygotowuje je MG w swoim świecie, a „Wpisy z Foundry do Podręcznika” je pomija.
- **Sprawdźcie szczególnie:** pole „Dolicz” w zwykłym teście; Kość Heroizmu i prawy klik po rzucie; przycisk „Zacznij
  od nowa” (widzi go tylko MG); wygląd ramki i karty w czacie w ciemnym motywie.

## Jak przyjęliśmy niejasne zasady

Te rozstrzygnięcia są wpisane w system. Jeśli przy stole coś działa inaczej, zgłoście to.
- Odpoczynek kasuje obrażenia Obuchowe. Potem jest test Krzepy, w którym każdy sukces leczy 1 obrażenie Fizyczne
  i 1 punkt Zatrucia. Leczenie najpierw zmniejsza pole „Wyleczone magicznie”, dopiero reszta zmniejsza obrażenia
  Fizyczne. Premia Maści z Zakrzypu leczy tylko obrażenia, nie Zatrucie.
- Postać może mieć najwyżej 3 Krwawienia, każde z własnym poziomem (1–3) i czasem. Na koniec tury zadają razem tyle
  obrażeń, ile wynosi suma poziomów, ale najwyżej 3. Czwarte Krwawienie się nie nakłada i nie odnawia czasu poprzednich.
- Tamowanie Krwawienia: Trudność 2, +1 za każde kolejne Krwawienie. Jeden udany test tamuje wszystkie Krwawienia:
  przycisk „Zatamuj” w ramce „Efekty czasowe” usuwa je naraz.
- Zaskoczony cel bez wolnej Reakcji dostaje +1 do obrażeń.
- Bonus do Inicjatywy (np. z mikstury) dodaje się do wyniku rzutu, jak na Roll20, a nie do liczby kości.
- Remis w ataku wygrywa atakujący (trafienie z Przebiciem 0). Wyjątek: 0 sukcesów ataku na 0 obrony to chybienie.
- Pula Obrony przytomnej postaci to zawsze co najmniej 2 kości, choćby modyfikatory i stany schodziły niżej
  (w trybie stałego progu: próg co najmniej 2). Nieprzytomny się nie broni: atak trafia automatycznie.
- Wiersz tabeli ran to liczba ujemnych punktów Zdrowia w najgorszym momencie: −1 to wiersz 1, −2 to wiersz 2,
  a −6 i niżej to wiersz 6 (Śmierć). Postać, której Zdrowie spadło do dokładnie 0, przeżywa bez rany z tabeli.
- Stan bez własnego czasu trwa, dopóki postać go nie usunie. Unieruchomienie, Przerażenie i Szał trwają do
  Wyzwolenia, także gdy sprawca zginie. Wpis po nałożeniu podaje, jak stan się kończy, a przy Unieruchomieniu też jego
  Siłę: Przebicia, gdy źródło tak mówi, a gdy źródło nic nie mówi, Siłę unieruchamiającego.
- Krwawienie umierającej postaci nie mija samo. Tabelę ran sprawdza się dopiero po zatamowaniu albo uleczeniu.
- Test sporny: remis wygrywa inicjator, ale 0 : 0 nie (tak jak przy ataku).
- Wspieranie: w zasadach najpierw rzuca pomocnik, u nas po teście głównym. Wynik liczy się tak samo.
- Magiczne Gesty klika się przed Inkantacją. Niewykorzystane przepadają z nową turą.
- Splendor dodaje się do Hartu w każdym teście, nie tylko przeciw Wpływowi.
- Przytłaczająca Siła zadaje obrażenia Obuchowe tylko przy chybieniu; trafienie zadaje zwykłe obrażenia.
- Taniec Wiły działa jak okrzyk: Zaskoczenie znika na początku następnej tury Wiły.
- Bestia z dwiema turami w rundzie odzyskuje Akcje i Reakcje na początku każdej z nich.

### Celowanie na przeciwnikach (sprawdzone automatem)
Pomysł kolegi: jak w WFRP4e, karta pokazuje, w kogo się celuje.
- Na zakładce Bitwa jest ramka **Celowanie** z listą przeciwników: portret, nazwa, poziom Celowania (+1 do +3),
  Oznaczenie, Precyzja. Kliknięcie nazwy pokazuje żeton na mapie.
- **Jak dodać przeciwnika:** zaznaczcie jego żeton (klawisz T) i kliknijcie **Celuj** (albo Celowanie na liście
  akcji). Przeciwnik trafia na listę z +1, schodzi Akcja. Przy kilku zaznaczonych żetonach system pyta, w kogo
  celujecie. Bez zaznaczenia powstaje wpis **„Dowolny cel”** (gra bez mapy). Można też przeciągnąć aktora
  z panelu Aktorzy na kartę: wpis z +0, poziom ustawia się strzałkami.
- **Atak** bierze premię tylko z wpisu atakowanego celu (przy kilku celach: pierwszego) i zużywa tylko jego.
  Celowanie na innych przeciwnikach zostaje. Przy ataku jednym rzutem na kilka celów kości z Celowania (także
  Odsłonięcia, Precyzji i atutów przy Oznaczonym celu) liczą się tylko wobec pierwszego celu. Nacięcie rzuca osobno na
  każdy cel i zużywa Celowanie na każdym z nich.
- **Oznaczenie** (Strzelec): przycisk Oznacz albo „Oznaczenie” na liście akcji. Po ataku na Oznaczony cel zostaje
  1 Celowanie. Nowe Oznaczenie zdejmuje poprzednie; Łowca może zaznaczyć pole przy kilku przeciwnikach ręcznie.
- **Odsłonięcie** celu liczy się w oknie ataku każdego atakującego (razem z Celowaniem najwyżej +3) i znika po
  pierwszym ataku, gdy cel się obroni.
- Lista czyści się po zakończeniu walki w trackerze i przy „Resetowaniu Modyfikatorów”. Usunięcie żetonu z mapy
  zdejmuje go ze wszystkich list Celowania (i z walki). Dawne pole Celowania zamienia się samo we wpis „Dowolny cel”.

### Jeden wygląd całego systemu

- Karta postaci, bestii i przedmiotu wygląda jak karta z Roll20: pergamin, burgundowe tytuły, ozdobne ramki
  i czerwone przyciski. W wąskim oknie kolumny na zakładce Bitwa przechodzą jedna pod drugą.
- Ten sam wygląd mają teraz wszystkie okna systemu (test, wybór, podróż, okna magii i obszarów, kreator),
  pasek tytułu każdego okna (burgundowy zamiast czarnego), każda wiadomość w czacie, podręcznik w Foundry,
  okna kompendiów systemu, tabele losowania i cały pasek boczny (czat, tracker walki, katalogi, ustawienia). Działa tak samo przy jasnym i ciemnym motywie Foundry.
- Karta rzutu w czacie nie ma już podwójnej ramki: burgundowy pas z tytułem biegnie przez całą wiadomość pod nazwą
  postaci. Szept ma niebieską ramkę, rzut „na ślepo” przerywaną.
- Mniej czerwieni: części Foundry (pasek boczny, ustawienia, okno kompendium, podręcznik, tabele) mają jasne,
  kremowe przyciski z burgundowym napisem, a ikony zakładek paska są kremowe; burgundowa jest tylko otwarta
  zakładka. Czerwone przyciski zostały na kartach, w oknach systemu, w czacie i w trackerze walki.
- Lista kompendiów nie ma już obrazków Foundry: każde kompendium to wiersz z ikoną i nazwą, a pod nią nazwa pakietu.
  Okno kompendium ma u góry samą nazwę na pergaminie.
- Foldery (w pasku bocznym i w oknie kompendium, np. „Entuzjazm” w Dzikiej Magii) mają ciemniejszy pergamin
  i burgundowy napis. Folder z kolorem nadanym przez MG zostaje w tym kolorze z jasnym napisem.

Sprawdźcie, czy wszystkie napisy da się wygodnie przeczytać, szczególnie w trackerze walki, w spisie stron
podręcznika i w oknach z wieloma polami, przy jasnym i przy ciemnym motywie.

### Drobne poprawki zakładki Bitwa (sprawdzone automatem)
- Nagłówki tabel Ataki i Celowanie są czytelne (wcześniej ciemny tekst na ciemnym pasku).
- Obrażenia broni zapisane jednakowo: „3 + Przebicie Fizyczne”, „0 + Przebicie Obuchowe” (bez broni). Drugi typ
  obrażeń jest bez Przebicia, np. „…, 1 Podpalenie”.
- Żetony bestii i BN-ów dostają kolejne numery („Wilk (1)”, „Wilk (2)”). Działa dla nowo stworzonych aktorów i
  importu z Bestiariusza. Aktorzy stworzeni wcześniej: Konfiguracja prototypu żetonu → Tożsamość → „Dodaj kolejny
  numer” (albo ponowny import z kompendium).

### Zakładka Bitwa: panel walki i przypięte akcje (sprawdzone automatem)
- **Ataki, Magia, Alchemia i Okrzyki** są teraz na samej górze zakładki Bitwa, w jednej ramce z czterema
  przyciskami. Widać tylko wybraną listę, a przy nazwie jest liczba pozycji (np. „Magia 3”). Wybór zapamiętuje
  każda postać osobno: mag otworzy kartę na Magii, wojownik na Atakach.
- **Przypięte akcje:** przy każdej pozycji listy Akcje i reakcje jest gwiazdka. Kliknięcie przenosi akcję do sekcji
  **Przypięte** na górze listy. Ponowne kliknięcie gwiazdki ją odpina. Przypięte widać przy każdym filtrze i nie
  powtarzają się niżej. Akcja z usuniętego przedmiotu po prostu znika z Przypiętych.

### Atak i Przeładowanie za Reakcję (sprawdzone automatem)
- W ramce Ataki przy każdej broni i przy ataku bez broni są dwa przyciski: **A** (Atak, zabiera Akcję) i **R** (Atak
  Okazyjny, zabiera Reakcję). Po najechaniu widać opis. Okno i karta w czacie po kliknięciu R mają tytuł „Atak Okazyjny”.
- Nienaładowana broń ma zamiast nich przyciski ładowania, też **A** i **R**. Karta nie sprawdza, czy postać może
  użyć Reakcji: pilnują tego gracz i MG.

### Pięści do edycji (sprawdzone automatem)
- W ramce Ataki kliknijcie nazwę „Atak bez broni”. Na karcie pojawi się broń **Pięści** z wartościami z zasad i otworzy
  się jej okno: można zmienić obrażenia, typ, cechy, premie, reakcje, nazwę i obrazek.
- Pięści zastępują wiersz „Atak bez broni” i są też w Ekwipunku. Zawsze są pod ręką. Po usunięciu wraca wiersz
  z wartościami z zasad. Kto niczego nie kliknie, atakuje bez broni tak jak dotąd.
- Pole **Atak bez broni** jest w oknie każdej broni, więc tak samo można dodać kopniaka albo ugryzienie. Działają na
  nie atuty do ataków bez broni (np. Pięściarz) i nie ma kary za drugą broń.
- Przy ataku bez broni widać teraz pulę kości.

### Przeładowanie i zacięcie broni (sprawdzone automatem)
- Broń dystansowa ma w oknie broni pole **Przeładowanie (akcje)**: ile akcji trwa ładowanie (muszkiet, kusza, łuk
  długi 2; łuk krótki i proca 1). Broń z kompendium ma je wpisane. **Broń dodaną wcześniej do postaci trzeba
  przeciągnąć z kompendium jeszcze raz albo wpisać liczbę ręcznie.**
- Nowa broń jest **nienaładowana**. W ramce Ataki przy nazwie broni widać jej stan: „0/2”, „1/2” albo
  „naładowana”. Kliknięcie w ten znaczek dodaje jedną akcję ładowania, a prawy klik ją cofa. W ten sposób ustawia
  się stan przed walką, bez wydawania Akcji.
- Gdy broń nie jest naładowana, zamiast przycisków ataku są przyciski ładowania (ikona ze strzałkami): **A** zabiera
  Akcję, **R** Reakcję. Każde kliknięcie to jeden krok ładowania, a czat pisze postęp. To samo robi Przeładowanie z listy akcji. **Szybkie Przeładowanie** łuków
  ładuje za Reakcję.
- Strzał rozładowuje broń. Atak z nienaładowanej broni (np. z listy akcji) jest możliwy, ale karta w czacie
  pisze, że broń nie była naładowana.
- **Zacięcie:** strzał z broni palnej z mniej niż 3 sukcesami zacina broń (Samoróbka: mniej niż 4). Znaczek
  robi się czerwony („Zacięta 0/4” przy muszkiecie), bo zasady wymagają dodatkowego Przeładowania, czyli dwa razy
  więcej akcji. Po pełnym naładowaniu broń jest czysta. Jeśli Kość Heroizmu podniesie wynik tego strzału do
  3 sukcesów, karta sama zdejmuje zacięcie.
- Zdolności archetypów, które zmieniają ładowanie (Harcownik, Łowca, Stalomiot, Strzelec Wyborowy…), nie działają
  same. Na razie stan ustawia się klikiem na znaczku.
- Karta bestii nie śledzi ładowania. Przy broni palnej bestii czat tylko ostrzega o zacięciu.

### Okrzyki wpisane w Foundry i atuty Okrzyków (sprawdzone automatem w Foundry)
- Kompendium „Okrzyki” ma 20 okrzyków, tak jak wpisano je w Foundry. Doszło 7 okrzyków z atutów: Tam!, Przerażający
  Ryk, Przewodzenie, Przywołanie, Prowokacja, Pomoc i Przerażenie. Do Ataku ma teraz „Nałóż” z kością do Ataku.
- **Atut sam dodaje swój okrzyk.** Dodajcie postaci atut Pomoc: na karcie pojawia się okrzyk Pomoc, a na liście akcji
  w zakładce Bitwa jest jedna Pomoc, nie dwie. Usuńcie atut, a okrzyk zniknie. Postać, która miała taki atut
  wcześniej, okrzyku nie dostanie sama: usuńcie atut i dodajcie go jeszcze raz.
- **Reakcja Okrzyku.** Pomoc, Prowokacja i Przewodzenie są na liście reakcji i zabierają Reakcję, a nie Akcję.
- **Przebicia.** Przerażający Ryk, Przerażenie, Prowokacja, Przywołanie i Omamienie liczą efekt z przebić: zaznaczcie
  cele i rzućcie, każdy cel odpowiada Hartem, a karta przy każdym celu pokazuje przebicia. „Nałóż” daje każdemu
  tyle, ile ma przebić (Omamienie: co 3 przebicia).
- **Stan Flankowanie** (z Omamienia): każdy atak na tę postać ma w oknie ataku zaznaczoną Pełną Flankę.

## Co sprawdzić na pierwszej sesji

Automat przeszedł całą tę listę w Foundry v14. Na sesji sprawdźcie, czy działa to tak samo u was i czy wyniki
zgadzają się z tym, jak gracie przy stole.

- [ ] Wpisy dla Podręcznika: okrzyk z karty gracza przeciągnijcie do kompendium świata, kliknijcie kompendium prawym
      przyciskiem i wybierzcie „Zapisz do pliku dla Podręcznika”. Powinien pobrać się plik. Gracz nie ma tego polecenia.
- [ ] Dodawanie z listy: „+” przy okrzykach, wybierzcie Groźbę, jest na karcie. „+” przy recepturach i w polu „Szukaj”
      część nazwy: zostają tylko pasujące. „+” przy Schowku pyta, co dodać, a wybrana rzecz trafia do Schowka. „Stwórz własny wpis”
      otwiera pusty przedmiot do wypełnienia.

- [ ] Lista akcji i reakcji: typ Cień na poziomie 3 nie ma „Niosący Pył”, po awansie na 4 ma. Dodanie Kuszy dodaje
      „Precyzję” do Reakcji, usunięcie ją zabiera. Klik reakcji zmniejsza Reakcje (poniżej zera: podświetlenie).
      „Przeklęty Dotyk” (Charakternik) pyta o Akcję albo Reakcję. Atak Okazyjny z listy zużywa Reakcję.
- [ ] Bronie: klik „W ręku” w Ekwipunku chowa broń i usuwa ją z ramki Ataki i z listy reakcji. Sztylet w cel z Pancerzem 3:
      karta pokazuje „przebicie 1”. Precyzja Kuszą, potem atak: przebicie 2 i Celowanie +1. Szabla z polem
      „Poziomy stanu” = 3 przy 4+ obrażeniach: „Nałóż: Krwawienie (3)”.

- [ ] Celowanie: dwa żetony wrogów, Celuj dwa razy w A i raz w B. Atak na A ma +2, po nim A znika z listy, B zostaje
      z +1. Oznaczenie na A: po ataku zostaje +1. Odsłonięcie 2 na A i Celowanie 2: w oknie ataku razem +3.
      Zakończenie walki czyści listę. Usunięcie żetonu B z mapy zdejmuje B z listy.
- [ ] Dwa wilki z Bestiariusza na mapie mają nazwy „Wilk (1)” i „Wilk (2)”; nagłówki tabel na Bitwie są czytelne.

- [ ] Karta: utworzenie postaci, wpisanie atrybutów, przełączanie zakładek. Czy Zdrowie i Obrona zgadzają się z Roll20?
- [ ] Przeciągnięcie broni i pancerza z kompendium, założenie ich i sprawdzenie, czy zmienia się Pancerz i Obrona.
- [ ] Test umiejętności z Trudnością, potem Kość Heroizmu (prawy klik na rzucie).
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
- [ ] Dwa Krwawienia: dodajcie jedno na karcie (kropla), zakończcie turę postaci i dodajcie drugie. Każde odlicza własne
      tury i znika osobno. Trzy Krwawienia poziomu 2 zadają 3 obrażenia. Przy trzech kropla jest wyszarzona, a kolejne
      z menu tokena albo z broni się nie nakłada i pisze o tym czat. Sprawdźcie też kartę bestii i ciemny motyw.
- [ ] Zaklęcie z „Nakładane stany”: Krwawienie, poziom 2, 5 tur. Po „Nałóż” cel ma wpis z poziomem 2 na 5 tur.
- [ ] Umierający z dwoma Krwawieniami: czas stoi („do zatamowania”). Po usunięciu jednego nic się nie dzieje,
      po usunięciu ostatniego pojawia się jedna karta rany. Uleczenie powyżej 0 usuwa oba i też daje jedną kartę.
- [ ] Krwawienie żywej postaci: po 3 jej turach znika z żetonu i z karty. Używajcie nowo utworzonej postaci, bo starsza
      ma żeton niepołączony z kartą (zmienia się to w ustawieniach żetonu: po angielsku „Link Actor Data”).
- [ ] Start walki: nikt nie jest Zaskoczony. Po włączeniu zasady domowej w ustawieniach wszyscy są Zaskoczeni, a stan
      znika na początku tury każdego z nich. Po zakończeniu walki nie zostaje na nikim.
- [ ] Zatrucie: przy limicie 4 i liczniku 3 wpiszcie na karcie 6. Licznik pokazuje 4, dochodzą 2 obrażenia Fizyczne,
      a wpis w czacie mówi skąd.
- [ ] Obrona i Odskok: w „Szczegółach” dodajcie bonus i atrybut; wartość i pula rzutu rosną.
- [ ] Pancerz z kompendium ma na liście w Ekwipunku typ (lekki, średni, ciężki), a w oknie pancerza da się go zmienić.
- [ ] Tura Zaskoczenia (błyskawica w trackerze, znacznik „nieprzygotowany”): w rundzie 1 przygotowani mają A 1 / R 1,
      nieprzygotowani A 0 / R 0. Od rundy 2 jest normalnie.
- [ ] Ustawienie „Tryb Inicjatywy” przełączone na Roll20: wynik znów ma części dziesiętne.
- [ ] Stany z poziomami w menu tokena.
- [ ] Karta postaci (Bitwa) i bestii: bez stanów widać napis „Brak nałożonych stanów”. Rozwiń „Wszystkie stany”,
      kliknij + przy Osłabieniu: stan jest na górze, a lista zostaje rozwinięta. − do zera: Osłabienie wraca na listę.
      Stan nałożony z menu tokena też pojawia się na górze. Sprawdźcie też w ciemnym motywie.
- [ ] Oślepienie: atak na Oślepiony cel z sąsiedniego pola – zwykła obrona; z dalszego pola – Unik i Parowanie
      zablokowane, obrażenia +1. Oślepiony atakuje cel 2 pola dalej – pojawia się ostrzeżenie.
- [ ] Wilk z kompendium Bestiariusz: import, karta (Atak 6, Obrażenia 3, Obrona 5, Ruch 3, Życie 9), token na scenie,
      atak wilka na postać, obrona i „Zadaj obrażenia”, test Percepcji z zaznaczonym Tropieniem, Nowa tura.
- [ ] Karta bestii: wpiszcie Wolę i Charyzmę, rzućcie Hart, Zwinność, Odskok (zabiera Reakcję) i Bieg przy Prędkości.
- [ ] Widok „Wszystko”: po przewinięciu w dół pasek zakładek zostaje u góry.
- [ ] Zaklęcie: zmniejszcie okno i rozwińcie „Efekt nakładany na cel”. Da się przewinąć do opisu, a „Zapisz opis” go
      zapisuje.
- [ ] Opis: ołówek otwiera edycję, zapisanie ją zamyka. Gdy w trakcie pisania postać dostanie obrażenia, tekst zostaje.
- [ ] Atuty z kompendium: Gruba Skóra podnosi Pancerz o 1, Z Innej Gliny dodaje 2 Zdrowia za poziom Krzepy.
      Przełącznik na karcie wyłącza efekt.
- [ ] Tatuaż Skorpiona: atak bez broni z zaznaczoną pozycją „Tatuaż Skorpiona” zadaje Fizyczne (Pancerz je zmniejsza).
- [ ] Cechy broni na czacie: zaatakujcie Bolą i Halabardą, najedźcie kursorem na każdą cechę na karcie ataku. Pojawia się
      dymek z opisem; przy Boli próg Oszołomienia to 5. Wyślijcie broń na czat z karty postaci: cechy też mają dymki.
      Sprawdźcie jasny i ciemny motyw.
- [ ] Mocna Głowa: Odporność na karcie jest o 1 większa.
- [ ] Stary: Trening umiejętności, której postać nie ma. Okno przypomina o dwóch akcjach Treningu, a karta w czacie pisze, czy to
      pierwsza, czy druga udana. **Starego i Mocną Głowę dodane do karty wcześniej usuńcie i przeciągnijcie jeszcze raz.**
- [ ] Dowódca: przycisk „Okrzyk jako reakcja” na zakładce Bitwa zabiera Reakcję i pisze w czacie.
- [ ] Umieranie: atak Fizyczny do 0 Zdrowia → Nieprzytomność, Krwawienie i wpis „krwawi i umiera”. Krwawienie
      nie znika po 3 turach. Po zdjęciu Krwawienia (albo uleczeniu powyżej 0) pojawia się karta rany z częścią ciała
      z ataku. MG zmienia wiersz strzałkami.
- [ ] Śmierć oznacza MG: przy −6 Zdrowia i niżej karta rany pokazuje Śmierć, a postać nie dostaje stanu „Martwy”. MG
      klika „Oznacz jako martwą” i dopiero wtedy żeton ma czaszkę, a przy towarzyszu przychodzi wiadomość o Osowiałym.
      Przycisk zmienia się w „Zdejmij oznaczenie śmierci”. Gracz go nie widzi.
- [ ] Postać z −10 Zdrowia uleczona o 5 ma −5 i dalej krwawi. Uleczona powyżej 0 przestaje krwawić, a karta rany bierze
      najniższe Zdrowie (−10), więc pokazuje Śmierć. MG może zmienić wiersz strzałkami.
- [ ] Same Obuchowe do 0 Zdrowia: tylko Nieprzytomność, bez krwawienia.
- [ ] Obrona przed testem (nowe): zaznaczcie cel i rzućcie Alchemią. Cel wybiera Obronę, Unik, Parowanie albo „Bez
      obrony”, a karta pokazuje, czym się bronił i kto wygrał. Unik i Parowanie zabierają Reakcję, Zaskoczony nie może
      ich użyć, a Kość Heroizmu obrońcy zmienia wynik. Powtórzcie przy Obronie jako stałym progu. Zwykły atak
      z Unikiem ma działać jak dotąd.
- [ ] Kości z Precyzji (nowe): ustawcie 3 na zakładce Ustawienia i użyjcie Precyzji. Okno ataku ma Celowanie +1
      i Precyzję +2, a po ataku oba wiersze znikają.
- [ ] Test sporny z dwóch rzutów (nowe): dwie postacie rzucają bez zaznaczonych celów. Prawy przycisk na pierwszym teście →
      „Rozpocznij test sporny”, na drugim → „Broń się tym testem”. Potem atak bez celu i Unik z karty przeciwnika: karta
      ataku pokazuje obrażenia, a Reakcja znika tylko raz. Kość Heroizmu na każdej z kart poprawia wynik.
- [ ] Test sporny: z zaznaczonym celem kliknijcie umiejętność, przeciwnik odpowiada przyciskiem. Remis wygrywa
      inicjator. Kość Heroizmu przeciwnika na jego karcie poprawia wynik na karcie sporu.
- [ ] Archetypy: „Dodaj archetyp” i z listy typ Wolni Magowie. Archetyp Mag pojawia się sam. Zmieńcie poziom na 3: poziomy 1–3
      są wyraźne, 4 przygaszony, reszta pod „Dalsze poziomy”. Dymek przy poziomie wysyła opis na czat.
- [ ] Własny archetyp: „Dodaj archetyp” na zakładce Archetyp i „Stwórz własny wpis”, potem „+” przy „brak typu”. Na poziomie 1 archetypu wpiszcie nazwę i efekt
      Obrona +1: zdolność pojawia się przy poziomie, a Obrona rośnie. Zmieńcie nazwę archetypu: typ zostaje z nim połączony.
- [ ] Wojownik na poziomie 4: Parowanie i Zasłona rosną o 1. Po zejściu na poziom 3 premia znika, po powrocie wraca.
- [ ] Efekt czasowy: zaklęcie z efektem Obrona −4 na 2 tury, rzućcie je na zaznaczonego przeciwnika i kliknijcie „Nałóż”.
      Wpis jest na jego karcie, Obrona spada o 4, a po dwóch jego turach wraca.
- [ ] Efekt czasowy ze stanem: „+” w ramce „Efekty czasowe”, w oknie efektu dodajcie Oślepienie i 2 tury. Ikona jest
      na żetonie i znika po dwóch turach postaci. Wyłączenie i usunięcie efektu też ją zdejmuje.
- [ ] Okrzyk z Przerażeniem i zaklęcie ze Zmrożeniem 2 na zaznaczony cel: „Nałóż” daje stan na podaną liczbę tur.
- [ ] Broń z Powaleniem: przy 0 w polu „Od ilu obrażeń” przycisk jest po każdym trafieniu, przy 4 dopiero od 4 obrażeń.
- [ ] Ustawienie „System nakłada sam”: ten sam atak i okrzyk nakładają stan bez klikania, a przycisk jest wyszarzony.
- [ ] Efekt rosnący z wynikiem: okrzyk przeciw Hartowi ze stanem Szał i zaznaczonym efektem Atak +1 na zaznaczony cel.
      Przegrany spór: brak przycisku. Wygrany przy 2 sukcesach: tylko Szał. Przy 6 sukcesach: Szał i Atak +2. Kość
      Heroizmu po nałożeniu zwiększa efekt, a „Nałóż” znów działa.
- [ ] Zaklęcie z zaznaczonym efektem Obrona −1: przy 0 Wzmocnień przycisku nie ma, przy 2 cel dostaje Obronę −2.
- [ ] Broń z zaznaczonym Osłabieniem 1 i atak na dwa cele z różnym przebiciem: każdy przycisk pokazuje inny poziom.
- [ ] Atut z zaznaczonym efektem, użyty z listy akcji: wpiszcie 3 w polu „Ile razy”, opis i nałożony efekt są trzy razy
      większe. Stary okrzyk bez zaznaczeń działa tak jak wcześniej. Pole jest czytelne w jasnym i ciemnym motywie.
- [ ] Mazari: wybór drogi (np. Baran) zamienia poziomy 1, 3, 5, 7 i 10 na zdolności drogi.
- [ ] Drugi typ Maga (np. Biali Magowie): pytanie o zastąpienie, poziom zostaje.
- [ ] Plemię (np. Beregowie): bez pytania Pływanie, Handel i Perswazja na 1, cechy plemienne i Łza Svara na karcie, premie widoczne
      w oknie testu Sterowania i Perswazji (do zaznaczenia).
- [ ] „Wybierz plemię”: okno z listą, ikona książki otwiera opis. Zmiana Beregów na Kharów: Pływanie i Handel wracają
      do 0, a premie Beregów znikają. Umiejętność rozwinięta wyżej zostaje.
- [ ] „Wybierz stan” → Kmieć: pytanie o umiejętność do wyboru. Natura, Zwierzęta i wybrana mają poziom 2, a wydane PD się
      nie zmieniają.
- [ ] Stan Szlachta: ekwipunek (ubiór, sygnet, Plecak, Koce i Skóry, Zestaw Obozowy, nóż, szabla), sakiewka 1 G, Splendor rośnie o 4.
- [ ] Zakładka Doświadczenie: Mag 3 + Wojownik 1 + Szlachta = 160 wydanych PD. Siła 3 dodaje 50, Wola 2 dodaje 40.
      Ustawienie ×5 zmienia koszt typów. Poprawka −20 zmniejsza wydane PD o 20. Gdy PD zabraknie, liczba jest czerwona.
- [ ] Wspieranie: drugi gracz zaznacza swój token i klika „Wesprzyj”. Jego sukcesy dorzucają kości; drugi pomocnik
      nie ma już przycisku (limit 1). Krytyczna porażka pomocnika oblewa test.

- [ ] Magia: ustawcie atrybut i umiejętność magii, utwórzcie zaklęcie (typ Arkana, Poziom 2, Trudność 2) i rzućcie.
      W oknie zmieńcie Wzmocnienia na 1: Trudność rośnie do 4. Po rzucie Koncentracja spada o 1, a Akcje o 1. Kliknijcie
      „Magiczne Gesty” na liście reakcji (Reakcja spada, przycisk się podświetla) i rzućcie jeszcze raz: Koncentracja
      nie spada, a na karcie czatu jest „Magiczne Gesty”. „Zamknięcie formuły” przywraca Koncentrację.
- [ ] Alchemia: przeciągnijcie Antidotum z kompendium; jest w grupie Mikstury, Ilość zmienia się na liście, dymek
      wysyła recepturę z Poziomem i Zatruciem na czat. Poziom Alchemii = Intelekt + Alchemia.
- [ ] Okrzyki: Otucha bez celu – na karcie „Zaliczenia: N” (jedno za każde 3 sukcesy). Groźba z zaznaczonym celem – test sporny, cel odpowiada Hartem.
- [ ] Atut Pomoc na postaci: okrzyk Pomoc dochodzi sam, na liście reakcji jest raz i zabiera Reakcję; po usunięciu atutu okrzyk znika.
- [ ] Przerażający Ryk na dwóch przeciwnikach: każdy rzuca Hart, karta pokazuje przebicia przy każdym, „Nałóż” daje tyle Odskoku, ile przebić.
- [ ] Omamienie wygrane: „Nałóż” daje stan Flankowanie, a atak na ten cel ma zaznaczoną Pełną Flankę. Karta czatu czytelna w ciemnym motywie.
- [ ] Hart, Zwinność, Odskok (zabiera Reakcję) i Bieg rzucają poprawną pulą.
- [ ] Obrona warunkowa i właściwość ataku pojawiają się w oknie jako pozycje do zaznaczenia. Zaznaczone są
      wypisane na karcie czatu w linii „Warunki”.

- [ ] Przyciski A i R w ramce Ataki (nowe): przy mieczu i bez broni A zmniejsza Akcje
      o 1, R zmniejsza Reakcje o 1, a tytuł okna i karty po R to „Atak Okazyjny”. Zamknięcie okna niczego nie zabiera.
- [ ] Pięści: kliknijcie „Atak bez broni”, ustawcie 2 obrażenia Fizyczne i cechę Sieczna. Tabela i karta ataku w czacie
      pokazują nowe wartości, a w oknie ataku nie ma pozycji „Druga broń”. Reakcja wpisana w Pięściach jest na liście reakcji.
- [ ] Atak z listy akcji: z jednym mieczem w ręku i Pięściami atakuje mieczem bez pytania, z dwiema broniami pyta
      i pokazuje też Pięści. Po usunięciu Pięści wraca „Atak bez broni”.
- [ ] Łuk długi „0/2”: kliknijcie R, potem A. Reakcje i Akcje spadają o 1, łuk jest naładowany i pojawiają się
      przyciski ataku. Atak z karty bestii nadal zabiera Akcję.
- [ ] Przyciski A i R są czytelne i mieszczą się obok siebie w jasnym i ciemnym motywie oraz na wąskiej karcie.
- [ ] Ustawienia: wpiszcie Przeszkodę −1 i Ciemność 0. Okno ataku pokazuje −1 i 0, okno Percepcji też 0. Zmęczenie
      zmienione na −2 odejmuje po 2 kości za poziom w testach i Obronie. „Przywróć wartości z zasad” cofa zmiany.

- [ ] Kreator, ustawienia MG: w ustawieniach systemu zmieńcie PD na start na 250 i limit Cech na 30. Nowa postać ma te
      wartości, a stara zostaje przy swoich.
- [ ] Nowa postać gracza: zalogujcie się jako gracz i na liście aktorów kliknijcie „Stwórz postać”. Gdy MG jest w grze, od razu otwiera się
      kreator, a postać należy do gracza. Zamknijcie kreator i kliknijcie jeszcze raz: otwiera się ta sama postać, nie druga.
- [ ] Nowa postać, imię: wpiszcie imię w pierwszym kroku kreatora. Tak samo nazywa się postać na liście i jej żeton.
- [ ] Kreator, stan: zamknijcie okno, które pokazuje się po wyborze stanu. W podsumowaniu jest uwaga, a w kroku „Stan” przycisk
      „Dodaj to, co daje stan” otwiera to okno ponownie.
- [ ] Kreator, przebieg: na zakładce Postać kliknijcie „Kreator postaci” i przejdźcie osiem kroków. Suma „Zostało”
      zgadza się z Punktami Doświadczenia na zakładce Doświadczenie.
- [ ] Kreator, plemię: wybierzcie Beregów, potem Kharów. Cechy Beregów i Łza Svara znikają, a pojawiają się cechy Kharów. Czekoty nie ma.
- [ ] Kreator, wybór: weźcie Luborian i zamknijcie okno z trofeum. W kroku „Plemię” jest przycisk „Dokończ wybór”, a w podsumowaniu
      uwaga. Rzeczniak po wybraniu pochodzenia luborskiego wybiera też trofeum.
- [ ] Kreator, zmiana stanu: weźcie Szlachtę z ekwipunkiem, potem Kmiecia. Szabla i sygnet znikają, a w kroku „Ekwipunek” wydane jest 0 G.
- [ ] Kreator, ekwipunek: rzeczy od stanu i plemienia są za darmo. Dodajcie coś ponad limit stanu: suma jest czerwona,
      a w podsumowaniu jest uwaga. Sakiewka się nie zmienia.
- [ ] Kreator, Bękart: weźcie Szlachtę z ekwipunkiem i dodajcie „Bękarta”. Znikają Szabla i Sygnet, jest ekwipunek kmiecia
      i 20 groszy, a na zakupy 5 Gryfów. Usuńcie atut: wszystko wraca.
- [ ] Kreator, Szabla po dziadku: po dodaniu atutu postać ma Szablę za darmo i Broń Lekką na 2 poziomie bez wydawania PD.
- [ ] Atut z pieniędzmi na gotowej postaci: po przeciągnięciu „Szabli po dziadku” pojawia się pytanie. „Nie” zostawia sam atut.
- [ ] Własny atut: w jego oknie otwórzcie „Na początku gry” i przeciągnijcie przedmiot z kompendium na listę „Postać dostaje”.
- [ ] Zakładka Ekwipunek: wyłączcie przełącznik przy Sygnecie Rodowym. Splendor spada o 2.
- [ ] Kreator, limity: dodajcie Cechy i Zdolności ponad limit. Przekroczona suma jest czerwona, a w podsumowaniu jest uwaga.
      Tworzenie da się mimo to zakończyć.
- [ ] Kreator, zakończenie: niewydane PD trafiają do „Ręcznych poprawek”. „Wróć do tworzenia” w kreatorze (zakładka
      Doświadczenie) oddaje te PD.

Ostrzeżenia w kreatorze i na karcie po waszych uwagach (sprawdzone automatem w Foundry):

- [ ] Kreator, krok 1: nowe pola „Najwyższy poziom atrybutu” (3), „Najwyższy poziom typu” (1) i „Najwięcej archetypów” (2).
      Te same wartości dla nowych postaci MG ustawia w ustawieniach gry. Trzeci archetyp daje uwagę w podsumowaniu.
- [ ] Kreator, krok 6: Siła 3 bez żadnej umiejętności Siły na poziomie 4 świeci na czerwono, a po najechaniu
      myszą widać dlaczego. Tak samo atrybut ponad limit i umiejętność ponad 2 × atrybut.
- [ ] Karta, zakładka Postać: przy takim atrybucie albo umiejętności jest czerwony trójkąt z wyjaśnieniem.
      Po zakończeniu tworzenia limit 3 przestaje obowiązywać, reszta zasad zostaje. Nic nie jest blokowane.
- [ ] Atut, którego wymagań postać nie spełnia (np. Napad bez plemienia Kharów, Szkoła Żmii bez Szkoły Żmii),
      ma czerwony trójkąt w kreatorze (lista do wyboru i dodane atuty) i na karcie, a podsumowanie kreatora
      dopisuje uwagę. Atuty z wymaganiami, których system nie umie sprawdzić (np. „Akcja – Wypad”), są bez trójkąta.
- [ ] Kreator, krok Ekwipunek: nowa grupa „Bez ceny (za zgodą MG)” z niezwykłą bronią (np. Glewia), artefaktami,
      insygniami i wierzchowcami. Na liście przedmiotów są też Magiczna Księga i Modlitewnik: po dodaniu kreator
      prosi o wpisanie ceny, a okno zaklęcia ma pozycję +2 kości do zaznaczenia przy znanym zaklęciu.

Poprawki walki po waszych uwagach (sprawdzone automatem w Foundry):

- [ ] Zasłona dwa razy w turze: na karcie zamiast kratki jest liczba użyć, nagłówek pokazuje np. „+2 Zasłona (2×)”.
      Z tarczą premia tarczy liczy się tylko przy pierwszej Zasłonie, każda następna daje 1 i premie z atutów
      (Zasłona Lewakiem +2 przy każdej). Okno obrony pokazuje sumę. Nowa tura zeruje licznik. Balans Zbrojnego
      daje 2 kości raz na turę, nawet po dwóch Zasłonach, bo tak mówi zasada.
- [ ] Szabla z Nożem w ręku: w oknie ataku pozycja Szermiercza jest odznaczona z dopiskiem „masz też: Nóż”.
      Sama Szabla albo Szabla z tarczą odłożoną: zaznaczona. Kałkan w użyciu też ją odznacza.
- [ ] Okno ataku Panorianina (albo innej premii „za każde…”): liczba straconego Zdrowia jest małym polem w opisie,
      a po prawej widać, ile kości to daje. Zmiana liczby od razu zmienia kości i sumę.
- [ ] Dwa razy „Tam!” tej samej postaci na ten sam cel: Odsłonięcie 2, czas liczy się od drugiego okrzyku.
      Tak samo sumują się Inspiracja, Osłabienie, Zmrożenie i Podpalenie z tego samego źródła.
- [ ] Zaklęcia, Słowa Mocy, modlitwy, okrzyki i preparaty mają przyciski A i R jak broń. A zmniejsza Akcje,
      R zmniejsza Reakcje.
- [ ] Okrzyk z „Kości do puli → Hart”: po okrzyku rzut Hartu (przycisk na karcie albo Wyzwolenie) ma pozycję
      okrzyku z kośćmi, zaznaczoną, do odznaczenia.

**Zasady walki, których pilnuje system** (jeszcze niesprawdzone w Foundry)

- [ ] W walce zaatakujcie dwa razy w turze tą samą bronią białą: przy drugim ataku okno ostrzega, ale pozwala rzucić. Inna broń,
      strzał, rzut i atak bez broni: bez ostrzeżenia. Prawa Łapka ostrzega dopiero przy trzecim ataku.
- [ ] Nałóżcie postaci Paraliż. Użycie Akcji albo Reakcji ostrzega, a następna tura zaczyna się bez Akcji i Reakcji. Wyzwolenie
      przy Paraliżu nie ostrzega i nie zużywa Reakcji.
- [ ] Postać w Szale: „Nałóż” z Przerażeniem nic nie nakłada, a czat pisze dlaczego. Z menu żetonu Przerażenie nadal wchodzi.
- [ ] Święty Młot albo Grzmot z 2 Wzmocnieniami: okno ataku ma jedną pozycję z sumą obrażeń i drugą z Oszołomieniem.
- [ ] Ptaki, Strzyga i Bazyliszek w Bestiariuszu mają własne ikony. Bestia, która już jest w świecie, zostaje przy starej.

**Zgłaszając błąd, napiszcie:** co klikaliście, czego się spodziewaliście i co się stało. Dołączcie zrzut ekranu.
Jeśli pojawił się czerwony komunikat albo coś się nie otwiera, naciśnijcie F12, wybierzcie zakładkę „Console”
i zróbcie zrzut czerwonych linii.

## Kreator postaci

Gracz sam zakłada postać: na liście aktorów klika „Stwórz postać” i od razu widzi kreator. Postać należy do niego. Gracz bez
uprawnienia do tworzenia aktorów potrzebuje MG w grze. Dopóki gracz nie zakończy tworzenia, ten sam przycisk otwiera zaczętą
postać. MG za każdym razem dostaje nową.

Przycisk „Kreator postaci” jest na zakładkach Postać i Doświadczenie. Okno prowadzi przez plemię, stan, archetyp i typ,
atuty, atrybuty i umiejętności oraz ekwipunek. Z boku cały czas widać, skąd postać ma PD, na co je wydała i ile zostało. Cechy
i Zdolności mają osobne sumy i limity, a do tego jeden wspólny. Wybory od razu trafiają na kartę, więc okno można
zamknąć i wrócić do niego później.

### Atuty z nowymi mechanizmami (sprawdzone automatem; sprawdźcie przy stole, czy w grze działa tak samo)

- [ ] Zakładka Bitwa: Kontra ma przycisk w kolumnie „Reakcje”; wykonany atak zużywa Reakcję, a zamknięte okno jej
      nie zabiera. Okno tego ataku ma pozycję „Kontra” z polem na liczbę Przebić z Parowania, a liczba zmienia kości.
- [ ] Niewrażliwy Szał na karcie postaci: zaznaczenie „w Szale” podnosi Pancerz i Odporność, odznaczenie je zabiera.
- [ ] Szczęściarz: zakładka Bitwa pokazuje kość na sesję i „Nową sesję”; wydanie Kości Heroizmu zabiera najpierw ją.
      Po usunięciu Szczęściarza kość na sesję znika i się jej nie wydaje.
- [ ] Okno atutu: pole „Skrypt” ma listę do wyboru. Wybicie: po udanym Parowaniu czat pokazuje „Nałóż” dla
      atakującego. Specjalizacja w Broni: Krótka: atak bronią inną niż Krótka na postać z Krótką ma 1 kość mniej.
- [ ] Rzemiosło: Miecznik z zaznaczonym „przygotowaną bronią” ma w oknie ataku premię, także bez walki w trackerze.
      Po „Zadaj obrażenia” pole przy atucie odznacza się samo i następny atak premii nie ma. Zaszczytne Blizny: Krwawa
      Dziura: pierwsze Krwawienie w walce przepada z wpisem w czacie. Rozpruwanie: drugie „Zadaj obrażenia” temu samemu
      przeciwnikowi w jednej turze nakłada mu Krwawienie. Tysiąc Cięć: okno ataku ma Intuicję i obrażenia broni 0,
      a każdy następny Tysiąc Cięć w ten sam cel ma +1 obrażeń.
- [ ] Inny wynik ataku: z Przytłaczającą Siłą chybiony atak ma na karcie obrażenia Obuchowe i „Zadaj obrażenia”.
      Dwa Sztychy liczą obrażenia z samych Przebić. Rozpoznanie Gruntu po trafieniu zadaje obrażenia z Przebić i stałych premii
      (bez obrażeń broni) i daje atakującemu przycisk „Celowanie +1”. Postawa Róży: „Nałóż na siebie” podnosi Pancerz
      do Krzepy do początku następnej tury.
- [ ] Preparaty w walce (postać zna oliwę albo truciznę jako recepturę): Podpalona Broń jest na liście reakcji, a tatuaże
      Salamandra i Ropucha na liście akcji. Po użyciu i wyborze receptury na karcie postaci jest efekt z nazwą preparatu.
      Okno ataku ma pozycję preparatu, a karta ataku pokazuje jego opis na trafionym (z Salamandrą na każdym celu).
      Gdy ktoś atakuje postać z Salamandrą albo trafia postać z Ropuchą, po obronie czat pokazuje opis preparatu na
      atakującym. Z Salamandrą Podpalenie nie zadaje obrażeń na koniec tury. Akademia Techniczna w Krygu: okno ataku
      bronią palną ma pozycję +1 obrażenia.
- [ ] Automatyczne warunki: z Bezpiecznym Szałem i stanem Szał pozycja w oknie obrony jest już zaznaczona, a Niewrażliwy
      Szał podnosi Pancerz i Odporność bez zaznaczania. Nieruchomy Cel: atak na Unieruchomiony cel ma pozycję +1 obrażenie
      już zaznaczoną. W oknie atutu przy odznaczonym „zawsze” jest lista „Bez warunku / Gdy postać jest w Szale / …”.
- [ ] Atuty magiczne: na karcie postaci jest sekcja „Zdolności magiczne”, a w kompendium atutów folder o tej nazwie.
      Przeciągnięty atut magiczny trafia do tej sekcji, a kreator liczy go do limitu Zdolności.
- [ ] Okno zaklęcia: Siła Mgły, Specjalizacja Magiczna, To mój czar… i Prawdziwa Siła dają pozycje do zaznaczenia,
      które zmieniają pulę (To mój czar… o Charyzmę, Prawdziwa Siła o Siłę). Uświęcony i Nerwy na wodzy mają pozycję
      „Trudność −1”, a Nieokiełznana Emocja „Trudność +1”; po zaznaczeniu Trudność rzutu się zmienia.
- [ ] Charyzmatyczna Obrona: po użyciu Zasłony okno obrony ma zaznaczoną pozycję z różnicą Charyzmy i premii tarczy (bez tarczy: podstawowego 1).
      Bez użytej Zasłony tej pozycji nie ma.
- [ ] Czysty Umysł: pozycja „+1” w oknach obrony, ataku i zaklęcia. Reakcje Kontrczarowanie, Uderzenie (Pięść Bryzara),
      Oplecenie (Przyjazny Splot) i Wyłączenie są na liście reakcji. Furia, Potępiony Cel, Magiczny Strzelec i Kontrola
      Łańcucha mają przyciski w grupie „Darmowe”.

### Poprawki zasad według podręcznika (sprawdzone automatem; sprawdźcie przy stole, czy w grze działa tak samo)

Atuty, broń i bestie, które leżą już na kartach i scenach w świecie, zostają w starej wersji. Żeby sprawdzić poprawkę,
usuńcie je i przeciągnijcie jeszcze raz z kompendium. Wyjątkiem są tarcze: poprawiają się same.

- [ ] Tarcze: z Kałkanem Zasłona i Parowanie mają 2, z Tarczą 3, z Pawężą 4 (premia tarczy zastępuje podstawowe 1).
      Z Puklerzem Zasłona ma 1, a Parowanie 3. Bez tarczy obie mają 1. Tarcza zapisana w świecie przed zmianą dostaje
      premię do Parowania sama po wczytaniu.
- [ ] Charyzmatyczna Obrona: po Zasłonie obrona liczy Charyzmę zamiast premii tarczy, a bez tarczy zamiast podstawowego
      1; z tarczą i bez niej wynik jest ten sam.
- [ ] Szpony (Dotknięty Mgłą): atak pięściami, Kłami, Szczypcami albo Niedźwiedzią Łapą ma +1 obrażenie, atak mieczem nie.
      Pięściarz daje +1 tylko przy pięściach.
- [ ] Atak Okazyjny z atutu (Kontra, Bum, Gotowy do Ataku, Szkoła Sowy, Kły i inne) jest w kolumnie „Reakcje” i zużywa
      Reakcję. Morderczy Taniec nadal go nie zużywa.
- [ ] Wyrwanie: karta ataku Szponem z zaznaczonym „Wyrwanie” ma osobną pozycję obrażeń, którą Pancerz zmniejsza osobno;
      „Zadaj obrażenia” zadaje obie.
- [ ] Szkoła Dębu: atak szablą Bronią Ciężką rzuca Siłą + Broń Ciężka. Tak samo broń Uniwersalna użyta jako Ciężka
      i broń Krótka z Walką Wręcz: okno ataku pisze „Siła zamiast atrybutu broni”.
- [ ] Trening Magiczny u Szlachty: postać traci cały Trening Rycerski, także Sterowanie i Etykietę; po usunięciu atutu
      umiejętności wracają. Zmieniło się też to, co atut daje: patrz „Tworzenie postaci: darmowe atuty i limity”.
- [ ] Leorianin w kreatorze: po wybraniu plemienia system pyta o darmowy Brawurowy Popis, a ten trafia na kartę za 0 PD.
      To samo przy Rzeczniaku leorskiego pochodzenia. Gotowa postać Leorianina dostaje pytanie po „Dokończ wybór”.
- [ ] Rozproszenie (Rozpraszający Krzyk Gryfa): następny atak na Rozproszoną postać nie pozwala na Unik ani Parowanie
      i ma +1 obrażenie, a po tej obronie znacznik znika. Jeśli nikt jej nie zaatakuje, znacznik znika na początku
      następnej tury Gryfa.
- [ ] Taniec Wiły: Zaskoczenie z „Nałóż” znika samo na początku następnej tury Wiły.
- [ ] Królowa Kikimor w walce: w kolejce są dwie jej tury, druga z dopiskiem „(druga tura)” i inicjatywą o 10 mniejszą.
      Rzut inicjatywy za pierwszą ustawia obie, a usunięcie pierwszej usuwa drugą.
- [ ] Tabela ran, nogi 3–5: czat podaje Kalectwo: Podcięta Stopa, Okulawienie albo Utrata Nogi.

### Bestiariusz (sprawdzone automatem; sprawdźcie przy stole, czy w grze działa tak samo)

- [ ] Kompendium Bestiariusz: bestie leżą w folderach grup, a każda otwiera się bez błędu. Zgłoście bestie z pustą
      ikoną.
- [ ] Damokosz: karta pokazuje Pancerz 2 i Obronę 4. Po zaznaczeniu „Obrona z Potężnych Łusek” Obrona rośnie do 6.
- [ ] Atak Warga na cel z Krwawieniem ma już zaznaczone „Łaknienie Krwi” (+1 kość); na cel bez Krwawienia pozycja
      jest pusta. Tak samo „Polowanie” Charta przy ataku na bestię i „Kruczy Spryt” Kruka, gdy Kruk celował w cel.
- [ ] Wilk ma w oknie ataku i w teście Percepcji pozycję „Ciemność” z wartością 0. Postać ze Srebrnookim ma tam −1
      zamiast −2.
- [ ] Gryf: przycisk „Atak Dziobem” otwiera okno ataku z zaznaczonym przebiciem 1 punktu Pancerza; zwykły atak Gryfa
      tej pozycji nie ma.
- [ ] Bazyliszek i Lew: „Zamaszysty Atak” pozwala zaznaczyć 3 cele bez ostrzeżenia, nie odejmuje obrażeń, a obrażenia
      są Obuchowe.
- [ ] Pies: „Schwytanie” liczy obrażenia z samych Przebić, a pozycja w oknie ataku nazywa się „Schwytanie”.
- [ ] Kolczeń Leśny: w teście Ukrywania jest premia „Leśny Kamuflaż (w lesie albo w zaroślach)” do zaznaczenia.

### Zwierzęcy Towarzysze (sprawdzone automatem; sprawdźcie przy stole, czy w grze działa tak samo)

- [ ] Postać z archetypem Władca Bestii: w zakładce Archetyp jest ramka „Zwierzęcy Towarzysze”. Przeciągnij na nią Psa
      z kompendium Bestiariusz: na liście aktorów i w ramce pojawia się „Pies (imię postaci)”, ze Zdrowiem i kosztem więzi
      10 PD (Trudność 2). Przeciągnięcie tej samej bestii poza ramkę dodaje ją do listy celów Celowania, jak dotąd.
- [ ] Wilk z listy aktorów (MG ma na scenie jego niepowiązane żetony) przeciągnięty na ramkę: powstaje nowy aktor
      „Wilk (imię postaci)”, a oryginalny Wilk się nie zmienia. Wrogie żetony Wilka nie mają w oknie obrony Przeczucia
      ani pozycji właściciela, a ich obrażenia nie dają przycisku więzi.
- [ ] Ponowne przeciągnięcie „Pies (imię postaci)” na ramkę tej samej postaci nie robi drugiej kopii.
- [ ] Gracz bez praw do Psa widzi w ramce ostrzeżenie; MG klika „Nadaj prawa właściciela” i ostrzeżenie znika.
- [ ] Karta Psa pokazuje „Zwierzęcy Towarzysz: [imię postaci]”.
- [ ] Postać bez towarzysza nie ma na liście akcji Komend. Z towarzyszem: Atakuj otwiera okno ataku Psa z jego żetonu
      i zabiera Akcję postaci, nie Psa. Drugi Atakuj w tej samej turze walki daje ostrzeżenie.
- [ ] Broń się: Pies ma w ramce „Efekty czasowe” wpis, który podnosi Obronę o jego Intuicję i znika na początku
      następnej tury postaci.
- [ ] Postać z poziomem 2: Przeczucie zabiera Reakcję postaci, a w oknie obrony Psa jest do zaznaczenia „Przeczucie
      (imię postaci)” z Intuicją postaci. Teraz otwiera okno Ataku Okazyjnego Psa.
- [ ] Dwóch towarzyszy: każda Komenda pyta, którego dotyczy.
- [ ] Zadaj Psu obrażenia z karty ataku: wiadomość ma przycisk „Zadaj 1 obrażenie Ogłuszające (więź): [postać]”.
      Kliknięcie zadaje postaci 1 Ogłuszające i przycisk dostaje znaczek ✓. Tak samo w drugą stronę. Gracz, który nie
      jest MG, też może kliknąć przycisk swojej postaci.
- [ ] Oznacz Psa jako martwego (HUD żetonu albo przycisk „Oznacz jako martwą” na karcie rany): czat pokazuje właścicielowi przycisk „Dodaj cechę
      Osowiały”. Kliknięcie dodaje cechę (Intuicja niższa o 1 poziom), a przycisk zmienia się w napis.
- [ ] Pies ma 0 Zdrowia albo mniej: zdejmij mu stan „martwy” i nałóż go znowu (HUD żetonu albo przycisk na karcie rany).
      Nie ma drugiej wiadomości o śmierci.
      Po uleczeniu Psa powyżej 0 Zdrowia kolejna śmierć znowu ją pokazuje. Śmierć właściciela nie daje wiadomości
      towarzyszowi, a druga śmierć towarzysza nie dodaje drugiej cechy.
- [ ] Szybkie podwójne kliknięcie przycisku więzi zadaje obrażenie tylko raz.
- [ ] Okno atutu: rodzaj „Komenda Zwierzęcego Towarzysza” pokazuje cel, nazwę, „Płacisz” i opis. Sprawdźcie
      czytelność ramki „Zwierzęcy Towarzysze” i przycisków więzi w czacie w ciemnym motywie.
- [ ] Psubrat poziomu 1 z Psem: na liście akcji jest „Przytrzymanie” (reakcja). W oknie ataku Psa jest do zaznaczenia
      „Przytrzymanie (imię postaci)”; po zaznaczeniu i trafieniu karta ataku ma przycisk „Nałóż: Unieruchomienie”.
- [ ] Sokolnik poziomu 5 z ptakiem: „Oślepienie” otwiera okno ataku ptaka bez ostrzeżenia o drugim ataku. W oknie są
      „Sokole Oko (imię)” (zaznaczone) i „Oślepienie (imię)”.
- [ ] Treser poziomu 6: Broń się daje towarzyszowi efekt czasowy z Obroną + Intuicją i Pancerzem +2.
- [ ] Asan poziomu 3: w teście Biegania Wierzchowca jest do zaznaczenia „Wyczucie Sterowania (imię)” z poziomem
      Sterowania postaci. Poziom 7: okno ataku Wierzchowca ma pole „Pęd (imię)” na metry (1 kość za każde 2).
- [ ] Atut Zasłona Towarzysza: w oknie obrony towarzysza jest „Zasłona Towarzysza (imię)” (+2 kości), a w oknie obrony
      postaci jej nie ma.
- [ ] Okno atutu albo zdolności: przy efektach Pula, Broń, Stan, Statystyka i Ochrona jest wybór „Działa u”
      (Właściciela albo Towarzysza).

### Zdolności magiczne i obszar zaklęć (do sprawdzenia przy stole)

- [ ] Wolny Mag na poziomie 2: Inkantacja Wolnego Słowa ma zaznaczoną pozycję „Wolne Słowa”, a po rzucie Koncentracja
      nie spada. Przy przygotowanych Magicznych Gestach tej pozycji nie ma.
- [ ] Granatowy Mag na poziomie 2: Intencja Kinetyczna ma pozycję „Telekineza”; przy polu „Liczba Wzmocnień” równym 1 karta czatu pokazuje
      3 Wzmocnienia (w tym 2 darmowe), a Trudność rośnie tylko za jedno.
- [ ] Szary Mag na poziomie 4: Słowo Iluzji poziomu 3 pokazuje w oknie „(dla ciebie poziom 2)”.
- [ ] Nowy Mag dostaje Podstawową Formułę, a Kapłan i Guślarz Podstawową Inwokację; po usunięciu przedmiot nie wraca.
- [ ] Czarownik na poziomie 4 Rozładowuje do 4 punktów Mocy, na poziomie 8 do 6.
- [ ] Formuła z Wiązką: karta efektów ma „Połóż obszar” z linią 1 m + 1 m za Wzmocnienie; żetony w obszarze stają się
      celami. Podstawowa Inwokacja kładzie aurę, która idzie z żetonem.
- [ ] Sfera obejmuje 3 × 3 pola, a z jednym Wzmocnieniem 5 × 5. Stożek i Cięcie dają się obrócić na ukos i wyglądają jak na
      obrazkach na stronie.
- [ ] Szlak kładziecie pole po polu (5 pól), Błyskawicę linia po linii (3 linie). Postać w dwóch częściach dostaje efekt raz.
- [ ] Kontrolowana Sfera, Żywe Łańcuchy i każda formuła z Wyłączeniem: po położeniu okno pyta, na kogo działa zaklęcie.
- [ ] Formuła Bryzara: po drugiej Alokacji nowa karta też ma „Połóż obszar”. To samo w Formule Mokoszy po drugiej Projekcji.
- [ ] Ustawienie „System nakłada sam”: Niebezpieczeństwo i Pole Łańcuchów działają na wszystkich w obszarze zaraz po
      położeniu, a prawy klik na karcie to cofa. Nikt zaznaczony przed rzutem, a stojący poza obszarem, nic nie dostaje.
- [ ] Mag stworzony na starszej wersji: jego Sfera ma „Połóż obszar” bez dodawania słowa jeszcze raz.
- [ ] Emanacje z obszarem kładą to, co jest na obrazku na stronie: Popiół, Żar, Kurz, Dzikie Cięcie i kilka wybranych z listy
      w `docs/OBSZARY-DZIKIEJ-MAGII.md`. Pas i linię połóżcie też na ukos i napiszcie, czy pola się zgadzają.
- [ ] Szpony Śmierci, Pęknięcie, Odpady i Moczary kładziecie z kilku części. Napiszcie, czy to wygodne.
- [ ] Pieśń o Przygodach Damira przy „System nakłada sam”: premię dostają bard i sojusznicy w aurze, a wrogowie nie.
- [ ] Emanacje na „wszystkie postacie” (np. Rozrzewnienie, Kraken, Gotowość) przy „System nakłada sam” trafiają na wszystkich
      w obszarze, także na wrogów i samego maga. Cofnijcie zbędne prawym klikiem i napiszcie, przy których zaklęciach to
      przeszkadza.

### Poprawki po testach automatem i cofanie prawym klikiem (sprawdzone automatem; sprawdźcie przy stole, czy w grze działa tak samo)

- [ ] Atak Lwa, Wargina, Krugara albo Kruka na cel, który ma jakiekolwiek obrażenia Fizyczne albo Obuchowe, ma już
      zaznaczone „Łaknienie Krwi” (+1 kość); na cel bez obrażeń pozycja jest pusta.
- [ ] Maść z Zakrzypu: postać ma maść (ilość 2) i 5 obrażeń Fizycznych. W oknie Odpoczynku jest pozycja „Maść
      z Zakrzypu (sztuk: 2)”; zaznaczcie ją i rzućcie. Przycisk na karcie leczy sukcesy + 3, a maści zostaje 1 (czat
      pisze „zostało: 1”). Zamknięcie okna bez rzutu niczego nie zabiera. Przy ilości 0 maść jest w oknie, ale nie ubywa.
- [ ] Scena w stopach (pole = 5 ft): atak bronią dystansową na cel 20 pól dalej liczy 20 m, a nie 100. Tak samo
      premie „za każdy metr” przebyty w turze.
- [ ] Postać z Rozproszeniem, która stoi tylko na linii strzału Na Przestrzał, nie traci znacznika.
- [ ] Ustawienie świata „System nakłada sam”: udana modlitwa Wiary i formuła Arkanów nakładają swoje efekty na
      zaznaczone cele same, z liczbą Wzmocnień z rzutu.
- [ ] Karta ataku: po „Zadaj obrażenia” przycisk zmienia się w napis „Zadano obrażenia”, a po „Nałóż: Krwawienie”
      w „Nałożono: Krwawienie”. Prawy klik na napisie cofa: Zdrowie wraca, stan znika, przycisk wraca, a w czacie
      pojawia się „<gracz> cofa: …”. Najedźcie na napis: podpowiedź o prawym kliku widzi tylko MG i ten, kto kliknął.
- [ ] Inny gracz (właściciel celu, który nie klikał): prawy klik na napisie nic nie robi i nie otwiera menu czatu.
      Prawy klik w innym miejscu karty dalej otwiera menu (Kość Heroizmu, test sporny).
- [ ] Trafienie, które powaliło postać do 0 Zdrowia (Nieprzytomność, Krwawienie, umieranie), cofnięte prawym klikiem:
      postać znów jest przytomna, bez Krwawienia z umierania, i nie umiera. Czat przypomina o tabeli ran. Oszołomienie
      i Krwawienie z progów obrażeń też znikają. Krwawienie nałożone osobnym przyciskiem z broni zostaje, a system nie
      rzuca na tabelę ran.
- [ ] Postać z 10 Zdrowia: trafienie 12, potem 15, cofnięte pierwsze: Zdrowie −5, postać dalej nieprzytomna i umiera.
      Trafienie 6, potem 8, cofnięte pierwsze: Zdrowie 2, postać przytomna i nie umiera.
- [ ] Cofnięte „Zadaj obrażenia” i kliknięte drugi raz: obrażenia wchodzą znowu, ale trafienie nie liczy się drugi raz
      w pamięci walki (np. Tysiąc Cięć, Rozpruwanie).
- [ ] MG i gracz klikają „Zadaj obrażenia” na tej samej karcie prawie naraz: obrażenia wchodzą raz. Bez MG w grze
      gracz zadaje i cofa obrażenia swojej postaci tylko na karcie, którą sam wyrzucił. Na karcie MG i przy cudzej
      postaci widzi „Ta akcja wymaga zalogowanego MG”, a przycisk zostaje.
- [ ] Tak samo zmieniają się i cofają: „Zadaj obrażenia atakującemu” (kontra), „Celowanie +1” (Rozpoznanie Gruntu),
      „Wylecz N Fizycznych” (Odpoczynek; zużyta maść nie wraca), „Nałóż: …” i „Nałóż na siebie” przy efektach,
      przyciski Więzi Empatycznej, „Przyjmij obrażenia” i „Przyjmij Zmęczenie” (magia), „Zadaj N” na karcie wybuchu
      Petardy. Efekt nałożony „na zaznaczone cele” albo z obszaru ma w ramce napis „Nałożono: <postać>”, który też cofa.
- [ ] „System nakłada sam”: stan z broni albo efekt cofnięty przez MG nie nakłada się drugi raz sam.

### Celowanie przy ataku na kilka celów i Nacięcie (według odpowiedzi doświadczonych graczy)

- [ ] Zamach na dwa cele z Celowaniem 2 na pierwszym: karta ataku liczy całą pulę wobec pierwszego celu, a przy drugim
      pisze, że kości Celowania (2) się nie liczą, i podaje mniejszą liczbę sukcesów. Trafienie i Przebicie drugiego
      celu liczą się z tej mniejszej liczby. Tak samo Młyniec, Szpica, Cięcie i Zamaszysty Atak.
- [ ] Nacięcie (Truciciel) na dwa cele z Celowaniem na obu: jedno okno ataku, potem dwie karty ataku, każda z jednym
      celem i z Celowaniem tego celu. Schodzi jedna Akcja, a Celowanie znika z obu celów.
- [ ] Nacięcie z Inspiracją (1 znacznik): Inspiracja liczy się tylko w pierwszym rzucie, bo drugi nie ma już znacznika.

### Odpowiedzi doświadczonych graczy (sprawdźcie przy stole)

Według odpowiedzi graczy: jeden udany test Medycyny tamuje wszystkie Krwawienia, przy dokładnie 0 Zdrowia nie ma rany
z tabeli, a wpis o nałożonym stanie bez własnego czasu mówi, jak ten stan się kończy. Obszary Pyłu i Petardy mają
rozmiary z podręcznika.

- [ ] Postać z dwoma Krwawieniami: „Zatamuj” w ramce „Efekty czasowe” zdejmuje oba naraz, a czat o tym pisze.
- [ ] Postać umiera przy dokładnie 0 Zdrowia: po „Zatamuj” karta rany pisze, że przeżyła bez trwałej rany, i nie rzuca
      na część ciała. Przy −1 Zdrowia karta pokazuje wiersz 1.
- [ ] Petarda zajmuje 5 × 5 pól; żeton na polu wybuchu jest w strefie 1, żeton obok w strefie 2. Okienko przed
      położeniem pokazuje strefy 0, 1 i 2 m.
- [ ] Pył zajmuje 5 × 5 pól, a Oliwa 3 × 3.
- [ ] Przyszpilenie albo Owinięcie: po „Nałóż: Unieruchomienie” napis podaje „do Wyzwolenia” i Siłę Unieruchomienia
      (przy Przyszpileniu Przebicia, przy Owinięciu Siłę atakującego). Pętla po „Nałóż” pisze w czacie to samo.

### Zmiany według odpowiedzi doświadczonych graczy (sprawdzone automatem w Foundry)

W świecie założonym wcześniej postacie mają stare kopie zmienionych wpisów. Usuńcie z postaci i dodajcie na nowo
z kompendium atuty Łza Szczęścia, Stado Nastrok i Przyszpilenie, a bestię Gryf przeciągnijcie z kompendium jeszcze raz.
Bez tego te punkty zadziałają po staremu.

- [ ] Bereg z Łzą Svara: prawy klik na karcie testu w czacie ma „Wydaj Łzę Svara (jak Kość Heroizmu)”. Kliknięcie
      dodaje kość do testu, a licznik Łez na zakładce Bitwa spada o 1. Bez Łez do wydania tej pozycji nie ma.
- [ ] Łza Szczęścia: w oknie testu (także ataku i obrony) jest pozycja „Łzy Svara: Łza Szczęścia”. Zaznaczona
      wydaje Łzę i dodaje Wola + 1 sukcesów; karta w czacie pisze „Łzy Svara: 1”.
- [ ] Nacięcie na dwa cele z zaznaczoną Łzą Szczęścia: schodzi jedna Łza, a sukcesy z niej ma tylko karta pierwszego
      celu. Tak samo premia Miecznika za pierwsze trafienie liczy się tylko przy pierwszym celu.
- [ ] Rzemiosło: Cyrulik: test Medycyny o Trudności 1 z zaznaczonym atutem. Okno pisze, że Trudność spadła do 0
      i test nie jest potrzebny. Przy Trudności 2 tego napisu nie ma.
- [ ] Rzemiosło: Garbarz z zaznaczonym „w przygotowanej skórzanej zbroi”: pierwsze trafienie liczy Pancerz +1, potem
      pole odznacza się samo, a następne trafienie liczy zwykły Pancerz.
- [ ] Stado Nastrok: w turze Zaskoczenia pozycja +2 kości jest też w oknie obrony.
- [ ] Ustawienie świata „Zasada domowa: powtórzona umiejętność startowa” (MG, domyślnie wyłączone). Włączone: plemię
      i stan z tą samą umiejętnością (np. Atletyka). Kreator na kroku plemienia albo stanu pyta, co wziąć zamiast
      powtórzenia: inną umiejętność tego samego atrybutu na niższym z dwóch poziomów albo PD (PD widać w budżecie jako
      „Za powtórzoną umiejętność startową”). Usunięcie plemienia albo stanu cofa ten wybór.

### System sam liczy stan celu (do sprawdzenia przy stole)

Zmienione wpisy trzeba dodać do postaci na nowo z kompendium.

- [ ] Atak z Zaskoczenia sam zaznacza się w oknie ataku, gdy: Nagły Atak przy Ataku Okazyjnym, Rozwiązanie na
      Unieruchomionego, Taniec Śmierci po jego użyciu w tej walce, Sowia Pułapka po Zasłonie na wroga obok,
      Srebrny Księżyc na cel z Zasłoną.
- [ ] Gawędziarz przy pełnym Zatruciu, Łowca i Fechmistrz po trafieniu z 3 Celowaniami: pozycja w oknie testu
      zaznacza się sama.
- [ ] Litania Palącego Wrogów: po użyciu test liczy +1 obrażeń za każde Podpalenie na celu.
- [ ] Hiena, Warg, Kokon, Obrona Obrońcy: z celem (klawisz T) bez wymaganego stanu albo z Reakcją obronną w tej turze
      system pokazuje ostrzeżenie, ale pozwala użyć.
- [ ] Oprawca z Pognębieniem: po „Nałóż” z Okrzyku na wroga w czacie jest karta Ataku Okazyjnego.
- [ ] Litania Świętego Ognia i Krwawe Gusła (Szeptun, poziom 7, przycisk na karcie każdych Guseł): „Nałóż” zadaje tyle
      obrażeń, ile poziomów Podpalenia albo Krwawienia ma cel; cel bez tego stanu nic nie traci.
- [ ] Wilk i Wilk Alfa: drugie Rozszarpanie podnosi poziom Krwawienia, które już jest, zamiast dodać nowe; przy
      3 poziomach cel dostaje 3 Obrażenia Fizyczne.
- [ ] Mazari, droga Rak (poziom 10): Rozerwanie zadaje obrażenia równe Sile Mazari, a przy celu bez 2 poziomów
      Unieruchomienia ostrzega.
- [ ] Medyk Bojowy: po nałożeniu Analizy Bitewnej na sojusznika premia do Obrony Medyka się odznacza i wraca, gdy
      efekt zniknie u sojusznika.
- [ ] Strzelec Wyborowy: Wybicie z rytmu ma „Nałóż” na karcie ataku tylko przy trafionym, którego strzelec Oznaczył;
      „Widzę was” po Zasłonie w tej rundzie jest podświetlone i samo wskazuje przeciwników obok.
- [ ] Trofeum z Rysia: po trzecim użyciu w walce przycisk przestaje być podświetlony i ostrzega.
- [ ] Prowadzący do Celu z 2 Wzmocnieniami: darmowe Celowanie u dotkniętego kładzie naraz 3 znaczniki (najwyżej do limitu).
- [ ] Biali Magowie (poziom 9), Bezpieczny Splot, Pomocne Przeczucie: ostrzeżenie, gdy cel nie ma Świetlistego Znaku
      maga albo nie stoi na polu Towarzysza.
- **Sprawdźcie szczególnie:** czy zaznaczenia nie pojawiają się, gdy warunek nie jest spełniony (zwłaszcza Sowia
  Pułapka i Taniec Śmierci w kolejnej turze), i czy gracz może je odznaczyć.

### System pamięta, co postać zrobiła w turze (do sprawdzenia przy stole)

Zmienione wpisy trzeba dodać do postaci na nowo z kompendium. Warunki tylko podświetlają przycisk albo pozycję
i ostrzegają przed użyciem, niczego nie blokują.

- [ ] Zbir (poziom 5): po Brudnej Sztuczce w tej rundzie reakcja Grad Ciosów na liście jest podświetlona; to ta sama
      pozycja co z ramki, bez drugiej. Tak samo Mordercze Tempo Stalomiota po dwóch Atakach w turze.
- [ ] Mistrz Stada: Kontratak w czacie po ataku na Mistrza pojawia się tylko wtedy, gdy Mistrz wykonał Przygotowanie
      w swojej ostatniej turze.
- [ ] Prowokator: Tu jestem podświetlone po dwóch Okrzykach w turze. Medyk Bojowy: Bieg Medyka po Ruchu albo
      przesunięciu żetonu. Mazari: Żółwie Tępo, gdy postać się nie ruszała; Atak Żmii tylko raz w turze.
- [ ] Fechmistrz: Szermiercze podświetlone po Przygotowaniu, także w następnej turze.
- [ ] Szarzy Magowie (poziom 10): Podtrzymanie zaklęcia działa jak Przygotowanie (zdolności „po Przygotowaniu” działają).
- [ ] Biali Magowie: po Świetlistym Znaku w tej turze okno zaklęcia ma zaznaczoną premię.
- [ ] Po Pchnięciu (Czekota: Wymach, Halabardnicze Pchnięcie, Długie Pchnięcie, Droga Łańcucha) albo po Zasłonie
      (Kolczasta Ściana) następny atak w tej turze liczy zasięg broni białej o 1 metr większy.
- [ ] Ślizg: przycisk podświetlony po trzecim ataku w turze. Magiczne Celowanie: po dwóch znacznikach Celowania w turze
      pozycja w oknie Inkantacji zaznacza się sama.
- [ ] Mazari, droga Tygrys (poziom 7): po dwóch Krwawych Skokach na różne cele (klawisz T) trzeci skok ma zaznaczony
      koszt „za Reakcję”.
- [ ] Strzelec Wyborowy: Zasiek podświetlony na początku tury, gdy w poprzedniej turze nie było Ruchu z listy.
- [ ] Alchemik: Wycofanie podświetlone po Preparacie (rzut, natarcie, podanie, trucizna). Ofensywna Analiza: każde
      Przygotowanie po Analizie w tej rundzie dodaje 1 kość do pierwszego Ataku po Analizie.
- [ ] Minstrel: Wolność Artystyczna ostrzega przy tym samym Okrzyku co poprzedni; Improwizacja (poziom 9) liczy Okrzyki
      z wcześniejszych tur, aż do powtórzenia.
- [ ] Kawalerzysta: Szybkie sterowanie podświetlone raz na turę i działa jak Sterowanie (Chwila namysłu).
- [ ] Turak: atak w tej samej turze po Turackiej Zasłonie pokazuje ostrzeżenie.
- [ ] Pajęcze Odnóża: darmowy atak podświetlony do pierwszego użycia w turze. Litania Świętej Krucjaty: po „Nałóż”
      dotknięty dostaje kości do Ataku i Obrony za przebyte metry.
- [ ] Beregowie i Rzeczniacy z Beregu: Gniew Morza podświetlony w pierwszej rundzie, kładzie efekt z Szałem, a ten
      znika na początku tury po rundzie bez ataku (czat o tym pisze).
- [ ] Rzeczniacy (Najwierniejsi) i Smołycze: przycisk „Najwierniejsi” wśród darmowych otwiera test Hartu o Trudności 2,
      jest podświetlony raz na rundę, a okno Hartu samo odejmuje kości za użycia w tej walce.
- [ ] Mazari, droga Żmija: Moment Słabości podświetlony po truciźnie z karty ataku w tej turze. Asan: Wyczucie Sterowania
      zaznacza się po Sterowaniu w rundzie. Prószenie: co czwarte zmniejsza Ilość Pyłu o 1. Salamandra (poziom 7):
      po minięciu przeciwnika z preparatem czat daje „Nałóż”.
- [ ] Klucznik: Potężny Atak daje też Precyzję. Prowokator: Rozegranie liczy Okrzyki atakującego w oknie obrony.
- [ ] Granatowi Magowie (poziom 7): Pchnięcie po Przygotowaniu wskazuje postacie wokół. Rzezimieszek (poziom 2): sojusznik,
      który przejdzie przez pole Rzezimieszka, dostaje kartę Mirażu. Wichrzyciel (poziom 8): „Połącz Okrzyki” na karcie.
- [ ] Redest: postać, która w turze się nie ruszyła, dostaje na koniec tury Rozkojarzenie. Litania Nadchodzącego Gniewu:
      dotknięty ma Atak Okazyjny podświetlony po Szarży.
- **Sprawdźcie szczególnie:** czy podświetlenia znikają w następnej turze i czy liczą się tylko działania tej postaci.

### System sam liczy wynik ataku (do sprawdzenia przy stole)

Zmienione wpisy trzeba dodać do postaci na nowo z kompendium, a bestie przeciągnąć jeszcze raz.

- [ ] Kikimora i Dorosła Kikimora: trafienie, które zadało choć 1 Obrażenie Fizyczne, ma na karcie ataku „Nałóż”
      z 2 Obrażeniami Fizycznymi; Królowa Kikimor daje 2 Zatrucia. Trafienie zatrzymane przez Pancerz: bez przycisku.
- [ ] Grzmot, Płomienny Zamach (po „Nałóż na siebie”), Święty Młot i Litania Łamacza Światów (po „Nałóż”): okno ataku
      ma zaznaczoną pozycję ze stanem, a po trafieniu karta ma „Nałóż: stan”. Płomienny Zamach z 2 Wzmocnieniami:
      Podpalenie poziomu 3.
- [ ] Kietlicz: karta ataku ma przy trafionym pozycję „Dodatkowe bijaki (Kietlicz)”: 2 obrażenia za Przebicie, najwyżej 6.
- [ ] Zabójca (poziom 4): atak, który go chybi, daje w czacie „Nałóż” z Odsłonięciem na atakującego.
- [ ] Wichrzyciel (poziom 3): trafienie przeciwnika przez sojusznika daje przycisk Ataku Okazyjnego Wichrzyciela.
      Prowokator (poziom 3): chybienie przeciwnika z efektem jego Okrzyku daje przycisk jego Ataku Okazyjnego.
- [ ] Asan (poziom 6): drugie trafienie towarzysza w tego samego przeciwnika w turze daje w czacie „Nałóż: Oszołomienie”.
- [ ] Okrzyk Tam! bez żadnego sukcesu: „Nałóż” jest na karcie.
- [ ] Bezpośrednie Trafienie: rzut preparatem w przeciwnika, który trafi, ma „Nałóż” z 1 obrażeniem Obuchowym.
- [ ] Mazari (droga Żaba, poziom 7): atak Żabim Skokiem ma na karcie przycisk „Oplucie” na cel.
- [ ] Oprawca (poziom 1) i Pan Kotów (poziom 5): trafienie daje przycisk „Wyzwanie” albo „Natarcie” z kosztem z listy
      akcji. Pan Kotów (poziom 8) po Przygotowaniu w tej turze ma „Natarcie” także po chybieniu.
- [ ] Prowokator (poziom 10): chybiony atak na niego daje przycisk „Drwina”. Treser (poziom 4): chybiony atak na
      Towarzysza pod Komendą „Broń się” daje przycisk „Okazja!”.
- [ ] Rzezimieszek (poziom 3): trafienie przez sojusznika, który flankuje cel razem z Rzezimieszkiem, daje mu przycisk
      Ataku Okazyjnego.
- [ ] Psubrat (poziom 5) i Żmijołap (poziom 5): karta Komendy ma „Nałóż” z Krwawieniem albo z obrażeniami Duszenia
      i Ugryzienia (osobne przyciski).
- [ ] Litanie: Nieuniknionego Ognia (chybienie dotkniętego: „Nałóż: Podpalenie”), Walki z Olbrzymami (chybienie
      ataku na dotkniętego: jego darmowy Atak Okazyjny), Nieudolnych (chybienie dotkniętego: Atak Okazyjny dla
      przeciwnika), Wypalonej Ziemi (trafienie dotkniętego: „Zadaj” dodaje Zatrucie za Obrażenia Fizyczne).
- [ ] Kopia: trafienie ma przycisk rzutu k6; 1–3 łamie kopię, z Kopiejnikiem Eleara (poziom 2) tylko 1–2.
- [ ] Brązowi Magowie (poziom 9): Zamknięcie Formuły Welesa z Przebiciami daje kartę „Nałóż” z leczeniem dla maga.
- [ ] Kapelan (poziom 5): „Nałożenie Dłoni” robi test Magii, zmniejsza Koncentrację i daje „Nałóż” z leczeniem za
      każde 3 sukcesy.
- [ ] Strzyga: atak bez Celowania na nią ma przycisk testu Hartu o Trudności 2; porażka zabiera Akcję.
- **Sprawdźcie szczególnie:** czy przyciski znikają, gdy Kość Heroizmu odwróci wynik, i czy Wichrzyciel ani Prowokator
  nie dostają przycisku przy ataku swojego sojusznika na sojusznika.

### System sam liczy ekwipunek i pierwszą turę (do sprawdzenia przy stole)

Zmienione wpisy trzeba dodać do postaci na nowo z kompendium (bronie, atuty i typy też).

- [ ] Biała Harfa, Biały Łuk, Błyskawica, Klucznik, Srebrny Księżyc: przy puli Siły mniejszej niż 4 okno ataku tą
      bronią ostrzega.
- [ ] Skalpel w Ekwipunku: +1 kość do testu Medycyny. Karabela w Ekwipunku: +1 Splendoru. Wąsata założona: +1 kość
      do Parowania (zdjęta nie daje nic).
- [ ] Potężne Cięcie (z Szablą), Specjalizacja w Broni: Dwuręczna (broń dwuręczna bez własnego Potężnego Ataku), Pazury
      Mazari z drogi Tygrysa (walka wręcz): w walce pozycja Potężnego Ataku podświetla się tylko przy tej broni.
- [ ] Zawsze przygotowany (Wojownik): podświetlony w pierwszej rundzie walki. Dowodzenie Polowe (Dowódca): podświetlone
      w turze postaci z tym samym nastawieniem żetonu. Kołowrót: podświetlony po ataku Szablą i ataku Puklerzem w tej
      rundzie.
- [ ] Szkoła Młyna: Puklerz (broń o nazwie „Puklerz”) w drugiej ręce nie odbiera premii Szermierczej, a atak Puklerzem
      też ją dostaje.
- [ ] Zaczepienie w sobie, Nieustająca Przemiana, Szybki Prefiks: bez tej zdolności Inkantacja w reakcji przy Na Siebie,
      słowie Transformacji albo Wolnym Słowie pokazuje ostrzeżenie.
- [ ] Specjalizacja w Tarczy: Ciężar na karcie mniejszy o 1 za każdą używaną tarczę z Ciężarem.
- [ ] Żelazne Skrzydła: Parowanie z bronią Szermierczą dostaje 2 kości przy Średnim Pancerzu i 3 przy Ciężkim.
- [ ] Tatuaż Raka (Mazari i atut): po „Nałóż” maści Zasłona i Parowanie dają 2 punkty Obrony więcej, ale nie z używaną
      tarczą.
- [ ] Czysty Umysł: bez Mocy w żadnej emocji Obrona, Atak i Skupienie Mocy mają 1 kość więcej; po skupieniu Mocy
      premia znika.
- [ ] Przeładowanie Mocą (Dziki Mag): Ruch na karcie rośnie o 1 m za każdą emocję z Mocą.
- [ ] Tylko Włócznia: po zaznaczeniu „włócznia w obu rękach” okno ataku bronią Drzewcową nie ostrzega o celu 1 m dalej.
- [ ] Wychowanek Akademii: Akademia Salamandry: obszar Oliwy na mapie trwa o 1 turę dłużej.
- [ ] Więź Stada i Sfora: pod ramką towarzyszy ostrzeżenie, gdy jest ich więcej niż Intuicja (Sfora: też Trudność
      ponad 3).
- [ ] Kieł: trucizna nałożona na Kieł ma jedną dawkę więcej.
- [ ] Więcej Prochu (Saper) przy Broni Palnej: okno ataku ma pozycję +2 obrażeń, zaznaczoną po reakcji w tej turze.
- [ ] Mnich: Radosna Pomoc zdejmuje 1 Moc Radości, Oczyszczenie 2 (a „Nałóż” zdejmuje wybraną Przypadłość),
      Uzdrowienie pyta, ile Mocy zdjąć, i wpisuje tę liczbę w „Ile razy”. Przy za małej Mocy ostrzeżenie.
- [ ] Okrzyk Obronny (Herold): po każdym Okrzyku, także nieudanym, przycisk „Nałóż” na siebie; przy drugim Okrzyku
      w turze „Ile razy” ma 2.
- [ ] Paraliż Bojowy: gdy MG rozpocznie walkę, postać ma efekt Unieruchomienia z Siłą 3.
- [ ] Litania Słusznej Odpowiedzi: po „Nałóż” okno ataku dotkniętego ma zaznaczony wiersz, który podnosi Atak do jego
      Obrony z użytą Zasłoną.
- [ ] Dwugłos: okno ataku ma wiersz „podwójny strzał”; po zaznaczeniu obrażenia broni rosną o 4, a atak bierze
      o jedną Akcję więcej.
- [ ] Stróżyciel w ręku: +1 Parowania; po Parowaniu kolejne obrony do następnej tury mają wiersz z tą wartością;
      Obrona sojusznika ostrzega, gdy cel stoi dalej niż zasięg broni.
- [ ] Pierwszy i Ostatni: „Nałóż” obniża Inicjatywę celu w trackerze o 1 (i o 1 za każde Wzmocnienie).
- **Sprawdźcie szczególnie:** czy podświetlenie pozycji listy akcji znika po końcu pierwszej rundy i po zmianie tury,
      i czy ostrzeżenie o towarzyszach odświeża się po zmianie Intuicji.

### Poprawki z listy „Foundry do poprawy” (sprawdzone automatem w Foundry; sprawdźcie przy stole)

- [ ] **Osaczenie:** gdy w trwającej walce postać zostaje Osaczona, na żetonie sama pojawia się ikona, a na karcie stan;
      oba znikają, gdy przeciwnik odejdzie, straci przytomność albo walka się skończy. W oknie obrony jest jedna kara −2.
      Osaczenie włączone ręcznie zostaje, dopóki ktoś go nie wyłączy.
- [ ] **Nastawienie żetonów:** system liczy przeciwników po nastawieniu żetonu. Nowe postacie mają żeton przyjazny,
      a przy pierwszym uruchomieniu świata wrogie żetony postaci graczy i ich towarzyszy zmieniają się na przyjazne
      i MG widzi ich listę. BN-y i postacie, które nie mają jeszcze gracza, zostają bez zmian: ich nastawienie MG ustawia
      w konfiguracji żetonu. Nowy towarzysz dostaje takie nastawienie jak jego właściciel.
- [ ] **Kość Heroizmu po nieudanej Inkantacji Wiary:** gdy zmieni porażkę w sukces, Litania i Koncentracja wracają,
      Zmęczenie za Świętokradztwo znika, a na karcie pojawia się „Połóż obszar”. Akcja nie jest pobierana drugi raz.
      Jeśli postać zaczęła już inne zaklęcie, system niczego nie przywraca i pisze o tym.
- [ ] **Kość Heroizmu po nieudanym czarze innym niż Wiara:** nieudane Wyładowanie wraca razem z Mocą i działa jak udane,
      Skupienie dostaje punkt Mocy za każdy dodatkowy sukces, a Pieśń, która dzięki kości się udała, dodaje Moc. Przy Arkanach maleją
      albo znikają obrażenia za brakujące sukcesy i odchylenie; przyjęte już obrażenia system cofa. Lista słów wysłana
      wcześniej na czat się nie zmienia. Skutki rzuconego już Wybuchu Mocy cofnijcie ręcznie.
- [ ] **Taranowanie (Elear):** wskażcie przeciwnika i kliknijcie pozycję na liście akcji. Otwiera się test Sterowania
      z wybraną „Obroną celu”.
- [ ] **„Na Kogoś” i inne słowa przeciw Obronie:** w oknie testu od razu jest wybrana „Obrona celu”, a cel broni się
      przyciskami w czacie.
- [ ] **Wolne Słowa** mają przy nazwie liczbę Wzmocnień, np. „Ogień +2”.
- [ ] **Karta bestii:** Atak Okazyjny (R przy Ataku), Przygotowanie i Zasłona.
- [ ] **Kreator, krok „Atuty”:** „Ukryj niedostępne” chowa cechy i zdolności, których wymagań postać nie spełnia.
- [ ] **Okno walki:** „Zakończ spotkanie” mieści się w jednej linijce.

### Obszary Emanacji, wymagania i Kapłan (do sprawdzenia przy stole)

- [ ] **Obszar Emanacji rośnie sam za Przesycenia.** Fala Mocy z 2 Przesyceniami: „Połóż obszar” daje pas długi na
      8 metrów zamiast 4. To samo przy 67 Emanacjach z przyciskiem „Połóż obszar”, np. Ryk Narwii, Krąg Płomieni, Wulkan.
      **Emanacje dodane do karty wcześniej usuńcie i przeciągnijcie jeszcze raz z kompendium,** bo stare mają dawny rozmiar
      albo nie mają przycisku.
- [ ] Atut Wyrwanie u postaci ze Szpiegiem albo Szpetnym, ale bez Szponu: jest ikona niespełnionych wymagań.
- [ ] **Kapłan na Przekleństwach:** na początku jego tury czat pokazuje kartę „Wezwania trwają”. Zaznaczcie postacie, które
      stoją w obszarze Inwokacji, i kliknijcie „Nałóż”: Zmrożenie (Mroźny Płomieniu) albo Osłabienie (Poskromicielu Silnych)
      rośnie o 1 poziom, najwyżej do 3. Napiszcie, czy to nie za mocne.

### Atak Okazyjny za Przeładowanie i krytyczną porażkę (do sprawdzenia przy stole)

Gdy w walce ktoś przeładowuje obok wroga z bronią białą w ręku (bestia liczy się zawsze), karta Przeładowania w czacie ma
przycisk „Atak Okazyjny” dla każdego takiego wroga. Przycisk widzą MG i gracz, do którego należy atakujący. Klik zabiera
Reakcję, a do wyboru jest tylko broń biała i atak bez broni. **Strzelcowi przeciągnijcie z kompendium jeszcze raz archetyp i typ
i potwierdźcie zastąpienie,** bo zapisane na karcie nie znają tej zmiany.

- [ ] Kusza obok uzbrojonego wroga: przycisk jest po każdej akcji ładowania, z przycisków A i R przy broni i z listy akcji.
- [ ] Wróg stoi dwa pola dalej, nie ma broni w ręku albo nie trwa walka: przycisku nie ma.
- [ ] Strzelec od 7 poziomu: zamiast przycisku karta pisze, że Przeładowanie nie prowokuje Ataku Okazyjnego.
- [ ] Zwiadowca, „Przeładowanie w Biegu”: liczą się wrogowie obok pola, z którego żeton ruszył w tej turze.
      Okno ataku może ostrzec o zasięgu, bo mierzy odległość do obecnego miejsca Zwiadowcy. To ostrzeżenie pomińcie.

Tak samo działa krytyczna porażka w walce, czyli rzut bez żadnego sukcesu: przycisk jest na karcie testu, pod napisem
„Krytyczna porażka”.

- [ ] Test umiejętności, atak i obrona bez sukcesu obok uzbrojonego wroga: karta ma przycisk. Przy jednym sukcesie go nie ma.
- [ ] Kość Heroizmu, Kość Brawury, Łza albo Wsparcie dodaje sukces: przycisk znika.
- [ ] Wróg ma krytyczną porażkę obok postaci gracza: przycisk widzi ten gracz. Gdy MG rzuca prywatnie, gracz nie widzi nic.
- [ ] MG ukrył żeton tego, kto rzuca, przeładowuje albo inkantuje: czat nie podpowiada Ataku Okazyjnego.
- [ ] Postać trzyma kuszę i szablę: Atak Okazyjny z przycisku bierze szablę.

### Poprawki po testach wersji 0.14 (sprawdzone automatem w Foundry; sprawdźcie przy stole)

- **Akcje i Reakcje:** kliknijcie liczbę A albo R na karcie postaci i bestii. Lewy klik odejmuje, prawy dodaje.
- **Bieg** to czerwony przycisk. Po rzucie zabiera Akcję, a zamknięte okno niczego nie zabiera.
- **Numery przeciwników:** przeciągnijcie kilka razy tę samą bestię z kompendium na scenę. Każda ma mieć inny numer.
- **Kto ma Reakcję:** podczas walki żeton ma w rogu tarczę. Czerwona znaczy, że Reakcja jest, szara przekreślona, że jej nie ma.
  To samo widać na liście walki. MG może to wyłączyć graczom w ustawieniach świata („Gracze widzą reakcje wszystkich”).
- **Zmień wynik ręcznie:** prawy przycisk na karcie rzutu. Wpisujecie liczbę kości albo sukcesów. Karta pokazuje, jaki wynik
  był przedtem. Sprawdźcie też obronę i test sporny: wynik ma się zmienić także na karcie ataku.
- **Zmień cel na wskazany:** wskażcie klawiszem T właściwy żeton i kliknijcie prawym przyciskiem kartę ataku albo testu
  spornego. Rzut zostaje, a nowy cel się broni. Po zadaniu obrażeń trzeba je najpierw cofnąć.
- **Zaskoczony:** napis jest przy celu od razu po ataku, a gdy cel nie ma wolnej Reakcji, przy obrażeniach widać +1 za Zaskoczenie.
- **Taniec Ostrzy, Szkoła Dębu i podobne atuty:** okno pokazuje od razu nową umiejętność zamiast zwykłej. Po odznaczeniu
  pozycji atutu wraca zwykły rzut.
- **Pocisk:** okno Alokacji samo dodaje kość za każde Wzmocnienie Pocisku.
- **Wymagania atutów** w kreatorze, w oknie przedmiotu i na zakładce Archetyp można kliknąć, żeby przeczytać opis.

### Uwagi z testów wersji 0.16 (do sprawdzenia przy stole)

- [ ] **Okno testu:** kliknijcie nazwę pozycji. Zaznacza się tak samo jak po kliknięciu kwadratu.
- [ ] **Pozycje bez kości** (np. Trofeum z Niedźwiedzia) nie mają pola liczby. Po prawej stoi „+1 obrażenie”.
- [ ] **Skąd te obrażenia:** po trafieniu rozwińcie tę linijkę na karcie ataku. Widać broń, Przebicia, każdą premię z nazwą
      i to, co odjął Pancerz.
- [ ] **Doświadczenie:** wpis w „Zdobyte doświadczenie” i w „Ręczne poprawki” rozwija się i ma duże pole na opis.
- [ ] **Bestia:** karta ma ramkę „Celowanie” z przyciskami i listą celów, tak jak postać.
- [ ] **Ekwipunek:** przeciągnijcie rzecz z „Przedmiotów użytkowych” do „Schowka” i z powrotem. Ciężar zmienia się od razu.
- [ ] **Szkoła Proporca** kosztuje 30 PD, a „Tylko Włócznia” 20 PD.
- [ ] **Brudne Sztuczki** (postać i bestia): przycisk pyta o Odepchnięcie, Schwytanie, Powalenie albo Oślepienie. Zaatakujcie bez
      broni: zostają tylko obrażenia podstawowe, a karta podaje metry albo ma „Nałóż”.
- [ ] **Unieruchomienie** z Bata, Boli, Kiścienia, Czekoty i Kietlicza: po reakcji następny atak ma przycisk „Nałóż: Unieruchomienie”
      z Siłą równą Przebiciom. Tak samo u Gryfa, przeciągniętego jeszcze raz z kompendium.
- [ ] **Trofeum z Niedźwiedzia i Sprawności Bojowe** w walce liczą reakcje same: po dwóch Szybkich Przeładowaniach Łuku Długiego okno ataku ma przy
      nich „2”. Po ataku liczenie zaczyna się od nowa. Trofeum i Sprawności, które są już na karcie, dodajcie jeszcze raz z kompendium.
- [ ] **Falująca Zasłona** otwiera test Występów, a „Nałóż na siebie” daje tyle Obrony, ile sukcesów. Atut też dodajcie jeszcze raz.

### Zmiany zasad ze strony (do sprawdzenia przy stole)

Okrzyki, typy Herolda i Specjalizację, które są już na karcie, dodajcie jeszcze raz z kompendium.

- [ ] **Obelga** daje Urazę. Gdy obrażona postać atakuje kogoś innego niż krzyczący, okno ataku samo zaznacza kary.
- [ ] **Groźba** zmniejsza Ruch przeciwnika. Przerażona postać dostaje przypomnienie, gdy stanie obok źródła, a Wyzwolenie
      Hartem ma Trudność 2.
- [ ] **Inspiracja i Osłabienie**: 3 znaczniki to 3 kości, po teście zostają 2, a na końcu tury postaci reszta znika.
- [ ] **Dwa takie same Okrzyki** na jednej postaci: działa tylko silniejszy.
- [ ] **Specjalizacja: broń Uniwersalna**: przy ataku Bronią Lekką dochodzi Siła, a przy Broni Ciężkiej Zręczność.
- [ ] **Oprawca**: od 3 poziomu po „Nałóż” z Okrzyku jest karta z Atakiem Okazyjnym, od 6 trafienia w tej turze dają Okrzykowi
      Wzmocnienia, a od 10 pierwszy taki atak w turze nie zużywa Reakcji.
- [ ] **Chorąży**: po Przygotowaniu Okrzyk na Sztandar wraca kartą na początku następnej tury.
- [ ] **Kołczan** jest w kompendium przedmiotów i liczy pociski, a opis pływania, wspinaczki i niszczenia przedmiotów w kompendium zasad.

### Zaskoczenie, Ruch i Wyzwolenie (do sprawdzenia przy stole)

- [ ] **Zaskoczony** z wolną Reakcją nie dostaje dodatkowego obrażenia. Po wydaniu Reakcji dostaje.
- [ ] **Ruch** na karcie postaci i bestii maleje o 1 m za każde Zmrożenie, a przy Powaleniu wynosi 1 m. Dymek podaje Ruch bez stanów.
- [ ] **Przerażenie i Szał**: po udanym Wyzwoleniu Hartem jest przycisk „Zdejmij”, a po nieudanym „Zapisz niższą Trudność”.
      Następne okno testu ma już nową liczbę.
- [ ] **Iluzja**: wpiszcie Trudność przy Wyzwoleniu Percepcją. Po porażce i kliknięciu postać ma wpis „Iluzja” z niższą Trudnością.
- [ ] **Dwie postacie trzymają jedną**: okno pyta, komu się wyrywacie, a Unieruchomienie od drugiej zostaje.
- [ ] Prawy klik na napisie po kliknięciu przywraca stan i poprzednią Trudność.

### Tworzenie postaci: darmowe atuty i limity (do sprawdzenia przy stole)

Gotowe postacie same się nie zmienią: poprawki przenosi na nie „Odśwież z kompendium”.

- [ ] Szlachta: po wybraniu stanu na karcie jest Czytanie i Pisanie, a okno pyta o rodzaj broni do Specjalizacji. Oba atuty kosztują
      0 PD. Po zmianie na Kmiecia znikają.
- [ ] Mieszczanin: okno pyta o Rzemiosło, a karta dostaje jego umiejętność na 2 poziomie. Przy Skrybie dochodzi Czytanie i Pisanie.
- [ ] Trening Magiczny u Szlachty: Specjalizacja w broni znika, okno pyta o Specjalizację Magiczną i trzy razy o zaklęcie. Przy
      zaklęciu na zbyt wysokim poziomie jest ostrzeżenie. Po usunięciu atutu wraca pytanie o broń.
- [ ] Zamknijcie jedno z tych okien. W kreatorze jest przycisk „Dokończ wybór”, a w podsumowaniu uwaga, czego brakuje.
- [ ] Dziecko Dziczy ustawia Intuicję 2, a Dziecko Ulicy Zręczność 2, bez kosztu PD. Trzeci poziom kosztuje tyle co zawsze.
- [ ] Mieszaniec u Rzeczniaka: okno pyta o drugie Pochodzenie, bez Starorzecznego i bez tego, które postać ma.
- [ ] Licencjonowany Mag pyta o 3 Słowa Mocy, Licencjonowany Bard o 3 Emanacje. Krąg Żywiołów dodaje cztery słowa żywiołów,
      a Bliźniacze Szkoły i Bliźniacze Drogi swoje dwa atuty.
- [ ] Limity w pierwszym kroku kreatora: ustawcie „liczba sztuk”, potem „bez limitu”. Darmowe atuty nie liczą się do limitu.
- [ ] Cechy negatywne za 60 PD przy limicie 50: kreator i zakładka Doświadczenie piszą, że przepada 10 PD.
- [ ] Ustawienia systemu: zmieńcie rodzaj limitu dla świata. Nowa postać go ma, a stara zostaje przy swoim.

### Odśwież z kompendium (do sprawdzenia przy stole)

Postacie z wersji 0.16 dostają nim poprawki. Automat sprawdził go w Foundry na rzeczach z 0.16. Przed pierwszym użyciem zróbcie kopię świata.

- [ ] Karta postaci, zakładka „Ustawienia”: przycisk pokazuje listę różnic, np. „koszt PD: 20 → 30”. Opis się rozwija i widać obie wersje.
- [ ] Zmieńcie ręcznie opis albo koszt nowej rzeczy. Na liście jest odznaczona, z dopiskiem „zmienione ręcznie”.
- [ ] Po odświeżeniu zostają liczba sztuk, włączniki, poziomy i koszt 0 darmowych atutów.
- [ ] Szlachcic z 0.16: „Szlachta: na początku gry” dodaje Czytanie i Pisanie i pyta o Specjalizację w Broni. Pieniądze się nie zmieniają.
      Gdy postać ma już taki atut, pozycja jest odznaczona i pisze dlaczego.
- [ ] Karta bestii ma ten przycisk na dole, a MG ma „Odśwież karty” na liście aktorów.

### Ekwipunek: miejsca na rzeczy (do sprawdzenia przy stole)

Automat sprawdził to w Foundry, oprócz przeciągania prawdziwą myszą. Przed pierwszym użyciem zróbcie kopię świata.
Na starych kartach może wzrosnąć Ciężar: każda sztuka zajmuje osobne miejsce, więc np. „Strzały” w ilości 20 mocno obciążą
postać. Pociski trzymajcie w Kołczanie, a zapas w Schowku.

- [ ] Otwórzcie starą postać. Wszystkie rzeczy są na zakładce Ekwipunek, a broń trzymana w ręku nadal ma „W ręku”.
- [ ] Dodajcie czwartą broń. Przy „Uzbrojenie” jest „4 / 3 · +1 Ciężaru”, a broń stoi pod siatką na liście „Ponad limit”.
- [ ] Przeciągnijcie rzecz do Plecaka i z powrotem. Przy wyjęciu system przypomina o akcji Interakcji.
- [ ] Pas Stalomiota: nóż przeciągnięty do pasa zajmuje miejsce na przedmiot użytkowy. Pas Alchemika: mikstura zajmuje miejsce na broń.
- [ ] „Dobądź” i „W ręku” zużywają Reakcję. Bez Reakcji jest ostrzeżenie, ale broń się zmienia. Shift+klik nie zużywa Reakcji.
- [ ] Strzelcie z łuku. Z Kołczanu znika jeden pocisk, a karta ataku pisze, ile zostało. Prawy klik na tym napisie oddaje pocisk.
- [ ] Strzelcie bez Kołczanu albo z pustym. Okno ataku ostrzega. Przy rzucie nożem ostrzeżenia nie ma.
- [ ] Na starej karcie kliknijcie „Rozpakuj” przy Zestawie Podróżnym. Pojawia się Plecak, a w nim Koce i Skóry i Zestaw Obozowy.
- [ ] Zmniejszcie okno karty. Obie kolumny układają się jedna pod drugą i nic nie wystaje.

### Rzut i cios bronią miotaną (do sprawdzenia przy stole)

Bronią z cechą „Miotana” można uderzyć albo rzucić. W oknie ataku wybiera to pozycja „Rzut”.

- [ ] Stańcie 5 m od celu i zaatakujcie Sztyletem. „Rzut” jest zaznaczony, a okno nie ostrzega o zasięgu.
- [ ] Stańcie obok celu. „Rzut” jest odznaczony, a okno liczy flankę z mapy.
- [ ] Zaznaczcie i odznaczcie „Rzut” w otwartym oknie. Przy rzucie znika flanka i pojawia się ostrzeżenie, że cel stoi obok.
  Przy ciosie jest odwrotnie. Zmiany wpisane przy innych pozycjach zostają.
- [ ] Rzućcie bronią. Karta ataku ma dopisek „Rzut”. Przy ciosie go nie ma.
- [ ] Zaatakujcie z Shiftem, bez okna. Daleki cel dostaje rzut, a bliski cios.
- [ ] Zaatakujcie bez żetonów na mapie. „Rzut” jest odznaczony i trzeba go zaznaczyć samemu.
- [ ] Nacięcie na kilka celów: wybór „Rzut” z okna dotyczy każdego z testów.

### Broń po rzucie (do sprawdzenia przy stole)

Rzucona broń znika z ręki i trafia na listę „Rzucone” w Ekwipunku oraz pod tabelę ataków w Bitwie.

- [ ] Rzućcie bronią w przeciwnika. Przed jego obroną przy broni jest napis „broń rzucona w: …”.
- [ ] Przeciwnik obrywa: napis zmienia się na „broń utkwiła w: …”. Obronił się: „leży przy: …”. Rzut bez celu: „leży na ziemi”.
- [ ] Zmieńcie wynik na karcie ataku Kością Heroizmu, ręcznie albo zmianą celu. Napis przy broni zmienia się razem z kartą.
- [ ] Rzućcie w postać innego gracza i niech broni się ze swojego konta. Napis zmienia się u rzucającego. MG musi być w grze.
- [ ] Kliknijcie „Podnieś”. Broń wraca do ręki, znika jedna Reakcja, a czat mówi, że postać podnosi broń z ziemi albo wyrywa ją
  z przeciwnika. Z Shiftem broń wraca bez Reakcji i bez wpisu na czacie.
- [ ] Wyrwijcie broń z przeciwnika, który stoi daleko. System ostrzega, ale pozwala.
- [ ] Kliknijcie „Zwróć”. Broń wraca do Uzbrojenia, ale nie do ręki, i nic nie kosztuje.
- [ ] Otwórzcie Dobycie z rzuconą bronią. Okno pokazuje, gdzie leży. Z Podwójnym Dobyciem można podnieść dwie naraz.
- [ ] Zaatakujcie bronią, która jest rzucona. System ostrzega, ale pozwala.
- [ ] Rzućcie Nacięciem w kilka celów. Broń utkwi w pierwszym trafionym.

### Atuty przy podnoszeniu broni (do sprawdzenia przy stole)

Postać, która kupiła te atuty wcześniej, potrzebuje najpierw przycisku „Odśwież z kompendium”.

- [ ] Specjalizacja w Broni Miotanej: wyrwijcie rzuconą broń z przeciwnika. Na karcie w czacie jest „Zadaj obrażenia”: podstawowe
  obrażenia broni, bez Pancerza. Przycisk działa raz, a prawy klik na napisie „Zadano obrażenia” je cofa.
- [ ] Podnieście broń, która leży na ziemi. Przycisku obrażeń nie ma.
- [ ] Krwawe Wyrwanie: na tej samej karcie jest „Nałóż” z Krwawieniem na tego przeciwnika. Nie trzeba go zaznaczać.
- [ ] Odruch Obronny: po podniesieniu i po wyrwaniu broni na karcie jest przycisk darmowej Zasłony. Działa raz i nie zużywa Akcji.
- [ ] Odebranie: przy rzuconej broni jest drugi przycisk. Broń wraca do ręki, a Reakcja zostaje.
- [ ] „Dobycie broni miotanej” i „Odebranie” na liście akcji podnoszą rzuconą broń. Przy kilku broniach pyta okno. Gdy nic nie jest
  rzucone, tylko piszą w czacie, jak dawniej.
- [ ] Wyrwijcie dwie bronie naraz z Podwójnym Dobyciem. Każda ma swoje przyciski.

### Skrzydła: kilka broni w jednym rzucie (do sprawdzenia przy stole)

- [ ] Mazari z Drogą Sokoła na 10 poziomie trzyma kilka różnych broni miotanych. Po zaznaczeniu „Rzut” okno ataku pokazuje nazwę
  każdej z nich. Każda zaznaczona odejmuje 2 kości. Przy ciosie tych pozycji nie ma.
- [ ] Po trafieniu karta podaje obrażenia każdej broni osobno, z jej nazwą. Przebicia liczą się raz.
- [ ] Wszystkie rzucone bronie są na liście „Rzucone” i mają ten sam napis. Zmienia się u wszystkich, gdy zmienicie wynik na karcie.
- [ ] Broń z liczbą w polu „Amunicja”: w oknie wpisuje się, ile sztuk leci. Tyle ubywa z tej liczby. Zwykły cios
  nic nie zabiera, a po rzucie ostatniej sztuki broń wychodzi z ręki.

### Wzmocnienia, koszt poziomów, bestie, notatki MG i pakiety (do sprawdzenia przy stole)

- [ ] Rzućcie zaklęcie, które rośnie ze Wzmocnieniami. W oknie i w czacie jest „Liczba Wzmocnień” ze strzałkami. Strzałka
      zmienia liczbę o 1, a w oknie od razu zmienia się Trudność. Przy Emanacji jest „Liczba Przesyceń”. Postać, która ma już Słowo Walnięcie, Smagnięcie,
      Trzaśnięcie, Przyciśnięcie albo Żywe Drzewa, musi je „Odświeżyć z kompendium”, żeby zobaczyć „Liczbę metrów”.
- [ ] Zakładka Doświadczenie, „Wykupione poziomy”: zmieńcie koszt i wpiszcie powód. Wolne PD od razu się zmieniają.
      Po cofnięciu zakupu poprawka znika razem z nim.
- [ ] Otwórzcie kartę bestii z Intelektem 1, 2 i 3. Ramka „Akcje i reakcje” pokazuje tyle działań, na ile pozwala Intelekt.
      Resztę MG znajdzie w „Ponad Intelekt tej bestii”.
- [ ] W walce użyjcie z tej ramki Uniku, Zasłony i Oddania inicjatywy.
- [ ] MG wpisuje „Notatki MG” w oknie przedmiotu i daje go graczowi. Gracz nie widzi notatek ani w oknie, ani w czacie.
- [ ] Zróbcie własny pakiet: w oknie przedmiotu otwórzcie „Zawartość pakietu”, przeciągnijcie tam rzeczy i ustawcie liczbę sztuk.
      Dajcie pakiet graczowi. Na karcie jest „Rozpakuj”, a po kliknięciu rzeczy z pakietu.
- [ ] Włóżcie do pakietu rzecz, którą sami zmieniliście. Po rozpakowaniu ma Wasze zmiany.

### Czego automat nie sprawdził (do sprawdzenia przy stole)

- [ ] Przeciąganie zaklęć i słów myszą z kompendium na kartę.
- [ ] Magia: Kontrolowany Wybuch, Mistrzostwo Pieśni, wysokie poziomy Kapłana.
- [ ] Zdolności Rzeczniaków, Barania Szarża, Trofeum z Jelenia, Trzecia Komenda, Rozdwojony Język, Przewaga,
      Błyskawiczne Natarcie, Lot śmierci i Skrycie, także z konta gracza.
- [ ] Żądło, Jad, Trafna Obelga z poziomu, zasięg Okrzyków; trucizny klikane przez gracza.
- [ ] Podróż: zasada z Ciężarem i podróż jako woźnica.
- [ ] Flanka liczona tylko w zasięgu broni i flankowanie z atutem Pięściarz.
- [ ] Opieka Medyczna: lista pacjentów z bieżącej sceny.
- [ ] Oddanie inicjatywy, gdy w grze nie ma MG, oraz przez postać, która jest Podpalona albo utrzymuje zaklęcie.

## Znane ograniczenia

- Kształty zaklęć na heksach i na mapie bez siatki są przybliżone:
  - Cięcie zaczyna się pod kursorem i idzie w jedną stronę, zamiast mieć tam środek. Z Moczarów wychodzi więc narożnik,
    a nie krzyż. Zacznijcie je pole wcześniej.
  - Linia, Trójząb i Gwiazda obejmują też miejsce pod kursorem. Szpony Śmierci i Pęknięcie kładźcie o pole dalej od maga.
  - Na heksach linie i Stożek sięgają zwykle o pole krócej, niż mówi opis. Rozmiar można zwiększyć w okienku przed położeniem.
  - Na heksach ułożonych w kolumnach Stożek obejmuje też pole maga.
  - Jeden ruch kółka z Ctrl obraca kształt o 5 stopni, a z Shift o 15, zamiast o 45.
- Gdy okno testu Inkantacji jest długo otwarte, a MG w tym czasie skończy turę i zaklęcie się zerwie, rzut dopisze słowo
  do zerwanego zaklęcia. Zamykajcie okno przed zmianą tury.
- Formuły Bryzara i Mokoszy: połóżcie obszar pierwszego słowa, zanim padnie drugie. Gdy oba obszary położycie dopiero potem,
  a trwa ustawienie „System nakłada sam”, postać stojąca w obu dostanie efekt dwa razy. Cofa to prawy klik.
- Gdy MG i gracz klikną Wybuch Mocy w tej samej chwili, powstaną dwa rzuty. Drugi usuńcie z czatu.
- Gdy dwa okrzyki „Tam!” zsumowały Odsłonięcie, a ktoś nałoży mocniejszy wynik ze starszej wiadomości, zostaje tylko
  wynik z tej wiadomości. Poprawcie poziom ręcznie.
- Przyciski A i R przy okrzyku zabierają Akcję albo Reakcję według przycisku, także gdy okrzyk jest z zasady reakcją.
  Właściwy koszt bierze lista akcji.
- Gracz, który wyłączył mapę w ustawieniach Foundry, nie widzi bieżącej walki. Oddanie inicjatywy i inne akcje, które
  sprawdzają turę, tylko go ostrzegą.
- Gdy inicjatywa jest oddana, „następną rundę” klika jeden, stały MG. Kliknięcie drugiego MG może pomieszać kolejność.
- W oknie przedmiotu lista zawężenia efektu pokazuje grupy słów bez polskich nazw, np. „intencje-kinetyczne”.
- Czas wiadomości na czacie jest po angielsku („21 s ago”), bo tak pisze samo Foundry.

## Czego jeszcze nie ma

- Ziół: strona zasad ich jeszcze nie opisuje.
- Części zdolności i atutów system nie liczy sam. Dopisek „W Foundry: …” przy każdej z nich mówi, co zrobić przy stole.
- Skryptów z Roll20 (np. portretu na żeton). Pasek Zdrowia tokena bierze dane z karty.
