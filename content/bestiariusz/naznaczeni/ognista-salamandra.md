---
# Bestia z Księgi Bestii (sekcja Naznaczeni).
typ: bestia
nazwa: Ognista Salamandra
img: icons/svg/fire.svg
typBestii: Naznaczeni
wystepowanie: ""
trudnosc: 3
atrybuty:
  sila: 3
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
  atak: 5
  obrazenia: 3
  obrona: 4
  ruch: 6
  zycie: 36
  poziomUmiejetnosci: 2
cechy:
  - nazwa: Płonąca Skóra
    rodzaj: bojowa
    img: icons/svg/fire.svg
    warunek: płonie
    opis: |-
      Zawsze gdy Ognista Salamandra przejdzie przez płonące pole, zaczyna płonąć na 3 tury. Płonąca Salamandra podpala każdego, kogo zaatakuje. Salamandra jest odporna na Podpalenie.

      *W Foundry: Podpalenie nie zadaje Salamandrze obrażeń. Gdy płonie, zaznacz na karcie pole „płonie” (3 tury liczy MG); wtedy po każdym trafieniu karta ataku ma przycisk „Nałóż” z Podpaleniem (1 poziom).*
    efekty:
      - ochrona: podpalenie
        wartosc: 99
      - stan: podpalenie
        zawsze: false
  - nazwa: Zamaszysty Atak
    rodzaj: akcja
    kosztAkcji: akcja Ataku
    img: icons/skills/melee/unarmed-punch-fist-yellow-red.webp
    skrypt: zamaszystyAtakBestii
    opis: |-
      **Akcja Ataku.** Bestia wykonuje zamaszysty atak, trafiając 3 sąsiadujące pola. Ten Atak zadaje Obrażenia Ogłuszające.

      *W Foundry: przycisk otwiera okno ataku na najwyżej 3 cele, bez kary do obrażeń, a obrażenia są Ogłuszające (na karcie: Obuchowe). Gdy żetony stoją na mapie, okno ataku ostrzega, jeśli któryś cel nie stoi obok bestii albo obok innego celu; ataku nie blokuje.*
    efekty:
      - obrazenia: wszystkie
        typ: obuchowe
        zawsze: false
  - nazwa: Ognisty Marsz
    rodzaj: akcja
    kosztAkcji: akcja Ruchu
    img: icons/svg/fire.svg
    opis: |-
      **Akcja Ruchu.** Jeśli Salamandra płonie, podczas tego ruchu podpala każdego przeciwnika, obok którego przechodzi.

      *W Foundry: przycisk zużywa Akcję i pokazuje opis; Podpalenie mijanym przeciwnikom nakłada MG (stan na żetonie).*
---
Źródło: Księga Bestii, sekcja Naznaczeni.
