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
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 9 – Wystawienie: trafienie Atakiem Okazyjnym daje innym przycisk Ataku Okazyjnego na trafionego.
  - skrypt: wystawienie
    odPoziomu: 9
  # Poziom 7 – Chwila wytchnienia: pierwszy Miraż w turze (pokazany na czacie) liczy się jak Przygotowanie.
  - skrypt: chwilaWytchnienia
    odPoziomu: 7
---
## Poziom 1 – Podstępny Atak

Gdy atakujesz przeciwnika z Zaskoczenia, twoje ataki zadają dodatkowy punkt obrażeń.

## Poziom 2 – Miraż

Zawsze gdy Przemykasz przez pole zajmowane przez sojusznika, zarówno ty, jak i on otrzymujecie premię 1 kostki do Obrony; ta premia utrzymuje się do początku twojej następnej tury. Bonus za przejście przez jednego sojusznika może być naliczony raz na rundę.

*W Foundry: po Przemknięciu zaznacz sojusznika i kliknij przy Mirażu w zakładce Archetyp ikonę „Pokaż na czacie”. Karta w czacie ma przyciski „Nałóż” dla sojusznika i „Nałóż na siebie”: każdy z was dostaje 1 kość do Obrony do początku twojej następnej tury. Tego, że premia za jednego sojusznika liczy się raz na rundę, system nie sprawdza.*

## Poziom 3 – Okazja

Jeśli przeciwnik w twoim zasięgu został trafiony przez postać tworzącą z tobą flankę, możesz wykonać przeciw niemu Atak Okazyjny.

## Poziom 4 – Czmychnięcie

Zawsze gdy twój Unik się powiedzie, możesz natychmiast wykonać darmowy Odskok (reakcja Odskoku).

## Poziom 5 – Znienacka

Zawsze gdy kończysz ruch na Pełnej Flance, możesz natychmiast wykonać Atak Okazyjny.

## Poziom 6 – W punkt

Gdy trafiasz przeciwnika Atakiem Okazyjnym, do końca tury otrzymuje on jeden punkt Zmęczenia.

*W Foundry: po trafieniu Atakiem Okazyjnym zaznacz przeciwnika i kliknij przy „W punkt” w zakładce Archetyp ikonę „Pokaż na czacie”. Przycisk „Nałóż” daje mu 1 punkt Zmęczenia. System zdejmuje go na końcu twojej tury; gdy Atak Okazyjny był w cudzej turze, MG usuwa efekt z karty przeciwnika na końcu tamtej tury.*

## Poziom 7 – Chwila wytchnienia

Gdy pierwszy raz w turze użyjesz Mirażu, jesteś traktowany tak, jakbyś wykonał akcję Przygotowania.

*W Foundry: gdy pierwszy raz w turze pokażesz Miraż na czacie (ikona przy zdolności w zakładce Archetyp), czat pisze, że jesteś traktowany tak, jakbyś wykonał Przygotowanie, a zdolności „po Przygotowaniu” działają same.*

## Poziom 8 – Osaczenie

Gdy znajdujesz się na Pełnej Flance, flankowany przeciwnik zostaje Osaczony.

## Poziom 9 – Wystawienie

> Zawsze gdy trafisz przeciwnika Atakiem Okazyjnym, prowokuje on Ataki Okazyjne wszystkich sąsiadujących z nim postaci.

*W Foundry: gdy twój Atak Okazyjny trafi, karta ataku ma przy trafionym przycisk „Atak Okazyjny” z jego imieniem. Przycisk widzą wszyscy gracze: kliknij go, mając zaznaczony swój żeton (albo bez zaznaczenia, wtedy działa twoja postać), a otworzy się okno Ataku Okazyjnego na tego przeciwnika, które zużywa Reakcję. Tego, kto stoi obok przeciwnika, system nie sprawdza.*

## Poziom 10 – Dziura w całym

Od tej pory przeciwnicy, z którymi sąsiadujesz, są traktowani tak, jakby byli w Pełni Flankowani – nawet jeśli twoi sojusznicy nie znajdują się na flance lub nikt inny nie stoi obok nich.
