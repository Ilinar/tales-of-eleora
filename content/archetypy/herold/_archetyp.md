---
typ: archetyp
nazwa: Herold
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 1 – Doniosły Głos: Okrzyki sięgają 3 metry dalej (okno Okrzyku ostrzega o celach poza zasięgiem).
  - statystyka: zasiegOkrzyku
    wartosc: 3
    odPoziomu: 1
  # Poziom 8 – Dwa Słowa: Okrzyk może mieć 2 cele (okno Okrzyku ostrzega, gdy zaznaczysz więcej).
  - limit: celeOkrzyku
    wartosc: 1
    odPoziomu: 8
  # Poziom 5 – Silny Krzyk: wzmocnienie okrzyku wymaga 2 sukcesów zamiast 3.
  - trudnosc: okrzyk
    wartosc: 1
    odPoziomu: 5
  # Poziom 10 – Przemowa: pierwszy Okrzyk w turze bez Akcji (pozycja kosztu w oknie Okrzyku).
  - ulga: okrzyk
    koszt: bezAkcji
    okres: tura
    odPoziomu: 10
  # Poziom 7 – Przygotowanie Głosu: 3 kości do pierwszego Okrzyku po Przygotowaniu.
  - pula: okrzyk
    wartosc: 3
    zawsze: false
    gdy: pierwszyOkrzykPoPrzygotowaniu
    odPoziomu: 7
  # Poziom 3 – Wzrost Mocy: jedna umiejętność Charyzmy bez Magii do wyboru o 1 poziom bez PD (przycisk „Podnieś” przy zdolności).
  - kosztRozwoju: darmowyPoziom
    umiejetnosc: charyzma
    odPoziomu: 3
  # Poziom 6 – Wzrost Mocy: jedna umiejętność Charyzmy bez Magii do wyboru o 1 poziom bez PD (przycisk „Podnieś” przy zdolności).
  - kosztRozwoju: darmowyPoziom
    umiejetnosc: charyzma
    odPoziomu: 6
  # Poziom 9 – Wzrost Mocy: jedna umiejętność Charyzmy bez Magii do wyboru o 1 poziom bez PD (przycisk „Podnieś” przy zdolności).
  - kosztRozwoju: darmowyPoziom
    umiejetnosc: charyzma
    odPoziomu: 9
# Efekty nakładane przyciskiem „Nałóż” z karty zdolności w czacie (czasowy, odPoziomu: poziom zdolności).
czasowy:
  # Poziom 4 – Okrzyk Obronny: +1 Obrony do końca twojej tury za każdy użyty Okrzyk (liczba w polu „Ile razy”).
  - odPoziomu: 4
    nazwa: Okrzyk Obronny
    tury: 1
    koniec: turaUzywajacego
    efekty:
      - statystyka: obrona
        wartosc: 1
        rosnie: true
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 4 – Okrzyk Obronny: karta każdego Okrzyku ma „Nałóż” z tym efektem na Herolda, „Ile razy” = Okrzyki w tej turze.
  - skrypt: okrzykObronny
    odPoziomu: 4
---
## Poziom 1 – Doniosły Głos

Twoje Okrzyki otrzymują dodatkowe 3 metry zasięgu.

*W Foundry: Okrzyk sięga 6 metrów zamiast 3. Gdy zaznaczony klawiszem T cel stoi dalej, okno Okrzyku wypisze go pod listą pozycji. Rzutu to nie blokuje. Bez żetonów na mapie licz zasięg sam.*

## Poziom 2 – Przybycie

W ramach Okrzyków możesz poruszyć się o 1 metr.

*W Foundry: przy Okrzyku przesuń żeton o 1 metr sam. Ten ruch nie zużywa Akcji.*

## Poziom 3 – Wzrost Mocy

Podnieś poziom jednej z umiejętności przypisanych do Charyzmy (z wyjątkiem Magii), o ile pozwala ci na to poziom atrybutu.

