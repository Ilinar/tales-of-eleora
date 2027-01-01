---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Cięcie Tafli
rodzajZaklecia: swiatla
poziom: 2
# Cięcie Tafli: do końca tury rzucającego jego Atak Okazyjny przebija 1 punkt Pancerza więcej i 1 więcej za każde
# Wzmocnienie. Nakłada się na siebie.
czasowy:
  tury: 1
  koniec: turaUzywajacego
  efekty:
    - bron: penetracja
      wartosc: 1
      atak: okazyjny
    - bron: penetracja
      wartosc: 1
      rosnie: true
      atak: okazyjny
---
Natychmiast po wyzwoleniu tego zaklęcia możesz wykonać Atak Okazyjny. Ten atak będzie penetrował dodatkowy punkt Pancerza.

**Wzmocnienie:** Każde wzmocnienie zwiększa penetracje o 1.

**Przesycenie:** Każde przesycenie zaklęcia zwiększa obszar ataku o 1 metr.

*W Foundry: kliknij „Nałóż na siebie” na karcie Wyładowania (pole „Liczba Wzmocnień” jest już wypełnione), a potem wykonaj Atak Okazyjny z karty postaci: do końca twojej tury przebija on więcej Pancerza. Obszar z Przesyceń rozstrzyga MG. Przy ustawieniu świata „System nakłada sam” nie zaznaczaj przed rzutem na Emanację nikogo, bo system nałoży premię na zaznaczone postacie; przeciwnika zaznacz dopiero do Ataku Okazyjnego.*

Źródło: Postać, część „Emanacje”.
