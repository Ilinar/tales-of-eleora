---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Wybuch
rodzajZaklecia: destrukcji
poziom: 4
# Wybuch: 3 Obrażenia Fizyczne i 3 więcej za każde Wzmocnienie.
czasowy:
  obrazenia:
    - typ: fizyczne
      wartosc: 3
    - typ: fizyczne
      wartosc: 3
      rosnie: true
---
To Słowo powoduje że każdą żywą istotę w obszarze zaklęcia, wybucha, otrzymując poważne obrażenia i raniąc sąsiadujące z nią postacie. Każdy wybuch zadaje 3 punkty Obrażeń Fizycznych.

**Wzmocnienie:** Każde wzmocnienie zwiększa zadawane obrażenia o 3.

*W Foundry: „Nałóż” na karcie efektów formuły zadaje obrażenia zaznaczonym celom, a pole „Ile razy” ma liczbę Wzmocnień tego słowa. Zaznacz istoty w obszarze i postacie obok nich. Postać obok kilku wybuchów dostaje obrażenia od każdego z nich: drugi i kolejne wybuchy zadaje MG ręcznie.*

Źródło: Postać, część „Magia Arkanów”.
