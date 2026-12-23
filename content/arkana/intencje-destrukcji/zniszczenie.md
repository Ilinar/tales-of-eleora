---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Zniszczenie
rodzajZaklecia: destrukcji
poziom: 2
# Zniszczenie: 2 Obrażenia Fizyczne i 2 więcej za każde Wzmocnienie.
czasowy:
  obrazenia:
    - typ: fizyczne
      wartosc: 2
    - typ: fizyczne
      wartosc: 2
      rosnie: true
---
To słowo magii rani wszystkie istoty w obszarze zaklęcia, zadając 2 punkt Obrażeń Fizycznych wszystkim w obszarze zaklęcia. To zaklęcie zadaje dwa razy więcej obrażeń materii nieożywionej

**Wzmocnienie:** Każde wzmocnienie zwiększa zadawane obrażenia o 2.

*W Foundry: „Nałóż” na karcie efektów formuły zadaje obrażenia zaznaczonym celom, a pole „Ile razy” ma liczbę Wzmocnień tego słowa. Podwójne obrażenia materii nieożywionej (drzwi, ściany, przedmioty) liczy MG.*

Źródło: Postać, część „Magia Arkanów”.
