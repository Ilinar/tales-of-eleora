---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Łańcuch
poziom: 3
# Łańcuch: stan Unieruchomienia do Wyzwolenia albo zniszczenia (bez limitu tur, do usunięcia ręcznie).
# Siła (3 i 3 więcej za każde Wzmocnienie) to Trudność Wyzwolenia (zapisana w stanie) i punkty życia projekcji, nie poziom stanu.
czasowy:
  tury: 0
  stany:
    - stan: unieruchomienie
      sila: 3
      silaRosnie: 3
---
Projekcja tworzy Łańcuch który pęta przeciwnika Unieruchamiając go z Siłą 3. Łańcuch jest trudny do zniszczenia – posiada 5 punktów Pancerza.

**Wzmocnienie:** Każde wzmocnienie Łańcucha zwiększa jego Siłę o 3.

*W Foundry: zaznacz cel i kliknij „Nałóż” na karcie efektów formuły: cel dostaje stan Unieruchomienia z Siłą 3 i 3 więcej za każde Wzmocnienie. Siła zapisuje się w stanie i widać ją w opisie efektu na karcie postaci. Test Zwinności Unieruchomionej postaci (Wyzwolenie) bierze ją jako Trudność, a pod wynikiem jest przycisk: po udanym teście „Zdejmij” usuwa Unieruchomienie, a po nieudanym „Zapisz niższą Trudność” obniża Siłę o liczbę sukcesów. Tyle samo punktów życia ma projekcja (ma też 5 punktów Pancerza); pilnuje ich MG. Gdy ktoś zniszczy projekcję, usuń efekt z karty celu.*

Źródło: Postać, część „Magia Arkanów”.
