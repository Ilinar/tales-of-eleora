---
# Bestia z Księgi Bestii (sekcja Robactwo).
typ: bestia
nazwa: Królowa Kikimor
img: icons/commodities/gems/gem-amber-insect-orange.webp
typBestii: Robactwo
wystepowanie: ""
trudnosc: 7
atrybuty:
  sila: 3
  zrecznosc: 6
  krzepa: 6
  wola: 1
  intelekt: 2
  intuicja: 6
# W bloku „Akcje: 2 Tury”: Intuicja 6 daje według tabeli Intuicji w Statystykach Bestii dwie tury w rundzie,
# każda z 2 Akcjami. Drugą turę system dodaje sam w walce (walka/druga-tura.mjs).
akcje: 2
reakcje: 2
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 9
  obrazenia: 3
  obrona: 12
  ruch: 6
  zycie: 36
  # poziomUmiejetnosci: 6 – tyle podaje podręcznik, a z Intelektu 2 wychodzi 2.
  # Kontrola pominięta do odpowiedzi autora: docs/PYTANIA-DO-AUTORA.md, „Księga Bestii”, Królowa Kikimor.
cechy:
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
      Otrzymujesz premię 2 kostek do ataku i obrony jeśli zostajesz sam na polu bitwy.

      *W Foundry: gdy Królowa zostanie sama, zaznacz na karcie pole „sama na polu bitwy”; wtedy okna ataku i obrony same doliczą po 2 kości. Bez tego pola premie są w oknach do zaznaczenia.*
    efekty:
      - pula: atak
        wartosc: 2
        zawsze: false
      - pula: obrona
        wartosc: 2
        zawsze: false
  - nazwa: Trucizna Kikimory
    rodzaj: bojowa
    img: icons/svg/poison.svg
    opis: |-
      Każdy Atak Kikimory, który zrani przeciwnika (zada co najmniej 1 punkt Obrażeń Fizycznych), zatruwa go – zadaje 2 Zatrucia.

      *W Foundry: gdy atak Królowej zada celowi co najmniej 1 Obrażenie Fizyczne, karta ataku ma przycisk „Nałóż” z trucizną: cel dostaje 2 Zatrucia. Liczą się obrażenia po Pancerzu ze wszystkich części ataku.*
    skrypt: nalozPoZranieniu
    czasowy:
      nazwa: Trucizna Kikimory
      obrazenia:
        - typ: zatrucie
          wartosc: 2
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
      **Akcja Ataku.** Wykonaj atak – jeśli się powiedzie, zamiast zadawać obrażenia, Unieruchamiasz przeciwnika. Przebicia w tym ataku traktuj jako obrażenia ogłuszające.

      *W Foundry: przycisk otwiera okno ataku, w którym obrażenia liczą się z samych Przebić i są Ogłuszające (na karcie: Obuchowe). Po trafieniu karta w czacie ma przycisk „Nałóż” z Unieruchomieniem.*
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
      **Reakcja.** Wykonaj test Siły – za każdy sukces w tym teście możesz poruszyć każdym ze Schwytanych przez siebie przeciwników o jeden metr w wybranym przez siebie kierunku.

      *W Foundry: przycisk zużywa Reakcję i pokazuje opis; test Siły rzuć z karty, a żetony przesuwa MG.*
  - nazwa: Kokon
    rodzaj: akcja
    kosztAkcji: akcja Ataku
    img: icons/svg/paralysis.svg
    opis: |-
      **Akcja Ataku.** Tego Ataku możesz użyć tylko na przeciwnika Unieruchomionego przez siebie 3 razy. Trafienie tym atakiem Paraliżuje przeciwnika – zostaje zawinięty w Kokon.

      Aby wyzwolić kogoś z Kokonu należy zniszczyć Kokon, zadając mu 10 punktów obrażeń.

      *W Foundry: przycisk otwiera okno ataku, a po trafieniu karta w czacie ma przycisk „Nałóż” z Paraliżem (trwa, dopóki ktoś go nie zdejmie). Warunek trzech Unieruchomień i wytrzymałość Kokonu pilnuje MG.*
    czasowy:
      nazwa: Kokon
      tury: 0
      stany:
        - stan: paraliz
---
W Foundry: blok w podręczniku podaje „Akcje: 2 Tury”. Bestia z Intuicją 6 ma według Statystyk Bestii dwie tury w rundzie, a druga zaczyna się z Inicjatywą o 10 mniejszą niż pierwsza. Gdy dodasz Królową do walki, w kolejności pojawia się też jej druga tura. Inicjatywę rzucasz raz, a druga tura dostaje wynik o 10 mniejszy. Na początku każdej tury Królowa odzyskuje 2 Akcje i 2 Reakcje.

Źródło: Księga Bestii, sekcja Robactwo.
