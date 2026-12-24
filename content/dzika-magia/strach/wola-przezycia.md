---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Wola Przeżycia
rodzajZaklecia: umyslu
poziom: 5
# Wola Przeżycia: +1 kość do Obrony i testów z Siłą, Krzepą i Zręcznością (także Ataku z tymi atrybutami) i 1 więcej
# za każde Wzmocnienie; do Wyzwolenia (bez limitu tur, do usunięcia ręcznie).
czasowy:
  tury: 0
  efekty:
    - pula: obrona
      wartosc: 1
    - pula: obrona
      wartosc: 1
      rosnie: true
    - pula: sila
      wartosc: 1
    - pula: sila
      wartosc: 1
      rosnie: true
    - pula: krzepa
      wartosc: 1
    - pula: krzepa
      wartosc: 1
      rosnie: true
    - pula: zrecznosc
      wartosc: 1
    - pula: zrecznosc
      wartosc: 1
      rosnie: true
---
Wszyscy w obszarze zaklęcia podczas jego trwania mogą wykonać darmową reakcje Ucieczki podczas trwania ich rundy, ponadto otrzymują premię 1 kostki do Ataku, Obrony i wszystkich testów opartych na Atrybutach Fizycznych (Siła, Krzepa, Zręczność).

**Wzmocnienie:** Każde wzmocnienie zwiększa premię o 1 wydłuża czas działania zaklęcia o jedną turę.

**Przesycenie:** Każde wzmocnienie zaklęcia zwiększa obszar zaklęcia o 1 metr.

*W Foundry: zaznacz postacie w obszarze i kliknij „Nałóż” na karcie Wyładowania: mają premię do Obrony i testów z Siłą, Krzepą i Zręcznością, a pole „Ile razy” ma liczbę Wzmocnień. Atak dostaje premię przez swój atrybut, więc wpis nie dodaje osobnej kości do Ataku (inaczej Atak Siłą dostałby ją dwa razy). Darmową reakcję Ucieczki pilnuje gracz. Strona nie podaje czasu działania, więc efekt trwa, dopóki go nie usuniesz z karty celu (zaklęcie Umysłu kończy Wyzwolenie o Trudności 5 i 1 więcej za każde Wzmocnienie); dłuższy czas z Wzmocnień wpis pomija.*

Źródło: Postać, część „Emanacje”.
