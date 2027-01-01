---
typ: typ
nazwa: Mnich
archetyp: Czarownik
# Efekty nakładane przyciskiem „Nałóż” z karty zdolności w czacie (czasowy, odPoziomu: poziom zdolności).
czasowy:
  # Poziom 4 – Oczyszczenie (ramka „Radosna Pomoc”): zdejmuje całkowicie jedną wybraną Przypadłość z każdego celu.
  - odPoziomu: 4
    nazwa: Oczyszczenie
    zdejmij:
      - stan: wybrany
        poziom: 1
  # Poziom 6 – Uzdrowienie: leczy 1 punkt Obrażeń za każdy rozładowany punkt Radości (liczbę wpisuje gracz w „Ile razy”).
  - odPoziomu: 6
    nazwa: Uzdrowienie
    obrazenia:
      - typ: leczenie
        wartosc: 1
        rosnie: true
  # Poziom 8 – Aura Bezpieczeństwa: +2 kości do Obrony sąsiadujących sojuszników, jedna tura za każdy usunięty punkt Mocy.
  - odPoziomu: 8
    nazwa: Aura Bezpieczeństwa
    tury: 1
    koniec: nastepnaTuraUzywajacego
    efekty:
      - pula: obrona
        wartosc: 2
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 2 – Radosna Pomoc: pozycja na liście reakcji zdejmuje 1 punkt Mocy Radości.
  - skrypt: radosnaPomoc
    odPoziomu: 2
  # Poziom 4 – Oczyszczenie (ramka „Radosna Pomoc”): pozycja zdejmuje 2 punkty Mocy Radości.
  - skrypt: radosneOczyszczenie
    odPoziomu: 4
  # Poziom 6 – Uzdrowienie: pozycja pyta, ile punktów Radości rozładować, i wpisuje je w „Ile razy”.
  - skrypt: radosneUzdrowienie
    odPoziomu: 6
  # Poziom 7 – Duchowe wsparcie: Rozładowanie Radości sięga 10 m zamiast 3 m.
  - skrypt: duchoweWsparcie
    odPoziomu: 7
---
## Poziom 1 – Ofiarowanie

> **Ofiarowanie **(akcja Interakcji)
> Ta akcja pozwala ci złożyć ofiarę Svarowi. Możesz jej użyć tylko przed rozpoczęciem inkantacji zaklęcia – twoja Koncentracja rośnie o 2.

*W Foundry: na liście akcji jest przycisk „Ofiarowanie”. Kliknij go przed pierwszą Inkantacją zaklęcia: Koncentracja rośnie o 2, a karta w czacie podaje nową wartość. Gdy zaklęcie już trwa, karta o tym pisze, a Koncentracja się nie zmienia.*

## Poziom 2 – Radosna Pomoc

> **Radosna Pomoc** (reakcja Rozładowania)
> Możesz rozładować jeden punkt Radości, aby wykonać akcję Interakcji.

*W Foundry: kliknij „Radosna Pomoc” na liście reakcji. System zużyje Reakcję, zmniejszy Moc Radości o 1 i pokaże w czacie opis oraz Moc, która została. Gdy skupionej Radości nie ma, system ostrzeże, ale pozycja zadziała. Interakcję wykonaj bez klikania akcji na liście, bo ta zużyłaby Akcję.*

## Poziom 3 – Radosna Ofiara

Po użyciu akcji Ofiarowania możesz zdecydować, by twoje Wyładowanie dotyczyło tylko sojuszników.

*W Foundry: po Ofiarowaniu zaznacz w oknie Wyładowania pozycję „Radosna Ofiara”. Wtedy „Nałóż” z karty Wyładowania (także z obszaru na mapie i przy samoczynnym nakładaniu) trafia tylko na ciebie i na postacie, których żeton ma to samo nastawienie co twój. Przeciwników i postacie bez żetonu system pominie. System nie sprawdza, czy Ofiarowanie było przed tym Wyładowaniem.*

## Poziom 4 – Oczyszczenie

> **Radosna Pomoc** (reakcja Rozładowania)
> Możesz rozładować dwa punkty Radości, aby zdjąć (całkowicie) jedną przypadłość z sąsiadujących z tobą postaci i z siebie.

