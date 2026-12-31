---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Żywe Łańcuchy
poziom: 6
# Żywe Łańcuchy: stan Unieruchomienia do Wyzwolenia albo zniszczenia (bez limitu tur, do usunięcia ręcznie).
# Siła (6 i 6 więcej za każde Wzmocnienie) to Trudność Wyzwolenia (zapisana w stanie) i punkty życia projekcji, nie poziom stanu.
czasowy:
  tury: 0
  stany:
    - stan: unieruchomienie
      sila: 6
      silaRosnie: 6
obszar: { ksztalt: linia, metry: 5, szerokosc: 5, wybor: true }   # pole 5 na 5 metrów: pas 5 m długi i 5 m szeroki, bez wzrostu; mag wybiera postacie
---
Ta projekcja pozwala spętać wybrane postacie w obszarze o wielkości 5×5 metrów, Unieruchamiając je z Siłą 6. Łańcuch jest trudny do zniszczenia – posiada 5 punktów Pancerza.

**Wzmocnienie:** Każde wzmocnienie Łańcucha zwiększa jego Siłę o 6.

*W Foundry: kliknij „Połóż obszar” na karcie efektów formuły i połóż kwadrat 5 na 5 metrów. Okno pokaże postacie w środku: odznacz te, których nie wybierasz. Potem kliknij „Nałóż” przy wybranych (przy ustawieniu świata „System nakłada sam” dzieje się to zaraz po wyborze): dostają stan Unieruchomienia z Siłą 6 i 6 więcej za każde Wzmocnienie. Siła zapisuje się w stanie i widać ją w opisie efektu na karcie postaci. Test Zwinności Unieruchomionej postaci (Wyzwolenie) bierze ją jako Trudność, a pod wynikiem jest przycisk: po udanym teście „Zdejmij” usuwa Unieruchomienie, a po nieudanym „Zapisz niższą Trudność” obniża Siłę o liczbę sukcesów. Tyle samo punktów życia ma projekcja (ma też 5 punktów Pancerza); pilnuje ich MG. Gdy ktoś zniszczy projekcję, usuń efekt z karty celu.*

Źródło: Postać, część „Magia Arkanów”.
