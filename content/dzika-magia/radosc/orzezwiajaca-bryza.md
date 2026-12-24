---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Orzeźwiająca Bryza
rodzajZaklecia: swiatla
poziom: 3
# Orzeźwiająca Bryza: leczy 2 obrażenia Ogłuszające (Obuchowe) i 2 więcej za każde Wzmocnienie; Magiczne Leczenie.
czasowy:
  obrazenia:
    - typ: leczenieOgluszajacych
      wartosc: 2
    - typ: leczenieOgluszajacych
      wartosc: 2
      rosnie: true
---
Wszystkie postacie w zasięgu zaklęcia zostają uleczone z 2 obrażeń Ogłuszających.

**Wzmocnienie:** Każde wzmocnienie zwiększa ilość uleczonych obrażeń o 2.

**Przesycenie:** Każde przesycenie zaklęcia zwiększa obszar zaklęcia o 1 metr.

*W Foundry: zaznacz postacie w zasięgu i kliknij „Nałóż” na karcie Wyładowania: obrażenia Ogłuszające (na karcie: Obuchowe) każdej postaci spadają o 2 i o 2 więcej za każde Wzmocnienie (pole „Ile razy”). Obrażeń Fizycznych ta Emanacja nie leczy. Leczenie liczy się do Magicznego Leczenia. Większy obszar z Przesyceń zaznacza gracz.*

Źródło: Postać, część „Emanacje”.
