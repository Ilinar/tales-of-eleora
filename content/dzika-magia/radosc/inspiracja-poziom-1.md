---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Inspiracja
rodzajZaklecia: wplywu
poziom: 1
# Inspiracja (poziom 1): stan Inspiracja i 1 kość więcej za każde Wzmocnienie (stan znika po użyciu).
czasowy:
  tury: 0
  stany:
    - stan: inspiracja
    - stan: inspiracja
      rosnie: true
obszar: { ksztalt: stozek, metry: 1, zaPrzesycenie: 1 }   # stożek 1 m z obrazka na stronie; rośnie o 1 m za Przesycenie
---
Inspirujesz sąsiadującą z tobą postać – daj jej jedną kość inspiracji.

**Wzmocnienie:** Każde wzmocnienie zwiększa premię o dodatkową kość.

**Przesycenie:** Każde przesycenie zaklęcia zwiększa obszar zaklęcia o 1 metr.

*W Foundry: to Inspiracja z poziomu 1. Kliknij „Połóż obszar” na karcie Wyładowania i połóż stożek długi na 1 metr (jedno pole przed tobą). Ustaw kursor na swoim polu, bo stożek zaczyna się na polu obok. Kółko myszy z wciśniętym Ctrl go obraca. Postacie w obszarze staną się celami. Kliknij przy nich „Nałóż” na tej samej karcie: dostają kość Inspiracji, a pole „Liczba Wzmocnień” jest już wypełnione. Postać może mieć najwyżej 3 kości Inspiracji. Za każde Przesycenie system wydłuża stożek o 1 metr.*

Źródło: Postać, część „Emanacje”.
