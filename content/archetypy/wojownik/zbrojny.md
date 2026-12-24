---
typ: typ
nazwa: Zbrojny
archetyp: Wojownik
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 3 – Odpowiedź: po twojej Zasłonie karta ataku na ciebie ma przycisk Ataku Okazyjnego na atakującego.
  - skrypt: odpowiedz
    odPoziomu: 3
  # Poziom 4 – Rozbicie: lista akcji ostrzega, gdy wskazany przeciwnik nie stoi obok.
  - skrypt: celObok
    odPoziomu: 4
  # Poziom 5 – Cięcie: jeden test Ataku na trzech przeciwników.
  - skrypt: zamaszystyAtakBestii
    odPoziomu: 5
  # Poziom 6 – Bezpieczne Rozbicie: Rozbicie dodaje też Zasłonę do twojej Obrony.
  - skrypt: bezpieczneRozbicie
    odPoziomu: 6
  # Poziom 10 – Rozbrajacz: Rozbicie liczy się jak Przygotowanie.
  - skrypt: rozbrajacz
    odPoziomu: 10
# Efekty nakładane przyciskiem „Nałóż” z karty zdolności w czacie (czasowy, odPoziomu: poziom zdolności).
czasowy:
  # Poziom 4 – Rozbicie: kara do Obrony przeciwnika równa twojej Zasłonie, do początku twojej następnej tury.
  - odPoziomu: 4
    nazwa: Rozbicie
    tury: 1
    koniec: nastepnaTuraUzywajacego
    efekty:
      - pula: obrona
        wartosc: -1
        naPoziom: zaslona
# Efekty zdolności (odPoziomu: poziom zdolności).
efekty:
  # Poziom 1 – Balans: po Zasłonie 2 kości do Ataku do końca rundy; Zasłona po Ataku: 2 kości do Obrony.
  - pula: atak
    wartosc: 2
    zawsze: false
    gdy: zaslonaWRundzie
    odPoziomu: 1
  - pula: obrona
    wartosc: 2
    zawsze: false
    gdy: zaslonaPoAtaku
    odPoziomu: 1
  # Poziom 8 – Ogłuszenie: pierwszy Atak po Przygotowaniu daje przycisk „Nałóż: Oszołomienie”.
  - stan: oszolomienie
    wartosc: 1
    zawsze: false
    gdy: pierwszyAtakPoPrzygotowaniu
    odPoziomu: 8
  # Poziom 9 – Czyste Cięcia: przebicie Pancerza +1 za każde 2 Przebicia w teście Ataku (karta ataku liczy po obronie).
  - bron: penetracjaPrzebic
    wartosc: 1
    coIlePrzebic: 2
    odPoziomu: 9
  # Poziom 7 – Szybka Zasłona: Zasłona za Reakcję zamiast Akcji (pozycja w pytaniu o koszt przy przycisku „Zasłona”).
  - ulga: akcja
    nazwa: Zasłona
    koszt: reakcja
    opis: Zamiast Parowania.
    odPoziomu: 7
---
## Poziom 1 – Balans

Jeśli w trakcie tury użyłeś akcji Zasłona, dodaj 2 kostki do puli ataków w tej rundzie.
Jeśli użyłeś akcji Ataku, twoja następna Zasłona w tej turze doda 2 dodatkowe kostki do twojej puli Obrony.

*W Foundry: po Zasłonie okno ataku do końca rundy ma zaznaczoną pozycję „Balans” (2 kości). Gdy w swojej turze użyjesz Zasłony po Ataku, okno obrony do początku twojej następnej tury ma zaznaczoną pozycję „Balans” (2 kości do Obrony). Każdą pozycję możesz odznaczyć.*

## Poziom 2 – Metoda

Gdy używasz Przygotowania, możesz wykonać Podstawowy Ruch.

*W Foundry: po Przygotowaniu przesuń żeton sam o swój Podstawowy Ruch. Ten ruch nie zużywa Akcji.*

## Poziom 3 – Odpowiedź

Po użyciu akcji Zasłona przeciwnicy, którzy cię atakują, prowokują Atak Okazyjny. Ten Atak Okazyjny rozpatrz przed rozpatrzeniem Ataku przeciwnika.

