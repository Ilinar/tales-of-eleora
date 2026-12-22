---
# Bestia z Księgi Bestii (sekcja Kotowate).
typ: bestia
nazwa: Ryś
img: icons/svg/pawprint.svg
typBestii: Kotowate
wystepowanie: ""
trudnosc: 3
atrybuty:
  sila: 2
  zrecznosc: 3
  krzepa: 3
  intelekt: 2
  intuicja: 2
akcje: 2
reakcje: 1
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 5
  obrazenia: 2
  obrona: 5
  ruch: 3
  zycie: 9
  poziomUmiejetnosci: 2
premie:
  - umiejetnosc: ukrywanie
    nazwa: "Ciche zabójstwo (po zabiciu z zaskoczenia)"
    wartosc: -2
cechy:
  - nazwa: Zaskoczenie
    rodzaj: bojowa
    img: icons/svg/terror.svg
    opis: |-
      Gdy atakujesz zaskoczonego przeciwnika, otrzymujesz 2 kości premii do Ataku.

      *W Foundry: okno ataku samo zaznacza „Zaskoczenie” (+2 kości), gdy cel ma stan Zaskoczenie.*
    efekty:
      - pula: atak
        wartosc: 2
        zawsze: false
        gdy: celZaskoczony
  - nazwa: Ciche zabójstwo
    rodzaj: bojowa
    img: icons/weapons/daggers/dagger-black.webp
    opis: |-
      Jeśli twój atak z zaskoczenia zabił ofiarę, możesz znowu się ukryć – wykonaj test Ukrywania z karą 2 kostek.

      *W Foundry: kara „Ciche zabójstwo (po zabiciu z zaskoczenia)” (−2 kości) przy teście Ukrywania, do zaznaczenia w oknie testu.*
  - nazwa: Skok
    rodzaj: akcja
    kosztAkcji: reakcja
    img: icons/svg/upgrade.svg
    opis: |-
      **Reakcja.** Tej reakcji możesz użyć w dowolnym momencie tury. W jej ramach wykonaj test Akrobatyki – za każdy wyrzucony sukces możesz natychmiast przemieścić się o jeden metr. W ramach skoku możesz poruszać się ponad postaciami i przeszkodami.

      *W Foundry: przycisk zużywa Reakcję i pisze w czacie. Test Akrobatyki wykonaj z karty, a żeton przesuń o tyle metrów, ile wyrzuciłeś sukcesów.*
---
Źródło: Księga Bestii, sekcja Kotowate.
