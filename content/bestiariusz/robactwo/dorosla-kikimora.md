---
# Bestia z Księgi Bestii (sekcja Robactwo).
typ: bestia
nazwa: Dorosła Kikimora
img: icons/commodities/gems/gem-amber-insect-orange.webp
typBestii: Robactwo
wystepowanie: ""
trudnosc: 4
atrybuty:
  sila: 3
  zrecznosc: 5
  krzepa: 5
  wola: 1
  intelekt: 3
  intuicja: 3
akcje: 2
reakcje: 2
# Blok w podręczniku nie podaje Pancerza, choć bestia ma Chitynę (+1 Pancerza z cechy).
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 8
  # obrazenia: 2 – tyle podaje podręcznik, a z Siły 3 wychodzi 3.
  # Kontrola pominięta do odpowiedzi autora: docs/PYTANIA-DO-AUTORA.md, „Księga Bestii”, Dorosła Kikimora.
  obrona: 8
  ruch: 5
  zycie: 25
  poziomUmiejetnosci: 3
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
  - nazwa: Duży
    rodzaj: bojowa
    img: icons/svg/upgrade.svg
    opis: |-
      Zajmuje 2 pola, ma zasięg 2 pól – może wykonać reakcje bojową Zamachu. Posiadacz tej cechy może wyrwać się z Unieruchomienia, jeśli w teście Biegania przebije poziom Unieruchomienia.

      *W Foundry: przycisk przy nazwie „Zamach” (reakcja): następny atak obejmuje kilka celów. Rozmiar żetonu, zasięg i wyrwanie się z Unieruchomienia rozstrzyga MG.*
    efekty:
      - reakcja: Zamach
        opis: "Następny atak obejmie dodatkowe pole w zasięgu, sąsiadujące z pierwszym atakowanym polem."
  - nazwa: Oplątanie
    rodzaj: bojowa
    img: icons/svg/net.svg
    opis: |-
      Otrzymujesz premię 2 kostek do puli Ataku przeciw Schwytanym przeciwnikom.

      *W Foundry: okno ataku samo zaznacza premię, gdy cel jest Unieruchomiony (tak system rozpoznaje Schwytanego).*
    efekty:
      - pula: atak
        wartosc: 2
        zawsze: false
        gdy: celUnieruchomiony
  - nazwa: Szał Roju
    rodzaj: bojowa
    img: icons/svg/explosion.svg
    warunek: sama na polu bitwy
    opis: |-
      Otrzymujesz premię 2 kostek Obrony i wpadasz w Szał jeśli zostajesz sam na polu bitwy.

      *W Foundry: gdy Kikimora zostanie sama, zaznacz na karcie pole „sama na polu bitwy” (okno obrony samo doliczy 2 kości) i nałóż jej stan Szał.*
    efekty:
      - pula: obrona
        wartosc: 2
        zawsze: false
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
  - nazwa: Wszechstronne Poruszanie
    rodzaj: bojowa
    img: icons/creatures/abilities/paw-print-orange.webp
    opis: |-
      Możesz poruszać się po wszystkich powierzchniach – również po sufitach i ścianach.

      *W Foundry: system tego nie liczy; ruch po ścianach i sufitach rozstrzyga MG.*
  - nazwa: Unieruchomienie
    rodzaj: akcja
    kosztAkcji: akcja Ataku
    img: icons/svg/trap.svg
    skrypt: dwaSztychy
    opis: |-
      **Akcja Ataku.** Wykonaj atak dystnasowy na odległość 5 metrów – jeśli się powiedzie, zamiast zadawać obrażenia, Unieruchamiasz przeciwnika. Przebicia w tym ataku traktuj jako obrażenia ogłuszające.

      *W Foundry: przycisk otwiera okno ataku, w którym obrażenia liczą się z samych Przebić i są Ogłuszające (na karcie: Obuchowe). Po trafieniu karta w czacie ma przycisk „Nałóż” z Unieruchomieniem. Zasięg 5 metrów pilnuje MG.*
    efekty:
      - obrazenia: wszystkie
        typ: obuchowe
        zawsze: false
    czasowy:
      nazwa: Unieruchomienie
      tury: 0
      stany:
        - stan: unieruchomienie
  - nazwa: Pajęczyna
    rodzaj: akcja
    kosztAkcji: reakcja
    img: icons/svg/net.svg
    opis: |-
      **Reakcja.** Wykonaj test Siły – za każdy sukces w tym teście możesz poruszyć jednym z Unieruchomionych przez siebie przeciwników o jeden metr w wybranym przez siebie kierunku.

      *W Foundry: przycisk zużywa Reakcję i pokazuje opis; test Siły rzuć z karty, a żeton przesuwa MG.*
---
Źródło: Księga Bestii, sekcja Robactwo.
