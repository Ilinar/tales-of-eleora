---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Ozdrowieńcze Promienie
rodzajZaklecia: swiatla
poziom: 4
# Ozdrowieńcze Promienie: leczy 2 punkty obrażeń i 2 więcej za każde Wzmocnienie (Magiczne Leczenie).
czasowy:
  obrazenia:
    - typ: leczenie
      wartosc: 2
    - typ: leczenie
      wartosc: 2
      rosnie: true
---
Wezwania Ozdrowieńczych Promieni leczą 2 punkty Obrażeń Fizycznych zdrowia każdemu w jej obszarze.

**Wzmocnienie:** Każde wzmocnienie leczy 2 dodatkowy punkt obrażeń.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: każda leczy 2 punkty obrażeń i 2 więcej za każde Wzmocnienie. Pole „Liczba Wzmocnień” jest już wypełnione. Leczenie liczy się do Magicznego Leczenia celu i zdejmuje najpierw obrażenia Fizyczne. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
