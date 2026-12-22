---
typ: typ
nazwa: Zbrojny
archetyp: Wojownik
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 5 – Cięcie: jeden test Ataku na trzech przeciwników.
  - skrypt: zamaszystyAtakBestii
    odPoziomu: 5
  # Poziom 6 – Bezpieczne Rozbicie: Rozbicie dodaje też Zasłonę do twojej Obrony.
  - skrypt: bezpieczneRozbicie
    odPoziomu: 6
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
---
## Poziom 1 – Balans

Jeśli w trakcie tury użyłeś akcji Zasłona, dodaj 2 kostki do puli ataków w tej rundzie.
Jeśli użyłeś akcji Ataku, twoja następna Zasłona w tej turze doda 2 dodatkowe kostki do twojej puli Obrony.

## Poziom 2 – Metoda

Gdy używasz Przygotowania, możesz wykonać Podstawowy Ruch.

## Poziom 3 – Odpowiedź

Po użyciu akcji Zasłona przeciwnicy, którzy cię atakują, prowokują Atak Okazyjny. Ten Atak Okazyjny rozpatrz przed rozpatrzeniem Ataku przeciwnika.

## Poziom 4 – Rozbicie

> **Rozbicie** (akcja Zasłony)
> Zamiast zasłaniać się tarczą, używasz jej, by rozbić obronę przeciwnika – gdy używasz akcji Zasłony, zamiast dodawać bonus z Zasłony do swojej Obrony, odejmujesz go od Obrony jednego z sąsiadujących przeciwników; ta kara nie ulega zmniejszeniu, nawet jeśli już użyłeś Zasłony w tej turze. Ta kara utrzymuje się przez jedną rundę.

*W Foundry: zaznacz przeciwnika i kliknij „Rozbicie” na liście akcji. Zużywa to Akcję, ale Zasłona nie trafia do twojej Obrony. Karta w czacie ma przycisk „Nałóż”: przeciwnik ma w oknie obrony tyle kości mniej, ile wynosi twoja Zasłona, do początku twojej następnej tury. Tego, czy przeciwnik stoi obok ciebie, system nie sprawdza.*

## Poziom 5 – Cięcie

> **Cięcie** (akcja Ataku)
> Wykonujesz cięcie w trzy pola sąsiadujące z tobą i ze sobą nawzajem – wykonaj test Ataku, a następnie porównaj wynik z wynikami testów Obrony przeciwników; jeśli twój wynik jest większy bądź równy, zadajesz pełne obrażenia trafionym przeciwnikom. Przebicia w tym teście są traktowane jako obrażenia.

*W Foundry: „Cięcie” na liście akcji otwiera okno ataku, które obejmuje do 3 wskazanych celów. Wskaż przeciwników na trzech polach sąsiadujących z tobą i ze sobą; system tego nie sprawdza.*

## Poziom 6 – Bezpieczne Rozbicie

Rozbicie jednocześnie dodaje teraz bonus z Zasłony do twojej Obrony i nakłada karę na przeciwnika.

*W Foundry: „Rozbicie” z listy akcji oznacza też twoją Zasłonę jako użytą, więc okno obrony liczy ją jak zwykle do początku twojej następnej tury.*

## Poziom 7 – Szybka Zasłona

Zamiast Parowania możesz wykonać Zasłonę w ramach reakcji.

## Poziom 8 – Ogłuszenie

Po użyciu Przygotowania pierwszy Atak wywołuje Oszołomienie u przeciwników do początku twojej następnej tury.

## Poziom 9 – Czyste Cięcia

Za każde dwa Przebicia w teście Ataku omijasz punkt Pancerza przeciwnika.

## Poziom 10 – Rozbrajacz

Zawsze gdy użyjesz Rozbicia, jesteś traktowany tak, jakbyś wykonał akcję Przygotowania.
