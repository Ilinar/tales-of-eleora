---
typ: cecha
nazwa: Kolczasta Ściana
img: icons/svg/combat.svg
rodzaj: bojowa
koszt: 30
efekty:
  # Kolczasta Ściana: po Zasłonie następny atak w tej turze sięga o 1 m dalej (jak po Pchnięciu).
  - statystyka: zasiegWrecz
    wartosc: 1
    zawsze: false
    gdy: poZaslonieDoAtaku
---
Gdy używasz akcji Zasłona, korzystając z Pawęży i Włóczni, twój następny atak w tej turze jest traktowany tak, jakbyś wykonał reakcję Pchnięcie.

*W Foundry: gdy żetony stoją na mapie, okno ataku bronią białą ostrzega o celu poza zasięgiem broni, ale ataku nie blokuje. W walce po Zasłonie następny atak w tej turze liczy zasięg o 1 metr większy, jak po Pchnięciu. Tego, czy Zasłona była z Pawężą i Włócznią, system nie sprawdza: bez nich odznacz pozycję „Kolczasta Ściana” na karcie.*
