---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Łamaczu Świata
rodzajZaklecia: swiatla
poziom: 4
# Łamaczu Świata: Pancerz i Odporność o 1 mniejsze przez rundę i o 1 mniej za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - statystyka: pancerz
      wartosc: -1
    - statystyka: pancerz
      wartosc: -1
      rosnie: true
    - statystyka: odpornosc
      wartosc: -1
    - statystyka: odpornosc
      wartosc: -1
      rosnie: true
---
Wezwania tej modlitwy, zmniejszają Pancerz i Odporność 1 wszystkich w jej obszarze.

**Wzmocnienie:** Każde wzmocnienie zmniejsza Pancerz i Odporność wszystkich w obszarze o 1.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: ich Pancerz i Odporność są o 1 niższe do początku twojej następnej tury. Pole „Liczba Wzmocnień” jest już wypełnione. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
