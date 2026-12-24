---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Ogon Kota
poziom: 1
# Ogon Kota: +2 kości do testów Akrobatyki i 1 więcej za każde Wzmocnienie, do końca zaklęcia (bez limitu tur).
czasowy:
  tury: 0
  efekty:
    - pula: akrobatyka
      wartosc: 2
    - pula: akrobatyka
      wartosc: 1
      rosnie: true
---
To słowo powoduje, że celowi wyrasta Ogon – który pozwala lepiej zachować równowagę. Dodaj dwie kości to wszystkich rzutów akrobatyki.

**Wzmocnienie:** Każde wzmocnienie zwiększa bonus do akrobatyki o kolejną kość.

*W Foundry: zaznacz cel Przemiany i kliknij „Nałóż” na karcie efektów formuły: cel ma 2 kości więcej do testów Akrobatyki i kość więcej za każde Wzmocnienie (pole „Ile razy” ma liczbę Wzmocnień tego słowa). Efekt nie ma limitu tur: usuń go z karty celu, gdy zaklęcie się skończy.*

Źródło: Postać, część „Magia Arkanów”.
