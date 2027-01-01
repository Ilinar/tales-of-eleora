---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Pęta Smutku
rodzajZaklecia: umyslu
poziom: 4
# Pęta Smutku: Unieruchomienie do udanego Wyzwolenia (bez limitu tur, do usunięcia ręcznie); każde Wzmocnienie: poziom
# Unieruchomienia więcej. Siła Unieruchomienia (Trudność Wyzwolenia) to poziom Emanacji i 1 więcej za każde Wzmocnienie.
czasowy:
  tury: 0
  stany:
    - stan: unieruchomienie
      silaUnieruchomienia: opis
    - stan: unieruchomienie
      rosnie: true
      silaUnieruchomienia: opis
---
Tworzysz kamienne dłonie zaciskające się wokół kostek wszystkich postaci w obszarze zaklęcia Unieruchamiając je. Aby wyzwolić się z tego zaklęcia musisz wykonać test Hartu, nie

**Wzmocnienie:** Każde wzmocnienie zwiększa poziom Unieruchomienia oraz zwiększa Trudność wyzwolenia o 1 i wydłuża czas jego działania o 1 Turę (bądź minutę).

**Przesycenie:** Każde Przesycenie zaklęcia zwiększa obszar jego działania o jeden metr.

*W Foundry: zaznacz postacie w obszarze i kliknij „Nałóż” na karcie Wyładowania: dostają Unieruchomienie, a pole „Liczba Wzmocnień” jest już wypełnione (każde to poziom Unieruchomienia więcej). Opis na stronie urywa się w zdaniu o teście Hartu, więc wpis przyjmuje zasadę Zaklęć Umysłu. Zaklęcie trwa, dopóki cel się nie wyzwoli: Trudność Wyzwolenia to 4 i 1 więcej za każde Wzmocnienie, a każdy sukces nieudanego testu obniża ją o 1. Cel rzuca Wyzwolenie z karty (Hart), a Trudności pilnuje MG. Po udanym Wyzwoleniu usuń efekt z karty celu. Strona nie podaje podstawowego czasu działania, więc efekt nie ma limitu tur, a wpis pomija dłuższy czas z Wzmocnień.*

Źródło: Postać, część „Emanacje”.
