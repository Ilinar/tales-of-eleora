---
# Bestia z Księgi Bestii (sekcja Gady).
typ: bestia
nazwa: Złocień Królewski
img: icons/svg/poison.svg
typBestii: Gady
wystepowanie: ""
trudnosc: 6
atrybuty:
  sila: 3
  zrecznosc: 5
  krzepa: 4
  wola: 2
  intelekt: 1
  intuicja: 2
akcje: 2
reakcje: 1
# Pancerz 1 z bloku daje cecha Grube Łuski.
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 8
  obrazenia: 3
  obrona: 7
  pancerz: 1
  ruch: 4
  zycie: 16
  poziomUmiejetnosci: 1
cechy:
  - nazwa: Daleki Zasięg
    rodzaj: bojowa
    img: icons/svg/thrust.svg
    opis: |-
      Ta cecha zwiększa zasięg posiadacza o dodatkowy metr.

      *W Foundry: zasięg ataku bestii to 2 m zamiast 1. Gdy żetony stoją na mapie, okno ataku ostrzega o celu dalej niż 2 m.*
    efekty:
      - statystyka: zasiegWrecz
        wartosc: 1
  - nazwa: Grube Łuski
    rodzaj: bojowa
    img: icons/svg/shield.svg
    warunek: Obrona z Grubych Łusek
    opis: |-
      Ta Cecha zwiększa Obronę i Redukcję Obrażeń posiadacza o 1.

      *W Foundry: Redukcja Obrażeń to Pancerz, więc +1 do Pancerza liczy się samo. Obrona w bloku bestii nie zawiera tej premii, więc +1 do Obrony działa dopiero po zaznaczeniu „Obrona z Grubych Łusek” przy cesze na karcie bestii.*
    efekty:
      - statystyka: pancerz
        wartosc: 1
      - statystyka: obrona
        wartosc: 1
        zawsze: false
  - nazwa: Jad Złocienia
    rodzaj: bojowa
    img: icons/svg/daze.svg
    opis: |-
      Jad Złocienia zadaje 1 punkt Obrażeń Ogłuszających i Oszałamia trafioną ofiarę na początku jej 3 następnych tur.

      *W Foundry: po trafieniu karta ataku ma przycisk „Nałóż: Oszołomienie”. 1 Obrażenie Ogłuszające (na karcie: Obuchowe) i Oszołomienie przez 3 kolejne tury ofiary prowadzi MG.*
    efekty:
      - stan: oszolomienie
  - nazwa: Oplątanie
    rodzaj: akcja
    kosztAkcji: reakcja
    img: icons/svg/net.svg
    opis: |-
      **Reakcja.** Tę reakcję możesz wykonać jedynie po trafieniu atakiem – trafiony przez ciebie przeciwnik zostaje Unieruchomiony. Wykonanie jakiegokolwiek Ruchu przerywa Oplątanie i przeciwnik przestaje być Unieruchomiony.

      *W Foundry: przycisk zużywa Reakcję, a karta w czacie ma przycisk „Nałóż”: zaznaczony przeciwnik dostaje stan Unieruchomienie i ma go, dopóki ktoś go nie zdejmie. Czy atak trafił i czy bestia się ruszyła, pilnuje MG.*
    czasowy:
      nazwa: Oplątanie
      tury: 0
      stany:
        - stan: unieruchomienie
  - nazwa: Duszenie
    rodzaj: akcja
    kosztAkcji: akcja
    img: icons/svg/unconscious.svg
    opis: |-
      **Akcja.** Tej akcji możesz użyć tylko, jeśli oplatasz przeciwnika. Wykonując ją, zadajesz Obrażenia Ogłuszające równe połowie twojej Siły (zaokrąglone w górę) Oplecionemu przeciwnikowi, za każdy poziom Unieruchomienia.

      *W Foundry: przycisk zużywa Akcję i pokazuje opis w czacie. Obrażenia Ogłuszające (na karcie: Obuchowe) wpisuje MG: 2 za każdy poziom Unieruchomienia ofiary.*
---
Źródło: Księga Bestii, sekcja Gady.
