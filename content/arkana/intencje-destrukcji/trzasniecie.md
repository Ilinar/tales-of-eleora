---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Trzaśnięcie
rodzajZaklecia: destrukcji
poziom: 3
# Trzaśnięcie: 5 obrażeń Ogłuszających (w systemie typ obuchowe) i 3 więcej za każde Wzmocnienie oraz Rozproszenie.
# Znacznik zostaje bez limitu tur, bo zużywa go następny atak na tę postać.
czasowy:
  tury: 0
  stany:
    - stan: rozproszenie
  obrazenia:
    - typ: obuchowe
      wartosc: 5
    - typ: obuchowe
      wartosc: 3
      rosnie: true
---
To słowo magii wywołuje potężny trzask. To zaklęcie zadaje 5 obrażenia Ogłuszające i Rozprasza wszystkich trafionych.

**Wzmocnienie:** Każde wzmocnienie zwiększa zadawane obrażenia o 3.

*W Foundry: „Nałóż” na karcie efektów formuły zadaje obrażenia zaznaczonym celom i daje im znacznik Rozproszenia, a pole „Ile razy” ma liczbę Wzmocnień tego słowa. Znacznik znika sam przy następnym ataku na tę postać.*

Źródło: Postać, część „Magia Arkanów”.
