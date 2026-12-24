---
# Bestia z Księgi Bestii (sekcja Gady).
typ: bestia
nazwa: Damokosz
img: icons/weapons/misc/whip-leather.webp
typBestii: Gady
wystepowanie: ""
trudnosc: 6
atrybuty:
  sila: 5
  zrecznosc: 2
  krzepa: 4
  wola: 2
  intelekt: 1
  intuicja: 2
akcje: 2
reakcje: 1
# Pancerz 2 z bloku daje cecha Potężne Łuski.
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 7
  obrazenia: 5
  obrona: 4
  pancerz: 2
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
  - nazwa: Potężne Łuski
    rodzaj: bojowa
    img: icons/svg/shield.svg
    warunek: Obrona z Potężnych Łusek
    opis: |-
      Ta Cecha zwiększa Obronę i Redukcję Obrażeń posiadacza o 2.

      *W Foundry: Redukcja Obrażeń to Pancerz, więc +2 do Pancerza liczy się samo. Obrona w bloku bestii nie zawiera tej premii, więc +2 do Obrony działa dopiero po zaznaczeniu „Obrona z Potężnych Łusek” przy cesze na karcie bestii.*
    efekty:
      - statystyka: pancerz
        wartosc: 2
      - statystyka: obrona
        wartosc: 2
        zawsze: false
  - nazwa: Śluz Damokosza
    rodzaj: bojowa
    img: icons/svg/regen.svg
    opis: |-
      Na początku tury Damokosza wylecz 2 punkty Obrażeń Fizycznych jemu i oplecionym przez niego postaciom.

      *W Foundry: na początku tury Damokosza w walce czat pokazuje kartę z przyciskiem „Nałóż”: leczenie 2 punktów dla niego samego. Każda Opleciona przez niego postać, która ma efekt Oplątania i nadal jest Unieruchomiona, dostaje osobną kartę z takim samym przyciskiem. System liczy to leczenie jak Magiczne Leczenie: najpierw leczy Obrażenia Fizyczne, potem Obuchowe, i nie leczy ponad limit Magicznego Leczenia postaci.*
    skutkiObszaru:
      poczatekTuryWlasnej:
        - obrazenia: 2
          typ: leczenie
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
    # Śluz Damokosza: leczenie 2 punktów Oplecionej postaci na początku tury Damokosza.
    skutkiObszaru:
      poczatekTuryUzywajacego:
        - obrazenia: 2
          typ: leczenie
  - nazwa: Duszenie
    rodzaj: akcja
    kosztAkcji: akcja
    img: icons/svg/unconscious.svg
    opis: |-
      **Akcja.** Tej akcji możesz użyć tylko, jeśli oplatasz przeciwnika. Wykonując ją, zadajesz Obrażenia Ogłuszające równe połowie twojej Siły (zaokrąglone w górę) Oplecionemu przeciwnikowi, za każdy poziom Unieruchomienia.

      *W Foundry: przycisk zużywa Akcję i pokazuje opis w czacie. Obrażenia Ogłuszające (na karcie: Obuchowe) wpisuje MG: 3 za każdy poziom Unieruchomienia ofiary.*
---
Źródło: Księga Bestii, sekcja Gady.
