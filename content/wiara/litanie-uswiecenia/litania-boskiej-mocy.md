---
# Litania ze strony zasad. Szkielet z narzędzia magia-ze-strony: sprawdź Wezwania i dopisz efekt Doksologii w polu „czasowy”.
typ: litania
nazwa: Litania Boskiej Mocy
poziom: 5
wezwania:
  - Prowadzący me dłonie
  - Święta Obecności
  - Potęgo Nieopisana
# Litania Boskiej Mocy: przycisk darmowej akcji (+1 Akcja) na liście akcji; znika po użyciu.
czasowy:
  tury: 1
  jednorazowy: uzycie
  efekty:
    - darmowe: dodatkowaAkcja
      nazwa: Darmowa akcja (Litania Boskiej Mocy)
      opis: Wykonaj ją od razu.
---
Każdy dotknięty doksologią może natychmiast wykonać jedna darmową akcję.

*W Foundry: przycisk „Doksologia” przy tej Litanii zaczyna test o Trudności 3. Okno testu ostrzega, gdy trzy ostatnie Wezwania nie składają się na tę Litanię. Po udanej Doksologii zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie Doksologii: dostają na liście akcji przycisk „Darmowa akcja”. Kliknięcie dodaje jedną Akcję, którą od razu wydajesz na wybrane działanie, a przycisk znika. Nieużyty przycisk znika na początku następnej tury rzucającego.*

Źródło: Postać, część „Magia Wiary”.
