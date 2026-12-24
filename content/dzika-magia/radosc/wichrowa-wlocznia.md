---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Wichrowa Włócznia
rodzajZaklecia: swiatla
poziom: 2
# Wichrowa Włócznia: do końca tury rzucającego jego Atak Okazyjny ma 1 kość więcej i 2 więcej za każde Wzmocnienie.
# Nakłada się na siebie.
czasowy:
  tury: 1
  koniec: turaUzywajacego
  efekty:
    - pula: atak
      wartosc: 1
      atak: okazyjny
    - pula: atak
      wartosc: 2
      rosnie: true
      atak: okazyjny
---
Natychmiast po wyzwoleniu tego zaklęcia możesz wykonać Atak Okazyjny. Ten atak otrzymuje premię 1 kostek.

**Wzmocnienie:** Każde wzmocnienie zaklęcia zwiększa premię do ataku o 2.

**Przesycenie:** Każde przesycenie zaklęcia zwiększa obszar ataku o 1 metr.

*W Foundry: kliknij „Nałóż na siebie” na karcie Wyładowania (pole „Ile razy” ma liczbę Wzmocnień), a potem wykonaj Atak Okazyjny z karty postaci: do końca twojej tury ma on premię. Obszar z Przesyceń rozstrzyga MG.*

Źródło: Postać, część „Emanacje”.
