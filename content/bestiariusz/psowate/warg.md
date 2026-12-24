---
# Bestia z Księgi Bestii (sekcja Psowate).
typ: bestia
nazwa: Warg
img: icons/creatures/mammals/wolf-howl-moon-gray.webp
typBestii: Psowate, Odmieniec
wystepowanie: Lasy całej Panleorii.
trudnosc: 9
atrybuty:
  sila: 5
  zrecznosc: 4
  krzepa: 6
  wola: 2
  intelekt: 3
  intuicja: 2
akcje: 2
reakcje: 1
# Pancerz 2 z bloku daje cecha Gruba Skóra (efekt niżej).
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 9
  obrazenia: 5
  obrona: 6
  pancerz: 2
  ruch: 6
  zycie: 36
  poziomUmiejetnosci: 3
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
      Ta Cecha zwiększa Obronę i Pancerz posiadacza o 2, posiadacz tej cechy jest traktowany jakby posiadał pancerz.

      *W Foundry: +2 do Pancerza liczy się samo. Obrona w bloku bestii nie zawiera tej premii, więc +2 do Obrony działa dopiero po zaznaczeniu „Obrona z Grubej Skóry” przy cesze na karcie bestii. To, że bestia jest traktowana jak postać w pancerzu, uwzględnia MG.*
    efekty:
      - statystyka: pancerz
        wartosc: 2
      - statystyka: obrona
        wartosc: 2
        zawsze: false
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
  - nazwa: Potężny Uchwyt
    rodzaj: bojowa
    img: icons/commodities/bones/bone-jaw-teeth-white.webp
    opis: |-
      Schwytani przez ciebie wrogowie otrzymują obrażenia równe twojej Sile na początku twojej tury.

      *W Foundry: na początku tury warga w walce czat pokazuje osobną kartę dla każdego przeciwnika, który ma od niej efekt Schwytania i nadal jest Unieruchomiony. Karta ma przycisk „Nałóż”: 5 Obrażeń Fizycznych (Siła warga; strona nie podaje rodzaju, przyjęte Fizyczne). Gdy Unieruchomienie zniknie, karta nie przychodzi.*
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
    # Potężny Uchwyt: obrażenia równe Sile na początku tury bestii, dla każdego Schwytanego przez nią.
    skutkiObszaru:
      poczatekTuryUzywajacego:
        - obrazenia: 5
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
  - nazwa: Współpraca
    rodzaj: akcja
    kosztAkcji: akcja Komendy
    img: icons/creatures/abilities/wolf-heads-swirl-purple.webp
    opis: |-
      **Akcja Komendy.** Wybierz członka Stada – ta akcja pozwala mu natychmiast wykonać Atak Okazyjny na sąsiadującego z tobą przeciwnika.

      *W Foundry: „Współpraca” przy nazwie jest przycisk i zużywa Akcję i pisze w czacie. Wybrany członek Stada wykonuje Atak Okazyjny ze swojej karty.*
  - nazwa: Natarcie
    rodzaj: akcja
    kosztAkcji: akcja Komendy
    img: icons/svg/walk.svg
    opis: |-
      **Akcja Komendy.** Wszyscy członkowie Stada mogą natychmiast wykonać ruch.

      *W Foundry: przycisk przy nazwie „Natarcie” zużywa Akcję i pisze w czacie. Żetony członków Stada przesuwają ich gracze albo MG.*
---
Źródło: Księga Bestii, sekcja Psowate.
