---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Bij!
rodzajZaklecia: wplywu
poziom: 3
pozaFormula: true
# Wzmocnienie: +2 kości do Ataku postaci za każde Wzmocnienie, do końca tury rzucającego (wymuszony Atak).
czasowy:
  tury: 1
  koniec: turaUzywajacego
  efekty:
    - pula: atak
      wartosc: 2
      rosnie: true
---
Wymuszasz na wybranej postaci będącej pod wpływem twojego Zaklęcia Umysłu wykonanie Ataku na jedną z postaci w jej zasięgu.

**Wzmocnienie:** Każe Wzmocnienie daje premię dwóch kostek do Ataku.

*W Foundry: Słowa Rozkazu nie są częścią formuły: rzuć je z sekcji Arkana na karcie, gdy choć jedna postać jest pod wpływem twojego Zaklęcia Umysłu. Przy Wzmocnieniach zaznacz postać i kliknij „Nałóż” na karcie słowa w czacie: do końca twojej tury ma 2 kości więcej do Ataku za każde Wzmocnienie (pole „Liczba Wzmocnień”). Atak na postać w jej zasięgu wykonuje MG z karty postaci. Po każdym słowie Rozkazu Trudność Wyzwolenia tej postaci spod twojego Zaklęcia Umysłu spada o 1, a gdy dojdzie do 0, postać od razu się wyzwala; pilnuje tego MG.*

Źródło: Postać, część „Magia Arkanów”.
