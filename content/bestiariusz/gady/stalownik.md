---
# Bestia z Księgi Bestii (sekcja Gady).
typ: bestia
nazwa: Stalownik
img: icons/weapons/misc/whip-leather.webp
typBestii: Gady
wystepowanie: ""
trudnosc: 3
atrybuty:
  sila: 3
  zrecznosc: 2
  krzepa: 3
  wola: 1
  intelekt: 1
  intuicja: 2
akcje: 2
reakcje: 1
# Blok w podręczniku nie podaje Pancerza, choć bestia ma Twarde Łuski (+1 Pancerza z cechy).
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 5
  obrazenia: 3
  obrona: 4
  ruch: 3
  zycie: 9
  poziomUmiejetnosci: 1
cechy:
  - nazwa: Twarde Łuski
    rodzaj: bojowa
    img: icons/svg/shield.svg
    warunek: Obrona z Twardych Łusek
    opis: |-
      Ta Cecha zwiększa Obronę i Redukcję Obrażeń posiadacza o 1.

      *W Foundry: Redukcja Obrażeń to Pancerz, więc +1 do Pancerza liczy się samo. Obrona w bloku bestii nie zawiera tej premii, więc +1 do Obrony działa dopiero po zaznaczeniu „Obrona z Twardych Łusek” przy cesze na karcie bestii.*
    efekty:
      - statystyka: pancerz
        wartosc: 1
      - statystyka: obrona
        wartosc: 1
        zawsze: false
  - nazwa: Daleki Zasięg
    rodzaj: bojowa
    img: icons/svg/thrust.svg
    opis: |-
      Ta cecha zwiększa zasięg posiadacza o dodatkowy metr.

      *W Foundry: zasięg ataku bestii to 2 m zamiast 1. Gdy żetony stoją na mapie, okno ataku ostrzega o celu dalej niż 2 m.*
    efekty:
      - statystyka: zasiegWrecz
        wartosc: 1
  - nazwa: Stalowe Oplatanie
    rodzaj: bojowa
    img: icons/svg/shield.svg
    warunek: oplata ofiarę
    opis: |-
      Gdy oplatasz się wokół ofiary, otrzymujesz 1 punkt Obrony i Redukcji Obrażeń. Jeśli oplatasz się wokół sojusznika, ta premia dotyczy też jego.

      *W Foundry: gdy Stalownik kogoś oplata, zaznacz „oplata ofiarę” przy cesze na karcie bestii, a +1 do Obrony i +1 Pancerza liczą się same. Premię oplecionego sojusznika wpisuje MG na jego karcie.*
    efekty:
      - statystyka: obrona
        wartosc: 1
        zawsze: false
      - statystyka: pancerz
        wartosc: 1
        zawsze: false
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
  - nazwa: Duszenie
    rodzaj: akcja
    kosztAkcji: akcja
    img: icons/svg/unconscious.svg
    opis: |-
      **Akcja.** Tej akcji możesz użyć tylko, jeśli oplatasz przeciwnika. Wykonując ją, zadajesz Obrażenia Ogłuszające równe połowie twojej Siły (zaokrąglone w górę) Oplecionemu przeciwnikowi, za każdy poziom Unieruchomienia.

      *W Foundry: przycisk zużywa Akcję i pokazuje opis w czacie. Obrażenia Ogłuszające (na karcie: Obuchowe) wpisuje MG: 2 za każdy poziom Unieruchomienia ofiary.*
---
Źródło: Księga Bestii, sekcja Gady.
