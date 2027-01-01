---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Wschodzące Słońce
rodzajZaklecia: swiatla
poziom: 2
# Wschodzące Słońce: Ruch o 1 metr dłuższy przez rundę i o 1 metr więcej za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - statystyka: ruch
      wartosc: 1
    - statystyka: ruch
      wartosc: 1
      rosnie: true
---
Wezwania Litanii Wschodzącego Słońca wydłuża Podstawowy Ruch wszystkich w zasięgu o 1 metr.

**Wzmocnienie:** Każde wzmocnienie zwiększa zasięg Podstawowego Ruchu o 1 metr.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: ich Podstawowy Ruch jest o 1 metr dłuższy do początku twojej następnej tury. Pole „Liczba Wzmocnień” jest już wypełnione. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
