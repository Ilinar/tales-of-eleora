---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Ojcze Wszechmocny
rodzajZaklecia: swiatla
poziom: 6
# Ojcze Wszechmocny: Siła, Zręczność i Krzepa o 1 poziom wyższe przez rundę i o 1 więcej za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - poziomAtrybutu: sila
      wartosc: 1
    - poziomAtrybutu: sila
      wartosc: 1
      rosnie: true
    - poziomAtrybutu: zrecznosc
      wartosc: 1
    - poziomAtrybutu: zrecznosc
      wartosc: 1
      rosnie: true
    - poziomAtrybutu: krzepa
      wartosc: 1
    - poziomAtrybutu: krzepa
      wartosc: 1
      rosnie: true
---
Wezwania Ojca Wszechmocnego podnoszą Atrybuty Fizyczne o 1 poziom.

**Wzmocnienie:** Każde wzmocnienie zwiększa premię o 1.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: do początku twojej następnej tury mają Siłę, Zręczność i Krzepę wyższe o 1 poziom, a karta sama przelicza to, co z nich wynika (pule, Zdrowie, Unik). Pole „Liczba Wzmocnień” jest już wypełnione. Gdy efekt minie, poziomy wracają, a otrzymane obrażenia zostają. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
