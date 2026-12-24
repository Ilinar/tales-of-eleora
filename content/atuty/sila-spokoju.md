---
typ: cecha
nazwa: Siła Spokoju
img: icons/svg/daze.svg
rodzaj: magiczna
koszt: 40
wymagania: "Zdolność: Wolność od emocji, Spokojne Skupienie"
warunek: bez skupionej Emocji
efekty:
  # Siła Spokoju: premia Czystego Umysłu rośnie do 2 kości (druga kość do Obrony, Ataku i Skupienia Mocy).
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
Od teraz bonus z Czystego Umysłu daje premię 2 kostek, Wolność od Emocji i Spokojne Skupienie pozwalają skupić 3 punkty Emocji.

*W Foundry: przy atucie na karcie postaci jest pole „bez skupionej Emocji”. Zaznaczaj je razem z tym samym polem przy Czystym Umyśle: okna obrony, ataku i Skupienia Mocy dostaną wtedy razem 2 kości. Przy Wolności od Emocji i Spokojnym Skupieniu wpisz 3 punkty Mocy zamiast 2. Tekst atutu pochodzi sprzed przebudowy magii przez autora zasad.*
