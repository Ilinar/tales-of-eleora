---
# Bestia z Księgi Bestii (sekcja Hybrydy).
typ: bestia
nazwa: Czart
img: icons/commodities/bones/horn-curved-brown.webp
typBestii: Hybrydy
wystepowanie: ""
trudnosc: 9
atrybuty:
  sila: 5
  zrecznosc: 3
  krzepa: 6
  intelekt: 2
  intuicja: 2
akcje: 2
reakcje: 1
# Blok w podręczniku nie podaje Pancerza, choć bestia ma Grubą Skórę (+2 Pancerza z cechy).
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 8
  obrazenia: 5
  obrona: 5
  ruch: 6
  zycie: 36
  poziomUmiejetnosci: 2
cechy:
  - nazwa: Gruba Skóra
    rodzaj: bojowa
    img: icons/svg/shield.svg
    warunek: Obrona z Grubej Skóry
    opis: |-
      Ta Cecha zwiększa Obronę i Pancerz posiadacza o 2, posiadacz tej cechy jest traktowany jakby posiadał pancerz.

      *W Foundry: +2 do Pancerza liczy się samo. Obrona w bloku bestii nie zawiera tej premii, więc +2 do Obrony działa dopiero po zaznaczeniu „Obrona z Grubej Skóry” przy cesze na karcie bestii. To, że bestia jest traktowana jak postać w pancerzu, uwzględnia MG.*
    efekty:
      - statystyka: pancerz
        wartosc: 2
      - statystyka: obrona
        wartosc: 2
        zawsze: false
  - nazwa: Rozszarpanie
    rodzaj: bojowa
    img: icons/creatures/abilities/fang-tooth-blood-red.webp
    opis: |-
      Ataki Czarta trafiające co najmniej z 2 przebiciami powodują Krwawienie.

      *W Foundry: po każdym trafieniu karta ataku ma przycisk „Nałóż” z Krwawieniem; kliknij go tylko przy co najmniej 2 przebiciach.*
    efekty:
      - stan: krwawienie
  - nazwa: Przerażający Skowyt
    rodzaj: akcja
    kosztAkcji: akcja specjalna
    img: icons/magic/sonic/scream-wail-shout-teal.webp
    opis: |-
      **Akcja specjalna.** Czart wydobywa z siebie przerażający skowyt – każdy, kto nie zda testu podwojonej Woli o trudności 2, zostaje Przerażony.

      *W Foundry: przycisk zużywa Akcję i pokazuje opis z przyciskiem „Nałóż” z Przerażeniem (trwa, dopóki ktoś go nie zdejmie); kliknij go dla tych, którzy nie zdali testu Woli.*
    czasowy:
      nazwa: Przerażający Skowyt
      tury: 0
      stany:
        - stan: przerazenie
  - nazwa: Bycza Szarża
    rodzaj: akcja
    kosztAkcji: reakcja
    img: icons/commodities/bones/horn-curved-brown.webp
    skrypt: atakZAkcji
    opis: |-
      **Reakcja.** Tej reakcji możesz użyć tylko, jeśli poruszyłeś się o 4 metry w linii prostej. Wykonaj Atak – jeśli się powiedzie, przeciwnik zostaje Powalony, a przebicia zostaną potraktowane jako obrażenia.

      *W Foundry: przycisk otwiera okno ataku, które zużywa Reakcję, a nie Akcję; to nie jest Atak Okazyjny. Po trafieniu karta ataku ma przycisk „Nałóż” z Powaleniem. Czy bestia przebyła 4 metry w linii prostej, sprawdzasz sam.*
    czasowy:
      nazwa: Bycza Szarża
      tury: 0
      stany:
        - stan: powalenie
  - nazwa: Odrzucenie
    rodzaj: akcja
    kosztAkcji: reakcja
    img: icons/skills/melee/unarmed-punch-fist-yellow-red.webp
    opis: |-
      **Reakcja.** Tej reakcji możesz użyć tylko, jeśli trafiłeś przeciwnika. Wykonaj test Siły – możesz przemieścić trafionego przeciwnika o jeden metr w dowolnym kierunku za każdy sukces w tym teście.

      Jeśli z jakiegoś powodu postać nie może wykonać całości ruchu, otrzymuje jeden punkt Obrażeń Ogłuszających za każdy metr brakujący do wykonania całości ruchu. Jeśli na trasie jej ruchu znajduje się inna żywa istota, obrażenia podziel po równo między obie postacie (w przypadku liczb nieparzystych zaokrąglaj w górę)

      *W Foundry: przycisk zużywa Reakcję i pokazuje opis; test Siły rzuć z karty, a żeton i obrażenia za brakujące metry rozlicza MG.*
---
Źródło: Księga Bestii, sekcja Hybrydy.
