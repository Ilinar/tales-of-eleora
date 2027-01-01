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
obszar: { ksztalt: linia, metry: 2, zaPrzesycenie: 2, czesci: 3 }   # trzy linie po 2 m z obrazka na stronie, od drugiego pola od maga: na wprost i na oba skosy; rosną o 2 m za Przesycenie
---
Szpony Śmierci rozcinają wszystkie postaci w obszarze zadając im 5 obrażenia. Postacie trafione Szponami Śmierci, otrzymują 3 znaczniki Odsłonięcia.

**Wzmocnienie:** Każde wzmocnienie tego zaklęcia zwiększa obrażenia o 4 za każdy poziom.

**Przesycenie:** Każde przesycenie zwiększa zasięg szponów o 2 metry.

*W Foundry: kliknij „Połóż obszar” na karcie Wyładowania i połóż po kolei trzy linie po 2 metry: na wprost i na oba skosy. Każda zaczyna się na drugim polu od ciebie, bo pola tuż przy tobie nie należą do obszaru. Ustaw kursor na polu tuż przy sobie, bo linia zaczyna się na następnym. Kółko myszy z wciśniętym Ctrl obraca linię. Postacie w obszarze staną się celami. Kliknij przy nich „Nałóż” na tej samej karcie: dostają obrażenia i 3 znaczniki Odsłonięcia, a pole „Liczba Wzmocnień” jest już wypełnione. Strona nie podaje typu obrażeń, więc wpis zadaje Fizyczne. Za każde Przesycenie system wydłuża każdą linię o 2 metry.*

Źródło: Postać, część „Emanacje”.
