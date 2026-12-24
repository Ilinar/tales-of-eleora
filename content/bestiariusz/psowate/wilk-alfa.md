---
# Bestia z Księgi Bestii (sekcja Psowate).
typ: bestia
nazwa: Wilk Alfa
img: icons/creatures/mammals/wolf-howl-moon-gray.webp
typBestii: Psowate
wystepowanie: ""
trudnosc: 5
atrybuty:
  sila: 3
  zrecznosc: 4
  krzepa: 4
  intelekt: 2
  intuicja: 2
akcje: 2
reakcje: 1
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 7
  obrazenia: 3
  obrona: 6
  ruch: 4
  zycie: 16
  poziomUmiejetnosci: 2
premie:
  - umiejetnosc: percepcja
    nazwa: "Tropienie (podążanie śladem)"
    wartosc: 3
cechy:
  - nazwa: Łaknienie Krwi
    rodzaj: bojowa
    img: icons/svg/blood.svg
    opis: |-
      Gdy atakujesz Krwawiącego przeciwnika, otrzymujesz premię jednej kostki do ataku.

      *W Foundry: okno ataku samo zaznacza „Łaknienie Krwi” (+1 kość), gdy cel Krwawi.*
    efekty:
      - pula: atak
        wartosc: 1
        zawsze: false
        gdy: celKrwawi
  - nazwa: Osaczenie
    rodzaj: bojowa
    img: icons/creatures/abilities/wolf-heads-swirl-purple.webp
    opis: |-
      Posiadacz tej cechy zadaje dodatkowy punkt obrażeń, gdy atakuje z flanki.

      *W Foundry: pozycja „Osaczenie” (+1 obrażenie) w oknie ataku, zaznaczona sama, gdy żetony stoją na mapie, a bestia atakuje z Pełnej Flanki albo z Półflanki; bez mapy do zaznaczenia przy ataku z flanki.*
    efekty:
      - bron: obrazenia
        wartosc: 1
        zawsze: false
        gdy: flanka
  - nazwa: Tropienie
    rodzaj: uzytkowa
    img: icons/creatures/abilities/paw-print-orange.webp
    opis: |-
      Posiadacz tej cechy otrzymuje 3 kostki premii do testów Percepcji podczas podążania po śladach.

      *W Foundry: premia „Tropienie (podążanie śladem)” (+3 kości) przy teście Percepcji, do zaznaczenia w oknie testu.*
  - nazwa: Nocny Łowca
    rodzaj: bojowa
    img: icons/magic/perception/eye-ringed-glow-angry-small-teal.webp
    opis: |-
      Posiadacz tej cechy nie otrzymuje kar za Ciemność.

      *W Foundry: pozycja „Ciemność” w oknie ataku i w teście Percepcji nie odejmuje tej bestii kości.*
    efekty:
      - ciemnosc: bezKary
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
  - nazwa: Rozszarpanie
    rodzaj: akcja
    kosztAkcji: akcja Ataku
    img: icons/creatures/abilities/fang-tooth-blood-red.webp
    opis: |-
      **Akcja Ataku.** Ta akcja może zostać wykonana tylko na Schwytanym przeciwniku. Ten Atak trafia automatycznie i nakłada 1 poziom Krwawienia na przeciwnika, jeśli przeciwnik ma już 3 poziomy Krwawienia, atak zadaje 3 Obrażenia Fizyczne.

      *W Foundry: przycisk przy nazwie „Rozszarpanie” otwiera okno ataku i zużywa Akcję. Po trafieniu karta ataku ma przycisk „Nałóż”: gdy przeciwnik już krwawi, jego Krwawienie rośnie o 1 poziom (do 3), a gdy nie krwawi, dostaje Krwawienie poziomu 1. Gdy przeciwnik ma już 3 poziomy Krwawienia, „Nałóż” zadaje mu 3 Obrażenia Fizyczne zamiast Krwawienia. Atak trafia automatycznie, więc gdy rzut chybi, Krwawienie nałóż ręcznie na żetonie. Gdy przy użyciu wskazujesz przeciwnika (klawisz T), który nie ma stanu Unieruchomienie, system ostrzega, że nie jest Schwytany, ale niczego nie blokuje.*
    czasowy:
      nazwa: Rozszarpanie
      wymagaCelu: unieruchomienie
      stany:
        - stan: krwawienie
          podnosi: true
      obrazenia:
        - typ: fizyczne
          wartosc: 3
          gdyStanCelu: krwawienie
          gdyPoziomCelu: 3
  - nazwa: Skowyt
    rodzaj: akcja
    kosztAkcji: akcja Okrzyku
    img: icons/svg/sound.svg
    opis: |-
      **Akcja Okrzyku.** Wybierz członka Stada – ta akcja pozwala mu natychmiast wykonać Atak Okazyjny na sąsiadującego z tobą przeciwnika.

      *W Foundry: przycisk przy nazwie „Skowyt” zużywa Akcję i pisze w czacie. Wybrany członek Stada wykonuje Atak Okazyjny ze swojej karty.*
---
Źródło: Księga Bestii, sekcja Psowate.
