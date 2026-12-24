---
typ: cecha
nazwa: Alfa
img: icons/svg/combat.svg
rodzaj: bojowa
koszt: 50
wymagania: Zdolność – Sfora
# Wystawienie dla członków Sfory: +2 kości w oknie ataku towarzysza na cel Unieruchomiony przez członka Sfory (zaznacza się samo).
efekty:
  - pula: atak
    wartosc: 2
    zawsze: false
    gdy: celUnieruchomionyPrzezTowarzysza
    towarzysz: rzut
---
Od tej pory, gdy aktywujesz zdolność Goń!, możesz poruszyć wszystkich członków swojej Sfory, możesz użyć akcji Zamiana, aby zamienić miejscami dwóch sąsiadujących ze sobą członków sfory, a jej członkowie otrzymują premię ze zdolności Wystawienie. Możesz używać Kleszczy jako komendy – zamiast ciebie atakuje jeden z członków Sfory.

*W Foundry: ruchu i zamiany miejsc system nie liczy, przesuwaj żetony sam. Okno ataku każdego członka Sfory ma pozycję „Alfa (twoje imię)” z premią z Wystawienia (+2 kości); zaznacza się sama, gdy cel ma stan Unieruchomienie nałożony przez członka Sfory przyciskiem stanu na karcie jego ataku (stan z HUD-u żetonu się nie liczy, wtedy zaznacz ją sam). Kleszcze jako Komendę wykonaj przyciskiem „Kleszcze: atak towarzysza” dla każdego z dwóch towarzyszy. Ten przycisk jest darmowy, więc Akcję za Kleszcze odejmij sobie ręcznie na karcie (pole Akcje).*
