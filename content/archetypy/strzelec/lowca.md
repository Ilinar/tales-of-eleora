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
  # Poziom 10 – Łowy: 2 obrażenia za każdego przeciwnika Powalonego w tej rundzie (liczbę wpisuje gracz).
  - bron: obrazenia
    wartosc: 2
    zaKazde: przeciwnicy Powaleni w tej rundzie
    odPoziomu: 10
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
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

## Poziom 4 – Wyczekanie

Na końcu swojej tury możesz położyć znacznik Celowania na każdym Oznaczonym przeciwniku, którego nie zaatakowałeś w tej turze.

## Poziom 5 – Błyskawiczne Ładowanie

Zawsze gdy trafiasz przeciwnika Atakiem Okazyjnym, możesz natychmiast Przeładować broń.

## Poziom 6 – Oszołomienie

Gdy trafiasz przeciwnika z 3 znacznikami Celowania, Oszałamiasz go.

## Poziom 7 – Płynne ładowanie

Zawsze gdy trafiasz przeciwnika, na którym masz co najmniej 3 znaczniki Celowania, możesz natychmiast Przeładować broń.

## Poziom 8 – Po nogach

Przeciwnicy trafieni umiejętnością Na Przestrzał otrzymują podstawowe obrażenia od broni, jeśli są Oznaczeni.

*W Foundry: gdy przeciwnik na linii strzału jest twoim Oznaczonym celem, karta ataku liczy mu podstawowe obrażenia broni zamiast obrażeń Na Przestrzał. Działa tylko razem z Na Przestrzał (Strzelec, poziom 8).*

## Poziom 9 – Okazja do Strzału

Twoje Ataki Okazyjne omijają jeden punkt Pancerza za każdy znacznik Celowania na przeciwniku.

*W Foundry: okno Ataku Okazyjnego ma pozycję „Okazja do Strzału”: przebicie Pancerza rośnie o tyle, ile znaczników Celowania masz na atakowanym przeciwniku. Przy zwykłym ataku tej pozycji nie ma.*

## Poziom 10 – Łowy

Zadajesz 2 dodatkowe punkty Obrażeń za każdego przeciwnika Powalonego w tej rundzie.

*W Foundry: okno ataku ma pozycję „Łowy”: wpisz, ilu przeciwników Powalono w tej rundzie, a system doda 2 obrażenia za każdego. Powaleń system nie liczy.*
