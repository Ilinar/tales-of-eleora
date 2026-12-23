---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Cięcie
rodzajZaklecia: destrukcji
poziom: 1
# Cięcie: 2 Obrażenia Fizyczne i 1 więcej za każde Wzmocnienie.
czasowy:
  obrazenia:
    - typ: fizyczne
      wartosc: 2
    - typ: fizyczne
      wartosc: 1
      rosnie: true
---
To słowo magii rani wszystkie istoty w obszarze zaklęcia, zadając 2 punkt Obrażeń Fizycznych. Jeśli ten Atak zada co najmniej 5 punktów obrażeń wywołuje Krwawienie.

**Wzmocnienie:** Każde wzmocnienie zwiększa zadawane obrażenia o 1.

*W Foundry: „Nałóż” na karcie efektów formuły zadaje obrażenia zaznaczonym celom, a pole „Ile razy” ma liczbę Wzmocnień tego słowa. Krwawienie od 5 obrażeń nakłada gracz.*

Źródło: Postać, część „Magia Arkanów”.
