---
# Bestia z Księgi Bestii (sekcja Gady). Blok w podręczniku nie podaje Woli, więc liczy się jako 0.
typ: bestia
nazwa: Wiła
img: icons/svg/poison.svg
typBestii: Gady
wystepowanie: ""
trudnosc: 7
atrybuty:
  sila: 2
  zrecznosc: 5
  krzepa: 4
  intelekt: 2
  intuicja: 2
akcje: 2
reakcje: 1
pancerz: 0
odpornosc: 0
sprawdz:
  atak: 7
  obrazenia: 2
  obrona: 7
  ruch: 4
  zycie: 16
  poziomUmiejetnosci: 2
cechy:
  - nazwa: Jad Wiły
    rodzaj: bojowa
    img: icons/svg/daze.svg
    opis: |-
      Jad Wiły otępia przeciwnika – gdy Wiła trafi przeciwnika, zostaje on Oszołomiony do początku twojej następnej tury.

      *W Foundry: po trafieniu karta ataku ma przycisk „Nałóż: Oszołomienie”. Stan zostaje, dopóki ktoś go nie zdejmie, więc na początku następnej tury Wiły zdejmuje go MG.*
    efekty:
      - stan: oszolomienie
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
  - nazwa: Pocałunek Wiły
    rodzaj: bojowa
    img: icons/creatures/abilities/fang-tooth-blood-red.webp
    opis: |-
      Zawsze gdy przeciwnik wchodzi na pole sąsiadujące z nią, Wiła może natychmiast wykonać darmowy Atak.

      *W Foundry: przycisk „Pocałunek Wiły” na karcie otwiera okno ataku i nie zużywa Akcji ani Reakcji. Czy przeciwnik wszedł na sąsiednie pole, pilnuje MG.*
    efekty:
      - darmowe: atak
        nazwa: Pocałunek Wiły
        opis: "Gdy przeciwnik wchodzi na pole sąsiadujące z Wiłą."
  - nazwa: Wielki Wąż
    rodzaj: bojowa
    img: icons/weapons/misc/whip-leather.webp
    opis: |-
      Istota z tą cechą może Opleść więcej niż jedną ofiarę jednocześnie.

      *W Foundry: system nie pilnuje, ile ofiar bestia oplata; Oplątanie działa na każdy zaznaczony cel.*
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
    kosztAkcji: reakcja
    img: icons/creatures/abilities/fangs-teeth-bite.webp
    opis: |-
      **Reakcja.** Tej reakcji możesz użyć tylko, jeśli oplatasz przeciwnika. Wykonując ją, zadajesz 1 punkt Obrażeń Fizycznych Unieruchomionemu przez ciebie Przeciwnikowi.

      *W Foundry: przycisk zużywa Reakcję i pokazuje opis w czacie, a 1 Obrażenie Fizyczne wpisuje MG.*
  - nazwa: Taniec Wiły
    rodzaj: akcja
    kosztAkcji: akcja
    img: icons/svg/walk.svg
    opis: |-
      **Akcja.** Wiła wykonuje hipnotyczny taniec, który wymusza na wszystkich, którzy ją widzą, podejście do niej w ramach następnej akcji – a zwykle wskoczenie za nią do wody. Cel tej Akcji musi wykonać test Woli o trudności 3, za każdy brakujący sukces porusza się o jeden metr w kierunku Wiły.

      Każdy, kto nie wyrzuci choć raz dwóch sukcesów w tym teście, traktuje Wiłę jako bardzo atrakcyjnego przedstawiciela płci przeciwnej, wykonującego erotyczny taniec, i pozostaje Zaskoczony.

      *W Foundry: przycisk zużywa Akcję, a karta w czacie ma przycisk „Nałóż” z Zaskoczeniem dla zaznaczonych celów. Kliknij go tylko przy tych, którzy nie wyrzucili dwóch sukcesów. Test Woli rzuca cel ze swojej karty, a jego żeton przesuwa MG. Taniec działa jak okrzyk: Zaskoczenie znika samo na początku następnej tury Wiły.*
    czasowy:
      nazwa: Taniec Wiły
      tury: 1
      koniec: nastepnaTuraUzywajacego
      stany:
        - stan: zaskoczenie
---
Źródło: Księga Bestii, sekcja Gady.
