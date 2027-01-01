---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Przedłużenie
rodzajZaklecia: wplywu
poziom: 3
# Przedłużenie: zasięg broni białej +1 m, dystansowej +10 m, i tyle samo więcej za każde Wzmocnienie,
# do końca tury rzucającego (jak Na Dłoń).
czasowy:
  tury: 1
  koniec: turaUzywajacego
  efekty:
    - statystyka: zasiegWrecz
      wartosc: 1
    - statystyka: zasiegWrecz
      wartosc: 1
      rosnie: true
    - statystyka: zasiegDystansowy
      wartosc: 10
    - statystyka: zasiegDystansowy
      wartosc: 10
      rosnie: true
# Słowo Zaklinania działa tylko w tej formule (okno ostrzega przy innej).
formuly: [Formuła Zaklinająca]
---
Zasięg twojej broni rośnie o 1 metr. Użyte na broń dystansową powoduje wzrost o 10 metrów.

**Wzmocnienie:** Każde wzmocnienie zwiększa zasięg o dodatkowy metr, lub 10 metrów w przypadku broni dystansowej.

*W Foundry: to Wolne Słowo nie zajmuje miejsca w formule. Słowa Zaklinania działają tylko w Formule Zaklinającej, a każde z nich wolno wypowiedzieć raz w formule: okno Inkantacji ostrzega przy innej formule i przy powtórzonym słowie. Na karcie efektów formuły kliknij „Nałóż na siebie” przy Przedłużeniu: zasięg broni białej rośnie o 1 metr, a dystansowej o 10 metrów, i o tyle samo za każde Wzmocnienie (pole „Liczba Wzmocnień”). Przy broni białej okno ataku później ostrzega o celu poza zasięgiem, a przy dystansowej później zaczyna się kara za odległość. Czasu działania strona nie podaje, więc system liczy go jak Na Dłoń, do końca twojej tury. Przy ustawieniu świata „System nakłada sam” nie zaznaczaj przed rzutem nikogo, bo system nałoży efekt na zaznaczone postacie.*

Źródło: Postać, część „Magia Arkanów”.
