---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Upojenie
rodzajZaklecia: umyslu
poziom: 6
# Upojenie: Szał i jedna Akcja więcej w turze, do Wyzwolenia (bez limitu tur). Dodatkowa Akcja znika razem z Szałem.
czasowy:
  tury: 0
  trwaZeStanem: szal
  efekty:
    - limit: akcje
      wartosc: 1
  stany:
    - stan: szal
      sila: 6
obszar: { ksztalt: linia, metry: 3, szerokosc: 3, zaPrzesycenie: 1, szerokoscZaPrzesycenie: 2 }   # pas 3 m szeroki i 3 m długi z obrazka na stronie; za Przesycenie 1 m dłuższy i o jedno pole szerszy z każdego boku
---
Postacie w obszarze zaklęcia wpadają w Szał i mogą wykonać jedną dodatkową akcję w turze.

**Przesycenie:** Każde wzmocnienie zaklęcia zwiększa obszar zaklęcia o 1 metr.

*W Foundry: kliknij „Połóż obszar” na karcie Wyładowania i połóż przed sobą pas szeroki na 3 pola i długi na 3 metry. Ustaw kursor na swoim polu, bo pas zaczyna się na polu obok. Kółko myszy z wciśniętym Ctrl go obraca. Postacie w obszarze staną się celami. Kliknij przy nich „Nałóż” na tej samej karcie: wpadają w Szał i mają jedną Akcję więcej w turze. Trudność Wyzwolenia (Hart) to 6 i okno testu ją zna. Przycisk pod udanym testem zdejmuje Szał razem z dodatkową Akcją, a pod nieudanym zapisuje Trudność niższą o liczbę sukcesów. Za każde Przesycenie system wydłuża pas o 1 metr i poszerza go o jedno pole z każdego boku.*

Źródło: Postać, część „Emanacje”.
