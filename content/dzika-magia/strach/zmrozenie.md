---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Zmrożenie
rodzajZaklecia: kinetyczne
poziom: 1
# Zmrożenie: stan Zmrożenie (poziom 1) i 1 poziom więcej za każde Wzmocnienie.
czasowy:
  tury: 0
  stany:
    - stan: zmrozenie
    - stan: zmrozenie
      rosnie: true
obszar: { ksztalt: stozek, metry: 1, zaPrzesycenie: 1 }   # stożek 1 m z obrazka na stronie; rośnie o 1 m za Przesycenie
---
To zaklęcie pozwala Zmraża postać lub przedmiot z poziomem 1.

**Wzmocnienie:** Podniesienie tego zaklęcia zwiększa poziom Zmrożenia o 1.

**Przesycenie:** Każde wzmocnienie zaklęcia zwiększa obszar zaklęcia o 1 metr.

*W Foundry: kliknij „Połóż obszar” na karcie Wyładowania i połóż stożek długi na 1 metr (jedno pole przed tobą). Ustaw kursor na swoim polu, bo stożek zaczyna się na polu obok. Kółko myszy z wciśniętym Ctrl go obraca. Postacie w obszarze staną się celami. Kliknij przy nich „Nałóż” na tej samej karcie: dostają Zmrożenie, a pole „Liczba Wzmocnień” jest już wypełnione. Za każde Przesycenie system wydłuża stożek o 1 metr.*

Źródło: Postać, część „Emanacje”.
