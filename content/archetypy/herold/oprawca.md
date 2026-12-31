---
typ: typ
nazwa: Oprawca
archetyp: Herold
# Efekty nakładane przyciskiem „Nałóż” z karty zdolności w czacie (czasowy, odPoziomu: poziom zdolności).
czasowy:
  # Poziom 4 – Utrata Woli: −1 kość do Ataku przeciwników dotkniętych Okrzykiem, do końca rundy (jak okrzyk).
  - odPoziomu: 4
    nazwa: Utrata Woli
    tury: 1
    koniec: nastepnaTuraUzywajacego
    efekty:
      - pula: atak
        wartosc: -1
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 1 – Wyzwanie: po trafieniu Okrzyk oparty na Zastraszaniu w ramach reakcji (przycisk na liście reakcji).
  - darmowe: okrzykReakcja
    umiejetnosc: zastraszanie
    opis: Gdy trafiasz Atakiem, na trafionego przeciwnika w zasięgu Okrzyku.
    odPoziomu: 1
  # Poziom 7 – Wyzywająca Postawa: po Przygotowaniu w tej turze pierwszy Okrzyk z Wyzwania jest darmowy (zaznacza się sam).
  - ulga: zdolnosc
    nazwa: Wyzwanie
    koszt: darmowa
    zawsze: false
    gdy: poPrzygotowaniu
    opis: Po użyciu Przygotowania.
    odPoziomu: 7
  # Poziom 9 – Dorżnięcie: darmowy Atak na przeciwnika dotkniętego w tej turze dwoma różnymi Okrzykami (raz na turę).
  - darmowe: atak
    opis: Na przeciwnika, którego w tej turze dotknąłeś dwoma różnymi Okrzykami. Raz na turę.
    odPoziomu: 9
  # Poziom 10 – Rzeźnia: pierwsze Pognębienie w turze jest darmowe (skrypt rzeznia: poza limitem Ataków Okazyjnych).
  - darmowe: atakOkazyjny
    opis: Pierwsze Pognębienie w turze, gdy twój Okrzyk zadziałał na przeciwnika.
    gdy: razNaTure
    odPoziomu: 10
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 3 – Pognębienie: Okrzyk nałożony na przeciwnika daje kartę z Atakiem Okazyjnym na niego.
  - skrypt: pognebienie
    odPoziomu: 3
  # Poziom 6 – Rozjuszenie: darmowe Wzmocnienie Okrzyku za każde trafienie celu w tej turze.
  - skrypt: rozjuszenie
    odPoziomu: 6
  # Poziom 10 – Rzeźnia: pierwsze Pognębienie w turze bez Reakcji i poza limitem Ataków Okazyjnych.
  - skrypt: rzeznia
    odPoziomu: 10
  # Poziom 1 – Wyzwanie: trafienie daje na karcie ataku przycisk „Wyzwanie” na trafionego.
  - skrypt: wyzwanie
    odPoziomu: 1
  # Poziom 9 – Dorżnięcie: po drugim różnym Okrzyku nałożonym w tej turze na tę samą postać wiadomość z darmowym atakiem (raz na turę).
  - skrypt: dorzniecie
    odPoziomu: 9
---
## Poziom 1 – Wyzwanie

Zawsze gdy trafiasz Atakiem, możesz w ramach reakcji wykonać Okrzyk Bojowy oparty na Zastraszaniu na trafionego przeciwnika (lub trafionych przeciwników), jeśli znajduje się w zasięgu Okrzyku.

*W Foundry: gdy twój atak trafi, karta ataku ma przy trafionym przycisk „Wyzwanie”: wskazuje go jako cel i otwiera wybór Okrzyku opartego na Zastraszaniu, a rzut zużywa Reakcję. Ten sam przycisk jest na liście reakcji. Zasięgu Okrzyku system nie sprawdza.*

## Poziom 2 – Raban

W ramach Okrzyku możesz wykonać Podstawowy Ruch.

*W Foundry: przy Okrzyku przesuń żeton sam o swój Podstawowy Ruch. Ten ruch nie zużywa Akcji.*

## Poziom 3 – Pognębienie

