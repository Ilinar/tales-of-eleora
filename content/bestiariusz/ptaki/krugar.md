---
# Bestia z Księgi Bestii (sekcja Ptaki). Wzór pól z komentarzami: bestiariusz/wilk.md.
typ: bestia
nazwa: Krugar
img: icons/creatures/birds/corvid-call-sound-blue.webp
typBestii: Ptaki
wystepowanie: ""
trudnosc: 5
atrybuty:
  sila: 2
  zrecznosc: 4
  krzepa: 4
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
  ruch: 4
  zycie: 16
  poziomUmiejetnosci: 2
premie:
  - umiejetnosc: ukrywanie
    nazwa: "Skrycie w Przestworzach (w powietrzu)"
    wartosc: 3
cechy:
  - nazwa: Kruczy Spryt
    rodzaj: bojowa
    img: icons/svg/target.svg
    opis: |-
      Twoje Ataki zadają dodatkowy punkt obrażeń Przeciwnikom posiadającym na sobie znacznik Celowania

      *W Foundry: okno ataku samo zaznacza „Kruczy Spryt” (+1 obrażenie), gdy bestia ma na celu swój znacznik Celowania.*
    efekty:
      - bron: obrazenia
        wartosc: 1
        zawsze: false
        gdy: celCelowanie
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
  - nazwa: Krzyk Krugara
    rodzaj: akcja
    kosztAkcji: akcja
    img: icons/magic/sonic/scream-wail-shout-teal.webp
    opis: |-
      **Akcja.** Krzyk wydawany przez Krugara przeszywa do kości, każdy, kto nie zda testu Woli (2×Wola) o trudności 2, otrzymuje karę jednej kostki do ataku i obrony do końca Walki.

      Jeden Krugar może użyć tej zdolności raz na Walkę. Maksymalna kara nałożona przez wiele Krugarów na jedną postać wynosi 3 kostki do ataku i obrony.

      *W Foundry: przycisk odejmuje Akcję, a czat pokazuje przycisk „Nałóż”. Każdy w zasięgu krzyku robi test Woli z karty. Zaznacz tych, którzy go nie zdali, i kliknij „Nałóż”: mają 1 kość mniej do ataku i obrony, dopóki efektu nie usuniesz z ich kart na koniec walki. Jedno użycie na walkę i limit 3 kości kary pilnuje MG.*
    czasowy:
      nazwa: Krzyk Krugara
      tury: 0
      efekty:
        - pula: atak
          wartosc: -1
        - pula: obrona
          wartosc: -1
---
Źródło: Księga Bestii, sekcja Ptaki.
