---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Panie Umysłów
rodzajZaklecia: swiatla
poziom: 6
# Panie Umysłów: −2 kości do rzutów z Wolą, Charyzmą, Intuicją i Intelektem przez rundę i 2 więcej za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - pula: wola
      wartosc: -2
    - pula: wola
      wartosc: -2
      rosnie: true
    - pula: charyzma
      wartosc: -2
    - pula: charyzma
      wartosc: -2
      rosnie: true
    - pula: intuicja
      wartosc: -2
    - pula: intuicja
      wartosc: -2
      rosnie: true
    - pula: intelekt
      wartosc: -2
    - pula: intelekt
      wartosc: -2
      rosnie: true
---
Wezwania tej Litanii nakładają karę 2 kostek do testów opartych na atrybutach psychicznych.

**Wzmocnienie:** Każde wzmocnienie nakłada dodatkowe 2 punkty kary.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: do początku twojej następnej tury mają karę do testów z Wolą, Charyzmą, Intuicją i Intelektem. Pole „Liczba Wzmocnień” jest już wypełnione. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
