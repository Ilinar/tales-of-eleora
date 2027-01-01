---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Dawco Ciepła i Zimna
rodzajZaklecia: swiatla
poziom: 1
# Dawco Ciepła i Zimna: zdejmuje 1 poziom Zmrożenia i Podpalenia i po 1 więcej za każde Wzmocnienie.
czasowy:
  zdejmij:
    - stan: zmrozenie
      poziom: 1
    - stan: zmrozenie
      poziom: 1
      rosnie: true
    - stan: podpalenie
      poziom: 1
    - stan: podpalenie
      poziom: 1
      rosnie: true
---
To Wezwanie wywołuje ciepło ogrzewając wszystkich w jego obszarze – usuwa jeden poziom Zmrożenia i Podpalenia.

**Wzmocnienie:** Każde wzmocnienie usuwa kolejny poziom Zamrożenia i Podpalenia.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: każda postać traci 1 poziom Zmrożenia i 1 poziom Podpalenia, a za każde Wzmocnienie jeszcze po 1 (pole „Liczba Wzmocnień”). Czat podaje, co zdjęto, a prawy klik na napisie „Nałożono” przywraca stany. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
