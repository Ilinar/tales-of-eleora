---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Światło Ukojenia
rodzajZaklecia: swiatla
poziom: 5
# Światło Ukojenia: zdejmuje 1 poziom Zmęczenia i 1 więcej za każde Wzmocnienie.
czasowy:
  zdejmij:
    - stan: zmeczenie
      poziom: 1
    - stan: zmeczenie
      poziom: 1
      rosnie: true
---
Wezwania tej Litanii, usuwają 1 punkt Zmęczenia.

**Wzmocnienie:** Każde wzmocnienie usuwa dodatkowy punkt Zmęczenia.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: każda postać traci 1 punkt Zmęczenia i 1 więcej za każde Wzmocnienie (pole „Liczba Wzmocnień”). U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
