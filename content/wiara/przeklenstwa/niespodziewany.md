---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Niespodziewany
rodzajZaklecia: swiatla
poziom: 6
# Niespodziewany: −2 kości do Uniku, Parowania, Odskoku, Ataku Okazyjnego i Sterowania przez rundę i 2 więcej za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - pula: unik
      wartosc: -2
    - pula: unik
      wartosc: -2
      rosnie: true
    - pula: parowanie
      wartosc: -2
    - pula: parowanie
      wartosc: -2
      rosnie: true
    - pula: odskok
      wartosc: -2
    - pula: odskok
      wartosc: -2
      rosnie: true
    - pula: atak
      wartosc: -2
      atak: okazyjny
    - pula: atak
      wartosc: -2
      rosnie: true
      atak: okazyjny
    - pula: sterowanie
      wartosc: -2
    - pula: sterowanie
      wartosc: -2
      rosnie: true
---
Wezwania tej Litanii nakładają karę 2 kostek do testów wykonywanych w ramach podstawowych reakcji.

**Wzmocnienie:** Każde wzmocnienie nakłada dodatkowe 2 kostki kary.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: do początku twojej następnej tury mają karę do Uniku, Parowania, Odskoku i Ataku Okazyjnego, czyli do podstawowych reakcji z testem. Pole „Liczba Wzmocnień” jest już wypełnione. Karę ma też każdy test Sterowania w tym czasie: system nie odróżnia testu w reakcji od innego. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
