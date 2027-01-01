---
# Emanacja złożona ze strony zasad: Wstręt powstaje z Gniewu i Smutku, a pole wymaganaMoc podaje Moc każdej z nich.
typ: emanacja
nazwa: Zgniecenie
rodzajZaklecia: kinetyczne
poziom: 4
wymaganaMoc:
  gniew: 3
  smutek: 1
# Zgniecenie: 5 obrażeń Ogłuszających (w systemie typ obuchowe) i 5 więcej za każde Wzmocnienie oraz Powalenie
# (Obalenie; bez limitu tur, zdejmuje się po wstaniu).
czasowy:
  tury: 0
  stany:
    - stan: powalenie
  obrazenia:
    - typ: obuchowe
      wartosc: 5
    - typ: obuchowe
      wartosc: 5
      rosnie: true
obszar: { ksztalt: stozek, metry: 3, zaPrzesycenie: 2 }   # stożek 3 m z obrazka na stronie; rośnie o 2 m za Przesycenie
---
Siła twojej pogardy wgniata przeciwników w ziemie. Wszystkie postacie w stożku otrzymują 5 obrażenia Ogłuszające i zostają Obalone. Jeśli postać nosi Ciężki Pancerz otrzymuje 3 dodatkowe obrażenia.

**Podniesienie:** Każde wzmocnienie zwiększa zasięg zaklęcia o 2 metry.

**Wzmocnienie:** Każde wzmocnienie zaklęcia zwiększa obrażenia o 5.

*W Foundry: kliknij „Połóż obszar” na karcie Wyładowania i połóż stożek długi na 3 metry. Ustaw kursor na swoim polu, bo stożek zaczyna się na polu obok. Kółko myszy z wciśniętym Ctrl go obraca. Postacie w stożku staną się celami. „Nałóż” na tej samej karcie zadaje im obrażenia i je powala, a pole „Liczba Wzmocnień” jest już wypełnione. 3 dodatkowe obrażenia postaci w Ciężkim Pancerzu zadaje gracz. Powalenie zdejmij z karty, gdy postać wstanie. Za każde Przesycenie system wydłuża stożek o 2 metry.*

Źródło: Postać, część „Emanacje”.
