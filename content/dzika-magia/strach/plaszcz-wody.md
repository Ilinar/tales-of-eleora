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
obszar: { ksztalt: aura, metry: 2, zaPrzesycenie: 1 }   # aura o promieniu 2 m z obrazka na stronie; rośnie o 1 m za Przesycenie
---
Wszyscy w obszarze zaklęcia otrzymują 3 kostki premii do testów Ukrywania i Obrony.

**Wzmocnienie:** Każde wzmocnienie zwiększa premię o 2 i wydłuża czas działania zaklęcia o jedną turę.

**Przesycenie:** Każde Przesycenie zaklęcia zwiększa obszar zaklęcia o 1 metr.

*W Foundry: kliknij „Połóż obszar” na karcie Wyładowania: aura o promieniu 2 metrów wokół ciebie idzie razem z twoim żetonem. Postacie w obszarze staną się celami. Kliknij przy nich „Nałóż” na tej samej karcie: mają premię do Ukrywania i Obrony, a pole „Liczba Wzmocnień” jest już wypełnione. Strona nie podaje czasu działania, więc efekt trwa, dopóki go nie usuniesz z karty celu (zaklęcie Umysłu kończy Wyzwolenie o Trudności 5 i 1 więcej za każde Wzmocnienie); dłuższy czas z Wzmocnień wpis pomija. Za każde Przesycenie system powiększa promień aury o 1 metr.*

Źródło: Postać, część „Emanacje”.
