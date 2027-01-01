---
# Bestia z Księgi Bestii (sekcja Odmieńce). Wzór pól z komentarzami: bestiariusz/wilk.md.
# Pancerz 2 z bloku daje cecha Gruba Łuska, dlatego pole „pancerz” ma 0. Obrona 9 z bloku nie zawiera premii z Grubej Łuski:
# +2 do Obrony działa po zaznaczeniu „Obrona z Grubej Łuski” na karcie.
typ: bestia
nazwa: Bazyliszek
img: icons/creatures/eyes/lizard-single-slit-green.webp
typBestii: Odmieńce
wystepowanie: ""
trudnosc: 10
atrybuty:
  sila: 5
  zrecznosc: 7
  krzepa: 7
  wola: 2
  intelekt: 2
  intuicja: 2
akcje: 2
reakcje: 1
pancerz: 0
odpornosc: 2
sprawdz:
  atak: 12
  obrazenia: 5
  obrona: 9
  pancerz: 2
  odpornosc: 2
  ruch: 7
  zycie: 49
  poziomUmiejetnosci: 2
cechy:
  - nazwa: Gruba Łuska
    rodzaj: bojowa
    img: icons/svg/shield.svg
    warunek: Obrona z Grubej Łuski
    opis: |-
      Ta Cecha zwiększa Obronę i Redukcję Obrażeń posiadacza o 2.

      *W Foundry: Redukcja Obrażeń to Pancerz, więc +2 do Pancerza liczy się samo. Obrona w bloku bestii nie zawiera tej premii, więc +2 do Obrony działa dopiero po zaznaczeniu „Obrona z Grubej Łuski” przy cesze na karcie bestii.*
    efekty:
      - statystyka: pancerz
        wartosc: 2
      - statystyka: obrona
        wartosc: 2
        zawsze: false
  - nazwa: Bagienny
    rodzaj: bojowa
    img: icons/svg/walk.svg
    opis: |-
      Posiadacz tej cechy nie otrzymuje kar wynikających z poruszania się po Trudnym Terenie związanym z wodą i bagnem, a także może ukrywać się na takim terenie bez odpowiedniej zasłony.

      *W Foundry: system tego nie liczy; ruch po bagnie i ukrywanie bez zasłony rozstrzyga MG.*
  - nazwa: Jad Bazyliszka
    rodzaj: bojowa
    img: icons/svg/poison.svg
    opis: |-
      Każdy atak, który zada choć 1 punkt obrażeń, nakłada jad Bazyliszka – trafiony otrzymuje 1 punkt Zmęczenia.

      *W Foundry: po trafieniu, które zadało choć 1 obrażenie, karta ataku ma przycisk „Nałóż: Zmęczenie” (1 poziom).*
    efekty:
      - stan: zmeczenie
        wartosc: 1
        prog: 1
  - nazwa: Paraliżujący Ryk
    rodzaj: akcja
    kosztAkcji: akcja Ataku
    img: icons/svg/paralysis.svg
    opis: |-
      **Akcja Ataku.** Wykonaj Atak przeciwko Odporności przeciwników w obszarze stożka o długości 5 metrów. Każdy trafiony przeciwnik zostaje Sparaliżowany – jedyną reakcją, którą może wykonać, jest reakcja Wyzwolenia. Przebicia w tym ataku potraktuj jako Trudność Wyzwolenia.

      *W Foundry: przycisk otwiera okno ataku. Kto stoi w stożku i czy atak idzie przeciw Odporności zamiast zwykłej obrony, rozstrzyga MG. Trafionych zaznacz i kliknij w czacie „Nałóż”: dostają Paraliż, który zdejmuje się z karty po udanym Wyzwoleniu (Trudność równa przebiciom). Wyzwolenie przy Paraliżu nie zużywa Reakcji z licznika.*
    czasowy:
      nazwa: Paraliżujący Ryk
      tury: 0
      stany:
        - stan: paraliz
  - nazwa: Stożek Jadu
    rodzaj: akcja
    kosztAkcji: akcja Ataku
    img: icons/svg/hazard.svg
    skrypt: stozekJadu
    opis: |-
      **Akcja Ataku.** Bazyliszek wypluwa jad w stożku o długości 3 metrów. Trafieni przeciwnicy otrzymują 2 punkty obrażeń.

      *W Foundry: przycisk otwiera okno ataku, które przyjmuje kilka celów. Wskaż pierwszy cel, a okno wypisze postacie w stożku 3 m w jego stronę, których nie wskazałeś, i ostrzeże o celach poza stożkiem (żetony na mapie). Przycisk „Zadaj obrażenia” liczy 2 obrażenia zamiast obrażeń bestii, z typem jej zwykłego ataku, bo strona zasad nie podaje typu.*
  - nazwa: Zamaszysty Atak
    rodzaj: akcja
    kosztAkcji: akcja Ataku
    img: icons/creatures/abilities/fangs-teeth-bite.webp
    skrypt: zamaszystyAtakBestii
    opis: |-
      **Akcja Ataku.** Bestia wykonuje zamaszysty atak, trafiając 3 sąsiadujące pola. Ten Atak zadaje Obrażenia Ogłuszające.

      *W Foundry: przycisk otwiera okno ataku na najwyżej 3 cele, bez kary do obrażeń, a obrażenia są Ogłuszające (na karcie: Obuchowe). Gdy żetony stoją na mapie, okno ataku ostrzega, jeśli któryś cel nie stoi obok bestii albo obok innego celu; ataku nie blokuje.*
    efekty:
      - obrazenia: wszystkie
        typ: obuchowe
        zawsze: false
---
Źródło: Księga Bestii, sekcja Odmieńce.
