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
---
Zadaje 3 Obrażenia Fizyczne na wszystkim postacią znajdujących się na 3 sąsiadujących z tobą polom.

**Wzmocnienie:** Każe wzmocnienie tego zaklęcia zwiększa obrażenia o 3 za każdy poziom.

**Przesycenie:** Każde wzmocnienie zwiększa zasięg Dzikiego Cięcia o 2 metry.

*W Foundry: zaznacz postacie na trzech polach obok siebie i kliknij „Nałóż” na karcie Wyładowania: dostają obrażenia, a pole „Ile razy” ma liczbę Wzmocnień. Zasięg z Przesyceń zaznacza gracz.*

Źródło: Postać, część „Emanacje”.
