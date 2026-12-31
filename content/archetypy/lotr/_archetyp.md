---
typ: archetyp
nazwa: Łotr
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 3, 6 i 9 – Szybkie Stopy: Podstawowy Ruch dłuższy o 1 metr (za każdym razem).
  - statystyka: ruch
    wartosc: 1
    odPoziomu: 3
  - statystyka: ruch
    wartosc: 1
    odPoziomu: 6
  - statystyka: ruch
    wartosc: 1
    odPoziomu: 9
  # Poziom 4 i 8 – Niezwykły Instynkt: 1 kość do Uniku i 1 punkt Zwinności (za każdym razem).
  - pula: unik
    wartosc: 1
    odPoziomu: 4
  - statystyka: zwinnosc
    wartosc: 1
    odPoziomu: 4
  - pula: unik
    wartosc: 1
    odPoziomu: 8
  - statystyka: zwinnosc
    wartosc: 1
    odPoziomu: 8
  # Poziom 5 – Zasadzka: jedna Akcja więcej, gdy gracz zaznaczy na karcie „w turze Zaskoczenia”.
  - limit: akcje
    wartosc: 1
    zawsze: false
    odPoziomu: 5
  # Poziom 7 – Zaskakujący Atak: 2 kości do ataku z Zaskoczenia (zaznacza się samo przy Zaskoczonym celu).
  - pula: atak
    wartosc: 2
    zawsze: false
    gdy: celZaskoczony
    odPoziomu: 7
# Nazwy sytuacji do zaznaczenia na karcie przy zdolności (efekty z „zawsze: false” bez warunku z systemu).
warunki:
  - warunek: w turze Zaskoczenia
    odPoziomu: 5
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 1 – Cios w Plecy: atak wręcz z flanki to atak z Zaskoczenia (cel broni się jak Zaskoczony).
  - skrypt: ciosWPlecy
    odPoziomu: 1
  # Poziom 10 – Cios znikąd: pierwszy atak w turze to atak z Zaskoczenia (w walce pozycja zaznacza się sama).
  - skrypt: ciosZnikad
    odPoziomu: 10
---
## Poziom 1 – Cios w Plecy

Twoje ataki z flanki są atakami z Zaskoczenia.

*W Foundry: okno ataku wręcz ma pozycję „Atak z Zaskoczenia”. Gdy na mapie atakujesz z Pełnej Flanki albo z Półflanki, pozycja jest zaznaczona sama, a cel broni się jak Zaskoczony: bez Uniku i Parowania, a gdy nie ma wolnej Reakcji, dostaje 1 obrażenie więcej. Bez żetonów na mapie zaznacz ją sam przy ataku z flanki.*

## Poziom 2 – Przemykanie

Możesz poruszać się po polach zajmowanych przez swoich towarzyszy.

*W Foundry: system tego nie sprawdza. Przesuń żeton przez pola towarzyszy sam.*

## Poziom 3 – Szybkie Stopy

Twój Podstawowy Ruch jest o 1 metr dłuższy.

*W Foundry: karta sama dodaje 1 metr do Podstawowego Ruchu.*

## Poziom 4 – Niezwykły Instynkt

Otrzymujesz premię jednej kości do testów Uniku i jeden punkt Zwinności.

*W Foundry: okno Uniku samo dodaje 1 kość, a karta dodaje 1 punkt Zwinności.*

## Poziom 5 – Zasadzka

W turze Zaskoczenia możesz wykonać jedną dodatkową akcję.

*W Foundry: w turze Zaskoczenia zaznacz przy Zasadzce w zakładce Archetyp pole „w turze Zaskoczenia”, a karta da ci jedną Akcję więcej. Po tej turze odznacz pole.*

## Poziom 6 – Szybkie Stopy

Twój Podstawowy Ruch jest o 1 metr dłuższy.

*W Foundry: karta sama dodaje kolejny metr do Podstawowego Ruchu.*

## Poziom 7 – Zaskakujący Atak

Otrzymujesz premię 2 kostek do ataków z Zaskoczenia.

*W Foundry: okno ataku ma pozycję „Zaskakujący Atak” (+2 kości). Zaznacza się sama, gdy cel jest Zaskoczony albo Rozproszony albo gdy okno samo zaznacza pozycję „Atak z Zaskoczenia” (na przykład Cios w Plecy na mapie albo Cios znikąd w walce). W innym ataku z Zaskoczenia zaznacz ją sam.*

## Poziom 8 – Niezwykły Instynkt

Otrzymujesz premię jednej kości do testów Uniku i jeden punkt Zwinności.

*W Foundry: okno Uniku samo dodaje kolejną kość, a karta kolejny punkt Zwinności.*

## Poziom 9 – Szybkie Stopy

Twój Podstawowy Ruch jest o 1 metr dłuższy.

*W Foundry: karta sama dodaje kolejny metr do Podstawowego Ruchu.*

## Poziom 10 – Cios znikąd

Twój pierwszy atak w każdej turze jest Atakiem z Zaskoczenia.

*W Foundry: w walce okno twojego pierwszego ataku w każdej turze ma zaznaczoną pozycję „Atak z Zaskoczenia”: cel broni się jak Zaskoczony, a premie do ataków z Zaskoczenia zaznaczają się same. Gdy postaci nie ma na liście walki, zaznacz tę pozycję sam.*
