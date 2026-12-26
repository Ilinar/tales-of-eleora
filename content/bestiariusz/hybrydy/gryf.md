---
# Bestia z Księgi Bestii (sekcja Hybrydy).
typ: bestia
nazwa: Gryf
img: icons/svg/angel.svg
typBestii: Hybryda
wystepowanie: Leoria, Khar, Turia
trudnosc: 10
atrybuty:
  sila: 4
  zrecznosc: 8
  krzepa: 7
  wola: 3
  intelekt: 3
  intuicja: 3
akcje: 3
reakcje: 2
# Blok w podręczniku nie podaje Pancerza, choć bestia ma Grubą Skórę (+2 Pancerza z cechy).
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 12
  obrazenia: 4
  obrona: 11
  ruch: 7
  zycie: 49
  poziomUmiejetnosci: 3
cechy:
  - nazwa: Duży
    rodzaj: bojowa
    img: icons/svg/upgrade.svg
    opis: |-
      Zasięg posiadacza tej cechy wynosi 2 pola. Posiadacz tej cechy ma dostęp do Reakcji Bojowej Zamach. Posiadacz tej cechy może wyrwać się z Unieruchomienia, jeśli w teście Biegania przebije poziom Unieruchomienia.

      *W Foundry: Zamach jest osobną Akcją Dodatkową Gryfa. Rozmiar żetonu, zasięg i wyrwanie się z Unieruchomienia rozstrzyga MG.*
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
  - nazwa: Wielkie Skrzydła
    rodzaj: bojowa
    img: icons/svg/angel.svg
    opis: |-
      Atak przerywa Lot. Postać musi wykonać akcję Wzbicie przed rozpoczęciem Lotu. Postać może wykonać akcję Zasłona Skrzydłami.

      *W Foundry: po ataku odznacz na karcie pole „w locie” przy cesze Lot.*
  - nazwa: Atak Dziobem
    rodzaj: akcja
    kosztAkcji: akcja Ataku
    img: icons/svg/thrust.svg
    opis: |-
      **Akcja Ataku.** Ten atak jest traktowany jak Broń Kolna – omija 1 punkt Pancerza.

      *W Foundry: przycisk otwiera okno ataku z zaznaczoną pozycją „Atak Dziobem” (przebicie 1 punktu Pancerza). W zwykłym ataku tej pozycji nie ma.*
    efekty:
      - bron: penetracja
        wartosc: 1
        zawsze: false
  - nazwa: Atak Pazurami
    rodzaj: akcja
    kosztAkcji: akcja Ataku
    img: icons/weapons/fist/claw-cloth-brown.webp
    opis: |-
      **Akcja Ataku.** Ten atak jest traktowany jak Broń Sieczna – jeśli zada przeciwnikowi co najmniej 4 punkty obrażeń, wywołuje Krwawienie.

      *W Foundry: przycisk otwiera okno ataku z zaznaczoną pozycją „Atak Pazurami”. Przy co najmniej 4 obrażeniach karta ataku pokaże przycisk „Nałóż” z Krwawieniem. W zwykłym ataku tej pozycji nie ma.*
    efekty:
      - stan: krwawienie
        prog: 4
        zawsze: false
  - nazwa: Wzbicie
    rodzaj: akcja
    kosztAkcji: akcja Ruchu
    img: icons/svg/blind.svg
    skrypt: atakObszarowyZAkcji
    opis: |-
      **Akcja Ruchu.** Wykonujesz Atak Obszarowy na wszystkie pola w zasięgu ataku – za każde 3 sukcesy w tym teście zwiększasz obszar ataku o 1 metr. Wszyscy trafieni Atakiem są Oślepieni do końca Rundy. Za każde przebicie Wymuś Ruch o 1 metr w kierunku przeciwnym od ciebie. Po wykonaniu tej akcji jesteś w Locie.

      *W Foundry: przycisk otwiera okno ataku, które zużywa tę jedną Akcję. Wskaż wszystkich w obszarze ataku przed otwarciem okna. Każdy wskazany ma na karcie ataku przycisk „Odskok”. Po trafieniu karta ataku ma przy każdym trafionym przycisk „Nałóż” z Oślepieniem do początku następnej tury Gryfa. Obszar i Wymuszony Ruch rozlicza MG. Potem zaznacz pole „w locie” przy cesze Lot.*
    czasowy:
      nazwa: Wzbicie
      tury: 1
      koniec: nastepnaTuraUzywajacego
      stany:
        - stan: oslepienie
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
  - nazwa: Zasłona Skrzydłami
    rodzaj: akcja
    kosztAkcji: akcja Zasłony
    img: icons/svg/shield.svg
    opis: |-
      **Akcja Zasłony.** Ta zasłona pozwala ci dodać swoją Siłę do Obrony do końca Rundy.

      *W Foundry: do końca rundy zaznaczaj w oknie obrony „Zasłona Skrzydłami” (kości równe Sile).*
    efekty:
      - pula: obrona
        naPoziom: sila
        zawsze: false
  - nazwa: Rozpraszający Krzyk
    rodzaj: akcja
    kosztAkcji: akcja Okrzyku
    img: icons/magic/sonic/scream-wail-shout-teal.webp
    skrypt: okrzykBestii
    opis: |-
      **Akcja Okrzyku.** Wykonaj test sporny Ataku przeciw Hartowi każdego przeciwnika w zasięgu Okrzyku – przegrani są Rozproszeni. Za każde 3 sukcesy zasięg Okrzyku rośnie o 1 metr.

      *W Foundry: wskaż wszystkich przeciwników w zasięgu i kliknij przycisk. Otworzy się okno testu z tyloma kośćmi, ile Gryf ma Ataku, a rzut zużywa Akcję. Każdy wskazany odpowiada Hartem z karty w czacie, a „Nałóż” daje Rozproszenie tym, którzy przegrali. „Zaliczenia” na karcie mówią, o ile metrów rośnie zasięg (zwykle 3 m). Czy ktoś jeszcze jest w większym zasięgu, sprawdza MG. Rozproszony przy następnym ataku na niego broni się jak Zaskoczony (bez Uniku i Parowania), a znacznik znika, gdy odpowie na ten atak. Jak każdy stan z okrzyku znika też najpóźniej na początku następnej tury Gryfa.*
    czasowy:
      nazwa: Rozpraszający Krzyk
      tury: 1
      koniec: nastepnaTuraUzywajacego
      stany:
        - stan: rozproszenie
  - nazwa: Zamach
    rodzaj: akcja
    kosztAkcji: reakcja
    img: icons/svg/sword.svg
    opis: |-
      **Reakcja.** Przygotowujesz szeroki atak, który obejmie dodatkowe pole znajdujące się w zasięgu broni i sąsiadującym z pierwszym atakowanym polem.

      *W Foundry: przycisk zużywa Reakcję i przygotowuje Zamach: następny atak obejmie 2 cele.*
  - nazwa: Unieruchomienie
    rodzaj: akcja
    kosztAkcji: reakcja
    img: icons/svg/trap.svg
    opis: |-
      **Reakcja.** Przygotowujesz się do schwytania wroga – następny Atak w tej turze spowoduje Unieruchomienie. Siłą Unieruchomienia są twoje Przebicia.

      *W Foundry: przycisk zużywa Reakcję i pokazuje opis z przyciskiem „Nałóż” z Unieruchomieniem; po trafieniu wpisz przy nim liczbę Przebić (poziom Unieruchomienia, najwyżej 3).*
    czasowy:
      nazwa: Unieruchomienie
      tury: 0
      stany:
        - stan: unieruchomienie
          rosnie: true
          silaUnieruchomienia: przebicia
---
Źródło: Księga Bestii, sekcja Hybrydy.
