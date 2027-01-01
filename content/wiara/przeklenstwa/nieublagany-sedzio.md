---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Nieubłagany Sędzio
rodzajZaklecia: swiatla
poziom: 5
# Nieubłagany Sędzio: −2 kości do rzutów Hartu i Zwinności (w tym Wyzwolenia) przez rundę i 2 więcej za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - pula: hart
      wartosc: -2
    - pula: hart
      wartosc: -2
      rosnie: true
    - pula: zwinnosc
      wartosc: -2
    - pula: zwinnosc
      wartosc: -2
      rosnie: true
---
Wezwania tej Litanii nakładają karę 2 kostek do testów Wyzwolenia

**Wzmocnienie:** Każde wzmocnienie nakłada dodatkowe 2 kostki kary.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: do początku twojej następnej tury mają karę do rzutów Hartu i Zwinności, czyli do Wyzwolenia. Pole „Liczba Wzmocnień” jest już wypełnione. Kara działa też przy innych rzutach Hartu i Zwinności; wtedy odznacz ją w oknie rzutu. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
