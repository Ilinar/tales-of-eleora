---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Przedwieczny Wyzwolicielu
rodzajZaklecia: swiatla
poziom: 3
# Przedwieczny Wyzwolicielu: Zwinność i Hart o 1 większe przez rundę i o 1 więcej za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - statystyka: zwinnosc
      wartosc: 1
    - statystyka: zwinnosc
      wartosc: 1
      rosnie: true
    - statystyka: hart
      wartosc: 1
    - statystyka: hart
      wartosc: 1
      rosnie: true
---
Wezwania tej Litanii podnoszą Zwinność i Hartu wszystkich w zasięgu o 1.

**Wzmocnienie:** Każde wzmocnienie zwiększa premię o 1.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: ich Zwinność i Hart są o 1 wyższe do początku twojej następnej tury. Pole „Liczba Wzmocnień” jest już wypełnione. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
