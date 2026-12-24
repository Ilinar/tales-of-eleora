---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Pole Łańcuchów
poziom: 5
# Pole Łańcuchów: stan Unieruchomienia do Wyzwolenia albo zniszczenia (bez limitu tur, do usunięcia ręcznie).
# Siła (5 i 5 więcej za każde Wzmocnienie) to Trudność Wyzwolenia i punkty życia projekcji, nie poziom stanu.
czasowy:
  tury: 0
  stany:
    - stan: unieruchomienie
      silaUnieruchomienia: opis
---
Projekcja tworzy Pole Łańcuchów o wielkości 5×5 metrów, które pętają wszystkie postacie wewnątrz Unieruchamiając je z Siłą 5. Łańcuch jest trudny do zniszczenia – posiada 5 punktów Pancerza.

**Wzmocnienie:** Każde wzmocnienie Łańcucha zwiększa jego Siłę o 5.

*W Foundry: zaznacz wszystkie postacie na polu 5 na 5 metrów i kliknij „Nałóż” na karcie efektów formuły: dostają stan Unieruchomienia. Siła projekcji to 5 i 5 więcej za każde Wzmocnienie: tyle wynosi Trudność Wyzwolenia i tyle punktów życia ma projekcja (ma też 5 punktów Pancerza); pilnuje tego MG. Gdy cel się wyzwoli albo ktoś zniszczy projekcję, usuń efekt z karty celu.*

Źródło: Postać, część „Magia Arkanów”.
