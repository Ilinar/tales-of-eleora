---
# Litania ze strony zasad. Szkielet z narzędzia magia-ze-strony: sprawdź Wezwania i dopisz efekt Doksologii w polu „czasowy”.
typ: litania
nazwa: Litania Świętego Ognia
poziom: 4
wezwania:
  - Niosący Pożogę
  - Otępiająca Światłości
  - Miażdżący Wrogów
# Litania Świętego Ognia: „Nałóż” zadaje dotkniętemu nieuniknione Obrażenia Fizyczne równe jego poziomowi Podpalenia.
czasowy:
  obrazenia:
    - typ: fizyczne
      wartosc: 1
      zaStanCelu: podpalenie
      nieuniknione: true
---
Dotknięci doksologią otrzymują obrażenia równe ilości poziomów Podpalenia.

*W Foundry: przycisk „Doksologia” przy tej Litanii zaczyna test o Trudności 3. Okno testu ostrzega, gdy trzy ostatnie Wezwania nie składają się na tę Litanię. Po udanej Doksologii zaznacz dotknięte postacie i kliknij „Nałóż” na karcie Doksologii: każda dostaje nieuniknione Obrażenia Fizyczne równe swojemu poziomowi Podpalenia. Postać bez Podpalenia nic nie dostaje. Strona nie podaje rodzaju obrażeń, więc system liczy je jak obrażenia od samego Podpalenia (pytanie do autora).*

Źródło: Postać, część „Magia Wiary”.
