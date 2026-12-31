---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Pole Łańcuchów
poziom: 5
# Pole Łańcuchów: stan Unieruchomienia do Wyzwolenia albo zniszczenia (bez limitu tur, do usunięcia ręcznie).
# Siła (5 i 5 więcej za każde Wzmocnienie) to Trudność Wyzwolenia (zapisana w stanie) i punkty życia projekcji, nie poziom stanu.
czasowy:
  tury: 0
  stany:
    - stan: unieruchomienie
      sila: 5
      silaRosnie: 5
obszar: { ksztalt: linia, metry: 5, szerokosc: 5 }   # pole 5 na 5 metrów: pas 5 m długi i 5 m szeroki, bez wzrostu
---
Projekcja tworzy Pole Łańcuchów o wielkości 5×5 metrów, które pętają wszystkie postacie wewnątrz Unieruchamiając je z Siłą 5. Łańcuch jest trudny do zniszczenia – posiada 5 punktów Pancerza.

**Wzmocnienie:** Każde wzmocnienie Łańcucha zwiększa jego Siłę o 5.

*W Foundry: kliknij „Połóż obszar” na karcie efektów formuły i połóż kwadrat 5 na 5 metrów, a postacie w nim staną się celami. Potem kliknij „Nałóż” przy nich na tej karcie (przy ustawieniu świata „System nakłada sam” dzieje się to zaraz po położeniu): dostają stan Unieruchomienia z Siłą 5 i 5 więcej za każde Wzmocnienie. Siła zapisuje się w stanie i widać ją w opisie efektu na karcie postaci. Test Zwinności Unieruchomionej postaci (Wyzwolenie) bierze ją jako Trudność, a pod wynikiem jest przycisk: po udanym teście „Zdejmij” usuwa Unieruchomienie, a po nieudanym „Zapisz niższą Trudność” obniża Siłę o liczbę sukcesów. Tyle samo punktów życia ma projekcja (ma też 5 punktów Pancerza); pilnuje ich MG. Gdy ktoś zniszczy projekcję, usuń efekt z karty celu.*

Źródło: Postać, część „Magia Arkanów”.
