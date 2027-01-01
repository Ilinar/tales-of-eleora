---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Płomienny Zamach
rodzajZaklecia: wplywu
poziom: 2
# Płomienny Zamach: do końca tury rzucającego jego Atak Okazyjny zadaje 1 obrażenie więcej i 1 więcej za każde
# Wzmocnienie. Nakłada się na siebie. Trafienie Atakiem Okazyjnym daje przycisk Podpalenia 1 i 1 poziom więcej za
# każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: turaUzywajacego
  efekty:
    - bron: obrazenia
      wartosc: 1
      atak: okazyjny
    - bron: obrazenia
      wartosc: 1
      rosnie: true
      atak: okazyjny
    - stan: podpalenie
      atak: okazyjny
    - stan: podpalenie
      rosnie: true
      atak: okazyjny
---
Natychmiast po wyzwoleniu tego zaklęcia możesz wykonać Atak Okazyjny. Ten atak będzie zada dodatkowy punkt Obrażeń Fizycznych i Popali trafionego przeciwnika.

**Wzmocnienie:** Każde wzmocnienie zaklęcia zwiększa obrażenia od ataku i poziom Podpalenia o 1.

**Przesycenie:** Każde przesycenie zaklęcia zwiększa obszar ataku o 1 metr.

*W Foundry: kliknij „Nałóż na siebie” na karcie Wyładowania (pole „Liczba Wzmocnień” jest już wypełnione), a potem wykonaj Atak Okazyjny z karty postaci. Do końca twojej tury Atak Okazyjny zadaje 1 obrażenie więcej i 1 więcej za każde Wzmocnienie. Okno Ataku Okazyjnego ma zaznaczoną pozycję „Płomienny Zamach” z Podpaleniem poziomu 1 i 1 poziom więcej za każde Wzmocnienie, a po trafieniu karta ataku ma przycisk „Nałóż: Podpalenie”. Dodatkowe obrażenia mają typ broni. Obszar z Przesyceń rozstrzyga MG. Przy ustawieniu świata „System nakłada sam” nie zaznaczaj przed rzutem na Emanację nikogo, bo system nałoży premię na zaznaczone postacie; przeciwnika zaznacz dopiero do Ataku Okazyjnego.*

Źródło: Postać, część „Emanacje”.
