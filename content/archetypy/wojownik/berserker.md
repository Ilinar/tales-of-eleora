---
typ: typ
nazwa: Berserker
archetyp: Wojownik
# Efekty zdolności (odPoziomu: poziom zdolności).
efekty:
  # Poziom 1 – Rozpęd: 2 kości do Ataku za każdy Atak wcześniej w tej rundzie (liczba z pamięci walki).
  - pula: atak
    wartosc: 2
    zaKazde: atakRunda
    odPoziomu: 1
  # Poziom 4 – Zasłona ciałem: po Zasłonie +1 Pancerza za każdy Atak z twojej ostatniej tury.
  - statystyka: pancerz
    wartosc: 1
    zawsze: false
    gdy: zaslona
    zaKazde: atakWlasnaTura
    odPoziomu: 4
  # Poziom 7 – Zgniatające Ciosy: +1 przebicia Pancerza za każdy Atak wcześniej w tej turze.
  - bron: penetracja
    wartosc: 1
    zaKazde: atakTura
    odPoziomu: 7
  # Poziom 9 – Brak czucia: po Przygotowaniu +2 Pancerza do końca rundy.
  - statystyka: pancerz
    wartosc: 2
    zawsze: false
    gdy: przygotowanieWRundzie
    odPoziomu: 9
  # Poziom 2 – Wywołanie Furii: Przygotowanie w Szale daje 1 kość do Ataku (pozycja do zaznaczenia).
  - pula: atak
    wartosc: 1
    zawsze: false
    odPoziomu: 2
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 3 – Wściekły Atak: po akcji Ataku karta ataku ma przycisk Ataku Okazyjnego na ten sam cel.
  - skrypt: wscieklyAtak
    odPoziomu: 3
  # Poziom 5 – Młyniec: atak na wszystkich w zasięgu broni białej (podpowiedź z mapy).
  - skrypt: mlyniec
    odPoziomu: 5
  # Poziom 10 – Postrach Bitwy: po nokaucie od twojego ataku 1 Reakcja wraca, a czat ma przycisk Ataku Okazyjnego.
  - skrypt: postrachBitwy
    odPoziomu: 10
czasowy:
  # Poziom 2 – Wywołanie Furii: Szał do końca twojej następnej tury („Nałóż na siebie” z karty zdolności w czacie).
  - odPoziomu: 2
    nazwa: Wywołanie Furii
    tury: 2
    koniec: turaUzywajacego
    stany:
      - stan: szal
---
## Poziom 1 – Rozpęd

Dodaj 2 kostki do puli Ataku za każdy atak, który wykonałeś w tej rundzie.

*W Foundry: okno ataku ma pozycję „Rozpęd” z liczbą Ataków, które wykonałeś wcześniej w tej rundzie, i dodaje 2 kości za każdy. System liczy Ataki sam; liczbę możesz poprawić w oknie.*

## Poziom 2 – Wywołanie Furii

Gdy używasz Przygotowania, możesz zdecydować, że twoja postać wpada w Szał – Szał kończy się na końcu następnej tury. Jeśli twoja postać już jest pod wpływem Szału, otrzymujesz premię jednej kości do Ataku.

*W Foundry: po Przygotowaniu kliknij przy Wywołaniu Furii w zakładce Archetyp ikonę „Pokaż na czacie”, a w czacie „Nałóż na siebie”: Szał do końca twojej następnej tury. Gdy przy Przygotowaniu już byłeś w Szale, zaznacz w oknie ataku pozycję „Wywołanie Furii” (1 kość). Strona nie mówi, jak długo działa ta kość: pytanie do autora. Do odpowiedzi zaznaczaj ją do końca tej tury.*

## Poziom 3 – Wściekły Atak

Zawsze gdy wykonasz akcję Ataku, możesz wykonać Wściekły Atak – Atak Okazyjny na tego samego przeciwnika.

*W Foundry: po akcji Ataku karta ataku ma przy celu przycisk „Atak Okazyjny” z nazwą tej zdolności. Przycisk pojawia się po obronie przeciwnika, także gdy go trafiłeś. Zużywa to Reakcję jak każdy Atak Okazyjny.*

## Poziom 4 – Zasłona ciałem

Twoja Zasłona zwiększa twój Pancerz, o 1 za każdy wykonany w tej turze Atak.

*W Foundry: gdy użyjesz Zasłony, Pancerz na karcie rośnie o 1 za każdy Atak z twojej ostatniej tury. Premia trwa do początku twojej następnej tury. System liczy Ataki sam.*

## Poziom 5 – Młyniec

> **Młyniec** (akcja Ataku)
> Młyniec to atak, który zadaje obrażenia wszystkim postaciom (również sojusznikom) w zasięgu twojej broni białej.

*W Foundry: wskaż wszystkie postacie w zasięgu swojej broni białej, także sojuszników, i kliknij „Młyniec” na liście akcji. Karta ataku pokazuje wynik dla każdego celu z przyciskami obrony. Gdy żetony stoją na mapie, okno ataku wymienia postacie w zasięgu, których nie wskazałeś, i ostrzega o celu poza zasięgiem; ataku nie blokuje.*

## Poziom 6 – Rozpęd

Zawsze gdy twój atak sprawi, że przeciwnik straci przytomność, możesz natychmiast wykonać Szarżę o długości Podstawowego Ruchu.

*W Foundry: gdy przeciwnik straci przytomność od twojego ataku, przesuń żeton sam o swój Podstawowy Ruch według zasad Szarży. Potem możesz kliknąć „Atak Okazyjny” na liście reakcji. Ten ruch nie zużywa Akcji.*

## Poziom 7 – Zgniatające Ciosy

Twoje Ataki przebijają dodatkowy punkt Pancerza za każdy Atak wykonany w tej turze.

*W Foundry: okno ataku ma pozycję „Zgniatające Ciosy”: przebicie Pancerza rośnie o 1 za każdy Atak wykonany wcześniej w tej turze. Liczbę możesz poprawić w oknie.*

## Poziom 8 – Wściekłe Parowanie

Gdy twoje Parowanie się powiedzie, możesz zdecydować się na Wywołanie Furii – jeśli się zdecydujesz, używasz Przygotowania i wpadasz w Szał.

*W Foundry: po udanym Parowaniu kliknij Przygotowanie na liście akcji. Gdy to nie twoja tura, oddaj potem Akcję na karcie (pole Akcje). Szał nałóż jak przy Wywołaniu Furii.*

## Poziom 9 – Brak czucia

Gdy po raz pierwszy w turze używasz Przygotowania, twój Pancerz rośnie o 2 do końca rundy.

*W Foundry: po Przygotowaniu Pancerz na karcie rośnie o 2 do końca rundy. System sam włącza i wyłącza premię.*

## Poziom 10 – Postrach Bitwy

Jeśli twój atak sprawił, że przeciwnik stracił przytomność, odzyskujesz jedną Reakcję i możesz wykonać Wściekły Atak (jako Atak Okazyjny) przeciwko kolejnemu przeciwnikowi w twoim zasięgu.

*W Foundry: gdy przeciwnik straci przytomność od obrażeń zadanych z karty twojego ataku, system oddaje ci jedną Reakcję, a czat pokazuje przycisk „Atak Okazyjny”. Wskaż kolejnego przeciwnika w zasięgu (klawisz T nad jego żetonem) i kliknij przycisk.*
