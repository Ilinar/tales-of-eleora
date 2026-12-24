---
# Bestia z Księgi Bestii (sekcja Robactwo).
typ: bestia
nazwa: Kikimora
img: icons/commodities/gems/gem-amber-insect-orange.webp
typBestii: Robactwo
wystepowanie: ""
trudnosc: 4
atrybuty:
  sila: 2
  zrecznosc: 5
  krzepa: 3
  wola: 1
  intelekt: 1
  intuicja: 2
akcje: 2
reakcje: 1
# Blok w podręczniku nie podaje Pancerza, choć bestia ma Chitynę (+1 Pancerza z cechy).
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 7
  obrazenia: 2
  obrona: 7
  ruch: 3
  zycie: 9
  poziomUmiejetnosci: 1
cechy:
  - nazwa: Chityna
    rodzaj: bojowa
    img: icons/svg/shield.svg
    opis: |-
      Pancerz + 1

      *W Foundry: +1 do Pancerza liczy się samo.*
    efekty:
      - statystyka: pancerz
        wartosc: 1
  - nazwa: Trucizna Kikimory
    rodzaj: bojowa
    img: icons/svg/poison.svg
    opis: |-
      Każdy Atak Kikimory, który zrani przeciwnika (zada co najmniej 1 punkt Obrażeń Fizycznych), zatruwa go – zadaje 2 punkty Obrażeń Fizycznych.

      *W Foundry: gdy atak Kikimory zada celowi co najmniej 1 Obrażenie Fizyczne, karta ataku ma przycisk „Nałóż” z trucizną: cel dostaje 2 Obrażenia Fizyczne bez Pancerza i Odporności. Liczą się obrażenia po Pancerzu ze wszystkich części ataku.*
    skrypt: nalozPoZranieniu
    czasowy:
      nazwa: Trucizna Kikimory
      obrazenia:
        - typ: fizyczne
          wartosc: 2
          nieuniknione: true
  - nazwa: Szał Roju
    rodzaj: bojowa
    img: icons/svg/explosion.svg
    warunek: sama na polu bitwy
    opis: |-
      Otrzymujesz premię 2 kostek do ataku i obrony jeśli zostajesz sam na polu bitwy.

      *W Foundry: gdy Kikimora zostanie sama, zaznacz na karcie pole „sama na polu bitwy”; wtedy okna ataku i obrony same doliczą po 2 kości. Bez tego pola premie są w oknach do zaznaczenia.*
    efekty:
      - pula: atak
        wartosc: 2
        zawsze: false
      - pula: obrona
        wartosc: 2
        zawsze: false
  - nazwa: Wszechstronne Poruszanie
    rodzaj: bojowa
    img: icons/creatures/abilities/paw-print-orange.webp
    opis: |-
      Możesz poruszać się po wszystkich powierzchniach – również po sufitach i ścianach.

      *W Foundry: system tego nie liczy; ruch po ścianach i sufitach rozstrzyga MG.*
---
Źródło: Księga Bestii, sekcja Robactwo.
