---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Uścisk
rodzajZaklecia: umyslu
poziom: 3
# Uścisk: −2 kości do testów z Siłą, Krzepą i Zręcznością do Wyzwolenia (bez limitu tur, do usunięcia ręcznie).
czasowy:
  tury: 0
  efekty:
    - pula: sila
      wartosc: -2
    - pula: krzepa
      wartosc: -2
    - pula: zrecznosc
      wartosc: -2
obszar: { ksztalt: linia, metry: 3, szerokosc: 3, zaPrzesycenie: 1 }   # pas 3 m szeroki i 3 m długi z obrazka na stronie; za Przesycenie 1 m dłuższy
---
Wszystkie postacie w obszarze zaklęcia otrzymują karę 2 kostki do testów umiejętności opartych na zdolnościach Fizycznych (Siła, Krzepa, Zręczność).

**Wzmocnienie:** Każde wzmocnienie zwiększa poziom Unieruchomienia oraz zwiększa Trudność wyzwolenia o 1 i wydłuża czas jego działania o 1 Turę (bądź minutę).

**Przesycenie:** Każde Przesycenie zaklęcia zwiększa obszar jego działania o jeden metr.

*W Foundry: kliknij „Połóż obszar” na karcie Wyładowania i połóż przed sobą pas szeroki na 3 pola i długi na 3 metry. Ustaw kursor na krawędzi swojego pola, od której pas ma się zacząć. Kółko myszy z wciśniętym Ctrl go obraca. Postacie w obszarze staną się celami. Kliknij przy nich „Nałóż” na tej samej karcie: mają karę do testów z Siłą, Krzepą i Zręcznością. Zaklęcie trwa, dopóki cel się nie wyzwoli: Trudność Wyzwolenia to 3 i 1 więcej za każde Wzmocnienie, a każdy sukces nieudanego testu obniża ją o 1. Cel rzuca Wyzwolenie z karty (Hart), a Trudności pilnuje MG. Po udanym Wyzwoleniu usuń efekt z karty celu. Wzmocnienie mówi też o poziomie Unieruchomienia, którego ta Emanacja nie nakłada, więc wpis go pomija. Strona nie podaje podstawowego czasu działania, więc efekt nie ma limitu tur, a wpis pomija dłuższy czas z Wzmocnień. Za każde Przesycenie system wydłuża pas o 1 metr.*

Źródło: Postać, część „Emanacje”.
