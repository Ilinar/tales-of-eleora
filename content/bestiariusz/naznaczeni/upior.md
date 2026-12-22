---
# Bestia z Księgi Bestii (sekcja Naznaczeni).
typ: bestia
nazwa: Upiór
img: icons/svg/skull.svg
typBestii: Naznaczeni
wystepowanie: ""
trudnosc: 8
atrybuty:
  sila: 3
  zrecznosc: 6
  krzepa: 5
  intelekt: 3
  intuicja: 2
akcje: 2
reakcje: 1
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 9
  obrazenia: 3
  obrona: 8
  ruch: 5
  zycie: 25
  poziomUmiejetnosci: 3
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
  - nazwa: Ruchliwy
    rodzaj: bojowa
    img: icons/svg/walk.svg
    opis: |-
      Po każdym nietrafionym ataku przeciwnika możesz natychmiast poruszyć się o 3 metry.

      *W Foundry: system tego nie liczy; żeton przesuwa MG.*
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
  - nazwa: Atak Szponami
    rodzaj: akcja
    kosztAkcji: akcja Ataku
    img: icons/weapons/fist/claw-cloth-brown.webp
    opis: |-
      **Akcja Ataku.** Ten atak zadaje obrażenia równe Sile bestii i przebija jeden punkt Pancerza. Przebicia w tym ataku traktuj jako dodatkowe obrażenia.

      *W Foundry: przycisk otwiera okno ataku z zaznaczoną pozycją „Atak Szponami” (przebicie 1 punktu Pancerza). W zwykłym ataku tej pozycji nie ma.*
    efekty:
      - bron: penetracja
        wartosc: 1
        zawsze: false
  - nazwa: Szerokie Cięcie
    rodzaj: akcja
    kosztAkcji: akcja Ataku
    img: icons/creatures/abilities/fang-tooth-blood-red.webp
    skrypt: dwaSztychy
    opis: |-
      **Akcja Ataku.** Ten atak nie zadaje podstawowych obrażeń za to wywołuje Krwawienie i działa na 3 sąsiadujących ze sobą polach. Przebicia w tym ataku traktuj jako dodatkowe obrażenia.

      *W Foundry: przycisk otwiera okno ataku, w którym obrażenia liczą się z samych Przebić. Zaznacz do 3 celów (okno ostrzeże, że to więcej niż jeden, ale atak przejdzie). Po trafieniu karta w czacie ma przycisk „Nałóż” z Krwawieniem.*
    czasowy:
      nazwa: Szerokie Cięcie
      stany:
        - stan: krwawienie
  - nazwa: Wczepienie
    rodzaj: akcja
    kosztAkcji: akcja Ataku
    img: icons/creatures/abilities/fangs-teeth-bite.webp
    skrypt: dwaSztychy
    opis: |-
      **Akcja Ataku.** Ten atak nie zadaje obrażeń, za to Wąpierz wbija kły w swego przeciwnika – przeciwnik zostaje Unieruchomiony. Przebicia w tym ataku traktuj jako dodatkowe obrażenia.

      *W Foundry: przycisk otwiera okno ataku, w którym obrażenia liczą się z samych Przebić. Po trafieniu karta w czacie ma przycisk „Nałóż” z Unieruchomieniem (trwa, dopóki ktoś go nie zdejmie).*
    czasowy:
      nazwa: Wczepienie
      tury: 0
      stany:
        - stan: unieruchomienie
  - nazwa: Gwałtowne Wyssanie
    rodzaj: akcja
    kosztAkcji: reakcja
    img: icons/svg/regen.svg
    opis: |-
      **Reakcja.** Tej reakcji możesz użyć w odpowiedzi na trafienie przeciwnika, a także w dowolnym momencie swojej Tury na Schwytanego przez siebie przeciwnika. Gwałtowne Wyssanie zadaje 2 punkty obrażeń celowi i natychmiast leczy 2 punkty obrażeń Upiora.

      *W Foundry: przycisk zużywa Reakcję i pokazuje opis; 2 obrażenia celowi i 2 punkty leczenia Upiorowi wpisuje MG.*
---
Źródło: Księga Bestii, sekcja Naznaczeni.
