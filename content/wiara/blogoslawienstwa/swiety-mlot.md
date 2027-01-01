---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Święty Młot
rodzajZaklecia: swiatla
poziom: 4
# Święty Młot: ataki zadają 2 obrażenia więcej przez rundę i 2 więcej za każde Wzmocnienie; trafienie za co najmniej
# 4 obrażenia daje przycisk Oszołomienia.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - bron: obrazenia
      wartosc: 2
    - bron: obrazenia
      wartosc: 2
      rosnie: true
    - stan: oszolomienie
      prog: 4
---
Broń wszystkich w obszarze zaklęcia zadaje dwa dodatkowe Obrażenia oraz staje się bronią Obuchową – jeśli twój atak tą bronią zada co najmniej 4 punktów obrażeń przeciwnikowi wywołuje Ogłuszenie.

**Wzmocnienie:** Każde wzmocnienie zwiększa podstawowe obrażenia broni o 2.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: ich ataki zadają 2 obrażenia więcej i jeszcze 2 za każde Wzmocnienie, do początku twojej następnej tury. Pole „Liczba Wzmocnień” jest już wypełnione. Efekt działa przy każdym ataku, także bez broni. Zmiany broni w Obuchową system nie robi. Okno ataku dotkniętego ma zaznaczoną pozycję „Święty Młot” z Oszołomieniem: gdy trafienie zada co najmniej 4 obrażenia, karta ataku ma przycisk „Nałóż: Oszołomienie” (Ogłuszenie z opisu system traktuje jak Oszołomienie). U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
