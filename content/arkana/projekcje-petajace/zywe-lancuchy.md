---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Żywe Łańcuchy
poziom: 6
# Żywe Łańcuchy: stan Unieruchomienia do Wyzwolenia albo zniszczenia (bez limitu tur, do usunięcia ręcznie).
# Siła (6 i 6 więcej za każde Wzmocnienie) to Trudność Wyzwolenia i punkty życia projekcji, nie poziom stanu.
czasowy:
  tury: 0
  stany:
    - stan: unieruchomienie
      silaUnieruchomienia: opis
obszar: { ksztalt: linia, metry: 5, szerokosc: 5 }   # pole 5 na 5 metrów: pas 5 m długi i 5 m szeroki, bez wzrostu
---
Ta projekcja pozwala spętać wybrane postacie w obszarze o wielkości 5×5 metrów, Unieruchamiając je z Siłą 6. Łańcuch jest trudny do zniszczenia – posiada 5 punktów Pancerza.

**Wzmocnienie:** Każde wzmocnienie Łańcucha zwiększa jego Siłę o 6.

*W Foundry: kliknij „Połóż obszar” na karcie efektów formuły i połóż kwadrat 5 na 5 metrów, a postacie w nim staną się celami. Odznacz te, których nie wybierasz, i kliknij „Nałóż” na tej karcie: dostają stan Unieruchomienia. Siła projekcji to 6 i 6 więcej za każde Wzmocnienie: tyle wynosi Trudność Wyzwolenia i tyle punktów życia ma projekcja (ma też 5 punktów Pancerza); pilnuje tego MG. Gdy cel się wyzwoli albo ktoś zniszczy projekcję, usuń efekt z karty celu.*

Źródło: Postać, część „Magia Arkanów”.
