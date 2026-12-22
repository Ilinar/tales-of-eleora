---
# Bestia z Księgi Bestii (sekcja Psowate).
typ: bestia
nazwa: Pies
img: icons/creatures/mammals/wolf-howl-moon-gray.webp
typBestii: Psowate
wystepowanie: ""
trudnosc: 2
atrybuty:
  sila: 2
  zrecznosc: 1
  krzepa: 2
  intelekt: 1
  intuicja: 2
akcje: 2
reakcje: 1
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 3
  obrazenia: 2
  obrona: 3
  ruch: 2
  zycie: 4
  poziomUmiejetnosci: 1
premie:
  - umiejetnosc: percepcja
    nazwa: "Tropienie (podążanie śladem)"
    wartosc: 3
cechy:
  - nazwa: Tropienie
    rodzaj: uzytkowa
    img: icons/creatures/abilities/paw-print-orange.webp
    opis: |-
      Posiadacz tej cechy otrzymuje 3 kostki premii do testów Percepcji podczas podążania po śladach.

      *W Foundry: premia „Tropienie (podążanie śladem)” (+3 kości) przy teście Percepcji, do zaznaczenia w oknie testu.*
  - nazwa: Schwytanie
    rodzaj: akcja
    kosztAkcji: akcja Ataku
    img: icons/creatures/abilities/fangs-teeth-bite.webp
    skrypt: dwaSztychy
    opis: |-
      **Akcja Ataku.** Wykonaj Atak – jeśli trafisz, przeciwnik zostaje Schwytany. Przebicia w tym Ataku są Obrażeniami.

      *W Foundry: przycisk otwiera okno ataku, w którym obrażenia liczą się z samych Przebić. Po trafieniu karta ataku ma przycisk „Nałóż”: przeciwnik dostaje stan Unieruchomienie i ma go, dopóki ktoś go nie zdejmie.*
    czasowy:
      nazwa: Schwytanie
      tury: 0
      stany:
        - stan: unieruchomienie
---
Źródło: Księga Bestii, sekcja Psowate.
