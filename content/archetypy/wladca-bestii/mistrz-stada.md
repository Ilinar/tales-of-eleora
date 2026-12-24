---
typ: typ
nazwa: Mistrz Stada
archetyp: Władca Bestii
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu). „towarzysz: rzut” = efekt w oknach rzutu
# Zwierzęcych Towarzyszy (bestii), nie w twoich.
efekty:
  # Poziom 2 – Rozmieszczenie (Komenda): karta w czacie.
  - komenda: opis
    nazwa: Rozmieszczenie
    opis: "W ramach tej akcji możesz wykonać Podstawowy Ruch każdym ze swoich Zwierzęcych Towarzyszy."
    odPoziomu: 2
  # Poziom 3 – Własna Natura: Akcja Dodatkowa towarzysza w ramach Komendy.
  - komenda: opis
    nazwa: Własna Natura
    opis: "W ramach Komendy możesz wykonać jedną z Akcji Dodatkowych wybranego przez siebie Zwierzęcego Towarzysza."
    odPoziomu: 3
  # Poziom 5 – Nawałnica: Atak w ramach Reakcji (towarzysz albo ty).
  - komenda: atakBezLimitu
    nazwa: Nawałnica
    koszt: reakcja
    opis: "Jeśli jeden przeciwnik został zaatakowany przez dwoje z twoich Zwierzęcych Towarzyszy, ty lub inny członek Stada, który nie wykonał ataku w tej turze, może natychmiast wykonać Atak w ramach reakcji."
    odPoziomu: 5
  # Poziom 7 – Taktyka Ataku: +1 obrażenie dla wszystkich członków Stada (do zaznaczenia), u ciebie i u towarzyszy.
  - bron: obrazenia
    wartosc: 1
    zawsze: false
    odPoziomu: 7
  - bron: obrazenia
    wartosc: 1
    zawsze: false
    towarzysz: rzut
    odPoziomu: 7
  # Poziom 10 – Furia Stada (Komenda Ataku): karta w czacie z opisem z ramki, Ataki z kart towarzyszy.
  - komenda: opis
    nazwa: Furia Stada
    odPoziomu: 10
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 1 – Więź Stada: ramka „Zwierzęcy Towarzysze” ostrzega, gdy towarzyszy jest więcej niż Intuicja.
  - skrypt: wiezStada
    odPoziomu: 1
  # Poziom 4 – Taktyka Obronna: Broń się działa też na towarzyszy sąsiadujących z wybranym.
  - skrypt: taktykaObronna
    odPoziomu: 4
  # Poziom 8 – Kontratak: po Przygotowaniu (do następnej tury) atak na członka Stada daje innym przycisk Ataku Okazyjnego.
  - skrypt: kontratak
    odPoziomu: 8
---
*W Foundry: Zwierzęcych Towarzyszy weź z kompendium Bestiariusz i przeciągnij każdego na ramkę „Zwierzęcy Towarzysze” w zakładce Archetyp karty postaci. Ramka pokazuje ich wszystkich.*

## Poziom 1 – Więź Stada

Możesz mieć tylu Zwierzęcych Towarzyszy, ile wynosi twoja Intuicja. Ty i wszyscy twoi Zwierzęcy Towarzysze połączeni są Więzią Empatyczną – tworzą Stado.

*W Foundry: ramka „Zwierzęcy Towarzysze” przyjmuje dowolnie wielu towarzyszy, ale gdy jest ich więcej niż twoja Intuicja, pod listą pojawia się ostrzeżenie. Gdy ty dostaniesz obrażenia, wiadomość w czacie ma przycisk obrażenia z więzi dla każdego towarzysza w Stadzie. Gdy obrażenia dostanie towarzysz, przycisk jest tylko dla ciebie, a pozostali towarzysze nic nie czują. Obrażenie z więzi nie wywołuje kolejnego.*

## Poziom 2 – Rozmieszczenie

**Rozmieszczenie** (Komenda)
W ramach tej akcji możesz wykonać Podstawowy Ruch każdym ze swoich Zwierzęcych Towarzyszy.

*W Foundry: przycisk „Rozmieszczenie” na liście akcji ogłasza Komendę w czacie. Żetony przesuń sam.*

