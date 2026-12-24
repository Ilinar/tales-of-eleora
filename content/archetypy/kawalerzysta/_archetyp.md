---
typ: archetyp
nazwa: Kawalerzysta
# Efekty zdolności (odPoziomu: poziom zdolności).
efekty:
  # Poziom 1 – Szybkie sterowanie: ramka reakcji podświetlona do pierwszego użycia w turze; użycie liczy się jak Sterowanie
  # (config.ZDARZENIA_POCHODNE: Chwila namysłu, Wyczucie Sterowania).
  - reakcja: Szybkie sterowanie
    gdy: razNaTure
    odPoziomu: 1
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
  # Poziom 2 – Kawalerzysta: 1 kość do ataków bronią kawaleryjską.
  - pula: atak
    wartosc: 1
    rodzajBroni: kawaleryjska
    odPoziomu: 2
  # Poziom 7 – Przewaga: 2 kości do ataków z grzbietu konia na pieszego przeciwnika (pozycja do zaznaczenia).
  - pula: atak
    wartosc: 2
    zawsze: false
    odPoziomu: 7
  # Poziom 3 – Trening Bojowy: Broń Ciężka i Broń Lekka o 1 poziom bez PD (dwa przyciski „Podnieś” przy zdolności).
  - kosztRozwoju: darmowyPoziom
    umiejetnosc: bronCiezka
    odPoziomu: 3
  - kosztRozwoju: darmowyPoziom
    umiejetnosc: bronLekka
    odPoziomu: 3
  # Poziom 6 – Trening Bojowy: Broń Ciężka i Broń Lekka o 1 poziom bez PD (dwa przyciski „Podnieś” przy zdolności).
  - kosztRozwoju: darmowyPoziom
    umiejetnosc: bronCiezka
    odPoziomu: 6
  - kosztRozwoju: darmowyPoziom
    umiejetnosc: bronLekka
    odPoziomu: 6
  # Poziom 9 – Trening Bojowy: Broń Ciężka i Broń Lekka o 1 poziom bez PD (dwa przyciski „Podnieś” przy zdolności).
  - kosztRozwoju: darmowyPoziom
    umiejetnosc: bronCiezka
    odPoziomu: 9
  - kosztRozwoju: darmowyPoziom
    umiejetnosc: bronLekka
    odPoziomu: 9
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 5 – Chwila namysłu: Sterowanie liczy się jak Przygotowanie.
  - skrypt: chwilaNamyslu
    odPoziomu: 5
---
## Poziom 1 – Szybkie sterowanie

> **Szybkie sterowanie** (reakcja)
> Użycie tej reakcji jest traktowane jak użycie akcji Sterowania. Tej reakcji możesz użyć tylko raz na turę.

*W Foundry: przycisk „Szybkie sterowanie” na liście reakcji pokazuje kartę w czacie i zużywa Reakcję, a system liczy go jak Sterowanie: działają też zdolności „po Sterowaniu”, na przykład Chwila namysłu. Przycisk jest podświetlony do pierwszego użycia w turze; drugie użycie tylko ostrzega.*

## Poziom 2 – Kawalerzysta

Używając broni kawaleryjskiej, otrzymujesz premię 1 kostki do wszystkich ataków.

*W Foundry: okno ataku bronią kawaleryjską dodaje 1 kość samo.*

## Poziom 3 – Trening Bojowy

Podnieś umiejętności Broń Ciężka i Broń Lekka o 1 poziom, jeśli poziom twoich atrybutów na to pozwala.

*W Foundry: w zakładce Archetyp kliknij przy tej zdolności oba przyciski, „Podnieś: Broń Ciężka” i „Podnieś: Broń Lekka”. Karta podniesie każdą z tych umiejętności o 1 poziom i nie policzy za te poziomy PD. Umiejętność może mieć najwyżej 2 × poziom swojego atrybutu: gdy podniesienie przekroczy ten limit, przycisk ma znak ostrzeżenia, a karta po kliknięciu ostrzeże, ale poziom podniesie.*

## Poziom 4 – W Locie

Jeśli w jednej turze wykonasz dwie akcje Ruchu, możesz wykonać Atak Okazyjny na dowolnego przeciwnika w zasięgu twojej broni.

*W Foundry: po drugiej akcji Ruchu w tej turze zaznacz przeciwnika w zasięgu broni i kliknij „Atak Okazyjny” na liście reakcji. Zużywa to Reakcję.*

## Poziom 5 – Chwila namysłu

Zawsze gdy używasz Sterowania, jesteś traktowany tak, jakbyś wykonał Przygotowanie.

*W Foundry: po Sterowaniu z listy reakcji czat pisze, że jesteś traktowany tak, jakbyś wykonał Przygotowanie, a zdolności „po Przygotowaniu” działają same.*

## Poziom 6 – Trening Bojowy

Podnieś umiejętności Broń Ciężka i Broń Lekka o 1 poziom, jeśli poziom twoich atrybutów na to pozwala.

*W Foundry: w zakładce Archetyp kliknij przy tej zdolności oba przyciski, „Podnieś: Broń Ciężka” i „Podnieś: Broń Lekka”. Karta podniesie każdą z tych umiejętności o 1 poziom i nie policzy za te poziomy PD. Umiejętność może mieć najwyżej 2 × poziom swojego atrybutu: gdy podniesienie przekroczy ten limit, przycisk ma znak ostrzeżenia, a karta po kliknięciu ostrzeże, ale poziom podniesie.*

## Poziom 7 – Przewaga

Atakując z grzbietu konia, masz przewagę nad pieszym przeciwnikiem. Dodaj premię 2 kostek do ataków przeciwko pieszym przeciwnikom.

*W Foundry: okno ataku ma pozycję „Przewaga” (2 kości). Zaznacz ją, gdy atakujesz z konia pieszego przeciwnika.*

## Poziom 8 – Impet

Gdy dosiadasz Wierzchowca, dodaj 1 kostkę do Ataku za każde 3 przebyte w tej turze metry.

*W Foundry: okno ataku ma pozycję „Impet” z metrami, które żeton przebył w tej turze, i dodaje 1 kość za każde pełne 3 metry. Zaznacz ją, gdy dosiadasz Wierzchowca. Liczbę możesz poprawić w oknie.*

## Poziom 9 – Trening Bojowy

Podnieś umiejętności Broń Ciężka i Broń Lekka o 1 poziom, jeśli poziom twoich atrybutów na to pozwala.

*W Foundry: w zakładce Archetyp kliknij przy tej zdolności oba przyciski, „Podnieś: Broń Ciężka” i „Podnieś: Broń Lekka”. Karta podniesie każdą z tych umiejętności o 1 poziom i nie policzy za te poziomy PD. Umiejętność może mieć najwyżej 2 × poziom swojego atrybutu: gdy podniesienie przekroczy ten limit, przycisk ma znak ostrzeżenia, a karta po kliknięciu ostrzeże, ale poziom podniesie.*

## Poziom 10 – Śmiertelna Prędkość

Za każdą wykonaną akcję Ruchu dodaj 1 do zadawanych przez siebie obrażeń.

*W Foundry: okno ataku ma pozycję „Śmiertelna Prędkość” z liczbą twoich akcji Ruchu w tej turze i dodaje 1 obrażenie za każdą. Gdy przesuniesz żeton bez akcji Ruchu z listy, liczy się jeden ruch. Liczbę możesz poprawić w oknie.*
