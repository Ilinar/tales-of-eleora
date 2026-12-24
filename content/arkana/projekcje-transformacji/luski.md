---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Łuski
poziom: 3
# Łuski: +2 Obrony i 2 więcej za każde Wzmocnienie, do końca zaklęcia (bez limitu tur).
czasowy:
  tury: 0
  efekty:
    - statystyka: obrona
      wartosc: 2
    - statystyka: obrona
      wartosc: 2
      rosnie: true
---
To słowo powoduje, że ciało Celu porastają Twarde Łuski podnosząc jego Obronę 2.

**Wzmocnienie:** Każde wzmocnienie zwiększa Obronę celu o 2.

*W Foundry: zaznacz cel Przemiany i kliknij „Nałóż” na karcie efektów formuły: cel ma Obronę wyższą o 2 i o kolejne 2 za każde Wzmocnienie (pole „Ile razy” ma liczbę Wzmocnień tego słowa). Efekt nie ma limitu tur: usuń go z karty celu, gdy zaklęcie się skończy.*

Źródło: Postać, część „Magia Arkanów”.
