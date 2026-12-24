---
typ: typ
nazwa: Rzezimieszek
archetyp: Łotr
# Efekty nakładane przyciskiem „Nałóż” z karty zdolności w czacie (czasowy, odPoziomu: poziom zdolności).
czasowy:
  # Poziom 2 – Miraż: +1 kość do Obrony tobie i sojusznikowi do początku twojej następnej tury.
  - odPoziomu: 2
    nazwa: Miraż
    tury: 1
    koniec: nastepnaTuraUzywajacego
    efekty:
      - pula: obrona
        wartosc: 1
  # Poziom 6 – W punkt: 1 punkt Zmęczenia na trafionego Atakiem Okazyjnym, do końca twojej tury.
  - odPoziomu: 6
    nazwa: W punkt
    tury: 1
    koniec: turaUzywajacego
    stany:
      - stan: zmeczenie
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 4 – Czmychnięcie: po udanym Uniku Odskok bez Reakcji (pozycja do zaznaczenia w oknie Odskoku).
  - ulga: akcja
    nazwa: Odskok
    koszt: bezReakcji
    zawsze: false
    opis: Po udanym Uniku.
    odPoziomu: 4
  # Poziom 1 – Podstępny Atak: +1 obrażenie przy ataku z Zaskoczenia (zaznacza się samo przy Zaskoczonym celu).
  - bron: obrazenia
    wartosc: 1
    zawsze: false
    gdy: celZaskoczony
    odPoziomu: 1
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 3 – Okazja: sojusznik, z którym flankujesz przeciwnika, trafia go, a karta ataku ma przycisk twojego Ataku Okazyjnego.
  - skrypt: okazjaFlanki
    odPoziomu: 3
  # Poziom 5 – Znienacka: ruch zakończony na Pełnej Flance daje kartę z Atakiem Okazyjnym.
  - skrypt: znienacka
    odPoziomu: 5
  # Poziom 8 – Osaczenie: przeciwnik, przy którym stoisz na Pełnej Flance, jest Osaczony (−2 do jego Obrony).
  - skrypt: osaczenieZFlanki
    odPoziomu: 8
  # Poziom 10 – Dziura w całym: przeciwnik obok ciebie jest w Pełni Flankowany, także bez sojusznika.
  - skrypt: dziuraWCalym
    odPoziomu: 10
  # Poziom 9 – Wystawienie: trafienie Atakiem Okazyjnym daje innym przycisk Ataku Okazyjnego na trafionego.
  - skrypt: wystawienie
    odPoziomu: 9
  # Poziom 2 – Miraż: droga żetonu przez pole sojusznika daje kartę Mirażu z „Nałóż” dla niego (raz na rundę za sojusznika).
  - skrypt: miraz
    odPoziomu: 2
  # Poziom 7 – Chwila wytchnienia: pierwszy Miraż w turze (pokazany na czacie) liczy się jak Przygotowanie.
  - skrypt: chwilaWytchnienia
    odPoziomu: 7
---
## Poziom 1 – Podstępny Atak

Gdy atakujesz przeciwnika z Zaskoczenia, twoje ataki zadają dodatkowy punkt obrażeń.

*W Foundry: okno ataku ma pozycję „Podstępny Atak” (1 obrażenie więcej). Zaznacza się sama, gdy cel jest Zaskoczony albo Rozproszony albo gdy na mapie atakujesz wręcz z flanki (Cios w Plecy). W innym ataku z Zaskoczenia zaznacz ją sam.*

## Poziom 2 – Miraż

Zawsze gdy Przemykasz przez pole zajmowane przez sojusznika, zarówno ty, jak i on otrzymujecie premię 1 kostki do Obrony; ta premia utrzymuje się do początku twojej następnej tury. Bonus za przejście przez jednego sojusznika może być naliczony raz na rundę.

*W Foundry: gdy w walce przesuniesz żeton przez pole sojusznika (żeton o tym samym nastawieniu), w czacie pojawia się karta Mirażu z przyciskami „Nałóż” dla tego sojusznika i „Nałóż na siebie”: każdy z was dostaje 1 kość do Obrony do początku twojej następnej tury. Za tego samego sojusznika karta przychodzi raz na rundę. Bez mapy zaznacz sojusznika i kliknij przy Mirażu w zakładce Archetyp ikonę „Pokaż na czacie”. Na mapie z heksami system drogi nie sprawdza.*

## Poziom 3 – Okazja

Jeśli przeciwnik w twoim zasięgu został trafiony przez postać tworzącą z tobą flankę, możesz wykonać przeciw niemu Atak Okazyjny.

