---
typ: typ
nazwa: Harcownik
archetyp: Kawalerzysta
# Efekty zdolności (odPoziomu: poziom zdolności).
efekty:
  # Poziom 4 – Zasłona za towarzyszem: po Zasłonie +1 kość do Obrony za każdego sojusznika obok (z mapy; czy jest konno, sprawdza gracz).
  - pula: obrona
    wartosc: 1
    zawsze: false
    gdy: zaslona
    zaKazde: sojusznicyObok
    odPoziomu: 4
  # Poziom 1 – Nabij i jedź!: Sterowanie liczy się jak Przeładowanie (przycisk wśród darmowych działań).
  - darmowe: przeladowanie
    opis: Gdy używasz Sterowania.
    odPoziomu: 1
  # Poziom 10 – Ognista Jazda: broń palna przebija 2 punkty Pancerza więcej.
  - bron: penetracja
    wartosc: 2
    rodzajBroni: palna
    odPoziomu: 10
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 9 – Rozerwanie: drugie trafienie przeciwnika z broni palnej w turze zadaje 2 obrażenia więcej.
  - skrypt: rozerwanie
    odPoziomu: 9
---
## Poziom 1 – Nabij i jedź!

Gdy używasz Sterowania, jesteś traktowany tak, jakbyś wykonał akcję Przeładowania.

*W Foundry: wśród darmowych działań jest przycisk „Nabij i jedź!”. Kliknij go po Sterowaniu: Przeładowanie bez zużycia Akcji.*

## Poziom 2 – Oczyszczenie

> Gdy twoja broń palna się zacina, wystarczy jedna akcja Przeładowania, by ją oczyścić.

*W Foundry: gdy broń się zatnie, po pierwszej akcji Przeładowania odznacz „Zacięta” na karcie broni. Broń jest wtedy oczyszczona, a dalej ładujesz ją jak zwykle.*

## Poziom 3 – Ładowanie

**Ładowanie **(akcja Ruchu)
Aby użyć tej akcji, musisz dosiadać Wierzchowca. W ramach tej akcji Ruchu możesz wykonać tylko Podstawowy Ruch swojego wierzchowca. W czasie tego ruchu możesz przeładować jedną z trzymanych broni.

*W Foundry: kliknij „Ładowanie” na liście akcji: zużywa to Akcję. Przesuń żeton o Podstawowy Ruch Wierzchowca, a jedną broń przeładuj, klikając jej licznik ładowania w zakładce Bitwa. Licznik nie podpowiada przeciwnikom Ataku Okazyjnego za Przeładowanie: rozstrzygnij to z MG.*

## Poziom 4 – Zasłona za towarzyszem

Gdy używasz akcji Zasłona, dodaj jedną kostkę do swojej puli Obrony za każdego sprzymierzeńca dosiadającego Wierzchowca na sąsiadujących z tobą polach.

*W Foundry: okno obrony ma pozycję „Zasłona za towarzyszem” z liczbą sojuszników, których żetony stoją na mapie obok twojego, i dodaje tyle kości. Po Zasłonie pozycja jest zaznaczona sama. System nie wie, kto dosiada Wierzchowca, a sam Wierzchowiec też liczy się jako sojusznik: popraw liczbę w oknie. Bez żetonów na mapie wpisz liczbę sam.*

## Poziom 5 – Karakol

> **Karakol **(akcja Ruchu)
> W ramach tej akcji Ruchu możesz wykonać Podstawowy Ruch swojego Wierzchowca – wykonanie tego ruchu aktywuje umiejętność W Ruchu. Następnie, jeśli wykonałeś w tej turze Atak Okazyjny, możesz poruszyć się o liczbę pól wyrzuconą w teście Sterowania.

*W Foundry: kliknij „Karakol” na liście akcji: zużywa to Akcję. Przesuń żeton o Podstawowy Ruch Wierzchowca. Jeśli w tej turze wykonałeś Atak Okazyjny, rzuć test Sterowania i przesuń żeton jeszcze raz o tyle pól, ile wyrzuciłeś sukcesów.*

## Poziom 6 – Ucieczka

Zawsze gdy twoje Parowanie lub Unik się powiodą, możesz wykonać Podstawowy Ruch dosiadanego Wierzchowca.

*W Foundry: po udanym Parowaniu albo Uniku przesuń żeton sam o Podstawowy Ruch Wierzchowca. Ten ruch nie zużywa Akcji.*

## Poziom 7 – Przygotowanie do ładowania

Po użyciu akcji Przygotowanie twoje następne Ładowanie pozwoli ci przeładować obie trzymane w dłoniach bronie.

*W Foundry: przy pierwszym Ładowaniu po Przygotowaniu przeładuj obie bronie, klikając ich liczniki ładowania w zakładce Bitwa. Ataki Okazyjne za Przeładowanie rozstrzygnij z MG.*

## Poziom 8 – Ognia

> **Ognia** (reakcja Ataku Okazyjnego)
> W ramach tej reakcji możesz wykonać Atak Dystansowy każdą trzymaną bronią.

*W Foundry: „Ognia” na liście reakcji otwiera okno ataku i zużywa Reakcję. Wybierz w nim pierwszą broń dystansową. Dla każdej kolejnej trzymanej broni kliknij „Ognia” jeszcze raz i oddaj Reakcję na karcie (pole Reakcje).*

## Poziom 9 – Rozerwanie

Gdy dwa twoje ataki z broni palnej trafią przeciwnika w jednej turze, przeciwnik otrzymuje dodatkowe 2 punkty obrażeń.

*W Foundry: gdy drugi raz w turze trafisz tego samego przeciwnika z broni palnej, karta ataku dolicza osobne obrażenia „Rozerwanie” (2); Pancerz ich nie zmniejsza. Trafienie liczy się po kliknięciu „Zadaj obrażenia” na karcie ataku.*

## Poziom 10 – Ognista Jazda

Strzały z broni palnej redukują Pancerz przeciwnika o 2.

*W Foundry: okno ataku bronią palną dolicza samo 2 punkty przebicia Pancerza.*
