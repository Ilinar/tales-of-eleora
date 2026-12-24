---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Pnącza Krwawnicy
rodzajZaklecia: wzrostu
poziom: 3
# Pnącza Krwawnicy: 3 Obrażenia Fizyczne i 3 więcej za każde Wzmocnienie oraz Krwawienie (poziom 1).
# Poziom Krwawienia wyższy o 1 za każde Wzmocnienie podnosi gracz: drugi wpis Krwawienia byłby osobnym Krwawieniem.
czasowy:
  stany:
    - stan: krwawienie
  obrazenia:
    - typ: fizyczne
      wartosc: 3
    - typ: fizyczne
      wartosc: 3
      rosnie: true
---
Ze Alokowanych przez ciebie Konarów wyrastają pnącza Krwawnicy, które ranią wszystkich sąsiadujących z Konarami. Wszyscy na obszarze działania zaklęcia otrzymują 3 Obrażenie Fizyczne i zaczynają Krwawić.

**Wzmocnienie:** Każde wzmocnienie zwiększa obrażenia o 3 i poziom krwawienia o 1.

*W Foundry: zaznacz postacie obok Konarów i kliknij „Nałóż” na karcie efektów formuły: dostają obrażenia i Krwawienie (poziom 1), a pole „Ile razy” ma liczbę Wzmocnień tego słowa. Za każde Wzmocnienie podnieś poziom Krwawienia o 1 na karcie celu.*

Źródło: Postać, część „Magia Arkanów”.
