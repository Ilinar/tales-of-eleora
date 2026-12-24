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
  # Poziom 1 – Perfekcyjna Celność: 1 kość do ataku bronią białą za każde 2 znaczniki Celowania na przeciwnikach
  # (liczbę wpisuje gracz); zaznacza się sama, gdy atakowany przeciwnik ma twoje Celowanie.
  - pula: atak
    wartosc: 1
    atak: wrecz
    zaKazde: znacznik Celowania na przeciwnikach
    coIle: 2
    zawsze: false
    gdy: celCelowanie
    odPoziomu: 1
  # Poziom 2 – Szermiercze Skupienie: darmowe Celowanie na przeciwniku, który prowokuje Atak Okazyjny (po Przygotowaniu).
  - darmowe: celowanie
    opis: Po Przygotowaniu, do początku twojej następnej tury, na przeciwnika, który prowokuje Atak Okazyjny.
    gdy: przygotowanieDoNastepnejTury
    odPoziomu: 2
  # Poziom 7 – Atak i Obrona: darmowa Zasłona po trafieniu przeciwnika z co najmniej 3 poziomami Celowania.
  - darmowe: zaslona
    opis: Po trafieniu przeciwnika, na którym miałeś co najmniej 3 poziomy Celowania.
    gdy: poTrafieniuZCelowaniem
    odPoziomu: 7
  # Poziom 9 – Zakończenie: darmowe Celowanie, gdy trafiony przez ciebie przeciwnik traci przytomność.
  - darmowe: celowanie
    opis: Gdy przeciwnik, którego trafisz, traci przytomność.
    odPoziomu: 9
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 3 – Finta: chybienie celu z co najmniej 2 Celowania sprzed ataku daje na karcie przycisk Ataku Okazyjnego na niego.
  - skrypt: finta
    odPoziomu: 3
  # Poziom 5 – Wypad: zasięg broni białej +1 m za każde 2 znaczniki Celowania na atakowanym celu.
  - skrypt: wypad
    odPoziomu: 5
  # Poziom 8 – Pojedynek: Parowanie +2 kości za każdy poziom twojego Celowania na atakującym.
  - skrypt: pojedynek
    odPoziomu: 8
  # Poziom 10 – Mistrzowska Szermierka: na starcie walki 1 Celowanie na każdym wrogim uczestniku (nastawienie żetonu).
  - skrypt: mistrzowskaSzermierka
    odPoziomu: 10
---
## Poziom 1 – Perfekcyjna Celność

Za każde dwa znaczniki Celowania na przeciwnikach otrzymujesz premię 1 kostki do ataku bronią białą. Aby otrzymać ten bonus, musisz atakować przeciwnika z co najmniej jednym znacznikiem celowania.

*W Foundry: okno ataku bronią białą ma pozycję „Perfekcyjna Celność”. Wpisz w niej, ile masz znaczników Celowania na wszystkich przeciwnikach razem: każde 2 dają 1 kość. Gdy atakowany przeciwnik ma twoje Celowanie, pozycja jest już zaznaczona.*

## Poziom 2 – Szermiercze Skupienie

Po użyciu akcji Przygotowanie, do początku twojej następnej tury, każdy przeciwnik, który prowokuje Atak Okazyjny, natychmiast otrzymuje 1 poziom Celowania.

*W Foundry: wśród darmowych działań jest przycisk „Szermiercze Skupienie”. Gdy po twoim Przygotowaniu przeciwnik prowokuje Atak Okazyjny, zaznacz go klawiszem T i kliknij ten przycisk: dostaje twoje Celowanie, a przycisk nie zużywa Akcji. W walce przycisk jest podświetlony po twoim Przygotowaniu, do początku twojej następnej tury, aż go użyjesz; bez tego użycie tylko ostrzega. Czy przeciwnik prowokuje Atak Okazyjny, sprawdzasz sam.*

## Poziom 3 – Finta

Gdy twój atak na przeciwnika, na którym miałeś co najmniej 2 poziomy Celowania, spudłuje, możesz wykonać Atak Okazyjny przeciw temu przeciwnikowi.

*W Foundry: gdy atak chybi przeciwnika, na którym przed atakiem miałeś co najmniej 2 poziomy Celowania, karta ataku ma przy nim przycisk „Atak Okazyjny” z nazwą tej zdolności. Zużywa to Reakcję.*

## Poziom 4 – Świadoma Zasłona

Twoja Zasłona zwiększy twoją Obronę o 1 za każdego przeciwnika, na którym masz znacznik Celowania.

*W Foundry: gdy użyjesz Zasłony, Obrona na karcie rośnie o 1 za każdego przeciwnika, na którym masz znacznik Celowania (lista celów w zakładce Bitwa). Premia trwa do początku twojej następnej tury.*

## Poziom 5 – Wypad

Zasięg twojego ataku zwiększa się o 1 za każde dwa znaczniki Celowania, jakie masz na atakowanym przeciwniku. Ta zdolność wpływa też na zasięg Wojskowego Przygotowania.

*W Foundry: gdy żetony stoją na mapie, okno ataku bronią białą ostrzega, jeśli cel stoi dalej niż zasięg broni; ten zasięg rośnie o 1 m za każde 2 twoje znaczniki Celowania na celu. Tak samo liczy się zasięg Wojskowego Przygotowania, gdy przeciwnik rusza się obok ciebie.*

## Poziom 6 – Podzielność Uwagi

Zawsze gdy używasz akcji Celowania, możesz położyć znacznik Celowania na dwóch przeciwnikach.

*W Foundry: zaznacz na mapie dwóch przeciwników i kliknij Celowanie: znacznik Celowania trafia na obu. Gdy zaznaczysz więcej, okno zapyta, których dwóch wybrać.*

## Poziom 7 – Atak i Obrona

Zawsze po trafieniu przeciwnika z co najmniej 3 poziomami Celowania jesteś traktowany tak, jakbyś wykonał Zasłonę.

*W Foundry: wśród darmowych działań jest przycisk „Atak i Obrona”. Kliknij go po takim trafieniu: działa jak Zasłona i nie zużywa Akcji. W walce przycisk jest podświetlony, gdy w tej turze zadałeś z karty ataku obrażenia przeciwnikowi, na którym przed atakiem miałeś co najmniej 3 poziomy Celowania; bez tego użycie tylko ostrzega. Każde takie trafienie pozwala użyć przycisku raz.*

## Poziom 8 – Pojedynek

Twój Bonus z Parowania rośnie o 2 za każdy poziom Celowania na atakującym cię przeciwniku.

*W Foundry: gdy parujesz atak przyciskiem z karty ataku, a masz Celowanie na atakującym, okno Parowania ma pozycję „Pojedynek” z 2 kośćmi za każdy poziom tego Celowania.*

## Poziom 9 – Zakończenie

Gdy przeciwnik, którego trafisz, traci przytomność, możesz wykonać darmowe Celowanie.

*W Foundry: wśród darmowych działań jest przycisk „Zakończenie”. Zaznacz przeciwnika klawiszem T i kliknij go: Celowanie bez zużycia Akcji.*

## Poziom 10 – Mistrzowska Szermierka

Każdy przeciwnik rozpoczyna walkę z 1 poziomem Celowania.

*W Foundry: gdy MG rozpocznie walkę, każdy wrogi uczestnik walki dostaje na twojej liście Celowania 1 poziom. Wrogi to ten, którego żeton ma nastawienie przeciwne do twojego. Kto dołączy do walki później, tego przeciągnij na kartę postaci i kliknij przy nim plus w kolumnie Celowanie.*
