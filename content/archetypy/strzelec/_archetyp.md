---
typ: archetyp
nazwa: Strzelec
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 2 – Dystans: zasięg broni dystansowej +10 m, więc kara za odległość zaczyna się 10 m dalej.
  - statystyka: zasiegDystansowy
    wartosc: 10
    odPoziomu: 2
  # Poziom 4 – Nogi za pas: +2 kości do testów Biegania, gdy przeciwnik stoi obok (zaznacza się samo z mapy).
  - pula: bieganie
    wartosc: 2
    zawsze: false
    gdy: przeciwnikObok
    odPoziomu: 4
  # Poziom 10 – Mordercze strzały: ataki dystansowe zadają 1 obrażenie więcej.
  - bron: obrazenia
    wartosc: 1
    atak: dystans
    odPoziomu: 10
  # Poziom 3 – Trening Bojowy: jedna umiejętność bojowa do wyboru o 1 poziom bez PD (przycisk „Podnieś” przy zdolności).
  - kosztRozwoju: darmowyPoziom
    umiejetnosc: bojowa
    odPoziomu: 3
  # Poziom 6 – Trening Bojowy: jedna umiejętność bojowa do wyboru o 1 poziom bez PD (przycisk „Podnieś” przy zdolności).
  - kosztRozwoju: darmowyPoziom
    umiejetnosc: bojowa
    odPoziomu: 6
  # Poziom 9 – Trening Bojowy: jedna umiejętność bojowa do wyboru o 1 poziom bez PD (przycisk „Podnieś” przy zdolności).
  - kosztRozwoju: darmowyPoziom
    umiejetnosc: bojowa
    odPoziomu: 9
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 8 – Na Przestrzał: 1 obrażenie dla postaci na linii strzału przed głównym celem.
  - skrypt: naPrzestrzal
    odPoziomu: 8
  # Poziom 7 – Bezpieczne Ładowanie: Przeładowanie obok uzbrojonego przeciwnika nie prowokuje Ataku Okazyjnego.
  - skrypt: bezpieczneLadowanie
    odPoziomu: 7
---
## Poziom 1 – Oznaczenie

> **Oznaczenie** (akcja Celowania)
> Używając tej akcji Celowania, oznaczasz Cel – postać wybrana na cel pozostaje nim do końca walki lub do ponownego użycia tej akcji. Oznaczenie nie znika po trafieniu przeciwnika – naraz możesz Oznaczyć tylko jedną postać; po ponownym użyciu Oznaczenia oznaczenie przechodzi na kolejną postać.

*W Foundry: zaznacz przeciwnika klawiszem T i kliknij „Oznaczenie” na liście akcji. Zużywa to Akcję, a przeciwnik dostaje na liście Celowania w zakładce Bitwa znacznik Celowania i zaznaczoną kolumnę Oznaczenie. Atak nie zdejmuje Oznaczenia, a nowe Oznaczenie przenosi je na kolejnego przeciwnika.*

## Poziom 2 – Dystans

Zasięg twoich broni dystansowych (w tym miotanych) zwiększa się o 10 metrów.

*W Foundry: przy ataku bronią dystansową albo miotaną kara za odległość (1 kość za każde pełne 20 m) liczy się od odległości mniejszej o 10 m: pierwsza kara jest od 30 m, druga od 50 m. Pozycja „Dystans” w oknie ataku ma dopisek o zasięgu. Zasięg zapisany przy broni się nie zmienia.*

## Poziom 3 – Trening Bojowy

Podnieś jedną umiejętność bojową (Alchemia, Broń Ciężka, Broń Lekka lub Walka Wręcz) o 1 poziom, jeśli poziom twoich atrybutów na to pozwala.

