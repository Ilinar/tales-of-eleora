---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Przeklinający Wrogów
rodzajZaklecia: swiatla
poziom: 5
# Przeklinający Wrogów: każda Przypadłość celu z poziomami rośnie o 1 i o 1 więcej za każde Wzmocnienie.
czasowy:
  tury: 0
  podnies:
    - stan: posiadane
      poziom: 1
    - stan: posiadane
      poziom: 1
      rosnie: true
---
Wezwania tej Litanii nakładają dodatkowy poziom do wszystkich posiadanych przez cel Przypadłości.

**Wzmocnienie:** Każde wzmocnienie nakłada dodatkowy Poziom każdej z tych przypadłości.

*W Foundry: zaznacz cele i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: każda Przypadłość z poziomami, którą cel już ma, rośnie o 1 poziom i o 1 więcej za każde Wzmocnienie (pole „Liczba Wzmocnień” jest już wypełnione), a czat wypisuje zmiany. Odporność celu na stan działa. Prawy klik na napisie „Nałożono” cofa zmianę. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
