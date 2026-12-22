---
# Bestia z Księgi Bestii (sekcja Naznaczeni).
typ: bestia
nazwa: Wąpierz
img: icons/creatures/abilities/fang-tooth-blood-red.webp
typBestii: Naznaczeni
wystepowanie: ""
trudnosc: 5
atrybuty:
  sila: 1
  zrecznosc: 3
  krzepa: 3
  wola: 1
  intelekt: 2
  intuicja: 2
akcje: 2
reakcje: 1
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 4
  obrazenia: 1
  obrona: 5
  ruch: 3
  zycie: 9
  poziomUmiejetnosci: 2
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
  - nazwa: Nocny Łowca
    rodzaj: bojowa
    img: icons/magic/perception/eye-ringed-glow-angry-small-teal.webp
    opis: |-
      Posiadacz tej cechy nie otrzymuje kar za Ciemność.

      *W Foundry: pozycja „Ciemność” w oknie ataku i w teście Percepcji nie odejmuje tej bestii kości.*
    efekty:
      - ciemnosc: bezKary
  - nazwa: Stworzenie Nocy
    rodzaj: bojowa
    img: icons/svg/blind.svg
    opis: |-
      Gdy bestia znajduje się w całkowitej ciemności, jej Atak i Obrona rosną o 2, a gdy znajduje się w Półcieniu – o 1. Gdy znajduje się w świetle, otrzymuje karę 1 kostki do Ataku i Obrony

      *W Foundry: w oknach ataku i obrony są trzy pozycje „Stworzenie Nocy” do zaznaczenia: +2 w całkowitej ciemności, +1 w Półcieniu, −1 w świetle. Zaznacz jedną.*
    efekty:
      - pula: atak
        wartosc: 2
        zawsze: false
      - pula: atak
        wartosc: 1
        zawsze: false
      - pula: atak
        wartosc: -1
        zawsze: false
      - pula: obrona
        wartosc: 2
        zawsze: false
      - pula: obrona
        wartosc: 1
        zawsze: false
      - pula: obrona
        wartosc: -1
        zawsze: false
  - nazwa: Słaby Chwyt
    rodzaj: bojowa
    img: icons/svg/trap.svg
    opis: |-
      Przeciwnicy Unieruchomieni przez Wąpierza mogą się poruszać – gdy to zrobią, Wąpierz porusza się wraz z nimi.

      *W Foundry: system tego nie liczy; żeton Wąpierza przesuwa MG.*
  - nazwa: Pułapka
    rodzaj: bojowa
    img: icons/svg/hazard.svg
    warunek: w turze Zaskoczenia
    opis: |-
      W turze Zaskoczenia ta postać może wykonać dodatkową akcję.

      *W Foundry: w turze Zaskoczenia zaznacz na karcie pole „w turze Zaskoczenia”, a limit Akcji wzrośnie o 1.*
    efekty:
      - limit: akcje
        wartosc: 1
        zawsze: false
  - nazwa: Wczepienie
    rodzaj: akcja
    kosztAkcji: akcja Ataku
    img: icons/creatures/abilities/fangs-teeth-bite.webp
    opis: |-
      **Akcja Ataku.** Ten atak nie zadaje obrażeń, za to Wąpierz wbija kły w swego przeciwnika – przeciwnik zostaje Unieruchomiony.

      *W Foundry: przycisk otwiera okno ataku, a po trafieniu karta w czacie ma przycisk „Nałóż” z Unieruchomieniem (trwa, dopóki ktoś go nie zdejmie). Obrażeń nie zadawaj.*
    czasowy:
      nazwa: Wczepienie
      tury: 0
      stany:
        - stan: unieruchomienie
  - nazwa: Wyssanie
    rodzaj: akcja
    kosztAkcji: akcja
    img: icons/svg/regen.svg
    opis: |-
      **Akcja.** Wyssanie zadaje 2 punkty obrażeń Schwytanemu przeciwnikowi i leczy 2 punkty obrażeń Wąpierza

      *W Foundry: przycisk zużywa Akcję i pokazuje opis; 2 obrażenia celowi i 2 punkty leczenia Wąpierzowi wpisuje MG.*
---
Źródło: Księga Bestii, sekcja Naznaczeni.
