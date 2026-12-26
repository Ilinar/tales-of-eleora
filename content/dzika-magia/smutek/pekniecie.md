---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Pęknięcie
rodzajZaklecia: kinetyczne
poziom: 4
# Pęknięcie: Powalenie (stan kończy się, gdy postać wstanie).
czasowy:
  tury: 0
  stany:
    - stan: powalenie
obszar: { ksztalt: linia, metry: 2, zaPrzesycenie: 1, czesci: 3, dla: przeciwnicy }   # trzy linie po 2 m z obrazka na stronie, od drugiego pola od maga: na wprost i na oba skosy; rosną o 1 m za Przesycenie (z tekstu)
---
Ziemia pęka tworząc Trudny Teren i Powalając przeciwników w obszarze zaklęcia.

**Wzmocnienie:** Każde wzmocnienie zwiększa karę o 1.

**Przesycenie:** Każde Przesycenie zaklęcia zwiększa obszar jego działania o jeden metr.

*W Foundry: kliknij „Połóż obszar” na karcie Wyładowania i połóż po kolei trzy linie po 2 metry: na wprost i na oba skosy. Każda zaczyna się na drugim polu od ciebie, bo pola tuż przy tobie nie należą do obszaru. Ustaw kursor na polu tuż przy sobie, bo linia zaczyna się na następnym. Kółko myszy z wciśniętym Ctrl obraca linię. Przeciwnicy w obszarze staną się celami. Kliknij przy nich „Nałóż” na tej samej karcie: dostają Powalenie. Trudny Teren rysuje MG na mapie. Strona nie mówi, jaką karę zwiększa Wzmocnienie, więc wpis go pomija. Za każde Przesycenie system wydłuża każdą linię o 1 metr.*

Źródło: Postać, część „Emanacje”.
