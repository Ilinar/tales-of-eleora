---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Stróżu Niebios
rodzajZaklecia: swiatla
poziom: 4
# Stróżu Niebios: +2 kości do Uniku, Parowania, Odskoku i Ataku Okazyjnego przez rundę i 2 więcej za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - pula: unik
      wartosc: 2
    - pula: unik
      wartosc: 2
      rosnie: true
    - pula: parowanie
      wartosc: 2
    - pula: parowanie
      wartosc: 2
      rosnie: true
    - pula: odskok
      wartosc: 2
    - pula: odskok
      wartosc: 2
      rosnie: true
    - pula: atak
      wartosc: 2
      atak: okazyjny
    - pula: atak
      wartosc: 2
      rosnie: true
      atak: okazyjny
---
Wezwanie daje premię 2 kostek do wszystkich testów podejmowanych w ramach podstawowych reakcji.

**Wzmocnienie:** Każde wzmocnienie zwiększa premię o kolejne 2 kostki.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: do początku twojej następnej tury mają premię do Uniku, Parowania, Odskoku i Ataku Okazyjnego, czyli do podstawowych reakcji z testem. Pole „Ile razy” ma liczbę Wzmocnień. Premię do testu Sterowania w reakcji dolicz ręcznie. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
