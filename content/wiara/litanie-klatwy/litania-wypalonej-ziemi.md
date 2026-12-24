---
# Litania ze strony zasad. Szkielet z narzędzia magia-ze-strony: sprawdź Wezwania i dopisz efekt Doksologii w polu „czasowy”.
typ: litania
nazwa: Litania Wypalonej Ziemi
poziom: 5
wezwania:
  - Światku Słabości
  - Niszczący Nieczystych
  - Niosący Pożogę
# Doksologia: karta ataku na dotkniętego dolicza punkt Zatrucia za każde Obrażenie Fizyczne. Strona nie podaje czasu;
# przyjęto do końca rundy.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  skrypty: [zatruciePoFizycznych]
---
Dotknięci Doksologią otrzymują 1 punkt Zatrucia za każdy punkt Obrażeń Fizycznych.

*W Foundry: przycisk „Doksologia” przy tej Litanii zaczyna test o Trudności 3. Okno testu ostrzega, gdy trzy ostatnie Wezwania nie składają się na tę Litanię. Zaznacz dotkniętych i kliknij „Nałóż” na karcie udanej Doksologii. Do początku twojej następnej tury karta ataku, który trafi dotkniętego, ma osobną pozycję Zatrucia: tyle punktów, ile Obrażeń Fizycznych zadaje atak po Pancerzu; „Zadaj obrażenia” daje je razem z obrażeniami. Obrażeń Fizycznych spoza karty ataku (zaklęcia, Krwawienie) system nie liczy. Strona nie podaje czasu; przyjęto do końca rundy.*

Źródło: Postać, część „Magia Wiary”.
