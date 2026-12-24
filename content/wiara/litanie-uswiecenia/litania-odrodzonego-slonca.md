---
# Litania ze strony zasad. Szkielet z narzędzia magia-ze-strony: sprawdź Wezwania i dopisz efekt Doksologii w polu „czasowy”.
typ: litania
nazwa: Litania Odrodzonego Słońca
poziom: 6
wezwania:
  - Kojący Zmierzch
  - Ozdrowieńcze Promienie
  - Boska Opatrzności
# Litania Odrodzonego Słońca: 3 punkty Zdrowia (Magiczne Leczenie) dla nieprzytomnych w obszarze i koniec Nieprzytomności.
czasowy:
  tury: 0
  obrazenia:
    - typ: leczenie
      wartosc: 3
  zdejmij:
    - stan: nieprzytomnosc
---
Ta doksologia pozwala przywrócić świadomość wszystkim nieprzytomnym w jej obszarze – przywracając im 3 punkty życia.

*W Foundry: przycisk „Doksologia” przy tej Litanii zaczyna test o Trudności 3. Okno testu ostrzega, gdy trzy ostatnie Wezwania nie składają się na tę Litanię. Po udanej Doksologii zaznacz tylko nieprzytomnych w obszarze Inwokacji i kliknij „Nałóż” na karcie Doksologii: każdy odzyskuje 3 punkty Zdrowia, które liczą się do Magicznego Leczenia, i traci Nieprzytomność.*

Źródło: Postać, część „Magia Wiary”.
