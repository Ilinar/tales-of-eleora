---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Upojenie
rodzajZaklecia: umyslu
poziom: 6
# Upojenie: Szał i jedna Akcja więcej w turze; do Wyzwolenia (bez limitu tur, do usunięcia ręcznie).
czasowy:
  tury: 0
  efekty:
    - limit: akcje
      wartosc: 1
  stany:
    - stan: szal
---
Postacie w obszarze zaklęcia wpadają w Szał i mogą wykonać jedną dodatkową akcję w turze.

**Przesycenie:** Każde wzmocnienie zaklęcia zwiększa obszar zaklęcia o 1 metr.

*W Foundry: zaznacz postacie w obszarze i kliknij „Nałóż” na karcie Wyładowania: wpadają w Szał i mają jedną Akcję więcej w turze. Trudność Wyzwolenia to 6, a każdy sukces nieudanego testu obniża ją o 1; pilnuje jej MG. Po udanym Wyzwoleniu usuń efekt i Szał z karty celu.*

Źródło: Postać, część „Emanacje”.