*W Foundry: gdy sojusznik trafi przeciwnika atakiem wręcz z bliska (cel w zasięgu jego broni białej), a według mapy twój żeton stoi z jego żetonem we flance wobec tego przeciwnika, karta ataku ma przycisk twojego Ataku Okazyjnego na trafionego. Bez żetonów na mapie użyj przycisku „Atak Okazyjny” na liście reakcji.*

## Poziom 4 – Czmychnięcie

Zawsze gdy twój Unik się powiedzie, możesz natychmiast wykonać darmowy Odskok (reakcja Odskoku).

*W Foundry: po udanym Uniku kliknij „Odskok” na liście reakcji i w oknie rzutu zaznacz pozycję „Czmychnięcie: Darmowa”: Odskok nie zużyje Reakcji.*

## Poziom 5 – Znienacka

Zawsze gdy kończysz ruch na Pełnej Flance, możesz natychmiast wykonać Atak Okazyjny.

*W Foundry: gdy skończysz ruch żetonu na Pełnej Flance przeciwnika w zasięgu twojej broni białej (sojusznik z bronią białą po drugiej stronie), czat dostaje kartę z przyciskiem „Atak Okazyjny” na tego przeciwnika. Przycisk zużywa Reakcję. Działa z żetonami na mapie (siatka kwadratowa albo bez siatki; na heksach nie). Bez mapy użyj „Atak Okazyjny” z listy reakcji.*

## Poziom 6 – W punkt

Gdy trafiasz przeciwnika Atakiem Okazyjnym, do końca tury otrzymuje on jeden punkt Zmęczenia.

*W Foundry: po trafieniu Atakiem Okazyjnym zaznacz przeciwnika i kliknij przy „W punkt” w zakładce Archetyp ikonę „Pokaż na czacie”. Przycisk „Nałóż” daje mu 1 punkt Zmęczenia. System zdejmuje go na końcu twojej tury; gdy Atak Okazyjny był w cudzej turze, MG usuwa efekt z karty przeciwnika na końcu tamtej tury.*

## Poziom 7 – Chwila wytchnienia

Gdy pierwszy raz w turze użyjesz Mirażu, jesteś traktowany tak, jakbyś wykonał akcję Przygotowania.

*W Foundry: gdy pierwszy raz w turze pokażesz Miraż na czacie (ikona przy zdolności w zakładce Archetyp), czat pisze, że jesteś traktowany tak, jakbyś wykonał Przygotowanie, a zdolności „po Przygotowaniu” działają same.*

## Poziom 8 – Osaczenie

Gdy znajdujesz się na Pełnej Flance, flankowany przeciwnik zostaje Osaczony.

*W Foundry: gdy na mapie stoisz przy przeciwniku, a twój uzbrojony sojusznik stoi naprzeciw ciebie (Pełna Flanka), okno obrony tego przeciwnika ma zaznaczoną karę Osaczenia (2 kości mniej). Z Dziurą w całym wystarczy, że stoisz obok niego. Bez żetonów na mapie nałóż mu stan Osaczenie ręcznie (HUD żetonu).*

## Poziom 9 – Wystawienie

> Zawsze gdy trafisz przeciwnika Atakiem Okazyjnym, prowokuje on Ataki Okazyjne wszystkich sąsiadujących z nim postaci.

*W Foundry: gdy twój Atak Okazyjny trafi, karta ataku ma przy trafionym przycisk „Atak Okazyjny” z jego imieniem. Przycisk widzą wszyscy gracze: kliknij go, mając zaznaczony swój żeton (albo bez zaznaczenia, wtedy działa twoja postać), a otworzy się okno Ataku Okazyjnego na tego przeciwnika, które zużywa Reakcję. Gdy żetony stoją na mapie, a przeciwnik jest poza zasięgiem twojej broni, okno ataku o tym ostrzega.*

## Poziom 10 – Dziura w całym

Od tej pory przeciwnicy, z którymi sąsiadujesz, są traktowani tak, jakby byli w Pełni Flankowani – nawet jeśli twoi sojusznicy nie znajdują się na flance lub nikt inny nie stoi obok nich.

*W Foundry: gdy na mapie atakujesz wręcz przeciwnika, który stoi obok ciebie, okno ataku zaznacza samo pozycję „Flanka”. Atuty, które liczą flankowanych przeciwników (W Ogniu Walki, Wszystko pod kontrolą), liczą wtedy każdego przeciwnika obok ciebie. Bez żetonów na mapie zaznacz „Flanka” sam.*
