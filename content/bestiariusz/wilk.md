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
  - umiejetnosc: "percepcja"
    nazwa: "Tropienie (podążanie śladem)"
    wartosc: 3

# Cechy (rodzaj „bojowa” albo „uzytkowa”) i Akcje dodatkowe (rodzaj „akcja”). Akcja dodatkowa z „kosztAkcji”
# (jak w nawiasie na stronie: „reakcja”, „akcja Ataku”…) jest przyciskiem na karcie bestii. Cecha może mieć też
# „efekty”, „warunek”, „skrypt” i „czasowy” tak jak atut (CONTRIBUTING.md).
cechy:
  - nazwa: "Otoczenie"
    rodzaj: "bojowa"
    img: "icons/creatures/abilities/wolf-heads-swirl-purple.webp"
    opis: "Jeśli po ruchu wilk stoi na Flance (Pełnej albo Półflance), jego atak jest Atakiem z zaskoczenia."
  - nazwa: "Tropienie"
    rodzaj: "uzytkowa"
    img: "icons/creatures/abilities/paw-print-orange.webp"
    opis: "+3 kości do testów Percepcji podczas podążania po śladach. Na karcie: premia „Tropienie” przy Percepcji, do zaznaczenia w oknie testu."
  - nazwa: "Nocny Łowca"
    rodzaj: "bojowa"
    img: "icons/magic/perception/eye-ringed-glow-angry-small-teal.webp"
    opis: "Nie otrzymuje kar za Ciemność. W oknie ataku nie zaznaczaj „Ciemności”."
  - nazwa: "Schwytanie"
    rodzaj: "akcja"
    kosztAkcji: "reakcja"
    img: "icons/creatures/abilities/fangs-teeth-bite.webp"
    opis: "**Reakcja.** Tylko po trafieniu atakiem: trafiony przeciwnik zostaje Unieruchomiony. Wykonanie jakiegokolwiek Ruchu przerywa schwytanie."
  - nazwa: "Rozszarpanie"
    rodzaj: "akcja"
    kosztAkcji: "akcja Ataku"
    img: "icons/creatures/abilities/fang-tooth-blood-red.webp"
    opis: "**Akcja Ataku.** Tylko na Schwytanym przeciwniku. Atak trafia automatycznie i nakłada 1 poziom Krwawienia. Jeśli przeciwnik ma już 3 poziomy Krwawienia, atak zadaje 3 Obrażenia Fizyczne."
---
Typowy przedstawiciel gatunku z Bestiariusza. MG może podnieść albo obniżyć jego atrybuty zależnie od wieku i historii zwierzęcia.

Źródło: Księga Bestii, sekcja Psowate.
