---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Smagnięcie
rodzajZaklecia: wzrostu
poziom: 2
# Smagnięcie: 1 obrażenie Ogłuszające (typ obuchowe) za każdy metr ruchu konaru. W czacie wpisuje się liczbę metrów.
# Przyjęto, że „za każdy pokonany metr” dotyczy obrażeń i Odrzucenia, bo inaczej próg 4 obrażeń byłby nieosiągalny.
razyZ: metry
czasowy:
  obrazenia:
    - typ: obuchowe
      wartosc: 1
      rosnie: true
---
Możesz natychmiast poruszyć każdym z Konarów Rośliny o 2 metr – gdy konar zakończy ruch na polu zajmowanym przez inną postać, zadaj jej 1 obrażenia Ogłuszające i Odrzucaja trafioną postać o 1 metr za każdy pokonany przez Konar metr.
Jeśli to zaklęcie zada co najmniej 4 obrażeń jednej postaci Oszałamia ją na jedną turę.

**Wzmocnienie:** Każde wzmocnienie Słów Nastii zwiększa odległość o jaką możesz poruszyć Nasycaną roślinę o 2 metr.

*W Foundry: przesuń konary na mapie sam. Gdy konar skończy ruch na polu postaci, zaznacz ją, w polu „Liczba metrów” przy słowie Smagnięcie wpisz, o ile metrów przesunął się konar, i kliknij „Nałóż”: postać dostaje 1 obrażenie Ogłuszające za każdy metr (obrażenia Ogłuszające system liczy jako Obuchowe). Pole najpierw pokazuje liczbę Wzmocnień, a one tylko wydłużają ruch, więc zawsze wpisz metry. Odrzucenie o 1 metr za każdy metr ruchu konaru zrób na mapie, a Oszołomienie na jedną turę od 4 obrażeń nakłada gracz.*

Źródło: Postać, część „Magia Arkanów”.
