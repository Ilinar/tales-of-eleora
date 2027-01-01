---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Poskromicielu Silnych
rodzajZaklecia: swiatla
poziom: 3
# Poskromicielu Silnych: znacznik Osłabienia i 1 więcej za każde Wzmocnienie (najwyżej 3).
# Znaczniki zostają bez limitu tur, bo zużywają je testy.
czasowy:
  tury: 0
  stany:
    - stan: oslabienie
    - stan: oslabienie
      rosnie: true
---
Połóż znacznik Osłabienia, na każdym w obszarze zaklęcia.

**Wzmocnienie:** Każde wzmocnienie zwiększa pozwala położyć kolejny znacznik.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: dostają znacznik Osłabienia i jeszcze jeden za każde Wzmocnienie (najwyżej 3). Pole „Liczba Wzmocnień” jest już wypełnione. Znaczniki znikają według zasad tego stanu. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
