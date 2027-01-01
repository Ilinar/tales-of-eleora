---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Obnażający Słabość
rodzajZaklecia: swiatla
poziom: 4
# Obnażający Słabość: ataki zadają 1 obrażenie mniej przez rundę i 1 mniej za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - bron: obrazenia
      wartosc: -1
    - bron: obrazenia
      wartosc: -1
      rosnie: true
---
Zmniejsza zadawane obrażenia o 1 – każdy atak, bądź zaklęcie traci 1 punkt obrażeń.

**Wzmocnienie:** Każde wzmocnienie zmniejsza zadawane obrażenia o kolejny punkt.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: do początku twojej następnej tury ich ataki zadają 1 obrażenie mniej i jeszcze 1 mniej za każde Wzmocnienie. Pole „Liczba Wzmocnień” jest już wypełnione. Mniejsze obrażenia z ich zaklęć odejmuje ręcznie MG. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
