---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Odnowa
rodzajZaklecia: swiatla
poziom: 5
# Odnowa: leczy 3 Obrażenia Fizyczne i 3 więcej za każde Wzmocnienie (Magiczne Leczenie).
czasowy:
  obrazenia:
    - typ: leczenie
      wartosc: 3
    - typ: leczenie
      wartosc: 3
      rosnie: true
---
Wszystkie postacie w zasięgu zaklęcia metrów zostają uleczone z 3 Obrażeń Fizycznych.

**Wzmocnienie:** Każde wzmocnienie zwiększa ilość uleczonych obrażeń o 3.

**Przesycenie:** Każde przesycenie zaklęcia zwiększa obszar zaklęcia o 1 metr.

*W Foundry: zaznacz postacie w zasięgu i kliknij „Nałóż” na karcie Wyładowania: leczą obrażenia, a pole „Liczba Wzmocnień” jest już wypełnione. Leczenie dolicza się do Magicznego Leczenia celu.*

Źródło: Postać, część „Emanacje”.
