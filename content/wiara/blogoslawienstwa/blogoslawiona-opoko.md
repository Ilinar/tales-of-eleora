---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Błogosławiona Opoko
rodzajZaklecia: swiatla
poziom: 4
# Błogosławiona Opoko: Pancerz i Odporność o 1 większe przez rundę i o 1 więcej za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - statystyka: pancerz
      wartosc: 1
    - statystyka: pancerz
      wartosc: 1
      rosnie: true
    - statystyka: odpornosc
      wartosc: 1
    - statystyka: odpornosc
      wartosc: 1
      rosnie: true
---
Wezwania Świętej Zbroi podnoszą Pancerz i Odporność wszystkich w jej obszarze o 1 punkt.

**Wzmocnienie:** Każde wzmocnienie zwiększa premię do Pancerza i Odporności o 1.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: ich Pancerz i Odporność są o 1 wyższe do początku twojej następnej tury. Pole „Liczba Wzmocnień” jest już wypełnione. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
