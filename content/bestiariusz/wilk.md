---
# Bestia z Księgi Bestii (rozdz. X, sekcja Psowate). Ten plik jest też wzorem dla kolejnych bestii.
typ: "bestia"
nazwa: "Wilk"
img: "icons/creatures/mammals/wolf-howl-moon-gray.webp"
typBestii: "Psowate"
wystepowanie: ""
trudnosc: 3

# Atrybuty z bloku. Brakujące (tu: Wola, Charyzma) liczą się jako 0.
atrybuty:
  sila: 3
  zrecznosc: 3
  krzepa: 3
  intelekt: 1
  intuicja: 2

akcje: 2
reakcje: 1
pancerz: 0
odpornosc: 0

# Wartości z podręcznika. Budowanie liczy je z atrybutów i zgłasza błąd, gdy się nie zgadzają.
sprawdz:
  atak: 6
  obrazenia: 3
  obrona: 5
  ruch: 3
  zycie: 9
  poziomUmiejetnosci: 1

# Nazwane premie: pojawiają się w oknie testu do zaznaczenia.
premie:
  - umiejetnosc: percepcja
    nazwa: "Tropienie (podążanie śladem)"
    wartosc: 3

# Cechy (rodzaj „bojowa” albo „uzytkowa”) i Akcje dodatkowe (rodzaj „akcja”). Akcja dodatkowa z „kosztAkcji”
# (jak w nawiasie na stronie: „reakcja”, „akcja Ataku”…) jest przyciskiem na karcie bestii. Cecha może mieć też
# „efekty”, „warunek”, „skrypt” i „czasowy” tak jak atut (CONTRIBUTING.md).
cechy:
  - nazwa: Otoczenie
    rodzaj: bojowa
    skrypt: otoczenie
    img: icons/creatures/abilities/wolf-heads-swirl-purple.webp
    opis: |-
      Jeśli po wykonaniu ruchu znajdujesz się na Flance (Pełnej lub Półflance), twój atak jest Atakiem z zaskoczenia.

      *W Foundry: gdy wilk przesunął w tej turze żeton i atakuje z Flanki (Pełnej albo Półflanki), okno ataku ma zaznaczony Atak z Zaskoczenia (żetony na mapie). Bez mapy nałóż przeciwnikowi stan Zaskoczenie przed atakiem i zdejmij go po ataku.*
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
---
Typowy przedstawiciel gatunku z Bestiariusza. MG może podnieść albo obniżyć jego atrybuty zależnie od wieku i historii zwierzęcia.

Źródło: Księga Bestii, sekcja Psowate.
