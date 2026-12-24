---
# Litania ze strony zasad. Szkielet z narzędzia magia-ze-strony: sprawdź Wezwania i dopisz efekt Doksologii w polu „czasowy”.
typ: litania
nazwa: Litania Nieuniknionego Ognia
poziom: 3
wezwania:
  - Obrońco Wiernych
  - Wschodzące Słońce
  - Ognisty Miecz
# Doksologia: do następnej rundy chybiony atak dotkniętego daje na karcie przycisk Podpalenia (skrypt efektu).
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  skrypty: [podpaleniePrzyPudle]
---
Do następnej rundy, nawet nietrafione ataki popalają przeciwników za pomocą Ognistego Miecza.

*W Foundry: przycisk „Doksologia” przy tej Litanii zaczyna test o Trudności 3. Okno testu ostrzega, gdy trzy ostatnie Wezwania nie składają się na tę Litanię. Zaznacz dotkniętych i kliknij „Nałóż” na karcie udanej Doksologii. Do początku twojej następnej tury, gdy atak dotkniętego chybi, karta ataku ma przycisk „Nałóż: Podpalenie” (1 poziom) na cel. Czy dotknięty ma Ognisty Miecz, system nie sprawdza.*

Źródło: Postać, część „Magia Wiary”.