## Poziom 3 – Własna Natura

W ramach Komendy możesz wykonać jedną z Akcji Dodatkowych wybranego przez siebie Zwierzęcego Towarzysza.

*W Foundry: przycisk „Własna Natura” na liście akcji ogłasza Komendę w czacie. Akcji Dodatkowej użyj przyciskiem na karcie towarzysza.*

## Poziom 4 – Taktyka Obronna

Gdy używasz akcji Broń się na jednym z członków Stada, wszyscy sąsiadujący z nim członkowie stada otrzymują ten sam bonus do Obrony.

*W Foundry: Komenda „Broń się” nakłada premię na wybranego towarzysza i na każdego twojego towarzysza, którego żeton stoi na polu sąsiednim z jego żetonem na bieżącej scenie. Gdy członek Stada odejdzie od wybranego, system sam zdejmuje mu premię i pisze o tym w czacie (w walce). Wybrany zachowuje premię.*

## Poziom 5 – Nawałnica

> Jeśli jeden przeciwnik został zaatakowany przez dwoje z twoich Zwierzęcych Towarzyszy, ty lub inny członek Stada, który nie wykonał ataku w tej turze, może natychmiast wykonać Atak w ramach reakcji.

*W Foundry: na liście akcji jest przycisk „Nawałnica” (reakcja Komendy): otwiera okno ataku wybranego towarzysza. Gdy atakujesz sam, użyj zwykłego przycisku broni i oddaj Reakcję na karcie.*

## Poziom 6 – Wspólny Trening

> Ta zdolność zastępuje zdolność Trening Towarzysza – gdy osiągasz 6 poziom, możesz zdecydować, czy wolisz podnieść o jeden poziom dwa atrybuty wybranego towarzysza, czy po jednym wybranym atrybucie każdego z towarzyszy.

*W Foundry: wpisz wyższe atrybuty na karcie towarzysza. System nie pilnuje, które atrybuty już podniosłeś.*

## Poziom 7 – Taktyka Ataku

Gdy twoi Zwierzęcy Towarzysze flankują przeciwnika (znajdują się na Pełnej Flance), ataki wszystkich członków Stada zadają mu jeden dodatkowy punkt obrażeń.

*W Foundry: okno ataku twoje i każdego towarzysza ma pozycję „Taktyka Ataku” (+1 obrażenie). Zaznacz ją, gdy towarzysze są na Pełnej Flance celu.*

## Poziom 8 – Kontratak

Po użyciu Przygotowania członkowie Stada przygotowują się do Kontrataku. Zawsze gdy przeciwnik zaatakuje jednego z członków Stada, wszyscy inni mogą wykonać Atak Okazyjny przeciw niemu.

*W Foundry: gdy przeciwnik zaatakuje ciebie albo twojego Zwierzęcego Towarzysza, karta ataku po obronie ma przycisk „Atak Okazyjny” z imieniem atakującego. Przycisk widzą wszyscy gracze: kliknij go, mając zaznaczony swój żeton (albo bez zaznaczenia, wtedy działa twoja postać), a otworzy się okno Ataku Okazyjnego na tego przeciwnika, które zużywa Reakcję. W walce przycisk jest tylko wtedy, gdy w swojej ostatniej turze użyłeś Przygotowania (działa do początku twojej następnej tury); poza walką jest zawsze.*

## Poziom 9 – Trening Stada

Ta zdolność zastępuje zdolność Trening Towarzysza – możesz podnieść o jeden poziom dwa wybrane Atrybuty każdego z członków Stada.

*W Foundry: wpisz wyższe atrybuty na karcie każdego towarzysza.*

## Poziom 10 – Furia Stada

> **Furia Stada** (Komenda Ataku)
> W ramach tej akcji nakazujesz swoim Zwierzęcym Towarzyszom, aby zaatakowali wybranego przeciwnika. Wybierz przeciwnika, a następnie po kolei wykonaj Atak każdym sąsiadującym z nim Zwierzęcym Towarzyszem.

*W Foundry: przycisk „Furia Stada” na liście akcji ogłasza Komendę w czacie. Atak każdego towarzysza wykonaj z jego karty.*
