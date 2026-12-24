---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Łańcuch
poziom: 3
# Łańcuch: stan Unieruchomienia do Wyzwolenia albo zniszczenia (bez limitu tur, do usunięcia ręcznie).
# Siła (3 i 3 więcej za każde Wzmocnienie) to Trudność Wyzwolenia i punkty życia projekcji, nie poziom stanu.
czasowy:
  tury: 0
  stany:
    - stan: unieruchomienie
      silaUnieruchomienia: opis
---
Projekcja tworzy Łańcuch który pęta przeciwnika Unieruchamiając go z Siłą 3. Łańcuch jest trudny do zniszczenia – posiada 5 punktów Pancerza.

**Wzmocnienie:** Każde wzmocnienie Łańcucha zwiększa jego Siłę o 3.

*W Foundry: zaznacz cel i kliknij „Nałóż” na karcie efektów formuły: cel dostaje stan Unieruchomienia. Siła projekcji to 3 i 3 więcej za każde Wzmocnienie: tyle wynosi Trudność Wyzwolenia i tyle punktów życia ma projekcja (ma też 5 punktów Pancerza); pilnuje tego MG. Gdy cel się wyzwoli albo ktoś zniszczy projekcję, usuń efekt z karty celu.*

Źródło: Postać, część „Magia Arkanów”.
