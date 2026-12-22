---
# Bestia z Księgi Bestii (sekcja Gady).
typ: bestia
nazwa: Żmija Mleczna
img: icons/svg/poison.svg
typBestii: Gady
wystepowanie: ""
trudnosc: 3
atrybuty:
  sila: 1
  zrecznosc: 3
  krzepa: 3
  wola: 1
  intelekt: 1
  intuicja: 2
akcje: 2
reakcje: 1
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 4
  obrazenia: 1
  obrona: 5
  ruch: 3
  zycie: 9
  poziomUmiejetnosci: 1
cechy:
  - nazwa: Mleczny Jad
    rodzaj: bojowa
    img: icons/svg/poison.svg
    opis: |-
      Żmije Mleczne posiadają bardzo potężny Jad, który wstrzykują w ofiarę przy każdym trafieniu. Trafiony Przeciwnik otrzymuje 3 Obrażenia Fizyczne.

      *W Foundry: system dolicza 3 obrażenia do każdego trafienia ataku żmii, więc Pancerz celu odejmuje się od sumy obrażeń ugryzienia i jadu.*
    efekty:
      - bron: obrazenia
        wartosc: 3
  - nazwa: Kamuflaż
    rodzaj: bojowa
    img: icons/svg/mystery-man.svg
    opis: |-
      Ta cecha zwiększa umiejętność Ukrywania posiadacza o 2.

      *W Foundry: +2 kości do testów Ukrywania liczą się same.*
    efekty:
      - pula: ukrywanie
        wartosc: 2
  - nazwa: Oplątanie
    rodzaj: akcja
    kosztAkcji: reakcja
    img: icons/svg/net.svg
    opis: |-
      **Reakcja.** Tę reakcję możesz wykonać jedynie po trafieniu atakiem – trafiony przez ciebie przeciwnik zostaje Unieruchomiony. Wykonanie jakiegokolwiek Ruchu przerywa Oplątanie i przeciwnik przestaje być Unieruchomiony.

      *W Foundry: przycisk zużywa Reakcję, a karta w czacie ma przycisk „Nałóż”: zaznaczony przeciwnik dostaje stan Unieruchomienie i ma go, dopóki ktoś go nie zdejmie. Czy atak trafił i czy bestia się ruszyła, pilnuje MG.*
    czasowy:
      nazwa: Oplątanie
      tury: 0
      stany:
        - stan: unieruchomienie
  - nazwa: Ugryzienie
    rodzaj: akcja
    kosztAkcji: akcja
    img: icons/creatures/abilities/fangs-teeth-bite.webp
    opis: |-
      **Akcja.** Tej akcji możesz użyć tylko, jeśli oplatasz przeciwnika. Wykonując ją, zadajesz 1 punkt Obrażeń Fizycznych Unieruchomionemu przez ciebie Przeciwnikowi.

      *W Foundry: przycisk zużywa Akcję i pokazuje opis w czacie, a 1 Obrażenie Fizyczne wpisuje MG.*
---
Żmije Mleczne to niewielkie, acz śmiertelnie niebezpieczne gady. Swoją nazwę zawdzięczają mlecznobiałej skórze. Niezaatakowane nie atakują ludzi. Żmije Mleczne żyją w wilgotnych miejscach – najwięcej można ich spotkać na Bagnach Mazaru i w Dolinie Łez

Źródło: Księga Bestii, sekcja Gady.
