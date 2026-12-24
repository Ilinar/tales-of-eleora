---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Kwitnący Sennik
rodzajZaklecia: wzrostu
poziom: 5
# Kwitnący Sennik: 2 punkty Zmęczenia do końca obecnej tury i 2 więcej za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: turaBiezaca
  stany:
    - stan: zmeczenie
      poziom: 2
    - stan: zmeczenie
      poziom: 2
      rosnie: true
---
Ze Alokowanych przez ciebie Konarów wyrastają kwiaty Sennika, których pyłek zatruwa wszystkich sąsiadujących z Konarami. Wszyscy na obszarze działania zaklęcia otrzymują 2 poziomy Zmęczenia do końca tury.

**Wzmocnienie:** Każde wzmocnienie zwiększa otrzymywane Zmęczenie o 2.

*W Foundry: zaznacz postacie obok Konarów i kliknij „Nałóż” na karcie efektów formuły: dostają Zmęczenie do końca obecnej tury, a pole „Ile razy” ma liczbę Wzmocnień tego słowa. System liczy najwyżej 5 punktów Zmęczenia.*

Źródło: Postać, część „Magia Arkanów”.
