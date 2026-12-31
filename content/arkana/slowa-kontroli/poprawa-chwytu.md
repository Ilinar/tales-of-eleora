---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Poprawa Chwytu
rodzajZaklecia: kontroli
poziom: 2
# Poprawa Chwytu: Unieruchomienie do Wyzwolenia (bez limitu tur) z Siłą 2 i 2 więcej za każde Wzmocnienie;
# postać już Unieruchomiona dostaje tyle Siły zamiast nowego stanu (silaDodaj).
czasowy:
  tury: 0
  stany:
    - stan: unieruchomienie
      sila: 2
      silaRosnie: 2
      silaDodaj: true
---
Unieruchamiasz lub zwiększasz siłę już istniejącego Unieruchomienia o 2 wszystkich dotkniętych twoją Projekcją Pętającą.

**Wzmocnienie:** Każde wzmocnienie zwiększa siłę Unieruchomienia o 2.

*W Foundry: to Wolne Słowo nie zajmuje miejsca w formule. Użyj go, gdy choć jedna postać jest dotknięta twoim Słowem Pętającym. Zaznacz postacie dotknięte Projekcją Pętającą i kliknij „Nałóż”: dostają stan Unieruchomienia z Siłą 2 i 2 więcej za każde Wzmocnienie, a te już Unieruchomione dostają tyle Siły Unieruchomienia więcej (gdy żaden efekt nie zapisał ich Siły, dostają nowy stan z tą Siłą). Siła zapisuje się w stanie i widać ją w opisie efektu na karcie postaci. Test Zwinności Unieruchomionej postaci (Wyzwolenie) bierze ją jako Trudność, a pod wynikiem jest przycisk: po udanym teście „Zdejmij” usuwa Unieruchomienie, a po nieudanym „Zapisz niższą Trudność” obniża Siłę o liczbę sukcesów. W trwającej Formule Pętającej przycisk „Nałóż” przy tym słowie jest na następnej karcie efektów, po kolejnej Intencji albo Zamknięciu. Gdy formuła już się skończyła, system karty nie pokaże: wtedy nałóż stan z HUD żetonu.*

Źródło: Postać, część „Magia Arkanów”.
