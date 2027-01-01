---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Przyciśnięcie
rodzajZaklecia: wzrostu
poziom: 5
# Przyciśnięcie: Powalenie (bez limitu tur, zdejmuje się po wstaniu) i 3 obrażenia Ogłuszające (typ obuchowe)
# za każdy metr ruchu konaru. W czacie wpisuje się liczbę metrów.
razyZ: metry
czasowy:
  tury: 0
  stany:
    - stan: powalenie
  obrazenia:
    - typ: obuchowe
      wartosc: 3
      rosnie: true
---
Możesz natychmiast poruszyć każdym z Konarów Rośliny o 3 metr – gdy konar zakończy ruch na polu zajmowanym przez inną postać, Powala ją oraz zadaj jej 3 obrażenia Ogłuszające każdy pokonany przez Konar Metr

**Wzmocnienie:** Każde wzmocnienie Słów Nastii zwiększa odległość o jaką możesz poruszyć Nasycaną roślinę o 3 metr.

*W Foundry: przesuń konary na mapie sam. Gdy konar skończy ruch na polu postaci, zaznacz ją, w polu „Liczba metrów” przy słowie Przyciśnięcie wpisz, o ile metrów przesunął się konar, i kliknij „Nałóż”: postać zostaje powalona i dostaje 3 obrażenia Ogłuszające za każdy metr (obrażenia Ogłuszające system liczy jako Obuchowe). Pole najpierw pokazuje liczbę Wzmocnień, a one tylko wydłużają ruch, więc zawsze wpisz metry. Powalenie zdejmij z karty, gdy postać wstanie.*

Źródło: Postać, część „Magia Arkanów”.
