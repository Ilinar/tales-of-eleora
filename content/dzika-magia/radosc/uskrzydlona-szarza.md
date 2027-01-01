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
obszar: { ksztalt: aura, metry: 1, zaPrzesycenie: 1 }   # ty i sąsiadujące postacie: aura o promieniu 1 m; rośnie o 1 m za Przesycenie
---
Ty i sąsiadujące z tobą postacie możecie natychmiast wykonać Ruch Podstawowy, jeśli akcja ta zakończ się na polu przeciwnika ty i dotknięte tym zaklęciem postacie mogą wykonać Atak Okazyjny (jeśli mają wolną reakcje)

**Wzmocnienie:** Każde wzmocnienie zwiększa długość wykonywanego Ruchu o 1 metr i przyznaje premię 1 kostki do Ataku Okazyjnego wykonanego w ramach Skrzydlatej Szarży.

**Przesycenie:** Każde przesycenie zaklęcia zwiększa obszar ataku o 1 metr.

*W Foundry: kliknij „Połóż obszar” na karcie Wyładowania (aura o promieniu 1 metra wokół ciebie), a ty i sąsiadujące postacie staniecie się celami. Za każde Przesycenie system powiększa promień aury o 1 metr. Przy Wzmocnieniach kliknij „Nałóż” na tej karcie: do końca twojej tury wasz Atak Okazyjny ma kość więcej za każde Wzmocnienie (pole „Liczba Wzmocnień” jest już wypełnione). Ruch Podstawowy, metr więcej za każde Wzmocnienie, wykonuje każda postać, przesuwając żeton, a Atak Okazyjny z karty postaci.*

Źródło: Postać, część „Emanacje”.
