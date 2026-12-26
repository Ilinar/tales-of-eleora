---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Gotowość
rodzajZaklecia: umyslu
poziom: 5
# Gotowość: jedna Reakcja więcej w każdej turze; do Wyzwolenia (bez limitu tur, do usunięcia ręcznie).
czasowy:
  tury: 0
  efekty:
    - limit: reakcje
      wartosc: 1
obszar: { ksztalt: aura, metry: 1, zaPrzesycenie: 1 }   # aura o promieniu 1 m z obrazka na stronie; rośnie o 1 m za Przesycenie
---
W czasie działania zaklęcia każda postać w jego obszarze może wykonać dodatkową reakcję w każdej Turze.

Zaklęcie tworzy Aurę, która porusza się wraz z twoją postacią.

**Wzmocnienie:** Każde wzmocnienie zaklęcia zwiększa Trudność Wyzwolenia o 1 i wydłuża czas jego działania o 1 Turę (bądź minutę).

**Przesycenie:** Każde przesycenie zaklęcia zwiększa obszar ataku o 1 metr.

*W Foundry: kliknij „Połóż obszar” na karcie Wyładowania: aura o promieniu 1 metra wokół ciebie idzie razem z twoim żetonem. Postacie w obszarze staną się celami. Kliknij przy nich „Nałóż” na tej samej karcie: mają jedną Reakcję więcej w każdej turze. Postaciom, które wyjdą z aury, usuń efekt z karty, a tym, które wejdą, nałóż go jeszcze raz. Zaklęcie trwa, dopóki cel się nie wyzwoli: Trudność Wyzwolenia to 5 i 1 więcej za każde Wzmocnienie, a każdy sukces nieudanego testu obniża ją o 1. Cel rzuca Wyzwolenie z karty (Hart), a Trudności pilnuje MG. Po udanym Wyzwoleniu usuń efekt z karty celu. Strona nie podaje podstawowego czasu działania, więc efekt nie ma limitu tur, a wpis pomija dłuższy czas z Wzmocnień. Za każde Przesycenie system powiększa promień aury o 1 metr.*

Źródło: Postać, część „Emanacje”.
