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
---
Tworzysz litr wody. To zaklęcie pozwala ugasić 1 poziom Podpalenia

**Wzmocnienie:** Podniesienie tego zaklęcia zwiększa ilość ugaszonych poziomów Podpalenia o 2.

**Przesycenie:** Każde wzmocnienie zaklęcia zwiększa obszar zaklęcia o 1 metr.

*W Foundry: wskaż cel klawiszem T i kliknij „Nałóż” na karcie Wyładowania: cel traci 1 poziom Podpalenia i 2 więcej za każde Wzmocnienie (pole „Ile razy”). Efekt Oliwy znika razem z ugaszonym Podpaleniem.*

Źródło: Postać, część „Emanacje”.
