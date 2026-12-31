---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Pętanie
rodzajZaklecia: kontroli
poziom: 3
# Pętanie: Unieruchomienie do Wyzwolenia (bez limitu tur) z Siłą 1 i 1 więcej za każde Wzmocnienie;
# postać już Unieruchomiona dostaje tyle Siły zamiast nowego stanu (silaDodaj).
czasowy:
  tury: 0
  stany:
    - stan: unieruchomienie
      sila: 1
      silaRosnie: 1
      silaDodaj: true
---
Wybierz jedną postać dotkniętą twoim Słowem Pętającym Unieruchamiasz ją lub zwiększasz siłę już istniejącego Unieruchomienia o 1.

**Wzmocnienie:** Każde wzmocnienie zwiększa siłę Unieruchomienia o 1.

*W Foundry: to Wolne Słowo nie zajmuje miejsca w formule. Użyj go, gdy choć jedna postać jest dotknięta twoim Słowem Pętającym. Zaznacz wybraną postać i kliknij „Nałóż”: dostaje stan Unieruchomienia z Siłą 1 i 1 więcej za każde Wzmocnienie, a gdy jest już Unieruchomiona, jej Siła Unieruchomienia rośnie o tyle samo (gdy żaden efekt nie zapisał jej Siły, dostaje nowy stan z tą Siłą). Siła zapisuje się w stanie i widać ją w opisie efektu na karcie postaci. Test Zwinności Unieruchomionej postaci (Wyzwolenie) bierze ją jako Trudność, a pod wynikiem jest przycisk: po udanym teście „Zdejmij” usuwa Unieruchomienie, a po nieudanym „Zapisz niższą Trudność” obniża Siłę o liczbę sukcesów. W trwającej Formule Pętającej przycisk „Nałóż” przy tym słowie jest na następnej karcie efektów, po kolejnej Intencji albo Zamknięciu. Gdy formuła już się skończyła, system karty nie pokaże: wtedy nałóż stan z HUD żetonu.*

Źródło: Postać, część „Magia Arkanów”.
