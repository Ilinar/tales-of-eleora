---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Zaciskanie
rodzajZaklecia: kontroli
poziom: 3
# Zaciskanie: 1 poziom Unieruchomienia i 1 więcej za każde Wzmocnienie, do Wyzwolenia (bez limitu tur).
# Poziomy sumują się z Unieruchomieniem, które postać już ma (najwyżej 3). Siły strona nie podaje,
# więc to Siła unieruchamiającego (zasada ogólna).
czasowy:
  tury: 0
  stany:
    - stan: unieruchomienie
    - stan: unieruchomienie
      rosnie: true
---
Wybierz jedną postać dotkniętą twoim Słowem Pętającym Unieruchamiasz ją lub zwiększasz poziom Unieruchomienia o 1.

**Wzmocnienie:** Każde wzmocnienie zwiększa poziom Unieruchomienia o 1.

*W Foundry: to Wolne Słowo nie zajmuje miejsca w formule. Użyj go, gdy choć jedna postać jest dotknięta twoim Słowem Pętającym. Zaznacz wybraną postać i kliknij „Nałóż”: dostaje 1 poziom Unieruchomienia i 1 więcej za każde Wzmocnienie (pole „Liczba Wzmocnień”), doliczony do Unieruchomienia, które już ma (najwyżej 3 poziomy). W trwającej Formule Pętającej przycisk „Nałóż” przy tym słowie jest na następnej karcie efektów, po kolejnej Intencji albo Zamknięciu. Gdy formuła już się skończyła, system karty nie pokaże: wtedy podnieś poziom stanu z HUD żetonu. Po udanym Wyzwoleniu usuń efekt z karty celu.*

Źródło: Postać, część „Magia Arkanów”.
