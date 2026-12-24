---
typ: cecha
nazwa: Komendy Bojowe
img: icons/svg/combat.svg
rodzaj: bojowa
koszt: 30
wymagania: Archetyp – Władca Bestii
efekty:
  # Darmowa Komenda raz na turę po wybranej akcji (do wyboru przy Komendzie).
  - ulga: komenda
    koszt: darmowa
    okres: tura
    zawsze: false
    gdy: poWybranejAkcji
    opis: Gdy wykonujesz wybraną akcję (Przeładowanie, Inkantacja, Celowanie, Zasłona albo Interakcja).
doNazwy: "Którą akcję wybierasz?"
---
Wybierz jedną z poniższych akcji – raz na turę, gdy ją wykonujesz, możesz wykonać darmową Komendę: Przeładowanie, Inkantacja, Celowanie, Zasłona, Interakcja.

*W Foundry: po dodaniu do postaci okno pyta o wybraną akcję i dopisuje ją do nazwy atutu, np. „Komendy Bojowe (Celowanie)”. Gdy w tej turze wykonasz tę akcję z karty, pierwsza Komenda po niej nic nie kosztuje: pozycja „Komendy Bojowe: Darmowa” jest zaznaczona sama. Bez tej akcji okno pyta o koszt, a ty wybierasz.*
