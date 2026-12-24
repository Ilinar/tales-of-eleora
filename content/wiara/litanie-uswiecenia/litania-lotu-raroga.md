---
# Litania ze strony zasad. Szkielet z narzędzia magia-ze-strony: sprawdź Wezwania i dopisz efekt Doksologii w polu „czasowy”.
typ: litania
nazwa: Litania Lotu Raroga
poziom: 5
wezwania:
  - Oczyszczające Tchnienie
  - Światło Ukojenia
  - Ozdrowieńcze Promienie
# Litania Lotu Raroga: odporność na każdą Przypadłość negatywną do końca rundy (do początku następnej tury rzucającego).
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - odpornoscNaStan: negatywne
---
Do końca rundy negatywne efekt dotykające objętych doksologią nie działają.

*W Foundry: przycisk „Doksologia” przy tej Litanii zaczyna test o Trudności 3. Okno testu ostrzega, gdy trzy ostatnie Wezwania nie składają się na tę Litanię. Po udanej Doksologii zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie Doksologii: do początku twojej następnej tury nie dostają nowych stanów negatywnych (Przypadłości), a czat pisze dlaczego. Kar z efektów, które nie są stanami (np. mniej kości z zaklęcia), i stanów, które już mają, system nie wyłącza: te pomija MG.*

Źródło: Postać, część „Magia Wiary”.
