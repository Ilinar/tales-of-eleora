---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Płomienna Szarża
rodzajZaklecia: destrukcji
poziom: 3
# Płomienna Szarża: 3 Obrażenia Fizyczne i Podpalenie poziomu 2; każde Wzmocnienie: 4 obrażenia i 2 poziomy więcej.
czasowy:
  tury: 0
  stany:
    - stan: podpalenie
      poziom: 2
    - stan: podpalenie
      poziom: 2
      rosnie: true
  obrazenia:
    - typ: fizyczne
      wartosc: 3
    - typ: fizyczne
      wartosc: 4
      rosnie: true
obszar: { ksztalt: linia, metry: 4 }   # droga szarży: linia prosta 4 m; rośnie o 2 m za Przesycenie, a tego pole nie liczy (liczy tylko Wzmocnienia)
---
Natychmiast poruszasz się o 4 metry w linii prostej, zadając 3 Obrażenia Fizyczne i nakładając 2 poziomy Podpalenia wszystkim postacie na swojej drodze. Twój ruch musi skończyć się na pustym polu.

**Wzmocnienie:** Wzmocnienie tego zaklęcia zwiększa obrażenia o 4 i Podpalenie o 2 za każdy poziom.

**Przesycenie:** Każde przesycenie zwiększa zasięg Szarży o 2 metry.

*W Foundry: kliknij „Połóż obszar” na karcie Wyładowania i połóż linię długą na 4 metry wzdłuż swojej drogi, a postacie na niej staną się celami. Potem przesuń swój żeton na koniec linii i kliknij „Nałóż” na karcie Wyładowania: dostają obrażenia i Podpalenie, a pole „Ile razy” ma liczbę Wzmocnień. Zasięg z Przesyceń mierzy gracz.*

Źródło: Postać, część „Emanacje”.
