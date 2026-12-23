---
# Bestia z Księgi Bestii (sekcja Psowate).
typ: bestia
nazwa: Chart Luborski
img: icons/creatures/mammals/wolf-howl-moon-gray.webp
typBestii: Psowate
wystepowanie: ""
trudnosc: 3
atrybuty:
  sila: 2
  zrecznosc: 4
  krzepa: 3
  intelekt: 1
  intuicja: 2
akcje: 2
reakcje: 1
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 6
  obrazenia: 2
  obrona: 6
  ruch: 3
  zycie: 9
  poziomUmiejetnosci: 1
premie:
  - umiejetnosc: percepcja
    nazwa: "Tropienie (podążanie śladem)"
    wartosc: 3
cechy:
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
  - nazwa: Polowanie
    rodzaj: bojowa
    img: icons/svg/target.svg
    opis: |-
      Posiadacz tej cechy otrzymuje premię 2 kostek w atakach przeciw innym Bestiom.

      *W Foundry: okno ataku samo zaznacza „Polowanie” (+2 kości), gdy cel jest bestią.*
    efekty:
      - pula: atak
        wartosc: 2
        zawsze: false
        gdy: celBestia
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
---
Źródło: Księga Bestii, sekcja Psowate.
