---
# Bestia z Księgi Bestii (sekcja Psowate).
typ: bestia
nazwa: Hiena
img: icons/creatures/mammals/wolf-howl-moon-gray.webp
typBestii: Psowate
wystepowanie: ""
trudnosc: 4
atrybuty:
  sila: 4
  zrecznosc: 2
  krzepa: 4
  intelekt: 1
  intuicja: 2
akcje: 2
reakcje: 1
# Pancerz 1 z bloku daje cecha Gruba Skóra (efekt niżej).
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 6
  obrazenia: 4
  obrona: 4
  pancerz: 1
  ruch: 4
  zycie: 16
  poziomUmiejetnosci: 1
premie:
  - umiejetnosc: percepcja
    nazwa: "Tropienie (podążanie śladem)"
    wartosc: 3
cechy:
  - nazwa: Gruba Skóra
    rodzaj: bojowa
    img: icons/svg/shield.svg
    warunek: Obrona z Grubej Skóry
    opis: |-
      Twoja Obrona, Pancerz i Odporność rosną o 1.

      *W Foundry: +1 do Pancerza i +1 do Odporności liczą się same. Obrona w bloku bestii nie zawiera tej premii, więc +1 do Obrony działa dopiero po zaznaczeniu „Obrona z Grubej Skóry” przy cesze na karcie bestii.*
    efekty:
      - statystyka: pancerz
        wartosc: 1
      - statystyka: odpornosc
        wartosc: 1
      - statystyka: obrona
        wartosc: 1
        zawsze: false
  - nazwa: Tropienie
    rodzaj: uzytkowa
    img: icons/creatures/abilities/paw-print-orange.webp
    opis: |-
      Posiadacz tej cechy otrzymuje 3 kostki premii do testów Percepcji podczas podążania po śladach.

      *W Foundry: premia „Tropienie (podążanie śladem)” (+3 kości) przy teście Percepcji, do zaznaczenia w oknie testu.*
  - nazwa: Potężny Uchwyt
    rodzaj: bojowa
    img: icons/commodities/bones/bone-jaw-teeth-white.webp
    opis: |-
      Schwytani przez ciebie wrogowie otrzymują obrażenia równe twojej Sile na początku twojej tury.

      *W Foundry: na początku tury hieny w walce czat pokazuje osobną kartę dla każdego przeciwnika, który ma od niej efekt Schwytania i nadal jest Unieruchomiony. Karta ma przycisk „Nałóż”: 4 Obrażenia Fizyczne (Siła hieny; strona nie podaje rodzaju, przyjęte Fizyczne). Gdy Unieruchomienie zniknie, karta nie przychodzi.*
  - nazwa: Schwytanie
    rodzaj: akcja
    kosztAkcji: reakcja
    img: icons/creatures/abilities/fangs-teeth-bite.webp
    opis: |-
      **Reakcja.** Tę reakcję możesz wykonać jedynie po trafieniu atakiem – trafiony przez ciebie przeciwnik zostaje Unieruchomiony. Wykonanie jakiegokolwiek Ruchu przerywa Oplątanie i przeciwnik przestaje być Unieruchomiony.

      *W Foundry: przycisk zużywa Reakcję, a karta w czacie ma przycisk „Nałóż”: zaznaczony przeciwnik dostaje stan Unieruchomienie i ma go, dopóki ktoś go nie zdejmie. Czy atak trafił i czy bestia się ruszyła, pilnuje MG.*
    czasowy:
      nazwa: Schwytanie
      tury: 0
      stany:
        - stan: unieruchomienie
    # Potężny Uchwyt: obrażenia równe Sile na początku tury bestii, dla każdego Schwytanego przez nią.
    skutkiObszaru:
      poczatekTuryUzywajacego:
        - obrazenia: 4
          typ: fizyczne
  - nazwa: Rozszarpanie
    rodzaj: akcja
    kosztAkcji: akcja Interakcji
    img: icons/creatures/abilities/fang-tooth-blood-red.webp
    opis: |-
      **Akcja Interakcji.** Rozszarpujesz Schwytanego przez siebie przeciwnika, wywołując u niego Krwawienie.

      *W Foundry: przycisk przy nazwie „Rozszarpanie” zużywa Akcję. Czat pokazuje przycisk „Nałóż”: zaznaczony przeciwnik dostaje Krwawienie (poziom 1, bo opis nie podaje poziomu). Gdy przy użyciu wskazujesz przeciwnika (klawisz T), który nie ma stanu Unieruchomienie, system ostrzega, że nie jest Schwytany, ale niczego nie blokuje.*
    czasowy:
      nazwa: Rozszarpanie
      wymagaCelu: unieruchomienie
      stany:
        - stan: krwawienie
---
Źródło: Księga Bestii, sekcja Psowate.
