---
# Litania ze strony zasad. Szkielet z narzędzia magia-ze-strony: sprawdź Wezwania i dopisz efekt Doksologii w polu „czasowy”.
typ: litania
nazwa: Litania Nadchodzącego Gniewu
poziom: 2
wezwania:
  - Wschodzące Słońce
  - Świetlista Tarcza
  - Ostrze Światła
# Litania Nadchodzącego Gniewu: Atak Okazyjny na liście reakcji, podświetlony po Szarży w tej turze (droga żetonu).
czasowy:
  tury: 1
  efekty:
    - reakcja: Atak Okazyjny (Litania Nadchodzącego Gniewu)
      atak: okazyjny
      gdy: poSzarzy
      opis: Po twojej Szarży w tej turze, Atak Okazyjny.
---
Dotknięci Doksologią mogą wykonać Atak Okazyjny po wykonaniu Szarży.

*W Foundry: przycisk „Doksologia” przy tej Litanii zaczyna test o Trudności 3. Okno testu ostrzega, gdy trzy ostatnie Wezwania nie składają się na tę Litanię. Po udanej Doksologii zaznacz dotkniętych i kliknij „Nałóż” na karcie Doksologii: do początku twojej następnej tury mają na liście reakcji Atak Okazyjny. W walce przycisk się podświetla, gdy żeton postaci przebył w tej turze Szarżę; bez niej użycie tylko ostrzega. Strona nie podaje czasu; przyjęto do końca rundy.*

Źródło: Postać, część „Magia Wiary”.
