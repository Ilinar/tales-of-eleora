---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Ostrze Światła
rodzajZaklecia: swiatla
poziom: 2
# Ostrze Światła: +1 kość do ataków przez rundę i 1 więcej za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - pula: atak
      wartosc: 1
    - pula: atak
      wartosc: 1
      rosnie: true
---
Wezwania Ostrza Światła przyznają premię 1 kostki do wszystkich ataków każdemu w jej obszarze.

**Wzmocnienie:** Każde wzmocnienie zwiększa premię do ataku o 1.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: dostają premię do ataków do początku twojej następnej tury. Pole „Liczba Wzmocnień” jest już wypełnione. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
