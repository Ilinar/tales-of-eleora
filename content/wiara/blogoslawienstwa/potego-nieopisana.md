---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Potęgo Nieopisana
rodzajZaklecia: swiatla
poziom: 5
# Potęgo Nieopisana: Siła o 1 poziom wyższa przez rundę i o 1 więcej za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - poziomAtrybutu: sila
      wartosc: 1
    - poziomAtrybutu: sila
      wartosc: 1
      rosnie: true
---
To Wezwanie podnosi Siłę o 1 poziom.

**Wzmocnienie:** Każde wzmocnienie zwiększa premię o 1.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: do początku twojej następnej tury mają Siłę wyższą o 1 poziom, a karta sama przelicza to, co z niej wynika. Pole „Liczba Wzmocnień” jest już wypełnione. Gdy efekt minie, poziom wraca. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
