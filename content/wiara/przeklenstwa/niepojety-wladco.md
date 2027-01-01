---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Niepojęty Władco
rodzajZaklecia: swiatla
poziom: 1
# Niepojęty Władco: −1 kość do testów Percepcji przez rundę i 1 więcej za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - pula: percepcja
      wartosc: -1
    - pula: percepcja
      wartosc: -1
      rosnie: true
---
To Wezwanie przyznaje karę jednej kostki do testów Percepcji.

**Wzmocnienie:** Każde wzmocnienie zwiększa karę o 1.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: dostają karę do testów Percepcji do początku twojej następnej tury. Pole „Liczba Wzmocnień” jest już wypełnione. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
