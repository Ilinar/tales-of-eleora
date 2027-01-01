---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Przygniatająca Obecność
rodzajZaklecia: swiatla
poziom: 6
# Przygniatająca Obecność: 1 punkt Zmęczenia i 1 więcej za każde Wzmocnienie.
# Zmęczenie zostaje bez limitu tur, do usunięcia ręcznie.
czasowy:
  tury: 0
  stany:
    - stan: zmeczenie
    - stan: zmeczenie
      rosnie: true
---
Wszyscy w zasięgu zaklęcia otrzymują 1 punkt Zmęczenia.

**Wzmocnienie:** Każde wzmocnienie nakłada kolejny punkt Zmęczenia.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: dostają punkt Zmęczenia i jeszcze jeden za każde Wzmocnienie. Pole „Liczba Wzmocnień” jest już wypełnione. System liczy najwyżej 5 punktów Zmęczenia. Zmęczenie zostaje, dopóki ktoś nie zdejmie go z karty. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