*W Foundry: w zakładce Archetyp kliknij „Podnieś” przy tej zdolności i wybierz umiejętność. Karta podniesie ją o 1 poziom i nie policzy za ten poziom PD. Umiejętność może mieć najwyżej 2 × poziom swojego atrybutu: gdy podniesienie przekroczy ten limit, przycisk ma znak ostrzeżenia, a karta po kliknięciu ostrzeże, ale poziom podniesie.*

## Poziom 4 – Nogi za pas

Gdy przeciwnik stoi na polu sąsiadującym z tobą, otrzymujesz premię 2 kostek do testów Biegania w tej turze.

*W Foundry: okno testu Biegania ma pozycję „Nogi za pas” (+2 kości). Gdy w chwili testu żeton przeciwnika stoi na mapie obok twojego, pozycja jest zaznaczona sama. Jeśli przeciwnik stał obok wcześniej w tej turze, a teraz już nie, albo żetonów nie ma na mapie, zaznacz ją sam.*

## Poziom 5 – W ogniu bitwy

Twoi towarzysze nie zasłaniają ci już Celu.

*W Foundry: gdy cel zasłania tylko twój sojusznik, nie zaznaczaj w oknie ataku pozycji „Przeszkoda”.*

## Poziom 6 – Trening Bojowy

Podnieś jedną umiejętność bojową (Alchemia, Broń Ciężka, Broń Lekka lub Walka Wręcz) o 1 poziom, jeśli poziom twoich atrybutów na to pozwala.

*W Foundry: w zakładce Archetyp kliknij „Podnieś” przy tej zdolności i wybierz umiejętność. Karta podniesie ją o 1 poziom i nie policzy za ten poziom PD. Umiejętność może mieć najwyżej 2 × poziom swojego atrybutu: gdy podniesienie przekroczy ten limit, przycisk ma znak ostrzeżenia, a karta po kliknięciu ostrzeże, ale poziom podniesie.*

## Poziom 7 – Bezpieczne Ładowanie

Twoje akcje Przeładowania nie prowokują Ataków Okazyjnych.

*W Foundry: gdy w walce przeładowujesz obok uzbrojonego przeciwnika, karta Przeładowania w czacie nie ma przycisku Ataku Okazyjnego i pisze, że to Przeładowanie go nie prowokuje.*

## Poziom 8 – Na Przestrzał

Twoje ataki zadają 1 punkt obrażeń wszystkim przeciwnikom na linii strzału. Pancerz może pochłonąć te obrażenia, lecz twoja redukcja Pancerza działa na wszystkich na linii strzału.

*W Foundry: najpierw wskaż główny cel, potem przeciwników na linii strzału między tobą a nim, i zaatakuj bronią dystansową. Test liczy się przeciw Obronie głównego celu. Przeciwnicy na linii strzału się nie bronią i nie tracą Reakcji: na karcie ataku kliknij przy nich „Na linii strzału”, a karta pokaże 1 obrażenie zmniejszone przez Pancerz po odjęciu przebicia Pancerza twojego ataku. Gdy żetony stoją na mapie, okno ostrzega o celu, który nie stoi na linii strzału; taki cel jest atakowany zwykle.*

## Poziom 9 – Trening Bojowy

Podnieś jedną umiejętność bojową (Alchemia, Broń Ciężka, Broń Lekka lub Walka Wręcz) o 1 poziom, jeśli poziom twoich atrybutów na to pozwala.

*W Foundry: w zakładce Archetyp kliknij „Podnieś” przy tej zdolności i wybierz umiejętność. Karta podniesie ją o 1 poziom i nie policzy za ten poziom PD. Umiejętność może mieć najwyżej 2 × poziom swojego atrybutu: gdy podniesienie przekroczy ten limit, przycisk ma znak ostrzeżenia, a karta po kliknięciu ostrzeże, ale poziom podniesie.*

## Poziom 10 – Mordercze strzały

Wszystkie twoje ataki dystansowe zadają jeden punkt obrażeń więcej.

*W Foundry: okno ataku dystansowego dolicza 1 obrażenie samo.*
