---
# Bestia z Księgi Bestii (sekcja Ptaki). Wzór pól z komentarzami: bestiariusz/wilk.md.
typ: bestia
nazwa: Orzeł Biały – Srebrzyc
img: icons/creatures/birds/raptor-hawk-flying.webp
typBestii: Ptaki
wystepowanie: ""
trudnosc: 6
atrybuty:
  sila: 5
  zrecznosc: 2
  krzepa: 4
  intelekt: 2
  intuicja: 2
akcje: 2
reakcje: 1
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 7
  obrazenia: 5
  obrona: 4
  ruch: 4
  zycie: 16
  poziomUmiejetnosci: 2
premie:
  - umiejetnosc: ukrywanie
    nazwa: "Skrycie w Przestworzach (w powietrzu)"
    wartosc: 3
cechy:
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
  - nazwa: Podmuch
    rodzaj: akcja
    kosztAkcji: akcja
    img: icons/svg/blind.svg
    opis: |-
      **Akcja.** Możesz wykonać gwałtowny ruch skrzydłami – wzbijając w powietrze kłęby kurzu i oślepiając pobliskich wrogów. Wykonaj test Ataku – trafieni przeciwnicy zostają Oślepieni na jedną turę, każde 2 przebicia w tym teście wydłużają czas trwania oślepienia o jedną turę.

      *W Foundry: przycisk odejmuje Akcję, a czat pokazuje przycisk „Nałóż”. Test Ataku rzuć przyciskiem ataku na karcie bestii; ten rzut odejmie drugą Akcję, więc ją przywróć. Zaznacz trafionych i kliknij „Nałóż”: dostają Oślepienie na 1 turę. Dodatkowe tury za każde 2 przebicia dopisuje MG przy efekcie na karcie trafionego.*
    czasowy:
      nazwa: Podmuch
      tury: 1
      stany:
        - stan: oslepienie
---
Źródło: Księga Bestii, sekcja Ptaki.
