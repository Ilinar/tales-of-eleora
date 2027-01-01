---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Kokon
rodzajZaklecia: kontroli
poziom: 6
# Kokon: Paraliż do końca zaklęcia (bez limitu tur, do usunięcia ręcznie)
# i 6 obrażeń Ogłuszających (typ obuchowe) za każde Wzmocnienie.
czasowy:
  tury: 0
  wymagaCelu: unieruchomienie
  wymagaPoziomu: 3
  stany:
    - stan: paraliz
  obrazenia:
    - typ: obuchowe
      wartosc: 6
      rosnie: true
---
Wybierz jedną postać dotkniętą twoim Słowem Pętającym posiadającą 3 poziomy Unieruchomienia. Postać zostaje Sparaliżowana do końca trwania zaklęcia.

**Wzmocnienie:** Każde wzmocnienie zadaje 6 obrażeń ogłuszających.

*W Foundry: to Wolne Słowo nie zajmuje miejsca w formule. Użyj go, gdy choć jedna postać jest dotknięta twoim Słowem Pętającym. Wybierz postać z 3 poziomami Unieruchomienia. Gdy przy użyciu słowa wskazujesz (klawisz T) postać z mniejszą liczbą poziomów, system ostrzega, ale niczego nie blokuje. Zaznacz ją i kliknij „Nałóż”: dostaje Paraliż, a za każde Wzmocnienie 6 obrażeń Ogłuszających (pole „Liczba Wzmocnień”). W trwającej Formule Pętającej przycisk „Nałóż” przy tym słowie jest na następnej karcie efektów, po kolejnej Intencji albo Zamknięciu. Gdy formuła już się skończyła, system karty nie pokaże: wtedy nałóż Paraliż z HUD żetonu. Gdy zaklęcie się skończy, usuń efekt z karty celu.*

Źródło: Postać, część „Magia Arkanów”.
