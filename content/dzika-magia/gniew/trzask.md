---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Trzask
rodzajZaklecia: wplywu
poziom: 1
# Trzask: 3 nieuniknione obrażenia przedmiotowi (bez Pancerza) i 3 więcej za każde Wzmocnienie.
czasowy:
  obrazenia:
    - typ: fizyczne
      wartosc: 3
      nieuniknione: true
    - typ: fizyczne
      wartosc: 3
      rosnie: true
      nieuniknione: true
---
To zaklęcie służy do niszczenia przedmiotów, pozwala zadać 3 obrażenia dowolnemu przedmiotowi w zasięgu ręki użytkownika, pomijając jego Pancerz.

**Wzmocnienie:** Każde wzmocnienie zaklęcia zwiększa obrażenia o 3..

**Przesycenie:** Każde przesycenie zaklęcia zwiększa obszar zaklęcia o 1 metr w wybranym kierunku.

*W Foundry: „Nałóż” na karcie Wyładowania zadaje obrażenia zaznaczonemu przedmiotowi z pominięciem Pancerza, a pole „Liczba Wzmocnień” jest już wypełnione. Działa tylko na przedmiot postawiony na mapie jako żeton postaci; inne przedmioty rozlicza MG. Strona nie podaje typu obrażeń, więc wpis zadaje Fizyczne.*

Źródło: Postać, część „Emanacje”.