*W Foundry: gdy po twojej Zasłonie przeciwnik cię atakuje, karta jego ataku po twojej obronie ma przycisk „Atak Okazyjny” z nazwą tej zdolności. Kliknij go, zanim zadasz obrażenia z tej karty: twój Atak Okazyjny rozpatruje się przed atakiem przeciwnika. Zużywa to Reakcję.*

## Poziom 4 – Rozbicie

> **Rozbicie** (akcja Zasłony)
> Zamiast zasłaniać się tarczą, używasz jej, by rozbić obronę przeciwnika – gdy używasz akcji Zasłony, zamiast dodawać bonus z Zasłony do swojej Obrony, odejmujesz go od Obrony jednego z sąsiadujących przeciwników; ta kara nie ulega zmniejszeniu, nawet jeśli już użyłeś Zasłony w tej turze. Ta kara utrzymuje się przez jedną rundę.

*W Foundry: zaznacz przeciwnika i kliknij „Rozbicie” na liście akcji. Zużywa to Akcję, ale Zasłona nie trafia do twojej Obrony. Karta w czacie ma przycisk „Nałóż”: przeciwnik ma w oknie obrony tyle kości mniej, ile wynosi twoja Zasłona, do początku twojej następnej tury. Gdy żetony stoją na mapie, system ostrzega, jeśli wskazany przeciwnik nie stoi obok ciebie, ale niczego nie blokuje.*

## Poziom 5 – Cięcie

> **Cięcie** (akcja Ataku)
> Wykonujesz cięcie w trzy pola sąsiadujące z tobą i ze sobą nawzajem – wykonaj test Ataku, a następnie porównaj wynik z wynikami testów Obrony przeciwników; jeśli twój wynik jest większy bądź równy, zadajesz pełne obrażenia trafionym przeciwnikom. Przebicia w tym teście są traktowane jako obrażenia.

*W Foundry: „Cięcie” na liście akcji otwiera okno ataku, które obejmuje do 3 wskazanych celów. Wskaż przeciwników na trzech polach sąsiadujących z tobą i ze sobą. Gdy żetony stoją na mapie, okno ataku ostrzega, jeśli któryś cel nie stoi obok ciebie albo obok innego celu; ataku nie blokuje.*

## Poziom 6 – Bezpieczne Rozbicie

Rozbicie jednocześnie dodaje teraz bonus z Zasłony do twojej Obrony i nakłada karę na przeciwnika.

*W Foundry: „Rozbicie” z listy akcji oznacza też twoją Zasłonę jako użytą, więc okno obrony liczy ją jak zwykle do początku twojej następnej tury.*

## Poziom 7 – Szybka Zasłona

Zamiast Parowania możesz wykonać Zasłonę w ramach reakcji.

*W Foundry: kliknij „Zasłona” na liście akcji i w pytaniu o koszt wybierz „Szybka Zasłona: Reakcja”. Zasłona zużyje wtedy Reakcję zamiast Akcji.*

## Poziom 8 – Ogłuszenie

Po użyciu Przygotowania pierwszy Atak wywołuje Oszołomienie u przeciwników do początku twojej następnej tury.

*W Foundry: pierwszy Atak po Przygotowaniu w tej turze ma zaznaczoną pozycję „Ogłuszenie”. Po trafieniu karta ataku pokazuje przycisk „Nałóż: Oszołomienie”. Zdejmij stan na początku swojej następnej tury.*

## Poziom 9 – Czyste Cięcia

Za każde dwa Przebicia w teście Ataku omijasz punkt Pancerza przeciwnika.

*W Foundry: okno ataku ma pozycję „Czyste Cięcia”. Karta ataku po obronie celu liczy przebicie Pancerza o 1 większe za każde 2 Przebicia i zadaje obrażenia z tym przebiciem.*

## Poziom 10 – Rozbrajacz

Zawsze gdy użyjesz Rozbicia, jesteś traktowany tak, jakbyś wykonał akcję Przygotowania.

*W Foundry: po Rozbiciu z listy akcji czat pisze, że jesteś traktowany tak, jakbyś wykonał Przygotowanie, a zdolności „po Przygotowaniu” działają same.*
