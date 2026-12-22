---
# Bestia z Księgi Bestii (sekcja Robactwo).
typ: bestia
nazwa: Utopiec
img: icons/commodities/gems/gem-amber-insect-orange.webp
typBestii: Robactwo
wystepowanie: ""
trudnosc: 5
atrybuty:
  sila: 3
  zrecznosc: 4
  krzepa: 4
  intelekt: 3
  intuicja: 2
akcje: 2
reakcje: 1
# W bloku Pancerz 3: to premia z Chitynowego Pancerza (efekt cechy niżej), więc tu 0.
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 7
  obrazenia: 3
  # obrona: 4 – tyle podaje podręcznik, a ze Zręczności 4 i Intuicji 2 wychodzi 6 (po zaznaczeniu „Obrona z Chitynowego Pancerza” 9).
  # Kontrola pominięta do odpowiedzi autora: docs/PYTANIA-DO-AUTORA.md, „Księga Bestii”, Utopiec.
  pancerz: 3
  ruch: 4
  zycie: 16
  poziomUmiejetnosci: 3
cechy:
  - nazwa: Chitynowy Pancerz
    rodzaj: bojowa
    img: icons/svg/shield.svg
    warunek: Obrona z Chitynowego Pancerza
    opis: |-
      Ta Cecha zwiększa Obronę i Redukcję Obrażeń posiadacza o 3.

      *W Foundry: Redukcja Obrażeń to Pancerz, więc +3 do Pancerza liczy się samo. Obrona w bloku bestii nie zawiera tej premii, więc +3 do Obrony działa dopiero po zaznaczeniu „Obrona z Chitynowego Pancerza” przy cesze na karcie bestii.*
    efekty:
      - statystyka: pancerz
        wartosc: 3
      - statystyka: obrona
        wartosc: 3
        zawsze: false
  - nazwa: Wodno-Lądowy
    rodzaj: bojowa
    img: icons/svg/walk.svg
    warunek: na lądzie
    opis: |-
      Posiadacz tej cechy może poruszać się po lądzie, lecz jego ruch jest zmniejszony o 2 metry.

      *W Foundry: gdy Utopiec jest na lądzie, zaznacz na karcie pole „na lądzie”, a Ruch spadnie o 2.*
    efekty:
      - statystyka: ruch
        wartosc: -2
        zawsze: false
  - nazwa: Chwyt
    rodzaj: akcja
    kosztAkcji: reakcja
    img: icons/svg/trap.svg
    opis: |-
      **Reakcja.** Po trafieniu atakiem, Utopiec może zacisnąć swe kleszcze na przeciwniku. Schwycony przeciwnik zostaje Unieruchomiony.

      *W Foundry: przycisk zużywa Reakcję, a karta w czacie ma przycisk „Nałóż” z Unieruchomieniem dla zaznaczonego celu (trwa, dopóki ktoś go nie zdejmie).*
    czasowy:
      nazwa: Chwyt Utopca
      tury: 0
      stany:
        - stan: unieruchomienie
  - nazwa: Wciągnięcie
    rodzaj: akcja
    kosztAkcji: akcja Ruchu
    img: icons/svg/walk.svg
    opis: |-
      **Akcja Ruchu.** Gdy Utopiec schwyta przeciwnika dwoma szczypcami (dwa razy uda mu się wykonać reakcję Chwyt na jednej postaci), może zacząć wciągać ofiarę do wody. Wykonaj test sporny Siły – za każde przebicie w tym teście Utopiec może przesunąć siebie i swoją ofiarę o 1 metr w wybranym kierunku.

      *W Foundry: przycisk zużywa Akcję i pokazuje opis; test sporny Siły i przesunięcie żetonów robi MG.*
---
Te na pierwszy rzut oka niepozorne stworzenia przypominające ogromne raki mogą być śmiertelnie niebezpieczne dla nieuważnych rybaków i kąpiącej się na brzegach rzek i jezior młodzieży.

Utopce to Odmieńcy przypominający inne żyjące w wodzie stawonogi, lecz znacznie od nich więksi – dorastają nawet do 2 metrów, choć przeciętny osobnik mierzy nieco ponad metr od pokrytej chitynową skorupą głowy do końca opancerzonego ogona. Dzięki nienaturalnie wielkim szczypcom – kleszczom, których potężny uścisk może przeciąć skórę, a w skrajnych przypadkach mięśnie i kości, są niezwykle niebezpieczne.

Utopce żyją na terenie całej Panleorii, gnieżdżąc się na błotnistych brzegach rzek i jezior, a czasem nawet w kanałach wielkich miast. Ulubioną strategią polowania Utopców jest pochwycenie kleszczami niczego niespodziewającej się ofiary – pijącego wodę zwierzęcia czy człowieka wędrującego wzdłuż brzegu – i wciągnięcie jej do wody. Unieruchomiona ofiara po kilku minutach tonie, a Utopiec spokojnie ją pożera – stąd też nazwa stworzenia.

Źródło: Księga Bestii, sekcja Robactwo.
