---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Lekkość
rodzajZaklecia: umyslu
poziom: 4
# Lekkość: +2 kości do testów z Krzepą, Siłą i Zręcznością i 1 więcej za każde Wzmocnienie; do Wyzwolenia (bez limitu tur).
czasowy:
  tury: 0
  efekty:
    - pula: krzepa
      wartosc: 2
    - pula: krzepa
      wartosc: 1
      rosnie: true
    - pula: sila
      wartosc: 2
    - pula: sila
      wartosc: 1
      rosnie: true
    - pula: zrecznosc
      wartosc: 2
    - pula: zrecznosc
      wartosc: 1
      rosnie: true
---
Wszystkie postacie w obszarze zaklęcia otrzymują premię 2 kostek do testów cech fizycznych (Krzepa, Siła, Zręczność) i umiejętności do nich przypisanych.

**Wzmocnienie:** Każde wzmocnienie zaklęcia zwiększa premię o 1 i zwiększa Trudność Wyzwolenia o 1 i wydłuża czas jego działania o 1 Turę (bądź minutę).

*W Foundry: zaznacz postacie w obszarze i kliknij „Nałóż” na karcie Wyładowania: mają premię do testów z Krzepą, Siłą i Zręcznością i umiejętności z tymi atrybutami, a pole „Liczba Wzmocnień” jest już wypełnione. Zaklęcie trwa, dopóki cel się nie wyzwoli: Trudność Wyzwolenia to 4 i 1 więcej za każde Wzmocnienie, a każdy sukces nieudanego testu obniża ją o 1. Cel rzuca Wyzwolenie z karty (Hart), a Trudności pilnuje MG. Po udanym Wyzwoleniu usuń efekt z karty celu. Strona nie podaje podstawowego czasu działania, więc efekt nie ma limitu tur, a wpis pomija dłuższy czas z Wzmocnień.*

Źródło: Postać, część „Emanacje”.
