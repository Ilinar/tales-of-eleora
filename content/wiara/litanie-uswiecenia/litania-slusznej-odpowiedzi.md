---
# Litania ze strony zasad. Szkielet z narzędzia magia-ze-strony: sprawdź Wezwania i dopisz efekt Doksologii w polu „czasowy”.
typ: litania
nazwa: Litania Słusznej Odpowiedzi
poziom: 6
wezwania:
  - Świetlista Tarcza
  - Obrońco Wiernych
  - Mocy Promieniejąca
# Doksologia: do następnej rundy okno ataku dotkniętego podnosi Atak do jego Obrony z Zasłoną (skrypt efektu).
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  skrypty: [slusznaOdpowiedz]
---
Atak dotkniętych tą doksologią rośnie do poziomu ich Obrony (wliczając w to premię z zasłony).

*W Foundry: przycisk „Doksologia” przy tej Litanii zaczyna test o Trudności 3. Okno testu ostrzega, gdy trzy ostatnie Wezwania nie składają się na tę Litanię. Zaznacz dotkniętych i kliknij „Nałóż” na karcie udanej Doksologii. Do początku twojej następnej tury okno ataku dotkniętego ma zaznaczoną pozycję „Litania Słusznej Odpowiedzi”: dodaje tyle kości, żeby atrybut i umiejętność ataku doszły do jego Obrony, razem z premią z Zasłony, jeśli jej użył. Pozostałe premie i kary ataku dochodzą do tej puli. Strona nie podaje czasu; przyjęto do końca rundy. Strona ma w Wezwaniach „Świetlista Tarczo”; tu Świetlista Tarcza, bo tak nazywa się Wezwanie.*

Źródło: Postać, część „Magia Wiary”.
