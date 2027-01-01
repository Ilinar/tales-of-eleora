---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Wszechobecny Obserwatorze
rodzajZaklecia: swiatla
poziom: 6
# Wszechobecny Obserwatorze: +1 kość do wszystkich testów przez rundę i 1 więcej za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - pula: test
      wartosc: 1
    - pula: test
      wartosc: 1
      rosnie: true
---
Dotknięci tym wezwaniem otrzymują premię 1 kostki do wszystkich testów.

**Wzmocnienie:** Każde wzmocnienie zwiększa premię o 1.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: dostają premię do wszystkich testów do początku twojej następnej tury. Pole „Liczba Wzmocnień” jest już wypełnione. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
