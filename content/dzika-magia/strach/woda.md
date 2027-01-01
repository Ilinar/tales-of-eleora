---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Woda
rodzajZaklecia: kinetyczne
poziom: 1
# Woda: gasi 1 poziom Podpalenia i 2 więcej za każde Wzmocnienie.
czasowy:
  zdejmij:
    - stan: podpalenie
      poziom: 1
    - stan: podpalenie
      poziom: 2
      rosnie: true
obszar: { ksztalt: stozek, metry: 1, zaPrzesycenie: 1 }   # stożek 1 m z obrazka na stronie; rośnie o 1 m za Przesycenie
---
Tworzysz litr wody. To zaklęcie pozwala ugasić 1 poziom Podpalenia

**Wzmocnienie:** Podniesienie tego zaklęcia zwiększa ilość ugaszonych poziomów Podpalenia o 2.

**Przesycenie:** Każde wzmocnienie zaklęcia zwiększa obszar zaklęcia o 1 metr.

*W Foundry: kliknij „Połóż obszar” na karcie Wyładowania i połóż stożek długi na 1 metr (jedno pole przed tobą). Ustaw kursor na swoim polu, bo stożek zaczyna się na polu obok. Kółko myszy z wciśniętym Ctrl go obraca. Postacie w obszarze staną się celami. Kliknij przy nich „Nałóż” na tej samej karcie: każda z nich traci 1 poziom Podpalenia i 2 więcej za każde Wzmocnienie (pole „Liczba Wzmocnień”). Efekt Oliwy znika razem z ugaszonym Podpaleniem. Za każde Przesycenie system wydłuża stożek o 1 metr.*

Źródło: Postać, część „Emanacje”.
