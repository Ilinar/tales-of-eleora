---
# Bestia z Księgi Bestii (sekcja Ptaki). Wzór pól z komentarzami: bestiariusz/wilk.md.
typ: bestia
nazwa: Sokół Turiański
img: icons/creatures/birds/raptor-hawk-flying.webp
typBestii: Ptaki
wystepowanie: ""
trudnosc: 4
atrybuty:
  sila: 2
  zrecznosc: 4
  krzepa: 3
  intelekt: 2
  intuicja: 2
akcje: 2
reakcje: 1
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 6
  obrazenia: 2
  obrona: 6
  ruch: 3
  zycie: 9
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
  - nazwa: Sokoli Wzrok
    rodzaj: bojowa
    img: icons/magic/perception/eye-ringed-glow-angry-small-teal.webp
    opis: |-
      Gdy atakowany przez ciebie Przeciwnik posiada na sobie co najmniej jeden znacznik Celowania, dodaj jedną kostkę do Ataku.

      *W Foundry: okno ataku samo zaznacza „Sokoli Wzrok” (+1 kość), gdy bestia ma na celu swój znacznik Celowania.*
    efekty:
      - pula: atak
        wartosc: 1
        zawsze: false
        gdy: celCelowanie
  - nazwa: Polowanie
    rodzaj: bojowa
    img: icons/svg/pawprint.svg
    opis: |-
      Posiadacz tej cechy otrzymuje premię 2 kostek w atakach przeciw innym Bestiom.

      *W Foundry: okno ataku samo zaznacza „Polowanie” (+2 kości), gdy cel jest bestią.*
    efekty:
      - pula: atak
        wartosc: 2
        zawsze: false
        gdy: celBestia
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
