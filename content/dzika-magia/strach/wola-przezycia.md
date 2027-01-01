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
obszar: { ksztalt: linia, metry: 3, szerokosc: 3, zaPrzesycenie: 1, szerokoscZaPrzesycenie: 2 }   # pas 3 m szeroki i 3 m długi z obrazka na stronie; za Przesycenie 1 m dłuższy i o jedno pole szerszy z każdego boku
---
Wszyscy w obszarze zaklęcia podczas jego trwania mogą wykonać darmową reakcje Ucieczki podczas trwania ich rundy, ponadto otrzymują premię 1 kostki do Ataku, Obrony i wszystkich testów opartych na Atrybutach Fizycznych (Siła, Krzepa, Zręczność).

**Wzmocnienie:** Każde wzmocnienie zwiększa premię o 1 wydłuża czas działania zaklęcia o jedną turę.

**Przesycenie:** Każde wzmocnienie zaklęcia zwiększa obszar zaklęcia o 1 metr.

*W Foundry: kliknij „Połóż obszar” na karcie Wyładowania i połóż przed sobą pas szeroki na 3 pola i długi na 3 metry. Ustaw kursor na swoim polu, bo pas zaczyna się na polu obok. Kółko myszy z wciśniętym Ctrl go obraca. Postacie w obszarze staną się celami. Kliknij przy nich „Nałóż” na tej samej karcie: mają premię do Obrony i testów z Siłą, Krzepą i Zręcznością, a pole „Liczba Wzmocnień” jest już wypełnione. Atak dostaje premię przez swój atrybut, więc wpis nie dodaje osobnej kości do Ataku (inaczej Atak Siłą dostałby ją dwa razy). Darmową reakcję Ucieczki pilnuje gracz. Strona nie podaje czasu działania, więc efekt trwa, dopóki go nie usuniesz z karty celu (zaklęcie Umysłu kończy Wyzwolenie o Trudności 5 i 1 więcej za każde Wzmocnienie); dłuższy czas z Wzmocnień wpis pomija. Za każde Przesycenie system wydłuża pas o 1 metr i poszerza go o jedno pole z każdego boku.*

Źródło: Postać, część „Emanacje”.
