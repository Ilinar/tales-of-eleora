---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Płaszcz Wody
rodzajZaklecia: umyslu
poziom: 5
# Płaszcz Wody: +3 kości do Ukrywania i Obrony i 2 więcej za każde Wzmocnienie; do Wyzwolenia (bez limitu tur).
czasowy:
  tury: 0
  efekty:
    - pula: ukrywanie
      wartosc: 3
    - pula: ukrywanie
      wartosc: 2
      rosnie: true
    - pula: obrona
      wartosc: 3
    - pula: obrona
      wartosc: 2
      rosnie: true
---
Wszyscy w obszarze zaklęcia otrzymują 3 kostki premii do testów Ukrywania i Obrony.

**Wzmocnienie:** Każde wzmocnienie zwiększa premię o 2 i wydłuża czas działania zaklęcia o jedną turę.

**Przesycenie:** Każde Przesycenie zaklęcia zwiększa obszar zaklęcia o 1 metr.

*W Foundry: zaznacz postacie w obszarze i kliknij „Nałóż” na karcie Wyładowania: mają premię do Ukrywania i Obrony, a pole „Ile razy” ma liczbę Wzmocnień. Strona nie podaje czasu działania, więc efekt trwa, dopóki go nie usuniesz z karty celu (zaklęcie Umysłu kończy Wyzwolenie o Trudności 5 i 1 więcej za każde Wzmocnienie); dłuższy czas z Wzmocnień wpis pomija.*

Źródło: Postać, część „Emanacje”.
