---
# Bestia z Księgi Bestii (sekcja Gady).
typ: bestia
nazwa: Czerenica
img: icons/svg/poison.svg
typBestii: Gady
wystepowanie: ""
trudnosc: 4
atrybuty:
  sila: 2
  zrecznosc: 4
  krzepa: 3
  wola: 1
  intelekt: 1
  intuicja: 2
akcje: 2
reakcje: 1
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 6
  obrazenia: 2
  obrona: 6
  ruch: 3
  zycie: 9
  poziomUmiejetnosci: 1
cechy:
  - nazwa: Nocny Jad
    rodzaj: bojowa
    img: icons/svg/blind.svg
    opis: |-
      Nocny Jad Czerenicy Oślepia ofiarę zawsze, gdy żmija zada choć jeden punkt obrażeń przeciwnikowi. Nocny Jad utrzymuje się do początku następnej twojej Tury.

      *W Foundry: po trafieniu, które zadało choć 1 obrażenie, karta ataku ma przycisk „Nałóż: Oślepienie”. Stan zostaje, dopóki ktoś go nie zdejmie, więc na początku następnej tury Czerenicy zdejmuje go MG.*
    efekty:
      - stan: oslepienie
        prog: 1
  - nazwa: Kamuflaż
    rodzaj: bojowa
    img: icons/svg/mystery-man.svg
    opis: |-
      Ta cecha zwiększa umiejętność Ukrywania posiadacza o 2.

      *W Foundry: +2 kości do testów Ukrywania liczą się same.*
    efekty:
      - pula: ukrywanie
        wartosc: 2
  - nazwa: Nocny Łowca
    rodzaj: bojowa
    img: icons/magic/perception/eye-ringed-glow-angry-small-teal.webp
    opis: |-
      Posiadacz tej cechy nie otrzymuje kar za Ciemność.

      *W Foundry: pozycja „Ciemność” w oknie ataku i w teście Percepcji nie odejmuje tej bestii kości.*
    efekty:
      - ciemnosc: bezKary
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
Źródło: Księga Bestii, sekcja Gady.
