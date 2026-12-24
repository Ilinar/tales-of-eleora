---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Trzęsienie Ziemi
rodzajZaklecia: swiatla
poziom: 6
# Trzęsienie Ziemi: Powalenie i 5 obrażeń Ogłuszających (na karcie Obuchowe).
czasowy:
  tury: 0
  stany:
    - stan: powalenie
  obrazenia:
    - typ: obuchowe
      wartosc: 5
obszar: { ksztalt: aura, metry: 2 }   # przestrzeń w zasięgu 2 m od ciebie: aura o promieniu 2 m; rośnie o 2 m za Przesycenie, a tego pole nie liczy (liczy tylko Wzmocnienia)
---
Wybuch twojego strachu wywołuje trzęsienie ziemi – zmienia przestrzeń zasięgu 2 metrów od ciebie w Trudny Teren i Powala wszystkie znajdujące się na niej postacie zadając im 5 obrażeń Ogłuszających.

**Przesycenie:** Każde Przesycenie zaklęcia zwiększa obszar jego działania o dwa metry.

*W Foundry: kliknij „Połóż obszar” na karcie Wyładowania (aura o promieniu 2 metrów wokół ciebie), a postacie w niej staną się celami (większy obszar z Przesyceń zaznacza gracz). Odznacz siebie i kliknij „Nałóż” na karcie Wyładowania: dostają Powalenie i obrażenia Ogłuszające (na karcie: Obuchowe). Trudny Teren rysuje MG na mapie.*

Źródło: Postać, część „Emanacje”.
