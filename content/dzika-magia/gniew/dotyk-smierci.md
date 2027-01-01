---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Dotyk Śmierci
rodzajZaklecia: swiatla
poziom: 6
# Dotyk Śmierci: 10 nieuniknionych Obrażeń Fizycznych i 5 więcej za każde Wzmocnienie (strona podaje to w Przesyceniu).
czasowy:
  obrazenia:
    - typ: fizyczne
      wartosc: 10
      nieuniknione: true
    - typ: fizyczne
      wartosc: 5
      rosnie: true
      nieuniknione: true
---
Ta emanacja działa na jedną z sąsiadujących postaci – zadając 10 nieuniknionych Obrażeń Fizycznych.

**Przesycenie:** Każde wzmocnienie zwiększa obrażenia o 5.

*W Foundry: zaznacz sąsiadującą postać i kliknij „Nałóż” na karcie Wyładowania: dostaje obrażenia z pominięciem Pancerza, a pole „Liczba Wzmocnień” jest już wypełnione. Strona opisuje wzrost obrażeń w części „Przesycenie”, ale mówi o wzmocnieniach. Gdy MG uzna, że chodzi o Przesycenia, wpisz w pole „Liczba Wzmocnień” ich liczbę.*

Źródło: Postać, część „Emanacje”.
