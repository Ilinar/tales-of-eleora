---
# Bestia z Księgi Bestii (sekcja Psowate).
typ: bestia
nazwa: Brzeżyk Stróżujący
img: icons/creatures/mammals/wolf-howl-moon-gray.webp
typBestii: Psowate
wystepowanie: ""
trudnosc: 3
atrybuty:
  sila: 2
  zrecznosc: 3
  krzepa: 3
  intelekt: 1
  intuicja: 2
akcje: 2
reakcje: 1
# Pancerz 1 z bloku daje cecha Gruba Skóra (efekt niżej).
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 5
  obrazenia: 2
  obrona: 5
  pancerz: 1
  ruch: 3
  zycie: 9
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
  - nazwa: Stróż
    rodzaj: bojowa
    skrypt: stroz
    img: icons/equipment/shield/buckler-boss-iron-wood-brown.webp
    opis: |-
      Sojusznicy zajmujący pola sąsiadujące z posiadaczem tej cechy otrzymują premię 1 punktu Obrony.

      *W Foundry: okno obrony sojusznika, który stoi na polu obok tej bestii, ma zaznaczoną pozycję „Stróż” (+1 kość). Bez mapy sojusznik dolicza ją sobie sam.*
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
