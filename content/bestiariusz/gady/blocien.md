---
# Bestia z Księgi Bestii (sekcja Gady).
typ: bestia
nazwa: Błocień
img: icons/svg/poison.svg
typBestii: Żmija
wystepowanie: Mazar, Międzyrzecze, Bagienne tereny Turii i Leorii
trudnosc: 2
atrybuty:
  sila: 1
  zrecznosc: 3
  krzepa: 2
  wola: 1
  intelekt: 1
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
  poziomUmiejetnosci: 1
cechy:
  - nazwa: Jad Błotny
    rodzaj: bojowa
    img: icons/svg/daze.svg
    opis: |-
      Jad Błocienia otępia przeciwnika – gdy Błocień trafi przeciwnika, zostaje on Oszołomiony do początku twojej następnej tury.

      *W Foundry: po trafieniu karta ataku ma przycisk „Nałóż: Oszołomienie”. Stan zostaje, dopóki ktoś go nie zdejmie, więc na początku następnej tury Błocienia zdejmuje go MG.*
    efekty:
      - stan: oszolomienie
  - nazwa: Kamuflaż
    rodzaj: bojowa
    img: icons/svg/mystery-man.svg
    opis: |-
      Ta cecha zwiększa umiejętność Ukrywania posiadacza o 2.

      *W Foundry: +2 kości do testów Ukrywania liczą się same.*
    efekty:
      - pula: ukrywanie
        wartosc: 2
---
Źródło: Księga Bestii, sekcja Gady.
