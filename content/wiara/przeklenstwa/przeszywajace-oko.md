---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Przeszywające Oko
rodzajZaklecia: swiatla
poziom: 3
# Przeszywające Oko: znacznik Odsłonięcia i 1 więcej za każde Wzmocnienie (najwyżej 3).
# Znaczniki zostają bez limitu tur, bo zużywają je ataki na tę postać.
czasowy:
  tury: 0
  stany:
    - stan: odsloniecie
    - stan: odsloniecie
      rosnie: true
---
Wszyscy w zasięgu tego wezwania otrzymują jeden znacznik Odsłonięcia.

**Wzmocnienie:** Każde wzmocnienie powoduje że postacie w zasięgu otrzymują dodatkowy znacznik Odsłonięcie.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: dostają znacznik Odsłonięcia i jeszcze jeden za każde Wzmocnienie (najwyżej 3). Pole „Liczba Wzmocnień” jest już wypełnione. Znaczniki znikają same przy atakach na tę postać. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
