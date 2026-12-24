---
typ: cecha
nazwa: Magiczne Celowanie
img: icons/svg/daze.svg
rodzaj: magiczna
koszt: 20
efekty:
  # Magiczne Celowanie: w turze z dwoma znacznikami Celowania Inkantacja nie zmniejsza Koncentracji (pozycja do zaznaczenia).
  - inkantacja: bezKoncentracji
    zawsze: false
    gdy: dwaZnacznikiCelowania
---
W turze, w której położysz dwa znaczniki Celowania, nie tracisz Koncentracji.

*W Foundry: okno każdej Inkantacji ma pozycję „Magiczne Celowanie”. W walce zaznacza się sama, gdy w tej turze położyłeś co najmniej dwa znaczniki Celowania (akcją Celowania albo darmowym Celowaniem), a Inkantacja nie zmniejszy wtedy Koncentracji. Gdy w takiej turze nie inkantujesz, a system na końcu tury zmniejszy Koncentrację, popraw modyfikator Koncentracji w ustawieniach magii.*
