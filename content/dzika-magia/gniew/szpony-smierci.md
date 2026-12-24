---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Szpony Śmierci
rodzajZaklecia: destrukcji
poziom: 4
# Szpony Śmierci: 5 obrażeń i 3 znaczniki Odsłonięcia; każde Wzmocnienie: 4 obrażenia więcej.
czasowy:
  tury: 0
  stany:
    - stan: odsloniecie
      poziom: 3
  obrazenia:
    - typ: fizyczne
      wartosc: 5
    - typ: fizyczne
      wartosc: 4
      rosnie: true
---
Szpony Śmierci rozcinają wszystkie postaci w obszarze zadając im 5 obrażenia. Postacie trafione Szponami Śmierci, otrzymują 3 znaczniki Odsłonięcia.

**Wzmocnienie:** Każde wzmocnienie tego zaklęcia zwiększa obrażenia o 4 za każdy poziom.

**Przesycenie:** Każde przesycenie zwiększa zasięg szponów o 2 metry.

*W Foundry: zaznacz postacie w obszarze i kliknij „Nałóż” na karcie Wyładowania: dostają obrażenia i 3 znaczniki Odsłonięcia, a pole „Ile razy” ma liczbę Wzmocnień. Strona nie podaje typu obrażeń, więc wpis zadaje Fizyczne. Obszar zaznacza gracz.*

Źródło: Postać, część „Emanacje”.
