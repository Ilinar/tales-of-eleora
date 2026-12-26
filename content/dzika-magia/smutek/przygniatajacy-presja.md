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
obszar: { ksztalt: linia, metry: 2, szerokosc: 3, zaPrzesycenie: 1, szerokoscZaPrzesycenie: 2 }   # pas 3 m szeroki i 2 m długi z obrazka na stronie; za Przesycenie 1 m dłuższy i o jedno pole szerszy z każdego boku
# Punkt Zmęczenia na początku tury postaci w obszarze.
skutkiObszaru:
  poczatekTury:
    - stan: zmeczenie
      opis: Każde Wzmocnienie daje jeszcze jeden punkt Zmęczenia.
---
Twoje Przygnębienie przygniata wszystkich na wybranym przez ciebie obszarze – tworząc sferę o znacznie większej grawitacji. Wszystkie postacie w obszarze zaklęcia tracą 1 metr z podstawowego ruchu (podstawowy ruch postaci nie może spaść poniżej 1 metra) Każda postać w obszarze zaklęcia otrzymuje jeden punkt Zmęczenia na początku każdej swojej rundy.

**Wzmocnienie:** Każde wzmocnienie zadaje dodatkowy punkt Zmęczenia.

**Przesycenie:** Każde Przesycenie zaklęcia zwiększa obszar jego działania o jeden metr.

*W Foundry: kliknij „Połóż obszar” na karcie Wyładowania i połóż pas szeroki na 3 pola i długi na 2 metry. Ustaw kursor na krawędzi pola, od którego pas ma się zacząć. Kółko myszy z wciśniętym Ctrl go obraca. Na obrazku na stronie pas leży tuż przed magiem, a opis pozwala wybrać miejsce. Postacie w obszarze staną się celami. Kliknij przy nich „Nałóż” na tej samej karcie: ich Ruch jest o 1 metr mniejszy (nie mniej niż 1 metr; tego pilnuje MG). Gdy postać zaczyna turę w walce w obszarze, czat pokazuje kartę z przyciskiem „Nałóż”: punkt Zmęczenia. Punkt więcej za każde Wzmocnienie dodaje MG. Za każde Przesycenie system wydłuża pas o 1 metr i poszerza go o jedno pole z każdego boku. Zaklęcie trwa, dopóki cel się nie wyzwoli (Trudność Wyzwolenia 5 i 1 więcej za każde Wzmocnienie).*

Źródło: Postać, część „Emanacje”.
