---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Uskrzydlona Szarża
rodzajZaklecia: swiatla
poziom: 4
# Uskrzydlona Szarża: do końca tury rzucającego Atak Okazyjny ma 1 kość więcej za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: turaUzywajacego
  efekty:
    - pula: atak
      wartosc: 1
      rosnie: true
      atak: okazyjny
---
Ty i sąsiadujące z tobą postacie możecie natychmiast wykonać Ruch Podstawowy, jeśli akcja ta zakończ się na polu przeciwnika ty i dotknięte tym zaklęciem postacie mogą wykonać Atak Okazyjny (jeśli mają wolną reakcje)

**Wzmocnienie:** Każde wzmocnienie zwiększa długość wykonywanego Ruchu o 1 metr i przyznaje premię 1 kostki do Ataku Okazyjnego wykonanego w ramach Skrzydlatej Szarży.

**Przesycenie:** Każde przesycenie zaklęcia zwiększa obszar ataku o 1 metr.

*W Foundry: przy Wzmocnieniach zaznacz sąsiadujące postacie i kliknij „Nałóż” na karcie Wyładowania oraz „Nałóż na siebie”: do końca twojej tury ich Atak Okazyjny ma kość więcej za każde Wzmocnienie (pole „Ile razy” ma liczbę Wzmocnień). Ruch Podstawowy, metr więcej za każde Wzmocnienie, wykonuje każda postać, przesuwając żeton, a Atak Okazyjny z karty postaci.*

Źródło: Postać, część „Emanacje”.
