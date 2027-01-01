---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Dzikie Cięcie
rodzajZaklecia: destrukcji
poziom: 2
# Dzikie Cięcie: 3 Obrażenia Fizyczne i 3 więcej za każde Wzmocnienie.
czasowy:
  obrazenia:
    - typ: fizyczne
      wartosc: 3
    - typ: fizyczne
      wartosc: 3
      rosnie: true
obszar: { ksztalt: ciecie, metry: 1, zaPrzesycenie: 1 }   # 3 sąsiadujące pola przed tobą; za Przesycenie o 2 m szerzej, po jednym polu z każdego końca (obrazek na stronie)
---
Zadaje 3 Obrażenia Fizyczne na wszystkim postacią znajdujących się na 3 sąsiadujących z tobą polom.

**Wzmocnienie:** Każe wzmocnienie tego zaklęcia zwiększa obrażenia o 3 za każdy poziom.

**Przesycenie:** Każde wzmocnienie zwiększa zasięg Dzikiego Cięcia o 2 metry.

*W Foundry: kliknij „Połóż obszar” na karcie Wyładowania i połóż rząd trzech pól tuż przed sobą, klikając środkowe z nich. Kółko myszy z wciśniętym Ctrl go obraca. Postacie w obszarze staną się celami. Kliknij przy nich „Nałóż” na tej samej karcie: dostają obrażenia, a pole „Liczba Wzmocnień” jest już wypełnione. Za każde Przesycenie system poszerza ten rząd o 2 metry, po jednym polu z każdego końca.*

Źródło: Postać, część „Emanacje”.
