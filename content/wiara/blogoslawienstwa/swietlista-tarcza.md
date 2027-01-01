---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Świetlista Tarcza
rodzajZaklecia: swiatla
poziom: 2
# Świetlista Tarcza: Zasłona i Parowanie o 1 większe przez rundę i o 1 więcej za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - statystyka: zaslona
      wartosc: 1
    - statystyka: zaslona
      wartosc: 1
      rosnie: true
    - statystyka: parowanie
      wartosc: 1
    - statystyka: parowanie
      wartosc: 1
      rosnie: true
---
Wezwania Świetlistego Dysku zwiększają o 1 bonus do Obrony wynikające z użycia Zasłony bądź Parowania.

**Wzmocnienie:** Każde wzmocnienie zwiększa bonus z Tarczy o 1.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: ich Zasłona i Parowanie dają do Obrony o 1 więcej do początku twojej następnej tury. Pole „Liczba Wzmocnień” jest już wypełnione. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
