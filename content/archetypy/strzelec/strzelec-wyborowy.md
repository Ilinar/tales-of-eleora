---
typ: typ
nazwa: Strzelec Wyborowy
archetyp: Strzelec
# Efekty nakładane przyciskiem „Nałóż” z karty zdolności w czacie (czasowy, odPoziomu: poziom zdolności).
czasowy:
  # Poziom 1 – Pewne Ładowanie: +1 Obrony do końca rundy za każde Przeładowanie (liczba w polu „Ile razy”).
  - odPoziomu: 1
    nazwa: Pewne Ładowanie
    tury: 1
    koniec: nastepnaTuraUzywajacego
    efekty:
      - statystyka: obrona
        wartosc: 1
        rosnie: true
  # Poziom 9 – Wybicie z rytmu: 1 punkt Zmęczenia na trafionego Oznaczonego przeciwnika do końca rundy
  # (za każde trafienie w tej rundzie, liczba w polu „Ile razy”).
  - odPoziomu: 9
    nazwa: Wybicie z rytmu
    tury: 1
    koniec: nastepnaTuraUzywajacego
    stany:
      - stan: zmeczenie
        rosnie: true
# Efekty zdolności (odPoziomu: poziom zdolności).
efekty:
  # Poziom 5 – Walnięcie Kolbą: darmowy atak w ramach Przeładowania (obrażenia z Przebić daje skrypt niżej).
  - darmowe: atak
    nazwa: Walnięcie Kolbą
    opis: W ramach Przeładowania, na sąsiadującego przeciwnika.
    odPoziomu: 5
  # Poziom 6 – Widzę was: bez limitu Oznaczeń; po Zasłonie Oznaczenie wszystkich sąsiadujących przeciwników (z mapy
  # wskazanych przez system; przycisk podświetlony po Zasłonie w tej rundzie, bez niej ostrzeżenie).
  - celowanie: wieleOznaczen
    odPoziomu: 6
  - darmowe: oznaczenieWszystkich
    nazwa: Widzę was
    opis: Po użyciu Zasłony, na wszystkich sąsiadujących przeciwników.
    gdy: zaslonaWRundzie
    odPoziomu: 6
  # Poziom 3 – Zasiek: darmowa Zasłona na początku tury, jeśli w poprzedniej turze nie było akcji Ruchu.
  - darmowe: zaslona
    opis: Na początku tury, jeśli w poprzedniej turze nie wykonałeś akcji Ruchu.
    gdy: bezRuchuWPoprzedniejTurze
    odPoziomu: 3
  # Poziom 10 – Powalające strzały: Odrzucenie Powala (pozycja do zaznaczenia, daje przycisk „Nałóż: Powalenie”).
  - stan: powalenie
    wartosc: 1
    zawsze: false
    odPoziomu: 10
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 4 – Odrzucenie: pozycja okna ataku, Przebicia przesuwają przeciwnika zamiast zwiększać obrażenia.
  - skrypt: odrzucenie
    odPoziomu: 4
  # Poziom 2 – Odpowiedz strzałem!: atak przeciwnika Oznaczonego przez ciebie daje na karcie ataku przycisk twojego Ataku Okazyjnego (z przeładowaną bronią).
  - skrypt: odpowiedzStrzalem
    odPoziomu: 2
  # Poziom 5 – Walnięcie Kolbą: obrażenia z samych Przebić.
  - skrypt: dwaSztychy
    odPoziomu: 5
  # Poziom 7 – Przygotowanie do Strzału: drugie Przeładowanie w turze liczy się jak Przygotowanie.
  - skrypt: przygotowanieDoStrzalu
    odPoziomu: 7
  # Poziom 9 – Wybicie z rytmu: przycisk „Nałóż” tej zdolności na karcie ataku, gdy trafiony jest przez ciebie Oznaczony.
  - skrypt: nalozNaOznaczonym
    odPoziomu: 9
---
## Poziom 1 – Pewne Ładowanie

Każda akcja Przeładowania zwiększa twoją Obronę o 1 do końca rundy.

Możesz wykonywać Ataki Dystansowe na postacie sąsiadujące.

*W Foundry: po Przeładowaniu kliknij przy Pewnym Ładowaniu w zakładce Archetyp ikonę „Pokaż na czacie”, a w czacie „Nałóż na siebie”: Obrona +1 do początku twojej następnej tury. Po drugim Przeładowaniu w tej rundzie zrób to jeszcze raz i wpisz 2 w polu „Ile razy”, bo nowy efekt zastępuje poprzedni. System nie zabrania Ataków Dystansowych na postacie sąsiadujące, więc druga część zdolności nie wymaga niczego.*

## Poziom 2 – Odpowiedz strzałem!

Zawsze gdy oznaczony przez ciebie przeciwnik wykonuje Atak, możesz wykonać przeciw niemu Atak Okazyjny, jeśli znajduje się w twoim zasięgu, a twoja broń jest przeładowana.

