---
typ: archetyp
nazwa: Kawalerzysta
# Efekty zdolności (odPoziomu: poziom zdolności).
efekty:
  # Poziom 8 – Impet: na Wierzchowcu 1 kość do Ataku za każde 3 metry przebyte w tej turze (do zaznaczenia).
  - pula: atak
    wartosc: 1
    zawsze: false
    zaKazde: metryTura
    coIle: 3
    odPoziomu: 8
  # Poziom 10 – Śmiertelna Prędkość: +1 obrażenie za każdą akcję Ruchu w tej turze.
  - bron: obrazenia
    wartosc: 1
    zaKazde: ruchTura
    odPoziomu: 10
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 5 – Chwila namysłu: Sterowanie liczy się jak Przygotowanie.
  - skrypt: chwilaNamyslu
    odPoziomu: 5
---
## Poziom 1 – Szybkie sterowanie

> **Szybkie sterowanie** (reakcja)
> Użycie tej reakcji jest traktowane jak użycie akcji Sterowania. Tej reakcji możesz użyć tylko raz na turę.

## Poziom 2 – Kawalerzysta

Używając broni kawaleryjskiej, otrzymujesz premię 1 kostki do wszystkich ataków.

## Poziom 3 – Trening Bojowy

Podnieś umiejętności Broń Ciężka i Broń Lekka o 1 poziom, jeśli poziom twoich atrybutów na to pozwala.

## Poziom 4 – W Locie

Jeśli w jednej turze wykonasz dwie akcje Ruchu, możesz wykonać Atak Okazyjny na dowolnego przeciwnika w zasięgu twojej broni.

## Poziom 5 – Chwila namysłu

Zawsze gdy używasz Sterowania, jesteś traktowany tak, jakbyś wykonał Przygotowanie.

*W Foundry: po Sterowaniu z listy reakcji czat pisze, że jesteś traktowany tak, jakbyś wykonał Przygotowanie, a zdolności „po Przygotowaniu” działają same.*

## Poziom 6 – Trening Bojowy

Podnieś umiejętności Broń Ciężka i Broń Lekka o 1 poziom, jeśli poziom twoich atrybutów na to pozwala.

## Poziom 7 – Przewaga

Atakując z grzbietu konia, masz przewagę nad pieszym przeciwnikiem. Dodaj premię 2 kostek do ataków przeciwko pieszym przeciwnikom.

## Poziom 8 – Impet

Gdy dosiadasz Wierzchowca, dodaj 1 kostkę do Ataku za każde 3 przebyte w tej turze metry.

*W Foundry: okno ataku ma pozycję „Impet” z metrami, które żeton przebył w tej turze, i dodaje 1 kość za każde pełne 3 metry. Zaznacz ją, gdy dosiadasz Wierzchowca. Liczbę możesz poprawić w oknie.*

## Poziom 9 – Trening Bojowy

Podnieś umiejętności Broń Ciężka i Broń Lekka o 1 poziom, jeśli poziom twoich atrybutów na to pozwala.

## Poziom 10 – Śmiertelna Prędkość

Za każdą wykonaną akcję Ruchu dodaj 1 do zadawanych przez siebie obrażeń.

*W Foundry: okno ataku ma pozycję „Śmiertelna Prędkość” z liczbą twoich akcji Ruchu w tej turze i dodaje 1 obrażenie za każdą. Gdy przesuniesz żeton bez akcji Ruchu z listy, liczy się jeden ruch. Liczbę możesz poprawić w oknie.*
