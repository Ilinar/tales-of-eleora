---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Wytrącenie
rodzajZaklecia: destrukcji
poziom: 2
# Wytrącenie: 2 Obrażenia Fizyczne i znacznik Odsłonięcia; każde Wzmocnienie dokłada 2 obrażenia i znacznik.
# Znacznik zostaje bez limitu tur, bo zużywa go pierwszy atak na tę postać.
czasowy:
  tury: 0
  stany:
    - stan: odsloniecie
    - stan: odsloniecie
      rosnie: true
  obrazenia:
    - typ: fizyczne
      wartosc: 2
    - typ: fizyczne
      wartosc: 2
      rosnie: true
---
To słowo magii rani wszystkie istoty w obszarze zaklęcia, zadając 2 punkt Obrażeń Fizycznych i jeden znacznik Odsłonięcia wszystkim w obszarze zaklęcia.

**Wzmocnienie:** Każde wzmocnienie zwiększa zadawane obrażenia o 2 i dodatkowy znacznik Odsłonięcia.

*W Foundry: „Nałóż” na karcie efektów formuły zadaje obrażenia zaznaczonym celom i daje im znaczniki Odsłonięcia (najwyżej 3), a pole „Ile razy” ma liczbę Wzmocnień tego słowa. Znaczniki znikają same przy pierwszym ataku na tę postać.*

Źródło: Postać, część „Magia Arkanów”.
