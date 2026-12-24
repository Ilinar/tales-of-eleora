---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Sznur
poziom: 2
# Sznur: stan Unieruchomienia do Wyzwolenia albo zniszczenia (bez limitu tur, do usunięcia ręcznie).
# Siła (2 i 2 więcej za każde Wzmocnienie) to Trudność Wyzwolenia i punkty życia projekcji, nie poziom stanu.
czasowy:
  tury: 0
  stany:
    - stan: unieruchomienie
      silaUnieruchomienia: opis
---
Projekcja tworzy sznur który pęta przeciwnika Unieruchamiając go z Siłą 2.

**Wzmocnienie:** Każde wzmocnienie Sznura zwiększa jego Siłę o 2.

*W Foundry: zaznacz cel i kliknij „Nałóż” na karcie efektów formuły: cel dostaje stan Unieruchomienia. Siła projekcji to 2 i 2 więcej za każde Wzmocnienie: tyle wynosi Trudność Wyzwolenia i tyle punktów życia ma projekcja; pilnuje tego MG. Gdy cel się wyzwoli albo ktoś zniszczy projekcję, usuń efekt z karty celu.*

Źródło: Postać, część „Magia Arkanów”.
