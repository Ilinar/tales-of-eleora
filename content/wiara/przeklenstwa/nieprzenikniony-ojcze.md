---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Nieprzenikniony Ojcze
rodzajZaklecia: swiatla
poziom: 1
# Nieprzenikniony Ojcze: −1 kość do testów Akrobatyki i Atletyki przez rundę i 1 więcej za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - pula: akrobatyka
      wartosc: -1
    - pula: akrobatyka
      wartosc: -1
      rosnie: true
    - pula: atletyka
      wartosc: -1
    - pula: atletyka
      wartosc: -1
      rosnie: true
---
To Wezwanie przyznaje karę jednej kostki do testów Akrobatyki i Atletyki.

**Wzmocnienie:** Każde wzmocnienie zwiększa premię o 1.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: dostają karę do testów Akrobatyki i Atletyki do początku twojej następnej tury. Pole „Liczba Wzmocnień” jest już wypełnione. Wzmocnienie zwiększa karę, choć strona pisze o premii. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
