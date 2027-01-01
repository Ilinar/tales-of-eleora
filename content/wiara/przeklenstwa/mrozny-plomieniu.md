---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Mroźny Płomieniu
rodzajZaklecia: swiatla
poziom: 3
# Mroźny Płomieniu: Zmrożenie 1 i 1 poziom więcej za każde Wzmocnienie (najwyżej 3).
# Zmrożenie kończy się samo według zasad stanu, więc bez limitu tur.
czasowy:
  tury: 0
  stany:
    - stan: zmrozenie
    - stan: zmrozenie
      rosnie: true
---
To Wezwanie nakłada jeden poziom Zmrożenia.

**Wzmocnienie:** Każde wzmocnienie nakłada kolejny poziom Zamrożenia.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: dostają Zmrożenie 1 i o 1 poziom więcej za każde Wzmocnienie (najwyżej 3). Pole „Liczba Wzmocnień” jest już wypełnione. Zmrożenie znika według zasad tego stanu. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
