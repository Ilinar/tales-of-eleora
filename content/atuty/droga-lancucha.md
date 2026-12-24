---
typ: cecha
nazwa: Droga Łańcucha
img: icons/svg/combat.svg
rodzaj: bojowa
koszt: 30
efekty:
  # Pchnięcie: zasięg broni białej +1 m do końca tury (okno ataku nie ostrzega o celu 1 m dalej).
  - statystyka: zasiegWrecz
    wartosc: 1
    rodzajBroni: rzemieniowa
    zawsze: false
    gdy: pchniecieWTurze
---
Gdy wykonujesz reakcję Pchnięcia, do końca tury zwiększasz zasięg używanej przez ciebie broni rzemieniowej o 1 metr.

*W Foundry: gdy żetony stoją na mapie, okno ataku bronią białą ostrzega o celu poza zasięgiem broni, ale ataku nie blokuje. W walce po Pchnięciu z listy reakcji każdy atak bronią rzemieniową do końca tury liczy zasięg o 1 m większy.*
