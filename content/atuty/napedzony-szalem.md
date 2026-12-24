---
typ: cecha
nazwa: Napędzony Szałem
img: icons/svg/daze.svg
rodzaj: magiczna
koszt: 20
wymagania: Archetyp – Czarownik
efekty:
  # Napędzony Szałem: +2 kości do Skupienia Gniewu pod wpływem Szału (w oknie Skupienia, zaznaczone samo w Szale).
  - pula: magia
    wartosc: 2
    zawsze: false
    gdy: szal
    grupa: skupienie
---
Gdy jesteś pod wpływem Szału, otrzymujesz premię 2 kostek do testów Skupienia Gniewu – podczas Szału zamiast ataku możesz Rozładować bądź Wyzwolić Gniew.

*W Foundry: okno Skupienia Mocy ma pozycję „Napędzony Szałem” (+2 kości). Gdy masz stan Szał, pozycja jest zaznaczona sama; odznacz ją, gdy skupiasz inną emocję niż Gniew. Rozładowanie i Wyładowanie (tak system nazywa Wyzwolenie) zamiast ataku wykonaj przyciskami w sekcji Dzika Magia; system nie sprawdza, czy w Szale zaatakowałeś. Tekst atutu pochodzi sprzed przebudowy magii przez autora zasad.*
