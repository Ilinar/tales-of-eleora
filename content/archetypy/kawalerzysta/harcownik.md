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
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 9 – Rozerwanie: drugie trafienie przeciwnika z broni palnej w turze zadaje 2 obrażenia więcej.
  - skrypt: rozerwanie
    odPoziomu: 9
---
## Poziom 1 – Nabij i jedź!

Gdy używasz Sterowania, jesteś traktowany tak, jakbyś wykonał akcję Przeładowania.

## Poziom 2 – Oczyszczenie

> Gdy twoja broń palna się zacina, wystarczy jedna akcja Przeładowania, by ją oczyścić.

## Poziom 3 – Ładowanie

**Ładowanie **(akcja Ruchu)
Aby użyć tej akcji, musisz dosiadać Wierzchowca. W ramach tej akcji Ruchu możesz wykonać tylko Podstawowy Ruch swojego wierzchowca. W czasie tego ruchu możesz przeładować jedną z trzymanych broni.

## Poziom 4 – Zasłona za towarzyszem

Gdy używasz akcji Zasłona, dodaj jedną kostkę do swojej puli Obrony za każdego sprzymierzeńca dosiadającego Wierzchowca na sąsiadujących z tobą polach.

*W Foundry: okno obrony ma pozycję „Zasłona za towarzyszem” z liczbą sojuszników, których żetony stoją na mapie obok twojego, i dodaje tyle kości. Po Zasłonie pozycja jest zaznaczona sama. System nie wie, kto dosiada Wierzchowca, a sam Wierzchowiec też liczy się jako sojusznik: popraw liczbę w oknie. Bez żetonów na mapie wpisz liczbę sam.*

## Poziom 5 – Karakol

> **Karakol **(akcja Ruchu)
> W ramach tej akcji Ruchu możesz wykonać Podstawowy Ruch swojego Wierzchowca – wykonanie tego ruchu aktywuje umiejętność W Ruchu. Następnie, jeśli wykonałeś w tej turze Atak Okazyjny, możesz poruszyć się o liczbę pól wyrzuconą w teście Sterowania.

## Poziom 6 – Ucieczka

Zawsze gdy twoje Parowanie lub Unik się powiodą, możesz wykonać Podstawowy Ruch dosiadanego Wierzchowca.

## Poziom 7 – Przygotowanie do ładowania

Po użyciu akcji Przygotowanie twoje następne Ładowanie pozwoli ci przeładować obie trzymane w dłoniach bronie.

## Poziom 8 – Ognia

> **Ognia** (reakcja Ataku Okazyjnego)
> W ramach tej reakcji możesz wykonać Atak Dystansowy każdą trzymaną bronią.

## Poziom 9 – Rozerwanie

Gdy dwa twoje ataki z broni palnej trafią przeciwnika w jednej turze, przeciwnik otrzymuje dodatkowe 2 punkty obrażeń.

*W Foundry: gdy drugi raz w turze trafisz tego samego przeciwnika z broni palnej, karta ataku dolicza osobne obrażenia „Rozerwanie” (2); Pancerz ich nie zmniejsza. Trafienie liczy się po kliknięciu „Zadaj obrażenia” na karcie ataku.*

## Poziom 10 – Ognista Jazda

Strzały z broni palnej redukują Pancerz przeciwnika o 2.
