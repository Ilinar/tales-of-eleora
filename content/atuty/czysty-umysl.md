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
    gdy: bezSkupionejEmocji
  - pula: atak
    wartosc: 1
    zawsze: false
    gdy: bezSkupionejEmocji
  - pula: magia
    wartosc: 1
    zawsze: false
    gdy: bezSkupionejEmocji
    grupa: skupienie
---
Jeśli nie masz skupionej żadnej Emocji, otrzymujesz premię 1 kostki do testów Obrony, Ataku i Skupienia Mocy.

*W Foundry: gdy w sekcji Dzika Magia żadna emocja nie ma skupionej Mocy, okna obrony, ataku i Skupienia Mocy same dodają 1 kość. Gdy skupisz Moc w którejś emocji, premia sama się wyłącza.*
