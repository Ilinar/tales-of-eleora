---
typ: cecha
nazwa: Postawa Róży
img: icons/svg/combat.svg
rodzaj: bojowa
koszt: 40
wymagania: Szkoła Róży
# Ponowne użycie Postawy Róży w tej samej turze: Pancerz +1 do twojej następnej tury (samo, z pamięci walki).
efekty:
  - statystyka: pancerz
    wartosc: 1
    zawsze: false
    gdy: drugaPostawaRozy
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - zamiastZbroi: pancerz
      naPoziom: krzepa
---
> **Postawa Róży** (akcja Przygotowania)
> Po użyciu tej akcji Przygotowania otrzymujesz Pancerz równy swojej Krzepie. Ten bonus nie sumuje się z Pancerzem noszonej Zbroi – zachowaj tylko wyższy z nich; bonus trwa do początku twojej następnej tury. Ponowne użycie Postawy Róży w tej samej turze podnosi Pancerz o 1.

*W Foundry: Postawa Róży jest na liście akcji. Po jej użyciu czat pokazuje przycisk „Nałóż na siebie”: do początku twojej następnej tury Pancerz równa się Krzepie, jeśli to więcej niż Pancerz założonej zbroi. Gdy użyjesz Postawy Róży drugi raz w tej samej turze, karta sama doda Pancerz +1 do twojej następnej tury.*
