---
# Bestia z Księgi Bestii (sekcja Ptaki). Wzór pól z komentarzami: bestiariusz/wilk.md.
typ: bestia
nazwa: Orzeł
img: icons/creatures/birds/raptor-hawk-flying.webp
typBestii: Ptaki
wystepowanie: ""
trudnosc: 3
atrybuty:
  sila: 3
  zrecznosc: 2
  krzepa: 3
  intelekt: 2
  intuicja: 2
akcje: 2
reakcje: 1
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 5
  obrazenia: 3
  obrona: 4
  ruch: 3
  zycie: 9
  poziomUmiejetnosci: 2
premie:
  - umiejetnosc: ukrywanie
    nazwa: "Skrycie w Przestworzach (w powietrzu)"
    wartosc: 3
cechy:
  - nazwa: Dobicie
    rodzaj: bojowa
    img: icons/weapons/fist/claw-cloth-brown.webp
    opis: |-
      Dodaj premię 2 kostek do każdego drugiego Ataku w danej turze.

      *W Foundry: przy drugim ataku w turze zaznacz w oknie ataku „Dobicie” (+2 kości).*
    efekty:
      - pula: atak
        wartosc: 2
        zawsze: false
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
  - nazwa: Skrycie w Przestworzach
    rodzaj: bojowa
    img: icons/svg/aura.svg
    opis: |-
      Ta cecha zwiększa umiejętność Ukrywania posiadacza o 3, jeśli znajduje się w powietrzu.

      *W Foundry: premia „Skrycie w Przestworzach (w powietrzu)” (+3 kości) przy teście Ukrywania, do zaznaczenia w oknie testu.*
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
