---
# Bestia z Księgi Bestii (sekcja Ptaki). Wzór pól z komentarzami: bestiariusz/wilk.md.
# Pancerz i Odporność 2 z bloku daje cecha Stalowe Pióra, dlatego pola „pancerz” i „odpornosc” mają 0.
typ: bestia
nazwa: Strzyga
img: icons/creatures/birds/raptor-owl-flying-moon.webp
typBestii: Sowa
wystepowanie: Khar, Lubor, Turia – tam, gdzie znajdują się większe niezamieszkane przez ludzi tereny.
trudnosc: 10
atrybuty:
  sila: 6
  zrecznosc: 2
  krzepa: 6
  wola: 2
  intelekt: 2
  intuicja: 2
akcje: 2
reakcje: 1
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 8
  obrazenia: 6
  obrona: 4
  pancerz: 2
  odpornosc: 2
  ruch: 6
  zycie: 36
  poziomUmiejetnosci: 2
premie:
  - umiejetnosc: ukrywanie
    nazwa: "Skrycie w Nocy (w nocy)"
    wartosc: 3
cechy:
  - nazwa: Wielki
    rodzaj: bojowa
    img: icons/svg/upgrade.svg
    opis: |-
      Wielkie postacie, poruszając się, wymuszają ruch na mniejszych postaciach, które je Unieruchamiają. Każde Wymuszone Poruszanie unieruchamiającego powoduje Wyzwolenie.

      *W Foundry: przesunięcie unieruchamiającego i Wyzwolenie rozgrywa MG na mapie; system tego nie liczy.*
  - nazwa: Ciężki
    rodzaj: bojowa
    img: icons/svg/downgrade.svg
    opis: |-
      Postacie latające posiadające tę cechę muszą wykonać akcję Poderwania, aby rozpocząć lot.

      *W Foundry: Poderwanie to Akcja Dodatkowa „Podmuch” na karcie bestii; dopiero w następnej turze zaznacz przy Locie „w locie”.*
  - nazwa: Stalowe Pióra
    rodzaj: bojowa
    img: icons/equipment/chest/breastplate-banded-blue.webp
    opis: |-
      Ta Cecha zwiększa Pancerz i Odporność posiadacza o 2.

      *W Foundry: +2 do Pancerza i +2 do Odporności liczą się same.*
    efekty:
      - statystyka: pancerz
        wartosc: 2
      - statystyka: odpornosc
        wartosc: 2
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
  - nazwa: Nocny Łowca
    rodzaj: bojowa
    img: icons/magic/perception/eye-ringed-glow-angry-small-teal.webp
    opis: |-
      Posiadacz tej cechy nie otrzymuje kar za Ciemność.

      *W Foundry: pozycja „Ciemność” w oknie ataku i w teście Percepcji nie odejmuje tej bestii kości.*
    efekty:
      - ciemnosc: bezKary
  - nazwa: Skrycie w Nocy
    rodzaj: bojowa
    img: icons/svg/aura.svg
    opis: |-
      Ta cecha zwiększa umiejętność Ukrywania posiadacza o 3 w nocy.

      *W Foundry: premia „Skrycie w Nocy (w nocy)” (+3 kości) przy teście Ukrywania, do zaznaczenia w oknie testu.*
  - nazwa: Trzecie Oko
    rodzaj: bojowa
    img: icons/svg/daze.svg
    opis: |-
      Każdy, kto cię atakuje, musi wykonać test Hartu o trudności 2 lub traci akcję. Aby uniknąć tego efektu, przeciwnik musi wykonać co najmniej jedną akcję Celowania.

      *W Foundry: gdy atakujący nie ma Celowania na Strzydze, karta ataku daje mu przycisk testu Hartu o Trudności 2; jeśli go nie zda, system odejmuje mu Akcję. Po teście przycisk znika.*
    skrypt: trzecieOko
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
  - nazwa: Podmuch
    rodzaj: akcja
    kosztAkcji: akcja Poderwania
    img: icons/svg/thrust.svg
    opis: |-
      **Akcja Poderwania.** Poderwanie – po użyciu tej akcji możesz rozpocząć lot w następnej turze. Wykonaj test Ataku – za każde przebicie odrzuć o 1 metr każdego w obszarze ataku.

      *W Foundry: przycisk odejmuje Akcję. Test Ataku rzuć przyciskiem ataku na karcie bestii; ten rzut odejmie drugą Akcję, więc ją przywróć, a odrzucenie o tyle metrów, ile przebić, rozgrywa MG na mapie. Wielkości obszaru strona zasad nie podaje.*
---
Źródło: Księga Bestii, sekcja Ptaki.
