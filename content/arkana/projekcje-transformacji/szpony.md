---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Szpony
poziom: 2
# Szpony: ataki bez broni zadają Obrażenia Fizyczne (jak broń Sieczna), a trafienie pięścią albo bronią naturalną
# zadaje 1 obrażenie więcej i 1 więcej za każde Wzmocnienie; do końca zaklęcia (bez limitu tur).
czasowy:
  tury: 0
  efekty:
    - obrazenia: bezBroni
      typ: fizyczne
    - bron: obrazenia
      wartosc: 1
      atak: bezBroniBialej
    - bron: obrazenia
      wartosc: 1
      rosnie: true
      atak: bezBroniBialej
---
Z twoich palców wyrastają długie szpony – twoje Ataki Wręcz, zadają dodatkowy punkt obrażeń i stają się bronią Sieczną.

**Wzmocnienie:** Każde wzmocnienie zwiększa obrażenia zadawane przez szpony o 1.

*W Foundry: zaznacz cel Przemiany i kliknij „Nałóż” na karcie efektów formuły: atak bez broni zadaje Obrażenia Fizyczne, a trafienie pięścią albo bronią naturalną 1 obrażenie więcej i jeszcze 1 za każde Wzmocnienie (pole „Ile razy” ma liczbę Wzmocnień tego słowa). Trafienie bronią białą nie dostaje premii. Krwawienie, które broń Sieczna wywołuje od 4 obrażeń, nakłada gracz. Efekt nie ma limitu tur: usuń go z karty celu, gdy zaklęcie się skończy.*

Źródło: Postać, część „Magia Arkanów”.
