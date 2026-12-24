---
typ: typ
nazwa: Treser
archetyp: Władca Bestii
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu). „towarzysz: rzut” = efekt w oknach rzutu
# Zwierzęcego Towarzysza (bestii), „towarzysz: bronSie” = premia z Komendy Broń się; żaden nie działa u ciebie.
efekty:
  # Poziom 1 – Sztuczka!: Akcja Dodatkowa towarzysza w ramach Komendy.
  - komenda: opis
    nazwa: Sztuczka!
    opis: "W ramach komendy możesz zmusić Zwierzęcego Towarzysza, aby wykonał jedną ze swych Akcji Dodatkowych."
    odPoziomu: 1
  # Poziom 2 – Broń! (reakcja): karta w czacie z opisem z ramki.
  - komenda: opis
    nazwa: Broń!
    koszt: reakcja
    odPoziomu: 2
  # Poziom 3 – Bezpieczny ruch: +2 kości do Obrony towarzysza (do zaznaczenia w jego oknie obrony).
  - pula: obrona
    wartosc: 2
    zawsze: false
    towarzysz: rzut
    odPoziomu: 3
  # Poziom 4 – Okazja! (reakcja): Atak towarzysza.
  - komenda: atakBezLimitu
    nazwa: Okazja!
    koszt: reakcja
    odPoziomu: 4
  # Poziom 5 – Prowokacja (Komenda Ataku): karta w czacie z opisem z ramki.
  - komenda: opis
    nazwa: Prowokacja
    odPoziomu: 5
  # Poziom 6 – Napięcie: Komenda Broń się daje też +2 Pancerza towarzysza.
  - statystyka: pancerz
    wartosc: 2
    towarzysz: bronSie
    odPoziomu: 6
# Efekty nakładane przyciskiem „Nałóż” (czasowy, odPoziomu: poziom zdolności).
czasowy:
  # Poziom 7 – Odsłonienie: −1 kość do Obrony trafionego przeciwnika do początku twojej następnej tury.
  - odPoziomu: 7
    nazwa: Odsłonienie
    tury: 1
    koniec: nastepnaTuraUzywajacego
    efekty:
      - pula: obrona
        wartosc: -1
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 8 – Kontrola: po Przygotowaniu ruch przeciwnika w zasięgu towarzysza przypomina w czacie o Okazji!.
  - skrypt: kontrola
    odPoziomu: 8
  # Poziom 4 – Okazja!: chybiony atak na towarzysza z twoją Komendą Broń się daje na karcie przycisk „Okazja!”.
  - skrypt: okazjaTresera
    odPoziomu: 4
  # Poziom 7 – Odsłonienie: atak towarzysza z flanki daje na karcie ataku przycisk „Nałóż” z efektem tego poziomu.
  - skrypt: odslonienieTowarzysza
    odPoziomu: 7
  # Poziom 9 – Trening Towarzysza: chybiony Atak Okazyjny na towarzysza daje innym przycisk Ataku Okazyjnego.
  - skrypt: treningTowarzysza
    odPoziomu: 9
---
*W Foundry: Zwierzęcego Towarzysza weź z kompendium Bestiariusz. Przeciągnij bestię na ramkę „Zwierzęcy Towarzysze” w zakładce Archetyp karty postaci.*

## Poziom 1 – Sztuczka!

W ramach komendy możesz zmusić Zwierzęcego Towarzysza, aby wykonał jedną ze swych Akcji Dodatkowych.

*W Foundry: przycisk „Sztuczka!” na liście akcji ogłasza Komendę w czacie. Akcji Dodatkowej użyj przyciskiem na karcie towarzysza.*

## Poziom 2 – Broń!

> **Broń!** (reakcja)
> Tej reakcji możesz użyć, gdy ty bądź inny sojusznik sąsiadujący z twoim Zwierzęcym Towarzyszem jest atakowany. Twój Zwierzęcy Towarzysz przejmuje ten Atak na siebie.

*W Foundry: przycisk „Broń!” na liście akcji (reakcja Komendy) ogłasza ją w czacie. Atakujący przenosi cel ataku na towarzysza.*

## Poziom 3 – Bezpieczny ruch

