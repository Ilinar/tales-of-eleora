---
typ: cecha
nazwa: Halabardnicze Pchnięcie
img: icons/svg/combat.svg
rodzaj: bojowa
koszt: 20
efekty:
  # Pchnięcie: zasięg broni białej +1 m do następnego Ataku w tej turze (okno ataku nie ostrzega o celu 1 m dalej).
  - statystyka: zasiegWrecz
    wartosc: 1
    zawsze: false
    gdy: poPchnieciu
---
Potrafisz używać swojej Halabardy do pchnięć. Gdy wykonujesz Pchnięcie, twoja Halabarda do końca tury przestaje być bronią Sieczną i staje się bronią Kolną.

> **Pchnięcie** (reakcja)
> W ramach tej reakcji przygotowujesz się do pchnięcia. Zasięg następnego ataku tą bronią w tej turze jest zwiększony o 1 metr.

*W Foundry: Pchnięcie jest na liście akcji i reakcji w zakładce Bitwa. Gdy żetony stoją na mapie, okno ataku bronią białą ostrzega o celu poza zasięgiem broni, ale ataku nie blokuje. W walce po Pchnięciu z listy reakcji okno następnego ataku w tej turze liczy zasięg o 1 m większy. Halabarda jest w systemie bronią Kolną także bez Pchnięcia; po Pchnięciu nie nakładaj w tej turze Krwawienia z broni Siecznej: nie klikaj na karcie ataku przycisku „Nałóż: Krwawienie”.*
