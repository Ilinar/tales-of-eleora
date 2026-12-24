---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Poprawa Chwytu
rodzajZaklecia: kontroli
poziom: 2
# Poprawa Chwytu: stan Unieruchomienia dla postaci, które go jeszcze nie mają, do Wyzwolenia (bez limitu tur).
# Siła (2 i 2 więcej za każde Wzmocnienie) to Trudność Wyzwolenia, nie poziom stanu.
czasowy:
  tury: 0
  stany:
    - stan: unieruchomienie
      silaUnieruchomienia: opis
---
Unieruchamiasz lub zwiększasz siłę już istniejącego Unieruchomienia o 2 wszystkich dotkniętych twoją Projekcją Pętającą.

**Wzmocnienie:** Każde wzmocnienie zwiększa siłę Unieruchomienia o 2.

*W Foundry: to Wolne Słowo nie zajmuje miejsca w formule. Użyj go, gdy choć jedna postać jest dotknięta twoim Słowem Pętającym. Zaznacz tylko te postacie dotknięte Projekcją Pętającą, które nie są jeszcze Unieruchomione, i kliknij „Nałóż”: dostają stan Unieruchomienia z Siłą 2 i 2 więcej za każde Wzmocnienie. Postaciom już Unieruchomionym nie nakładaj go drugi raz, bo wzrośnie poziom stanu; MG podnosi im Siłę Unieruchomienia o tyle samo. Siła to Trudność Wyzwolenia; pilnuje jej MG. W trwającej Formule Pętającej przycisk „Nałóż” przy tym słowie jest na następnej karcie efektów, po kolejnej Intencji albo Zamknięciu. Gdy formuła już się skończyła, system karty nie pokaże: wtedy nałóż stan z HUD żetonu. Po udanym Wyzwoleniu usuń efekt z karty celu.*

Źródło: Postać, część „Magia Arkanów”.
