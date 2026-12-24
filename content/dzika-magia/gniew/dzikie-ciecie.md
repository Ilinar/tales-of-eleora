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
obszar: { ksztalt: linia, metry: 1, szerokosc: 3 }   # 3 sąsiadujące pola przed tobą: pas 3 m szeroki i 1 m długi; rośnie o 2 m za Przesycenie, a tego pole nie liczy (liczy tylko Wzmocnienia)
---
Zadaje 3 Obrażenia Fizyczne na wszystkim postacią znajdujących się na 3 sąsiadujących z tobą polom.

**Wzmocnienie:** Każe wzmocnienie tego zaklęcia zwiększa obrażenia o 3 za każdy poziom.

**Przesycenie:** Każde wzmocnienie zwiększa zasięg Dzikiego Cięcia o 2 metry.

*W Foundry: kliknij „Połóż obszar” na karcie Wyładowania i połóż pas trzech pól przed sobą, a postacie w nim staną się celami. Potem kliknij „Nałóż” na karcie Wyładowania: dostają obrażenia, a pole „Ile razy” ma liczbę Wzmocnień. Zasięg z Przesyceń zaznacza gracz.*

Źródło: Postać, część „Emanacje”.
