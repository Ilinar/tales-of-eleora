---
# Bestia z Księgi Bestii (sekcja Kotowate).
typ: bestia
nazwa: Pantera
img: icons/svg/pawprint.svg
typBestii: Kotowate
wystepowanie: ""
trudnosc: 4
atrybuty:
  sila: 3
  zrecznosc: 3
  krzepa: 3
  intelekt: 2
  intuicja: 2
akcje: 2
reakcje: 1
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 6
  obrazenia: 3
  obrona: 5
  ruch: 3
  zycie: 9
  poziomUmiejetnosci: 2
cechy:
  - nazwa: Nocny Łowca
    rodzaj: bojowa
    img: icons/magic/perception/eye-ringed-glow-angry-small-teal.webp
    opis: |-
      Posiadacz tej cechy nie otrzymuje kar za Ciemność.

      *W Foundry: pozycja „Ciemność” w oknie ataku i w teście Percepcji nie odejmuje tej bestii kości.*
    efekty:
      - ciemnosc: bezKary
  - nazwa: Zaskakujący Skok
    rodzaj: bojowa
    skrypt: zaskakujacySkok
    img: icons/svg/terror.svg
    opis: |-
      Jeśli twój skok zakończył się na polu sąsiadującym z przeciwnikiem – twój następny atak na tego przeciwnika w tej turze będzie Atakiem z zaskoczenia.

      *W Foundry: po akcji Skoku z listy akcji pierwszy atak w tej turze na przeciwnika stojącego obok ma zaznaczony Atak z Zaskoczenia (żetony na mapie). Bez mapy nałóż przeciwnikowi stan Zaskoczenie przed atakiem i zdejmij go po ataku.*
  - nazwa: Skok
    rodzaj: akcja
    kosztAkcji: reakcja
    img: icons/svg/upgrade.svg
    opis: |-
      **Reakcja.** Tej reakcji możesz użyć w dowolnym momencie tury. W jej ramach wykonaj test Akrobatyki – za każdy wyrzucony sukces możesz natychmiast przemieścić się o jeden metr. W ramach skoku możesz poruszać się ponad postaciami i przeszkodami.

      *W Foundry: przycisk zużywa Reakcję i pisze w czacie. Test Akrobatyki wykonaj z karty, a żeton przesuń o tyle metrów, ile wyrzuciłeś sukcesów.*
---
Źródło: Księga Bestii, sekcja Kotowate.
