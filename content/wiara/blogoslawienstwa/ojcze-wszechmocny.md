---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Ojcze Wszechmocny
rodzajZaklecia: swiatla
poziom: 6
# Ojcze Wszechmocny: +1 kość do rzutów z Siłą, Zręcznością i Krzepą przez rundę i 1 więcej za każde Wzmocnienie (zamiast poziomów atrybutów, których efekt nakładany nie podnosi).
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - pula: sila
      wartosc: 1
    - pula: sila
      wartosc: 1
      rosnie: true
    - pula: zrecznosc
      wartosc: 1
    - pula: zrecznosc
      wartosc: 1
      rosnie: true
    - pula: krzepa
      wartosc: 1
    - pula: krzepa
      wartosc: 1
      rosnie: true
---
Wezwania Ojca Wszechmocnego podnoszą Atrybuty Fizyczne o 1 poziom.

**Wzmocnienie:** Każde wzmocnienie zwiększa premię o 1.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: mają kość więcej do rzutów z Siłą, Zręcznością i Krzepą do początku twojej następnej tury. Pole „Ile razy” ma liczbę Wzmocnień. Efekt nie podnosi samych poziomów atrybutów, więc to, co karta z nich liczy (np. obrażenia broni), popraw ręcznie. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
