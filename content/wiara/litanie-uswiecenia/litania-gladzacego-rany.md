---
# Litania ze strony zasad. Szkielet z narzędzia magia-ze-strony: sprawdź Wezwania i dopisz efekt Doksologii w polu „czasowy”.
typ: litania
nazwa: Litania Gładzącego Rany
poziom: 4
wezwania:
  - Obrońco Wiernych
  - Ozdrowieńcze Promienie
  - Kojący Zmierzch
# Litania Gładzącego Rany: odporność na Krwawienie do końca rundy (do początku następnej tury rzucającego).
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - odpornoscNaStan: krwawienie
---
Do końca rundy dotknięci litanią nie mogą otrzymać znaczników Krwawienia.

*W Foundry: przycisk „Doksologia” przy tej Litanii zaczyna test o Trudności 3. Okno testu ostrzega, gdy trzy ostatnie Wezwania nie składają się na tę Litanię. Po udanej Doksologii zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie Doksologii: do początku twojej następnej tury nie dostają nowego Krwawienia, a czat pisze dlaczego. Krwawienie, które już mają, zostaje.*

Źródło: Postać, część „Magia Wiary”.
