---
# Bestia z Księgi Bestii (sekcja Gady).
typ: bestia
nazwa: Salamandrzyn
img: icons/weapons/misc/whip-leather.webp
typBestii: Gady
wystepowanie: ""
trudnosc: 4
atrybuty:
  sila: 3
  zrecznosc: 2
  krzepa: 4
  wola: 1
  intelekt: 1
  intuicja: 2
akcje: 2
reakcje: 1
# Pancerz 1 z bloku daje cecha Twarde Łuski.
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 5
  obrazenia: 3
  obrona: 4
  pancerz: 1
  ruch: 4
  zycie: 16
  poziomUmiejetnosci: 1
cechy:
  - nazwa: Twarde Łuski
    rodzaj: bojowa
    img: icons/svg/shield.svg
    warunek: Obrona z Twardych Łusek
    opis: |-
      Ta Cecha zwiększa Obronę i Redukcję Obrażeń posiadacza o 1.

      *W Foundry: Redukcja Obrażeń to Pancerz, więc +1 do Pancerza liczy się samo. Obrona w bloku bestii nie zawiera tej premii, więc +1 do Obrony działa dopiero po zaznaczeniu „Obrona z Twardych Łusek” przy cesze na karcie bestii.*
    efekty:
      - statystyka: pancerz
        wartosc: 1
      - statystyka: obrona
        wartosc: 1
        zawsze: false
  - nazwa: Trucizna Salamandrzyna
    rodzaj: bojowa
    img: icons/svg/poison.svg
    opis: |-
      Ciało Salamandrzyna wydziela palącą truciznę, przeciwnik Opleciony przez Salamandrzyna otrzymuje dodatkowe 2 Obrażenia od Jadu, a każda akcja duszenia zadaje dodatkowy punkt obrażeń.

      *W Foundry: system tego nie liczy. 2 Obrażenia od Jadu przy Oplątaniu i dodatkowy punkt przy Duszeniu wpisuje MG.*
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

      *W Foundry: przycisk zużywa Akcję i pokazuje opis w czacie. Obrażenia Ogłuszające (na karcie: Obuchowe) wpisuje MG: 2 za każdy poziom Unieruchomienia ofiary, i 1 więcej z Trucizny Salamandrzyna.*
---
Źródło: Księga Bestii, sekcja Gady.
