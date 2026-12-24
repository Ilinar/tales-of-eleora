---
typ: cecha
nazwa: Bezpieczna Opoka
img: icons/svg/daze.svg
rodzaj: magiczna
koszt: 20
wymagania: Typ – Kapelan
efekty:
  # Bezpieczna Opoka: 1 darmowe Wzmocnienie Inwokacji Obronnej za każdych dwóch sąsiadujących sojuszników.
  # Cztery pozycje do zaznaczenia w oknie Inwokacji Obronnej (najwięcej 8 sojuszników obok, czyli 4 Wzmocnienia).
  - inkantacja: wzmocnienie
    wartosc: 1
    zawsze: false
    zaklecie: Inwokacja Obronna
    gdy: dwochSojusznikowObok
  - inkantacja: wzmocnienie
    wartosc: 1
    zawsze: false
    zaklecie: Inwokacja Obronna
    gdy: czterechSojusznikowObok
  - inkantacja: wzmocnienie
    wartosc: 1
    zawsze: false
    zaklecie: Inwokacja Obronna
    gdy: szesciuSojusznikowObok
  - inkantacja: wzmocnienie
    wartosc: 1
    zawsze: false
    zaklecie: Inwokacja Obronna
    gdy: osmiuSojusznikowObok
---
Otrzymujesz jedno darmowe Wzmocnienie Inwokacji Obronnej za każdych dwóch sojuszników, z którymi sąsiadujesz.

*W Foundry: okno Inwokacji Obronnej ma cztery pozycje „Bezpieczna Opoka”, każdą z jednym darmowym Wzmocnieniem. Gdy twój żeton stoi na mapie, system liczy sojuszników na sąsiednich polach i zaznacza jedną pozycję za każdych dwóch. Bez mapy zaznacz je sam. Darmowe Wzmocnienia dochodzą do tych z sukcesów, a karta w czacie podaje, ile było darmowych.*
