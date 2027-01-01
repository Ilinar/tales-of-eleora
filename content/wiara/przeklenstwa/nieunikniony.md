---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Nieunikniony
rodzajZaklecia: swiatla
poziom: 2
# Nieunikniony: −1 kość do Uniku, Parowania i Odskoku przez rundę i 1 więcej za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - pula: unik
      wartosc: -1
    - pula: unik
      wartosc: -1
      rosnie: true
    - pula: parowanie
      wartosc: -1
    - pula: parowanie
      wartosc: -1
      rosnie: true
    - pula: odskok
      wartosc: -1
    - pula: odskok
      wartosc: -1
      rosnie: true
---
To Wezwanie przyznaje karę 1 kostki do Uników, Parowania i Odskoku.

**Wzmocnienie:** Każde wzmocnienie zwiększa karę o 1.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: dostają karę do Uniku, Parowania i Odskoku do początku twojej następnej tury. Pole „Liczba Wzmocnień” jest już wypełnione. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
