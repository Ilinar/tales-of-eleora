---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Bezlitosny Obserwatorze
rodzajZaklecia: swiatla
poziom: 1
# Bezlitosny Obserwatorze: −1 kość do testów Medycyny przez rundę i 1 więcej za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - pula: medycyna
      wartosc: -1
    - pula: medycyna
      wartosc: -1
      rosnie: true
---
To Wezwanie przyznaje karę jednej kostki do testów Medycyny.

**Wzmocnienie:** Każde wzmocnienie zwiększa premię o 1.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: dostają karę do testów Medycyny do początku twojej następnej tury. Pole „Liczba Wzmocnień” jest już wypełnione. Wzmocnienie zwiększa karę, choć strona pisze o premii. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
