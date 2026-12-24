---
typ: cecha
nazwa: "Sprawność Bojowa: Długie Pchnięcie"
img: icons/svg/combat.svg
rodzaj: bojowa
koszt: 20
efekty:
  # Pchnięcie: zasięg broni białej +1 m do końca tury (okno ataku nie ostrzega o celu 1 m dalej).
  - statystyka: zasiegWrecz
    wartosc: 1
    zawsze: false
    gdy: pchniecieWTurze
---
Sprawność Bojowa to zdolność, która pozwala wzmocnić jedną z wybranych Reakcji Bojowych – czyli tych wynikających z używanej broni. Każda postać może mieć tylko jedną Sprawność Bojową przypisaną do konkretnej Reakcji Bojowej, za to może mieć kilka Sprawności dla różnych Reakcji Bojowych.

**Pchnięcie**

**Długie Pchnięcie**

Twoje Pchnięcia działają na wszystkie ataki w tej turze.

*W Foundry: gdy żetony stoją na mapie, okno ataku bronią białą ostrzega o celu poza zasięgiem broni, ale ataku nie blokuje. W walce po Pchnięciu z listy reakcji każdy atak do końca tury liczy zasięg o 1 m większy.*
