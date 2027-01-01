---
# Bestia z Księgi Bestii (sekcja Ptaki). Wzór pól z komentarzami: bestiariusz/wilk.md.
typ: bestia
nazwa: Kruk
img: icons/creatures/birds/corvid-watchful-glowing-green.webp
typBestii: Ptaki
wystepowanie: ""
trudnosc: 3
atrybuty:
  sila: 1
  zrecznosc: 3
  krzepa: 2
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
  ruch: 2
  zycie: 4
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
  - nazwa: Łaknienie Krwi
    rodzaj: bojowa
    img: icons/svg/blood.svg
    opis: |-
      Gdy atakujesz zranionego przeciwnika, otrzymujesz premię jednej kostki do ataku.

      *W Foundry: okno ataku samo zaznacza „Łaknienie Krwi” (+1 kość), gdy cel ma jakiekolwiek obrażenia.*
    efekty:
      - pula: atak
        wartosc: 1
        zawsze: false
        gdy: celZraniony
  - nazwa: Skrycie w Przestworzach
    rodzaj: bojowa
    img: icons/svg/aura.svg
    opis: |-
      Ta cecha zwiększa umiejętność Ukrywania posiadacza o 3, jeśli znajduje się w powietrzu.

      *W Foundry: premia „Skrycie w Przestworzach (w powietrzu)” (+3 kości) przy teście Ukrywania, do zaznaczenia w oknie testu.*
  - nazwa: Kruczy Spryt
    rodzaj: bojowa
    img: icons/svg/target.svg
    opis: |-
      Twoje Ataki zadają dodatkowy punkt obrażeń Przeciwnikom posiadającym na sobie znacznik Celowania.

      *W Foundry: okno ataku samo zaznacza „Kruczy Spryt” (+1 obrażenie), gdy bestia ma na celu swój znacznik Celowania.*
    efekty:
      - bron: obrazenia
        wartosc: 1
        zawsze: false
        gdy: celCelowanie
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
