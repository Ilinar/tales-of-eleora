---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Obezwładniający
rodzajZaklecia: swiatla
poziom: 4
# Obezwładniający: Hart o 1 mniejszy i Zręczność o 1 poziom niższa przez rundę, każde o 1 więcej za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - statystyka: hart
      wartosc: -1
    - statystyka: hart
      wartosc: -1
      rosnie: true
    - poziomAtrybutu: zrecznosc
      wartosc: -1
    - poziomAtrybutu: zrecznosc
      wartosc: -1
      rosnie: true
---
Wezwania tej Litanii zmniejszają Hart i Zręczność wszystkich w zasięgu o 1.

**Wzmocnienie:** Każde wzmocnienie zwiększa karę o 1.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: do początku twojej następnej tury mają Hart niższy o 1 i Zręczność niższą o 1 poziom, a karta sama przelicza to, co ze Zręczności wynika (np. Unik). Pole „Liczba Wzmocnień” jest już wypełnione. Gdy efekt minie, poziom wraca. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
