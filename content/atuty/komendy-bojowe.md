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
    opis: Gdy wykonujesz wybraną akcję (Przeładowanie, Inkantacja, Celowanie, Zasłona albo Interakcja).
doNazwy: "Którą akcję wybierasz?"
---
Wybierz jedną z poniższych akcji – raz na turę, gdy ją wykonujesz, możesz wykonać darmową Komendę: Przeładowanie, Inkantacja, Celowanie, Zasłona, Interakcja.

*W Foundry: po kliknięciu Komendy okno pyta o koszt. Wybierz „Komendy Bojowe: Darmowa”, gdy właśnie wykonałeś wybraną akcję; wtedy Komenda nic nie kosztuje. Po dodaniu do postaci okno pyta o wybraną akcję i dopisuje ją do nazwy atutu, np. „Komendy Bojowe (Celowanie)”. System nie sprawdza, czy ta akcja była.*
