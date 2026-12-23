---
typ: typ
nazwa: Fechmistrz
archetyp: Wojownik
# Efekty zdolności (odPoziomu: poziom zdolności).
efekty:
  # Poziom 6 – Podzielność Uwagi: akcja Celowania kładzie znacznik na dwóch przeciwnikach.
  - celowanie: drugiCel
    odPoziomu: 6
  # Poziom 4 – Świadoma Zasłona: po Zasłonie +1 Obrony za każdego przeciwnika z twoim znacznikiem Celowania.
  - statystyka: obrona
    wartosc: 1
    zawsze: false
    gdy: zaslona
    zaKazde: przeciwnicyZCelowaniem
    odPoziomu: 4
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 5 – Wypad: zasięg broni białej +1 m za każde 2 znaczniki Celowania na atakowanym celu.
  - skrypt: wypad
    odPoziomu: 5
  # Poziom 8 – Pojedynek: Parowanie +2 kości za każdy poziom twojego Celowania na atakującym.
  - skrypt: pojedynek
    odPoziomu: 8
---
## Poziom 1 – Perfekcyjna Celność

Za każde dwa znaczniki Celowania na przeciwnikach otrzymujesz premię 1 kostki do ataku bronią białą. Aby otrzymać ten bonus, musisz atakować przeciwnika z co najmniej jednym znacznikiem celowania.

## Poziom 2 – Szermiercze Skupienie

Po użyciu akcji Przygotowanie, do początku twojej następnej tury, każdy przeciwnik, który prowokuje Atak Okazyjny, natychmiast otrzymuje 1 poziom Celowania.

## Poziom 3 – Finta

Gdy twój atak na przeciwnika, na którym miałeś co najmniej 2 poziomy Celowania, spudłuje, możesz wykonać Atak Okazyjny przeciw temu przeciwnikowi.

## Poziom 4 – Świadoma Zasłona

Twoja Zasłona zwiększy twoją Obronę o 1 za każdego przeciwnika, na którym masz znacznik Celowania.

*W Foundry: gdy użyjesz Zasłony, Obrona na karcie rośnie o 1 za każdego przeciwnika, na którym masz znacznik Celowania (lista celów w zakładce Bitwa). Premia trwa do początku twojej następnej tury.*

## Poziom 5 – Wypad

Zasięg twojego ataku zwiększa się o 1 za każde dwa znaczniki Celowania, jakie masz na atakowanym przeciwniku. Ta zdolność wpływa też na zasięg Wojskowego Przygotowania.

*W Foundry: gdy żetony stoją na mapie, okno ataku bronią białą ostrzega, jeśli cel stoi dalej niż zasięg broni; ten zasięg rośnie o 1 m za każde 2 twoje znaczniki Celowania na celu. Zasięg Wojskowego Przygotowania pilnujesz sam.*

## Poziom 6 – Podzielność Uwagi

Zawsze gdy używasz akcji Celowania, możesz położyć znacznik Celowania na dwóch przeciwnikach.

*W Foundry: zaznacz na mapie dwóch przeciwników i kliknij Celowanie: znacznik Celowania trafia na obu. Gdy zaznaczysz więcej, okno zapyta, których dwóch wybrać.*

## Poziom 7 – Atak i Obrona

Zawsze po trafieniu przeciwnika z co najmniej 3 poziomami Celowania jesteś traktowany tak, jakbyś wykonał Zasłonę.

## Poziom 8 – Pojedynek

Twój Bonus z Parowania rośnie o 2 za każdy poziom Celowania na atakującym cię przeciwniku.

*W Foundry: gdy parujesz atak przyciskiem z karty ataku, a masz Celowanie na atakującym, okno Parowania ma pozycję „Pojedynek” z 2 kośćmi za każdy poziom tego Celowania.*

## Poziom 9 – Zakończenie

Gdy przeciwnik, którego trafisz, traci przytomność, możesz wykonać darmowe Celowanie.

## Poziom 10 – Mistrzowska Szermierka

Każdy przeciwnik rozpoczyna walkę z 1 poziomem Celowania.
