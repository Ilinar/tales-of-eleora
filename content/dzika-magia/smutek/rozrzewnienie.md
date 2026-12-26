---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Rozrzewnienie
rodzajZaklecia: umyslu
poziom: 2
# Rozrzewnienie: −2 kości do testów Percepcji i Hartu do Wyzwolenia (bez limitu tur, do usunięcia ręcznie).
czasowy:
  tury: 0
  efekty:
    - pula: percepcja
      wartosc: -2
    - pula: hart
      wartosc: -2
obszar: { ksztalt: aura, metry: 2, zaPrzesycenie: 1 }   # aura o promieniu 2 m z obrazka na stronie; rośnie o 1 m za Przesycenie
---
Wszystkie postacie w obszarze zaklęcia otrzymują karę 2 kości Percepcji i Hartu.

**Wzmocnienie:** Każde wzmocnienie zwiększa poziom Unieruchomienia oraz zwiększa Trudność wyzwolenia o 1 i wydłuża czas jego działania o 1 Turę (bądź minutę).

**Przesycenie:** Każde Przesycenie zaklęcia zwiększa obszar jego działania o jeden metr.

*W Foundry: kliknij „Połóż obszar” na karcie Wyładowania: aura o promieniu 2 metrów wokół ciebie idzie razem z twoim żetonem. Postacie w obszarze staną się celami. Kliknij przy nich „Nałóż” na tej samej karcie: mają karę do testów Percepcji i Hartu, także do Wyzwolenia. Zaklęcie trwa, dopóki cel się nie wyzwoli: Trudność Wyzwolenia to 2 i 1 więcej za każde Wzmocnienie, a każdy sukces nieudanego testu obniża ją o 1. Cel rzuca Wyzwolenie z karty (Hart), a Trudności pilnuje MG. Po udanym Wyzwoleniu usuń efekt z karty celu. Wzmocnienie mówi też o poziomie Unieruchomienia, którego ta Emanacja nie nakłada, więc wpis go pomija. Strona nie podaje podstawowego czasu działania, więc efekt nie ma limitu tur, a wpis pomija dłuższy czas z Wzmocnień. Za każde Przesycenie system powiększa promień aury o 1 metr.*

Źródło: Postać, część „Emanacje”.
