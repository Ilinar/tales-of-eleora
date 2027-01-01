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
obszar: { ksztalt: stozek, metry: 3, zaPrzesycenie: 1 }   # stożek 3 m z obrazka na stronie; rośnie o 1 m za Przesycenie
---
Wszystkie postacie w zasięgu zaklęcia zostają uleczone z 2 obrażeń Ogłuszających.

**Wzmocnienie:** Każde wzmocnienie zwiększa ilość uleczonych obrażeń o 2.

**Przesycenie:** Każde przesycenie zaklęcia zwiększa obszar zaklęcia o 1 metr.

*W Foundry: kliknij „Połóż obszar” na karcie Wyładowania i połóż stożek długi na 3 metry. Ustaw kursor na swoim polu, bo stożek zaczyna się na polu obok. Kółko myszy z wciśniętym Ctrl go obraca. Postacie w obszarze staną się celami. Kliknij przy nich „Nałóż” na tej samej karcie: obrażenia Ogłuszające (na karcie: Obuchowe) każdej postaci spadają o 2 i o 2 więcej za każde Wzmocnienie (pole „Liczba Wzmocnień”). Obrażeń Fizycznych ta Emanacja nie leczy. Leczenie liczy się do Magicznego Leczenia. Za każde Przesycenie system wydłuża stożek o 1 metr.*

Źródło: Postać, część „Emanacje”.
