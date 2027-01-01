---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Grzmot
rodzajZaklecia: wplywu
poziom: 2
# Grzmot: do końca tury rzucającego jego Atak Okazyjny zadaje 1 obrażenie więcej i 2 więcej za każde Wzmocnienie.
# Nakłada się na siebie. Trafienie Atakiem Okazyjnym za co najmniej 5 obrażeń daje przycisk Oszołomienia.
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
    - stan: oszolomienie
      prog: 5
      atak: okazyjny
---
Natychmiast po wyzwoleniu tego zaklęcia możesz wykonać Atak Okazyjny. Ten atak będzie zada dodatkowy punkt Obrażeń Ogłuszających. Jeśli ten atak zada co najmniej 5 obrażeń Ogłuszających Ogłuszy przeciwnika.

**Wzmocnienie:** Każde wzmocnienie zwiększa obrażenia o 2.

**Przesycenie:** Każde przesycenie zaklęcia zwiększa obszar ataku o 1 metr.

*W Foundry: kliknij „Nałóż na siebie” na karcie Wyładowania (pole „Liczba Wzmocnień” jest już wypełnione), a potem wykonaj Atak Okazyjny z karty postaci. Do końca twojej tury Atak Okazyjny zadaje 1 obrażenie więcej i 2 więcej za każde Wzmocnienie. Okno Ataku Okazyjnego ma zaznaczoną pozycję „Grzmot” z Oszołomieniem: gdy trafienie zada co najmniej 5 obrażeń, karta ataku ma przycisk „Nałóż: Oszołomienie” (Ogłuszenie z opisu system traktuje jak Oszołomienie). Dodatkowe obrażenia mają typ broni, a próg 5 system liczy z obrażeń każdego typu; strona mówi o Ogłuszających, więc przy broni zadającej Fizyczne rozlicz to z MG i odznacz pozycję. Obszar z Przesyceń rozstrzyga MG. Przy ustawieniu świata „System nakłada sam” nie zaznaczaj przed rzutem na Emanację nikogo, bo system nałoży premię na zaznaczone postacie; przeciwnika zaznacz dopiero do Ataku Okazyjnego.*

Źródło: Postać, część „Emanacje”.
