---
# Litania ze strony zasad. Szkielet z narzędzia magia-ze-strony: sprawdź Wezwania i dopisz efekt Doksologii w polu „czasowy”.
typ: litania
nazwa: Litania Palącego Wrogów
poziom: 3
wezwania:
  - Ognisty Miecz
  - Ostrze Światła
  - Obrońco Wiernych
# Litania Palącego Wrogów: następny Atak dotkniętego zadaje 1 obrażenie więcej za każdy poziom Podpalenia celu
# (liczbę wpisuje okno ataku); po tym ataku efekt znika.
czasowy:
  tury: 0
  trwaDo: walka
  jednorazowy: test
  efekty:
    - bron: obrazenia
      wartosc: 1
      zaKazde: podpalenieCelu
---
Następny Atak dotkniętych Doksologią zada dodatkowe obrażenia równe poziomowi Podpalenia na przeciwniku.

*W Foundry: przycisk „Doksologia” przy tej Litanii zaczyna test o Trudności 3. Okno testu ostrzega, gdy trzy ostatnie Wezwania nie składają się na tę Litanię. Po udanej Doksologii zaznacz dotknięte postacie i kliknij „Nałóż” na karcie Doksologii. Okno następnego Ataku każdej z nich ma pozycję Litanii, która dolicza tyle obrażeń, ile poziomów Podpalenia ma cel, i zaznaczoną pozycję „Zużyj”. Po tym ataku efekt znika. Gdy następnym testem postaci nie jest Atak, odznacz „Zużyj”, żeby efekt został.*

Źródło: Postać, część „Magia Wiary”.
