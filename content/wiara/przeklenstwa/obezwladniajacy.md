---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Obezwładniający
rodzajZaklecia: swiatla
poziom: 4
# Obezwładniający: Hart o 1 mniejszy i −1 kość do rzutów ze Zręcznością przez rundę, każde o 1 więcej za każde Wzmocnienie (zamiast poziomu Zręczności, którego efekt nakładany nie obniża).
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - statystyka: hart
      wartosc: -1
    - statystyka: hart
      wartosc: -1
      rosnie: true
    - pula: zrecznosc
      wartosc: -1
    - pula: zrecznosc
      wartosc: -1
      rosnie: true
---
Wezwania tej Litanii zmniejszają Hart i Zręczność wszystkich w zasięgu o 1.

**Wzmocnienie:** Każde wzmocnienie zwiększa karę o 1.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: do początku twojej następnej tury mają Hart niższy o 1 i kość mniej do rzutów ze Zręcznością. Pole „Ile razy” ma liczbę Wzmocnień. Efekt nie obniża samego poziomu Zręczności, więc to, co karta liczy ze Zręczności, popraw ręcznie. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
