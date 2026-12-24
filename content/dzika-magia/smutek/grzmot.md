---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Grzmot
rodzajZaklecia: wplywu
poziom: 2
# Grzmot: do końca tury rzucającego jego Atak Okazyjny zadaje 1 obrażenie więcej i 2 więcej za każde Wzmocnienie.
# Nakłada się na siebie. Ogłuszenie od 5 obrażeń nakłada gracz (stan w efekcie na siebie nie działa).
czasowy:
  tury: 1
  koniec: turaUzywajacego
  efekty:
    - bron: obrazenia
      wartosc: 1
      atak: okazyjny
    - bron: obrazenia
      wartosc: 2
      rosnie: true
      atak: okazyjny
---
Natychmiast po wyzwoleniu tego zaklęcia możesz wykonać Atak Okazyjny. Ten atak będzie zada dodatkowy punkt Obrażeń Ogłuszających. Jeśli ten atak zada co najmniej 5 obrażeń Ogłuszających Ogłuszy przeciwnika.

**Wzmocnienie:** Każde wzmocnienie zwiększa obrażenia o 2.

**Przesycenie:** Każde przesycenie zaklęcia zwiększa obszar ataku o 1 metr.

*W Foundry: kliknij „Nałóż na siebie” na karcie Wyładowania (pole „Ile razy” ma liczbę Wzmocnień), a potem wykonaj Atak Okazyjny z karty postaci. Do końca twojej tury Atak Okazyjny zadaje 1 obrażenie więcej i 2 więcej za każde Wzmocnienie. Gdy zada co najmniej 5 obrażeń Ogłuszających, nałóż przeciwnikowi ręcznie Oszołomienie (Ogłuszenie z opisu system traktuje jak Oszołomienie). Dodatkowe obrażenia mają typ broni; strona mówi o Ogłuszających, więc przy broni zadającej Fizyczne rozlicz to z MG. Obszar z Przesyceń rozstrzyga MG. Przy ustawieniu świata „System nakłada sam” nie zaznaczaj przed rzutem na Emanację nikogo, bo system nałoży premię na zaznaczone postacie; przeciwnika zaznacz dopiero do Ataku Okazyjnego.*

Źródło: Postać, część „Emanacje”.
