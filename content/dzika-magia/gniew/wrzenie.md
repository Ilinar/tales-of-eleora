---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Wrzenie
rodzajZaklecia: wplywu
poziom: 1
# Wrzenie: zdejmuje 1 poziom Zmrożenia i 1 więcej za każde Wzmocnienie.
czasowy:
  zdejmij:
    - stan: zmrozenie
      poziom: 1
    - stan: zmrozenie
      poziom: 1
      rosnie: true
---
Możesz natychmiast rozgrzać postać bądź przedmiot. Podnosząc jego temperaturę o 10 stopni lub zdejmując 1 poziom Zmrożenia

**Wzmocnienie:** Każde wzmocnienie zaklęcia zwiększa temperaturę o kolejne 10 stopni lub zdejmuje dodatkowy poziom Zmrożenia.

**Przesycenie:** Każde przesycenie zaklęcia zwiększa obszar zaklęcia o 1 metr w wybranym kierunku.

*W Foundry: wskaż cel klawiszem T i kliknij „Nałóż” na karcie Wyładowania: cel traci 1 poziom Zmrożenia i 1 więcej za każde Wzmocnienie (pole „Liczba Wzmocnień”). Temperaturę i obszar rozstrzyga MG.*

Źródło: Postać, część „Emanacje”.
