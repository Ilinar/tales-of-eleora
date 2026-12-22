---
# Bestia z Księgi Bestii (sekcja Hybrydy).
typ: bestia
nazwa: Czad
img: icons/svg/poison.svg
typBestii: Hybrydy
wystepowanie: ""
trudnosc: 7
atrybuty:
  sila: 2
  zrecznosc: 4
  krzepa: 2
  intelekt: 3
  intuicja: 2
akcje: 2
reakcje: 1
# W bloku Pancerz 2: 1 z Grubej Skóry (efekt cechy niżej), więc tu 1.
pancerz: 1
odpornosc: 0
sprawdz:
  atak: 6
  obrazenia: 2
  obrona: 6
  pancerz: 2
  ruch: 2
  zycie: 4
  poziomUmiejetnosci: 3
premie:
  - umiejetnosc: ukrywanie
    nazwa: "Mglisty Kamuflaż (we mgle)"
    wartosc: 4
cechy:
  - nazwa: Mglisty Kamuflaż
    rodzaj: bojowa
    img: icons/svg/aura.svg
    opis: |-
      Posiadacz tej cechy otrzymuje 4 kostki premii do testów Ukrywania, gdy znajduje się we mgle.

      *W Foundry: premia „Mglisty Kamuflaż (we mgle)” (+4 kości) przy teście Ukrywania, do zaznaczenia w oknie testu.*
  - nazwa: Gruba Skóra
    rodzaj: bojowa
    img: icons/svg/shield.svg
    warunek: Obrona z Grubej Skóry
    opis: |-
      Ta Cecha zwiększa Obronę i Redukcję Obrażeń posiadacza o 1, posiadacz tej cechy jest traktowany jakby posiadał pancerz.

      *W Foundry: Redukcja Obrażeń to Pancerz, więc +1 do Pancerza liczy się samo. Obrona w bloku bestii nie zawiera tej premii, więc +1 do Obrony działa dopiero po zaznaczeniu „Obrona z Grubej Skóry” przy cesze na karcie bestii. To, że bestia jest traktowana jak postać w pancerzu, uwzględnia MG.*
    efekty:
      - statystyka: pancerz
        wartosc: 1
      - statystyka: obrona
        wartosc: 1
        zawsze: false
  - nazwa: Zniknięcie we Mgle
    rodzaj: bojowa
    img: icons/svg/mystery-man.svg
    opis: |-
      Jeśli twój Skok zakończył się na polu zajętym przez Mgłę, możesz natychmiast wykonać test Ukrywania, aby zniknąć z oczu przeciwnikom.

      *W Foundry: system tego nie liczy; test Ukrywania rzuć z karty.*
  - nazwa: Jad Czada
    rodzaj: bojowa
    img: icons/svg/poison.svg
    opis: |-
      Czady posiadają Jad, który wstrzykują w ofiarę przy każdym trafieniu. Trafiony Przeciwnik otrzymuje 1 Obrażenie Fizyczne na początku 3 następnych Tur.

      *W Foundry: system tego nie liczy; MG zadaje trafionemu 1 Obrażenie Fizyczne na początku każdej z 3 jego następnych tur.*
  - nazwa: Hipnotyczny Wzrok
    rodzaj: akcja
    kosztAkcji: reakcja
    img: icons/magic/perception/eye-ringed-glow-angry-small-teal.webp
    opis: |-
      **Reakcja.** Tej reakcji możesz użyć, gdy ktoś zauważy ukrywającego się Czada – Czad wpatruje się w swą ofiarę hipnotyzując ją wzrokiem. Ofiara musi wykonać test Woli o trudności 1 – jeśli go nie zda, traktuj ją tak, jakby nie zauważyła bestii.

      *W Foundry: przycisk zużywa Reakcję i pokazuje opis; test Woli rzuca ofiara.*
  - nazwa: Skok
    rodzaj: akcja
    kosztAkcji: reakcja
    img: icons/svg/walk.svg
    opis: |-
      **Reakcja.** Tej reakcji możesz użyć w dowolnym momencie tury. W jej ramach wykonaj test Akrobatyki – za każdy wyrzucony sukces możesz natychmiast przemieścić się o jeden metr. W ramach skoku możesz poruszać się ponad postaciami i przeszkodami.

      *W Foundry: przycisk zużywa Reakcję i pisze w czacie. Test Akrobatyki wykonaj z karty, a żeton przesuń o tyle metrów, ile wyrzuciłeś sukcesów.*
---
Źródło: Księga Bestii, sekcja Hybrydy.
