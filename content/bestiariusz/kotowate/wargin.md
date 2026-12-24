---
# Bestia z Księgi Bestii (sekcja Kotowate).
typ: bestia
nazwa: Wargin
img: icons/svg/pawprint.svg
typBestii: Kotowate
wystepowanie: ""
trudnosc: 7
atrybuty:
  sila: 4
  zrecznosc: 4
  krzepa: 3
  intelekt: 3
  intuicja: 2
akcje: 2
reakcje: 1
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 8
  obrazenia: 4
  obrona: 6
  ruch: 3
  zycie: 9
  poziomUmiejetnosci: 3
cechy:
  - nazwa: Łaknienie Krwi
    rodzaj: bojowa
    img: icons/svg/blood.svg
    opis: |-
      Gdy atakujesz zranionego przeciwnika, otrzymujesz premię jednej kostki do ataku.

      *W Foundry: okno ataku samo zaznacza „Łaknienie Krwi” (+1 kość), gdy cel ma jakiekolwiek obrażenia.*
    efekty:
      - pula: atak
        wartosc: 1
        zawsze: false
        gdy: celZraniony
  - nazwa: Kamuflaż
    rodzaj: uzytkowa
    img: icons/svg/mystery-man.svg
    opis: |-
      Posiadacz tej cechy otrzymuje 4 kostki premii do testów Ukrywania.

      *W Foundry: +4 kości do testów Ukrywania liczą się same.*
    efekty:
      - pula: ukrywanie
        wartosc: 4
  - nazwa: Nocny Łowca
    rodzaj: bojowa
    img: icons/magic/perception/eye-ringed-glow-angry-small-teal.webp
    opis: |-
      Posiadacz tej cechy nie otrzymuje kar za Ciemność.

      *W Foundry: pozycja „Ciemność” w oknie ataku i w teście Percepcji nie odejmuje tej bestii kości.*
    efekty:
      - ciemnosc: bezKary
  - nazwa: Zaskakujący Skok
    rodzaj: bojowa
    skrypt: zaskakujacySkok
    img: icons/svg/terror.svg
    opis: |-
      Jeśli twój skok zakończył się na polu sąsiadującym z przeciwnikiem – twój następny atak na tego przeciwnika w tej turze będzie Atakiem z zaskoczenia.

      *W Foundry: po akcji Skoku z listy akcji pierwszy atak w tej turze na przeciwnika stojącego obok ma zaznaczony Atak z Zaskoczenia (żetony na mapie). Bez mapy nałóż przeciwnikowi stan Zaskoczenie przed atakiem i zdejmij go po ataku.*
  - nazwa: Zniknięcie
    rodzaj: bojowa
    img: icons/svg/aura.svg
    skrypt: znikniecie
    opis: |-
      Jeśli twój skok zakończył się na polu znajdującym się o 3 metry od najbliższego przeciwnika, możesz natychmiast wykonać test Ukrywania, aby zniknąć z oczu przeciwnikom.

      *W Foundry: po akcji Skoku z listy akcji pierwszy ruch żetonu w tej turze, zakończony co najmniej 3 m od najbliższego przeciwnika, daje w czacie przypomnienie o teście Ukrywania (żetony na mapie, w walce). Test wykonujesz z karty.*
  - nazwa: Skok
    rodzaj: akcja
    kosztAkcji: reakcja
    img: icons/svg/upgrade.svg
    opis: |-
      **Reakcja.** Tej reakcji możesz użyć w dowolnym momencie tury. W jej ramach wykonaj test Akrobatyki – za każdy wyrzucony sukces możesz natychmiast przemieścić się o jeden metr. W ramach skoku możesz poruszać się ponad postaciami i przeszkodami.

      *W Foundry: przycisk zużywa Reakcję i pisze w czacie. Test Akrobatyki wykonaj z karty, a żeton przesuń o tyle metrów, ile wyrzuciłeś sukcesów.*
---
Źródło: Księga Bestii, sekcja Kotowate.
