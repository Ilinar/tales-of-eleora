---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Wyostrzenie
rodzajZaklecia: wplywu
poziom: 2
# Wyostrzenie: +1 obrażenie broni i 1 więcej za każde Wzmocnienie, do końca tury rzucającego (jak Na Dłoń).
czasowy:
  tury: 1
  koniec: turaUzywajacego
  efekty:
    - bron: obrazenia
      wartosc: 1
    - bron: obrazenia
      wartosc: 1
      rosnie: true
# Słowo Zaklinania działa tylko w tej formule (okno ostrzega przy innej).
formuly: [Formuła Zaklinająca]
---
Podstawowe obrażenia twojej broni rosną o 1.

**Wzmocnienie:** Każde Wzmocnienie zwiększa obrażenia o 1.

*W Foundry: to Wolne Słowo nie zajmuje miejsca w formule. Słowa Zaklinania działają tylko w Formule Zaklinającej, a każde z nich wolno wypowiedzieć raz w formule: okno Inkantacji ostrzega przy innej formule i przy powtórzonym słowie. Na karcie efektów formuły kliknij „Nałóż na siebie” przy Wyostrzeniu: twoje ataki zadają 1 obrażenie więcej i jeszcze 1 za każde Wzmocnienie (pole „Liczba Wzmocnień”). Czasu działania strona nie podaje, więc system liczy go jak Na Dłoń, do końca twojej tury. Przy ustawieniu świata „System nakłada sam” nie zaznaczaj przed rzutem nikogo, bo system nałoży efekt na zaznaczone postacie.*

Źródło: Postać, część „Magia Arkanów”.
