---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Żywa Woda
rodzajZaklecia: umyslu
poziom: 3
# Rosnące wpisy efektu liczą Przesycenia, nie Wzmocnienia.
razyZ: przesycenia
# Żywa Woda: +1 kość do Parowania i Uniku do Wyzwolenia (bez limitu tur, do usunięcia ręcznie) i +1 za każde Przesycenie.
czasowy:
  tury: 0
  efekty:
    - pula: parowanie
      wartosc: 1
    - pula: unik
      wartosc: 1
    - pula: parowanie
      wartosc: 1
      rosnie: true
    - pula: unik
      wartosc: 1
      rosnie: true
obszar: { ksztalt: aura, metry: 2 }   # aura o promieniu 2 m z obrazka na stronie
---
Postacie w obszarze zaklęcia otrzymują premię jednej kostki do testów Parowania i Uniku.

**Wzmocnienie:** Każde wzmocnienie zaklęcia zwiększa Trudność wyzwolenia o 1 i wydłuża czas jego działania o 1 Turę (bądź minutę).

**Przesycenie:** Każde Przesycenie dodaje 1 dodatkową kostkę do obrony w trakcie Parowania bądź Uniku.

*W Foundry: kliknij „Połóż obszar” na karcie Wyładowania: aura o promieniu 2 metrów wokół ciebie idzie razem z twoim żetonem. Postacie w obszarze staną się celami. Kliknij przy nich „Nałóż” na tej samej karcie: mają kość więcej do Parowania i Uniku i jeszcze jedną za każde Przesycenie z rzutu Wyładowania (system liczy je sam). Zaklęcie trwa, dopóki cel się nie wyzwoli: Trudność Wyzwolenia to 3 i 1 więcej za każde Wzmocnienie, a każdy sukces nieudanego testu obniża ją o 1. Cel rzuca Wyzwolenie z karty (Hart), a Trudności pilnuje MG. Po udanym Wyzwoleniu usuń efekt z karty celu. Strona nie podaje podstawowego czasu działania, więc efekt nie ma limitu tur, a wpis pomija dłuższy czas z Wzmocnień.*

Źródło: Postać, część „Emanacje”.
