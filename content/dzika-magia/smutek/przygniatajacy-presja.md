---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Przygniatający Presja
rodzajZaklecia: umyslu
poziom: 5
# Przygniatający Presja: Ruch o 1 metr mniejszy do Wyzwolenia (bez limitu tur, do usunięcia ręcznie).
czasowy:
  tury: 0
  efekty:
    - statystyka: ruch
      wartosc: -1
obszar: { ksztalt: kolo, metry: 1, zaPrzesycenie: 1 }   # strona nie podaje rozmiaru: koło o promieniu 1 m (przyjęte); rośnie o 1 m za Przesycenie
# Punkt Zmęczenia na początku tury postaci w obszarze.
skutkiObszaru:
  poczatekTury:
    - stan: zmeczenie
      opis: Każde Wzmocnienie daje jeszcze jeden punkt Zmęczenia.
---
Twoje Przygnębienie przygniata wszystkich na wybranym przez ciebie obszarze – tworząc sferę o znacznie większej grawitacji. Wszystkie postacie w obszarze zaklęcia tracą 1 metr z podstawowego ruchu (podstawowy ruch postaci nie może spaść poniżej 1 metra) Każda postać w obszarze zaklęcia otrzymuje jeden punkt Zmęczenia na początku każdej swojej rundy.

**Wzmocnienie:** Każde wzmocnienie zadaje dodatkowy punkt Zmęczenia.

**Przesycenie:** Każde Przesycenie zaklęcia zwiększa obszar jego działania o jeden metr.

*W Foundry: karta Wyładowania ma przycisk „Połóż obszar” (koło o promieniu 1 m, bo strona nie podaje rozmiaru). Zaznacz postacie w obszarze i kliknij „Nałóż”: ich Ruch jest o 1 metr mniejszy (nie mniej niż 1 metr; tego pilnuje MG). Gdy postać zaczyna turę w walce w obszarze, czat pokazuje kartę z przyciskiem „Nałóż”: punkt Zmęczenia. Punkt więcej za każde Wzmocnienie dodaje MG. Za każde Przesycenie system powiększa promień koła o 1 metr. Zaklęcie trwa, dopóki cel się nie wyzwoli (Trudność Wyzwolenia 5 i 1 więcej za każde Wzmocnienie).*

Źródło: Postać, część „Emanacje”.
