---
# Bestia z Księgi Bestii (sekcja Kotowate).
typ: bestia
nazwa: Lew
img: icons/svg/pawprint.svg
typBestii: Kotowate
wystepowanie: ""
trudnosc: 3
atrybuty:
  sila: 4
  zrecznosc: 2
  krzepa: 4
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
  ruch: 4
  zycie: 16
  poziomUmiejetnosci: 2
cechy:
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
  - nazwa: Powalający Skok
    rodzaj: bojowa
    img: icons/svg/downgrade.svg
    opis: |-
      Jeśli twój skok zakończył się na polu sąsiadującym z przeciwnikiem – twój następny atak na tego przeciwnika w tej turze go Powali.

      *W Foundry: pozycja „Powalający Skok” w oknie ataku, do zaznaczenia przy pierwszym ataku po takim skoku. Po trafieniu karta ataku ma przycisk „Nałóż: Powalenie”.*
    efekty:
      - stan: powalenie
        zawsze: false
  - nazwa: Zamaszysty Atak
    rodzaj: akcja
    kosztAkcji: akcja
    img: icons/weapons/fist/claw-cloth-brown.webp
    skrypt: zamaszystyAtakBestii
    opis: |-
      **Akcja.** Bestia wykonuje zamaszysty atak, trafiając 3 sąsiadujące pola. Ten Atak zadaje Obrażenia Ogłuszające.

      *W Foundry: przycisk zużywa Akcję i otwiera okno ataku na najwyżej 3 cele, bez kary do obrażeń, a obrażenia są Ogłuszające (na karcie: Obuchowe). Gdy żetony stoją na mapie, okno ataku ostrzega, jeśli któryś cel nie stoi obok bestii albo obok innego celu; ataku nie blokuje.*
    efekty:
      - obrazenia: wszystkie
        typ: obuchowe
        zawsze: false
  - nazwa: Skok
    rodzaj: akcja
    kosztAkcji: reakcja
    img: icons/svg/upgrade.svg
    opis: |-
      **Reakcja.** Tej reakcji możesz użyć w dowolnym momencie tury. W jej ramach wykonaj test Akrobatyki – za każdy wyrzucony sukces możesz natychmiast przemieścić się o jeden metr. W ramach skoku możesz poruszać się ponad postaciami i przeszkodami.

      *W Foundry: przycisk zużywa Reakcję i pisze w czacie. Test Akrobatyki wykonaj z karty, a żeton przesuń o tyle metrów, ile wyrzuciłeś sukcesów.*
---
Źródło: Księga Bestii, sekcja Kotowate.
