---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Nieuchronny Gniewie
rodzajZaklecia: swiatla
poziom: 2
# Nieuchronny Gniewie: −1 Obrony przez rundę i 1 więcej za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - statystyka: obrona
      wartosc: -1
    - statystyka: obrona
      wartosc: -1
      rosnie: true
---
Zmniejsza Obronę wszystkich dotkniętych wezwaniem o 1.

**Wzmocnienie:** Każde wzmocnienie zmniejsza Obronę wszystkich w obszarze o 1.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: ich Obrona jest o 1 niższa do początku twojej następnej tury. Pole „Liczba Wzmocnień” jest już wypełnione. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
