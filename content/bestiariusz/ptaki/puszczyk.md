---
# Bestia z Księgi Bestii (sekcja Ptaki). Wzór pól z komentarzami: bestiariusz/wilk.md.
typ: bestia
nazwa: Puszczyk
img: icons/creatures/birds/raptor-owl-flying-moon.webp
typBestii: Ptaki
wystepowanie: ""
trudnosc: 3
atrybuty:
  sila: 4
  zrecznosc: 2
  krzepa: 2
  intelekt: 2
  intuicja: 2
akcje: 2
reakcje: 1
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 6
  obrazenia: 4
  obrona: 4
  ruch: 2
  zycie: 4
  poziomUmiejetnosci: 2
premie:
  - umiejetnosc: ukrywanie
    nazwa: "Skrycie w Nocy (w nocy)"
    wartosc: 3
  - umiejetnosc: ukrywanie
    nazwa: "Ciche zabójstwo (po zabiciu z zaskoczenia)"
    wartosc: -2
cechy:
  - nazwa: Ciche zabójstwo
    rodzaj: bojowa
    img: icons/svg/skull.svg
    opis: |-
      Jeśli twój atak z zaskoczenia zabił ofiarę, możesz znowu się ukryć – wykonaj test Ukrywania z karą 2 kostek.

      *W Foundry: kara „Ciche zabójstwo (po zabiciu z zaskoczenia)” (−2 kości) przy teście Ukrywania, do zaznaczenia w oknie testu.*
  - nazwa: Lot
    rodzaj: bojowa
    img: icons/svg/angel.svg
    warunek: w locie
    opis: |-
      Gdy latasz, twój Podstawowy Ruch rośnie dwukrotnie.

      *W Foundry: gdy bestia leci, zaznacz przy cesze na karcie bestii „w locie”. Ruch rośnie wtedy o Krzepę, czyli dwukrotnie. Wysokości lotu system nie śledzi.*
    efekty:
      - statystyka: ruch
        wartosc: 1
        naPoziom: krzepa
        zawsze: false
  - nazwa: Nocny Łowca
    rodzaj: bojowa
    img: icons/magic/perception/eye-ringed-glow-angry-small-teal.webp
    opis: |-
      Posiadacz tej cechy nie otrzymuje kar za Ciemność.

      *W Foundry: pozycja „Ciemność” w oknie ataku i w teście Percepcji nie odejmuje tej bestii kości.*
    efekty:
      - ciemnosc: bezKary
  - nazwa: Skrycie w Nocy
    rodzaj: bojowa
    img: icons/svg/aura.svg
    opis: |-
      Ta cecha zwiększa umiejętność Ukrywania posiadacza o 3 w nocy.

      *W Foundry: premia „Skrycie w Nocy (w nocy)” (+3 kości) przy teście Ukrywania, do zaznaczenia w oknie testu.*
  - nazwa: Pikowanie
    rodzaj: akcja
    kosztAkcji: akcja Ruchu
    img: icons/svg/falling.svg
    opis: |-
      **Akcja Ruchu.** Wymaga Lotu. Ten Ruch musi być Szarżą (Pikowanie nie wydłuża ruchu). Atak wykonany po Pikowaniu otrzymuje premię 2 kostek.

      *W Foundry: przycisk odejmuje Akcję. W oknie następnego ataku zaznacz „Pikowanie” (+2 kości). Lot i Szarżę pilnuje gracz.*
    efekty:
      - pula: atak
        wartosc: 2
        zawsze: false
---
Źródło: Księga Bestii, sekcja Ptaki.
