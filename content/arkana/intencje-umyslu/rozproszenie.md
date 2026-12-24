---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Rozproszenie
rodzajZaklecia: umyslu
poziom: 2
# Poza walką: −2 kości do Percepcji (do zaznaczenia w oknie testu). W walce: karta z Rozproszeniem na początku tury celu.
czasowy:
  tury: 0
  efekty:
    - pula: percepcja
      wartosc: -2
      zawsze: false
skutkiObszaru:
  poczatekTuryEfektu:
    - stan: rozproszenie
---
Ta intencja wpływa na umysły celów, każdy objęty jej efektem staje zostaje rozproszony.

- Użyte w czasie walki spowoduje, że przeciwnicy na początku każdej swojej tury otrzymają jeden znacznik Rozproszenia.
- Poza walką ofiary tej intencji, otrzymywać karę 2 kości do testów Percepcji.

**Wzmocnienie:** Każde wzmocnienie zaklęcia zwiększa Trudność Wyzwolenia o 2.

*W Foundry: zaznacz cele i kliknij „Nałóż” na karcie efektów formuły. W walce na początku każdej tury celu czat pokazuje kartę z przyciskiem „Nałóż”: znacznik Rozproszenia. Poza walką cel zaznacza karę 2 kości w oknie testu Percepcji; w walce jej nie zaznacza. Gdy cel się wyzwoli, usuń efekt z jego karty. Zaklęcie trwa, dopóki cel się nie wyzwoli: Trudność Wyzwolenia to 2 i o 2 więcej za każde Wzmocnienie, a każdy sukces nieudanego testu obniża ją o 1. Cel rzuca Wyzwolenie z karty (Hart), a Trudności pilnuje MG.*

Źródło: Postać, część „Magia Arkanów”.
