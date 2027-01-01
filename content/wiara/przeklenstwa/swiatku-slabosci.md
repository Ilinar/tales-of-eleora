---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Światku Słabości
rodzajZaklecia: swiatla
poziom: 2
# Światku Słabości: Wytrzymałość (limit Zatrucia) o 1 mniejsza przez rundę i o 1 mniej za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - statystyka: zatrucie
      wartosc: -1
    - statystyka: zatrucie
      wartosc: -1
      rosnie: true
---
Wezwania tej Litanii zmniejszają Wytrzymałość wszystkich w zasięgu o 1.

**Wzmocnienie:** Każde wzmocnienie zwiększa karę o 1.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: ich Wytrzymałość, czyli limit Zatrucia, jest o 1 niższa do początku twojej następnej tury. Pole „Liczba Wzmocnień” jest już wypełnione. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