*W Foundry: gdy Oznaczony przez ciebie przeciwnik atakuje, a twoja założona broń dystansowa jest naładowana albo nie wymaga Przeładowania, karta jego ataku ma po obronie przycisk twojego Ataku Okazyjnego. Zużywa on Reakcję. Twój żeton musi stać na bieżącej scenie; gdy przeciwnik stoi dalej niż zasięg twojej broni, przycisku nie ma.*

## Poziom 3 – Zasiek

Na początku tury możesz wykonać darmową akcję Zasłony, jeśli w poprzedniej turze nie wykonałeś akcji Ruchu.

*W Foundry: wśród darmowych działań jest przycisk „Zasiek”. Kliknij go na początku tury: działa jak Zasłona i nie zużywa Akcji. W walce przycisk jest podświetlony, gdy w twojej poprzedniej turze nie było akcji Ruchu z listy ani nie przesunąłeś żetonu, aż go użyjesz; w innym wypadku użycie tylko ostrzega. Tego, że to początek tury, pilnujesz sam.*

## Poziom 4 – Odrzucenie

Przed Atakiem możesz zdecydować, by przebicia w twoim ataku, zamiast zwiększyć obrażenia, wymusiły na przeciwniku ruch w wybranym kierunku.

*W Foundry: okno ataku ma pozycję „Odrzucenie” do zaznaczenia. Gdy ją zaznaczysz, Przebicia nie zwiększają obrażeń, a karta ataku podaje, o ile metrów przesuwa się przeciwnik: 1 metr za każde Przebicie, jak przy Odepchnięciu. Kierunek wybierasz sam i sam przesuwasz żeton.*

## Poziom 5 – Walnięcie Kolbą

W ramach Przeładowania możesz wykonać Atak na sąsiadującego z tobą przeciwnika Przeładowywaną bronią, atak ten zadaje obrażenia Ogłuszające równe liczbie wyrzuconych Przebić. Jeśli twoja broń dystansowa pozwala na atak wręcz, zadaj jej podstawowe obrażenia.

*W Foundry: na zakładce Bitwa, wśród darmowych działań, jest przycisk „Walnięcie Kolbą”: otwiera okno ataku, które nie zużywa Akcji. Okno ma pozycję „Walnięcie Kolbą”: obrażenia broni spadają do 0, więc karta ataku liczy obrażenia z samych Przebić. Gdy twoja broń pozwala na atak wręcz, odznacz tę pozycję. Okno ostrzega, gdy cel nie stoi obok ciebie (żetony na mapie). Dopóki pozycja jest zaznaczona, atak zadaje obrażenia Obuchowe, bo system nie ma osobnego typu Ogłuszające.*

## Poziom 6 – Widzę was

Zawsze gdy używasz Zasłony, możesz Oznaczyć wszystkich sąsiadujących z tobą przeciwników; od tej pory nie masz limitu oznaczeń.

*W Foundry: nowe Oznaczenie nie zdejmuje poprzednich. Po Zasłonie w tej rundzie przycisk „Widzę was” wśród darmowych działań w zakładce Bitwa jest podświetlony. Kliknij go: gdy żetony stoją na mapie, system sam wskazuje przytomnych przeciwników, którzy sąsiadują z twoim żetonem, i każdy z nich zostaje Oznaczony, bez znacznika Celowania. Bez mapy albo bez przeciwnika obok Oznaczeni zostają ci, których wskazałeś (klawisz T). Użycie bez Zasłony w tej rundzie daje tylko ostrzeżenie.*

## Poziom 7 – Przygotowanie do Strzału

> Jeśli w jednej turze wykonasz dwie akcje Przeładowania, jesteś traktowany tak, jakbyś wykonał akcję Przygotowania.

*W Foundry: po drugim Przeładowaniu w turze czat pisze, że jesteś traktowany tak, jakbyś wykonał Przygotowanie, a zdolności „po Przygotowaniu” działają same.*

## Poziom 8 – Odrzucający Strzał

Twoje ataki Dystansowe Odrzucają pierwszego z przeciwników na linii strzału na odległość (w metrach) równą liczbie wyrzuconych Przebić.

*W Foundry: po trafieniu przesuń sam pierwszego przeciwnika na linii strzału o tyle metrów, ile Przebić pokazuje karta ataku. Obrażenia liczą się jak zwykle.*

## Poziom 9 – Wybicie z rytmu

Zawsze gdy trafiasz Oznaczonego przeciwnika, nakładasz na niego jeden punkt Zmęczenia do końca rundy.

*W Foundry: karta twojego ataku ma przycisk „Nałóż” z Wybiciem z rytmu, który działa tylko na trafionego przeciwnika, którego Oznaczyłeś: dostaje 1 punkt Zmęczenia do początku twojej następnej tury. Przy drugim trafieniu tego przeciwnika w tej rundzie wpisz 2 w polu „Ile razy”, bo nowy efekt zastępuje poprzedni. Oznaczenie system sprawdza w chwili kliknięcia „Nałóż”.*

## Poziom 10 – Powalające strzały

Twoje Odrzucenia ponadto Powalają przeciwników.

*W Foundry: okno ataku ma pozycję „Powalające strzały”. Zaznacz ją, gdy atak Odrzuca przeciwnika. Po trafieniu karta ataku ma przycisk „Nałóż: Powalenie”.*
