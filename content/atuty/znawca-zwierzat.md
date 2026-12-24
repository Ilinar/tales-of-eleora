---
typ: cecha
nazwa: Znawca Zwierząt
img: icons/svg/daze.svg
rodzaj: magiczna
koszt: 10
wymagania: Typ – Brązowy Mag
efekty:
  # Znawca Zwierząt: w Formule Welesa Zwierzęta zamiast Arkanów. Dwie pozycje w oknie Słowa Mocy, do zaznaczenia razem:
  # kości równe poziomowi Zwierząt i tyle kości mniej, ile wynosi poziom Arkanów.
  - pula: magia
    naPoziom: zwierzeta
    zawsze: false
    forma: arkana
  - pula: magia
    wartosc: -1
    naPoziom: arkana
    zawsze: false
    forma: arkana
---
Używaj Zwierząt zamiast Arkanów do inkantacji w Formule Welesa.

*W Foundry: okno Inkantacji Słowa Mocy ma dwie pozycje „Znawca Zwierząt”: jedną z poziomem Zwierząt i drugą z poziomem Arkanów na minusie. Przy słowach Formuły Welesa zaznacz obie. Liczą się same poziomy umiejętności, bez premii. Tekst atutu pochodzi sprzed przebudowy magii przez autora zasad.*
