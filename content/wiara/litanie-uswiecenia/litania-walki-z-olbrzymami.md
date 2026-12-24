---
# Litania ze strony zasad. Szkielet z narzędzia magia-ze-strony: sprawdź Wezwania i dopisz efekt Doksologii w polu „czasowy”.
typ: litania
nazwa: Litania Walki z Olbrzymami
poziom: 5
wezwania:
  - Prowadzący me dłonie
  - Stróżu Niebios
  - Ostrze Światła
# Litania Walki z Olbrzymami: darmowy Atak Okazyjny na liście akcji; strona nie podaje czasu, przyjęto do końca rundy.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  # Chybiony atak na dotkniętego daje na karcie ataku przycisk jego darmowego Ataku Okazyjnego.
  skrypty: [okazjaPoChybieniu]
  efekty:
    - darmowe: atakOkazyjny
      opis: Darmowy Atak Okazyjny po każdym ataku na ciebie, który cię nie dosięgnie (Litania Walki z Olbrzymami).
---
Każdy dotknięty tą doksologią może wykonać darmowy Atak Okazyjny po każdym wymierzonym w nich ataku który ich nie dosięgnie

*W Foundry: przycisk „Doksologia” przy tej Litanii zaczyna test o Trudności 3. Okno testu ostrzega, gdy trzy ostatnie Wezwania nie składają się na tę Litanię. Po udanej Doksologii zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie Doksologii: do początku twojej następnej tury, gdy atak na dotkniętego chybi, karta ataku ma przycisk jego darmowego Ataku Okazyjnego na atakującego (nie zużywa Reakcji). Ten sam darmowy Atak Okazyjny jest na jego liście akcji. Zasięgu system nie sprawdza. Strona nie podaje czasu; przyjęto do końca rundy.*

Źródło: Postać, część „Magia Wiary”.
