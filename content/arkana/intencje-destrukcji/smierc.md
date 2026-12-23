---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Śmierć
rodzajZaklecia: destrukcji
poziom: 6
# Śmierć: 10 Obrażeń Fizycznych i 10 więcej za każde Wzmocnienie.
czasowy:
  obrazenia:
    - typ: fizyczne
      wartosc: 10
    - typ: fizyczne
      wartosc: 10
      rosnie: true
---
To słowo magii rani wszystkie istoty w obszarze zaklęcia, zadając 10 punkt Obrażeń Fizycznych wszystkim w obszarze zaklęcia.

**Wzmocnienie:** Każde wzmocnienie zwiększa zadawane obrażenia o 10.

*W Foundry: „Nałóż” na karcie efektów formuły zadaje obrażenia zaznaczonym celom, a pole „Ile razy” ma liczbę Wzmocnień tego słowa.*

Źródło: Postać, część „Magia Arkanów”.