Zawsze gdy twój Okrzyk zadziała na przeciwnika, możesz wykonać na niego Atak Okazyjny.

*W Foundry: gdy nałożysz efekt Okrzyku na przeciwnika przyciskiem „Nałóż”, czat pokaże kartę z przyciskiem Ataku Okazyjnego. Przycisk wskazuje tego przeciwnika jako cel i zużywa Reakcję. Czy masz go w zasięgu broni, sprawdź sam. Przy Okrzyku bez przycisku „Nałóż” kliknij „Atak Okazyjny” na liście reakcji.*

## Poziom 4 – Utrata Woli

Przeciwnicy dotknięci twoimi Okrzykami otrzymują karę 1 kostki do Ataku.

*W Foundry: po Okrzyku zostaw zaznaczonych przeciwników, których dotknął, i kliknij przy Utracie Woli w zakładce Archetyp ikonę „Pokaż na czacie”. Przyciski „Nałóż” dają każdemu z nich 1 kość mniej do Ataku do początku twojej następnej tury, czyli tak długo, jak trwa okrzyk. Strona nie mówi, jak długo trwa kara: pytanie do autora.*

## Poziom 5 – Ryk

Możesz wybrać siebie na cel swoich Okrzyków opartych na Zastraszaniu, aby dotknęły wszystkich sąsiadujących z tobą przeciwników.

*W Foundry: przed rzutem Okrzyku opartego na Zastraszaniu zaznacz klawiszem T wszystkich przeciwników, którzy sąsiadują z tobą. Karta w czacie ma przycisk „Nałóż” przy każdym z nich.*

## Poziom 6 – Rozjuszenie

Za każdy Atak, którym trafisz przeciwnika, twój Okrzyk użyty na tym przeciwniku do końca tury otrzymuje jedno darmowe Wzmocnienie.

*W Foundry: wskaż przeciwnika jako cel i rzuć Okrzyk. Okno ma wtedy zaznaczoną pozycję „Rozjuszenie” z liczbą twoich trafień w tej turze, a „Nałóż” dolicza tyle Wzmocnień do wyniku. System liczy trafienia tylko w walce i tylko wtedy, gdy obrażenia zadano przyciskiem z karty ataku.*

## Poziom 7 – Wyzywająca Postawa

Po użyciu Przygotowania twoje okrzyki wynikające z Wyzwania są darmowe.

*W Foundry: okno Okrzyku z przycisku „Wyzwanie” ma pozycję „Wyzywająca Postawa: Darmowa”. Po Przygotowaniu w tej turze jest już zaznaczona przy pierwszym takim Okrzyku i wtedy Okrzyk nie zużywa Reakcji. W innej sytuacji zaznacz ją sam.*

## Poziom 8 – Pogoń

W ramach Okrzyku możesz wykonać akcję Ruchu – musi się ona kończyć na polu sąsiadującym z celem Okrzyku.

*W Foundry: przy Okrzyku przesuń żeton sam, tak żeby skończyć ruch obok celu Okrzyku. Ten ruch nie zużywa Akcji.*

## Poziom 9 – Dorżnięcie

Jeśli dotknąłeś przeciwnika dwoma różnymi Okrzykami w jednej turze, możesz natychmiast wykonać na niego darmowy Atak – w ten sposób możesz wykonać tylko jeden darmowy atak na turę.

*W Foundry: gdy w walce nałożysz przyciskiem „Nałóż” drugi różny Okrzyk w tej turze na tego samego przeciwnika, czat pokaże wiadomość z przyciskiem „Darmowy atak”. Przycisk wskazuje go jako cel i otwiera okno ataku, które nie zużywa Akcji. Wiadomość pojawia się raz na turę. Ten sam atak daje przycisk „Dorżnięcie” wśród darmowych działań.*

## Poziom 10 – Rzeźnia

Pierwsze Pognębienie w każdej turze jest darmowe i nie wlicza się do limitu Ataków Okazyjnych.

*W Foundry: przycisk na karcie Pognębienia przy pierwszym użyciu w turze sam nie zużywa Reakcji, a przy następnych już tak. To samo robi przycisk „Rzeźnia” wśród darmowych działań: podświetla się, dopóki nie użyjesz go w tej turze.*
