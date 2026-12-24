---
# Bestia z Księgi Bestii (sekcja Gady).
typ: bestia
nazwa: Żytnik
img: icons/weapons/misc/whip-leather.webp
typBestii: Gady
wystepowanie: ""
trudnosc: 4
atrybuty:
  sila: 4
  zrecznosc: 1
  krzepa: 3
  wola: 1
  intelekt: 1
  intuicja: 2
akcje: 2
reakcje: 1
# Pancerz 1 z bloku daje cecha Twarde Łuski.
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 5
  obrazenia: 4
  obrona: 3
  pancerz: 1
  ruch: 3
  zycie: 9
  poziomUmiejetnosci: 1
premie:
  - umiejetnosc: ukrywanie
    nazwa: "Żytni Kamuflaż (w zbożu)"
    wartosc: 3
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
  - nazwa: Żytni Kamuflaż
    rodzaj: bojowa
    img: icons/svg/mystery-man.svg
    opis: |-
      Żytnik znajdujący się na terenie zboża otrzymuje 3 kostki do testów Ukrywania.

      *W Foundry: premia „Żytni Kamuflaż (w zbożu)” (+3 kości) przy teście Ukrywania, do zaznaczenia w oknie testu.*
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
Żytniki to wielkie węże, osiągające nawet 3 metry długości. Ich nazwa odnosi się zarówno do barwy, która od wiosny do lata zmienia się z zielonej na jasnożółtą, jak i do siedlisk, czyli pól uprawnych. Żytniki to węże dusiciele – pozbawione jadu. Ich długie ciała pokrywają grube łuski trudne do przecięcia nawet ostrym nożem, dlatego ich skóry są lubianym surowcem rymarskim. Żytniki żyją i polują samotnie – ukrywają się w wysokiej trawie, a następnie atakują samotne ofiary.

Źródło: Księga Bestii, sekcja Gady.
