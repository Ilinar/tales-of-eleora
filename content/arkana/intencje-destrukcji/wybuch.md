---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Wybuch
rodzajZaklecia: destrukcji
poziom: 4
# Wybuch: 3 Obrażenia Fizyczne i 3 więcej za każde Wzmocnienie.
czasowy:
  wielokrotny: true
  obrazenia:
    - typ: fizyczne
      wartosc: 3
    - typ: fizyczne
      wartosc: 3
      rosnie: true
---
To Słowo powoduje że każdą żywą istotę w obszarze zaklęcia, wybucha, otrzymując poważne obrażenia i raniąc sąsiadujące z nią postacie. Każdy wybuch zadaje 3 punkty Obrażeń Fizycznych.

**Wzmocnienie:** Każde wzmocnienie zwiększa zadawane obrażenia o 3.

*W Foundry: „Nałóż” na karcie efektów formuły zadaje obrażenia zaznaczonym celom, a pole „Ile razy” ma liczbę Wzmocnień tego słowa. Zaznacz istoty w obszarze i postacie obok nich. Postać obok kilku wybuchów dostaje obrażenia od każdego z nich: kliknij jej przycisk tyle razy, ile wybuchów ją dosięgło. Każde kliknięcie przy tej samej postaci nakłada efekt jeszcze raz, a napis przy przycisku pokazuje, ile razy już trafił (prawy klik na napisie cofa ostatnie nałożenie).*

Źródło: Postać, część „Magia Arkanów”.
