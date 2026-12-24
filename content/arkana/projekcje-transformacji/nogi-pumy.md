---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Nogi Pumy
poziom: 1
# Nogi Pumy: Wzmocnienie daje +1 kość do testu Odskoku (Zwinność) za każde Wzmocnienie, do końca zaklęcia.
# Odskok w dowolnym momencie tury to zasada dla gracza: system nie blokuje reakcji.
czasowy:
  tury: 0
  efekty:
    - statystyka: odskok
      wartosc: 1
      rosnie: true
---
Twoje nogi zamieniają się w nogi pumy. Od tej pory możesz wykonać reakcję Odskok w dowolnym momencie swojej tury.

**Wzmocnienie:** Każde wzmocnienie dodaje 1 kostki do testów Zwinności podczas Odskoku.

*W Foundry: Odskok w dowolnym momencie swojej tury wykonaj z listy reakcji, system go nie blokuje. Przy Wzmocnieniach zaznacz cel Przemiany i kliknij „Nałóż” na karcie efektów formuły: test Odskoku ma kość więcej za każde Wzmocnienie (pole „Ile razy” ma liczbę Wzmocnień tego słowa). Efekt nie ma limitu tur: usuń go z karty celu, gdy zaklęcie się skończy.*

Źródło: Postać, część „Magia Arkanów”.
