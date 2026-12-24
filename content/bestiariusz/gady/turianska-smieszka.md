---
# Bestia z Księgi Bestii (sekcja Gady).
typ: bestia
nazwa: Turiańska Śmieszka
img: icons/svg/poison.svg
typBestii: Gady
wystepowanie: ""
trudnosc: 5
atrybuty:
  sila: 2
  zrecznosc: 4
  krzepa: 4
  wola: 2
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
  ruch: 4
  zycie: 16
  poziomUmiejetnosci: 1
cechy:
  - nazwa: Daleki Zasięg
    rodzaj: bojowa
    img: icons/svg/thrust.svg
    opis: |-
      Ta cecha zwiększa zasięg posiadacza o dodatkowy metr.

      *W Foundry: zasięg ataku bestii to 2 m zamiast 1. Gdy żetony stoją na mapie, okno ataku ostrzega o celu dalej niż 2 m.*
    efekty:
      - statystyka: zasiegWrecz
        wartosc: 1
  - nazwa: Jad Śmieszki
    rodzaj: bojowa
    img: icons/svg/poison.svg
    opis: |-
      Jad Śmieszki zadaje ofierze 2 punkty obrażeń po trafieniu i kolejne 2 punkty na początku jej następnej tury.

      *W Foundry: system dolicza 2 obrażenia do każdego trafienia ataku Śmieszki, więc Pancerz celu odejmuje się od sumy obrażeń ugryzienia i jadu. Kolejne 2 obrażenia na początku następnej tury ofiary wpisuje MG.*
    efekty:
      - bron: obrazenia
        wartosc: 2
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
  - nazwa: Hipnotyzujący Ruch
    rodzaj: bojowa
    img: icons/svg/aura.svg
    opis: |-
      Posiadacz tej cechy porusza się w hipnotyzujący sposób, gdy zostanie zauważony w czasie ukrywania. Ofiara musi wykonać test Woli o trudności 1 – jeśli go nie zda, traktuj ją tak, jakby nie zauważyła bestii.

      *W Foundry: system tego nie liczy. Test Woli rzuca ofiara ze swojej karty, a skutek ocenia MG.*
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
  - nazwa: Taniec Śmieszki
    rodzaj: akcja
    kosztAkcji: akcja
    img: icons/svg/walk.svg
    opis: |-
      **Akcja.** Śmieszka wykonuje hipnotyczny taniec, który wymusza na ofierze podejście do niej. Cel tej Akcji musi wykonać test Woli o trudności 3, za każdy brakujący sukces porusza się o jeden metr w kierunku Śmieszki.

      *W Foundry: przycisk zużywa Akcję i pokazuje opis w czacie. Test Woli rzuca cel ze swojej karty, a jego żeton przesuwa MG.*
---
Źródło: Księga Bestii, sekcja Gady.
