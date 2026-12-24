---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Bezpieczna Przystań
rodzajZaklecia: umyslu
poziom: 3
# Bezpieczna Przystań: +1 kość do testów ze Zręcznością i Hart o 1 wyższy, oba o 1 więcej za każde Wzmocnienie;
# do Wyzwolenia (bez limitu tur, do usunięcia ręcznie).
czasowy:
  tury: 0
  efekty:
    - pula: zrecznosc
      wartosc: 1
    - pula: zrecznosc
      wartosc: 1
      rosnie: true
    - statystyka: hart
      wartosc: 1
    - statystyka: hart
      wartosc: 1
      rosnie: true
obszar: { ksztalt: aura, metry: 1 }   # sąsiadujące postacie: aura o promieniu 1 m; rośnie o 1 m za Przesycenie, a tego pole nie liczy (liczy tylko Wzmocnienia)
---
Wszystkie sąsiadujące z tobą postacie czują się przy tobie bezpieczne Zręcznosć i Hart rośnie o 1.

**Wzmocnienie:** Każde wzmocnienie zaklęcia zwiększa premię o 1 oraz zwiększa Trudność wyzwolenia się z niego o 1 i wydłuża czas jego działania o 1 Turę (bądź minutę).

**Przesycenie:** Każde Przesycenie zaklęcia zwiększa obszar zaklęcia o 1 metr.

*W Foundry: kliknij „Połóż obszar” na karcie Wyładowania (aura o promieniu 1 metra wokół ciebie), a sąsiadujące postacie staną się celami (większy obszar z Przesyceń zaznacza gracz). Odznacz siebie i kliknij „Nałóż” na karcie Wyładowania: mają kość więcej do testów ze Zręcznością i Hart wyższy o 1, a pole „Ile razy” ma liczbę Wzmocnień. Wyższa Zręczność nie zmienia wartości, które z niej wynikają (np. Uniku); tego pilnuje MG. Zaklęcie trwa, dopóki cel się nie wyzwoli: Trudność Wyzwolenia to 3 i 1 więcej za każde Wzmocnienie, a każdy sukces nieudanego testu obniża ją o 1. Cel rzuca Wyzwolenie z karty (Hart), a Trudności pilnuje MG. Po udanym Wyzwoleniu usuń efekt z karty celu. Strona nie podaje podstawowego czasu działania, więc efekt nie ma limitu tur, a wpis pomija dłuższy czas z Wzmocnień.*

Źródło: Postać, część „Emanacje”.
