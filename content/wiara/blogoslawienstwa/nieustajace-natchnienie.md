---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Nieustające Natchnienie
rodzajZaklecia: swiatla
poziom: 2
# Nieustające Natchnienie: 1 kość Inspiracji i 1 więcej za każde Wzmocnienie (najwyżej 3), przez rundę.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  stany:
    - stan: inspiracja
    - stan: inspiracja
      rosnie: true
---
To wezwanie daje każdemu w obszarze jedną kość Inspiracji.

**Wzmocnienie:** Każde wzmocnienie dodaje dodatkową kość Inspiracji

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: dostają kość Inspiracji i kolejną za każde Wzmocnienie (najwyżej 3). Pole „Liczba Wzmocnień” jest już wypełnione. Niewykorzystane kości przepadają na końcu najbliższej tury postaci, a najpóźniej na początku twojej następnej tury. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
