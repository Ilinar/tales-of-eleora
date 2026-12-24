---
typ: cecha
nazwa: Czysty Umysł
img: icons/svg/daze.svg
rodzaj: magiczna
koszt: 20
wymagania: "Archetyp: Czarownik"
warunek: bez skupionej Emocji
efekty:
  # Czysty Umysł: bez skupionej Emocji +1 kość do Obrony, Ataku i Skupienia Mocy.
  # Pole „bez skupionej Emocji” przy atucie na karcie włącza wszystkie trzy premie naraz.
  - pula: obrona
    wartosc: 1
    zawsze: false
  - pula: atak
    wartosc: 1
    zawsze: false
  - pula: magia
    wartosc: 1
    zawsze: false
    grupa: skupienie
---
Jeśli nie masz skupionej żadnej Emocji, otrzymujesz premię 1 kostki do testów Obrony, Ataku i Skupienia Mocy.

*W Foundry: przy atucie na karcie postaci jest pole „bez skupionej Emocji”. Gdy je zaznaczysz, okna obrony, ataku i Skupienia Mocy same dodają 1 kość. Bez zaznaczenia pozycja „Czysty Umysł” czeka w tych oknach do zaznaczenia. System nie sprawdza sam, czy masz skupioną Emocję. Tekst atutu pochodzi sprzed przebudowy magii przez autora zasad.*
