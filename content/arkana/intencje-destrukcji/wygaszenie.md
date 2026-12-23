---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Wygaszenie
rodzajZaklecia: destrukcji
poziom: 6
# Wygaszenie: 5 Obrażeń Fizycznych i 3 punkty Zmęczenia; każde Wzmocnienie: 5 obrażeń i 3 punkty Zmęczenia więcej.
# Zmęczenie zostaje bez limitu tur, do usunięcia ręcznie.
czasowy:
  tury: 0
  stany:
    - stan: zmeczenie
      poziom: 3
    - stan: zmeczenie
      poziom: 3
      rosnie: true
  obrazenia:
    - typ: fizyczne
      wartosc: 5
    - typ: fizyczne
      wartosc: 5
      rosnie: true
---
To słowo magii rani wszystkie istoty w obszarze zaklęcia, zadając 5 punkt Obrażeń Fizycznych wszystkim w obszarze zaklęcia i nakładając na nie 3 punkty zmęczenia.

**Wzmocnienie:** Każde wzmocnienie zwiększa zadawane obrażenia o 5 i dokłada dodatkowe 3 punkty zmęczenia.

*W Foundry: „Nałóż” na karcie efektów formuły zadaje obrażenia zaznaczonym celom i nakłada im Zmęczenie, a pole „Ile razy” ma liczbę Wzmocnień tego słowa. System liczy najwyżej 5 punktów Zmęczenia. Zmęczenie zostaje, dopóki ktoś nie zdejmie go z karty celu.*

Źródło: Postać, część „Magia Arkanów”.
