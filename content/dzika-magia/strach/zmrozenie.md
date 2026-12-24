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
---
To zaklęcie pozwala Zmraża postać lub przedmiot z poziomem 1.

**Wzmocnienie:** Podniesienie tego zaklęcia zwiększa poziom Zmrożenia o 1.

**Przesycenie:** Każde wzmocnienie zaklęcia zwiększa obszar zaklęcia o 1 metr.

*W Foundry: zaznacz cel i kliknij „Nałóż” na karcie Wyładowania: dostaje Zmrożenie, a pole „Ile razy” ma liczbę Wzmocnień. Obszar z Przesyceń zaznacza gracz.*

Źródło: Postać, część „Emanacje”.
