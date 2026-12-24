---
# Litania ze strony zasad. Szkielet z narzędzia magia-ze-strony: sprawdź Wezwania i dopisz efekt Doksologii w polu „czasowy”.
typ: litania
nazwa: Litania Nieuchronnej Kary
poziom: 4
wezwania:
  - Ostrze Światła
  - Ognisty Miecz
  - Święty Młot
# Litania Nieuchronnej Kary: darmowy Atak na liście akcji; wykonuje się go od razu, przycisk znika na początku następnej tury rzucającego.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - darmowe: atak
      opis: Jeden darmowy Atak od razu po Doksologii (Litania Nieuchronnej Kary).
---
Dotknięci Doksologią mogą natychmiast wykonać darmowy Atak.

*W Foundry: przycisk „Doksologia” przy tej Litanii zaczyna test o Trudności 3. Okno testu ostrzega, gdy trzy ostatnie Wezwania nie składają się na tę Litanię. Po udanej Doksologii zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie Doksologii: dostają na liście akcji przycisk darmowego Ataku; wykonaj nim od razu jeden atak. Przycisk znika na początku twojej następnej tury.*

Źródło: Postać, część „Magia Wiary”.
