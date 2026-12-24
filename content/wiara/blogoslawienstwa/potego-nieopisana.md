---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Potęgo Nieopisana
rodzajZaklecia: swiatla
poziom: 5
# Potęgo Nieopisana: +1 kość do rzutów z Siłą przez rundę i 1 więcej za każde Wzmocnienie (zamiast poziomu Siły, którego efekt nakładany nie podnosi).
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - pula: sila
      wartosc: 1
    - pula: sila
      wartosc: 1
      rosnie: true
---
To Wezwanie podnosi Siłę o 1 poziom.

**Wzmocnienie:** Każde wzmocnienie zwiększa premię o 1.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: mają kość więcej do rzutów z Siłą do początku twojej następnej tury. Pole „Ile razy” ma liczbę Wzmocnień. Efekt nie podnosi samego poziomu Siły, więc to, co karta liczy z Siły (np. obrażenia broni), popraw ręcznie. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
