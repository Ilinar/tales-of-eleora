---
# Litania ze strony zasad. Szkielet z narzędzia magia-ze-strony: sprawdź Wezwania i dopisz efekt Doksologii w polu „czasowy”.
typ: litania
nazwa: Litania Natychmiastowej Odpowiedzi
poziom: 4
wezwania:
  - Stróżu Niebios
  - Promienna Włócznio
  - Święty Młot
# Litania Natychmiastowej Odpowiedzi: okno Ataku Okazyjnego ma pozycję „bez Reakcji” do końca bieżącej tury.
czasowy:
  tury: 1
  koniec: turaBiezaca
  efekty:
    - ulga: akcja
      nazwa: Atak Okazyjny
      koszt: bezReakcji
      opis: Pierwszy Atak Okazyjny przeciw każdemu przeciwnikowi do końca tury (Litania Natychmiastowej Odpowiedzi).
---
Do końca tury, pierwszy sprowokowany Atak Okazyjny przez każdego przeciwnika nie kosztuje reakcji.

*W Foundry: przycisk „Doksologia” przy tej Litanii zaczyna test o Trudności 3. Okno testu ostrzega, gdy trzy ostatnie Wezwania nie składają się na tę Litanię. Po udanej Doksologii zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie Doksologii: do końca tej tury okno ich Ataku Okazyjnego ma zaznaczoną pozycję, która nie odejmuje Reakcji. System nie pilnuje, czy to pierwszy Atak Okazyjny przeciw danemu przeciwnikowi: przy drugim przeciw temu samemu odznacz pozycję.*

Źródło: Postać, część „Magia Wiary”.
