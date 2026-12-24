---
# Bestia z Księgi Bestii (sekcja Gady).
typ: bestia
nazwa: Kolczeń Leśny
img: icons/weapons/misc/whip-leather.webp
typBestii: Gady
wystepowanie: ""
trudnosc: 5
atrybuty:
  sila: 4
  zrecznosc: 3
  krzepa: 4
  wola: 2
  intelekt: 1
  intuicja: 2
akcje: 2
reakcje: 1
# Blok w podręczniku nie podaje Pancerza, choć bestia ma Twarde Łuski (+1 Pancerza z cechy).
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 7
  obrazenia: 4
  obrona: 5
  ruch: 4
  zycie: 16
  poziomUmiejetnosci: 1
premie:
  - umiejetnosc: ukrywanie
    nazwa: "Leśny Kamuflaż (w lesie albo w zaroślach)"
    wartosc: 3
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
  - nazwa: Leśny Kamuflaż
    rodzaj: bojowa
    img: icons/svg/mystery-man.svg
    opis: |-
      Kolczeń znajdujący się na terenie lasu bądź zarośli otrzymuje 3 kostki do testów Ukrywania.

      *W Foundry: premia „Leśny Kamuflaż (w lesie albo w zaroślach)” (+3 kości) przy teście Ukrywania, do zaznaczenia w oknie testu.*
  - nazwa: Kolce
    rodzaj: bojowa
    img: icons/weapons/fist/brass-knuckles-spiked.webp
    opis: |-
      Duszenie Kolczenia zadaje o jeden punkt obrażeń więcej, niż wynika z Siły; są to Obrażenia Fizyczne, a duszenie omija 3 punkty Pancerza.

      *W Foundry: system tego nie liczy, bo Duszenie nie jest atakiem. Obrażenia Duszenia wpisuje MG (opis przy Duszeniu).*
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

      *W Foundry: przycisk zużywa Akcję i pokazuje opis w czacie. Obrażenia wpisuje MG: z cechą Kolce są to Obrażenia Fizyczne, 2 za każdy poziom Unieruchomienia ofiary i 1 więcej, a Pancerz ofiary liczy się o 3 mniejszy.*
---
Źródło: Księga Bestii, sekcja Gady.
