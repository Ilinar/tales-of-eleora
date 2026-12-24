---
# Litania ze strony zasad. Szkielet z narzędzia magia-ze-strony: sprawdź Wezwania i dopisz efekt Doksologii w polu „czasowy”.
typ: litania
nazwa: Litania Nieudolnych
poziom: 4
wezwania:
  - Oślepiający Blasku
  - Obnażający Słabość
  - Poskromicielu Silnych
# Doksologia: chybiony atak dotkniętego daje na karcie przycisk Ataku Okazyjnego na niego. Strona nie podaje czasu;
# przyjęto do końca rundy.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  skrypty: [chybienieProwokuje]
---
Nietrafione Ataki dotkniętych doksologią prowokują Atak Okazyjny.

*W Foundry: przycisk „Doksologia” przy tej Litanii zaczyna test o Trudności 3. Okno testu ostrzega, gdy trzy ostatnie Wezwania nie składają się na tę Litanię. Zaznacz dotkniętych i kliknij „Nałóż” na karcie udanej Doksologii. Do początku twojej następnej tury, gdy atak dotkniętego chybi, karta ataku ma przycisk Ataku Okazyjnego na niego: atakuje postać z zaznaczonego żetonu, a bez zaznaczenia twoja postać, i zużywa Reakcję. Kto stoi obok, system nie sprawdza. Strona nie podaje czasu; przyjęto do końca rundy.*

Źródło: Postać, część „Magia Wiary”.
