---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Nieludzkie Reakcje
poziom: 6
# Nieludzkie Reakcje: +1 Reakcja na turę i 1 więcej za każde Wzmocnienie, do końca zaklęcia (bez limitu tur).
czasowy:
  tury: 0
  efekty:
    - limit: reakcje
      wartosc: 1
    - limit: reakcje
      wartosc: 1
      rosnie: true
---
To słowo powoduje, wzmocnienie wszystkich zmysłów postaci w obszarze zaklęcia. Każdy pod wpływem tego słowa może wykonać jedną darmową reakcję w podczas swojej Rundy.

**Wzmocnienie:** Każde wzmocnienie pozwala wykonać jedną dodatkową reakcję.

*W Foundry: zaznacz postacie w obszarze zaklęcia i kliknij „Nałóż” na karcie efektów formuły: każda ma jedną Reakcję na turę więcej i jeszcze jedną za każde Wzmocnienie (pole „Ile razy” ma liczbę Wzmocnień tego słowa). Efekt nie ma limitu tur: usuń go z karty celu, gdy zaklęcie się skończy.*

Źródło: Postać, część „Magia Arkanów”.
