---
# Litania ze strony zasad. Szkielet z narzędzia magia-ze-strony: sprawdź Wezwania i dopisz efekt Doksologii w polu „czasowy”.
typ: litania
nazwa: Litania Zagrzewającego do Boju
poziom: 5
wezwania:
  - Ostrze Światła
  - Święty Młot
  - Potęgo Nieopisana
# Litania Zagrzewającego do Boju: reakcje bojowe broni bez Reakcji do końca rundy.
czasowy:
  tury: 1
  efekty:
    - ulga: reakcjaBojowa
      koszt: bezReakcji
      opis: Przed każdym atakiem do końca rundy (Litania Zagrzewającego do Boju).
---
Każdy dotknięty tą doksologią do końca rundy przed każdym atakiem, może wykonać darmową reakcje bojową.

*W Foundry: przycisk „Doksologia” przy tej Litanii zaczyna test o Trudności 3. Okno testu ostrzega, gdy trzy ostatnie Wezwania nie składają się na tę Litanię. Po udanej Doksologii zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie Doksologii: do początku twojej następnej tury reakcje bojowe ich broni nie odejmują Reakcji. System nie sprawdza, czy reakcja poprzedza atak.*

Źródło: Postać, część „Magia Wiary”.