Gdy w ramach akcji Ruszaj wykonasz tylko Podstawowy Ruch swojego Zwierzęcego Towarzysza, dodaj 2 kostki do jego Obrony do początku twojej następnej tury.

*W Foundry: okno obrony towarzysza ma pozycję „Bezpieczny ruch (twoje imię)” (+2 kości). Zaznaczaj ją do początku swojej następnej tury.*

## Poziom 4 – Okazja

> **Okazja!** (reakcja)
> Tej reakcji możesz użyć tylko wtedy, gdy użyłeś w tej turze akcji Broń się!, a przeciwnik atakujący twojego Zwierzęcego Towarzysza nie trafił. Możesz natychmiast wykonać Atak swoim Zwierzęcym Towarzyszem.

*W Foundry: gdy atak na towarzysza, na którym działa twoja Komenda Broń się, chybi, karta ataku ma przycisk „Okazja!”: wskazuje atakującego jako cel i otwiera okno ataku towarzysza, a Komenda zużywa twoją Reakcję. Ten sam przycisk jest na liście akcji (reakcja Komendy); stamtąd warunków system nie sprawdza.*

## Poziom 5 – Prowokacja

> **Prowokacja** (Komenda Ataku)
> Gdy wykonasz tę Komendę Ataku, przeciwnik – jeśli może – musi wykonać Atak Okazyjny na twojego Zwierzęcego Towarzysza.

*W Foundry: przycisk „Prowokacja” na liście akcji ogłasza Komendę w czacie.*

## Poziom 6 – Napięcie

> Gdy używasz akcji Broń się!, zwiększ Pancerz twojego Zwierzęcego Towarzysza o 2 do początku twojej następnej tury.

*W Foundry: Komenda „Broń się” dodaje towarzyszowi także 2 punkty Pancerza do początku twojej następnej tury.*

## Poziom 7 – Odsłonienie

Gdy twój Zwierzęcy Towarzysz atakuje z flanki (Pełnej bądź Półflanki), jego ataki obniżają Obronę przeciwnika o 1 do początku twojej następnej tury.

*W Foundry: gdy żetony stoją na mapie, okno ataku towarzysza zaznacza samo pozycję „Flanka” albo „Pół flanka”; bez mapy zaznacz ją sam. Przy zaznaczonej flance karta ataku towarzysza ma przy trafionym przycisk „Nałóż: Odsłonienie”: przeciwnik ma 1 kość mniej w oknie obrony do początku twojej następnej tury. Każdy taki atak obniża Obronę o kolejny 1: „Nałóż” z następnej karty ataku dodaje kolejny efekt, a nie zastępuje poprzedniego.*

## Poziom 8 – Kontrola

Po użyciu Przygotowania możesz użyć Okazji! zawsze, gdy przeciwnik porusza się po polach w zasięgu ataku twojego Zwierzęcego Towarzysza.

*W Foundry: gdy po twoim Przygotowaniu przeciwnik przesunie żeton w zasięgu ataku twojego Zwierzęcego Towarzysza, czat przypomina, że możesz użyć Okazji!. Użyj przycisku „Okazja!”. Działa z żetonami na mapie (siatka kwadratowa albo bez siatki; na heksach nie).*

## Poziom 9 – Trening Towarzysza

Jeśli Atak Okazyjny przeciwnika nie trafi twojego Zwierzęcego Towarzysza, każda sąsiadująca z nim postać może wykonać przeciw niemu Atak Okazyjny.

*W Foundry: gdy Atak Okazyjny przeciwnika chybi twojego Zwierzęcego Towarzysza, karta ataku ma przycisk „Atak Okazyjny” z imieniem atakującego. Przycisk widzą wszyscy gracze: kliknij go, mając zaznaczony swój żeton (albo bez zaznaczenia, wtedy działa twoja postać), a otworzy się okno Ataku Okazyjnego na tego przeciwnika, które zużywa Reakcję. Gdy twój żeton nie stoi obok towarzysza, system ostrzega, ale nie blokuje.*

## Poziom 10 – Rozproszenie

> Gdy używasz Kleszczy, możesz zdecydować, by atak twojego Zwierzęcego Towarzysza był Prowokacją.

*W Foundry: użyj przycisku „Prowokacja” zamiast Ataku towarzysza w Kleszczach.*
