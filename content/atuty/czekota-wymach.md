---
typ: cecha
nazwa: "Czekota: Wymach"
img: icons/svg/village.svg
rodzaj: plemienna
koszt: 10
wymagania: Plemię – Khar
efekty:
  # Pchnięcie: zasięg broni białej +1 m do następnego Ataku w tej turze (okno ataku nie ostrzega o celu 1 m dalej).
  - statystyka: zasiegWrecz
    wartosc: 1
    zawsze: false
    gdy: poPchnieciu
---
Każdy Khar nieustannie ozdabia i poprawia swoją Czekotę, a także ćwiczy się w jej używaniu. Każde wykupienie tej cechy pozwala ci wykonać kolejną modyfikację Czekoty lub poznać nowy ruch – niektóre mają dodatkowe wymagania.

**Wymach** – Możesz korzystać z reakcji Pchnięcie:

> **Pchnięcie** (reakcja)
> W ramach tej reakcji przygotowujesz się do pchnięcia. Zasięg następnego ataku tą bronią w tej turze jest zwiększony o 1 metr.

*W Foundry: Pchnięcie jest na liście reakcji na karcie postaci. Gdy żetony stoją na mapie, okno ataku bronią białą ostrzega o celu poza zasięgiem broni, ale ataku nie blokuje. W walce po Pchnięciu z listy reakcji okno następnego ataku w tej turze liczy zasięg o 1 m większy.*
