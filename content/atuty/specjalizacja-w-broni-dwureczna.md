---
typ: cecha
nazwa: "Specjalizacja w Broni: Dwuręczna"
img: icons/svg/combat.svg
rodzaj: bojowa
koszt: 20
efekty:
  - poteznyAtak: pelnaSila
    rodzajBroni: dwureczna
  # Ramka Potężnego Ataku podświetlona tylko przy broni dwuręcznej, która sama go nie daje.
  - reakcja: Potężny Atak
    gdy: dwurecznaBezPoteznego
---
Wykupując tę zdolność, wybierz jeden rodzaj broni (patrz Rodzaje broni w Ekwipunku) lub broń improwizowaną – używając broni tego rodzaju, otrzymujesz dodatkowy bonus.

Ta zdolność może być kupiona kilka razy – za każdym razem dla innego rodzaju broni.

**Dwuręczna** – Potężny Atak dodaje premię do obrażeń równą twojej Sile (a nie jej połowie). Jeśli broń dwuręczna, z której korzystasz, nie daje dostępu do Potężnego Ataku, zamiast tej premii otrzymujesz dostęp do reakcji Potężny Atak.

> **Potężny Atak** (reakcja)
> W ramach tej reakcji możesz przygotować potężny atak. Następny atak w tej turze zada dodatkowe obrażenia równe połowie poziomu twojej Siły (zaokrąglając w górę).

*W Foundry: gdy przygotowałeś Potężny Atak, okno ataku bronią dwuręczną liczy jego premię do obrażeń jako całą Siłę. Reakcja „Potężny Atak” jest na liście akcji w zakładce Bitwa; w walce pozycja jest podświetlona tylko wtedy, gdy założona broń dwuręczna sama nie daje Potężnego Ataku.*
