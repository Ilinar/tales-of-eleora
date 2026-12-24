# Plan testów: zmiany według odpowiedzi doświadczonych graczy

Ten plan sprawdza w Foundry zmiany zrobione według odpowiedzi graczy (`docs/ODPOWIEDZI-GRACZY.md`). Testy zasad
w kodzie przechodzą, ale nikt nie sprawdził tych zmian w samej aplikacji. Cały plan zajmuje około godziny. Najlepiej
grać w dwie osoby: MG i jeden gracz, każdy w swojej przeglądarce.

## Przygotowanie

1. Zainstalujcie najnowszą wersję systemu i modułu z treścią (u siebie: `npm run deploy`).
2. Załóżcie nowy świat albo użyjcie świata testowego. Moduł „Tales of Eleora: Podręcznik” musi być włączony.
3. W świecie założonym wcześniej postacie mają stare kopie zmienionych wpisów. Usuńcie z postaci i dodajcie na nowo
   z kompendium atuty Łza Szczęścia, Stado Nastrok i Przyszpilenie, a bestię Gryf przeciągnijcie z kompendium jeszcze
   raz. Bez tego te punkty zadziałają po staremu.
4. Przygotujcie postacie (atuty przeciągacie z kompendium „Atuty” na kartę):
   - **Wojownik:** Miecz Dwuręczny (daje reakcję Zamach) i atut Rzemiosło: Miecznik.
   - **Alchemik:** plemię Beregowie, archetyp Alchemik, typ Truciciel na poziomie co najmniej 5 (Nacięcie), atut
     Wychowanek Akademii: Akademia Wojenna w Żagwi, atut Łzy Svara z wariantem Łza Szczęścia, co najmniej 2 Łzy na
     zakładce Bitwa, kilka Petard, Oliwa i Pył w ekwipunku.
   - **Cyrulik:** atut Rzemiosło: Cyrulik, Medycyna na karcie.
   - **Władca Bestii:** plemię Turianie, archetyp Władca Bestii, typ Treser na poziomie co najmniej 7, atut Stado
     Nastrok, Zwierzęcy Towarzysz z kompendium Bestiariusz w ramce „Zwierzęcy Towarzysze”.
   - **Opancerzony:** zbroja Karacena, atuty Rzemiosło: Garbarz i Rzemiosło: Płatnerz.
   - **Strzelec:** broń dystansowa i atut Przyszpilenie.
   - Trzech przeciwników z Bestiariusza (np. wilki) i jeden Gryf.
5. Postawcie żetony na mapie i rozpocznijcie walkę w trackerze. Wilki stawiajcie obok siebie.

## Jak zgłaszać wynik

Przy każdym punkcie zapiszcie „działa” albo „nie działa”. Gdy coś nie działa, zapiszcie, co kliknęliście, co
pokazało się w oknie albo w czacie i co powinno było się pokazać. Dołączcie zrzut ekranu. Wpiszcie się na listę
w `docs/POSTEPY.md` albo wyślijcie notatkę.

## 1. Krwawienie i rany

1. Na karcie dowolnej postaci, w ramce „Efekty czasowe”, dodajcie dwa Krwawienia ikoną kropli.
   **Oczekiwane:** dwa osobne wpisy, każdy z własnym licznikiem tur.
2. Kliknijcie „Zatamuj”.
   **Oczekiwane:** znikają oba Krwawienia naraz, a czat o tym pisze.
3. Postaci z Rzemiosłem: Cyrulik dodajcie jedno Krwawienie i otwórzcie test Medycyny o Trudności 1. Zaznaczcie
   pozycję atutu.
   **Oczekiwane:** okno pisze, że Trudność spadła do 0 i test nie jest potrzebny. Przy Trudności 2 tego napisu nie ma.
4. Zadajcie postaci tyle obrażeń, żeby miała dokładnie 0 Zdrowia. Dodajcie Krwawienie i kliknijcie „Zatamuj”.
   **Oczekiwane:** postać jest nieprzytomna i krwawi. Karta rany pisze, że przeżyła bez trwałej rany, i nie rzuca na
   część ciała.
5. Powtórzcie to przy −1 Zdrowia.
   **Oczekiwane:** karta rany pokazuje wiersz 1 tabeli.

## 2. Atak na kilka celów i Nacięcie

1. Wojownik celuje dwa razy w pierwszego wilka (Celowanie +2), potem używa reakcji Zamach z listy akcji. Zaznaczcie
   dwa wilki i zaatakujcie.
   **Oczekiwane:** przy pierwszym wilku karta liczy całą pulę. Przy drugim pisze, że kości Celowania (2) się nie
   liczą, i podaje mniejszą liczbę sukcesów. Trafienie i Przebicia drugiego wilka liczą się z tej mniejszej liczby.
2. Alchemik celuje raz w każdego z dwóch sąsiednich wilków. Zaznaczcie oba i kliknijcie „Nacięcie” na liście akcji.
   **Oczekiwane:** jedno okno ataku, potem dwie karty ataku, każda z jednym wilkiem i z Celowaniem tego wilka.
   Schodzi jedna Akcja, a Celowanie znika z obu wilków.
3. To samo z jednym znacznikiem Inspiracji na Alchemiku.
   **Oczekiwane:** Inspiracja liczy się tylko w pierwszym rzucie.
