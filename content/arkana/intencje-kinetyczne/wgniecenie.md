---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Wgniecenie
rodzajZaklecia: kinetyczne
poziom: 4
# Wgniecenie: Powalenie (bez limitu tur, zdejmuje się po wstaniu) i 5 obrażeń Ogłuszających (typ obuchowe)
# za każde Wzmocnienie.
czasowy:
  tury: 0
  stany:
    - stan: powalenie
  obrazenia:
    - typ: obuchowe
      wartosc: 5
      rosnie: true
---
W odróżnieniu od nacisku wgniecenie wyzwala potężną moc kinetyczną, która dosłownie wgniata przeciwników w ziemie – powalając ich.

**Wzmocnienie:** Każde wzmocnienie wymusza na celu ruch o 5 metrów w dół – co można przełożyć na 5 obrażeń Ogłuszających.

*W Foundry: „Nałóż” na karcie efektów formuły powala zaznaczone cele i zadaje im obrażenia za Wzmocnienia; pole „Ile razy” ma liczbę Wzmocnień tego słowa. Powalenie zdejmij z karty, gdy postać wstanie.*

Źródło: Postać, część „Magia Arkanów”.
