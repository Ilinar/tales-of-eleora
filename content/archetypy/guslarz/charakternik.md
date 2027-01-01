---
typ: typ
nazwa: Charakternik
archetyp: Guślarz
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 6 – Zabójcza Inwokacja: +2 kości do ataku bez broni za każde Wzmocnienie Inwokacji (liczbę wpisuje gracz w oknie).
  - pula: atak
    wartosc: 2
    atak: bezBroni
    zaKazde: Wzmocnienie Inwokacji
    odPoziomu: 6
# Efekty nakładane przyciskiem „Nałóż” z karty zdolności w czacie (czasowy, odPoziomu: poziom zdolności).
czasowy:
  # Poziom 4 – Gusła Obronne: Obrona większa o Charyzmę do końca rundy.
  - odPoziomu: 4
    nazwa: Gusła Obronne
    tury: 1
    koniec: nastepnaTuraUzywajacego
    efekty:
      - statystyka: obrona
        wartosc: 1
        naPoziom: charyzma
  # Poziom 8 – Przeklęty Plon: +1 kość do Obrony za każdego przeciwnika dotkniętego twoim Wezwaniem w tej turze
  # (liczba w polu „Ile razy”). Strona nie podaje, jak długo; przyjęte: do początku twojej następnej tury.
  - odPoziomu: 8
    nazwa: Przeklęty Plon
    tury: 1
    koniec: nastepnaTuraUzywajacego
    efekty:
      - pula: obrona
        wartosc: 1
        rosnie: true
---
## Poziom 1 – Przeklęty Dotyk

> **Przeklęty Dotyk **(akcja lub reakcja Ataku)
> Ten Atak musi być wykonany pustą ręką – trafienie tym atakiem nakłada na przeciwnika efekt wybranego Wezwania. Zawsze gdy liczba twoich Przebić w tym Ataku będzie równa ilorazowi Poziomu Litanii, wzmocnij to Wezwanie.

Każde użycie tej akcji jest traktowane tak, jakby wykonano akcję Inkantacji, i zmniejsza Koncentrację.

*W Foundry: kliknij „Przeklęty Dotyk” na liście akcji i wybierz Akcję albo Reakcję: otworzy się okno ataku. Atakuj bez broni. Efekt wybranego Wezwania nałóż na trafionego sam, bo system go nie nakłada, a Wzmocnienia za Przebicia policz według opisu. Koncentrację zmniejsz o 1 w polu modyfikatora Koncentracji w zakładce Bitwa.*

## Poziom 2 – Przeklęty Krok

Po każdej Inwokacji możesz wykonać darmową Akcję Ruchu.

*W Foundry: po Inwokacji przesuń żeton sam. Ten ruch nie zużywa Akcji, więc nie klikaj akcji Ruchu na liście.*

## Poziom 3 – Porażenie

Zawsze gdy trafisz przeciwnika dwoma Przeklętymi Dotykami w ciągu jednej tury, zostaje on Ogłuszony.

*W Foundry: po drugim trafieniu Przeklętym Dotykiem w turze dodaj przeciwnikowi z HUD-u żetonu Oszołomienie. Strona pisze „Ogłuszony”, a takiego stanu nie ma: pytanie do autora.*

## Poziom 4 – Gusła Obronne

Zawsze gdy używasz Piętna, możesz dodać swoją Charyzmę do swojej Obrony do końca Rundy.

*W Foundry: po Piętnie kliknij przy tej zdolności w zakładce Archetyp ikonę „Pokaż na czacie”, a potem „Nałóż na siebie”: Obrona rośnie o twoją Charyzmę do początku twojej następnej tury.*

## Poziom 5 – Siewca Zarazy

> **Siewca Zarazy **(reakcja Guseł)
> Ten rodzaj Guseł nie powoduje Wzmocnienia ostatniego Wezwania, za to wszyscy przeciwnicy sąsiadujący z przeciwnikiem dotkniętym ostatnim Wezwaniem też zostają nim dotknięci.

*W Foundry: kliknij „Siewca Zarazy” na liście reakcji. System zużyje Reakcję i pokaże opis w czacie. Na karcie ostatniego Wezwania zaznacz sąsiadujących przeciwników i kliknij „Nałóż na zaznaczone”.*

## Poziom 6 – Zabójcza Inwokacja

Za każde Wzmocnienie Inwokacji dodaj 2 kostki do testów Przeklętego Dotyku.

*W Foundry: okno ataku bez broni ma pozycję „Zabójcza Inwokacja” z polem liczby. Przy Przeklętym Dotyku wpisz, ile Wzmocnień ma twoja Inwokacja: system doda 2 kości za każde. Przy innych atakach zostaw 0.*

## Poziom 7 – Nieszczęśliwa Para

Jeśli użyłeś dwóch Przeklętych Wezwań w jednej turze, twoje akcje Guseł będą dotyczyć ich obu.

*W Foundry: przy Gusłach popraw pole „Liczba Wzmocnień” i nałóż efekt jeszcze raz na kartach obu Przekleństw.*

## Poziom 8 – Przeklęty Plon

> **Przeklęty Plon **(akcja Guseł)
> Ten rodzaj Guseł nie powoduje Wzmocnienia ostatniego Wezwania, za to otrzymujesz premię jednej kostki Obrony za każdego przeciwnika dotkniętego twoim Wezwaniem w tej turze.

*W Foundry: kliknij „Przeklęty Plon” na liście akcji. System zużyje Akcję, a karta w czacie ma przycisk „Nałóż na siebie”. W polu „Ile razy” wpisz, ilu przeciwników dotknęło twoje Wezwanie w tej turze: tyle kości dostaniesz do Obrony. Strona nie mówi, jak długo trwa premia, więc system przyjmuje: do początku twojej następnej tury.*

## Poziom 9 – Nieunikniona dłoń

Twoje Ataki Wręcz w trakcie Przeklętego Dotyku są traktowane jako Ataki z Zaskoczenia.

*W Foundry: system tego nie robi. Przed Przeklętym Dotykiem nałóż celowi z HUD-u żetonu stan Zaskoczenie, a po ataku go zdejmij.*

## Poziom 10 – Złe Spojrzenie

Możesz wykonać akcję Przeklętego Dotyku na dowolnego przeciwnika w zasięgu wzroku – nie musisz z nim sąsiadować.

*W Foundry: okno ataku może ostrzec, że cel stoi poza zasięgiem. Pomiń to ostrzeżenie, bo nic nie blokuje. Czy widzisz przeciwnika, sprawdza MG.*
