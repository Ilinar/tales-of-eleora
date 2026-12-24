---
typ: typ
nazwa: Łowca
archetyp: Strzelec
# Efekty zdolności (odPoziomu: poziom zdolności).
efekty:
  # Poziom 2 – Polowanie: dowolna liczba Oznaczonych przeciwników i Oznaczenie w ramach reakcji.
  - celowanie: wieleOznaczen
    odPoziomu: 2
  - darmowe: oznaczenieReakcja
    nazwa: Oznaczenie (Polowanie)
    opis: Oznaczenie w ramach reakcji.
    odPoziomu: 2
  # Poziom 9 – Okazja do Strzału: Atak Okazyjny omija 1 punkt Pancerza za każdy znacznik Celowania na przeciwniku.
  - celowanie: penetracja
    wartosc: 1
    atak: okazyjny
    odPoziomu: 9
  # Poziom 1 – Natychmiastowy Strzał: 1 kość do Ataku za każde Przeładowanie w tej rundzie.
  - pula: atak
    wartosc: 1
    zaKazde: przeladowanieRunda
    odPoziomu: 1
  # Poziom 10 – Łowy: 2 obrażenia za każdego przeciwnika Powalonego w tej rundzie (system liczy Powalenia sam).
  - bron: obrazenia
    wartosc: 2
    zaKazde: powaleniPrzeciwnicyRunda
    odPoziomu: 10
  # Poziom 5 – Błyskawiczne Ładowanie: darmowe Przeładowanie po trafieniu Atakiem Okazyjnym.
  - darmowe: przeladowanie
    opis: Gdy trafisz przeciwnika Atakiem Okazyjnym.
    odPoziomu: 5
  # Poziom 6 – Oszołomienie: trafienie przeciwnika z 3 znacznikami Celowania Oszałamia (pozycja do zaznaczenia).
  - stan: oszolomienie
    wartosc: 1
    zawsze: false
    odPoziomu: 6
  # Poziom 7 – Płynne ładowanie: darmowe Przeładowanie po trafieniu przeciwnika z co najmniej 3 znacznikami Celowania.
  - darmowe: przeladowanie
    opis: Gdy trafisz przeciwnika, na którym masz co najmniej 3 znaczniki Celowania.
    gdy: poTrafieniuZCelowaniem
    odPoziomu: 7
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 3 – Postawa Strzelecka: po Przygotowaniu ruch Oznaczonego w zasięgu naładowanej broni daje kartę z Atakiem Okazyjnym.
  - skrypt: postawaStrzelecka
    odPoziomu: 3
  # Poziom 8 – Po nogach: Oznaczeni na linii strzału dostają podstawowe obrażenia broni.
  - skrypt: poNogach
    odPoziomu: 8
---
## Poziom 1 – Natychmiastowy Strzał

Zawsze gdy Przeładowujesz broń, otrzymujesz premię jednej kości do Ataku do końca rundy.

*W Foundry: okno ataku ma pozycję „Natychmiastowy Strzał” z liczbą twoich Przeładowań w tej rundzie i dodaje 1 kość za każde. Liczbę możesz poprawić w oknie.*

## Poziom 2 – Polowanie

Od tej pory możesz Oznaczyć dowolną liczbę przeciwników. Możesz wykonać Oznaczenie w ramach reakcji.

*W Foundry: nowe Oznaczenie nie zdejmuje poprzednich, więc Oznaczonych przeciwników może być wielu. Na zakładce Bitwa, wśród reakcji, jest przycisk „Oznaczenie (Polowanie)”: działa jak Oznaczenie, ale zużywa Reakcję zamiast Akcji.*

## Poziom 3 – Postawa Strzelecka

Po wykonaniu Przygotowania możesz wykonać Atak Okazyjny na Oznaczonego przeciwnika, który poruszy się w zasięgu twojej broni, jeśli twoja broń jest przeładowana.

*W Foundry: gdy po twoim Przygotowaniu Oznaczony przez ciebie przeciwnik przesunie żeton w zasięgu twojej naładowanej broni dystansowej, czat dostaje kartę z przyciskiem „Atak Okazyjny” na niego. Przycisk zużywa Reakcję. Działa z żetonami na mapie (siatka kwadratowa albo bez siatki; na heksach nie). Bez mapy zaznacz przeciwnika i kliknij „Atak Okazyjny” na liście reakcji.*

## Poziom 4 – Wyczekanie

Na końcu swojej tury możesz położyć znacznik Celowania na każdym Oznaczonym przeciwniku, którego nie zaatakowałeś w tej turze.

*W Foundry: na końcu swojej tury kliknij w zakładce Bitwa, na liście Celowania, plus w kolumnie Celowanie przy każdym Oznaczonym przeciwniku, którego nie zaatakowałeś w tej turze.*

## Poziom 5 – Błyskawiczne Ładowanie

Zawsze gdy trafiasz przeciwnika Atakiem Okazyjnym, możesz natychmiast Przeładować broń.

*W Foundry: wśród darmowych działań jest przycisk „Błyskawiczne Ładowanie”. Kliknij go po trafieniu Atakiem Okazyjnym: Przeładowanie bez zużycia Akcji.*

## Poziom 6 – Oszołomienie

Gdy trafiasz przeciwnika z 3 znacznikami Celowania, Oszałamiasz go.

*W Foundry: okno ataku ma pozycję „Oszołomienie”. Zaznacz ją, gdy atakujesz przeciwnika z 3 znacznikami Celowania. Po trafieniu karta ataku ma przycisk „Nałóż: Oszołomienie”.*

## Poziom 7 – Płynne ładowanie

Zawsze gdy trafiasz przeciwnika, na którym masz co najmniej 3 znaczniki Celowania, możesz natychmiast Przeładować broń.

*W Foundry: wśród darmowych działań jest przycisk „Płynne ładowanie”. Kliknij go po takim trafieniu: Przeładowanie bez zużycia Akcji. W walce przycisk jest podświetlony, gdy w tej turze zadałeś z karty ataku obrażenia przeciwnikowi, na którym przed atakiem miałeś co najmniej 3 znaczniki Celowania; bez tego użycie tylko ostrzega. Każde takie trafienie pozwala użyć przycisku raz.*

## Poziom 8 – Po nogach

Przeciwnicy trafieni umiejętnością Na Przestrzał otrzymują podstawowe obrażenia od broni, jeśli są Oznaczeni.

*W Foundry: gdy przeciwnik na linii strzału jest twoim Oznaczonym celem, karta ataku liczy mu podstawowe obrażenia broni zamiast obrażeń Na Przestrzał. Działa tylko razem z Na Przestrzał (Strzelec, poziom 8).*

## Poziom 9 – Okazja do Strzału

Twoje Ataki Okazyjne omijają jeden punkt Pancerza za każdy znacznik Celowania na przeciwniku.

*W Foundry: okno Ataku Okazyjnego ma pozycję „Okazja do Strzału”: przebicie Pancerza rośnie o tyle, ile znaczników Celowania masz na atakowanym przeciwniku. Przy zwykłym ataku tej pozycji nie ma.*

## Poziom 10 – Łowy

Zadajesz 2 dodatkowe punkty Obrażeń za każdego przeciwnika Powalonego w tej rundzie.

*W Foundry: okno ataku ma pozycję „Łowy” z liczbą różnych przeciwników, którzy dostali stan Powalenie w tej rundzie walki, i dodaje 2 obrażenia za każdego. Liczą się Powalenia od wszystkich, także nałożone ręcznie z HUD-u żetonu, ale tylko przeciwników z tej samej sceny. Gdy liczba się nie zgadza, popraw ją w oknie.*