*W Foundry: na liście reakcji są dwie pozycje „Radosna Pomoc”, bo strona nadaje tej ramce tę samą nazwę co na poziomie 2. Kliknij tę z poziomu 4: system zużyje Reakcję, zmniejszy Moc Radości o 2, a karta w czacie ma przycisk „Nałóż”. Zaznacz siebie i sąsiadujące postacie, kliknij „Nałóż” i przy każdej wybierz Przypadłość: znika w całości. Przycisk „Oczyszczenie” w sekcji Dzika Magia to inna reakcja (Czarownik, poziom 5): zeruje Moc jednej emocji.*

## Poziom 5 – Wzmocnione Wyzwolenie

Inkantując Wyładowanie, możesz zdecydować się wyładować Emanację dowolnego poziomu niższego niż Skumulowana Moc – ta emanacja zostanie odpowiednio wzmocniona.

*W Foundry: przed kliknięciem „Wyładowanie” przypisz Emanację na liście Emanacji do poziomu równego skupionej Mocy. Okno ją wtedy podpowie, a różnica poziomów doda się jako Wzmocnienia. Lista pozwala wybrać poziom najwyżej równy Intuicji. Przy wyższej Mocy dopisz brakujące Wzmocnienia w polu „Liczba Wzmocnień” przy przycisku „Nałóż”.*

## Poziom 6 – Uzdrowienie

> **Uzdrowienie **(reakcja Rozładowania)
> W ramach tego Rozładowania możesz uleczyć jednej sąsiadującej z tobą postaci 1 punkt Obrażeń za każdy rozładowany punkt Radości.

*W Foundry: kliknij „Uzdrowienie” na liście reakcji. Okno zapyta, ile punktów Radości rozładować (najwyżej tyle, ile pozwala Rozładowanie i ile Radości jest skupionej). System zmniejszy Moc Radości o tę liczbę, zużyje Reakcję i wpisze ją w pole „Ile razy” przy przycisku „Nałóż”. Zaznacz postać i kliknij „Nałóż”: leczenie dolicza się do jej Magicznego Leczenia.*

## Poziom 7 – Duchowe wsparcie

Możesz używać rozładowań Radości na odległość 10 metrów. Oczyszczenie użyte na odległość dotknie tylko jednej postaci.

*W Foundry: Przy Rozładowaniu Radości karta podaje zasięg 10 m, a system ostrzega, gdy wskazana postać stoi dalej (żetony na mapie). Jedną postać przy Oczyszczeniu na odległość pilnuj sam.*

## Poziom 8 – Aura Bezpieczeństwa

Zawsze gdy Oczyszczasz się z Emocji, dodaj 2 kostki do Obrony sąsiadujących z tobą sojuszników na liczbę tur równą liczbie usuniętych punktów Mocy.

*W Foundry: po Oczyszczeniu kliknij „Pokaż na czacie” przy tej zdolności w zakładce Archetyp, zaznacz sąsiadujących sojuszników i kliknij „Nałóż”. Efekt trwa do początku twojej następnej tury. Gdy usunąłeś więcej punktów Mocy, otwórz efekt na karcie sojusznika i wpisz ich liczbę w polu „Ile tur trwa”.*

## Poziom 9 – Podwójne Rozładowanie

Gdy rozładowujesz Radość, możesz wybrać dodatkowy cel, na który również zadziała.

*W Foundry: system tego nie liczy. Skutek Rozładowania Radości z karty w czacie zastosuj też do drugiej postaci. Przy Uzdrowieniu zaznacz obie postacie przed kliknięciem „Nałóż”.*

## Poziom 10 – Nieustająca Radość

Zawsze gdy twoja Emanacja wpłynie na twojego sojusznika, odzyskujesz 2 punkty Wyładowanej Mocy.

*W Foundry: gdy klikniesz „Nałóż” przy twojej Emanacji na innej postaci, której żeton ma to samo nastawienie co twój (sojusznik), system sam dopisze ci 2 punkty Mocy emocji tej Emanacji i napisze o tym w czacie. Przy Emanacji złożonej punkty dochodzą do pierwszej emocji składowej; jeśli wyładowałeś inną, popraw Moc sam. Emanacja bez przycisku „Nałóż” nie dodaje Mocy: dopisz ją sam.*