*W Foundry: w zakładce Archetyp kliknij „Podnieś” przy tej zdolności i wybierz umiejętność. Karta podniesie ją o 1 poziom i nie policzy za ten poziom PD. Umiejętność może mieć najwyżej 2 × poziom swojego atrybutu: gdy podniesienie przekroczy ten limit, przycisk ma znak ostrzeżenia, a karta po kliknięciu ostrzeże, ale poziom podniesie.*

## Poziom 4 – Okrzyk Obronny

Każdy użyty Okrzyk zwiększa twoją Obronę o 1 do końca Tury.

*W Foundry: karta każdego Okrzyku (także nieudanego) ma przycisk „Nałóż” z Okrzykiem Obronnym na ciebie. System wpisuje w polu „Ile razy” liczbę twoich Okrzyków w tej turze razem z tym: po drugim Okrzyku 2, a nowy efekt zastępuje poprzedni. Efekt trwa do końca twojej tury, a po Okrzyku w cudzej turze do końca twojej następnej tury.*

## Poziom 5 – Silny Krzyk

Wzmocnienia twoich okrzyków wymagają 2 sukcesów.

*W Foundry: okno Okrzyku ma zaznaczoną pozycję „Silny Krzyk”: Wzmocnienie wymaga o 1 sukces mniej, czyli 2 zamiast 3. Przy Okrzyku, który już wymaga 2 sukcesów (Do Ataku), odznacz tę pozycję.*

## Poziom 6 – Wzrost Mocy

Podnieś poziom jednej z umiejętności przypisanych do Charyzmy (z wyjątkiem Magii), o ile pozwala ci na to poziom atrybutu.

*W Foundry: w zakładce Archetyp kliknij „Podnieś” przy tej zdolności i wybierz umiejętność. Karta podniesie ją o 1 poziom i nie policzy za ten poziom PD. Umiejętność może mieć najwyżej 2 × poziom swojego atrybutu: gdy podniesienie przekroczy ten limit, przycisk ma znak ostrzeżenia, a karta po kliknięciu ostrzeże, ale poziom podniesie.*

## Poziom 7 – Przygotowanie Głosu

Po użyciu Przygotowania otrzymasz 3 kostki do następnego Okrzyku.

*W Foundry: pierwszy Okrzyk po Przygotowaniu w tej turze ma w oknie Okrzyku zaznaczoną pozycję „Przygotowanie Głosu” (3 kości).*

## Poziom 8 – Dwa Słowa

Od tej pory twoje okrzyki mogą mieć 2 cele.

*W Foundry: przed rzutem Okrzyku zaznacz klawiszem T dwa cele. Karta w czacie ma przycisk „Nałóż” przy każdym z nich. Gdy zaznaczysz więcej celów, okno Okrzyku ostrzeże o tym pod listą pozycji, ale rzutu nie zablokuje.*

## Poziom 9 – Wzrost Mocy

Podnieś poziom jednej z umiejętności przypisanych do Charyzmy (z wyjątkiem Magii), o ile pozwala ci na to poziom atrybutu.

*W Foundry: w zakładce Archetyp kliknij „Podnieś” przy tej zdolności i wybierz umiejętność. Karta podniesie ją o 1 poziom i nie policzy za ten poziom PD. Umiejętność może mieć najwyżej 2 × poziom swojego atrybutu: gdy podniesienie przekroczy ten limit, przycisk ma znak ostrzeżenia, a karta po kliknięciu ostrzeże, ale poziom podniesie.*

## Poziom 10 – Przemowa

Pierwszy Okrzyk w każdej turze nie zużywa akcji.

*W Foundry: w oknie Okrzyku jest pozycja „Przemowa: Darmowa”. Przy pierwszym Okrzyku w turze jest zaznaczona sama i Okrzyk nie zużywa Akcji. Okrzyki w turze system liczy tylko w trakcie walki.*
