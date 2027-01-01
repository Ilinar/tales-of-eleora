---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Niosący Pożogę
rodzajZaklecia: destrukcji
poziom: 4
# Niosący Pożogę: Podpalenie 2 i 2 poziomy więcej za każde Wzmocnienie.
# Podpalenie kończy się samo według zasad stanu, więc bez limitu tur.
czasowy:
  tury: 0
  stany:
    - stan: podpalenie
      poziom: 2
    - stan: podpalenie
      poziom: 2
      rosnie: true
---
Wszyscy w zasięgu zaklęcia otrzymują 2 poziomy Podpalenia.

**Wzmocnienie:** Każde wzmocnienie powoduje zwiększenie poziomu Podpalenia o 2.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: dostają Podpalenie 2 i o 2 poziomy więcej za każde Wzmocnienie. Pole „Liczba Wzmocnień” jest już wypełnione. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
