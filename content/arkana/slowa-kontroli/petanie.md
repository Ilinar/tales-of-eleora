---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Pętanie
rodzajZaklecia: kontroli
poziom: 3
# Pętanie: stan Unieruchomienia dla postaci, która go jeszcze nie ma, do Wyzwolenia (bez limitu tur).
# Siła (1 i 1 więcej za każde Wzmocnienie) to Trudność Wyzwolenia, nie poziom stanu.
czasowy:
  tury: 0
  stany:
    - stan: unieruchomienie
      silaUnieruchomienia: opis
---
Wybierz jedną postać dotkniętą twoim Słowem Pętającym Unieruchamiasz ją lub zwiększasz siłę już istniejącego Unieruchomienia o 1.

**Wzmocnienie:** Każde wzmocnienie zwiększa siłę Unieruchomienia o 1.

*W Foundry: to Wolne Słowo nie zajmuje miejsca w formule. Użyj go, gdy choć jedna postać jest dotknięta twoim Słowem Pętającym. Gdy wybrana postać nie jest jeszcze Unieruchomiona, zaznacz ją i kliknij „Nałóż”: dostaje stan Unieruchomienia z Siłą 1 i 1 więcej za każde Wzmocnienie. Postaci już Unieruchomionej nie nakładaj go drugi raz, bo wzrośnie poziom stanu; MG podnosi jej Siłę Unieruchomienia o tyle samo. Siła to Trudność Wyzwolenia; pilnuje jej MG. W trwającej Formule Pętającej przycisk „Nałóż” przy tym słowie jest na następnej karcie efektów, po kolejnej Intencji albo Zamknięciu. Gdy formuła już się skończyła, system karty nie pokaże: wtedy nałóż stan z HUD żetonu. Po udanym Wyzwoleniu usuń efekt z karty celu.*

Źródło: Postać, część „Magia Arkanów”.
