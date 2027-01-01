---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Bezlitosny Kowalu
rodzajZaklecia: swiatla
poziom: 6
# Bezlitosny Kowalu: −2 kości do rzutów z Siłą, Zręcznością i Krzepą przez rundę i 2 więcej za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - pula: sila
      wartosc: -2
    - pula: sila
      wartosc: -2
      rosnie: true
    - pula: zrecznosc
      wartosc: -2
    - pula: zrecznosc
      wartosc: -2
      rosnie: true
    - pula: krzepa
      wartosc: -2
    - pula: krzepa
      wartosc: -2
      rosnie: true
---
Wezwania tej Litanii nakładają karę 2 kostek do testów opartych na atrybutach fizycznych.

**Wzmocnienie:** Każde wzmocnienie nakłada dodatkowe 2 punkty kary.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: do początku twojej następnej tury mają karę do testów z Siłą, Zręcznością i Krzepą. Pole „Liczba Wzmocnień” jest już wypełnione. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