4. Nacięcie Alchemika na dwa wilki z zaznaczoną w oknie ataku Łzą Szczęścia.
   **Oczekiwane:** schodzi jedna Łza, a dodatkowe sukcesy ma tylko karta pierwszego wilka.
5. Wojownik zaznacza przy Mieczniku „przygotowaną bronią” i atakuje. Kliknijcie „Zadaj obrażenia”.
   **Oczekiwane:** okno ataku ma pozycję „Pierwsze trafienie przygotowaną bronią” (+1 obrażeń). Po zadaniu obrażeń
   pole przy atucie odznacza się samo, a następny atak nie ma tej pozycji.

## 3. Stany bez własnego czasu

1. Strzelec używa reakcji Unieruchomienie, potem atakuje z zaznaczonym „Przyszpilenie” i trafia.
   **Oczekiwane:** przed kliknięciem „Nałóż: Unieruchomienie” napis podaje, że stan trwa do Wyzwolenia, i Siłę równą
   Przebiciom tego ataku, z liczbą. Po kliknięciu czat pisze to samo.
2. Gryf używa reakcji Unieruchomienie, potem atakuje postać i trafia. Przy przycisku „Nałóż” z opisu reakcji
   wpiszcie w polu „Ile razy” liczbę Przebić z karty ataku i kliknijcie „Nałóż”.
   **Oczekiwane:** napis podaje „do Wyzwolenia” i Siłę równą wpisanej liczbie Przebić.
3. Przejdźcie dwie tury.
   **Oczekiwane:** Unieruchomienie nie znika samo.

## 4. Łzy Svara

1. Alchemik (Bereg) rzuca dowolny test. Na karcie testu w czacie kliknijcie prawym przyciskiem i wybierzcie „Wydaj Łzę Svara”.
   **Oczekiwane:** test dostaje sukcesy równe Woli (jak Kość Heroizmu), a licznik Łez na zakładce Bitwa spada o 1. Bez Łez tej pozycji w menu nie ma.
2. Alchemik otwiera test, atak i obronę.
   **Oczekiwane:** w każdym oknie jest pozycja „Łzy Svara: Łza Szczęścia”. Zaznaczona wydaje Łzę i dodaje sukcesy
   równe Woli + 1. Karta w czacie pisze „Łzy Svara: 1”.

## 5. Zwierzęcy Towarzysze

1. Towarzysz atakuje wilka z flanki i trafia. Kliknijcie „Nałóż: Odsłonienie”. Powtórzcie drugim atakiem.
   **Oczekiwane:** wilk ma w oknie obrony najpierw 1 kość mniej, po drugim ataku 2 kości mniej.
2. Zadajcie towarzyszowi tyle obrażeń, żeby zginął.
   **Oczekiwane:** wiadomość w czacie ma przycisk, który zadaje Władcy Bestii 5 nieuniknionych obrażeń Ogłuszających,
   i drugi przycisk z testem Woli o Trudności 3.
3. W turze Zaskoczenia Władca Bestii otwiera okno obrony.
   **Oczekiwane:** jest pozycja Stada Nastrok z +2 kośćmi.

## 6. Zbroje

1. Opancerzony nosi Karacenę i zaznacza przy Garbarzu i przy Płatnerzu pole przygotowanej zbroi. Wilk go trafia,
   MG klika „Zadaj obrażenia”.
   **Oczekiwane:** pierwsze trafienie liczy Pancerz większy o 2 (po 1 z każdego atutu). Potem oba pola odznaczają się same,
   a następne trafienie liczy zwykły Pancerz.

## 7. Obszary alchemiczne

1. Alchemik rzuca Petardę w pole na mapie i kładzie obszar.
   **Oczekiwane:** okienko przed położeniem pokazuje strefy 0, 1 i 2 m. Obszar zajmuje 5 × 5 pól. Żeton na polu
   wybuchu jest w strefie 1, żeton obok w strefie 2, żeton dwa pola dalej w strefie 3.
2. Pył i Oliwa.
   **Oczekiwane:** Pył zajmuje 5 × 5 pól, Oliwa 3 × 3.
3. Petarda z atutem Akademii Wojennej w Żagwi, w obszarze dwa wilki.
   **Oczekiwane:** karta wybuchu ma „Zadaj 1 bez Pancerza” dla każdego wilka w obszarze.

## 8. Zasada domowa w kreatorze

1. MG w ustawieniach świata włącza „Zasada domowa: powtórzona umiejętność startowa”.
2. Nowa postać w kreatorze: plemię Leorianie i stan Szlachta (oba dają Etykietę).
   **Oczekiwane:** kreator pyta, co wziąć zamiast powtórzenia: inną umiejętność Intelektu na poziomie 1 albo PD.
   Wybór PD widać w budżecie jako „Za powtórzoną umiejętność startową”.
3. Zmieńcie plemię na inne.
   **Oczekiwane:** wybór znika.
4. Wyłączcie ustawienie i powtórzcie krok 2.
   **Oczekiwane:** kreator o nic nie pyta, postać ma Etykietę na poziomie 2.

## 9. Wygląd

1. Przełączcie Foundry na ciemny motyw i obejrzyjcie okno testu z pozycją Łzy Szczęścia, kartę rany przy 0 Zdrowia
   i napis o końcu Unieruchomienia w czacie.
   **Oczekiwane:** wszystkie napisy da się przeczytać.
